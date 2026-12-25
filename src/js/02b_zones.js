/* =====================================================================
 *  02b · 世界分区（樱花村单区版）
 *
 *  · 原「花海乡村 / 森林城堡 / 现代都市 / 游乐园 / 海上宫 / 沙海秘境 /
 *    冰晶之城 / 沙海科技城 / 旅行回廊」均已移除，世界只保留樱花村。
 *  · 这里仅保留地形 / 漫游 / 地图共用的边界与空分区表（接口签名不变，
 *    所有调用方无需改动即可工作）。
 * ===================================================================== */

const SEA_LEVEL = 4.2;          // 水位基准（海上宫已移除，仅作保留常量）
// 樱花村可行走范围：北至古寺奥之院（见晴台 / 稻荷小社）与见晴台对面的樱丘站，南至南町南门与木栅，东西至村外草坡
// （西界外扩到 -78：花霞 温泉与后山；北界外扩到 -93：见晴台与站台所在的北侧山腰）
const MAIN_BOUNDS = { xMin: -78, xMax: 68, zMin: -93.0, zMax: 66.4 };

const WORLD_ZONES = [];         // 其余地点已全部移除
const ZONE_ROADS = [];
// 可行走木栈道 / 栈桥（离地平台）：{x, z, hw, hd, rot, y}，由 deckHeightAt 返回踏面高度
const WALK_DECKS = [];
const ZONE_BY_ID = {};

function zoneById() { return null; }
function zoneAtPoint() { return null; }
function zonePadMask() { return 0; }
function zoneRoadAt() { return null; }
function deckHeightAt(x, z) {
  for (let i = 0; i < WALK_DECKS.length; i++) {
    const d = WALK_DECKS[i];
    const dx = x - d.x, dz = z - d.z;
    const cs = Math.cos(d.rot || 0), sn = Math.sin(d.rot || 0);
    const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
    if (Math.abs(lx) <= d.hw && Math.abs(lz) <= d.hd) return d.y;
  }
  return null;
}
function zoneColorAt() { return false; }

// 玩家活动范围：樱花村
function clampToWorld(x, z) {
  return { x: clamp(x, MAIN_BOUNDS.xMin, MAIN_BOUNDS.xMax), z: clamp(z, MAIN_BOUNDS.zMin, MAIN_BOUNDS.zMax) };
}

if (typeof window !== 'undefined') {
  window.ZONE_DEBUG = {
    zones: WORLD_ZONES, byId: ZONE_BY_ID, roads: ZONE_ROADS, decks: WALK_DECKS,
    at: zoneAtPoint, clampToWorld: clampToWorld, roadAt: zoneRoadAt, deckHeightAt: deckHeightAt,
    mainBounds: MAIN_BOUNDS, seaLevel: SEA_LEVEL
  };
}
