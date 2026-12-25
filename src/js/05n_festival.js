/* =====================================================================
 *  05n · 夜祭屋台与朝市（跟着真实时间开摊）
 *
 *  · 南町新街 / 町街：4 间夜祭屋台（18:00–22:00：月见团子、炭火烤串、捞金鱼、百面屋）
 *    与 3 间朝市摊（6:00–9:00：花枝、团子、时蔬）；其余时间收摊，只剩木棚架。
 *  · 烟花：每晚 20:00 在南町新街南侧夜空放一场；周五 / 周六 / 周日与 4/6、7/19、8/17
 *    三个生日祭典日更盛大（粒子系统见 06b_fx.js，音效见 07_audio.js）。
 *  · 氛围：灯笼与暖光、布幔与幟、横街提灯串 / 彩旗、篠笛太鼓（_MUSIC.matsuri）、
 *    灯笼下的光尘。
 * ===================================================================== */

const FESTIVAL_WINDOWS = {
  night:   { from: 18.0, to: 22.0, label: '夜祭', time: '18:00–22:00', name: '夜祭屋台' },
  morning: { from: 6.0,  to: 9.0,  label: '朝市', time: '6:00–9:00',  name: '朝市' }
};

// 摊位表：x/z 为摊位中心，ry 为朝向（局部 +Z 为摊面正对街道的方向）
// 东侧摊位面朝西（ry = -π/2），西侧摊位面朝东（ry = +π/2）
const FESTIVAL_STALL_DEFS = [
  {
    id: 'dango', type: 'dango', session: 'night',
    name: '月见团子', signText: '月见团子', signSub: '三色 · 现串', noboriText: '夜祭', noboriSub: '团子',
    street: '南町新街', x: 5.8, z: 48.2, ry: -Math.PI / 2,
    signBg: '#b83a52', cloth: '#d9536f', cloth2: '#fff1e2', lantern: '#ff8a5c', color: '#e86a8a', fxColor: '#ffb8cc',
    buyLabel: '买一串 · 三色团子', buyTitle: '月见团子 · 三色团子', buyTone: 'pink',
    buyBody: '小糸递来一串还冒着热气的三色团子：樱饼粉、黄豆粉白、抹茶绿，甜咸的酱汁在舌尖慢慢化开。'
  },
  {
    id: 'yakitori', type: 'yakitori', session: 'night',
    name: '炭火烤串', signText: '炭火烤串', signSub: '酱烧 · 盐烧', noboriText: '夜祭', noboriSub: '烤串',
    street: '南町新街', x: -5.8, z: 48.2, ry: Math.PI / 2,
    signBg: '#3b2a26', cloth: '#8c3a2e', cloth2: '#f6e2c4', lantern: '#ff7a4a', color: '#e07a3a', fxColor: '#ffc27a',
    buyLabel: '买两串 · 炭火烤串', buyTitle: '炭火烤串 · 酱烧与盐烧', buyTone: 'gold',
    buyBody: '阿炭从炭炉上夹起两串滋滋作响的烤串，酱香混着炭火气扑面而来——趁热咬下去，肉汁在嘴里炸开。'
  },
  {
    id: 'kingyo', type: 'kingyo', session: 'night',
    name: '捞金鱼', signText: '捞金鱼', signSub: '一网一百钱', noboriText: '夜祭', noboriSub: '金鱼',
    street: '南町新街', x: 5.8, z: 55.2, ry: -Math.PI / 2,
    signBg: '#1f5b82', cloth: '#2f6f9a', cloth2: '#eaf6ff', lantern: '#7fc8ff', color: '#3f8fbf', fxColor: '#bfe9ff',
    buyLabel: '捞一网 · 金鱼', buyTitle: '捞金鱼 · 纸网一沉', buyTone: 'blue',
    buyBody: '阿鲤把纸网递到你手里：看准那条红白琉金——纸网轻轻一沉，水花溅起，它摇着尾巴落进了你的小木盆！'
  },
  {
    id: 'mask', type: 'mask', session: 'night',
    name: '百面屋', signText: '百面屋', signSub: '狐面 · 花面', noboriText: '夜祭', noboriSub: '面具',
    street: '南町新街', x: -5.8, z: 55.2, ry: Math.PI / 2,
    signBg: '#4a2f6e', cloth: '#6b4a9a', cloth2: '#ffe8c8', lantern: '#ffb45c', color: '#c48ad6', fxColor: '#ffe0a8',
    buyLabel: '挑一副 · 面具', buyTitle: '百面屋 · 白狐面具', buyTone: 'gold',
    buyBody: '小面替你系好面具的细绳：白狐的眼角往上挑着，映着灯笼的光。今晚走在祭典街上，你也成了画里的人。'
  },
  {
    id: 'ika', type: 'ika', session: 'morning',
    name: '朝市 · 花枝', signText: '朝市花枝', signSub: '现烤乌贼', noboriText: '朝市', noboriSub: '花枝',
    street: '南町新街', x: 5.8, z: 57.9, ry: -Math.PI / 2,
    signBg: '#1f6f6b', cloth: '#2f8f8a', cloth2: '#eafaf4', lantern: '#ffd08a', color: '#3fa9a0', fxColor: '#c8f0ea',
    buyLabel: '买一串 · 现烤花枝', buyTitle: '朝市花枝 · 现烤一串', buyTone: 'blue',
    buyBody: '阿汐从冰上夹起一只花枝，刷上酱油撒上七味粉，在炭火上翻了两圈——咬下去弹牙又多汁，带着清晨的鲜。'
  },
  {
    id: 'asadango', type: 'asadango', session: 'morning',
    name: '朝市 · 团子', signText: '朝市团子', signSub: '红豆 · 芝麻', noboriText: '朝市', noboriSub: '团子',
    street: '南町新街', x: -5.8, z: 57.9, ry: Math.PI / 2,
    signBg: '#b34a62', cloth: '#c85a72', cloth2: '#fff3e6', lantern: '#ffb08a', color: '#e58aa0', fxColor: '#ffd0c0',
    buyLabel: '买一串 · 朝市团子', buyTitle: '朝市团子 · 刚出蒸笼', buyTone: 'pink',
    buyBody: '小穗掀开蒸笼，白蒙蒙的热气扑了满脸：红豆、芝麻、抹茶各一颗，软软糯糯，是清晨最踏实的甜。'
  },
  {
    id: 'yasai', type: 'yasai', session: 'morning',
    name: '朝市 · 时蔬', signText: '朝市时蔬', signSub: '朝摘新鲜', noboriText: '朝市', noboriSub: '时蔬',
    street: '町街', x: 24.5, z: 5.2, ry: -Math.PI / 2,
    signBg: '#3d7434', cloth: '#4f8f45', cloth2: '#f6f0d8', lantern: '#ffd88a', color: '#5aa04a', fxColor: '#d8f0a8',
    buyLabel: '买一篮 · 朝摘时蔬', buyTitle: '朝市时蔬 · 一篮新鲜', buyTone: 'gold',
    buyBody: '阿菜往竹篮里装了番茄、黄瓜和胡萝卜，叶子上还挂着露水：「回去炒一盘，甜得很！」'
  }
];

// 摊位局部坐标 → 世界坐标（与 Three.js rotation.y 同一约定：局部 +Z 为摊面正前方）
function festivalLocalToWorld(d, lx, lz) {
  const c = Math.cos(d.ry), s = Math.sin(d.ry);
  return { x: d.x + lx * c + lz * s, z: d.z - lx * s + lz * c };
}
// 柜台站位与购买点（柜台前）
for (const d of FESTIVAL_STALL_DEFS) {
  const st = festivalLocalToWorld(d, 0, -0.86);
  const by = festivalLocalToWorld(d, 0, 1.05);
  d.staff = { x: st.x, z: st.z };
  d.face = Math.atan2(-Math.cos(d.ry), Math.sin(d.ry));   // 面朝街道的 yaw
  d.buy = { x: by.x, z: by.z };
  d.win = FESTIVAL_WINDOWS[d.session];
}

// 村名简介里补一句祭典
if (typeof TOWNS !== 'undefined' && TOWNS.sakura) {
  TOWNS.sakura.blurb += '入夜 18:00–22:00 南町新街亮起夜祭屋台，清晨 6:00–9:00 摆出朝市，每晚 20:00 还有烟花。';
}

// =====================================================================
//  场景搭建
// =====================================================================
const festivalState = {
  created: false, stalls: [], streetGroups: [], session: '',
  chatterT: 6, moteT: 0, musicOn: false, show: null, shownKey: '',
  debugNight: null, festivalToday: false, hour: 0
};

// 加性光晕（Sprite，挂在摊位的开摊组里，随 openK 与夜色 lamp 淡入淡出）
function festivalAddGlow(parent, x, y, z, size, hex, opacity) {
  const mat = new THREE.SpriteMaterial({
    map: TEX.glow, color: srgb(hex || '#ffb066'), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(x, y, z); sp.scale.set(size, size, 1);
  sp.userData.baseOpacity = opacity; sp.renderOrder = 6;
  parent.add(sp);
  return sp;
}

// ---- 棚架（常驻：收摊时只剩它） ----
function festivalBuildFrame(d, g) {
  const k = createKit();
  const wood = '#8a5a3a', woodD = '#5d3a26', woodL = '#a9764a', roofC = '#6a4631', roofD = '#4a2e1f';
  // 四根立柱 + 柱脚石
  for (const sx of [-1.42, 1.42]) {
    for (const sz of [-1.0, 0.82]) {
      const h = sz < 0 ? 2.5 : 2.36;
      k.box('woodDark', sx, h / 2, sz, 0.11, h, 0.11, woodD);
      k.box('stone', sx, 0.05, sz, 0.2, 0.1, 0.2, '#b8b0a2');
    }
  }
  // 前后上梁 + 地梁 + 侧向横档
  k.box('woodDark', 0, 2.52, -1.0, 3.1, 0.11, 0.12, wood);
  k.box('woodDark', 0, 2.38, 0.82, 3.1, 0.11, 0.12, wood);
  k.box('wood', 0, 0.11, -1.0, 2.95, 0.09, 0.11, woodD);
  k.box('wood', 0, 0.11, 0.82, 2.95, 0.09, 0.11, woodD);
  for (const sx of [-1.42, 1.42]) k.box('wood', sx, 1.02, -0.09, 0.07, 0.08, 1.85, wood);
  // 顶部纵梁（连接前后）
  for (const sx of [-1.42, -0.47, 0.47, 1.42]) k.box('wood', sx, 2.60, -0.09, 0.09, 0.1, 2.32, woodD);
  // 两坡木板屋面 + 压条 + 屋脊
  k.box('woodDark', 0, 2.80, 0.56, 3.42, 0.07, 1.5, roofC, 0.215, 0, 0);
  k.box('woodDark', 0, 2.80, -0.74, 3.42, 0.07, 1.5, roofC, -0.215, 0, 0);
  for (const sx of [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5]) {
    k.box('wood', sx, 2.86, 0.56, 0.07, 0.045, 1.5, roofD, 0.215, 0, 0);
    k.box('wood', sx, 2.86, -0.74, 0.07, 0.045, 1.5, roofD, -0.215, 0, 0);
  }
  k.box('woodDark', 0, 3.0, -0.09, 3.46, 0.1, 0.2, roofD);
  // 柜台：台面 + 前挡板 + 侧板 + 下层搁板
  k.box('wood', 0, 0.90, 0.30, 2.96, 0.07, 0.86, woodL);
  k.box('wood', 0, 0.47, 0.71, 2.92, 0.82, 0.06, wood);
  k.box('wood', -1.45, 0.47, 0.30, 0.06, 0.82, 0.8, '#7c4f33');
  k.box('wood', 1.45, 0.47, 0.30, 0.06, 0.82, 0.8, '#7c4f33');
  k.box('wood', 0, 0.24, 0.26, 2.84, 0.04, 0.74, '#6e452c');
  k.box('woodDark', 0, 0.84, 0.745, 2.94, 0.05, 0.03, woodD);
  k.build(g);
}

// ---- 小道具 ----
function festDangoSkewer(k, x, y, z, cols, ry) {
  const c = Math.cos(ry || 0), s = Math.sin(ry || 0);
  k.box('plain', x, y, z, 0.46, 0.018, 0.018, '#e9d3a4', 0, ry || 0, 0);
  for (let i = 0; i < 3; i++) {
    const o = -0.13 + i * 0.13;
    k.sphere('plain', x + o * c, y + 0.022, z - o * s, 0.052, cols[i], 1, 1, 1);
  }
}

function festMask(k, x, y, z, col, accent, kind) {
  k.sphere('plain', x, y, z, 0.115, col, 0.95, 1.22, 0.34);
  if (kind === 'kitsune') {
    k.cone('plain', x - 0.07, y + 0.155, z, 0.04, 0.11, col, 6, 0, 0, 0.18);
    k.cone('plain', x + 0.07, y + 0.155, z, 0.04, 0.11, col, 6, 0, 0, -0.18);
    k.box('plain', x, y + 0.085, z + 0.032, 0.03, 0.06, 0.02, accent);
  } else if (kind === 'oni') {
    k.cone('plain', x - 0.065, y + 0.16, z, 0.032, 0.1, '#f2e6c8', 6);
    k.cone('plain', x + 0.065, y + 0.16, z, 0.032, 0.1, '#f2e6c8', 6);
  } else if (kind === 'neko') {
    k.cone('plain', x - 0.07, y + 0.14, z, 0.04, 0.08, col, 6);
    k.cone('plain', x + 0.07, y + 0.14, z, 0.04, 0.08, col, 6);
  } else if (kind === 'tengu') {
    k.cone('plain', x, y - 0.01, z + 0.05, 0.035, 0.13, '#d94a3a', 6, Math.PI / 2, 0, 0);
  }
  k.box('plain', x - 0.042, y + 0.025, z + 0.038, 0.042, 0.014, 0.012, '#2a2320', 0, 0, 0.22);
  k.box('plain', x + 0.042, y + 0.025, z + 0.038, 0.042, 0.014, 0.012, '#2a2320', 0, 0, -0.22);
  k.sphere('plain', x - 0.068, y - 0.028, z + 0.034, 0.022, accent, 1, 0.8, 0.4);
  k.sphere('plain', x + 0.068, y - 0.028, z + 0.034, 0.022, accent, 1, 0.8, 0.4);
  k.box('plain', x, y - 0.055, z + 0.04, 0.036, 0.012, 0.012, '#a83228');
}

// ---- 各摊货品（摆在柜台台面 y≈0.945 上） ----
function festGoodsDango(k, d) {
  const top = 0.945;
  const trays = [-0.98, -0.36, 0.26];
  const orders = [
    ['#ff9fb8', '#fff4e6', '#9ed08a'],
    ['#9ed08a', '#ff9fb8', '#fff4e6'],
    ['#fff4e6', '#9ed08a', '#ff9fb8']
  ];
  trays.forEach((tx, ti) => {
    k.box('plain', tx, top + 0.02, 0.36, 0.56, 0.03, 0.36, ti === 1 ? '#c9a978' : '#d9c39a');
    for (let i = 0; i < 4; i++) {
      const cols = orders[(ti + i) % 3];
      festDangoSkewer(k, tx, top + 0.062 + (i % 2) * 0.008, 0.23 + i * 0.08, cols, (i % 2 ? 0.06 : -0.05));
    }
  });
  // 竹蒸笼两屉 + 盖子
  k.cyl('wood', 0.92, top + 0.06, 0.36, 0.24, 0.24, 0.11, '#e2c896', 14);
  k.cyl('wood', 0.92, top + 0.17, 0.36, 0.24, 0.24, 0.11, '#d8bc88', 14);
  k.cyl('woodDark', 0.92, top + 0.245, 0.36, 0.26, 0.26, 0.035, '#b98f5a', 14);
  k.sphere('woodDark', 0.92, top + 0.275, 0.36, 0.035, '#8a6a3e', 1, 0.8, 1);
  // 茶壶与茶杯
  k.cyl('plain', -1.2, top + 0.09, 0.52, 0.06, 0.075, 0.15, '#5d7a6a', 10);
  k.cyl('plain', -1.04, top + 0.045, 0.57, 0.04, 0.035, 0.06, '#f3ede0', 10);
  k.cyl('plain', -0.93, top + 0.045, 0.52, 0.04, 0.035, 0.06, '#f3ede0', 10);
  // 菜单小木牌
  k.box('woodDark', 1.3, top + 0.13, 0.44, 0.05, 0.24, 0.3, '#5d3a26');
  k.box('plain', 1.328, top + 0.13, 0.44, 0.012, 0.19, 0.25, '#f6ecd4');
}

function festGoodsYakitori(k, d) {
  const top = 0.945;
  // 炭火烤炉
  k.box('woodDark', -0.42, top + 0.08, 0.36, 1.25, 0.16, 0.36, '#332b28');
  k.box('plain', -0.42, top + 0.165, 0.36, 1.12, 0.02, 0.25, '#1c1715');
  // 炭火余烬（自发光）
  for (let i = 0; i < 9; i++) {
    const cx = -0.94 + i * 0.13;
    k.box('neon', cx, top + 0.178, 0.36 + ((i % 2) ? 0.05 : -0.05), 0.1, 0.022, 0.08, i % 3 === 0 ? '#ffb04a' : '#ff5a1e');
  }
  // 炉上的烤串（七串）
  const meats = ['#b5623a', '#d18a4f', '#7fae55', '#c9482f'];
  for (let i = 0; i < 7; i++) {
    const sx = -0.92 + i * 0.155;
    k.box('plain', sx, top + 0.225, 0.36, 0.02, 0.02, 0.44, '#e9d3a4');
    for (let j = 0; j < 3; j++) k.box('plain', sx, top + 0.225, 0.22 + j * 0.07, 0.055, 0.045, 0.06, meats[(i + j) % meats.length]);
  }
  // 酱汁瓶、碟子
  k.cyl('plain', 0.44, top + 0.1, 0.28, 0.035, 0.045, 0.19, '#4a2318', 10);
  k.cyl('plain', 0.56, top + 0.09, 0.32, 0.03, 0.04, 0.17, '#a8321f', 10);
  k.cyl('plain', 0.68, top + 0.08, 0.26, 0.03, 0.04, 0.15, '#e0c27a', 10);
  for (let i = 0; i < 4; i++) k.cyl('plain', 0.86, top + 0.02 + i * 0.022, 0.5, 0.1, 0.1, 0.016, '#f3ede0', 12);
  // 啤酒箱与瓶子
  k.box('plain', 1.12, top + 0.11, 0.42, 0.32, 0.2, 0.26, '#d9a441');
  for (let i = 0; i < 3; i++) {
    k.cyl('plain', 1.0 + i * 0.11, top + 0.27, 0.42, 0.03, 0.035, 0.2, '#3f6b4a', 8);
    k.cyl('plain', 1.0 + i * 0.11, top + 0.385, 0.42, 0.016, 0.024, 0.06, '#e0c27a', 8);
  }
  // 团扇
  k.cyl('woodDark', -1.16, top + 0.2, 0.5, 0.018, 0.018, 0.26, '#6b4a36', 6, 0.4, 0, 0.3);
  k.cyl('plain', -1.08, top + 0.35, 0.56, 0.1, 0.1, 0.02, '#f3e6d0', 12, 1.2, 0, 0.3);
}

function festGoodsKingyo(k, d, og) {
  const top = 0.945;
  const tx = -0.1, tz = 0.34, tw = 1.8, td = 0.56, th = 0.17;
  // 水槽：槽底 + 四壁 + 水面
  k.box('plain', tx, top + 0.02, tz, tw, 0.04, td, '#2f5870');
  k.box('plain', tx, top + th / 2, tz - td / 2 + 0.02, tw, th, 0.04, '#3b6f8c');
  k.box('plain', tx, top + th / 2, tz + td / 2 - 0.02, tw, th, 0.04, '#3b6f8c');
  k.box('plain', tx - tw / 2 + 0.02, top + th / 2, tz, 0.04, th, td, '#3b6f8c');
  k.box('plain', tx + tw / 2 - 0.02, top + th / 2, tz, 0.04, th, td, '#3b6f8c');
  k.box('glass', tx, top + th - 0.022, tz, tw - 0.08, 0.02, td - 0.08, '#bfe9f5');
  // 槽底小石子
  for (let i = 0; i < 7; i++) k.sphere('plain', tx - 0.66 + i * 0.22, top + 0.06, tz + (i % 2 ? 0.1 : -0.1), 0.035, ['#d8d2c4', '#b8c4cc', '#e6d8c0'][i % 3], 1.2, 0.6, 1);
  // 纸网（ポイ）× 2 与小红木盆
  for (let i = 0; i < 2; i++) {
    const px = 1.05 + i * 0.17, pz = 0.26 + i * 0.12;
    k.cyl('plain', px, top + 0.035, pz, 0.085, 0.085, 0.014, '#fff6ea', 12);
    k.torus('plain', px, top + 0.04, pz, 0.085, 0.012, '#e05a4a', Math.PI / 2, 0, 0);
    k.box('plain', px + 0.07, top + 0.04, pz, 0.13, 0.02, 0.035, '#e05a4a', 0, 0.6, 0);
  }
  k.cyl('plain', -1.24, top + 0.075, 0.4, 0.13, 0.1, 0.13, '#d9534a', 14);
  k.torus('plain', -1.24, top + 0.15, 0.4, 0.12, 0.012, '#f2d27a', 0, 0, 0);
  // 水里游动的金鱼（独立小网格，逐帧绕圈摆尾）
  const fish = [];
  const fg = new THREE.SphereGeometry(0.05, 8, 6); fg.scale(1.75, 0.72, 0.62);
  const tg = new THREE.ConeGeometry(0.038, 0.085, 6); tg.rotateZ(-Math.PI / 2);   // 尾扇朝后展开
  const cols = ['#ff7b2e', '#ff4a3a', '#ffb347', '#fff2e0', '#ff6a4a', '#ff9440', '#ff4a3a', '#ffb347'];
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: srgb(cols[i]), roughness: 0.45, metalness: 0.0, emissive: srgb(cols[i]), emissiveIntensity: 0.34 });
    const grp = new THREE.Group();
    const body = new THREE.Mesh(fg, mat); body.castShadow = false; grp.add(body);
    const tail = new THREE.Mesh(tg, mat); tail.position.x = -0.105; tail.scale.set(1.2, 1.25, 1); grp.add(tail);
    const fin = new THREE.Mesh(tg, mat); fin.position.set(0.0, 0.034, 0); fin.scale.set(0.5, 0.6, 0.5); fin.rotation.z = -0.9; grp.add(fin);
    og.add(grp);
    const rx = 0.14 + Math.random() * 0.2, rz = 0.06 + Math.random() * 0.08;
    const cx = tx + (Math.random() - 0.5) * 0.8, cz = tz + (Math.random() - 0.5) * 0.14;
    const a = Math.random() * TAU, sp = (0.9 + Math.random() * 0.9) * (Math.random() < 0.5 ? 1 : -1);
    grp.position.set(cx + Math.cos(a) * rx, top + th - 0.03, cz + Math.sin(a) * rz);
    fish.push({ g: grp, cx, cz, rx, rz, a, sp, y: top + th - 0.032, ph: Math.random() * TAU });
  }
  return fish;
}

function festGoodsMask(k, d) {
  const top = 0.945;
  const list = [
    [-1.12, '#fff6ea', '#e8553f', 'kitsune'],
    [-0.67, '#d94a3a', '#f2c66a', 'oni'],
    [-0.22, '#fff6ea', '#f08aa8', 'neko'],
    [0.23, '#f2c98a', '#e8553f', 'tengu'],
    [0.68, '#f2c66a', '#c23b2a', 'kitsune'],
    [1.13, '#4f6fae', '#f2c66a', 'oni']
  ];
  for (const m of list) {
    k.box('woodDark', m[0], top + 0.05, 0.44, 0.045, 0.1, 0.045, '#4d3528');
    festMask(k, m[0], top + 0.17, 0.47, m[1], m[2], m[3]);
  }
  // 柜台两端立着两副大面具（挂在立柱前）
  festMask(k, -1.42, 1.72, 0.92, '#fff6ea', '#e8553f', 'kitsune');
  festMask(k, 1.42, 1.72, 0.92, '#d94a3a', '#f2c66a', 'oni');
  // 小木匣与画笔
  k.box('wood', 0.2, top + 0.04, 0.24, 0.34, 0.08, 0.16, '#6b4a36');
  k.box('woodDark', 0.2, top + 0.085, 0.24, 0.36, 0.02, 0.18, '#4d3528');
  k.cyl('woodDark', -0.3, top + 0.02, 0.24, 0.008, 0.012, 0.2, '#2b1d18', 5, 0, 0, Math.PI / 2);
}

function festGoodsIka(k, d) {
  const top = 0.945;
  // 碎冰床
  k.box('plain', -0.52, top + 0.045, 0.36, 1.36, 0.09, 0.46, '#dcecf2');
  for (let i = 0; i < 11; i++) {
    k.box('plain', -1.08 + i * 0.11, top + 0.097, 0.22 + ((i * 37) % 10) / 10 * 0.26, 0.07, 0.03, 0.07, i % 2 ? '#f4fbff' : '#c9e4ee', 0, i * 0.6, 0.2);
  }
  // 冰上的花枝
  for (let i = 0; i < 5; i++) {
    const x = -1.02 + i * 0.25, z = 0.34 + (i % 2 ? 0.06 : -0.05);
    k.sphere('plain', x, top + 0.135, z, 0.062, '#f7e2d2', 2.3, 0.72, 0.8);
    k.box('plain', x + 0.15, top + 0.13, z, 0.13, 0.018, 0.035, '#f0bfae', 0, 0.15, 0.05);
    k.sphere('plain', x - 0.05, top + 0.16, z + 0.01, 0.02, '#e8a79a', 1, 0.6, 1);
  }
  // 七轮小炭炉与现烤花枝串
  k.cyl('plain', 0.72, top + 0.07, 0.38, 0.19, 0.21, 0.14, '#3a3330', 12);
  k.cyl('neon', 0.72, top + 0.142, 0.38, 0.14, 0.14, 0.012, '#ff6a26', 12);
  for (let i = 0; i < 3; i++) {
    const sx = 0.58 + i * 0.14;
    k.box('plain', sx, top + 0.18, 0.38, 0.02, 0.02, 0.42, '#e9d3a4');
    for (let j = 0; j < 3; j++) k.sphere('plain', sx, top + 0.185, 0.25 + j * 0.08, 0.035, j === 1 ? '#f2c9a8' : '#f7e2d2', 1.1, 0.7, 1.25);
  }
  // 柠檬片、盐罐、价目小木牌
  for (let i = 0; i < 3; i++) k.cyl('plain', 1.12, top + 0.02 + i * 0.02, 0.3, 0.055, 0.055, 0.014, '#f6e06a', 10);
  k.cyl('plain', 1.2, top + 0.075, 0.5, 0.035, 0.045, 0.13, '#f3ede0', 10);
  k.box('woodDark', -1.28, top + 0.15, 0.52, 0.05, 0.28, 0.26, '#4d3528');
  k.box('plain', -1.308, top + 0.15, 0.52, 0.012, 0.22, 0.2, '#fff2d8');
}

function festGoodsAsaDango(k, d) {
  const top = 0.945;
  const trays = [-0.88, -0.24];
  const orders = [
    ['#b55a4a', '#fff4e6', '#b55a4a'],
    ['#9ed08a', '#fff4e6', '#3d332c'],
    ['#3d332c', '#fff4e6', '#b55a4a'],
    ['#fff4e6', '#9ed08a', '#b55a4a']
  ];
  trays.forEach((tx, ti) => {
    k.box('plain', tx, top + 0.02, 0.36, 0.56, 0.03, 0.38, ti === 0 ? '#d9c39a' : '#c9a978');
    for (let i = 0; i < 4; i++) festDangoSkewer(k, tx, top + 0.062 + (i % 2) * 0.008, 0.22 + i * 0.085, orders[(ti * 2 + i) % 4], (i % 2 ? 0.06 : -0.05));
  });
  // 保温大锅 + 木盖
  k.cyl('plain', 0.62, top + 0.11, 0.36, 0.27, 0.25, 0.22, '#6a6f75', 16);
  k.cyl('woodDark', 0.62, top + 0.235, 0.36, 0.28, 0.28, 0.04, '#a9764a', 16);
  k.sphere('woodDark', 0.62, top + 0.275, 0.36, 0.035, '#6b4a36', 1, 0.8, 1);
  // 纸杯与茶壶
  for (let i = 0; i < 3; i++) k.cyl('plain', 1.12, top + 0.04, 0.24 + i * 0.1, 0.04, 0.032, 0.07, '#f3ede0', 10);
  k.cyl('plain', 1.28, top + 0.07, 0.5, 0.045, 0.055, 0.12, '#7a8a5a', 10);
  k.cyl('plain', -1.26, top + 0.1, 0.52, 0.055, 0.07, 0.16, '#7a8a5a', 10);
}

function festGoodsYasai(k, d) {
  const top = 0.945;
  const crates = [-0.86, 0.0, 0.86];
  crates.forEach((cx, ci) => {
    const cz = 0.35, w = 0.66, dep = 0.42, h = 0.17;
    // 木箱
    k.box('wood', cx, top + 0.05, cz, w, 0.03, dep, '#c49a62');
    k.box('wood', cx, top + 0.05 + h / 2, cz + dep / 2, w, h, 0.025, '#b08650');
    k.box('wood', cx, top + 0.05 + h / 2, cz - dep / 2, w, h, 0.025, '#b08650');
    k.box('wood', cx - w / 2, top + 0.05 + h / 2, cz, 0.025, h, dep, '#a67c48');
    k.box('wood', cx + w / 2, top + 0.05 + h / 2, cz, 0.025, h, dep, '#a67c48');
    const by = top + 0.085;
    if (ci === 0) {
      // 番茄 + 绿蒂
      const spots = [[-0.2, -0.08], [0, -0.09], [0.2, -0.07], [-0.12, 0.06], [0.1, 0.07], [0.24, 0.05], [-0.24, 0.05]];
      spots.forEach((s, i) => {
        k.sphere('plain', cx + s[0], by + 0.06 + (i % 2) * 0.02, cz + s[1], 0.058, i % 3 === 0 ? '#f0603f' : '#e5482f', 1, 0.92, 1);
        k.box('plain', cx + s[0], by + 0.115 + (i % 2) * 0.02, cz + s[1], 0.03, 0.014, 0.03, '#4f8f45', 0, i, 0);
      });
    } else if (ci === 1) {
      // 黄瓜 + 白萝卜
      for (let i = 0; i < 4; i++) k.cyl('plain', cx - 0.16 + i * 0.07, by + 0.045 + (i % 2) * 0.05, cz - 0.06, 0.032, 0.032, 0.3, i % 2 ? '#4f8f45' : '#5fa04f', 8, Math.PI / 2, 0, 0.12);
      for (let i = 0; i < 2; i++) {
        k.cyl('plain', cx + 0.16, by + 0.06, cz + 0.02 + i * 0.11, 0.05, 0.058, 0.24, '#f2ece0', 10, 0, 0, 0.2);
        k.cone('plain', cx + 0.19, by + 0.14, cz + 0.02 + i * 0.11, 0.035, 0.1, '#6aa04a', 6, 0, 0, -0.5);
      }
    } else {
      // 胡萝卜 + 卷心菜
      for (let i = 0; i < 5; i++) {
        const ax = cx - 0.2 + (i % 3) * 0.1, az = cz - 0.08 + Math.floor(i / 3) * 0.1;
        k.cone('plain', ax, by + 0.055, az, 0.036, 0.22, '#ee8a2e', 7, 0, (i % 3 - 1) * 0.5, Math.PI / 2 + 0.25);
      }
      k.sphere('plain', cx + 0.15, by + 0.085, cz + 0.04, 0.1, '#8fbf6a', 1, 0.9, 1);
      k.sphere('plain', cx + 0.15, by + 0.085, cz + 0.04, 0.075, '#a8d07a', 1, 0.9, 1);
    }
  });
  // 竹篮与价签
  k.cyl('plain', -1.28, top + 0.07, 0.46, 0.13, 0.1, 0.13, '#c9a36a', 12);
  k.torus('plain', -1.28, top + 0.15, 0.46, 0.11, 0.012, '#8a6a3e', 0, 0, 0);
  k.box('woodDark', 1.28, top + 0.12, 0.42, 0.05, 0.22, 0.22, '#4d3528');
  k.box('plain', 1.308, top + 0.12, 0.42, 0.012, 0.17, 0.17, '#fff2d8');
}

// ---- 单个摊位：棚架 + 开摊组 ----
function festivalBuildStall(d) {
  const g = placeArchGroup(d.x, d.y, d.z, d.ry);
  g.name = 'festival-stall-' + d.id;
  festivalBuildFrame(d, g);

  const og = new THREE.Group();
  og.name = 'festival-stall-open-' + d.id;
  og.visible = false;
  g.add(og);
  const k = createKit();
  const woodD = '#5d3a26';

  // 布幔（条纹暖帘）+ 白色滚边
  const stripes = 10, sw = 3.0 / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = -1.5 + sw * (i + 0.5);
    k.box('cloth', x, 2.10, 0.86, sw - 0.012, 0.56, 0.03, i % 2 ? d.cloth2 : d.cloth, 0.05, 0, 0);
  }
  k.box('cloth', 0, 1.80, 0.885, 3.0, 0.05, 0.03, d.cloth2, 0.05, 0, 0);
  // 侧帘
  for (const sx of [-1.5, 1.5]) {
    k.box('cloth', sx, 2.02, -0.06, 0.03, 0.66, 1.72, d.cloth);
    k.box('cloth', sx, 2.33, -0.06, 0.035, 0.06, 1.74, d.cloth2);
  }
  // 前梁两端的提灯（BMAT.lantern 夜里自发光）
  for (const sx of [-1.12, 1.12]) {
    k.box('woodDark', sx, 2.3, 0.96, 0.02, 0.2, 0.02, woodD);
    k.cyl('lantern', sx, 2.04, 0.96, 0.13, 0.13, 0.34, d.lantern, 10);
    k.cyl('woodDark', sx, 2.23, 0.96, 0.09, 0.09, 0.05, '#2b1d18', 10);
    k.cyl('woodDark', sx, 1.85, 0.96, 0.09, 0.09, 0.05, '#2b1d18', 10);
  }
  // 三角小彩旗（前梁上方）
  const flagCols = [d.cloth, '#ffd27a', '#fff4e6', '#7cc6e0', '#ffb0c0', '#a8e0a0'];
  for (let i = 0; i < 13; i++) {
    const x = -1.44 + i * 0.24;
    k.box('plain', x, 2.5, 1.04, 0.15, 0.15, 0.015, flagCols[i % flagCols.length], 0, 0, Math.PI / 4);
  }
  // 招牌木板
  k.box('woodDark', 0, 2.1, 0.93, 1.02, 0.44, 0.05, '#2f2019');
  k.box('wood', 0, 2.1, 0.9, 1.08, 0.5, 0.03, '#3b2a1f');
  // 幟（旗杆 + 横杆）
  k.cyl('woodDark', -1.62, 1.5, 1.08, 0.028, 0.034, 3.0, woodD, 6);
  k.box('woodDark', -1.37, 2.9, 1.08, 0.52, 0.035, 0.035, woodD);
  k.box('stone', -1.62, 0.04, 1.08, 0.22, 0.08, 0.22, '#b8b0a2');
  // 两只小圆凳
  for (const sx of [-1.0, 1.0]) {
    k.cyl('wood', sx, 0.21, 1.4, 0.19, 0.17, 0.42, '#b98a55', 12);
    k.cyl('cloth', sx, 0.44, 1.4, 0.2, 0.2, 0.05, d.cloth, 12);
  }

  // 各摊货品
  let fish = null;
  switch (d.type) {
    case 'dango': festGoodsDango(k, d); break;
    case 'yakitori': festGoodsYakitori(k, d); break;
    case 'kingyo': fish = festGoodsKingyo(k, d, og); break;
    case 'mask': festGoodsMask(k, d); break;
    case 'ika': festGoodsIka(k, d); break;
    case 'asadango': festGoodsAsaDango(k, d); break;
    case 'yasai': festGoodsYasai(k, d); break;
    default: break;
  }
  k.build(og);

  // 招牌与幟（画布贴图，略自发光，夜里也清晰）
  const signTex = makeTextTexture(d.signText, {
    w: 512, h: 176, bg: d.signBg, fg: '#fff6e2', font: d.signText.length >= 4 ? 60 : 74,
    horizontal: true, sub: d.signSub, subFg: '#ffe9b0', border: '#f2c66a', borderW: 6
  });
  addArchPlane(og, signTex, 0.9, 0.31, 0, 2.1, 0.962, 0, 0, { glow: 0.36 });
  const noboriTex = makeTextTexture(d.noboriText, {
    w: 128, h: 384, bg: d.signBg, fg: '#fff6e2', vertical: true, font: 74,
    border: '#fff0c8', borderW: 5, sub: d.noboriSub, subFg: '#ffe9b0'
  });
  addArchPlane(og, noboriTex, 0.42, 1.3, -1.37, 2.2, 1.08, Math.PI / 2, 0, { glow: 0.3 });
  addArchPlane(og, noboriTex, 0.42, 1.3, -1.37, 2.2, 1.08, -Math.PI / 2, 0, { glow: 0.3 });

  // 光晕（提灯 + 摊前暖光）
  const glows = [];
  for (const sx of [-1.12, 1.12]) glows.push(festivalAddGlow(og, sx, 2.04, 0.96, 1.8, '#ffb066', 0.48));
  glows.push(festivalAddGlow(og, 0, 1.5, 0.72, 2.8, '#ffc48a', 0.13));

  // 摊前暖光点光源（开摊且入夜才亮）
  const light = new THREE.PointLight(srgb('#ffb066'), 0, 10.5, 1.8);
  light.position.set(0, 2.0, 0.9);
  g.add(light);

  return {
    id: d.id, def: d, session: d.session, x: d.x, z: d.z, y: d.y, ry: d.ry,
    staff: d.staff, group: g, openGroup: og, glows, light, fish,
    open: false, openK: 0, sold: 0
  };
}

// ---- 横街提灯串 / 彩旗串（成对摊位之间） ----
function festivalBuildStreetDecor(session, z, kind) {
  const g = new THREE.Group();
  g.name = 'festival-street-' + session + '-' + z;
  const gy = walkHeight(0, z);
  g.position.set(0, gy, z);
  g.visible = false;
  scene.add(g);
  const k = createKit();
  const span = 4.55, top = 2.72, sag = 0.3, cy = top - sag;
  const len = Math.hypot(span, sag), ang = Math.atan2(sag, span);
  k.cyl('woodDark', -span / 2, (top + cy) / 2, 0, 0.014, 0.014, len, '#4d3528', 6, 0, 0, Math.PI / 2 - ang);
  k.cyl('woodDark', span / 2, (top + cy) / 2, 0, 0.014, 0.014, len, '#4d3528', 6, 0, 0, Math.PI / 2 + ang);
  const glows = [];
  if (kind === 'lantern') {
    const cols = ['#ff7a4d', '#ffd27a', '#ff9ec4', '#fff0d0'];
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.92, y = cy + sag * (Math.abs(x) / span);
      k.box('woodDark', x, y - 0.05, 0, 0.016, 0.1, 0.016, '#4d3528');
      k.cyl('lantern', x, y - 0.24, 0, 0.115, 0.115, 0.28, cols[(i + 8) % cols.length], 10);
      k.cyl('woodDark', x, y - 0.105, 0, 0.08, 0.08, 0.04, '#2b1d18', 10);
      k.cyl('woodDark', x, y - 0.385, 0, 0.08, 0.08, 0.04, '#2b1d18', 10);
      glows.push(festivalAddGlow(g, x, y - 0.24, 0, 1.3, '#ffb066', 0.34));
    }
  } else {
    const fc = ['#e86a8a', '#ffd27a', '#fff4e6', '#7cc6e0', '#a8e0a0', '#ffb0c0'];
    for (let i = 0; i < 15; i++) {
      const x = -4.2 + i * 0.6, y = cy + sag * (Math.abs(x) / span);
      k.box('plain', x, y - 0.11, 0, 0.19, 0.19, 0.016, fc[i % fc.length], 0, 0, Math.PI / 4);
    }
  }
  k.build(g);
  return { session, group: g, glows, open: false, openK: 0 };
}

// 由 createBuildings() 调用一次（场景就绪后）
function createFestival() {
  const fs = festivalState;
  if (fs.created) return;
  fs.created = true;
  for (const d of FESTIVAL_STALL_DEFS) {
    d.y = walkHeight(d.x, d.z) - 0.015;
    const st = festivalBuildStall(d);
    fs.stalls.push(st);
    d.st = st;
    // 购买互动点（收摊时 r=0 不参与交互）
    d.it = registerInteractable({
      id: 'stall-' + d.id, label: d.buyLabel, x: d.buy.x, y: d.y + 1.18, z: d.buy.z,
      r: 0, kind: 'stall', stall: d, cool: 0, use: it => festivalBuy(d, it)
    });
    st.it = d.it;
    // 碰撞：柜台 OBB + 四根立柱 + 两只圆凳
    const cw = festivalLocalToWorld(d, 0, 0.30);
    addOBBCollider(cw.x, cw.z, 1.48, 0.42, d.ry);
    for (const sx of [-1.42, 1.42]) for (const sz of [-1.0, 0.82]) {
      const p = festivalLocalToWorld(d, sx, sz);
      addCircleCollider(p.x, p.z, 0.12);
    }
    for (const sx of [-1.0, 1.0]) {
      const p = festivalLocalToWorld(d, sx, 1.4);
      addCircleCollider(p.x, p.z, 0.2);
    }
    if (typeof registerMapBuilding === 'function') registerMapBuilding({ x: d.x, z: d.z, w: 3.3, d: 2.3, rot: d.ry, kind: 'stall', session: d.session, town: 'sakura', name: d.name });
    if (typeof registerPetalBlocker === 'function') registerPetalBlocker(d.x, d.z, 1.85, 1.3, d.ry, terrainHeight(d.x, d.z) + 3.4, terrainHeight(d.x, d.z) - 0.4);
  }
  fs.streetGroups.push(festivalBuildStreetDecor('night', 48.2, 'lantern'));
  fs.streetGroups.push(festivalBuildStreetDecor('night', 55.2, 'lantern'));
  fs.streetGroups.push(festivalBuildStreetDecor('morning', 57.9, 'bunting'));
  if (typeof createFireworks === 'function') createFireworks();
}

// =====================================================================
//  时间 / 状态 / 互动
// =====================================================================
function festivalHour() {
  if (typeof dayNightHour === 'function') return dayNightHour();
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
function festivalSessionAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= FESTIVAL_WINDOWS.night.from && h < FESTIVAL_WINDOWS.night.to) return 'night';
  if (h >= FESTIVAL_WINDOWS.morning.from && h < FESTIVAL_WINDOWS.morning.to) return 'morning';
  return 'closed';
}
function festivalDateKey(dt) {
  const d = dt || new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
// 祭典夜：周五 / 周六 / 周日 + 三个固定的祭典日（4/6、7/19、8/17）
function festivalIsFestivalNight(dt) {
  if (festivalState.debugNight !== null) return festivalState.debugNight;
  const d = dt || new Date();
  const wd = d.getDay();
  if (wd === 0 || wd === 5 || wd === 6) return true;
  const m = d.getMonth() + 1, day = d.getDate();
  return (m === 4 && day === 6) || (m === 7 && day === 19) || (m === 8 && day === 17);
}
// 购买：樱钱结算 + 物品入囊 + 图鉴收录 + 提示 + 小火花 + 铜钱声
const FESTIVAL_PRICES = { dango: 12, yakitori: 18, kingyo: 10, mask: 20, ika: 16, asadango: 10, yasai: 14 };
const FESTIVAL_ITEM = { dango: 'dango', yakitori: 'yakitori', kingyo: 'kingyo', mask: 'mask', ika: 'ika', asadango: 'dango', yasai: 'yasai' };
function festivalBuy(d, it) {
  const st = d.st;
  if (!st || !st.open) return;
  if (it && it.cool > 0) return;
  if (it) it.cool = 1.0;
  const cost = FESTIVAL_PRICES[d.id] || 0;
  if (cost > 0 && typeof spendCoins === 'function' && !spendCoins(cost)) {
    if (typeof audioClick === 'function') audioClick(false);
    if (typeof showToast === 'function') showToast('樱钱不够', '「' + String(d.buyTitle || '').split(' · ')[0] + '」要 ' + cost + ' 樱钱。拾些花瓣、去社务所拝领御朱印、拍照或在溪畔钓台垂钓都能赚到。', 'gold');
    return;
  }
  const soldBefore = st.sold || 0;
  if (typeof addItem === 'function' && FESTIVAL_ITEM[d.id]) addItem(FESTIVAL_ITEM[d.id]);
  if (typeof addCompendium === 'function') {
    if (d.id === 'dango' || d.id === 'asadango') addCompendium('sweets', '三色团子');
    else if (d.id === 'yakitori') addCompendium('sweets', '炭火烤串');
    else if (d.id === 'ika') addCompendium('sweets', '烤花枝');
    else if (d.id === 'yasai') addCompendium('sweets', '朝市时蔬');
    else if (d.id === 'mask') addCompendium('masks', ['白狐面具', '花面', '鬼面', '樱面'][soldBefore % 4]);
    else if (d.id === 'kingyo') addCompendium('fish', ['红琉金', '墨金鱼', '橙丹顶', '白樱锦'][soldBefore % 4]);
  }
  if (typeof audioPurchase === 'function') audioPurchase();
  if (typeof showToast === 'function') showToast(d.buyTitle, (d.buyBody || '') + (cost ? '（樱钱 -' + cost + '）' : ''), d.buyTone || 'pink');
  if (typeof burstSparkles === 'function') {
    const p = festivalLocalToWorld(d, 0, 0.5);
    burstSparkles(p.x, d.y + 1.2, p.z, 10, { speed: 1.25, up: 1.0, life: 1.0, size: 1.15, color: d.fxColor || '#ffd27a', spread: 0.55, gravity: 0.5, drag: 1.4 });
  }
  st.sold = (st.sold || 0) + 1;
}

// =====================================================================
//  烟花：每晚 20:00 一场（祭典夜更盛大）
// =====================================================================
// 烟花在村界南侧（南门外的夜空）炸开：从南町新街往南看，仰角约 20°–28°，整条街都能抬头看见
const FESTIVAL_SHOW_NIGHT = [
  { t: 0.0, x: -8.0,  z: 92.0,  y: 21.5, type: 'peony',  color: '#ff8fb0', color2: '#ffe6f0', power: 1.05 },
  { t: 0.9, x: 7.0,   z: 96.0,  y: 23.0, type: 'ring',   color: '#8fdcff', color2: '#eafaff', power: 1.0 },
  { t: 1.8, x: -2.0,  z: 101.0, y: 24.5, type: 'chrys',  color: '#ffc861', color2: '#fff2c8', power: 1.05 },
  { t: 2.7, x: 11.0,  z: 90.0,  y: 21.0, type: 'peony',  color: '#c79bff', color2: '#f2e6ff', power: 1.05 },
  { t: 3.6, x: -12.0, z: 95.0,  y: 22.5, type: 'ring',   color: '#ffd27a', color2: '#fff4d8', power: 1.05 },
  { t: 4.5, x: 2.0,   z: 104.0, y: 25.5, type: 'willow', color: '#ffcf6a', color2: '#fff0c4', power: 1.05 },
  { t: 5.4, x: -6.0,  z: 97.0,  y: 23.5, type: 'peony',  color: '#8ff0c0', color2: '#e8fff4', power: 1.1 },
  { t: 5.4, x: 8.0,   z: 99.0,  y: 24.0, type: 'peony',  color: '#ff9ec4', color2: '#ffe8f0', power: 1.1 }
];
const FESTIVAL_SHOW_GRAND = [
  { t: 0.0,  x: -9.0,  z: 92.0,  y: 21.0, type: 'peony',  color: '#ff7fa8', color2: '#ffe6f0', power: 1.15 },
  { t: 0.8,  x: 7.0,   z: 95.0,  y: 22.5, type: 'ring',   color: '#7fd8ff', color2: '#e8faff', power: 1.05 },
  { t: 1.6,  x: -2.0,  z: 100.0, y: 24.5, type: 'chrys',  color: '#ffc861', color2: '#fff2c8', power: 1.15 },
  { t: 2.6,  x: 12.0,  z: 90.0,  y: 20.5, type: 'peony',  color: '#c79bff', color2: '#f2e6ff', power: 1.1 },
  { t: 3.4,  x: -13.0, z: 94.0,  y: 22.0, type: 'willow', color: '#ffd27a', color2: '#fff0c0', power: 1.1 },
  { t: 4.2,  x: 2.0,   z: 103.0, y: 25.5, type: 'ring',   color: '#ff9ad0', color2: '#fff0f8', power: 1.1 },
  { t: 5.0,  x: -6.0,  z: 97.0,  y: 23.0, type: 'peony',  color: '#8ff0c0', color2: '#e8fff4', power: 1.1 },
  { t: 5.6,  x: 10.0,  z: 98.0,  y: 23.5, type: 'peony',  color: '#ff8a6a', color2: '#ffe4d4', power: 1.15 },
  { t: 6.4,  x: -10.0, z: 93.0,  y: 22.0, type: 'chrys',  color: '#ff9ec4', color2: '#ffe8f0', power: 1.1 },
  { t: 6.4,  x: 8.0,   z: 96.0,  y: 23.0, type: 'peony',  color: '#ffd27a', color2: '#fff4d8', power: 1.1 },
  { t: 7.3,  x: 0.0,   z: 105.0, y: 26.0, type: 'ring',   color: '#b48cff', color2: '#efe6ff', power: 1.15 },
  { t: 8.1,  x: -4.0,  z: 99.0,  y: 24.0, type: 'peony',  color: '#9fd0ff', color2: '#eef7ff', power: 1.1 },
  { t: 8.9,  x: 13.0,  z: 93.0,  y: 21.5, type: 'willow', color: '#ffcf6a', color2: '#fff0c4', power: 1.1 },
  { t: 9.7,  x: -12.0, z: 96.0,  y: 23.0, type: 'peony',  color: '#ffd27a', color2: '#fff6e0', power: 1.15 },
  { t: 9.7,  x: 4.0,   z: 102.0, y: 25.0, type: 'peony',  color: '#7ff0d8', color2: '#e6fff8', power: 1.1 },
  { t: 10.7, x: 0.0,   z: 101.0, y: 26.0, type: 'chrys',  color: '#ffb0c8', color2: '#fff0f4', power: 1.25 },
  { t: 10.7, x: -14.0, z: 92.0,  y: 22.5, type: 'chrys',  color: '#ffd27a', color2: '#fff6dc', power: 1.2 },
  { t: 10.7, x: 14.0,  z: 92.0,  y: 22.5, type: 'chrys',  color: '#9fd8ff', color2: '#eef8ff', power: 1.2 },
  { t: 11.6, x: -7.0,  z: 98.0,  y: 24.0, type: 'peony',  color: '#ff7f9e', color2: '#ffe8ee', power: 1.2 },
  { t: 11.6, x: 7.0,   z: 100.0, y: 24.5, type: 'peony',  color: '#fff0c8', color2: '#ffe0a0', power: 1.2 }
];

function festivalStartShow() {
  const fs = festivalState;
  const grand = festivalIsFestivalNight();
  fs.festivalToday = grand;
  fs.show = {
    t: 0, next: 0, grand: grand,
    shells: (grand ? FESTIVAL_SHOW_GRAND : FESTIVAL_SHOW_NIGHT).map(s => Object.assign({}, s))
  };
  const pd = (typeof player !== 'undefined' && player) ? Math.hypot(player.x - 0, player.z - 56) : 0;
  if (pd < 95 && typeof showToast === 'function') {
    if (grand) showToast('祭典夜 · 烟花大会', '周五、周末与祭典日的 20:00，南町新街的夜空会绽开一整场烟花——抬头往南边看！', 'pink');
    else showToast('夜祭 · 烟花', '每晚 20:00，南町新街的夜空都会放一场烟花。周五、周六、周日与祭典日还有更盛大的烟花大会。', 'pink');
  }
}
function festivalLaunchShell(s) {
  if (typeof launchFireworkShell !== 'function') return;
  launchFireworkShell({
    x: s.x, z: s.z, y0: 2.4, y1: s.y, rise: s.rise || 1.15,
    type: s.type, color: s.color, color2: s.color2, power: s.power || 1
  });
}

// =====================================================================
//  逐帧更新（由 updateBuildings 调用）
// =====================================================================
function updateFestival(dt, time) {
  const fs = festivalState;
  if (!fs.created) return;
  const d = Math.min(dt || 0.016, 0.05);
  const t = time || 0;
  const hour = festivalHour();
  const session = festivalSessionAt(hour);
  fs.hour = hour;
  const lamp = (typeof atmo !== 'undefined' && atmo) ? clamp(atmo.lamp, 0, 1) : (session === 'night' ? 1 : 0);
  const nightNow = session === 'night';

  // ---- 开摊 / 收摊 ----
  if (session !== fs.session) {
    const prev = fs.session;
    fs.session = session;
    for (const st of fs.stalls) {
      const want = (st.session === session);
      if (want !== st.open) {
        st.open = want;
        if (st.it) { st.it.r = want ? 2.05 : 0; st.it.cool = 0; }
        if (want && typeof burstSparkles === 'function') {
          const p = festivalLocalToWorld(st, 0, 0.3);
          burstSparkles(p.x, st.y + 1.25, p.z, 10, { speed: 1.3, up: 1.1, life: 1.1, size: 1.25, color: '#ffd58a', spread: 0.7, gravity: 0.5, drag: 1.3 });
        }
      }
    }
    for (const sg of fs.streetGroups) sg.open = (sg.session === session);
    const pd = Math.hypot(player.x - 0, player.z - 51.5);
    if (prev !== '' && pd < 48) {
      if (session === 'night') {
        showToast('夜祭屋台 · 开张了', '南町新街的四间屋台亮起了灯笼：团子、烤串、捞金鱼、面具，营业到 22:00。', 'pink');
        if (typeof audioFestivalBell === 'function') audioFestivalBell();
      } else if (session === 'morning') {
        showToast('朝市 · 开张了', '清晨的朝市摆出来了：花枝、团子、时蔬，营业到 9:00。', 'gold');
        if (typeof audioFestivalBell === 'function') audioFestivalBell();
      } else if (prev === 'night') {
        showToast('夜祭屋台 · 收摊了', '灯笼一盏盏熄了，屋台只剩木棚架。明晚 18:00 再开。', 'blue');
      } else if (prev === 'morning') {
        showToast('朝市 · 收摊了', '货筐都收起来了，只剩棚架立在街边。明早 6:00 再来。', 'blue');
      }
    }
  }

  // ---- 摊位视觉推进 ----
  const pulse = 0.92 + 0.08 * Math.sin(t * 2.3);
  for (const st of fs.stalls) {
    const target = st.open ? 1 : 0;
    if (st.openK !== target) st.openK = st.openK < target ? Math.min(1, st.openK + d / 0.9) : Math.max(0, st.openK - d / 0.7);
    const k = st.openK;
    if (k > 0.001) {
      if (!st.openGroup.visible) st.openGroup.visible = true;
      const e = k * k * (3 - 2 * k);
      st.openGroup.position.y = (1 - e) * 0.32;
      // 入夜越深，灯晕越亮（蓝调时刻天色尚亮，光晕收着些，免得过曝）
      const glowK = e * Math.pow(lamp, 1.6);
      for (let i = 0; i < st.glows.length; i++) st.glows[i].material.opacity = st.glows[i].userData.baseOpacity * glowK * pulse;
      if (st.light) st.light.intensity = 1.0 * glowK * pulse;
    } else if (st.openGroup.visible) {
      st.openGroup.visible = false;
      if (st.light) st.light.intensity = 0;
    }
    // 金鱼绕圈游动
    if (st.fish && st.openGroup.visible) {
      for (let i = 0; i < st.fish.length; i++) {
        const f = st.fish[i];
        f.a += d * f.sp;
        const lx = f.cx + Math.cos(f.a) * f.rx, lz = f.cz + Math.sin(f.a) * f.rz;
        const vx = -Math.sin(f.a) * f.rx * f.sp, vz = Math.cos(f.a) * f.rz * f.sp;
        f.g.position.set(lx, f.y + Math.sin(t * 2.4 + f.ph) * 0.012, lz);
        f.g.rotation.y = Math.atan2(-vz, vx);
      }
    }
  }
  for (const sg of fs.streetGroups) {
    const target = sg.open ? 1 : 0;
    if (sg.openK !== target) sg.openK = sg.openK < target ? Math.min(1, sg.openK + d / 1.1) : Math.max(0, sg.openK - d / 0.7);
    const k = sg.openK;
    if (k > 0.001) {
      if (!sg.group.visible) sg.group.visible = true;
      const e = k * k * (3 - 2 * k);
      const glowK = e * Math.pow(lamp, 1.6) * pulse;
      for (let i = 0; i < sg.glows.length; i++) sg.glows[i].material.opacity = sg.glows[i].userData.baseOpacity * glowK;
    } else if (sg.group.visible) {
      sg.group.visible = false;
    }
  }

  // ---- 祭典音乐：夜祭时走近南町新街（或烟花进行时）响起篠笛与太鼓 ----
  const nearStreet = Math.hypot(player.x - 0, player.z - 51.5);
  const musicOn = (nightNow && nearStreet < 34) || (!!fs.show && nearStreet < 52);
  if (musicOn !== fs.musicOn) {
    fs.musicOn = musicOn;
    if (typeof audioInstrumentSet === 'function') audioInstrumentSet('matsuri', musicOn);
  }

  // ---- 灯笼下的光尘 ----
  fs.moteT -= d;
  if (session === 'night' && nearStreet < 34 && fs.moteT <= 0) {
    fs.moteT = 0.15 + Math.random() * 0.2;
    const openList = fs.stalls.filter(s => s.open && s.session === 'night');
    if (openList.length && typeof _spawnSprite === 'function') {
      const st = openList[(Math.random() * openList.length) | 0];
      const p = festivalLocalToWorld(st, (Math.random() - 0.5) * 2.6, 0.5 + Math.random() * 0.7);
      _spawnSprite('star', p.x, st.y + 1.2 + Math.random() * 1.3, p.z,
        (Math.random() - 0.5) * 0.25, 0.22 + Math.random() * 0.3, (Math.random() - 0.5) * 0.25,
        2.2 + Math.random() * 1.2, 0.32 + Math.random() * 0.22, Math.random() < 0.5 ? '#ffcf8a' : '#ffb0c0',
        { gravity: -0.05, drag: 0.25, sizeEnd: 0.3, opacity: 0.85, twinkle: 1 });
    }
  }

  // ---- 20:00 烟花（每晚一场；祭典夜更盛大） ----
  const key = festivalDateKey();
  if (hour >= 20.0 && hour < 22.0 && fs.shownKey !== key && !fs.show) {
    fs.shownKey = key;
    festivalStartShow();
  }
  if (fs.show) {
    fs.show.t += d;
    while (fs.show.next < fs.show.shells.length && fs.show.shells[fs.show.next].t <= fs.show.t) {
      festivalLaunchShell(fs.show.shells[fs.show.next]);
      fs.show.next++;
    }
    if (fs.show.next >= fs.show.shells.length && typeof fireworksFxActive === 'function' && !fireworksFxActive()) {
      fs.show = null;
    }
  }
}

// 调试 / 预览接口
if (typeof window !== 'undefined') {
  window.FESTIVAL = {
    windows: FESTIVAL_WINDOWS,
    defs: FESTIVAL_STALL_DEFS,
    state: festivalState,
    stalls: () => festivalState.stalls,
    hour: festivalHour,
    sessionAt: festivalSessionAt,
    session: () => festivalState.session,
    isFestivalNight: festivalIsFestivalNight,
    setDebugNight: flag => { festivalState.debugNight = (flag === null || flag === undefined) ? null : !!flag; },
    show: grand => {
      if (grand !== undefined) festivalState.debugNight = !!grand;
      festivalState.shownKey = '';
      festivalState.show = null;
      festivalStartShow();
    },
    resetShow: () => { festivalState.shownKey = ''; festivalState.show = null; },
    buy: id => {
      const st = festivalState.stalls.find(s => s.id === id);
      if (!st) return false;
      if (!st.open) { st.open = true; st.it.r = 2.05; }
      return (typeof triggerInteract === 'function') ? triggerInteract(st.it) : false;
    },
    music: on => { festivalState.musicOn = !!on; if (typeof audioInstrumentSet === 'function') audioInstrumentSet('matsuri', !!on); }
  };
}
