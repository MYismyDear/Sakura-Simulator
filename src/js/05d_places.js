/* =====================================================================
 *  05d · 石灯笼 / 长椅 / 樱丘站牌
 * ===================================================================== */

// 所有木椅（各有两个座位，供玩家与村民同时入座）
const benches = [];

// ---- 石灯笼 ----
function createStoneLantern(x, z, opts) {
  const o = opts || {};
  const gy = (o.y !== undefined ? o.y : walkHeight(x, z)) - 0.04;
  const s = o.s || 1;
  const g = placeArchGroup(x, gy, z, o.rot || 0);
  g.scale.setScalar(s);
  const kit = createKit();
  const st = '#e9e3d8', st2 = '#c9c2b6', st3 = '#f4efe6';
  // 基础与竿
  kit.box('stone', 0, 0.1, 0, 0.94, 0.22, 0.94, st2);
  kit.box('stone', 0, 0.25, 0, 0.72, 0.1, 0.72, st);
  kit.cyl('stone', 0, 0.57, 0, 0.15, 0.19, 0.56, st3, 8);
  kit.cyl('stone', 0, 0.36, 0, 0.23, 0.23, 0.07, st2, 8);
  kit.cyl('stone', 0, 0.86, 0, 0.29, 0.21, 0.1, st, 8);
  kit.box('stone', 0, 0.98, 0, 0.68, 0.12, 0.68, st3);
  // 火袋（四面暖光 + 石框棂）
  kit.box('lantern', 0, 1.27, 0, 0.46, 0.4, 0.46, '#ffe3b8');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('stone', sx * 0.25, 1.27, sz * 0.25, 0.1, 0.46, 0.1, st2);
  for (const sx of [-1, 1]) {
    kit.box('plain', sx * 0.075, 1.27, 0.236, 0.035, 0.42, 0.03, '#5b5048');
    kit.box('plain', sx * 0.236, 1.27, 0.075, 0.03, 0.42, 0.035, '#5b5048');
  }
  kit.box('stone', 0, 1.51, 0, 0.82, 0.08, 0.82, st2);
  // 笠（六角攒尖）
  {
    const roofGeo = new THREE.ConeGeometry(0.64, 0.36, 6);
    kit.add('stone', roofGeo, makeM(0, 1.72, 0, 0, Math.PI / 6, 0), st);
    roofGeo.dispose();
  }
  kit.cyl('stone', 0, 1.56, 0, 0.56, 0.62, 0.05, st2, 6);
  kit.sphere('stone', 0, 1.94, 0, 0.13, st, 1, 1.15, 1);
  kit.cone('stone', 0, 2.08, 0, 0.065, 0.2, st2, 8);
  kit.build(g);
  addNightGlow(x, gy + 1.27 * s, z, 2.7 * s, 0.55, '#ffad62');
  if (!o.noCollider) addCircleCollider(x, z, 0.5 * s);
  if (o.light) addWarmLight(x, gy + 1.4 * s, z, o.light, 10, '#ffb066');
  return g;
}

function createLanterns() {
  // 参道两侧（南段）
  createStoneLantern(2.05, 28.4, { light: 1.3 });
  createStoneLantern(-2.0, 21.6);
  createStoneLantern(2.0, 16.0);
  createStoneLantern(-2.05, 8.95); // 原 z=9.9：略向北让出汤之小道入口
  createStoneLantern(2.05, 5.6);
  // 朱桥桥头（春日主景）
  createStoneLantern(-2.18, 2.25, { s: 1.08, light: 1.3 });
  createStoneLantern(2.18, 2.25, { s: 1.08 });
  // 参道北段
  createStoneLantern(-2.05, -14.8);
  createStoneLantern(2.05, -19.0, { light: 1.2 });
  createStoneLantern(-2.75, -25.1);
  createStoneLantern(2.75, -25.1);
  // 古寺参道弯道与石阶两侧（随参道中心线对齐）
  for (const z of [-29.6, -34.4]) {
    const cx = pathOffsetX(z);
    for (const sx of [-1, 1]) createStoneLantern(cx + sx * 3.05, z, { s: 0.94, noCollider: true });
  }
  // 茶屋前与溪畔
  createStoneLantern(7.94, -12.43, { s: 0.92 }); // 溪畔木椅背后（原位压在左侧座位上会穿模）
  createStoneLantern(-6.93, 2.13, { s: 0.94 }); // 听溪木椅背后（原位压在长椅座位上会穿模）
  createStoneLantern(PICNIC.x + 3.2, PICNIC.z - 1.6, { s: 0.9, noCollider: true });
  // 南町新街：参道南段一路到南门
  createStoneLantern(2.05, 34.6, { light: 1.25 });
  createStoneLantern(-2.05, 39.8);
  createStoneLantern(2.05, 45.2);
  createStoneLantern(-2.05, 50.2, { light: 1.2 });
  createStoneLantern(2.05, 55.4);
  createStoneLantern(-2.05, 60.2, { light: 1.25 });
  // 南门内侧一对
  createStoneLantern(-3.4, 62.4, { s: 1.06, light: 1.2 });
  createStoneLantern(3.4, 62.4, { s: 1.06 });
  // 汤之小道（参道 → 花霞 温泉）：沿途石灯交错引路，温泉门前再立一对
  createStoneLantern(-7.4, 12.59, { s: 0.94 });
  createStoneLantern(-19.0, 9.66, { s: 0.94 });
  createStoneLantern(-30.0, 11.89, { s: 0.94, light: 1.15 });
  createStoneLantern(-40.5, 8.23, { s: 0.94 });
  createStoneLantern(-46.7, 8.02, { s: 0.98, light: 1.2 });
  createStoneLantern(-46.7, 11.18, { s: 0.98, light: 1.2 });
}

// =====================================================================
//  木制长椅
// =====================================================================
function createBench(x, z, ry, opts) {
  const o = opts || {};
  const gy = (o.y !== undefined ? o.y : walkHeight(x, z)) - 0.03;
  const g = placeArchGroup(x, gy, z, ry);
  const kit = createKit();
  const wood = '#f0dcc4', woodD = '#b98d68', dark = '#4a3529', metal = '#34303a';
  // 石基/脚
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 0.7, 0.22, 0.16, 0.13, 0.44, 0.13, woodD);
    kit.box('woodDark', sx * 0.7, 0.48, 0.16, 0.13, 0.5, 0.13, woodD, 0.12);
    kit.box('woodDark', sx * 0.7, 0.52, -0.15, 0.13, 0.62, 0.12, woodD, -0.16);
    kit.box('woodDark', sx * 0.7, 0.68, -0.08, 0.12, 0.1, 0.5, woodD);
    kit.sphere('plain', sx * 0.7, 0.86, -0.2, 0.075, '#e8bc62');
  }
  // 座板（四条木条）
  for (let i = 0; i < 4; i++) kit.box('wood', 0, 0.5, -0.14 + i * 0.13, 1.86, 0.055, 0.11, i % 2 ? wood : '#e6cfb5');
  // 靠背（三条）
  for (let i = 0; i < 3; i++) kit.box('wood', 0, 0.72 + i * 0.14, -0.265 - i * 0.028, 1.86, 0.11, 0.05, i === 1 ? '#e6cfb5' : wood, -0.16);
  // 扶手
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 0.86, 0.68, 0.02, 0.07, 0.06, 0.6, dark, 0, 0, 0);
    kit.box('woodDark', sx * 0.86, 0.56, 0.28, 0.06, 0.26, 0.06, dark);
  }
  // 坐垫（朱红）
  kit.box('plain', 0.3, 0.545, 0.1, 0.78, 0.055, 0.38, '#c9483d');
  kit.box('plain', 0.3, 0.555, 0.1, 0.7, 0.055, 0.3, '#de6252', 0, 0.03, 0);
  // 长椅下的猫爪小石与落花氛围交给地表粒子
  kit.build(g);
  g.updateMatrixWorld(true);
  const bench = {
    group: g, ry: ry, gy: gy, label: o.label || '小憩 · 木椅',
    seats: [
      { index: 0, lx: -0.42, lz: -0.01, occupant: null },
      { index: 1, lx: 0.42, lz: -0.01, occupant: null }
    ],
    it: null
  };
  g.userData.bench = bench;
  benches.push(bench);
  const cpos = g.localToWorld(new THREE.Vector3(0, 0.85, 0.16));
  const it = registerInteractable({
    id: 'bench-' + interactables.length, label: bench.label, x: cpos.x, y: cpos.y, z: cpos.z, r: 2.15, kind: 'bench',
    use: () => useBench(it)
  });
  bench.it = it; it.bench = bench; it.seats = bench.seats;
  refreshBenchSeats(bench);
  g.userData.interactable = it;
  hitTargets.push(g);
  if (typeof registerMapBuilding === 'function') {
    registerMapBuilding({ kind: 'bench', town: 'sakura', x: x, z: z, w: 2.0, d: 0.95, rot: ry, label: (o.label || '木椅').replace('小憩 · ', '') });
  }
  return g;
}

// 根据木椅当前世界矩阵刷新座位坐标（樱丘站木椅会二次校正 y）
// 每个座位可带自己的朝向 yaw（绕 Y，默认 0）：汤池座位沿池沿朝向池心，眼睛 / 起身点 / 朝向都跟着座位走
function refreshBenchSeats(bench) {
  if (!bench) return;
  const g = bench.group;
  g.updateMatrixWorld(true);
  bench.gy = g.position.y;
  const ry = bench.ry;
  const pyaw = Math.atan2(Math.sin(ry + Math.PI), Math.cos(ry + Math.PI));
  for (let i = 0; i < bench.seats.length; i++) {
    const s = bench.seats[i];
    const a = s.yaw || 0, sa = Math.sin(a), ca = Math.cos(a);
    const p = g.localToWorld(new THREE.Vector3(s.lx, 0, s.lz));
    s.wx = p.x; s.wy = p.y; s.wz = p.z;
    const e = g.localToWorld(new THREE.Vector3(s.lx + sa * 0.07, s.eyeH === undefined ? 0.99 : s.eyeH, s.lz + ca * 0.07));
    s.eyeX = e.x; s.eyeY = e.y; s.eyeZ = e.z;
    const off = s.standOff === undefined ? 0.96 : s.standOff;
    const st = g.localToWorld(new THREE.Vector3(s.lx + sa * off, 0, s.lz + ca * off));
    s.standX = st.x; s.standZ = st.z;
    s.playerYaw = pyaw + a;
  }
  if (bench.it) {
    const io = bench.itOffset || { x: 0, y: 0.85, z: 0.16 };
    const c = g.localToWorld(new THREE.Vector3(io.x, io.y, io.z));
    bench.it.x = c.x; bench.it.y = c.y; bench.it.z = c.z;
  }
}

function useBench(it) {
  if (it.cool > 0) return;
  it.cool = 1.1;
  const bench = it.bench || (it.seats ? { group: null, seats: it.seats } : null);
  if (player.sitting && player.sitting.kind === 'bench' && player.sitting.bench === bench) {
    standUpPlayer();
    return;
  }
  if (!sitPlayerOnBench(bench)) {
    if (bench.fullToast) showToast(bench.fullToast[0], bench.fullToast[1], bench.fullToast[2] || 'blue');
    else showToast('木椅已满', '两张座位都有人了，稍等片刻再一起听风吧。', 'blue');
    return;
  }
  if (bench.sound === 'water' && typeof audioSplash === 'function') audioSplash(1.25);
  // 温泉 / 足汤等带专属入座文案的坐具（sitToast: [标题, [文案…], 色调]）
  if (bench.sitToast) {
    const t = bench.sitToast, lines = t[1] || [''];
    if (!it.first) { it.first = true; addPetals(1); showToast(t[0], lines[0], t[2] || 'pink'); }
    else showToast(t[0], lines[1 + ((it.count || 0) % Math.max(1, lines.length - 1))] || lines[0], t[2] || 'pink');
    it.count = (it.count || 0) + 1;
    return;
  }
  if (!it.first) {
    it.first = true; addPetals(1);
    showToast('小憩片刻', '坐下听风，樱瓣落在膝头，像一封春天的信。', 'pink');
  } else {
    showToast('小憩片刻', ['风很轻，时间也慢了下来。', '溪声与鸟鸣，恰好各占一半。', '抬手接住一瓣花，掌心便有了春天。'][it.count % 3 || 0], 'pink');
  }
  it.count = (it.count || 0) + 1;
}

function createBenches() {
  createBench(2.75, 24.9, -1.42, { label: '小憩 · 参道木椅' });
  createBench(-2.72, 13.2, 1.47, { label: '小憩 · 花下木椅' });
  createBench(-7.0, 0.95, Math.PI + 0.06, { label: '小憩 · 听溪木椅' });
  createBench(7.85, -11.25, -0.08, { label: '小憩 · 溪畔木椅' });
  createBench(-10.2, -43.75, Math.PI / 2 + 0.1, { label: '小憩 · 望殿木椅', y: TEMPLE.padH });
  createBench(2.15, -53.0, Math.PI, { label: '小憩 · 古寺后庭', y: TEMPLE.padH });
  // 站牌旁的候车木椅：放在站前广场东侧、面朝站台（不再贴站牌太近，留出上台阶的通道）
  const st = createBench(STATION.x + 4.4, STATION.z + 0.5, Math.PI, { label: '小憩 · 候车木椅' });
  st.position.y = terrainHeight(STATION.x + 4.4, STATION.z + 0.5) - 0.02;
  refreshBenchSeats(st.userData.bench);
}

// =====================================================================
//  樱丘站牌（乡间小站）
// =====================================================================
function createStation() {
  const gy = terrainHeight(STATION.x, STATION.z) - 0.02;
  const g = placeArchGroup(STATION.x, gy, STATION.z, STATION.rot);
  const kit = createKit();
  const wood = '#6b4a36', woodL = '#f1dfc8', roofC = '#3a4a63';
  // 石基
  kit.box('stone', 0, 0.06, 0, 3.9, 0.24, 1.15, '#d8d0c2');
  kit.box('stone', 0, 0.2, 0, 3.6, 0.09, 0.95, '#efe9de');
  // 两根立柱与横枋
  for (const sx of [-1, 1]) {
    kit.box('woodDark', sx * 1.48, 1.56, 0, 0.2, 2.7, 0.2, wood);
    kit.box('stone', sx * 1.48, 0.34, 0, 0.36, 0.22, 0.36, '#cfc7b9');
    kit.box('plain', sx * 1.48, 2.83, 0, 0.3, 0.12, 0.3, '#e6b95f');
  }
  kit.box('woodDark', 0, 2.92, 0, 3.55, 0.2, 0.24, wood);
  kit.box('woodDark', 0, 1.06, 0, 3.25, 0.14, 0.18, wood);
  // 小屋顶
  addRoof(kit, {
    x: 0, y: 3.04, z: 0, w: 4.1, d: 1.95, ridgeLen: 2.2, h: 0.78, lift: 0.3, curve: 1.3,
    color: roofC, colorLow: '#465772', ribs: 5, ribAmp: 0.022, thickness: 0.1,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  // 站牌背板与木框
  kit.box('woodDark', 0, 2.0, -0.08, 3.1, 1.58, 0.1, wood);
  kit.box('plain', 0, 2.0, -0.14, 2.9, 1.38, 0.03, '#f6f0e2');
  // 顶灯小灯笼
  for (const sx of [-1, 1]) {
    const lx = sx * 1.95;
    kit.cyl('plain', lx, 2.86, 0.38, 0.012, 0.012, 0.32, '#352a26', 5);
    kit.sphere('lantern', lx, 2.58, 0.38, 0.17, '#ffe3bd', 0.88, 1.12, 0.88);
    kit.cyl('plain', lx, 2.77, 0.38, 0.08, 0.11, 0.04, '#2c2422', 10);
  }
  // 站牌边的木栅花槽
  kit.box('woodDark', 0, 0.42, 0.52, 2.6, 0.34, 0.4, '#b68661');
  for (let i = 0; i < 7; i++) {
    kit.sphere('plain', -1.05 + i * 0.35, 0.62, 0.54 + (i % 2) * 0.05, 0.14, i % 2 ? '#e78fa9' : '#f7c5d2', 1.25, 0.7, 1);
    kit.sphere('plain', -1.05 + i * 0.35 + 0.12, 0.6, 0.6, 0.1, '#7fae63', 1.2, 0.6, 1);
  }
  kit.build(g);
  addArchPlane(g, TEX.signStation, 2.72, 1.36, 0, 2.0, 0.0, 0, 0, { glow: 0.18 });
  // 背面也放一张稍小的站牌，方便回望
  addArchPlane(g, TEX.signStation, 2.5, 1.25, 0, 2.0, -0.165, Math.PI, 0, { glow: 0.12 });
  g.updateMatrixWorld(true);
  for (const sx of [-1, 1]) {
    const wp = g.localToWorld(new THREE.Vector3(sx * 1.95, 2.58, 0.38));
    addNightGlow(wp.x, wp.y, wp.z, 2.2, 0.6, '#ffab60');
    const pc = g.localToWorld(new THREE.Vector3(sx * 1.48, 0.4, 0));
    addCircleCollider(pc.x, pc.z, 0.36);
  }
  const wl = g.localToWorld(new THREE.Vector3(0, 2.2, 0.9));
  addWarmLight(wl.x, wl.y, wl.z, 1.5, 11, '#ffb066');
  const it = registerInteractable({
    id: 'station', label: '驻足 · 樱丘站牌', x: g.localToWorld(new THREE.Vector3(0, 1.5, 0.7)).x, y: gy + 1.5,
    z: g.localToWorld(new THREE.Vector3(0, 1.5, 0.7)).z, r: 3.0, kind: 'station', use: () => useStation(it)
  });
  g.userData.interactable = it;
  hitTargets.push(g);
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'station', town: 'sakura', x: STATION.x, z: STATION.z, w: 4.4, d: 2.2, rot: STATION.rot, label: '樱丘站牌' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(STATION.x, STATION.z, 2.3, 1.15, STATION.rot, terrainHeight(STATION.x, STATION.z) + 3.5, terrainHeight(STATION.x, STATION.z) - 0.4);
  return g;
}

function useStation(it) {
  if (it.cool > 0) return;
  it.cool = 1.2;
  it.count = (it.count || 0) + 1;
  if (!it.first) {
    it.first = true; addPetals(1);
    showToast('樱丘站 · 下一站春天', '木牌上写着「桜ヶ丘」，风替每一位旅人翻好了时刻表。', 'blue');
  } else {
    showToast('樱丘站 · 下一站春天', ['开往春天的慢车，永远还有一班。', '站牌边的花槽里，春天正在检票。', '从这里出发，每一站都开满樱花。'][it.count % 3], 'blue');
  }
}
