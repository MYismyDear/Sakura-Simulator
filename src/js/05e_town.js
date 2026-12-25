/* =====================================================================
 *  05e · 春町商家（町屋 / 茶寮 / 甘味処 / 旅宿）
 * ===================================================================== */

const TOWN_SIGNS = [];
function townSign(idx, name) {
  if (!TOWN_SIGNS[idx]) {
    TOWN_SIGNS[idx] = makeTextTexture(name, {
      w: 384, h: 128, bg: '#2f2523', fg: '#f6dca6', font: 56, horizontal: true,
      border: '#b88b50', borderW: 5, wood: true
    });
  }
  return TOWN_SIGNS[idx];
}

function buildTownHouse(def, idx) {
  const x = def.x, z = def.z, ry = def.ry, w = def.w, d = def.d;
  const two = !!def.two;
  const gy = terrainHeight(x, z) - 0.06;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wall = def.wall || '#f6efe2', wood = def.wood || '#684839', woodD = '#4e3429';
  const roofC = def.roof || '#3a4961', roofL = def.roofL || '#465873';
  const gold = '#e3b45b', glowC = '#ffd699';
  const zF = d / 2;
  const fY = 0.5;                  // 一层地面
  const H = 2.52;                  // 一层墙高
  const top1 = fY + H;             // 3.02
  // ---------- 石基与缘侧 ----------
  kit.box('stone', 0, -0.48, 0.05, w + 0.55, 1.72, d + 0.62, '#d7cfc1');
  kit.box('stone', 0, 0.42, 0.05, w + 0.78, 0.14, d + 0.86, '#eee8dc');
  kit.box('wood', 0, 0.55, zF + 0.44, w + 0.15, 0.1, 0.9, '#f4e3cf');
  kit.box('woodDark', 0, 0.48, zF + 0.92, w + 0.2, 0.12, 0.08, '#c8a98e');
  for (let i = 0; i < 6; i++) kit.box('plain', 0, 0.608, zF + 0.12 + i * 0.14, w - 0.1, 0.008, 0.02, '#7c5a48');
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * (w / 2 - 0.15), 0.24, zF + 0.82, 0.14, 0.58, 0.14, '#b79272');
    kit.box('woodDark', sx * 0.82, 0.42, zF + 1.02, 1.0, 0.18, 0.32, '#ead7c0');
    kit.box('plain', sx * 0.82, 0.56, zF + 1.03, 0.9, 0.08, 0.26, '#f5e8d8');
  }
  // ---------- 一层墙板 ----------
  kit.box('plaster', 0, fY + H / 2, -d / 2, w - 0.06, H, 0.14, wall);
  kit.box('plaster', -w / 2, fY + H / 2, 0, 0.14, H, d - 0.06, wall);
  kit.box('plaster', w / 2, fY + H / 2, 0, 0.14, H, d - 0.06, wall);
  kit.box('plaster', 0, fY + H / 2, zF - 0.04, w - 0.06, H, 0.14, wall);
  // 木构：角柱、地栿、胴差、楣
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('woodDark', sx * (w / 2 - 0.03), fY + H / 2, sz * (d / 2 - 0.03), 0.22, H + 0.04, 0.22, wood);
  }
  kit.box('woodDark', 0, fY + 0.11, zF + 0.075, w, 0.22, 0.16, wood);
  kit.box('woodDark', 0, top1 - 0.13, zF + 0.075, w, 0.26, 0.16, woodD);
  kit.box('woodDark', 0, 2.62, zF + 0.08, w, 0.14, 0.15, wood);
  for (const sx of [-1, 1]) kit.box('woodDark', sx * (w / 2 - 0.05), fY + H / 2, zF + 0.07, 0.24, H, 0.2, wood);
  // 侧面与背面腰板
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * (w / 2 + 0.015), fY + 0.42, 0, 0.2, 0.75, d - 0.2, wood);
    for (const zz of [-d * 0.26, d * 0.24]) {
      kit.box('glow', sx * (w / 2 + 0.06), fY + 1.52, zz, 0.06, 0.92, 0.92, glowC);
      for (let k = -1; k <= 1; k++) kit.box('woodDark', sx * (w / 2 + 0.095), fY + 1.52, zz + k * 0.24, 0.05, 0.96, 0.05, '#d5bca8');
      kit.box('woodDark', sx * (w / 2 + 0.095), fY + 1.52, zz, 0.05, 0.05, 0.98, '#d5bca8');
    }
  }
  // ---------- 正面：格子窗与门 ----------
  for (const sx of [-1, 1]) {
    const wx = sx * (w * 0.285), wy = 1.68, ww = w * 0.32, wh = 1.28;
    kit.box('glow', wx, wy, zF + 0.035, ww, wh, 0.06, '#ffd392');
    // 窗框
    kit.box('woodDark', wx, wy + wh / 2 + 0.06, zF + 0.09, ww + 0.24, 0.13, 0.13, woodD);
    kit.box('woodDark', wx, wy - wh / 2 - 0.06, zF + 0.09, ww + 0.24, 0.13, 0.13, woodD);
    kit.box('woodDark', wx - ww / 2 - 0.06, wy, zF + 0.09, 0.13, wh + 0.22, 0.13, woodD);
    kit.box('woodDark', wx + ww / 2 + 0.06, wy, zF + 0.09, 0.13, wh + 0.22, 0.13, woodD);
    // 细格栅
    const bars = Math.round(ww / 0.22);
    for (let i = 1; i < bars; i++) kit.box('woodDark', wx - ww / 2 + i * ww / bars, wy, zF + 0.105, 0.045, wh, 0.06, '#8f6a52');
    for (const dy of [-wh * 0.22, wh * 0.16]) kit.box('woodDark', wx, wy + dy, zF + 0.105, ww, 0.045, 0.06, '#d3b59d');
    // 窗台花箱
    kit.box('woodDark', wx, wy - wh / 2 - 0.25, zF + 0.24, ww * 0.8, 0.24, 0.34, '#8e6448');
    for (let k = 0; k < 5; k++) {
      const fx = wx - ww * 0.32 + k * ww * 0.16;
      kit.sphere('plain', fx, wy - wh / 2 - 0.08, zF + 0.27, 0.135, k % 2 ? '#ef9db5' : '#f9d3de', 1.15, 0.82, 1);
      kit.sphere('plain', fx + 0.07, wy - wh / 2 - 0.1, zF + 0.3, 0.095, '#7fad63', 1.2, 0.62, 1);
    }
  }
  // 门洞与拉门
  kit.box('plain', 0, 1.62, zF + 0.055, 1.5, 2.02, 0.06, '#31231e');
  kit.box('glow', -0.34, 1.6, zF + 0.085, 0.62, 1.62, 0.045, '#ffd08a');
  kit.box('woodDark', 0.34, 1.6, zF + 0.085, 0.62, 1.62, 0.045, '#7e5b45');
  for (const dx of [-0.34, 0.34]) {
    for (let k = -1; k <= 1; k++) kit.box('woodDark', dx + k * 0.17, 1.6, zF + 0.12, 0.05, 1.62, 0.04, '#9a7157');
    kit.box('woodDark', dx, 1.6, zF + 0.12, 0.6, 0.05, 0.04, '#9a7157');
  }
  kit.box('woodDark', 0, 2.69, zF + 0.11, 1.82, 0.16, 0.18, woodD);
  kit.box('woodDark', 0, 0.68, zF + 0.11, 1.7, 0.13, 0.18, woodD);
  // 暖帘杆
  kit.cyl('plain', 0, 2.57, zF + 0.2, 0.028, 0.028, 1.9, '#5b4032', 6, 0, 0, Math.PI / 2);
  // ---------- 屋顶与上层 ----------
  const roofO = {
    w: w + 2.1, d: d + 2.1, ridgeLen: w * 0.62, h: 1.88, lift: 0.56, curve: 1.46,
    color: roofC, colorLow: roofL, ribs: 7, ribAmp: 0.028, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  };
  addRafters(kit, -w / 2 - 0.45, w / 2 + 0.45, top1 - 0.04, zF + 0.95, 12, 0.8, '#cfb5a1');
  if (!two) {
    addRoof(kit, Object.assign({}, roofO, { x: 0, y: top1, z: 0.05, ridgeJewel: true }));
  } else {
    // 下层腰屋根（四方披檐）
    addRoof(kit, {
      x: 0, y: top1 - 0.02, z: 0.02, w: w + 2.35, d: d + 2.15, ridgeLen: w * 0.52, h: 1.22, lift: 0.6, curve: 1.42,
      color: roofC, colorLow: roofL, ribs: 8, ribAmp: 0.026, thickness: 0.13,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: false
    });
    // 上层阁楼
    const w2 = w - 1.15, d2 = d - 1.05, zc = -0.32, y0 = top1 + 0.55, H2 = 2.08;
    kit.box('plaster', 0, y0 + H2 / 2, zc, w2, H2, d2, wall);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      kit.box('woodDark', sx * (w2 / 2 - 0.03), y0 + H2 / 2, zc + sz * (d2 / 2 - 0.03), 0.2, H2, 0.2, wood);
    }
    for (const yy of [y0 + 0.08, y0 + H2 - 0.11]) {
      kit.box('woodDark', 0, yy, zc + d2 / 2 + 0.02, w2 + 0.1, 0.18, 0.16, wood);
      kit.box('woodDark', 0, yy, zc - d2 / 2 - 0.02, w2 + 0.1, 0.18, 0.16, wood);
      for (const sx of [-1, 1]) kit.box('woodDark', sx * (w2 / 2 + 0.02), yy, zc, 0.16, 0.18, d2 + 0.1, wood);
    }
    // 上层窗（虫笼窗风格）
    const zf2 = zc + d2 / 2;
    for (const k of [-1, 0, 1]) {
      const wx = k * w2 * 0.29;
      kit.box('glow', wx, y0 + 1.14, zf2 + 0.045, w2 * 0.2, 0.74, 0.06, glowC);
      for (let j = -2; j <= 2; j++) kit.box('woodDark', wx + j * w2 * 0.037, y0 + 1.14, zf2 + 0.08, 0.045, 0.78, 0.05, '#d7bda9');
      kit.box('woodDark', wx, y0 + 1.14, zf2 + 0.085, w2 * 0.23, 0.06, 0.06, '#c7a68f');
    }
    for (const sx of [-1, 1]) {
      kit.box('glow', sx * (w2 / 2 + 0.045), y0 + 1.14, zc, 0.06, 0.72, 1.0, glowC);
      for (let j = -1; j <= 1; j++) kit.box('woodDark', sx * (w2 / 2 + 0.08), y0 + 1.14, zc + j * 0.25, 0.05, 0.78, 0.05, '#d7bda9');
    }
    // 上层栏杆（正面）
    for (const sx of [-1, 1]) kit.box('woodDark', sx * (w2 / 2 - 0.02), y0 + 0.44, zf2 + 0.26, 0.08, 0.08, 0.08, wood);
    kit.box('woodDark', 0, y0 + 0.44, zf2 + 0.42, w2 + 0.36, 0.08, 0.09, wood);
    kit.box('woodDark', 0, y0 + 0.2, zf2 + 0.42, w2 + 0.36, 0.06, 0.07, wood);
    for (let i = 0; i < 11; i++) kit.box('woodDark', -w2 / 2 + i * w2 / 10, y0 + 0.3, zf2 + 0.42, 0.055, 0.34, 0.055, wood);
    addRoof(kit, Object.assign({}, roofO, {
      x: 0, y: y0 + H2, z: zc, w: w2 + 2.35, d: d2 + 2.35, ridgeLen: w2 * 0.58, ridgeJewel: idx % 2 === 0
    }));
  }
  // ---------- 檐下灯笼 ----------
  const lanternPts = [];
  if (def.lantern) {
    for (const sx of [-1, 1]) {
      const lx = sx * 1.16, lz = zF + 0.52, ly = 2.52;
      kit.cyl('plain', lx, 2.92, lz, 0.013, 0.013, 0.44, '#352a26', 5);
      kit.cyl('plain', lx, 2.74, lz, 0.11, 0.14, 0.05, '#2c2422', 10);
      kit.sphere('lantern', lx, ly, lz, 0.21, '#ffe1b8', 0.86, 1.12, 0.86);
      kit.cyl('plain', lx, 2.29, lz, 0.1, 0.11, 0.05, '#2c2422', 10);
      kit.cyl('plain', lx, 2.2, lz, 0.02, 0.024, 0.14, '#d9a04c', 6);
      lanternPts.push([lx, ly, lz]);
    }
  }
  // 店前小立牌
  if (idx % 2 === 0) {
    const px = (idx % 4 === 0 ? 1 : -1) * (w / 2 - 0.55), pz = zF + 1.25;
    kit.cyl('woodDark', px, 0.26, pz, 0.045, 0.055, 0.52, '#7e5c45', 6);
    kit.box('plain', px, 0.72, pz, 0.04, 0.66, 0.56, '#35292a', 0.1, 0.5, 0.06);
    kit.box('woodDark', px, 0.3, pz, 0.5, 0.07, 0.5, '#8c664b', 0, 0.5, 0);
  }
  kit.build(g);
  // ---------- 招牌与暖帘 ----------
  const signTex = townSign(idx, def.name);
  addArchPlane(g, signTex, 2.1, 0.7, 0, 2.78, zF + 0.17, 0, 0, { glow: 0.26 });
  const norenTex = TEX[def.noren || 'norenIndigo'];
  addArchPlane(g, norenTex, 1.55, 0.64, 0, 2.24, zF + 0.24, 0, 0, { glow: 0.22 });
  g.updateMatrixWorld(true);
  for (const L of lanternPts) {
    const wp = g.localToWorld(new THREE.Vector3(L[0], L[1], L[2]));
    addNightGlow(wp.x, wp.y, wp.z, 2.9, 0.55, '#ffab60');
  }
  // 檐下夜灯（仅部分店铺加点光源，控制灯光数量）
  if (def.light) {
    const wl = g.localToWorld(new THREE.Vector3(0, 2.4, zF + 1.7));
    addWarmLight(wl.x, wl.y, wl.z, def.light, 14, '#ffb066');
  }
  // 碰撞
  addOBBCollider(x, z, w / 2 + 0.5, d / 2 + 0.6, ry);
  // 地图登记（与实景同源）
  if (typeof registerMapBuilding === 'function') {
    registerMapBuilding({ kind: 'house', town: def.town || 'sakura', x: x, z: z, w: w + 1.2, d: d + 1.4, rot: ry, label: def.name, two: two });
  }
  // 花瓣 / 花枝遮挡：整栋屋身 + 屋顶
  if (typeof registerPetalBlocker === 'function') {
    registerPetalBlocker(x, z, w / 2 + 0.85, d / 2 + 0.95, ry, gy + (two ? 7.75 : 5.05), gy - 0.6);
  }
  return g;
}

const TOWN_DEFS = [
  { x: 33.6, z: 14.9, ry: -1.22, w: 7.4, d: 7.0, two: true, name: '花見茶寮', noren: 'norenIndigo', roof: '#384962', roofL: '#465873', wall: '#f7f0e3', lantern: true, light: 1.5 },
  { x: 33.2, z: 4.4, ry: -1.3, w: 7.0, d: 6.6, two: false, name: '甘味処 桜庵', noren: 'norenCream', roof: '#473c3b', roofL: '#574949', wall: '#f4ebdb', lantern: true },
  { x: 42.0, z: 21.0, ry: -1.25, w: 7.6, d: 7.0, two: true, name: '花見堂', noren: 'norenRed', roof: '#3a4a63', roofL: '#485a76', wall: '#f8f2e8', lantern: true },
  { x: 29.9, z: -15.2, ry: -1.18, w: 7.2, d: 7.0, two: true, name: '和菓子 春霞', noren: 'norenIndigo', roof: '#3e4d64', roofL: '#4b5d78', wall: '#f5ede0', lantern: true, light: 1.4 },
  { x: 41.2, z: -11.5, ry: -1.3, w: 7.0, d: 6.8, two: false, name: '団子 三色', noren: 'norenRed', roof: '#4a3e3c', roofL: '#5a4b48', wall: '#f6efe4' },
  { x: 33.2, z: -25.6, ry: -1.1, w: 7.4, d: 7.0, two: true, name: '桜宿', noren: 'norenCream', roof: '#394960', roofL: '#475a75', wall: '#f3ebdf', lantern: true },
  { x: -36.4, z: 3.4, ry: 1.22, w: 7.4, d: 7.0, two: true, name: '茶房 花霞', noren: 'norenIndigo', roof: '#384962', roofL: '#465873', wall: '#f6efe2', lantern: true },
  { x: -41.3, z: 17.6, ry: 1.26, w: 7.2, d: 6.8, two: false, name: '春風旅館', noren: 'norenCream', roof: '#423b3d', roofL: '#52494a', wall: '#f5ede0' },
  { x: -31.6, z: -21.8, ry: 1.18, w: 7.4, d: 7.0, two: true, name: '甘味 花月', noren: 'norenRed', roof: '#3a4a63', roofL: '#485a76', wall: '#f7f0e5', lantern: true, light: 1.3 },
  { x: -42.2, z: -12.8, ry: 1.28, w: 7.0, d: 6.8, two: false, name: '和菓子 松風', noren: 'norenIndigo', roof: '#463c3b', roofL: '#564a49', wall: '#f4ebda', lantern: true }
];

function createTown() {
  TOWN_DEFS.forEach((d, i) => buildTownHouse(d, i));
}
