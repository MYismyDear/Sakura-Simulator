/* =====================================================================
 *  05f · 花下野餐 · 茶席 / 樱饼 / 竹篮 / 复古提箱 / 朱红和伞
 * ===================================================================== */

const umbrellaState = { items: [] };
const picnics = [];

// ---- 朱红和伞（可旋转） ----
function createWagasa(parent, lx, ly, lz, opts) {
  const o = opts || {};
  const R = o.radius || 1.36;
  const pivot = new THREE.Group();
  pivot.position.set(lx, ly, lz);
  pivot.rotation.set(o.tiltX === undefined ? -0.13 : o.tiltX, o.yaw || 0, o.tiltZ === undefined ? 0.25 : o.tiltZ);
  parent.add(pivot);
  const spin = new THREE.Group();
  pivot.add(spin);
  const apexY = 2.36, drop = 0.46;
  // 竹柄
  const shaftMat = new THREE.MeshLambertMaterial({ color: srgb('#c7a26e') });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 2.34, 8), shaftMat);
  shaft.position.y = 1.17; shaft.castShadow = true; spin.add(shaft);
  for (const yy of [0.42, 1.68, 2.3]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.035, 8), new THREE.MeshLambertMaterial({ color: srgb('#55372a') }));
    band.position.y = yy; spin.add(band);
  }
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.32, 10), new THREE.MeshLambertMaterial({ color: srgb('#4a2f26') }));
  grip.position.y = 0.22; spin.add(grip);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshLambertMaterial({ color: srgb('#e9bc64') }));
  cap.position.y = 0.03; pivot.add(cap);
  // 伞面（顶点色环形渐变：朱红底、麦色伞心、奶白环带）
  const rings = [
    { t: 0.0, y: apexY, c: '#f6d8ae' },
    { t: 0.22, y: apexY - drop * 0.1, c: '#e06a50' },
    { t: 0.48, y: apexY - drop * 0.26, c: '#d24a3c' },
    { t: 0.72, y: apexY - drop * 0.5, c: '#c93f34' },
    { t: 0.8, y: apexY - drop * 0.62, c: '#f7ead6' },
    { t: 0.9, y: apexY - drop * 0.8, c: '#d64a3c' },
    { t: 1.0, y: apexY - drop, c: '#f1dfc8' }
  ];
  const seg = 30;
  const pos = [], col = [], idx = [];
  for (let r = 0; r < rings.length; r++) {
    const rg = rings[r];
    const cc = srgb(rg.c);
    for (let s = 0; s <= seg; s++) {
      const a = s / seg * TAU;
      const ruffle = (r === rings.length - 1) ? 1 + 0.012 * Math.sin(a * 5) : 1;
      pos.push(Math.cos(a) * R * rg.t * ruffle, rg.y, Math.sin(a) * R * rg.t * ruffle);
      const shade = 0.94 + 0.08 * Math.sin(a * 3 + r * 0.7);
      col.push(cc.r * shade, cc.g * shade, cc.b * shade);
    }
  }
  for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) {
    const a = r * (seg + 1) + s, b = a + 1, c = a + seg + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const canopyGeo = new THREE.BufferGeometry();
  canopyGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  canopyGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  canopyGeo.setIndex(idx); canopyGeo.computeVertexNormals();
  const canopy = new THREE.Mesh(canopyGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  canopy.position.y = 0.0; canopy.castShadow = true; spin.add(canopy);
  // 伞骨（放射竹骨 + 内圈撑骨）
  const ribMat = new THREE.MeshLambertMaterial({ color: srgb('#6b4630') });
  const ribN = 18;
  for (let k = 0; k < ribN; k++) {
    const a = k / ribN * TAU;
    const p0 = new THREE.Vector3(Math.cos(a) * 0.07, apexY - 0.03, Math.sin(a) * 0.07);
    const p1 = new THREE.Vector3(Math.cos(a) * R * 0.985, apexY - drop - 0.02, Math.sin(a) * R * 0.985);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const len = p0.distanceTo(p1);
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, len, 5), ribMat);
    rib.position.copy(mid);
    rib.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    spin.add(rib);
    // 撑骨（短撑）
    if (k % 2 === 0) {
      const q0 = new THREE.Vector3(Math.cos(a) * 0.04, apexY - 0.52, Math.sin(a) * 0.04);
      const q1 = new THREE.Vector3(Math.cos(a) * R * 0.52, apexY - drop * 0.3, Math.sin(a) * R * 0.52);
      const len2 = q0.distanceTo(q1);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len2, 5), ribMat);
      st.position.copy(q0).add(q1).multiplyScalar(0.5);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q1.clone().sub(q0).normalize());
      spin.add(st);
    }
  }
  // 中心花饰与小顶
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.06, 12), new THREE.MeshLambertMaterial({ color: srgb('#f2c66b') }));
  boss.position.y = apexY + 0.04; spin.add(boss);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 10), new THREE.MeshLambertMaterial({ color: srgb('#f5d27a') }));
  tip.position.y = apexY + 0.14; spin.add(tip);
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * TAU;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: srgb('#fff0e2') }));
    petal.scale.set(1.1, 0.16, 0.72);
    petal.position.set(Math.cos(a) * 0.17, apexY - 0.066, Math.sin(a) * 0.17);
    petal.rotation.y = -a; spin.add(petal);
  }
  return { pivot, spin, angle: 0, vel: 0, world: new THREE.Vector3() };
}

function updateWagasa(dt) {
  for (const u of umbrellaState.items) {
    u.vel *= Math.exp(-dt * 1.05);
    if (u.vel < 0.004) u.vel = 0;
    u.angle += u.vel * dt;
    u.spin.rotation.y = u.angle;
    u.spin.position.y = Math.sin(u.angle * 2.1) * 0.01 * Math.min(1, u.vel * 0.3);
  }
}

function useWagasa(it) {
  if (it.cool > 0) return;
  it.cool = 0.7;
  const u = it.umbrella;
  u.vel = Math.min(11, u.vel + 7.5);
  it.count = (it.count || 0) + 1;
  if (typeof audioChime === 'function') audioChime(1, 0.6);
  if (typeof burstSparkles === 'function') {
    const p = it.world;
    for (let k = 0; k < 2; k++) burstSparkles(p.x, p.y + 1.5, p.z, 10, { speed: 1.8 + k * 0.8, up: 0.5, life: 1.3, size: 1.5, color: k ? '#fff0da' : '#ffc7d6', spread: 2.0, gravity: -0.4, drag: 1.6, ring: k === 0 });
  }
  if (typeof petalBurst === 'function') petalBurst(it.world.x, it.world.y + 2.0, it.world.z, 5);
  if (!it.first) {
    it.first = true; addPetals(1);
    showToast('朱红和伞', '轻轻一转，伞面的春色便旋成了小小旋风。', 'pink');
  } else {
    showToast('朱红和伞', ['伞下藏着一小片不下雨的春天。', '转呀转，把落花都转成了舞。', '和伞「朱鹭」，据说能借来三月的风。'][it.count % 3], 'pink');
  }
}

// =====================================================================
//  花下野餐
// =====================================================================
function createPicnic() {
  const gy = walkHeight(PICNIC.x, PICNIC.z) - 0.055;
  const g = placeArchGroup(PICNIC.x, gy, PICNIC.z, PICNIC.rot);
  const kit = createKit();
  const porcelain = '#f7f2e8', lacquer = '#3c2422', lacquerR = '#8f2f2c', gold = '#e8bd63', celadon = '#7ea694';
  // ---------- 格纹野餐垫 ----------
  {
    const mg = new THREE.PlaneGeometry(3.9, 2.95, 14, 10);
    mg.rotateX(-Math.PI / 2);
    const p = mg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, 0.03 + 0.022 * Math.sin(x * 3.4 + z * 1.8) + 0.016 * Math.sin(z * 4.1 - x * 1.3) + 0.01 * Math.cos(x * 7.5));
    }
    mg.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ map: TEX.gingham, side: THREE.DoubleSide });
    const m = new THREE.Mesh(mg, mat);
    m.position.y = 0.025; m.receiveShadow = true; g.add(m);
    // 垫边小流苏（奶白圆珠）
    for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) {
      kit.sphere('plain', sx * 1.96, 0.075, -1.32 + i * 0.33, 0.045, '#fff3e2', 1.2, 0.8, 1.2);
    }
  }
  // ---------- 坐垫 ----------
  function cushion(x, z, col, rot, btn) {
    kit.sphere('plain', x, 0.11, z, 1, col, 0.42, 0.085, 0.42);
    kit.torus('plain', x, 0.165, z, 0.36, 0.024, col, Math.PI / 2, 0, rot);
    kit.sphere('plain', x, 0.19, z, 0.045, btn || '#f4d27c', 1, 0.6, 1);
  }
  cushion(-0.55, 0.78, '#cc5246', 0.2);
  cushion(0.92, 0.82, '#3f537c', 0.52, '#f1d6ad');
  cushion(-0.95, -0.78, '#f3dfca', 0.1, '#d45b57');
  cushion(0.72, -0.74, '#d56b80', -0.35, '#fff0d4');
  // ---------- 漆盘与茶器 ----------
  kit.box('plain', -0.05, 0.085, 0.02, 1.38, 0.055, 0.82, lacquer);
  kit.box('plain', -0.05, 0.108, 0.02, 1.28, 0.02, 0.72, lacquerR);
  for (const sx of [-1, 1]) {
    kit.box('plain', -0.05 + sx * 0.65, 0.125, 0.02, 0.05, 0.07, 0.86, '#2a1918');
    kit.box('plain', -0.05, 0.125, 0.02 + sx * 0.39, 1.3, 0.07, 0.05, '#2a1918');
    kit.sphere('plain', -0.05 + sx * 0.66, 0.13, 0.02 + sx * 0.42, 0.055, gold, 1, 0.8, 1);
  }
  // 急须（青瓷茶壶）
  kit.sphere('plain', -0.34, 0.25, -0.03, 0.195, celadon, 1, 0.88, 1);
  kit.cyl('plain', -0.34, 0.405, -0.03, 0.1, 0.135, 0.045, '#93b8a7', 14);
  kit.sphere('plain', -0.34, 0.445, -0.03, 0.048, gold, 1, 0.9, 1);
  {
    const spoutPts = [
      new THREE.Vector3(-0.17, 0.24, -0.03), new THREE.Vector3(-0.02, 0.29, -0.03),
      new THREE.Vector3(0.06, 0.37, -0.03), new THREE.Vector3(0.05, 0.42, -0.03)
    ];
    const sg = makeTubeGeometry(spoutPts, [0.055, 0.045, 0.036, 0.03], 8, 1, true);
    kit.add('plain', sg, IDENTITY_M, celadon); sg.dispose();
    const hg = new THREE.TorusGeometry(0.155, 0.025, 7, 16, Math.PI);
    kit.add('plain', hg, makeM(-0.36, 0.35, -0.03, 0, 0, 0.08), '#6b9383');
    hg.dispose();
  }
  // 茶杯三只（其中一只冒着热气由特效负责）
  const cups = [[0.22, 0.2, 0.02], [0.42, -0.12, 0.0], [-0.12, -0.28, 0.03]];
  for (const c of cups) {
    kit.cyl('plain', c[0], 0.13, c[1], 0.115, 0.1, 0.025, porcelain, 14);
    kit.cyl('plain', c[0], 0.19, c[1], 0.088, 0.066, 0.11, '#fbf6ec', 14);
    kit.cyl('plain', c[0], 0.246, c[1], 0.074, 0.074, 0.012, '#94ae62', 14);
    kit.torus('plain', c[0], 0.247, c[1], 0.07, 0.007, '#d8c6a8', Math.PI / 2, 0, 0);
  }
  // 三色花见团子
  kit.cyl('plain', 0.05, 0.145, 0.27, 0.33, 0.29, 0.03, porcelain, 18);
  kit.torus('plain', 0.05, 0.162, 0.27, 0.3, 0.014, '#b8d0d8', Math.PI / 2, 0, 0);
  const dangoCols = ['#f3a9bd', '#fbf1e2', '#a8c283'];
  for (let s = -1; s <= 1; s++) {
    const dz = 0.27 + s * 0.115 + 0.02, dx = 0.05 - s * 0.075;
    kit.cyl('plain', dx, 0.235, dz, 0.012, 0.012, 0.52, '#d9bb8c', 5, 0, 0.1, Math.PI / 2);
    for (let b = 0; b < 3; b++) {
      kit.sphere('plain', dx - 0.17 + b * 0.13, 0.27, dz - (b - 1) * 0.024, 0.074, dangoCols[b], 1, 0.95, 1);
    }
  }
  // 樱饼（盐渍樱叶包裹）
  kit.cyl('plain', -0.58, 0.13, 0.25, 0.2, 0.18, 0.03, '#e9d3c2', 14);
  for (const sx of [-1, 1]) {
    kit.sphere('plain', -0.58 + sx * 0.075, 0.2, 0.25 + sx * 0.02, 0.1, '#f4b3c4', 1.25, 0.72, 0.82, 10);
    kit.sphere('plain', -0.58 + sx * 0.065, 0.19, 0.25 + sx * 0.065, 0.09, '#86a35d', 1.25, 0.6, 0.55, 8);
  }
  // 玻璃瓶与木盒小食
  for (const bx of [0.56, 0.68]) {
    kit.cyl('plain', bx, 0.24, -0.26, 0.045, 0.055, 0.26, '#bfdcd0', 10);
    kit.cyl('plain', bx, 0.39, -0.26, 0.03, 0.035, 0.07, '#d7e9e0', 10);
    kit.cyl('plain', bx, 0.44, -0.26, 0.036, 0.036, 0.03, gold, 8);
  }
  kit.box('plain', 1.2, 0.14, 0.16, 0.44, 0.16, 0.34, '#d7b488');
  kit.box('plain', 1.2, 0.225, 0.16, 0.38, 0.025, 0.28, '#f2dfc4');
  kit.sphere('plain', 1.2, 0.26, 0.16, 0.075, '#f6c3d0', 1.5, 0.6, 1.1);
  kit.sphere('plain', 1.16, 0.27, 0.19, 0.04, '#b44b4a', 1, 0.8, 1);
  // ---------- 藤编提篮 ----------
  {
    const bx = -1.36, bz = -0.72;
    kit.cyl('plain', bx, 0.275, bz, 0.3, 0.24, 0.34, '#c99964', 16);
    for (const yy of [0.14, 0.22, 0.3, 0.38, 0.435]) kit.torus('plain', bx, yy, bz, yy < 0.4 ? 0.3 - (0.44 - yy) * 0.16 : 0.305, 0.018, yy === 0.3 ? '#a97b4b' : '#d8ab77', Math.PI / 2, 0, 0);
    // 篮中格纹餐布
    kit.sphere('plain', bx, 0.42, bz, 0.25, '#e9a1a1', 1, 0.32, 1);
    kit.sphere('plain', bx + 0.03, 0.45, bz + 0.03, 0.13, '#f7e6d2', 1.2, 0.55, 1.2);
    // 篮盖（半开斜靠）
    kit.cyl('plain', bx + 0.34, 0.44, bz - 0.06, 0.31, 0.31, 0.07, '#cfa06c', 16, 0.2, 0, -0.95);
    kit.torus('plain', bx + 0.36, 0.5, bz - 0.07, 0.27, 0.02, '#a97b4b', Math.PI / 2 + 0.2, 0, -0.95);
    // 提手
    const hg = new THREE.TorusGeometry(0.285, 0.025, 7, 20, Math.PI);
    kit.add('plain', hg, makeM(bx, 0.45, bz, 0, 0.35, 0), '#b78654');
    hg.dispose();
  }
  // ---------- 复古旅行提箱 ----------
  {
    const sx = 1.42, sz = -0.72, sh = 0.64;
    kit.box('plain', sx, 0.36, sz, 0.86, sh, 0.32, '#b27c4c', 0, 0.28, 0.03);
    kit.box('plain', sx, 0.36, sz, 0.88, 0.07, 0.34, '#7b4f32', 0, 0.28, 0.03);
    kit.box('plain', sx, 0.36, sz, 0.86, 0.06, 0.34, '#7b4f32', 0, 0.28, 0.03);
    for (const dx of [-0.27, 0.27]) {
      kit.box('plain', sx + dx, 0.36, sz + dx * 0.28 + 0.165, 0.07, sh + 0.015, 0.03, '#5e3c28', 0, 0.28, 0.03);
      kit.sphere('plain', sx + dx, 0.54, sz + dx * 0.28 + 0.185, 0.035, gold, 1, 1, 0.6);
    }
    const hg = new THREE.TorusGeometry(0.12, 0.025, 6, 12, Math.PI);
    kit.add('plain', hg, makeM(sx, 0.7, sz, 0.04, 0.28, 0.03), '#4d3021');
    hg.dispose();
    // 箱角铜片
    for (const dx of [-0.39, 0.39]) for (const dy of [-0.25, 0.25]) {
      kit.sphere('plain', sx + dx, 0.36 + dy, sz + dx * 0.28 + 0.155, 0.045, gold, 0.9, 0.9, 0.4);
    }
    // 箱上小书本与草帽
    kit.box('plain', sx - 0.04, 0.71, sz, 0.34, 0.055, 0.24, '#5b7892', 0, 0.55, 0);
    kit.box('plain', sx - 0.02, 0.76, sz, 0.3, 0.045, 0.21, '#e7d5b8', 0, 0.38, 0);
  }
  kit.build(g);
  g.updateMatrixWorld(true);

  // ---------- 朱红和伞（独立旋转，伞柄倚在野餐垫右侧） ----------
  const umb = createWagasa(g, 2.62, 0.01, -0.32, { yaw: -0.45, tiltX: -0.12, tiltZ: 0.28 });
  g.updateMatrixWorld(true);
  const uWorld = g.localToWorld(new THREE.Vector3(2.62, 0, -0.32));
  umb.world.copy(uWorld);
  umbrellaState.items.push(umb);
  addCircleCollider(uWorld.x, uWorld.z, 0.3);
  const itU = registerInteractable({
    id: 'wagasa', label: '轻旋 · 朱红和伞', x: uWorld.x, y: uWorld.y + 1.7, z: uWorld.z, r: 2.75, kind: 'wagasa',
    umbrella: umb, world: uWorld, use: () => useWagasa(itU)
  });
  itU.umbrella = umb;
  umb.pivot.userData.interactable = itU;
  hitTargets.push(umb.pivot);
  const picnic = {
    group: g, gy: gy, rot: PICNIC.rot, label: '野餐 · 花下茶席',
    seats: [
      { index: 0, lx: -0.55, lz: 0.78, occupant: null },
      { index: 1, lx: 0.92, lz: 0.82, occupant: null },
      { index: 2, lx: -0.95, lz: -0.78, occupant: null },
      { index: 3, lx: 0.72, lz: -0.74, occupant: null }
    ],
    it: null
  };
  picnics.push(picnic);
  g.updateMatrixWorld(true);
  const itP = registerInteractable({
    id: 'picnic', label: '野餐 · 花下茶席', x: g.localToWorld(new THREE.Vector3(-0.35, 0.4, 0.35)).x, y: gy + 0.75,
    z: g.localToWorld(new THREE.Vector3(-0.35, 0.4, 0.35)).z, r: 2.45, kind: 'picnic', use: () => usePicnic(itP)
  });
  picnic.it = itP; itP.picnic = picnic; itP.seats = picnic.seats;
  refreshPicnicSeats(picnic);
  g.userData.interactable = itP;
  hitTargets.push(g);
  return g;
}

// 刷新野餐坐垫上的落座 / 视线 / 起身坐标
function refreshPicnicSeats(picnic) {
  if (!picnic) return;
  const g = picnic.group;
  g.updateMatrixWorld(true);
  const rot = picnic.rot;
  for (let i = 0; i < picnic.seats.length; i++) {
    const s = picnic.seats[i];
    const e = g.localToWorld(new THREE.Vector3(s.lx * 0.94, 0.84, s.lz * 0.94));
    s.eyeX = e.x; s.eyeY = e.y; s.eyeZ = e.z;
    const w = g.localToWorld(new THREE.Vector3(s.lx, 0.20, s.lz));
    s.wx = w.x; s.wy = w.y; s.wz = w.z;
    const ang = Math.atan2(s.lx, s.lz);
    s.playerYaw = Math.atan2(Math.sin(rot + ang), Math.cos(rot + ang));
    const st = g.localToWorld(new THREE.Vector3(s.lx * 1.55, 0, s.lz * 1.55));
    s.standX = st.x; s.standZ = st.z;
  }
}

function usePicnic(it) {
  if (it.cool > 0) return;
  it.cool = 1.1;
  const picnic = it.picnic || picnics[0];
  if (player.sitting && player.sitting.kind === 'picnic' && player.sitting.picnic === picnic) {
    standUpPlayer();
    return;
  }
  if (!sitPlayerAtPicnic(picnic)) {
    showToast('野餐垫已满', '四张坐垫都坐了人，先等一等再入席吧。', 'blue');
    return;
  }
  it.count = (it.count || 0) + 1;
  if (typeof petalBurst === 'function') petalBurst(it.x, it.y + 1.2, it.z, 4);
  if (!it.first) {
    it.first = true; addPetals(1);
    showToast('花下茶席', '新茶尚温，团子三色，樱饼两枚——春天刚好够分。', 'pink');
  } else {
    showToast('花下茶席', ['茶香混着花香，是樱之庭限定的味道。', '三色团子要一口一串，才不算辜负春天。', '把盏听风，连时间都放轻了脚步。'][it.count % 3], 'pink');
  }
}
