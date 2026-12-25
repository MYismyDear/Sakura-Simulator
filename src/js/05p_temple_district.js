/* =====================================================================
 *  05p · 寺町建筑群（以古寺 · 樱云殿为中心向外铺开）
 *
 *  · 古寺周边：手水舍 / 绘马挂所 / おみくじ / 社务所（御朱印）/ 稻荷小社 /
 *    千本鸟居 / 邮便局与红邮筒 / 花屋花霞店前花摊 / 温室与菜园 /
 *    花隐舍（玩家自宅，见 05x）/ 见晴台（野点亭观景台）
 *  · 溪畔：水车小屋（转动水车）/ 舟小屋（栈桥 + 小舟泛舟）
 *  · 樱丘站：站舍 / 站台 / 铁轨 / 慢车（可上车参观的内饰、滑动车门、驾驶台与站台发车钟；可待避、可提前叫车、可亲自发车）
 *  · 季节风物：盆踊橹 / 川床 / 七夕竹饰（夏）、雪灯笼（冬）
 *  · 所有建筑登记地图（registerMapBuilding）、碰撞、夜灯与交互点；
 *    玩法逻辑（樱钱 / 图鉴 / 天气 / 季节 / 小游戏）在 05q_gameplay.js。
 * ===================================================================== */

// 寺町新植樱树（与 ALL_TREES / TREE_SPECS 同源，createFlora 与舆图都会用到）
(function () {
  const extra = [
    { x: -19.8, z: -63.2, s: 1.02, seed: 71 },
    { x: 15.2, z: -67.0, s: 1.05, seed: 72 },
    { x: 30.4, z: -46.2, s: 0.98, seed: 73 },
    { x: -5.6, z: -74.8, s: 0.96, seed: 74 },
    { x: 18.8, z: -72.4, s: 0.95, seed: 75 },
    { x: -30.4, z: -48.6, s: 1.0, seed: 76 },
    { x: 5.6, z: -69.4, s: 0.9, seed: 77 },
    { x: 40.2, z: 2.6, s: 0.95, seed: 78 },
    { x: -37.8, z: -64.6, s: 0.94, seed: 79 },
    { x: 12.6, z: 22.4, s: 0.96, seed: 80 },
    // 见晴台对面的樱丘站：东西两株框景，轨道后坡两株作背景（不挡见晴台望向站台的视线）
    { x: -12.8, z: -87.2, s: 0.94, seed: 81 },
    { x: 16.2, z: -84.0, s: 0.96, seed: 82 },
    { x: -2.4, z: -99.0, s: 1.0, seed: 83 },
    { x: 13.6, z: -99.4, s: 1.02, seed: 84 }
  ];
  for (let i = 0; i < extra.length; i++) { TREE_SPECS.push(extra[i]); ALL_TREES.push(extra[i]); }
})();

// 建筑群运行态
const TD = {
  built: false,
  wheel: null,
  train: null,
  boat: null,
  season: { summer: [], winter: [], autumn: [], spring: [] },
  seasonLights: { summer: [], winter: [] },
  seasonKey: '',
  updaters: [],
  inter: {},
  doorPos: null
};

// ---- 小工具 ----
function tdW(g, lx, ly, lz) {
  g.updateMatrixWorld(true);
  return g.localToWorld(new THREE.Vector3(lx, ly, lz));
}
function tdWoodSign(key, text, font) {
  return townTextTex(key, text, {
    w: 448, h: 144, bg: '#2f2523', fg: '#f6dca6', font: font || 62, horizontal: true,
    border: '#b88b50', borderW: 5, wood: true
  });
}
function tdInteract(g, o) {
  const it = registerInteractable(o);
  if (g) { g.userData.interactable = it; hitTargets.push(g); }
  return it;
}
function tdStonePath(x, z, w, d, ry, y, color) {
  const g = placeArchGroup(x, y, z, ry || 0);
  const kit = createKit();
  kit.box('stone', 0, 0.03, 0, w, 0.07, d, color || '#ded7c9');
  kit.build(g, { cast: false });
  return g;
}

// =====================================================================
//  手水舍（古寺西侧，参拜前净手）
// =====================================================================
function tdBuildChozuya() {
  const x = -10.3, z = -48.2, gy = TEMPLE.padH - 0.03;
  const g = placeArchGroup(x, gy, z, Math.PI / 2);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528', st = '#d9d2c4', stL = '#efe9dd';
  // 石铺地与础石
  kit.box('stone', 0, 0.035, 0, 3.3, 0.07, 2.3, '#d5cec0');
  kit.box('stone', 0, 0.05, 0, 2.9, 0.06, 1.9, '#e7e1d5');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('stone', sx * 1.28, 0.16, sz * 0.82, 0.4, 0.26, 0.4, st);
    kit.box('woodDark', sx * 1.28, 1.32, sz * 0.82, 0.17, 2.36, 0.17, wood);
  }
  // 横枋
  for (const sz of [-1, 1]) kit.box('woodDark', 0, 2.42, sz * 0.82, 2.86, 0.17, 0.2, woodD);
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 1.28, 2.42, 0, 0.18, 0.15, 1.86, woodD);
  addRoof(kit, {
    x: 0, y: 2.52, z: 0, w: 3.6, d: 2.7, ridgeLen: 1.8, h: 0.66, lift: 0.24, curve: 1.3,
    color: '#3a4a63', colorLow: '#465772', ribs: 5, ribAmp: 0.022, thickness: 0.1,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  addRafters(kit, -1.5, 1.5, 2.46, 1.15, 7, 0.5, '#cfb5a1');
  // 石水钵
  kit.box('stone', 0, 0.36, 0.12, 2.0, 0.56, 0.98, st);
  kit.box('stone', 0, 0.66, 0.12, 2.16, 0.12, 1.14, stL);
  kit.box('plain', 0, 0.71, 0.12, 1.66, 0.05, 0.66, '#6fb0bb');
  kit.box('plain', 0, 0.725, 0.12, 1.42, 0.03, 0.46, '#9bd3d8');
  // 正面石缘与刻字小牌
  kit.box('stone', 0, 0.3, 0.64, 2.04, 0.5, 0.08, '#cfc8ba');
  // 竹筒引水
  kit.cyl('plain', -1.02, 0.92, -0.34, 0.055, 0.06, 1.3, '#7f9a54', 10);
  kit.cyl('plain', -0.62, 1.56, -0.34, 0.05, 0.055, 0.86, '#8aa85c', 10, 0, 0, Math.PI / 2);
  kit.cyl('plain', -0.2, 1.56, -0.34, 0.05, 0.05, 0.1, '#6f8a48', 10, 0, 0, Math.PI / 2);
  kit.box('plain', -0.18, 1.44, -0.34, 0.03, 0.24, 0.03, '#bfe6ea');
  // 竹勺（三把搁在钵沿）
  for (let i = 0; i < 3; i++) {
    const lx = -0.5 + i * 0.5, lz = 0.56;
    kit.cyl('plain', lx, 0.82, lz, 0.018, 0.018, 0.62, '#d8c88e', 6, 0, 0, Math.PI / 2 - 0.12);
    kit.cyl('plain', lx + 0.32, 0.79, lz, 0.075, 0.06, 0.14, '#c9b578', 10);
  }
  kit.build(g);
  // 小木牌「手水舍」
  const tex = townTextTex('td_chozuya', '手水舍', { w: 384, h: 128, bg: '#33261f', fg: '#f7e2b4', font: 58, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 1.55, 0.52, 0, 2.02, 0.94, 0, 0, { glow: 0.2 });
  const glowP = tdW(g, 0, 2.1, 0.3);
  addNightGlow(glowP.x, glowP.y, glowP.z, 2.2, 0.32, '#ffc07a');
  const c1 = tdW(g, -1.28, 0.3, 0.82), c2 = tdW(g, 1.28, 0.3, 0.82);
  addCircleCollider(c1.x, c1.z, 0.32); addCircleCollider(c2.x, c2.z, 0.32);
  const ic = tdW(g, 0, 1.0, 1.35);
  const it = tdInteract(g, {
    id: 'chozuya', label: '净手 · 手水舍', x: ic.x, y: ic.y, z: ic.z, r: 3.0, kind: 'chozuya',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.1; it.count = (it.count || 0) + 1;
      if (typeof audioPourTea === 'function') audioPourTea(0.7);
      if (typeof spawnSplash === 'function') spawnSplash(x, z + 0.4, 0.7);
      if (typeof addPetals === 'function') addPetals(1);
      if (typeof burstSparkles === 'function') burstSparkles(ic.x, ic.y + 0.2, ic.z, 9, { speed: 1.2, up: 0.8, life: 1.0, size: 1.2, color: '#bfe9ff', spread: 0.5 });
      if (typeof setPurified === 'function') setPurified(true);
      showToast('手水舍 · 净手', ['以竹勺舀起清水，先净左手，再净右手，最后漱口——心也跟着静了下来。', '水声清冽，落在石钵里像一小段春天。', '净过手，再去殿前参拜吧。'][it.count % 3], 'blue');
    }
  });
  TD.inter.chozuya = it;
  registerMapBuilding({ kind: 'chozuya', town: 'sakura', x: x, z: z, w: 3.2, d: 2.2, rot: Math.PI / 2, label: '手水舍' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 1.8, 1.3, Math.PI / 2, gy + 3.5, gy - 0.5);
}

// =====================================================================
//  绘马挂所（古寺东侧，写下心愿）
// =====================================================================
function tdBuildEma() {
  const x = 12.45, z = -46.6, gy = TEMPLE.padH - 0.03;
  const g = placeArchGroup(x, gy, z, -Math.PI / 2);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528', woodL = '#a67c55';
  // 石础与立柱
  for (const sx of [-1, 1]) {
    kit.box('stone', sx * 1.55, 0.16, 0, 0.42, 0.3, 0.42, '#d9d2c4');
    kit.box('woodDark', sx * 1.55, 1.28, 0, 0.16, 2.24, 0.16, wood);
  }
  kit.box('woodDark', 0, 2.36, 0, 3.5, 0.16, 0.2, woodD);
  kit.box('woodDark', 0, 0.3, 0, 3.1, 0.12, 0.16, woodD);
  addRoof(kit, {
    x: 0, y: 2.46, z: 0, w: 4.0, d: 1.2, ridgeLen: 2.9, h: 0.42, lift: 0.2, curve: 1.3,
    color: '#3a4a63', colorLow: '#465772', ribs: 5, ribAmp: 0.018, thickness: 0.085,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  // 挂面背板与四道横档
  kit.box('wood', 0, 1.42, -0.02, 3.05, 1.86, 0.06, '#8a6247');
  for (let r = 0; r < 4; r++) kit.box('woodDark', 0, 0.66 + r * 0.48, 0.04, 3.05, 0.05, 0.08, woodD);
  // 绘马木牌（逐块微偏，正面朝外）
  const R = mulberry32(7711);
  const pal = ['#f2d9a8', '#f7e3ba', '#efd0a0', '#f9ead0', '#e8c690'];
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 8; k++) {
      const lx = -1.32 + k * 0.377 + (R() - 0.5) * 0.04;
      const ly = 0.56 + r * 0.48 + (R() - 0.5) * 0.04;
      const rz = (R() - 0.5) * 0.22;
      kit.box('plain', lx, ly, 0.09, 0.24, 0.17, 0.028, pal[(r + k) % pal.length], 0, 0, rz);
      kit.box('plain', lx, ly + 0.1, 0.095, 0.025, 0.09, 0.02, (r + k) % 3 === 0 ? '#d9536f' : '#c8553f');
      kit.box('plain', lx, ly + 0.02, 0.108, 0.13, 0.018, 0.012, '#6b4a36');
      kit.box('plain', lx, ly - 0.04, 0.108, 0.09, 0.016, 0.012, '#8a6a52');
    }
  }
  // 侧边小挂架与绘马笔筒
  kit.box('woodDark', -1.95, 0.62, 0.1, 0.5, 0.5, 0.34, '#7a563f');
  kit.cyl('plain', -1.95, 0.92, 0.1, 0.08, 0.09, 0.16, '#4a6a6a', 10);
  for (let i = 0; i < 3; i++) kit.cyl('plain', -2.02 + i * 0.07, 1.08, 0.1, 0.012, 0.012, 0.26, '#3a2a22', 5, 0.1, 0, 0.16 * (i - 1));
  kit.build(g);
  const c1 = tdW(g, -1.55, 0.3, 0), c2 = tdW(g, 1.55, 0.3, 0), c3 = tdW(g, -1.95, 0.4, 0.1);
  addCircleCollider(c1.x, c1.z, 0.3); addCircleCollider(c2.x, c2.z, 0.3); addCircleCollider(c3.x, c3.z, 0.3);
  const ic = tdW(g, 0, 1.2, 1.1);
  const it = tdInteract(g, {
    id: 'ema', label: '写一块绘马', x: ic.x, y: ic.y, z: ic.z, r: 3.0, kind: 'ema',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      if (typeof audioDrawer === 'function') audioDrawer(true);
      if (typeof addPetals === 'function') addPetals(1);
      if (typeof addWish === 'function') addWish();
      if (typeof burstSparkles === 'function') burstSparkles(ic.x, ic.y + 0.3, ic.z, 8, { speed: 1.1, up: 0.8, life: 1.1, size: 1.15, color: '#ffe2b0', spread: 0.6 });
      const lines = [
        '取一块木牌，提笔写下心愿：「愿春风常驻，故人常来。」',
        '笔尖顿了顿，你又添上一行小字：「愿今年的樱花开得慢一些。」',
        '绘马在风里轻轻相碰，像许多没说出口的话在彼此应和。'
      ];
      showToast('绘马 · 心愿', lines[it.count % 3], 'pink');
    }
  });
  TD.inter.ema = it;
  registerMapBuilding({ kind: 'ema', town: 'sakura', x: x, z: z, w: 3.6, d: 1.1, rot: -Math.PI / 2, label: '绘马挂所' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 2.0, 0.85, -Math.PI / 2, terrainHeight(x, z) + 3.5, terrainHeight(x, z) - 0.5);
}

// =====================================================================
//  おみくじ（古寺东侧，每日一签）
// =====================================================================
function tdBuildOmikuji() {
  const x = 11.85, z = -43.85, gy = TEMPLE.padH - 0.03;
  const g = placeArchGroup(x, gy, z, -Math.PI / 2 + 0.12);
  const kit = createKit();
  const wood = '#7a563f', woodD = '#4d3528';
  // 六角小台与签筒柜
  kit.box('stone', 0, 0.08, 0, 1.3, 0.16, 1.0, '#d9d2c4');
  kit.box('woodDark', 0, 0.62, 0, 0.9, 0.94, 0.6, woodD);
  kit.box('wood', 0, 1.1, 0, 1.02, 0.07, 0.72, wood);
  kit.box('wood', 0, 0.9, 0.31, 0.72, 0.14, 0.05, '#9a6b47');
  kit.sphere('plain', 0, 0.9, 0.345, 0.035, '#e3b45b');
  // 签筒
  kit.cyl('plain', 0.16, 1.28, 0.06, 0.13, 0.14, 0.32, '#c8553f', 14);
  kit.cyl('woodDark', 0.16, 1.46, 0.06, 0.14, 0.14, 0.04, '#4d3528', 14);
  for (let i = 0; i < 5; i++) kit.box('plain', 0.16 + (i - 2) * 0.045, 1.56, 0.06 + ((i % 2) - 0.5) * 0.05, 0.03, 0.2, 0.03, '#f2e3c4', 0, 0, (i - 2) * 0.08);
  kit.cyl('plain', -0.22, 1.24, 0.04, 0.1, 0.11, 0.24, '#4a6a6a', 12);
  // 小屋顶
  addRoof(kit, {
    x: 0, y: 1.82, z: 0, w: 1.7, d: 1.3, ridgeLen: 0.9, h: 0.46, lift: 0.2, curve: 1.3,
    color: '#3a4a63', colorLow: '#465772', ribs: 4, ribAmp: 0.016, thickness: 0.07,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.44, 1.55, -0.24, 0.09, 0.62, 0.09, woodD);
  kit.build(g);
  // 竖牌「おみくじ」
  const tex = makeTextTexture('おみくじ', { w: 160, h: 360, bg: '#f6ead2', fg: '#7d2e2a', font: 58, vertical: true, border: '#b8514b', borderW: 5 });
  addArchPlane(g, tex, 0.4, 0.92, 0, 1.42, 0.26, 0, 0, { glow: 0.18 });
  const p = tdW(g, 0, 1.3, 0.3);
  addNightGlow(p.x, p.y, p.z, 1.8, 0.34, '#ffc07a');
  addCircleCollider(x, z, 0.62);
  const ic = tdW(g, 0, 1.0, 0.95);
  const it = tdInteract(g, {
    id: 'omikuji', label: '抽一支おみくじ', x: ic.x, y: ic.y, z: ic.z, r: 2.7, kind: 'omikuji',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.0;
      if (typeof audioDrawer === 'function') audioDrawer(true);
      if (typeof omikujiDraw === 'function') omikujiDraw();
    }
  });
  TD.inter.omikuji = it;
  registerMapBuilding({ kind: 'omikuji', town: 'sakura', x: x, z: z, w: 1.3, d: 1.0, rot: -Math.PI / 2 + 0.12, label: 'おみくじ' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 0.85, 0.7, -Math.PI / 2 + 0.12, gy + 3.0, gy - 0.5);
}

// =====================================================================
//  社务所（古寺西侧，领御朱印 / 请御守）
// =====================================================================
function tdBuildJimusho() {
  const x = -17.8, z = -52.0, ry = Math.PI / 2, w = 8.6, d = 7.0, gy = 4.72 - 0.06;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wall = '#f6efe0', wood = '#684839', woodD = '#4e3429';
  const roofC = '#3a4a63', roofL = '#485a76', glowC = '#ffd699';
  const hw = w / 2, hd = d / 2, fY = 0.82, H = 2.72, top = fY + H;
  // 石基与缘侧
  kit.box('stone', 0, 0.3, 0, w + 0.8, 0.6, d + 0.8, '#d7cfc1');
  kit.box('stone', 0, 0.66, 0, w + 1.05, 0.12, d + 1.05, '#eee8dc');
  kit.box('wood', 0, 0.77, hd + 0.48, w + 0.2, 0.1, 0.94, '#f4e3cf');
  kit.box('woodDark', 0, 0.7, hd + 0.97, w + 0.26, 0.12, 0.08, '#c8a98e');
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 0.9, 0.58, hd + 1.05, 1.0, 0.18, 0.32, '#ead7c0');
  }
  // 墙体
  kit.box('plaster', 0, fY + H / 2, -hd + 0.08, w - 0.1, H, 0.16, wall);
  kit.box('plaster', -hw + 0.08, fY + H / 2, 0, 0.16, H, d - 0.1, wall);
  kit.box('plaster', hw - 0.08, fY + H / 2, 0, 0.16, H, d - 0.1, wall);
  // 正面：左窗 / 中门 / 右授与所（御朱印柜台）
  const zF = hd - 0.08;
  kit.box('plaster', -2.63, fY + H / 2, zF, 3.34, H, 0.16, wall);
  kit.box('plaster', 2.63, fY + H / 2, zF, 3.34, H, 0.16, wall);
  kit.box('plaster', 0, fY + 2.1 + (H - 2.1) / 2, zF, 1.9, H - 2.1, 0.16, wall);
  // 木构：角柱 / 地栿 / 顶枋 / 门柱
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('woodDark', sx * (hw - 0.03), fY + H / 2, sz * (hd - 0.03), 0.22, H + 0.04, 0.22, wood);
  }
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 1.02, fY + 1.05, zF + 0.06, 0.2, 2.1, 0.2, wood);
    kit.box('woodDark', sx * (hw - 0.05), fY + H / 2, zF + 0.04, 0.22, H, 0.2, wood);
  }
  kit.box('woodDark', 0, fY + 0.1, zF + 0.07, w, 0.2, 0.16, wood);
  kit.box('woodDark', 0, top - 0.12, zF + 0.07, w, 0.24, 0.16, woodD);
  kit.box('woodDark', 0, fY + 2.16, zF + 0.1, 2.3, 0.16, 0.2, woodD);
  // 左窗（格子窗 + 暖光）
  kit.box('glow', -2.6, fY + 1.68, zF + 0.07, 2.2, 1.12, 0.05, glowC);
  for (let k = -4; k <= 4; k++) kit.box('woodDark', -2.6 + k * 0.25, fY + 1.68, zF + 0.1, 0.05, 1.16, 0.05, '#8f6a52');
  for (const dy of [-0.32, 0.32]) kit.box('woodDark', -2.6, fY + 1.68 + dy, zF + 0.1, 2.24, 0.05, 0.05, '#d3b59d');
  kit.box('woodDark', -2.6, fY + 1.08, zF + 0.16, 2.5, 0.12, 0.26, woodD);
  kit.box('woodDark', -2.6, fY + 2.3, zF + 0.16, 2.5, 0.12, 0.24, woodD);
  // 右授与所：窗洞 + 柜台
  kit.box('glow', 2.55, fY + 1.72, zF + 0.07, 2.3, 1.02, 0.05, '#ffe0a8');
  for (let k = -3; k <= 3; k++) kit.box('woodDark', 2.55 + k * 0.33, fY + 1.72, zF + 0.1, 0.05, 1.06, 0.05, '#8f6a52');
  kit.box('woodDark', 2.55, fY + 1.72, zF + 0.1, 2.34, 0.05, 0.05, '#d3b59d');
  kit.box('wood', 2.55, fY + 1.12, zF + 0.36, 2.5, 0.08, 0.56, '#8a5a3c');
  kit.box('woodDark', 2.55, fY + 1.03, zF + 0.62, 2.44, 0.12, 0.08, woodD);
  // 柜台上：御朱印帐、印章、御守架
  kit.box('plain', 2.05, fY + 1.18, zF + 0.36, 0.34, 0.05, 0.26, '#2e3c62');
  kit.box('plain', 2.05, fY + 1.205, zF + 0.36, 0.3, 0.02, 0.22, '#f6f0e2');
  kit.cyl('woodDark', 2.5, fY + 1.24, zF + 0.34, 0.055, 0.06, 0.14, '#4d3528', 10);
  for (let i = 0; i < 4; i++) {
    const ox = 2.86 + (i % 2) * 0.24, oz = zF + 0.24 + Math.floor(i / 2) * 0.24;
    kit.box('cloth', ox, fY + 1.2, oz, 0.14, 0.1, 0.05, ['#d9536f', '#4f7a96', '#e6b562', '#7f9a54'][i]);
    kit.box('plain', ox, fY + 1.27, oz, 0.03, 0.06, 0.03, '#f6efe2');
  }
  // 门：左扇暖光、右扇木格拉门
  kit.box('plain', 0, fY + 1.06, zF + 0.06, 1.9, 2.12, 0.05, '#31231e');
  kit.box('glow', -0.44, fY + 1.06, zF + 0.09, 0.82, 1.94, 0.05, '#ffd08a');
  kit.box('woodDark', 0.44, fY + 1.06, zF + 0.09, 0.82, 1.94, 0.05, '#7e5b45');
  for (const dx of [-0.44, 0.44]) {
    for (let k = -2; k <= 2; k++) kit.box('woodDark', dx + k * 0.16, fY + 1.06, zF + 0.125, 0.045, 1.94, 0.04, '#9a7157');
    kit.box('woodDark', dx, fY + 1.06, zF + 0.125, 0.78, 0.05, 0.04, '#9a7157');
  }
  // 屋顶与椽木
  addRafters(kit, -hw - 0.45, hw + 0.45, top - 0.04, hd + 0.92, 13, 0.84, '#cfb5a1');
  addRoof(kit, {
    x: 0, y: top, z: 0.05, w: w + 2.2, d: d + 2.1, ridgeLen: w * 0.58, h: 2.0, lift: 0.6, curve: 1.46,
    color: roofC, colorLow: roofL, ribs: 8, ribAmp: 0.028, thickness: 0.16,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true, ridgeJewel: true
  });
  // 檐下灯笼
  for (const sx of [-1, 1]) {
    const lx = sx * 3.55, ly = top - 0.55;
    kit.cyl('plain', lx, ly + 0.28, hd + 0.7, 0.012, 0.012, 0.4, '#352a26', 5);
    kit.sphere('lantern', lx, ly - 0.02, hd + 0.7, 0.19, '#ffe3bd', 0.9, 1.12, 0.9);
    kit.cyl('plain', lx, ly + 0.2, hd + 0.7, 0.09, 0.12, 0.045, '#2c2422', 10);
    kit.cyl('plain', lx, ly - 0.24, hd + 0.7, 0.09, 0.11, 0.04, '#2c2422', 10);
  }
  kit.build(g);
  // 招牌与暖帘
  const signTex = tdWoodSign('td_jimusho', '社務所', 66);
  addArchPlane(g, signTex, 2.45, 0.78, 0, fY + 2.66, hd + 0.22, 0, 0, { glow: 0.24 });
  const norenTex = makeTextTexture('社務所', { w: 256, h: 192, bg: '#2e3c62', fg: '#fff6e8', font: 62, border: false, motif: true });
  addArchPlane(g, norenTex, 1.58, 0.5, 0, fY + 1.86, hd + 0.28, 0, 0, { glow: 0.22 });
  // 夜灯与暖光
  for (const sx of [-1, 1]) {
    const p = tdW(g, sx * 3.55, top - 0.6, hd + 0.7);
    addNightGlow(p.x, p.y, p.z, 2.4, 0.58, '#ffab60');
  }
  const wl = tdW(g, 0, fY + 2.2, hd + 1.5);
  addWarmLight(wl.x, wl.y, wl.z, 1.5, 13, '#ffb066');
  addOBBCollider(x, z, hw + 0.42, hd + 0.36, ry);
  const ic = tdW(g, 1.9, fY + 1.15, hd + 1.1);
  const it = tdInteract(g, {
    id: 'jimusho', label: '拝领 · 御朱印', x: ic.x, y: ic.y, z: ic.z, r: 3.2, kind: 'jimusho',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.1;
      if (typeof useGoshuin === 'function') useGoshuin(it);
    }
  });
  TD.inter.jimusho = it;
  registerMapBuilding({ kind: 'jimusho', town: 'sakura', x: x, z: z, w: w, d: d, rot: ry, label: '社务所' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, w / 2 + 0.6, d / 2 + 0.6, ry, gy + 5.8, gy - 0.6);
}

// =====================================================================
//  稻荷小社（古寺西北奥之院，朱红小祠 + 狛狐）
// =====================================================================
function tdBuildInari() {
  const x = -12.5, z = -68.5, ry = 0.55, gy = 4.86 - 0.04;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const verm = '#cb4737', vermD = '#b03a2e', gold = '#eec05e', dark = '#2c3039';
  // 石基与台阶
  kit.box('stone', 0, 0.24, -0.2, 5.4, 0.48, 4.4, '#e3dccf');
  kit.box('stone', 0, 0.5, -0.2, 5.7, 0.1, 4.7, '#d2cabd');
  for (let i = 0; i < 3; i++) kit.box('stone', 0, 0.36 - i * 0.12, 2.35 + i * 0.36, 2.4, 0.14, 0.4, i % 2 ? '#e8e2d5' : '#f0ebe0');
  // 祠身：四面朱柱 + 白壁 + 格子门
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.cyl('stone', sx * 1.85, 0.62, -0.2 + sz * 1.35, 0.24, 0.27, 0.2, '#ebe5d9', 12);
    kit.cyl('plain', sx * 1.85, 1.95, -0.2 + sz * 1.35, 0.16, 0.19, 2.5, verm, 12);
  }
  kit.box('plaster', 0, 1.9, -1.48, 3.3, 2.36, 0.14, '#f7f0e2');
  kit.box('plaster', -1.76, 1.9, -0.2, 0.14, 2.36, 2.5, '#f7f0e2');
  kit.box('plaster', 1.76, 1.9, -0.2, 0.14, 2.36, 2.5, '#f7f0e2');
  // 正面格子门与内殿暖光
  kit.box('glow', 0, 1.86, 1.14, 2.9, 2.1, 0.06, '#ffd28c');
  for (let k = -3; k <= 3; k++) kit.box('woodDark', k * 0.4, 1.86, 1.19, 0.07, 2.1, 0.06, vermD);
  for (const dy of [-0.6, 0, 0.6]) kit.box('woodDark', 0, 1.86 + dy, 1.19, 2.94, 0.06, 0.06, vermD);
  // 祭坛与小神像剪影
  kit.box('plain', 0, 1.06, 1.16, 2.2, 0.42, 0.36, '#5f352b');
  kit.box('plain', 0, 1.3, 1.16, 1.8, 0.1, 0.32, gold);
  kit.sphere('plain', 0, 1.72, 1.12, 0.34, '#f0c878', 0.8, 1.1, 0.6);
  kit.sphere('plain', 0, 2.02, 1.12, 0.2, '#f0c26a', 0.9, 1.05, 0.8);
  // 额枋、斗拱与屋顶
  for (const sz of [-1, 1]) kit.box('plain', 0, 3.06, -0.2 + sz * 1.35, 4.1, 0.24, 0.24, verm);
  for (const sx of [-1, 1]) kit.box('plain', sx * 1.85, 3.06, -0.2, 0.24, 0.24, 3.0, vermD);
  kit.box('plain', 0, 3.32, 1.18, 3.9, 0.22, 0.34, '#c94637');
  for (const sx of [-1, 1]) kit.box('plain', sx * 1.5, 3.42, 1.2, 0.5, 0.2, 0.44, gold);
  addRafters(kit, -2.1, 2.1, 3.4, 1.75, 9, 0.62, '#d0b8a5');
  addRoof(kit, {
    x: 0, y: 3.48, z: -0.2, w: 5.6, d: 4.7, ridgeLen: 2.4, h: 1.55, lift: 0.55, curve: 1.45,
    color: '#3a4a63', colorLow: '#485a76', ribs: 7, ribAmp: 0.026, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a2f27', ridgeColor: '#273247', ornament: '#273247', goldTips: true, ridgeJewel: true
  });
  // 朱红小鸟居（祠前）
  {
    const tz = 3.15, th = 2.55;
    for (const sx of [-1, 1]) {
      kit.cyl('stone', sx * 1.05, 0.2, tz, 0.16, 0.18, 0.4, '#e9e3d8', 10);
      kit.cyl('plain', sx * 1.0, th / 2 + 0.36, tz, 0.1, 0.115, th, verm, 12);
    }
    kit.box('plain', 0, th - 0.12, tz, 2.62, 0.15, 0.14, verm);
    kit.box('plain', 0, th - 0.34, tz, 2.3, 0.1, 0.1, vermD);
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = lerp(-1.45, 1.45, i / 10); pts.push(new THREE.Vector3(u, th + 0.02 + 0.2 * Math.pow(Math.abs(u) / 1.45, 2.2), tz)); }
    kit.sweep('plain', pts, 0.1, 0.085, 0.28, verm);
    const pts2 = [];
    for (let i = 0; i <= 10; i++) { const u = lerp(-1.55, 1.55, i / 10); pts2.push(new THREE.Vector3(u, th + 0.2 + 0.24 * Math.pow(Math.abs(u) / 1.55, 2.2), tz)); }
    kit.sweep('plain', pts2, 0.12, 0.05, 0.3, dark);
    kit.box('plain', 0, th - 0.02, tz + 0.02, 0.3, 0.42, 0.1, dark);
  }
  // 狛狐一对（白狐系红围兜）
  for (const sx of [-1, 1]) {
    const fx = sx * 1.55, fz = 2.7, fr = sx * -0.25;
    kit.box('stone', fx, 0.18, fz, 0.62, 0.36, 0.62, '#d9d2c4');
    kit.box('stone', fx, 0.42, fz, 0.5, 0.14, 0.5, '#efe9dd');
    // 身、头、耳、尾
    kit.sphere('stone', fx, 0.82, fz, 0.24, '#f4efe6', 0.85, 1.45, 0.95);
    kit.sphere('stone', fx, 1.22, fz + 0.05, 0.19, '#f7f2ea', 1.0, 0.95, 1.0);
    kit.cone('stone', fx - 0.1, 1.44, fz + 0.02, 0.06, 0.16, '#f4efe6', 6, 0, 0, 0.18);
    kit.cone('stone', fx + 0.1, 1.44, fz + 0.02, 0.06, 0.16, '#f4efe6', 6, 0, 0, -0.18);
    kit.box('stone', fx, 1.18, fz + 0.22, 0.09, 0.07, 0.12, '#e6dfd2');
    kit.sphere('stone', fx + sx * 0.02, 0.7, fz - 0.26, 0.16, '#f4efe6', 0.9, 1.5, 1.0);
    kit.sphere('stone', fx + sx * 0.04, 1.0, fz - 0.36, 0.1, '#f7f2ea');
    // 红围兜
    kit.box('cloth', fx, 1.0, fz + 0.17, 0.34, 0.26, 0.05, '#c8402f');
    kit.box('cloth', fx, 0.9, fz + 0.2, 0.24, 0.12, 0.04, '#b3352a');
    kit.sphere('plain', fx, 1.12, fz + 0.2, 0.035, '#e3b45b');
    addCircleCollider(tdW(g, fx, 0.5, fz).x, tdW(g, fx, 0.5, fz).z, 0.42);
  }
  kit.build(g);
  const glowP = tdW(g, 0, 1.9, 1.5);
  addNightGlow(glowP.x, glowP.y, glowP.z, 3.0, 0.55, '#ffb066');
  const wl = tdW(g, 0, 2.0, 2.4);
  addWarmLight(wl.x, wl.y, wl.z, 1.25, 11, '#ffb066');
  addOBBCollider(x, z, 2.95, 2.45, ry);
  // 祠前小匾
  const tex = townTextTex('td_inari', '稻荷小社', { w: 384, h: 128, bg: '#2f2523', fg: '#f6dca6', font: 58, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 1.55, 0.52, 0, 3.34, 1.38, 0, 0, { glow: 0.24 });
  const ic = tdW(g, 0, 1.1, 4.1);
  const it = tdInteract(g, {
    id: 'inari', label: '参拜 · 稻荷小社', x: ic.x, y: ic.y, z: ic.z, r: 3.1, kind: 'shrine',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      if (typeof audioBellSoft === 'function') audioBellSoft(); else if (typeof audioChime === 'function') audioChime(2, 0.6);
      if (typeof audioClick === 'function') audioClick(true);
      if (typeof addPetals === 'function') addPetals(2);
      if (typeof burstSparkles === 'function') burstSparkles(ic.x, ic.y + 0.4, ic.z, 12, { speed: 1.5, up: 0.9, life: 1.2, size: 1.3, color: '#ffd27a', spread: 0.7 });
      if (typeof inariBless === 'function') inariBless();
      showToast('参拜 · 稻荷小社', ['摇响本坪铃，合掌二拜——愿五谷丰登，也愿身边的人平安喜乐。', '白狐静静地望着你，红围兜在风里轻轻一动。', '投下一枚樱钱，心里忽然踏实了许多。'][it.count % 3], 'gold');
    }
  });
  TD.inter.inari = it;
  registerMapBuilding({ kind: 'shrine', town: 'sakura', x: x, z: z, w: 5.4, d: 4.6, rot: ry, label: '稻荷小社' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 3.0, 2.6, ry, gy + 4.9, gy - 0.6);
}

// =====================================================================
//  千本鸟居（古寺 → 稻荷小社的朱红隧道）
// =====================================================================
function tdBuildToriiTunnel() {
  const x = -9.6, z = -61.4, ry = -2.73, gy = 4.80;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const verm = '#cb4737', vermD = '#b03a2e', dark = '#2c3039';
  const N = 12;
  for (let i = 0; i < N; i++) {
    const lz = -4.95 + i * 0.9;
    const H = 2.95;
    for (const sx of [-1, 1]) {
      kit.cyl('stone', sx * 1.32, 0.16, lz, 0.14, 0.16, 0.32, '#e9e3d8', 8);
      kit.cyl('plain', sx * 1.28, 0.32 + H / 2, lz, 0.085, 0.1, H, i % 2 ? verm : '#c4453a', 10);
      kit.cyl('plain', sx * 1.28, 0.34 + H, lz, 0.11, 0.11, 0.06, dark, 10);
      // 柱脚碰撞（中间留出可通行的参道）
      const wp = tdW(g, sx * 1.28, 0.4, lz);
      addCircleCollider(wp.x, wp.z, 0.18);
    }
    // 贯
    kit.box('plain', 0, 0.32 + H - 0.62, lz, 3.15, 0.15, 0.11, verm);
    // 岛木 / 笠木（反翘）
    const yb = 0.32 + H;
    const pts = [];
    for (let k = 0; k <= 8; k++) { const u = lerp(-1.72, 1.72, k / 8); pts.push(new THREE.Vector3(u, yb + 0.06 + 0.14 * Math.pow(Math.abs(u) / 1.72, 2.2), lz)); }
    kit.sweep('plain', pts, 0.085, 0.075, 0.28, verm);
    const pts2 = [];
    for (let k = 0; k <= 8; k++) { const u = lerp(-1.82, 1.82, k / 8); pts2.push(new THREE.Vector3(u, yb + 0.2 + 0.17 * Math.pow(Math.abs(u) / 1.82, 2.2), lz)); }
    kit.sweep('plain', pts2, 0.1, 0.05, 0.3, dark);
    // 额束
    kit.box('plain', 0, yb - 0.28, lz, 0.2, 0.42, 0.1, vermD);
    // 参道踏石
    if (i < N - 1) kit.box('stone', 0, 0.045, lz + 0.45, 1.35, 0.07, 0.56, i % 2 ? '#d5cec0' : '#e4ddd0');
  }
  kit.build(g);
  const ic = tdW(g, 0, 1.2, 5.6);
  const it = tdInteract(g, {
    id: 'torii-tunnel', label: '穿过 · 千本鸟居', x: ic.x, y: ic.y, z: ic.z, r: 3.0, kind: 'torii',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      if (typeof audioClick === 'function') audioClick(true);
      if (typeof addPetals === 'function') addPetals(1);
      showToast('千本鸟居', ['朱红的鸟居一座接一座，把山径框成一条通往稻荷小社的时光隧道。', '光影在鸟居间一格一格后退，脚步声也变得虔诚起来。', '转过最后一座鸟居，白狐就在前面等着你。'][it.count % 3], 'pink');
    }
  });
  TD.inter.toriiTunnel = it;
  registerMapBuilding({ kind: 'torii', town: 'sakura', x: x, z: z, w: 3.4, d: 10.4, rot: ry, label: '千本鸟居' });
  registerMapBuilding({ kind: 'torii', town: 'sakura', x: x, z: z - 4.6, w: 3.4, d: 0.5, rot: ry, label: '千本鸟居' });
  registerMapBuilding({ kind: 'torii', town: 'sakura', x: x + 3.4, z: z + 3.8, w: 3.4, d: 0.5, rot: ry, label: '千本鸟居' });
}

// =====================================================================
//  邮便局（古寺东侧，明治风洋馆 + 红邮筒）
// =====================================================================
function tdBuildPost() {
  const x = 22.5, z = -52.0, ry = -Math.PI / 2, w = 8.4, d = 7.2, gy = 4.72 - 0.06;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wall = '#f4ead8', wood = '#5a3f33', woodD = '#432d24';
  const roofC = '#7a3b34', roofL = '#8f4a3f', glowC = '#ffd699';
  const hw = w / 2, hd = d / 2, fY = 0.78, H = 2.86, top = fY + H;
  // 石基与台阶
  kit.box('stone', 0, 0.28, 0, w + 0.9, 0.56, d + 0.9, '#d7cfc1');
  kit.box('stone', 0, 0.64, 0, w + 1.15, 0.12, d + 1.15, '#eee8dc');
  kit.box('stone', 0, 0.2, hd + 1.0, 2.4, 0.3, 0.8, '#e4ddd0');
  kit.box('stone', 0, 0.42, hd + 0.72, 2.0, 0.14, 0.5, '#efe9dd');
  // 墙体
  const zF = hd - 0.08;
  kit.box('plaster', 0, fY + H / 2, -hd + 0.08, w - 0.1, H, 0.16, wall);
  kit.box('plaster', -hw + 0.08, fY + H / 2, 0, 0.16, H, d - 0.1, wall);
  kit.box('plaster', hw - 0.08, fY + H / 2, 0, 0.16, H, d - 0.1, wall);
  kit.box('plaster', -2.45, fY + H / 2, zF, 3.4, H, 0.16, wall);
  kit.box('plaster', 2.45, fY + H / 2, zF, 3.4, H, 0.16, wall);
  kit.box('plaster', 0, fY + 2.3 + (H - 2.3) / 2, zF, 1.7, H - 2.3, 0.16, wall);
  // 木构
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * (hw - 0.03), fY + H / 2, sz * (hd - 0.03), 0.24, H + 0.04, 0.24, wood);
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 0.92, fY + 1.1, zF + 0.06, 0.2, 2.2, 0.2, wood);
    kit.box('woodDark', sx * (hw - 0.05), fY + H / 2, zF + 0.04, 0.22, H, 0.2, wood);
    kit.box('woodDark', sx * 2.45, fY + H / 2, zF + 0.06, 0.18, H, 0.18, woodD);
  }
  kit.box('woodDark', 0, fY + 0.1, zF + 0.07, w, 0.22, 0.16, wood);
  kit.box('woodDark', 0, top - 0.12, zF + 0.07, w, 0.26, 0.16, woodD);
  kit.box('woodDark', 0, fY + 2.36, zF + 0.1, 2.0, 0.16, 0.2, woodD);
  // 腰板
  for (const sx of [-1, 1]) kit.box('woodDark', sx * (hw + 0.015), fY + 0.4, 0, 0.2, 0.8, d - 0.2, '#6b4a3a');
  // 两侧高窗（圆拱感：竖长窗 + 窗楣）
  for (const sx of [-1, 1]) {
    for (const zz of [-1.5, 1.3]) {
      kit.box('glow', sx * (hw + 0.05), fY + 1.78, zz, 0.06, 1.2, 0.86, glowC);
      kit.box('woodDark', sx * (hw + 0.085), fY + 1.78, zz, 0.06, 1.3, 0.07, woodD);
      kit.box('woodDark', sx * (hw + 0.085), fY + 2.42, zz, 0.1, 0.12, 1.1, woodD);
      kit.box('woodDark', sx * (hw + 0.085), fY + 1.14, zz, 0.1, 0.12, 1.1, woodD);
    }
  }
  // 正面左：邮政窗口（绿框格子窗 + 暖光）
  kit.box('glow', -2.42, fY + 1.7, zF + 0.07, 2.3, 1.22, 0.05, '#ffe2ad');
  for (let k = -4; k <= 4; k++) kit.box('plain', -2.42 + k * 0.26, fY + 1.7, zF + 0.1, 0.045, 1.24, 0.05, '#3f6a52');
  for (const dy of [-0.36, 0.36]) kit.box('plain', -2.42, fY + 1.7 + dy, zF + 0.105, 2.32, 0.05, 0.05, '#3f6a52');
  kit.box('woodDark', -2.42, fY + 1.06, zF + 0.18, 2.6, 0.14, 0.34, woodD);
  kit.box('wood', -2.42, fY + 2.38, zF + 0.16, 2.6, 0.12, 0.28, wood);
  // 窗口内：信封与邮包
  kit.box('plain', -2.86, fY + 1.18, zF + 0.2, 0.34, 0.04, 0.24, '#f8f2e4');
  kit.box('plain', -2.5, fY + 1.2, zF + 0.22, 0.3, 0.05, 0.22, '#f0e2c8');
  kit.box('plain', -2.1, fY + 1.2, zF + 0.2, 0.28, 0.08, 0.2, '#c9a06a');
  // 正面中：双开木门 + 半圆气窗
  kit.box('plain', 0, fY + 1.12, zF + 0.06, 1.7, 2.24, 0.05, '#2e211c');
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 0.41, fY + 1.02, zF + 0.09, 0.76, 1.9, 0.06, sx < 0 ? '#7a513a' : '#6e4833');
    kit.box('glow', sx * 0.41, fY + 1.56, zF + 0.115, 0.5, 0.62, 0.04, '#ffd08a');
    kit.box('woodDark', sx * 0.41, fY + 1.56, zF + 0.14, 0.5, 0.05, 0.04, '#9a7157');
    kit.box('woodDark', sx * 0.41, fY + 1.56, zF + 0.145, 0.05, 0.64, 0.04, '#9a7157');
    kit.sphere('plain', sx * 0.1, fY + 1.05, zF + 0.14, 0.04, '#e3b45b');
  }
  kit.box('glow', 0, fY + 2.48, zF + 0.09, 1.5, 0.34, 0.05, '#ffe6b8');
  kit.box('woodDark', 0, fY + 2.48, zF + 0.12, 1.56, 0.05, 0.05, woodD);
  kit.box('woodDark', 0, fY + 2.48, zF + 0.12, 0.05, 0.36, 0.05, woodD);
  // 正面右：邮政小窗 + 邮包架
  kit.box('glow', 2.42, fY + 1.74, zF + 0.07, 1.6, 1.02, 0.05, '#ffe2ad');
  for (let k = -2; k <= 2; k++) kit.box('plain', 2.42 + k * 0.3, fY + 1.74, zF + 0.1, 0.05, 1.04, 0.05, '#3f6a52');
  kit.box('woodDark', 2.42, fY + 1.16, zF + 0.16, 1.86, 0.12, 0.24, woodD);
  // 屋顶（红瓦洋风屋顶 + 老虎窗）
  addRafters(kit, -hw - 0.4, hw + 0.4, top - 0.04, hd + 0.86, 12, 0.8, '#cfb5a1');
  addRoof(kit, {
    x: 0, y: top, z: 0.05, w: w + 2.1, d: d + 2.0, ridgeLen: w * 0.56, h: 2.1, lift: 0.5, curve: 1.42,
    color: roofC, colorLow: roofL, ribs: 8, ribAmp: 0.03, thickness: 0.17,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#5a2a26', ornament: '#5a2a26', goldTips: true
  });
  // 屋顶小塔（时计台）
  kit.box('plaster', 0, top + 1.55, 0.3, 1.5, 1.5, 1.5, '#f6efe0');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.72, top + 1.55, 0.3 + sz * 0.72, 0.14, 1.56, 0.14, wood);
  kit.cyl('plain', 0, top + 1.62, 1.06, 0.42, 0.42, 0.06, '#fbf6ea', 20, Math.PI / 2, 0, 0);
  kit.cyl('plain', 0, top + 1.62, 1.1, 0.46, 0.46, 0.04, '#b88b50', 20, Math.PI / 2, 0, 0);
  kit.box('plain', 0, top + 1.74, 1.13, 0.045, 0.26, 0.02, '#2c2422');
  kit.box('plain', 0.1, top + 1.62, 1.13, 0.22, 0.045, 0.02, '#2c2422');
  addRoof(kit, {
    x: 0, y: top + 2.3, z: 0.3, w: 2.1, d: 2.1, ridgeLen: 0, h: 0.8, lift: 0.18, curve: 1.2,
    color: roofC, colorLow: roofL, ribs: 4, ribAmp: 0.02, thickness: 0.1,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#5a2a26', ornament: '#5a2a26', goldTips: false
  });
  kit.sphere('plain', 0, top + 3.2, 0.3, 0.1, '#e3b45b');
  kit.cyl('plain', 0, top + 3.42, 0.3, 0.02, 0.02, 0.42, '#e3b45b', 6);
  // 檐下壁灯
  for (const sx of [-1, 1]) {
    const lx = sx * 3.4, ly = top - 0.5;
    kit.box('plain', lx, ly + 0.18, hd + 0.2, 0.08, 0.08, 0.4, '#2c2422');
    kit.sphere('lantern', lx, ly - 0.06, hd + 0.42, 0.16, '#ffe3bd', 0.9, 1.1, 0.9);
    kit.cyl('plain', lx, ly + 0.12, hd + 0.42, 0.08, 0.1, 0.05, '#2c2422', 10);
  }
  // 门前红邮筒
  {
    const px = 2.5, pz = hd + 1.15;
    kit.cyl('stone', px, 0.08, pz, 0.36, 0.4, 0.16, '#d9d2c4', 14);
    kit.cyl('plain', px, 0.72, pz, 0.27, 0.29, 1.12, '#c8322c', 16);
    kit.cyl('plain', px, 1.33, pz, 0.31, 0.31, 0.09, '#a82420', 16);
    kit.sphere('plain', px, 1.44, pz, 0.28, '#c8322c', 1, 0.5, 1);
    kit.sphere('plain', px, 1.5, pz, 0.06, '#a82420');
    kit.box('plain', px, 1.16, pz + 0.255, 0.34, 0.05, 0.06, '#2c2422');
    kit.box('plain', px, 0.86, pz + 0.275, 0.3, 0.2, 0.02, '#fbf2e2');
    const c = tdW(g, px, 0.6, pz);
    addCircleCollider(c.x, c.z, 0.42);
    const t = tdW(g, px, 1.36, pz);
    addNightGlow(t.x, t.y, t.z, 1.6, 0.3, '#ff9d6a');
  }
  kit.build(g);
  // 招牌
  const signTex = tdWoodSign('td_post', '郵便局', 66);
  addArchPlane(g, signTex, 2.5, 0.8, 0, fY + 2.86, hd + 0.22, 0, 0, { glow: 0.26 });
  // 邮筒上的「〒」小牌
  const yuTex = makeTextTexture('〒', { w: 128, h: 128, bg: '#c8322c', fg: '#fff4e2', font: 92 });
  addArchPlane(g, yuTex, 0.3, 0.3, 2.5, 0.86, hd + 1.44, 0, 0, { glow: 0.2 });
  for (const sx of [-1, 1]) {
    const p = tdW(g, sx * 3.4, top - 0.56, hd + 0.42);
    addNightGlow(p.x, p.y, p.z, 2.2, 0.56, '#ffab60');
  }
  const wl = tdW(g, 0, fY + 2.3, hd + 1.6);
  addWarmLight(wl.x, wl.y, wl.z, 1.45, 13, '#ffb066');
  addOBBCollider(x, z, hw + 0.42, hd + 0.36, ry);
  const ic = tdW(g, 2.5, 1.1, hd + 1.9);
  const it = tdInteract(g, {
    id: 'postbox', label: '投递 · 红邮筒', x: ic.x, y: ic.y, z: ic.z, r: 3.0, kind: 'post',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2;
      if (typeof sendLetter === 'function') sendLetter(it);
    }
  });
  TD.inter.post = it;
  registerMapBuilding({ kind: 'post', town: 'sakura', x: x, z: z, w: w, d: d, rot: ry, label: '邮便局' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, w / 2 + 0.6, d / 2 + 0.6, ry, terrainHeight(x, z) + 5.8, terrainHeight(x, z) - 0.6);
}

// =====================================================================
//  温室（花屋 花霞 西侧：玻璃花房）
// =====================================================================
function tdBuildGreenhouse() {
  const x = -33.4, z = -57.2, ry = 0.85, gy = 3.0 - 0.05;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528';
  const hw = 2.85, hd = 2.15, fl = 0.36, wh = 1.95, eave = fl + wh;
  // 石基
  kit.box('stone', 0, 0.14, 0, 6.3, 0.28, 4.9, '#d7cfc1');
  kit.box('stone', 0, 0.33, 0, 6.0, 0.1, 4.6, '#e9e3d6');
  // 木构架：立柱
  for (const sx of [-hw, -0.95, 0.95, hw]) for (const sz of [-hd, hd]) {
    kit.box('woodDark', sx, fl + wh / 2, sz, 0.13, wh, 0.13, wood);
  }
  for (const sx of [-hw, hw]) for (const sz of [-0.7, 0.7]) kit.box('woodDark', sx, fl + wh / 2, sz, 0.11, wh, 0.11, wood);
  // 上下横枋与腰枋
  for (const sz of [-hd, hd]) {
    kit.box('woodDark', 0, eave, sz, hw * 2 + 0.2, 0.13, 0.15, woodD);
    kit.box('woodDark', 0, fl + 0.06, sz, hw * 2, 0.1, 0.13, woodD);
    kit.box('wood', 0, fl + 0.72, sz, hw * 2, 0.06, 0.1, wood);
    kit.box('wood', 0, fl + 1.32, sz, hw * 2, 0.06, 0.1, wood);
  }
  for (const sx of [-hw, hw]) {
    kit.box('woodDark', sx, eave, 0, 0.15, 0.13, hd * 2 + 0.2, woodD);
    kit.box('woodDark', sx, fl + 0.06, 0, 0.13, 0.1, hd * 2, woodD);
    kit.box('wood', sx, fl + 0.72, 0, 0.1, 0.06, hd * 2, wood);
    kit.box('wood', sx, fl + 1.32, 0, 0.1, 0.06, hd * 2, wood);
  }
  // 玻璃墙
  kit.box('glass', 0, fl + wh / 2, hd, hw * 2 - 0.1, wh - 0.12, 0.04, '#ffffff');
  kit.box('glass', 0, fl + wh / 2, -hd, hw * 2 - 0.1, wh - 0.12, 0.04, '#ffffff');
  kit.box('glass', -hw, fl + wh / 2, 0, 0.04, wh - 0.12, hd * 2 - 0.1, '#ffffff');
  kit.box('glass', hw, fl + wh / 2, 0, 0.04, wh - 0.12, hd * 2 - 0.1, '#ffffff');
  // 玻璃门（正面偏右）
  kit.box('woodDark', 0.62, fl + 0.98, hd + 0.04, 0.95, 1.96, 0.08, woodD);
  kit.box('glass', 0.62, fl + 1.04, hd + 0.07, 0.76, 1.7, 0.04, '#ffffff');
  kit.sphere('plain', 0.24, fl + 0.95, hd + 0.12, 0.045, '#e3b45b');
  // 山墙玻璃与屋面
  const ridgeH = 1.5, slope = Math.atan2(ridgeH, hd + 0.15), sl = Math.hypot(hd + 0.15, ridgeH);
  for (const sx of [-hw, hw]) kit.box('glass', sx, eave + ridgeH * 0.42, 0, 0.04, ridgeH * 0.8, hd * 1.25, '#ffffff');
  kit.box('glass', 0, eave + ridgeH / 2, (hd + 0.15) / 2, hw * 2 + 0.2, 0.05, sl, '#e8f6f8', slope, 0, 0);
  kit.box('glass', 0, eave + ridgeH / 2, -(hd + 0.15) / 2, hw * 2 + 0.2, 0.05, sl, '#e8f6f8', -slope, 0, 0);
  // 屋脊与椽条
  kit.box('woodDark', 0, eave + ridgeH + 0.04, 0, hw * 2 + 0.34, 0.14, 0.16, woodD);
  for (const sx of [-hw, -1.42, 0, 1.42, hw]) {
    kit.box('woodDark', sx, eave + ridgeH / 2, (hd + 0.15) / 2, 0.07, 0.08, sl, wood, slope, 0, 0);
    kit.box('woodDark', sx, eave + ridgeH / 2, -(hd + 0.15) / 2, 0.07, 0.08, sl, wood, -slope, 0, 0);
  }
  kit.sphere('plain', 0, eave + ridgeH + 0.2, 0, 0.09, '#e3b45b');
  // 花架与盆栽（两排）
  const flowerC = ['#f6a9bd', '#fbe7ea', '#f3d27a', '#e78fa9', '#d9a04c', '#f7c5d2', '#c48ad6', '#ff9d7a'];
  const R = mulberry32(5512);
  for (const tz of [-0.85, 0.85]) {
    kit.box('wood', 0, fl + 0.56, tz, 4.9, 0.08, 0.72, '#8a5a3c');
    for (const sx of [-2.2, 0, 2.2]) kit.box('woodDark', sx, fl + 0.26, tz, 0.09, 0.52, 0.62, '#5c4033');
    for (let k = 0; k < 9; k++) {
      const px = -2.15 + k * 0.54, c = flowerC[(k + (tz > 0 ? 3 : 0)) % flowerC.length];
      kit.cyl('plain', px, fl + 0.68, tz + (R() - 0.5) * 0.16, 0.11, 0.085, 0.17, k % 3 === 0 ? '#c9755a' : '#d9c7a8', 10);
      kit.sphere('plain', px, fl + 0.86, tz, 0.14, '#6f9a58', 1.1, 0.8, 1.1);
      kit.sphere('plain', px, fl + 0.97, tz, 0.085, c, 1.15, 0.85, 1.15);
      kit.sphere('plain', px + 0.08, fl + 0.92, tz + 0.05, 0.06, c, 1, 0.8, 1);
    }
  }
  // 角落高株植栽
  for (const sx of [-2.3, 2.3]) for (const sz of [-1.55, 1.55]) {
    kit.cyl('plain', sx, fl + 0.34, sz, 0.2, 0.16, 0.3, '#c9755a', 10);
    kit.cyl('wood', sx, fl + 0.95, sz, 0.05, 0.065, 1.0, '#7a6046', 8);
    kit.sphere('plain', sx, fl + 1.55, sz, 0.36, '#6f9a58', 1, 0.9, 1);
    kit.sphere('plain', sx + 0.16, fl + 1.74, sz + 0.1, 0.2, '#82ab68', 1, 0.9, 1);
  }
  // 屋檐下小木牌
  kit.box('woodDark', -1.3, eave - 0.28, hd + 0.1, 1.5, 0.46, 0.07, wood);
  kit.build(g);
  const tex = townTextTex('td_greenhouse', '花霞温室', { w: 384, h: 128, bg: '#33261f', fg: '#f7e2b4', font: 50, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 1.36, 0.4, -1.3, eave - 0.28, hd + 0.15, 0, 0, { glow: 0.2 });
  const c = tdW(g, 0, 1.8, 0);
  addNightGlow(c.x, c.y, c.z, 5.2, 0.5, '#ffe0a8');
  addOBBCollider(x, z, hw + 0.28, hd + 0.28, ry);
  const ic = tdW(g, 0.6, 1.1, hd + 0.8);
  const it = tdInteract(g, {
    id: 'greenhouse', label: '参观 · 花霞温室', x: ic.x, y: ic.y, z: ic.z, r: 2.9, kind: 'greenhouse',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.1; it.count = (it.count || 0) + 1;
      if (typeof addPetals === 'function') addPetals(1);
      if (typeof petalBurst === 'function') petalBurst(ic.x, ic.y + 0.5, ic.z, 3, 0.7);
      showToast('花霞温室', ['玻璃花房里暖融融的，一排排花苗在窗下静静抽芽。', '店主说，这里的每一株花，都是为春天准备的礼物。', '水汽在玻璃上凝成细小的珠子，像谁偷偷落下的星屑。'][it.count % 3], 'pink');
    }
  });
  TD.inter.greenhouse = it;
  registerMapBuilding({ kind: 'greenhouse', town: 'sakura', x: x, z: z, w: 6.2, d: 4.8, rot: ry, label: '温室' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 3.25, 2.55, ry, terrainHeight(x, z) + 4.0, terrainHeight(x, z) - 0.5);
}

// =====================================================================
//  花屋 花霞 店前花摊 + 菜园花圃
// =====================================================================
function tdBuildFlowerStall() {
  const x = -24.1, z = -57.3, gy = terrainHeight(x, z) - 0.03;
  const g = placeArchGroup(x, gy, z, 0.55);
  const kit = createKit();
  const wood = '#7a563f', woodD = '#4d3528';
  // 木台与桌布
  kit.box('wood', 0, 0.74, 0, 2.0, 0.08, 0.86, '#a67c55');
  kit.box('cloth', 0, 0.79, 0, 2.06, 0.02, 0.9, '#f3e6d2');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.86, 0.37, sz * 0.32, 0.09, 0.74, 0.09, woodD);
  // 木桶花束
  const pal = ['#f6a9bd', '#fbe7ea', '#f3d27a', '#ff9d7a', '#c48ad6', '#f7c5d2', '#fff4e2', '#e78fa9'];
  for (let i = 0; i < 6; i++) {
    const bx = -0.78 + i * 0.31, bz = (i % 2) * 0.16 - 0.08;
    kit.cyl('plain', bx, 0.94, bz, 0.12, 0.1, 0.26, i % 2 ? '#b9a98a' : '#c9b796', 10);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.257 + i;
      kit.sphere('plain', bx + Math.cos(a) * 0.09, 1.16 + (k % 2) * 0.06, bz + Math.sin(a) * 0.09, 0.085, pal[(i + k) % pal.length], 1.1, 0.9, 1.1);
    }
    kit.sphere('plain', bx, 1.1, bz, 0.11, '#6f9a58', 1.2, 0.8, 1.2);
  }
  // 地面花盆
  for (let i = 0; i < 4; i++) {
    const px = -1.35 + i * 0.32, pz = 0.72 + (i % 2) * 0.18;
    kit.cyl('plain', px, 0.16, pz, 0.13, 0.1, 0.3, '#c9755a', 10);
    kit.sphere('plain', px, 0.4, pz, 0.17, '#6f9a58', 1.1, 0.9, 1.1);
    kit.sphere('plain', px, 0.52, pz, 0.09, pal[(i + 2) % pal.length]);
  }
  // 遮阳小布棚
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.98, 1.15, 0.42, 0.07, 2.3, 0.07, wood);
  kit.box('cloth', 0, 2.28, 0.2, 2.3, 0.04, 1.1, '#f6d6de', 0.22, 0, 0);
  kit.box('cloth', 0, 2.3, 0.72, 2.3, 0.035, 0.2, '#e7799a', 0.22, 0, 0);
  kit.build(g);
  addArchPlane(g, TEX.signFlower, 0.5, 0.5, 0, 1.72, 0.46, 0, 0, { glow: 0.22 });
  const c = tdW(g, 0, 1.0, 0.9);
  addNightGlow(c.x, c.y + 0.5, c.z, 2.0, 0.4, '#ffb8c8');
  addCircleCollider(x, z, 1.0);
  const it = tdInteract(g, {
    id: 'flowerstall', label: '买一束花 · 花霞', x: c.x, y: c.y, z: c.z, r: 2.7, kind: 'flower',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.0;
      if (typeof buyFlower === 'function') buyFlower(it);
    }
  });
  TD.inter.flower = it;
  registerMapBuilding({ kind: 'flowerstall', town: 'sakura', x: x, z: z, w: 2.2, d: 1.2, rot: 0.55, label: '花屋 花霞' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 1.35, 0.85, 0.55, terrainHeight(x, z) + 3.0, terrainHeight(x, z) - 0.4);
}

function tdBuildGardenBeds() {
  const beds = [
    { x: -26.5, z: -66.2, ry: 0.85, main: true },
    { x: -23.5, z: -63.8, ry: 0.85, main: false }
  ];
  const pal = ['#f6a9bd', '#fbe7ea', '#f3d27a', '#c48ad6'];
  for (const b of beds) {
    const gy = terrainHeight(b.x, b.z) - 0.03;
    const g = placeArchGroup(b.x, gy, b.z, b.ry);
    const kit = createKit();
    // 木框高畦
    kit.box('woodDark', 0, 0.14, 1.25, 3.2, 0.3, 0.12, '#5c4033');
    kit.box('woodDark', 0, 0.14, -1.25, 3.2, 0.3, 0.12, '#5c4033');
    kit.box('woodDark', 1.56, 0.14, 0, 0.12, 0.3, 2.62, '#5c4033');
    kit.box('woodDark', -1.56, 0.14, 0, 0.12, 0.3, 2.62, '#5c4033');
    kit.box('plain', 0, 0.2, 0, 3.0, 0.2, 2.36, '#6b4a36');
    kit.box('plain', 0, 0.305, 0, 2.86, 0.03, 2.2, '#7d5a42');
    // 作物：卷心菜 / 胡萝卜 / 花
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) {
      const px = -1.08 + k * 0.54, pz = -0.78 + r * 0.52;
      if (b.main) {
        if ((r + k) % 3 === 0) { kit.sphere('plain', px, 0.4, pz, 0.16, '#8fb86a', 1.15, 0.8, 1.15); kit.sphere('plain', px, 0.48, pz, 0.11, '#a8cf7f', 1.1, 0.8, 1.1); }
        else if ((r + k) % 3 === 1) { kit.cone('plain', px, 0.36, pz, 0.07, 0.16, '#e08a3a', 8, Math.PI); kit.sphere('plain', px, 0.46, pz, 0.07, '#6f9a58', 1.2, 0.9, 1.2); }
        else { kit.cyl('plain', px, 0.4, pz, 0.02, 0.02, 0.26, '#6f9a58', 5); kit.sphere('plain', px, 0.54, pz, 0.08, pal[(r + k) % pal.length]); }
      } else {
        kit.sphere('plain', px, 0.4, pz, 0.13, '#6f9a58', 1.2, 0.85, 1.2);
        kit.sphere('plain', px + 0.04, 0.5, pz + 0.02, 0.08, pal[(r * 2 + k) % pal.length], 1.1, 0.9, 1.1);
      }
    }
    // 小竹篱与水壶
    for (let i = 0; i < 5; i++) kit.cyl('plain', -1.3 + i * 0.65, 0.34, -1.42, 0.03, 0.035, 0.72, '#9aa86a', 6);
    kit.box('plain', 0, 0.52, -1.42, 2.9, 0.045, 0.045, '#b9b98a');
    kit.cyl('plain', 1.2, 0.42, 1.5, 0.12, 0.14, 0.24, '#4a7a8a', 12);
    kit.box('plain', 1.32, 0.5, 1.5, 0.16, 0.05, 0.05, '#3a6a7a');
    kit.build(g);
    addOBBCollider(b.x, b.z, 1.66, 1.34, b.ry);
    if (b.main) {
      const c = tdW(g, 0, 0.9, 1.8);
      const it = tdInteract(g, {
        id: 'garden', label: '照料 · 花霞菜园', x: c.x, y: c.y, z: c.z, r: 2.7, kind: 'garden',
        use: () => {
          if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
          if (typeof addPetals === 'function') addPetals(1);
          if (typeof burstSparkles === 'function') burstSparkles(c.x, c.y, c.z, 7, { speed: 1.0, up: 0.7, life: 1.0, size: 1.1, color: '#c8e6a0', spread: 0.6 });
          showToast('花霞菜园', ['替菜畦浇了一瓢水，泥土的清香一下子漫开来。', '卷心菜包得圆滚滚的，胡萝卜缨子在风里轻轻摇。', '店主远远地朝你挥了挥手：「等熟了，请你吃现摘的！」'][it.count % 3], 'pink');
        }
      });
      TD.inter.garden = it;
    }
  }
}

// =====================================================================
//  水车小屋（溪北岸，转动的木水车）
// =====================================================================
function tdBuildMill() {
  const x = 32.5, z = 0.9, gy = 0.72 - 0.05;
  const g = placeArchGroup(x, gy, z, 0);
  const kit = createKit();
  const wood = '#7a563f', woodD = '#4d3528', wallC = '#8a6a4e';
  // 石基与木地板
  kit.box('stone', 0, 0.2, 0, 7.4, 0.4, 6.0, '#cfc8ba');
  kit.box('wood', 0, 0.46, 0, 7.0, 0.1, 5.6, '#b8946c');
  // 四角柱与横枋
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('stone', sx * 3.1, 0.34, sz * 2.4, 0.5, 0.24, 0.5, '#d9d2c4');
    kit.box('woodDark', sx * 3.1, 1.72, sz * 2.4, 0.22, 2.62, 0.22, wood);
  }
  kit.box('woodDark', 0, 2.96, 2.4, 6.5, 0.2, 0.24, woodD);
  kit.box('woodDark', 0, 2.96, -2.4, 6.5, 0.2, 0.24, woodD);
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 3.1, 2.96, 0, 0.24, 0.2, 5.0, woodD);
  // 背墙与侧墙（木板）
  for (let i = 0; i < 7; i++) kit.box('wood', 0, 0.72 + i * 0.34, -2.38, 6.1, 0.32, 0.1, i % 2 ? wallC : '#7d5f46');
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) kit.box('wood', sx * 3.08, 0.72 + i * 0.34, 0, 0.1, 0.32, 4.6, i % 2 ? '#7d5f46' : wallC);
  // 正面：半高板壁 + 敞开的作坊口
  for (let i = 0; i < 2; i++) kit.box('wood', 0, 0.62 + i * 0.34, 2.38, 6.1, 0.32, 0.1, i % 2 ? wallC : '#7d5f46');
  kit.box('woodDark', 0, 1.34, 2.4, 6.3, 0.14, 0.2, woodD);
  // 屋内：石磨、米袋、木桶、梁上滑轮
  kit.cyl('stone', -1.7, 0.86, -0.5, 0.62, 0.66, 0.3, '#b9b2a6', 18);
  kit.cyl('stone', -1.7, 1.12, -0.5, 0.5, 0.56, 0.26, '#cfc8ba', 18);
  kit.cyl('woodDark', -1.7, 1.28, -0.5, 0.1, 0.12, 0.14, '#5c4033', 10);
  kit.box('woodDark', -1.7, 1.38, -0.5, 0.1, 0.1, 1.5, '#6b4a36');
  for (let i = 0; i < 3; i++) {
    const bx = 1.1 + (i % 2) * 0.72, bz = -1.5 + Math.floor(i / 2) * 0.7;
    kit.box('cloth', bx, 0.86, bz, 0.62, 0.72, 0.5, i % 2 ? '#e6d6b8' : '#d9c6a2');
    kit.box('cloth', bx, 1.24, bz, 0.5, 0.1, 0.4, '#c9b48e');
    kit.box('plain', bx, 0.9, bz + 0.26, 0.28, 0.22, 0.02, '#b5563f');
  }
  kit.cyl('wood', 2.5, 0.78, 1.4, 0.3, 0.34, 0.6, '#8a5a3c', 14);
  kit.cyl('plain', 2.5, 1.02, 1.4, 0.31, 0.31, 0.04, '#7fb6c9', 14);
  kit.cyl('woodDark', 0.2, 2.5, 0.6, 0.16, 0.16, 0.1, '#5c4033', 14, Math.PI / 2, 0, 0);
  kit.cyl('plain', 0.2, 2.2, 0.6, 0.02, 0.02, 0.7, '#d9c88e', 6);
  // 屋顶
  addRafters(kit, -3.5, 3.5, 3.02, 3.1, 11, 0.8, '#cfb5a1');
  addRoof(kit, {
    x: 0, y: 3.08, z: 0, w: 8.4, d: 6.9, ridgeLen: 4.4, h: 1.8, lift: 0.55, curve: 1.45,
    color: '#3a4a63', colorLow: '#485a76', ribs: 8, ribAmp: 0.028, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  });
  // 檐下小灯笼
  for (const sx of [-1, 1]) {
    kit.cyl('plain', sx * 2.6, 2.86, 2.9, 0.012, 0.012, 0.34, '#352a26', 5);
    kit.sphere('lantern', sx * 2.6, 2.62, 2.9, 0.17, '#ffe3bd', 0.9, 1.12, 0.9);
  }
  // 招牌
  kit.box('woodDark', 0, 2.72, 2.56, 2.2, 0.56, 0.1, '#3c2a24');
  kit.build(g);
  const tex = townTextTex('td_mill', '水車小屋', { w: 448, h: 144, bg: '#2f2523', fg: '#f6dca6', font: 58, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 2.04, 0.5, 0, 2.72, 2.63, 0, 0, { glow: 0.24 });
  for (const sx of [-1, 1]) {
    const p = tdW(g, sx * 2.6, 2.62, 2.9);
    addNightGlow(p.x, p.y, p.z, 2.2, 0.55, '#ffab60');
  }
  const wl = tdW(g, 0, 2.2, 3.2);
  addWarmLight(wl.x, wl.y, wl.z, 1.3, 11, '#ffb066');
  addOBBCollider(x, z, 3.5, 2.85, 0);
  // 转动的木水车（东墙外，探入溪水）
  const wheel = new THREE.Group();
  wheel.position.set(36.25, 0.86, -1.05);
  const wk = createKit();
  for (const sz of [-0.36, 0.36]) {
    wk.torus('woodDark', 0, 0, sz, 1.5, 0.09, '#6b4a36', 0, Math.PI / 2, 0);
    wk.torus('woodDark', 0, 0, sz, 0.86, 0.06, '#7a563f', 0, Math.PI / 2, 0);
  }
  for (const a of [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75]) {
    wk.box('woodDark', 0, 0, 0, 0.085, 3.0, 0.09, '#7a563f', a, 0, 0);
    wk.box('woodDark', 0, 0, 0, 0.085, 3.0, 0.09, '#7a563f', a, 0, 0);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    wk.box('wood', 0, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.86, 0.34, 0.07, i % 2 ? '#a07a56' : '#8f6a48', a, 0, 0);
  }
  wk.cyl('woodDark', 0, 0, 0, 0.14, 0.14, 1.6, '#5c4033', 12, 0, 0, Math.PI / 2);
  wk.build(wheel);
  scene.add(wheel);
  TD.wheel = wheel;
  const ic = tdW(g, 0, 1.1, 3.4);
  const it = tdInteract(g, {
    id: 'mill', label: '听水车 · 水车小屋', x: ic.x, y: ic.y, z: ic.z, r: 3.3, kind: 'mill',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      if (typeof audioSplash === 'function') audioSplash(0.7);
      if (typeof addPetals === 'function') addPetals(1);
      showToast('水车小屋', ['木水车吱呀吱呀地转着，把溪水一勺一勺舀起来，又哗啦啦地洒回去。', '石磨慢悠悠地转，麦香混着水汽，在屋里绕了一圈又一圈。', '坐在檐下听一会儿，连时间都跟着水车慢了下来。'][it.count % 3], 'blue');
    }
  });
  TD.inter.mill = it;
  registerMapBuilding({ kind: 'mill', town: 'sakura', x: x, z: z, w: 7.2, d: 5.6, rot: 0, label: '水车小屋' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 3.75, 2.95, 0, terrainHeight(x, z) + 7.4, terrainHeight(x, z) - 0.6);
}

// =====================================================================
//  舟小屋（溪北岸）+ 栈桥 + 小舟泛舟
// =====================================================================
const BOAT_XA = -11.8, BOAT_XB = 25.5, BOAT_MAX_FWD = 3.4, BOAT_MAX_REV = 2.2;
// 泊位落在溪心（不再用固定 z 偏出溪道）；船头沿溪流下游切线
const BOAT_HOME = (() => {
  const e = 0.6, fz = (streamZ(BOAT_XA + e) - streamZ(BOAT_XA - e)) / (2 * e);
  return { x: BOAT_XA, z: streamZ(BOAT_XA), ry: Math.atan2(1, fz) };
})();
// 双头小舟：只沿溪流前后移动，船头始终朝下游（不掉头）；x 为沿溪位置，v 为前后速度（m/s）
// restX / restZ / restYaw：小舟无人乘坐时的停泊位置（下船后停在原处，可再乘）
const rideState = {
  active: false, t: 0, x: BOAT_XA, z: BOAT_HOME.z, v: 0, yaw: BOAT_HOME.ry, bob: 0, lastRipple: 0,
  restX: BOAT_XA, restZ: BOAT_HOME.z, restYaw: BOAT_HOME.ry
};

function tdBuildBoathouse() {
  const x = -11.8, z = -0.8, ry = Math.PI, gy = 0.58 - 0.04;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wood = '#6b4e3a', woodD = '#48342a', wallC = '#7a5a44';
  // 石基与木地板
  kit.box('stone', 0, 0.18, 0, 7.3, 0.36, 5.7, '#cfc8ba');
  kit.box('wood', 0, 0.42, 0, 6.9, 0.1, 5.3, '#b08a62');
  // 四角柱与横枋
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('stone', sx * 3.05, 0.3, sz * 2.25, 0.46, 0.22, 0.46, '#d9d2c4');
    kit.box('woodDark', sx * 3.05, 1.62, sz * 2.25, 0.2, 2.42, 0.2, wood);
  }
  kit.box('woodDark', 0, 2.76, 2.25, 6.3, 0.18, 0.22, woodD);
  kit.box('woodDark', 0, 2.76, -2.25, 6.3, 0.18, 0.22, woodD);
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 3.05, 2.76, 0, 0.22, 0.18, 4.7, woodD);
  // 背墙（靠岸一侧，朝北）：中央留出 2.6m 宽的大入口，两侧各留一段木板墙
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) kit.box('wood', sx * 2.125, 0.66 + i * 0.31, -2.22, 1.65, 0.29, 0.09, i % 2 ? wallC : '#6f513c');
  // 侧墙
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) kit.box('wood', sx * 3.03, 0.66 + i * 0.31, 0, 0.09, 0.29, 4.3, i % 2 ? '#6f513c' : wallC);
  // 入口门框：两根门柱 + 横楣 + 门槛与门前木踏板（从小屋后方的岸上走进来）
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 1.36, 1.32, -2.22, 0.16, 1.84, 0.2, woodD);
    kit.box('stone', sx * 1.36, 0.4, -2.22, 0.26, 0.1, 0.28, '#cfc8ba');
  }
  kit.box('woodDark', 0, 2.28, -2.22, 3.02, 0.2, 0.24, woodD);
  kit.box('woodDark', 0, 2.5, -2.22, 3.24, 0.14, 0.3, '#3c2a24');
  kit.box('wood', 0, 0.47, -2.3, 2.56, 0.06, 0.2, '#b08a62');
  kit.box('wood', 0, 0.34, -2.86, 2.5, 0.1, 0.62, '#c9a87c');
  kit.box('woodDark', 0, 0.25, -2.58, 2.6, 0.1, 0.1, woodD);
  // 门旁小匾（挂在背墙左侧，朝岸一侧）
  kit.box('woodDark', -2.125, 1.86, -2.29, 1.4, 0.36, 0.06, '#3c2a24');
  // 正面敞开（朝向溪水）：矮栏与出船口立柱
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 2.2, 0.9, 2.2, 1.4, 0.1, 0.1, woodD);
    kit.box('woodDark', sx * 2.86, 0.68, 2.2, 0.12, 0.56, 0.12, woodD);
    kit.box('woodDark', sx * 1.42, 0.9, 2.2, 0.12, 0.96, 0.12, woodD);
    kit.box('woodDark', sx * 1.42, 1.38, 2.2, 0.16, 0.08, 0.16, '#3c2a24');
  }
  // 屋内的船架与倒扣的小木舟（靠左墙，让开中央通道）
  kit.box('woodDark', -1.78, 0.62, -0.9, 1.9, 0.12, 0.14, woodD);
  kit.box('woodDark', -1.78, 0.62, 0.7, 1.9, 0.12, 0.14, woodD);
  kit.box('wood', -1.78, 0.88, -0.1, 2.3, 0.22, 0.85, '#9a7550');
  kit.box('wood', -1.78, 1.02, -0.1, 1.96, 0.1, 0.62, '#b08a62');
  kit.cone('wood', -0.62, 0.92, -0.1, 0.42, 0.5, '#9a7550', 8, 0, 0, -Math.PI / 2);
  // 船桨、缆绳圈、浮标
  for (let i = 0; i < 3; i++) {
    kit.cyl('wood', 1.9 + i * 0.14, 1.5, -2.0, 0.035, 0.035, 1.9, '#a67c55', 6, 0, 0, 0.1);
    kit.box('wood', 1.99 + i * 0.14, 2.36, -2.0, 0.26, 0.5, 0.05, '#b98e60', 0, 0, 0.1);
  }
  kit.torus('plain', -2.4, 0.5, 1.8, 0.3, 0.075, '#c9b078', Math.PI / 2, 0, 0);
  kit.sphere('plain', 2.3, 0.62, 1.9, 0.2, '#d9534f');
  kit.sphere('plain', 2.62, 0.58, 1.62, 0.16, '#f3e6d2');
  // 屋顶
  addRafters(kit, -3.45, 3.45, 2.82, 2.95, 11, 0.8, '#cfb5a1');
  addRoof(kit, {
    x: 0, y: 2.88, z: 0, w: 8.3, d: 6.6, ridgeLen: 4.2, h: 1.72, lift: 0.52, curve: 1.45,
    color: '#36455c', colorLow: '#455772', ribs: 8, ribAmp: 0.028, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  });
  for (const sx of [-1, 1]) {
    kit.cyl('plain', sx * 2.5, 2.66, 2.75, 0.012, 0.012, 0.34, '#352a26', 5);
    kit.sphere('lantern', sx * 2.5, 2.42, 2.75, 0.17, '#ffe3bd', 0.9, 1.12, 0.9);
  }
  kit.box('woodDark', 0, 2.52, 2.42, 2.2, 0.54, 0.1, '#3c2a24');
  kit.build(g);
  const tex = townTextTex('td_boat', '舟小屋', { w: 384, h: 128, bg: '#2f2523', fg: '#f6dca6', font: 62, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 2.04, 0.5, 0, 2.52, 2.48, 0, 0, { glow: 0.24 });
  // 后门（朝岸一侧）门旁小匾
  addArchPlane(g, tex, 1.26, 0.31, -2.125, 1.86, -2.335, Math.PI, 0, { glow: 0.24 });
  for (const sx of [-1, 1]) {
    const p = tdW(g, sx * 2.5, 2.42, 2.75);
    addNightGlow(p.x, p.y, p.z, 2.2, 0.55, '#ffab60');
  }
  // 后门内侧的小光晕（夜里入口透出暖光）
  {
    const p = tdW(g, 0, 2.1, -2.5);
    addNightGlow(p.x, p.y, p.z, 2.4, 0.5, '#ffab60');
  }
  const wl = tdW(g, 0, 2.1, 3.1);
  addWarmLight(wl.x, wl.y, wl.z, 1.25, 11, '#ffb066');
  // 碰撞：只围两侧墙、背墙两段与临溪矮栏——后门（2.6m）与临溪出船口留空，
  // 可以从小屋后方的岸上走进去，再穿过小屋下到栈桥
  {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const box = (lx, lz, hw, hd) => addOBBCollider(x + lx * cs + lz * sn, z - lx * sn + lz * cs, hw, hd, ry);
    box(-3.03, 0, 0.12, 2.4); box(3.03, 0, 0.12, 2.4);
    box(-2.125, -2.22, 0.83, 0.1); box(2.125, -2.22, 0.83, 0.1);
    box(-2.2, 2.2, 0.72, 0.09); box(2.2, 2.2, 0.72, 0.09);
    for (const sx of [-1, 1]) { const p = tdW(g, sx * 1.42, 0.9, 2.2); addCircleCollider(p.x, p.z, 0.13); }
    for (const sx of [-1, 1]) { const p = tdW(g, sx * 1.36, 0.9, -2.22); addCircleCollider(p.x, p.z, 0.14); }
  }
  // 可走面：小屋木地板（优先于栈桥，重叠处按地板高度走）与后门木踏板
  WALK_DECKS.unshift({ x: x, z: z, hw: 3.3, hd: 2.7, rot: ry, y: gy + 0.47 });
  WALK_DECKS.splice(1, 0, { x: x, z: z - 2.86 * Math.cos(ry), hw: 1.25, hd: 0.31, rot: 0, y: gy + 0.39 });
  registerMapBuilding({ kind: 'boathouse', town: 'sakura', x: x, z: z, w: 7.0, d: 5.4, rot: ry, label: '舟小屋' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 3.6, 2.8, ry, gy + 4.8, gy - 0.6);

  // 栈桥（木平台 + 木桩，从屋前探向溪岸；已缩为原来约 1/3 长，桥头只到岸边，不伸进溪心挡船）
  {
    const pzC = -4.15;                         // 栈桥中心（世界 z）：桥面 z ≈ −3.3 … −5.0，全长约 1.7m
    const pg = placeArchGroup(-11.8, 0, pzC, 0);
    const pk = createKit();
    const py = 0.64;
    for (let i = 0; i < 5; i++) pk.box('wood', 0, py, -0.68 + i * 0.34, 2.32, 0.08, 0.33, i % 2 ? '#c9a87c' : '#b8946c');
    pk.box('woodDark', -1.16, py - 0.07, 0, 0.14, 0.14, 1.9, '#5c4033');
    pk.box('woodDark', 1.16, py - 0.07, 0, 0.14, 0.14, 1.9, '#5c4033');
    for (const sx of [-1, 1]) for (const pz of [-0.62, 0.62]) {
      pk.cyl('woodDark', sx * 1.12, -0.28, pz, 0.11, 0.13, 1.9, '#5c4033', 8);
      pk.sphere('plain', sx * 1.12, py + 0.1, pz, 0.09, '#6b4a36');
    }
    // 一侧栏杆（两柱一横）
    for (let i = 0; i < 2; i++) pk.box('woodDark', -1.12, 1.02, -0.62 + i * 1.24, 0.09, 0.78, 0.09, '#5c4033');
    pk.box('wood', -1.12, 1.4, 0, 0.09, 0.08, 1.5, '#a67c55');
    pk.box('wood', -1.12, 1.02, 0, 0.07, 0.06, 1.3, '#8a6247');
    pk.build(pg);
    // 栈桥可站立（踏面高 0.68）
    WALK_DECKS.push({ x: -11.8, z: pzC, hw: 1.2, hd: 0.87, rot: 0, y: 0.68 });
    // 栈桥尽头的小灯笼柱（灯笼探出桥头，离小舟航线仍有近 1m 净空）
    const lg = placeArchGroup(-10.72, 0.68, -4.68, 0);
    const lk = createKit();
    lk.box('woodDark', 0, 0.75, 0, 0.1, 1.5, 0.1, '#5c4033');
    lk.box('woodDark', 0, 1.52, 0.16, 0.08, 0.08, 0.42, '#5c4033');
    lk.sphere('lantern', 0, 1.34, 0.34, 0.17, '#ffe3bd', 0.9, 1.12, 0.9);
    lk.cyl('plain', 0, 1.56, 0.34, 0.08, 0.1, 0.04, '#2c2422', 10);
    lk.build(lg);
    const p = lg.localToWorld(new THREE.Vector3(0, 1.34, 0.34));
    addNightGlow(p.x, p.y, p.z, 2.3, 0.6, '#ffab60');
    registerMapBuilding({ kind: 'pier', town: 'sakura', x: -11.8, z: pzC, w: 2.4, d: 1.74, rot: 0, label: '栈桥' });
  }

  // 小舟（船身长轴沿本地 +Z，船头在 +Z）
  {
    const boat = new THREE.Group();
    const bk = createKit();
    // 船底与船舷
    bk.box('woodDark', 0, 0.02, 0, 0.86, 0.14, 3.1, '#5a3d2c');
    bk.box('wood', 0, 0.16, 0, 0.2, 0.16, 3.4, '#8a6247');
    for (const sx of [-1, 1]) {
      bk.box('wood', sx * 0.46, 0.22, 0, 0.08, 0.44, 3.3, '#a67c55', 0, 0, sx * 0.34);
      bk.box('woodDark', sx * 0.58, 0.42, 0, 0.07, 0.08, 3.34, '#5a3d2c');
      bk.box('wood', sx * 0.32, 0.12, 0, 0.08, 0.24, 2.9, '#96704c', 0, 0, sx * 0.5);
    }
    // 船头与船尾（双头船：首尾同形同色，倒行时不必掉头）
    bk.cone('wood', 0, 0.3, 1.95, 0.5, 0.9, '#9a7550', 6, Math.PI / 2, 0, 0, 0);
    bk.cone('wood', 0, 0.3, -1.95, 0.5, 0.9, '#9a7550', 6, -Math.PI / 2, 0, 0, 0);
    // 船内横板与坐垫
    bk.box('wood', 0, 0.3, -0.6, 1.06, 0.06, 0.28, '#b08a62');
    bk.box('cloth', 0, 0.36, -0.6, 0.66, 0.07, 0.3, '#c8553f');
    bk.box('wood', 0, 0.3, 0.55, 1.02, 0.06, 0.28, '#b08a62');
    // 船舷小提灯（挂在左舷后侧、压低，不挡任何一端的视野）
    bk.cyl('woodDark', -0.54, 0.55, -0.3, 0.028, 0.032, 0.36, '#4d3528', 6);
    bk.sphere('lantern', -0.54, 0.78, -0.3, 0.095, '#ffe3bd', 0.9, 1.12, 0.9);
    // 船桨
    bk.cyl('wood', 0.7, 0.36, -0.4, 0.035, 0.035, 2.1, '#c9a87c', 6, 1.15, 0.2, 0);
    bk.box('wood', 0.62, 0.06, 0.46, 0.24, 0.04, 0.56, '#d9b88c', 1.15, 0.2, 0);
    bk.build(boat);
    // 提灯光晕（小号、贴在左舷后侧，避免泛光糊住前方视野）
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: srgb('#ffcf8a'), transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set(-0.54, 0.8, -0.3); sp.scale.set(0.42, 0.42, 1); boat.add(sp);
    boat.position.set(BOAT_HOME.x, WATER_Y + 0.06, BOAT_HOME.z);
    boat.rotation.y = BOAT_HOME.ry;
    scene.add(boat);
    TD.boat = boat;
  }

  // 乘舟交互点：放在栈桥桥头（小舟泊在桥头外的溪面上；r=5.5 站在桥头或就近的岸坡上都能乘舟 / 再乘）
  const ic = { x: -11.8, y: 1.45, z: -5.1 };
  const it = tdInteract(null, {
    id: 'boat', label: '乘舟 · 溪上泛舟', x: ic.x, y: ic.y, z: ic.z, r: 5.5, kind: 'boat',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2;
      startBoatRide();
    }
  });
  TD.inter.boat = it;
}

// 乘舟起点 / 逐帧 / 结束
function startBoatRide() {
  if (rideState.active) return;
  if (typeof standUpPlayer === 'function' && player.sitting) standUpPlayer(true);
  // 保留鼠标环视：指针已锁定时直接上船（途中移动鼠标即可自由环顾）；未锁定时只清掉旧的拖拽状态
  if (typeof lookRelease === 'function' && !(typeof look !== 'undefined' && look && look.locked)) lookRelease();
  if (typeof clearKeys === 'function') clearKeys();
  if (typeof hideHover === 'function') hideHover();
  if (typeof closeHelp === 'function') closeHelp();
  rideState.active = true;
  rideState.t = 0;
  // 从上次下船的地方接着划（船停在哪儿就从哪儿上船）
  rideState.x = clamp(rideState.restX, BOAT_XA, BOAT_XB);
  rideState.z = streamZ(rideState.x); rideState.v = 0;
  rideState.yaw = Math.PI / 2;
  rideState.lastRipple = 0;
  // 面朝下游（+x）：camera.rotation.y = yaw 时前方为 (−sin yaw, −cos yaw)
  player.yaw = -Math.PI / 2; player.pitch = -0.04; player.eyeH = 1.58; player.stance = 'stand';
  player.vx = 0; player.vz = 0; player.speed = 0;
  if (typeof audioSplash === 'function') audioSplash(1.15);
  if (typeof addPetals === 'function') addPetals(1);
  showToast('溪上泛舟', '小舟是双头船：W / S（或 ↑ / ↓）前后划行，不用掉头；移动鼠标可自由环顾两岸，按 E 或 Esc 可随时就近靠岸下船。', 'blue');
}

function boatRidePoint(t) {
  const s = clamp(t, 0, 1) * 2;
  let x, dir;
  if (s <= 1) { x = lerp(BOAT_XA, BOAT_XB, smoothstep(0, 1, s)); dir = 1; }
  else { x = lerp(BOAT_XB, BOAT_XA, smoothstep(0, 1, s - 1)); dir = -1; }
  const z = streamZ(x) + 0.28 * Math.sin(x * 0.31 + t * 9.0);
  return { x: x, z: z, dir: dir };
}

function updateBoatRide(dt, time) {
  if (!rideState.active) return;
  rideState.t += dt;
  const axes = (typeof moveAxes === 'function') ? moveAxes() : { fwd: 0, right: 0 };
  // 双头小舟：只沿溪流前后划行（W/↑ 向前、S/↓ 向后），船体不调头
  const target = axes.fwd > 0.05 ? axes.fwd * BOAT_MAX_FWD : (axes.fwd < -0.05 ? axes.fwd * BOAT_MAX_REV : 0);
  rideState.v = lerp(rideState.v, target, 1 - Math.exp(-dt * 1.9));
  if (Math.abs(rideState.v) < 0.004) rideState.v = 0;
  let x = rideState.x + rideState.v * dt;
  // 溪流两端自然停住（不转头、不弹回）
  if (x > BOAT_XB) { x = BOAT_XB; if (rideState.v > 0) rideState.v = 0; }
  if (x < BOAT_XA) { x = BOAT_XA; if (rideState.v < 0) rideState.v = 0; }
  rideState.x = x;
  // 沿溪流中心线，加一点横向摇曳与起伏
  const z = streamZ(x) + 0.26 * Math.sin(x * 0.31 + time * 1.1);
  const bob = 0.035 * Math.sin(time * 1.9) + 0.015 * Math.sin(time * 3.1 + 1.0);
  const y = WATER_Y + 0.10 + bob;
  // 船体朝向：始终沿溪流下游切线（船头 +z 指向下游）
  const e = 0.6;
  let fx = 1, fz = (streamZ(x + e) - streamZ(x - e)) / (2 * e);
  const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  const headYaw = Math.atan2(fx, fz);
  rideState.yaw = headYaw;
  rideState.z = z;
  rideState.bob = bob;
  // 玩家坐在船中：位置随船，朝向完全交给鼠标（player.yaw / player.pitch 不被改写）
  const px = x - fx * 0.25, pz = z - fz * 0.25;
  player.x = px; player.z = pz; player.y = y - 0.9;
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.onBridge = false; player.wade = false; player.bob = 0;
  const roll = 0.018 * Math.sin(time * 1.3) + 0.012 * (rideState.v / BOAT_MAX_FWD);
  camera.position.set(px, y + 1.18, pz);
  camera.rotation.set(player.pitch, player.yaw, roll);
  if (Math.abs(camera.fov - player.fov) > 0.01) { camera.fov = player.fov; camera.updateProjectionMatrix(); }
  if (TD.boat) {
    TD.boat.position.set(x, y - 0.04, z);
    TD.boat.rotation.set(0, headYaw, roll * 0.9);
  }
  // 水痕 / 水花（在行进方向的后方）
  rideState.lastRipple -= dt;
  if (rideState.lastRipple <= 0 && Math.abs(rideState.v) > 0.25) {
    rideState.lastRipple = 0.16;
    const back = rideState.v >= 0 ? -1 : 1;
    const wx = x + fx * back * 1.6, wz = z + fz * back * 1.6;
    if (typeof triggerWaterRipple === 'function') triggerWaterRipple(wx, wz, 0.9 + Math.random() * 0.4, time);
    if (typeof spawnSplash === 'function') spawnSplash(wx, wz, 0.55 + Math.random() * 0.25);
    if (Math.random() < 0.4 && typeof petalBurst === 'function') petalBurst(x + (Math.random() - 0.5) * 2, WATER_Y + 0.16, z + (Math.random() - 0.5) * 2, 3, 0.7);
  }
}

// 溪流下游切线朝向（船头 +z 指向下游）
function boatStreamYaw(x) {
  const e = 0.6;
  return Math.atan2(1, (streamZ(x + e) - streamZ(x - e)) / (2 * e));
}

// 在船旁找一处最近的、能站人的落脚点（岸坡 / 栈桥）：高于水面、不在溪心、不被碰撞体挡住
function boatShoreSpot(bx, bz) {
  const minH = WATER_Y + 0.2, maxH = WATER_Y + 1.6;   // 岸坡 / 栈桥（0.68）；不要落到高处的桥面、屋顶上
  const okSpot = (x, z) => {
    if (Math.abs(z - streamZ(x)) < streamWidth(x) * 0.5 + 0.05) return null;   // 不落在溪水里
    const h = (typeof walkHeight === 'function') ? walkHeight(x, z) : 0;
    if (h <= minH || h > maxH) return null;
    const p = (typeof pushOutPlayerAt === 'function') ? pushOutPlayerAt(x, z, 0.42) : { x: x, z: z };
    if (Math.hypot(p.x - x, p.z - z) > 0.9) return null;                        // 落在碰撞体里（被顶开太远）
    const hp = (typeof walkHeight === 'function') ? walkHeight(p.x, p.z) : h;
    if (hp <= minH || hp > maxH) return null;
    if (Math.abs(p.z - streamZ(p.x)) < streamWidth(p.x) * 0.5 + 0.05) return null;
    return { x: p.x, z: p.z };
  };
  // 舟泊在舟小屋栈桥旁：优先回到栈桥桥面上
  if (Math.abs(bx - BOAT_XA) < 2.4) {
    const onPier = okSpot(-11.8, -4.55);
    if (onPier) return onPier;
  }
  // 从船位向两侧岸边由近到远试落点
  const dxs = [0, 0.8, -0.8, 1.6, -1.6];
  for (let d = 1.3; d <= 9.6; d += 0.45) {
    for (let k = 0; k < dxs.length; k++) {
      for (let s = 0; s < 2; s++) {
        const side = s === 0 ? 1 : -1;
        const spot = okSpot(bx + dxs[k], bz + side * d);
        if (spot) return spot;
      }
    }
  }
  return null;
}

// 下船：玩家就近上岸；小舟留在原处的水面上（交互点跟着船走，随时可以再乘）
function endBoatRide(silent) {
  if (!rideState.active) return;
  const bx = clamp(rideState.x, BOAT_XA, BOAT_XB);
  rideState.active = false;
  rideState.v = 0; rideState.t = 0;
  if (typeof clearKeys === 'function') clearKeys();
  // 小舟停在离船处的溪心（去掉行进时的横向摇曳偏移，船身与溪岸平行）
  const bz = streamZ(bx), byaw = boatStreamYaw(bx);
  rideState.x = bx; rideState.z = bz; rideState.yaw = byaw;
  rideState.restX = bx; rideState.restZ = bz; rideState.restYaw = byaw;
  if (TD.inter && TD.inter.boat) { TD.inter.boat.x = bx; TD.inter.boat.z = bz; TD.inter.boat.y = WATER_Y + 1.6; }
  // 玩家就近上岸（栈桥 / 最近的岸坡）
  let spot = boatShoreSpot(bx, bz);
  if (!spot) spot = { x: -11.8, z: -4.55 };
  if (typeof player !== 'undefined' && player) {
    const p = (typeof pushOutPlayerAt === 'function') ? pushOutPlayerAt(spot.x, spot.z, 0.42) : spot;
    player.x = p.x; player.z = p.z;
    player.y = (typeof walkHeight === 'function') ? walkHeight(p.x, p.z) : 0.7;
    player.vx = 0; player.vz = 0; player.speed = 0;
    player.onBridge = false; player.wade = false; player.bob = 0;
    // 上岸后转身面向小舟
    const dx = bx - p.x, dz = bz - p.z;
    if (dx * dx + dz * dz > 0.04) player.yaw = Math.atan2(-dx, -dz);
    player.pitch = -0.12;
    player.eyeH = 1.58;
  }
  if (!silent) {
    if (typeof audioSplash === 'function') audioSplash(0.9);
    const home = Math.abs(bx - BOAT_XA) < 2.4;
    if (typeof showToast === 'function') showToast('小舟靠岸', home
      ? '船桨轻点，又回到了舟小屋的栈桥。溪水还在身后，慢慢流着。'
      : '你在溪边上了岸，小舟就泊在身旁的水面上——走近按 E 可以随时再乘。', 'blue');
  }
}

// =====================================================================
//  见晴台（古寺北侧高台 · 野点亭观景台）
// =====================================================================
function tdBuildPavilion() {
  const x = 9.5, z = -78.5, ry = 0.25, gy = 6.05 - 0.05;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528';
  const hw = 2.3, hd = 1.85;
  // 石台与台阶
  kit.box('stone', 0, 0.16, 0, 5.6, 0.32, 4.6, '#d7cfc1');
  kit.box('stone', 0, 0.36, 0, 5.3, 0.1, 4.3, '#e9e3d6');
  for (let i = 0; i < 2; i++) kit.box('stone', 0, 0.27 - i * 0.13, hd + 0.55 + i * 0.4, 2.0, 0.3, 0.44, i % 2 ? '#e8e2d5' : '#f0ebe0');
  // 六根立柱
  for (const sx of [-hw, 0, hw]) for (const sz of [-hd, hd]) {
    kit.box('stone', sx, 0.5, sz, 0.38, 0.2, 0.38, '#d9d2c4');
    kit.box('woodDark', sx, 1.82, sz, 0.17, 2.68, 0.17, wood);
  }
  // 横枋
  for (const sz of [-hd, hd]) kit.box('woodDark', 0, 3.12, sz, hw * 2 + 0.3, 0.18, 0.2, woodD);
  for (const sx of [-hw, hw]) kit.box('woodDark', sx, 3.12, 0, 0.18, 0.16, hd * 2 + 0.2, woodD);
  // 栏杆（北 / 东 / 西三面，留出南面入口）
  for (const sx of [-hw, hw]) {
    kit.box('wood', sx, 0.98, 0, 0.1, 0.08, hd * 2 - 0.3, '#a67c55');
    kit.box('wood', sx, 0.68, 0, 0.08, 0.06, hd * 2 - 0.3, '#8a6247');
    for (const pz of [-1.2, -0.4, 0.4, 1.2]) kit.box('woodDark', sx, 0.82, pz, 0.09, 0.62, 0.09, woodD);
  }
  kit.box('wood', 0, 0.98, -hd, hw * 2 - 0.3, 0.08, 0.1, '#a67c55');
  kit.box('wood', 0, 0.68, -hd, hw * 2 - 0.3, 0.06, 0.08, '#8a6247');
  for (const px of [-1.2, -0.4, 0.4, 1.2]) kit.box('woodDark', px, 0.82, -hd, 0.09, 0.62, 0.09, woodD);
  // 屋顶与椽木
  addRafters(kit, -hw - 0.35, hw + 0.35, 3.2, 2.55, 10, 0.78, '#cfb5a1');
  addRoof(kit, {
    x: 0, y: 3.26, z: 0, w: 6.6, d: 5.8, ridgeLen: 2.2, h: 1.86, lift: 0.62, curve: 1.45,
    color: '#3a4a63', colorLow: '#485a76', ribs: 8, ribAmp: 0.028, thickness: 0.15,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true, ridgeJewel: true
  });
  // 屋顶中央吊灯
  kit.cyl('plain', 0, 2.96, 0, 0.012, 0.012, 0.62, '#352a26', 5);
  kit.cyl('woodDark', 0, 2.64, 0, 0.16, 0.2, 0.06, '#2c2422', 12);
  kit.sphere('lantern', 0, 2.42, 0, 0.26, '#ffe3bd', 1, 0.95, 1);
  kit.cyl('woodDark', 0, 2.18, 0, 0.12, 0.14, 0.04, '#2c2422', 12);
  // 望遠鏡（黄铜镜筒 + 木三脚架，立在西北角朝北远眺对面的樱丘站）
  {
    const tx = -1.5, tz = -1.15, by = 0.41;   // by：石台台面（本地 0.41），家具都坐在台面上
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      kit.cyl('woodDark', tx + Math.cos(a) * 0.16, by + 0.78, tz + Math.sin(a) * 0.16, 0.03, 0.035, 1.1, '#4d3528', 6, Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2);
    }
    kit.cyl('plain', tx, by + 1.36, tz, 0.085, 0.1, 0.82, '#c9a45a', 14, Math.PI / 2 - 0.12, 0, 0);
    kit.cyl('plain', tx, by + 1.42, tz - 0.44, 0.11, 0.11, 0.08, '#e3b45b', 14, Math.PI / 2 - 0.12, 0, 0);
    kit.cyl('woodDark', tx, by + 1.24, tz + 0.12, 0.045, 0.05, 0.34, '#4d3528', 8);
    addCircleCollider(tdW(g, tx, 0.5, tz).x, tdW(g, tx, 0.5, tz).z, 0.24);
  }
  // 野点小几与茶具（亭心，坐在台面上）
  kit.box('wood', -0.6, 0.81, 0.2, 0.9, 0.06, 0.6, '#8a5a3c');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', -0.6 + sx * 0.36, 0.61, 0.2 + sz * 0.22, 0.07, 0.4, 0.07, '#5c4033');
  kit.cyl('plain', -0.8, 0.89, 0.2, 0.07, 0.08, 0.12, '#e8dcc8', 12);
  kit.cyl('plain', -0.5, 0.86, 0.32, 0.04, 0.045, 0.06, '#f2e9db', 10);
  kit.cyl('plain', -0.42, 0.85, 0.08, 0.1, 0.11, 0.03, '#f4ecd8', 12);
  kit.sphere('plain', -0.42, 0.89, 0.08, 0.05, '#f0a0b4');
  addOBBCollider(tdW(g, -0.6, 0.3, 0.2).x, tdW(g, -0.6, 0.3, 0.2).z, 0.46, 0.33, ry);
  kit.build(g);
  const tex = townTextTex('td_pavilion', '見晴台', { w: 384, h: 128, bg: '#33261f', fg: '#f7e2b4', font: 62, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
  addArchPlane(g, tex, 1.7, 0.56, 0, 2.94, hd + 0.12, 0, 0, { glow: 0.22 });
  const lp = tdW(g, 0, 2.42, 0);
  addNightGlow(lp.x, lp.y, lp.z, 3.0, 0.62, '#ffab60');
  addWarmLight(lp.x, lp.y - 0.1, lp.z, 1.4, 12, '#ffb066');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = tdW(g, sx * hw, 0.6, sz * hd);
    addCircleCollider(p.x, p.z, 0.26);
  }
  // 栏杆碰撞（北 / 东 / 西三面围住，只留南面入口）：人物不再从栏杆里穿过，绕行两侧去北面的樱丘站
  {
    const rail = (lx, lz, w2, d2) => { const p = tdW(g, lx, 0.6, lz); addOBBCollider(p.x, p.z, w2, d2, ry); };
    rail(0, -hd, hw + 0.14, 0.08);
    rail(-hw, 0, 0.08, hd + 0.08);
    rail(hw, 0, 0.08, hd + 0.08);
  }
  // 可走面：亭内石台台面（高 0.41）+ 南面两级石阶，站在亭里不再陷进石台
  WALK_DECKS.unshift({ x: x, z: z, hw: 2.65, hd: 2.15, rot: ry, y: gy + 0.41 });
  for (let i = 0; i < 2; i++) {
    const sp = tdW(g, 0, 0.6, hd + 0.55 + i * 0.4);
    WALK_DECKS.unshift({ x: sp.x, z: sp.z, hw: 1.0, hd: 0.22, rot: ry, y: gy + (i === 0 ? 0.42 : 0.29) });
  }
  const ic = tdW(g, 0, 1.15, -0.5);
  const it = tdInteract(g, {
    id: 'pavilion', label: '远眺 · 见晴台', x: ic.x, y: ic.y, z: ic.z, r: 3.2, kind: 'pavilion',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      if (typeof addPetals === 'function') addPetals(1);
      if (typeof boostBirds === 'function') boostBirds(6);
      if (typeof petalBurst === 'function') petalBurst(ic.x, ic.y + 0.6, ic.z - 1, 4, 0.8);
      showToast('见晴台 · 远眺', ['凭栏北望，樱丘站就在对面的山腰上：慢车进站时，车窗里的暖光会一盏盏亮过站台。', '风从山谷那边吹来，带着远处的汽笛、溪声与花香。', '回身南望，古寺的飞檐、朱桥与整座樱花村像一幅摊开的绘卷。'][it.count % 3], 'gold');
    }
  });
  TD.inter.pavilion = it;
  // 亭内长椅（面向北侧对面的樱丘站；靠背离茶席留出空隙，起身点距北栏杆 0.56m，站起时不会被栏杆挤开）
  if (typeof createBench === 'function') {
    const bp = tdW(g, 0.95, 0, -0.25);
    const b = createBench(bp.x, bp.z, ry + Math.PI, { label: '小憩 · 见晴台', y: 6.44 });
    if (b) b.userData.tdPavilion = true;
  }
  registerMapBuilding({ kind: 'pavilion', town: 'sakura', x: x, z: z, w: 5.4, d: 4.4, rot: ry, label: '见晴台' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, 2.85, 2.45, ry, gy + 4.9, gy - 0.5);
}

// =====================================================================
//  樱丘站舍 + 站台 + 铁轨 + 慢车（见晴台正对面的北侧山腰）
//  · 轨道沿樱丘环线（绕村一周的闭合线路，站内段沿 STATION_SITE.tz 东西向直行，全程水平）；
//    站台在轨道南侧，三级木台阶是唯一上站台的口；
//    站舍在站台东南、门朝南面的站前广场；全线轨道走廊都有碰撞，玩家不会走上铁轨。
// =====================================================================
function tdBuildStation() {
  const S = STATION_SITE;
  const PAD = S.h, TZ = S.tz, PX = S.px, PZ = S.pz, PT = PAD + S.pt;   // PT：站台踏面高度

  // ---- 站台（石基木面长台，北缘临轨，南面正对站前广场）----
  {
    const pg = placeArchGroup(PX, PAD, PZ, 0);
    const pk = createKit();
    const wood = '#7a563f', woodD = '#4d3528';
    // 石砌台基（下层略宽，收住木台面）
    pk.box('stone', 0, 0.09, 0, 20.0, 0.18, 2.46, '#b3aa9b');
    pk.box('stone', 0, 0.34, 0, 19.8, 0.36, 2.26, '#c9c1b2');
    // 台面木板（22 条，顶面本地 0.665）
    for (let i = 0; i < 22; i++) pk.box('wood', -9.45 + i * 0.9, 0.62, 0, 0.87, 0.09, 2.1, i % 2 ? '#d9c4a4' : '#cdb591');
    // 木沿梁
    pk.box('woodDark', 0, 0.57, 1.07, 19.8, 0.16, 0.14, woodD);
    pk.box('woodDark', 0, 0.57, -1.07, 19.8, 0.16, 0.14, woodD);
    // 站台边黄线（临轨一侧）
    pk.box('plain', 0, 0.672, -0.86, 19.4, 0.012, 0.1, '#e8c25e');
    // 雨棚柱与横梁（柱脚在站台南缘内侧，站台上留出 1.4m 以上的通行带）
    const postX = [-8.6, -4.3, 4.3, 8.6];   // 中间不立柱：台阶正上方留空，上下站台不被柱脚挡住
    for (const px of postX) {
      pk.box('woodDark', px, 1.96, 0.86, 0.17, 2.6, 0.17, wood);
      pk.box('stone', px, 0.74, 0.86, 0.3, 0.18, 0.3, '#d9d2c4');
      pk.box('woodDark', px, 3.24, 0.86, 0.14, 0.14, 2.0, woodD, 0.2);
    }
    pk.box('woodDark', 0, 3.34, 0.86, 18.6, 0.16, 0.18, woodD);
    pk.box('woodDark', 0, 3.34, -0.5, 18.6, 0.16, 0.18, woodD);
    // 雨棚下的站名牌背板
    pk.box('woodDark', 0, 2.92, 0.3, 2.5, 0.86, 0.08, '#33261f');
    // 吊灯笼
    for (const lx of [-6.4, 0, 6.4]) {
      pk.cyl('plain', lx, 3.14, 0.2, 0.012, 0.012, 0.36, '#352a26', 5);
      pk.sphere('lantern', lx, 2.88, 0.2, 0.17, '#ffe3bd', 0.9, 1.12, 0.9);
      pk.cyl('plain', lx, 3.06, 0.2, 0.08, 0.1, 0.04, '#2c2422', 10);
    }
    // 站台上的行李与邮袋（西端靠南，不挡通道）
    pk.box('wood', -8.0, 0.88, 0.4, 0.66, 0.4, 0.46, '#8a5a3c');
    pk.box('woodDark', -8.0, 1.1, 0.4, 0.7, 0.06, 0.5, '#5c4033');
    pk.box('cloth', -7.2, 0.86, 0.42, 0.5, 0.46, 0.4, '#d9c6a2');
    pk.box('plain', -7.2, 0.94, 0.63, 0.24, 0.18, 0.02, '#b5563f');
    // 南面三级木台阶（4.8m 宽，唯一的上站台口；两侧石砌挡墙收边）
    for (let i = 0; i < 3; i++) {
      const top = 0.50 - i * 0.165, z = 1.06 + 0.17 + i * 0.34;
      pk.box('wood', 0, (top - 0.02) / 2, z, 4.8, top + 0.02, 0.36, i % 2 ? '#c9a87c' : '#b8946c');
      pk.box('woodDark', 0, top - 0.035, z + 0.175, 4.8, 0.07, 0.04, '#6b4a36');
    }
    for (const sx of [-1, 1]) pk.box('stone', sx * 2.55, 0.29, 1.6, 0.3, 0.58, 1.12, '#b3aa9b');
    // 站台东西两端的木栅（端头拦住，不让人从侧面踏空）
    for (const sx of [-1, 1]) {
      pk.box('woodDark', sx * 9.72, 0.98, 0, 0.1, 0.62, 2.0, woodD);
      pk.box('wood', sx * 9.72, 1.12, 0, 0.07, 0.08, 2.0, '#a67c55');
    }
    pk.build(pg);
    // 雨棚屋顶（另起一组，便于用 addRoof 的局部坐标；檐口略收，不压到列车车顶）
    const rg = placeArchGroup(PX, PAD, PZ, 0);
    const rk = createKit();
    addRoof(rk, {
      x: 0, y: 3.42, z: 0.2, w: 19.6, d: 3.6, ridgeLen: 15.6, h: 0.62, lift: 0.22, curve: 1.3,
      color: '#3a4a63', colorLow: '#465772', ribs: 13, ribAmp: 0.022, thickness: 0.1,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: false
    });
    rk.build(rg);
    const tex = makeTextTexture('桜ヶ丘', { w: 512, h: 176, bg: '#f6f0e2', fg: '#332c35', font: 92, horizontal: true, sub: 'SAKURAGAOKA', subFg: '#b1484a' });
    addArchPlane(rg, tex, 2.3, 0.78, 0, 2.9, 0.35, 0, 0, { glow: 0.22 });
    addArchPlane(rg, tex, 2.3, 0.78, 0, 2.9, 0.25, Math.PI, 0, { glow: 0.16 });
    for (const lx of [-6.4, 0, 6.4]) {
      const p = rg.localToWorld(new THREE.Vector3(lx, 2.88, 0.2));
      addNightGlow(p.x, p.y, p.z, 2.4, 0.6, '#ffab60');
    }
    const wl = rg.localToWorld(new THREE.Vector3(0, 2.9, 0.2));
    addWarmLight(wl.x, wl.y, wl.z, 1.35, 14, '#ffb066');
    // 站台上的候车长椅（柱间靠南，面朝铁轨）
    if (typeof createBench === 'function') createBench(PX + 6.6, PZ + 0.42, Math.PI, { label: '小憩 · 站台长椅', y: PAD + 0.70 });
    registerMapBuilding({ kind: 'station', town: 'sakura', x: PX, z: PZ, w: 19.8, d: 2.5, rot: 0, label: '樱丘站' });
    // 雨棚遮挡（檐口以下可被风斜吹进来，檐口以上不穿屋顶）
    if (typeof registerPetalBlocker === 'function') registerPetalBlocker(PX, PZ + 0.2, 9.9, 1.95, 0, PAD + 4.35, PAD + 2.35);

    // 可走面：站台踏面 + 三级台阶（高 → 低）
    WALK_DECKS.unshift({ x: PX, z: PZ, hw: 9.84, hd: 1.05, rot: 0, y: PT });
    WALK_DECKS.unshift({ x: PX, z: PZ + 1.23, hw: 2.4, hd: 0.18, rot: 0, y: PAD + 0.50 });
    WALK_DECKS.unshift({ x: PX, z: PZ + 1.57, hw: 2.4, hd: 0.18, rot: 0, y: PAD + 0.335 });
    WALK_DECKS.unshift({ x: PX, z: PZ + 1.91, hw: 2.4, hd: 0.18, rot: 0, y: PAD + 0.17 });
    // 碰撞：
    //  · 轨道走廊（环线分段 OBB，已在轨道生成处登记：玩家无法走上铁轨 / 钻进列车）
    //  · 站台南缘（台阶处留口）、东西两端、台阶两侧挡墙、雨棚柱
    for (const sx of [-1, 1]) {
      addOBBCollider(PX + sx * 6.15, PZ + 1.08, 3.72, 0.07, 0);
      addOBBCollider(PX + sx * 9.9, PZ, 0.07, 1.12, 0);
      addOBBCollider(PX + sx * 2.55, PZ + 1.6, 0.17, 0.57, 0);
    }
    for (const px of postX) addCircleCollider(PX + px, PZ + 0.86, 0.24);
  }

  // ---- 站舍（站台东南侧，门朝南面的站前广场）----
  {
    const x = S.hx, z = S.hz, ry = 0, gy = PAD - 0.05;
    const g = placeArchGroup(x, gy, z, ry);
    const kit = createKit();
    const wall = '#f3e8d4', wood = '#5a3f33', woodD = '#432d24', glowC = '#ffd699';
    const w = 5.2, d = 3.6, hw = w / 2, hd = d / 2, fY = 0.3, H = 2.5, top = fY + H;
    // 石基与缘侧（门前木廊 0.9m 深，可站立）
    kit.box('stone', 0, 0.16, 0, w + 0.6, 0.32, d + 0.6, '#d7cfc1');
    kit.box('wood', 0, 0.26, hd + 0.52, w + 0.1, 0.08, 0.9, '#e2cdb0');
    kit.box('woodDark', 0, 0.2, hd + 0.98, w + 0.14, 0.1, 0.07, '#a67c55');
    // 墙体
    const zF = hd - 0.07;
    kit.box('plaster', 0, fY + H / 2, -hd + 0.07, w - 0.08, H, 0.14, wall);
    kit.box('plaster', -hw + 0.07, fY + H / 2, 0, 0.14, H, d - 0.1, wall);
    kit.box('plaster', hw - 0.07, fY + H / 2, 0, 0.14, H, d - 0.1, wall);
    kit.box('plaster', -1.75, fY + H / 2, zF, 1.7, H, 0.14, wall);
    kit.box('plaster', 1.75, fY + H / 2, zF, 1.7, H, 0.14, wall);
    kit.box('plaster', 0, fY + 2.14 + (H - 2.14) / 2, zF, 1.84, H - 2.14, 0.14, wall);
    // 木构
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * (hw - 0.03), fY + H / 2, sz * (hd - 0.03), 0.2, H + 0.04, 0.2, wood);
    for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.96, fY + 1.07, zF + 0.05, 0.18, 2.14, 0.18, wood);
    kit.box('woodDark', 0, fY + 0.09, zF + 0.06, w, 0.18, 0.14, wood);
    kit.box('woodDark', 0, top - 0.11, zF + 0.06, w, 0.22, 0.14, woodD);
    kit.box('woodDark', 0, fY + 2.2, zF + 0.08, 2.2, 0.15, 0.18, woodD);
    // 门（左扇暖光，右扇木门）
    kit.box('plain', 0, fY + 1.02, zF + 0.05, 1.78, 2.04, 0.05, '#2e211c');
    kit.box('glow', -0.42, fY + 1.02, zF + 0.08, 0.78, 1.88, 0.05, '#ffd08a');
    kit.box('woodDark', 0.42, fY + 1.02, zF + 0.08, 0.78, 1.88, 0.05, '#7a513a');
    for (const dx of [-0.42, 0.42]) {
      // 竖板条与横档前后错开 5mm（横档在前），避免十字交叉处共面闪烁
      for (let k = -2; k <= 2; k++) kit.box('woodDark', dx + k * 0.15, fY + 1.02, zF + 0.115, 0.045, 1.88, 0.04, '#9a7157');
      kit.box('woodDark', dx, fY + 1.02, zF + 0.12, 0.76, 0.05, 0.04, '#9a7157');
    }
    // 两侧窗（售票 / 候车室）
    for (const sx of [-1, 1]) {
      kit.box('glow', sx * 1.75, fY + 1.42, zF + 0.06, 1.3, 0.98, 0.05, glowC);
      for (let k = -2; k <= 2; k++) kit.box('woodDark', sx * 1.75 + k * 0.26, fY + 1.42, zF + 0.09, 0.05, 1.0, 0.05, '#8f6a52');
      kit.box('woodDark', sx * 1.75, fY + 1.42, zF + 0.095, 1.34, 0.05, 0.05, '#d3b59d');
      kit.box('woodDark', sx * 1.75, fY + 0.92, zF + 0.14, 1.5, 0.1, 0.2, woodD);
    }
    // 门楣时钟与站名牌
    kit.cyl('plain', 0, fY + 2.52, zF + 0.16, 0.26, 0.26, 0.05, '#fbf6ea', 18, Math.PI / 2, 0, 0);
    kit.cyl('plain', 0, fY + 2.52, zF + 0.19, 0.29, 0.29, 0.035, '#b88b50', 18, Math.PI / 2, 0, 0);
    kit.box('plain', 0, fY + 2.6, zF + 0.21, 0.035, 0.16, 0.02, '#2c2422');
    kit.box('plain', 0.07, fY + 2.52, zF + 0.21, 0.14, 0.035, 0.02, '#2c2422');
    // 屋顶
    addRafters(kit, -hw - 0.3, hw + 0.3, top - 0.03, hd + 0.66, 9, 0.62, '#cfb5a1');
    addRoof(kit, {
      x: 0, y: top, z: 0.04, w: w + 1.7, d: d + 1.6, ridgeLen: w * 0.56, h: 1.5, lift: 0.46, curve: 1.44,
      color: '#3a4a63', colorLow: '#485a76', ribs: 7, ribAmp: 0.026, thickness: 0.14,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
    });
    // 檐下灯
    for (const sx of [-1, 1]) {
      kit.cyl('plain', sx * 2.05, top - 0.3, hd + 0.5, 0.012, 0.012, 0.3, '#352a26', 5);
      kit.sphere('lantern', sx * 2.05, top - 0.56, hd + 0.5, 0.16, '#ffe3bd', 0.9, 1.12, 0.9);
    }
    kit.build(g);
    const tex = townTextTex('td_station', '桜ヶ丘駅', { w: 448, h: 144, bg: '#2f2523', fg: '#f6dca6', font: 58, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
    addArchPlane(g, tex, 2.3, 0.74, 0, fY + 2.9, hd + 0.18, 0, 0, { glow: 0.26 });
    for (const sx of [-1, 1]) {
      const p = tdW(g, sx * 2.05, top - 0.56, hd + 0.5);
      addNightGlow(p.x, p.y, p.z, 2.2, 0.56, '#ffab60');
    }
    addOBBCollider(x, z, hw + 0.32, hd + 0.18, ry);
    // 缘侧可站立（高 0.25），人物能走到门前；门内由站舍碰撞挡住
    WALK_DECKS.unshift({ x: x, z: z + hd + 0.52, hw: 2.72, hd: 0.46, rot: 0, y: gy + 0.30 });
    registerMapBuilding({ kind: 'station', town: 'sakura', x: x, z: z, w: w, d: d, rot: ry, label: '站舍' });
    if (typeof registerPetalBlocker === 'function') registerPetalBlocker(x, z, hw + 0.75, hd + 0.8, ry, gy + 4.9, gy - 0.5);
  }

  // ---- 铁轨（樱丘环线：绕村一周的闭合线路，全程水平；沿弧线等距取样，道砟 / 枕木 / 钢轨首尾相接、顺滑对直）----
  {
    const rg = placeArchGroup(0, 0, 0, 0);
    const rk = createKit();
    const H = RAIL_LOOP.y + 0.02, L = railLoopTable().len;
    const step = 1.5, n = Math.round(L / step), ds = L / n;
    for (let i = 0; i < n; i++) {
      const p = railLoopAt((i + 0.5) * ds);
      const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
      // 道砟（略宽于枕木，铺成连续路基）
      rk.box('stone', p.x, H + 0.03, p.z, ds + 0.04, 0.1, 2.7, '#b9b2a6', 0, p.yaw, 0);
      // 枕木
      rk.box('woodDark', p.x, H + 0.11, p.z, 0.26, 0.09, 2.2, '#5c4033', 0, p.yaw, 0);
      // 两根钢轨：沿切线方向首尾搭接；局部 (0, ±0.36) → 世界 (dz·sin, dz·cos)
      for (const dz of [-0.36, 0.36]) rk.box('plain', p.x + dz * sy, H + 0.21, p.z + dz * cy, ds + 0.08, 0.07, 0.075, '#8a8f99', 0, p.yaw, 0);
    }
    // 轨道走廊碰撞：沿环线分段布置 OBB（玩家不会走上铁轨；站台临轨一侧正好被挡住）
    const cn = Math.round(L / 4.0), cd = L / cn;
    for (let i = 0; i < cn; i++) {
      const p = railLoopAt((i + 0.5) * cd);
      addOBBCollider(p.x, p.z, cd / 2 + 0.3, 1.42, p.yaw);
    }
    // 站台北侧（上坡一侧）的矮石挡墙：把站区台地与后坡自然收住
    const wallZ = TZ - 3.0;
    for (let x = -9.6; x <= 23.4; x += 2.0) {
      const y = terrainHeight(x, wallZ);
      rk.box('stone', x, y + 0.42, wallZ, 1.96, 0.86, 0.34, (Math.round(x * 2) % 4 === 0) ? '#b5ad9e' : '#c2baab');
      rk.box('stone', x, y + 0.9, wallZ, 2.04, 0.1, 0.42, '#cfc8ba');
    }
    rk.build(rg);
  }

  // ---- 慢车（两节车厢：外壳有真实门窗洞口，车内木地板 / 长椅 / 吊环 / 驾驶台，停靠时可上车参观、可控制发车）----
  {
    const tg = new THREE.Group();
    tg.name = 'slow-train';
    const tk = createKit();
    const FLOOR = 0.62, HW = 1.15, WT = 0.12;
    const CARS = [-4.65, 4.65];
    const DOORX = [-2.75, 2.75], DOOR_HW = 0.48, DOOR_TOP = 2.02;
    const WINX = [-1.30, 0, 1.30], WIN_HW = 0.58, WIN_Y0 = 1.28, WIN_Y1 = 2.10;
    const ENDWINX = [-3.70, 3.70], ENDWIN_HW = 0.30;
    const cream = '#efe2c8', maroon = '#7a3b34', woodC = '#6b4a36', woodD = '#4d3528', roofC = '#4a4f5a';
    const segs = (a, b, holes) => {
      const out = []; let cur = a;
      const hs = holes.slice().sort((p, q) => p[0] - q[0]);
      for (let i = 0; i < hs.length; i++) {
        const h = hs[i];
        if (h[1] <= cur || h[0] >= b) continue;
        if (h[0] > cur) out.push([cur, Math.min(h[0], b)]);
        cur = Math.max(cur, h[1]);
      }
      if (cur < b) out.push([cur, b]);
      return out;
    };
    const hbox = (part, x0, x1, y0, y1, z, th, color) => {
      if (x1 - x0 > 0.012 && y1 - y0 > 0.012) tk.box(part, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, th, color);
    };
    const zbox = (part, x, y0, y1, z0, z1, th, color) => {
      if (z1 - z0 > 0.012 && y1 - y0 > 0.012) tk.box(part, x, (y0 + y1) / 2, (z0 + z1) / 2, th, y1 - y0, z1 - z0, color);
    };
    const obstacles = [];
    const panels = [];

    for (let ci = 0; ci < CARS.length; ci++) {
      const cx = CARS[ci];
      const x0 = cx - 4.2, x1 = cx + 4.2;

      // ---------- 底架 / 转向架 / 车轮 ----------
      tk.box('plain', cx, 0.34, 0, 8.0, 0.24, 1.86, '#3a3530');
      tk.box('plain', cx, 0.5, 0, 8.3, 0.1, 2.08, '#2f2b2a');
      for (const wx of [-2.9, 2.9]) {
        tk.box('plain', cx + wx, 0.28, 0, 1.66, 0.13, 1.46, '#33302f');
        tk.box('plain', cx + wx, 0.36, 0.99, 1.5, 0.1, 0.1, '#454140');
        tk.box('plain', cx + wx, 0.36, -0.99, 1.5, 0.1, 0.1, '#454140');
        for (const ax of [-0.55, 0.55]) for (const wz of [-0.98, 0.98]) {
          tk.cyl('plain', cx + wx + ax, 0.26, wz, 0.38, 0.38, 0.14, '#2c2a2e', 16, Math.PI / 2, 0, 0);
          tk.cyl('plain', cx + wx + ax, 0.26, wz + Math.sign(wz) * 0.06, 0.13, 0.13, 0.07, '#8a8f99', 10, Math.PI / 2, 0, 0);
        }
        tk.cyl('plain', cx + wx, 0.26, 0, 0.045, 0.045, 1.9, '#3a3634', 8, Math.PI / 2, 0, 0);
      }

      // ---------- 木地板（顶面 FLOOR，可站立；基层 / 面层 / 压条上下各错开几毫米，杜绝共面 z-fighting 闪烁）----------
      tk.box('wood', cx, FLOOR - 0.062, 0, 8.36, 0.1, 2.12, '#a47b55');          // 基层：顶面 FLOOR - 0.012
      tk.box('plain', cx, FLOOR - 0.006, 0, 8.36, 0.012, 2.02, '#c59b70');       // 面层：顶面 FLOOR
      for (let i = 0; i < 9; i++) tk.box('plain', cx - 3.6 + i * 0.9, FLOOR + 0.004, 0, 0.028, 0.005, 2.0, '#a67c55'); // 压条：底面 FLOOR + 0.0015

      // ---------- 侧墙（按门窗洞口切分）----------
      for (const sz of [-1, 1]) {
        const zc = sz * (HW - WT / 2);
        const doorHoles = DOORX.map(dx => [cx + dx - DOOR_HW, cx + dx + DOOR_HW]);
        const winHoles = WINX.map(wx => [cx + wx - WIN_HW, cx + wx + WIN_HW]).concat(ENDWINX.map(wx => [cx + wx - ENDWIN_HW, cx + wx + ENDWIN_HW]));
        for (const s of segs(x0, x1, doorHoles)) hbox('plain', s[0], s[1], 0.40, 1.12, zc, WT, cream);
        for (const s of segs(x0, x1, doorHoles)) hbox('plain', s[0], s[1], 1.12, 1.20, zc, WT, maroon);
        for (const s of segs(x0, x1, winHoles.concat(doorHoles))) hbox('plain', s[0], s[1], 1.20, 2.10, zc, WT, cream);
        hbox('plain', x0, x1, 2.10, 2.44, zc, WT, cream);
        hbox('plain', x0, x1, 2.44, 2.50, zc, WT, maroon);
        // 门楣（门洞上沿 2.02 与上墙带 2.10 之间补 10cm 墙板；门扇顶 2.01 略压住，不留缝）
        for (const dx of DOORX) tk.box('plain', cx + dx, 2.05, zc, DOOR_HW * 2 - 0.004, 0.10, WT, cream);
        // 腰线 / 窗台线细饰条
        for (const yy of [1.115, 1.205]) tk.box('plain', cx, yy, sz * (HW + 0.012), 8.4, 0.035, 0.03, '#5a2f2a');
        // 窗框 + 窗台
        for (let wi = 0; wi < WINX.length + ENDWINX.length; wi++) {
          const wx = wi < WINX.length ? WINX[wi] : ENDWINX[wi - WINX.length];
          const half = wi < WINX.length ? WIN_HW : ENDWIN_HW;
          const fx = cx + wx, fy = (WIN_Y0 + WIN_Y1) / 2, fh = WIN_Y1 - WIN_Y0;
          tk.box('woodDark', fx, WIN_Y0 - 0.035, sz * (HW + 0.006), half * 2 + 0.16, 0.075, 0.06, woodD);
          tk.box('woodDark', fx, WIN_Y1 + 0.035, sz * (HW + 0.006), half * 2 + 0.16, 0.075, 0.06, woodD);
          tk.box('woodDark', fx - half - 0.035, fy, sz * (HW + 0.006), 0.075, fh + 0.14, 0.06, woodD);
          tk.box('woodDark', fx + half + 0.035, fy, sz * (HW + 0.006), 0.075, fh + 0.14, 0.06, woodD);
          tk.box('woodDark', fx, fy, sz * (HW - 0.005), 0.035, fh, 0.05, woodC);
          tk.box('wood', fx, WIN_Y0 - 0.06, sz * (HW - WT - 0.02), half * 2 + 0.16, 0.04, 0.08, '#8a6248');
        }
        // 玻璃（透明，可看见车内；下沿多出 4cm 盖住窗台洞口）
        tk.box('glass', cx, (WIN_Y0 + WIN_Y1) / 2 - 0.04, sz * (HW - 0.07), 8.3, WIN_Y1 - WIN_Y0 + 0.08, 0.016, '#d9edf2');
        // 内侧上带饰板（窗顶以上；比墙内表面再缩进 6mm，杜绝共面闪烁）
        tk.box('plain', cx, 2.16, sz * (HW - WT - 0.018), 8.36, 0.12, 0.024, '#f3e8d2');
      }

      // ---------- 非站台侧（-z）固定车门（两扇闭合）----------
      for (const dx of DOORX) for (const side of [-1, 1]) {
        const lx = cx + dx + side * 0.24;
        tk.box('plain', lx, 1.32, -(HW + 0.025), 0.47, 1.38, 0.04, '#8a5a3f');
        tk.box('plain', lx, 0.86, -(HW + 0.05), 0.37, 0.42, 0.02, cream);
        tk.box('plain', lx, 1.94, -(HW + 0.05), 0.37, 0.14, 0.02, cream);
        tk.box('glass', lx, 1.58, -(HW + 0.03), 0.3, 0.58, 0.02, '#d9edf2');
        tk.box('plain', lx, 1.1, -(HW + 0.055), 0.05, 0.05, 0.03, '#d9b25e');
      }
      // ---------- 站台侧（+z）滑动车门：每扇门两片门叶，停靠时向两侧滑开 ----------
      for (let di = 0; di < DOORX.length; di++) for (const side of [-1, 1]) {
        const pk = createKit();
        pk.box('plain', 0, 0, 0, 0.47, 1.38, 0.04, '#8a5a3f');
        pk.box('plain', 0, -0.46, 0.022, 0.37, 0.42, 0.02, cream);
        pk.box('plain', 0, 0.62, 0.022, 0.37, 0.14, 0.02, cream);
        pk.box('glass', 0, 0.26, 0.012, 0.3, 0.58, 0.02, '#d9edf2');
        pk.box('plain', 0, -0.22, 0.032, 0.05, 0.05, 0.03, '#d9b25e');
        const pg = new THREE.Group();
        pk.build(pg);
        const baseX = cx + DOORX[di] + side * 0.24;
        pg.position.set(baseX, 1.32, HW + 0.025);
        tg.add(pg);
        panels.push({ g: pg, baseX: baseX, side: side });
      }

      // ---------- 端墙 ----------
      const innerSign = ci === 0 ? 1 : -1;           // 后车贯通道在东端（+x），前车在西端（-x）
      {
        const xe = cx + innerSign * (4.2 - WT / 2 + 0.012);
        zbox('plain', xe, 0.40, FLOOR - 0.008, -HW, HW, WT, cream);
        // 端墙按腰线色带分段（cream / maroon / cream 上下相接不重叠），杜绝同面叠色闪烁
        zbox('plain', xe, FLOOR, 1.14, -HW, -0.50, WT, cream);
        zbox('plain', xe, 1.30, 2.10, -HW, -0.50, WT, cream);
        zbox('plain', xe, FLOOR, 1.14, 0.50, HW, WT, cream);
        zbox('plain', xe, 1.30, 2.10, 0.50, HW, WT, cream);
        zbox('plain', xe, 1.14, 1.30, -HW, -0.50, WT, maroon);
        zbox('plain', xe, 1.14, 1.30, 0.50, HW, WT, maroon);
        zbox('plain', xe, 2.10, 2.50, -HW, HW, WT, cream);
        // 贯通道门框
        for (const zz of [-0.54, 0.54]) tk.box('woodDark', xe, 1.36, zz, WT + 0.05, 1.48, 0.08, woodD);
        tk.box('woodDark', xe, 2.12, 0, WT + 0.05, 0.1, 1.16, woodD);
      }
      if (ci === 0) {
        // 车尾端（西端）：封闭端墙 + 小窗 + 尾灯
        const xe = cx - (4.2 - WT / 2 + 0.012);
        zbox('plain', xe, 0.40, 1.14, -HW, HW, WT, cream);
        zbox('plain', xe, 1.14, 1.30, -HW, HW, WT, maroon);
        zbox('plain', xe, 1.30, 1.36, -HW, HW, WT, cream);
        zbox('plain', xe, 1.36, 1.90, -HW, -0.5, WT, cream);
        zbox('plain', xe, 1.36, 1.90, 0.5, HW, WT, cream);
        zbox('plain', xe, 1.90, 2.50, -HW, HW, WT, cream);
        tk.box('glass', xe - 0.02, 1.63, 0, 0.016, 0.54, 1.0, '#d9edf2');
        for (const zz of [-0.54, 0.54]) tk.box('woodDark', xe - 0.04, 1.63, zz, 0.05, 0.62, 0.08, woodD);
        tk.box('woodDark', xe - 0.04, 1.31, 0, 0.05, 0.07, 1.16, woodD);
        tk.box('woodDark', xe - 0.04, 1.95, 0, 0.05, 0.07, 1.16, woodD);
        for (const zz of [-0.76, 0.76]) tk.sphere('plain', xe - 0.06, 0.98, zz, 0.085, '#d9534f', 0.5, 1, 1);
        tk.box('plain', xe - 0.1, 0.36, 0, 0.2, 0.2, 0.46, '#2b292c');
      } else {
        // 车头端（东端）：驾驶室风挡（两片玻璃 + 中柱）+ 头灯 + 目的地牌
        const xe = cx + (4.2 - WT / 2 + 0.012);
        zbox('plain', xe, 0.40, 1.14, -HW, HW, WT, cream);
        zbox('plain', xe, 1.14, 1.30, -HW, HW, WT, maroon);
        zbox('plain', xe, 1.30, 1.34, -HW, HW, WT, cream);
        zbox('plain', xe, 1.34, 2.04, -HW, -0.86, WT, cream);
        zbox('plain', xe, 1.34, 2.04, 0.86, HW, WT, cream);
        zbox('plain', xe, 1.34, 2.04, -0.035, 0.035, WT, woodD);
        zbox('plain', xe, 2.04, 2.50, -HW, HW, WT, cream);
        tk.box('glass', xe + 0.025, 1.69, 0, 0.016, 0.7, 1.72, '#d9edf2');
        tk.box('woodDark', xe + 0.04, 1.32, 0, 0.06, 0.07, 1.8, woodD);
        tk.box('woodDark', xe + 0.04, 2.06, 0, 0.06, 0.07, 1.8, woodD);
        for (const zz of [-0.88, 0.88]) tk.box('woodDark', xe + 0.04, 1.69, zz, 0.06, 0.78, 0.08, woodD);
        // 雨刷
        tk.box('plain', xe + 0.06, 1.6, 0.32, 0.02, 0.5, 0.025, '#2b292c', 0, 0, 0.5);
        tk.box('plain', xe + 0.06, 1.6, -0.3, 0.02, 0.5, 0.025, '#2b292c', 0, 0, -0.35);
        // 头灯 / 标志灯 / 车钩
        tk.sphere('lantern', xe + 0.1, 1.0, 0, 0.17, '#fff0c8', 0.6, 1, 1);
        for (const zz of [-0.8, 0.8]) tk.sphere('plain', xe + 0.08, 0.84, zz, 0.07, '#ffe9b8', 0.6, 1, 1);
        tk.box('plain', xe + 0.1, 0.36, 0, 0.22, 0.2, 0.46, '#2b292c');
        tk.box('plain', xe + 0.04, 0.62, 0, 0.1, 0.14, 2.1, '#3a3530');
      }

      // ---------- 车顶 / 天花 / 灯带 ----------
      tk.box('plain', cx, 2.64, 0, 8.56, 0.28, 2.4, roofC);
      tk.box('plain', cx, 2.82, 0, 8.2, 0.1, 2.1, '#565b66');
      tk.box('plain', cx, 2.88, 0, 7.4, 0.05, 1.7, '#5d626d');
      for (const vx of [-2.4, 2.4]) tk.cyl('plain', cx + vx, 2.95, 0, 0.15, 0.19, 0.12, '#3f444f', 10);
      for (const ex of [-4.2, 4.2]) tk.box('plain', cx + ex, 2.64, 0, 0.2, 0.26, 2.3, '#424752');
      tk.box('plain', cx, 2.25, 0, 8.36, 0.06, 2.0, '#f3e8d2');   // 天花：比墙内表面窄 3cm，侧面不与墙内表面共面
      for (const lx of [-1.9, 1.9]) tk.box('glow', cx + lx, 2.2, 0, 1.7, 0.035, 0.16, '#fff0cf');

      // ---------- 吊环与扶手杆 ----------
      for (const rz of [-0.28, 0.28]) {
        tk.cyl('plain', cx, 2.1, rz, 0.013, 0.013, 5.6, '#c9a24e', 6, 0, 0, Math.PI / 2);
        for (let k = -3; k <= 3; k++) {
          const sx = cx + k * 0.78;
          tk.box('plain', sx, 2.0, rz, 0.028, 0.18, 0.012, '#f2e6cf');
          tk.torus('plain', sx, 1.87, rz, 0.055, 0.012, '#e8dcc4', 0, Math.PI / 2, 0);
        }
      }
      for (const dx of DOORX) for (const px of [cx + dx - 0.62, cx + dx + 0.62]) for (const pz of [-0.5, 0.5]) {
        if (ci === 1 && pz === -0.5 && dx === DOORX[1]) continue; // 前车靠驾驶台一侧的门柱让开主控台
        tk.cyl('plain', px, 1.42, pz, 0.021, 0.021, 1.6, '#c9a24e', 8);
      }

      // ---------- 长椅（左通长 / 右侧门间）----------
      const bench = (xa, xb, zc, facing) => {
        const len = xb - xa, mx = (xa + xb) / 2;
        tk.box('woodDark', mx, 0.786, zc, len, 0.32, 0.46, '#5a3d2e');
        tk.box('cloth', mx, 0.985, zc, len - 0.04, 0.11, 0.48, '#a8434a');
        for (let sx = xa + 0.55; sx < xb - 0.2; sx += 0.55) tk.box('plain', sx, 1.043, zc, 0.02, 0.012, 0.46, '#7a2e35');
        const bz = zc - facing * 0.235;
        // 靠背压低到座面以上 0.35m（顶木 1.39）：落座时视线（眼高 1.78）越过靠背，正对车窗 1.28..2.10 的大半
        tk.box('cloth', mx, 1.19, bz, len, 0.30, 0.09, '#8f3a42');
        tk.box('wood', mx, 1.365, bz, len, 0.05, 0.11, '#5a3d2e');
        tk.box('woodDark', mx, 0.63, zc, len, 0.03, 0.48, '#3f2c22');
        for (let sx = xa + 0.55; sx < xb - 0.2; sx += 0.55) tk.box('plain', sx, 1.19, bz + facing * 0.05, 0.02, 0.28, 0.012, '#6e2c33');
      };
      // 左侧通长椅：前车在驾驶室后收住，给司机凳与主控台让出位置
      const leftEnd = ci === 1 ? cx + 2.35 : cx + 3.95;
      bench(cx - 3.95, leftEnd, -0.79, 1);
      bench(cx - 2.11, cx + 2.11, 0.79, -1);
      obstacles.push({ x0: cx - 3.95, x1: leftEnd, z0: -1.05, z1: -0.52 });
      obstacles.push({ x0: cx - 2.11, x1: cx + 2.11, z0: 0.52, z1: 1.05 });
      // 门边行李
      tk.box('wood', cx + 3.6, 0.826, 0.78, 0.5, 0.4, 0.36, '#8a5a3c');
      tk.box('plain', cx + 3.6, 0.9, 0.97, 0.2, 0.16, 0.02, '#b5563f');
      tk.box('cloth', cx - 3.6, 0.826, 0.78, 0.46, 0.4, 0.38, '#d9c6a2');
      obstacles.push({ x0: cx + 3.33, x1: cx + 3.87, z0: 0.58, z1: 1.0 });
      obstacles.push({ x0: cx - 3.85, x1: cx - 3.35, z0: 0.57, z1: 1.0 });
    }

    // ---------- 车厢贯通道（风挡 + 渡板；渡板面层顶面比车厢地板低 3mm，避免与两端车厢地板共面闪烁）----------
    tk.box('plain', 0, FLOOR - 0.065, 0, 1.24, 0.1, 1.0, '#4a4038');             // 基层：顶面 FLOOR - 0.015
    tk.box('plain', 0, FLOOR - 0.013, 0, 1.24, 0.02, 0.94, '#6e5c4c');           // 面层：顶面 FLOOR - 0.003
    for (const sz of [-1, 1]) {
      tk.box('cloth', 0, 1.44, sz * 0.56, 1.1, 1.66, 0.06, '#3c3a40');
      for (let k = -2; k <= 2; k++) tk.box('plain', k * 0.26, 1.44, sz * 0.6, 0.05, 1.7, 0.05, '#57535c');
    }
    tk.box('cloth', 0, 2.2, 0, 1.1, 0.06, 1.1, '#3c3a40');
    for (let k = -2; k <= 2; k++) tk.box('plain', k * 0.26, 2.24, 0, 0.05, 0.05, 1.14, '#57535c');

    // ---------- 驾驶室（前车东端）----------
    {
      // 仪表台（前窗下整条深色台面）
      tk.box('plain', 8.54, 1.05, -0.35, 0.2, 0.22, 1.3, '#3d3a40');
      tk.box('plain', 8.54, 1.17, -0.35, 0.24, 0.03, 1.32, '#6d6870');
      // 司机侧操纵台
      tk.box('plain', 8.2, 0.905, -0.62, 0.64, 0.56, 0.74, '#4b474d');
      tk.box('plain', 8.18, 1.19, -0.62, 0.6, 0.045, 0.78, '#6f6a73');
      tk.box('plain', 8.18, 1.215, -0.62, 0.56, 0.012, 0.74, '#8a5a3c');
      // 仪表屏（速度表 + 制动表 + 发车指示灯）
      tk.box('plain', 8.12, 1.42, -0.3, 0.06, 0.44, 0.68, '#33313a');
      tk.cyl('plain', 8.085, 1.42, -0.45, 0.1, 0.1, 0.04, '#f4ecd8', 18, 0, 0, Math.PI / 2);
      tk.cyl('plain', 8.1, 1.42, -0.45, 0.113, 0.113, 0.028, '#b88b50', 18, 0, 0, Math.PI / 2);
      tk.cyl('plain', 8.085, 1.42, -0.2, 0.068, 0.068, 0.04, '#f4ecd8', 16, 0, 0, Math.PI / 2);
      tk.cyl('plain', 8.1, 1.42, -0.2, 0.081, 0.081, 0.028, '#b88b50', 16, 0, 0, Math.PI / 2);
      // 主控器底座 / 制动阀
      tk.cyl('plain', 8.2, 1.22, -0.82, 0.09, 0.105, 0.07, '#26252a', 14);
      tk.cyl('plain', 8.2, 1.22, -0.5, 0.062, 0.072, 0.07, '#26252a', 12);
      tk.cyl('plain', 8.2, 1.3, -0.5, 0.016, 0.016, 0.14, '#b8b2a6', 6, 0.3, 0, 0);
      tk.sphere('plain', 8.18, 1.37, -0.5, 0.032, '#d9b25e', 1, 1, 1);
      // 司机凳
      tk.cyl('woodDark', 7.46, 0.906, -0.6, 0.035, 0.045, 0.56, '#4d3528', 8);
      tk.box('wood', 7.46, 1.2, -0.6, 0.44, 0.07, 0.44, '#7a563f');
      tk.box('cloth', 7.46, 1.245, -0.6, 0.4, 0.04, 0.4, '#8f3a42');
      tk.box('wood', 7.24, 1.46, -0.6, 0.06, 0.44, 0.42, '#6b4a36');
      tk.box('cloth', 7.275, 1.44, -0.6, 0.03, 0.36, 0.36, '#8f3a42');
      tk.box('glow', 8.0, 2.2, -0.4, 0.36, 0.03, 0.36, '#fff0cf');
      obstacles.push({ x0: 7.96, x1: 8.6, z0: -1.05, z1: -0.26 });
      obstacles.push({ x0: 7.2, x1: 7.72, z0: -0.86, z1: -0.34 });
      obstacles.push({ x0: 8.42, x1: 8.7, z0: -1.05, z1: 0.32 });
    }

    tk.build(tg);

    // 主控台侧面小铭牌（面向过道来向，上车就能看到）
    {
      const plateTex = makeTextTexture('主控', { w: 160, h: 96, bg: '#2f2b30', fg: '#f0d9a0', font: 46, border: '#b88b50', borderW: 5 });
      addArchPlane(tg, plateTex, 0.26, 0.16, 7.876, 0.98, -0.62, -Math.PI / 2, 0, { glow: 0.16 });
    }

    // ---------- 车头目的地牌 / 车头灯光晕 ----------
    const destTex = makeTextTexture('春野', { w: 384, h: 112, bg: '#2f2523', fg: '#f6dca6', font: 62, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
    addArchPlane(tg, destTex, 1.2, 0.34, 8.86, 2.24, 0, Math.PI / 2, 0, { glow: 0.3 });
    addArchPlane(tg, destTex, 1.2, 0.34, -8.86, 2.24, 0, -Math.PI / 2, 0, { glow: 0.24 });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: srgb('#ffe7b0'), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set(9.2, 1.05, 0); sp.scale.set(3.2, 3.2, 1); tg.add(sp);

    // ---------- 车内暖光（跟随车厢的两盏小灯）----------
    for (const lx of [-4.65, 4.65]) {
      const pl = new THREE.PointLight(srgb('#ffd9a0'), 0.75, 6.5, 1.6);
      pl.position.set(lx, 2.02, 0); tg.add(pl);
    }

    // ---------- 动态小件：主控手柄 / 速度表指针 / 发车指示灯 ----------
    const leverGrp = new THREE.Group();
    leverGrp.position.set(8.2, 1.24, -0.82);
    {
      const lk = createKit();
      lk.cyl('plain', 0, 0.13, 0, 0.024, 0.032, 0.3, '#c9c4ba', 8);
      lk.sphere('plain', 0, 0.31, 0, 0.052, '#b23a32', 1, 1, 1);
      lk.cyl('plain', 0, 0.025, 0, 0.05, 0.06, 0.05, '#8a8680', 10);
      lk.box('plain', 0, 0.02, 0, 0.07, 0.04, 0.2, '#6f6a73');
      lk.build(leverGrp);
      tg.add(leverGrp);
    }
    const needleGrp = new THREE.Group();
    needleGrp.position.set(8.052, 1.42, -0.45);
    {
      const nk = createKit();
      nk.box('plain', 0, 0.04, 0, 0.012, 0.085, 0.012, '#b23a32');
      nk.build(needleGrp);
      tg.add(needleGrp);
    }
    const lampMat = new THREE.MeshBasicMaterial({ color: srgb('#e8b84a') });
    const lampMesh = new THREE.Mesh(GEO.sphere, lampMat);
    lampMesh.scale.set(0.034, 0.034, 0.034);
    lampMesh.position.set(8.076, 1.52, -0.03);
    tg.add(lampMesh);

    // 初始位置：停在站台西侧的进站途中（约 51m 外），开局片刻后沿环线缓缓驶入樱丘站
    const lp0 = railLoopAt(-trainLapInfo().dArr);
    tg.position.set(lp0.x, RAIL_LOOP.y + 0.405, lp0.z);
    tg.rotation.set(0, lp0.yaw, 0);
    scene.add(tg);
    TD.train = {
      group: tg, state: 'wait', t: 4, s: -trainLapInfo().dArr, prevS: -trainLapInfo().dArr,
      x: lp0.x, z: lp0.z, yaw: lp0.yaw, prevX: lp0.x, vel: 0, tilt: 0,
      arrivedOnce: false, doors: 0, doorsPrev: -1, pending: false, departT: 0, hold: false,
      autoT: 0, callEarly: false, panels: panels, obstacles: obstacles,
      lever: leverGrp, leverKick: 0, needle: needleGrp, lampMat: lampMat, lampMesh: lampMesh,
      doorIts: [], seatIts: [], cabIt: null, bellIt: null, holdIt: null, sigMat: null
    };
  }

  // ---- 站前广场：石灯一对 + 从见晴台后侧下来的石板小径 ----
  {
    if (typeof createStoneLantern === 'function') {
      createStoneLantern(1.6, -88.9, { s: 0.92 });
      createStoneLantern(9.4, -88.9, { s: 0.92 });
    }
    const pts = [[9.0, -81.7], [9.35, -83.1], [9.2, -84.6], [8.7, -86.0], [7.9, -87.4], [6.9, -88.6]];
    for (let i = 0; i < pts.length; i++) {
      const sx = pts[i][0], sz = pts[i][1];
      tdStonePath(sx, sz, 1.25, 0.8, 0.2 * Math.sin(i * 1.7 + 0.6), terrainHeight(sx, sz) + 0.015, i % 2 ? '#d9d2c4' : '#cfc7b8');
    }
    // 发车信号所：木柱 + 柱顶三色信号灯 + 铜钟（拉绳）+ 待避木牌（站台南缘西侧，不挡台阶口与临轨通道）
    {
      const sx0 = PX - 3.25, sz0 = PZ + 0.74, sy0 = PAD + 0.665;
      const sg = placeArchGroup(sx0, sy0, sz0, 0);
      const sk = createKit();
      sk.box('stone', 0, 0.05, 0, 0.44, 0.1, 0.44, '#cfc7b8');
      sk.box('woodDark', 0, 1.02, 0, 0.17, 1.9, 0.17, '#4d3528');
      // 横担（伸向 +x 挂铜钟）
      sk.box('wood', 0.12, 1.86, 0.02, 0.66, 0.07, 0.16, '#6b4a36');
      // 柱顶信号灯箱：深色灯箱 + 小檐 + 朝北（站台临轨一侧）的圆形灯面
      sk.box('woodDark', 0, 2.12, -0.02, 0.26, 0.36, 0.22, '#2b211c');
      sk.box('woodDark', 0, 2.33, -0.02, 0.34, 0.05, 0.3, '#33261f');
      sk.cyl('plain', 0, 2.12, -0.132, 0.155, 0.155, 0.024, '#1c1614', 18, 0, 0, Math.PI / 2);
      sk.box('plain', 0, 1.93, -0.02, 0.3, 0.05, 0.26, '#3a2c24');
      // 铜钟与拉绳（挂在横担外端）
      sk.cyl('plain', 0.32, 1.82, 0.02, 0.012, 0.012, 0.1, '#352a26', 5);
      sk.sphere('lantern', 0.32, 1.68, 0.02, 0.115, '#d9a84e', 1, 1.08, 1);
      sk.cyl('plain', 0.32, 1.56, 0.02, 0.075, 0.105, 0.04, '#b98a3e', 10);
      sk.cyl('plain', 0.32, 1.54, 0.02, 0.018, 0.018, 0.05, '#7a5a2a', 6);
      sk.cyl('plain', 0.32, 1.24, 0.02, 0.008, 0.008, 0.56, '#e8d9b8', 5);
      sk.cyl('wood', 0.32, 0.94, 0.02, 0.022, 0.026, 0.14, '#8a5a3c', 6);
      // 待避牌挂臂
      sk.box('woodDark', -0.3, 1.62, 0.04, 0.34, 0.05, 0.05, '#4d3528');
      sk.cyl('plain', -0.42, 1.57, 0.04, 0.008, 0.008, 0.08, '#e8d9b8', 5);
      sk.build(sg);
      const lampMat = new THREE.MeshBasicMaterial({ color: srgb('#e8b84a') });
      const lamp = new THREE.Mesh(GEO.sphere, lampMat);
      lamp.scale.set(0.135, 0.135, 0.07); lamp.position.set(sx0, sy0 + 2.12, sz0 - 0.158);
      scene.add(lamp);
      TD.sigGroup = sg; TD.sigLampMat = lampMat;
      addCircleCollider(sx0, sz0, 0.22);
      // 待避牌（小木牌，两面都有字）
      const hg = placeArchGroup(PX - 3.55, PAD + 0.665 + 1.3, PZ + 0.8, 0);
      const hk = createKit();
      hk.box('wood', 0, 0, 0, 0.28, 0.38, 0.03, '#7a563f');
      hk.box('plain', 0, 0, 0.018, 0.22, 0.32, 0.012, '#f0e2c4');
      hk.build(hg);
      const htex = makeTextTexture('待避', { w: 128, h: 192, bg: '#f0e2c4', fg: '#5a2f2a', font: 46, border: '#8a5a3c', borderW: 5 });
      addArchPlane(hg, htex, 0.2, 0.3, 0, 0, 0.03, 0, 0, { glow: 0.12 });
      addArchPlane(hg, htex, 0.2, 0.3, 0, 0, -0.03, Math.PI, 0, { glow: 0.12 });
      TD.holdGroup = hg;
    }
  }

  // 站台交互点（候车说明；发车钟 / 待避牌 / 车门 / 车厢长椅 / 驾驶台在 tdBuildTrainInteract 里登记）
  const it = tdInteract(null, {
    id: 'platform', label: '候车 · 樱丘站台', x: PX + 0.4, y: PAD + 1.5, z: PZ + 0.45, r: 2.8, kind: 'station',
    use: () => {
      if (it.cool > 0) return; it.cool = 1.2; it.count = (it.count || 0) + 1;
      const st = TD.train ? TD.train.state : 'wait';
      if (st === 'dwell') {
        showToast('慢车已到站', '车门已经打开：走到车门旁按 E 上车参观，车厢里有长椅、吊环与驾驶台；想让它多等一会儿，就挂上站台西侧发车信号所旁的「待避」牌。', 'blue');
      } else if (st === 'arrive') {
        showToast('慢车进站中', '慢车正在缓缓靠站，等它停稳、车门打开后再上车。', 'blue');
      } else {
        const lines = [
          '木牌上写着时刻表：慢车走的是环村线——出站后向东绕过东丘、南野、西林，再回到樱丘站，一圈大约一分多钟，停站后再发下一班。站台西侧的发车信号所挂着铜钟与「待避」牌——摇铃可叫慢车提前进站，列车停靠时敲钟可以发车。',
          '站台边的木椅被晒得暖烘烘的，风里飘着樱瓣和一点点铁轨的味道。',
          '远处传来「哐当、哐当」的声音——慢车快进站了，站在黄线后面等一等吧。',
          '站台正对着见晴台，从亭子里望过来，连车窗里的暖光都看得清。',
        ];
        showToast('樱丘站台 · 候车', lines[it.count % lines.length], 'blue');
      }
    }
  });
  TD.inter.platform = it;
  tdBuildTrainInteract();
}

// =====================================================================
//  季节风物（夏：盆踊橹 / 川床 / 七夕竹饰；冬：雪灯笼）
// =====================================================================
function tdBuildSeasonal() {
  // ---- 盆踊橹（南町新街西侧）----
  {
    const x = -9.9, z = 48.4, gy = terrainHeight(x, z) - 0.04;
    const g = placeArchGroup(x, gy, z, 0.18);
    const kit = createKit();
    const wood = '#6b4a36', woodD = '#4d3528';
    kit.box('stone', 0, 0.12, 0, 3.0, 0.24, 3.0, '#d7cfc1');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 1.15, 2.2, sz * 1.15, 0.2, 4.1, 0.2, wood);
    for (const y of [1.2, 2.2, 3.2, 4.2]) {
      for (const sz of [-1, 1]) kit.box('wood', 0, y, sz * 1.15, 2.5, 0.12, 0.14, y > 3 ? woodD : wood);
      for (const sx of [-1, 1]) kit.box('wood', sx * 1.15, y, 0, 0.14, 0.12, 2.5, y > 3 ? woodD : wood);
    }
    // 斜撑
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.8, 1.7, sz * 1.15, 0.09, 1.9, 0.09, woodD, 0, 0, sx * 0.5);
    // 平台与栏杆
    kit.box('wood', 0, 2.34, 0, 3.1, 0.12, 3.1, '#c9a87c');
    for (const s of [-1, 1]) {
      kit.box('woodDark', 0, 2.86, s * 1.5, 3.0, 0.08, 0.09, woodD);
      kit.box('woodDark', s * 1.5, 2.86, 0, 0.09, 0.08, 3.0, woodD);
      for (const k of [-1.1, -0.37, 0.37, 1.1]) {
        kit.box('woodDark', k, 2.66, s * 1.5, 0.08, 0.56, 0.08, woodD);
        kit.box('woodDark', s * 1.5, 2.66, k, 0.08, 0.56, 0.08, woodD);
      }
    }
    // 太鼓
    kit.cyl('wood', 0, 3.08, 0, 0.46, 0.46, 0.62, '#b05a3a', 16, Math.PI / 2, 0, 0);
    kit.cyl('plain', 0, 3.08, 0.32, 0.44, 0.44, 0.04, '#f2e3c4', 16, Math.PI / 2, 0, 0);
    kit.cyl('plain', 0, 3.08, -0.32, 0.44, 0.44, 0.04, '#f2e3c4', 16, Math.PI / 2, 0, 0);
    for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.56, 2.78, 0, 0.1, 0.84, 0.1, woodD);
    // 顶棚与灯笼串
    addRoof(kit, {
      x: 0, y: 4.42, z: 0, w: 3.4, d: 3.4, ridgeLen: 0, h: 0.9, lift: 0.3, curve: 1.3,
      color: '#3a4a63', colorLow: '#485a76', ribs: 5, ribAmp: 0.02, thickness: 0.1,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
    });
    const lanC = ['#ff8a5c', '#ffd27a', '#f6a9bd', '#9fd2ff'];
    for (let k = 0; k < 4; k++) {
      const sx = k < 2 ? -1 : 1, sz = k % 2 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const t = (i + 1) / 4;
        const lx = lerp(sx * 1.15, sx * 1.95, t), lz = lerp(sz * 1.15, sz * 1.95, t);
        const ly = 4.3 - t * 0.5;
        kit.cyl('plain', lx, ly + 0.16, lz, 0.01, 0.01, 0.2, '#352a26', 4);
        kit.sphere('lantern', lx, ly - 0.04, lz, 0.15, '#ffe3bd', 0.9, 1.15, 0.9, 0);
        kit.box('plain', lx, ly + 0.1, lz, 0.12, 0.04, 0.12, lanC[(k + i) % 4]);
      }
    }
    kit.build(g);
    addCircleCollider(x, z, 1.75);
    TD.seasonLights.summer.push(addWarmLight(x, gy + 3.2, z, 1.2, 12, '#ffb066'));
    TD.season.summer.push(g);
  }

  // ---- 川床（溪北岸 · 夏日纳凉床）----
  {
    const x = 20.6, z = -5.3, gy = 0.2;
    const g = placeArchGroup(x, gy, z, -0.06);
    const kit = createKit();
    const wood = '#8a6247', woodD = '#5c4033';
    // 平台与支脚
    for (let i = 0; i < 12; i++) kit.box('wood', -2.55 + i * 0.46, 0.06, 0, 0.44, 0.09, 2.7, i % 2 ? '#c9a87c' : '#bb9470');
    for (const sx of [-2.2, 0, 2.2]) for (const sz of [-1.1, 1.1]) kit.cyl('woodDark', sx, -0.45, sz, 0.1, 0.12, 1.2, woodD, 8);
    // 朱红毛毡长凳与座布団
    for (const sz of [-0.6, 0.5]) {
      kit.box('cloth', 0, 0.36, sz, 4.4, 0.09, 0.62, '#c8553f');
      kit.box('woodDark', 0, 0.2, sz, 4.5, 0.12, 0.7, woodD);
      for (const sx of [-1.8, 0, 1.8]) kit.box('woodDark', sx, 0.05, sz, 0.16, 0.3, 0.5, woodD);
      for (let k = 0; k < 5; k++) kit.box('cloth', -1.72 + k * 0.86, 0.44, sz, 0.56, 0.08, 0.5, k % 2 ? '#f6e3c4' : '#f0d0b0');
    }
    // 矮桌与茶点
    for (const tx of [-1.3, 1.3]) {
      kit.box('wood', tx, 0.42, -0.05, 0.9, 0.06, 0.55, '#a67c55');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', tx + sx * 0.36, 0.24, -0.05 + sz * 0.2, 0.07, 0.36, 0.07, woodD);
      kit.cyl('plain', tx - 0.18, 0.5, -0.05, 0.07, 0.08, 0.12, '#e8dcc8', 10);
      kit.cyl('plain', tx + 0.14, 0.48, -0.02, 0.04, 0.045, 0.07, '#f2e9db', 8);
      kit.sphere('plain', tx + 0.26, 0.49, -0.12, 0.06, '#f6a9bd');
    }
    // 野点伞
    kit.cyl('woodDark', 0.3, 1.5, 0.95, 0.045, 0.055, 2.6, '#5c4033', 8);
    kit.cone('plain', 0.3, 2.72, 0.95, 1.5, 0.5, '#e7799a', 16);
    kit.cone('plain', 0.3, 2.86, 0.95, 0.9, 0.34, '#f6b3c4', 16);
    // 提灯
    for (const lx of [-1.8, 1.8]) {
      kit.cyl('woodDark', lx, 1.55, 1.3, 0.04, 0.045, 2.1, '#5c4033', 6);
      kit.cyl('woodDark', lx, 2.56, 1.05, 0.035, 0.035, 0.6, '#5c4033', 6, Math.PI / 2, 0, 0);
      kit.sphere('lantern', lx, 2.36, 0.78, 0.17, '#ffe3bd', 0.9, 1.15, 0.9);
    }
    kit.build(g);
    addNightGlow(x - 1.8, gy + 2.36, z + 0.7, 2.2, 0.55, '#ffab60');
    addNightGlow(x + 1.8, gy + 2.36, z + 0.7, 2.2, 0.55, '#ffab60');
    TD.seasonLights.summer.push(addWarmLight(x, gy + 2.0, z, 1.1, 9, '#ffb066'));
    addOBBCollider(x, z, 2.65, 1.4, -0.06);
    TD.season.summer.push(g);
  }

  // ---- 七夕竹饰（参道南段两处）----
  {
    const spots = [{ x: 3.8, z: 49.6 }, { x: -3.9, z: 55.9 }];
    const pal = ['#ffe4ea', '#e5f2ff', '#fff3c8', '#e6f7e0', '#fbe0ff', '#ffe6cc'];
    for (const sp of spots) {
      const gy = terrainHeight(sp.x, sp.z) - 0.03;
      const g = placeArchGroup(sp.x, gy, sp.z, 0.3);
      const kit = createKit();
      kit.box('stone', 0, 0.1, 0, 0.5, 0.2, 0.5, '#d9d2c4');
      kit.cyl('plain', 0, 0.2, 0, 0.2, 0.22, 0.4, '#8a6a4a', 8);
      kit.cyl('plain', 0, 2.3, 0, 0.035, 0.055, 4.3, '#7f9a54', 8);
      kit.cyl('plain', 0, 4.3, 0, 0.012, 0.035, 0.4, '#8aa85c', 8);
      // 竹枝
      const R = mulberry32(331 + Math.round(sp.z));
      for (let b = 0; b < 9; b++) {
        const y = 2.2 + b * 0.25 + R() * 0.1;
        const a = R() * TAU, len = 0.8 + R() * 0.9, tilt = 0.5 + R() * 0.5;
        const bx = Math.cos(a) * len * 0.5, bz = Math.sin(a) * len * 0.5;
        kit.cyl('plain', bx, y + 0.12, bz, 0.012, 0.02, len, '#8aa85c', 5, Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
        // 短册
        for (let k = 0; k < 4; k++) {
          const t = 0.35 + k * 0.2;
          const px = Math.cos(a) * len * t, pz = Math.sin(a) * len * t;
          const py = y + 0.12 + len * t * 0.42 - 0.1;
          kit.box('plain', px, py, pz, 0.13, 0.36, 0.012, pal[(b + k) % pal.length], 0, a, 0.08 * (k % 2 ? 1 : -1));
        }
        // 纸花
        if (b % 2 === 0) kit.sphere('plain', Math.cos(a) * len * 0.78, y + 0.12 + len * 0.34, Math.sin(a) * len * 0.78, 0.1, pal[(b + 3) % pal.length], 1.1, 1.1, 1.1);
      }
      kit.build(g);
      addCircleCollider(sp.x, sp.z, 0.3);
      TD.season.summer.push(g);
    }
  }

  // ---- 雪灯笼（冬季 · 参道两侧）----
  {
    const spots = [[3.1, 20.4], [-3.1, 27.6], [3.1, 35.2], [-2.9, 42.6], [3.0, 52.4], [-3.0, 59.2]];
    for (const sp of spots) {
      const x = sp[0], z = sp[1], gy = terrainHeight(x, z) - 0.04;
      const g = placeArchGroup(x, gy, z, 0.2 * (x > 0 ? 1 : -1));
      const kit = createKit();
      // 雪屋（雪洞）：雪堆 + 暖光小窗 + 雪帽
      kit.cyl('plain', 0, 0.28, 0, 0.52, 0.66, 0.56, '#eef5fb', 14);
      kit.sphere('plain', 0, 0.52, 0, 0.56, '#f7fbff', 1, 0.55, 1);
      kit.box('glow', 0, 0.44, 0.5, 0.34, 0.28, 0.08, '#ffdf9a');
      kit.box('plain', 0, 0.44, 0.56, 0.06, 0.3, 0.04, '#eef5fb');
      kit.box('plain', 0, 0.62, 0.54, 0.44, 0.06, 0.06, '#eef5fb');
      kit.cone('plain', 0, 0.9, 0, 0.42, 0.32, '#ffffff', 10);
      // 旁边的小雪堆
      kit.sphere('plain', 0.62, 0.14, 0.2, 0.28, '#f4f9fd', 1.1, 0.6, 1.0);
      kit.sphere('plain', -0.56, 0.1, -0.14, 0.22, '#f4f9fd', 1.0, 0.55, 1.0);
      kit.build(g);
      const p = g.localToWorld(new THREE.Vector3(0, 0.46, 0.55));
      addNightGlow(p.x, p.y, p.z, 1.9, 0.5, '#ffc98a');
      addCircleCollider(x, z, 0.56);
      TD.season.winter.push(g);
    }
  }
}

// =====================================================================
//  季节切换（夏 / 冬风物显隐）
// =====================================================================
function tdSeasonNow() {
  return (typeof getSeason === 'function') ? getSeason() : 'spring';
}
function applyTempleSeason() {
  const k = tdSeasonNow();
  if (TD.seasonKey === k) return;
  TD.seasonKey = k;
  const s = TD.season;
  for (const g of s.summer) g.visible = (k === 'summer');
  for (const g of s.winter) g.visible = (k === 'winter');
  for (const l of TD.seasonLights.summer) l.visible = (k === 'summer');
  for (const l of TD.seasonLights.winter) l.visible = (k === 'winter');
}

// =====================================================================
//  装配 / 逐帧更新
// =====================================================================
function createTempleDistrict() {
  if (TD.built) return;
  TD.built = true;
  tdBuildChozuya();
  tdBuildEma();
  tdBuildOmikuji();
  tdBuildJimusho();
  tdBuildInari();
  tdBuildToriiTunnel();
  tdBuildPost();
  tdBuildGreenhouse();
  tdBuildFlowerStall();
  tdBuildGardenBeds();
  tdBuildMill();
  tdBuildBoathouse();
  tdBuildPavilion();
  tdBuildStation();
  tdBuildSeasonal();
  // 玩家自宅（花隐舍）引用，供 05q 布置家具
  if (typeof ENTER_HOUSES !== 'undefined') {
    for (let i = 0; i < ENTER_HOUSES.length; i++) {
      const h = ENTER_HOUSES[i];
      if (h && h.def && h.def.home === 'player') { TD.playerHouse = h; break; }
    }
  }
  applyTempleSeason();
}

function updateTempleDistrict(dt, time) {
  // 水车
  if (TD.wheel) TD.wheel.rotation.x -= dt * 0.9;
  // 慢车（状态机 / 车门 / 发车控制 / 乘客随车）
  tdUpdateTrain(dt, time);
  // 小舟停泊时的轻晃（停在下船处，不再固定回泊位）
  if (TD.boat && !rideState.active) {
    TD.boat.position.set(rideState.restX, WATER_Y + 0.06 + 0.03 * Math.sin(time * 1.6), rideState.restZ);
    TD.boat.rotation.set(0, rideState.restYaw + 0.05 * Math.sin(time * 0.8), 0.035 * Math.sin(time * 1.25));
  }
  // 季节风物显隐
  applyTempleSeason();
  for (let i = 0; i < TD.updaters.length; i++) TD.updaters[i](dt, time);
}

// =====================================================================
//  樱丘站慢车 · 运行 / 发车控制 / 上车参观
// =====================================================================
const TRAIN_RIDE = { active: false, lx: 0, lz: 0, vx: 0, vz: 0, sit: null, seatIt: null, floorY: 0.62, R: 0.24 };
const TRAIN_DOORS = [-7.4, -1.9, 1.9, 7.4];    // 各车门在列车局部坐标的 x（后车 -7.4 / -1.9，前车 1.9 / 7.4）
function trainRideActive() { return TRAIN_RIDE.active; }
function trainIsKind(it) { return !!it && (it.kind === 'train-door' || it.kind === 'train-seat' || it.kind === 'train-cab'); }

// 慢车车体遮挡：花瓣不穿过行驶 / 停靠中的车厢（按车体朝向换算到车厢局部坐标）
function petalTrainBlocked(x, y, z) {
  const tr = TD.train; if (!tr) return false;
  const dx = x - tr.x, dz = z - tr.z;
  if (Math.abs(dx) > 11 && Math.abs(dz) > 11) return false;
  const cy = Math.cos(tr.yaw || 0), sy = Math.sin(tr.yaw || 0);
  const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
  if (Math.abs(lx) > 9.4 || Math.abs(lz) > 1.55) return false;
  const gy = tr.group.position.y;
  return y > gy + 0.3 && y < gy + 2.95;
}

// 玩家在车内的局部坐标 → 世界坐标（含车体沿环线的朝向；车厢全程水平，无俯仰）
function tdSyncRider(tr) {
  const R = TRAIN_RIDE;
  const cy = Math.cos(tr.yaw || 0), sy = Math.sin(tr.yaw || 0);
  const ly = R.sit ? 1.04 : R.floorY;
  player.x = tr.x + R.lx * cy + R.lz * sy;
  player.z = tr.z - R.lx * sy + R.lz * cy;
  player.y = tr.group.position.y + ly;
  player.vx = 0; player.vz = 0;
}

// 车内的逐帧移动与镜头（在 updatePlay 开头接管）
function updateTrainRide(dt, time) {
  const tr = TD.train, R = TRAIN_RIDE;
  if (!tr) return;
  const axes = (typeof moveAxes === 'function') ? moveAxes() : { fwd: 0, right: 0 };
  if (!R.sit) {
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    const wx = (-sy) * axes.fwd + cy * axes.right;
    const wz = (-cy) * axes.fwd + (-sy) * axes.right;
    const speedMax = (typeof WALK_SPEED !== 'undefined' ? WALK_SPEED : 4.25) * 0.62;
    const acc = 1 - Math.exp(-dt * 11);
    R.vx = lerp(R.vx, wx * speedMax, acc);
    R.vz = lerp(R.vz, wz * speedMax, acc);
    let nx = R.lx + R.vx * dt, nz = R.lz + R.vz * dt;
    const Rr = R.R;
    nx = clamp(nx, -8.5, 8.28);
    // 车门处（+z 侧，门开时允许走到门口准备下车）
    let zMax = 0.99 - Rr;
    if (tr.doors > 0.55) {
      for (let i = 0; i < TRAIN_DOORS.length; i++) {
        if (Math.abs(nx - TRAIN_DOORS[i]) < 0.34) { zMax = 1.12; break; }
      }
    }
    const zMin = -(0.99 - Rr);
    // 车厢连接处（风挡）收窄
    const inGang = Math.abs(nx) < 0.68;
    nz = clamp(nz, inGang ? -0.28 : zMin, inGang ? 0.28 : zMax);
    // 座椅 / 驾驶台 / 行李
    const obs = tr.obstacles;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < obs.length; i++) {
        const b = obs[i];
        const ex = b.x0 - Rr, fx = b.x1 + Rr, ez = b.z0 - Rr, fz = b.z1 + Rr;
        if (nx > ex && nx < fx && nz > ez && nz < fz) {
          const px = Math.min(nx - ex, fx - nx), pz = Math.min(nz - ez, fz - nz);
          if (px < pz) nx = (nx - ex < fx - nx) ? ex : fx;
          else nz = (nz - ez < fz - nz) ? ez : fz;
        }
      }
    }
    if (Math.abs(nx) < 0.68 && Math.abs(nz) > 0.28) nz = clamp(nz, -0.28, 0.28);
    R.lx = clamp(nx, -8.5, 8.28); R.lz = nz;
    player.speed = Math.hypot(R.vx, R.vz);
  } else {
    R.vx = 0; R.vz = 0; player.speed = 0;
  }
  tdSyncRider(tr);
  const bob = (R.sit || player.speed < 0.25) ? 0 : Math.sin(time * 8.5) * 0.016 * Math.min(1, player.speed / 2.2);
  player.eyeH = damp(player.eyeH, R.sit ? 0.74 : 1.58, 9, dt);
  const spd = Math.min(1, Math.abs(tr.vel || 0) / 4);
  const roll = Math.sin(time * 1.55) * 0.0045 * spd + Math.sin(time * 3.1 + 0.7) * 0.0018 * spd;
  camera.position.set(player.x, player.y + player.eyeH + bob, player.z);
  camera.rotation.set(player.pitch, player.yaw + (tr.yaw || 0), roll);
  player.onBridge = false; player.wade = false; player.bob = 0;
  if (Math.abs(camera.fov - player.fov) > 0.01) { camera.fov = player.fov; camera.updateProjectionMatrix(); }
}

function trainBoard(i) {
  const tr = TD.train;
  if (!tr || tr.state !== 'dwell' || tr.doors < 0.5) {
    if (typeof showToast === 'function') showToast('车门未开', '等慢车停稳、车门打开后再上车。', 'blue');
    return false;
  }
  if (TRAIN_RIDE.active) return false;
  if (typeof ROD !== 'undefined' && ROD.active && typeof stopRodFishing === 'function') stopRodFishing('');
  if (player.sitting) standUpPlayer(true);
  TRAIN_RIDE.active = true; TRAIN_RIDE.sit = null; TRAIN_RIDE.seatIt = null;
  TRAIN_RIDE.lx = TRAIN_DOORS[i]; TRAIN_RIDE.lz = 0.66; TRAIN_RIDE.vx = 0; TRAIN_RIDE.vz = 0;
  player.vx = 0; player.vz = 0; player.speed = 0; player.bob = 0;
  player.yaw = 0; player.pitch = -0.02; player.stance = 'stand';
  player.eyeH = 1.58;
  tdSyncRider(tr);
  for (let k = 0; k < tr.doorIts.length; k++) tr.doorIts[k].label = '下车 · 樱丘站台';
  if (typeof audioStep === 'function') audioStep('wood');
  if (typeof audioClick === 'function') audioClick(true);
  if (typeof showToast === 'function') showToast('上车 · 樱丘站慢车', '车厢里有木长椅、吊环和暖黄的灯。走到最前面的驾驶台可以扳动发车手柄；回到车门旁按 E 下车。', 'blue');
  if (typeof updatePrompt === 'function') updatePrompt(true);
  return true;
}

function trainAlight() {
  const tr = TD.train, SS = STATION_SITE;
  if (!tr || !TRAIN_RIDE.active) return false;
  if (tr.state !== 'dwell' || tr.doors < 0.5) {
    if (typeof showToast === 'function') showToast('慢车行驶中', '等慢车在樱丘站停稳、车门打开后再下车。', 'blue');
    return false;
  }
  let bi = 0, bd = 1e9;
  for (let i = 0; i < TRAIN_DOORS.length; i++) {
    const d = Math.abs(TRAIN_DOORS[i] - TRAIN_RIDE.lx);
    if (d < bd) { bd = d; bi = i; }
  }
  TRAIN_RIDE.active = false; TRAIN_RIDE.sit = null; TRAIN_RIDE.seatIt = null;
  TRAIN_RIDE.vx = 0; TRAIN_RIDE.vz = 0;
  const wx = tr.x + TRAIN_DOORS[bi], wz = SS.pz + 0.15;
  const p = (typeof pushOutPlayerAt === 'function') ? pushOutPlayerAt(wx, wz, 0.42) : { x: wx, z: wz };
  player.x = p.x; player.z = p.z; player.y = walkHeight(p.x, p.z);
  player.vx = 0; player.vz = 0; player.speed = 0; player.bob = 0;
  player.yaw = Math.PI; player.pitch = -0.02; player.stance = 'stand'; player.eyeH = 1.58;
  for (let k = 0; k < tr.doorIts.length; k++) tr.doorIts[k].label = '上车 · 樱丘站慢车';
  if (typeof audioStep === 'function') audioStep('wood');
  if (typeof showToast === 'function') showToast('下车 · 樱丘站台', '慢车还停在站台边，车门敞着，随时可以再上车参观。', 'blue');
  if (typeof updatePrompt === 'function') updatePrompt(true);
  return true;
}

function trainSitToggle(it, c) {
  const R = TRAIN_RIDE, tr = TD.train;
  if (!R.active || !tr) return;
  const cx = c === 0 ? -4.65 : 4.65;
  if (R.sit) {
    const prev = R.seatIt;
    R.sit = null; R.seatIt = null; R.lz = -0.26; R.lx = clamp(R.lx, cx - 3.6, cx + 3.6);
    if (prev) prev.label = '小坐 · 车厢长椅';
    tdSyncRider(tr);
    if (typeof audioStep === 'function') audioStep('wood');
    return;
  }
  R.sit = { it: it, car: c }; R.seatIt = it;
  if (it) it.label = '起身 · 离开座位';
  R.lx = cx + 0.55; R.lz = -0.80; R.vx = 0; R.vz = 0;
  player.yaw = Math.PI; player.pitch = -0.03;
  tdSyncRider(tr);
  if (typeof audioStep === 'function') audioStep('wood');
  if (typeof showToast === 'function') showToast('落座 · 车厢长椅', '车窗外樱枝缓缓后退，吊环随着车身轻轻摇晃。', 'pink');
}

// 请求发车：站台发车钟 / 驾驶台主控手柄都会走到这里
function trainRequestDepart(fromCab) {
  const tr = TD.train;
  if (!tr) return;
  if (tr.state === 'wait') {
    tr.callEarly = true; tr.t = Math.max(tr.t, 8.2);
    if (typeof audioBellSoft === 'function') audioBellSoft();
    if (typeof showToast === 'function') showToast('已摇铃 · 慢车提前进站', '远处的汽笛应了一声，慢车正沿着山腰朝樱丘站驶来。', 'blue');
    return;
  }
  if (tr.state !== 'dwell') {
    if (typeof showToast === 'function') showToast('慢车未停靠', tr.state === 'arrive' ? '慢车正在进站，等它停稳、车门打开再发车。' : '慢车正在行驶，等它回到樱丘站再操作吧。', 'blue');
    return;
  }
  if (tr.pending) {
    if (typeof showToast === 'function') showToast('发车信号已发出', '车门正在合上，慢车马上出站。', 'blue');
    return;
  }
  tr.hold = false; tr.pending = true; tr.departT = 2.9;
  if (typeof audioBellSoft === 'function') audioBellSoft();
  if (typeof audioClick === 'function') audioClick(true);
  if (typeof showToast === 'function') showToast(fromCab ? '驾驶台 · 扳动主控手柄' : '发车钟 · 叮——', '车门缓缓合上，慢车即将驶出樱丘站。' + (TRAIN_RIDE.active ? '你正在车上，坐稳了。' : ''), 'gold');
}

function trainSetHold(on) {
  const tr = TD.train;
  if (!tr) return;
  if (tr.state !== 'dwell' && tr.state !== 'arrive') {
    if (typeof showToast === 'function') showToast('待避牌', tr.state === 'wait' ? '慢车还没进站：摇一下发车钟，可以叫它提前进站。' : '慢车已经出站了，等下一班进站再挂待避牌吧。', 'blue');
    return;
  }
  tr.hold = !!on;
  if (on) {
    tr.pending = false; tr.departT = 0;
    if (typeof showToast === 'function') showToast('待避 · 慢车等一等', '信号灯转为红色：慢车会一直停在站台，直到你敲响发车钟或在驾驶台扳动手柄。', 'gold');
  } else if (typeof showToast === 'function') showToast('待避解除', '信号灯恢复，慢车会在片刻后发车。', 'blue');
  if (typeof audioClick === 'function') audioClick(true);
}

// 环线一圈的运动参数：匀加速到巡航速度 → 匀速 → 匀减速进站；dArr 为开局进站段长度
let _trainLapInfo = null;
function trainLapInfo() {
  if (_trainLapInfo) return _trainLapInfo;
  const L = railLoopTable().len, vmax = 12.0, a = 0.85, d = 0.75;
  const tAcc = vmax / a, dAcc = 0.5 * vmax * tAcc;
  const tDec = vmax / d, dDec = 0.5 * vmax * tDec;
  const dCru = Math.max(0, L - dAcc - dDec), tCru = dCru / vmax;
  // dArr：进站段（8.5s 匀减速）的长度，初速度正好等于巡航速度 vmax
  _trainLapInfo = { L: L, vmax: vmax, a: a, d: d, tAcc: tAcc, dAcc: dAcc, tDec: tDec, dDec: dDec, tCru: tCru, T: tAcc + tCru + tDec, dArr: 0.5 * vmax * 8.5 };
  return _trainLapInfo;
}
// 一圈行程：归一化时间 u∈[0,1] → 已行驶弧长 s（梯形速度曲线，起步 / 停站都平缓）
function trainLapS(u) {
  const P = trainLapInfo(), t = clamp(u, 0, 1) * P.T;
  if (t <= P.tAcc) return 0.5 * P.a * t * t;
  if (t <= P.tAcc + P.tCru) return P.dAcc + P.vmax * (t - P.tAcc);
  const td = Math.min(t - P.tAcc - P.tCru, P.tDec);
  return P.dAcc + P.vmax * P.tCru + P.vmax * td - 0.5 * P.d * td * td;
}

// 慢车状态机（樱丘环线）：wait（开局在站外西侧驶来）→ arrive（8.5s 匀减速进站）→ dwell（停靠开门）→ depart（绕村一周）→ dwell …
function tdUpdateTrain(dt, time) {
  const tr = TD.train; if (!tr) return;
  const SS = STATION_SITE, P = trainLapInfo();
  const prevS = tr.prevS === undefined ? tr.s : tr.prevS;
  let doorsTarget = 0;
  const near = typeof player !== 'undefined' && player && Math.hypot(player.x - SS.px, player.z - SS.pz) < 44;
  const departedToast = () => {
    if (typeof audioBellSoft === 'function') audioBellSoft();
    if (typeof showToast !== 'function') return;
    if (TRAIN_RIDE.active) showToast('慢车启程 · 环村一周', '车身轻轻一震，樱丘站的站台缓缓向后退去——列车沿着环村线绕樱花村一周，坐稳了，回到站台停稳开门后再下车。', 'gold');
    else if (near) showToast('慢车发车 · 樱丘', '车门合上，开往春天的慢车驶出站台，沿着环村线绕樱花村一周后再回到樱丘站。', 'blue');
  };
  const arrivedToast = () => {
    if (typeof audioBellSoft === 'function') audioBellSoft();
    if (near && typeof showToast === 'function') showToast('慢车进站 · 樱丘', '开往春天的慢车绕村一周，又停靠在见晴台对面的站台，车门缓缓打开，暖黄的灯光洒在木地板上。', 'blue');
  };
  if (tr.state === 'wait') {
    tr.t += dt; tr.s = -P.dArr;
    if (tr.t > 9) { tr.state = 'arrive'; tr.t = 0; tr.callEarly = false; }
  } else if (tr.state === 'arrive') {
    tr.t += dt / 8.5;
    const k = 1 - clamp(tr.t, 0, 1);
    tr.s = -P.dArr * k * k;                       // 匀减速进站：v(t) = 2·dArr·(1−t)/8.5，末速为 0
    if (tr.t >= 1) {
      tr.t = 0; tr.state = 'dwell'; tr.s = 0; tr.autoT = 0; tr.pending = false; tr.departT = 0; tr.hold = false;
      arrivedToast();
    }
  } else if (tr.state === 'dwell') {
    tr.s = 0; doorsTarget = 1;
    tr.autoT += dt;
    if (tr.pending) {
      tr.departT -= dt;
      if (tr.departT <= 1.15) doorsTarget = 0;
      if (tr.departT <= 0) { tr.state = 'depart'; tr.t = 0; tr.pending = false; tr.hold = false; doorsTarget = 0; departedToast(); }
    } else if (!tr.hold) {
      const lim = TRAIN_RIDE.active ? 42 : 26;
      if (tr.autoT > lim) { tr.state = 'depart'; tr.t = 0; doorsTarget = 0; departedToast(); }
    }
  } else if (tr.state === 'depart') {
    tr.t += dt / P.T;
    if (tr.t >= 1) {
      tr.t = 0; tr.state = 'dwell'; tr.s = 0; tr.autoT = 0; tr.pending = false; tr.departT = 0; tr.hold = false;
      doorsTarget = 1;
      arrivedToast();
    } else {
      tr.s = trainLapS(tr.t);
    }
  } else {
    // 兼容旧状态名（turnE / returnW / turnW）：回到站台停靠
    tr.state = 'dwell'; tr.t = 0; tr.s = 0; tr.autoT = 0; tr.pending = false; tr.departT = 0; tr.hold = false;
  }
  // 车门开合（站台侧滑动门）
  tr.doors = damp(tr.doors, doorsTarget, 5.0, dt);
  if (Math.abs(tr.doors - tr.doorsPrev) > 0.0006) {
    const e = tr.doors * tr.doors * (3 - 2 * tr.doors);
    for (let i = 0; i < tr.panels.length; i++) {
      const p = tr.panels[i];
      p.g.position.x = p.baseX + p.side * 0.46 * e;
    }
    tr.doorsPrev = tr.doors;
  }
  // 位置 / 朝向 / 速度（沿环线弧长 s 取点：全程水平，无俯仰）
  const lp = railLoopAt(tr.s);
  tr.x = lp.x; tr.z = lp.z; tr.yaw = lp.yaw; tr.tilt = 0;
  tr.group.position.set(lp.x, RAIL_LOOP.y + 0.405, lp.z);
  tr.group.rotation.set(0, lp.yaw, 0);
  let ds = tr.s - prevS;
  if (ds > P.L / 2) ds -= P.L; else if (ds < -P.L / 2) ds += P.L;
  tr.vel = ds / Math.max(dt, 1e-3);
  tr.prevS = tr.s;
  // 主控手柄 / 速度表指针 / 发车指示灯
  if (tr.leverKick > 0) tr.leverKick = Math.max(0, tr.leverKick - dt * 1.6);
  const lvT = (tr.state === 'depart') ? 0.5 : (tr.pending ? 0.42 : (tr.state === 'dwell' ? -0.12 : 0));
  tr.lever.rotation.z = damp(tr.lever.rotation.z, lvT + tr.leverKick * 0.5 * Math.sin((1 - tr.leverKick) * Math.PI * 2), 10, dt);
  const spdN = clamp(Math.abs(tr.vel) / P.vmax, 0, 1);
  tr.needle.rotation.x = damp(tr.needle.rotation.x, 0.15 - spdN * 2.1, 6, dt);
  let lamp = '#e8b84a', lit = 1;
  if (tr.state === 'dwell') {
    if (tr.hold) lamp = '#e0524a';
    else if (tr.pending) lamp = (Math.sin(time * 14) > 0 ? '#5fe08c' : '#2a7a4a');
    else lamp = '#4fd07a';
  } else if (tr.state === 'wait') { lamp = '#e8b84a'; lit = Math.sin(time * 3) > 0 ? 1 : 0.35; }
  else if (tr.state === 'arrive') lamp = '#e8b84a';
  else lamp = '#4fd07a';
  tr.lampMat.color.copy(srgb(lamp)); tr.lampMat.color.multiplyScalar(lit);
  if (TD.sigLampMat) { TD.sigLampMat.color.copy(srgb(lamp)); TD.sigLampMat.color.multiplyScalar(lit); }
  // 交互点位置 / 可用状态 / 文案（车厢局部坐标 → 世界，随环线朝向旋转）
  const ty = tr.group.position.y;
  const cyaw = Math.cos(lp.yaw), syaw = Math.sin(lp.yaw);
  const l2wx = (lx, lz) => lp.x + lx * cyaw + lz * syaw;
  const l2wz = (lx, lz) => lp.z - lx * syaw + lz * cyaw;
  const doorsOpen = tr.state === 'dwell' && tr.doors > 0.5;
  for (let i = 0; i < tr.doorIts.length; i++) {
    const it = tr.doorIts[i];
    it.x = l2wx(TRAIN_DOORS[i], 1.3); it.y = ty + 1.2; it.z = l2wz(TRAIN_DOORS[i], 1.3);
    it.enabled = doorsOpen;
    it.label = TRAIN_RIDE.active ? '下车 · 樱丘站台' : '上车 · 樱丘站慢车';
  }
  for (let c = 0; c < tr.seatIts.length; c++) {
    const it = tr.seatIts[c], cx = c === 0 ? -4.65 : 4.65;
    it.x = l2wx(cx + 0.55, -0.79); it.y = ty + 1.3; it.z = l2wz(cx + 0.55, -0.79);
    it.enabled = TRAIN_RIDE.active;
    it.label = (TRAIN_RIDE.sit && TRAIN_RIDE.sit.it === it) ? '起身 · 离开座位' : '小坐 · 车厢长椅';
  }
  if (tr.cabIt) {
    tr.cabIt.x = l2wx(8.2, -0.78); tr.cabIt.y = ty + 1.25; tr.cabIt.z = l2wz(8.2, -0.78);
    tr.cabIt.enabled = TRAIN_RIDE.active;
    tr.cabIt.label = tr.state === 'dwell' ? (tr.pending ? '发车 · 已发出信号' : '发车 · 扳动主控手柄') : '驾驶台 · 主控手柄';
  }
  if (tr.holdIt) tr.holdIt.label = tr.hold ? '解除待避 · 放慢车走' : '待避 · 让慢车等一等';
  // 乘客随车移动
  if (TRAIN_RIDE.active) tdSyncRider(tr);
}

// 站台上的发车钟 / 待避牌 + 车门 / 长椅 / 驾驶台交互点
function tdBuildTrainInteract() {
  const tr = TD.train; if (!tr) return;
  const S = STATION_SITE, PAD = S.h, PZ = S.pz, TZ = S.tz, PX = S.px;
  const ty = tr.group.position.y;
  for (let i = 0; i < TRAIN_DOORS.length; i++) {
    const it = registerInteractable({
      id: 'train-door-' + i, label: '上车 · 樱丘站慢车', x: tr.x + TRAIN_DOORS[i], y: ty + 1.2, z: TZ + 1.3, r: 1.5, kind: 'train-door',
      use: () => { if (it.cool > 0) return; it.cool = 0.7; if (TRAIN_RIDE.active) trainAlight(); else trainBoard(i); }
    });
    it.enabled = false;
    tr.doorIts.push(it);
  }
  for (let c = 0; c < 2; c++) {
    const cx = c === 0 ? -4.65 : 4.65;
    const it = registerInteractable({
      id: 'train-seat-' + c, label: '小坐 · 车厢长椅', x: tr.x + cx + 0.55, y: ty + 1.3, z: TZ - 0.79, r: 1.25, kind: 'train-seat',
      use: () => { if (it.cool > 0) return; it.cool = 0.6; trainSitToggle(it, c); }
    });
    it.enabled = false;
    tr.seatIts.push(it);
  }
  {
    const it = registerInteractable({
      id: 'train-cab', label: '发车 · 扳动主控手柄', x: tr.x + 8.2, y: ty + 1.25, z: TZ - 0.78, r: 1.55, kind: 'train-cab',
      use: () => {
        if (it.cool > 0) return; it.cool = 1.0;
        if (!TRAIN_RIDE.active) return;
        trainRequestDepart(true);
        tr.leverKick = 1;
      }
    });
    it.enabled = false;
    tr.cabIt = it;
    tr.lever.userData.interactable = it;
    hitTargets.push(tr.lever);
  }
  {
    const it = registerInteractable({
      id: 'train-bell', label: '发车 · 敲响发车钟', x: PX - 2.93, y: PAD + 0.665 + 1.66, z: PZ + 0.84, r: 2.1, kind: 'depart',
      use: () => { if (it.cool > 0) return; it.cool = 1.0; it.kick = 1; trainRequestDepart(false); }
    });
    tr.bellIt = it;
    if (TD.sigGroup) { TD.sigGroup.userData.interactable = it; hitTargets.push(TD.sigGroup); }
  }
  {
    const it = registerInteractable({
      id: 'train-hold', label: '待避 · 让慢车等一等', x: PX - 3.55, y: PAD + 0.665 + 1.3, z: PZ + 0.86, r: 1.9, kind: 'depart-hold',
      use: () => { if (it.cool > 0) return; it.cool = 0.7; trainSetHold(!(TD.train && TD.train.hold)); }
    });
    tr.holdIt = it;
    if (TD.holdGroup) { TD.holdGroup.userData.interactable = it; hitTargets.push(TD.holdGroup); }
  }
}

if (typeof window !== 'undefined') {
  window.TEMPLE_DISTRICT = {
    state: TD, ride: rideState,
    startBoatRide: startBoatRide, endBoatRide: endBoatRide, updateBoatRide: updateBoatRide,
    applySeason: applyTempleSeason,
    trainRide: TRAIN_RIDE, trainDoors: TRAIN_DOORS, trainIsKind: trainIsKind,
    board: trainBoard, alight: trainAlight, requestDepart: trainRequestDepart, setHold: trainSetHold,
    updateRide: updateTrainRide, rideActive: trainRideActive, updateTrain: tdUpdateTrain, sitToggle: trainSitToggle
  };
}

