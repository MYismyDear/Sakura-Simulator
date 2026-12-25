/* =====================================================================
 *  05y · 屋舍床铺：双人床 / 单人床，躺下小憩
 *
 *   · addHouseBed()：在可进入屋舍里摆一张床（含床架、床头板、床垫、被子、枕头、
 *     碰撞体与交互点）。双人床有两个铺位，单人床只有一个铺位。
 *   · 玩家按 E 躺下 / 起身；躺下后第一人称镜头落在枕头上，面向床尾。
 *   · 单人床只有一个铺位，玩家躺下时占用唯一铺位。
 * ===================================================================== */

const HOUSE_BEDS = [];
const BED_SURFACE = 0.64;        // 被面高度（相对床组原点）
const BED_EYE_LIFT = 0.24;       // 躺下时眼睛离被面的高度

// ---------------------------------------------------------------------
//  世界坐标刷新：铺位中心 / 躺卧镜头 / 起身点
// ---------------------------------------------------------------------
function refreshBedSides(bed) {
  if (!bed || !bed.group) return;
  const g = bed.group;
  g.updateMatrixWorld(true);
  const L = bed.L, w = bed.w, yTop = BED_SURFACE;
  for (let i = 0; i < bed.sides.length; i++) {
    const s = bed.sides[i];
    const c = g.localToWorld(new THREE.Vector3(s.lx, 0, s.lz));
    s.wx = c.x; s.wy = c.y; s.wz = c.z;
    // 枕头位置：头在床头一侧，眼睛略高于被面
    const e = g.localToWorld(new THREE.Vector3(s.lx * 0.92, yTop + BED_EYE_LIFT, -L / 2 + 0.38));
    s.eyeX = e.x; s.eyeY = e.y; s.eyeZ = e.z;
    // 起身点：玩家铺位（side 0）落在床尾一侧；双人床另一侧（side 1）落在床右外侧
    const stLocal = i === 1
      ? new THREE.Vector3(w / 2 + 0.58, 0, 0.05)
      : new THREE.Vector3(s.lx, 0, L / 2 + 0.58);
    const st = g.localToWorld(stLocal);
    s.standX = st.x; s.standZ = st.z;
    // 躺下时面朝床尾（局部 +z）；双人床玩家铺位略向另一侧偏一些，画面里能多看到半边床
    s.playerYaw = bed.ry + Math.PI + (bed.double && i === 0 ? 0.46 : 0);
  }
  if (bed.it) {
    // 交互点放在靠床尾一侧：玩家从床边走近时不会被窗帘等室内交互抢走提示
    const c = g.localToWorld(new THREE.Vector3(0, 0.95, L / 2 - 0.25));
    bed.it.x = c.x; bed.it.y = c.y; bed.it.z = c.z;
  }
}

// ---------------------------------------------------------------------
//  建床
// ---------------------------------------------------------------------
function addHouseBed(h, o) {
  h.group.updateMatrixWorld(true);
  const w = o.w, L = o.len, hw = w / 2, hl = L / 2, lift = o.lift || 0;
  const sg = new THREE.Group();
  sg.position.set(o.lx, h.FH + lift, o.lz);
  sg.rotation.y = o.ry || 0;
  h.group.add(sg);
  const sk = createKit();
  const wood = '#6b4a36', woodD = '#4a3328', woodL = '#8a6248';
  const cloth = o.color || '#d98a96', trim = o.trim || '#f3c9d2';
  const sheet = '#f8f1e6', pillow = '#fdfaf2';
  // 床脚与床架
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) sk.box('woodDark', sx * (hw - 0.09), 0.075, sz * (hl - 0.1), 0.1, 0.15, 0.1, woodD);
  sk.box('woodDark', 0, 0.215, 0, w + 0.04, 0.19, L + 0.04, wood);
  sk.box('wood', 0, 0.335, 0, w + 0.02, 0.07, L, woodL);
  // 床头板（靠背 + 软包 + 金色圆钉）
  sk.box('woodDark', 0, 0.58, -hl - 0.045, w + 0.08, 1.12, 0.09, wood);
  sk.box('wood', 0, 1.12, -hl - 0.045, w + 0.12, 0.08, 0.13, woodL);
  sk.box('cloth', 0, 0.78, -hl + 0.015, w - 0.16, 0.5, 0.05, o.headColor || cloth);
  sk.box('cloth', 0, 0.78, -hl + 0.045, w - 0.3, 0.36, 0.025, trim);
  for (let i = 0; i < 4; i++) sk.sphere('plain', -hw + 0.2 + i * (w - 0.4) / 3, 1.045, -hl - 0.04, 0.028, '#e3b45b');
  // 床尾板
  sk.box('woodDark', 0, 0.36, hl + 0.035, w + 0.04, 0.5, 0.07, wood);
  sk.box('wood', 0, 0.63, hl + 0.035, w + 0.08, 0.06, 0.1, woodL);
  // 床垫
  sk.box('cloth', 0, 0.47, 0, w - 0.1, 0.24, L - 0.1, sheet);
  // 被子（从床中部盖到床尾）+ 翻折被头 + 细条纹
  const q0 = -0.1, q1 = hl - 0.06, qc = (q0 + q1) / 2, ql = q1 - q0;
  sk.box('cloth', 0, 0.585, qc, w - 0.06, 0.085, ql, cloth);
  sk.box('cloth', 0, 0.634, q0 + 0.15, w - 0.05, 0.035, 0.28, '#f6ecdf');
  for (let i = 0; i < 3; i++) sk.box('cloth', 0, 0.634, q0 + 0.5 + i * 0.34, w - 0.08, 0.012, 0.06, trim);
  // 枕头：双人床两只，单人床一只
  const pxs = o.double ? [-w * 0.24, w * 0.24] : [0];
  for (let i = 0; i < pxs.length; i++) {
    const px = pxs[i];
    sk.box('cloth', px, 0.64, -hl + 0.38, 0.58, 0.13, 0.36, pillow);
    sk.box('cloth', px, 0.708, -hl + 0.38, 0.6, 0.03, 0.2, trim);
  }
  // 床尾搭毯（双人床一条，单人床一条窄的）
  sk.box('cloth', 0, 0.64, hl - 0.3, w - 0.04, 0.04, 0.34, o.throwColor || '#f1dcc6');
  sk.build(sg);
  sg.updateMatrixWorld(true);

  const sideXs = o.double ? [-w * 0.25, w * 0.25] : [0];
  const bed = {
    id: 'bed-' + HOUSE_BEDS.length, group: sg, house: h, ry: h.ry + (o.ry || 0),
    double: !!o.double, label: o.label || (o.double ? '躺下 · 双人床' : '躺下 · 单人床'),
    w: w, L: L, lift: lift, floorY: h.floorY + lift, mattressY: h.floorY + lift + BED_SURFACE,
    sides: sideXs.map((sx, i) => ({ index: i, lx: sx, lz: 0.02, occupant: null })),
    it: null
  };
  sg.userData.bed = bed;
  if (o.col !== false) h.colOBB(o.lx, o.lz, w / 2 + 0.03, L / 2 + 0.05, bed, o.ry || 0);
  HOUSE_BEDS.push(bed);
  h.beds.push(bed);
  sg.updateMatrixWorld(true);
  refreshBedSides(bed);
  const c = sg.localToWorld(new THREE.Vector3(0, 0.95, 0));
  const it = registerInteractable({
    id: 'bed-' + interactables.length, label: bed.label, x: c.x, y: c.y, z: c.z, r: 2.35, kind: 'bed',
    use: () => useBed(it)
  });
  bed.it = it; it.bed = bed;
  refreshBedSides(bed);
  sg.userData.interactable = it;
  hitTargets.push(sg);
  return bed;
}

// ---------------------------------------------------------------------
//  玩家：躺下 / 起身
// ---------------------------------------------------------------------
function useBed(it) {
  if (it.cool > 0) return;
  it.cool = 1.0;
  const bed = it.bed;
  if (player.sitting && player.sitting.kind === 'bed' && player.sitting.bed === bed) {
    standUpPlayer();
    return;
  }
  if (!sitPlayerOnBed(bed)) {
    showToast('床铺已满', '这张床已经有人躺着了，稍等片刻吧。', 'blue');
    return;
  }
  if (!it.first) {
    it.first = true;
    if (typeof addPetals === 'function') addPetals(1);
    if (bed.double) showToast('躺下 · 双人床', '被褥晒过太阳，软软地接住了你。枕边还留着半边空位，正好舒展手脚。', 'pink');
    else showToast('躺下 · 单人床', '单人床只容一人安睡，正好把一天的疲惫都放下。', 'pink');
  } else {
    showToast(bed.double ? '双人床 · 小憩' : '单人床 · 小憩', ['被褥里还有阳光的味道。', '屋梁上的木香，让人慢慢放松下来。', '窗外的风声很轻，像有人替你掖好了被角。'][it.count % 3 || 0], 'pink');
  }
  it.count = (it.count || 0) + 1;
}

function sitPlayerOnBed(bed) {
  if (!bed || !bed.group || !bed.sides || !bed.sides.length) return false;
  refreshBedSides(bed);
  if (player.sitting) standUpPlayer(true);
  let pick = null;
  for (let k = 0; k < bed.sides.length; k++) {
    if (!bed.sides[k].occupant) { pick = bed.sides[k]; break; }
  }
  if (!pick) return false;
  pick.occupant = 'player';
  const groundY = walkHeight(pick.wx, pick.wz);
  player.sitting = {
    kind: 'bed', bed: bed, sideIndex: pick.index, side: pick,
    wx: pick.wx, wy: pick.wy, wz: pick.wz,
    eyeX: pick.eyeX, eyeY: pick.eyeY, eyeZ: pick.eyeZ,
    standX: pick.standX, standZ: pick.standZ,
    playerYaw: pick.playerYaw, groundY: groundY
  };
  player.x = pick.wx; player.z = pick.wz; player.y = groundY;
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.yaw = pick.playerYaw; player.pitch = bed.double ? 0.2 : 0.36; player.bob = 0;
  idle.t = 0;
  updatePrompt(true);
  return true;
}

// ---------------------------------------------------------------------
//  调试入口
// ---------------------------------------------------------------------
if (typeof window !== 'undefined') {
  window.BED_DEBUG = {
    beds: HOUSE_BEDS,
    refresh: refreshBedSides
  };
}
