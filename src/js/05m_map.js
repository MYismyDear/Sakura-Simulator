/* =====================================================================
 *  05m_map · 樱花村舆图（M 键）
 *
 *  · 世界只保留樱花村：图幅只覆盖村落及村外一圈樱林与山野。
 *  · 与实景同源：
 *      - 地表色彩直接调用 03_terrain.js 的 terrainColorAt()（与 3D 地形顶点色一致）
 *      - 建筑逐一取自 MAP_BUILDINGS（各建筑函数创建时 registerMapBuilding 登记）
 *      - 镇名取自 TOWNS，玩家位置每帧叠绘
 *  · 静态底图（地形 / 溪流 / 参道 / 建筑 / 地名）只绘制一次并缓存。
 * ===================================================================== */

// 舆图范围：樱花村（x -104..104，z -106..92），4 像素 / 米
const MAP_VIEW = { x0: -112, x1: 112, z0: -122, z1: 92, ppm: 4 };
const MAP_W = (MAP_VIEW.x1 - MAP_VIEW.x0) * MAP_VIEW.ppm;   // 896
const MAP_H = (MAP_VIEW.z1 - MAP_VIEW.z0) * MAP_VIEW.ppm;   // 856

const MAP_SERIF = '"Noto Serif SC","Songti SC","STSong","SimSun",serif';
const MAP_SANS = '"Helvetica Neue","PingFang SC","Microsoft YaHei",Arial,sans-serif';

const mapState = {
  open: false, base: null, ctx: null, canvas: null,
  lastDraw: 0, lastInfo: 0, lastWhere: '', dirty: true, cards: null
};

function mapMX(x) { return (x - MAP_VIEW.x0) * MAP_VIEW.ppm; }
function mapMY(z) { return (z - MAP_VIEW.z0) * MAP_VIEW.ppm; }

function mapRoundRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y); c.quadraticCurveTo(x + w, y, x + w, y + rr);
  c.lineTo(x + w, y + h - rr); c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  c.lineTo(x + rr, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rr);
  c.lineTo(x, y + rr); c.quadraticCurveTo(x, y, x + rr, y);
  c.closePath();
}

// 舆图标注的简短译名（画布空间有限，长地名用更短的写法，避免与邻近标注相碰）
const MAP_LABEL_SHORT = {
  en: { '见晴台': 'Overlook', '樱丘站牌': 'Station Sign', '夜祭屋台 · 朝市': 'Night Stalls · Morning Market' },
  ja: { '见晴台': '見晴台', '樱丘站牌': '駅名標' }
};
function mapLabelText(src) {
  if (typeof I18N === 'undefined') return src;
  const shortMap = MAP_LABEL_SHORT[I18N.lang];
  if (shortMap && shortMap[src]) return shortMap[src];
  return I18N.t(src);
}

function mapText(c, text, px, py, o) {
  const opt = o || {};
  const src = text == null ? '' : String(text);
  const tr = mapLabelText(src);
  let size = opt.size || 15;
  if (tr !== src && opt.fit !== false) {
    // 中文原字宽约 1em、拉丁字母约 0.56em：译文过长时自动收小字号，避免压住邻近标注
    const wZh = src.length, wTr = tr.length * 0.56;
    if (wTr > wZh * 1.15) size = Math.max(size * 0.62, size * (wZh * 1.15) / wTr);
  }
  c.save();
  c.font = (opt.weight || 700) + ' ' + size.toFixed(1) + 'px ' + (opt.font || MAP_SERIF);
  c.textAlign = opt.align || 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (opt.spacing) { try { c.letterSpacing = opt.spacing; } catch (e) { } }
  if (opt.haloW !== 0) {
    c.strokeStyle = opt.halo || 'rgba(252,246,234,0.94)';
    c.lineWidth = opt.haloW || 5;
    c.strokeText(tr, px, py);
  }
  c.fillStyle = opt.color || '#4a3a34';
  c.fillText(tr, px, py);
  c.restore();
}
function mapLabel(c, text, wx, wz, o) {
  const opt = o || {};
  mapText(c, text, mapMX(wx) + (opt.dx || 0) * MAP_VIEW.ppm, mapMY(wz) + (opt.dy || 0) * MAP_VIEW.ppm, opt);
}

// ---------------------------------------------------------------------
//  建筑图例绘制（全部来自 MAP_BUILDINGS 的实际尺寸与朝向）
// ---------------------------------------------------------------------
function mapDrawBuilding(c, b) {
  if (!b) return;
  const S = MAP_VIEW.ppm;
  const x = mapMX(b.x), y = mapMY(b.z);
  const w = Math.max(2.5, (b.w || 4) * S), d = Math.max(2.5, (b.d || 4) * S);
  c.save();
  c.translate(x, y);
  c.rotate(-(b.rot || 0));   // 与 3D rotation.y / OBB 碰撞同一坐标约定
  switch (b.kind) {
    case 'house': {
      c.fillStyle = b.two ? '#5c4238' : '#6d5047';
      c.strokeStyle = 'rgba(255,248,236,0.92)'; c.lineWidth = 1.3;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-w * 0.34, 0); c.lineTo(w * 0.34, 0);
      c.strokeStyle = 'rgba(240,216,198,0.82)';
      c.lineWidth = 1.7; c.stroke();
      if (b.enter) {
        // 可进入屋舍：暖色描边 + 门洞记号
        c.strokeStyle = '#f2c078'; c.lineWidth = 1.8;
        c.strokeRect(-w / 2 - 1.2, -d / 2 - 1.2, w + 2.4, d + 2.4);
        c.fillStyle = '#ffe2a8';
        c.fillRect(-w * 0.13, d / 2 - 2.4, w * 0.26, 3.2);
      }
      break;
    }
    case 'gate': {
      c.fillStyle = '#8a5a3c';
      c.fillRect(-w / 2, -2.6, w, 5.2);
      c.fillRect(-w * 0.36 - 3, -d * 0.6, 6, d * 1.2);
      c.fillRect(w * 0.36 - 3, -d * 0.6, 6, d * 1.2);
      c.fillStyle = '#f0c87c';
      c.fillRect(-w * 0.2, -2.2, w * 0.4, 4.4);
      break;
    }
    case 'temple': {
      c.fillStyle = '#c8503f'; c.strokeStyle = '#f0cd7a'; c.lineWidth = 2;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,214,140,0.82)';
      c.beginPath(); c.rect(-w * 0.3, -d * 0.2, w * 0.6, d * 0.4); c.fill();
      c.strokeStyle = 'rgba(120,38,30,0.55)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-w * 0.44, 0); c.lineTo(w * 0.44, 0); c.stroke();
      c.beginPath(); c.moveTo(0, -d * 0.42); c.lineTo(0, d * 0.42); c.stroke();
      break;
    }
    case 'torii': {
      c.fillStyle = '#cf4a3a';
      c.fillRect(-w / 2, -2.4, w, 4.8);
      c.fillRect(-w * 0.34 - 2.2, -d / 2, 4.4, d);
      c.fillRect(w * 0.34 - 2.2, -d / 2, 4.4, d);
      c.fillStyle = 'rgba(255,240,214,0.9)';
      c.fillRect(-w / 2, -2.4, w, 1.1);
      break;
    }
    case 'tea': {
      c.fillStyle = '#7b5b45'; c.strokeStyle = 'rgba(255,240,220,0.9)'; c.lineWidth = 1.5;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,226,190,0.42)';
      c.beginPath(); c.rect(-w * 0.28, -d * 0.24, w * 0.56, d * 0.48); c.fill();
      break;
    }
    case 'pagoda': {
      const sq = (k, col) => { const s = k * Math.min(w, d); c.fillStyle = col; c.beginPath(); c.rect(-s / 2, -s / 2, s, s); c.fill(); };
      sq(1.0, '#3a4557'); sq(0.72, '#4b5870'); sq(0.44, '#5d6b85'); sq(0.2, '#e6b562');
      c.strokeStyle = 'rgba(255,246,230,0.85)'; c.lineWidth = 1.4;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.stroke();
      break;
    }
    case 'bell': {
      c.beginPath(); c.arc(0, 0, Math.max(4.2, w * 0.42), 0, Math.PI * 2);
      c.fillStyle = '#6b5a4a'; c.fill();
      c.strokeStyle = 'rgba(255,244,226,0.9)'; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.arc(0, 0, Math.max(1.4, w * 0.14), 0, Math.PI * 2);
      c.fillStyle = '#e6b562'; c.fill();
      break;
    }
    case 'bench': {
      c.fillStyle = 'rgba(146,108,76,0.95)';
      c.beginPath(); c.rect(-w / 2, -Math.max(1.6, d / 2), w, Math.max(3.2, d)); c.fill();
      break;
    }
    case 'stall': {
      // 屋台 / 朝市摊：条纹棚顶 + 暖色柜台
      const warm = b.session === 'morning';
      c.fillStyle = warm ? '#c9963f' : '#b0506a';
      c.strokeStyle = 'rgba(255,246,228,0.95)'; c.lineWidth = 1.4;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,240,214,0.88)';
      const stripes = 6;
      for (let i = 0; i < stripes; i += 2) c.fillRect(-w / 2 + (w / stripes) * i, -d / 2, w / stripes, d * 0.36);
      c.fillStyle = warm ? '#ffe7a8' : '#ffc9a0';
      c.fillRect(-w * 0.28, d * 0.08, w * 0.56, d * 0.24);
      break;
    }
    case 'station': {
      c.fillStyle = '#b85a48'; c.strokeStyle = 'rgba(255,244,228,0.9)'; c.lineWidth = 1.3;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,232,200,0.8)';
      c.beginPath(); c.rect(-w * 0.3, -d * 0.18, w * 0.6, d * 0.36); c.fill();
      break;
    }
    case 'shrine': {
      // 稻荷小社：朱红小祠 + 金边 + 白狐点
      c.fillStyle = '#c8452f'; c.strokeStyle = '#f4d58a'; c.lineWidth = 1.6;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#f6e3c4';
      c.beginPath(); c.rect(-w * 0.26, -d * 0.18, w * 0.52, d * 0.42); c.fill();
      c.fillStyle = '#fff6e4';
      c.beginPath(); c.arc(-w * 0.34, d * 0.36, 2.2, 0, 6.283); c.fill();
      c.beginPath(); c.arc(w * 0.34, d * 0.36, 2.2, 0, 6.283); c.fill();
      break;
    }
    case 'jimusho': {
      c.fillStyle = '#6d5047'; c.strokeStyle = 'rgba(255,246,230,0.92)'; c.lineWidth = 1.4;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,214,150,0.9)';
      c.beginPath(); c.rect(-w * 0.3, -d * 0.1, w * 0.6, d * 0.3); c.fill();
      c.fillStyle = '#f2c078';
      c.beginPath(); c.rect(-w * 0.1, d * 0.3, w * 0.2, d * 0.16); c.fill();
      break;
    }
    case 'post': {
      c.fillStyle = '#b8503f'; c.strokeStyle = 'rgba(255,244,228,0.92)'; c.lineWidth = 1.4;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#f6efe0';
      c.beginPath(); c.arc(0, -d * 0.06, Math.min(w, d) * 0.16, 0, 6.283); c.fill();
      c.strokeStyle = '#8a3a2c'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(0, -d * 0.06); c.lineTo(0, -d * 0.06 - Math.min(w, d) * 0.1); c.stroke();
      c.fillStyle = '#e6b562';
      c.beginPath(); c.rect(-w * 0.3, d * 0.24, w * 0.6, d * 0.14); c.fill();
      break;
    }
    case 'mill': {
      c.fillStyle = '#8a6a4c'; c.strokeStyle = 'rgba(255,246,230,0.9)'; c.lineWidth = 1.3;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#c9a87c'; c.beginPath(); c.rect(-w * 0.34, -d * 0.28, w * 0.5, d * 0.56); c.fill();
      c.strokeStyle = '#5c4033'; c.lineWidth = 2;
      c.beginPath(); c.arc(w * 0.42, 0, Math.max(4.5, d * 0.32), 0, 6.283); c.stroke();
      c.beginPath(); c.moveTo(w * 0.42 - d * 0.3, 0); c.lineTo(w * 0.42 + d * 0.3, 0); c.moveTo(w * 0.42, -d * 0.3); c.lineTo(w * 0.42, d * 0.3); c.stroke();
      break;
    }
    case 'boathouse': {
      c.fillStyle = '#4f6f78'; c.strokeStyle = 'rgba(240,248,250,0.9)'; c.lineWidth = 1.3;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#d9c2a0';
      c.beginPath(); c.ellipse(0, 0, w * 0.3, d * 0.12, 0, 0, 6.283); c.fill();
      break;
    }
    case 'pier': {
      c.fillStyle = 'rgba(196,160,116,0.96)';
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill();
      c.strokeStyle = 'rgba(90,62,42,0.55)'; c.lineWidth = 1;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.stroke();
      break;
    }
    case 'pavilion': {
      c.fillStyle = '#5c4a5e'; c.strokeStyle = '#f2c078'; c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, -d / 2); c.lineTo(w / 2, 0); c.lineTo(0, d / 2); c.lineTo(-w / 2, 0); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,226,170,0.85)';
      c.beginPath(); c.arc(0, 0, Math.min(w, d) * 0.16, 0, 6.283); c.fill();
      break;
    }
    case 'chozuya': {
      c.fillStyle = '#9aa3a6'; c.strokeStyle = 'rgba(255,250,240,0.9)'; c.lineWidth = 1.2;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = 'rgba(150,210,226,0.95)';
      c.beginPath(); c.rect(-w * 0.26, -d * 0.26, w * 0.52, d * 0.52); c.fill();
      break;
    }
    case 'ema': {
      c.fillStyle = '#8a5a3c';
      c.beginPath(); c.rect(-w / 2, -d * 0.2, w, Math.max(3.2, d * 0.4)); c.fill();
      c.fillStyle = '#f4e6c8';
      for (let i = 0; i < 4; i++) c.fillRect(-w / 2 + 2 + i * ((w - 4) / 4), -d * 0.36, (w - 4) / 4 - 2, d * 0.3);
      break;
    }
    case 'omikuji': {
      c.fillStyle = '#c8452f'; c.strokeStyle = 'rgba(255,244,228,0.92)'; c.lineWidth = 1.2;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#fbf3e3'; c.fillRect(-w * 0.16, -d * 0.4, w * 0.32, d * 0.5);
      break;
    }
    case 'greenhouse': {
      c.fillStyle = 'rgba(186,228,220,0.88)'; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.5;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(120,170,160,0.65)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, -d / 2); c.lineTo(0, d / 2); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke();
      break;
    }
    case 'flowerstall': {
      c.fillStyle = '#e7799a'; c.strokeStyle = 'rgba(255,246,228,0.95)'; c.lineWidth = 1.3;
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill(); c.stroke();
      c.fillStyle = '#8fbf8a';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-w * 0.26 + i * w * 0.26, 0, Math.max(1.8, w * 0.1), 0, 6.283); c.fill(); }
      break;
    }
    default: {
      c.fillStyle = '#7a6a58';
      c.beginPath(); c.rect(-w / 2, -d / 2, w, d); c.fill();
    }
  }
  c.restore();
}

function mapDrawTownName(c, town) {
  const x = mapMX(town.label.x), y = mapMY(town.label.z);
  const name = (typeof I18N !== 'undefined') ? I18N.t(town.name) : town.name;
  const latin = name !== town.name;
  c.save();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = latin ? '700 23px ' + MAP_SERIF : '700 40px ' + MAP_SERIF;
  try { c.letterSpacing = latin ? '5px' : '7px'; } catch (e) { }
  c.strokeStyle = 'rgba(252,246,234,0.96)'; c.lineWidth = latin ? 7 : 9;
  c.strokeText(name, x, y);
  c.fillStyle = '#b24a6a';
  c.fillText(name, x, y);
  c.font = '700 11px ' + MAP_SANS;
  try { c.letterSpacing = '4px'; } catch (e) { }
  c.strokeStyle = 'rgba(252,246,234,0.92)'; c.lineWidth = 4;
  c.strokeText(town.en, x, y + 28);
  c.fillStyle = '#e7799a';
  c.fillText(town.en, x, y + 28);
  try { c.letterSpacing = '0px'; } catch (e) { }
  c.restore();
}

// ---------------------------------------------------------------------
//  静态底图（只构建一次）
// ---------------------------------------------------------------------
function buildMapBase() {
  const S = MAP_VIEW.ppm;
  const base = document.createElement('canvas');
  base.width = MAP_W; base.height = MAP_H;
  const c = base.getContext('2d');

  // ---- 1. 地表采样：直接调用 3D 地形同款 terrainColorAt，色彩与实景一致 ----
  const SW = 104, SH = 96;
  const stepX = (MAP_VIEW.x1 - MAP_VIEW.x0) / SW, stepZ = (MAP_VIEW.z1 - MAP_VIEW.z0) / SH;
  const small = document.createElement('canvas'); small.width = SW; small.height = SH;
  const sctx = small.getContext('2d');
  const img = sctx.createImageData(SW, SH);
  const data = img.data;
  const out = [0, 0, 0];
  for (let iz = 0; iz < SH; iz++) {
    const z = MAP_VIEW.z0 + (iz + 0.5) * stepZ;
    for (let ix = 0; ix < SW; ix++) {
      const x = MAP_VIEW.x0 + (ix + 0.5) * stepX;
      terrainColorAt(x, z, out);
      // 线性色 → 显示色（地图是平涂，不提灯，直接做 gamma 提亮）
      let r = Math.pow(clamp(out[0], 0, 1), 0.62);
      let g = Math.pow(clamp(out[1], 0, 1), 0.62);
      let b = Math.pow(clamp(out[2], 0, 1), 0.62);
      // 水面：河床低于水位处染青蓝
      const h = terrainHeight(x, z);
      if (h < WATER_Y + 0.02) {
        const d = clamp((WATER_Y + 0.02 - h) / 0.55, 0, 1);
        r = lerp(r, lerp(0.64, 0.42, d), 0.8);
        g = lerp(g, lerp(0.83, 0.65, d), 0.8);
        b = lerp(b, lerp(0.90, 0.79, d), 0.8);
      }
      // 纸色晕染，让整张图统一在绘卷的暖调里
      r = lerp(r, 0.962, 0.11); g = lerp(g, 0.922, 0.11); b = lerp(b, 0.850, 0.11);
      const i = (iz * SW + ix) * 4;
      data[i] = Math.round(clamp(r, 0, 1) * 255);
      data[i + 1] = Math.round(clamp(g, 0, 1) * 255);
      data[i + 2] = Math.round(clamp(b, 0, 1) * 255);
      data[i + 3] = 255;
    }
  }
  sctx.putImageData(img, 0, 0);
  c.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
  c.drawImage(small, 0, 0, MAP_W, MAP_H);

  // ---- 2. 溪流与朱桥 ----
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  for (let x = -110; x <= 110; x += 1) {
    const px = mapMX(x), py = mapMY(streamZ(x));
    if (x === -110) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.strokeStyle = 'rgba(120,172,202,0.82)'; c.lineWidth = 2.5 * S; c.stroke();
  c.strokeStyle = 'rgba(178,218,236,0.85)'; c.lineWidth = 1.0 * S; c.stroke();

  // 参道（村内，朱桥段留给桥面）
  const strokeSando = (z0, z1) => {
    c.beginPath();
    let first = true;
    for (let z = z0; z >= z1; z -= 0.8) {
      const px = mapMX(pathOffsetX(z)), py = mapMY(z);
      if (first) { c.moveTo(px, py); first = false; } else c.lineTo(px, py);
    }
    c.strokeStyle = 'rgba(238,226,200,0.96)'; c.lineWidth = 3.2 * S; c.stroke();
    c.strokeStyle = 'rgba(206,188,156,0.6)'; c.lineWidth = 0.9 * S; c.stroke();
  };
  strokeSando(63.2, BRIDGE.z0 + 0.4);
  strokeSando(BRIDGE.z1 - 0.4, -47.5);

  // 汤之小道（参道西侧分支 → 花霞 温泉正门，与 3D 石板路同源）
  if (typeof spaPathZ === 'function') {
    c.beginPath();
    let firstSpa = true;
    for (let x = SPA_PATH.x0; x >= SPA_PATH.x1; x -= 0.8) {
      const px = mapMX(x), py = mapMY(spaPathZ(x));
      if (firstSpa) { c.moveTo(px, py); firstSpa = false; } else c.lineTo(px, py);
    }
    c.strokeStyle = 'rgba(238,226,200,0.96)'; c.lineWidth = 2.0 * S; c.stroke();
    c.strokeStyle = 'rgba(206,188,156,0.6)'; c.lineWidth = 0.75 * S; c.stroke();
  }

  // 朱桥
  c.fillStyle = '#c8553f';
  c.fillRect(mapMX(-BRIDGE.halfW), mapMY(BRIDGE.z1), BRIDGE.halfW * 2 * S, (BRIDGE.z0 - BRIDGE.z1) * S);
  c.strokeStyle = 'rgba(255,232,206,0.9)'; c.lineWidth = 1.4;
  c.strokeRect(mapMX(-BRIDGE.halfW), mapMY(BRIDGE.z1), BRIDGE.halfW * 2 * S, (BRIDGE.z0 - BRIDGE.z1) * S);
  c.beginPath(); c.moveTo(mapMX(0), mapMY(BRIDGE.z1)); c.lineTo(mapMX(0), mapMY(BRIDGE.z0));
  c.strokeStyle = 'rgba(120,40,30,0.45)'; c.lineWidth = 1.2; c.stroke();

  // ---- 3. 樱花村范围虚线 ----
  c.save();
  c.setLineDash([7, 6]); c.lineWidth = 2.2;
  c.strokeStyle = 'rgba(214,120,148,0.62)';
  // 村界外扩：西至花霞温泉后院、东至水车小屋与花隐舍、北至见晴台、稻荷小社与见晴台对面的樱丘站
  mapRoundRect(c, mapMX(-76), mapMY(-100), 144 * S, 166.5 * S, 14); c.stroke();
  c.restore();
  // 樱丘环线（慢车轨道）：绕村一周的闭合线路，站内段沿 z≈-94.2 经过樱丘站
  if (typeof railLoopTable === 'function') {
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    const T = railLoopTable();
    // 路基底色（浅米色细带，让环线在地图上看得清）
    c.strokeStyle = 'rgba(246,236,214,0.55)'; c.lineWidth = 5.5;
    c.beginPath();
    for (let i = 0; i <= T.N; i += 8) { const px = mapMX(T.xs[i]), py = mapMY(T.zs[i]); if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); }
    c.stroke();
    // 轨枕虚线
    c.setLineDash([5, 4]); c.lineWidth = 1.8; c.strokeStyle = 'rgba(138,74,58,0.62)';
    c.beginPath();
    for (let i = 0; i <= T.N; i += 8) { const px = mapMX(T.xs[i]), py = mapMY(T.zs[i]); if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); }
    c.stroke();
    c.restore();
  }

  // ---- 4. 樱树（与 ALL_TREES 同源） ----
  const trees = (typeof ALL_TREES !== 'undefined' && ALL_TREES) ? ALL_TREES : TREE_SPECS;
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    const px = mapMX(t.x), py = mapMY(t.z), r = clamp(2.4 * t.s, 2.0, 6.2);
    c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2);
    c.fillStyle = 'rgba(246,184,206,0.80)'; c.fill();
    c.beginPath(); c.arc(px - r * 0.22, py - r * 0.22, r * 0.42, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,226,237,0.92)'; c.fill();
  }

  // ---- 5. 建筑（MAP_BUILDINGS 全量，一处不漏） ----
  for (let i = 0; i < MAP_BUILDINGS.length; i++) mapDrawBuilding(c, MAP_BUILDINGS[i]);

  // ---- 6. 镇名与地标文字 ----
  for (let i = 0; i < TOWN_ORDER.length; i++) mapDrawTownName(c, TOWNS[TOWN_ORDER[i]]);
  mapLabel(c, '古寺 · 樱云殿', TEMPLE.x, TEMPLE.z - 10.8, { size: 15, color: '#8a3f34' });
  mapLabel(c, '春风茶屋', TEA.x + 1.5, TEA.z + 8.8, { size: 14, color: '#6d4c38' });
  mapLabel(c, '五重塔', -25.5, -30.8, { size: 13, color: '#3d4a61' });
  mapLabel(c, '朱桥', -8.6, -4.8, { size: 12.5, color: '#a5453a', dx: 0 });
  mapLabel(c, '参道', -6.2, 14.0, { size: 12.5, color: '#7a6a52' });
  mapLabel(c, '汤之小道', -25.0, 8.4, { size: 11, color: '#7a6a52' });
  mapLabel(c, '花霞 温泉', -53.5, 0.8, { size: 12.5, color: '#3f5a78' });
  mapLabel(c, '樱丘站牌', -8.8, -88.8, { size: 11.5, color: '#8a4a3a' });
  mapLabel(c, '南町新街', -11.2, 49.0, { size: 13, color: '#8a4a5a' });
  mapLabel(c, '夜祭屋台 · 朝市', -11.4, 54.4, { size: 11, color: '#a04a62' });
  mapLabel(c, '町街朝市', 28.6, 9.6, { size: 10.5, color: '#7a6a3a' });
  mapLabel(c, '南门', 7.4, 66.4, { size: 12, color: '#7a5a44' });
  mapLabel(c, '村界木栅', 40.0, 67.4, { size: 10.5, color: '#7a6a52' });
  // 寺町与外围新地标
  mapLabel(c, '手水舍 · 绘马', 11.6, -50.2, { size: 10.5, color: '#6d6a62' });
  mapLabel(c, '社务所', -17.8, -56.2, { size: 11, color: '#6d4c38' });
  mapLabel(c, '稻荷小社', -13.4, -73.6, { size: 11.5, color: '#a5453a' });
  mapLabel(c, '千本鸟居', -17.0, -62.4, { size: 10.5, color: '#a5453a' });
  mapLabel(c, '邮便局', 27.2, -52.6, { size: 11, color: '#8a4a3a' });
  mapLabel(c, '花屋 花霞', -27.6, -54.8, { size: 11, color: '#8a4a5a' });
  mapLabel(c, '温室', -37.6, -60.0, { size: 10, color: '#4f7a5a' });
  mapLabel(c, '花隐舍', 27.4, -62.4, { size: 11, color: '#6d4c38' });
  mapLabel(c, '见晴台', 14.2, -80.0, { size: 11.5, color: '#3d4a61' });
  mapLabel(c, '野点茶席', 0.2, -82.6, { size: 10, color: '#7a6a52' });
  mapLabel(c, '水车小屋', 37.0, 3.6, { size: 11, color: '#4f6f78' });
  mapLabel(c, '舟小屋', -16.6, 1.2, { size: 11, color: '#4f6f78' });
  mapLabel(c, '樱丘站', 5.5, -85.4, { size: 12, color: '#8a4a3a' });
  mapLabel(c, '小春屋', 36.4, -39.4, { size: 10.5, color: '#6d4c38' });
  mapLabel(c, '祭囃子太鼓台', 12.2, 41.4, { size: 10, color: '#8a4a5a' });

  return base;
}

// ---------------------------------------------------------------------
//  动态叠绘：玩家
// ---------------------------------------------------------------------
function mapDrawPlayer(c, time) {
  if (typeof player === 'undefined' || !player) return;
  const x = mapMX(player.x), y = mapMY(player.z);
  // 世界前向 = (-sin yaw, -cos yaw)；画布 x 向右、z 向下
  const ang = Math.atan2(-Math.cos(player.yaw), -Math.sin(player.yaw));
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.0);
  c.save();
  c.beginPath(); c.arc(x, y, 15 + pulse * 4, 0, Math.PI * 2);
  c.fillStyle = 'rgba(232,85,122,0.15)'; c.fill();
  c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(13, 0); c.lineTo(-8, 8.5); c.lineTo(-4, 0); c.lineTo(-8, -8.5); c.closePath();
  c.fillStyle = '#e8557a'; c.fill();
  c.strokeStyle = '#fffaf0'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
  c.restore();
}

function renderMapLive(time) {
  const ctx = mapState.ctx;
  if (!ctx || !mapState.base) return;
  const t = time || 0;
  ctx.clearRect(0, 0, MAP_W, MAP_H);
  ctx.drawImage(mapState.base, 0, 0);
  mapDrawPlayer(ctx, t);
}

// ---------------------------------------------------------------------
//  侧栏信息（村名卡片 / 当前位置）
// ---------------------------------------------------------------------
function mapBuildTowns() {
  const host = dom.mapTowns;
  if (!host) return;
  host.innerHTML = '';
  mapState.cards = {};
  mapState.cardIds = [];
  function addCard(id, name, en, blurb) {
    const card = document.createElement('div'); card.className = 'map-town'; card.dataset.town = id;
    const head = document.createElement('div'); head.className = 'map-town-head';
    const nm = document.createElement('span'); nm.className = 'map-town-name'; nm.textContent = name;
    const enEl = document.createElement('span'); enEl.className = 'map-town-en'; enEl.textContent = en;
    const here = document.createElement('span'); here.className = 'map-town-here'; here.textContent = '当前位置';
    head.appendChild(nm); head.appendChild(enEl); head.appendChild(here);
    const blurbEl = document.createElement('p'); blurbEl.className = 'map-town-blurb'; blurbEl.textContent = blurb;
    const meta = document.createElement('div'); meta.className = 'map-town-meta';
    const chipTower = document.createElement('span'); chipTower.className = 'map-chip on';
    const dot = document.createElement('i'); chipTower.appendChild(dot);
    const towerTxt = document.createElement('span'); towerTxt.textContent = '樱花村 · 四时皆春';
    chipTower.appendChild(towerTxt);
    const chipCount = document.createElement('span'); chipCount.className = 'map-chip';
    meta.appendChild(chipTower); meta.appendChild(chipCount);
    card.appendChild(head); card.appendChild(blurbEl); card.appendChild(meta);
    host.appendChild(card);
    mapState.cards[id] = { card: card, here: here, chipCount: chipCount, _count: -1 };
    mapState.cardIds.push(id);
  }
  for (let i = 0; i < TOWN_ORDER.length; i++) {
    const id = TOWN_ORDER[i], t = TOWNS[id];
    addCard(id, t.name, t.en, t.blurb);
  }
}

// 玩家在村中的大致位置（用于侧栏「当前位置」与村名卡片）
function mapWhereLabel() {
  if (typeof player === 'undefined' || !player) return '樱花村';
  const x = player.x, z = player.z;
  if (typeof houseFloorAt === 'function' && typeof ENTER_HOUSES !== 'undefined') {
    for (let i = 0; i < ENTER_HOUSES.length; i++) {
      const h = ENTER_HOUSES[i];
      if (Math.hypot(x - h.x, z - h.z) < 9 && houseFloorAt(x, z) !== null) return h.name + ' · 室内';
    }
  }
  if (Math.hypot(x - 9.5, z + 78.5) < 9) return '见晴台';
  if (Math.hypot(x - 5.6, z + 79.2) < 7) return '野点茶席';
  if (Math.hypot(x + 12.5, z + 68.5) < 9 || Math.hypot(x + 9.6, z + 61.4) < 6.5) return '稻荷小社 · 千本鸟居';
  if (Math.hypot(x - 22.5, z + 52.0) < 8) return '邮便局';
  if (Math.hypot(x + 17.8, z + 52.0) < 8) return '社务所';
  if (Math.hypot(x + 28.0, z + 58.0) < 9) return '花屋 花霞 · 温室';
  if (Math.hypot(x - 24.5, z + 62.0) < 8) return '花隐舍';
  if (typeof STATION_SITE !== 'undefined' && STATION_SITE &&
      (Math.hypot(x - STATION_SITE.px, z - STATION_SITE.pz) < 11.5 || Math.hypot(x - STATION_SITE.hx, z - STATION_SITE.hz) < 7.5 || Math.hypot(x - STATION.x, z - STATION.z) < 6)) return '樱丘站';
  if (Math.hypot(x + 11.8, z + 3.0) < 9) return '舟小屋 · 栈桥';
  if (Math.hypot(x - 34.0, z - 0.8) < 8) return '水车小屋';
  if (Math.hypot(x - 33.6, z + 35.0) < 8) return '小春屋';
  if (Math.hypot(x - 8.9, z - 44.4) < 7) return '祭囃子太鼓台';
  if (Math.hypot(x + 7.2, z + 10.9) < 7) return '溪畔钓台';
  if (z < -39.5) return '古寺 · 樱云殿';
  if (Math.hypot(x - TEA.x, z - TEA.z) < 9.5) return '春风茶屋';
  if (Math.abs(x) <= 3 && z <= 2.4 && z >= -11.6) return '朱桥';
  if (z < -11.6) return '参道北段';
  const festSess = (typeof FESTIVAL !== 'undefined' && FESTIVAL && FESTIVAL.state) ? FESTIVAL.state.session : '';
  if (Math.abs(x) > 21 && z > -4 && z < 30) return festSess === 'morning' ? '町街 · 朝市' : '町街';
  if (z > 63.4) return '南门';
  if (z > 45.5) {
    if (Math.abs(x) < 12 && festSess === 'night') return '南町新街 · 夜祭屋台';
    if (Math.abs(x) < 12 && festSess === 'morning') return '南町新街 · 朝市';
    return '南町新街';
  }
  if (z > 40) return '南口';
  if (Math.abs(x) > 24) return '村外草坡';
  return '樱花村';
}

function mapUpdateInfo(force) {
  if (typeof player === 'undefined' || !player) return;
  const where = '当前位置 · ' + mapWhereLabel();
  if (force || where !== mapState.lastWhere) {
    mapState.lastWhere = where;
    if (dom.mapWhere) dom.mapWhere.textContent = where;
  }
  const ids = mapState.cardIds || TOWN_ORDER;
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const card = mapState.cards && mapState.cards[id];
    if (!card) continue;
    card.card.classList.add('here');
    card.here.style.display = '';
    // 建筑数直接统计 MAP_BUILDINGS（与场景同源），打开地图时重算
    let count = 0;
    for (let k = 0; k < MAP_BUILDINGS.length; k++) {
      const b = MAP_BUILDINGS[k];
      if (b.town === id && b.kind !== 'bench') count++;
    }
    if (force || card._count !== count) {
      card._count = count;
      card.chipCount.textContent = '建筑 ' + count + ' 处';
    }
  }
}

// ---------------------------------------------------------------------
//  打开 / 关闭 / 刷新
// ---------------------------------------------------------------------
function mapDirty() {
  mapState.dirty = true;
  if (mapState.open) {
    renderMapLive(0);
    mapUpdateInfo(true);
  }
}

function initMapUi() {
  mapBuildTowns();
  mapUpdateInfo(true);
}

function initMapCanvas() {
  if (!dom.mapCanvas) dom.mapCanvas = $('map-canvas');
  const cv = dom.mapCanvas;
  if (!cv) return;
  mapState.canvas = cv;
  if (cv.width !== MAP_W) cv.width = MAP_W;
  if (cv.height !== MAP_H) cv.height = MAP_H;
  mapState.ctx = cv.getContext('2d');
}

function openMap() {
  if (typeof gameMode !== 'undefined' && gameMode !== 'play') return;
  if (ui.mapOpen) return;
  if (ui.helpOpen && typeof closeHelp === 'function') closeHelp();
  if (typeof lookRelease === 'function') lookRelease();
  ui.mapOpen = true;
  mapState.open = true;
  initMapCanvas();
  if (!mapState.base) {
    mapState.base = buildMapBase();
    mapState.dirty = false;
  }
  if (!mapState.cards) mapBuildTowns();
  if (dom.mapPanel) { dom.mapPanel.classList.add('open'); dom.mapPanel.setAttribute('aria-hidden', 'false'); }
  if (dom.mapBackdrop) dom.mapBackdrop.classList.add('open');
  if (dom.btnMap) dom.btnMap.classList.add('active');
  document.body.classList.add('map-open');
  if (typeof audioClick === 'function') audioClick(true);
  mapState.lastDraw = 0; mapState.lastInfo = 0;
  renderMapLive(0);
  mapUpdateInfo(true);
  if (typeof updatePrompt === 'function') updatePrompt(true);
  if (typeof lookSetUi === 'function') lookSetUi();
}

function closeMap() {
  if (!ui.mapOpen && !mapState.open) return;
  ui.mapOpen = false;
  mapState.open = false;
  if (dom.mapPanel) { dom.mapPanel.classList.remove('open'); dom.mapPanel.setAttribute('aria-hidden', 'true'); }
  if (dom.mapBackdrop) dom.mapBackdrop.classList.remove('open');
  if (dom.btnMap) dom.btnMap.classList.remove('active');
  document.body.classList.remove('map-open');
  if (typeof audioClick === 'function') audioClick(true);
  if (typeof updatePrompt === 'function') updatePrompt(true);
  if (typeof lookSetUi === 'function') lookSetUi();
}

function toggleMap() { if (ui.mapOpen) closeMap(); else openMap(); }

function updateMapFrame(time) {
  if (!mapState.open) return;
  if (time - mapState.lastDraw < 0.033) return;
  mapState.lastDraw = time;
  renderMapLive(time);
  if (time - mapState.lastInfo > 0.2) {
    mapState.lastInfo = time;
    mapUpdateInfo(false);
  }
}

if (typeof window !== 'undefined') {
  // 语言切换：底图上的地名标注需要按新语言重绘（侧栏文字由 i18n 引擎自动重译）
  if (typeof I18N !== 'undefined' && I18N.onChange) {
    I18N.onChange(function () {
      mapState.base = null; mapState.dirty = true; mapState.lastWhere = '';
      if (mapState.open) {
        mapState.base = buildMapBase(); mapState.dirty = false;
        renderMapLive(0); mapUpdateInfo(true);
      }
    });
  }
  window.MAP_DEBUG = {
    view: MAP_VIEW, state: mapState,
    openMap: openMap, closeMap: closeMap, toggleMap: toggleMap,
    rebuild: () => { mapState.base = buildMapBase(); mapState.dirty = false; if (mapState.open) renderMapLive(0); },
    counts: () => {
      const out = {};
      for (let i = 0; i < MAP_BUILDINGS.length; i++) {
        const b = MAP_BUILDINGS[i], k = b.town + ':' + b.kind;
        out[k] = (out[k] || 0) + 1;
      }
      return out;
    }
  };
}
