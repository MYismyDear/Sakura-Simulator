/* =====================================================================
 *  05l · 樱花村：城镇名录 / 地图建筑登记 / 路牌
 *   · 世界只保留樱花村：大版市、传送塔、旅行回廊与各处近郊均已移除
 *   · TOWNS 城镇名录与 MAP_BUILDINGS 地图建筑登记（地图与实景同源）
 * ===================================================================== */

const MAP_BUILDINGS = [];
function registerMapBuilding(rec) {
  if (!rec) return null;
  MAP_BUILDINGS.push(rec);
  return rec;
}

const TOWNS = {
  sakura: {
    id: 'sakura', name: '樱花村', en: 'SAKURA VILLAGE', tone: '#e7799a',
    blurb: '樱云殿钟声与茶屋风铃相伴的小村。参道穿过朱桥，北岸是春风茶屋与古寺，古寺四周如今是一片热闹的寺町：手水舍、绘马挂所、おみくじ、社务所、稻荷小社与千本鸟居，还有邮便局、花屋 花霞 与温室、花隐舍、见晴台（正对面的山腰上就是樱丘站，凭栏能望见慢车进出站）、野点茶席、水车小屋、舟小屋与樱丘站；南门连着町街与南町新街；茶房花筏、和菓子白露、春灯堂、桜宿别馆、茶室花水木、小春屋、花隐舍、村西外缘的「花霞 温泉」（从参道中段向西拐进「汤之小道」，石板路一直通到门前）与町屋「夕凪 汤屋」八处屋舍可推门入内，开灯、拉帘、小坐、泡汤、添置家具皆宜。樱子、海拉与葵住在村里，会在参道、溪畔、町街、寺町与屋舍间自由漫步。',
    label: { x: 0, z: 78.5 }, bounds: { xMin: -76, xMax: 66, zMin: -92.5, zMax: 66 }
  }
};
const TOWN_ORDER = ['sakura'];

const TOWN_TEXT_TEX = {};
function townTextTex(key, text, opts) {
  if (!TOWN_TEXT_TEX[key]) TOWN_TEXT_TEX[key] = makeTextTexture(text, opts);
  return TOWN_TEXT_TEX[key];
}

function townAt(x, z) {
  for (let i = 0; i < TOWN_ORDER.length; i++) {
    const t = TOWNS[TOWN_ORDER[i]], b = t.bounds;
    if (x >= b.xMin && x <= b.xMax && z >= b.zMin && z <= b.zMax) return t;
  }
  return null;
}

// =====================================================================
//  路牌（樱花村南口）
// =====================================================================
// 与 makeTextTexture 相同的字体栈；按画布实际字宽把字号缩到木牌内
const SIGN_FONT_FAM = '"KaiTi","STKaiti","Yu Mincho","Hiragino Mincho ProN","SimSun","Microsoft YaHei",serif';
function signFitFont(text, base, maxW) {
  const b = base || 52;
  try {
    const joined = text.length > 2 ? text.split('').join(' ') : text;
    const mc = document.createElement('canvas').getContext('2d');
    mc.font = '700 ' + b + 'px ' + SIGN_FONT_FAM;
    const w = mc.measureText(joined).width;
    if (w > maxW) return Math.max(18, Math.floor(b * maxW / w));
  } catch (err) { }
  return b;
}

function createSignpost(x, z, text, opts) {
  const o = opts || {};
  const gy = terrainHeight(x, z) - 0.03;
  const g = placeArchGroup(x, gy, z, o.rot || 0);
  const kit = createKit();
  const wood = '#6b4a36', woodD = '#4d3528';
  for (const sx of [-1, 1]) {
    kit.box('stone', sx * 1.2, 0.14, 0, 0.46, 0.34, 0.46, '#d8d0c2');
    kit.box('woodDark', sx * 1.2, 1.52, 0, 0.2, 2.9, 0.2, wood);
    kit.box('plain', sx * 1.2, 2.98, 0, 0.3, 0.12, 0.3, '#e6b95f');
  }
  kit.box('woodDark', 0, 2.6, 0, 3.05, 0.18, 0.26, woodD);
  addRoof(kit, {
    x: 0, y: 3.05, z: 0, w: 3.5, d: 1.5, ridgeLen: 2.0, h: 0.56, lift: 0.24, curve: 1.3,
    color: '#3a4a63', colorLow: '#465772', ribs: 5, ribAmp: 0.02, thickness: 0.09,
    fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#283349', ornament: '#283349', goldTips: true
  });
  kit.box('woodDark', 0, 1.92, 0, 3.0, 1.08, 0.1, wood);
  kit.build(g);
  // 按实际字体度量自动缩小字号（横向模式会在字间插空格），保证路名完整落在木牌内
  const baseTex = o.tex || { w: 512, h: 176, bg: '#33261f', fg: '#f7e2b4', font: 52, horizontal: true, border: '#b88b50', borderW: 5, wood: true };
  const fitFont = signFitFont(text, baseTex.font || 52, (baseTex.w || 512) - 44);
  const texOpts = Object.assign({}, baseTex, { font: fitFont });
  const tex = townTextTex('sign_' + text, text, texOpts);
  // 牌面略微前移，避免被两侧木柱遮住首尾字
  addArchPlane(g, tex, 2.78, 0.94, 0, 1.92, 0.12, 0, 0, { glow: 0.2 });
  addArchPlane(g, tex, 2.78, 0.94, 0, 1.92, -0.12, Math.PI, 0, { glow: 0.2 });
  g.updateMatrixWorld(true);
  for (const sx of [-1, 1]) {
    const p = g.localToWorld(new THREE.Vector3(sx * 1.2, 0.5, 0));
    addCircleCollider(p.x, p.z, 0.3);
  }
  return g;
}

if (typeof window !== 'undefined') {
  window.TOWN_DEBUG = {
    towns: TOWNS, order: TOWN_ORDER, mapBuildings: MAP_BUILDINGS,
    townAt: townAt
  };
}
