/* =====================================================================
 *  05z · 室内可交互家具 + 床铺「睡到清晨」
 *
 *   · 抽屉 / 壁橱（addHouseDrawer）：按 E 推拉，拉出后能看到里面叠好的衣物或信笺。
 *   · 留声机（addHouseGramophone）：唱片旋转 + 程序化圆舞曲与唱片沙沙声。
 *   · 三味线（addHouseShamisen）：拨弦小调循环，琴身随拨弦轻颤。
 *   · 被炉（addHouseKotatsu）：带挂被与暖灯，两张座布团可入座。
 *   · 茶具（addHouseTeaSet）：按 E 斟茶 —— 茶壶提起、倾斜、注茶入碗，茶面上升、热气袅袅。
 *   · 睡到清晨（bedSleepKey）：躺在床上按 R，黑场过渡 → 切到清晨氛围、晨光与鸟鸣。
 * ===================================================================== */

const HOUSE_FURNI = { drawers: [], instruments: [], teaSets: [], kotatsu: [] };
const sleepState = { active: false, phase: 'idle', t: 0, el: null, textEl: null };

function furniMat(color, rough, metal, emissive, emissiveIntensity, opacity) {
  const m = new THREE.MeshStandardMaterial({
    color: srgb(color), roughness: rough === undefined ? 0.72 : rough, metalness: metal || 0,
    emissive: srgb(emissive || '#000000'), emissiveIntensity: emissiveIntensity || 0
  });
  if (opacity !== undefined) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
  return m;
}

// ---------------------------------------------------------------------
//  抽屉 / 壁橱
// ---------------------------------------------------------------------
function addHouseDrawer(h, o) {
  h.group.updateMatrixWorld(true);
  const w = o.w || 1.36, hh = o.h || 0.19, depth = o.depth || 0.42, pull = o.pull || 0.3;
  const face = o.face || 'x+';
  const ry = face === 'x+' ? Math.PI / 2 : face === 'x-' ? -Math.PI / 2 : face === 'z-' ? Math.PI : 0;
  const g = new THREE.Group();
  g.position.set(o.lx, h.FH + o.ly, o.lz);
  g.rotation.y = ry;
  h.group.add(g);
  const sk = createKit();
  // 面板（外表面位于局部 z = 0，抽屉箱体向 -z 伸入柜体）
  sk.box('wood', 0, 0, -0.02, w, hh, 0.04, o.frontColor || '#9a6b47');
  for (const sx of [-1, 1]) sk.sphere('plain', sx * w * 0.24, 0, 0.014, 0.026, '#e3b45b');
  // 抽屉箱体
  sk.box('wood', 0, -hh / 2 + 0.014, -depth / 2 - 0.03, w - 0.06, 0.024, depth - 0.04, '#8a6248');
  for (const sx of [-1, 1]) sk.box('wood', sx * (w / 2 - 0.035), -0.012, -depth / 2 - 0.03, 0.03, hh - 0.06, depth - 0.06, '#8a6248');
  sk.box('wood', 0, -0.012, -depth + 0.015, w - 0.06, hh - 0.06, 0.026, '#8a6248');
  // 叠好的衣物 / 信笺
  const items = o.items || [
    { color: '#e9dcc6', dx: -0.3, dz: 0.0, w: 0.52, d: 0.26 },
    { color: '#c98a96', dx: 0.24, dz: 0.01, w: 0.44, d: 0.25 }
  ];
  const sxr = w / 1.36;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    sk.box('cloth', it.dx * sxr, -hh / 2 + 0.052 + (it.dy || 0), -depth * 0.45 + (it.dz || 0), it.w * sxr, 0.05, it.d, it.color, 0, it.ry || 0, 0);
  }
  sk.build(g);
  // 拾取代理盒：覆盖抽屉所在的整件家具（箪笥柜体 / 书桌），
  // 这样准星落在柜体或桌面上也能命中抽屉（只靠抽屉面板太小，容易选不中）
  const pk = o.pick || { x: 0, y: 0.09, z: -0.26, w: w + 0.24, h: 0.9, d: 0.56 };
  const pickMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pk.w, pk.h, pk.d),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  pickMesh.position.set(pk.x || 0, pk.y || 0, pk.z || 0);
  pickMesh.name = 'drawer-pick';
  g.add(pickMesh);
  g.updateMatrixWorld(true);
  const c = g.localToWorld(new THREE.Vector3(0, 0, 0.16));
  const d = {
    house: h, group: g, baseX: g.position.x, baseY: g.position.y, baseZ: g.position.z,
    slideX: Math.sin(ry), slideZ: Math.cos(ry), pull: pull, t: 0, target: 0, open: false,
    labelOpen: o.labelOpen || '拉开抽屉', labelClose: o.labelClose || '推回抽屉',
    note: o.note || null, closeNote: o.closeNote || null, it: null
  };
  const it = registerInteractable({
    id: 'drawer-' + HOUSE_FURNI.drawers.length, label: d.labelOpen, x: c.x, y: c.y, z: c.z, r: o.r || 1.7, kind: 'drawer',
    use: () => useDrawer(d)
  });
  d.it = it; it.drawer = d;
  g.userData.interactable = it;
  hitTargets.push(g);
  HOUSE_FURNI.drawers.push(d);
  return d;
}

function useDrawer(d) {
  const it = d.it;
  if (!it || it.cool > 0) return;
  it.cool = 0.5;
  d.open = !d.open;
  d.target = d.open ? 1 : 0;
  it.label = d.open ? d.labelClose : d.labelOpen;
  if (typeof audioDrawer === 'function') audioDrawer(d.open);
  if (d.open && d.note) showToast(d.note[0], d.note[1], 'pink');
  else if (!d.open && d.closeNote) showToast(d.closeNote[0], d.closeNote[1], 'blue');
}

// ---------------------------------------------------------------------
//  留声机
// ---------------------------------------------------------------------
function addHouseGramophone(h, o) {
  h.group.updateMatrixWorld(true);
  const g = new THREE.Group();
  g.position.set(o.lx, h.FH, o.lz);
  g.rotation.y = o.ry || 0;
  h.group.add(g);
  const sk = createKit();
  const brass = '#c9a04a', woodD = '#4a3328', wood = '#7a563f';
  // 小柜
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) sk.box('woodDark', sx * 0.24, 0.09, sz * 0.18, 0.06, 0.18, 0.06, woodD);
  sk.box('woodDark', 0, 0.48, 0, 0.58, 0.62, 0.44, '#5c4033');
  sk.box('wood', 0, 0.815, 0, 0.64, 0.05, 0.5, wood);
  sk.box('wood', 0, 0.36, 0.222, 0.44, 0.34, 0.02, '#6b4630');
  sk.sphere('plain', 0.15, 0.36, 0.238, 0.022, '#e3b45b');
  // 机座 / 摇把
  sk.box('woodDark', 0, 0.875, 0, 0.36, 0.07, 0.32, woodD);
  sk.cyl('plain', 0.2, 0.62, 0.0, 0.016, 0.016, 0.14, brass, 6, 0, 0, Math.PI / 2);
  sk.sphere('plain', 0.28, 0.62, 0.06, 0.03, '#e3b45b');
  // 铜喇叭：细颈 + 斜朝上、朝房间的喇叭口
  const tilt = 0.58, cT = Math.cos(tilt), sT = Math.sin(tilt);
  sk.cyl('plain', 0, 1.0, -0.12, 0.035, 0.045, 0.2, brass, 10);
  sk.cyl('plain', 0, 1.3, -0.04, 0.27, 0.055, 0.44, brass, 18, tilt, 0, 0);
  sk.cyl('plain', 0, 1.3 + 0.19 * cT, -0.04 + 0.19 * sT, 0.245, 0.245, 0.012, '#2a1e1a', 18, tilt, 0, 0);
  sk.build(g);
  // 唱片（单独分组，播放时旋转）
  const spin = new THREE.Group();
  spin.position.set(0, 0.925, 0.02);
  g.add(spin);
  const disc = new THREE.Mesh(GEO.cyl24, furniMat('#17141a', 0.42, 0.1));
  disc.scale.set(0.15, 0.014, 0.15); spin.add(disc);
  const label = new THREE.Mesh(GEO.cyl16, furniMat('#c97386', 0.6, 0));
  label.position.y = 0.009; label.scale.set(0.05, 0.006, 0.05); spin.add(label);
  const spindle = new THREE.Mesh(GEO.cyl8, furniMat('#d9c7a8', 0.4, 0.3));
  spindle.position.y = 0.02; spindle.scale.set(0.012, 0.03, 0.012); spin.add(spindle);
  // 唱针臂
  const arm = new THREE.Mesh(GEO.box, furniMat('#c9a04a', 0.35, 0.75));
  arm.position.set(0.15, 0.965, -0.05); arm.rotation.y = -0.5; arm.scale.set(0.022, 0.022, 0.26); g.add(arm);
  h.colCircle(o.lx, o.lz, 0.36);
  g.updateMatrixWorld(true);
  const c = g.localToWorld(new THREE.Vector3(0, 1.0, 0.05));
  const inst = {
    type: 'gramophone', house: h, group: g, spin: spin, spinT: 0, on: false,
    wx: c.x, wz: c.z, lx: o.lx, lz: o.lz,
    labelPlay: o.labelPlay || '播放留声机', labelStop: o.labelStop || '停止留声机',
    toastOn: ['留声机 · 转起来了', o.line || '铜喇叭里淌出一支旧日的圆舞曲，木地板也跟着轻轻打拍子。'],
    toastOff: ['留声机 · 停了', '唱针抬起，屋里只剩下窗外的风声。'],
    it: null
  };
  const it = registerInteractable({
    id: 'music-' + HOUSE_FURNI.instruments.length, label: inst.labelPlay, x: c.x, y: c.y, z: c.z, r: 2.0, kind: 'music',
    use: () => useInstrument(inst)
  });
  inst.it = it; it.inst = inst;
  g.userData.interactable = it;
  hitTargets.push(g);
  HOUSE_FURNI.instruments.push(inst);
  return inst;
}

// ---------------------------------------------------------------------
//  三味线（琴架 + 琴身）
// ---------------------------------------------------------------------
function addHouseShamisen(h, o) {
  h.group.updateMatrixWorld(true);
  const g = new THREE.Group();
  g.position.set(o.lx, h.FH, o.lz);
  g.rotation.y = o.ry || 0;
  h.group.add(g);
  // 琴架
  const sk = createKit();
  sk.box('woodDark', 0, 0.04, 0, 0.46, 0.08, 0.34, '#4a3328');
  for (const sx of [-1, 1]) sk.box('woodDark', sx * 0.17, 0.26, -0.06, 0.045, 0.44, 0.045, '#4a3328', -0.16);
  sk.box('wood', 0, 0.36, 0.02, 0.42, 0.04, 0.06, '#7a563f');
  sk.build(g);
  // 琴身（单独分组，拨弦时轻轻一颤）
  const body = new THREE.Group();
  body.position.set(0, 0.06, 0.02);
  body.rotation.x = -0.12;
  g.add(body);
  const bk = createKit();
  bk.box('woodDark', 0, 0.42, 0, 0.23, 0.3, 0.09, '#3d2a22');       // 琴胴
  bk.box('plain', 0, 0.42, 0.047, 0.2, 0.26, 0.012, '#f1e2c8');     // 皮面
  bk.box('woodDark', 0, 0.27, 0.062, 0.1, 0.024, 0.022, '#2c1e18'); // 驹（琴马）
  bk.box('woodDark', 0, 0.98, 0, 0.04, 0.86, 0.04, '#3d2a22');      // 棹（琴颈）
  bk.box('woodDark', 0, 1.46, -0.02, 0.055, 0.2, 0.05, '#2c1e18');  // 糸卷
  for (let i = 0; i < 3; i++) {
    bk.cyl('plain', 0.055, 1.39 + i * 0.055, -0.02, 0.014, 0.014, 0.1, '#e3d6bd', 8, 0, 0, Math.PI / 2);
    bk.cyl('plain', -0.055, 1.41 + i * 0.055, -0.02, 0.014, 0.014, 0.08, '#e3d6bd', 8, 0, 0, Math.PI / 2);
  }
  for (let i = 0; i < 3; i++) bk.box('plain', (i - 1) * 0.022, 0.86, 0.058, 0.006, 1.18, 0.006, '#efe4cc'); // 三弦
  bk.build(body);
  h.colCircle(o.lx, o.lz, 0.3);
  g.updateMatrixWorld(true);
  const c = g.localToWorld(new THREE.Vector3(0, 0.95, 0.05));
  const inst = {
    type: 'shamisen', house: h, group: g, body: body, sway: 0, on: false,
    wx: c.x, wz: c.z, lx: o.lx, lz: o.lz,
    labelPlay: o.labelPlay || '拨响三味线', labelStop: o.labelStop || '停奏三味线',
    toastOn: ['三味线 · 拨响了', o.line || '弦音清亮，像春夜屋檐滴下的雨，一颗一颗落在木地板上。'],
    toastOff: ['三味线 · 余音散了', '手指离开琴弦，屋里又只剩下风声。'],
    it: null
  };
  const it = registerInteractable({
    id: 'music-' + HOUSE_FURNI.instruments.length, label: inst.labelPlay, x: c.x, y: c.y, z: c.z, r: 2.0, kind: 'music',
    use: () => useInstrument(inst)
  });
  inst.it = it; it.inst = inst;
  g.userData.interactable = it;
  hitTargets.push(g);
  HOUSE_FURNI.instruments.push(inst);
  return inst;
}

function useInstrument(inst) {
  const it = inst.it;
  if (!it || it.cool > 0) return;
  it.cool = 0.45;
  furniToggleInstrument(inst, false);
}

function furniToggleInstrument(inst, silent) {
  inst.on = !inst.on;
  if (inst.it) inst.it.label = inst.on ? inst.labelStop : inst.labelPlay;
  if (typeof audioInstrumentSet === 'function') audioInstrumentSet(inst.type, inst.on);
  if (inst.on) {
    inst.sway = 1;
    if (typeof audioClick === 'function') audioClick(true);
    if (!silent && inst.toastOn) showToast(inst.toastOn[0], inst.toastOn[1], 'gold');
  } else if (!silent && inst.toastOff) {
    showToast(inst.toastOff[0], inst.toastOff[1], 'blue');
  }
}

// ---------------------------------------------------------------------
//  被炉（带挂被、蜜柑与小行灯；两张座布团可入座）
// ---------------------------------------------------------------------
function addHouseKotatsu(h, o) {
  const w = o.w || 1.15, d = o.d || 0.74;
  // 座位在桌子近侧（局部 -z），入座后面朝 +z 正对被炉与桌面
  const seatZ = -(d / 2 + 0.24);
  const quiltC = o.quilt || '#c97386', trimC = o.trim || '#f3c9d2';
  const bench = addHouseSeat(h, {
    lx: o.lx, lz: o.lz, ry: o.ry || 0, label: o.label || '小憩 · 被炉', pitch: -0.46,
    seats: [
      { lx: -0.42, lz: seatZ, eyeH: 0.9, standOff: 1.55 },
      { lx: 0.42, lz: seatZ, eyeH: 0.9, standOff: 1.55 }
    ],
    col: { hw: w / 2 + 0.12, hd: d / 2 + 0.12 },
    build: (sg, sk) => {
      // 桌面与桌腿
      sk.box('wood', 0, 0.37, 0, w, 0.05, d, '#8a5a3c');
      sk.box('woodDark', 0, 0.325, 0, w - 0.12, 0.045, d - 0.12, '#6b4630');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) sk.box('woodDark', sx * (w / 2 - 0.12), 0.16, sz * (d / 2 - 0.1), 0.08, 0.3, 0.08, '#5c4033');
      // 挂被：夹在桌面下，四面垂到地面
      sk.box('cloth', 0, 0.295, 0, w + 0.18, 0.05, d + 0.18, quiltC);
      sk.box('cloth', 0, 0.14, d / 2 + 0.08, w + 0.18, 0.3, 0.045, quiltC);
      sk.box('cloth', 0, 0.14, -d / 2 - 0.08, w + 0.18, 0.3, 0.045, quiltC);
      for (const sx of [-1, 1]) sk.box('cloth', sx * (w / 2 + 0.08), 0.14, 0, 0.045, 0.3, d + 0.18, quiltC);
      // 被沿滚边
      sk.box('cloth', 0, 0.286, d / 2 + 0.106, w + 0.2, 0.034, 0.012, trimC);
      sk.box('cloth', 0, 0.286, -d / 2 - 0.106, w + 0.2, 0.034, 0.012, trimC);
      for (const sx of [-1, 1]) sk.box('cloth', sx * (w / 2 + 0.106), 0.286, 0, 0.012, 0.034, d + 0.2, trimC);
      // 蜜柑小碟
      sk.cyl('plain', 0.28, 0.4, 0.04, 0.14, 0.14, 0.022, '#f6f0e4', 14);
      for (let i = 0; i < 3; i++) sk.sphere('plain', 0.28 + (i - 1) * 0.07, 0.445, 0.04 + (i % 2) * 0.05, 0.05, '#f0a04a', 1, 0.9, 1);
      // 座布团（座位一侧）
      sk.box('cloth', -0.42, 0.04, seatZ, 0.56, 0.075, 0.56, '#5b6d8f', 0, 0.08, 0);
      sk.box('cloth', 0.42, 0.04, seatZ, 0.56, 0.075, 0.56, '#e6d4b4', 0, -0.06, 0);
    }
  });
  // 被炉上的小行灯（暖光，微微呼吸）
  const lampMat = furniMat('#ffe0b0', 0.82, 0, '#ff9a4d', 0.9);
  const frameMat = furniMat('#4a3328', 0.8, 0);
  const lamp = new THREE.Mesh(GEO.box, lampMat);
  lamp.position.set(0, 0.54, 0.17); lamp.scale.set(0.15, 0.2, 0.15); bench.group.add(lamp);
  const cap = new THREE.Mesh(GEO.box, frameMat);
  cap.position.set(0, 0.655, 0.17); cap.scale.set(0.19, 0.03, 0.19); bench.group.add(cap);
  const base = new THREE.Mesh(GEO.box, frameMat);
  base.position.set(0, 0.41, 0.17); base.scale.set(0.19, 0.03, 0.19); bench.group.add(base);
  HOUSE_FURNI.kotatsu.push({ bench: bench, lampMat: lampMat, base: 0.9 });
  return bench;
}

// ---------------------------------------------------------------------
//  茶具：托盘 + 茶壶（可倾斜）+ 茶杯（茶面会升高）+ 热气
// ---------------------------------------------------------------------
function addHouseTeaSet(h, o) {
  h.group.updateMatrixWorld(true);
  const g = new THREE.Group();
  g.position.set(o.lx, h.FH + (o.ly === undefined ? 0.4 : o.ly), o.lz);
  g.rotation.y = o.ry || 0;
  h.group.add(g);
  const sk = createKit();
  const potC = o.potC || '#4d5f70', cupC = o.cupC || '#f2e9db';
  // 托盘
  sk.box('plain', 0, 0.012, 0, 0.62, 0.024, 0.42, '#3a2a22');
  sk.box('plain', 0, 0.025, 0, 0.56, 0.006, 0.36, '#4a3830');
  // 茶杯 ×2
  const cupA = [0.185, 0.02], cupB = [-0.03, 0.15];
  for (const c of [cupA, cupB]) {
    sk.cyl('plain', c[0], 0.062, c[1], 0.052, 0.04, 0.075, cupC, 14);
    sk.cyl('plain', c[0], 0.04, c[1], 0.04, 0.04, 0.012, '#e2d4bc', 12);
  }
  // 茶点碟
  sk.cyl('plain', 0.04, 0.032, -0.14, 0.115, 0.115, 0.018, '#f6f0e4', 14);
  for (let i = 0; i < 3; i++) sk.sphere('plain', 0.04 + (i - 1) * 0.055, 0.072, -0.14 + (i % 2) * 0.035, 0.042, ['#f6a9bd', '#fbe7ea', '#a9c98a'][i], 1, 0.9, 1);
  sk.build(g);
  // 茶壶（单独分组，可提起 / 倾斜）
  const pot = new THREE.Group();
  pot.position.set(-0.17, 0.112, 0.02);
  g.add(pot);
  const pk = createKit();
  pk.sphere('plain', 0, 0, 0, 0.1, potC, 1, 0.82, 1);
  pk.cyl('plain', 0, 0.082, 0, 0.05, 0.055, 0.02, '#3f4f5e', 12);
  pk.sphere('plain', 0, 0.102, 0, 0.024, '#d9c7a8');
  pk.cyl('plain', 0.15, 0.02, 0, 0.02, 0.034, 0.14, potC, 10, 0, 0, -0.95);
  pk.torus('plain', 0, 0.03, 0, 0.13, 0.014, '#3d2a22', 0, 0, 0, Math.PI);
  pk.build(pot);
  // 茶面（在杯 A 里升高）
  const liquid = new THREE.Mesh(GEO.cyl16, furniMat(o.tea || '#b9c76e', 0.3, 0, '#5a6a20', 0.15));
  liquid.position.set(cupA[0], 0.084, cupA[1]);
  liquid.scale.set(0.043, 0.002, 0.043);
  g.add(liquid);
  // 茶流（倒茶时出现的细柱）
  const stream = new THREE.Mesh(GEO.cyl8, furniMat('#cfe0a0', 0.3, 0, '#8a9a40', 0.2, 0.85));
  stream.position.set(0.19, 0.125, cupA[1]);
  stream.scale.set(0.007, 0.11, 0.007);
  stream.visible = false;
  g.add(stream);
  // 热气
  const steam = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(GEO.sphereLo, furniMat('#ffffff', 1, 0, '#ffffff', 0, 0.3));
    m.visible = false; m.renderOrder = 3;
    g.add(m);
    steam.push({ mesh: m, phase: i * 0.27, x: cupA[0] + (i - 1.5) * 0.014, z: cupA[1] + ((i % 2) - 0.5) * 0.02 });
  }
  g.updateMatrixWorld(true);
  const c = g.localToWorld(new THREE.Vector3(0, 0.3, 0.02));
  const ts = {
    house: h, group: g, pot: pot, potRest: new THREE.Vector3(-0.17, 0.112, 0.02), potPour: new THREE.Vector3(0.0, 0.255, 0.02),
    liquid: liquid, stream: stream, steam: steam, active: false, t: 0, dur: 1.9, fill: 0,
    steamT: 99, steamLevel: 0, wx: c.x, wz: c.z,
    line: o.line || '提起茶壶，茶汤细细注入碗中，热气带着清香慢慢升起来。',
    doneLines: o.doneLines || ['茶汤清亮，回甘里带着一点樱花香。', '捧起茶碗，掌心先暖了起来。', '窗外风过，茶面轻轻起了细纹。'],
    it: null
  };
  const it = registerInteractable({
    id: 'tea-' + HOUSE_FURNI.teaSets.length, label: o.label || '斟一杯茶', x: c.x, y: c.y, z: c.z, r: 1.9, kind: 'tea',
    use: () => useTeaSet(ts)
  });
  ts.it = it; it.tea = ts;
  g.userData.interactable = it;
  hitTargets.push(g);
  HOUSE_FURNI.teaSets.push(ts);
  return ts;
}

function useTeaSet(ts) {
  const it = ts.it;
  if (!it || it.cool > 0 || ts.active) return;
  it.cool = 2.4;
  ts.active = true; ts.t = 0; ts.fill = 0; ts.steamT = 0;
  ts.stream.visible = false;
  if (typeof audioPourTea === 'function') audioPourTea(0.95);
  if (!it.first) { it.first = true; showToast('斟茶', ts.line, 'pink'); }
}

function updateTeaSet(ts, dt, time) {
  const pot = ts.pot;
  if (ts.active) {
    ts.t += dt;
    const k = clamp(ts.t / ts.dur, 0, 1);
    let tilt = 0, px = ts.potRest.x, py = ts.potRest.y, streamOn = false, pour = 0;
    if (k < 0.2) {
      const u = k / 0.2, e = u * u * (3 - 2 * u);
      px = lerp(ts.potRest.x, ts.potPour.x, e);
      py = lerp(ts.potRest.y, ts.potPour.y, e) + Math.sin(u * Math.PI) * 0.05;
      tilt = -0.68 * e;
    } else if (k < 0.72) {
      const u = (k - 0.2) / 0.52;
      px = ts.potPour.x; py = ts.potPour.y + Math.sin(time * 9) * 0.004;
      tilt = -0.68 - 0.05 * u;
      streamOn = u > 0.04;
      pour = clamp(u * 1.15, 0, 1);
    } else {
      const u = (k - 0.72) / 0.28, e = u * u * (3 - 2 * u);
      px = lerp(ts.potPour.x, ts.potRest.x, e);
      py = lerp(ts.potPour.y, ts.potRest.y, e);
      tilt = -0.68 * (1 - e);
    }
    pot.position.set(px, py, ts.potRest.z);
    pot.rotation.z = tilt;
    ts.stream.visible = streamOn;
    if (streamOn) {
      ts.stream.scale.y = 0.1 + 0.03 * Math.random();
      ts.stream.position.x = 0.19 + (Math.random() - 0.5) * 0.005;
    }
    ts.fill = pour;
    ts.steamT += dt;
    if (k >= 1) {
      ts.active = false; ts.fill = 1;
      pot.position.copy(ts.potRest); pot.rotation.z = 0; ts.stream.visible = false;
      const it = ts.it;
      if (it) { it.count = (it.count || 0) + 1; showToast('茶斟好了', ts.doneLines[(it.count - 1) % ts.doneLines.length], 'pink'); }
    }
  }
  // 茶面高度（空杯起，斟好后保留茶汤）
  const fy = ts.fill;
  ts.liquid.scale.y = 0.002 + fy * 0.014;
  ts.liquid.position.y = 0.084 + fy * 0.006;
  // 热气：倒茶后半段开始，斟完后缭绕片刻
  if (!ts.active) ts.steamT += dt;
  const want = (ts.steamT < 5.4 && (!ts.active || ts.t / ts.dur > 0.32)) ? 1 : 0;
  ts.steamLevel = damp(ts.steamLevel, want, 1.6, dt);
  for (let i = 0; i < ts.steam.length; i++) {
    const p = ts.steam[i], m = p.mesh;
    m.visible = ts.steamLevel > 0.02;
    if (!m.visible) continue;
    const prog = (time * (0.28 + i * 0.03) + p.phase) % 1;
    m.position.set(p.x + Math.sin(time * 1.3 + i) * 0.02 + prog * 0.015, 0.11 + prog * 0.28, p.z + Math.cos(time * 1.1 + i * 2) * 0.015);
    const sc = 0.022 + prog * 0.055;
    m.scale.set(sc, sc * 1.1, sc);
    m.material.opacity = ts.steamLevel * 0.34 * Math.sin(Math.PI * clamp(prog, 0, 1));
  }
}

// ---------------------------------------------------------------------
//  逐帧更新
// ---------------------------------------------------------------------
function updateFurniture(dt, time) {
  // 抽屉推拉
  for (let i = 0; i < HOUSE_FURNI.drawers.length; i++) {
    const d = HOUSE_FURNI.drawers[i];
    if (Math.abs(d.t - d.target) > 0.001) {
      d.t = damp(d.t, d.target, 9, dt);
      if (Math.abs(d.t - d.target) < 0.003) d.t = d.target;
      const off = d.t * d.pull;
      d.group.position.x = d.baseX + d.slideX * off;
      d.group.position.z = d.baseZ + d.slideZ * off;
    }
  }
  // 乐器：走远自动停 / 唱片旋转 / 琴身轻颤
  for (let i = 0; i < HOUSE_FURNI.instruments.length; i++) {
    const inst = HOUSE_FURNI.instruments[i];
    if (inst.on && Math.hypot(player.x - inst.wx, player.z - inst.wz) > 14) furniToggleInstrument(inst, true);
    if (inst.type === 'gramophone' && inst.spin) {
      inst.spinT = damp(inst.spinT || 0, inst.on ? 1 : 0, 1.8, dt);
      inst.spin.rotation.y += dt * 3.4 * inst.spinT;
    } else if (inst.type === 'shamisen' && inst.body) {
      inst.sway = damp(inst.sway || 0, 0, 2.6, dt);
      inst.body.rotation.z = Math.sin(time * 26) * 0.012 * (inst.sway || 0);
    }
  }
  // 茶具
  for (let i = 0; i < HOUSE_FURNI.teaSets.length; i++) updateTeaSet(HOUSE_FURNI.teaSets[i], dt, time);
  // 被炉暖灯
  for (let i = 0; i < HOUSE_FURNI.kotatsu.length; i++) {
    const k = HOUSE_FURNI.kotatsu[i];
    k.lampMat.emissiveIntensity = 0.82 + 0.1 * Math.sin(time * 2.4 + i) + 0.05 * Math.sin(time * 6.7 + i * 2);
  }
  // 睡到清晨
  updateSleep(dt);
}

// ---------------------------------------------------------------------
//  睡到清晨：黑场过渡 → 清晨氛围 + 晨光 + 鸟鸣
// ---------------------------------------------------------------------
function ensureSleepDom() {
  if (sleepState.el) return;
  let el = document.getElementById('sleep-fade');
  if (!el) {
    el = document.createElement('div'); el.id = 'sleep-fade';
    const tx = document.createElement('div'); tx.id = 'sleep-text'; el.appendChild(tx);
    document.body.appendChild(el);
  }
  sleepState.el = el;
  sleepState.textEl = document.getElementById('sleep-text') || el;
}

function bedSleepKey() {
  const s = player.sitting;
  if (!s || s.kind !== 'bed' || !s.bed) return false;
  if (sleepState.active) return false;
  ensureSleepDom();
  sleepState.active = true; sleepState.phase = 'out'; sleepState.t = 0;
  sleepState.el.classList.add('on');
  sleepState.el.style.opacity = '0';
  if (sleepState.textEl) { sleepState.textEl.style.opacity = '0'; }
  if (typeof clearKeys === 'function') clearKeys();
  if (typeof audioSleepLull === 'function') audioSleepLull();
  return true;
}

function updateSleep(dt) {
  if (!sleepState.active) return;
  sleepState.t += dt;
  const el = sleepState.el, tx = sleepState.textEl;
  if (!el) { sleepState.active = false; sleepState.phase = 'idle'; return; }
  if (sleepState.phase === 'out') {
    const k = clamp(sleepState.t / 1.0, 0, 1);
    el.style.opacity = String(k * k * (3 - 2 * k));
    if (k >= 1) {
      sleepState.phase = 'hold'; sleepState.t = 0;
      // 黑场中推进到清晨（临时手动切到晨光；跨入下一现实时段后自动回到设备时间昼夜）
      if (typeof dayNightSetManual === 'function') dayNightSetManual('morning', true);
      else if (typeof setAtmosphere === 'function') setAtmosphere('morning', true);
      if (tx) { tx.innerHTML = '夜深了<small>一觉睡到天明…</small>'; tx.style.opacity = '1'; }
    }
  } else if (sleepState.phase === 'hold') {
    if (sleepState.t >= 1.6) {
      sleepState.phase = 'in'; sleepState.t = 0;
      if (tx) tx.style.opacity = '0';
      if (typeof flashChapter === 'function') flashChapter('morning');
      if (typeof audioMorningBirds === 'function') audioMorningBirds();
      if (typeof audioWakeChime === 'function') audioWakeChime();
    }
  } else if (sleepState.phase === 'in') {
    const k = clamp(sleepState.t / 1.8, 0, 1);
    el.style.opacity = String(1 - k * k * (3 - 2 * k));
    if (k >= 1) {
      sleepState.phase = 'idle'; sleepState.active = false;
      el.classList.remove('on'); el.style.opacity = '0';
      if (tx) { tx.innerHTML = ''; tx.style.opacity = '0'; }
      sleepWakeDone();
    }
  }
}

function sleepWakeDone() {
  if (typeof showToast === 'function') showToast('清晨 · 一觉到天明', '鸟鸣从窗纸外透进来，晨光落在被角上。', 'gold');
  if (typeof addPetals === 'function') addPetals(1);
  if (typeof idle !== 'undefined' && idle) idle.t = 0;
}

if (typeof window !== 'undefined') {
  window.FURNI_DEBUG = {
    drawers: HOUSE_FURNI.drawers,
    instruments: HOUSE_FURNI.instruments,
    teaSets: HOUSE_FURNI.teaSets,
    kotatsu: HOUSE_FURNI.kotatsu,
    sleepState: sleepState,
    sleepKey: bedSleepKey,
    toggleInstrument: furniToggleInstrument,
    update: updateFurniture
  };
}
