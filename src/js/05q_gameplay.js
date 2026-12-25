/* =====================================================================
 *  05q · 玩法系统：存档 / 樱钱 / 场景内垂钓 / 风物图鉴 /
 *        摄影委托 / 天气与季节 / 花隐舍布置
 *
 *  · 所有进度保存在 localStorage（'sakura-sim-save-v1'），启动时读取、变更后防抖写入
 *  · 樱钱（寺町通宝）来源：拾花瓣、参拜、御朱印、抽签、溪畔垂钓、摄影委托
 *  · 溪畔垂钓：场景内鱼竿（无任何弹层小游戏）——抛竿、看浮子、提竿，鱼直接挂上钩换成樱钱
 * ===================================================================== */

const GAME_KEY = 'sakura-sim-save-v1';

const ITEMS = {
  dango:    { name: '三色团子', mark: '団', desc: '樱饼粉、黄豆粉白、抹茶绿各一颗' },
  yakitori: { name: '炭火烤串', mark: '串', desc: '酱香混着炭火气，趁热吃' },
  ika:      { name: '烤花枝',   mark: '烏', desc: '刷了甜酱的朝市花枝' },
  yasai:    { name: '朝市时蔬', mark: '菜', desc: '带着晨露的新鲜蔬菜' },
  kingyo:   { name: '小金鱼',   mark: '魚', desc: '纸网捞起的一尾金鱼' },
  mask:     { name: '狐狸面具', mark: '面', desc: '夜祭百面屋的白狐面具' },
  ramune:   { name: '朗姆汽水', mark: '飲', desc: '瓶盖「啵」一声弹开的冰汽水' },
  hairpin:  { name: '樱色发夹', mark: '簪', desc: '小春屋新进的樱瓣发夹' },
  soda:     { name: '奶油苏打', mark: '蘇', desc: '甜到发腻，顶上有一颗樱桃' },
  fish:     { name: '溪鱼',     mark: '鱒', desc: '溪水里现钓的鱼，鳞片还亮着' },
  flower:   { name: '花束',     mark: '花', desc: '花屋 花霞 刚剪下的一束花' },
  sweet:    { name: '和菓子',   mark: '菓', desc: '当日现做的上生菓子' },
  charm:    { name: '御守',     mark: '守', desc: '樱云殿的平安御守' }
};

const OMIKUJI = [
  { key: '大吉', coins: 30, petals: 2, text: '樱云殿的钟声为你而鸣，所愿皆成，良缘在侧。' },
  { key: '中吉', coins: 20, petals: 1, text: '溪水东流，好事将近。耐心等一等，花自然会开。' },
  { key: '小吉', coins: 12, petals: 1, text: '小处有喜，宜散步、宜会友、宜在茶屋多坐一会儿。' },
  { key: '吉',   coins: 8,  petals: 1, text: '平平稳稳的一天，适合把心愿写在绘马上。' },
  { key: '末吉', coins: 5,  petals: 0, text: '花开在后头。今日宜早睡，明日宜早起。' },
  { key: '凶',   coins: 2,  petals: 0, text: '莫慌——把签系在架上，坏运气就留在这里了。' }
];

const PHOTO_TASKS = [
  { id: 'temple',   name: '樱云殿',   desc: '拍下古寺正殿的朱柱与飞檐', x: 2.4, z: -47.8, y: 6.4, r: 30, ang: 0.72, reward: 60 },
  { id: 'bridge',   name: '朱桥',     desc: '在溪上拍下朱红拱桥',       x: 0, z: -4.8, y: 1.4, r: 24, ang: 0.7, reward: 35 },
  { id: 'pagoda',   name: '五重塔',   desc: '仰拍五重塔的层层飞檐',     x: -24, z: -37, y: 7.5, r: 28, ang: 0.72, reward: 45 },
  { id: 'chime',    name: '茶屋风铃', desc: '拍下春风茶屋檐下的风铃',   x: TEA.x, z: TEA.z, y: 2.6, r: 16, ang: 0.8, reward: 30 },
  { id: 'pavilion', name: '见晴台',   desc: '拍下高台上的野点亭',       x: 9.5, z: -78.5, y: 6.8, r: 24, ang: 0.7, reward: 55 },
  { id: 'station',  name: '樱丘站慢车', desc: '拍下停靠站台的慢车',     x: 6.3, z: -92.6, y: 8.5, r: 30, ang: 0.9, reward: 40 },
  { id: 'inari',    name: '稻荷小社', desc: '拍下朱红小祠与白狐',       x: -12.5, z: -68.5, y: 5.8, r: 22, ang: 0.72, reward: 50 },
  { id: 'toriitunnel', name: '千本鸟居', desc: '拍下朱红鸟居隧道',      x: -9.6, z: -61.4, y: 5.6, r: 20, ang: 0.72, reward: 45 }
];

const FISH_LIST = ['红琉金', '墨金鱼', '橙丹顶', '白樱锦', '溪鳟', '香鱼', '樱鳟', '红点鲑', '溪鲤'];
const SWEET_LIST = [
  { item: 'dango', name: '三色团子' }, { item: 'sweet', name: '上生菓子' }, { item: 'soda', name: '奶油苏打' },
  { item: 'ramune', name: '朗姆汽水' }, { item: 'ika', name: '烤花枝' }, { item: 'yasai', name: '朝市时蔬' },
  { item: 'yakitori', name: '炭火烤串' }
];
const MASK_LIST = ['白狐面具', '花面', '鬼面', '樱面'];

const FURNISH_ITEMS = [
  { id: 'zabuton', name: '客用座布団', desc: '两只厚实的座布団与一方小茶盘，摆在房间中央。', cost: 30 },
  { id: 'bonsai',  name: '松盆栽',     desc: '门边一盆修剪得精神抖擞的小松。', cost: 25 },
  { id: 'ando',    name: '行灯',       desc: '门右侧一盏和纸行灯，夜里透出暖光。', cost: 35 },
  { id: 'furin',   name: '玻璃风铃',   desc: '檐下悬一串玻璃风铃，风过便有清响。', cost: 30 }
];

// ---- 存档状态 ----
function gameDefaults() {
  return {
    v: 1, coins: 0, petals: 0, season: null, weather: 'clear',
    items: {}, omikuji: { date: '', idx: -1 }, goshuin: { lastDate: '', count: 0 },
    fish: {}, sweets: {}, masks: {}, photos: {}, letters: 0, lettersDate: '', wishCount: 0,
    furnish: {}, flags: { purifiedDate: '', blessDate: '' },
    photoBonus: false
  };
}
const GAME = gameDefaults();
let _saveTimer = 0;
let _gameInited = false;

function loadGame() {
  try {
    const raw = (typeof localStorage !== 'undefined') ? localStorage.getItem(GAME_KEY) : null;
    if (!raw) return false;
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return false;
    const def = gameDefaults();
    for (const k in def) {
      if (obj[k] === undefined || obj[k] === null) continue;
      if (typeof def[k] === 'object' && !Array.isArray(def[k]) && typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
        def[k] = Object.assign({}, def[k], obj[k]);
      } else {
        def[k] = obj[k];
      }
    }
    Object.assign(GAME, def);
    return true;
  } catch (err) { return false; }
}
function saveGame() {
  try {
    if (typeof localStorage === 'undefined') return false;
    if (typeof petalTotal !== 'undefined') GAME.petals = petalTotal;
    localStorage.setItem(GAME_KEY, JSON.stringify(GAME));
    return true;
  } catch (err) { return false; }
}
function scheduleSave() {
  if (_saveTimer) return;
  _saveTimer = setTimeout(() => { _saveTimer = 0; saveGame(); }, 450);
}
function resetSave() {
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(GAME_KEY); } catch (err) { }
  Object.assign(GAME, gameDefaults());
  updateCoinHud();
  if (typeof updateWeatherUi === 'function') updateWeatherUi();
  if (typeof updateSeasonUi === 'function') updateSeasonUi();
}

// ---- 日期 / 杂项 ----
function todayKey() {
  const d = new Date();
  const m = d.getMonth() + 1, day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
}
function strHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
  return h >>> 0;
}

// ---- 樱钱 ----
function updateCoinHud() {
  const el = document.getElementById('coin-count');
  if (!el) return;
  el.textContent = String(Math.max(0, Math.floor(GAME.coins || 0)));
}
function bumpCoinHud() {
  const el = document.getElementById('coin-count');
  if (!el) return;
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
function addCoins(n, reason) {
  const add = Math.round(n || 0);
  if (!add) return 0;
  GAME.coins = Math.max(0, (GAME.coins || 0) + add);
  updateCoinHud();
  if (add > 0) bumpCoinHud();
  scheduleSave();
  return add;
}
function spendCoins(n) {
  const cost = Math.round(n || 0);
  if (cost <= 0) return true;
  if ((GAME.coins || 0) < cost) return false;
  GAME.coins -= cost;
  updateCoinHud();
  bumpCoinHud();
  scheduleSave();
  return true;
}

// ---- 物品 ----
function addItem(id, n) {
  if (!ITEMS[id]) return 0;
  GAME.items[id] = (GAME.items[id] || 0) + Math.max(1, Math.round(n || 1));
  scheduleSave();
  return GAME.items[id];
}
function itemCount(id) { return GAME.items[id] || 0; }
function addCompendium(cat, name) {
  if (!GAME[cat]) GAME[cat] = {};
  GAME[cat][name] = (GAME[cat][name] || 0) + 1;
  scheduleSave();
}

// ---- 寺町互动：御朱印 / おみくじ / 明信片 / 买花 / 绘马 / 净手 / 稻荷加护 ----
function useGoshuin(it) {
  const today = todayKey();
  if (GAME.goshuin.lastDate === today) {
    if (typeof audioClick === 'function') audioClick(false);
    showToast('御朱印 · 今日已拝领', '社务所的巫女合掌微笑：「今日的朱印已经为您盖好了，明日再来吧。」', 'blue');
    return;
  }
  GAME.goshuin.lastDate = today;
  GAME.goshuin.count = (GAME.goshuin.count || 0) + 1;
  if (typeof audioClick === 'function') audioClick(true);
  if (typeof audioBellSoft === 'function') audioBellSoft();
  addPetals(1);
  addCoins(15);
  const c = it || {};
  if (typeof burstSparkles === 'function') burstSparkles(c.x || TEMPLE.x, (c.y || 5.8) + 0.3, c.z || TEMPLE.z, 12, { speed: 1.4, up: 0.9, life: 1.2, size: 1.3, color: '#ffcf8a', spread: 0.6 });
  showToast('御朱印 · 樱云殿', '巫女在你的御朱印帐上郑重盖下朱印，墨香与纸香一同落下。已累计拝领 ' + GAME.goshuin.count + ' 次 · 樱钱 +15', 'gold');
  scheduleSave();
}

function omikujiDraw() {
  const today = todayKey();
  const tell = (idx, repeat) => {
    const res = OMIKUJI[idx] || OMIKUJI[3];
    if (typeof audioClick === 'function') audioClick(!repeat);
    if (repeat) {
      showToast('おみくじ · ' + res.key + '（今日已抽）', res.text + ' 签文已记在心里，明日再来摇一支吧。', res.key === '凶' ? 'blue' : 'gold');
      return;
    }
    if (res.key !== '凶' && typeof audioBellSoft === 'function') audioBellSoft();
    showToast('おみくじ · ' + res.key, res.text + ' · 樱钱 +' + res.coins + (res.petals ? ' · 花瓣 +' + res.petals : ''), res.key === '凶' ? 'blue' : 'gold');
  };
  if (GAME.omikuji.date === today && GAME.omikuji.idx >= 0) { tell(GAME.omikuji.idx, true); return; }
  // 吉凶权重：大吉最少，吉与中吉最多；净手或稻荷加护后不会抽到凶
  const weights = [8, 22, 24, 22, 14, 10];
  let r = Math.random() * 100, acc = 0, idx = OMIKUJI.length - 1;
  for (let i = 0; i < weights.length; i++) { acc += weights[i]; if (r <= acc) { idx = i; break; } }
  const pure = GAME.flags.purifiedDate === today || GAME.flags.blessDate === today;
  if (idx === OMIKUJI.length - 1 && pure) idx = OMIKUJI.length - 2;
  GAME.omikuji.date = today; GAME.omikuji.idx = idx;
  const res = OMIKUJI[idx];
  addCoins(res.coins);
  if (res.petals) addPetals(res.petals);
  scheduleSave();
  tell(idx, false);
}
function setPurified(v) {
  GAME.flags.purifiedDate = v ? todayKey() : '';
  scheduleSave();
}
function inariBless() {
  GAME.flags.blessDate = todayKey();
  scheduleSave();
}

function sendLetter(it) {
  const today = todayKey();
  GAME.letters = (GAME.letters || 0) + 1;
  const firstToday = GAME.lettersDate !== today;
  if (firstToday) {
    GAME.lettersDate = today;
    addCoins(10);
    addPetals(1);
  }
  if (typeof audioDrawer === 'function') audioDrawer(true);
  if (typeof audioPurchase === 'function' && firstToday) audioPurchase();
  if (it && typeof burstSparkles === 'function') burstSparkles(it.x, it.y + 0.3, it.z, 10, { speed: 1.2, up: 0.8, life: 1.0, size: 1.15, color: '#ffd0b0', spread: 0.5 });
  const lines = [
    '把写好的明信片投进红邮筒，「咚」的一声轻响——明天清晨，它就会出现在花隐舍的门缝里。',
    '明信片上只写了一行字：「今年的樱花开得很好，希望你也在看。」',
    '邮筒上的「〒」在阳光下亮闪闪的，像在替远方的朋友说一声「收到了」。'
  ];
  showToast('红邮筒 · 投递', lines[(GAME.letters - 1) % lines.length] + (firstToday ? ' 樱钱 +10' : ''), 'blue');
  scheduleSave();
}

function buyFlower(it) {
  const cost = 12;
  if (!spendCoins(cost)) {
    if (typeof audioClick === 'function') audioClick(false);
    showToast('樱钱不够', '一束花要 ' + cost + ' 樱钱。拾些花瓣、去社务所拝领御朱印，或者拍几张照片都能赚到。', 'gold');
    return false;
  }
  addItem('flower');
  if (typeof audioPurchase === 'function') audioPurchase();
  if (it && typeof burstSparkles === 'function') burstSparkles(it.x, it.y + 0.4, it.z, 10, { speed: 1.2, up: 0.9, life: 1.1, size: 1.2, color: '#ffb8cc', spread: 0.6 });
  showToast('花屋 花霞 · 花束', '店主替你挑了几枝开得最好的花，用素纸细细包好：「送人，还是插在自己屋里，都好看。」', 'pink');
  scheduleSave();
  return true;
}

// ---- 町屋店先：和菓子 / 汽水 / 奶油苏打 / 御守（夜祭屋台与店头的常设货品）----
function buyShopItem(it, itemId, cost, shop, line, spark) {
  const item = ITEMS[itemId];
  if (!item) return false;
  if (!spendCoins(cost)) {
    if (typeof audioClick === 'function') audioClick(false);
    showToast('樱钱不够', '「' + item.name + '」要 ' + cost + ' 樱钱。拾些花瓣、去社务所拝领御朱印、在溪畔钓台垂钓或拍几张照片都能赚到。', 'gold');
    return false;
  }
  addItem(itemId);
  if (typeof audioPurchase === 'function') audioPurchase();
  if (it && typeof burstSparkles === 'function') burstSparkles(it.x, it.y + 0.3, it.z, 10, { speed: 1.15, up: 0.9, life: 1.1, size: 1.2, color: spark || '#ffd6a0', spread: 0.55 });
  showToast(shop + ' · ' + item.name, line, 'pink');
  scheduleSave();
  return true;
}

function gqGiftStand(o) {
  const gy = terrainHeight(o.x, o.z) - 0.03;
  const g = placeArchGroup(o.x, gy, o.z, o.ry);
  const kit = createKit();
  const woodD = '#4d3528', cloth = o.cloth || '#f3e6d2';
  // 木台与桌布
  kit.box('wood', 0, 0.70, 0, 1.12, 0.07, 0.66, '#a67c55');
  kit.box('cloth', 0, 0.745, 0, 1.18, 0.022, 0.72, cloth);
  kit.box('cloth', 0, 0.56, 0.345, 1.14, 0.36, 0.02, cloth);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.46, 0.35, sz * 0.24, 0.08, 0.7, 0.08, woodD);
  // 台上货品
  if (o.build) o.build(kit);
  // 小立牌
  kit.box('woodDark', -0.02, 1.1, -0.2, 0.76, 0.42, 0.05, '#4a3328');
  kit.box('plain', -0.02, 1.1, -0.17, 0.68, 0.34, 0.03, '#f4ecd8');
  for (const sx of [-1, 1]) kit.box('woodDark', -0.02 + sx * 0.3, 0.9, -0.2, 0.06, 0.1, 0.06, woodD);
  kit.build(g);
  const tex = townTextTex('gq_sign_' + o.key, o.sign, { w: 256, h: 112, bg: '#2f2523', fg: '#f6dca6', font: o.font || 52, horizontal: true, border: '#b88b50', borderW: 4, wood: true });
  addArchPlane(g, tex, 0.56, 0.25, -0.02, 1.1, -0.145, 0, 0, { glow: 0.24 });
  const c = tdW(g, 0, 0.95, 0.42);
  addNightGlow(c.x, c.y + 0.35, c.z, 1.9, 0.42, o.glow || '#ffb066');
  addCircleCollider(o.x, o.z, 0.62);
  const it = tdInteract(g, {
    id: o.id, label: o.label, x: c.x, y: c.y, z: c.z, r: 2.5, kind: 'shop',
    use: () => {
      if (it.cool > 0) return; it.cool = 0.9;
      buyShopItem(it, o.item, o.cost, o.shop, o.line, o.spark);
    }
  });
  TD.inter[o.id] = it;
  return it;
}

function gqBuildGiftStands() {
  if (typeof TOWN_DEFS === 'undefined' || typeof gqGiftStand !== 'function') return;
  const findShop = (name) => { for (let i = 0; i < TOWN_DEFS.length; i++) if (TOWN_DEFS[i].name === name) return TOWN_DEFS[i]; return null; };
  const front = (d, lx, lz) => ({ x: d.x + lx * Math.cos(d.ry) + lz * Math.sin(d.ry), z: d.z - lx * Math.sin(d.ry) + lz * Math.cos(d.ry) });

  // 和菓子 春霞：上生菓子
  const wagashi = findShop('和菓子 春霞');
  if (wagashi) {
    const p = front(wagashi, 1.95, wagashi.d / 2 + 0.9);
    gqGiftStand({
      id: 'shop-wagashi', key: 'wagashi', sign: '和菓子', x: p.x, z: p.z, ry: wagashi.ry, cloth: '#f6e7d2', glow: '#ffc98a',
      label: '买一盒和菓子 · 12 樱钱', shop: '和菓子 春霞', item: 'sweet', cost: 12, spark: '#ffd6a0',
      line: '店主揭开漆盒，里面是一枚做成半开樱花的上生菓子：「今天刚做好的，配煎茶最好。」',
      build: (k) => {
        k.box('woodDark', -0.32, 0.8, 0.04, 0.3, 0.08, 0.24, '#5c4033');
        k.box('plain', -0.32, 0.855, 0.04, 0.26, 0.03, 0.2, '#c8452f');
        k.sphere('plain', -0.32, 0.9, 0.04, 0.07, '#f7c5d2', 1.2, 0.8, 1.2);
        k.box('plain', 0.26, 0.8, 0.08, 0.24, 0.09, 0.2, '#f2e3c4');
        k.sphere('plain', 0.26, 0.87, 0.08, 0.06, '#fbe7ea', 1.2, 0.8, 1.2);
      }
    });
  }

  // 甘味処 桜庵：朗姆汽水 / 奶油苏打
  const an = findShop('甘味処 桜庵');
  if (an) {
    const p1 = front(an, 1.95, an.d / 2 + 0.9);
    gqGiftStand({
      id: 'shop-ramune', key: 'ramune', sign: '汽水', x: p1.x, z: p1.z, ry: an.ry, cloth: '#e6f1f6', glow: '#9fd2ff',
      label: '买一瓶汽水 · 8 樱钱', shop: '甘味処 桜庵', item: 'ramune', cost: 8, spark: '#bfe4ff',
      line: '冰水里浸着的玻璃瓶被取出来，瓶盖「啵」地弹开，凉丝丝的气泡一下涌到瓶口。',
      build: (k) => {
        k.box('woodDark', -0.3, 0.82, 0.06, 0.34, 0.14, 0.24, '#5c4033');
        for (let i = 0; i < 3; i++) {
          k.cyl('plain', -0.4 + i * 0.1, 0.94, 0.06, 0.035, 0.04, 0.2, '#8fd0e8', 10);
          k.sphere('plain', -0.4 + i * 0.1, 1.05, 0.06, 0.028, '#e2604a');
        }
        k.cyl('plain', 0.28, 0.9, 0.1, 0.05, 0.055, 0.22, '#7fc4e0', 10);
        k.sphere('plain', 0.28, 1.04, 0.1, 0.032, '#e2604a');
      }
    });
    const p2 = front(an, -1.95, an.d / 2 + 0.9);
    gqGiftStand({
      id: 'shop-soda', key: 'soda', sign: '蘇打', x: p2.x, z: p2.z, ry: an.ry, cloth: '#fbe9ef', glow: '#ffb8cc',
      label: '点一杯奶油苏打 · 14 樱钱', shop: '甘味処 桜庵', item: 'soda', cost: 14, spark: '#ffc6da',
      line: '翠绿的汽水上浮着一球香草冰淇淋，顶上的红樱桃颤巍巍的——甜得让人眯起眼睛。',
      build: (k) => {
        k.box('woodDark', -0.28, 0.8, 0.06, 0.26, 0.08, 0.22, '#5c4033');
        k.cyl('plain', -0.28, 0.94, 0.06, 0.06, 0.05, 0.2, '#8fd6a8', 12);
        k.sphere('plain', -0.28, 1.07, 0.06, 0.07, '#fff7e6', 1, 0.8, 1);
        k.sphere('plain', -0.28, 1.15, 0.06, 0.032, '#d9423a');
        k.cyl('plain', -0.2, 1.16, 0.06, 0.008, 0.008, 0.18, '#e7799a', 6, 0, 0, 0.4);
        k.box('plain', 0.26, 0.8, 0.08, 0.24, 0.08, 0.2, '#f2e3c4');
        k.cyl('plain', 0.26, 0.9, 0.08, 0.05, 0.045, 0.12, '#f6d6de', 12);
      }
    });
  }

  // 社务所：御守授与
  if (typeof TEMPLE_SITES !== 'undefined') {
    let js = null;
    for (let i = 0; i < TEMPLE_SITES.length; i++) if (TEMPLE_SITES[i].id === 'jimusho') { js = TEMPLE_SITES[i]; break; }
    if (js) {
      const p = front(js, 3.0, js.d / 2 + 0.95);
      gqGiftStand({
        id: 'shop-omamori', key: 'omamori', sign: '御守', x: p.x, z: p.z, ry: js.ry, cloth: '#f3e2d2', glow: '#ffb066',
        label: '求一枚御守 · 20 樱钱', shop: '樱云殿 社务所', item: 'charm', cost: 20, spark: '#ffd0b0',
        line: '神职人员递来一枚锦缎御守，绣着樱云殿的纹章：「愿它替你挡住路上的风雨，也替你记着今日的樱花。」',
        build: (k) => {
          for (let i = 0; i < 4; i++) {
            const bx = -0.36 + i * 0.24;
            k.box('cloth', bx, 0.87, 0.06, 0.15, 0.2, 0.04, ['#c8452f', '#e7799a', '#5d9a78', '#3f5f8a'][i], -0.25);
            k.box('plain', bx, 0.87, 0.085, 0.06, 0.07, 0.012, '#f4ecd8', -0.25);
            k.cyl('plain', bx, 0.99, 0.01, 0.012, 0.012, 0.08, '#d9a94c', 6, 0.4);
          }
        }
      });
    }
  }
}

// 小春屋室内：发夹展示板（挑一枚发夹）
function gqRegisterHairpinStand(h) {
  if (!h || !h.toWorld || !h.group) return null;
  h.group.updateMatrixWorld(true);
  const pg = new THREE.Group();
  h.group.add(pg);
  const pick = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.6, 0.62),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  pick.position.set(-0.6, h.FH + 0.98, -0.1);
  pg.add(pick);
  pg.updateMatrixWorld(true);
  const c = pg.localToWorld(new THREE.Vector3(-0.6, h.FH + 1.04, -0.08));
  const it = registerInteractable({
    id: 'shop-hairpin', label: '挑一枚发夹 · 15 樱钱', x: c.x, y: c.y, z: c.z, r: 2.0, kind: 'shop',
    use: () => {
      if (it.cool > 0) return; it.cool = 0.9;
      buyShopItem(it, 'hairpin', 15, '小春屋', '店主从展示板上取下一枚樱色发夹，用薄纸仔细包好：「别在鬓边，走路时一晃一晃的，最好看。」', '#ffb8cc');
    }
  });
  pg.userData.interactable = it;
  hitTargets.push(pg);
  TD.inter.hairpin = it;
  return it;
}

function addWish() {
  GAME.wishCount = (GAME.wishCount || 0) + 1;
  scheduleSave();
}

// =====================================================================
//  风物图鉴（K 键 / 顶部按钮）
// =====================================================================
const BOOK_TABS = [
  { id: 'goshuin', name: '御朱印' }, { id: 'fish', name: '鱼' }, { id: 'sweets', name: '名物' },
  { id: 'masks', name: '面具' }, { id: 'photos', name: '摄影委托' }
];
const bookState = { open: false, tab: 'goshuin' };

function bookEls() {
  return {
    root: document.getElementById('book-panel'), backdrop: document.getElementById('book-backdrop'),
    tabs: document.getElementById('book-tabs'), body: document.getElementById('book-body'),
    stats: document.getElementById('book-stats')
  };
}
function openBook(tab) {
  const e = bookEls();
  if (!e.root) return;
  if (typeof closeHelp === 'function') closeHelp();
  if (typeof lookRelease === 'function') lookRelease();
  if (typeof hideHover === 'function') hideHover();
  bookState.open = true;
  bookState.tab = tab || bookState.tab || 'goshuin';
  if (typeof ui !== 'undefined') ui.modalOpen = true;
  e.root.classList.add('open'); e.root.setAttribute('aria-hidden', 'false');
  if (e.backdrop) e.backdrop.classList.add('open');
  if (typeof audioClick === 'function') audioClick(true);
  renderBook();
  if (typeof updatePrompt === 'function') updatePrompt(true);
}
function closeBook() {
  if (!bookState.open) return;
  bookState.open = false;
  const e = bookEls();
  if (e.root) { e.root.classList.remove('open'); e.root.setAttribute('aria-hidden', 'true'); }
  if (e.backdrop) e.backdrop.classList.remove('open');
  if (typeof ui !== 'undefined') ui.modalOpen = false;
  if (typeof lookSetUi === 'function') lookSetUi();
  if (typeof updatePrompt === 'function') updatePrompt(true);
  if (typeof audioClick === 'function') audioClick(false);
}
function toggleBook() { if (bookState.open) closeBook(); else openBook(); }

function renderBook() {
  const e = bookEls();
  if (!e.root) return;
  if (e.tabs) {
    e.tabs.innerHTML = '';
    for (const t of BOOK_TABS) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'book-tab' + (bookState.tab === t.id ? ' on' : '');
      b.textContent = t.name; b.dataset.tab = t.id;
      b.addEventListener('click', () => { bookState.tab = t.id; if (typeof audioClick === 'function') audioClick(true); renderBook(); });
      e.tabs.appendChild(b);
    }
  }
  if (e.stats) {
    e.stats.textContent = '樱钱 ' + (GAME.coins || 0) + ' · 心愿 ' + (GAME.wishCount || 0) + ' · 明信片 ' + (GAME.letters || 0);
  }
  if (!e.body) return;
  e.body.innerHTML = '';
  const addGrid = (items) => {
    const grid = document.createElement('div'); grid.className = 'book-grid';
    for (const it of items) {
      const d = document.createElement('div');
      d.className = 'book-item' + (it.got ? ' got' : '');
      const mark = document.createElement('span'); mark.className = 'book-mark'; mark.textContent = it.mark || '';
      const txt = document.createElement('div'); txt.className = 'book-txt';
      const nm = document.createElement('b'); nm.textContent = it.name;
      const ds = document.createElement('span'); ds.textContent = it.desc;
      txt.appendChild(nm); txt.appendChild(ds);
      if (it.badge) { const bd = document.createElement('em'); bd.textContent = it.badge; txt.appendChild(bd); }
      d.appendChild(mark); d.appendChild(txt);
      grid.appendChild(d);
    }
    e.body.appendChild(grid);
  };
  if (bookState.tab === 'goshuin') {
    const g = GAME.goshuin;
    addGrid([
      { mark: '印', name: '御朱印 · 樱云殿', desc: '社务所拝领的朱印，盖在御朱印帐上。累计 ' + (g.count || 0) + ' 次' + (g.lastDate ? ' · 最近 ' + g.lastDate : ''), got: (g.count || 0) > 0, badge: g.lastDate === todayKey() ? '今日已拝领' : '今日可拝领' },
      { mark: '社', name: '社务所', desc: '古寺西侧的社务所，可以拝领御朱印，也能请一枚平安御守。', got: true, badge: '寺町' }
    ]);
  } else if (bookState.tab === 'fish') {
    const items = FISH_LIST.map(n => ({ mark: '魚', name: n, desc: (GAME.fish[n] || 0) > 0 ? '已钓到 ' + GAME.fish[n] + ' 尾' : '尚未钓到 · 去朱桥上游的溪畔钓台抛一竿试试', got: (GAME.fish[n] || 0) > 0 }));
    addGrid(items);
  } else if (bookState.tab === 'sweets') {
    const items = SWEET_LIST.map(s => ({ mark: ITEMS[s.item].mark, name: s.name, desc: ITEMS[s.item].desc + (itemCount(s.item) > 0 ? ' · 现有 ' + itemCount(s.item) + ' 份' : ' · 尚未入手'), got: itemCount(s.item) > 0 }));
    addGrid(items);
  } else if (bookState.tab === 'masks') {
    const items = MASK_LIST.map(n => ({ mark: '面', name: n, desc: (GAME.masks[n] || 0) > 0 ? '已收藏 ' + GAME.masks[n] + ' 副' : '尚未收藏 · 夜祭「百面屋」可以挑一副', got: (GAME.masks[n] || 0) > 0 }));
    addGrid(items);
  } else {
    const items = PHOTO_TASKS.map(t => ({ mark: '写', name: t.name, desc: t.desc + ' · 报酬 ' + t.reward + ' 樱钱', got: !!GAME.photos[t.id], badge: GAME.photos[t.id] ? '已达成' : '待拍摄' }));
    addGrid(items);
  }
}

// =====================================================================
//  摄影委托（摄影模式按下快门的瞬间判定）
// =====================================================================
function onPhotoTaken() {
  if (typeof photo === 'undefined' || !photo) return;
  const cp = Math.cos(photo.pitch || 0);
  const fx = -Math.sin(photo.yaw) * cp, fy = Math.sin(photo.pitch || 0), fz = -Math.cos(photo.yaw) * cp;
  for (let i = 0; i < PHOTO_TASKS.length; i++) {
    const t = PHOTO_TASKS[i];
    if (GAME.photos[t.id]) continue;
    const dx = t.x - photo.x, dy = t.y - photo.y, dz = t.z - photo.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > t.r) continue;
    const ux = dx / dist, uy = dy / dist, uz = dz / dist;
    const dot = fx * ux + fy * uy + fz * uz;
    if (dot < Math.cos(t.ang)) continue;
    GAME.photos[t.id] = true;
    addCoins(t.reward);
    addPetals(1);
    if (typeof audioPurchase === 'function') audioPurchase();
    showToast('摄影委托达成 · ' + t.name, '镜头稳稳地接住了这一幕。报酬 +' + t.reward + ' 樱钱 · 花瓣 +1', 'gold');
    scheduleSave();
    let all = true;
    for (let k = 0; k < PHOTO_TASKS.length; k++) if (!GAME.photos[PHOTO_TASKS[k].id]) all = false;
    if (all && !GAME.photoBonus) {
      GAME.photoBonus = true;
      addCoins(100);
      setTimeout(() => {
        showToast('摄影委托 · 全部完成', '八处风景都被你收进了取景框。村人们凑了一份谢礼：樱钱 +100。', 'gold');
      }, 1600);
      scheduleSave();
    }
    break; // 一张照片只结算一个委托
  }
}

// =====================================================================
//  天气（晴 / 雨 / 雪）与季节（春 / 夏 / 秋 / 冬）
// =====================================================================
const WEATHER_LIST = ['clear', 'rain', 'snow'];
const WEATHER_NAMES = { clear: '晴', rain: '雨', snow: '雪' };
const WEATHER_LINES = {
  clear: ['云开了，阳光重新落在樱枝上。', '雨雪初歇，空气里都是清甜的味道。'],
  rain: ['细雨落进溪面，一圈圈涟漪荡开；檐下的风铃也安静了些。', '雨丝斜斜地织着，石板上泛起温润的光。'],
  snow: ['雪落无声，樱枝与屋檐渐渐积起一层白。', '细雪纷纷扬扬，把整座樱庭染成了淡墨色。']
};
const weatherFx = { kind: '', rain: null, snow: null, rainPos: null, snowPos: null, snowSeed: null, _fc: new THREE.Color(), _fc2: new THREE.Color() };

function initWeatherFx() {
  // 雨：线段雨丝
  {
    const N = 700;
    const pos = new Float32Array(N * 6);
    const rnd = mulberry32(9101);
    for (let i = 0; i < N; i++) {
      const x = (rnd() - 0.5) * 56, y = rnd() * 18, z = (rnd() - 0.5) * 56;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x + 0.12; pos[i * 6 + 4] = y - 0.5; pos[i * 6 + 5] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: srgb('#d7ebf7'), transparent: true, opacity: 0.42, depthWrite: false });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false; lines.visible = false; lines.renderOrder = 5;
    scene.add(lines);
    weatherFx.rain = lines; weatherFx.rainPos = pos;
  }
  // 雪：柔边圆点
  {
    const N = 620;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    const rnd = mulberry32(9202);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rnd() - 0.5) * 54; pos[i * 3 + 1] = rnd() * 17; pos[i * 3 + 2] = (rnd() - 0.5) * 54;
      seed[i] = rnd() * 6.283;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: TEX.glow, color: srgb('#ffffff'), size: 0.24, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: true, alphaTest: 0.02 });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 5;
    scene.add(pts);
    weatherFx.snow = pts; weatherFx.snowPos = pos; weatherFx.snowSeed = seed;
  }
  weatherFx.kind = '';
}

function applyWeatherKind() {
  const k = GAME.weather || 'clear';
  if (weatherFx.kind === k) return;
  weatherFx.kind = k;
  if (weatherFx.rain) weatherFx.rain.visible = (k === 'rain');
  if (weatherFx.snow) weatherFx.snow.visible = (k === 'snow');
}

function updateWeatherFx(dt, time) {
  applyWeatherKind();
  const k = weatherFx.kind;
  const px = (typeof player !== 'undefined' && player) ? player.x : 0;
  const pz = (typeof player !== 'undefined' && player) ? player.z : 0;
  if (k === 'rain' && weatherFx.rain) {
    const pos = weatherFx.rainPos, N = pos.length / 6;
    const fall = 20 * dt, drift = 4.2 * dt;
    for (let i = 0; i < N; i++) {
      let y = pos[i * 6 + 1] - fall;
      let x = pos[i * 6] - drift;
      if (y < 0) { y += 18; x = (Math.random() - 0.5) * 56; }
      if (x < -28) x += 56;
      pos[i * 6] = x; pos[i * 6 + 1] = y;
      pos[i * 6 + 3] = x + 0.12; pos[i * 6 + 4] = y - 0.5;
    }
    weatherFx.rain.geometry.attributes.position.needsUpdate = true;
    weatherFx.rain.position.set(px, 0.2, pz);
  } else if (k === 'snow' && weatherFx.snow) {
    const pos = weatherFx.snowPos, seed = weatherFx.snowSeed, N = pos.length / 3;
    const fall = 1.7 * dt;
    for (let i = 0; i < N; i++) {
      let y = pos[i * 3 + 1] - fall * (0.8 + 0.4 * Math.sin(seed[i]));
      let x = pos[i * 3] + Math.sin(time * 0.9 + seed[i]) * 0.55 * dt;
      let z = pos[i * 3 + 2] + Math.cos(time * 0.7 + seed[i] * 1.3) * 0.45 * dt;
      if (y < 0) { y += 17; x = (Math.random() - 0.5) * 54; z = (Math.random() - 0.5) * 54; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }
    weatherFx.snow.geometry.attributes.position.needsUpdate = true;
    weatherFx.snow.position.set(px, 0.2, pz);
  }
  // 雨雪天的光照压暗（在 applyAtmosphere 之后叠加）
  if (k === 'rain') {
    if (typeof atmoLight !== 'undefined' && atmoLight) atmoLight.intensity *= 0.48;
    if (typeof hemiLight !== 'undefined' && hemiLight) hemiLight.intensity *= 0.72;
    if (typeof ambientLight !== 'undefined' && ambientLight) ambientLight.intensity *= 0.82;
    if (typeof fillLight !== 'undefined' && fillLight) fillLight.intensity *= 0.45;
    if (scene.fog) {
      scene.fog.density *= 1.75;
      weatherFx._fc.copy(srgb('#9fb0bd'));
      scene.fog.color.lerp(weatherFx._fc, 0.55);
    }
  } else if (k === 'snow') {
    if (typeof atmoLight !== 'undefined' && atmoLight) atmoLight.intensity *= 0.82;
    if (typeof hemiLight !== 'undefined' && hemiLight) hemiLight.intensity *= 0.96;
    if (typeof ambientLight !== 'undefined' && ambientLight) ambientLight.intensity *= 1.06;
    if (scene.fog) {
      scene.fog.density *= 1.5;
      weatherFx._fc.copy(srgb('#dfe7ee'));
      scene.fog.color.lerp(weatherFx._fc, 0.45);
    }
  }
}

function updateWeatherUi() {
  const b = document.getElementById('weather-toggle');
  if (!b) return;
  const k = GAME.weather || 'clear';
  b.dataset.weather = k;
  const lab = b.querySelector('span');
  if (lab) lab.textContent = '天气 · ' + WEATHER_NAMES[k];
  b.classList.toggle('active', k !== 'clear');
  b.title = '切换天气（晴 / 雨 / 雪）';
}
function cycleWeather() {
  const cur = GAME.weather || 'clear';
  const i = WEATHER_LIST.indexOf(cur);
  GAME.weather = WEATHER_LIST[(i + 1) % WEATHER_LIST.length];
  weatherFx.kind = '';
  scheduleSave();
  updateWeatherUi();
  if (typeof audioClick === 'function') audioClick(true);
  const lines = WEATHER_LINES[GAME.weather] || [''];
  showToast('天气 · ' + WEATHER_NAMES[GAME.weather], lines[(GAME.weather === 'clear' ? 0 : 0)] + (GAME.weather === 'clear' ? '' : ''), GAME.weather === 'snow' ? 'blue' : (GAME.weather === 'rain' ? 'blue' : 'gold'));
}

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_NAMES = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
const SEASON_LINES = {
  spring: '樱花满开，参道像落了一场粉色的雪。',
  summer: '溪畔搭起了川床，盆踊橹与七夕竹饰也立了起来。',
  autumn: '风里有了桂花的甜香，樱叶渐渐染上暖红。',
  winter: '雪灯笼在参道两侧亮起，像一小捧一小捧的暖火。'
};
function realSeason() {
  const m = new Date().getMonth();
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}
function getSeason() { return GAME.season || realSeason(); }
function updateSeasonUi() {
  const b = document.getElementById('season-chip');
  if (!b) return;
  const k = getSeason();
  const lab = b.querySelector('span');
  if (lab) lab.textContent = '季节 · ' + SEASON_NAMES[k];
  b.dataset.season = k;
  b.title = '切换季节（春 / 夏 / 秋 / 冬）· 夏有盆踊橹、川床与七夕竹饰，冬有雪灯笼';
}
function cycleSeason() {
  const cur = getSeason();
  const i = SEASONS.indexOf(cur);
  GAME.season = SEASONS[(i + 1) % SEASONS.length];
  scheduleSave();
  if (typeof applyTempleSeason === 'function') applyTempleSeason();
  updateSeasonUi();
  if (typeof audioClick === 'function') audioClick(true);
  showToast('季节 · ' + SEASON_NAMES[GAME.season], SEASON_LINES[GAME.season], 'pink');
}

// =====================================================================
//  花隐舍布置（玩家自宅的家具添置）
// =====================================================================
const furnishRefs = {};
const furnishState = { open: false };

function buildHouseFurnishings() {
  const h = (typeof TD !== 'undefined' && TD.playerHouse) ? TD.playerHouse : null;
  if (!h || !h.group) return;
  const FH = h.FH;
  const mk = (id, build) => {
    const g = new THREE.Group();
    const k = createKit();
    build(k);
    k.build(g);
    g.position.y = FH;
    h.group.add(g);
    g.visible = !!GAME.furnish[id];
    furnishRefs[id] = g;
  };
  // 客用座布団与小茶盘（房间中央）
  mk('zabuton', k => {
    for (const sx of [-0.48, 0.48]) {
      k.box('cloth', 0.15 + sx, 0.08, 0.2, 0.62, 0.1, 0.62, '#c8553f');
      k.box('cloth', 0.15 + sx, 0.14, 0.2, 0.52, 0.03, 0.52, '#f6e3c4');
    }
    k.box('wood', 0.15, 0.3, 0.86, 0.72, 0.05, 0.42, '#8a5a3c');
    k.cyl('plain', 0.0, 0.37, 0.86, 0.06, 0.07, 0.1, '#e8dcc8', 10);
    k.cyl('plain', 0.26, 0.35, 0.9, 0.035, 0.04, 0.06, '#f2e9db', 8);
  });
  // 松盆栽（门左侧）
  mk('bonsai', k => {
    k.box('woodDark', -1.05, 0.2, 1.45, 0.5, 0.4, 0.42, '#5c4033');
    k.box('plain', -1.05, 0.42, 1.45, 0.42, 0.05, 0.34, '#6b4a36');
    k.cyl('wood', -1.05, 0.62, 1.45, 0.045, 0.06, 0.4, '#7a563f', 8, 0.18, 0, 0.12);
    k.sphere('plain', -1.0, 0.88, 1.47, 0.24, '#4f7a4a', 1.25, 0.55, 1.1);
    k.sphere('plain', -1.16, 0.8, 1.4, 0.17, '#5d8a54', 1.2, 0.55, 1.0);
    k.sphere('plain', -0.86, 0.82, 1.52, 0.15, '#5d8a54', 1.1, 0.55, 1.0);
    h.colCircle(-1.05, 1.45, 0.3);
  });
  // 行灯（门右侧）
  mk('ando', k => {
    k.box('woodDark', 1.45, 0.03, 1.5, 0.36, 0.06, 0.36, '#4a3328');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box('woodDark', 1.45 + sx * 0.14, 0.42, 1.5 + sz * 0.14, 0.04, 0.76, 0.04, '#5c4033');
    k.box('lantern', 1.45, 0.44, 1.5, 0.26, 0.6, 0.26, '#ffe3bd');
    k.box('woodDark', 1.45, 0.82, 1.5, 0.38, 0.05, 0.38, '#4a3328');
    k.sphere('plain', 1.45, 0.87, 1.5, 0.045, '#e3b45b');
    h.colCircle(1.45, 1.5, 0.24);
  });
  // 玻璃风铃（檐下 / 门内上方）
  mk('furin', k => {
    k.cyl('plain', 0.1, 2.62, 1.55, 0.008, 0.008, 0.34, '#6b4a3c', 5);
    k.sphere('plain', 0.1, 2.38, 1.55, 0.11, '#ffb8ce', 1, 1.15, 1);
    k.cyl('plain', 0.1, 2.25, 1.55, 0.05, 0.06, 0.03, '#fff4f7', 8);
    k.box('plain', 0.1, 2.02, 1.55, 0.1, 0.26, 0.012, '#ffe4ea');
  });
  // 布置交互点（花隐舍门前）
  if (h.doorWorld) {
    const it = registerInteractable({
      id: 'furnish', label: '布置 · 花隐舍', x: h.doorWorld.x, y: (h.doorWorld.y || 0.56) + 1.25, z: h.doorWorld.z, r: 2.7, kind: 'furnish',
      use: () => openFurnish()
    });
    TD.inter.furnish = it;
  }
}

function furnishEls() {
  return { root: document.getElementById('furnish-panel'), backdrop: document.getElementById('furnish-backdrop'), list: document.getElementById('furnish-list'), coins: document.getElementById('furnish-coins') };
}
function openFurnish() {
  const e = furnishEls();
  if (!e.root) return;
  if (typeof lookRelease === 'function') lookRelease();
  if (typeof hideHover === 'function') hideHover();
  furnishState.open = true;
  if (typeof ui !== 'undefined') ui.modalOpen = true;
  e.root.classList.add('open'); e.root.setAttribute('aria-hidden', 'false');
  if (e.backdrop) e.backdrop.classList.add('open');
  if (typeof audioClick === 'function') audioClick(true);
  renderFurnish();
  if (typeof updatePrompt === 'function') updatePrompt(true);
}
function closeFurnish() {
  if (!furnishState.open) return;
  furnishState.open = false;
  const e = furnishEls();
  if (e.root) { e.root.classList.remove('open'); e.root.setAttribute('aria-hidden', 'true'); }
  if (e.backdrop) e.backdrop.classList.remove('open');
  if (typeof ui !== 'undefined') ui.modalOpen = false;
  if (typeof lookSetUi === 'function') lookSetUi();
  if (typeof updatePrompt === 'function') updatePrompt(true);
  if (typeof audioClick === 'function') audioClick(false);
  scheduleSave();
}
function buyFurnish(id) {
  const def = FURNISH_ITEMS.find(f => f.id === id);
  if (!def) return false;
  const g = furnishRefs[id];
  if (GAME.furnish[id]) {
    // 已拥有：收起 / 摆出
    GAME.furnish[id] = false;
    if (g) g.visible = false;
    if (typeof audioClick === 'function') audioClick(false);
    showToast('已收起 · ' + def.name, '花隐舍里又空出了一小块地方，随时可以再摆出来。', 'blue');
  } else if (GAME.furnish[id + '_owned']) {
    GAME.furnish[id] = true;
    if (g) g.visible = true;
    if (typeof audioClick === 'function') audioClick(true);
    showToast('已摆出 · ' + def.name, def.desc, 'pink');
  } else {
    if (!spendCoins(def.cost)) {
      if (typeof audioClick === 'function') audioClick(false);
      showToast('樱钱不够', '「' + def.name + '」需要 ' + def.cost + ' 樱钱。去拾花瓣、参拜、钓鱼或拍照吧。', 'gold');
      return false;
    }
    GAME.furnish[id] = true;
    GAME.furnish[id + '_owned'] = true;
    if (g) g.visible = true;
    if (typeof audioPurchase === 'function') audioPurchase();
    const ph = (typeof TD !== 'undefined' && TD.playerHouse) ? TD.playerHouse : null;
    if (ph && ph.doorWorld && typeof burstSparkles === 'function') burstSparkles(ph.doorWorld.x, (ph.doorWorld.y || 0.6) + 1.2, ph.doorWorld.z, 10, { speed: 1.2, up: 0.9, life: 1.1, size: 1.2, color: '#ffd9a0', spread: 0.5 });
    showToast('花隐舍 · 添置' + def.name, def.desc + ' 樱钱 -' + def.cost, 'gold');
  }
  scheduleSave();
  renderFurnish();
  return true;
}
function renderFurnish() {
  const e = furnishEls();
  if (!e.root || !e.list) return;
  if (e.coins) e.coins.textContent = '樱钱 ' + (GAME.coins || 0);
  e.list.innerHTML = '';
  for (const f of FURNISH_ITEMS) {
    const owned = !!GAME.furnish[f.id + '_owned'];
    const on = !!GAME.furnish[f.id];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'furnish-item' + (on ? ' on' : '');
    b.setAttribute('data-furnish', f.id);
    const t = document.createElement('b'); t.textContent = f.name;
    const s = document.createElement('span'); s.textContent = f.desc;
    b.appendChild(t); b.appendChild(s);
    const em = document.createElement('em');
    em.textContent = owned ? (on ? '已摆出 · 点击收起' : '点击摆出') : ('樱钱 ' + f.cost);
    b.appendChild(em);
    b.addEventListener('click', e2 => {
      if (e2 && e2.stopPropagation) e2.stopPropagation();
      if (typeof noteActivity === 'function') noteActivity();
      buyFurnish(f.id);
    });
    e.list.appendChild(b);
  }
}

// =====================================================================
//  野点茶席 / 祭囃子太鼓台（陈列） / 溪畔钓台（场景内鱼竿入口）
// =====================================================================
function tdBuildGameSpots() {
  // ---- 见晴台西侧的野点茶席 ----
  {
    const x = 5.6, z = -79.2, gy = terrainHeight(x, z) - 0.03;
    const g = placeArchGroup(x, gy, z, 0.4);
    const kit = createKit();
    // 朱红毛毡与座布団
    kit.box('cloth', 0, 0.03, 0, 2.3, 0.04, 1.6, '#c8553f');
    kit.box('cloth', 0, 0.055, 0, 2.1, 0.02, 1.4, '#d96a52');
    for (const sx of [-0.62, 0.62]) {
      kit.box('cloth', sx, 0.1, 0.42, 0.56, 0.09, 0.56, '#f6e3c4');
      kit.box('cloth', sx, 0.15, 0.42, 0.46, 0.03, 0.46, '#e7799a');
    }
    // 小几与茶具
    kit.box('wood', 0, 0.3, -0.22, 1.0, 0.06, 0.56, '#8a5a3c');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.4, 0.16, -0.22 + sz * 0.2, 0.07, 0.28, 0.07, '#5c4033');
    kit.cyl('plain', -0.26, 0.38, -0.22, 0.08, 0.09, 0.13, '#e8dcc8', 12);
    kit.sphere('plain', -0.26, 0.46, -0.22, 0.028, '#8a5a3c');
    kit.cyl('plain', 0.02, 0.36, -0.12, 0.045, 0.05, 0.07, '#f2e9db', 10);
    kit.cyl('plain', 0.16, 0.36, -0.3, 0.045, 0.05, 0.07, '#f2e9db', 10);
    kit.cyl('plain', 0.34, 0.35, -0.2, 0.1, 0.11, 0.03, '#f4ecd8', 12);
    kit.sphere('plain', 0.34, 0.39, -0.2, 0.055, '#f0a0b4');
    // 野点伞
    kit.cyl('woodDark', -1.0, 1.2, -0.5, 0.04, 0.05, 2.4, '#5c4033', 8);
    kit.cone('plain', -1.0, 2.36, -0.5, 1.35, 0.44, '#e7799a', 16);
    kit.cone('plain', -1.0, 2.5, -0.5, 0.8, 0.3, '#f6b3c4', 16);
    kit.build(g);
    addCircleCollider(x, z, 1.0);
  }

  // ---- 南町新街口的祭囃子太鼓台 ----
  {
    const x = 8.9, z = 44.4, ry = -0.55, gy = terrainHeight(x, z) - 0.04;
    const g = placeArchGroup(x, gy, z, ry);
    const kit = createKit();
    const wood = '#6b4a36', woodD = '#4d3528';
    kit.box('stone', 0, 0.1, 0, 2.4, 0.2, 2.0, '#d7cfc1');
    kit.box('wood', 0, 0.24, 0, 2.1, 0.1, 1.7, '#c9a87c');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('woodDark', sx * 0.86, 1.05, sz * 0.64, 0.15, 1.7, 0.15, wood);
    kit.box('woodDark', 0, 1.9, 0.64, 2.0, 0.15, 0.17, woodD);
    kit.box('woodDark', 0, 1.9, -0.64, 2.0, 0.15, 0.17, woodD);
    for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.86, 1.9, 0, 0.17, 0.15, 1.44, woodD);
    // 太鼓与鼓架
    kit.cyl('wood', 0, 1.14, 0, 0.44, 0.44, 0.58, '#b05a3a', 16, Math.PI / 2, 0, 0);
    kit.cyl('plain', 0, 1.14, 0.3, 0.42, 0.42, 0.04, '#f2e3c4', 16, Math.PI / 2, 0, 0);
    kit.cyl('plain', 0, 1.14, -0.3, 0.42, 0.42, 0.04, '#f2e3c4', 16, Math.PI / 2, 0, 0);
    for (const sx of [-1, 1]) kit.box('woodDark', sx * 0.52, 0.82, 0, 0.1, 0.76, 0.1, woodD);
    // 鼓槌
    kit.cyl('plain', 0.55, 1.34, 0.34, 0.03, 0.035, 0.46, '#e8d6b8', 6, 0.5, 0, -0.4);
    kit.cyl('plain', 0.7, 1.3, 0.28, 0.03, 0.035, 0.46, '#e8d6b8', 6, 0.5, 0, -0.4);
    addRoof(kit, {
      x: 0, y: 2.0, z: 0, w: 2.5, d: 2.2, ridgeLen: 1.2, h: 0.74, lift: 0.26, curve: 1.3,
      color: '#3a4a63', colorLow: '#485a76', ribs: 5, ribAmp: 0.02, thickness: 0.09,
      fascia: '#f3ead8', under: '#4a3028', ridgeColor: '#273247', ornament: '#273247', goldTips: true
    });
    // 小灯笼串
    for (const sx of [-1, 1]) {
      kit.cyl('plain', sx * 1.0, 2.0, 0.9, 0.01, 0.01, 0.3, '#352a26', 4);
      kit.sphere('lantern', sx * 1.0, 1.76, 0.9, 0.14, '#ffe3bd', 0.9, 1.15, 0.9);
    }
    kit.build(g);
    const tex = townTextTex('td_taiko', '祭囃子', { w: 384, h: 128, bg: '#2f2523', fg: '#f6dca6', font: 60, horizontal: true, border: '#b88b50', borderW: 5, wood: true });
    addArchPlane(g, tex, 1.5, 0.5, 0, 2.36, 0.96, 0, 0, { glow: 0.22 });
    addCircleCollider(x, z, 1.1);
    const p = tdW(g, 0, 1.76, 0.9);
    addNightGlow(p.x, p.y, p.z, 2.0, 0.5, '#ffab60');
    registerMapBuilding({ kind: 'stall', town: 'sakura', x: x, z: z, w: 2.4, d: 2.0, rot: ry, label: '祭囃子太鼓台', session: 'night' });
  }

  // ---- 溪畔钓台（朱桥北岸上游的小木台）----
  {
    const x = -7.2, z = -10.9, gy = terrainHeight(x, z);
    const g = placeArchGroup(x, gy, z, 0);
    const kit = createKit();
    // 木台（从岸上伸向水面）
    for (let i = 0; i < 6; i++) kit.box('wood', 0, 0.36, -1.5 + i * 0.46, 1.7, 0.08, 0.42, i % 2 ? '#c9a87c' : '#b8946c');
    for (const sx of [-1, 1]) {
      kit.box('woodDark', sx * 0.8, 0.3, -0.1, 0.12, 0.14, 2.9, '#5c4033');
      for (const pz of [-1.3, 0.3]) kit.cyl('woodDark', sx * 0.76, -0.25, pz, 0.09, 0.11, 1.4, '#5c4033', 8);
    }
    // 鱼篓、小木桶与插在架上的鱼竿
    kit.cyl('plain', 0.5, 0.62, 0.75, 0.2, 0.16, 0.42, '#b9a98a', 10);
    kit.cyl('wood', -0.5, 0.56, 0.85, 0.16, 0.14, 0.28, '#8a5a3c', 10);
    kit.box('woodDark', 0.72, 0.9, -0.9, 0.08, 1.1, 0.08, '#5c4033');
    kit.cyl('plain', 0.66, 1.45, -0.9, 0.018, 0.026, 2.4, '#c9b07a', 6, 0.25, 0, 0.22);
    kit.build(g);
    WALK_DECKS.push({ x: x, z: z - 0.15, hw: 0.9, hd: 1.55, rot: 0, y: gy + 0.4 });
    const ic = { x: x, y: gy + 1.25, z: z - 0.2 };
    const it = registerInteractable({
      id: 'fishing', label: '垂钓 · 溪畔钓台', x: ic.x, y: ic.y, z: ic.z, r: 3.0, kind: 'fishing',
      use: () => { if (ROD.active) { rodAction(); return; } startRodFishing(); }
    });
    TD.inter.fishing = it;
  }
}

// =====================================================================
//  初始化 / 逐帧 / 启动后应用存档
// =====================================================================
function initGameplay() {
  if (_gameInited) return;
  _gameInited = true;
  // 顶栏按钮 / 面板事件
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', e => { e.preventDefault(); if (typeof noteActivity === 'function') noteActivity(); fn(e); try { el.blur(); } catch (err) { } });
  };
  bind('book-close', () => closeBook());
  bind('book-close2', () => closeBook());
  const bb = document.getElementById('book-backdrop');
  if (bb) bb.addEventListener('click', () => closeBook());
  bind('furnish-close', () => closeFurnish());
  const fb = document.getElementById('furnish-backdrop');
  if (fb) fb.addEventListener('click', () => closeFurnish());
  // 溪畔垂钓：场景内鱼竿的提示条与按键
  initRodFishing();
  // 天气特效粒子
  initWeatherFx();
  // 花隐舍家具 & 玩法入口建筑（野点茶席 / 太鼓台陈列 / 钓台）
  buildHouseFurnishings();
  tdBuildGameSpots();
  gqBuildGiftStands();
  updateCoinHud();
  updateWeatherUi();
  updateSeasonUi();
}

function applySavedGame() {
  // 恢复花瓣与界面（在 applyAtmosphere 之后调用）
  if (GAME.petals > 0 && typeof addPetals === 'function') addPetals(GAME.petals, true);
  updateCoinHud();
  weatherFx.kind = '';
  applyWeatherKind();
  updateWeatherUi();
  updateSeasonUi();
  if (typeof applyTempleSeason === 'function') applyTempleSeason();
}

function updateGameplay(dt, time) {
  // 场景内鱼竿（溪畔垂钓）
  updateRodFishing(dt, time);
}

// =====================================================================
//  溪畔垂钓 · 场景内鱼竿（不使用任何弹层小游戏）
//  在钓台按 E 拿起鱼竿 → E / 空格 抛竿 → 浮子下沉时再按一次提竿 →
//  鱼直接挂在钩上提出水面，当场换成樱钱并记入图鉴；Esc 或离开钓台收竿
// =====================================================================
const FISH_SPECIES = [
  { name: '香鱼', w: 30, coins: 8, col: '#c9b27a', col2: '#ead9a8', len: 0.92, cm: [14, 22] },
  { name: '溪鳟', w: 26, coins: 10, col: '#9c8f7e', col2: '#cfc4b2', len: 1.0, cm: [22, 36] },
  { name: '溪鲤', w: 16, coins: 12, col: '#c98a5a', col2: '#efc79a', len: 1.1, cm: [28, 46] },
  { name: '樱鳟', w: 17, coins: 16, col: '#e79aa8', col2: '#fbd0d8', len: 1.14, cm: [30, 48] },
  { name: '红点鲑', w: 11, coins: 22, col: '#d96a52', col2: '#f4b39e', len: 1.2, cm: [26, 42] }
];
const ROD = {
  active: false, phase: 'off', t: 0, dock: { x: -7.2, z: -10.9 },
  group: null, pivot: null, tip: null, line: null, float: null, fish: null, hintEl: null, hintTxt: '',
  baseQ: null, tipW: null, wait: 0, window: 0.5, nibs: [], tx: 0, tz: 0, bob: 0, bobV: 0,
  caught: null, fishPos: null, fishT: 0, done: false, tiltX: 0, tiltY: 0
};
function rodPickSpecies() {
  const tot = FISH_SPECIES.reduce((a, b) => a + b.w, 0);
  let r = Math.random() * tot;
  for (const x of FISH_SPECIES) { if (r <= x.w) return x; r -= x.w; }
  return FISH_SPECIES[0];
}
function rodEnsure() {
  if (ROD.group) return;
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const g = new THREE.Group();
  g.position.set(0.36, -0.34, -0.36);
  camera.add(g);
  const pivot = new THREE.Group();
  g.add(pivot);
  const seg = (y0, y1, r0, r1, col) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 8), mat(col));
    m.position.y = (y0 + y1) / 2; pivot.add(m);
  };
  seg(0, 0.44, 0.021, 0.017, '#3d2b22');
  seg(0.44, 0.5, 0.024, 0.024, '#c9a45a');
  seg(0.5, 1.35, 0.016, 0.011, '#b9965c');
  seg(1.35, 1.43, 0.013, 0.013, '#4a3528');
  seg(1.43, 2.12, 0.010, 0.006, '#cdb079');
  seg(2.12, 2.34, 0.0055, 0.0028, '#e6d6a8');
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), mat('#6f747c'));
  reel.rotation.z = Math.PI / 2; reel.position.set(0.022, 0.5, 0.012); pivot.add(reel);
  const rk = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.085, 8), mat('#3d2b22'));
  rk.rotation.x = Math.PI / 2; rk.position.set(0.052, 0.5, 0.02); pivot.add(rk);
  const dir = new THREE.Vector3(-0.36, 0.64, -1.0).normalize();
  pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  ROD.baseQ = pivot.quaternion.clone();
  ROD.group = g; ROD.pivot = pivot; ROD.tip = new THREE.Vector3(0, 2.34, 0);
  ROD.tipW = new THREE.Vector3();
  // 鱼线
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  ROD.line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xf8f2e2, transparent: true, opacity: 0.9 }));
  ROD.line.frustumCulled = false; ROD.line.visible = false; scene.add(ROD.line);
  // 浮子（红身白梢）
  const fg = new THREE.Group();
  fg.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat('#d8452f')));
  const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 6), mat('#f6f0e0')); fs.position.y = 0.1; fg.add(fs);
  const ft = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mat('#ffe08a')); ft.position.y = 0.19; fg.add(ft);
  fg.visible = false; scene.add(fg); ROD.float = fg;
  g.visible = false;
}
function rodBuildFish(sp, cm) {
  if (ROD.fish) { scene.remove(ROD.fish); ROD.fish = null; }
  const L = Math.max(0.22, Math.min(0.6, cm / 100 * 1.18));
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshLambertMaterial({ color: sp.col }));
  body.scale.set(L * 0.5, L * 0.21, L * 0.105); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: sp.col2 }));
  belly.scale.set(L * 0.42, L * 0.13, L * 0.095); belly.position.y = -L * 0.07; g.add(belly);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(L * 0.17, L * 0.28, 8), new THREE.MeshLambertMaterial({ color: sp.col2 }));
  tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, 0.32); tail.position.x = -L * 0.58; g.add(tail);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(L * 0.07, L * 0.14, 6), new THREE.MeshLambertMaterial({ color: sp.col }));
  fin.rotation.z = -0.4; fin.scale.set(1, 1, 0.3); fin.position.set(0, L * 0.22, 0); g.add(fin);
  const em = new THREE.MeshLambertMaterial({ color: '#201a18' });
  for (const sz of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(L * 0.035, 6, 5), em);
    e.position.set(L * 0.32, L * 0.04, sz * L * 0.085); g.add(e);
  }
  g.visible = false; scene.add(g); ROD.fish = g;
}
function rodSetHint(txt) {
  if (!ROD.hintEl) return;
  if (ROD.hintTxt === txt) return;
  ROD.hintTxt = txt;
  if (!txt) { ROD.hintEl.style.opacity = '0'; return; }
  ROD.hintEl.textContent = txt;
  ROD.hintEl.style.opacity = '1';
}
function startRodFishing() {
  if (ROD.active) return;
  rodEnsure();
  ROD.active = true; ROD.phase = 'ready'; ROD.t = 0; ROD.caught = null; ROD.fishPos = null;
  ROD.float.visible = false; ROD.line.visible = false;
  if (ROD.fish) ROD.fish.visible = false;
  ROD.group.visible = true;
  if (typeof audioClick === 'function') audioClick(true);
  rodSetHint('按 E / 空格 抛竿 · Esc 收竿');
  if (typeof showToast === 'function') showToast('溪畔垂钓', '鱼竿已在手中：按 E 或 空格 抛竿，盯着浮子——沉下去的一瞬间再按一次提竿，钓到的鱼当场换成樱钱。', 'blue');
}
function stopRodFishing(msg) {
  if (!ROD.active) return;
  ROD.active = false; ROD.phase = 'off'; ROD.t = 0;
  if (ROD.group) ROD.group.visible = false;
  if (ROD.float) ROD.float.visible = false;
  if (ROD.line) ROD.line.visible = false;
  if (ROD.fish) ROD.fish.visible = false;
  rodSetHint('');
  if (msg && typeof showToast === 'function') showToast('收竿', msg, 'blue');
}
function rodAction() {
  if (!ROD.active) return;
  if (ROD.phase === 'ready') {
    const yaw = (typeof player !== 'undefined' && player && player.yaw) || 0;
    let tx = player.x - Math.sin(yaw) * 5.2, tz = player.z - Math.cos(yaw) * 5.2;
    const sz = streamZ(tx), sw = streamWidth(tx), dz = tz - sz, lim = sw * 0.78;
    if (Math.abs(dz) > lim) tz = sz + (dz >= 0 ? lim : -lim);
    ROD.tx = tx; ROD.tz = tz;
    ROD.phase = 'cast'; ROD.t = 0;
    if (typeof audioClick === 'function') audioClick(true);
    rodSetHint('抛竿——');
  } else if (ROD.phase === 'wait') {
    ROD.phase = 'ready'; ROD.t = 0; ROD.float.visible = false; ROD.line.visible = false;
    if (typeof audioClick === 'function') audioClick(false);
    rodSetHint('按 E / 空格 抛竿 · Esc 收竿');
  } else if (ROD.phase === 'bite') {
    const sp = rodPickSpecies();
    const cm = Math.round(sp.cm[0] + Math.random() * (sp.cm[1] - sp.cm[0]));
    ROD.caught = { sp: sp, cm: cm };
    rodBuildFish(sp, cm);
    ROD.phase = 'lift'; ROD.t = 0; ROD.done = false;
    rodSetHint('提竿！');
    if (typeof audioSplash === 'function') audioSplash(0.9);
  }
}
function updateRodFishing(dt, time) {
  if (!ROD.active) return;
  if (typeof player === 'undefined' || !player) return;
  // 离开钓台自动收竿
  if (Math.hypot(player.x - ROD.dock.x, player.z - ROD.dock.z) > 2.6) { stopRodFishing(''); return; }
  const T = time || 0;
  ROD.t += dt;
  // 竿姿：抛竿前倾、等待轻晃、咬钩抖动、提竿上扬
  let tx = -0.05 + 0.02 * Math.sin(T * 1.2), ty = 0.02 * Math.sin(T * 0.7);
  if (ROD.phase === 'cast') {
    const u = Math.min(1, ROD.t / 0.5);
    tx = -0.05 - 0.42 * Math.sin(Math.PI * u) + 0.26 * u;
  } else if (ROD.phase === 'wait') {
    tx = 0.02 + 0.02 * Math.sin(T * 1.1);
  } else if (ROD.phase === 'bite') {
    tx = 0.04 + 0.06 * Math.sin(ROD.t * 26);
  } else if (ROD.phase === 'lift') {
    const u = Math.min(1, ROD.t / 0.85), e = 1 - Math.pow(1 - u, 3);
    tx = -0.72 * e;
  }
  ROD.tiltX = tx; ROD.tiltY = ty;
  if (ROD.pivot) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tx, ty, 0, 'YXZ'));
    ROD.pivot.quaternion.copy(ROD.baseQ).premultiply(q);
  }
  if (camera && camera.updateMatrixWorld) camera.updateMatrixWorld(true);
  if (ROD.pivot) { ROD.pivot.updateWorldMatrix(true, false); ROD.tipW.copy(ROD.tip).applyMatrix4(ROD.pivot.matrixWorld); }
  const tip = ROD.tipW, fl = ROD.float, ln = ROD.line, fsh = ROD.fish;
  const setLine = (x, y, z) => {
    if (!ln) return;
    const p = ln.geometry.attributes.position;
    p.setXYZ(0, tip.x, tip.y, tip.z); p.setXYZ(1, x, y, z); p.needsUpdate = true;
    ln.visible = true;
  };
  const waterY = WATER_Y + 0.03;
  if (ROD.phase === 'cast') {
    const u = Math.min(1, ROD.t / 0.5);
    const x = lerp(tip.x, ROD.tx, u), z = lerp(tip.z, ROD.tz, u);
    const y = lerp(tip.y, waterY, u) + Math.sin(Math.PI * u) * 0.75;
    fl.position.set(x, y, z); fl.visible = true; setLine(x, y, z);
    if (u >= 1) {
      ROD.phase = 'wait'; ROD.t = 0; ROD.wait = 2.4 + Math.random() * 3.4; ROD.bob = 0; ROD.bobV = 0;
      ROD.nibs = [];
      const nn = 1 + ((Math.random() * 2) | 0);
      for (let i = 0; i < nn; i++) ROD.nibs.push({ t: (0.3 + Math.random() * 0.55) * ROD.wait, done: false });
      if (typeof spawnSplash === 'function') spawnSplash(ROD.tx, ROD.tz, 0.55);
      if (typeof audioSplash === 'function') audioSplash(0.5);
      rodSetHint('盯着浮子……下沉的一瞬间按 E / 空格 提竿 · Esc 收竿');
    }
  } else if (ROD.phase === 'wait') {
    for (const nb of ROD.nibs) {
      if (!nb.done && ROD.t >= nb.t) {
        nb.done = true; ROD.bobV = -0.5;
        if (typeof spawnSplash === 'function') spawnSplash(ROD.tx, ROD.tz, 0.28);
      }
    }
    // 浮子：轻微起伏 + 点动（弹簧阻尼）
    ROD.bobV += (0 - ROD.bob) * 90 * dt - ROD.bobV * 9 * dt;
    ROD.bob += ROD.bobV * dt;
    const fy = waterY + Math.sin(T * 3.1) * 0.012 + ROD.bob * 0.06;
    fl.position.set(ROD.tx, fy, ROD.tz); fl.visible = true; setLine(ROD.tx, fy + 0.04, ROD.tz);
    if (ROD.t >= ROD.wait) {
      ROD.phase = 'bite'; ROD.t = 0; ROD.window = 1.15 + Math.random() * 0.45;
      if (typeof spawnSplash === 'function') spawnSplash(ROD.tx, ROD.tz, 0.95);
      if (typeof audioSplash === 'function') audioSplash(0.85);
      rodSetHint('浮子沉下去了！快按 E / 空格 提竿！');
    }
  } else if (ROD.phase === 'bite') {
    const dip = -0.09 + Math.sin(ROD.t * 28) * 0.02;
    const fx2 = ROD.tx + (player.x - ROD.tx) * 0.03 * Math.min(1, ROD.t), fz2 = ROD.tz + (player.z - ROD.tz) * 0.03 * Math.min(1, ROD.t);
    fl.position.set(fx2, waterY + dip, fz2); fl.visible = true; setLine(fx2, waterY + dip + 0.04, fz2);
    if (ROD.t >= ROD.window) {
      ROD.phase = 'ready'; ROD.t = 0; fl.visible = false; ln.visible = false;
      if (typeof showToast === 'function') showToast('溪畔垂钓', '鱼儿吐钩跑掉了……再抛一竿试试吧。', 'blue');
      rodSetHint('按 E / 空格 抛竿 · Esc 收竿');
    }
  } else if (ROD.phase === 'lift') {
    const u = Math.min(1, ROD.t / 0.85), e = 1 - Math.pow(1 - u, 2.2);
    const x = ROD.tx + (player.x - ROD.tx) * 0.35 * e;
    const z = ROD.tz + (player.z - ROD.tz) * 0.35 * e;
    const y = lerp(waterY - 0.08, waterY + 1.25, e) + Math.sin(Math.PI * u) * 0.25;
    fl.position.set(x, y, z); fl.visible = true; setLine(x, y + 0.05, z);
    if (fsh && ROD.caught) {
      const L = Math.max(0.22, Math.min(0.6, ROD.caught.cm / 100 * 1.18));
      fsh.visible = true;
      // 鱼头朝上挂在钩上，尾巴乱甩
      fsh.position.set(x, y - L * 0.62, z);
      fsh.rotation.set(0, Math.sin(ROD.t * 19) * 0.5, Math.PI / 2 + Math.sin(ROD.t * 23) * 0.28);
    }
    if (u >= 1 && !ROD.done && ROD.caught) {
      ROD.done = true;
      const sp = ROD.caught.sp, cm = ROD.caught.cm;
      addCoins(sp.coins);
      if (typeof addCompendium === 'function') addCompendium('fish', sp.name);
      let petalTxt = '';
      if (sp.coins >= 16) { if (typeof addPetals === 'function') addPetals(1); petalTxt = ' · 花瓣 +1'; }
      scheduleSave();
      if (typeof audioPurchase === 'function') audioPurchase();
      if (typeof burstSparkles === 'function') burstSparkles(x, y, z, 14, { speed: 1.6, up: 0.9, life: 1.1, size: 1.2, color: sp.col2, spread: 0.5 });
      if (typeof showToast === 'function') showToast('溪畔垂钓 · ' + sp.name, '钓到一尾 ' + sp.name + '（' + cm + ' cm），当场换成樱钱 +' + sp.coins + petalTxt + '，已记入风物图鉴。', 'blue');
      ROD.phase = 'ready'; ROD.t = 0; ROD.caught = null;
      if (fl) fl.visible = false;
      if (ln) ln.visible = false;
      if (fsh) fsh.visible = false;
      rodSetHint('按 E / 空格 抛竿 · Esc 收竿');
    }
  } else {
    // ready：只拿竿，浮子与线收起
    if (fl) fl.visible = false;
    if (ln) ln.visible = false;
    if (fsh) fsh.visible = false;
  }
}
function initRodFishing() {
  const d = document.createElement('div');
  d.id = 'rod-hint';
  d.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);padding:7px 16px;border-radius:999px;background:rgba(28,20,30,.66);color:#fff5e6;font-size:13px;letter-spacing:.05em;z-index:26;pointer-events:none;opacity:0;transition:opacity .25s;white-space:nowrap;box-shadow:0 6px 18px rgba(20,12,24,.3)';
  document.body.appendChild(d);
  ROD.hintEl = d;
  window.addEventListener('keydown', e => {
    if (!ROD.active) return;
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); rodAction(); }
    else if (e.code === 'Escape') { stopRodFishing(''); }
  });
}

if (typeof window !== 'undefined') {
  window.GAME_DEBUG = {
    GAME: GAME, load: loadGame, save: saveGame, reset: resetSave,
    addCoins: addCoins, spendCoins: spendCoins, addItem: addItem,
    openBook: openBook, closeBook: closeBook, toggleBook: toggleBook,
    openFurnish: openFurnish, buyFurnish: buyFurnish,
    cycleWeather: cycleWeather, cycleSeason: cycleSeason, getSeason: getSeason,
    omikujiDraw: omikujiDraw, useGoshuin: useGoshuin, onPhotoTaken: onPhotoTaken,
    weatherFx: weatherFx, furnishRefs: furnishRefs, ITEMS: ITEMS, PHOTO_TASKS: PHOTO_TASKS,
    buyShopItem: buyShopItem, buyFlower: buyFlower, gqBuildGiftStands: gqBuildGiftStands
  };
}
