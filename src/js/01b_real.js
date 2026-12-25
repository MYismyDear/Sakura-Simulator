/* =====================================================================
 *  01b · 真实感重构核心：程序化 PBR 贴图（color + roughness + bump）
 *        / 环境光照 IBL（外接 HDRI + 程序化降级）
 *        / Lambert → Standard 全局材质升级
 *        / 外接 CC0 资产（HDRI / GLB / 地表贴图）加载与失败降级
 * ===================================================================== */
'use strict';

// r152+ 色彩空间常量在 r128 中的等价别名（渲染器内部使用 outputEncoding / sRGBEncoding）
if (typeof THREE !== 'undefined') {
  if (THREE.SRGBColorSpace === undefined) THREE.SRGBColorSpace = 'srgb';
  if (THREE.LinearSRGBColorSpace === undefined) THREE.LinearSRGBColorSpace = 'linear';
  if (THREE.NoColorSpace === undefined) THREE.NoColorSpace = '';
}

const REAL = {
  ready: false,
  pbr: {},
  mats: [],
  env: { ready: false, source: 'none', rt: null, tex: null, errors: [] },
  ext: { hdri: 'idle', glb: 'idle', ground: 'idle' },
  envScale: 0.7,
  glb: null
};
if (typeof window !== 'undefined') window.REAL = REAL;

// 外接公开免费资产（CC0 / 开源示例模型）；任何一步失败都静默回退到程序化替代品
const REAL_CDN = {
  rgbeLoader: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/RGBELoader.js',
  hdri: 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloppenheim_02_1k.hdr',
  groundAlbedo: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_grass_rock/aerial_grass_rock_diff_1k.jpg',
  lanternGlb: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Lantern/glTF-Binary/Lantern.glb'
};

// =====================================================================
//  可平铺噪声工具
// =====================================================================
function realHash2(ix, iy, seed) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function realVNoise(x, y, per, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const x0 = ((ix % per) + per) % per, x1 = (x0 + 1) % per;
  const y0 = ((iy % per) + per) % per, y1 = (y0 + 1) % per;
  const a = realHash2(x0, y0, seed), b = realHash2(x1, y0, seed);
  const c = realHash2(x0, y1, seed), d = realHash2(x1, y1, seed);
  const top = a + (b - a) * sx, bot = c + (d - c) * sx;
  return top + (bot - top) * sy;
}
// 平铺 fbm：u,v ∈ [0,1)，返回 0..1
function realFbm(u, v, freq, oct, seed) {
  let s = 0, amp = 0.5, norm = 0, f = freq;
  for (let i = 0; i < oct; i++) {
    s += amp * realVNoise(u * f, v * f, f, seed + i * 31);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return s / norm;
}
// 平铺 Worley：返回 [F1, F2, 最近胞元随机值]
function realWorley(u, v, cells, seed) {
  const x = u * cells, y = v * cells;
  const cx = Math.floor(x), cy = Math.floor(y);
  let f1 = 9, f2 = 9, id = 0;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox, gy = cy + oy;
      const wx = ((gx % cells) + cells) % cells, wy = ((gy % cells) + cells) % cells;
      const px = gx + realHash2(wx, wy, seed), py = gy + realHash2(wx, wy, seed + 91);
      const dx = px - x, dy = py - y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < f1) { f2 = f1; f1 = d; id = realHash2(wx, wy, seed + 173); }
      else if (d < f2) f2 = d;
    }
  }
  return [f1, f2, id];
}

// =====================================================================
//  PBR 贴图组生成：一次遍历同时输出 colorMap / bumpMap / roughnessMap
// =====================================================================
function realBuildPBRSet(size, shadeFn, opts) {
  const o = opts || {};
  const step = size >= 512 ? 4 : 2;              // bump / roughness 取色图网格的 1/step，同一次遍历顺带采样
  const bs = o.bumpSize || Math.round(size / step);
  const mkCv = s => { const c = document.createElement('canvas'); c.width = c.height = s; return c; };
  const cvA = mkCv(size), cvB = mkCv(bs), cvR = mkCv(bs);
  const ctxA = cvA.getContext('2d'), ctxB = cvB.getContext('2d'), ctxR = cvR.getContext('2d');
  const imgA = ctxA.createImageData(size, size), imgB = ctxB.createImageData(bs, bs), imgR = ctxR.createImageData(bs, bs);
  const dA = imgA.data, dB = imgB.data, dR = imgR.data;
  const out = { r: 0, g: 0, b: 0, h: 0.5, ro: 0.85 };
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    const by = Math.floor(y / step), hb = (y % step) === 0 && by < bs;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      shadeFn(u, v, out);
      const i = (y * size + x) * 4;
      dA[i] = clamp(out.r, 0, 255); dA[i + 1] = clamp(out.g, 0, 255); dA[i + 2] = clamp(out.b, 0, 255); dA[i + 3] = 255;
      if (hb && (x % step) === 0) {
        const bx = Math.floor(x / step);
        if (bx < bs) {
          const j = (by * bs + bx) * 4;
          const h = clamp(out.h, 0, 1) * 255, ro = clamp(out.ro, 0, 1) * 255;
          dB[j] = dB[j + 1] = dB[j + 2] = h; dB[j + 3] = 255;
          dR[j] = dR[j + 1] = dR[j + 2] = ro; dR[j + 3] = 255;
        }
      }
    }
  }
  ctxA.putImageData(imgA, 0, 0); ctxB.putImageData(imgB, 0, 0); ctxR.putImageData(imgR, 0, 0);
  const mk = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = MAX_ANISO || 4;
    if (srgb) t.encoding = THREE.sRGBEncoding;
    t.needsUpdate = true;
    return t;
  };
  const set = {
    map: mk(cvA, true), bumpMap: mk(cvB, false), roughnessMap: mk(cvR, false),
    bumpScale: o.bumpScale === undefined ? 0.35 : o.bumpScale,
    envBase: o.envBase === undefined ? 0.45 : o.envBase,
    metalness: o.metalness || 0
  };
  set.map.userData = { pbr: set };
  return set;
}

// ---- 各材质配方 ----
function realStoneShade(base, seed, mossAmt) {
  const br = base[0], bg = base[1], bb = base[2];
  return function (u, v, o) {
    const n1 = realFbm(u, v, 3, 5, seed);
    const n2 = realFbm(u, v, 12, 4, seed + 7);
    const n3 = realFbm(u, v, 40, 3, seed + 13);
    const w = realWorley(u, v, 6, seed + 21);
    const edge = w[1] - w[0];
    const crack = (1 - smoothstep(0.0, 0.026, edge)) * 0.55;
    const pit = smoothstep(0.74, 0.92, realFbm(u, v, 26, 3, seed + 37));
    const moss = smoothstep(0.56, 0.84, realFbm(u, v, 3, 4, seed + 51)) * mossAmt * 0.75;
    const grime = smoothstep(0.5, 0.85, realFbm(u, v, 5, 4, seed + 67)) * 0.3;
    const speck = (n3 - 0.5) * 30 + (realHash2((u * 512) | 0, (v * 512) | 0, seed + 77) - 0.5) * 26;
    let m = 0.9 + (n1 - 0.5) * 0.34 + (n2 - 0.5) * 0.3 + (w[2] - 0.5) * 0.1;
    m *= 1 - crack * 0.17 - pit * 0.12 - grime * 0.16;
    let r = br * m + speck, g = bg * m + speck, b = bb * m + speck;
    r = lerp(r, 110, moss * 0.42); g = lerp(g, 122, moss * 0.42); b = lerp(b, 88, moss * 0.42);
    const hue = (realFbm(u, v, 2, 3, seed + 91) - 0.5) * 20;
    o.r = r + hue; o.g = g + hue * 0.45; o.b = b - hue * 0.55;
    o.h = 0.6 + (n2 - 0.5) * 0.42 + (n1 - 0.5) * 0.22 - crack * 0.32 - pit * 0.2 - moss * 0.06;
    o.ro = 0.84 + (n1 - 0.5) * 0.14 + crack * 0.06 + moss * 0.05 - 0.03;
  };
}

function realWoodShade(base, seed, darkLine) {
  const br = base[0], bg = base[1], bb = base[2];
  return function (u, v, o) {
    // 纵向木纹：沿 v 方向拉伸的湍流 + 年轮线
    const warp = realFbm(u, v, 2, 4, seed) * 0.16;
    const grainX = u * 10 + warp * 5 + realFbm(u, v * 0.35, 3, 3, seed + 11) * 1.4;
    const ring = Math.pow(Math.abs(Math.sin(grainX * Math.PI)), 0.65);
    const fine = realFbm(u * 1.0, v * 0.16, 28, 4, seed + 23);
    const streak = realFbm(u, v * 0.25, 18, 4, seed + 31);
    const k = realWorley(u * 1.0, v * 0.5, 3, seed + 41);
    const knot = (k[2] > 0.86) ? 1 - smoothstep(0.05, 0.22, k[0]) : 0;
    const tone = 0.8 + ring * 0.2 + (streak - 0.5) * 0.42 + (fine - 0.5) * 0.3;
    const dk = (1 - ring) * darkLine + knot * 0.35 + Math.max(0, (0.5 - streak)) * 0.25;
    const m = tone * (1 - dk * 0.55);
    o.r = br * m; o.g = bg * m; o.b = bb * m;
    // 木纹深浅微暖色偏移
    const warm = (realFbm(u, v, 3, 3, seed + 53) - 0.5) * 16;
    o.r += warm; o.g += warm * 0.6; o.b += warm * 0.25;
    o.h = 0.55 + ring * 0.3 + (streak - 0.5) * 0.4 - knot * 0.35;
    o.ro = 0.62 + (streak - 0.5) * 0.2 + dk * 0.1 - 0.02;
  };
}

function realPlasterShade(seed) {
  return function (u, v, o) {
    const n1 = realFbm(u, v, 4, 5, seed);
    const n2 = realFbm(u, v, 18, 4, seed + 9);
    const n3 = realFbm(u, v, 60, 2, seed + 17);
    const stain = smoothstep(0.55, 0.86, realFbm(u, v, 3, 4, seed + 25));
    const w = realWorley(u, v, 3, seed + 33);
    const hair = (1 - smoothstep(0.0, 0.02, w[1] - w[0])) * 0.5;
    const m = 0.97 + (n1 - 0.5) * 0.1 + (n2 - 0.5) * 0.08 + (n3 - 0.5) * 0.05 - stain * 0.07 - hair * 0.1;
    o.r = 243 * m; o.g = 236 * m; o.b = 222 * m - stain * 4;
    o.h = 0.5 + (n2 - 0.5) * 0.5 + (n3 - 0.5) * 0.3 - hair * 0.4;
    o.ro = 0.9 + (n1 - 0.5) * 0.08 + stain * 0.04;
  };
}

// 屋顶瓦片细节（近白细节贴图，颜色交给顶点色）：4 列筒瓦 × 4 层叠瓦
function realRoofShade(seed) {
  return function (u, v, o) {
    const cu = u * 4, cv = v * 4;
    const fu = cu - Math.floor(cu), fv = cv - Math.floor(cv);
    const colId = Math.floor(cu), rowId = Math.floor(cv);
    const rnd = realHash2(colId, rowId, seed);
    // 筒瓦横截面：两侧为瓦沟（暗、低），中间拱起（亮、高）
    const profile = Math.pow(Math.sin(clamp(fu, 0, 1) * Math.PI), 0.62);
    // 叠瓦：每层下缘压住下一层 → 上缘暗影线 + 向下渐亮
    const lip = 1 - smoothstep(0.0, 0.09, fv);            // 层间阴影线
    const body = 0.86 + 0.16 * Math.pow(fv, 0.7);
    const n = realFbm(u, v, 10, 4, seed + 5);
    const nf = realFbm(u, v, 44, 3, seed + 13);
    const moss = smoothstep(0.6, 0.86, realFbm(u, v, 4, 4, seed + 29)) * smoothstep(0.35, 0.0, fv) * 0.55;
    let m = (0.7 + 0.34 * profile) * body * (1 - lip * 0.5) * (0.93 + (n - 0.5) * 0.2 + (nf - 0.5) * 0.1 + (rnd - 0.5) * 0.1);
    let r = 224 * m, g = 227 * m, b = 232 * m;
    r = lerp(r, 120, moss); g = lerp(g, 132, moss); b = lerp(b, 104, moss);
    o.r = r; o.g = g; o.b = b;
    o.h = 0.18 + profile * 0.52 + fv * 0.34 - lip * 0.3 + (nf - 0.5) * 0.12;
    o.ro = 0.64 + (n - 0.5) * 0.14 + (1 - profile) * 0.1 + moss * 0.08;
  };
}

// 近白微粒细节（用于 plain 通用桶）
function realMicroShade(seed) {
  return function (u, v, o) {
    const n1 = realFbm(u, v, 6, 4, seed);
    const n2 = realFbm(u, v, 32, 3, seed + 7);
    const sp = realHash2((u * 512) | 0, (v * 512) | 0, seed + 13) - 0.5;
    const m = 0.94 + (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.12 + sp * 0.08;
    o.r = 238 * m; o.g = 236 * m; o.b = 232 * m;
    o.h = 0.5 + (n2 - 0.5) * 0.6 + sp * 0.3;
    o.ro = 0.8 + (n1 - 0.5) * 0.16;
  };
}

// 和纸 / 障子纸（窗纸、灯笼、门帘发光面）
function realShojiShade(seed) {
  return function (u, v, o) {
    const fib = realFbm(u * 1.0, v * 0.4, 22, 3, seed) * 0.5 + realFbm(u * 0.4, v, 22, 3, seed + 7) * 0.5;
    const cloud = realFbm(u, v, 3, 4, seed + 13);
    const m = 0.9 + (fib - 0.5) * 0.16 + (cloud - 0.5) * 0.12;
    o.r = 255 * m; o.g = 244 * m; o.b = 226 * m;
    o.h = 0.5 + (fib - 0.5) * 0.5;
    o.ro = 0.8 + (cloud - 0.5) * 0.1;
  };
}

// 冰面：裂纹 + 霜花，低粗糙度
function realIceShade(seed) {
  return function (u, v, o) {
    const w = realWorley(u, v, 4, seed);
    const edge = w[1] - w[0];
    const crack = 1 - smoothstep(0.0, 0.035, edge);
    const w2 = realWorley(u + 0.37, v + 0.61, 9, seed + 19);
    const crack2 = (1 - smoothstep(0.0, 0.03, w2[1] - w2[0])) * 0.5;
    const frost = smoothstep(0.5, 0.82, realFbm(u, v, 5, 4, seed + 31));
    const n = realFbm(u, v, 8, 4, seed + 43);
    const m = 0.93 + (n - 0.5) * 0.12 + frost * 0.07;
    o.r = 214 * m + crack * 70 + crack2 * 40;
    o.g = 236 * m + crack * 60 + crack2 * 34;
    o.b = 250 * m + crack * 40 + crack2 * 22;
    o.h = 0.62 + (n - 0.5) * 0.25 - crack * 0.5 - crack2 * 0.3 + frost * 0.1;
    o.ro = 0.06 + frost * 0.2 + crack * 0.22 + (n - 0.5) * 0.06;
  };
}

// 地表灰度细节（与顶点色相乘：中灰偏亮、多尺度团块）
function realGroundShade(seed) {
  return function (u, v, o) {
    const n1 = realFbm(u, v, 4, 5, seed);
    const n2 = realFbm(u, v, 16, 4, seed + 9);
    const n3 = realFbm(u, v, 64, 3, seed + 17);
    const w = realWorley(u, v, 7, seed + 25);
    const clump = smoothstep(0.55, 0.85, w[0] < 0.3 ? 0.8 : n1) * 0.25;
    const peb = (1 - smoothstep(0.08, 0.3, w[0])) * 0.2;
    const m = 0.84 + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.24 + (n3 - 0.5) * 0.18 + clump - peb;
    o.r = 214 * m; o.g = 216 * m; o.b = 204 * m;
    const blade = realHash2((u * 700) | 0, (v * 260) | 0, seed + 51) - 0.5;
    o.h = 0.45 + (n2 - 0.5) * 0.5 + (n3 - 0.5) * 0.35 + blade * 0.35 + peb * 0.4;
    o.ro = 0.86 + (n1 - 0.5) * 0.16 + peb * 0.06;
  };
}

// 生成全部 PBR 贴图组，并把原有 TEX.* 的 colorMap 替换为高细节版本（保持平均色一致，不影响顶点色校准）
function initRealTextures() {
  if (REAL.ready) return;
  const P = REAL.pbr;
  P.stone = realBuildPBRSet(512, realStoneShade([156, 153, 146], 101, 0.36), { bumpScale: 0.32, envBase: 0.4 });
  P.wood = realBuildPBRSet(512, realWoodShade([166, 121, 84], 211, 0.5), { bumpScale: 0.3, envBase: 0.42 });
  P.woodDark = realBuildPBRSet(512, realWoodShade([90, 60, 49], 311, 0.62), { bumpScale: 0.32, envBase: 0.42 });
  P.plaster = realBuildPBRSet(512, realPlasterShade(411), { bumpScale: 0.18, envBase: 0.4 });
  P.roof = realBuildPBRSet(512, realRoofShade(511), { bumpScale: 0.55, envBase: 0.5 });
  P.micro = realBuildPBRSet(256, realMicroShade(611), { bumpScale: 0.22, envBase: 0.42 });
  P.shoji = realBuildPBRSet(256, realShojiShade(711), { bumpScale: 0.12, envBase: 0.22 });
  P.ice = realBuildPBRSet(512, realIceShade(811), { bumpScale: 0.4, envBase: 1.8, metalness: 0.04 });
  P.groundDetail = realBuildPBRSet(512, realGroundShade(911), { bumpScale: 0.3, envBase: 0.38 });
  P.groundDetail.map.repeat.set(38, 74);
  P.groundDetail.bumpMap.repeat.set(38, 74);
  P.groundDetail.roughnessMap.repeat.set(38, 74);
  // 屋顶瓦片平铺密度：8 垄 × 12 层（与屋顶几何瓦垄数一致）
  P.roof.map.repeat.set(2, 3); P.roof.bumpMap.repeat.set(2, 3); P.roof.roughnessMap.repeat.set(2, 3);

  // 把原有基础贴图升级为新细节版本（桥板、灯笼、街町等仍直接引用 TEX.* 的旧代码一并受益）
  const swap = (tex, set) => {
    if (!tex || !set) return;
    tex.image = set.map.image;
    tex.userData = tex.userData || {};
    tex.userData.pbr = set;
    tex.needsUpdate = true;
  };
  swap(TEX.stone, P.stone);
  swap(TEX.woodMid, P.wood);
  swap(TEX.woodDark, P.woodDark);
  swap(TEX.plaster, P.plaster);
  swap(TEX.roof, P.roof);

  REAL.ready = true;
}

// =====================================================================
//  环境光照：程序化等距柱状环境（即时降级）+ 外接 HDRI（RGBELoader + PMREM）
// =====================================================================
function realLinearToHex(c) {
  const t = c.clone();
  if (t.convertLinearToSRGB) t.convertLinearToSRGB();
  return '#' + t.getHexString();
}
function realBuildProceduralEnv() {
  if (!renderer || !scene) return;
  try {
    const pm = new THREE.PMREMGenerator(renderer);
    pm.compileEquirectangularShader();
    const a = (typeof atmo !== 'undefined' && atmo) ? atmo : null;
    const cTop = a ? realLinearToHex(a.skyTop) : '#2c78c9';
    const cMid = a ? realLinearToHex(a.skyMid) : '#6fb8ef';
    const cHor = a ? realLinearToHex(a.skyHorizon) : '#e4f3fb';
    const cSun = a ? realLinearToHex(a.sunGlow) : '#ffe6b5';
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const g = cv.getContext('2d');
    const lg = g.createLinearGradient(0, 0, 0, 256);
    lg.addColorStop(0.0, cTop); lg.addColorStop(0.3, cMid); lg.addColorStop(0.49, cHor);
    lg.addColorStop(0.51, '#e8e2d4'); lg.addColorStop(0.62, '#9aa38d'); lg.addColorStop(1.0, '#59604f');
    g.fillStyle = lg; g.fillRect(0, 0, 512, 256);
    // 太阳高光斑 + 地平线暖光
    const sunU = 0.5 + ((a ? a.sunAz : -34) * DEG) / TAU * -1;
    const sunV = 0.5 - (a ? a.sunEl : 41) / 180;
    const sx = (((sunU % 1) + 1) % 1) * 512, sy = clamp(sunV, 0.04, 0.48) * 256;
    let rg = g.createRadialGradient(sx, sy, 0, sx, sy, 70);
    rg.addColorStop(0, 'rgba(255,252,240,1)'); rg.addColorStop(0.12, cSun); rg.addColorStop(0.5, 'rgba(255,235,200,0.28)'); rg.addColorStop(1, 'rgba(255,235,200,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 512, 256);
    g.globalCompositeOperation = 'lighter';
    rg = g.createRadialGradient(sx, 128, 0, sx, 128, 150);
    rg.addColorStop(0, 'rgba(255,230,190,0.35)'); rg.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 512, 256);
    // 四周暗角，让 IBL 有方向感
    const vg = g.createLinearGradient(0, 0, 512, 0);
    vg.addColorStop(0, 'rgba(40,60,90,0.25)'); vg.addColorStop(0.3, 'rgba(40,60,90,0)'); vg.addColorStop(0.7, 'rgba(40,60,90,0)'); vg.addColorStop(1, 'rgba(40,60,90,0.25)');
    g.fillStyle = vg; g.fillRect(0, 0, 512, 256);
    g.globalCompositeOperation = 'source-over';
    const tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    const rt = pm.fromEquirectangular(tex);
    const old = REAL.env.rt;
    REAL.env.rt = rt; REAL.env.tex = rt.texture;
    scene.environment = rt.texture;
    REAL.env.ready = true;
    REAL.env.source = 'procedural';
    if (old) old.dispose();
    tex.dispose(); pm.dispose();
  } catch (err) {
    REAL.env.errors.push('procedural env: ' + (err && err.message || err));
    console.warn('[real] 程序化环境贴图生成失败：', err);
  }
}

function realLoadScript(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    if (typeof THREE.RGBELoader === 'function') return resolve();
    const s = document.createElement('script');
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; try { s.remove(); } catch (e) { } reject(new Error('script timeout')); } }, timeoutMs || 7000);
    s.src = url; s.async = true;
    s.onload = () => { if (done) return; done = true; clearTimeout(timer); if (typeof THREE.RGBELoader === 'function') resolve(); else reject(new Error('RGBELoader missing')); };
    s.onerror = () => { if (done) return; done = true; clearTimeout(timer); try { s.remove(); } catch (e) { } reject(new Error('script error')); };
    document.head.appendChild(s);
  });
}

function realTryLoadHDRI() {
  REAL.ext.hdri = 'loading';
  realLoadScript(REAL_CDN.rgbeLoader, 7000).then(() => new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; reject(new Error('hdr timeout')); } }, 15000);
    let loader;
    try { loader = new THREE.RGBELoader(); loader.setDataType(THREE.UnsignedByteType); } catch (e) { clearTimeout(timer); reject(e); return; }
    loader.load(REAL_CDN.hdri, (hdr) => {
      if (done) { if (hdr && hdr.dispose) hdr.dispose(); return; }
      done = true; clearTimeout(timer); resolve(hdr);
    }, undefined, (err) => { if (done) return; done = true; clearTimeout(timer); reject(err || new Error('hdr load error')); });
  })).then(hdr => {
    if (!renderer || !scene) throw new Error('renderer not ready');
    const pm = new THREE.PMREMGenerator(renderer);
    pm.compileEquirectangularShader();
    const rt = pm.fromEquirectangular(hdr);
    const old = REAL.env.rt;
    REAL.env.rt = rt; REAL.env.tex = rt.texture;
    scene.environment = rt.texture;
    REAL.env.source = 'hdri';
    REAL.ext.hdri = 'ok';
    try { hdr.dispose(); } catch (e) { }
    pm.dispose();
    if (old) old.dispose();
    realismApplyEnv();
    console.log('[real] 外接 HDRI 环境已启用：' + REAL_CDN.hdri);
  }).catch(err => {
    REAL.ext.hdri = 'fallback';
    REAL.env.errors.push('hdri: ' + (err && err.message || err));
    console.warn('[real] 外接 HDRI 不可用，已降级为程序化环境贴图：', err && err.message || err);
  });
}

// 登记材质：记录基础环境强度，按当前昼夜缩放 envMapIntensity
function realRegisterMat(mat, envBase) {
  if (!mat || !mat.isMeshStandardMaterial) return;
  if (mat.userData.realEnvBase === undefined) mat.userData.realEnvBase = (envBase === undefined ? 0.45 : envBase);
  if (REAL.mats.indexOf(mat) < 0) REAL.mats.push(mat);
  mat.envMapIntensity = mat.userData.realEnvBase * REAL.envScale;
}
function realismApplyEnv() {
  if (!renderer) return;
  const a = (typeof atmo !== 'undefined') ? atmo : null;
  const hemi = a ? a.hemiIntensity : 0.78;
  REAL.envScale = clamp(0.22 + hemi * 0.62, 0.2, 0.84);
  for (let i = 0; i < REAL.mats.length; i++) {
    const m = REAL.mats[i];
    if (!m) continue;
    const base = m.userData.realEnvBase !== undefined ? m.userData.realEnvBase : 0.45;
    m.envMapIntensity = base * REAL.envScale;
  }
}

// =====================================================================
//  渲染器全局设置（在 initPost 末尾调用）
// =====================================================================
function realismInitRenderer() {
  if (!renderer) return;
  try {
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.physicallyCorrectLights = false;
  } catch (err) { console.warn('[real] 渲染器设置失败：', err); }
  realBuildProceduralEnv();
  realTryLoadHDRI();
}

// =====================================================================
//  Lambert → MeshStandardMaterial 全局升级
// =====================================================================
function realUpgradeMaterial(mat, isSkinned) {
  if (!mat || mat.userData.realDone) return mat;
  if (mat.isShaderMaterial || mat.isRawShaderMaterial || mat.isSpriteMaterial || mat.isPointsMaterial) return mat;
  if (mat.isMeshStandardMaterial) {
    mat.userData.realDone = true;
    realRegisterMat(mat, mat.userData.realEnvBase !== undefined ? mat.userData.realEnvBase : (isSkinned ? 0.3 : 0.45));
    return mat;
  }
  if (!mat.isMeshLambertMaterial && !mat.isMeshPhongMaterial) return mat;
  // 保留自定义 onBeforeCompile（草丛 / 花冠 / 芦苇的实例化风摆着色器）
  let keepOBC = null, keepCPK = null;
  try {
    if (mat.onBeforeCompile && mat.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) keepOBC = mat.onBeforeCompile;
    if (mat.customProgramCacheKey && mat.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) keepCPK = mat.customProgramCacheKey;
  } catch (e) { }
  let pbr = (mat.map && mat.map.userData && mat.map.userData.pbr) ? mat.map.userData.pbr : null;
  const nm = new THREE.MeshStandardMaterial({
    color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
    map: mat.map || null,
    vertexColors: !!mat.vertexColors,
    emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0, 0, 0),
    emissiveMap: mat.emissiveMap || null,
    emissiveIntensity: mat.emissiveIntensity === undefined ? 1 : mat.emissiveIntensity,
    side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity === undefined ? 1 : mat.opacity,
    alphaTest: mat.alphaTest || 0, depthWrite: mat.depthWrite !== false, depthTest: mat.depthTest !== false,
    roughness: 0.86, metalness: 0.0
  });
  if (pbr) {
    nm.bumpMap = pbr.bumpMap; nm.bumpScale = pbr.bumpScale;
    nm.roughnessMap = pbr.roughnessMap; nm.roughness = 1.0; nm.metalness = pbr.metalness || 0;
  } else {
    // 没有专属 PBR 组的贴图（招牌 / 幡旗 / 树皮等）与纯色件：共用同一套微粒 PBR 细节，
    // 不再逐张贴图回读像素派生 bump/roughness（那一步会把每张画布从 GPU 读回 CPU，启动极慢）
    const P = REAL.pbr;
    if (P.micro) {
      nm.bumpMap = P.micro.bumpMap; nm.bumpScale = mat.map ? 0.14 : 0.16;
      nm.roughnessMap = P.micro.roughnessMap; nm.roughness = mat.map ? 1.0 : 0.82;
    } else {
      nm.roughness = mat.map ? 0.84 : 0.86;
    }
  }
  if (keepOBC) nm.onBeforeCompile = keepOBC;
  if (keepCPK) nm.customProgramCacheKey = keepCPK;
  nm.name = mat.name || '';
  if (mat.userData) { try { for (const k in mat.userData) { if (k !== 'realDone' && k !== 'realEnvBase') nm.userData[k] = mat.userData[k]; } } catch (e) { } }
  nm.userData.realDone = true;
  const folEnv = (!mat.map && mat.side === THREE.DoubleSide && mat.vertexColors) ? 0.2 : 0.42;
  realRegisterMat(nm, pbr && pbr.envBase !== undefined ? pbr.envBase : folEnv);
  // 同步登记在全局数组里的旧材质引用（窗灯 / 灯笼亮度随昼夜变化）
  try {
    for (const arr of [glowMaterials, lanternMaterials]) {
      const i = arr.indexOf(mat);
      if (i >= 0) arr[i] = nm;
    }
  } catch (e) { }
  mat.userData.realDone = true;
  mat.userData.realReplacedBy = nm;
  return nm;
}

function realismUpgradeScene(root) {
  if (!root) return 0;
  // 地表细节贴图（createTerrain 中创建）在此挂上 PBR 组
  try {
    if (typeof TEX !== 'undefined' && TEX.groundDetail && REAL.pbr.groundDetail) {
      const g = REAL.pbr.groundDetail;
      const rp = g.map.repeat.x || 1;
      TEX.groundDetail.userData = TEX.groundDetail.userData || {};
      TEX.groundDetail.userData.pbr = g;
    }
  } catch (e) { }
  let n = 0;
  root.traverse(obj => {
    if (!obj.isMesh) return;
    const sk = !!obj.isSkinnedMesh;
    if (Array.isArray(obj.material)) {
      const arr = obj.material.map(m => { const r = realUpgradeMaterial(m, sk); if (r !== m) n++; return r; });
      obj.material = arr;
    } else if (obj.material) {
      const r = realUpgradeMaterial(obj.material, sk);
      if (r !== obj.material) { obj.material = r; n++; }
    }
  });
  realismApplyEnv();
  return n;
}

// 迟到的材质（异步载入的外接模型等）登记环境强度
function realismSweepLate() {
  if (!scene) return;
  let found = 0;
  scene.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of list) {
      if (m && m.isMeshStandardMaterial && !m.userData.realSwept) {
        m.userData.realSwept = true;
        if (m.userData.realEnvBase === undefined) realRegisterMat(m, obj.isSkinnedMesh ? 0.3 : 0.45);
        found++;
      }
    }
  });
  if (found) realismApplyEnv();
}

// =====================================================================
//  外接资产 ②：CC0 地表细节贴图（Poly Haven）——加载失败保持程序化贴图
// =====================================================================
function realismTryExternalGround() {
  const tex = (typeof TEX !== 'undefined') ? TEX.groundDetail : null;
  if (!tex || typeof Image === 'undefined') { REAL.ext.ground = 'fallback'; return; }
  REAL.ext.ground = 'loading';
  const img = new Image();
  img.crossOrigin = 'anonymous';
  let done = false;
  const timer = setTimeout(() => { if (!done) { done = true; REAL.ext.ground = 'fallback'; } }, 9000);
  img.onload = () => {
    if (done) return; done = true; clearTimeout(timer);
    try {
      const S = 512;
      const cv = document.createElement('canvas'); cv.width = cv.height = S;
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0, S, S);
      const im = g.getImageData(0, 0, S, S), d = im.data;
      // 去饱和并归一化亮度到中亮灰，保留与顶点色的乘法校准（颜色仍由地形顶点色决定）
      let mean = 0;
      const lum = new Float32Array(S * S);
      for (let i = 0; i < S * S; i++) {
        const k = i * 4;
        const l = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;
        lum[i] = l; mean += l;
      }
      mean /= (S * S);
      const gain = 0.84 / Math.max(0.08, mean);
      for (let i = 0; i < S * S; i++) {
        const k = i * 4;
        const l = clamp(lum[i] * gain, 0, 1.0) * 255;
        d[k] = l; d[k + 1] = l * 1.01; d[k + 2] = l * 0.95;
      }
      g.putImageData(im, 0, 0);
      tex.image = cv;
      tex.userData = tex.userData || {};
      tex.userData.pbr = null;
      tex.userData.genericPbr = null;
      tex.needsUpdate = true;
      // 重建该贴图的凹凸/粗糙度
      const gp = realGenericPBR(tex);
      const terrain = scene.getObjectByName('terrain');
      if (terrain && terrain.material && terrain.material.isMeshStandardMaterial && gp) {
        terrain.material.bumpMap = gp.bumpMap; terrain.material.bumpScale = 0.34;
        terrain.material.roughnessMap = gp.roughnessMap; terrain.material.roughness = 1.0;
        terrain.material.needsUpdate = true;
      }
      REAL.ext.ground = 'ok';
      console.log('[real] 外接 CC0 地表细节贴图已启用：' + REAL_CDN.groundAlbedo);
    } catch (err) {
      REAL.ext.ground = 'fallback';
      REAL.env.errors.push('ground: ' + (err && err.message || err));
    }
  };
  img.onerror = () => { if (!done) { done = true; clearTimeout(timer); REAL.ext.ground = 'fallback'; } };
  img.src = REAL_CDN.groundAlbedo;
}

// =====================================================================
//  外接资产 ③：CC0 写实 GLB 灯笼（Khronos Lantern）作为茶屋檐下点缀
//     加载失败则完全不影响场景（茶屋自带程序化灯笼继续使用）
// =====================================================================
function realPlaceExternalLantern(root) {
  if (!root || !scene) return false;
  // 归一化尺寸：取包围盒，把模型缩放到约 0.62m 高
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3(); box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const s = 0.62 / maxDim;
  const grp = new THREE.Group();
  grp.name = 'ext-lantern';
  const inner = root;
  inner.scale.setScalar(s);
  const c = new THREE.Vector3(); box.getCenter(c);
  inner.position.set(-c.x * s, -box.min.y * s, -c.z * s);
  grp.add(inner);
  inner.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = false; o.receiveShadow = false;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) {
      if (!m) continue;
      if (m.isMeshStandardMaterial) {
        m.userData.realEnvBase = 0.55;
        m.envMapIntensity = 0.55 * REAL.envScale;
        REAL.mats.push(m);
      }
      m.toneMapped = true;
    }
  });
  // 悬挂在茶屋檐下两侧（茶屋位于 TEA=(14.8, -14.4)，rot=-0.78；这里换算好的世界坐标）
  const spots = [
    { x: 10.03, y: 3.86, z: -13.14, ry: -0.78 + Math.PI * 0.5 },
    { x: 13.59, y: 3.86, z: -9.62, ry: -0.78 + Math.PI * 0.5 }
  ];
  for (const sp of spots) {
    const inst = grp.clone(true);
    inst.position.set(sp.x, sp.y, sp.z);
    inst.rotation.y = sp.ry;
    scene.add(inst);
    if (typeof addNightGlow === 'function') addNightGlow(sp.x, sp.y + 0.3, sp.z, 2.6, 0.42, '#ffc07a');
  }
  REAL.glb = grp;
  return true;
}

function realismTryExternalGLB() {
  if (typeof THREE.GLTFLoader !== 'function' || !scene) { REAL.ext.glb = 'fallback'; return; }
  REAL.ext.glb = 'loading';
  let done = false;
  const timer = setTimeout(() => { if (!done) { done = true; REAL.ext.glb = 'fallback'; } }, 32000);
  try {
    const loader = new THREE.GLTFLoader();
    loader.load(REAL_CDN.lanternGlb, (gltf) => {
      if (done) return; done = true; clearTimeout(timer);
      try { realPlaceExternalLantern(gltf.scene); REAL.ext.glb = 'ok'; console.log('[real] 外接 CC0 GLB 灯笼已载入：' + REAL_CDN.lanternGlb); }
      catch (err) { REAL.ext.glb = 'fallback'; REAL.env.errors.push('glb: ' + (err && err.message || err)); }
    }, undefined, (err) => { if (done) return; done = true; clearTimeout(timer); REAL.ext.glb = 'fallback'; REAL.env.errors.push('glb: ' + (err && err.message || err)); });
  } catch (err) { if (!done) { done = true; clearTimeout(timer); REAL.ext.glb = 'fallback'; } }
}

// 启动外接资产（非阻塞；全部失败也能正常显示程序化替代品）
function realismStartExternal() {
  try { realismTryExternalGround(); } catch (e) { REAL.ext.ground = 'fallback'; }
  setTimeout(() => { try { realismTryExternalGLB(); } catch (e) { REAL.ext.glb = 'fallback'; } }, 1200);
  // 迟到材质（外接 GLB）分几次补登记环境强度
  [2500, 6000, 11000, 18000, 26000, 36000].forEach(ms => setTimeout(() => { try { realismSweepLate(); } catch (e) { } }, ms));
}

if (typeof window !== 'undefined') {
  window.REAL_DEBUG = {
    state: REAL, initTextures: initRealTextures, upgradeScene: realismUpgradeScene, applyEnv: realismApplyEnv,
    sweep: realismSweepLate, tryGround: realismTryExternalGround, tryGLB: realismTryExternalGLB, rebuildEnv: realBuildProceduralEnv
  };
}
