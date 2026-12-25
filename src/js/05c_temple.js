/* =====================================================================
 *  05c · 古寺樱云殿 / 梵钟钟楼 / 五重塔
 * ===================================================================== */

const bellState = { group: null, bell: null, logGroup: null, swing: 0, logSwing: 0, center: new THREE.Vector3() };

// =====================================================================
//  古寺 · 樱云殿
// =====================================================================
function createTemple() {
  const g = placeArchGroup(TEMPLE.x, TEMPLE.padH - 0.02, TEMPLE.z, 0);
  const kit = createKit();
  const verm = '#cf4a39', vermD = '#b63c30', gold = '#eec05e', dark = '#2e2523';
  // ---- 双层石基 ----
  kit.box('stone', 0, 0.32, 0.3, 17.4, 1.6, 12.4, '#ede7db');
  kit.box('stone', 0, 1.11, 0.3, 17.75, 0.14, 12.75, '#d9d2c4');
  kit.box('stone', 0, 1.34, 0.2, 14.6, 0.46, 9.9, '#f4efe5');
  kit.box('stone', 0, 1.56, 0.2, 14.9, 0.1, 10.2, '#ddd6c8');
  // 石阶（向下延伸，贴合山坡）
  for (let i = 0; i < 6; i++) {
    const topY = 1.05 - i * 0.18, zc = 6.5 + i * 0.46;
    kit.box('stone', 0, (topY - 1.7) / 2, zc, 4.9, topY + 1.7, 0.52, i % 2 ? '#e8e2d5' : '#f0ebe0');
  }
  for (const sx of [-1, 1]) {
    kit.box('stone', sx * 2.72, 0.15, 7.75, 0.42, 2.4, 2.9, '#e2dbcd');
    // 石栏杆
    for (const z of [6.68, 7.8, 8.95]) {
      const top = z < 7.2 ? 1.55 : (z < 8.3 ? 1.12 : 0.72);
      kit.box('plain', sx * 2.78, (top - 0.35) / 2, z, 0.26, top + 0.35, 0.26, '#e9e3d7');
      kit.sphere('plain', sx * 2.78, top + 0.16, z, 0.16, '#e9e3d7', 1, 1.25, 1);
    }
    const railPts = [
      new THREE.Vector3(sx * 2.78, 1.62, 6.68), new THREE.Vector3(sx * 2.78, 1.2, 7.8), new THREE.Vector3(sx * 2.78, 0.8, 8.95)
    ];
    kit.sweep('plain', railPts, 0.11, 0.12, 0.3, '#ebe5d9');
  }
  // ---- 缘侧木台 ----
  kit.box('wood', 0, 1.62, 3.95, 12.3, 0.14, 1.62, '#f8ecdc');
  for (let i = 0; i < 7; i++) kit.box('plain', 0, 1.692, 3.28 + i * 0.22, 12.2, 0.01, 0.025, '#6f5244');
  kit.box('woodDark', 0, 1.52, 4.74, 12.34, 0.2, 0.1, '#cdb7a8');
  // ---- 殿身墙板 ----
  kit.box('plaster', 0, 3.56, -3.25, 10.4, 4.1, 0.18, '#ffffff');
  kit.box('plaster', -5.2, 3.56, -0.2, 0.18, 4.1, 6.1, '#ffffff');
  kit.box('plaster', 5.2, 3.56, -0.2, 0.18, 4.1, 6.1, '#ffffff');
  kit.box('plaster', -4.38, 3.56, 2.8, 1.6, 4.1, 0.16, '#ffffff');
  kit.box('plaster', 4.38, 3.56, 2.8, 1.6, 4.1, 0.16, '#ffffff');
  // 侧墙与后墙木框
  for (const sx of [-1, 1]) {
    for (const z of [-3.15, -1.55, 0.05, 1.65, 2.85]) kit.box('woodDark', sx * 5.3, 3.56, z, 0.22, 4.1, 0.22, '#f2dfd1');
    for (const y of [1.75, 3.35, 5.2]) kit.box('woodDark', sx * 5.3, y, -0.2, 0.22, 0.18, 6.0, '#f2dfd1');
    // 侧墙小窗
    kit.box('glow', sx * 5.3, 4.1, 0.75, 0.06, 1.0, 1.15, '#ffd79d');
    for (const dz of [-0.3, 0, 0.3]) kit.box('woodDark', sx * 5.36, 4.1, 0.75 + dz, 0.07, 1.05, 0.045, '#e2cbb9');
    kit.box('woodDark', sx * 5.36, 4.1, 0.75, 0.07, 0.045, 1.25, '#e2cbb9');
  }
  for (const x of [-3.9, -1.3, 1.3, 3.9]) kit.box('woodDark', x, 3.56, -3.36, 0.22, 4.1, 0.2, '#f2dfd1');
  for (const y of [1.75, 3.35, 5.2]) kit.box('woodDark', 0, y, -3.36, 10.2, 0.18, 0.2, '#f2dfd1');
  // 正面两侧格子窗
  for (const sx of [-1, 1]) {
    kit.box('glow', sx * 4.38, 4.0, 2.9, 1.06, 1.35, 0.06, '#ffd89e');
    for (let k = -2; k <= 2; k++) kit.box('woodDark', sx * 4.38 + k * 0.19, 4.0, 2.95, 0.05, 1.4, 0.07, '#e4ccba');
    kit.box('woodDark', sx * 4.38, 4.0, 2.95, 1.15, 0.05, 0.07, '#e4ccba');
    kit.box('woodDark', sx * 4.38, 1.25, 2.9, 1.6, 0.62, 0.14, '#e9d4c3');
  }
  // ---- 内殿暖光与佛像剪影 ----
  kit.box('glow', 0, 3.4, 2.52, 6.7, 3.72, 0.06, '#ffcf8a');
  kit.box('glow', 0, 3.75, 2.66, 1.55, 1.9, 0.05, '#ffe4ae');
  kit.box('plain', 0, 1.95, 2.78, 2.4, 0.6, 0.55, '#5f352b');
  kit.box('plain', 0, 2.32, 2.78, 1.9, 0.16, 0.5, gold);
  kit.sphere('plain', 0, 2.62, 2.86, 0.56, '#f0c878', 1.2, 0.42, 0.72);
  kit.sphere('plain', 0, 3.3, 2.9, 0.52, '#e6b255', 0.92, 1.05, 0.58);
  kit.sphere('plain', 0, 3.88, 2.94, 0.25, '#f0c26a', 1, 1.12, 0.9);
  kit.torus('plain', 0, 3.95, 3.08, 0.44, 0.035, '#ffe19a');
  kit.torus('plain', 0, 3.95, 3.08, 0.56, 0.02, '#ffd88c');
  kit.cyl('plain', -0.72, 2.95, 2.86, 0.055, 0.07, 0.95, '#e7bc62', 8);
  kit.cyl('plain', 0.72, 2.95, 2.86, 0.055, 0.07, 0.95, '#e7bc62', 8);
  kit.sphere('plain', -0.72, 3.46, 2.86, 0.085, '#ffe19a');
  kit.sphere('plain', 0.72, 3.46, 2.86, 0.085, '#ffe19a');
  // 殿内朱柱列（前排 + 后排）
  for (const x of [-5.3, -3.18, -1.06, 1.06, 3.18, 5.3]) {
    kit.cyl('stone', x, 1.84, 3.78, 0.4, 0.44, 0.22, '#ebe5d9', 14);
    kit.cyl('plain', x, 3.66, 3.78, 0.25, 0.3, 4.05, verm, 16);
    kit.cyl('plain', x, 5.28, 3.78, 0.315, 0.3, 0.12, gold, 16);
    kit.cyl('plain', x, 3.66, -3.48, 0.25, 0.3, 4.05, vermD, 14);
  }
  // 额枋与斗拱
  kit.box('plain', 0, 5.08, 3.78, 11.2, 0.34, 0.34, '#c94637');
  kit.box('plain', 0, 4.78, 3.78, 11.0, 0.16, 0.26, '#b73d31');
  kit.box('plaster', 0, 5.52, 3.66, 10.9, 0.52, 0.22, '#ffffff');
  for (const x of [-5.3, -3.18, -1.06, 1.06, 3.18, 5.3]) {
    kit.box('plain', x, 5.62, 3.82, 0.96, 0.17, 0.86, '#dcaa4e');
    kit.box('plain', x, 5.79, 3.9, 1.26, 0.17, 0.98, verm);
    kit.box('plain', x, 5.95, 3.98, 1.54, 0.16, 1.1, gold);
    // 柱间小斗拱
    if (x < 4) kit.box('plain', x + 1.06, 5.7, 3.86, 0.6, 0.24, 0.72, vermD);
  }
  // 后排与侧面额枋
  kit.box('plain', 0, 5.08, -3.48, 11.0, 0.34, 0.34, '#b83e32');
  for (const sx of [-1, 1]) kit.box('plain', sx * 5.28, 5.08, -0.2, 0.32, 0.32, 6.5, '#b83e32');
  // ---- 檐下椽木与两重屋顶 ----
  addRafters(kit, -8.3, 8.3, 5.98, 5.92, 30, 0.88, '#d0b8a5');
  addRoof(kit, {
    x: 0, y: 6.1, z: -0.3, w: 17.6, d: 13.2, ridgeLen: 7.4, h: 2.62, lift: 1.0, curve: 1.5,
    color: '#36455f', colorLow: '#42536e', ribs: 11, ribAmp: 0.034, thickness: 0.2,
    fascia: '#f4ecdc', under: '#4a2f27', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  });
  // 上层阁楼
  kit.box('plaster', 0, 9.45, -0.6, 8.8, 2.0, 5.0, '#ffffff');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('plain', sx * 4.46, 9.45, -0.6 + sz * 2.56, 0.26, 2.0, 0.26, verm);
  }
  kit.box('plain', 0, 8.62, 1.92, 9.1, 0.2, 0.18, '#b83e32');
  kit.box('plain', 0, 10.28, 1.92, 9.1, 0.22, 0.2, '#c94637');
  kit.box('plain', 0, 8.62, -3.12, 9.1, 0.2, 0.18, '#b83e32');
  kit.box('plain', 0, 10.28, -3.12, 9.1, 0.22, 0.2, '#c94637');
  for (const x of [-3.3, -1.65, 0, 1.65, 3.3]) {
    kit.box('glow', x, 9.48, 1.96, 0.98, 0.95, 0.06, '#ffd699');
    for (const dx of [-0.24, 0.24]) kit.box('woodDark', x + dx, 9.48, 2.01, 0.045, 1.0, 0.06, '#e0c8b6');
    kit.box('woodDark', x, 9.48, 2.01, 1.04, 0.045, 0.06, '#e0c8b6');
    kit.box('woodDark', x, 9.48, 2.01, 0.09, 1.05, 0.08, '#e0c8b6');
  }
  for (const sx of [-1, 1]) {
    kit.box('plain', sx * 4.46, 9.48, -0.5, 0.18, 2.0, 0.24, verm);
    for (const z of [-1.9, -0.6, 0.7]) {
      kit.box('glow', sx * 4.46, 9.48, z, 0.06, 0.9, 1.05, '#ffd699');
      for (const dz of [-0.27, 0.27]) kit.box('woodDark', sx * 4.51, 9.48, z + dz, 0.06, 0.95, 0.045, '#e0c8b6');
      kit.box('woodDark', sx * 4.51, 9.48, z, 0.06, 0.045, 1.12, '#e0c8b6');
    }
  }
  addRoof(kit, {
    x: 0, y: 10.38, z: -0.6, w: 13.0, d: 8.6, ridgeLen: 4.6, h: 2.92, lift: 0.92, curve: 1.46,
    color: '#36455f', colorLow: '#42536e', ribs: 9, ribAmp: 0.034, thickness: 0.19,
    fascia: '#f4ecdc', under: '#4a2f27', ridgeColor: '#273247', ornament: '#273247', goldTips: true
  });
  // 脊上宝珠
  kit.sphere('plain', 0, 13.8, -0.6, 0.27, gold, 1, 1.1, 1);
  kit.cyl('plain', 0, 13.52, -0.6, 0.3, 0.2, 0.2, '#d9a54c', 12);
  kit.cone('plain', 0, 14.2, -0.6, 0.11, 0.46, '#f5cd72', 10);
  kit.sphere('plain', 0, 14.5, -0.6, 0.07, '#ffe49a');
  // ---- 檐下大灯笼 ----
  const lanternLocal = [];
  for (const sx of [-1, 1]) {
    const lx = sx * 2.12, lz = 4.46, ly = 4.62;
    kit.cyl('plain', lx, 6.25, lz, 0.016, 0.016, 1.9, '#352a26', 5);
    kit.cyl('plain', lx, 5.3, lz, 0.19, 0.26, 0.1, '#2c2422', 14);
    kit.sphere('lantern', lx, ly, lz, 0.4, '#ffe2ba', 0.9, 1.16, 0.9);
    for (const dy of [-0.2, 0, 0.2]) kit.torus('plain', lx, ly + dy, lz, (0.36 * Math.sqrt(Math.max(0.1, 1 - Math.pow(dy / 0.464, 2)))) + 0.006, 0.01, '#a85c3e', Math.PI / 2);
    kit.cyl('plain', lx, 4.05, lz, 0.19, 0.22, 0.08, '#2c2422', 14);
    kit.cyl('plain', lx, 3.9, lz, 0.025, 0.04, 0.24, '#dba350', 6);
    lanternLocal.push([lx, ly, lz]);
  }
  kit.build(g);
  g.updateMatrixWorld(true);
  for (const L of lanternLocal) {
    const wp = g.localToWorld(new THREE.Vector3(L[0], L[1], L[2]));
    addNightGlow(wp.x, wp.y, wp.z, 5.0, 0.6, '#ffab60');
  }
  const wc = g.localToWorld(new THREE.Vector3(0, 4.8, 5.4));
  addWarmLight(wc.x, wc.y, wc.z, 2.6, 22, '#ffae66');
  // 碰撞：台基与石阶
  addOBBCollider(TEMPLE.x, TEMPLE.z + 0.3, 8.95, 6.4, 0);
  addOBBCollider(TEMPLE.x, TEMPLE.z + 7.72, 2.9, 1.65, 0);
  const it = registerInteractable({
    id: 'temple', label: '瞻仰 · 古寺樱云殿', x: TEMPLE.x, y: TEMPLE.padH + 1.2, z: TEMPLE.z + 10.2, r: 3.4,
    kind: 'temple', use: () => useTemple(it)
  });
  g.userData.interactable = it;
  hitTargets.push(g);
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'temple', town: 'sakura', x: TEMPLE.x, z: TEMPLE.z, w: 17.8, d: 13.4, rot: 0, label: '古寺 · 樱云殿' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(TEMPLE.x, TEMPLE.z, 9.6, 7.4, 0, TEMPLE.padH + 11.2, TEMPLE.padH - 0.8);;
  return g;
}

function useTemple(it) {
  if (it.cool > 0) return;
  it.cool = 2.2;
  if (typeof petalBurst === 'function') petalBurst(it.x, it.y + 3.4, it.z, 7);
  if (!it.first) { it.first = true; addPetals(2); showToast('古寺 · 樱云殿', '钟声未歇，庭中樱雪已落满石阶。', 'gold'); }
  else showToast('古寺 · 樱云殿', ['殿前樱云低垂，像是替春天守门。', '风过重檐，檐角的风铎轻轻一响。', '阶上落花无人扫，自有春风来翻书。'][Math.floor(Math.random() * 3)], 'gold');
}

// =====================================================================
//  梵钟钟楼
// =====================================================================
function createBell() {
  const bx = 14.7, bz = -42.4;
  const gy = terrainHeight(bx, bz) - 0.08;
  const g = placeArchGroup(bx, gy, bz, -0.52);
  const kit = createKit();
  // 石台
  kit.box('stone', 0, -0.25, 0, 2.7, 2.0, 2.7, '#ebe5d9');
  kit.box('stone', 0, 0.73, 0, 2.9, 0.16, 2.9, '#f2ede2');
  // 木柱与横梁
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    kit.box('woodDark', sx * 0.98, 2.25, sz * 0.98, 0.24, 3.2, 0.24, '#f2ddcd');
    kit.box('plain', sx * 0.98, 0.95, sz * 0.98, 0.34, 0.34, 0.34, '#e5b85c');
  }
  for (const sz of [-1, 1]) kit.box('woodDark', 0, 3.74, sz * 0.98, 2.55, 0.28, 0.26, '#edd8c8');
  for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.98, 3.74, 0, 0.26, 0.28, 2.22, '#edd8c8');
  kit.box('woodDark', 0, 3.98, 0, 2.85, 0.24, 0.3, '#f0dccd');
  // 斗拱
  for (const sx of [-1, 1]) {
    kit.box('plain', sx * 0.98, 4.2, 0, 0.62, 0.18, 0.7, '#d9a54c');
    kit.box('plain', sx * 0.98, 4.36, 0, 0.86, 0.16, 0.9, '#c94637');
  }
  addRoof(kit, {
    x: 0, y: 4.44, z: 0, w: 3.95, d: 3.35, ridgeLen: 1.55, h: 1.18, lift: 0.48, curve: 1.4,
    color: '#3a4962', colorLow: '#465772', ribs: 6, ribAmp: 0.026, thickness: 0.13,
    fascia: '#f4ecdc', under: '#4a2f27', ridgeColor: '#283349', ornament: '#283349', goldTips: true, ridgeJewel: true
  });
  kit.build(g);
  // 梵钟（独立网格，便于摆动）
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0, 3.62, 0);
  g.add(bellGroup);
  const prof = [
    new THREE.Vector2(0.1, 0.0), new THREE.Vector2(0.24, -0.05), new THREE.Vector2(0.31, -0.2),
    new THREE.Vector2(0.34, -0.62), new THREE.Vector2(0.385, -1.02), new THREE.Vector2(0.45, -1.2),
    new THREE.Vector2(0.41, -1.24), new THREE.Vector2(0.34, -1.12)
  ];
  const bellMat = new THREE.MeshLambertMaterial({ color: srgb('#6c7a66'), emissive: srgb('#1c241f'), emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const bellBody = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), bellMat);
  bellBody.castShadow = true; bellGroup.add(bellBody);
  const trimMat = new THREE.MeshLambertMaterial({ color: srgb('#e2b55c'), emissive: srgb('#6e4a1c'), emissiveIntensity: 0.35 });
  for (const yy of [-0.34, -0.78, -1.16]) {
    const rr = yy === -1.16 ? 0.44 : (yy === -0.78 ? 0.36 : 0.325);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 6, 22), trimMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = yy; bellGroup.add(ring);
  }
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 7, 16), bellMat);
  loop.position.y = 0.14; bellGroup.add(loop);
  const link = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 6), new THREE.MeshLambertMaterial({ color: srgb('#4a4038') }));
  link.position.y = 0.3; bellGroup.add(link);
  // 撞木（独立组，可摆动）
  const logGroup = new THREE.Group();
  logGroup.position.set(0, 3.98, 0);
  g.add(logGroup);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 2.4, 10), new THREE.MeshLambertMaterial({ color: srgb('#8f5f45') }));
  log.rotation.z = Math.PI / 2; log.position.set(1.28, -1.28, 0.18); log.castShadow = true; logGroup.add(log);
  const capMat = new THREE.MeshLambertMaterial({ color: srgb('#3a2a25') });
  for (const xx of [0.08, 2.48]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 10), capMat);
    c.rotation.z = Math.PI / 2; c.position.set(xx, -1.28, 0.18); logGroup.add(c);
  }
  const ropeMat = new THREE.MeshLambertMaterial({ color: srgb('#e5d5b8') });
  for (const xx of [0.8, 1.9]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 5), ropeMat);
    rope.position.set(xx, -0.64, 0.18); logGroup.add(rope);
  }
  g.updateMatrixWorld(true);
  // 夜灯与碰撞
  const lp = g.localToWorld(new THREE.Vector3(0, 3.2, 1.2));
  addNightGlow(lp.x, lp.y, lp.z, 3.2, 0.5, '#ffb168');
  addWarmLight(g.localToWorld(new THREE.Vector3(0, 3.0, 2.2)).x, gy + 3.0, g.localToWorld(new THREE.Vector3(0, 3.0, 2.2)).z, 1.8, 15, '#ffb066');
  addCircleCollider(bx, bz, 1.75);
  bellState.group = g; bellState.bell = bellGroup; bellState.logGroup = logGroup;
  bellState.center.copy(g.localToWorld(new THREE.Vector3(0, 3.0, 0)));
  const it = registerInteractable({
    id: 'bell', label: '撞响 · 古寺梵钟', x: g.localToWorld(new THREE.Vector3(0, 2.2, 2.2)).x, y: gy + 2.2,
    z: g.localToWorld(new THREE.Vector3(0, 2.2, 2.2)).z, r: 2.9, kind: 'bell', use: () => useBell(it)
  });
  g.userData.interactable = it;
  hitTargets.push(g);
  if (typeof registerMapBuilding === 'function') registerMapBuilding({ kind: 'bell', town: 'sakura', x: bx, z: bz, w: 4.0, d: 4.0, rot: -0.52, label: '梵钟钟楼' });
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(bx, bz, 2.3, 2.3, -0.52, gy + 6.9, gy - 0.8);
  return g;
}

function useBell(it) {
  if (it.cool > 0 || bellState.swing > 0.4) return;
  it.cool = 2.6;
  bellState.swing = 1;
  bellState.logSwing = 1;
  if (typeof audioBell === 'function') audioBell();
  const c = bellState.center;
  if (typeof burstSparkles === 'function') {
    burstSparkles(c.x, c.y, c.z, 36, { speed: 3.4, up: 1.4, life: 2.0, size: 2.0, color: '#ffe4ad', spread: 1.2, gravity: 0.2, drag: 1.2 });
    for (let k = 0; k < 3; k++) {
      burstSparkles(c.x, c.y, c.z, 12, { speed: 1.2 + k * 0.9, up: 0.3, life: 1.6, size: 1.4, color: '#fff2d6', spread: 3.0, ring: true, gravity: 0.0, drag: 2.2 });
    }
  }
  if (typeof petalBurst === 'function') petalBurst(c.x, c.y - 0.8, c.z + 0.8, 12);
  if (typeof boostBirds === 'function') boostBirds(9);
  addPetals(1);
  showToast('古寺梵钟', '钟声悠悠，惊起一林春鸟', 'gold');
}

function updateBell(dt) {
  if (!bellState.bell) return;
  bellState.swing *= Math.exp(-dt * 1.6);
  bellState.logSwing *= Math.exp(-dt * 2.6);
  if (bellState.swing < 0.001) bellState.swing = 0;
  if (bellState.logSwing < 0.001) bellState.logSwing = 0;
  bellState.bell.rotation.z = Math.sin(bellState.swing * 14) * 0.05 * bellState.swing;
  bellState.bell.rotation.x = Math.sin(bellState.swing * 11 + 0.5) * 0.02 * bellState.swing;
  bellState.logGroup.rotation.z = -Math.sin(Math.min(1, bellState.logSwing * 3) * Math.PI) * 0.3 * bellState.logSwing - Math.sin(bellState.logSwing * 16) * 0.035 * bellState.logSwing;
}

// =====================================================================
//  五重塔
// =====================================================================
function createPagoda() {
  return buildPagodaAt(-24, -37, 0.32, 1, { town: 'sakura', label: '五重塔' });
}

// 通用五重塔：樱花村原塔 scale=1；大版市大社旁以 1.55 倍放大为地标
function buildPagodaAt(px, pz, rot, scale, opts) {
  const o = opts || {};
  const sc = scale || 1;
  const gy = terrainHeight(px, pz) - 0.2;
  const g = placeArchGroup(px, gy, pz, rot || 0);
  if (sc !== 1) g.scale.setScalar(sc);
  const kit = createKit();
  const verm = '#cb4838', vermD = '#b03a2f', gold = '#efbf5c', roofC = '#36455f', roofL = '#43546f', dark = '#2b3446';
  kit.box('stone', 0, 0.3, 0, 6.9, 1.0, 6.9, '#ece6da');
  kit.box('stone', 0, 0.9, 0, 5.4, 0.34, 5.4, '#f3eee3');
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 3; s++) {
      const top = 0.68 - s * 0.15;
      kit.box('stone', sx * (2.0 + s * 0.34), top - 0.85, 0, 0.36, 1.7, 2.2, s % 2 ? '#e8e2d5' : '#f0ebe0');
      kit.box('stone', 0, top - 0.85, sx * (2.0 + s * 0.34), 2.2, 1.7, 0.36, s % 2 ? '#e8e2d5' : '#f0ebe0');
    }
  }
  let by = 1.06;
  for (let i = 0; i < 5; i++) {
    const wb = 2.05 - i * 0.165;
    const bh = 2.32 - i * 0.11;
    const side = wb * 2;
    kit.box('plaster', 0, by + bh / 2, 0, side - 0.2, bh, side - 0.2, '#ffffff');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      kit.box('plain', sx * (wb - 0.1), by + bh / 2, sz * (wb - 0.1), 0.24, bh, 0.24, verm);
    }
    for (const yy of [by + 0.16, by + bh * 0.56, by + bh - 0.12]) {
      kit.box('plain', 0, yy, wb - 0.09, side, 0.14, 0.12, vermD);
      kit.box('plain', 0, yy, -wb + 0.09, side, 0.14, 0.12, vermD);
      kit.box('plain', wb - 0.09, yy, 0, 0.12, 0.14, side, vermD);
      kit.box('plain', -wb + 0.09, yy, 0, 0.12, 0.14, side, vermD);
    }
    // 四面发光门窗与格栅
    const wy = by + bh * 0.5, ww = wb * 0.95, wh = bh * 0.42;
    kit.box('glow', 0, wy, wb - 0.085, ww, wh, 0.05, '#ffd59a');
    kit.box('glow', 0, wy, -wb + 0.085, ww, wh, 0.05, '#ffd59a');
    kit.box('glow', wb - 0.085, wy, 0, 0.05, wh, ww, '#ffd59a');
    kit.box('glow', -wb + 0.085, wy, 0, 0.05, wh, ww, '#ffd59a');
    for (const d of [-0.28, 0, 0.28]) {
      kit.box('plain', ww * d, wy, wb - 0.05, 0.05, wh, 0.05, dark);
      kit.box('plain', ww * d, wy, -wb + 0.05, 0.05, wh, 0.05, dark);
      kit.box('plain', wb - 0.05, wy, ww * d, 0.05, wh, 0.05, dark);
      kit.box('plain', -wb + 0.05, wy, ww * d, 0.05, wh, 0.05, dark);
    }
    // 勾栏
    if (i > 0) {
      const bw = wb + 0.66;
      kit.box('woodDark', 0, by + 0.05, 0, bw * 2, 0.13, bw * 2, '#ecd8c6');
      for (const s of [-1, 1]) {
        kit.box('plain', 0, by + 0.5, s * (bw - 0.05), bw * 2 - 0.1, 0.07, 0.07, vermD);
        kit.box('plain', s * (bw - 0.05), by + 0.5, 0, 0.07, 0.07, bw * 2 - 0.1, vermD);
        kit.box('plain', 0, by + 0.92, s * (bw - 0.05), bw * 2, 0.08, 0.09, verm);
        kit.box('plain', s * (bw - 0.05), by + 0.92, 0, 0.09, 0.08, bw * 2, verm);
        for (let k = -2; k <= 2; k++) {
          const t = k / 2 * (bw - 0.05);
          kit.box('plain', t, by + 0.5, s * (bw - 0.05), 0.06, 0.82, 0.06, vermD);
          kit.box('plain', s * (bw - 0.05), by + 0.5, t, 0.06, 0.82, 0.06, vermD);
        }
      }
    }
    const eaveY = by + bh;
    const rw = wb * 2 + 2.8 - i * 0.1;
    const rh = 1.08 - i * 0.055;
    addRoof(kit, {
      x: 0, y: eaveY, z: 0, w: rw, d: rw, ridgeLen: 0, h: rh, lift: 0.62, curve: 1.34,
      color: roofC, colorLow: roofL, ribs: 7, ribAmp: 0.024, thickness: 0.13,
      fascia: '#f3ead8', under: '#4a2f27', ridgeColor: dark
    });
    if (i === 4) {
      const ay = eaveY + rh - 0.25;
      kit.cyl('plain', 0, ay + 0.35, 0, 0.14, 0.22, 0.7, gold, 10);
      kit.sphere('plain', 0, ay + 0.85, 0, 0.28, gold, 1, 0.8, 1);
      kit.cyl('plain', 0, ay + 2.1, 0, 0.055, 0.085, 2.4, gold, 8);
      for (let k = 0; k < 6; k++) {
        const rr = 0.34 - k * 0.038;
        kit.cyl('plain', 0, ay + 1.25 + k * 0.26, 0, rr, rr, 0.06, '#f5cf74', 12);
      }
      kit.sphere('plain', 0, ay + 3.35, 0, 0.12, '#ffe49a');
      kit.cone('plain', 0, ay + 3.65, 0, 0.06, 0.45, gold, 8);
    }
    by = eaveY + rh * 0.52;
  }
  kit.build(g);
  g.updateMatrixWorld(true);
  addNightGlow(px, gy + 3.3 * sc, pz + 3.2 * sc, 4.4 * sc, 0.32, '#ffb168');
  addNightGlow(px, gy + 8.6 * sc, pz + 2.4 * sc, 3.6 * sc, 0.26, '#ffb168');
  addWarmLight(px, gy + 4.4 * sc, pz + 3.8 * sc, 1.7, 16 * sc, '#ffae68');
  addCircleCollider(px, pz, 4.15 * sc);
  if (typeof registerMapBuilding === 'function') {
    registerMapBuilding({ kind: 'pagoda', town: o.town || 'sakura', x: px, z: pz, w: 9.0 * sc, d: 9.0 * sc, rot: rot || 0, label: o.label || '五重塔' });
  }
  if (typeof registerPetalBlocker === 'function') registerPetalBlocker(px, pz, 5.0 * sc, 5.0 * sc, rot || 0, gy + 18.5 * sc, gy - 0.8);
  return g;
}
