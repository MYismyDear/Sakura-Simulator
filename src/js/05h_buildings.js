/* =====================================================================
 *  05h · 建筑群装配与逐帧更新
 * ===================================================================== */

function createBuildings() {
  initArchMaterials();
  createTorii();
  createTeaHouse();
  createTemple();
  createBell();
  createPagoda();
  createTown();
  // 南町新街：五栋可进入屋舍 + 八栋新街屋 + 南门 + 村界木栅（05x）
  if (typeof createExtraHouses === 'function') createExtraHouses();
  createStation();
  createLanterns();
  createBenches();
  createPicnic();
  createSigils();
  // 樱花村南口路牌（其余地点已移除，世界只保留樱花村）
  // 移到石路东侧的草地上并微微转向路面，避免横在参道正中挡住去路
  if (typeof createSignpost === 'function') createSignpost(4.9, 46.0, '樱花村 · 南町', { rot: 0.26 });
  // 汤之小道入口路牌：立在参道西侧、小道北边，面向南来的游人，指向「花霞 温泉」
  if (typeof createSignpost === 'function') createSignpost(-4.6, 8.6, '花霞 温泉', { rot: -0.10 });
  // 夜祭屋台与朝市（南町新街 / 町街）
  if (typeof createFestival === 'function') createFestival();
  // 古寺寺町：手水舍 / 绘马 / おみくじ / 社务所 / 稻荷小社 / 千本鸟居 / 邮便局 / 花屋温室 / 水车小屋 / 舟小屋 / 见晴台 / 樱丘站 / 四季风物（05p）
  if (typeof createTempleDistrict === 'function') createTempleDistrict();
  // 玩法系统：小游戏入口（野点茶席 / 太鼓台 / 钓台）、花隐舍布置、天气粒子（05q）
  if (typeof initGameplay === 'function') initGameplay();
  // 建筑全部落成后再裁剪花团：樱花枝冠不探进任何屋顶 / 屋身（含站台雨棚、列车站舍、古寺、町屋）
  if (typeof cullFloraAgainstBlockers === 'function') cullFloraAgainstBlockers();
}

function updateBuildings(dt, time) {
  updateChimes(dt, time);
  updateBell(dt);
  updateWagasa(dt);
  updateSigils(dt, time);
  if (typeof updateHouses === 'function') updateHouses(dt, time);
  if (typeof updateFestival === 'function') updateFestival(dt, time);
  if (typeof updateTempleDistrict === 'function') updateTempleDistrict(dt, time);
  if (typeof updateGameplay === 'function') updateGameplay(dt, time);
  for (const it of interactables) {
    if (it.cool > 0) it.cool = Math.max(0, it.cool - dt);
  }
}
