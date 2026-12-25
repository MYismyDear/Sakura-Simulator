/* =====================================================================
 *  05b · 朱红鸟居 / 风铃 / 春风茶屋
 * ===================================================================== */

const chimeObjs = [];

// ---- 玻璃风铃 ----
function createChime(parent, x, y, z, idx, tex) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  parent.add(pivot);
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 5),
    new THREE.MeshLambertMaterial({ color: srgb('#6b4a3c') }));
  str.position.y = -0.1; pivot.add(str);
  const profile = [
    new THREE.Vector2(0.016, 0.0), new THREE.Vector2(0.05, -0.02), new THREE.Vector2(0.085, -0.075),
    new THREE.Vector2(0.094, -0.14), new THREE.Vector2(0.076, -0.2), new THREE.Vector2(0.1, -0.24)
  ];
  const tintHex = ['#ffb8ce', '#9fd2ff', '#ffd9a6'][idx % 3];
  const emHex = ['#ff86ad', '#6fb2ff', '#ffb35e'][idx % 3];
  const bellMat = new THREE.MeshLambertMaterial({
    color: srgb(tintHex), emissive: srgb(emHex), emissiveIntensity: 0.34,
    transparent: true, opacity: 0.86, side: THREE.DoubleSide
  });
  const bell = new THREE.Mesh(new THREE.LatheGeometry(profile, 16), bellMat);
  bell.position.y = -0.2; bell.castShadow = false; pivot.add(bell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.012, 6, 18),
    new THREE.MeshLambertMaterial({ color: srgb('#fff4f7'), emissive: srgb(emHex), emissiveIntensity: 0.25 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.438; pivot.add(rim);
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6),
    new THREE.MeshLambertMaterial({ color: srgb('#e8c27a') }));
  clap.position.y = -0.5; pivot.add(clap);
  const strip = new THREE.Group(); strip.position.set(0, -0.52, 0); pivot.add(strip);
  const sMat = new THREE.MeshLambertMaterial({ map: TEX[tex], side: THREE.DoubleSide });
  sMat.emissive = new THREE.Color(1, 1, 1); sMat.emissiveMap = TEX[tex]; sMat.emissiveIntensity = 0.22;
  const s1 = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.34), sMat);
  s1.position.y = -0.17; strip.add(s1);
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.2), sMat);
  s2.position.set(0.025, -0.42, 0.012); s2.rotation.y = 0.35; strip.add(s2);
  const c = {
    pivot, strip, bell, phase: chimeObjs.length * 2.17 + 0.4, energy: 0, idx,
    world: new THREE.Vector3()
  };
  chimeObjs.push(c);
  return c;
}

function updateChimes(dt, time) {
  const wind = atmo ? atmo.wind : 1;
  for (const c of chimeObjs) {
    c.energy *= Math.exp(-dt * 1.3);
    if (c.energy < 0.002) c.energy = 0;
    const amb = 0.04 + 0.04 * wind;
    const sw = Math.sin(time * 2.25 + c.phase) * (amb + c.energy * 0.5) + c.energy * Math.sin(time * 9.2 + c.phase * 2.0) * 0.22;
    c.pivot.rotation.z = sw;
    c.pivot.rotation.x = Math.sin(time * 1.7 + c.phase * 1.3) * amb * 0.7 + c.energy * 0.15 * Math.sin(time * 7.1 + c.phase);
    c.strip.rotation.y = Math.sin(time * 1.5 + c.phase) * 0.18 + c.energy * 0.5 * Math.sin(time * 6.5 + c.phase);
    c.strip.rotation.x = -sw * 0.85 + Math.sin(time * 2.8 + c.phase) * 0.08 * (0.5 + c.energy);
  }
}

function useChime(it) {
  const c = it.chime;
  c.energy = Math.min(1.6, c.energy + 1.0);
  if (typeof audioChime === 'function') audioChime(c.idx, 0.9);
  if (typeof burstSparkles === 'function') burstSparkles(c.world.x, c.world.y, c.world.z, 14, { speed: 1.4, up: 1.0, life: 1.1, size: 1.6, color: '#ffe4ad' });
  if (typeof petalBurst === 'function') petalBurst(c.world.x, c.world.y + 0.25, c.world.z, 3);
  if (!it.toasted) {
    it.toasted = true;
    showToast('风铃轻响', '纸签随风轻曳，像是春天在低语', 'blue');
  }
}

// =====================================================================
//  朱红鸟居
// =====================================================================
function createTorii() {
  const gy = pathY(TORII_Z) - 0.03;
  const g = placeArchGroup(0, gy, TORII_Z, 0);
  const kit = createKit();
  const verm = '#cb4737', vermDeep = '#b03a2e', dark = '#2c3039';
  const H = 5.45;
  for (const sx of [-1, 1]) {
    const bx = sx * 2.52, tx = sx * 2.32;
    const tilt = Math.atan2(bx - tx, H);
    kit.cyl('stone', bx, 0.34, 0, 0.44, 0.5, 0.8, '#f0ebe1', 16);
    kit.cyl('plain', bx, 0.78, 0, 0.39, 0.44, 0.14, dark, 16);
    kit.cyl('plain', (bx + tx) / 2, -0.45 + H / 2, 0, 0.27, 0.335, H, verm, 18, 0, 0, sx * tilt);
    kit.cyl('plain', tx, 4.9, 0, 0.36, 0.34, 0.16, dark, 18);
    kit.cyl('plain', tx, 4.62, 0, 0.335, 0.315, 0.1, '#e7bc62', 18);
  }
  // 贯（下横梁）
  kit.box('plain', 0, 3.98, 0, 6.36, 0.34, 0.24, verm);
  for (const sx of [-1, 1]) {
    kit.box('plain', sx * 2.82, 3.98, 0, 0.15, 0.54, 0.32, dark);
    kit.box('plain', sx * 1.92, 3.98, 0, 0.14, 0.5, 0.3, dark);
  }
  // 额束与神额
  kit.box('plain', 0, 4.44, 0, 0.46, 0.72, 0.24, vermDeep);
  kit.box('plain', 0, 4.58, 0.13, 1.34, 0.68, 0.1, '#1d2130');
  kit.box('plain', 0, 4.93, 0.17, 1.38, 0.055, 0.07, '#e3b860');
  kit.box('plain', 0, 4.23, 0.17, 1.38, 0.055, 0.07, '#e3b860');
  kit.box('plain', -0.675, 4.58, 0.17, 0.055, 0.72, 0.07, '#e3b860');
  kit.box('plain', 0.675, 4.58, 0.17, 0.055, 0.72, 0.07, '#e3b860');
  // 岛木与笠木（向上反翘）
  function curveBeam(y0, span, liftH, hw, hh, color) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const x = lerp(-span, span, i / 14);
      const y = y0 + liftH * Math.pow(Math.abs(x) / span, 2.3);
      pts.push(new THREE.Vector3(x, y, 0));
    }
    kit.sweep('plain', pts, hw, hh, 0.26, color);
  }
  curveBeam(4.96, 3.16, 0.14, 0.2, 0.155, verm);
  curveBeam(5.21, 3.8, 0.46, 0.25, 0.19, vermDeep);
  curveBeam(5.52, 3.86, 0.52, 0.31, 0.115, dark);
  // 贯下小灯笼
  for (const sx of [-1, 1]) {
    const lx = sx * 1.32, ly = 3.42;
    kit.cyl('plain', lx, 3.71, 0.02, 0.01, 0.01, 0.22, '#352a26', 5);
    kit.cyl('plain', lx, 3.59, 0.02, 0.1, 0.13, 0.05, '#2b2523', 10);
    kit.sphere('lantern', lx, ly, 0.02, 0.2, '#ffe0b6', 0.86, 1.1, 0.86);
    kit.cyl('plain', lx, 3.22, 0.02, 0.09, 0.11, 0.05, '#2b2523', 10);
  }
  kit.build(g);
  addArchPlane(g, TEX.signTorii, 1.2, 0.5, 0, 4.58, 0.2, 0, 0, { glow: 0.3 });
  g.updateMatrixWorld(true);
  for (const sx of [-1, 1]) {
    const wp = g.localToWorld(new THREE.Vector3(sx * 1.32, 3.42, 0.24));
    addNightGlow(wp.x, wp.y, wp.z, 1.9, 0.5, '#ffad62');
    addCircleCollider(sx * 2.42, TORII_Z, 0.46);
  }
  addWarmLight(0, gy + 3.3, TORII_Z + 0.9, 1.5, 12, '#ffb066');
  const it = registerInteractable({
    id: 'torii', label: '合掌 · 参拜鸟居', x: 0, y: gy + 1, z: TORII_Z + 0.4, r: 3.3, kind: 'torii',
    use: () => useTorii(it)
  });
  g.userData.interactable = it;
  hitTargets.push(g);
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'torii', town: 'sakura', x: 0, z: TORII_Z, w: 7.8, d: 2.6, rot: 0, label: '参道鸟居' });
  return g;
}

function useTorii(it) {
  if (it.cool > 0) return;
  it.cool = 1.4;
  it.count = (it.count || 0) + 1;
  const gy = pathY(TORII_Z) + 1.0;
  if (typeof audioBellSoft === 'function') audioBellSoft();
  if (typeof burstSparkles === 'function') {
    burstSparkles(0, gy + 2.6, TORII_Z + 0.25, 26, { speed: 2.4, up: 2.2, life: 1.7, size: 2.0, color: '#ffe1a0', spread: 2.2, gravity: -0.6 });
  }
  if (typeof petalBurst === 'function') petalBurst(0, gy + 2.8, TORII_Z + 0.4, 9);
  if (!it.first) {
    it.first = true; addPetals(2);
    showToast('合掌祈愿', '风过鸟居，落樱为君让开一条花径', 'gold');
  } else {
    showToast('合掌祈愿', ['愿此春长驻', '花影常伴君行', '心之所向，皆是樱色'][it.count % 3], 'gold');
  }
}

// =====================================================================
//  春风茶屋（和风茶室 + 格子窗 + 暖帘 + 风铃 + 缘侧）
// =====================================================================
function createTeaHouse() {
  const g = placeArchGroup(TEA.x, TEA.padH - 0.02, TEA.z, TEA.rot);
  const kit = createKit();
  const frontZ = 2.7;
  // ---- 石基 ----
  kit.box('stone', 0, 0.16, 0.05, 9.3, 0.74, 6.2, '#ece6da');
  kit.box('stone', 0, -0.38, 0.05, 9.6, 0.5, 6.5, '#d6cfc2');
  // ---- 缘侧木台 ----
  kit.box('wood', 0, 0.56, 3.58, 10.2, 0.12, 1.78, '#f8ecdc');
  kit.box('woodDark', 0, 0.48, 4.49, 10.24, 0.2, 0.1, '#cbb5a8');
  for (let i = 0; i < 9; i++) kit.box('plain', 0, 0.624, 2.82 + i * 0.19, 10.16, 0.01, 0.022, '#6c5044');
  for (const x of [-4.85, -2.9, -1.0, 1.0, 2.9, 4.85]) {
    kit.box('woodDark', x, 0.22, 4.36, 0.16, 0.62, 0.16, '#cbb5a8');
    kit.box('woodDark', x, 0.22, 2.86, 0.16, 0.62, 0.16, '#cbb5a8');
  }
  kit.box('wood', 0, 0.44, 4.72, 3.0, 0.15, 0.46, '#f3e4cf');
  kit.box('wood', 0, 0.24, 5.06, 3.15, 0.15, 0.46, '#eddec8');
  kit.box('plain', -1.56, 0.22, 4.85, 0.08, 0.5, 0.78, '#3a2a25');
  kit.box('plain', 1.56, 0.22, 4.85, 0.08, 0.5, 0.78, '#3a2a25');
  // ---- 主体墙板 ----
  kit.box('plaster', -4.3, 2.1, 0, 0.14, 2.9, 5.4, '#ffffff');
  kit.box('plaster', 4.3, 2.1, 0, 0.14, 2.9, 5.4, '#ffffff');
  kit.box('plaster', 0, 2.1, -2.7, 8.5, 2.9, 0.14, '#ffffff');
  kit.box('woodDark', -4.32, 0.86, 0, 0.16, 0.5, 5.3, '#dcc9ba');
  kit.box('woodDark', 4.32, 0.86, 0, 0.16, 0.5, 5.3, '#dcc9ba');
  kit.box('woodDark', 0, 0.86, -2.72, 8.4, 0.5, 0.16, '#dcc9ba');
  for (const x of [-4.24, -2.18, -1.1, 1.1, 2.18, 4.24]) {
    kit.box('woodDark', x, 2.06, frontZ - 0.04, 0.22, 2.86, 0.24, '#ead9cc');
  }
  for (const y of [0.95, 2.42, 3.38]) kit.box('woodDark', 0, y, frontZ - 0.04, 8.7, 0.17, 0.22, y > 3 ? '#dcc7b8' : '#eeddd0');
  // ---- 格子窗 ----
  function latticeWindow(cx, cy, w, h, z, glowCol, bars) {
    kit.box('glow', cx, cy, z, w, h, 0.05, glowCol);
    kit.box('woodDark', cx, cy + h / 2 + 0.045, z + 0.05, w + 0.18, 0.1, 0.13, '#e0ccbd');
    kit.box('woodDark', cx, cy - h / 2 - 0.045, z + 0.05, w + 0.18, 0.1, 0.13, '#e0ccbd');
    kit.box('woodDark', cx - w / 2 - 0.045, cy, z + 0.05, 0.09, h + 0.18, 0.13, '#e0ccbd');
    kit.box('woodDark', cx + w / 2 + 0.045, cy, z + 0.05, 0.09, h + 0.18, 0.13, '#e0ccbd');
    for (let i = 1; i < bars; i++) kit.box('woodDark', cx - w / 2 + i * w / bars, cy, z + 0.055, 0.04, h, 0.07, '#d7bdab');
    for (let i = 1; i < 3; i++) kit.box('woodDark', cx, cy - h / 2 + i * h / 3, z + 0.06, w, 0.045, 0.08, '#d7bdab');
  }
  latticeWindow(-3.21, 2.16, 1.72, 1.9, frontZ - 0.06, '#ffe0b4', 9);
  latticeWindow(3.21, 2.16, 1.72, 1.9, frontZ - 0.06, '#ffd8a6', 9);
  kit.box('woodDark', -3.21, 1.2, frontZ - 0.03, 1.86, 0.4, 0.13, '#dcc7b8');
  kit.box('woodDark', 3.21, 1.2, frontZ - 0.03, 1.86, 0.4, 0.13, '#dcc7b8');
  kit.box('plaster', -1.64, 2.0, frontZ - 0.06, 0.96, 2.7, 0.1, '#f5edde');
  kit.box('plaster', 1.64, 2.0, frontZ - 0.06, 0.96, 2.7, 0.1, '#f5edde');
  // 木牌菜单与甘味招牌
  kit.box('woodDark', -1.64, 2.05, frontZ + 0.0, 0.74, 0.95, 0.06, '#ecdacb');
  kit.box('plain', 1.64, 2.02, frontZ - 0.01, 0.64, 0.92, 0.07, '#2f2623');
  kit.box('plain', 1.64, 2.5, frontZ + 0.025, 0.7, 0.045, 0.06, '#e1b25c');
  kit.box('plain', 1.64, 1.54, frontZ + 0.025, 0.7, 0.045, 0.06, '#e1b25c');
  // ---- 门洞与室内 ----
  kit.box('glow', 0, 1.95, frontZ - 0.32, 2.12, 2.72, 0.06, '#ffd096');
  kit.box('plain', -1.06, 1.95, frontZ - 0.2, 0.14, 2.76, 0.26, '#2c211e');
  kit.box('plain', 1.06, 1.95, frontZ - 0.2, 0.14, 2.76, 0.26, '#2c211e');
  kit.box('plain', 0, 3.34, frontZ - 0.16, 2.26, 0.16, 0.3, '#2c211e');
  kit.box('woodDark', 0, 1.22, frontZ - 0.46, 1.86, 0.9, 0.18, '#e6d3c3');
  kit.box('plain', 0, 1.7, frontZ - 0.46, 1.94, 0.06, 0.25, '#b5443b');
  kit.sphere('plain', -0.48, 1.92, frontZ - 0.5, 0.11, '#f5ead8', 1.1, 0.9, 1.1);
  kit.sphere('plain', 0.12, 1.84, frontZ - 0.5, 0.075, '#8aa66a', 1, 1.1, 1);
  kit.sphere('plain', 0.55, 1.86, frontZ - 0.52, 0.07, '#f0b6c6', 1, 1.1, 1);
  // ---- 侧面木构与格子窗 ----
  for (const sx of [-1, 1]) {
    const wx = sx * 4.36;
    for (const z of [-2.62, -0.8, 0.95, 2.62]) kit.box('woodDark', wx, 2.05, z, 0.2, 2.86, 0.2, '#ead9cc');
    for (const y of [0.95, 2.42, 3.38]) kit.box('woodDark', wx, y, 0, 0.2, 0.16, 5.34, '#e6d3c4');
    kit.box('glow', wx + sx * 0.02, 2.2, 0.07, 0.06, 1.25, 1.5, '#ffd8a4');
    for (let i = -2; i <= 2; i++) kit.box('woodDark', wx + sx * 0.08, 2.2, 0.07 + i * 0.25, 0.07, 1.3, 0.045, '#d6bca9');
    kit.box('woodDark', wx + sx * 0.08, 2.2, 0.07, 0.07, 0.05, 1.56, '#d6bca9');
    kit.box('woodDark', wx + sx * 0.08, 2.85, 0.07, 0.13, 0.1, 1.68, '#e2cdbd');
    kit.box('woodDark', wx + sx * 0.08, 1.55, 0.07, 0.13, 0.1, 1.68, '#e2cdbd');
  }
  // ---- 匾额 ----
  kit.box('woodDark', 0, 3.62, 3.04, 2.12, 0.6, 0.09, '#eedfd0');
  kit.box('plain', -0.9, 3.78, 2.94, 0.024, 0.024, 0.36, '#3b2e2a', -0.75, 0, 0);
  kit.box('plain', 0.9, 3.78, 2.94, 0.024, 0.024, 0.36, '#3b2e2a', -0.75, 0, 0);
  // ---- 屋檐椽木与主屋顶 ----
  addRafters(kit, -5.55, 5.55, 3.46, 4.02, 23, 0.68, '#cfb6a4');
  addRoof(kit, {
    x: 0, y: 3.55, z: 0, w: 11.8, d: 8.75, ridgeLen: 5.1, h: 2.62, lift: 0.62, curve: 1.46,
    color: '#3a4a63', colorLow: '#46576f', ribs: 9, ribAmp: 0.03, thickness: 0.16,
    fascia: '#f3ead8', under: '#4c3229', ridgeColor: '#2a3548', ornament: '#2a3548', goldTips: true, ridgeJewel: true
  });
  // ---- 檐下灯笼 ----
  const lanternLocal = [];
  for (const sx of [-1, 1]) {
    const lx = sx * 4.82, lz = 4.16, ly = 2.84;
    kit.cyl('plain', lx, 3.32, lz, 0.012, 0.012, 0.38, '#352a26', 5);
    kit.cyl('plain', lx, 3.06, lz, 0.15, 0.2, 0.07, '#2c2422', 12);
    kit.sphere('lantern', lx, ly, lz, 0.3, '#ffe1ba', 0.86, 1.12, 0.86);
    for (const dy of [-0.15, 0, 0.15]) kit.torus('plain', lx, ly + dy, lz, 0.258 * Math.sqrt(Math.max(0.1, 1 - Math.pow(dy / 0.336, 2))) + 0.006, 0.008, '#a85c3e', Math.PI / 2);
    kit.cyl('plain', lx, 2.52, lz, 0.14, 0.16, 0.06, '#2c2422', 12);
    kit.cyl('plain', lx, 2.43, lz, 0.02, 0.03, 0.14, '#d9a04c', 6);
    lanternLocal.push([lx, ly, lz]);
  }
  kit.cyl('plain', 0, 3.4, frontZ + 0.11, 0.028, 0.028, 2.72, '#4a352b', 6, 0, 0, Math.PI / 2);
  kit.build(g);
  // ---- 文字与布帘 ----
  addArchPlane(g, TEX.signTea, 1.98, 0.52, 0, 3.62, 3.1, 0, 0, { glow: 0.32 });
  addArchPlane(g, TEX.signTeaHouseMenu, 0.62, 0.82, -1.64, 2.05, frontZ + 0.045, 0, 0, { glow: 0.16 });
  addArchPlane(g, TEX.signSweets, 0.48, 0.66, 1.64, 2.02, frontZ + 0.04, 0, 0, { glow: 0.22 });
  addArchPlane(g, TEX.norenIndigo, 1.06, 0.72, 0, 3.02, frontZ + 0.12, 0, 0, { glow: 0.24 });
  addArchPlane(g, TEX.norenCream, 0.8, 0.6, -0.95, 3.08, frontZ + 0.1, 0, 0, { glow: 0.2 });
  addArchPlane(g, TEX.norenRed, 0.8, 0.6, 0.95, 3.08, frontZ + 0.1, 0, 0, { glow: 0.2 });
  // ---- 风铃 ----
  const c1 = createChime(g, -3.34, 3.48, 4.02, 0, 'tanzaku1');
  const c2 = createChime(g, -1.72, 3.48, 4.1, 1, 'tanzaku2');
  const c3 = createChime(g, 3.36, 3.48, 4.04, 2, 'tanzaku1');
  g.updateMatrixWorld(true);
  for (const L of lanternLocal) {
    const wp = g.localToWorld(new THREE.Vector3(L[0], L[1], L[2]));
    addNightGlow(wp.x, wp.y, wp.z, 3.4, 0.55, '#ffab60');
  }
  const wc = g.localToWorld(new THREE.Vector3(0.8, 2.9, 3.2));
  addWarmLight(wc.x, wc.y, wc.z, 2.0, 15, '#ffb06a');
  [c1, c2, c3].forEach((c, i) => {
    c.world.copy(c.pivot.position).add(new THREE.Vector3(0, -0.46, 0)).applyMatrix4(g.matrixWorld);
    const chIt = registerInteractable({
      id: 'chime-' + i, label: '轻触风铃', x: c.world.x, y: c.world.y, z: c.world.z, r: 2.4,
      chime: c, use: useChime, kind: 'chime'
    });
    c.pivot.userData.interactable = chIt;
    hitTargets.push(c.pivot);
  });
  const itTea = registerInteractable({
    id: 'teahouse', label: '驻足 · 春风茶屋', x: g.localToWorld(new THREE.Vector3(0, 1.2, 5.9)).x,
    y: TEA.padH + 1.2, z: g.localToWorld(new THREE.Vector3(0, 1.2, 5.9)).z, r: 2.7, kind: 'teahouse',
    use: () => useTeaHouse(itTea)
  });
  g.userData.interactable = itTea;
  hitTargets.push(g);
  const ob = g.localToWorld(new THREE.Vector3(0, 0, 1.15));
  addOBBCollider(ob.x, ob.z, 5.12, 4.3, TEA.rot);
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'tea', town: 'sakura', x: TEA.x, z: TEA.z, w: 12.0, d: 9.2, rot: TEA.rot, label: '春风茶屋' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(TEA.x, TEA.z, 6.6, 5.1, TEA.rot, TEA.padH + 6.6, TEA.padH - 0.8);
  return g;
}

function useTeaHouse(it) {
  if (it.cool > 0) return;
  it.cool = 2.0;
  if (typeof audioChime === 'function') audioChime(2, 0.5);
  if (!it.first) {
    it.first = true; addPetals(1);
    showToast('春风茶屋', '樱饼两三枚，新茶一盏，窗外春风正暖。', 'blue');
  } else {
    showToast('春风茶屋', ['今日抹茶，点得恰好。', '檐下风铃，正数着来往的春风。', '花见团子，还是三色的最上镜。'][Math.floor(Math.random() * 3)], 'blue');
  }
}
