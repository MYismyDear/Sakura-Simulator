/* =====================================================================
 *  05x · 可进入的屋舍（南町新街）与扩展街屋
 *
 *   · buildEnterableHouse：带真实门窗洞口的町屋，室内有木地板 / 榻榻米 / 天井 / 梁
 *     与成套陈设（茶室客厅、和菓子铺、书房、旅宿）。
 *   · 推门自动滑开（玩家靠近即开），按 E 开关灯、拉合窗帘、坐沙发 /
 *     圆凳 / 书椅 / 座椅子（复用木椅入座系统）。
 *   · 碰撞：墙体按实段 OBB + 家具碰撞体（坐具带 benchOwner 标记），不会穿模；
 *     地面高度由 houseFloorAt() 接管（walkHeight 优先取室内地板）。
 *   · createExtraHouses()：生成五栋可进入屋舍 + 九栋新街屋 + 南门 + 村界木栅。
 * ===================================================================== */

const ENTER_HOUSES = [];
const BATH_HUTS = [];            // 独立浴屋（旧内汤小屋）遮挡体：保留接口，现为空
const ONSEN = { list: [] };      // 温泉动态物件（水面 / 热气）
const HOUSE_FH = 0.56;           // 地板面（相对建筑原点）
const HOUSE_WALL_T = 0.16;       // 墙厚
const HOUSE_TOP = 3.02;          // 一层墙顶
const HOUSE_DOOR_HALF = 1.1;     // 门洞半宽（2.2m 宽双扇拉门）
const HOUSE_DOOR_TOP = 2.36;     // 门洞上沿
let houseSharedLight = null;
let houseTexCache = null;

// ---------------------------------------------------------------------
//  贴图：布纹 / 挂轴（水墨远山 + 樱枝 + 题字 + 朱印）
// ---------------------------------------------------------------------
function initHouseTextures() {
  if (houseTexCache) return houseTexCache;
  const cloth = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#f3f2ef'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) { g.fillStyle = 'rgba(120,108,96,' + (0.05 + 0.045 * ((x / 3) % 2)) + ')'; g.fillRect(x, 0, 1, h); }
    for (let y = 0; y < h; y += 3) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, y, w, 1); }
    const r = mulberry32(77);
    for (let i = 0; i < 22; i++) {
      const x = 18 + r() * (w - 36), y = 18 + r() * (h - 36), s = 3 + r() * 2.4;
      g.fillStyle = 'rgba(206,140,158,0.30)';
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + i;
        g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.74, s * 0.5, a, 0, TAU); g.fill();
      }
    }
  }, { repeat: [2, 2] });
  houseTexCache = { cloth: cloth, scrolls: {} };
  if (BMAT.cloth) { BMAT.cloth.map = cloth; BMAT.cloth.needsUpdate = true; }
  return houseTexCache;
}

function houseScrollTex(text, seed) {
  const T = initHouseTextures();
  const key = (text || '春') + '|' + (seed || 0);
  if (T.scrolls[key]) return T.scrolls[key];
  const tex = makeCanvasTexture(256, 640, (g, w, h) => {
    g.fillStyle = '#b39c76'; g.fillRect(0, 0, w, h);                       // 绫边
    g.fillStyle = '#f4ecd8'; g.fillRect(26, 52, w - 52, h - 104);          // 纸心
    g.fillStyle = 'rgba(170,140,100,0.35)'; g.fillRect(26, 52, w - 52, 3); g.fillRect(26, h - 55, w - 52, 3);
    const r = mulberry32(seed || 5);
    // 水墨远山
    g.fillStyle = 'rgba(72,88,98,0.26)';
    g.beginPath(); g.moveTo(30, h - 130);
    for (let x = 30; x <= w - 30; x += 12) g.lineTo(x, h - 150 - 20 - r() * 34 - 16 * Math.sin(x * 0.045));
    g.lineTo(w - 30, h - 110); g.lineTo(30, h - 110); g.closePath(); g.fill();
    // 樱枝
    g.strokeStyle = 'rgba(62,44,40,0.82)'; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(52, h - 120); g.bezierCurveTo(104, h - 172, 150, h - 150, 206, h - 208); g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(120, h - 160); g.quadraticCurveTo(150, h - 120, 176, h - 112); g.stroke();
    for (let i = 0; i < 18; i++) {
      const t = i / 17, x = 64 + t * 140 + (r() - 0.5) * 34, y = h - 128 - t * 78 + (r() - 0.5) * 38;
      g.fillStyle = i % 3 ? 'rgba(226,148,170,0.92)' : 'rgba(250,222,230,0.96)';
      g.beginPath(); g.arc(x, y, 5 + r() * 4.2, 0, TAU); g.fill();
    }
    // 题字
    g.fillStyle = '#2e2724'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 60px ' + SIGN_FONT_FAM;
    const chars = [...(text || '春')];
    for (let i = 0; i < chars.length; i++) g.fillText(chars[i], w / 2 + 10, 112 + i * 78);
    // 落款朱印
    const sy = 112 + chars.length * 78 - 8;
    g.fillStyle = '#b3402f'; g.fillRect(w / 2 - 6, sy, 34, 34);
    g.fillStyle = '#f6ead6'; g.font = '700 22px ' + SIGN_FONT_FAM; g.fillText('春', w / 2 + 11, sy + 18);
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  T.scrolls[key] = tex;
  return tex;
}

// ---------------------------------------------------------------------
//  地面高度网格（供 walkHeight 调用）
// ---------------------------------------------------------------------
function houseFloorAt(x, z) {
  for (let i = 0; i < ENTER_HOUSES.length; i++) {
    const h = ENTER_HOUSES[i];
    const dx = x - h.x, dz = z - h.z;
    if (dx * dx + dz * dz > 64) continue;
    const lx = dx * h.cos - dz * h.sin, lz = dx * h.sin + dz * h.cos;
    if (Math.abs(lx) <= h.w / 2 - 0.06 && lz >= -h.d / 2 + 0.06 && lz <= h.zF + 0.96) {
      // 夕凪 汤屋：浴区桧木台面略高于室内地板，踩上台面时脚底跟着抬起
      if (h.bathPlatform && lz <= h.bathPlatform.z1) return h.gy + h.bathPlatform.top;
      return h.floorY;
    }
    // 后门（花霞 温泉）：门洞与后檐廊同样由室内地板接管，走到后院石阶前才落回地面
    if (h.backDoor && Math.abs(lx) <= h.backDeck.hw && lz >= -h.d / 2 - h.backDeck.depth && lz < -h.d / 2 + 0.06) return h.floorY;
  }
  return null;
}

// 圆角矩形轮廓（局部坐标）的有符号距离：负值在池口内，正值在池外
function onsenRRSD(lx, lz, cx, cz, hx, hz, rc) {
  const qx = Math.abs(lx - cx) - (hx - rc), qz = Math.abs(lz - cz) - (hz - rc);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rc;
}
// 汤池里可走的地面（露天风吕 / 内汤）：池口内返回池底高度，池沿石带返回池沿顶面，其余返回 null。
// 供 walkHeight 调用，让玩家能走进池里自由走动（水面没过小腿/腰间），也能随时踏上池沿出来。
function onsenPoolFloorAt(x, z) {
  for (let i = 0; i < ENTER_HOUSES.length; i++) {
    const h = ENTER_HOUSES[i];
    if (!h.onsenPools) continue;
    const dx = x - h.x, dz = z - h.z;
    if (dx * dx + dz * dz > 400) continue;
    const lx = dx * h.cos - dz * h.sin, lz = dx * h.sin + dz * h.cos;
    for (let k = 0; k < h.onsenPools.length; k++) {
      const p = h.onsenPools[k];
      const d = onsenRRSD(lx, lz, p.cx, p.cz, p.hx, p.hz, p.rc);
      if (d <= 0) return h.gy + p.FY;
      if (d <= p.rimW) return h.gy + p.rimTop;
    }
  }
  return null;
}

// 屋内空间判定（含屋檐外沿与屋顶高度）：飘落的花瓣若进入屋身范围即回收，不穿过屋顶/墙体
function houseInteriorBlocked(x, y, z) {
  for (let i = 0; i < ENTER_HOUSES.length; i++) {
    const h = ENTER_HOUSES[i];
    const dx = x - h.x, dz = z - h.z;
    if (dx * dx + dz * dz > 64) continue;
    const lx = dx * h.cos - dz * h.sin, lz = dx * h.sin + dz * h.cos;
    const backLim = h.backDoor ? h.backDeck.depth + 0.05 : 0.45;
    if (Math.abs(lx) > h.w / 2 + 0.45 || lz < -h.d / 2 - backLim || lz > h.zF + 1.1) continue;
    if (h.backDoor && Math.abs(lx) > h.backDeck.hw + 0.45 && lz < -h.d / 2 - 0.45) continue;
    if (y < h.gy + (h.two ? 6.9 : 4.5)) return true;
  }
  // 后院独立小屋的遮挡体（旧内汤小屋已移除，保留接口备用）：花瓣不穿过它的屋顶
  for (let i = 0; i < BATH_HUTS.length; i++) {
    const b = BATH_HUTS[i];
    const dx = x - b.x, dz = z - b.z;
    if (dx * dx + dz * dz > 49) continue;
    const lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    if (Math.abs(lx) > b.hw + 0.45 || Math.abs(lz) > b.hd + 0.45) continue;
    if (y < b.gy + b.top) return true;
  }
  return false;
}

// ---------------------------------------------------------------------
//  可进入屋舍
// ---------------------------------------------------------------------
function buildEnterableHouse(def, idx) {
  initHouseTextures();
  const x = def.x, z = def.z, ry = def.ry, w = def.w, d = def.d, two = !!def.two;
  const gy = terrainHeight(x, z) - 0.06;
  const g = placeArchGroup(x, gy, z, ry);
  g.updateMatrixWorld(true);
  const kit = createKit();
  const wall = def.wall || '#f6efe2', wood = def.wood || '#684839', woodD = '#4e3429';
  const roofC = def.roof || '#3a4961', roofL = def.roofL || '#465873';
  const FH = HOUSE_FH, top1 = HOUSE_TOP, zF = d / 2, wallT = HOUSE_WALL_T;
  const H = top1 - FH;
  const hasBackDoor = !!def.backDoor;
  const zFront = zF - 0.03;            // 前墙中心平面
  const zBack = -zF + 0.03;            // 后墙中心平面
  const xL = -w / 2 + 0.03, xR = w / 2 - 0.03;
  const zIn = zFront - wallT / 2;      // 前墙室内面
  const zInBack = zBack + wallT / 2;   // 后墙室内面
  const xInL = xL + wallT / 2, xInR = xR - wallT / 2;

  const h = {
    id: 'enter-' + idx, name: def.name, def: def, x: x, z: z, ry: ry, cos: Math.cos(ry), sin: Math.sin(ry),
    gy: gy, w: w, d: d, zF: zF, two: two, group: g, kit: kit, FH: FH, floorY: gy + FH,
    windows: [], switches: [], lampMats: [], lightOn: false, lightT: 0,
    door: { t: 0, target: 0, lastT: -1, left: null, right: null },
    lampWorld: new THREE.Vector3(x, gy + FH + 0.5, z), benches: [], beds: []
  };
  // 后门（花霞 温泉）：双扇拉门 + 后檐廊
  h.backDoor = hasBackDoor;
  h.backDeck = hasBackDoor ? { hw: 2.0, depth: 0.96 } : null;
  if (hasBackDoor) h.doorBack = { t: 0, target: 0, lastT: -1, left: null, right: null };

  // ---- 工具 ----
  const toWorld = (lx, ly, lz) => { const p = new THREE.Vector3(lx, ly, lz); return g.localToWorld(p); };
  h.toWorld = toWorld;
  h.box = (part, lx, ly, lz, sx, sy, sz, color, rx, ryy, rz) => { kit.box(part, lx, FH + ly, lz, sx, sy, sz, color, rx, ryy, rz); return h; };
  h.cyl = (part, lx, ly, lz, rT, rB, hh, color, seg, rx, ryy, rz) => { kit.cyl(part, lx, FH + ly, lz, rT, rB, hh, color, seg, rx, ryy, rz); return h; };
  h.sphere = (part, lx, ly, lz, r, color, sx, sy, sz) => { kit.sphere(part, lx, FH + ly, lz, r, color, sx, sy, sz); return h; };
  h.colOBB = (lx, lz, hw, hd, owner, rotOff) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    const rec = { type: 'obb', x: x + lx * c + lz * s, z: z - lx * s + lz * c, hw: hw, hd: hd, cos: Math.cos(ry + (rotOff || 0)), sin: Math.sin(ry + (rotOff || 0)) };
    if (owner) rec.benchOwner = owner;
    colliders.push(rec);
    return rec;
  };
  h.colCircle = (lx, lz, r, owner) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    const rec = { type: 'circle', x: x + lx * c + lz * s, z: z - lx * s + lz * c, r: r };
    if (owner) rec.benchOwner = owner;
    colliders.push(rec);
    return rec;
  };
  // 独立纸灯罩（随开关明暗）
  h.addPaperLamp = (lx, ly, lz, sx, sy, sz) => {
    const mat = new THREE.MeshStandardMaterial({
      color: srgb('#f6e4c6'), emissive: srgb('#ff9f55'), emissiveIntensity: 0.1, roughness: 0.82, metalness: 0
    });
    const m = new THREE.Mesh(GEO.box, mat);
    m.position.set(lx, FH + ly, lz); m.scale.set(sx, sy, sz);
    m.castShadow = false; m.receiveShadow = false;
    g.add(m);
    h.lampMats.push(mat);
    return m;
  };

  // =================================================================
  //  1. 石基 / 木地板 / 檐廊 / 踏石
  // =================================================================
  kit.box('stone', 0, -0.48, 0.05, w + 0.55, 1.72, d + 0.62, '#d7cfc1');
  kit.box('stone', 0, 0.42, 0.05, w + 0.78, 0.14, d + 0.86, '#eee8dc');
  // 室内木地板（顶面 = FH）
  kit.box('plain', 0, FH - 0.045, -0.04, w - 0.14, 0.09, d - 0.1, '#c69a6e');
  for (let i = 1; i < 15; i++) {
    const px = -w / 2 + 0.3 + i * (w - 0.6) / 15;
    kit.box('plain', px, FH + 0.004, -0.04, 0.016, 0.006, d - 0.16, '#a87c56');
  }
  // 檐廊（缘侧）
  const vz = zF + 0.5;
  kit.box('plain', 0, FH - 0.045, vz, w + 0.1, 0.09, 0.95, '#c9a074');
  for (let i = 0; i < 6; i++) kit.box('plain', 0, FH + 0.004, zF + 0.11 + i * 0.155, w + 0.06, 0.006, 0.018, '#a87c56');
  kit.box('woodDark', 0, FH - 0.1, zF + 0.975, w + 0.16, 0.14, 0.09, '#8a6248');
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * (w / 2 - 0.02), FH + 1.24, zF + 0.9, 0.15, 2.48, 0.15, wood);
    kit.box('stone', sx * (w / 2 - 0.02), 0.18, zF + 0.9, 0.3, 0.36, 0.3, '#cfc7b9');
    h.colCircle(sx * (w / 2 - 0.02), zF + 0.9, 0.16);
  }
  // 沓脱石（两级踏石，无碰撞：脚下一步踏上檐廊）
  kit.box('stone', 0, 0.2, zF + 1.28, 1.5, 0.3, 0.56, '#d9d2c5');
  kit.box('stone', 0, 0.08, zF + 1.62, 1.7, 0.16, 0.42, '#cfc7b9');
  // 门前小立牌（与既有街屋同款；加碰撞避免穿行）
  if (idx % 2 === 0) {
    const px = (idx % 4 === 0 ? 1 : -1) * (w / 2 - 0.7), pz = zF + 1.35;
    kit.cyl('woodDark', px, 0.26, pz, 0.045, 0.055, 0.52, '#7e5c45', 6);
    kit.box('plain', px, 0.72, pz, 0.04, 0.66, 0.56, '#35292a', 0.1, 0.5, 0.06);
    kit.box('woodDark', px, 0.3, pz, 0.5, 0.07, 0.5, '#8c664b', 0, 0.5, 0);
    h.colCircle(px, pz, 0.3);
  }

  // =================================================================
  //  2. 墙体（真实洞口）+ 分段碰撞
  // =================================================================
  function wallRun(orient, fixed, a0, a1, y0, y1, ops, inSign) {
    const list = (ops || []).slice().sort((p, q) => p.a0 - q.a0);
    const addPiece = (pa0, pa1, py0, py1, baseSolid) => {
      if (pa1 - pa0 < 0.02 || py1 - py0 < 0.02) return;
      const ca = (pa0 + pa1) / 2, len = pa1 - pa0, cy = (py0 + py1) / 2, hh = py1 - py0;
      if (orient === 'x') kit.box('plaster', ca, cy, fixed, len, hh, wallT, wall);
      else kit.box('plaster', fixed, cy, ca, wallT, hh, len, wall);
      // 碰撞：凡在人身高度范围内的墙段都挡住（窗台以下、窗间墙、门两侧）
      if (py0 <= FH + 0.95) {
        if (orient === 'x') h.colOBB(ca, fixed, len / 2, wallT / 2 + 0.005);
        else h.colOBB(fixed, ca, wallT / 2 + 0.005, len / 2);
      }
      // 室内腰板
      if (baseSolid && py0 <= FH + 0.02) {
        const wh = Math.min(0.9, py1 - FH - 0.04);
        if (wh > 0.3) {
          const off = inSign * (wallT / 2 + 0.02);
          if (orient === 'x') {
            kit.box('wood', ca, FH + 0.04 + wh / 2, fixed + off, len - 0.04, wh, 0.04, '#8a6248');
            kit.box('woodDark', ca, FH + 0.05 + wh, fixed + off, len - 0.02, 0.07, 0.065, '#5c3f30');
          } else {
            kit.box('wood', fixed + off, FH + 0.04 + wh / 2, ca, 0.04, wh, len - 0.04, '#8a6248');
            kit.box('woodDark', fixed + off, FH + 0.05 + wh, ca, 0.065, 0.07, len - 0.02, '#5c3f30');
          }
        }
      }
    };
    let cur = a0;
    for (let i = 0; i < list.length; i++) {
      const op = list[i];
      const oa0 = Math.max(a0, Math.min(op.a0, op.a1)), oa1 = Math.min(a1, Math.max(op.a0, op.a1));
      if (oa0 > cur + 0.01) addPiece(cur, oa0, y0, y1, true);
      if (oa1 > oa0 + 0.01) {
        if (op.y0 > y0 + 0.02) addPiece(oa0, oa1, y0, op.y0, true);
        if (y1 > op.y1 + 0.02) addPiece(oa0, oa1, op.y1, y1, false);
      }
      cur = Math.max(cur, oa1);
    }
    if (a1 > cur + 0.01) addPiece(cur, a1, y0, y1, true);
  }

  const winY0 = 1.12, winY1 = 2.28;
  const winIn = 1.55, winOut = w / 2 - 0.5;      // 正面窗洞沿 x 的起止
  const backW = def.backWin || null;
  const sideW = 1.5;
  const sideZ = 0.55;
  const frontOps = [
    { a0: -HOUSE_DOOR_HALF, a1: HOUSE_DOOR_HALF, y0: FH, y1: HOUSE_DOOR_TOP },
    { a0: -winOut, a1: -winIn, y0: winY0, y1: winY1 },
    { a0: winIn, a1: winOut, y0: winY0, y1: winY1 }
  ];
  const backOps = hasBackDoor
    ? [{ a0: -HOUSE_DOOR_HALF, a1: HOUSE_DOOR_HALF, y0: FH, y1: HOUSE_DOOR_TOP - 0.12 }]
    : (backW ? [{ a0: backW.x - backW.w / 2, a1: backW.x + backW.w / 2, y0: 1.28, y1: 2.3 }] : []);
  const leftOps = [{ a0: sideZ - sideW / 2, a1: sideZ + sideW / 2, y0: winY0, y1: winY1 }];
  const rightOps = [{ a0: sideZ - sideW / 2, a1: sideZ + sideW / 2, y0: winY0, y1: winY1 }];
  wallRun('x', zFront, -w / 2, w / 2, FH, top1, frontOps, -1);
  wallRun('x', zBack, -w / 2 + 0.08, w / 2 - 0.08, FH, top1, backOps, 1);
  wallRun('z', xL, -zF + wallT, zFront - wallT / 2, FH, top1, leftOps, 1);
  wallRun('z', xR, -zF + wallT, zFront - wallT / 2, FH, top1, rightOps, -1);

  // 外墙木构：角柱 / 地栿 / 顶枋 / 门窗立柱
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) kit.box('woodDark', sx * (w / 2), FH + H / 2, sz * zF, 0.24, H + 0.08, 0.24, wood);
    // 正面门侧立柱与窗侧立柱
    kit.box('woodDark', sx * (HOUSE_DOOR_HALF + 0.14), FH + H / 2, zFront + 0.06, 0.2, H, 0.2, woodD);
    kit.box('woodDark', sx * (winOut + 0.1), FH + H / 2, zFront + 0.06, 0.2, H, 0.2, woodD);
    // 正面腰板（窗下）：外皮比抹灰墙面凸出约 3cm，避免与墙皮共面闪烁
    kit.box('wood', sx * (winIn + winOut) / 2, FH + (winY0 - FH) / 2, zFront + 0.085, winOut - winIn, winY0 - FH, 0.05, '#7a5741');
    // 侧面腰板：外皮凸出墙面 4cm，高度止于窗台以下（不遮侧窗），也不与抹灰层共面
    kit.box('woodDark', sx * (w / 2 + 0.06), FH + 0.3, -0.2, 0.06, 0.5, d - 1.4, '#6b4a38');
  }
  kit.box('woodDark', 0, FH + 0.1, zFront + 0.075, w, 0.2, 0.16, wood);
  kit.box('woodDark', 0, top1 - 0.12, zFront + 0.075, w, 0.24, 0.16, woodD);
  // 背墙上下枋：外皮凸出墙面 3.5cm，消除与背墙抹灰的深度冲突
  kit.box('woodDark', 0, FH + 0.1, zBack - 0.055, w, 0.2, 0.12, wood);
  kit.box('woodDark', 0, top1 - 0.12, zBack - 0.055, w, 0.24, 0.12, woodD);
  kit.box('woodDark', 0, HOUSE_DOOR_TOP + 0.1, zFront + 0.07, HOUSE_DOOR_HALF * 2 + 0.5, 0.2, 0.18, woodD);
  kit.box('woodDark', 0, HOUSE_DOOR_TOP + 0.1, zIn - 0.03, HOUSE_DOOR_HALF * 2 + 0.4, 0.2, 0.1, woodD);
  // 后门门侧立柱与门楣（外皮比背墙凸出，避免共面）
  if (hasBackDoor) {
    for (const sx of [-1, 1]) kit.box('woodDark', sx * (HOUSE_DOOR_HALF + 0.14), FH + H / 2, zBack - 0.06, 0.2, H, 0.2, woodD);
    kit.box('woodDark', 0, HOUSE_DOOR_TOP - 0.02, zBack - 0.07, HOUSE_DOOR_HALF * 2 + 0.5, 0.2, 0.18, woodD);
    kit.box('woodDark', 0, HOUSE_DOOR_TOP - 0.02, zBack + 0.07, HOUSE_DOOR_HALF * 2 + 0.5, 0.2, 0.18, woodD);
  }

  // 天井与梁
  kit.box('plain', 0, top1 - 0.06, 0, w - 0.24, 0.06, d - 0.24, '#ead9bf');
  for (let i = 0; i < 4; i++) {
    const bx = -w / 2 + 0.9 + i * (w - 1.8) / 3;
    kit.box('woodDark', bx, top1 - 0.15, 0, 0.13, 0.11, d - 0.26, '#5c4033');
  }
  kit.box('woodDark', 0, top1 - 0.15, 0, w - 0.26, 0.1, 0.14, '#5c4033');

  // =================================================================
  //  3. 窗：窗框 / 格栅 / 玻璃 / 窗台 + 窗帘（可开合）
  // =================================================================
  function addCurtainGroup(win) {
    const curG = new THREE.Group();
    const horiz = win.side === 'front' || win.side === 'back';
    if (win.side === 'front') curG.position.set(win.center, 0, zIn - 0.16);
    else if (win.side === 'back') curG.position.set(win.center, 0, zInBack + 0.16);
    else if (win.side === 'left') curG.position.set(xInL + 0.16, 0, win.center);
    else curG.position.set(xInR - 0.16, 0, win.center);
    if (!horiz) curG.rotation.y = Math.PI / 2;
    g.add(curG);
    const ww = win.ww, y0 = win.y0, y1 = win.y1;
    const pw = (ww + 0.34) / 2, ph = (y1 - y0) + 0.2;
    const rod = createKit();
    rod.cyl('woodDark', 0, y1 + 0.2, 0, 0.028, 0.028, ww + 0.62, '#5c4033', 8, 0, 0, Math.PI / 2);
    for (const sx of [-1, 1]) rod.sphere('plain', sx * (ww / 2 + 0.33), y1 + 0.2, 0, 0.045, '#e3b45b');
    rod.build(curG);
    const panels = [];
    for (const side of [-1, 1]) {
      const pg = new THREE.Group();
      const pk = createKit();
      pk.box('cloth', 0, (y0 + y1) / 2 + 0.03, 0, pw, ph, 0.035, win.color);
      // 褶裥（竖向起伏）
      for (let k = -1; k <= 1; k++) pk.box('cloth', k * pw * 0.27, (y0 + y1) / 2 + 0.03, 0.028, 0.055, ph, 0.03, win.color);
      pk.box('cloth', 0, y1 + 0.125, 0, pw + 0.02, 0.07, 0.06, win.band || '#f3e3cf');
      pk.build(pg);
      curG.add(pg);
      panels.push(pg);
    }
    win.curG = curG; win.panels = panels; win.pw = pw;
  }
  function applyCurtain(win) {
    const e = win.t * win.t * (3 - 2 * win.t);
    const pw = win.pw, ww = win.ww;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1, pg = win.panels[i];
      pg.position.x = side * lerp(pw / 2 - 0.02, ww / 2 + 0.03, e);
      pg.scale.x = lerp(1, 0.44, e);
    }
  }
  function useCurtain(win) {
    win.open = !win.open;
    win.target = win.open ? 1 : 0;
    if (win.it) win.it.label = win.open ? '拉上窗帘' : '拉开窗帘';
    if (typeof audioClick === 'function') audioClick(false);
  }
  function addWindow(side, center, ww, y0, y1, opt) {
    const o = opt || {};
    const horiz = side === 'front' || side === 'back';
    const fixed = side === 'front' ? zFront : side === 'back' ? zBack : side === 'left' ? xL : xR;
    const outSign = side === 'front' ? 1 : side === 'back' ? -1 : side === 'left' ? -1 : 1;   // 室外法线方向
    const fA = fixed, th = wallT;
    const frame = (da, dy, sa, sy, color, part, off) => {
      const offN = off || 0;
      if (horiz) kit.box(part || 'woodDark', da, dy, fA + outSign * offN, sa, sy, th + 0.14, color);
      else kit.box(part || 'woodDark', fA + outSign * offN, dy, da, th + 0.14, sy, sa, color);
    };
    // 窗框四边
    frame(center, y1 + 0.06, ww + 0.28, 0.13, woodD);
    frame(center, y0 - 0.06, ww + 0.28, 0.13, woodD);
    frame(center - ww / 2 - 0.065, (y0 + y1) / 2, 0.13, y1 - y0 + 0.26, woodD);
    frame(center + ww / 2 + 0.065, (y0 + y1) / 2, 0.13, y1 - y0 + 0.26, woodD);
    // 玻璃
    if (horiz) kit.box('glass', center, (y0 + y1) / 2, fA, ww, y1 - y0, 0.02, '#ffffff');
    else kit.box('glass', fA, (y0 + y1) / 2, center, 0.02, y1 - y0, ww, '#ffffff');
    // 格栅（外侧）
    const nBar = Math.max(2, Math.round(ww / 0.4));
    for (let i = 1; i < nBar; i++) {
      const a = center - ww / 2 + i * ww / nBar;
      frame(a, (y0 + y1) / 2, 0.04, y1 - y0, '#7e5b45', 'woodDark', th / 2 + 0.035);
    }
    for (const t of [0.34, 0.68]) frame(center, y0 + (y1 - y0) * t, ww, 0.045, '#7e5b45', 'woodDark', th / 2 + 0.035);
    // 室内窗台板
    const inSign = -outSign;
    if (horiz) kit.box('wood', center, y0 - 0.1, fA + inSign * (th / 2 + 0.1), ww + 0.34, 0.05, 0.22, '#9a6b47');
    else kit.box('wood', fA + inSign * (th / 2 + 0.1), y0 - 0.1, center, 0.22, 0.05, ww + 0.34, '#9a6b47');
    // 窗帘
    const win = {
      side: side, center: center, ww: ww, y0: y0, y1: y1, color: o.color || def.curtain || '#f3e3cf', band: o.band || '#f6ecdd',
      open: true, t: 1, target: 1, house: h, it: null
    };
    addCurtainGroup(win);
    applyCurtain(win);
    // 交互点（室内侧窗前）
    const wx = side === 'front' ? center : side === 'back' ? center : side === 'left' ? xInL + 0.3 : xInR - 0.3;
    const wz = side === 'front' ? zIn - 0.3 : side === 'back' ? zInBack + 0.3 : center;
    const wp = toWorld(wx, FH + (y0 + y1) / 2, wz);
    const it = registerInteractable({
      id: 'curtain-' + h.id + '-' + h.windows.length, label: '拉上窗帘', x: wp.x, y: wp.y, z: wp.z, r: 2.1, kind: 'curtain',
      use: () => { if (it.cool > 0) return; it.cool = 0.5; useCurtain(win); }
    });
    win.it = it; it.win = win;
    h.windows.push(win);
  }
  addWindow('front', -(winIn + winOut) / 2, winOut - winIn, winY0, winY1);
  addWindow('front', (winIn + winOut) / 2, winOut - winIn, winY0, winY1);
  addWindow('left', sideZ, sideW, winY0, winY1);
  addWindow('right', sideZ, sideW, winY0, winY1);
  if (backW) addWindow('back', backW.x, backW.w, 1.28, 2.3);

  // =================================================================
  //  4. 拉门（双扇障子，靠近自动滑入墙内）+ 门轨 / 敷居 / 暖帘 / 招牌
  // =================================================================
  {
    // 门轨与敷居（并入建筑主体网格）
    kit.box('woodDark', 0, HOUSE_DOOR_TOP + 0.03, zFront, HOUSE_DOOR_HALF * 2 + 1.7, 0.07, 0.12, woodD);
    kit.box('wood', 0, FH + 0.015, zFront, HOUSE_DOOR_HALF * 2 + 0.3, 0.03, 0.14, '#8a6248');
  }
  function buildDoorPanel() {
    const pg = new THREE.Group();
    const pk = createKit();
    const PW = HOUSE_DOOR_HALF / 2, y0 = FH + 0.03, y1 = HOUSE_DOOR_TOP - 0.03;
    const cy = (y0 + y1) / 2, hh = y1 - y0;
    // 框
    pk.box('woodDark', -PW + 0.05, cy, 0, 0.1, hh, 0.055, woodD);
    pk.box('woodDark', PW - 0.05, cy, 0, 0.1, hh, 0.055, woodD);
    pk.box('woodDark', 0, y0 + 0.05, 0, PW * 2 - 0.04, 0.1, 0.055, woodD);
    pk.box('woodDark', 0, y1 - 0.05, 0, PW * 2 - 0.04, 0.1, 0.055, woodD);
    pk.box('woodDark', 0, cy, 0, PW * 2 - 0.1, 0.08, 0.05, '#6b4a38');
    // 障子纸
    pk.box('glow', 0, y0 + 0.1 + (hh - 0.2) / 2, 0, PW * 2 - 0.2, hh - 0.2, 0.02, '#ffe8c8');
    // 细格
    for (let i = 1; i <= 3; i++) pk.box('woodDark', -PW + 0.1 + i * (PW * 2 - 0.2) / 4, cy, 0.022, 0.032, hh - 0.2, 0.03, '#8f6a52');
    for (let i = 1; i <= 4; i++) pk.box('woodDark', 0, y0 + 0.1 + i * (hh - 0.2) / 5, 0.022, PW * 2 - 0.2, 0.032, 0.03, '#8f6a52');
    pk.build(pg);
    return pg;
  }
  {
    const left = buildDoorPanel(), right = buildDoorPanel();
    left.position.set(-HOUSE_DOOR_HALF / 2, 0, zFront);
    right.position.set(HOUSE_DOOR_HALF / 2, 0, zFront);
    g.add(left); g.add(right);
    h.door.left = left; h.door.right = right;
  }
  if (hasBackDoor) {
    // 后门：与正门同款双扇障子，靠近后院一侧自动滑开
    kit.box('woodDark', 0, HOUSE_DOOR_TOP - 0.02, zBack, HOUSE_DOOR_HALF * 2 + 1.7, 0.07, 0.12, woodD);
    kit.box('wood', 0, FH + 0.015, zBack, HOUSE_DOOR_HALF * 2 + 0.3, 0.03, 0.14, '#8a6248');
    const bleft = buildDoorPanel(), bright = buildDoorPanel();
    bleft.position.set(-HOUSE_DOOR_HALF / 2, 0, zBack);
    bright.position.set(HOUSE_DOOR_HALF / 2, 0, zBack);
    g.add(bleft); g.add(bright);
    h.doorBack.left = bleft; h.doorBack.right = bright;
  }

  // =================================================================
  //  5. 屋顶 / 椽子 / 暖帘 / 看板 / 檐下灯笼
  // =================================================================
  const roofO = {
    w: w + 2.1, d: d + 2.1, ridgeLen: w * 0.62, h: 1.88, lift: 0.56, curve: 1.46,
    color: roofC, colorLow: roofL, ribs: 7, ribAmp: 0.028, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  };
  addRafters(kit, -w / 2 - 0.45, w / 2 + 0.45, top1 - 0.04, zF + 0.95, 12, 0.8, '#cfb5a1');
  if (!two) {
    addRoof(kit, Object.assign({}, roofO, { x: 0, y: top1, z: 0.05, ridgeJewel: true }));
  } else {
    addRoof(kit, {
      x: 0, y: top1 - 0.02, z: 0.02, w: w + 2.35, d: d + 2.15, ridgeLen: w * 0.52, h: 1.22, lift: 0.6, curve: 1.42,
      color: roofC, colorLow: roofL, ribs: 8, ribAmp: 0.026, thickness: 0.13,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: false
    });
    const w2 = w - 1.15, d2 = d - 1.05, zc = -0.32, y0 = top1 + 0.55, H2 = 2.08;
    kit.box('plaster', 0, y0 + H2 / 2, zc, w2, H2, d2, wall);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * (w2 / 2 - 0.03), y0 + H2 / 2, zc + sz * (d2 / 2 - 0.03), 0.2, H2, 0.2, wood);
    for (const yy of [y0 + 0.08, y0 + H2 - 0.11]) {
      kit.box('woodDark', 0, yy, zc + d2 / 2 + 0.02, w2 + 0.1, 0.18, 0.16, wood);
      kit.box('woodDark', 0, yy, zc - d2 / 2 - 0.02, w2 + 0.1, 0.18, 0.16, wood);
      for (const sx of [-1, 1]) kit.box('woodDark', sx * (w2 / 2 + 0.02), yy, zc, 0.16, 0.18, d2 + 0.1, wood);
    }
    const zf2 = zc + d2 / 2;
    for (const kx of [-1, 0, 1]) {
      const wx = kx * w2 * 0.29;
      kit.box('glow', wx, y0 + 1.14, zf2 + 0.045, w2 * 0.2, 0.74, 0.06, '#ffd699');
      for (let j = -2; j <= 2; j++) kit.box('woodDark', wx + j * w2 * 0.037, y0 + 1.14, zf2 + 0.08, 0.045, 0.78, 0.05, '#d7bda9');
      kit.box('woodDark', wx, y0 + 1.14, zf2 + 0.085, w2 * 0.23, 0.06, 0.06, '#c7a68f');
    }
    for (const sx of [-1, 1]) {
      kit.box('glow', sx * (w2 / 2 + 0.045), y0 + 1.14, zc, 0.06, 0.72, 1.0, '#ffd699');
      for (let j = -1; j <= 1; j++) kit.box('woodDark', sx * (w2 / 2 + 0.08), y0 + 1.14, zc + j * 0.25, 0.05, 0.78, 0.05, '#d7bda9');
    }
    for (const sx of [-1, 1]) kit.box('woodDark', sx * (w2 / 2 - 0.02), y0 + 0.44, zf2 + 0.26, 0.08, 0.08, 0.08, wood);
    kit.box('woodDark', 0, y0 + 0.44, zf2 + 0.42, w2 + 0.36, 0.08, 0.09, wood);
    kit.box('woodDark', 0, y0 + 0.2, zf2 + 0.42, w2 + 0.36, 0.06, 0.07, wood);
    for (let i = 0; i < 11; i++) kit.box('woodDark', -w2 / 2 + i * w2 / 10, y0 + 0.3, zf2 + 0.42, 0.055, 0.34, 0.055, wood);
    addRoof(kit, Object.assign({}, roofO, {
      x: 0, y: y0 + H2, z: zc, w: w2 + 2.35, d: d2 + 2.35, ridgeLen: w2 * 0.58, ridgeJewel: idx % 2 === 0
    }));
  }
  // 檐下灯笼
  const lanternPts = [];
  if (def.lantern) {
    for (const sx of [-1, 1]) {
      const lx = sx * 1.55, lz = zF + 0.56, ly = 2.56;
      kit.cyl('plain', lx, 2.98, lz, 0.013, 0.013, 0.44, '#352a26', 5);
      kit.cyl('plain', lx, 2.8, lz, 0.11, 0.14, 0.05, '#2c2422', 10);
      kit.sphere('lantern', lx, ly, lz, 0.21, '#ffe1b8', 0.86, 1.12, 0.86);
      kit.cyl('plain', lx, 2.35, lz, 0.1, 0.11, 0.05, '#2c2422', 10);
      kit.cyl('plain', lx, 2.26, lz, 0.02, 0.024, 0.14, '#d9a04c', 6);
      lanternPts.push([lx, ly, lz]);
    }
  }

  // =================================================================
  //  6. 开关（室内门侧 + 室外门侧）
  // =================================================================
  function addSwitch(lx, ly, lz, faceSign) {
    // faceSign: 面板朝向（z 轴方向 +1 / -1）
    kit.box('plain', lx, FH + ly, lz, 0.15, 0.23, 0.035, '#eadcc2');
    kit.box('woodDark', lx, FH + ly, lz + faceSign * 0.012, 0.17, 0.25, 0.02, '#6b4a36');
    kit.box('plain', lx, FH + ly + 0.03, lz + faceSign * 0.03, 0.055, 0.1, 0.04, '#c9973f');
  }
  {
    addSwitch(1.5, 1.42, zIn - 0.03, -1);
    addSwitch(1.5, 1.42, zFront + 0.07, 1);
    const pIn = toWorld(1.5, FH + 1.42, zIn - 0.12);
    const pOut = toWorld(1.5, FH + 1.42, zF + 0.3);
    for (const p of [pIn, pOut]) {
      const it = registerInteractable({
        id: 'switch-' + h.id + '-' + h.switches.length, label: '开灯', x: p.x, y: p.y, z: p.z, r: 2.2, kind: 'switch',
        use: () => {
          h.lightOn = !h.lightOn;
          if (h.homeOf) h.homeLightManual = true; // 自家小屋：玩家手动开关后不再被夜间自动亮灯覆盖
          for (const s of h.switches) s.label = h.lightOn ? '关灯' : '开灯';
          if (typeof audioClick === 'function') audioClick(h.lightOn);
          if (h.lightOn && typeof showToast === 'function') {
            it.count = (it.count || 0) + 1;
            showToast(h.name + ' · 灯亮了', ['灯影落在窗纸与木地板上，屋里一下子暖了起来。', '行灯亮了，茶香与木香也跟着浮起来。', '一室暖光，把暮色轻轻挡在了门外。'][it.count % 3], 'pink');
          }
        }
      });
      it.house = h;
      h.switches.push(it);
    }
  }

  // =================================================================
  //  7. 室内陈设（先入 kit，再统一合并建筑网格）
  // =================================================================
  h.winColor = def.curtain || '#f3e3cf';
  if (def.room === 'salon') furnishSalon(h, def);
  else if (def.room === 'sweets') furnishSweets(h, def);
  else if (def.room === 'study') furnishStudy(h, def);
  else if (def.room === 'inn') furnishInn(h, def);
  else if (def.room === 'home') furnishHome(h, def);
  else if (def.room === 'shop') furnishShop(h, def);
  else if (def.room === 'onsen') furnishOnsen(h, def);
  else if (def.room === 'bath') furnishBath(h, def);
  else furnishSalon(h, def);

  kit.build(g);
  g.updateMatrixWorld(true);
  for (const L of lanternPts) {
    const wp = toWorld(L[0], L[1], L[2]);
    if (typeof addNightGlow === 'function') addNightGlow(wp.x, wp.y, wp.z, 2.9, 0.55, '#ffab60');
  }
  if (def.light) {
    const wl = toWorld(0, 2.4, zF + 1.7);
    if (typeof addWarmLight === 'function') addWarmLight(wl.x, wl.y, wl.z, def.light, 14, '#ffb066');
  }
  // 花霞 温泉：后院（下沉式露天风吕 / 木台 / 足汤 / 竹篱）
  if (def.room === 'onsen') buildOnsenYard(h, def);
  // 招牌与暖帘（与既有街屋同款：檐下平面看板 + 暖帘）
  {
    const signTex = townSign(60 + idx, def.name);
    addArchPlane(g, signTex, 2.1, 0.62, 0, 2.8, zF + 0.19, 0, 0, { glow: 0.26 });
    const norenTex = TEX[def.noren || 'norenIndigo'];
    if (norenTex) addArchPlane(g, norenTex, 1.62, 0.5, 0, 2.3, zF + 0.26, 0, 0, { glow: 0.22 });
  }

  // 门的世界坐标
  h.doorWorld = toWorld(0, FH, zF);
  if (hasBackDoor) h.doorWorldBack = toWorld(0, FH, -zF);
  // 地图登记（与实景同源）
  if (typeof registerMapBuilding === 'function') {
    registerMapBuilding({ kind: 'house', town: 'sakura', x: x, z: z, w: w + 1.2, d: d + 1.4, rot: ry, label: def.name, two: two, enter: true });
  }
  // 花瓣 / 花枝遮挡：整栋屋身 + 屋顶（比 houseInteriorBlocked 更贴合屋檐）
  if (typeof registerPetalBlocker === 'function') {
    registerPetalBlocker(x, z, w / 2 + 0.9, d / 2 + 1.0, ry, gy + (two ? 7.7 : 5.25), gy - 0.6);
  }
  g.updateMatrixWorld(true);
  ENTER_HOUSES.push(h);
  return h;
}

// ---------------------------------------------------------------------
//  室内共用：落地行灯（纸罩 + 木框）与挂轴
// ---------------------------------------------------------------------
function houseFloorLamp(h, lx, lz) {
  h.box('woodDark', lx, 0.03, lz, 0.38, 0.06, 0.38, '#4a3328');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box('woodDark', lx + sx * 0.15, 0.44, lz + sz * 0.15, 0.045, 0.76, 0.045, '#5c4033');
  h.box('woodDark', lx, 0.84, lz, 0.4, 0.05, 0.4, '#4a3328');
  h.sphere('plain', lx, 0.89, lz, 0.045, '#e3b45b');
  h.box('woodDark', lx, 0.08, lz, 0.32, 0.04, 0.32, '#5c4033');
  h.addPaperLamp(lx, 0.46, lz, 0.27, 0.62, 0.27);
  h.colCircle(lx, lz, 0.25);
  h.lampWorld.set(lx, h.FH + 0.5, lz);
  h.lampLocal = { x: lx, z: lz };
}
function houseScroll(h, texText, lx, ly, lz, ry) {
  const tex = houseScrollTex(texText, lx * 13 + lz * 7);
  const pl = addArchPlane(h.group, tex, 0.6, 1.5, lx, h.FH + ly, lz, ry || 0, 0, { glow: 0.1 });
  pl.castShadow = false;
  // 上下木轴
  const horiz = Math.abs(Math.sin(ry || 0)) < 0.5;
  const sk = createKit();
  if (horiz) {
    sk.cyl('woodDark', lx, h.FH + ly + 0.78, lz + (ry ? 0 : 0.02), 0.03, 0.03, 0.74, '#3a2a22', 8, 0, 0, Math.PI / 2);
    sk.cyl('woodDark', lx, h.FH + ly - 0.78, lz + (ry ? 0 : 0.02), 0.03, 0.03, 0.74, '#3a2a22', 8, 0, 0, Math.PI / 2);
  } else {
    sk.cyl('woodDark', lx, h.FH + ly + 0.78, lz, 0.03, 0.03, 0.74, '#3a2a22', 8, Math.PI / 2, 0, 0);
    sk.cyl('woodDark', lx, h.FH + ly - 0.78, lz, 0.03, 0.03, 0.74, '#3a2a22', 8, Math.PI / 2, 0, 0);
  }
  // 挂在建筑组上：轴需要相对建筑坐标，单独建组避免合并偏移
  const axG = new THREE.Group();
  sk.build(axG);
  h.group.add(axG);
}

// ---------------------------------------------------------------------
//  坐具：和风沙发 / 圆凳 / 书椅 / 座椅子（复用木椅入座系统）
// ---------------------------------------------------------------------
function buildSofaMesh(sk, width, nSeats, color, band) {
  const hw = width / 2;
  sk.box('woodDark', 0, 0.16, 0, width - 0.12, 0.2, 0.86, '#5c4033');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) sk.box('woodDark', sx * (hw - 0.14), 0.05, sz * 0.34, 0.1, 0.1, 0.1, '#4a3328');
  for (const sx of [-1, 1]) {
    sk.box('woodDark', sx * (hw - 0.075), 0.37, 0, 0.15, 0.44, 0.9, '#5c4033');
    sk.box('wood', sx * (hw - 0.075), 0.6, 0, 0.19, 0.06, 0.94, '#7a563f');
    sk.sphere('plain', sx * (hw - 0.075), 0.66, 0.42, 0.05, '#e3b45b');
    sk.sphere('plain', sx * (hw - 0.075), 0.66, -0.42, 0.05, '#e3b45b');
  }
  sk.box('woodDark', 0, 0.52, -0.37, width - 0.16, 0.66, 0.13, '#5c4033');
  sk.box('wood', 0, 0.87, -0.37, width - 0.12, 0.06, 0.16, '#7a563f');
  const cw = (width - 0.34) / nSeats;
  for (let i = 0; i < nSeats; i++) {
    const cx = -hw + 0.17 + cw * (i + 0.5);
    sk.box('cloth', cx, 0.37, 0.05, cw - 0.03, 0.17, 0.74, color);
    sk.box('cloth', cx, 0.458, 0.41, cw - 0.08, 0.035, 0.05, band || '#f6e9dc');
    sk.box('cloth', cx, 0.57, -0.25, cw - 0.06, 0.4, 0.15, color, -0.14);
    sk.box('cloth', cx, 0.775, -0.285, cw - 0.1, 0.03, 0.05, band || '#f6e9dc', -0.14);
  }
  // 抱枕
  sk.box('cloth', hw - 0.42, 0.63, -0.16, 0.36, 0.36, 0.13, '#f6e3d0', -0.24, 0.28, 0);
}
function addHouseSeat(h, o) {
  h.group.updateMatrixWorld(true);
  const sg = new THREE.Group();
  sg.position.set(o.lx, h.FH, o.lz);
  sg.rotation.y = o.ry || 0;
  h.group.add(sg);
  const sk = createKit();
  o.build(sg, sk);
  sk.build(sg);
  // 不可见拾取代理（温泉池水 / 足汤槽等没有可瞄网格的座位用）
  if (o.pick) {
    const pm = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    pm.position.set(o.pick.x || 0, o.pick.y || 0, o.pick.z || 0);
    pm.scale.set(o.pick.w || 1, o.pick.h || 1, o.pick.d || 1);
    sg.add(pm);
  }
  const bench = {
    group: sg, ry: h.ry + (o.ry || 0), gy: h.FH, label: o.label, indoor: h,
    pitch: o.pitch,
    standLabel: o.standLabel || null, sitToast: o.sitToast || null, sound: o.sound || null,
    itOffset: o.itOffset || null,
    fullToast: o.fullToast || null,
    seats: o.seats.map((s, i) => ({
      index: i, lx: s.lx, lz: s.lz, yaw: s.yaw || 0,
      eyeH: s.eyeH === undefined ? 1.10 : s.eyeH, standOff: s.standOff === undefined ? 0.92 : s.standOff, occupant: null
    })),
    it: null
  };
  sg.userData.bench = bench;
  if (o.col) {
    if (o.col.r) h.colCircle(o.lx, o.lz, o.col.r, bench);
    else h.colOBB(o.lx, o.lz, o.col.hw, o.col.hd, bench, o.ry || 0);
  }
  benches.push(bench);
  h.benches.push(bench);
  sg.updateMatrixWorld(true);
  const io = bench.itOffset || { x: 0, y: 0.85, z: 0.16 };
  const c = sg.localToWorld(new THREE.Vector3(io.x, io.y, io.z));
  const it = registerInteractable({
    id: 'bench-' + interactables.length, label: bench.label, x: c.x, y: c.y, z: c.z, r: o.r || 2.2, kind: 'bench',
    use: () => useBench(it)
  });
  bench.it = it; it.bench = bench; it.seats = bench.seats;
  refreshBenchSeats(bench);
  sg.userData.interactable = it;
  hitTargets.push(sg);
  return bench;
}

// ---------------------------------------------------------------------
//  陈设：茶室客厅（茶房 花筏 / 茶室 花水木）
// ---------------------------------------------------------------------
function furnishSalon(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11;
  const sofaC = def.sofa || '#d98a96';
  // 编织地毯
  h.box('plain', -1.5, 0.012, -0.3, 3.1, 0.024, 2.3, '#a8775a');
  h.box('plain', -1.5, 0.02, -0.3, 2.76, 0.022, 1.96, '#c39a76');
  h.box('plain', -1.5, 0.026, -0.3, 2.2, 0.02, 1.4, '#b08765');
  // 矮桌（ちゃぶ台）
  const tx = -1.5, tz = -0.35;
  h.box('wood', tx, 0.36, tz, 1.5, 0.08, 0.92, '#8a5a3c');
  h.box('woodDark', tx, 0.29, tz, 1.36, 0.07, 0.78, '#6b4630');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box('woodDark', tx + sx * 0.62, 0.15, tz + sz * 0.34, 0.09, 0.3, 0.09, '#5c4033');
  // 可斟茶的茶具（茶壶、茶杯、茶点碟；按 E 斟茶）
  h.colOBB(tx, tz, 0.82, 0.52);
  if (typeof addHouseTeaSet === 'function') addHouseTeaSet(h, { lx: tx, ly: 0.4, lz: tz, ry: 0.06, potC: def.potC || '#4d5f70' });
  // 座布团 ×4
  const zc = ['#5b6d8f', '#b5566a', '#e6d4b4', '#7f9a6e'];
  const zpos = [[-1.04, 0], [1.04, 0], [0, 0.98], [0, -0.98]];
  for (let i = 0; i < 4; i++) h.box('cloth', tx + zpos[i][0], 0.045, tz + zpos[i][1], 0.6, 0.07, 0.6, zc[i], 0, (i - 1.5) * 0.14, 0);
  // 沙发（两座，靠后墙）
  const sofaX = 1.45, sofaZ = -zF + 0.62;
  addHouseSeat(h, {
    lx: sofaX, lz: sofaZ, ry: 0, label: '小憩 · 沙发',
    seats: [{ lx: -0.5, lz: 0.05, eyeH: 1.1, standOff: 1.05 }, { lx: 0.5, lz: 0.05, eyeH: 1.1, standOff: 1.05 }],
    col: { hw: 1.18, hd: 0.5 },
    build: (sg, sk) => buildSofaMesh(sk, 2.3, 2, sofaC)
  });
  // 落地行灯
  houseFloorLamp(h, -h.w / 2 + 0.5, -zF + 0.52);
  // 箪笥（五斗柜）+ 花瓶
  const cx = xInL + 0.32, cz = 0.85;
  h.box('woodDark', cx, 0.52, cz, 0.5, 1.04, 1.5, '#5c4033');
  h.box('wood', cx, 1.06, cz, 0.56, 0.05, 1.56, '#7a563f');
  for (let i = 0; i < 4; i++) {
    if (i === 1) continue; // 第二格做成可拉开的抽屉
    h.box('plain', cx + 0.26, 0.2 + i * 0.23, cz, 0.03, 0.19, 1.36, '#9a6b47');
    h.sphere('plain', cx + 0.29, 0.2 + i * 0.23, cz - 0.3, 0.028, '#e3b45b');
    h.sphere('plain', cx + 0.29, 0.2 + i * 0.23, cz + 0.3, 0.028, '#e3b45b');
  }
  h.colOBB(cx, cz, 0.3, 0.8);
  if (typeof addHouseDrawer === 'function') {
    addHouseDrawer(h, {
      lx: cx + 0.279, ly: 0.43, lz: cz, w: 1.36, h: 0.19, depth: 0.42, pull: 0.32, face: 'x+',
      pick: { x: 0, y: 0.11, z: -0.28, w: 1.6, h: 1.09, d: 0.6 },
      note: ['箪笥的抽屉', '叠得整整齐齐的茶巾与一件樱色浴衣，还压着一小包干花，闻得到去年的春天。'],
      closeNote: ['抽屉推回去了', '木屉合上时轻轻一响，像把春天又收好了。']
    });
  }
  // 花瓶与樱枝
  h.cyl('plain', cx, 1.2, cz + 0.35, 0.07, 0.1, 0.3, '#3d5a6c', 10);
  h.cyl('woodDark', cx + 0.02, 1.5, cz + 0.35, 0.018, 0.022, 0.5, '#4a3529', 6, 0.12, 0, 0.18);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    h.sphere('plain', cx + 0.02 + t * 0.16 + (i % 2) * 0.07, 1.62 + t * 0.22, cz + 0.35 + (i % 3 - 1) * 0.06, 0.055, i % 2 ? '#f6b9cb' : '#fbdde6', 1.1, 0.8, 1);
  }
  // 挂轴
  houseScroll(h, def.scroll || '花筏', -2.9, 1.95, zInBack + 0.05, 0);
  // 留声机（茶房 花筏）/ 三味线（茶室 花水木）
  if (def.music === 'shamisen') {
    if (typeof addHouseShamisen === 'function') addHouseShamisen(h, { lx: 3.0, lz: 2.3, ry: -2.05 });
  } else if (typeof addHouseGramophone === 'function') {
    addHouseGramophone(h, { lx: 3.05, lz: 2.35, ry: -2.05 });
  }
}

// ---------------------------------------------------------------------
//  陈设：和菓子铺（和菓子 白露）
// ---------------------------------------------------------------------
function furnishSweets(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInR = h.w / 2 - 0.11;
  // 柜台（沿左墙纵向）
  const cx = -2.3, cz = -0.2, clen = 4.15;
  h.box('plaster', cx, 0.42, cz, 0.72, 0.84, clen, '#eadfcb');
  h.box('wood', cx, 0.875, cz, 0.88, 0.07, clen + 0.14, '#8a5a3c');
  h.box('woodDark', cx + 0.38, 0.07, cz, 0.05, 0.14, clen + 0.04, '#5c4033');
  for (let i = 0; i < 5; i++) h.box('woodDark', cx + 0.37, 0.42, cz - clen / 2 + 0.2 + i * (clen - 0.4) / 4, 0.03, 0.72, 0.07, '#6b4630');
  h.colOBB(cx, cz, 0.46, clen / 2 + 0.07);
  // 玻璃甜点柜
  const dx = cx, dz = -1.25;
  h.box('woodDark', dx, 0.94, dz, 0.68, 0.06, 1.55, '#5c4033');
  h.box('glass', dx, 1.17, dz, 0.6, 0.42, 1.44, '#ffffff');
  h.box('woodDark', dx, 1.4, dz, 0.7, 0.045, 1.58, '#5c4033');
  h.box('plain', dx, 1.05, dz, 0.56, 0.02, 1.38, '#f1e6cf');
  h.box('plain', dx, 1.24, dz, 0.56, 0.02, 1.38, '#f1e6cf');
  const sweetC = ['#f6a9bd', '#fbe7ea', '#a9c98a', '#f3d27a', '#d9a04c', '#c98a6a'];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    const sz = dz - 0.56 + i * 0.28, sy = r === 0 ? 1.08 : 1.27;
    if ((i + r) % 2 === 0) {
      // 团子串
      h.box('plain', dx, sy + 0.01, sz, 0.34, 0.015, 0.05, '#8a6a4a');
      for (let k = -1; k <= 1; k++) h.sphere('plain', dx + k * 0.085, sy + 0.055, sz, 0.046, sweetC[(i + k + 2) % sweetC.length], 1, 0.9, 1);
    } else {
      // 大福
      h.box('plain', dx, sy + 0.012, sz, 0.3, 0.02, 0.22, '#f6f0e4');
      h.sphere('plain', dx - 0.06, sy + 0.055, sz, 0.062, '#fbf4ec', 1, 0.72, 1);
      h.sphere('plain', dx + 0.07, sy + 0.055, sz, 0.062, sweetC[(i + r) % 4], 1, 0.72, 1);
    }
  }
  // 后墙货架 + 糖罐
  const sx0 = -2.3, sz0 = zInBack + 0.22;
  h.box('woodDark', sx0, 1.05, zInBack + 0.03, 2.9, 2.05, 0.05, '#4e3429');
  for (const s of [-1, 1]) h.box('woodDark', sx0 + s * 1.44, 1.05, sz0, 0.06, 2.05, 0.36, '#4e3429');
  for (let i = 0; i < 5; i++) {
    const sy = 0.16 + i * 0.42;
    h.box('wood', sx0, sy, sz0, 2.82, 0.045, 0.34, '#8a5a3c');
    for (let k = 0; k < 9; k++) {
      const jx = sx0 - 1.2 + k * 0.3, c = sweetC[(k + i) % sweetC.length];
      if ((k + i) % 3 === 0) { h.cyl('plain', jx, sy + 0.11, sz0, 0.07, 0.08, 0.18, c, 10); h.cyl('woodDark', jx, sy + 0.21, sz0, 0.075, 0.075, 0.03, '#5c4033', 10); }
      else if ((k + i) % 3 === 1) { h.box('plain', jx, sy + 0.1, sz0, 0.2, 0.16, 0.16, c); h.box('plain', jx, sy + 0.19, sz0, 0.21, 0.03, 0.17, '#f6efe2'); }
      else { h.cyl('plain', jx, sy + 0.09, sz0, 0.055, 0.055, 0.13, '#f1e8da', 10); h.sphere('plain', jx, sy + 0.17, sz0, 0.045, c); }
    }
  }
  h.colOBB(sx0, sz0, 1.48, 0.22);
  // 圆凳 ×3（可坐）
  const stoolZ = [-1.5, -0.2, 1.1];
  for (let i = 0; i < 3; i++) {
    addHouseSeat(h, {
      lx: -1.3, lz: stoolZ[i], ry: 0, label: '小憩 · 圆凳',
      seats: [{ lx: 0, lz: 0, eyeH: 1.1, standOff: 0.7 }],
      col: { r: 0.23 },
      build: (sg, sk) => {
        sk.cyl('cloth', 0, 0.455, 0, 0.195, 0.195, 0.085, i === 1 ? '#b5566a' : '#c8553f', 16);
        sk.cyl('woodDark', 0, 0.39, 0, 0.185, 0.185, 0.045, '#5c4033', 16);
        for (const a of [0, 1, 2, 3]) {
          const ang = a * Math.PI / 2 + Math.PI / 4;
          sk.box('woodDark', Math.cos(ang) * 0.13, 0.19, Math.sin(ang) * 0.13, 0.045, 0.38, 0.045, '#5c4033');
        }
        sk.cyl('woodDark', 0, 0.14, 0, 0.15, 0.15, 0.03, '#6b4630', 12);
      }
    });
  }
  // 窗边圆桌 + 两把椅子
  const tx = 2.05, tz = 1.35;
  h.cyl('wood', tx, 0.72, tz, 0.55, 0.55, 0.06, '#8a5a3c', 20);
  h.cyl('woodDark', tx, 0.36, tz, 0.07, 0.1, 0.7, '#5c4033', 12);
  h.cyl('woodDark', tx, 0.04, tz, 0.3, 0.34, 0.06, '#5c4033', 16);
  h.cyl('plain', tx, 0.765, tz, 0.17, 0.17, 0.02, '#f6f0e4', 14);
  for (let i = 0; i < 3; i++) h.sphere('plain', tx + (i - 1) * 0.06, 0.8, tz, 0.045, ['#f6a9bd', '#fbe7ea', '#a9c98a'][i], 1, 0.9, 1);
  h.cyl('plain', tx + 0.26, 0.78, tz - 0.16, 0.045, 0.038, 0.07, '#f2e9db', 10);
  h.colCircle(tx, tz, 0.56);
  for (const s of [-1, 1]) {
    const chx = tx + s * 0.9, chz = tz;
    h.box('wood', chx, 0.45, chz, 0.42, 0.05, 0.42, '#8a5a3c');
    for (const ax of [-1, 1]) for (const az of [-1, 1]) h.box('woodDark', chx + ax * 0.17, 0.22, chz + az * 0.17, 0.045, 0.44, 0.045, '#5c4033');
    h.box('woodDark', chx, 0.72, chz - 0.2, 0.42, 0.5, 0.045, '#5c4033', 0.08);
    h.box('wood', chx, 0.84, chz - 0.185, 0.36, 0.08, 0.03, '#8a5a3c', 0.08);
    h.colCircle(chx, chz, 0.24);
  }
  // 吊灯 ×2（纸罩随开关明暗）
  for (const L of [[cx, cz - 0.4], [tx, tz]]) {
    h.cyl('plain', L[0], 2.66, L[1], 0.012, 0.012, 0.5, '#352a26', 5);
    h.cyl('woodDark', L[0], 2.42, L[1], 0.14, 0.17, 0.05, '#2c2422', 12);
    h.addPaperLamp(L[0], 2.24, L[1], 0.3, 0.32, 0.3);
    h.cyl('woodDark', L[0], 2.07, L[1], 0.13, 0.15, 0.04, '#2c2422', 12);
  }
  h.lampWorld.set(cx, h.FH + 2.2, cz - 0.4);
  h.lampLocal = { x: cx, z: cz - 0.4 };
  // 墙上小挂轴（避开右侧窗洞）
  houseScroll(h, def.scroll || '白露', xInR - 0.06, 1.9, -1.9, -Math.PI / 2);
}

// ---------------------------------------------------------------------
//  陈设：书房（春灯堂 书房）
// ---------------------------------------------------------------------
function furnishStudy(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11;
  // 书架三组（后墙）
  const shelfC = ['#8c4a3c', '#3f5a78', '#6d7f56', '#b08a4a', '#7a5a86', '#c9b89a', '#4a6a6a', '#a85a4a'];
  const units = [-2.55, -0.65, 1.25];
  const R = mulberry32(31415);
  for (const ux of units) {
    const sz = zInBack + 0.2;
    h.box('woodDark', ux, 1.08, zInBack + 0.02, 1.82, 2.12, 0.05, '#4e3429');
    for (const s of [-1, 1]) h.box('woodDark', ux + s * 0.89, 1.08, sz, 0.055, 2.12, 0.38, '#4e3429');
    h.box('woodDark', ux, 2.12, sz, 1.82, 0.06, 0.4, '#4e3429');
    for (let r = 0; r < 5; r++) {
      const sy = 0.12 + r * 0.42;
      h.box('wood', ux, sy, sz, 1.74, 0.045, 0.36, '#8a5a3c');
      let bx = -0.82;
      while (bx < 0.8) {
        const bw = 0.035 + R() * 0.035, bh = 0.2 + R() * 0.13;
        if (R() < 0.12) { bx += 0.08 + R() * 0.08; continue; }
        h.box('plain', ux + bx + bw / 2, sy + 0.025 + bh / 2, sz + 0.02, bw, bh, 0.2 + R() * 0.05, shelfC[Math.floor(R() * shelfC.length)], 0, 0, R() < 0.12 ? (R() - 0.5) * 0.3 : 0);
        bx += bw + 0.006;
      }
    }
  }
  h.colOBB(-0.65, zInBack + 0.2, 2.76, 0.22);
  // 书桌（桌前留出书椅与起身空间）
  const dx = 2.1, dz = -0.4;
  h.box('wood', dx, 0.73, dz, 1.5, 0.07, 0.72, '#8a5a3c');
  for (const s of [-1, 1]) h.box('woodDark', dx + s * 0.69, 0.37, dz, 0.07, 0.7, 0.66, '#5c4033');
  h.box('woodDark', dx, 0.4, dz - 0.3, 1.34, 0.6, 0.05, '#5c4033');
  // 书桌抽屉（可拉开）
  if (typeof addHouseDrawer === 'function') {
    addHouseDrawer(h, {
      lx: dx - 0.3, ly: 0.55, lz: dz + 0.345, w: 0.5, h: 0.14, depth: 0.4, pull: 0.26, face: 'z+', frontColor: '#9a6b47',
      pick: { x: 0.3, y: -0.17, z: -0.34, w: 1.5, h: 0.78, d: 0.74 },
      items: [
        { color: '#f6f0e2', dx: -0.08, dz: 0.0, w: 0.26, d: 0.24, ry: 0.08 },
        { color: '#c9a26a', dx: 0.1, dz: -0.02, w: 0.16, d: 0.2, ry: -0.1 }
      ],
      note: ['书桌的抽屉', '一叠裁好的短笺、半锭墨和几支用旧的毛笔，纸角还留着淡淡的墨香。'],
      closeNote: ['抽屉推回去了', '木屉合拢，书房又恢复了安静。']
    });
  }
  // 桌面文具
  h.box('plain', dx - 0.1, 0.775, dz + 0.02, 0.42, 0.012, 0.3, '#f6f0e2', 0, 0.08, 0);
  h.box('plain', dx - 0.1, 0.782, dz + 0.02, 0.36, 0.012, 0.24, '#fbf7ec', 0, 0.08, 0);
  h.box('plain', dx + 0.42, 0.785, dz + 0.08, 0.16, 0.045, 0.12, '#2c2a2e');
  h.box('plain', dx + 0.42, 0.815, dz + 0.08, 0.05, 0.02, 0.09, '#111114');
  h.cyl('plain', dx + 0.55, 0.84, dz - 0.2, 0.055, 0.06, 0.13, '#5c6f7a', 10);
  for (let i = 0; i < 3; i++) h.cyl('woodDark', dx + 0.53 + i * 0.02, 0.96, dz - 0.2 + (i - 1) * 0.025, 0.011, 0.013, 0.27, '#8a6a4a', 6, (i - 1) * 0.12, 0, (i - 1) * 0.16);
  for (let i = 0; i < 3; i++) h.box('plain', dx - 0.55, 0.785 + i * 0.045, dz - 0.16, 0.3, 0.04, 0.22, ['#8c4a3c', '#3f5a78', '#b08a4a'][i], 0, 0.12 * (i - 1), 0);
  // 桌灯（小行灯，随开关）
  h.box('woodDark', dx - 0.62, 0.765, dz + 0.18, 0.2, 0.03, 0.2, '#4a3328');
  h.addPaperLamp(dx - 0.62, 0.92, dz + 0.18, 0.15, 0.24, 0.15);
  h.box('woodDark', dx - 0.62, 1.05, dz + 0.18, 0.19, 0.03, 0.19, '#4a3328');
  h.colOBB(dx, dz, 0.78, 0.34);
  h.lampWorld.set(dx - 0.62, h.FH + 0.92, dz + 0.18);
  h.lampLocal = { x: dx - 0.62, z: dz + 0.18 };
  // 书椅（可坐；面向书桌，起身退到椅后）
  addHouseSeat(h, {
    lx: dx, lz: dz - 1.25, ry: 0, label: '小憩 · 书椅',
    seats: [{ lx: 0, lz: 0, eyeH: 1.1, standOff: -0.72 }],
    col: { r: 0.26 },
    build: (sg, sk) => {
      sk.box('wood', 0, 0.43, 0, 0.46, 0.06, 0.46, '#6b4a36');
      sk.box('cloth', 0, 0.48, 0, 0.42, 0.05, 0.4, '#b5566a');
      for (const ax of [-1, 1]) for (const az of [-1, 1]) sk.box('woodDark', ax * 0.19, 0.2, az * 0.19, 0.05, 0.4, 0.05, '#5c4033');
      for (const ax of [-1, 1]) sk.box('woodDark', ax * 0.2, 0.7, -0.22, 0.045, 0.56, 0.045, '#5c4033');
      sk.box('woodDark', 0, 0.9, -0.215, 0.44, 0.07, 0.035, '#5c4033');
      sk.box('woodDark', 0, 0.76, -0.215, 0.44, 0.07, 0.035, '#5c4033');
    }
  });
  // 窗边扶手椅（可坐）
  addHouseSeat(h, {
    lx: 2.55, lz: 1.85, ry: -1.05, label: '小憩 · 扶手椅',
    seats: [{ lx: 0, lz: 0.04, eyeH: 1.1, standOff: 0.9 }],
    col: { hw: 0.64, hd: 0.48 },
    build: (sg, sk) => buildSofaMesh(sk, 1.24, 1, '#cf8d7a')
  });
  // 小圆几（扶手椅旁，避开起身落点）
  const tx2 = 1.0, tz2 = 2.85;
  h.cyl('wood', tx2, 0.56, tz2, 0.27, 0.27, 0.05, '#8a5a3c', 16);
  h.cyl('woodDark', tx2, 0.3, tz2, 0.04, 0.05, 0.52, '#5c4033', 10);
  h.cyl('woodDark', tx2, 0.03, tz2, 0.16, 0.19, 0.05, '#5c4033', 14);
  h.box('plain', tx2 - 0.05, 0.6, tz2, 0.24, 0.035, 0.17, '#8c4a3c', 0, 0.3, 0);
  h.cyl('plain', tx2 + 0.12, 0.62, tz2 + 0.1, 0.045, 0.038, 0.07, '#f2e9db', 10);
  h.colCircle(tx2, tz2, 0.29);
  // 地毯
  h.box('plain', 0.1, 0.012, 0.2, 2.7, 0.024, 2.0, '#8f5450');
  h.box('plain', 0.1, 0.02, 0.2, 2.36, 0.022, 1.66, '#b06c64');
  h.box('plain', 0.1, 0.026, 0.2, 2.0, 0.02, 1.3, '#9c5c56');
  // 落地行灯（前左角）
  houseFloorLamp(h, xInL + 0.5, zF - 0.6);
  // 左墙挂轴
  houseScroll(h, def.scroll || '春灯', xInL + 0.06, 1.92, 0.5, Math.PI / 2);
}

// ---------------------------------------------------------------------
//  陈设：旅宿客房（桜宿 别馆）
// ---------------------------------------------------------------------
function furnishInn(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInR = h.w / 2 - 0.11;
  // 榻榻米（4 × 3 叠）
  const matC = '#cdc58e', edgeC = '#5f7a4a';
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) {
    const mx = -3.5 + c * 1.02, mz = -2.45 + r * 2.0;
    h.box('plain', mx, 0.018, mz, 0.96, 0.03, 1.92, matC);
    h.box('plain', mx - 0.455, 0.034, mz, 0.05, 0.008, 1.9, edgeC);
    h.box('plain', mx + 0.455, 0.034, mz, 0.05, 0.008, 1.9, edgeC);
    h.box('plain', mx, 0.034, mz - 0.935, 0.9, 0.008, 0.05, edgeC);
    h.box('plain', mx, 0.034, mz + 0.935, 0.9, 0.008, 0.05, edgeC);
  }
  // 地袋 / 床之间板
  h.box('wood', -3.98, 0.14, 0.2, 0.5, 0.28, 4.4, '#7a563f');
  // 双人床（左侧榻榻米上，床头靠后墙）
  addHouseBed(h, {
    lx: -2.45, lz: -2.74, ry: 0, w: 1.82, len: 2.12, lift: 0.034, double: true,
    label: '躺下 · 双人床', color: def.quilt || '#d98a96', trim: '#f3c9d2', headColor: '#c97386', throwColor: '#f1dcc6'
  });
  // 单人床（右侧木地板上，床头靠后墙）
  addHouseBed(h, {
    lx: 3.05, lz: -2.79, ry: 0, w: 1.08, len: 2.02, lift: 0, double: false,
    label: '躺下 · 单人床', color: '#8fa7b8', trim: '#dbe8ef', headColor: '#6f8da2', throwColor: '#f0e4d2'
  });
  // 床头柜（两床之间）+ 纸灯
  {
    const nx = 0.5, nz = zInBack + 0.34;
    h.box('woodDark', nx, 0.29, nz, 0.56, 0.58, 0.44, '#5c4033');
    h.box('wood', nx, 0.595, nz, 0.62, 0.05, 0.5, '#8a5a3c');
    h.box('plain', nx, 0.37, nz + 0.225, 0.44, 0.17, 0.02, '#9a6b47');
    h.sphere('plain', nx, 0.37, nz + 0.245, 0.028, '#e3b45b');
    h.colOBB(nx, nz, 0.32, 0.26);
    h.box('woodDark', nx, 0.63, nz, 0.19, 0.03, 0.19, '#4a3328');
    h.addPaperLamp(nx, 0.79, nz, 0.16, 0.26, 0.16);
    h.box('woodDark', nx, 0.93, nz, 0.2, 0.03, 0.2, '#4a3328');
  }
  // 被炉（可入座；桌上摆着蜜柑与小行灯）
  if (typeof addHouseKotatsu === 'function') {
    addHouseKotatsu(h, { lx: 0.6, lz: 0.85, w: 1.15, d: 0.74, quilt: '#c97386', trim: '#f3c9d2' });
  } else {
    const tx = 0.6, tz = 0.85;
    h.box('wood', tx, 0.33, tz, 1.15, 0.07, 0.72, '#8a5a3c');
    h.colOBB(tx, tz, 0.62, 0.42);
  }
  // 座椅子（可坐）
  addHouseSeat(h, {
    lx: 2.55, lz: 0.85, ry: -Math.PI / 2, label: '小憩 · 座椅子',
    seats: [{ lx: 0, lz: 0.02, eyeH: 1.08, standOff: 0.8 }],
    col: { r: 0.34 },
    build: (sg, sk) => {
      sk.box('woodDark', 0, 0.1, 0, 0.52, 0.16, 0.52, '#5c4033');
      sk.box('cloth', 0, 0.36, 0, 0.5, 0.12, 0.5, '#b5566a');
      sk.box('woodDark', 0, 0.62, -0.29, 0.52, 0.62, 0.07, '#5c4033', -0.16);
      sk.box('cloth', 0, 0.63, -0.245, 0.46, 0.52, 0.07, '#b5566a', -0.16);
      for (const ax of [-1, 1]) sk.box('woodDark', ax * 0.2, 0.04, 0.16, 0.07, 0.08, 0.1, '#4a3328');
    }
  });
  // 箪笥（移到右前角，让出右侧床头与单人床）
  const cx = xInR - 0.3, cz = 2.9;
  h.box('woodDark', cx, 0.52, cz, 0.5, 1.04, 1.6, '#5c4033');
  h.box('wood', cx, 1.06, cz, 0.56, 0.05, 1.66, '#7a563f');
  for (let i = 0; i < 4; i++) {
    if (i === 1) continue; // 第二格做成可拉开的抽屉
    h.box('plain', cx - 0.26, 0.2 + i * 0.23, cz, 0.03, 0.19, 1.46, '#9a6b47');
    h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz - 0.32, 0.028, '#e3b45b');
    h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz + 0.32, 0.028, '#e3b45b');
  }
  h.colOBB(cx, cz, 0.3, 0.85);
  if (typeof addHouseDrawer === 'function') {
    addHouseDrawer(h, {
      lx: cx - 0.279, ly: 0.43, lz: cz, w: 1.46, h: 0.19, depth: 0.42, pull: 0.32, face: 'x-',
      pick: { x: 0, y: 0.11, z: -0.28, w: 1.68, h: 1.09, d: 0.6 },
      note: ['箪笥的抽屉', '一叠浆洗过的浴衣，蓝白条纹上还留着晒过太阳的味道。'],
      closeNote: ['抽屉推回去了', '木屉合上，屋里又安静下来。']
    });
  }
  // 落地行灯（前左角）
  houseFloorLamp(h, -h.w / 2 + 0.5, zF - 0.55);
  // 挂轴（后墙两床之间，床头柜上方）
  houseScroll(h, def.scroll || '一泊', 0.5, 1.92, zInBack + 0.05, 0);
}


// ---------------------------------------------------------------------
//  陈设：三间民居小屋（樱居 / 汐见小屋 / 葵屋）
//  单人床 + 矮桌座布団 + 箪笥（可拉开）+ 行灯 + 各自的小摆件
// ---------------------------------------------------------------------
function furnishHome(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11, xInR = h.w / 2 - 0.11;
  const quilt = def.quilt || '#e79ab0', trim = def.trim || '#f7d3dc';
  h.autoLight = true;
  h.homeOf = def.home || null;
  // 编织地毯（房间中部）
  h.box('plain', 0.1, 0.012, 0.3, 2.5, 0.024, 1.9, def.rug || '#c98a94');
  h.box('plain', 0.1, 0.02, 0.3, 2.16, 0.022, 1.56, '#f0e2d2');
  h.box('plain', 0.1, 0.026, 0.3, 1.86, 0.02, 1.26, def.rug || '#c98a94');
  // 单人床（左后角，床头靠后墙）
  const bed = addHouseBed(h, {
    lx: -2.05, lz: -1.78, ry: 0, w: 1.08, len: 2.02, lift: 0, double: false,
    label: '躺下 · 单人床', color: quilt, trim: trim, headColor: def.headColor || '#c97386', throwColor: def.throwColor || '#f4e4d4'
  });
  // 床头柜 + 纸灯（随开关）+ 各自的小摆件
  {
    const nx = -0.98, nz = zInBack + 0.3;
    h.box('woodDark', nx, 0.3, nz, 0.52, 0.6, 0.42, '#5c4033');
    h.box('wood', nx, 0.62, nz, 0.58, 0.05, 0.48, '#8a5a3c');
    h.box('plain', nx, 0.38, nz + 0.215, 0.4, 0.16, 0.02, '#9a6b47');
    h.sphere('plain', nx, 0.38, nz + 0.235, 0.026, '#e3b45b');
    h.colOBB(nx, nz, 0.3, 0.25);
    h.box('woodDark', nx, 0.655, nz, 0.17, 0.03, 0.17, '#4a3328');
    h.addPaperLamp(nx, 0.81, nz, 0.15, 0.24, 0.15);
    h.box('woodDark', nx, 0.94, nz, 0.18, 0.03, 0.18, '#4a3328');
    if (def.home === 'sakurako') {
      // 樱枝花瓶
      h.cyl('plain', nx + 0.02, 0.7, nz - 0.12, 0.05, 0.07, 0.16, '#e8dcc8', 10);
      for (let i = 0; i < 3; i++) h.sphere('plain', nx + 0.02 + (i - 1) * 0.06, 0.84 + i * 0.025, nz - 0.12 + (i - 1) * 0.03, 0.045, i === 1 ? '#f7c6d4' : '#ee9db6');
    } else if (def.home === 'pirate') {
      // 小木船模型 + 贝壳
      h.box('wood', nx + 0.02, 0.69, nz - 0.12, 0.26, 0.06, 0.08, '#8a5a3c');
      h.box('plain', nx + 0.02, 0.75, nz - 0.12, 0.02, 0.12, 0.14, '#f6efe0');
      h.sphere('plain', nx + 0.16, 0.665, nz - 0.1, 0.035, '#f2d9c4');
    } else {
      // 小圆镜 + 发夹盒
      h.box('woodDark', nx - 0.02, 0.72, nz - 0.1, 0.16, 0.2, 0.03, '#5c4033');
      h.box('plain', nx - 0.02, 0.72, nz - 0.085, 0.12, 0.16, 0.02, '#dcebf2');
      h.box('cloth', nx + 0.14, 0.67, nz - 0.1, 0.14, 0.07, 0.1, '#e9a0ae');
    }
  }
  // 矮桌（右后侧）+ 茶具与和菓子
  {
    const tx = 1.95, tz = -1.5;
    h.box('wood', tx, 0.33, tz, 1.1, 0.06, 0.72, '#8a5a3c');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box('woodDark', tx + sx * 0.44, 0.16, tz + sz * 0.27, 0.08, 0.32, 0.08, '#5c4033');
    h.colOBB(tx, tz, 0.6, 0.4);
    h.cyl('plain', tx - 0.26, 0.41, tz + 0.02, 0.08, 0.095, 0.13, '#e8dcc8', 12);
    h.sphere('plain', tx - 0.26, 0.49, tz + 0.02, 0.028, '#8a5a3c');
    h.cyl('plain', tx - 0.06, 0.385, tz + 0.14, 0.042, 0.048, 0.07, '#f2e9db', 10);
    h.cyl('plain', tx + 0.08, 0.385, tz - 0.1, 0.042, 0.048, 0.07, '#f2e9db', 10);
    h.cyl('plain', tx + 0.3, 0.375, tz + 0.06, 0.1, 0.11, 0.03, '#f4ecd8', 12);
    h.sphere('plain', tx + 0.3, 0.41, tz + 0.06, 0.052, def.sweet || '#e9a0ae');
    h.box('woodDark', tx - 0.43, 0.37, tz - 0.2, 0.15, 0.03, 0.15, '#4a3328');
    h.addPaperLamp(tx - 0.43, 0.47, tz - 0.2, 0.12, 0.18, 0.12);
  }
  // 座布団（可坐，面向矮桌）
  const seat = addHouseSeat(h, {
    lx: 1.95, lz: -0.42, ry: Math.PI, label: '小憩 · 座布団',
    seats: [{ lx: 0, lz: 0, eyeH: 1.0, standOff: 0.86 }],
    col: { r: 0.36 },
    build: (sg, sk) => {
      sk.box('cloth', 0, 0.07, 0, 0.68, 0.02, 0.68, '#e8d6c2');
      sk.box('cloth', 0, 0.11, 0, 0.62, 0.09, 0.62, def.cushion || '#b5566a');
      sk.box('cloth', 0, 0.16, 0, 0.5, 0.03, 0.5, '#f6e9dc');
    }
  });
  // 箪笥（右前角，第二格可拉开）
  {
    const cx = xInR - 0.3, cz = zF - 1.15;
    h.box('woodDark', cx, 0.52, cz, 0.5, 1.04, 1.4, '#5c4033');
    h.box('wood', cx, 1.06, cz, 0.56, 0.05, 1.46, '#7a563f');
    for (let i = 0; i < 4; i++) {
      if (i === 1) continue;
      h.box('plain', cx - 0.26, 0.2 + i * 0.23, cz, 0.03, 0.19, 1.28, '#9a6b47');
      h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz - 0.28, 0.026, '#e3b45b');
      h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz + 0.28, 0.026, '#e3b45b');
    }
    h.colOBB(cx, cz, 0.3, 0.75);
    if (def.home === 'gal') {
      // 帽子盒与叠好的衣料
      h.box('cloth', cx - 0.02, 1.14, cz - 0.32, 0.36, 0.12, 0.36, '#e9c58a');
      h.box('cloth', cx - 0.02, 1.23, cz - 0.32, 0.38, 0.05, 0.38, '#c98f5a');
      h.box('cloth', cx - 0.02, 1.11, cz + 0.22, 0.38, 0.09, 0.42, '#d98a96');
      h.box('cloth', cx - 0.02, 1.17, cz + 0.22, 0.36, 0.04, 0.4, '#f3c9d2');
    } else if (def.home === 'pirate') {
      // 绳圈与航海图卷
      h.cyl('plain', cx - 0.02, 1.1, cz - 0.3, 0.15, 0.15, 0.07, '#c9a26a', 14);
      h.cyl('plain', cx - 0.02, 1.15, cz - 0.3, 0.09, 0.09, 0.05, '#a8834f', 12);
      h.cyl('plain', cx - 0.02, 1.1, cz + 0.25, 0.045, 0.045, 0.5, '#f0e2c8', 10, 0, 0, Math.PI / 2);
    } else {
      // 茶罐与折好的手巾
      h.cyl('plain', cx - 0.02, 1.14, cz - 0.28, 0.09, 0.09, 0.16, '#6d7f56', 12);
      h.cyl('woodDark', cx - 0.02, 1.23, cz - 0.28, 0.1, 0.1, 0.03, '#4a3328', 12);
      h.box('cloth', cx - 0.02, 1.11, cz + 0.22, 0.36, 0.06, 0.34, '#f7d3dc');
    }
    if (typeof addHouseDrawer === 'function') {
      const drawerNote = def.home === 'pirate'
        ? ['箪笥的抽屉', '一卷手绘的溪流航路图、半截蜡绳，还有几枚被溪水磨得发亮的鹅卵石。']
        : (def.home === 'gal'
          ? ['箪笥的抽屉', '叠得整整齐齐的格纹发带、几枚发夹和一本翻旧了的町街店铺小册子。']
          : ['箪笥的抽屉', '一叠浆洗过的素色浴衣，最上面压着一枝晒干的樱花书签。']);
      addHouseDrawer(h, {
        lx: cx - 0.279, ly: 0.43, lz: cz, w: 1.28, h: 0.19, depth: 0.4, pull: 0.3, face: 'x-',
        pick: { x: 0, y: 0.11, z: -0.28, w: 1.5, h: 1.09, d: 0.6 },
        note: drawerNote,
        closeNote: ['抽屉推回去了', '木屉合上，小屋里又安静下来。']
      });
    }
  }
  // 落地行灯（前左角）
  houseFloorLamp(h, xInL + 0.5, zF - 0.6);
  // 挂轴（后墙，床与矮桌之间）
  houseScroll(h, def.scroll || '春', 0.35, 1.9, zInBack + 0.05, 0);
  // 各自的小角落
  if (def.home === 'gal') {
    // 立镜（左前角）：出门前照一照
    const mx = xInL + 0.42, mz = 1.55;
    h.box('woodDark', mx, 0.06, mz, 0.44, 0.12, 0.3, '#4a3328');
    h.box('woodDark', mx, 0.78, mz - 0.02, 0.42, 1.36, 0.05, '#6b4a36', -0.08);
    h.box('plain', mx, 0.78, mz + 0.012, 0.34, 1.24, 0.02, '#d9e8ef', -0.08);
    h.colCircle(mx, mz, 0.26);
  } else if (def.home === 'pirate') {
    // 船桨与渔网篓（左前角靠墙）
    const mx = xInL + 0.35, mz = 1.45;
    h.cyl('wood', mx, 0.85, mz, 0.035, 0.035, 1.7, '#8a5a3c', 8, 0, 0, 0.12);
    h.box('wood', mx - 0.12, 1.62, mz, 0.3, 0.42, 0.05, '#a9784e', 0, 0, 0.12);
    h.cyl('plain', mx + 0.28, 0.55, mz, 0.24, 0.24, 0.5, '#b9a98a', 10);
    h.colCircle(mx + 0.1, mz, 0.28);
  } else {
    // 花台（左前角）：一枝插花
    const mx = xInL + 0.4, mz = 1.5;
    h.cyl('woodDark', mx, 0.3, mz, 0.06, 0.07, 0.6, '#5c4033', 8);
    h.cyl('wood', mx, 0.62, mz, 0.2, 0.2, 0.05, '#8a5a3c', 12);
    h.cyl('plain', mx, 0.74, mz, 0.07, 0.1, 0.22, '#e8dcc8', 12);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.4;
      h.sphere('plain', mx + Math.cos(a) * 0.1, 0.93 + (i % 2) * 0.07, mz + Math.sin(a) * 0.1, 0.05, i % 2 ? '#f7c6d4' : '#ee9db6');
    }
    h.colCircle(mx, mz, 0.24);
  }
}

// ---------------------------------------------------------------------
//  陈设：雑貨屋「小春屋」（shop）——货架 / 柜台 / 中央陈列桌 / 箪笥 / 行灯 / 挂轴
// ---------------------------------------------------------------------
function furnishShop(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11, xInR = h.w / 2 - 0.11;
  // 编织地毯（房间中部）
  h.box('plain', -0.1, 0.012, 0.1, 2.7, 0.024, 2.2, '#b98a74');
  h.box('plain', -0.1, 0.02, 0.1, 2.3, 0.022, 1.8, '#f0e2d2');
  h.box('plain', -0.1, 0.026, 0.1, 2.0, 0.02, 1.5, '#c98a94');

  // ---- 后墙货架（左后）：三层，摆满罐子、纸盒、糖果与布卷 ----
  {
    const cx = xInL + 1.28, cz = zInBack + 0.24, sw = 2.3;
    h.box('woodDark', cx, 0.04, cz, sw + 0.1, 0.08, 0.44, '#4a3328');
    for (const bx of [-1, 1]) h.box('woodDark', cx + bx * (sw / 2), 0.98, cz, 0.08, 1.9, 0.4, '#5c4033');
    h.box('woodDark', cx, 1.94, cz, sw + 0.12, 0.08, 0.44, '#4a3328');
    for (let t = 0; t < 3; t++) {
      const sy = 0.4 + t * 0.52;
      h.box('wood', cx, sy, cz, sw, 0.05, 0.4, '#8a5a3c');
      h.box('plain', cx, sy - 0.06, cz + 0.2, sw, 0.07, 0.03, '#6e4a34');
      for (let i = 0; i < 7; i++) {
        const ix = cx - sw / 2 + 0.2 + i * ((sw - 0.4) / 6), kind = (i + t * 3) % 5;
        if (kind === 0) {
          // 糖罐
          h.cyl('plain', ix, sy + 0.17, cz, 0.075, 0.085, 0.24, '#d9b46a', 10);
          h.cyl('woodDark', ix, sy + 0.3, cz, 0.082, 0.082, 0.03, '#6b4a36', 10);
          h.sphere('plain', ix, sy + 0.33, cz, 0.03, '#e3b45b');
        } else if (kind === 1) {
          // 纸盒（点心 / 茶）
          h.box('plain', ix, sy + 0.16, cz, 0.22, 0.22, 0.22, '#e8c8b0');
          h.box('cloth', ix, sy + 0.28, cz, 0.23, 0.03, 0.23, '#d96a7e');
          h.box('plain', ix, sy + 0.16, cz + 0.112, 0.12, 0.1, 0.012, '#fbf3e3');
        } else if (kind === 2) {
          // 糖果罐
          h.cyl('plain', ix, sy + 0.14, cz, 0.095, 0.095, 0.18, '#e7799a', 12);
          h.cyl('plain', ix, sy + 0.245, cz, 0.07, 0.09, 0.05, '#fff0f4', 12);
          h.sphere('plain', ix, sy + 0.29, cz, 0.04, '#f6d27a');
        } else if (kind === 3) {
          // 叠好的布卷 / 手巾
          h.box('cloth', ix, sy + 0.11, cz, 0.24, 0.12, 0.26, ['#7fa6c9', '#e0a0b0', '#a8c79a', '#e9c58a'][i % 4]);
          h.box('cloth', ix, sy + 0.22, cz, 0.22, 0.09, 0.24, ['#9bbbd6', '#eebcc8', '#bdd5b0', '#f2d8a8'][i % 4]);
        } else {
          // 小木盒 / 香袋
          h.box('plain', ix, sy + 0.12, cz, 0.17, 0.17, 0.17, '#f2e3c4');
          h.box('cloth', ix, sy + 0.22, cz, 0.13, 0.03, 0.13, '#c8452f');
          h.sphere('plain', ix, sy + 0.26, cz, 0.028, '#e3b45b');
        }
      }
    }
    h.colOBB(cx, zInBack + 0.28, sw / 2 + 0.08, 0.3);
  }

  // ---- 柜台（右侧，面向店内）：账本 / 算盘 / 纸包 / 铃铛 / 钱箱 ----
  {
    const cx = xInR - 0.62, cz = 0.15, cw = 0.86, cd = 2.3, ch = 0.94;
    h.box('woodDark', cx, ch / 2, cz, cw, ch, cd, '#5c4033');
    h.box('wood', cx, ch + 0.03, cz, cw + 0.12, 0.07, cd + 0.12, '#8a5a3c');
    h.box('plain', cx - cw / 2 - 0.006, ch * 0.62, cz, 0.02, ch * 0.52, cd - 0.16, '#c69a6e');
    for (let i = 0; i < 5; i++) h.box('woodDark', cx - cw / 2 - 0.02, ch * 0.62, cz - cd / 2 + 0.3 + i * 0.42, 0.025, ch * 0.5, 0.035, '#7a563f');
    // 台面物件
    h.box('plain', cx - 0.05, ch + 0.085, cz - 0.72, 0.36, 0.05, 0.5, '#f2e6cf');
    h.box('plain', cx - 0.05, ch + 0.115, cz - 0.72, 0.32, 0.02, 0.44, '#e6d3b4');
    h.box('woodDark', cx - 0.05, ch + 0.105, cz - 0.72, 0.04, 0.02, 0.46, '#8a5a3c');
    h.box('woodDark', cx - 0.02, ch + 0.09, cz - 0.2, 0.34, 0.06, 0.46, '#6b4a36');
    for (let i = 0; i < 4; i++) h.sphere('plain', cx - 0.13 + i * 0.075, ch + 0.13, cz - 0.38, 0.022, '#e3b45b');
    for (let i = 0; i < 5; i++) h.sphere('plain', cx - 0.13 + (i % 3) * 0.075, ch + 0.13, cz - 0.3 + Math.floor(i / 3) * 0.14, 0.022, '#c98a4a');
    // 纸包（麻绳十字捆）
    h.box('plain', cx - 0.08, ch + 0.13, cz + 0.28, 0.34, 0.16, 0.28, '#e9d8bd');
    h.box('cloth', cx - 0.08, ch + 0.215, cz + 0.28, 0.05, 0.012, 0.29, '#b5566a');
    h.box('cloth', cx - 0.08, ch + 0.215, cz + 0.28, 0.35, 0.012, 0.05, '#b5566a');
    h.box('plain', cx - 0.04, ch + 0.28, cz + 0.28, 0.26, 0.11, 0.22, '#f0e2c8');
    // 铜铃与钱箱
    h.sphere('plain', cx - 0.14, ch + 0.1, cz + 0.68, 0.055, '#d9a94c');
    h.box('woodDark', cx - 0.1, ch + 0.11, cz + 0.88, 0.3, 0.14, 0.24, '#4a3328');
    h.box('plain', cx - 0.1, ch + 0.185, cz + 0.88, 0.24, 0.02, 0.18, '#c9973f');
    h.colOBB(cx, cz, cw / 2 + 0.08, cd / 2 + 0.06);
    // 柜台后的小凳（店主坐）
    h.cyl('woodDark', cx + 0.5, 0.22, cz - 0.4, 0.16, 0.18, 0.44, '#5c4033', 12);
    h.cyl('cloth', cx + 0.5, 0.46, cz - 0.4, 0.19, 0.19, 0.06, '#b5566a', 14);
    // 柜台上方吊牌「小春屋」
    h.box('woodDark', cx - 0.3, 2.24, cz, 0.06, 0.5, 1.5, '#4a3328');
    h.box('plain', cx - 0.34, 2.24, cz, 0.03, 0.4, 1.36, '#f4ecd8');
  }

  // ---- 中央陈列桌：发夹 / 团扇 / 发带 / 小木盒 ----
  {
    const tx = -0.25, tz = -0.2, tw = 1.45, td = 0.92, th = 0.74;
    h.box('wood', tx, th, tz, tw, 0.06, td, '#8a5a3c');
    h.box('woodDark', tx, th - 0.05, tz, tw - 0.12, 0.06, td - 0.12, '#6b4a36');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.box('woodDark', tx + sx * (tw / 2 - 0.1), th / 2 - 0.03, tz + sz * (td / 2 - 0.1), 0.08, th - 0.06, 0.08, '#5c4033');
    h.box('cloth', tx, th + 0.036, tz, tw - 0.16, 0.012, td - 0.16, '#f4e7d6');
    // 发夹展示板
    h.box('woodDark', tx - 0.4, th + 0.2, tz - 0.14, 0.5, 0.34, 0.06, '#6b4a36', -0.22);
    for (let i = 0; i < 6; i++) {
      const hx = tx - 0.56 + (i % 3) * 0.16, hy = th + 0.14 + Math.floor(i / 3) * 0.13;
      h.box('cloth', hx, hy, tz - 0.1 + Math.floor(i / 3) * 0.03, 0.12, 0.03, 0.02, ['#e7799a', '#f2c14e', '#9b82e0', '#7fb3d5', '#e2604a', '#f4efe6'][i]);
      h.sphere('plain', hx + 0.055, hy, tz - 0.09 + Math.floor(i / 3) * 0.03, 0.028, ['#f7c6d4', '#ffe08a', '#c9b6f2', '#bfe0f2', '#f7b09a', '#ffffff'][i]);
    }
    // 团扇
    for (let i = 0; i < 3; i++) {
      h.cyl('plain', tx + 0.08 + i * 0.2, th + 0.12, tz - 0.12, 0.11, 0.11, 0.02, ['#f6b3c4', '#f4ecd8', '#9ccbe8'][i], 14, Math.PI / 2 - 0.3, 0, 0);
      h.box('woodDark', tx + 0.08 + i * 0.2, th + 0.03, tz - 0.09, 0.025, 0.16, 0.025, '#5c4033');
    }
    // 叠好的手巾与小木盒
    h.box('cloth', tx - 0.42, th + 0.06, tz + 0.2, 0.34, 0.05, 0.26, '#e9a0ae');
    h.box('cloth', tx - 0.42, th + 0.11, tz + 0.2, 0.32, 0.05, 0.24, '#f7d3dc');
    h.box('plain', tx + 0.42, th + 0.09, tz + 0.2, 0.2, 0.12, 0.2, '#f2e3c4');
    h.box('cloth', tx + 0.42, th + 0.16, tz + 0.2, 0.2, 0.03, 0.2, '#c8452f');
    h.colOBB(tx, tz, tw / 2 + 0.08, td / 2 + 0.08);
  }

  // ---- 箪笥（右后角，第二格可拉开）----
  {
    const cx = xInR - 0.36, cz = zInBack + 0.42;
    h.box('woodDark', cx, 0.52, cz, 0.52, 1.04, 1.24, '#5c4033');
    h.box('wood', cx, 1.06, cz, 0.58, 0.05, 1.3, '#7a563f');
    for (let i = 0; i < 4; i++) {
      if (i === 1) continue;
      h.box('plain', cx - 0.265, 0.2 + i * 0.23, cz, 0.03, 0.19, 1.12, '#9a6b47');
      h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz - 0.26, 0.026, '#e3b45b');
      h.sphere('plain', cx - 0.29, 0.2 + i * 0.23, cz + 0.26, 0.026, '#e3b45b');
    }
    h.colOBB(cx, cz, 0.32, 0.68);
    if (typeof addHouseDrawer === 'function') {
      addHouseDrawer(h, {
        lx: cx - 0.284, ly: 0.43, lz: cz, w: 1.12, h: 0.19, depth: 0.42, pull: 0.32, face: 'x-',
        pick: { x: 0, y: 0.11, z: -0.3, w: 1.34, h: 1.09, d: 0.62 },
        note: ['箪笥的抽屉', '几卷彩色纸绳、一叠印着小春屋店纹的包装纸，还有一罐留着找零的铜钱。'],
        closeNote: ['抽屉推回去了', '木屉合上，柜台后的风铃轻轻响了一声。']
      });
    }
  }

  // ---- 落地行灯（左前角）、挂轴（后墙中段）----
  houseFloorLamp(h, xInL + 0.46, zF - 0.62);
  houseScroll(h, def.scroll || '小春', 0.45, 1.95, zInBack + 0.05, 0);
  // 后墙小搁板（挂轴右侧）：一排茶叶罐与小盆栽
  {
    const bx = 0.45, bz = zInBack + 0.14;
    h.box('wood', bx, 1.5, bz, 1.0, 0.05, 0.26, '#8a5a3c');
    for (const sx of [-1, 1]) h.box('woodDark', bx + sx * 0.42, 1.38, bz, 0.06, 0.24, 0.2, '#5c4033');
    for (let i = 0; i < 3; i++) {
      h.cyl('plain', bx - 0.3 + i * 0.3, 1.63, bz, 0.07, 0.07, 0.2, ['#6d7f56', '#b5566a', '#c9973f'][i], 10);
      h.cyl('woodDark', bx - 0.3 + i * 0.3, 1.74, bz, 0.075, 0.075, 0.03, '#4a3328', 10);
    }
  }

  // ---- 门边小座（可坐）：面向店内 ----
  addHouseSeat(h, {
    lx: -0.25, lz: 0.98, ry: Math.PI, label: '小憩 · 小春屋',
    seats: [{ lx: 0, lz: 0, eyeH: 1.0, standOff: 0.86 }],
    col: { r: 0.34 },
    build: (sg, sk) => {
      sk.box('woodDark', 0, 0.04, 0, 0.52, 0.08, 0.52, '#4a3328');
      sk.box('wood', 0, 0.3, 0, 0.44, 0.44, 0.44, '#8a5a3c');
      sk.box('cloth', 0, 0.55, 0, 0.5, 0.1, 0.5, '#b5566a');
      sk.box('cloth', 0, 0.6, 0, 0.4, 0.03, 0.4, '#f6e3c4');
    }
  });
  // ---- 发夹展示板（可挑选购买）：05q 的町屋店先系统 ----
  if (typeof gqRegisterHairpinStand === 'function') gqRegisterHairpinStand(h);
  h.autoLight = true;
}

// =====================================================================
//  花霞 温泉（onsen）：主屋室内（受付 / 脱衣所 / 休息区）+ 后院（下沉式露天风吕 / 足汤 / 竹篱）
//  室内温泉（内汤）不在温泉馆里，而是南边普通町屋「夕凪 汤屋」（furnishBath）
// =====================================================================
function onsenPickMesh(h, it, lx, ly, lz, sx, sy, sz) {
  // ly 相对地板（FH）；不可见拾取代理，让准星对着柜台 / 牛奶柜也能选中
  const m = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  m.position.set(lx, h.FH + ly, lz); m.scale.set(sx, sy, sz);
  m.userData.interactable = it;
  h.group.add(m);
  hitTargets.push(m);
  return m;
}

function onsenWaterMat(hex, opacity) {
  return new THREE.MeshStandardMaterial({
    color: srgb(hex || '#9fd3d8'), transparent: true, opacity: opacity === undefined ? 0.64 : opacity,
    roughness: 0.16, metalness: 0.06, emissive: srgb('#2f6a74'), emissiveIntensity: 0.16, depthWrite: false
  });
}

// 热气：一组缓缓上升、散开又淡去的柔边雾团（Sprite 始终面向镜头）
function onsenSteam(parent, x, y, z, n, spread, rise, size) {
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: srgb('#f4f9f9'), transparent: true, opacity: 0, depthWrite: false }));
    m.renderOrder = 3;
    parent.add(m);
    puffs.push({
      mesh: m, phase: (i / n) + (i % 3) * 0.13,
      x: x + (Math.sin(i * 2.4 + 0.7) * 0.5) * spread, z: z + (Math.cos(i * 1.9 + 0.3) * 0.5) * spread,
      drift: Math.sin(i * 3.1 + 1.2) * 0.22, speed: 0.1 + (i % 4) * 0.018,
      size: size * (0.78 + (i % 3) * 0.18), rise: rise
    });
  }
  return { puffs: puffs, y: y };
}

function updateOnsenSteam(st, time) {
  for (let i = 0; i < st.puffs.length; i++) {
    const p = st.puffs[i], m = p.mesh;
    const prog = ((time * p.speed + p.phase) % 1 + 1) % 1;
    const sc = p.size * (0.55 + prog * 1.9);
    m.position.set(
      p.x + p.drift * prog + Math.sin(time * 0.9 + p.phase * 9) * 0.09,
      st.y + prog * p.rise,
      p.z + Math.cos(time * 0.7 + p.phase * 7) * 0.09
    );
    m.scale.set(sc, sc * 1.12, 1);
    const fade = Math.sin(Math.PI * clamp(prog, 0, 1));
    m.material.opacity = Math.max(0, 0.74 * fade * (0.68 + 0.32 * Math.sin(time * 1.7 + p.phase * 12)));
  }
}

// 和风木长凳（夕凪 汤屋更衣长凳 / 休息区木椅 / 足汤凳共用）
function buildOnsenBenchMesh(sk, width, woodC, cushion) {
  const hw = width / 2;
  for (const sx of [-1, 1]) {
    sk.box('woodDark', sx * (hw - 0.09), 0.22, 0.12, 0.1, 0.44, 0.1, '#5c4033');
    sk.box('woodDark', sx * (hw - 0.09), 0.42, -0.15, 0.1, 0.86, 0.1, '#5c4033', 0.1);
    sk.box('woodDark', sx * (hw - 0.09), 0.67, 0.02, 0.09, 0.06, 0.5, '#5c4033');
  }
  for (let i = 0; i < 4; i++) sk.box('wood', 0, 0.455, -0.15 + i * 0.1, width, 0.045, 0.085, i % 2 ? woodC : '#b98d68');
  sk.box('woodDark', 0, 0.7, -0.2, width, 0.075, 0.05, '#6b4a36', 0.1);
  sk.box('woodDark', 0, 0.86, -0.215, width, 0.075, 0.05, '#6b4a36', 0.1);
  if (cushion) sk.box('cloth', 0, 0.5, 0.03, width - 0.14, 0.06, 0.46, cushion);
}

function furnishOnsen(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11;
  const FH = h.FH;
  const state = { pools: [], steam: [] };
  h.onsen = state;

  // ---------- 1. 入口 · 下足箱（左前角） ----------
  {
    const sx = -3.4, sz = 2.92;
    h.box('woodDark', sx, 0.42, sz, 0.56, 0.84, 0.82, '#5c4033');
    h.box('wood', sx, 0.865, sz, 0.62, 0.05, 0.88, '#8a5a3c');
    h.box('woodDark', sx, 0.04, sz, 0.58, 0.08, 0.84, '#4a3328');
    for (let i = 0; i < 3; i++) h.box('plain', sx + 0.285, 0.2 + i * 0.22, sz, 0.02, 0.17, 0.7, '#9a6b47');
    for (let i = 0; i < 3; i++) for (const dz of [-0.22, 0.22]) h.sphere('plain', sx + 0.3, 0.2 + i * 0.22, sz + dz, 0.024, '#e3b45b');
    // 柜面小物：竹篮 + 小盆栽
    h.cyl('plain', sx, 0.94, sz - 0.2, 0.15, 0.12, 0.11, '#c9a26a', 12);
    h.cyl('plain', sx, 1.0, sz + 0.22, 0.08, 0.06, 0.12, '#3d5a6c', 10);
    for (let i = 0; i < 5; i++) h.sphere('plain', sx + Math.cos(i * 1.26) * 0.07, 1.12 + (i % 2) * 0.05, sz + 0.22 + Math.sin(i * 1.26) * 0.07, 0.05, i % 2 ? '#f6b9cb' : '#fbdde6');
    h.colOBB(sx, sz, 0.32, 0.46);
  }

  // ---------- 2. 受付（左侧）：番台 + 后柜 + 纸灯 ----------
  const rcX = -2.5, rcZ = 1.55;
  {
    h.box('woodDark', rcX, 0.46, rcZ, 1.92, 0.92, 0.56, '#5c4033');
    h.box('wood', rcX, 0.955, rcZ, 2.06, 0.07, 0.72, '#8a5a3c');
    h.box('woodDark', rcX, 0.05, rcZ, 1.86, 0.1, 0.5, '#4a3328');
    // 正面竖条 + 番台短暖帘
    for (let i = 0; i < 8; i++) h.box('wood', rcX - 0.84 + i * 0.24, 0.42, rcZ + 0.285, 0.05, 0.62, 0.02, '#8a6248');
    h.box('cloth', rcX, 0.78, rcZ + 0.3, 1.7, 0.28, 0.025, '#2f4a5c');
    h.box('cloth', rcX, 0.9, rcZ + 0.3, 1.72, 0.045, 0.03, '#e9dcc0');
    for (let i = 0; i < 3; i++) h.box('cloth', rcX - 0.57 + i * 0.57, 0.66, rcZ + 0.31, 0.03, 0.08, 0.02, '#e9dcc0');
    h.colOBB(rcX, rcZ, 1.03, 0.36);
    // 台面：呼铃 / 手牌托盘 / 账本 / 纸灯
    h.cyl('plain', rcX + 0.68, 1.0, rcZ + 0.02, 0.09, 0.1, 0.03, '#8a6a3a', 12);
    h.sphere('plain', rcX + 0.68, 1.03, rcZ + 0.02, 0.07, '#e3b45b', 1, 0.55, 1);
    h.box('woodDark', rcX + 0.12, 1.005, rcZ + 0.04, 0.6, 0.035, 0.3, '#4a3328');
    for (let i = 0; i < 6; i++) {
      const tx = rcX - 0.1 + (i % 3) * 0.14, tz = rcZ - 0.03 + Math.floor(i / 3) * 0.14;
      h.box('plain', tx, 1.035, tz, 0.11, 0.02, 0.08, '#e8cf9f', 0, i % 2 ? 0.12 : -0.1, 0);
    }
    h.box('plain', rcX - 0.62, 1.005, rcZ + 0.02, 0.34, 0.03, 0.24, '#f1e8d4', 0, 0.14, 0);
    h.box('plain', rcX - 0.62, 1.025, rcZ + 0.02, 0.06, 0.014, 0.24, '#b3402f', 0, 0.14, 0);
    h.box('woodDark', rcX - 0.82, 1.0, rcZ - 0.05, 0.2, 0.03, 0.2, '#4a3328');
    h.addPaperLamp(rcX - 0.82, 1.13, rcZ - 0.05, 0.16, 0.24, 0.16);
    h.box('woodDark', rcX - 0.82, 1.265, rcZ - 0.05, 0.19, 0.03, 0.19, '#4a3328');
    // 后柜（柜台内侧，靠左墙）：叠好的浴巾与手牌木箱
    const bx = -2.55, bz = 0.72;
    h.box('woodDark', bx, 0.46, bz, 1.8, 0.92, 0.36, '#5c4033');
    h.box('wood', bx, 0.945, bz, 1.86, 0.05, 0.42, '#8a5a3c');
    h.box('plain', bx, 0.45, bz + 0.185, 1.66, 0.6, 0.02, '#6b4630');
    for (let i = 0; i < 3; i++) h.box('cloth', bx - 0.52, 0.99 + i * 0.055, bz, 0.46, 0.05, 0.3, i === 1 ? '#e9dcc0' : '#f4ede0');
    for (let i = 0; i < 2; i++) h.box('cloth', bx + 0.06, 0.99 + i * 0.055, bz, 0.42, 0.05, 0.3, i ? '#c9d6de' : '#f4ede0');
    h.box('wood', bx + 0.62, 1.03, bz, 0.34, 0.12, 0.26, '#a8794f');
    for (let i = 0; i < 4; i++) h.box('plain', bx + 0.52 + i * 0.065, 1.115, bz, 0.03, 0.07, 0.16, '#e8cf9f');
    h.colOBB(bx, bz, 0.95, 0.22);
    // 受付交互
    const p = h.toWorld(rcX + 0.1, FH + 1.15, rcZ + 0.44);
    const lines = [
      ['花霞 温泉 · 受付', '「欢迎光临。」老板娘从柜台后抬起头，把一块桧木手牌推到你面前，「露天风吕在后院，穿过后门走下石阶就是；足汤就在石阶右手边。想泡室内的，出门往南走几步，町屋『夕凪 汤屋』里有桧木内汤。泡暖了，记得喝瓶牛奶。」'],
      ['花霞 温泉 · 受付', '「手牌拿好——泡完放进脱衣笼就好。」木牌上还留着淡淡的桧木香。'],
      ['花霞 温泉 · 受付', '「今晚汤色正好，风也轻。」她笑着拨了一下柜台上的呼铃。']
    ];
    const it = registerInteractable({
      id: 'onsen-recep-' + h.id, label: '受付 · 领手牌', x: p.x, y: p.y, z: p.z, r: 2.1, kind: 'onsen',
      use: () => {
        if (it.cool > 0) return;
        it.cool = 0.6;
        const l = lines[Math.min(it.count || 0, lines.length - 1)];
        it.count = (it.count || 0) + 1;
        if (typeof audioOnsenBell === 'function') audioOnsenBell();
        showToast(l[0], l[1], 'gold');
      }
    });
    onsenPickMesh(h, it, rcX, 0.86, rcZ + 0.04, 2.06, 1.3, 0.72);
  }

  // ---------- 3. 脱衣所（右侧）：木柜 + 可拉开的脱衣笼 + 立镜 + 竹篮 ----------
  {
    const lx = 3.33, lz = 0.55, len = 2.2;
    h.box('woodDark', lx, 0.53, lz, 0.48, 1.06, len, '#5c4033');
    h.box('wood', lx, 1.085, lz, 0.54, 0.05, len + 0.08, '#7a563f');
    h.box('woodDark', lx, 0.04, lz, 0.5, 0.08, len + 0.04, '#4a3328');
    // 格口（两侧各 2 行，中间两列留给脱衣笼）
    for (const c of [0, 3]) for (let r = 0; r < 2; r++) {
      const cz = lz - len / 2 + 0.275 + c * 0.55, cy = 0.3 + r * 0.42;
      h.box('plain', lx - 0.245, cy, cz, 0.02, 0.32, 0.44, '#3c2a22');
      h.box('plain', lx - 0.258, cy + 0.02, cz, 0.02, 0.26, 0.36, '#5c4638');
      h.sphere('plain', lx - 0.275, cy, cz + 0.15, 0.022, '#e3b45b');
    }
    h.colOBB(lx, lz, 0.27, len / 2 + 0.04);
    if (typeof addHouseDrawer === 'function') {
      const dr = addHouseDrawer(h, {
        lx: 3.085, ly: 0.52, lz: 0.55, w: 1.04, h: 0.62, depth: 0.46, pull: 0.36, face: 'x-', frontColor: '#9a6b47',
        pick: { x: 0, y: 0, z: -0.26, w: 1.16, h: 1.14, d: 0.6 },
        items: [
          { color: '#f1e8da', dx: -0.26, dz: 0.0, w: 0.44, d: 0.26 },
          { color: '#8fa7b8', dx: 0.24, dz: 0.01, w: 0.4, d: 0.25 }
        ],
        note: ['脱衣笼', '藤编篮里叠着浆洗好的浴巾与一件蓝染浴衣，桧木的清香淡淡散开。'],
        closeNote: ['脱衣笼合上了', '木屉轻轻推回原位，屋里又只剩纸灯的暖光。'],
        labelOpen: '拉开脱衣笼', labelClose: '推回脱衣笼', r: 1.9
      });
    }
    // 立镜（木框 + 镜面）
    const mx = 3.25, mz = -0.95;
    h.box('woodDark', mx, 0.05, mz, 0.5, 0.1, 0.38, '#4a3328');
    h.box('woodDark', mx - 0.02, 0.82, mz, 0.07, 1.5, 0.52, '#5c4033', 0, 0, 0.07);
    h.box('glass', mx - 0.065, 0.86, mz, 0.03, 1.3, 0.4, '#cfe0e8', 0, 0, 0.07);
    h.colCircle(mx, mz, 0.26);
    // 竹篮（换下的衣物）
    h.cyl('plain', 2.45, 0.16, 1.75, 0.2, 0.16, 0.32, '#c9a26a', 12);
    h.cyl('plain', 2.45, 0.3, 1.75, 0.17, 0.17, 0.03, '#e9dcc0', 12);
    h.colCircle(2.45, 1.75, 0.22);
  }

  // ---------- 4. 休息区（后侧）：被炉 + 挂轴 + 吊纸灯 + 牛奶柜 + 木椅 ----------
  // 编织地毯（被炉下）
  h.box('plain', -2.35, 0.012, -1.95, 2.2, 0.024, 2.5, '#9a7a5e');
  h.box('plain', -2.35, 0.02, -1.95, 1.9, 0.022, 2.2, '#b6906c');
  if (typeof addHouseKotatsu === 'function') {
    addHouseKotatsu(h, { lx: -2.35, lz: -2.15, w: 1.05, d: 0.7, quilt: '#7f95ad', trim: '#dbe6f0', label: '小憩 · 被炉' });
  }
  houseScroll(h, def.scroll || '花霞', -2.35, 1.95, zInBack + 0.05, 0);
  // 吊纸灯 ×3（受付 / 脱衣所 / 休息区）
  for (const L of [[-2.45, 1.6], [2.1, 0.75], [-2.3, -1.75]]) {
    h.cyl('plain', L[0], 2.66, L[1], 0.012, 0.012, 0.5, '#352a26', 5);
    h.cyl('woodDark', L[0], 2.42, L[1], 0.14, 0.17, 0.05, '#2c2422', 12);
    h.addPaperLamp(L[0], 2.24, L[1], 0.3, 0.32, 0.3);
    h.cyl('woodDark', L[0], 2.07, L[1], 0.13, 0.15, 0.04, '#2c2422', 12);
  }
  h.lampWorld.set(-2.3, FH + 2.2, -1.75);
  h.lampLocal = { x: -2.3, z: -1.75 };
  // 休息区木椅（两座，靠后墙）
  addHouseSeat(h, {
    lx: 2.05, lz: -2.96, ry: 0, label: '小憩 · 休息区木椅', standLabel: '木椅',
    seats: [{ lx: -0.4, lz: 0.04, eyeH: 1.06, standOff: 0.92 }, { lx: 0.4, lz: 0.04, eyeH: 1.06, standOff: 0.92 }],
    col: { hw: 0.82, hd: 0.32 },
    build: (sg, sk) => buildOnsenBenchMesh(sk, 1.62, '#c9a074')
  });
  // 牛奶柜（右侧靠墙，玻璃门里一排冰镇牛奶瓶）
  {
    const mx = 3.3, mz = -2.25;
    h.box('plain', mx, 0.78, mz, 0.5, 1.5, 1.0, '#e8eef2');
    h.box('woodDark', mx, 1.56, mz, 0.56, 0.07, 1.06, '#5c4033');
    h.box('woodDark', mx, 0.04, mz, 0.56, 0.08, 1.06, '#4a3328');
    for (const sz of [-1, 1]) h.box('woodDark', mx, 0.8, mz + sz * 0.505, 0.54, 1.5, 0.05, '#5c4033');
    h.box('glass', mx - 0.255, 0.86, mz, 0.02, 1.12, 0.84, '#ffffff');
    h.box('glow', mx - 0.2, 1.5, mz, 0.02, 0.05, 0.8, '#dff1ff');
    for (let r = 0; r < 3; r++) {
      const sy = 0.36 + r * 0.36;
      h.box('plain', mx - 0.08, sy, mz, 0.34, 0.025, 0.84, '#c9d3d8');
      for (let i = 0; i < 3; i++) {
        if (r === 1 && i === 1) continue;   // 中间空一格：被喝掉的那一瓶
        const bz = mz - 0.27 + i * 0.27;
        h.cyl('plain', mx - 0.12, sy + 0.14, bz, 0.058, 0.062, 0.24, '#fbf7ef', 10);
        h.cyl('plain', mx - 0.12, sy + 0.275, bz, 0.036, 0.045, 0.05, '#3f6ea8', 10);
      }
    }
    h.colOBB(mx, mz, 0.28, 0.54);
    const p = h.toWorld(mx - 0.42, FH + 1.15, mz);
    const lines = [
      ['牛奶 · 冰镇瓶装', '拔开瓶塞，冰凉香浓的牛奶顺着喉咙滑下去，泡暖的身子像被春风轻轻托住。'],
      ['牛奶 · 冰镇瓶装', '玻璃瓶壁凝着一层水珠，咕咚咕咚，一口气见了底。'],
      ['牛奶 · 冰镇瓶装', '「泡完汤就该来一瓶。」冰凉清甜，连呼吸都变轻了。']
    ];
    const it = registerInteractable({
      id: 'onsen-milk-' + h.id, label: '喝一瓶牛奶', x: p.x, y: p.y, z: p.z, r: 1.8, kind: 'onsen',
      use: () => {
        if (it.cool > 0) return;
        it.cool = 0.7;
        const l = lines[Math.min(it.count || 0, lines.length - 1)];
        it.count = (it.count || 0) + 1;
        if (typeof audioOnsenMilk === 'function') audioOnsenMilk();
        showToast(l[0], l[1], 'pink');
      }
    });
    onsenPickMesh(h, it, mx - 0.05, 0.86, mz, 0.62, 1.62, 1.1);
  }

  // ---------- 5. 屋顶换气楼（二层屋顶的汤气塔） ----------
  if (h.two) {
    const vx = -1.25, vz = -0.32, vBase = 7.05, vH = 1.3;
    h.kit.box('plaster', vx, vBase + vH * 0.42, vz, 0.92, vH * 0.84, 0.92, '#f3ead8');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.kit.box('woodDark', vx + sx * 0.43, vBase + vH / 2, vz + sz * 0.43, 0.1, vH, 0.1, '#4e3429');
    h.kit.box('woodDark', vx, vBase + vH - 0.05, vz, 1.04, 0.1, 1.04, '#4e3429');
    h.kit.box('woodDark', vx, vBase + 0.04, vz, 1.04, 0.08, 1.04, '#4e3429');
    for (let i = 0; i < 4; i++) {
      const yy = vBase + vH - 0.2 - i * 0.07;
      for (const s of [-1, 1]) {
        h.kit.box('woodDark', vx + s * 0.47, yy, vz, 0.03, 0.035, 0.86, '#3c2a22');
        h.kit.box('woodDark', vx, yy, vz + s * 0.47, 0.86, 0.035, 0.03, '#3c2a22');
      }
    }
    addRoof(h.kit, {
      x: vx, y: vBase + vH, z: vz, w: 1.75, d: 1.6, ridgeLen: 0.7, h: 0.55, lift: 0.22, curve: 1.32,
      color: def.roof || '#384962', colorLow: def.roofL || '#465873', ribs: 4, ribAmp: 0.016, thickness: 0.08,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: false
    });
    state.steam.push(onsenSteam(h.group, vx, vBase + vH + 0.64, vz, 8, 0.34, 3.2, 0.8));
  }
}

// ---------------------------------------------------------------------
//  圆角矩形（体育场形）轮廓：露天汤池 / 室内桧木池的池沿、池壁、水面共用
// ---------------------------------------------------------------------
function onsenRRLen(hx, hz, rc, off) {
  return 4 * (hx - rc) + 4 * (hz - rc) + 2 * Math.PI * (rc + off);
}
// 沿轮廓等弧长取 n 个点（off 为相对水面轮廓的外扩距离，负值向内），返回 {x, z, tx, tz}（切线方向）
function onsenRRRing(cx, cz, hx, hz, rc, off, n) {
  const ax = hx - rc, az = hz - rc, r = rc + off, arc = Math.PI / 2 * r;
  const parts = [
    { t: 'l', len: 2 * az, x0: cx + ax + r, z0: cz + az, dx: 0, dz: -1 },
    { t: 'a', len: arc, cx: cx + ax, cz: cz - az, a0: 0, a1: -Math.PI / 2 },
    { t: 'l', len: 2 * ax, x0: cx + ax, z0: cz - az - r, dx: -1, dz: 0 },
    { t: 'a', len: arc, cx: cx - ax, cz: cz - az, a0: -Math.PI / 2, a1: -Math.PI },
    { t: 'l', len: 2 * az, x0: cx - ax - r, z0: cz - az, dx: 0, dz: 1 },
    { t: 'a', len: arc, cx: cx - ax, cz: cz + az, a0: -Math.PI, a1: -Math.PI * 1.5 },
    { t: 'l', len: 2 * ax, x0: cx - ax, z0: cz + az + r, dx: 1, dz: 0 },
    { t: 'a', len: arc, cx: cx + ax, cz: cz + az, a0: -Math.PI * 1.5, a1: -Math.PI * 2 }
  ];
  const L = onsenRRLen(hx, hz, rc, off);
  const out = [];
  for (let i = 0; i < n; i++) {
    let s = (i + 0.5) / n * L;
    for (let k = 0; k < parts.length; k++) {
      const p = parts[k];
      if (s > p.len && k < parts.length - 1) { s -= p.len; continue; }
      if (p.t === 'l') {
        out.push({ x: p.x0 + p.dx * s, z: p.z0 + p.dz * s, tx: p.dx, tz: p.dz });
      } else {
        const th = p.a0 + (p.a1 - p.a0) * clamp(s / p.len, 0, 1);
        out.push({ x: p.cx + Math.cos(th) * r, z: p.cz + Math.sin(th) * r, tx: Math.sin(th), tz: -Math.cos(th) });
      }
      break;
    }
  }
  return out;
}
// 圆角矩形平面轮廓（THREE.Shape，XY 平面逆时针；配合 mesh.rotation.x = -PI/2 平放，形状 y 取 -z）
function onsenRRShape(cx, cy, hx, hz, rc, off) {
  const ax = hx - rc, az = hz - rc, r = rc + off;
  const s = new THREE.Shape();
  s.moveTo(cx - ax - r, cy - az);
  s.lineTo(cx - ax - r, cy + az);
  s.absarc(cx - ax, cy + az, r, Math.PI, Math.PI / 2, true);
  s.lineTo(cx + ax, cy + az + r);
  s.absarc(cx + ax, cy + az, r, Math.PI / 2, 0, true);
  s.lineTo(cx + ax + r, cy - az);
  s.absarc(cx + ax, cy - az, r, 0, -Math.PI / 2, true);
  s.lineTo(cx - ax, cy - az - r);
  s.absarc(cx - ax, cy - az, r, -Math.PI / 2, -Math.PI, true);
  return s;
}

// ---------------------------------------------------------------------
//  夕凪 汤屋（bath）：普通町屋里的室内温泉（桧木内汤 + 洗い场 + 脱衣所）
//  池子嵌在抬高的桧木台面里（池沿与台面齐平，水面低于台面），并非凸起的木桶
// ---------------------------------------------------------------------
function furnishBath(h, def) {
  const zF = h.zF, zInBack = -zF + 0.11, xInL = -h.w / 2 + 0.11, xInR = h.w / 2 - 0.11;
  const FH = h.FH;
  const state = { pools: [], steam: [] };
  h.onsen = state;

  // ---------- 1. 浴区：抬高的桧木台面 + 内陷的桧木池 ----------
  const pTop = 0.16, platZ0 = zInBack, platZ1 = 0.62, platZc = (platZ0 + platZ1) / 2, platD = platZ1 - platZ0;
  const cx = 0.35, cz = -1.62, hx = 1.5, hz = 0.82, rc = 0.34;
  h.bathPlatform = { z0: platZ0, z1: platZ1, top: FH + pTop };   // 供 houseFloorAt 把台面当可走地面
  // 台面（带池口开孔：桧木池嵌在台面里，池口被池沿木板盖住）
  {
    const px0 = -h.w / 2 + 0.15, px1 = h.w / 2 - 0.15;
    const shp = new THREE.Shape();
    shp.moveTo(px0, -platZ1); shp.lineTo(px1, -platZ1); shp.lineTo(px1, -platZ0); shp.lineTo(px0, -platZ0); shp.closePath();
    shp.holes.push(new THREE.Path(onsenRRShape(cx, -cz, hx, hz, rc, 0.02).getPoints(24)));
    const geo = new THREE.ExtrudeGeometry(shp, { depth: pTop, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);   // 平放：形状 y → -z，挤出方向 → +y
    h.kit.add('plain', geo, new THREE.Matrix4().makeTranslation(0, FH, 0), '#c69a6e');
    geo.dispose();
  }
  // 台面板缝（遇到池口自动断开）
  for (let i = 1; i < 13; i++) {
    const px = -h.w / 2 + 0.32 + i * (h.w - 0.64) / 13;
    const dx = Math.abs(px - cx), holeR = 0.26;
    if (dx >= hx + holeR) { h.box('plain', px, pTop + 0.004, platZc, 0.016, 0.006, platD - 0.06, '#a87c56'); continue; }
    const dz = dx <= hx - rc ? hz + holeR : (hz - rc) + Math.sqrt(Math.max(0, (rc + holeR) * (rc + holeR) - (dx - (hx - rc)) * (dx - (hx - rc))));
    const zN1 = cz - dz - 0.02, zS0 = cz + dz + 0.02;
    if (zN1 - (platZ0 + 0.03) > 0.06) h.box('plain', px, pTop + 0.004, (platZ0 + 0.03 + zN1) / 2, 0.016, 0.006, zN1 - (platZ0 + 0.03), '#a87c56');
    if ((platZ1 - 0.03) - zS0 > 0.06) h.box('plain', px, pTop + 0.004, (zS0 + platZ1 - 0.03) / 2, 0.016, 0.006, (platZ1 - 0.03) - zS0, '#a87c56');
  }
  // 台前一阶踏板
  h.box('wood', 0, 0.05, platZ1 + 0.17, 2.7, 0.10, 0.34, '#b98d68');
  h.box('woodDark', 0, 0.03, platZ1 + 0.35, 2.76, 0.06, 0.05, '#8a6248');

  const rimTop = pTop + 0.006, WY = 0.05, FY = 0.008;
  // 池底 / 池壁（桧木内壁，暗色池底；池底略高于木地板，不会露出地板）
  h.box('stone', cx, FY - 0.004, cz, hx * 2 - 0.06, 0.016, hz * 2 - 0.06, '#3f5c66');
  {
    const n = 22, wp = onsenRRRing(cx, cz, hx, hz, rc, 0.015, n), seg = onsenRRLen(hx, hz, rc, 0.015) / n + 0.1;
    for (let i = 0; i < n; i++) {
      const p = wp[i];
      h.box('plain', p.x, (rimTop + FY) / 2 - 0.01, p.z, seg, rimTop - FY + 0.02, 0.09, i % 2 ? '#9c7550' : '#a87f58', 0, Math.atan2(-p.tz, p.tx), 0);
    }
  }
  // 桧木池沿（与台面齐平，略高一线）
  {
    const n = 24, rp = onsenRRRing(cx, cz, hx, hz, rc, 0.10, n), seg = onsenRRLen(hx, hz, rc, 0.10) / n + 0.1;
    for (let i = 0; i < n; i++) {
      const p = rp[i];
      h.box('plain', p.x, rimTop - 0.036, p.z, seg, 0.08, 0.22, i % 2 ? '#d9b381' : '#cfa977', 0, Math.atan2(-p.tz, p.tx), 0);
    }
  }
  // 水面
  const wmat = onsenWaterMat('#8fcfd6', 0.8);
  const water = new THREE.Mesh(new THREE.ShapeGeometry(onsenRRShape(cx, -cz, hx, hz, rc, 0.03), 24), wmat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, FH + WY, 0);
  water.renderOrder = 2;
  h.group.add(water);
  state.pools.push({ mat: wmat, water: water, baseY: FH + WY, baseOp: 0.8, phase: 0.6 });
  state.steam.push(onsenSteam(h.group, cx, FH + rimTop + 0.06, cz, 10, 1.05, 1.5, 0.52));
  // 泡脚座位（池南沿桧木池沿上，面朝池子与后墙；只坐在池沿、双脚垂进汤里，起身踏到台面上）
  const eyeH = rimTop + 0.6;
  const ibench = addHouseSeat(h, {
    lx: cx, lz: cz, ry: 0, label: '泡汤 · 内汤', standLabel: '内汤', pitch: -0.24, sound: 'water',
    sitToast: ['内汤 · 池边泡脚', ['坐在桧木池沿，把脚探进暖汤里，桧木的清香混着热汽漫上来。', '水声轻响，池面的光一晃一晃，脚心被暖意烘得发软。', '靠着池沿闭上眼，只听见自己的呼吸和檐外的风。'], 'pink'],
    fullToast: ['池边坐满了', '池沿的位置都有人了，稍等片刻再一起泡脚吧。', 'blue'],
    seats: [
      { lx: -0.85, lz: 0.92, yaw: Math.PI, eyeH: eyeH, standOff: -0.97 },
      { lx: 0.0, lz: 0.92, yaw: Math.PI, eyeH: eyeH, standOff: -0.97 },
      { lx: 0.85, lz: 0.92, yaw: Math.PI, eyeH: eyeH, standOff: -0.97 }
    ],
    col: null, r: 3.2,
    itOffset: { x: 0, y: WY + 0.22, z: 0 },
    pick: { x: 0, y: WY + 0.2, z: 0, w: hx * 2 + 0.3, h: 0.64, d: hz * 2 + 0.3 },
    build: (sg, sk) => {}
  });
  // 可走入的池内地面（onsenPoolFloorAt / walkHeight 用）：池口内踩到池底，桧木池沿一圈踩在池沿顶面（高度相对 h.gy）
  h.onsenPools = [{ cx: cx, cz: cz, hx: hx, hz: hz, rc: rc, rimW: 0.22, rimTop: FH + rimTop, FY: FH + FY, WY: FH + WY }];
  const ibathCol = h.colOBB(cx, cz, hx + 0.2, hz + 0.2, ibench);
  ibathCol.walkPass = true;   // 玩家可跨过池沿走进内汤

  // 洗い场（左墙）：镜 / 龙头 / 花洒 / 小木凳 / 木桶 / 脸盆
  function bathWash(wz) {
    const wx = xInL + 0.03;
    h.box('woodDark', wx + 0.02, 1.36, wz, 0.04, 0.56, 0.44, '#5c4033');
    h.box('glass', wx + 0.05, 1.36, wz, 0.02, 0.46, 0.34, '#cfe0e8');
    h.cyl('plain', wx + 0.12, 0.88, wz - 0.18, 0.018, 0.018, 0.24, '#c9c2b6', 8);
    h.cyl('plain', wx + 0.22, 1.0, wz - 0.18, 0.016, 0.016, 0.2, '#c9c2b6', 8, 0, 0, Math.PI / 2);
    h.cyl('plain', wx + 0.16, 1.72, wz + 0.15, 0.015, 0.015, 0.6, '#c9c2b6', 6);
    h.cyl('plain', wx + 0.3, 2.0, wz + 0.15, 0.07, 0.035, 0.05, '#d9d2c5', 10, 0, 0, 0.5);
    // 小木凳
    const sx = wx + 0.42;
    h.box('wood', sx, 0.5, wz, 0.34, 0.05, 0.3, '#b98a5e');
    for (const a of [-1, 1]) h.box('woodDark', sx + a * 0.13, 0.33, wz, 0.05, 0.34, 0.26, '#6b4a36');
    h.colCircle(sx, wz, 0.22);
    h.cyl('plain', sx, 0.56, wz, 0.04, 0.04, 0.26, '#c97386', 8, 0, 0, Math.PI / 2);
    // 木桶 / 脸盆
    h.cyl('plain', sx + 0.44, 0.27, wz - 0.34, 0.12, 0.1, 0.2, '#c9a26a', 10);
    h.cyl('plain', sx + 0.44, 0.375, wz - 0.34, 0.095, 0.095, 0.02, '#9fd3d8', 10);
    h.cyl('plain', sx + 0.42, 0.205, wz + 0.36, 0.16, 0.13, 0.09, '#e6d6b8', 12);
  }
  bathWash(-2.55); bathWash(-1.55);

  // 右墙毛巾架（叠好的浴巾）
  h.box('woodDark', xInR - 0.06, 1.28, -1.5, 0.06, 0.06, 1.5, '#5c4033');
  for (let i = 0; i < 3; i++) {
    const tz2 = -1.98 + i * 0.48;
    h.box('cloth', xInR - 0.14, 1.14, tz2, 0.2, 0.34, 0.3, i === 1 ? '#c9d6de' : '#f4ede0');
    h.box('wood', xInR - 0.14, 1.31, tz2, 0.24, 0.03, 0.34, '#b98d68');
  }

  // ---------- 2. 脱衣所（前厅）：木柜 + 可拉开的脱衣笼 + 更衣长凳 + 立镜 + 竹篮 ----------
  {
    const lx = 3.05, lz = 1.72, len = 2.0;
    h.box('woodDark', lx, 0.53, lz, 0.48, 1.06, len, '#5c4033');
    h.box('wood', lx, 1.085, lz, 0.54, 0.05, len + 0.08, '#7a563f');
    h.box('woodDark', lx, 0.04, lz, 0.5, 0.08, len + 0.04, '#4a3328');
    for (const c of [0, 3]) for (let r = 0; r < 2; r++) {
      const cz2 = lz - len / 2 + 0.25 + c * 0.5, cy = 0.3 + r * 0.42;
      h.box('plain', lx - 0.245, cy, cz2, 0.02, 0.32, 0.4, '#3c2a22');
      h.box('plain', lx - 0.258, cy + 0.02, cz2, 0.02, 0.26, 0.32, '#5c4638');
      h.sphere('plain', lx - 0.275, cy, cz2 + 0.13, 0.022, '#e3b45b');
    }
    h.colOBB(lx, lz, 0.27, len / 2 + 0.04);
    if (typeof addHouseDrawer === 'function') {
      const dr = addHouseDrawer(h, {
        lx: lx - 0.245, ly: 0.52, lz: lz, w: 1.04, h: 0.62, depth: 0.46, pull: 0.36, face: 'x-', frontColor: '#9a6b47',
        pick: { x: 0, y: 0, z: -0.26, w: 1.16, h: 1.14, d: 0.6 },
        items: [
          { color: '#f1e8da', dx: -0.26, dz: 0.0, w: 0.44, d: 0.26 },
          { color: '#8fa7b8', dx: 0.24, dz: 0.01, w: 0.4, d: 0.25 }
        ],
        note: ['脱衣笼', '藤编篮里叠着浆洗好的浴巾与一件蓝染浴衣，桧木的清香淡淡散开。'],
        closeNote: ['脱衣笼合上了', '木屉轻轻推回原位，屋里又只剩纸灯的暖光。'],
        labelOpen: '拉开脱衣笼', labelClose: '推回脱衣笼', r: 1.9
      });
    }
    // 更衣长凳（两座，靠左前）
    addHouseSeat(h, {
      lx: -1.95, lz: 1.5, ry: 0, label: '小憩 · 更衣长凳', standLabel: '长凳',
      seats: [{ lx: -0.38, lz: 0.04, eyeH: 1.06, standOff: 0.92 }, { lx: 0.38, lz: 0.04, eyeH: 1.06, standOff: 0.92 }],
      col: { hw: 0.8, hd: 0.3 },
      build: (sg, sk) => buildOnsenBenchMesh(sk, 1.66, '#c9a074')
    });
    // 立镜（左前角，面朝过道）
    const mx = -3.02, mz = 2.78;
    h.box('woodDark', mx, 0.05, mz, 0.5, 0.1, 0.38, '#4a3328');
    h.box('woodDark', mx + 0.02, 0.82, mz, 0.07, 1.5, 0.52, '#5c4033', 0, 0, -0.07);
    h.box('glass', mx + 0.065, 0.86, mz, 0.03, 1.3, 0.4, '#cfe0e8', 0, 0, -0.07);
    h.colCircle(mx, mz, 0.26);
    // 竹篮（换下的衣物）
    h.cyl('plain', 2.1, 0.16, 2.95, 0.2, 0.16, 0.32, '#c9a26a', 12);
    h.cyl('plain', 2.1, 0.3, 2.95, 0.17, 0.17, 0.03, '#e9dcc0', 12);
    h.colCircle(2.1, 2.95, 0.22);
  }

  // ---------- 3. 吊纸灯 ×2 / 挂轴 / 暖光 ----------
  for (const L of [[-0.6, 1.75], [0.35, -1.45]]) {
    h.cyl('plain', L[0], 2.66, L[1], 0.012, 0.012, 0.5, '#352a26', 5);
    h.cyl('woodDark', L[0], 2.42, L[1], 0.14, 0.17, 0.05, '#2c2422', 12);
    h.addPaperLamp(L[0], 2.24, L[1], 0.3, 0.32, 0.3);
    h.cyl('woodDark', L[0], 2.07, L[1], 0.13, 0.15, 0.04, '#2c2422', 12);
  }
  h.lampWorld.set(0.35, FH + 2.2, -1.45);
  h.lampLocal = { x: 0.35, z: -1.45 };
  houseScroll(h, def.scroll || '夕凪', xInL + 0.06, 1.95, 1.15, Math.PI / 2);
  const wl = h.toWorld(cx, FH + 1.72, cz);
  if (typeof addWarmLight === 'function') addWarmLight(wl.x, wl.y, wl.z, 0.95, 8, '#ffb066');
  ONSEN.list.push(state);   // 水面轻漾与汤气动画登记
}

// ---------------------------------------------------------------------
//  花霞 温泉 · 后院：檐廊 / 踏石 / 下沉式露天风吕 / 木台 / 足汤 / 竹篱 / 石灯笼
// ---------------------------------------------------------------------
function buildOnsenYard(h, def) {
  const g = h.group, FH = h.FH;
  const state = h.onsen;
  const kit = createKit();
  const GY = 0.06;                     // 院子整平地面（相对建筑原点）
  const wood = '#6b4a36', woodD = '#4e3429';
  const roofC = def.roof || '#384962', roofL = def.roofL || '#465873';
  g.updateMatrixWorld(true);

  // ---------- A. 后檐廊与石阶 ----------
  kit.box('plain', 0, FH - 0.045, -3.95, 4.0, 0.09, 1.0, '#c9a074');
  for (let i = 0; i < 6; i++) kit.box('plain', 0, FH + 0.004, -4.38 + i * 0.16, 3.96, 0.006, 0.018, '#a87c56');
  kit.box('woodDark', 0, FH - 0.1, -4.47, 4.16, 0.14, 0.09, '#8a6248');
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 1.92, FH + 1.24, -4.4, 0.15, 2.48, 0.15, wood);
    kit.box('stone', sx * 1.92, 0.18, -4.4, 0.3, 0.36, 0.3, '#cfc7b9');
    h.colCircle(sx * 1.92, -4.4, 0.16);
  }
  kit.box('stone', 0, 0.36, -4.66, 1.5, 0.28, 0.44, '#d9d2c5');
  kit.box('stone', 0, 0.19, -4.96, 1.7, 0.14, 0.36, '#cfc7b9');

  // ---------- B. 踏石小径（后门 → 池东木台；岔路去足汤 / 池西沿） ----------
  const stones = [
    // 主路：石阶 → 木台北端
    [0.08, -5.52, 0.86, 0.52, 0.04], [0.28, -6.18, 0.78, 0.5, -0.08], [0.4, -6.84, 0.82, 0.52, 0.05],
    [0.46, -7.44, 0.76, 0.5, 0.1], [0.86, -7.9, 0.8, 0.5, -0.05],
    // 岔路：石阶 → 足汤长凳前
    [0.86, -6.52, 0.7, 0.46, -0.1], [1.38, -6.72, 0.72, 0.48, 0.1], [1.82, -6.86, 0.8, 0.5, -0.05],
    // 岔路：沿池西侧
    [-4.86, -7.56, 0.74, 0.48, 0.14], [-5.86, -8.46, 0.76, 0.5, -0.08], [-6.28, -9.3, 0.72, 0.48, 0.06], [-6.3, -10.2, 0.74, 0.48, -0.04]
  ];
  for (const s of stones) kit.box('stone', s[0], GY + 0.028, s[1], s[2], 0.055, s[3], '#c9c1b1', 0, s[4], 0);

  // ---------- C. 竹篱（后院四周；右后沿溪岸收成斜角；篱脚随地面起伏） ----------
  const fenceRuns = [
    [-7.25, -4.35, -4.05, -4.35],
    [-7.25, -4.35, -7.25, -10.8],
    [-7.25, -10.8, -4.6, -14.6],
    [-4.6, -14.6, 0.7, -14.6],
    [0.7, -14.6, 4.05, -4.35]
  ];
  const fenceGo = (lx, lz) => {
    const w = h.toWorld(lx, 0, lz);
    const th = typeof terrainHeight === 'function' ? terrainHeight(w.x, w.z) : (h.gy + GY);
    return clamp(th - (h.gy + GY), -0.5, 0.45);
  };
  for (let ri = 0; ri < fenceRuns.length; ri++) {
    const r = fenceRuns[ri];
    const x0 = r[0], z0 = r[1], x1 = r[2], z1 = r[3];
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    const ang = Math.atan2(-dz, dx);
    const n = Math.max(1, Math.round(len / 0.16));
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = x0 + dx * t, pz = z0 + dz * t;
      const tall = 1.46 + 0.06 * Math.sin(i * 1.7 + ri) + (i % 2) * 0.03;
      const c = i % 3 === 0 ? '#a8a06a' : (i % 3 === 1 ? '#b8ae74' : '#9c9a62');
      const go = fenceGo(px, pz);
      kit.box('wood', px, GY + go + (tall - go) / 2, pz, 0.05, tall - go, 0.03, c, 0, ang, 0);
    }
    const posts = Math.max(2, Math.round(len / 1.35) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1), px = x0 + dx * t, pz = z0 + dz * t;
      const go = fenceGo(px, pz);
      kit.cyl('woodDark', px, GY + go + (1.74 - go) / 2, pz, 0.05, 0.055, 1.74 - go, '#7a7a4a', 7);
      kit.cyl('woodDark', px, GY + 1.75, pz, 0.06, 0.06, 0.05, '#5c5a3a', 7);
    }
    for (const yy of [0.45, 1.12]) kit.box('woodDark', (x0 + x1) / 2, GY + yy, (z0 + z1) / 2, len + 0.1, 0.055, 0.045, '#6e6a44', 0, ang, 0);
    h.colOBB((x0 + x1) / 2, (z0 + z1) / 2, len / 2 + 0.04, 0.12, null, ang);
  }

  // ---------- D. 露天风吕（后院中央，下沉式圆角石池：池子挖进地里，池沿只高过地面一线） ----------
  const P = { cx: -2.3, cz: -10.4, hx: 2.95, hz: 2.15, rc: 1.2 };
  const rimTop = GY + 0.10, WY = GY - 0.13, FY = GY - 0.72, rimW = 0.46;
  {
    const rimC = ['#b7b1a4', '#c6c0b3', '#a8a295', '#bdb5a6', '#b0a89a'];
    // 池底
    kit.box('stone', P.cx, FY - 0.04, P.cz, P.hx * 2 - 0.16, 0.08, P.hz * 2 - 0.16, '#3f5c66');
    // 池壁内衬（暗色湿石，从池沿石下方落到池底，收在水面外沿形成池壁）
    {
      const n = 28, wp = onsenRRRing(P.cx, P.cz, P.hx, P.hz, P.rc, -0.055, n), seg = onsenRRLen(P.hx, P.hz, P.rc, -0.055) / n + 0.14;
      const wTop = rimTop - 0.04, wBot = FY - 0.06;
      const wC = ['#7b8a8c', '#849391', '#748385'];
      for (let i = 0; i < n; i++) {
        const p = wp[i];
        kit.box('stone', p.x, (wTop + wBot) / 2, p.z, seg, wTop - wBot, 0.16, wC[i % 3], 0, Math.atan2(-p.tz, p.tx), 0);
      }
    }
    // 池沿石块（一圈彼此搭接的不规则大石，内侧略微探进池口压住池壁；顶面只高过地面一线）
    {
      const n = 38, rp = onsenRRRing(P.cx, P.cz, P.hx, P.hz, P.rc, rimW / 2, n), seg = (onsenRRLen(P.hx, P.hz, P.rc, rimW / 2) / n) * 1.42 + 0.1;
      for (let i = 0; i < n; i++) {
        const p = rp[i];
        const hh = 0.54 + ((i * 5) % 4) * 0.02;
        const ww = 0.60 + ((i * 3) % 3) * 0.03;
        const top = rimTop + (((i * 7) % 3) - 1) * 0.008;
        kit.box('stone', p.x, top - hh / 2, p.z, ww, hh, seg, rimC[i % rimC.length], 0, Math.atan2(-p.tz, p.tx) + (((i * 11) % 5) - 2) * 0.012, 0);
      }
      // 压角大石
      const bp = onsenRRRing(P.cx, P.cz, P.hx, P.hz, P.rc, 0.24, 4);
      for (let i = 0; i < bp.length; i++) {
        const p = bp[i];
        kit.sphere('stone', p.x, rimTop - 0.1, p.z, 0.4, i % 2 ? '#b6b0a2' : '#c0b9ab', 1.15, 0.72, 1.0);
      }
    }
    // 水面（圆角矩形，边缘压在池壁下）
    const wmat = onsenWaterMat('#8fcfd6', 0.78);
    const water = new THREE.Mesh(new THREE.ShapeGeometry(onsenRRShape(P.cx, -P.cz, P.hx, P.hz, P.rc, 0.04), 28), wmat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, WY, 0);
    water.renderOrder = 2;
    g.add(water);
    state.pools.push({ mat: wmat, water: water, baseY: WY, baseOp: 0.78, phase: 1.3 });
    // 汤气（三处泉眼）
    state.steam.push(onsenSteam(g, P.cx - 1.2, WY + 0.12, P.cz + 0.5, 10, 1.3, 2.3, 0.95));
    state.steam.push(onsenSteam(g, P.cx + 1.1, WY + 0.12, P.cz - 0.4, 10, 1.3, 2.4, 0.95));
    state.steam.push(onsenSteam(g, P.cx - 0.2, WY + 0.12, P.cz - 0.9, 9, 1.2, 2.2, 0.9));
  }

  // ---------- D2. 池东木台（紧贴池沿）+ 木桶 / 汤勺 + 竹筒湯口 ----------
  {
    const dkX0 = 0.75, dkX1 = 1.72, dkZ0 = -11.1, dkZ1 = -8.15, dkTop = GY + 0.07;
    kit.box('woodDark', (dkX0 + dkX1) / 2, dkTop - 0.07, (dkZ0 + dkZ1) / 2, dkX1 - dkX0, 0.12, dkZ1 - dkZ0, '#5c4033');
    for (let i = 0; i < 6; i++) {
      const px = dkX0 + 0.085 + i * ((dkX1 - dkX0 - 0.17) / 5);
      kit.box('plain', px, dkTop - 0.018, (dkZ0 + dkZ1) / 2, 0.142, 0.036, dkZ1 - dkZ0 - 0.08, i % 2 ? '#b98d68' : '#c49a74');
    }
    // 木桶与汤勺
    kit.cyl('plain', 1.38, dkTop + 0.1, -8.55, 0.14, 0.115, 0.19, '#c9a26a', 12);
    kit.cyl('plain', 1.38, dkTop + 0.195, -8.55, 0.11, 0.11, 0.02, '#9fd3d8', 12);
    kit.cyl('wood', 1.12, dkTop + 0.055, -8.82, 0.018, 0.018, 0.36, '#b98a5e', 6, 0, 0.5, 1.15);

    // 竹筒湯口（池西北角：石墩托竹筒，细流落入池中）
    const pipeBetween = (part, x0, y0, z0, x1, y1, z1, r0, r1, color) => {
      const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1);
      const d = b.clone().sub(a), len = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
      const geo = new THREE.CylinderGeometry(r1, r0, len, 10);
      kit.add(part, geo, m, color);
      geo.dispose();
    };
    const spX = -5.36, spZ = -8.16, spEndX = -4.46, spEndZ = -8.98, spY = GY + 0.66, spEndY = GY + 0.5;
    kit.cyl('stone', spX, GY + 0.27, spZ, 0.14, 0.19, 0.54, '#b3ada0', 10);
    kit.cyl('stone', spX, GY + 0.55, spZ, 0.11, 0.13, 0.06, '#a8a295', 10);
    pipeBetween('wood', spX + 0.04, spY, spZ - 0.04, spEndX, spEndY, spEndZ, 0.055, 0.048, '#93aa6c');
    pipeBetween('woodDark', spX + 0.02, spY - 0.015, spZ - 0.02, spX + 0.12, spY - 0.01, spZ - 0.11, 0.062, 0.062, '#6f8a50');
    const stMat = onsenWaterMat('#d6f2f4', 0.62);
    const stm = new THREE.Mesh(GEO.cyl8, stMat);
    stm.position.set(spEndX, (spEndY + WY) / 2, spEndZ);
    stm.scale.set(0.024, spEndY - WY, 0.024);
    stm.renderOrder = 3;
    g.add(stm);
  }

  // ---------- E. 泡脚座位（5 位：靠屋一侧池沿石 3 + 东侧木台旁池沿石 2） ----------
  // 只坐在池沿的大石上、双腿垂进汤里泡脚（不整个人下池）；起身点落在池沿外的地面 / 木台上
  {
    const rimRelFH = rimTop - FH;                          // 池沿石顶面（相对室内地板）
    const eyeH = rimRelFH + 0.62;                          // 玩家坐在池沿石上的视高
    const S = (lx, lz, yaw, standOff) => ({ lx: lx, lz: lz, yaw: yaw, eyeH: eyeH, standOff: standOff });
    const obench = addHouseSeat(h, {
      lx: P.cx, lz: P.cz, ry: 0, label: '泡汤 · 露天风吕', standLabel: '露天风吕', pitch: -0.2, sound: 'water',
      sitToast: ['露天风吕 · 池边泡脚', ['坐在池沿的大石上，把脚探进暖汤里，热意顺着脚尖一路漫上来。', '风拂过竹篱，樱枝的影子在水面轻轻晃，脚边的汤面泛起一圈圈涟漪。', '水面映着一小片天光，泡着泡着，走了一天的疲惫就散了。'], 'pink'],
      fullToast: ['池边坐满了', '池沿的位置都有人了，稍等片刻再一起泡脚吧。', 'blue'],
      seats: [
        // 靠屋一侧池沿石（面朝池心）：池沿石带中心在池口轮廓外 0.23m；+1.53 处有一块压角大石，座位避开
        S(-1.2, 2.38, Math.PI, -0.87), S(0.05, 2.38, Math.PI, -0.87),
        // 东侧池沿石（紧挨木台，面朝池心）
        S(3.18, 0.5, -Math.PI / 2, -0.62), S(3.18, -0.5, -Math.PI / 2, -0.62),
        // 东南圆角池沿石（斜向池心）
        S(2.76, 1.96, -Math.PI * 0.75, -0.87)
      ],
      col: null, r: 5.0,
      itOffset: { x: 0, y: WY + 0.28 - FH, z: 0 },
      pick: { x: 0, y: WY + 0.3 - FH, z: 0, w: P.hx * 2 + 0.5, h: 0.9, d: P.hz * 2 + 0.5 },
      build: (sg, sk) => {}
    });
    // 池口碰撞：中段矩形 + 四角圆弧（贴合圆角池沿，池西侧留出可走的池边小道）
    const ax = P.hx - P.rc, az = P.hz - P.rc, co = 0.34;
    const ocol = h.colOBB(P.cx, P.cz, ax, P.hz + co, obench);
    ocol.walkPass = true;   // 玩家可跨过池沿走进露天风吕
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) h.colCircle(P.cx + sx * ax, P.cz + sz * az, P.rc + co, obench).walkPass = true;
    // 可走入的池内地面：池口内踩到池底（水面没过小腿），池沿石带踩在石顶面
    h.onsenPools = [{ cx: P.cx, cz: P.cz, hx: P.hx, hz: P.hz, rc: P.rc, rimW: rimW + 0.04, rimTop: rimTop, FY: FY, WY: WY }];
  }

  // ---------- F. 足汤（后门右侧） ----------
  {
    const fx = 1.9, fz = -5.35, tz = -5.86, tw = 1.5, td = 0.44;
    kit.box('woodDark', fx, 0.16, tz, tw, 0.3, td, '#5c4033');
    kit.box('wood', fx, 0.31, tz, tw + 0.08, 0.05, td + 0.08, '#8a5a3c');
    for (let i = 0; i < 7; i++) kit.box('wood', fx - 0.62 + i * 0.207, 0.345, tz, 0.03, 0.03, td + 0.06, '#6b4630');
    for (const sx of [-1, 1]) kit.box('woodDark', fx + sx * (tw / 2 - 0.05), 0.12, tz, 0.1, 0.24, td - 0.06, '#4a3328');
    const wmat = onsenWaterMat('#a9d6d2', 0.74);
    const water = new THREE.Mesh(GEO.plane, wmat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(fx, 0.3, tz);
    water.scale.set(tw - 0.14, td - 0.1, 1);
    water.renderOrder = 2;
    g.add(water);
    state.pools.push({ mat: wmat, water: water, baseY: 0.3, baseOp: 0.74, phase: 1.7 });
    state.steam.push(onsenSteam(g, fx, 0.4, tz, 8, 0.85, 1.3, 0.42));
    const bench = addHouseSeat(h, {
      lx: fx, lz: fz, ry: Math.PI, label: '足汤 · 泡一泡脚', standLabel: '足汤', pitch: -0.06,
      sitToast: ['足汤 · 暖脚', ['脱了鞋把脚探进汤里，暖意从脚心一路漫上来。', '汤面浮着细小的热汽，风一吹，脚背凉丝丝的。', '脚趾在暖汤里动了动，走了一天的路都松快了。'], 'pink'],
      seats: [{ lx: -0.4, lz: 0.04, eyeH: 0.625, standOff: 1.45 }, { lx: 0.4, lz: 0.04, eyeH: 0.625, standOff: 1.45 }],
      col: { hw: 0.8, hd: 0.27 },
      build: (sg, sk) => buildOnsenBenchMesh(sk, 1.6, '#b98a5e')
    });
    h.colOBB(fx, tz, tw / 2 + 0.03, td / 2 + 0.03, bench);
  }

  // ---------- G. 石灯笼（池西北角 / 池后） ----------
  if (typeof createStoneLantern === 'function') {
    const p1 = h.toWorld(-6.55, 0, -7.15);
    createStoneLantern(p1.x, p1.z, { s: 0.92, light: 1.0 });
    const p2 = h.toWorld(0.0, 0, -13.75);
    createStoneLantern(p2.x, p2.z, { s: 0.86 });
  }

  // 后院暖灯
  const wl = h.toWorld(P.cx, GY + 1.7, P.cz);
  if (typeof addWarmLight === 'function') addWarmLight(wl.x, wl.y, wl.z, 0.95, 11, '#ffb066');

  kit.build(g);
  g.updateMatrixWorld(true);
  ONSEN.list.push(state);
}

function updateOnsen(dt, time) {
  for (let i = 0; i < ONSEN.list.length; i++) {
    const s = ONSEN.list[i];
    for (let k = 0; k < s.pools.length; k++) {
      const p = s.pools[k];
      p.water.position.y = p.baseY + Math.sin(time * 0.9 + p.phase) * 0.006;
      p.mat.opacity = p.baseOp + Math.sin(time * 0.7 + p.phase * 2) * 0.03;
    }
    for (let k = 0; k < s.steam.length; k++) updateOnsenSteam(s.steam[k], time);
  }
}

// ---------------------------------------------------------------------
//  扩展建筑群：五栋可进入屋舍 + 九栋新街屋 + 南门 + 村界木栅
// ---------------------------------------------------------------------
function createSouthGate() {
  const gx = 0, gz = 63.95;
  const gy = terrainHeight(gx, gz) - 0.08;
  const g = placeArchGroup(gx, gy, gz, 0);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528';
  // 门柱
  for (const sx of [-1, 1]) {
    kit.box('stone', sx * 2.55, 0.18, 0, 0.6, 0.4, 0.6, '#d8d0c2');
    kit.box('woodDark', sx * 2.55, 2.0, 0, 0.3, 3.5, 0.3, wood);
    kit.box('plain', sx * 2.55, 3.5, 0, 0.36, 0.12, 0.36, '#e6b95f');
    addCircleCollider(gx + sx * 2.55, gz, 0.34);
  }
  // 贯（横梁）与额束
  kit.box('woodDark', 0, 3.34, 0, 6.1, 0.26, 0.3, woodD);
  kit.box('woodDark', 0, 2.72, 0, 5.4, 0.16, 0.22, wood);
  kit.box('woodDark', 0, 3.02, 0, 0.2, 0.5, 0.24, wood);
  // 小屋顶
  addRoof(kit, {
    x: 0, y: 3.56, z: 0, w: 7.6, d: 2.3, ridgeLen: 4.6, h: 0.92, lift: 0.36, curve: 1.34,
    color: '#3a4a63', colorLow: '#465772', ribs: 7, ribAmp: 0.024, thickness: 0.11,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  // 檐下灯笼
  for (const sx of [-1, 1]) {
    kit.cyl('plain', sx * 1.85, 3.02, 0.62, 0.013, 0.013, 0.34, '#352a26', 5);
    kit.sphere('lantern', sx * 1.85, 2.78, 0.62, 0.17, '#ffe3bd', 0.88, 1.12, 0.88);
    kit.cyl('plain', sx * 1.85, 2.95, 0.62, 0.08, 0.11, 0.04, '#2c2422', 10);
  }
  kit.build(g);
  // 门额「樱花村」
  const tex = townTextTex('gate_sakura', '樱花村', { w: 512, h: 176, bg: '#33261f', fg: '#f7e2b4', font: 64, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 1.9, 0.66, 0, 3.02, 0.14, 0, 0, { glow: 0.2 });
  addArchPlane(g, tex, 1.9, 0.66, 0, 3.02, -0.14, Math.PI, 0, { glow: 0.2 });
  g.updateMatrixWorld(true);
  for (const sx of [-1, 1]) {
    const wp = g.localToWorld(new THREE.Vector3(sx * 1.85, 2.78, 0.62));
    addNightGlow(wp.x, wp.y, wp.z, 2.6, 0.55, '#ffab60');
  }
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'gate', town: 'sakura', x: gx, z: gz, w: 6.4, d: 2.2, rot: 0, label: '樱花村 · 南门' });
  return g;
}

function createSouthFence() {
  // 村界木栅：沿 z = 65.5 横贯全村，随地形起伏；留出南门前的开口视觉（栅栏在门后）
  const zLine = 65.5, x0 = -62, x1 = 62;
  const builder = new MeshBuilder();
  const postC = colorArr('#6b4a36'), railC = colorArr('#8a6248');
  const step = 2.6;
  let prev = null;
  for (let x = x0; x <= x1 + 0.01; x += step) {
    const hY = terrainHeight(x, zLine);
    // 立柱
    builder.add(GEO.box, makeM(x, hY + 0.48, zLine, 0, 0, 0, 0.15, 1.12, 0.15), postC);
    builder.add(GEO.box, makeM(x, hY + 1.06, zLine, 0, 0, 0, 0.2, 0.06, 0.2), railC);
    if (prev) {
      const mx = (prev.x + x) / 2, my = (prev.y + hY) / 2;
      const len = Math.hypot(x - prev.x, hY - prev.y);
      const ang = Math.atan2(hY - prev.y, x - prev.x);
      for (const ry of [0.86, 0.5]) {
        builder.add(GEO.box, makeM(mx, my + ry, zLine, 0, 0, ang, len + 0.08, 0.085, 0.06), railC);
      }
    }
    prev = { x: x, y: hY };
  }
  const mesh = new THREE.Mesh(builder.build(), new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.woodMid }));
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.name = 'south-fence';
  scene.add(mesh);
  // 整排碰撞（挡住玩家越过村界）
  addOBBCollider(0, zLine, (x1 - x0) / 2, 0.14, 0);
}

function createExtraHouses() {
  initHouseTextures();
  let enterIdx = 0, shopIdx = 0;
  for (let i = 0; i < NEW_HOUSE_SITES.length; i++) {
    const def = NEW_HOUSE_SITES[i];
    if (def.kind === 'pad') continue;   // 只负责地形整平的院子记录（花霞 温泉后院）
    if (def.kind === 'enter') buildEnterableHouse(def, enterIdx++);
    else buildTownHouse(Object.assign({ town: 'sakura' }, def), 100 + shopIdx++);
  }
  createSouthGate();
  createSouthFence();
}

// ---------------------------------------------------------------------
//  逐帧更新：门自动滑开 / 窗帘开合 / 灯光
// ---------------------------------------------------------------------
function stepHouseDoor(d, dw, dt) {
  const near = Math.hypot(player.x - dw.x, player.z - dw.z);
  d.target = near < 3.1 ? 1 : 0;
  d.t = damp(d.t, d.target, 7.5, dt);
  if (Math.abs(d.t - d.lastT) > 0.0005) {
    d.lastT = d.t;
    const e = d.t * d.t * (3 - 2 * d.t);
    const px = lerp(HOUSE_DOOR_HALF / 2, HOUSE_DOOR_HALF + HOUSE_DOOR_HALF / 2, e);
    d.left.position.x = -px;
    d.right.position.x = px;
  }
}

function updateHouses(dt, time) {
  if (!ENTER_HOUSES.length) return;
  let bestH = null, bestD = 1e9;
  for (let i = 0; i < ENTER_HOUSES.length; i++) {
    const h = ENTER_HOUSES[i];
    // ---- 门：玩家靠近即滑开（正门 + 后门）----
    stepHouseDoor(h.door, h.doorWorld, dt);
    if (h.backDoor && h.doorBack && h.doorWorldBack) stepHouseDoor(h.doorBack, h.doorWorldBack, dt);
    // ---- 窗帘 ----
    for (let k = 0; k < h.windows.length; k++) {
      const win = h.windows[k];
      if (Math.abs(win.t - win.target) > 0.001) {
        win.t = damp(win.t, win.target, 6.5, dt);
        if (Math.abs(win.t - win.target) < 0.004) win.t = win.target;
        applyCurtainFor(win);
      }
    }
    // ---- 灯光 ----
    // 民居小屋（樱居 / 汐见小屋 / 葵屋）：入夜自动亮灯（17:30–06:30），玩家手动开关后以手动为准
    if (h.homeOf && !h.homeLightManual) {
      const hr = (typeof dayNightHour === 'function') ? dayNightHour() : 12;
      const want = hr >= 17.5 || hr < 6.5;
      if (h.lightOn !== want) {
        h.lightOn = want;
        for (let s = 0; s < h.switches.length; s++) h.switches[s].label = want ? '关灯' : '开灯';
      }
    }
    h.lightT = damp(h.lightT, h.lightOn ? 1 : 0, 5.5, dt);
    if (Math.abs(h.lightT - (h.lightOn ? 1 : 0)) < 0.004) h.lightT = h.lightOn ? 1 : 0;
    for (let k = 0; k < h.lampMats.length; k++) h.lampMats[k].emissiveIntensity = 0.1 + h.lightT * 2.5;
    if (h.lightT > 0.02) {
      const dd = Math.hypot(player.x - h.x, player.z - h.z);
      if (dd < bestD) { bestD = dd; bestH = h; }
    }
  }
  // 共享室内灯：只照亮离玩家最近且开着灯的那一栋
  if (bestH && bestD < 26) {
    if (!houseSharedLight) {
      houseSharedLight = new THREE.PointLight(srgb('#ffc07a'), 0, 13, 1.5);
      scene.add(houseSharedLight);
    }
    const lw = bestH.toWorld(bestH.lampLocal.x, bestH.FH + 0.75, bestH.lampLocal.z);
    houseSharedLight.position.copy(lw);
    houseSharedLight.intensity = 3.4 * bestH.lightT;
  } else if (houseSharedLight) {
    houseSharedLight.intensity = 0;
  }
  // 温泉：水面轻漾 / 热气升腾
  if (typeof updateOnsen === 'function') updateOnsen(dt, time);
}

function applyCurtainFor(win) {
  const e = win.t * win.t * (3 - 2 * win.t);
  const pw = win.pw, ww = win.ww;
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1, pg = win.panels[i];
    pg.position.x = side * lerp(pw / 2 - 0.02, ww / 2 + 0.03, e);
    pg.scale.x = lerp(1, 0.44, e);
  }
}

if (typeof window !== 'undefined') {
  window.HOUSE_DEBUG = {
    houses: ENTER_HOUSES,
    floorAt: houseFloorAt,
    update: updateHouses
  };
}
