/* =====================================================================
 *  03 · 地形 / 溪流 / 参道 / 朱红拱桥 / 苔石 / 锦鲤
 * ===================================================================== */

let worldReady = false;

// ---- 场景布局常量 ----
const BRIDGE = { z0: 1.3, z1: -10.8, halfW: 1.62, rise: 2.16, bankY: 0.63 };
const WATER_Y = -0.42;
const TEA = { x: 14.8, z: -14.4, rot: -0.78, padH: 1.38 };
const TEMPLE = { x: 2.4, z: -47.8, padH: 4.72 };
const PICNIC = { x: -8.4, z: 15.4, rot: 0.22 };
const TORII_Z = -22.4;
// 樱丘站（原在村南町街口；现迁到见晴台正对面的北侧山腰台地，凭栏即可望见慢车进出站）
const STATION = { x: -5.9, z: -88.5, rot: 0.05 };                 // 站牌（站前广场西侧，朝南）
const STATION_SITE = {
  x: 6.8, z: -91.6, hw: 17.4, hd: 6.0, h: 6.55, fall: 4.6,      // 站区台地（矩形整平，见 TEMPLE_SITES；坡口放宽到见晴台脚下，两地之间是缓坡、没有洼地）
  tz: -94.2,                                                     // 轨道中心线
  px: 5.5, pz: -91.65,                                           // 站台中心（轨道南侧 2.55m）
  pt: 0.665,                                                     // 站台面高出站区地坪
  hx: 20.4, hz: -88.6,                                           // 站舍（站台东南侧，门朝南面向站前广场）
  trainX0: -62, trainXd: 6.3, trainX1: 68                        // 慢车候车 / 停靠 / 驶离位置
};

// 新增屋舍选址（南町 + 村东西两侧）：同一份数据供地形整平（terrainHeight）、
// 建筑生成（05x_houses.js / 05e_town.js 追加）与地图登记共用。
// kind: 'enter' = 可进入（有室内 / 开关 / 窗帘 / 沙发等）；'shop' = 仅外观的町屋
const NEW_HOUSE_SITES = [
  // ---- 可进入的屋舍（五栋）----
  { kind: 'enter', room: 'salon', x: -14.5, z: 52.0, ry: 1.12, w: 8.4, d: 7.6, two: true, name: '茶房 花筏', noren: 'norenIndigo', roof: '#384962', roofL: '#465873', wall: '#f7f0e3', lantern: true, light: 1.5, sofa: '#d98a96', curtain: '#f4dcc6', scroll: '花筏', backWin: { x: -0.4, w: 1.9 }, music: 'gramophone' },
  { kind: 'enter', room: 'sweets', x: 13.8, z: 51.0, ry: -1.12, w: 7.8, d: 7.2, two: false, name: '和菓子 白露', noren: 'norenCream', roof: '#473c3b', roofL: '#574949', wall: '#f4ebdb', lantern: true, light: 1.3, curtain: '#e9dcc0', backWin: { x: 0.9, w: 1.6 } },
  { kind: 'enter', room: 'study', x: -28.6, z: 58.2, ry: 1.3, w: 7.8, d: 7.2, two: false, name: '春灯堂 书房', noren: 'norenIndigo', roof: '#3a4a63', roofL: '#485a76', wall: '#f6efe2', lantern: true, light: 1.3, curtain: '#efe0c8', scroll: '春灯' },
  { kind: 'enter', room: 'inn', x: 27.2, z: 57.5, ry: -1.3, w: 8.6, d: 8.0, two: true, name: '桜宿 别馆', noren: 'norenRed', roof: '#394960', roofL: '#475a75', wall: '#f3ebdf', lantern: true, light: 1.4, curtain: '#f3d6cf', scroll: '一泊', backWin: { x: 2.0, w: 1.8 } },
  { kind: 'enter', room: 'salon', x: -36.6, z: 48.6, ry: 1.2, w: 8.0, d: 7.4, two: false, name: '茶室 花水木', noren: 'norenCream', roof: '#3e4d64', roofL: '#4b5d78', wall: '#f5ede0', lantern: true, light: 1.4, sofa: '#8f9a7a', curtain: '#f1e2c8', scroll: '和敬', backWin: { x: -0.4, w: 1.8 }, music: 'shamisen' },
  // ---- 三间民居小屋（樱居 / 汐见小屋 / 葵屋）----
  { kind: 'enter', room: 'home', home: 'sakurako', x: -13.2, z: 31.5, ry: 1.2, w: 6.6, d: 6.0, two: false, name: '樱居', noren: 'norenCream', roof: '#3c4a61', roofL: '#4a5b76', wall: '#f8f1e4', lantern: true, light: 1.2, curtain: '#f3d6de', scroll: '樱居', quilt: '#e79ab0', trim: '#f7d3dc', headColor: '#cf7e93', throwColor: '#f4e4d4', rug: '#c98a94', cushion: '#b5566a', sweet: '#e9a0ae' },
  { kind: 'enter', room: 'home', home: 'pirate', x: 15.2, z: 5.4, ry: -1.15, w: 6.4, d: 5.8, two: false, name: '汐见小屋', noren: 'norenIndigo', roof: '#36455c', roofL: '#455772', wall: '#f3eee2', lantern: true, light: 1.2, curtain: '#dbe6f0', scroll: '汐见', quilt: '#7fa6c4', trim: '#d6e6f0', headColor: '#5f86a3', throwColor: '#efe2cf', rug: '#7f98ab', cushion: '#4f7a96', sweet: '#f2e3c4' },
  { kind: 'enter', room: 'home', home: 'gal', x: 15.8, z: 40.5, ry: -1.15, w: 6.4, d: 5.8, two: false, name: '葵屋', noren: 'norenRed', roof: '#463c3b', roofL: '#574949', wall: '#f7efe0', lantern: true, light: 1.2, curtain: '#f6e2c4', scroll: '葵', quilt: '#e6b36a', trim: '#f8e3c0', headColor: '#c9944e', throwColor: '#f3e6d2', rug: '#d9a45e', cushion: '#b9822f', sweet: '#f0c36a' },
  // ---- 南町新街（仅外观的町屋，九栋）----
  { kind: 'shop', x: 36.2, z: 49.4, ry: -1.22, w: 7.2, d: 6.8, two: true, name: '団子 月見', noren: 'norenRed', roof: '#3a4a63', roofL: '#485a76', wall: '#f8f2e8', lantern: true },
  { kind: 'shop', x: 44.6, z: 58.4, ry: -1.25, w: 7.0, d: 6.6, two: false, name: '甘味 花宴', noren: 'norenIndigo', roof: '#473c3b', roofL: '#574949', wall: '#f4ebdb', lantern: true },
  { kind: 'shop', x: -45.2, z: 57.8, ry: 1.25, w: 7.2, d: 6.8, two: true, name: '茶房 小春', noren: 'norenCream', roof: '#384962', roofL: '#465873', wall: '#f7f0e3', lantern: true, light: 1.3 },
  { kind: 'shop', x: -47.5, z: 39.5, ry: 1.22, w: 7.4, d: 7.0, two: false, name: '春風 別邸', noren: 'norenCream', roof: '#423b3d', roofL: '#52494a', wall: '#f5ede0' },
  // 村西外缘：花霞 温泉（露天风吕在屋后院子，池子下沉入地）+ 夕凪 汤屋（普通町屋里的室内温泉）
  { kind: 'enter', room: 'onsen', x: -53.5, z: 8.0, ry: 1.3, w: 7.4, d: 7.0, two: true, name: '花霞 温泉', noren: 'norenYu', roof: '#384962', roofL: '#465873', wall: '#f6efe2', lantern: true, light: 1.5, curtain: '#e7d9c2', scroll: '花霞', backDoor: true },
  // 花霞 温泉的后院：只负责整平（与主屋同高，供露天风吕 / 足汤 / 竹篱使用），不生成屋舍
  { kind: 'pad', x: -61.69, z: 5.726, ry: 1.3, w: 11.0, d: 10.0, hFrom: [-53.5, 8.0] },
  { kind: 'enter', room: 'bath', x: -53.0, z: 24.0, ry: 1.25, w: 7.0, d: 6.8, two: false, name: '夕凪 汤屋', noren: 'norenYu', roof: '#4a3e3c', roofL: '#5a4b48', wall: '#f6efe4', lantern: true, light: 1.35, curtain: '#e7d9c2', scroll: '夕凪' },
  { kind: 'shop', x: 53.0, z: 9.5, ry: -1.3, w: 7.4, d: 7.0, two: true, name: '桜庵 別館', noren: 'norenCream', roof: '#3a4a63', roofL: '#485a76', wall: '#f7f0e3', lantern: true, light: 1.3 },
  { kind: 'shop', x: 54.2, z: 28.2, ry: -1.25, w: 7.0, d: 6.8, two: false, name: '甘味 朝凪', noren: 'norenRed', roof: '#463c3b', roofL: '#564a49', wall: '#f4ebda' },
  // ---- 町街北端：可进入的雑貨屋「小春屋」----
  { kind: 'enter', room: 'shop', x: 33.6, z: -35.0, ry: -1.25, w: 7.6, d: 7.4, two: true, name: '雑貨屋 小春屋', noren: 'norenIndigo', roof: '#3a4a63', roofL: '#485a76', wall: '#f7f0e3', lantern: true, light: 1.5, curtain: '#f3d9c4', scroll: '小春', backWin: { x: -0.6, w: 1.8 } },
  // ---- 古寺东侧：玩家自宅「花隐舍」（与古寺台地同高）----
  { kind: 'enter', room: 'home', home: 'player', h: 4.72, x: 24.5, z: -62.0, ry: -1.1, w: 6.8, d: 6.2, two: false, name: '花隐舍', noren: 'norenCream', roof: '#3c4a61', roofL: '#4a5b76', wall: '#f8f1e4', lantern: true, light: 1.2, curtain: '#f3e2cf', scroll: '花隐', quilt: '#e8c48a', trim: '#f6e3c4', headColor: '#c99a5e', throwColor: '#f2e8d6', rug: '#c9a071', cushion: '#b9803e', sweet: '#f0c36a' },
  // ---- 古寺西北：花屋「花霞」（仅外观的町屋，温室与花圃由 05p 另行搭建）----
  { kind: 'shop', x: -27.0, z: -60.5, ry: 0.85, w: 7.0, d: 6.4, two: false, name: '花屋 花霞', noren: 'norenCream', roof: '#3a4a63', roofL: '#485a76', wall: '#f8f1e4', lantern: true, light: 1.3 }
];

// 古寺为中心的寺町建筑台地（不生成屋舍，只负责整平地形 + 着色 + 地图同源）：
// 与 NEW_HOUSE_SITES 同一套椭圆台地规则；rect:true 为带圆角过渡的长条走廊（樱丘站舍站台）
const TEMPLE_SITES = [
  { id: 'jimusho',    x: -17.8, z: -52.0, ry: Math.PI / 2, w: 8.6, d: 7.0, h: 4.72 },   // 社务所（御朱印所）
  { id: 'inari',      x: -12.5, z: -68.5, ry: 0.55, w: 7.2, d: 6.2, h: 4.86 },           // 稻荷小社
  { id: 'inari-path', x: -9.6,  z: -61.4, ry: -2.73, hw: 2.1, hd: 4.9, fall: 2.0, h: 4.80, rect: true }, // 千本鸟居参道
  { id: 'post',       x: 22.5,  z: -52.0, ry: -Math.PI / 2, w: 8.4, d: 7.2, h: 4.72 },  // 邮便局
  { id: 'greenhouse', x: -33.4, z: -57.2, ry: 0.85, w: 5.8, d: 4.6, h: 3.0 },            // 温室
  { id: 'mill',       x: 32.5,  z: 0.9,   ry: 0, w: 6.8, d: 5.4, h: 0.72 },              // 水车小屋
  { id: 'boathouse',  x: -11.8, z: -0.8,  ry: Math.PI, w: 6.8, d: 5.2, h: 0.58 },        // 舟小屋
  { id: 'station',    x: STATION_SITE.x, z: STATION_SITE.z, ry: 0, hw: STATION_SITE.hw, hd: STATION_SITE.hd, fall: STATION_SITE.fall, h: STATION_SITE.h, rect: true }, // 樱丘站（见晴台正对面 · 站台 + 站舍 + 轨道走廊）
  { id: 'pavilion',   x: 9.5,   z: -78.5, ry: 0.25, w: 6.6, d: 5.6, h: 6.05 }            // 见晴台（野点亭观景台，古寺北侧高台）
];

// 樱花树布局（x, z, s 大小, seed, 垂枝?）
const TREE_SPECS = [
  { x: -8.4, z: 23.2, s: 1.22, seed: 11 },
  { x: 8.7, z: 21.0, s: 1.14, seed: 12 },
  { x: -11.5, z: 9.0, s: 1.04, seed: 13 },
  { x: 13.8, z: 23.3, s: 1.07, seed: 14 },    // 原 (11.8, 10.8)：冠幅探进汐见小屋，移到小屋南侧空地
  { x: -17.0, z: 1.2, s: 1.06, seed: 15, weeping: true },
  { x: 28.2, z: 19.2, s: 0.98, seed: 16, weeping: true },    // 原 (18.2, 2.2)：垂枝樱紧贴汐见小屋后墙、花枝垂进屋里，移到东岸草坡南侧
  { x: -16.5, z: 18.5, s: 1.05, seed: 17 },
  { x: 24.5, z: 11.0, s: 1.0, seed: 18 },
  { x: -24.0, z: -1.2, s: 1.04, seed: 19 },
  { x: -36.0, z: 12.0, s: 1.0, seed: 20 },
  { x: -9.8, z: -14.5, s: 1.12, seed: 21 },
  { x: 7.2, z: -21.0, s: 1.0, seed: 22 },
  { x: -18.0, z: -23.0, s: 1.08, seed: 23 },
  { x: 20.2, z: -24.0, s: 1.0, seed: 24 },
  { x: -28.0, z: -11.5, s: 0.98, seed: 25 },
  { x: 36.8, z: -17.0, s: 1.0, seed: 26 },
  { x: -24.0, z: -31.0, s: 0.95, seed: 27 },
  { x: 15.8, z: -34.5, s: 1.0, seed: 28 },
  { x: 28.0, z: -42.0, s: 1.02, seed: 29 },
  { x: -35.0, z: 25.0, s: 1.0, seed: 30 },
  { x: 34.0, z: 26.0, s: 1.0, seed: 31 },
  { x: -13.5, z: -38.0, s: 0.9, seed: 32 },
  { x: 8.2, z: -38.5, s: 0.92, seed: 33 },
  { x: 42.0, z: 2.0, s: 1.0, seed: 34 },
  { x: -43.0, z: 7.0, s: 1.0, seed: 35 },
  { x: 41.0, z: -26.0, s: 1.0, seed: 36 },
  { x: -38.0, z: -24.0, s: 1.0, seed: 37 },
  { x: -26.5, z: 34.0, s: 1.0, seed: 38 },    // 原 (-6.0, 31.0)：就在樱居门前、花枝盖到屋顶，移到樱居西侧
  { x: 14.0, z: 30.0, s: 1.05, seed: 39 },
  // 南町参道樱并木（z 47..62）
  { x: -5.2, z: 43.2, s: 1.02, seed: 40 },
  { x: 5.4, z: 43.0, s: 1.0, seed: 41 },
  { x: -3.6, z: 51.6, s: 1.05, seed: 42 },
  { x: 3.8, z: 52.0, s: 1.02, seed: 43 },
  { x: -6.9, z: 60.4, s: 0.98, seed: 44 },
  { x: 6.8, z: 61.4, s: 1.0, seed: 45 },
  // 村外缘散樱（东西两侧新屋旁）
  { x: -40.5, z: 33.5, s: 1.0, seed: 46 },
  { x: 46.5, z: 36.5, s: 1.02, seed: 47 },
  { x: -47.5, z: 2.0, s: 0.98, seed: 48 },
  { x: 47.0, z: 17.5, s: 1.0, seed: 49 },
  // 花霞 温泉后院篱外的一株樱（枝影探进露天风吕）
  { x: -68.8, z: 4.8, s: 1.08, seed: 51 }
];
const ALL_TREES = TREE_SPECS.slice();

// 花瓣 / 花枝遮挡体（屋顶与屋身体量）：花瓣不会穿过屋顶飘进屋内，花团也不会探进建筑
const PETAL_BLOCKERS = [];
function registerPetalBlocker(x, z, hw, hd, rot, top, base) {
  PETAL_BLOCKERS.push({ x, z, hw, hd, cos: Math.cos(rot || 0), sin: Math.sin(rot || 0), top: top, base: base === undefined ? -999 : base });
}
function petalRoofBlocked(x, y, z) {
  for (let i = 0; i < PETAL_BLOCKERS.length; i++) {
    const b = PETAL_BLOCKERS[i];
    const dx = x - b.x, dz = z - b.z, rr = b.hw + b.hd + 2;
    if (dx * dx + dz * dz > rr * rr) continue;
    const lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    if (Math.abs(lx) < b.hw && Math.abs(lz) < b.hd && y > b.base && y < b.top) return true;
  }
  return false;
}
function petalLobeBlocked(cx, cy, cz, r) {
  const rr = r * 0.72;
  for (let i = 0; i < PETAL_BLOCKERS.length; i++) {
    const b = PETAL_BLOCKERS[i];
    const dx = cx - b.x, dz = cz - b.z, lim = b.hw + b.hd + rr + 2;
    if (dx * dx + dz * dz > lim * lim) continue;
    const lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    const ex = Math.max(0, Math.abs(lx) - b.hw), ez = Math.max(0, Math.abs(lz) - b.hd);
    if (ex * ex + ez * ez < rr * rr && cy + rr > b.base && cy - rr < b.top) return true;
  }
  return false;
}

// 碰撞体
const colliders = [];
function addCircleCollider(x, z, r) { colliders.push({ type: 'circle', x, z, r }); }
function addOBBCollider(x, z, hw, hd, rot) { colliders.push({ type: 'obb', x, z, hw, hd, cos: Math.cos(rot), sin: Math.sin(rot) }); }

// ---- 简化值噪声 ----
function hashJS(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function noiseJS(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hashJS(ix, iy), b = hashJS(ix + 1, iy), c = hashJS(ix, iy + 1), d = hashJS(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

// =====================================================================
//  高度函数
// =====================================================================
function streamZ(x) {
  return -5.0 + 2.15 * Math.sin(x * 0.07) + 0.45 * Math.sin(x * 0.16 + 0.6);
}
function streamWidth(x) { return 2.75 + 0.35 * Math.sin(x * 0.19 + 1.1); }

function bridgeT(z) { return clamp((BRIDGE.z0 - z) / (BRIDGE.z0 - BRIDGE.z1), 0, 1); }
function bridgeY(z) {
  const t = bridgeT(z);
  return BRIDGE.bankY + BRIDGE.rise * Math.sin(Math.PI * t);
}
// 参道在古寺前缓缓向右弯，正对樱云殿石阶
function pathOffsetX(z) {
  const t = clamp((-24.0 - z) / 14.5, 0, 1);
  return 2.4 * t * t * (3 - 2 * t);
}
function pathY(z) {
  if (z >= BRIDGE.z0) return 0.63 + 0.0026 * (z - BRIDGE.z0);
  if (z >= BRIDGE.z1) {
    const t = (BRIDGE.z0 - z) / (BRIDGE.z0 - BRIDGE.z1);
    return BRIDGE.bankY + BRIDGE.rise * Math.sin(Math.PI * t);
  }
  if (z >= -24.5) return 0.645 + 0.0115 * (-BRIDGE.z1 - z);
  const base = 0.645 + 0.0115 * (-BRIDGE.z1 + 24.5);
  const t = clamp((-24.5 - z) / 18.2, 0, 1);
  return base + (TEMPLE.padH - base) * (t * t * (3 - 2 * t));
}

function rawHills(x, z) {
  const r = Math.hypot(x, z + 10);
  let h = 0.54;
  h += 0.25 * Math.sin(x * 0.075 + 0.5) * Math.cos(z * 0.065);
  h += 0.15 * Math.sin(x * 0.16 + z * 0.055 + 1.2);
  h += 0.065 * Math.sin(x * 0.33 - z * 0.21);
  h += 4.15 * smoothstep(-23, -45, z) * Math.exp(-Math.pow(x + 1, 2) / 1600);
  h += 0.95 * smoothstep(25, 58, Math.abs(x));
  h += 6.5 * smoothstep(60, 118, r);
  return h;
}

// 新屋舍台地高度：取选址中心自然地形高度（或显式 h），再由 terrainHeight 平滑整平
for (let _hi = 0; _hi < NEW_HOUSE_SITES.length; _hi++) {
  const _hp = NEW_HOUSE_SITES[_hi];
  _hp.h = _hp.h !== undefined ? _hp.h : (_hp.hFrom ? rawHills(_hp.hFrom[0], _hp.hFrom[1]) : rawHills(_hp.x, _hp.z));
  _hp.padRX = _hp.w / 2 + 3.2;
  _hp.padRZ = _hp.d / 2 + 3.4;
}
// 古寺寺町台地：统一补齐高度与椭圆半径
for (let _ti = 0; _ti < TEMPLE_SITES.length; _ti++) {
  const _tp = TEMPLE_SITES[_ti];
  if (_tp.h === undefined) _tp.h = rawHills(_tp.x, _tp.z);
  if (!_tp.rect) { _tp.padRX = _tp.w / 2 + 3.2; _tp.padRZ = _tp.d / 2 + 3.4; }
}
// 通用台地遮罩（椭圆 / 圆角长条）
function sitePadMaskAt(x, z, p) {
  const dx = x - p.x, dz = z - p.z;
  if (p._cs === undefined) {
    p._cs = Math.cos(p.ry); p._sn = Math.sin(p.ry);
    p._reach = p.rect ? (Math.hypot(p.hw, p.hd) + (p.fall || 2.4)) : Math.max(p.padRX, p.padRZ) * 1.3;
  }
  if (dx > p._reach || dx < -p._reach || dz > p._reach || dz < -p._reach) return 0;
  const cs = p._cs, sn = p._sn;
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  if (p.rect) {
    const qx = Math.max(0, Math.abs(lx) - p.hw), qz = Math.max(0, Math.abs(lz) - p.hd);
    const d = Math.hypot(qx, qz), fall = p.fall || 2.4;
    if (d >= fall) return 0;
    return 1 - smoothstep(fall * 0.45, fall, d);
  }
  const d = Math.hypot(lx / p.padRX, lz / p.padRZ);
  if (d >= 1.3) return 0;
  return 1 - smoothstep(0.82, 1.3, d);
}
// 屋舍台地遮罩：局部椭圆距离 0.82 内完全整平，1.3 外不影响
function housePadMaskAt(x, z, p) {
  const dx = x - p.x, dz = z - p.z;
  if (p._cs === undefined) {
    p._cs = Math.cos(p.ry); p._sn = Math.sin(p.ry);
    p._reach = Math.max(p.padRX, p.padRZ) * 1.3;
  }
  if (dx > p._reach || dx < -p._reach || dz > p._reach || dz < -p._reach) return 0;
  const cs = p._cs, sn = p._sn;
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  const d = Math.hypot(lx / p.padRX, lz / p.padRZ);
  if (d >= 1.3) return 0;
  return 1 - smoothstep(0.82, 1.3, d);
}

function teaLocal(x, z) {
  const dx = x - TEA.x, dz = z - TEA.z, c = Math.cos(-TEA.rot), s = Math.sin(-TEA.rot);
  // 世界→局部（旋转 -rot）
  const cs = Math.cos(TEA.rot), sn = Math.sin(TEA.rot);
  const lx = dx * cs - dz * sn; // 这里局部 +z 为建筑正面方向（世界旋转后）
  const lz = dx * sn + dz * cs;
  return [lx, lz];
}
function teaPadMask(x, z) {
  const dx = x - TEA.x, dz = z - TEA.z;
  const d = Math.hypot(dx / 8.2, dz / 7.2);
  return 1 - smoothstep(0.72, 1.16, d);
}
function templePadMask(x, z) {
  return smoothstep(-39.2, -43.0, z) * (1 - smoothstep(15.5, 23.0, Math.abs(x - TEMPLE.x)));
}
function picnicMask(x, z) {
  const d = Math.hypot((x - PICNIC.x) / 5.8, (z - PICNIC.z) / 4.8);
  return 1 - smoothstep(0.70, 1.22, d);
}

// 花霞 温泉 · 后院露天风吕（下沉式汤池）：局部坐标以主屋中心为原点（+z 朝街）
// 池子真正挖进地里：地形在池口内下沉 depth，再由池壁 / 池底 / 池沿石收边
const ONSEN_POOL = {
  x: -53.5, z: 8.0, ry: 1.3,                  // 主屋（与 NEW_HOUSE_SITES 的 onsen 一致）
  lx: -2.3, lz: -10.4,                        // 池心
  hx: 2.95, hz: 2.15, rc: 1.2,                // 水面半宽 / 半深 / 圆角半径
  rim: 0.46, depth: 0.95                      // 池沿石带宽 / 池底下沉深度
};
// 到池口轮廓的有符号距离（负值在池内）
function onsenPoolSD(x, z) {
  const dx = x - ONSEN_POOL.x, dz = z - ONSEN_POOL.z;
  const cs = Math.cos(ONSEN_POOL.ry), sn = Math.sin(ONSEN_POOL.ry);
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  const qx = Math.abs(lx - ONSEN_POOL.lx) - (ONSEN_POOL.hx - ONSEN_POOL.rc);
  const qz = Math.abs(lz - ONSEN_POOL.lz) - (ONSEN_POOL.hz - ONSEN_POOL.rc);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - ONSEN_POOL.rc;
}
// 池底下沉遮罩：池口内为 1，坡口收在池沿石带底下（0.30 处即回到原地坪，不露出坑沿）
function onsenPoolMaskAt(x, z) {
  const d = onsenPoolSD(x, z);
  if (d >= 0.30) return 0;
  return 1 - smoothstep(-0.06, 0.30, d);
}
// 池子（含池沿石带）的世界包围盒，供地形网格局部加密采样
function onsenPoolWorldRect(margin) {
  const m = margin || 0, P = ONSEN_POOL;
  const cs = Math.cos(P.ry), sn = Math.sin(P.ry);
  const ex = P.hx + P.rim + m, ez = P.hz + P.rim + m;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const lx = P.lx + sx * ex, lz = P.lz + sz * ez;
    const wx = P.x + lx * cs + lz * sn, wz = P.z - lx * sn + lz * cs;
    x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz);
  }
  return { x0: x0, x1: x1, z0: z0, z1: z1 };
}

// ---------------------------------------------------------------------
//  花霞 温泉 · 汤之小道（参道西侧分支 → 温泉馆正门）
//  · 中心线 spaPathZ(x)：由东向西的 [x, z] 控制点做余弦插值，绕开樱树与茶房、春風旅館
//  · 走廊整平：把两侧地面缓到小道自己的高程（首端接参道、末端接温泉台地）
//  · 石板 / 碎石由 createSpaPath() 生成；地图、路牌与石灯同源引用这条中心线
// ---------------------------------------------------------------------
const SPA_PATH = {
  x0: -1.15, x1: -48.30,            // 起点接参道西缘，终点接温泉门前沓脱石
  halfW: 0.86,                      // 石板半宽（小道比参道窄，约 1.7m 宽）
  gradeIn: 1.35, gradeOut: 3.0,     // 地形整平：全幅半宽 / 渐隐外沿
  pts: [
    [-1.15, 10.70], [-3.50, 10.74], [-6.50, 10.92], [-9.00, 11.22], [-11.50, 11.42],
    [-15.00, 11.42], [-19.00, 11.24], [-23.00, 10.94], [-27.00, 10.56], [-31.00, 10.26],
    [-35.00, 10.04], [-38.00, 9.90], [-41.00, 9.80], [-44.00, 9.70], [-46.50, 9.60], [-48.30, 9.47]
  ]
};
function spaPathZ(x) {
  const P = SPA_PATH.pts, n = P.length;
  if (x >= P[0][0]) return P[0][1];
  if (x <= P[n - 1][0]) return P[n - 1][1];
  for (let i = 0; i < n - 1; i++) {
    const a = P[i], b = P[i + 1];
    if (x <= a[0] && x >= b[0]) {
      const t = (a[0] - x) / (a[0] - b[0]);
      return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t));
    }
  }
  return P[n - 1][1];
}
// 小道横向距离（端点外按圆头外推）
function spaPathDist(x, z) {
  const cx = clamp(x, SPA_PATH.x1, SPA_PATH.x0);
  return Math.hypot(x - cx, z - spaPathZ(cx));
}
function spaPathMask(x, z) {
  const d = spaPathDist(x, z);
  if (d >= SPA_PATH.gradeOut) return 0;
  return 1 - smoothstep(SPA_PATH.gradeIn, SPA_PATH.gradeOut, d);
}
// 小道高程剖面：沿中心线采基底地形 → 多次平滑 → 端点保持（自动衔接参道与温泉台地）
let _spaProfile = null;
function spaPathProfile() {
  if (_spaProfile) return _spaProfile;
  const N = 64, arr = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const x = lerp(SPA_PATH.x0, SPA_PATH.x1, i / N);
    arr[i] = terrainCore(x, spaPathZ(x));
  }
  for (let pass = 0; pass < 24; pass++) {
    const src = arr.slice();
    for (let i = 1; i < N; i++) arr[i] = (src[i - 1] + 2 * src[i] + src[i + 1]) * 0.25;
  }
  _spaProfile = arr;
  return arr;
}
function spaPathY(x) {
  const arr = spaPathProfile(), N = arr.length - 1;
  const t = clamp((SPA_PATH.x0 - x) / (SPA_PATH.x0 - SPA_PATH.x1), 0, 1) * N;
  const i = Math.min(N - 1, Math.floor(t));
  return arr[i] + (arr[i + 1] - arr[i]) * (t - i);
}

// 地形基底：自然地形 + 各台地整平 + 露天风吕下挖 + 参道走廊 + 溪流河床（不含汤之小道走廊）
function terrainCore(x, z) {
  let h = rawHills(x, z);
  // 茶屋台地
  const tpm = teaPadMask(x, z);
  if (tpm > 0) h = lerp(h, TEA.padH, tpm);
  // 野餐草坪
  const pnm = picnicMask(x, z);
  if (pnm > 0) h = lerp(h, 0.56, pnm);
  // 古寺台地
  const tem = templePadMask(x, z);
  if (tem > 0) h = lerp(h, TEMPLE.padH, tem);
  // 新屋舍台地（南町 / 村外缘）：让每栋屋子落在平整的地坪上
  for (let hi = 0; hi < NEW_HOUSE_SITES.length; hi++) {
    const hp = NEW_HOUSE_SITES[hi];
    const hm = housePadMaskAt(x, z, hp);
    if (hm > 0) h = lerp(h, hp.h, hm);
  }
  // 古寺寺町台地（社务所 / 稻荷小社 / 邮便局 / 温室 / 水车小屋 / 舟小屋 / 樱丘站舍）
  for (let ti = 0; ti < TEMPLE_SITES.length; ti++) {
    const tp = TEMPLE_SITES[ti];
    const tm = sitePadMaskAt(x, z, tp);
    if (tm > 0) h = lerp(h, tp.h, tm);
  }
  // 花霞 温泉 · 露天风吕：把池口整片挖下去（内陷的汤池；池沿石带收住坡口）
  const opm = onsenPoolMaskAt(x, z);
  if (opm > 0) h -= ONSEN_POOL.depth * opm;
  // 参道走廊（避开溪流；只作用于樱花村参道段，北端止于古寺前石阶，不再延伸到古寺以北）
  const dStream = Math.abs(z - streamZ(x));
  const inChannel = 1 - smoothstep(5.3, 7.2, dStream);
  const pathGate = (1 - smoothstep(63.6, 66.8, z)) * smoothstep(-46.5, -42.7, z);
  const pathBand = (1 - smoothstep(1.85, 3.9, Math.abs(x - pathOffsetX(z)))) * (1 - inChannel) * pathGate;
  if (pathBand > 0) h = lerp(h, pathY(z) - 0.045, pathBand);
  // 溪流河床
  const w = streamWidth(x);
  const bankW = 6.1 + 0.7 * Math.sin(x * 0.17 + 2.0) + 0.4 * Math.sin(x * 0.41);
  const carve = 1 - smoothstep(w, bankW, dStream);
  if (carve > 0) {
    const edgeUp = Math.pow(clamp(dStream / w, 0, 1), 2.2) * 0.20;
    const bed = -1.02 + edgeUp + 0.05 * Math.sin(x * 0.31) * Math.cos(z * 0.5);
    h = lerp(h, bed, carve);
  }
  // 樱丘环线铁路走廊：最后整平到轨道高程（路堑 / 路堤两侧自然收坡）；
  // 放在溪流下挖之后，环线东西两侧跨溪处成为连续的路堤（溪水从路堤下的涵洞穿过，水面被路基盖住）
  const rcm = railCorridorMask(x, z);
  if (rcm > 0) h = lerp(h, RAIL_LOOP.y, rcm);
  return h;
}

// 地形高度：在基底地形上把汤之小道走廊整平到小道自己的高程（首尾分别接参道与温泉台地）
function terrainHeight(x, z) {
  const h = terrainCore(x, z);
  const sm = spaPathMask(x, z);
  if (sm > 0) return lerp(h, spaPathY(x), sm);
  return h;
}

// ---------------------------------------------------------------------
//  樱丘环线（慢车轨道 · 环村一周的闭合线路）
//  · 以 (cx, cz) 为圆心、R 为半径的环线，绕村一周后回到樱丘站；
//  · 北侧（θ=0，正对站台中心）向圆心内凹，使站内段贴平 z = tz 东西向直行，
//    列车出站向东、绕东→南→西→北一周，再从西侧回到站台；
//  · θ 以正北为 0、顺时针为正（弧度）；弧长 s 从站台中心起算（s=0 在站台）。
//  · 轨道全程水平（高程 = 站区地坪 STATION_SITE.h），沿线地形按走廊整平。
// ---------------------------------------------------------------------
const RAIL_LOOP = {
  cx: STATION_SITE.trainXd,
  cz: STATION_SITE.tz + 100 - 19,   // 圆心（让 θ=0 处正好落在站台中心 z = tz）
  R: 100, dent: 19, dentW: 0.72,    // 基准半径 / 站前内凹深度 / 内凹角宽（越大站内段越直）
  y: STATION_SITE.h,                // 轨顶基准高程（全程水平）
  flat: 3.6, fall: 8.2              // 路基走廊：全平半宽 / 坡口外沿
};
// 环线半径（按方位角）：θ=0 处内凹最深，向两侧平滑回到 R
function railLoopThetaR(th) {
  let a = th % TAU; if (a > Math.PI) a -= TAU; if (a <= -Math.PI) a += TAU;
  const k = a / RAIL_LOOP.dentW;
  return RAIL_LOOP.R - RAIL_LOOP.dent * Math.exp(-k * k);
}
// 环线中心线：方位角 θ → [x, z]
function railLoopPoint(th) {
  const r = railLoopThetaR(th);
  return [RAIL_LOOP.cx + r * Math.sin(th), RAIL_LOOP.cz - r * Math.cos(th)];
}
// 铁路走廊遮罩：按「到环线的径向距离」整平（环线是星形曲线，同一方位角上的最近点即同角环线点）
function railCorridorMask(x, z) {
  const dx = x - RAIL_LOOP.cx, dz = z - RAIL_LOOP.cz;
  const lim = RAIL_LOOP.R + RAIL_LOOP.fall;
  if (Math.abs(dx) > lim || Math.abs(dz) > lim) return 0;
  const rho = Math.hypot(dx, dz);
  if (rho < RAIL_LOOP.R - RAIL_LOOP.dent - RAIL_LOOP.fall) return 0;
  const d = Math.abs(rho - railLoopThetaR(Math.atan2(dx, -dz)));
  if (d >= RAIL_LOOP.fall) return 0;
  return 1 - smoothstep(RAIL_LOOP.flat, RAIL_LOOP.fall, d);
}
// 环线折线表（按 θ 等分采样 → 弧长表），惰性生成
let _railLoopTable = null;
function railLoopTable() {
  if (_railLoopTable) return _railLoopTable;
  const N = 1440, xs = new Float32Array(N + 1), zs = new Float32Array(N + 1), ss = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const p = railLoopPoint(i / N * TAU);
    xs[i] = p[0]; zs[i] = p[1];
    if (i > 0) ss[i] = ss[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
  }
  _railLoopTable = { N: N, xs: xs, zs: zs, ss: ss, len: ss[N] };
  return _railLoopTable;
}
function _railLoopPosAt(s) {
  const T = railLoopTable(), L = T.len;
  s = ((s % L) + L) % L;
  let lo = 0, hi = T.N;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T.ss[mid] <= s) lo = mid; else hi = mid; }
  const f = (s - T.ss[lo]) / Math.max(1e-6, T.ss[hi] - T.ss[lo]);
  return [lerp(T.xs[lo], T.xs[hi], f), lerp(T.zs[lo], T.zs[hi], f)];
}
// 弧长 s → 轨道中心点与朝向（yaw 与 three.js rotation.y 一致：局部 +x 指向行进方向）
function railLoopAt(s) {
  const p = _railLoopPosAt(s), a = _railLoopPosAt(s - 0.6), b = _railLoopPosAt(s + 0.6);
  let tx = b[0] - a[0], tz = b[1] - a[1];
  const dl = Math.hypot(tx, tz) || 1; tx /= dl; tz /= dl;
  return { x: p[0], z: p[1], tx: tx, tz: tz, yaw: Math.atan2(-tz, tx) };
}

// 可行走表面高度（桥面 / 栈道 / 石板路 / 草地）
function walkHeight(x, z) {
  if (Math.abs(x) <= BRIDGE.halfW + 0.08 && z <= BRIDGE.z0 + 0.1 && z >= BRIDGE.z1 - 0.1) {
    return bridgeY(z);
  }
  if (typeof deckHeightAt === 'function') {
    const dy = deckHeightAt(x, z);
    if (dy !== null) return dy;
  }
  if (typeof onsenPoolFloorAt === 'function') {
    const oy = onsenPoolFloorAt(x, z);
    if (oy !== null) return oy;
  }
  if (typeof houseFloorAt === 'function') {
    const fy = houseFloorAt(x, z);
    if (fy !== null) return fy;
  }
  return terrainHeight(x, z) + 0.055;
}
// 静态花瓣落点表面
function petalSurface(x, z) {
  if (Math.abs(x) <= BRIDGE.halfW - 0.05 && z < BRIDGE.z0 - 0.15 && z > BRIDGE.z1 + 0.15) return bridgeY(z) + 0.008;
  return terrainHeight(x, z) + 0.055;
}

// =====================================================================
//  地形网格与配色
// =====================================================================
const TPAL = {};
function initTerrainPalette() {
  const defs = {
    gDark: '#6f9e54', gMid: '#86b461', gLight: '#a5c974', gWarm: '#b8c47b', gGold: '#c6c585',
    moss: '#5e8b50', sand: '#c8b797', sandWet: '#8f9785', bed: '#6f8d88', bedDeep: '#50777a',
    gravel: '#c9bba5', gravelLight: '#ddd0bb', earth: '#a8947a',
    petal1: '#f3bfd0', petal2: '#f8d8de', petal3: '#eaa7bf',
    templeGravel: '#d8cdb9', teaEarth: '#a9a787',
    road: '#c6b596', cityBlock: '#c6b9a2', cityStreet: '#b2a998', cityPlaza: '#dcd2bd'
  };
  for (const k in defs) TPAL[k] = srgb(defs[k]);
}
function mixInto(out, a, b, t) { out[0] = lerp(a.r, b.r, t); out[1] = lerp(a.g, b.g, t); out[2] = lerp(a.b, b.b, t); }
const _tc = [0, 0, 0], _tc2 = [0, 0, 0];
function terrainColorAt(x, z, out) {
  const h = terrainHeight(x, z);
  const dS = Math.abs(z - streamZ(x));
  const w = streamWidth(x);
  const n1 = noiseJS(x * 0.085 + 11.2, z * 0.085 + 4.7);
  const n2 = noiseJS(x * 0.28 + 3.1, z * 0.28 + 9.4);
  const n3 = noiseJS(x * 1.1, z * 1.1);
  // 草地基础渐变
  const gm = clamp(n1 * 0.75 + n2 * 0.3 - 0.05, 0, 1);
  mixInto(out, TPAL.gDark, TPAL.gLight, gm);
  const patch = smoothstep(0.56, 0.82, noiseJS(x * 0.13 + 8, z * 0.13 + 21));
  mixInto(out, { r: out[0], g: out[1], b: out[2] }, TPAL.gWarm, patch * 0.5);
  // 苔藓 / 金绿
  const warm = smoothstep(0.55, 0.8, noiseJS(x * 0.21 + 31, z * 0.21 + 17));
  out[0] = lerp(out[0], TPAL.gGold.r, warm * 0.18); out[1] = lerp(out[1], TPAL.gGold.g, warm * 0.18); out[2] = lerp(out[2], TPAL.gGold.b, warm * 0.18);

  // 古寺台地浅色碎石
  const tem = templePadMask(x, z);
  if (tem > 0.02) {
    const th = smoothstep(0.25, 0.85, tem) * 0.78;
    const tr = 0.94 + 0.1 * n2;
    out[0] = lerp(out[0], TPAL.templeGravel.r * tr, th); out[1] = lerp(out[1], TPAL.templeGravel.g * tr, th); out[2] = lerp(out[2], TPAL.templeGravel.b * tr, th);
  }
  // 茶屋庭院：暖土与苔
  const tpm = teaPadMask(x, z);
  if (tpm > 0.02) {
    const th = smoothstep(0.25, 0.8, tpm) * 0.55;
    const cc = (Math.sin(x * 0.9) * Math.cos(z * 0.9) > 0.25) ? 1 : 0;
    const c = cc ? TPAL.moss : TPAL.teaEarth;
    out[0] = lerp(out[0], c.r, th); out[1] = lerp(out[1], c.g, th); out[2] = lerp(out[2], c.b, th);
  }
  // 新屋舍院落：暖土与浅石铺地（与 3D 地形整平台地同源）
  for (let hi = 0; hi < NEW_HOUSE_SITES.length; hi++) {
    const hp = NEW_HOUSE_SITES[hi];
    const hm = housePadMaskAt(x, z, hp);
    if (hm > 0.02) {
      const yard = smoothstep(0.2, 0.72, hm) * (0.42 + 0.2 * n2);
      const yc = n1 > 0.5 ? TPAL.teaEarth : TPAL.earth;
      out[0] = lerp(out[0], yc.r, yard); out[1] = lerp(out[1], yc.g, yard); out[2] = lerp(out[2], yc.b, yard);
    }
  }
  // 古寺寺町台地：浅色碎石与暖土（与 3D 整平同源）
  for (let ti = 0; ti < TEMPLE_SITES.length; ti++) {
    const tp = TEMPLE_SITES[ti];
    const tm = sitePadMaskAt(x, z, tp);
    if (tm > 0.02) {
      const yard = smoothstep(0.2, 0.72, tm) * (0.46 + 0.18 * n2);
      const yc = n1 > 0.52 ? TPAL.templeGravel : TPAL.earth;
      out[0] = lerp(out[0], yc.r, yard); out[1] = lerp(out[1], yc.g, yard); out[2] = lerp(out[2], yc.b, yard);
    }
  }
  // 汤之小道：走廊外沿的碎石路肩（先算距离，落花也会沿线堆积）
  const spaD = (x < SPA_PATH.x0 + 1.4 && x > SPA_PATH.x1 - 1.4) ? spaPathDist(x, z) : 99;
  // 参道碎石路肩（只铺在樱花村参道段，不延伸到村外）
  const dP = Math.abs(x);
  const villageGate = (1 - smoothstep(64.2, 67.2, z)) * smoothstep(-46.5, -42.7, z);
  const chMask = 1 - smoothstep(5.3, 7.2, dS);
  const shoulder = (1 - smoothstep(2.0, 4.5, dP)) * (1 - chMask) * villageGate;
  if (shoulder > 0) {
    const sh = smoothstep(0.1, 0.85, shoulder) * (0.72 + 0.12 * n3);
    out[0] = lerp(out[0], TPAL.gravel.r, sh); out[1] = lerp(out[1], TPAL.gravel.g, sh); out[2] = lerp(out[2], TPAL.gravel.b, sh);
  }
  // 汤之小道碎石路肩
  const spaBand = 1 - smoothstep(1.05, 2.4, spaD);
  if (spaBand > 0) {
    const sb = smoothstep(0.1, 0.85, spaBand) * (0.74 + 0.12 * n3);
    out[0] = lerp(out[0], TPAL.gravel.r, sb); out[1] = lerp(out[1], TPAL.gravel.g, sb); out[2] = lerp(out[2], TPAL.gravel.b, sb);
  }
  // 溪岸与河床
  const bank = 1 - smoothstep(w * 1.02, w + 2.8, dS);
  if (bank > 0) {
    const sandMix = smoothstep(0.2, 0.95, bank) * (0.62 + 0.28 * n2);
    out[0] = lerp(out[0], TPAL.sand.r, sandMix * (1 - smoothstep(0.8, 1.05, dS / (w + 2.6)) * 0.15));
    out[1] = lerp(out[1], TPAL.sand.g, sandMix);
    out[2] = lerp(out[2], TPAL.sand.b, sandMix);
    // 河边苔石色
    const mossEdge = smoothstep(0.35, 0.75, bank) * (1 - smoothstep(0.75, 1.0, bank)) * smoothstep(0.45, 0.7, n2);
    out[0] = lerp(out[0], TPAL.moss.r, mossEdge * 0.55); out[1] = lerp(out[1], TPAL.moss.g, mossEdge * 0.55); out[2] = lerp(out[2], TPAL.moss.b, mossEdge * 0.55);
  }
  const under = 1 - smoothstep(w * 0.7, w * 1.04 + 0.5, dS);
  if (under > 0) {
    const depth = smoothstep(w * 0.3, w * 0.98, dS);
    _tc[0] = lerp(TPAL.bedDeep.r, TPAL.bed.r, depth); _tc[1] = lerp(TPAL.bedDeep.g, TPAL.bed.g, depth); _tc[2] = lerp(TPAL.bedDeep.b, TPAL.bed.b, depth);
    const pebble = 0.85 + 0.3 * n3;
    out[0] = lerp(out[0], _tc[0] * pebble, under); out[1] = lerp(out[1], _tc[1] * pebble, under); out[2] = lerp(out[2], _tc[2] * pebble, under);
  }
  // 樱花树下的落花绒毯
  let petal = 0;
  for (let i = 0; i < ALL_TREES.length; i++) {
    const t = ALL_TREES[i], dx = x - t.x, dz = z - t.z;
    const rr = 3.15 * t.s;
    petal += Math.exp(-(dx * dx + dz * dz) / (2 * rr * rr)) * 0.78;
  }
  // 参道边缘同样堆积落花
  const pathEdge = (1 - smoothstep(1.5, 4.2, dP)) * (1 - chMask) * villageGate;
  petal = clamp(petal + pathEdge * 0.22 * (0.6 + 0.4 * n2), 0, 0.82);
  // 汤之小道沿线也落着一层花瓣
  const spaEdge = 1 - smoothstep(0.9, 2.7, spaD);
  petal = clamp(petal + spaEdge * 0.18 * (0.6 + 0.4 * n2), 0, 0.82);
  if (petal > 0.01) {
    const pm = petal * (0.55 + 0.35 * smoothstep(0.3, 0.8, noiseJS(x * 0.35 + 7, z * 0.35 + 2)));
    out[0] = lerp(out[0], TPAL.petal3.r, pm * 0.55); out[1] = lerp(out[1], TPAL.petal3.g, pm * 0.55); out[2] = lerp(out[2], TPAL.petal3.b, pm * 0.55);
    const pm2 = petal * 0.5 * smoothstep(0.4, 0.75, n2);
    out[0] = lerp(out[0], TPAL.petal1.r, pm2); out[1] = lerp(out[1], TPAL.petal1.g, pm2); out[2] = lerp(out[2], TPAL.petal1.b, pm2);
  }
  // 细腻明暗
  const shade = 0.9 + 0.18 * n3 + 0.05 * Math.sin(x * 0.4) * Math.cos(z * 0.37);
  out[0] = clamp(out[0] * shade, 0, 1); out[1] = clamp(out[1] * shade, 0, 1); out[2] = clamp(out[2] * shade, 0, 1);
  // 露天风吕池口：坡口与池底压成深色湿石，不外露草色
  const opd = onsenPoolSD(x, z);
  if (opd < 0.34) {
    const k = smoothstep(0.34, 0.02, opd);
    out[0] = lerp(out[0], 0.33, k); out[1] = lerp(out[1], 0.37, k); out[2] = lerp(out[2], 0.37, k);
  }
}

function createTerrain() {
  initTerrainPalette();
  // 地面细节灰度贴图
  TEX.groundDetail = makeCanvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#d9d9d5'; g.fillRect(0, 0, w, h);
    const r = mulberry32(808);
    for (let i = 0; i < 12000; i++) {
      const x = r() * w, y = r() * h, l = 190 + r() * 65;
      g.strokeStyle = `rgba(${l - 10},${l},${l - 18},${0.15 + r() * 0.25})`;
      g.lineWidth = 0.6 + r() * 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y - 2 - r() * 7); g.stroke();
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() < .5 ? '110,120,100' : '250,248,235'},${0.08 + r() * 0.1})`;
      g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 5, 0, TAU); g.fill();
    }
  });
  TEX.groundDetail.repeat.set(38, 74);
  // 变密度网格：樱花村全境 + 环线铁路沿线 2.2m 细采样，外围山野按比例放疏（只保留村落周边）
  let xs = terrainAxis(-106, 114, 2.2, -380, 380, 3.4, 1.2);
  let zs = terrainAxis(-118, 94, 2.2, -320, 320, 3.4, 1.2);
  // 花霞 温泉的露天风吕局部加密：2.2m 粗网格里也要能挖出完整的下沉池口
  {
    const pr = onsenPoolWorldRect(0.8);
    xs = refineAxis(xs, pr.x0, pr.x1, 0.38);
    zs = refineAxis(zs, pr.z0, pr.z1, 0.38);
  }
  // 汤之小道走廊局部加密：让整平带与碎石路肩在粗网格里也平顺
  {
    xs = refineAxis(xs, SPA_PATH.x1 - 1.0, SPA_PATH.x0 + 0.8, 0.72);
    zs = refineAxis(zs, 7.6, 14.0, 0.72);
  }
  // 古寺寺町（社务所 / 稻荷小社 / 邮便局 / 花隐舍 / 见晴台）局部加密：台地坡口更平顺
  {
    xs = refineAxis(xs, -22.0, 18.0, 1.0);
    zs = refineAxis(zs, -84.0, -56.0, 1.0);
  }
  // 樱丘站（见晴台对面的北侧山腰）：站台 / 站舍 / 轨道走廊局部加密
  {
    xs = refineAxis(xs, -12.0, 26.0, 0.8);
    zs = refineAxis(zs, -99.5, -83.5, 0.8);
  }
  const nx = xs.length, nz = zs.length, vCount = nx * nz;
  const pos = new Float32Array(vCount * 3);
  const uvs = new Float32Array(vCount * 2);
  const colors = new Float32Array(vCount * 3);
  const col = [0, 0, 0];
  for (let iz = 0; iz < nz; iz++) {
    const z = zs[iz];
    for (let ix = 0; ix < nx; ix++) {
      const x = xs[ix], i = iz * nx + ix;
      const y = terrainHeight(x, z);
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      uvs[i * 2] = (x + 372) / 744; uvs[i * 2 + 1] = 1 - (z + 170) / 930;
      terrainColorAt(x, z, col);
      colors[i * 3] = col[0]; colors[i * 3 + 1] = col[1]; colors[i * 3 + 2] = col[2];
    }
  }
  const IdxArr = vCount > 65535 ? Uint32Array : Uint16Array;
  const idx = new IdxArr((nx - 1) * (nz - 1) * 6);
  let p = 0;
  for (let iz = 0; iz < nz - 1; iz++) {
    for (let ix = 0; ix < nx - 1; ix++) {
      const a = iz * nx + ix, b = a + 1, c = a + nx, d = c + 1;
      idx[p++] = a; idx[p++] = c; idx[p++] = b;
      idx[p++] = b; idx[p++] = c; idx[p++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.groundDetail });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  scene.add(mesh);
}

// 一维变密度采样轴：dense 段等距细采样，两侧按比例放大步长延伸到 lo / hi
function terrainAxis(a, b, step, lo, hi, g0, ratio) {
  const pts = [];
  for (let v = a; v <= b + 1e-6; v += step) pts.push(Math.min(b, v));
  if (b - pts[pts.length - 1] > 1e-4) pts.push(b);
  const neg = [];
  let v = a, s = g0;
  while (v > lo + 1e-3) { v = Math.max(lo, v - s); neg.push(v); s *= ratio; }
  neg.reverse();
  const pos = pts.slice();
  v = b; s = g0;
  while (v < hi - 1e-3) { v = Math.min(hi, v + s); pos.push(v); s *= ratio; }
  return neg.concat(pos);
}

// 在采样轴的 [a, b] 区间补入等距细采样线（用于局部地形加密），保持升序并去重
function refineAxis(pts, a, b, step) {
  const add = [];
  for (let v = a; v <= b + 1e-6; v += step) add.push(v);
  const all = pts.concat(add).sort((p, q) => p - q);
  const out = [all[0]];
  for (let i = 1; i < all.length; i++) if (all[i] - out[out.length - 1] > 0.05) out.push(all[i]);
  return out;
}

// =====================================================================
//  石板参道
// =====================================================================
function createPath() {
  const builder = new MeshBuilder();
  const slabPalette = ['#b9b0a2', '#c9beac', '#a9a399', '#d1c4b1', '#b7ab9b', '#c2b4ad', '#b3ada7'].map(h => colorArr(h));
  const R = mulberry32(4242);
  const tmpM = new THREE.Matrix4();
  function addRow(z, stairs) {
    const topY = pathY(z) + 0.064;
    const ox = pathOffsetX(z);
    const W = 2.72 + (R() - 0.5) * 0.28;
    const gap = 0.055;
    const three = R() < 0.58;
    let widths;
    if (three) {
      const wc = W * (0.36 + R() * 0.15);
      const wl = (W - wc) * (0.42 + R() * 0.16);
      widths = [wl, wc, W - wc - wl];
    } else {
      const w1 = W * (0.36 + R() * 0.16);
      widths = [w1, W - w1];
    }
    const total = W + gap * (widths.length - 1);
    let cursor = -total / 2;
    const d = stairs ? 0.58 : 0.52 + R() * 0.06;
    const thick = stairs ? 0.2 : 0.075 + R() * 0.018;
    for (let k = 0; k < widths.length; k++) {
      const w = widths[k];
      const cx = cursor + w / 2 + 0.02 * Math.sin(z * 1.3 + k);
      const geo = makeBeveledPolygon(1, three ? 8 : 9, 1.0, 0.06);
      const baseCol = slabPalette[Math.floor(R() * slabPalette.length)];
      const tint = 0.9 + R() * 0.17;
      const warm = R() < 0.25 ? 0.08 : 0;
      const cc = [clamp(baseCol[0] * tint + warm * 0.15, 0, 1), clamp(baseCol[1] * tint, 0, 1), clamp(baseCol[2] * tint + warm * 0.08, 0, 1)];
      tmpM.copy(makeM(cx + ox, topY - thick * 1.03 - 0.015 * R(), z, 0, (R() - 0.5) * 0.1, 0, w * 0.5 - 0.01, thick, d * 0.5 - 0.008));
      builder.add(geo, tmpM, cc);
      geo.dispose();
      cursor += w + gap;
    }
  }
  // 南段（一直铺到南町与南门）
  for (let z = 63.6; z > 1.78; z -= 0.63 + 0.045 * Math.sin(z * 1.9)) addRow(z, false);
  // 北段平地
  for (let z = -11.12; z > -24.35; z -= 0.64 + 0.04 * Math.cos(z * 1.7)) addRow(z, false);
  // 石阶
  for (let z = -24.52; z > -42.7; z -= 0.575) addRow(z, true);

  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.stone });
  const mesh = new THREE.Mesh(builder.build(), mat);
  mesh.castShadow = false; mesh.receiveShadow = true;
  mesh.name = 'path-slabs';
  scene.add(mesh);

  // 参道下方碎石垫层
  function ribbon(zStart, zEnd, step) {
    const pos = [], uv = [], idx = [], col = [];
    const c = TPAL.gravel.clone().lerp(TPAL.gravelLight, 0.35);
    let count = 0;
    for (let z = zStart; z >= zEnd - 1e-4; z -= step) {
      for (let k = 0; k < 3; k++) {
        const x = (k - 1) * 2.05 + pathOffsetX(z);
        const bump = k === 1 ? 0.015 : -0.008;
        pos.push(x, pathY(z) - 0.034 + bump, z);
        uv.push(k * 0.9, z * 0.55);
        col.push(c.r * 0.95, c.g * 0.95, c.b * 0.95);
      }
      if (count > 0) {
        const a = (count - 1) * 3, b = count * 3;
        idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
      }
      count++;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.stone }));
    m.receiveShadow = true;
    scene.add(m);
  }
  ribbon(63.7, 1.76, 0.5);
  ribbon(-11.0, -42.7, 0.45);
}

// =====================================================================
//  花霞 温泉 · 汤之小道（石板 + 碎石垫层，比参道窄，两列错缝）
// =====================================================================
function createSpaPath() {
  const builder = new MeshBuilder();
  const slabPalette = ['#b9b0a2', '#c9beac', '#a9a399', '#d1c4b1', '#b7ab9b', '#c2b4ad', '#b3ada7'].map(h => colorArr(h));
  const R = mulberry32(9187);
  const tmpM = new THREE.Matrix4();
  const xA = SPA_PATH.x0 - 0.30, xB = SPA_PATH.x1 + 0.20;
  for (let x = xA; x > xB;) {
    const z = spaPathZ(x);
    // 行进方向（由东向西）切线 → 石板朝向
    let tx = -1.2, tz = spaPathZ(x - 0.6) - spaPathZ(x + 0.6);
    const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
    const yaw = Math.atan2(tx, tz);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const W = SPA_PATH.halfW * 2 * (0.93 + R() * 0.13);
    const gap = 0.05;
    const three = R() < 0.3;
    let widths;
    if (three) {
      const wc = W * (0.34 + R() * 0.12);
      const wl = (W - wc) * (0.42 + R() * 0.16);
      widths = [wl, wc, W - wc - wl];
    } else {
      const w1 = W * (0.42 + R() * 0.16);
      widths = [w1, W - w1];
    }
    const total = W + gap * (widths.length - 1);
    let cursor = -total / 2;
    const d = 0.43 + R() * 0.07;
    const thick = 0.07 + R() * 0.02;
    for (let k = 0; k < widths.length; k++) {
      const w = widths[k];
      const off = cursor + w / 2;
      // 横向偏移换算到世界（局部 x 轴 = (cos yaw, -sin yaw)）
      const wx = x + off * cy, wz = z - off * sy;
      const top = terrainHeight(wx, wz) + 0.055 + 0.054 + 0.004 * R();
      const geo = makeBeveledPolygon(1, three ? 8 : 9, 1.0, 0.06);
      const baseCol = slabPalette[Math.floor(R() * slabPalette.length)];
      const tint = 0.9 + R() * 0.17;
      const warm = R() < 0.25 ? 0.08 : 0;
      const cc = [clamp(baseCol[0] * tint + warm * 0.15, 0, 1), clamp(baseCol[1] * tint, 0, 1), clamp(baseCol[2] * tint + warm * 0.08, 0, 1)];
      tmpM.copy(makeM(wx, top - thick * 1.03, wz, 0, yaw + (R() - 0.5) * 0.09, 0, w * 0.5 - 0.012, thick, d * 0.5 - 0.008));
      builder.add(geo, tmpM, cc);
      geo.dispose();
      cursor += w + gap;
    }
    x -= 0.51 + 0.045 * Math.sin(x * 1.9);
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.stone });
  const mesh = new THREE.Mesh(builder.build(), mat);
  mesh.castShadow = false; mesh.receiveShadow = true;
  mesh.name = 'spa-path-slabs';
  scene.add(mesh);

  // 碎石垫层（比石板略宽，盖住接缝与草边）
  const pos = [], uv = [], idx = [], col = [];
  const c = TPAL.gravel.clone().lerp(TPAL.gravelLight, 0.35);
  const K = 4, half = SPA_PATH.halfW + 0.36;
  let count = 0;
  for (let xx = SPA_PATH.x0 + 0.35; xx >= SPA_PATH.x1 - 0.10 - 1e-4; xx -= 0.42) {
    const zc = spaPathZ(xx);
    let tx = -1.2, tz = spaPathZ(xx - 0.6) - spaPathZ(xx + 0.6);
    const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
    const px = -tz, pz = tx;
    for (let k = 0; k < K; k++) {
      const off = (k / (K - 1) - 0.5) * 2 * half;
      const wx = xx + px * off, wz = zc + pz * off;
      const bump = (k === 1 || k === 2) ? 0.012 : -0.006;
      pos.push(wx, terrainHeight(wx, wz) + 0.011 + bump, wz);
      uv.push(k * 0.75, xx * 0.55);
      col.push(c.r * 0.95, c.g * 0.95, c.b * 0.95);
    }
    if (count > 0) {
      const a = (count - 1) * K, b = count * K;
      for (let k = 0; k < K - 1; k++) idx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k);
    }
    count++;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nrm = new Float32Array(pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  rg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  rg.setIndex(idx);
  const rm = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.stone, side: THREE.DoubleSide }));
  rm.receiveShadow = true;
  rm.name = 'spa-path-gravel';
  scene.add(rm);
}

// =====================================================================
//  溪水 Shader
// =====================================================================
const waterState = {
  mat: null, mesh: null, ripples: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()],
  rippleIndex: 0, lastRippleTime: -10, lastPlayerRipple: 0
};

function createWater() {
  const xMin = -84, xMax = 84, nx = 300, nv = 8;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = lerp(xMin, xMax, i / nx);
    const sz = streamZ(x), hw = streamWidth(x) + 0.74;
    for (let j = 0; j <= nv; j++) {
      const v = (j / nv) * 2 - 1;
      pos.push(x, WATER_Y, sz + v * hw);
      uv.push(x, v);
    }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 2, d = a + nv + 1;
    idx.push(a, c, b, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const uniforms = {
    uTime: { value: 0 },
    uDeep: { value: srgb('#266b83') }, uShallow: { value: srgb('#6fb9b7') },
    uSky: { value: srgb('#b8e1ef') }, uSun: { value: srgb('#fff3c9') },
    uSunDir: { value: sunDirection(-34, 41) },
    uFogColor: { value: srgb('#cfe5ef') }, uFogDensity: { value: 0.00225 },
    uRipple: { value: waterState.ripples }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vW; varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      precision highp float;
      varying vec3 vW; varying vec2 vUv;
      uniform float uTime, uFogDensity;
      uniform vec3 uDeep, uShallow, uSky, uSun, uSunDir, uFogColor;
      uniform vec4 uRipple[4];
      float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x), mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x), f.y); }
      float fbm2(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise2(p); p=p*2.03+vec2(7.1,3.7); a*=.5; } return s; }
      float wave(vec2 p, float t){
        float w = sin(p.x * 1.05 - t * 1.45 + p.y * 0.65) * 0.048;
        w += sin(p.x * 2.25 + p.y * 2.6 + t * 1.05) * 0.026;
        w += sin(p.x * 4.4 - p.y * 3.5 - t * 1.9) * 0.012;
        w += (noise2(p * vec2(1.55, 2.8) + vec2(-t * 0.85, 0.0)) + noise2(p * vec2(3.6, 4.9) + vec2(-t * 1.25, 2.0))) * 0.042;
        return w;
      }
      void main(){
        vec2 p = vW.xz;
        float e = 0.16;
        float h0 = wave(p, uTime), hx = wave(p + vec2(e, 0.0), uTime), hz = wave(p + vec2(0.0, e), uTime);
        vec3 n = normalize(vec3((h0 - hx) / e * 2.2, 1.0, (h0 - hz) / e * 2.2));
        float ringGlow = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 rp = uRipple[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 3.8 && rp.w > 0.001) {
            vec2 dv = p - rp.xy;
            float dist = length(dv) + 1e-3;
            float front = age * 2.55;
            float env = exp(-pow((dist - front) * 2.1, 2.0)) * exp(-age * 0.92) * rp.w;
            float wv = sin((dist - front) * 10.5) * env;
            float wv2 = sin((dist - front * 0.55) * 16.0) * exp(-pow((dist - front * 0.55) * 3.4, 2.0)) * exp(-age * 1.6) * rp.w;
            n.xz += normalize(dv) * (wv * 0.6 + wv2 * 0.32);
            ringGlow += max(wv, 0.0) * 0.55 + env * 0.3;
          }
        }
        n = normalize(n);
        vec3 V = normalize(cameraPosition - vW);
        float ndv = clamp(dot(n, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.25);
        float across = clamp(abs(vUv.y), 0.0, 1.0);
        float edge = smoothstep(0.72, 1.0, across);
        // 水体基础色：中央深、近岸浅
        float shallow = clamp(smoothstep(0.12, 0.95, across) * 0.62 + h0 * 4.5 + 0.22, 0.0, 1.0);
        vec3 waterCol = mix(uDeep, uShallow, shallow);
        waterCol = mix(waterCol, uShallow * 1.08, edge * 0.42);
        // 流水纹理
        float flow = fbm2(vec2((p.x - uTime * 1.35) * 0.75, p.y * 2.1 + n.x * 1.2));
        waterCol *= 0.9 + 0.22 * flow;
        // 天空反射
        vec3 R = reflect(-V, n);
        float skyMix = clamp(0.24 + fres * 0.74, 0.0, 0.96);
        vec3 col = mix(waterCol, uSky, skyMix);
        col = mix(col, uSky * 1.05, smoothstep(0.3, 1.0, R.y) * 0.22);
        // 阳光高光
        vec3 L = normalize(uSunDir);
        float sd = max(dot(R, L), 0.0);
        col += uSun * (pow(sd, 190.0) * 2.3 + pow(sd, 26.0) * 0.14);
        // 粼粼波光
        vec2 sp = vec2((p.x - uTime * 1.1) * 3.2, p.y * 5.2);
        float spark = noise2(sp) * noise2(sp * 1.83 + 4.1);
        col += uSun * smoothstep(0.73, 0.92, spark) * (0.45 + fres * 1.2) * 1.2;
        // 岸边与流水白沫
        float streak = fbm2(vec2((p.x - uTime * 1.3) * 0.82, p.y * 2.55) + n.xz * 1.8);
        float foam = smoothstep(0.6, 0.8, streak) * 0.26 * smoothstep(0.2, 0.95, across);
        foam += smoothstep(0.84, 1.0, across) * smoothstep(0.44, 0.7, noise2(vec2(p.x * 1.5 - uTime * 1.45, p.y * 2.1))) * 0.36;
        col = mix(col, vec3(0.92, 0.97, 1.0), clamp(foam, 0.0, 0.55));
        col += vec3(0.92, 0.96, 1.0) * ringGlow * 0.42;
        // 雾
        float distCam = distance(cameraPosition, vW);
        float fogF = 1.0 - exp(-pow(distCam * uFogDensity, 2.0));
        col = mix(col, uFogColor, fogF);
        float fadeEnds = 1.0 - smoothstep(68.0, 82.0, abs(vW.x));
        float alpha = clamp(0.87 + fres * 0.08 + ringGlow * 0.05, 0.0, 0.97) * fadeEnds;
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  mesh.name = 'stream-water';
  scene.add(mesh);
  waterState.mat = mat; waterState.mesh = mesh;
  updateWaterAtmosphere(atmo, true);
}

function updateWaterAtmosphere(a, force) {
  if (!waterState.mat) return;
  if (!worldReady && !force) return;
  const u = waterState.mat.uniforms;
  u.uDeep.value.copy(a.waterDeep); u.uShallow.value.copy(a.waterShallow);
  u.uSky.value.copy(a.waterSky); u.uSun.value.copy(a.waterSun);
  u.uSunDir.value.copy(sunDirection(a.sunAz, a.sunEl)).lerp(sunDirection(a.moonAz, a.moonEl), clamp(a.moonLight, 0, 1)).normalize();
  u.uFogColor.value.copy(a.fogColor); u.uFogDensity.value = a.fogDensity;
}

function triggerWaterRipple(x, z, strength, time) {
  if (!waterState.mat) return;
  const r = waterState.ripples[waterState.rippleIndex % 4];
  r.set(x, z, time, strength === undefined ? 1 : strength);
  waterState.rippleIndex++;
}

function updateWater(time) {
  if (waterState.mat) {
    waterState.mat.uniforms.uTime.value = time;
    const cp = camera.position;
    waterState.mat.uniforms.uSun.value.copy(atmo.waterSun);
  }
}

// =====================================================================
//  朱红拱桥（太鼓桥）
// =====================================================================
function createBridge() {
  const builder = new MeshBuilder();
  const vermilion = '#c84535', vermilionDeep = '#a8372d', vermilionLight = '#dc5a44';
  const woodPalette = ['#7f4c3c', '#8f5843', '#734337', '#9a6249', '#86503f'].map(h => colorArr(h));
  const span = BRIDGE.z0 - BRIDGE.z1, halfW = BRIDGE.halfW;
  const deckHalf = halfW + 0.26;

  // 桥板
  const nPlanks = 34;
  for (let i = 0; i < nPlanks; i++) {
    const z = BRIDGE.z0 - (i + 0.5) / nPlanks * span;
    const slope = (bridgeY(z + 0.06) - bridgeY(z - 0.06)) / 0.12;
    const rx = -Math.atan(slope);
    const yc = bridgeY(z) - 0.052;
    const col = woodPalette[i % woodPalette.length].map(v => v * (0.9 + 0.15 * Math.sin(i * 3.1)));
    builder.add(GEO.box, makeM(0, yc, z, rx, 0, 0, deckHalf * 2, 0.1, span / nPlanks - 0.022), col);
  }
  // 两侧栏杆（桥下不再有任何打横的朱漆梁 / 红条：主梁与桥板红边已删，只留桥面与栏杆）
  for (const sx of [-1, 1]) {
    // 栏杆扶手：上、中、下
    for (const hy of [0.95, 0.56, 0.18]) {
      const rp = [];
      for (let i = 0; i <= 28; i++) { const z = lerp(BRIDGE.z0 - 0.12, BRIDGE.z1 + 0.12, i / 28); rp.push(new THREE.Vector3(sx * (halfW + 0.08), bridgeY(z) + hy, z)); }
      const rail = makeSweepGeometry(rp, hy > 0.9 ? 0.085 : 0.05, hy > 0.9 ? 0.07 : 0.045, 0.35);
      builder.add(rail, new THREE.Matrix4(), colorArr(hy > 0.9 ? vermilion : vermilionLight));
    }
    // 栏杆立柱
    const posts = 11;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts; const z = lerp(BRIDGE.z0 - 0.12, BRIDGE.z1 + 0.12, t);
      const main = (i === 0 || i === posts);
      const h = main ? 1.2 : 0.99, rad = main ? 0.115 : 0.068;
      const by = bridgeY(z);
      const g = new THREE.CylinderGeometry(rad * 0.86, rad, h, 10);
      builder.add(g, makeM(sx * (halfW + 0.08), by + h / 2 - 0.04, z), colorArr(main ? vermilion : vermilionDeep));
      g.dispose();
      // 柱头拟宝珠
      const cap = new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 0.0), new THREE.Vector2(rad * 1.15, 0.0), new THREE.Vector2(rad * 1.45, 0.055),
        new THREE.Vector2(rad * 1.28, 0.11), new THREE.Vector2(rad * 0.75, 0.15), new THREE.Vector2(rad * 1.08, 0.24),
        new THREE.Vector2(rad * 0.96, 0.31), new THREE.Vector2(rad * 0.42, 0.38), new THREE.Vector2(0.0, 0.46)
      ], 10);
      builder.add(cap, makeM(sx * (halfW + 0.08), by + h - 0.045, z), colorArr(main ? '#d8ad5c' : '#c99a4e'));
      cap.dispose();
    }
  }
  // 桥台与横向承重梁：只在两端岸上落脚，溪心不设桥墩（小舟从桥下穿过不会穿模）
  for (const z of [-0.4, -9.0]) {
    const by = bridgeY(z) - 0.34;
    const beam = new THREE.BoxGeometry(halfW * 2 + 0.5, 0.22, 0.26);
    builder.add(beam, makeM(0, by, z), colorArr(vermilionDeep)); beam.dispose();
    for (const sx of [-1, 1]) {
      const topY = by - 0.08, botY = terrainHeight(sx * (halfW - 0.25), z) - 0.15;
      const h = topY - botY;
      if (h > 0.2) {
        const pg = new THREE.CylinderGeometry(0.12, 0.15, h, 10);
        builder.add(pg, makeM(sx * (halfW - 0.25), botY + h / 2, z), colorArr('#963226')); pg.dispose();
      }
    }
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.woodMid });
  // Wood texture UVs of box/sweep would multiply; use plain vertexColors for crisp lacquer
  mat.map = null;
  const mesh = new THREE.Mesh(builder.build(), mat);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'bridge';
  scene.add(mesh);

  // 栏杆碰撞（防止从桥栏跌入溪中）
  addOBBCollider(halfW + 0.1, (BRIDGE.z0 + BRIDGE.z1) / 2, 0.1, span / 2 - 0.2, 0);
  addOBBCollider(-(halfW + 0.1), (BRIDGE.z0 + BRIDGE.z1) / 2, 0.1, span / 2 - 0.2, 0);
}

// =====================================================================
//  苔石与置石
// =====================================================================
function createMossyRockGeom(seed, mossAmount, tint) {
  const g = makeRockGeometry(seed, 1);
  const p = g.attributes.position, n = g.attributes.normal;
  const colors = new Float32Array(p.count * 3);
  const r = mulberry32(Math.floor(seed * 131) + 5);
  const stoneA = srgb(tint || '#8d8d86'), stoneB = srgb('#b3b1a6'), stoneWarm = srgb('#9c9385');
  const mossA = srgb('#5f874d'), mossB = srgb('#8dac5e'), mossDark = srgb('#436b43');
  for (let i = 0; i < p.count; i++) {
    const ny = n.getY(i), ny2 = n.getY(i) * 0.7 + 0.3 * Math.sin(p.getX(i) * 5 + seed) * Math.cos(p.getZ(i) * 6 + p.getY(i) * 4);
    const sm = clamp(0.5 + 0.45 * (p.getY(i) * 0.5 + 0.2) + 0.2 * r(), 0, 1);
    let cr = lerp(stoneA.r, stoneB.r, sm), cg = lerp(stoneA.g, stoneB.g, sm), cb = lerp(stoneA.b, stoneB.b, sm);
    const wm = clamp(0.5 + 0.5 * Math.sin(p.getX(i) * 3.1 + seed), 0, 1) * 0.35;
    cr = lerp(cr, stoneWarm.r, wm); cg = lerp(cg, stoneWarm.g, wm); cb = lerp(cb, stoneWarm.b, wm);
    const mossN = 0.5 + 0.5 * noiseJS(p.getX(i) * 2.4 + seed, p.getZ(i) * 2.4 + seed * 0.3);
    const moss = clamp(smoothstep(0.15, 0.72, ny2) * (0.45 + 0.75 * mossN) * mossAmount, 0, 1);
    const mm = clamp(0.5 + 0.5 * Math.sin(p.getY(i) * 6 + seed), 0, 1);
    const mr = lerp(mossDark.r, mossB.r, mm), mg = lerp(mossDark.g, mossB.g, mm), mb = lerp(mossDark.b, mossB.b, mm);
    const shade = 0.86 + 0.2 * r();
    colors[i * 3] = lerp(cr, mr, moss) * shade;
    colors[i * 3 + 1] = lerp(cg, mg, moss) * shade;
    colors[i * 3 + 2] = lerp(cb, mb, moss) * shade;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function createRocks() {
  const builder = new MeshBuilder();
  let seedCounter = 300;
  function addRock(x, z, s, opt = {}) {
    seedCounter++;
    const sx = opt.sx || (0.85 + hashJS(seedCounter, 1.3) * 0.45);
    const sy = opt.sy || (0.6 + hashJS(seedCounter, 2.7) * 0.35);
    const sz = opt.sz || (0.82 + hashJS(seedCounter, 4.1) * 0.4);
    let y = opt.y;
    if (y === undefined) y = terrainHeight(x, z) + s * sy * 0.35;
    const g = createMossyRockGeom(seedCounter + 0.37, opt.moss === undefined ? 1 : opt.moss, opt.tint);
    const rotY = opt.ry === undefined ? hashJS(seedCounter, 9.2) * TAU : opt.ry;
    const rx = (hashJS(seedCounter, 5.5) - 0.5) * 0.24, rz = (hashJS(seedCounter, 7.7) - 0.5) * 0.24;
    builder.addColored(g, makeM(x, y, z, rx, rotY, rz, s * sx, s * sy, s * sz));
    g.dispose();
    if (opt.collide) addCircleCollider(x, z, s * Math.max(sx, sz) * 0.8);
  }
  // 沿溪岸石
  const R = mulberry32(9123);
  for (let x = -64; x <= 64; x += 3.4 + R() * 2.8) {
    if (Math.abs(x) < 4.7) continue;
    const side = R() < 0.5 ? -1 : 1;
    const sz = streamZ(x), hw = streamWidth(x);
    // 岸石
    if (R() < 0.86) {
      const d = hw + 0.7 + R() * 1.8;
      const s = 0.3 + R() * 0.55;
      addRock(x + (R() - .5) * 1.2, sz + side * d, s, { moss: 0.75 + R() * 0.3, y: terrainHeight(x, sz + side * d) + s * 0.22 });
    }
    // 水中石
    if (R() < 0.62) {
      const d = 0.8 + R() * (hw - 0.9);
      const s = 0.28 + R() * 0.42;
      const zz = sz + side * d;
      addRock(x + (R() - .5) * 1.5, zz, s, { moss: 0.35 + R() * 0.3, y: terrainHeight(x, zz) + s * 0.62, tint: '#7e837e' });
    }
  }
  // 特色大石（溪北岸舟小屋西侧的两块挪到小屋上游，原位置正好压在小屋前门与栈桥入口上）
  addRock(-18.2, streamZ(-18.2) + 4.1, 1.22, { moss: 1, collide: true, y: terrainHeight(-18.2, streamZ(-18.2) + 4.1) + 0.26, sy: 0.82 });
  addRock(-16.7, streamZ(-16.7) + 4.85, 0.68, { moss: 1, y: terrainHeight(-16.7, streamZ(-16.7) + 4.85) + 0.16 });
  addRock(10.4, streamZ(10.2) - 4.45, 1.05, { moss: 0.95, collide: true, y: terrainHeight(10.4, streamZ(10.2) - 4.45) + 0.22, sy: 0.8 });
  addRock(11.8, streamZ(11.5) - 4.9, 0.56, { moss: 0.9, y: terrainHeight(11.8, streamZ(11.5) - 4.9) + 0.14 });
  addRock(-20.5, streamZ(-20.5) - 4.6, 1.15, { moss: 1, collide: true, y: terrainHeight(-20.5, streamZ(-20.5) - 4.6) + 0.25 });
  addRock(25.5, streamZ(25.5) + 4.5, 1.2, { moss: 1, collide: true, y: terrainHeight(25.5, streamZ(25.5) + 4.5) + 0.25 });
  // 庭院与参道旁景石
  const gardenRocks = [
    [-3.1, 27.8, 0.55], [3.4, 24.2, 0.45], [-3.3, 14.0, 0.5], [3.8, 11.6, 0.42],
    [-3.0, 3.3, 0.46], [3.5, 4.6, 0.52], [-3.2, -12.4, 0.44], [3.4, -14.6, 0.58],
    [-3.1, -20.2, 0.48], [3.6, -25.8, 0.62], [-3.7, -30.2, 0.55], [3.8, -36.4, 0.6],
    [-10.2, 13.4, 0.42], [-5.8, 17.8, 0.36], [8.3, 14.8, 0.58], [9.5, 19.4, 0.46],
    [12.6, -9.6, 0.55], [11.7, -7.6, 0.38], [9.0, -17.7, 0.5], [-6.0, -18.4, 0.52]
  ];
  for (const [x, z, s] of gardenRocks) addRock(x, z, s, { moss: 0.85, y: terrainHeight(x, z) + s * 0.26 });
  const mesh = new THREE.Mesh(builder.build(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'rocks';
  scene.add(mesh);
}

// =====================================================================
//  锦鲤
// =====================================================================
const koiList = [];
function createKoi() {
  const finGeo = new THREE.BufferGeometry();
  finGeo.setAttribute('position', new THREE.Float32BufferAttribute([0.02, 0, 0, -0.42, 0.0, 0.24, -0.42, 0.0, -0.24, -0.22, 0.0, 0.0, -0.44, 0.0, 0.17, -0.44, 0.0, -0.17], 3));
  finGeo.setIndex([0, 1, 3, 3, 1, 4, 0, 3, 2, 3, 5, 2]);
  finGeo.computeVertexNormals();
  const palettes = [
    ['#ff7b32', '#fff6ea', '#e6482c'], ['#fff4e8', '#f04e35', '#ffb24d'], ['#ffa443', '#fff8ee', '#e3652b'],
    ['#f7efe4', '#e75b3d', '#ffd18a'], ['#ff8a3d', '#fff5e8', '#d9422d'], ['#ffc34f', '#fff8eb', '#e4582c']
  ];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const pal = palettes[i];
    const bodyMat = lambert(pal[0]);
    const body = new THREE.Mesh(GEO.sphere, bodyMat);
    body.scale.set(0.46, 0.125, 0.16);
    g.add(body);
    const patchMat = lambert(pal[1]);
    const p1 = new THREE.Mesh(GEO.sphere, patchMat); p1.scale.set(0.2, 0.128, 0.162); p1.position.set(0.13, 0.008, 0); g.add(p1);
    const p2 = new THREE.Mesh(GEO.sphere, lambert(pal[2])); p2.scale.set(0.12, 0.13, 0.155); p2.position.set(-0.2, 0.005, 0.01); g.add(p2);
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), lambert(pal[2]));
    dorsal.position.set(-0.02, 0.14, 0); dorsal.scale.set(0.4, 1, 1.6); g.add(dorsal);
    const tail = new THREE.Mesh(finGeo, new THREE.MeshLambertMaterial({ color: srgb(pal[0]), side: THREE.DoubleSide }));
    tail.position.set(-0.36, 0, 0); g.add(tail);
    g.rotation.order = 'YXZ';
    g.scale.setScalar(0.8 + (i % 3) * 0.14);
    scene.add(g);
    koiList.push({ g, tail, dir: i < 4 ? 1 : -1, speed: 0.38 + i * 0.055, phase: i * 17.3 + 5, lat: (i - 2.5) * 0.62, wig: 4.2 + i * 0.4, baseY: WATER_Y - 0.17 - (i % 2) * 0.06 });
  }
}
function updateKoi(time) {
  const range = 96;
  for (const k of koiList) {
    let raw = (k.phase + time * k.speed * k.dir) % range; if (raw < 0) raw += range;
    const x = -48 + raw;
    const z = streamZ(x) + k.lat + 0.35 * Math.sin(time * 0.2 + k.phase);
    const dz = (streamZ(x + 0.5) - streamZ(x - 0.5));
    const ry = -Math.atan2(dz * k.dir, k.dir);
    k.g.position.set(x, k.baseY + Math.sin(time * 0.7 + k.phase) * 0.025, z);
    k.g.rotation.y = ry + Math.sin(time * 0.3 + k.phase) * 0.16;
    k.g.rotation.x = Math.sin(time * 0.5 + k.phase * 2) * 0.08;
    k.tail.rotation.y = Math.sin(time * k.wig + k.phase) * 0.55;
  }
}
