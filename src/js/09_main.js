/* =====================================================================
 *  09 · 漫游者 / 碰撞 / 互动 / 奖励 / 摄影 / 静心 / 界面与主循环
 * ===================================================================== */

const EYE = 1.58;
const WALK_SPEED = 4.25;
const AUTO_ZEN_IDLE = 32;
// 姿态：站立 / 蹲（C）/ 趴（V）——各自的视点高度、移动速度倍率、镜头晃动倍率
const STANCE_EYE = { stand: EYE, crouch: 0.96, prone: 0.44 };
const STANCE_SPEED = { stand: 1, crouch: 0.56, prone: 0.34 };
const STANCE_BOB = { stand: 1, crouch: 0.62, prone: 0.2 };

let gameMode = 'play';           // 'play' | 'photo' | 'zen'
let bootDone = false;

// ---------------------------------------------------------------------
//  玩家状态（x/z 为脚下位置，y 为脚下地面高度）
// ---------------------------------------------------------------------
const player = {
  x: 0.9, y: walkHeight(0.9, 30.2), z: 30.2,
  yaw: 0, pitch: -0.012, fov: 55, fovTarget: 55,
  vx: 0, vz: 0, speed: 0, bob: 0, bobPhase: 0,
  wade: false, onBridge: false, stepAcc: 0, splashT: 0,
  stance: 'stand', eyeH: EYE,
  sitting: null
};

const keys = Object.create(null);
const joy = { active: false, x: 0, y: 0 };
let joyReset = () => {};
const idle = { t: 0, cooldown: 0 };
const ui = { helpOpen: false, uiHidden: false, audioStarted: false, promptShown: false, modalOpen: false, mapOpen: false };
const drag = { active: false, id: null, type: 'mouse', x: 0, y: 0, sx: 0, sy: 0, t0: 0, moved: 0 };
const hoverState = { t: 0, x: 0, y: 0 };
// 鼠标环视：点击空白处进入指针锁定（移动鼠标即可环视，无需按住左键）；若浏览器不允许则自由环视兜底
const look = { locked: false, fallback: false, armed: false, pending: false, everLocked: false, press: null };

const photo = { x: player.x, y: player.y + EYE, z: player.z, yaw: 0, pitch: 0, fov: 55, fovTarget: 55 };
let photoFilterChoice = 0;
let photoSavedTimer = 0;

// ---------------------------------------------------------------------
//  静心模式镜头脚本（五幕循环 · 一日光影流转）
//   · 樱花村五幕 / 大版市五景，进入静心时按玩家当前所在的小镇自动选取
// ---------------------------------------------------------------------
function teaPt(lx, ly, lz) {
  const c = Math.cos(TEA.rot), s = Math.sin(TEA.rot);
  return [TEA.x + lx * c + lz * s, ly, TEA.z - lx * s + lz * c];
}
const ZEN_SHOTS = [
  { idx: '壹', title: '参道花影', sub: '风过樱枝，落英如雪', atmo: 'afternoon', dur: 12.5, fov: 50,
    p0: [2.7, 4.1, 36.5], c: [0.9, 2.9, 29.0], p1: [0.95, 2.25, 21.4],
    t0: [0.3, 2.1, 6.0], t1: [0.0, 2.5, -10.0] },
  { idx: '贰', title: '朱桥流溪', sub: '朱红映水，锦鲤衔花', atmo: 'fubuki', dur: 12.5, fov: 48,
    p0: [-9.6, 3.6, 4.6], c: [-5.8, 2.4, 0.8], p1: [-2.7, 2.1, 1.5],
    t0: [0.0, 2.3, -5.4], t1: [0.6, 2.9, -7.2] },
  { idx: '叁', title: '茶屋风铃', sub: '一盏新茶，半庭春色', atmo: 'dusk', dur: 12.5, fov: 46,
    p0: [4.6, 2.9, -1.2], c: [3.0, 2.7, -6.8], p1: [2.2, 2.9, -12.8],
    t0: [13.4, 3.8, -12.2], t1: [12.4, 3.6, -13.6] },
  { idx: '肆', title: '古寺钟声', sub: '钟声入云，花落无声', atmo: 'bluehour', dur: 12.5, fov: 46,
    p0: [-11.5, 8.2, -17.5], c: [-0.5, 10.6, -21.5], p1: [11.5, 9.0, -23.5],
    t0: [TEMPLE.x, TEMPLE.padH + 5.8, TEMPLE.z + 3.0], t1: [TEMPLE.x, TEMPLE.padH + 7.4, TEMPLE.z + 1.0] },
  { idx: '伍', title: '星夜远眺', sub: '灯火如星，落樱成诗', atmo: 'night', dur: 14, fov: 48,
    p0: [10.8, 8.8, 15.5], c: [2.8, 6.6, 21.0], p1: [-1.0, 3.8, 25.0],
    t0: [0.3, 4.2, -26.0], t1: [-0.3, 5.0, -30.0] }
];
const ZEN_SETS = { sakura: ZEN_SHOTS };
const zen = { idx: 0, t: 0, fading: false, savedAtmo: null, fadeEl: null, shots: ZEN_SHOTS, town: 'sakura' };
const _lookTmp = new THREE.Vector3();

// ---------------------------------------------------------------------
//  小工具
// ---------------------------------------------------------------------
function wrapAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
function clearKeys() { for (const k in keys) keys[k] = false; }
function noteActivity() { idle.t = 0; }
function isCoarse() {
  return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (('ontouchstart' in window) && (navigator.maxTouchPoints || 0) > 0);
}

// =====================================================================
//  DOM 缓存与界面构建
// =====================================================================
function cacheDom() {
  dom.loader = $('loader'); dom.loadbar = $('loadbar'); dom.loadstep = $('loadstep');
  dom.petalCount = $('petal-count'); dom.petalRank = $('petal-rank');
  dom.sigilCount = $('sigil-count'); dom.sigilDots = $('sigil-dots');
  dom.chapter = $('chapter'); dom.chapterKicker = $('chapter-kicker');
  dom.chapterTitle = $('chapter-title'); dom.chapterSub = $('chapter-sub');
  dom.toasts = $('toasts'); dom.prompt = $('prompt'); dom.promptText = $('prompt-text'); dom.promptExtra = $('prompt-extra');
  dom.lookTip = $('look-tip'); dom.lookTipText = $('look-tip-text');
  dom.weatherDock = $('weather-dock');
  dom.zenUi = $('zen-ui'); dom.zenCaption = $('zen-caption'); dom.zenIndex = $('zen-index');
  dom.zenTitle = $('zen-title'); dom.zenSub = $('zen-sub'); dom.zenReturn = $('zen-return');
  dom.photoFilterName = $('photo-filter-name'); dom.photoDots = $('photo-dots'); dom.photoSaved = $('photo-saved');
  dom.photoBottom = $('photo-bottom');
  dom.flash = $('flash'); dom.touchInteract = $('touch-interact');
  dom.helpPanel = $('help-panel'); dom.helpClose = $('help-close');
  dom.mapPanel = $('map-panel'); dom.mapClose = $('map-close'); dom.mapBackdrop = $('map-backdrop');
  dom.mapWhere = $('map-where'); dom.mapTowns = $('map-towns'); dom.btnMap = $('btn-map');
  dom.hoverTip = $('hover-tip'); dom.audioTip = $('audio-tip'); dom.btnAudio = $('btn-audio');
  dom.fatal = $('fatal'); dom.fatalMsg = $('fatal-msg');
}

const WX_ICONS = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></svg>',
  sunset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 15a5.5 5.5 0 0 1 11 0z" fill="currentColor" stroke="none"/><path d="M3 15.2h18M6.2 19h11.6M12 3.6V6.4M4.7 7.6l2 2M19.3 7.6l-2 2"/></svg>',
  twilight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15.6 4.2a7.2 7.2 0 1 0 4.2 12.6A8.2 8.2 0 0 1 15.6 4.2z" fill="currentColor" stroke="none"/><path d="M4 19.5h16"/><circle cx="18.2" cy="5.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M19.3 14.3A8.1 8.1 0 0 1 9.7 4.7a8.4 8.4 0 1 0 9.6 9.6z" fill="currentColor" stroke="none"/><path d="M17.4 3.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/></svg>',
  sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 16a5 5 0 0 1 10 0z" fill="currentColor" stroke="none"/><path d="M3 16.2h18M5.4 19.6h13.2M12 4.2V7M5.6 7.4l1.9 1.9M18.4 7.4l-1.9 1.9"/></svg>',
  petals: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c2.2 2.6 2.2 5.6 0 7.8C9.8 8.6 9.8 5.6 12 3z"/><path d="M12 3c2.2 2.6 2.2 5.6 0 7.8C9.8 8.6 9.8 5.6 12 3z" transform="rotate(72 12 12)"/><path d="M12 3c2.2 2.6 2.2 5.6 0 7.8C9.8 8.6 9.8 5.6 12 3z" transform="rotate(144 12 12)"/><path d="M12 3c2.2 2.6 2.2 5.6 0 7.8C9.8 8.6 9.8 5.6 12 3z" transform="rotate(216 12 12)"/><path d="M12 3c2.2 2.6 2.2 5.6 0 7.8C9.8 8.6 9.8 5.6 12 3z" transform="rotate(288 12 12)"/></svg>'
};

const TOAST_ICONS = {
  gold: '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.2 5.2 5.6.5-4.2 3.7 1.3 5.5L12 14.9l-4.9 2.8 1.3-5.5-4.2-3.7 5.6-.5z" fill="currentColor"/></svg>',
  blue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8.4c2.9-2 5.4-2 8 0s5.1 2 8 0M4 12.4c2.9-2 5.4-2 8 0s5.1 2 8 0M4 16.4c2.9-2 5.4-2 8 0s5.1 2 8 0"/></svg>',
  pink: '<svg viewBox="-12 -12 24 24"><g fill="currentColor"><path d="M0,-2 C-4,-6 -5,-9 -1.5,-11 L0,-9.5 L1.5,-11 C5,-9 4,-6 0,-2Z"/><path d="M0,-2 C-4,-6 -5,-9 -1.5,-11 L0,-9.5 L1.5,-11 C5,-9 4,-6 0,-2Z" transform="rotate(72)"/><path d="M0,-2 C-4,-6 -5,-9 -1.5,-11 L0,-9.5 L1.5,-11 C5,-9 4,-6 0,-2Z" transform="rotate(144)"/><path d="M0,-2 C-4,-6 -5,-9 -1.5,-11 L0,-9.5 L1.5,-11 C5,-9 4,-6 0,-2Z" transform="rotate(216)"/><path d="M0,-2 C-4,-6 -5,-9 -1.5,-11 L0,-9.5 L1.5,-11 C5,-9 4,-6 0,-2Z" transform="rotate(288)"/></g></svg>'
};

function initUI() {
  initWeatherDock();
  initPhotoUI();
  initZenDom();
  if (typeof initMapUi === 'function') initMapUi();

  bindClick('btn-map', () => toggleMap());
  bindClick('btn-photo', () => enterPhoto());
  bindClick('btn-zen', () => enterZen(false));
  bindClick('btn-hide', () => toggleUiHidden());
  bindClick('btn-help', () => toggleHelp());
  bindClick('btn-book', () => { if (typeof toggleBook === 'function') toggleBook(); });
  if (dom.btnAudio) dom.btnAudio.addEventListener('click', e => { e.preventDefault(); toggleAudio(); dom.btnAudio.blur(); });
  if (dom.helpClose) dom.helpClose.addEventListener('click', () => closeHelp());
  if (dom.mapClose) dom.mapClose.addEventListener('click', () => { closeMap(); try { dom.mapClose.blur(); } catch (err) { } });
  if (dom.mapBackdrop) dom.mapBackdrop.addEventListener('click', () => closeMap());
  if (dom.photoPrev) dom.photoPrev.addEventListener('click', () => { cyclePhotoFilter(-1); dom.photoPrev.blur(); });
  if (dom.photoNext) dom.photoNext.addEventListener('click', () => { cyclePhotoFilter(1); dom.photoNext.blur(); });
  if (dom.photoShoot) dom.photoShoot.addEventListener('click', () => { takePhoto(); dom.photoShoot.blur(); });
  if (dom.photoExit) dom.photoExit.addEventListener('click', () => { exitPhoto(false); dom.photoExit.blur(); });
  if (dom.touchInteract) {
    dom.touchInteract.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      ensureAudio(); noteActivity();
      if (gameMode === 'play' && !(typeof sleepState !== 'undefined' && sleepState.active)) { const it = nearestInteractable(); if (it) triggerInteract(it); }
    });
  }
  // 提示条右侧的附加操作（躺下时的「睡到清晨」）也可点按
  if (dom.promptExtra) {
    dom.promptExtra.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (gameMode !== 'play' || player.sitting == null || player.sitting.kind !== 'bed') return;
      const actEl = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      const act = actEl ? actEl.getAttribute('data-act') : '';
      if (act === 'sleep' && typeof bedSleepKey === 'function') bedSleepKey();
    });
  }

  // 氛围切换回调（由 setAtmosphere 调用）
  atmoChangeCallback = (key, instant) => {
    updateWeatherButtons(key);
    updateDayNightChip();
    if (gameMode === 'play' && bootDone) flashChapter(key);
  };
  // 现实时间胶囊（天气坞最左）：显示当前设备时间与昼夜时段
  dayNightUiCallback = updateDayNightChip;

  // 触屏检测
  if (isCoarse()) document.body.classList.add('touch');
  initJoystick();
  bindGlobalEvents();
  updateWeatherButtons(atmoKey || 'afternoon');
  updatePrompt(true);
}

function bindClick(id, fn) {
  const el = $(id); if (!el) return;
  el.addEventListener('click', e => {
    e.preventDefault();
    ensureAudio(); noteActivity();
    fn(e);
    try { el.blur(); } catch (err) { }
  });
}

function initWeatherDock() {
  const dock = dom.weatherDock; if (!dock) return;
  dock.innerHTML = '';
  // 现实时间胶囊：显示设备时间与昼夜时段；手动切换氛围后显示「手动」，点击可恢复实时昼夜
  const chip = document.createElement('button');
  chip.type = 'button'; chip.id = 'daynight-chip'; chip.className = 'weather-btn weather-clock';
  chip.addEventListener('click', () => {
    ensureAudio(); noteActivity();
    if (typeof dayNightClearManual === 'function' && dayNightManual) {
      dayNightClearManual(); audioClick(true);
      if (typeof showToast === 'function' && typeof dayNightNow === 'function') {
        const info = dayNightNow();
        showToast('昼夜已恢复实时', '现在是 ' + info.text + ' · ' + info.periodName + '。樱庭的晨昏随你的设备时间流转：8:00 清晨，20:00 入夜。', 'blue');
      }
    } else if (atmoKey) { flashChapter(atmoKey); }
  });
  dock.appendChild(chip);
  ATMOS_ORDER.forEach((key, i) => {
    const p = ATMOS_PRESETS[key]; if (!p) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'weather-btn'; b.dataset.key = key;
    b.title = p.label + ' · ' + p.en + ' (' + (i + 1) + ')';
    b.innerHTML = (WX_ICONS[p.icon] || WX_ICONS.sun) + '<span>' + p.label + '</span>';
    b.addEventListener('click', () => {
      ensureAudio(); noteActivity(); audioClick(true);
      if (key === atmoKey) { flashChapter(key); return; }
      if (typeof dayNightSetManual === 'function') dayNightSetManual(key);
      else setAtmosphere(key);
    });
    dock.appendChild(b);
  });
  updateDayNightChip();
  // 天气（晴 / 雨 / 雪）与季节（春 / 夏 / 秋 / 冬）切换
  const wb = document.createElement('button');
  wb.type = 'button'; wb.id = 'weather-toggle'; wb.className = 'weather-btn weather-extra';
  wb.innerHTML = '<span>天气 · 晴</span>';
  wb.addEventListener('click', () => { ensureAudio(); noteActivity(); if (typeof cycleWeather === 'function') cycleWeather(); });
  dock.appendChild(wb);
  const sb = document.createElement('button');
  sb.type = 'button'; sb.id = 'season-chip'; sb.className = 'weather-btn weather-extra';
  sb.innerHTML = '<span>季节 · 春</span>';
  sb.addEventListener('click', () => { ensureAudio(); noteActivity(); if (typeof cycleSeason === 'function') cycleSeason(); });
  dock.appendChild(sb);
  if (typeof updateWeatherUi === 'function') updateWeatherUi();
  if (typeof updateSeasonUi === 'function') updateSeasonUi();
}
function updateWeatherButtons(key) {
  const dock = dom.weatherDock; if (!dock) return;
  const list = dock.querySelectorAll('.weather-btn[data-key]');
  for (const b of list) b.classList.toggle('active', b.dataset.key === key);
}
function updateDayNightChip(info) {
  const chip = document.getElementById('daynight-chip'); if (!chip) return;
  const inf = info || (typeof dayNightNow === 'function' ? dayNightNow() : null); if (!inf) return;
  const p = ATMOS_PRESETS[inf.manual || inf.key] || ATMOS_PRESETS[inf.key] || ATMOS_PRESETS.afternoon;
  const manual = !!inf.manual;
  chip.classList.toggle('manual', manual);
  chip.innerHTML = (WX_ICONS[p.icon] || WX_ICONS.sun) + '<span>' + inf.text + ' · ' + (manual ? '手动' : inf.periodName) + '</span>';
  chip.title = manual
    ? '手动氛围：' + p.label + '（点击恢复随现实时间变化；当前 ' + inf.text + ' · ' + inf.periodName + '）'
    : '现实时间 ' + inf.text + ' · ' + inf.periodName + '（' + p.label + '）· 点击重播题字';
}

function initPhotoUI() {
  dom.photoPrev = $('photo-prev'); dom.photoNext = $('photo-next');
  dom.photoShoot = $('photo-shoot'); dom.photoExit = $('photo-exit');
  if (dom.photoDots) {
    dom.photoDots.innerHTML = '';
    PHOTO_FILTERS.forEach(() => { const d = document.createElement('i'); dom.photoDots.appendChild(d); });
  }
  updatePhotoFilterUI();
}
function updatePhotoFilterUI() {
  const idx = (gradeState && gradeState.filter) || 0;
  const f = PHOTO_FILTERS[idx] || PHOTO_FILTERS[0];
  if (dom.photoFilterName) dom.photoFilterName.textContent = f.name + ' · ' + f.en;
  if (dom.photoDots) {
    const kids = dom.photoDots.children;
    for (let i = 0; i < kids.length; i++) kids[i].classList.toggle('on', i === idx);
  }
}
// 供 08_post 的 setPhotoFilter 调用
function onPhotoFilterChanged(f, idx) {
  updatePhotoFilterUI();
  if (bloomPass && atmo && f) bloomPass.strength = atmo.bloom * f.bloom;
}

function initZenDom() {
  const host = dom.zenUi; if (!host) return;
  const fade = document.createElement('div');
  fade.id = 'zen-fade';
  fade.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#161124 0%,#090711 100%);opacity:0;transition:opacity .6s ease;pointer-events:none;z-index:2';
  host.insertBefore(fade, host.firstChild);
  zen.fadeEl = fade;
  [dom.zenCaption, dom.zenUi.querySelector('.zen-brand'), dom.zenReturn].forEach(el => { if (el) el.style.zIndex = '4'; });
  host.querySelectorAll('.zen-bar').forEach(el => { el.style.zIndex = '5'; });
}

// =====================================================================
//  提示消息 / 章节题字 / 隐藏界面 / 帮助
// =====================================================================
function showToast(title, body, tone) {
  const host = dom.toasts; if (!host) return;
  const t = (tone === 'gold' || tone === 'blue' || tone === 'pink') ? tone : 'pink';
  const el = document.createElement('div');
  el.className = 'toast ' + t;
  const ico = document.createElement('span'); ico.className = 'toast-ico'; ico.innerHTML = TOAST_ICONS[t];
  const tx = document.createElement('div'); tx.className = 'toast-text';
  const b = document.createElement('b'); b.textContent = title || '';
  tx.appendChild(b);
  if (body) { const s = document.createElement('span'); s.textContent = body; tx.appendChild(s); }
  el.appendChild(ico); el.appendChild(tx);
  while (host.children.length >= 3) host.removeChild(host.firstChild);
  host.appendChild(el);
  setTimeout(() => { el.classList.add('out'); }, 4300);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
}

function flashChapter(key) {
  const p = ATMOS_PRESETS[key]; if (!p || !dom.chapter) return;
  dom.chapterKicker.textContent = p.chapter || '';
  dom.chapterTitle.textContent = p.chapterTitle || p.label || '';
  dom.chapterSub.textContent = p.chapterSub || '';
  dom.chapter.classList.remove('show');
  void dom.chapter.offsetWidth;
  dom.chapter.classList.add('show');
}

function toggleUiHidden() {
  ui.uiHidden = !ui.uiHidden;
  if (ui.uiHidden) lookRelease();
  document.body.classList.toggle('ui-hidden', ui.uiHidden);
  hideHover();
  if (ui.uiHidden) { closeHelp(); if (typeof closeMap === 'function') closeMap(); }
  if (typeof lookSetUi === 'function') lookSetUi();
}
function togglePhotoHud() {
  document.body.classList.toggle('photo-hud-hidden');
  audioClick(true);
}
function openHelp() {
  if (gameMode !== 'play') return;
  if (ui.mapOpen && typeof closeMap === 'function') closeMap();
  lookRelease();
  ui.helpOpen = true;
  if (dom.helpPanel) dom.helpPanel.classList.add('open');
  if (typeof lookSetUi === 'function') lookSetUi();
}
function closeHelp() {
  ui.helpOpen = false;
  if (dom.helpPanel) dom.helpPanel.classList.remove('open');
  if (typeof lookSetUi === 'function') lookSetUi();
}
function toggleHelp() { if (ui.helpOpen) closeHelp(); else openHelp(); }

// =====================================================================
//  声音开关与首次手势唤醒
// =====================================================================
function ensureAudio() {
  if (!ui.audioStarted) {
    ui.audioStarted = true;
    try { audioInit(); } catch (err) { console.warn('audioInit failed', err); }
    setTimeout(() => { if (dom.audioTip) dom.audioTip.classList.add('gone'); }, 1200);
    if (dom.btnAudio) dom.btnAudio.classList.toggle('muted', !audioState.enabled);
  } else if (audioState.ctx && audioState.enabled && audioState.ctx.state === 'suspended') {
    try { audioState.ctx.resume().catch(() => { }); } catch (err) { }
  }
}
function toggleAudio() {
  ensureAudio();
  const next = !audioState.enabled;
  audioSetEnabled(next);
  if (dom.btnAudio) dom.btnAudio.classList.toggle('muted', !next);
  if (next) audioClick(true);
}

// =====================================================================
//  收集与奖励
// =====================================================================
const PETAL_RANKS = [
  { min: 0, name: '花见' }, { min: 8, name: '花宿' }, { min: 20, name: '花匠' },
  { min: 38, name: '花守' }, { min: 60, name: '花仙' }, { min: 90, name: '樱之庭主' }
];
let petalTotal = 0;
let petalRankIdx = 0;
let petalSfxStep = 0;
let sigilFound = 0;
let sigilFinaleDone = false;

function addPetals(n) {
  const add = Math.max(0, Math.round(n || 0));
  if (!add) return;
  petalTotal += add;
  if (dom.petalCount) {
    dom.petalCount.textContent = String(petalTotal);
    dom.petalCount.classList.remove('bump');
    void dom.petalCount.offsetWidth;
    dom.petalCount.classList.add('bump');
  }
  let idx = 0;
  for (let i = 0; i < PETAL_RANKS.length; i++) if (petalTotal >= PETAL_RANKS[i].min) idx = i;
  if (idx > petalRankIdx) {
    petalRankIdx = idx;
    if (dom.petalRank) dom.petalRank.textContent = PETAL_RANKS[idx].name;
    audioRankUp();
    showToast('花境提升 · ' + PETAL_RANKS[idx].name, '已拾得花瓣 ' + petalTotal + ' 枚，春风为你多停留了一刻。', 'gold');
    burstSparkles(player.x, player.y + 1.25, player.z, 16, { speed: 2.2, up: 1.1, life: 1.4, size: 1.6, color: '#ffe6b0', ring: true, spread: 0.5 });
    const fa = player.yaw;
    for (let k = 0; k < 6; k++) {
      const a = fa + (k - 2.5) * 0.5;
      petalBurst(player.x - Math.sin(a) * 1.6, player.y + 0.2, player.z - Math.cos(a) * 1.6, 2, 0.85);
    }
  }
}

function onPetalCollected(count, x, y, z) {
  const n = Math.max(1, count || 1);
  addPetals(n);
  petalSfxStep++;
  audioCollect(petalSfxStep + petalTotal);
  if (x !== undefined && typeof burstSparkles === 'function') {
    burstSparkles(x, y, z, 5, { speed: 0.95, up: 0.55, life: 0.75, size: 1.15, color: '#ffd9e3', spread: 0.4, gravity: -0.1, drag: 1.5 });
  }
}

function collectSigilReward(it) {
  const def = (it && it.sigil && it.sigil.def) || (it && it.def) || { name: '印记', color: '#ffe0c0', halo: '#ffd08c', lore: '', x: player.x, y: player.y + 1.3, z: player.z };
  const idx = (it && it.sigil && it.sigil.idx) || 0;
  if (it && !it._counted) {
    it._counted = true;
    sigilFound++;
    if (dom.sigilCount) dom.sigilCount.textContent = String(sigilFound);
    if (dom.sigilDots) {
      const dots = dom.sigilDots.children;
      const d = dots[idx];
      if (d) { d.classList.remove('pop'); void d.offsetWidth; d.classList.add('on', 'pop'); }
    }
  }
  const sx = def.x !== undefined ? def.x : it.x, sy = def.y !== undefined ? def.y : it.y, sz = def.z !== undefined ? def.z : it.z;
  audioSigil(idx);
  boostBirds(9);
  addPetals(4);
  burstSparkles(sx, sy, sz, 14, { speed: 2.3, up: 1.15, life: 1.35, size: 1.4, color: def.halo, spread: 1.15 });
  burstSparkles(sx, sy, sz, 11, { speed: 3.0, up: 0.45, life: 1.2, size: 1.3, color: def.color, ring: true, spread: 1.3 });
  petalBurst(sx, sy - 0.25, sz, 9, 1.05);
  showToast('获得印记 · ' + def.name, def.lore || '一枚樱之印记落入掌心。', 'gold');
  if (sigilFound >= 5 && !sigilFinaleDone) {
    sigilFinaleDone = true;
    setTimeout(triggerSigilFinale, 1500);
  }
}

function triggerSigilFinale() {
  showToast('五印齐聚 · 樱之庭主', '五枚印记在风中共鸣，整座庭院的樱花都为你盛放。', 'gold');
  audioRankUp();
  addPetals(8);
  for (let w = 0; w < 7; w++) {
    setTimeout(() => {
      const a = Math.random() * TAU, r = 1.2 + Math.random() * 4.5;
      const px = player.x + Math.cos(a) * r, pz = player.z + Math.sin(a) * r;
      petalBurst(px, player.y + 0.7 + Math.random() * 1.6, pz, 14, 1.25);
      burstSparkles(player.x + Math.cos(a) * (r * 0.6), player.y + 1.3 + Math.random(), player.z + Math.sin(a) * (r * 0.6), 8,
        { speed: 2.2, up: 1.0, life: 1.4, size: 1.55, color: w % 2 ? '#ffe5b4' : '#ffd0dc', spread: 0.7 });
    }, w * 360);
  }
}

// =====================================================================
//  互动：提示 / 触发 / 射线拾取
// =====================================================================
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const _aimDir = new THREE.Vector3();

// 准星（屏幕中心）射线拾取：返回准星正对的可交互物（穿过 hitTargets 网格，含抽屉柜体代理盒）
// 带短暂缓存：镜头不动时每 45ms 才重新求交，避免每帧遍历全部网格；镜头一转立即重算
const _aimPick = { t: -1e9, it: null, cx: 0, cy: 0, cz: 0, dx: 0, dy: 0, dz: 0 };
function pickCenterInteractable() {
  if (!camera || !hitTargets.length) return null;
  camera.getWorldDirection(_aimDir);
  const now = performance.now();
  const cp = camera.position;
  if (now - _aimPick.t < 45 &&
      Math.abs(cp.x - _aimPick.cx) + Math.abs(cp.y - _aimPick.cy) + Math.abs(cp.z - _aimPick.cz) < 0.002 &&
      Math.abs(_aimDir.x - _aimPick.dx) + Math.abs(_aimDir.y - _aimPick.dy) + Math.abs(_aimDir.z - _aimPick.dz) < 0.002) {
    return _aimPick.it;
  }
  _aimPick.t = now; _aimPick.cx = cp.x; _aimPick.cy = cp.y; _aimPick.cz = cp.z;
  _aimPick.dx = _aimDir.x; _aimPick.dy = _aimDir.y; _aimPick.dz = _aimDir.z;
  ndc.set(0, 0);
  raycaster.setFromCamera(ndc, camera);
  raycaster.far = 140;
  const hits = raycaster.intersectObjects(hitTargets, true);
  let found = null;
  for (let h = 0; h < hits.length; h++) {
    let o = hits[h].object, it = null;
    while (o) { if (o.userData && o.userData.interactable) { it = o.userData.interactable; break; } o = o.parent; }
    if (!it) continue;
    if (it.kind === 'sigil') {
      const s = it.sigil;
      if (it.collected || (s && s.collected) || (s && s.group && s.group.visible === false)) continue;
    }
    found = it;
    break;
  }
  _aimPick.it = found;
  return found;
}

function nearestInteractable() {
  // 乘船游宫途中不显示交互提示（E 由船程接管）
  if (typeof rideState !== 'undefined' && rideState.active) return null;
  const aboard = typeof trainRideActive === 'function' && trainRideActive();
  const trainKind = (o) => typeof trainIsKind === 'function' && trainIsKind(o);
  // 车门在站台（上车）与车上（下车）都可用；长椅 / 驾驶台只在车上可用；其余交互点只在车外可用
  const usable = (o) => {
    if (!trainKind(o)) return !aboard;
    if (o.kind === 'train-door') return true;
    return aboard;
  };
  // 入座时：E 固定用于起身（离开当前木椅 / 茶席）
  if (player.sitting) {
    const s = player.sitting;
    const seatIt = s.kind === 'bench' ? (s.bench && s.bench.it)
      : (s.kind === 'picnic' ? (s.picnic && s.picnic.it)
        : (s.kind === 'bed' ? (s.bed && s.bed.it) : null));
    if (seatIt && (seatIt.cool || 0) <= 0.02) return seatIt;
    return null;
  }
  const coarse = isCoarse();
  // 桌面端：准星正对的可交互物优先。瞄准抽屉就是抽屉，不再被旁边半径更大的木椅 / 沙发抢走；
  // 准星明确对着某件东西但够不着 / 冷却中 / 已收集时不出提示，避免又错选成旁边的物件
  if (!coarse && gameMode === 'play') {
    const aimed = pickCenterInteractable();
    if (aimed) {
      if (aimed.enabled === false) return null;
      if (usable(aimed)) {
        const dx = aimed.x - player.x, dz = aimed.z - player.z;
        const lim = (aimed.r || 2.2) + 2.2;
        if (dx * dx + dz * dz <= lim * lim) {
          const rr = aimed.r || 2.2;
          const dy = aimed.y - (player.y + 1.15);
          let ok = (aimed.cool || 0) <= 0.02 && dx * dx + dz * dz <= rr * rr && Math.abs(dy) <= 3.4;
          if (ok && aimed.kind === 'sigil') {
            const s = aimed.sigil;
            ok = !!(s && !s.collected && !aimed.collected && !aimed._counted && !(s.group && s.group.visible === false));
          }
          return ok ? aimed : null;
        }
      } else if (!aboard && !trainKind(aimed)) {
        return null;
      }
      // 在车厢里时准星可能落在车外的东西上：忽略它，继续用就近搜索找车门 / 长椅 / 驾驶台
    }
  }
  let best = null, bestScore = 1e9;
  for (let i = 0; i < interactables.length; i++) {
    const it = interactables[i];
    if (!it || (it.cool || 0) > 0.02) continue;
    if (it.enabled === false) continue;                 // 动态关闭的交互点（如未开门时的车门）
    if (!usable(it)) continue;                          // 车内的驾驶台 / 长椅只在车上可用；车外的东西在车上不可用
    if (it.kind === 'stall' && !(it.stall && it.stall.st && it.stall.st.open)) continue; // 收摊的屋台不可交互
    if (it.kind === 'sigil') {
      const s = it.sigil;
      if (!s || s.collected || it.collected || it._counted) continue;
      if (s.group && s.group.visible === false) continue;
    }
    const dx = it.x - player.x, dz = it.z - player.z;
    const dy = it.y - (player.y + 1.15);
    const rr = it.r || 2.2;
    const dh2 = dx * dx + dz * dz;
    if (dh2 > rr * rr) continue;
    if (Math.abs(dy) > 3.4) continue;
    const score = Math.sqrt(dh2) - rr * 0.35 + Math.abs(dy) * 0.15;
    if (score < bestScore) { bestScore = score; best = it; }
  }
  return best;
}

function updatePrompt(force) {
  let near = null;
  if (gameMode === 'play' && bootDone && !ui.modalOpen && !ui.mapOpen) near = nearestInteractable();
  const show = !!near;
  if (near) {
    let label = near.label || '互动';
    if (near.kind === 'tower' && typeof towerPromptLabel === 'function') label = towerPromptLabel(near);
    if (player.sitting) {
      const s = player.sitting;
      if (s.kind === 'bench' && near.bench === s.bench) label = '起身 · 离开' + (s.bench.standLabel || (s.bench.label && s.bench.label.indexOf('被炉') >= 0 ? '被炉' : '木椅'));
      else if (s.kind === 'picnic' && near.picnic === s.picnic) label = '起身 · 离开茶席';
      else if (s.kind === 'bed' && near.bed === s.bed) label = '起身 · 下床';
    }
    const pid = near.id + '|' + label + '|' + (player.sitting ? '1' : '0');
    if (force || !ui.promptShown || ui._promptId !== pid) {
      if (dom.promptText) dom.promptText.textContent = label;
      ui._promptId = pid;
    }
  } else if (ui.promptShown || force) {
    ui._promptId = '';
  }
  const extraShow = !!(show && player.sitting);
  if (dom.promptExtra) {
    dom.promptExtra.classList.toggle('show', extraShow);
    const s = player.sitting;
    let html = '<span class="pe-item"><kbd>Space</kbd>起身</span>';
    if (s && s.kind === 'bed') {
      html += '<span class="pe-item" data-act="sleep"><kbd>R</kbd>睡到清晨</span>';
    }
    if (ui._promptExtraId !== html) { ui._promptExtraId = html; dom.promptExtra.innerHTML = html; }
  }
  if (dom.prompt) dom.prompt.classList.toggle('show', show);
  if (dom.touchInteract) dom.touchInteract.classList.toggle('dim', !show);
  ui.promptShown = show;
  return near;
}

function triggerInteract(it) {
  if (!it || typeof it.use !== 'function') return false;
  if ((it.cool || 0) > 0) return false;
  if (it.kind === 'sigil') {
    const s = it.sigil;
    if (it.collected || (s && s.collected)) return false;
  }
  try { it.use(it); } catch (err) { console.warn('interact failed', it.id, err); }
  ui._promptId = '';
  updatePrompt(true);
  return true;
}

function pickAt(clientX, clientY) {
  if (!camera || !hitTargets.length) return null;
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return null;
  ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  raycaster.far = 140;
  const hits = raycaster.intersectObjects(hitTargets, true);
  if (!hits.length) return null;
  for (let h = 0; h < hits.length; h++) {
    let o = hits[h].object, it = null;
    while (o) { if (o.userData && o.userData.interactable) { it = o.userData.interactable; break; } o = o.parent; }
    if (!it) continue;
    if (it.kind === 'sigil') {
      const s = it.sigil;
      if (it.collected || (s && s.collected) || (s && s.group && s.group.visible === false)) continue;
    }
    if (gameMode === 'play') {
      const dx = it.x - player.x, dz = it.z - player.z;
      const lim = (it.r || 2.2) + 2.2;
      if (dx * dx + dz * dz > lim * lim) return null; // 最近的命中点离得太远
    }
    return it;
  }
  return null;
}

function showHover(label, x, y) {
  if (!dom.hoverTip) return;
  dom.hoverTip.textContent = label;
  dom.hoverTip.style.left = x + 'px';
  dom.hoverTip.style.top = y + 'px';
  dom.hoverTip.classList.add('show');
  if (renderer) renderer.domElement.classList.add('pointing');
}
function hideHover() {
  if (dom.hoverTip) dom.hoverTip.classList.remove('show');
  if (renderer) renderer.domElement.classList.remove('pointing');
}

// =====================================================================
//  摄影模式
// =====================================================================
function enterPhoto() {
  if (gameMode === 'photo' || !bootDone) return;
  if (gameMode === 'zen') exitZen(true);
  if (typeof rideState !== 'undefined' && rideState.active && typeof endBoatRide === 'function') endBoatRide(true);
  if (player.sitting) standUpPlayer(true);
  lookRelease();
  closeHelp(); hideHover();
  gameMode = 'photo';
  photo.x = player.x; photo.y = player.y + player.eyeH; photo.z = player.z;
  photo.yaw = player.yaw; photo.pitch = player.pitch;
  photo.fov = clamp(player.fov, 35, 62); photo.fovTarget = photo.fov;
  document.body.classList.remove('ui-hidden', 'photo-hud-hidden');
  ui.uiHidden = false;
  document.body.classList.add('photo-mode');
  clearKeys(); joyReset();
  setPhotoFilter(photoFilterChoice || 0);
  lookSetUi();
  audioClick(true);
}
function exitPhoto(silent) {
  if (gameMode !== 'photo') return;
  gameMode = 'play';
  document.body.classList.remove('photo-mode', 'photo-hud-hidden');
  setPhotoFilter(0);
  photo.fovTarget = clamp(player.fovTarget || 55, 35, 62);
  player.fov = photo.fovTarget; player.fovTarget = photo.fovTarget;
  if (camera) {
    camera.fov = player.fov; camera.updateProjectionMatrix();
    camera.position.set(player.x, player.y + player.eyeH, player.z);
    camera.rotation.set(player.pitch, player.yaw, 0);
  }
  idle.t = 0;
  clearKeys(); joyReset();
  lookSetUi();
  if (!silent) audioClick(false);
}
function cyclePhotoFilter(dir) {
  if (gameMode !== 'photo') return;
  const n = PHOTO_FILTERS.length;
  photoFilterChoice = ((photoFilterChoice + dir) % n + n) % n;
  setPhotoFilter(photoFilterChoice);
  audioClick(dir > 0);
}
function takePhoto() {
  if (gameMode !== 'photo') return;
  if (dom.flash) {
    dom.flash.classList.remove('go'); void dom.flash.offsetWidth; dom.flash.classList.add('go');
  }
  audioShutter();
  const name = capturePhoto();
  if (typeof onPhotoTaken === 'function') onPhotoTaken();
  if (dom.photoSaved) {
    dom.photoSaved.textContent = name ? '已保存 · ' + name : '保存失败，请重试';
    dom.photoSaved.classList.remove('show'); void dom.photoSaved.offsetWidth; dom.photoSaved.classList.add('show');
    if (photoSavedTimer) clearTimeout(photoSavedTimer);
    photoSavedTimer = setTimeout(() => { if (dom.photoSaved) dom.photoSaved.classList.remove('show'); }, 2400);
  }
}

function updatePhoto(dt) {
  let right = 0, fwd = 0, up = 0;
  if (keys.KeyW || keys.ArrowUp) fwd += 1;
  if (keys.KeyS || keys.ArrowDown) fwd -= 1;
  if (keys.KeyD || keys.ArrowRight) right += 1;
  if (keys.KeyA || keys.ArrowLeft) right -= 1;
  if (keys.KeyE || keys.Space) up += 1;
  if (keys.KeyQ || keys.ControlLeft) up -= 1;
  const boost = (keys.ShiftLeft || keys.ShiftRight) ? 2.1 : 1;
  const sy = Math.sin(photo.yaw), cy = Math.cos(photo.yaw);
  let mx = (-sy) * fwd + cy * right;
  let mz = (-cy) * fwd + (-sy) * right;
  const ml = Math.hypot(mx, mz);
  if (ml > 1) { mx /= ml; mz /= ml; }
  const sp = 5.4 * boost;
  photo.x += mx * sp * dt; photo.z += mz * sp * dt;
  photo.y += up * sp * 0.78 * dt;

  // 取景范围：樱花村及村外一圈山野
  const px0 = -84, px1 = 84, pz0 = -104, pz1 = 82;
  photo.x = clamp(photo.x, px0, px1);
  photo.z = clamp(photo.z, pz0, pz1);
  photo.y = clamp(photo.y, 0.3, 95);
  const minY = Math.max(WATER_Y + 0.28, terrainHeight(photo.x, photo.z) + 0.42);
  if (photo.y < minY) photo.y = minY;
  photo.fov = damp(photo.fov, photo.fovTarget, 8, dt);
  camera.position.set(photo.x, photo.y, photo.z);
  camera.rotation.set(photo.pitch, photo.yaw, 0);
  if (Math.abs(camera.fov - photo.fov) > 0.01) { camera.fov = photo.fov; camera.updateProjectionMatrix(); }
}

// =====================================================================
//  静心模式
// =====================================================================
// 静心镜头：世界只保留樱花村，固定为樱花村五幕
function zenTownKey() {
  return 'sakura';
}

function enterZen(auto) {
  if (gameMode === 'zen' || !bootDone) return;
  if (typeof rideState !== 'undefined' && rideState.active && typeof endBoatRide === 'function') endBoatRide(true);
  if (player.sitting) standUpPlayer(true);
  lookRelease();
  closeHelp(); hideHover();
  zen.savedAtmo = atmoKey;
  zen.town = zenTownKey();
  zen.shots = ZEN_SETS[zen.town] || ZEN_SHOTS;
  gameMode = 'zen';
  document.body.classList.remove('ui-hidden', 'photo-hud-hidden');
  ui.uiHidden = false;
  document.body.classList.add('zen-mode');
  if (dom.prompt) dom.prompt.classList.remove('show');
  ui.promptShown = false;
  clearKeys(); joyReset();
  zen.idx = 0; zen.t = 0; zen.fading = false;
  prepZenShot(0, false);
  if (zen.fadeEl) {
    zen.fadeEl.style.transition = 'none';
    zen.fadeEl.style.opacity = '1';
    void zen.fadeEl.offsetWidth;
    zen.fadeEl.style.transition = 'opacity 1.05s ease';
    zen.fadeEl.style.opacity = '0';
  }
  if (dom.zenCaption) dom.zenCaption.classList.add('show');
  lookSetUi();
  if (!auto) audioClick(true);
}
function exitZen(silent) {
  if (gameMode !== 'zen') return;
  const restore = zen.savedAtmo;
  zen.savedAtmo = null;
  // 先在静心状态下恢复氛围，避免触发章节题字
  if (restore && ATMOS_PRESETS[restore] && atmoKey !== restore) setAtmosphere(restore);
  gameMode = 'play';
  document.body.classList.remove('zen-mode');
  if (dom.zenCaption) dom.zenCaption.classList.remove('show');
  if (zen.fadeEl) { zen.fadeEl.style.transition = 'opacity .35s ease'; zen.fadeEl.style.opacity = '0'; }
  if (camera) {
    camera.fov = clamp(player.fovTarget || 55, 35, 62);
    player.fov = camera.fov; player.fovTarget = camera.fov;
    camera.updateProjectionMatrix();
    camera.position.set(player.x, player.y + player.eyeH, player.z);
    camera.rotation.set(player.pitch, player.yaw, 0);
  }
  idle.t = 0; idle.cooldown = 12;
  clearKeys(); joyReset();
  lookSetUi();
  if (!silent) audioClick(false);
}
function prepZenShot(idx, animateCaption) {
  const list = zen.shots || ZEN_SHOTS;
  const s = list[idx]; if (!s) return;
  zen.idx = idx; zen.t = 0; zen.fading = false;
  if (dom.zenCaption) dom.zenCaption.classList.remove('show');
  if (dom.zenIndex) dom.zenIndex.textContent = s.idx;
  if (dom.zenTitle) dom.zenTitle.textContent = s.title;
  if (dom.zenSub) dom.zenSub.textContent = s.sub;
  if (animateCaption !== false) {
    setTimeout(() => { if (gameMode === 'zen' && zen.idx === idx && dom.zenCaption) dom.zenCaption.classList.add('show'); }, 380);
  }
  if (s.atmo && ATMOS_PRESETS[s.atmo] && atmoKey !== s.atmo) setAtmosphere(s.atmo);
  if (camera && s.fov && Math.abs(camera.fov - s.fov) > 0.01) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
}
function evalZenShot(s, k, time) {
  const e = easeSine(clamp(k, 0, 1)), u = 1 - e;
  const sx = Math.sin(time * 0.31 + zen.idx * 1.3) * 0.16;
  const sy = Math.sin(time * 0.24 + zen.idx * 0.7) * 0.07;
  camera.position.set(
    u * u * s.p0[0] + 2 * u * e * s.c[0] + e * e * s.p1[0] + sx,
    u * u * s.p0[1] + 2 * u * e * s.c[1] + e * e * s.p1[1] + sy,
    u * u * s.p0[2] + 2 * u * e * s.c[2] + e * e * s.p1[2]
  );
  _lookTmp.set(lerp(s.t0[0], s.t1[0], e), lerp(s.t0[1], s.t1[1], e), lerp(s.t0[2], s.t1[2], e));
  camera.lookAt(_lookTmp);
}
function updateZen(dt, time) {
  const list = zen.shots || ZEN_SHOTS;
  const s = list[zen.idx]; if (!s) return;
  zen.t += dt;
  const remain = s.dur - zen.t;
  if (remain < 0.62 && !zen.fading) {
    zen.fading = true;
    if (zen.fadeEl) { zen.fadeEl.style.transition = 'opacity .6s ease'; zen.fadeEl.style.opacity = '1'; }
    if (dom.zenCaption) dom.zenCaption.classList.remove('show');
  }
  evalZenShot(s, zen.t / s.dur, time);
  if (zen.t >= s.dur) {
    const next = (zen.idx + 1) % list.length;
    prepZenShot(next);
    evalZenShot(list[next], 0, time);
    if (zen.fadeEl) {
      zen.fadeEl.style.transition = 'opacity 1.05s ease';
      zen.fadeEl.style.opacity = '0';
    }
  }
}

// =====================================================================
//  入座与起身（木椅双人座 / 野餐垫四坐垫）
// =====================================================================
function pushOutPlayerAt(x, z, R) {
  let nx = x, nz = z;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.walkPass) continue;
      if (c.type === 'circle') {
        const dx = nx - c.x, dz = nz - c.z, minD = c.r + R;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2);
          if (d < 1e-4) { nx = c.x + minD; nz = c.z; }
          else { nx = c.x + dx / d * minD; nz = c.z + dz / d * minD; }
        }
      } else {
        const dx = nx - c.x, dz = nz - c.z;
        let lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
        const ex = c.hw + R, ez = c.hd + R;
        if (Math.abs(lx) < ex && Math.abs(lz) < ez) {
          const px = ex - Math.abs(lx), pz = ez - Math.abs(lz);
          if (px < pz) lx = (lx >= 0 ? 1 : -1) * ex;
          else lz = (lz >= 0 ? 1 : -1) * ez;
          nx = c.x + lx * c.cos + lz * c.sin;
          nz = c.z - lx * c.sin + lz * c.cos;
        }
      }
    }
  }
  if (typeof clampToWorld === 'function') { const cl = clampToWorld(nx, nz); return { x: cl.x, z: cl.z }; }
  return { x: clamp(nx, -58, 58), z: clamp(nz, -60, 398) };
}

function standUpPlayer(silent) {
  const s = player.sitting;
  if (!s) return false;
  if (s.kind === 'bench' && s.bench) {
    const seat = s.bench.seats[s.seatIndex];
    if (seat && seat.occupant === 'player') seat.occupant = null;
    if (s.bench.sound === 'water' && typeof audioSplash === 'function') audioSplash(0.95);
  } else if (s.kind === 'picnic' && s.picnic) {
    const seat = s.picnic.seats[s.seatIndex];
    if (seat && seat.occupant === 'player') seat.occupant = null;
  } else if (s.kind === 'bed' && s.bed) {
    if (s.side && s.side.occupant === 'player') s.side.occupant = null;
  }
  let sx = s.standX, sz = s.standZ;
  if (!isFinite(sx) || !isFinite(sz)) { sx = s.wx; sz = s.wz + 1.1; }
  const p = pushOutPlayerAt(sx, sz, 0.42);
  player.x = p.x; player.z = p.z;
  player.y = walkHeight(p.x, p.z);
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.bob = 0;
  player.pitch = clamp(player.pitch, -0.85, 0.9);
  player.sitting = null;
  idle.t = 0;
  if (!silent) audioStep('grass');
  updatePrompt(true);
  return true;
}

function sitPlayerOnBench(bench) {
  if (!bench || !bench.seats || !bench.group) return false;
  refreshBenchSeats(bench);
  if (player.sitting) standUpPlayer(true);
  // 挑一个空位：优先离自己最近的（大汤池各有各的座位）
  let pick = null, bestD = 1e9;
  for (let k = 0; k < bench.seats.length; k++) {
    const s = bench.seats[k];
    if (s.occupant) continue;
    const d = Math.hypot(s.standX - player.x, s.standZ - player.z);
    if (d < bestD) { bestD = d; pick = s; }
  }
  if (!pick) return false;
  pick.occupant = 'player';
  player.sitting = {
    kind: 'bench', bench, seatIndex: pick.index !== undefined ? pick.index : 0, seat: pick,
    wx: pick.wx, wy: pick.wy, wz: pick.wz,
    eyeX: pick.eyeX, eyeY: pick.eyeY, eyeZ: pick.eyeZ,
    standX: pick.standX, standZ: pick.standZ,
    playerYaw: pick.playerYaw, groundY: walkHeight(pick.wx, pick.wz)
  };
  player.x = pick.wx; player.z = pick.wz; player.y = player.sitting.groundY;
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.yaw = pick.playerYaw; player.pitch = (bench.pitch !== undefined ? bench.pitch : -0.03); player.bob = 0;
  idle.t = 0;
  updatePrompt(true);
  return true;
}

function sitPlayerAtPicnic(picnic) {
  if (!picnic || !picnic.seats || !picnic.group) return false;
  refreshPicnicSeats(picnic);
  if (player.sitting) standUpPlayer(true);
  // 就近挑选空着的坐垫
  let pick = null, best = 1e9;
  for (let k = 0; k < picnic.seats.length; k++) {
    const s = picnic.seats[k];
    if (s.occupant) continue;
    const d = Math.hypot(s.wx - player.x, s.wz - player.z);
    if (d < best) { best = d; pick = s; }
  }
  if (!pick) return false;
  pick.occupant = 'player';
  player.sitting = {
    kind: 'picnic', picnic, seatIndex: pick.index !== undefined ? pick.index : 0, seat: pick,
    wx: pick.wx, wy: pick.wy, wz: pick.wz,
    eyeX: pick.eyeX, eyeY: pick.eyeY, eyeZ: pick.eyeZ,
    standX: pick.standX, standZ: pick.standZ,
    playerYaw: pick.playerYaw, groundY: walkHeight(pick.wx, pick.wz)
  };
  player.x = pick.wx; player.z = pick.wz; player.y = player.sitting.groundY;
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.yaw = pick.playerYaw; player.pitch = -0.07; player.bob = 0;
  idle.t = 0;
  updatePrompt(true);
  return true;
}

function updateSeatedPlay(dt, time) {
  const s = player.sitting;
  // 入座 / 躺下时恢复站立姿态（起身后从站姿重新开始）
  if (player.stance !== 'stand') player.stance = 'stand';
  player.vx = 0; player.vz = 0; player.speed = 0;
  player.x = s.wx; player.z = s.wz; player.y = s.groundY;
  const breathe = Math.sin(time * 1.25 + 0.35) * 0.007;
  player.bob = damp(player.bob, breathe, 5, dt);
  player.fov = damp(player.fov, player.fovTarget, 7, dt);
  camera.position.set(s.eyeX, s.eyeY + player.bob, s.eyeZ);
  camera.rotation.set(player.pitch, player.yaw, 0);
  if (Math.abs(camera.fov - player.fov) > 0.01) { camera.fov = player.fov; camera.updateProjectionMatrix(); }
}

// =====================================================================
//  漫游控制
// =====================================================================
function moveAxes() {
  let right = 0, fwd = 0;
  if (!ui.helpOpen && !ui.modalOpen && !ui.mapOpen) {
    if (keys.KeyW || keys.ArrowUp) fwd += 1;
    if (keys.KeyS || keys.ArrowDown) fwd -= 1;
    if (keys.KeyD || keys.ArrowRight) right += 1;
    if (keys.KeyA || keys.ArrowLeft) right -= 1;
  }
  if (joy.active) { right += joy.x; fwd += joy.y; }
  const m = Math.hypot(right, fwd);
  if (m > 1) { right /= m; fwd /= m; }
  return { right, fwd };
}

function setStance(next) {
  if (player.sitting || !STANCE_EYE[next] || player.stance === next) return false;
  player.stance = next;
  audioStep('grass');
  return true;
}
// C：蹲（再按起身；趴着时按 C 改为蹲下）· V：趴（再按起身；蹲着时按 V 改为趴下）
function toggleStance(kind) {
  if (player.sitting || gameMode !== 'play') return false;
  if (ui.helpOpen || ui.modalOpen || ui.mapOpen) return false;
  if (typeof rideState !== 'undefined' && rideState.active) return false;
  if (typeof sleepState !== 'undefined' && sleepState.active) return false;
  return setStance(player.stance === kind ? 'stand' : kind);
}

function updatePlay(dt, time) {
  // 乘船游宫：船程接管移动与镜头
  if (typeof rideState !== 'undefined' && rideState.active) {
    if (typeof updateBoatRide === 'function') updateBoatRide(dt, time);
    return;
  }
  // 樱丘站慢车车厢内：车厢局部坐标移动（座椅 / 驾驶台 / 滑动车门），随车移动
  if (typeof trainRideActive === 'function' && trainRideActive()) {
    if (typeof updateTrainRide === 'function') updateTrainRide(dt, time);
    return;
  }
  if (player.sitting) { updateSeatedPlay(dt, time); return; }
  const axes = moveAxes();

  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  const wx = (-sy) * axes.fwd + cy * axes.right;
  const wz = (-cy) * axes.fwd + (-sy) * axes.right;

  const onBridge0 = Math.abs(player.x) <= BRIDGE.halfW + 0.08 && player.z <= BRIDGE.z0 + 0.1 && player.z >= BRIDGE.z1 - 0.1;
  const onDeck0 = (typeof deckHeightAt === 'function') && deckHeightAt(player.x, player.z) !== null;
  const inWater0 = !onBridge0 && !onDeck0 && terrainHeight(player.x, player.z) < WATER_Y - 0.02;
  const stance = player.stance;
  // 蹲 / 趴时不能奔跑，移动速度按姿态打折
  const run = (stance === 'stand' && (keys.ShiftLeft || keys.ShiftRight)) ? 1.5 : 1;
  const speedMax = (inWater0 ? 2.3 : WALK_SPEED) * run * STANCE_SPEED[stance];
  const acc = 1 - Math.exp(-dt * 11);
  player.vx = lerp(player.vx, wx * speedMax, acc);
  player.vz = lerp(player.vz, wz * speedMax, acc);

  let nx = player.x + player.vx * dt, nz = player.z + player.vz * dt;

  // ---- 碰撞：圆形与 OBB（与 Three.js rotation.y 同一局部坐标约定）----
  const R = 0.42;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.walkPass) continue;   // 汤池池沿：玩家可跨进池里自由走动
      if (c.type === 'circle') {
        const dx = nx - c.x, dz = nz - c.z, minD = c.r + R;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2);
          if (d < 1e-4) { nx = c.x + minD; nz = c.z; }
          else { nx = c.x + dx / d * minD; nz = c.z + dz / d * minD; }
        }
      } else {
        const dx = nx - c.x, dz = nz - c.z;
        let lx = dx * c.cos - dz * c.sin;
        let lz = dx * c.sin + dz * c.cos;
        const ex = c.hw + R, ez = c.hd + R;
        if (Math.abs(lx) < ex && Math.abs(lz) < ez) {
          const px = ex - Math.abs(lx), pz = ez - Math.abs(lz);
          if (px < pz) lx = (lx >= 0 ? 1 : -1) * ex;
          else lz = (lz >= 0 ? 1 : -1) * ez;
          nx = c.x + lx * c.cos + lz * c.sin;
          nz = c.z - lx * c.sin + lz * c.cos;
        }
      }
    }
  }
  if (typeof clampToWorld === 'function') { const cl = clampToWorld(nx, nz); nx = cl.x; nz = cl.z; }
  else { nx = clamp(nx, -62, 62); nz = clamp(nz, -57, 65); }

  const invDt = 1 / Math.max(dt, 1e-4);
  const rvx = clamp((nx - player.x) * invDt, -12, 12);
  const rvz = clamp((nz - player.z) * invDt, -12, 12);
  player.x = nx; player.z = nz;
  player.vx = rvx; player.vz = rvz;
  player.speed = Math.hypot(rvx, rvz);

  // ---- 地面高度 / 涉水 / 桥面 ----
  const onBridge = Math.abs(player.x) <= BRIDGE.halfW + 0.08 && player.z <= BRIDGE.z0 + 0.1 && player.z >= BRIDGE.z1 - 0.1;
  const wading = !onBridge && terrainHeight(player.x, player.z) < WATER_Y - 0.03;
  let groundY = walkHeight(player.x, player.z);
  if (wading) groundY = Math.max(groundY, WATER_Y - 0.78);
  player.y = damp(player.y, groundY, 14, dt);
  player.wade = wading; player.onBridge = onBridge;

  // ---- 步伐 / 镜头轻晃 ----
  const spNorm = clamp(player.speed / WALK_SPEED, 0, 1.6);
  if (spNorm > 0.1) {
    player.bobPhase += dt * (stance === 'prone' ? 2.6 : 4.5 + spNorm * 4.0);
    player.bob = damp(player.bob, Math.sin(player.bobPhase * 2) * 0.03 * STANCE_BOB[stance] * Math.min(1.3, spNorm), 10, dt);
  } else {
    player.bob = damp(player.bob, 0, 8, dt);
  }
  player.stepAcc += player.speed * dt;
  if (player.stepAcc > (stance === 'prone' ? 1.2 : 2.0)) {
    player.stepAcc = 0;
    // 匍匐时只蹭过地面，不发出脚步声
    if (stance !== 'prone') {
      let kind = 'stone';
      if (onBridge) kind = 'wood';
      else if (wading) kind = 'water';
      else if (Math.abs(player.x) > 2.3 && terrainHeight(player.x, player.z) > 0.1) kind = 'grass';
      audioStep(kind);
    }
  }
  if (wading && player.speed > 0.6) {
    player.splashT -= dt;
    if (player.splashT <= 0) {
      player.splashT = 0.25 + Math.random() * 0.15;
      const ox = (Math.random() - 0.5) * 0.45, oz = (Math.random() - 0.5) * 0.45;
      triggerWaterRipple(player.x + ox, player.z + oz, 0.85 + Math.random() * 0.5, time);
      spawnSplash(player.x + ox * 0.6, player.z + oz * 0.6, 0.72 + Math.random() * 0.35);
      audioSplash(0.82);
      if (Math.random() < 0.35) petalBurst(player.x, WATER_Y + 0.18, player.z, 4, 0.9);
    }
  } else {
    player.splashT = 0;
  }

  // ---- 相机 ----
  // 视点高度随姿态平滑过渡；涉水时至少露出水面，趴在水里也不会沉到水下
  let eyeT = STANCE_EYE[stance];
  if (wading) eyeT = Math.max(eyeT, WATER_Y + 0.16 - player.y);
  player.eyeH = damp(player.eyeH, eyeT, 9, dt);
  player.fov = damp(player.fov, player.fovTarget, 7, dt);
  camera.position.set(player.x, player.y + player.eyeH + player.bob, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
  if (Math.abs(camera.fov - player.fov) > 0.01) { camera.fov = player.fov; camera.updateProjectionMatrix(); }
}

// =====================================================================
//  输入事件
// =====================================================================
function endDrag() {
  if (!drag.active) return;
  drag.active = false;
  const id = drag.id; drag.id = null;
  if (renderer && renderer.domElement) {
    renderer.domElement.classList.remove('dragging');
    if (id !== null) { try { renderer.domElement.releasePointerCapture(id); } catch (err) { } }
  }
}

function onCanvasPointerDown(e) {
  if (gameMode === 'zen') return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (ui.modalOpen) return;
  if (ui.helpOpen) { closeHelp(); return; }
  if (!bootDone) return;
  if (look.locked) {
    // 指针已锁定：仅记录按下，抬起时若未移动则按准星拾取
    if (e.pointerType === 'mouse') {
      look.press = { t: performance.now(), moved: 0 };
      noteActivity();
    }
    return;
  }
  if (drag.active) return;
  if (gameMode === 'photo' && dom.photoBottom && dom.photoBottom.contains(e.target)) return;
  noteActivity();
  drag.active = true; drag.id = e.pointerId; drag.type = e.pointerType || 'mouse';
  drag.x = drag.sx = e.clientX; drag.y = drag.sy = e.clientY;
  drag.t0 = performance.now(); drag.moved = 0;
  try { renderer.domElement.setPointerCapture(e.pointerId); } catch (err) { }
  renderer.domElement.classList.add('dragging');
  hideHover();
}

function onCanvasPointerMove(e) {
  if (gameMode === 'zen') return;
  if (look.locked) return;
  if (drag.active && e.pointerId === drag.id) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    const sens = drag.type === 'mouse' ? 0.0031 : 0.0048;
    if (gameMode === 'play') {
      player.yaw = wrapAngle(player.yaw - dx * sens);
      player.pitch = clamp(player.pitch - dy * sens * 0.86, -1.05, 1.12);
    } else if (gameMode === 'photo') {
      photo.yaw = wrapAngle(photo.yaw - dx * sens);
      photo.pitch = clamp(photo.pitch - dy * sens * 0.86, -1.42, 1.42);
    }
    return;
  }
  // 自由环视兜底：浏览器不允许锁定指针时，点击画面后直接移动鼠标即可环视
  if (gameMode === 'play' && e.pointerType === 'mouse' && look.fallback && look.armed) {
    const dx = e.movementX || 0, dy = e.movementY || 0;
    if (dx || dy) {
      player.yaw = wrapAngle(player.yaw - dx * 0.0026);
      player.pitch = clamp(player.pitch - dy * 0.0022, -1.05, 1.12);
      noteActivity();
      hideHover();
      hoverState.t = performance.now();
      return;
    }
  }
  if (gameMode === 'play' && e.pointerType === 'mouse' && bootDone) {
    const now = performance.now();
    if (now - hoverState.t > 55) {
      hoverState.t = now;
      const it = pickAt(e.clientX, e.clientY);
      if (it) showHover(it.label || '互动', e.clientX, e.clientY); else hideHover();
    }
  }
}

function onCanvasPointerUp(e) {
  if (look.locked) {
    if (e.pointerType === 'mouse' && look.press) {
      const pr = look.press; look.press = null;
      const dtMs = performance.now() - pr.t;
      if (pr.moved < 8 && dtMs < 620 && gameMode === 'play') {
        const it = pickAt(window.innerWidth / 2, window.innerHeight / 2);
        if (it) triggerInteract(it);
      }
    }
    return;
  }
  if (!drag.active || e.pointerId !== drag.id) return;
  const dtMs = performance.now() - drag.t0;
  const wasClick = drag.moved < 8 && dtMs < 520;
  endDrag();
  if (wasClick && gameMode === 'play') {
    const it = pickAt(e.clientX, e.clientY);
    if (it) triggerInteract(it);
    else lookRequest(); // 点击空白处：尝试锁定指针，进入“移动鼠标即环视”
  }
}
function onCanvasPointerCancel(e) {
  if (drag.active && e.pointerId === drag.id) endDrag();
  if (look.locked) look.press = null;
}

// =====================================================================
//  鼠标环视：指针锁定 + 自由环视兜底
// =====================================================================
function lookSetUi() {
  const play = gameMode === 'play';
  const locked = look.locked && play;
  document.body.classList.toggle('look-locked', locked);
  if (dom.lookTip) {
    const show = bootDone && play && !isCoarse() && !ui.uiHidden && !ui.helpOpen && !ui.modalOpen;
    dom.lookTip.classList.toggle('show', show);
    dom.lookTip.classList.toggle('locked', locked);
    dom.lookTip.classList.toggle('free', !locked && look.fallback && look.armed);
  }
  if (dom.lookTipText) {
    dom.lookTipText.textContent = locked
      ? '移动鼠标环视 · Esc 释放光标'
      : (look.fallback && look.armed ? '移动鼠标环视 · Esc 收起' : '点击画面 · 移动鼠标环视');
  }
}
function lookOnLockFail() {
  look.pending = false;
  // 浏览器拒绝锁定（如沙箱/无头环境）时回退为自由环视；若曾成功锁定，多半是 Esc 后的冷却，重试即可
  if (!look.everLocked) { look.fallback = true; look.armed = true; }
  lookSetUi();
}
function lookRequest() {
  if (gameMode !== 'play' || isCoarse() || !renderer) return;
  const el = renderer.domElement;
  if (document.pointerLockElement === el) return;
  if (look.fallback) { look.armed = true; lookSetUi(); return; }
  if (look.pending) return;
  if (!el.requestPointerLock) { lookOnLockFail(); return; }
  look.pending = true;
  try {
    const p = el.requestPointerLock();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { if (look.pending) lookOnLockFail(); });
    }
  } catch (err) { lookOnLockFail(); }
}
function lookRelease() {
  look.armed = false; look.pending = false; look.press = null;
  if (look.locked) look.locked = false;
  try {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  } catch (err) { }
  lookSetUi();
}
function onPointerLockChange() {
  const el = renderer && renderer.domElement;
  const locked = !!el && document.pointerLockElement === el;
  const was = look.locked;
  look.locked = locked;
  look.pending = false;
  if (locked) {
    look.everLocked = true; look.fallback = false; look.armed = false;
    endDrag(); hideHover(); clearKeys();
  } else if (was) {
    look.armed = false;
    look.press = null;
    // 乘舟时按 Esc 往往先被浏览器用来释放指针锁定：指针一释放就视作“就近靠岸下船”
    if (typeof rideState !== 'undefined' && rideState.active && typeof endBoatRide === 'function') endBoatRide(false);
  }
  lookSetUi();
}
function onPointerLockError() {
  if (look.pending || !look.everLocked) lookOnLockFail();
}
function onLookMouseMove(e) {
  const dx = e.movementX || 0, dy = e.movementY || 0;
  if (!dx && !dy) return;
  if (look.locked) {
    if (gameMode === 'play') {
      player.yaw = wrapAngle(player.yaw - dx * 0.0024);
      player.pitch = clamp(player.pitch - dy * 0.0021, -1.05, 1.12);
      noteActivity();
    }
    if (look.press) look.press.moved += Math.abs(dx) + Math.abs(dy);
  }
}

function onWheel(e) {
  if (gameMode === 'zen' || !bootDone) return;
  e.preventDefault();
  noteActivity();
  const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
  if (gameMode === 'play') {
    if (ui.helpOpen || ui.modalOpen) return;
    player.fovTarget = clamp(player.fovTarget + dy * 0.012, 35, 62);
  } else if (gameMode === 'photo') {
    photo.fovTarget = clamp(photo.fovTarget + dy * 0.016, 24, 78);
  }
}

const HANDLED_KEYS = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 0 };

function onKeyDown(e) {
  const c = e.code || '';
  // Tab 保留默认焦点切换
  if (c === 'Tab') return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  ensureAudio();
  if (gameMode === 'zen') {
    e.preventDefault();
    exitZen(false);
    return;
  }
  // 睡到清晨的黑场过渡期间：屏蔽一切操作
  if (typeof sleepState !== 'undefined' && sleepState.active) { e.preventDefault(); return; }
  if (HANDLED_KEYS[c]) e.preventDefault();
  keys[c] = true;
  if (e.repeat) return;
  noteActivity();

  if (gameMode === 'photo') {
    if (c === 'KeyP' || c === 'Escape') exitPhoto(false);
    else if (c === 'KeyZ') cyclePhotoFilter(-1);
    else if (c === 'KeyX') cyclePhotoFilter(1);
    else if (c === 'Enter' || c === 'NumpadEnter') takePhoto();
    else if (c === 'KeyH') togglePhotoHud();
    return;
  }

  // ---- 漫游模式 ----
  // 地图面板打开时：只响应收起地图
  if (ui.mapOpen) {
    if (c === 'Escape' || c === 'KeyM') { if (typeof closeMap === 'function') closeMap(); }
    else if (c === 'KeyH') toggleUiHidden();
    return;
  }
  // 弹层打开时：只响应弹层内的操作，屏蔽移动与其它快捷键
  if (ui.modalOpen) {
    // 风物图鉴 / 花隐舍布置面板
    if (typeof bookState !== 'undefined' && bookState.open) {
      if (c === 'Escape' || c === 'KeyK') closeBook();
      else if (c === 'KeyH') toggleUiHidden();
      return;
    }
    if (typeof furnishState !== 'undefined' && furnishState.open) {
      if (c === 'Escape' || c === 'KeyK') closeFurnish();
      else if (c === 'KeyH') toggleUiHidden();
      return;
    }
    if (c === 'KeyH') toggleUiHidden();
    return;
  }
  // 乘船游宫途中：只响应随时下船（E / Q / Esc）与界面开关
  if (typeof rideState !== 'undefined' && rideState.active) {
    if (c === 'Escape' || c === 'KeyE' || c === 'KeyQ') { if (typeof endBoatRide === 'function') endBoatRide(false); }
    else if (c === 'KeyH') toggleUiHidden();
    else if (c === 'KeyM') { if (!ui.helpOpen && typeof toggleMap === 'function') toggleMap(); }
    return;
  }
  if (c === 'KeyE') {
    if (ui.helpOpen) { closeHelp(); return; }
    const it = nearestInteractable();
    if (it) triggerInteract(it);
  } else if (c === 'KeyC') {
    toggleStance('crouch');
  } else if (c === 'KeyV') {
    toggleStance('prone');
  } else if (c === 'KeyR') {
    if (!ui.helpOpen && player.sitting && player.sitting.kind === 'bed' && typeof bedSleepKey === 'function') bedSleepKey();
  } else if (c === 'Space') {
    if (!ui.helpOpen && player.sitting) standUpPlayer();
  } else if (c === 'KeyH') {
    toggleUiHidden();
  } else if (c === 'KeyP') {
    enterPhoto();
  } else if (c === 'KeyN') {
    if (!ui.helpOpen) enterZen(false);
  } else if (c === 'KeyM') {
    if (!ui.helpOpen && typeof toggleMap === 'function') toggleMap();
  } else if (c === 'KeyK') {
    if (!ui.helpOpen && typeof toggleBook === 'function') toggleBook();
  } else if (c === 'KeyB') {
    toggleAudio();
  } else if (c === 'Slash') {
    toggleHelp();
  } else if (c === 'Escape') {
    if (ui.helpOpen) closeHelp();
    else if (look.locked) { /* 浏览器释放指针锁定，pointerlockchange 同步状态 */ }
    else if (look.armed) { look.armed = false; lookSetUi(); }
    else if (ui.uiHidden) toggleUiHidden();
  } else if (c.indexOf('Digit') === 0) {
    const n = parseInt(c.slice(5), 10);
    if (n >= 1 && n <= ATMOS_ORDER.length) {
      const key = ATMOS_ORDER[n - 1];
      if (ATMOS_PRESETS[key]) {
        audioClick(true);
        if (atmoKey !== key) { if (typeof dayNightSetManual === 'function') dayNightSetManual(key); else setAtmosphere(key); }
        else flashChapter(key);
      }
    }
  }
}

function onKeyUp(e) {
  const c = e.code || '';
  keys[c] = false;
}

function initJoystick() {
  const el = $('joystick'), knob = $('joystick-knob');
  if (!el || !knob) return;
  let pid = null;
  const maxR = 34;
  function setFrom(e) {
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = dx / d * maxR; dy = dy / d * maxR; }
    knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    joy.x = dx / maxR; joy.y = -dy / maxR;
  }
  function reset() {
    pid = null; joy.active = false; joy.x = 0; joy.y = 0;
    knob.style.transform = 'translate(0px,0px)';
  }
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    ensureAudio(); noteActivity();
    pid = e.pointerId; joy.active = true;
    try { el.setPointerCapture(pid); } catch (err) { }
    setFrom(e);
  });
  el.addEventListener('pointermove', e => { if (pid === e.pointerId) { e.preventDefault(); setFrom(e); } });
  const end = e => { if (pid === e.pointerId) reset(); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  joyReset = reset;
}

function bindGlobalEvents() {
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  canvas.addEventListener('pointermove', onCanvasPointerMove);
  canvas.addEventListener('pointerup', onCanvasPointerUp);
  canvas.addEventListener('pointercancel', onCanvasPointerCancel);
  canvas.addEventListener('pointerleave', () => { hideHover(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('pointerdown', e => {
    if (gameMode === 'zen') {
      e.preventDefault(); e.stopPropagation();
      exitZen(false);
      return;
    }
    ensureAudio();
    noteActivity();
  }, true);

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('wheel', onWheel, { passive: false });
  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('pointerlockerror', onPointerLockError);
  document.addEventListener('mousemove', onLookMouseMove);
  window.addEventListener('resize', () => { if (typeof resizePost === 'function') resizePost(); });
  window.addEventListener('blur', () => { clearKeys(); joyReset(); endDrag(); look.press = null; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearKeys(); joyReset(); endDrag(); }
  });
  // 帮助面板：点击面板内部不冒泡到画布
  if (dom.helpPanel) dom.helpPanel.addEventListener('pointerdown', e => e.stopPropagation());
}

// =====================================================================
//  主循环
// =====================================================================
function frame() {
  requestAnimationFrame(frame);
  if (!bootDone) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  if (gameMode === 'play') {
    updatePlay(dt, time);
    if (!ui.helpOpen && !ui.modalOpen && !ui.mapOpen) {
      idle.t += dt;
      if (idle.cooldown > 0) idle.cooldown = Math.max(0, idle.cooldown - dt);
      // 入座、打开弹窗、乘舟 / 乘车时不自动进入静心（手动 N 仍可随时进入）
      const riding = (typeof rideState !== 'undefined' && rideState.active) || (typeof trainRideActive === 'function' && trainRideActive());
      const sleeping = typeof sleepState !== 'undefined' && sleepState.active;
      if (sleeping) idle.t = 0;
      if (idle.t > AUTO_ZEN_IDLE && idle.cooldown <= 0 && !document.hidden && !player.sitting && !ui.modalOpen && !riding && !sleeping) enterZen(true);
    } else {
      idle.t = 0;
    }
    updatePrompt(false);
  } else if (gameMode === 'photo') {
    updatePhoto(dt);
    if (ui.promptShown) updatePrompt(true);
    idle.t = 0;
  } else if (gameMode === 'zen') {
    updateZen(dt, time);
    idle.t = 0;
  }

  updateBuildings(dt, time);
  if (typeof updateFurniture === 'function') updateFurniture(dt, time);
  if (typeof updateMapFrame === 'function') updateMapFrame(time);
  updateFlora(time);
  updateFx(dt, time);
  updateWater(time);
  updateKoi(time);
  updateAtmosphere(dt, time);
  if (typeof updateWeatherFx === 'function') updateWeatherFx(dt, time);
  updateAudio(dt, time);
  if (composer) composer.render();
  else if (renderer) renderer.render(scene, camera);
}

// =====================================================================
//  启动
// =====================================================================
function setLoader(pct, label) {
  if (dom.loadbar) dom.loadbar.style.width = clamp(pct, 0, 100) + '%';
  if (dom.loadstep && label) dom.loadstep.textContent = label;
}
function nextPaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => setTimeout(resolve, 12));
  });
}
function showFatal(err) {
  if (dom.fatal) dom.fatal.classList.add('show');
  if (dom.fatalMsg) {
    const msg = err && err.message ? ('（' + err.message + '）') : '';
    dom.fatalMsg.textContent = '当前浏览器未能启用 WebGL 渲染' + msg + '。请使用较新的 Chrome、Edge 或 Safari，并确认已开启硬件加速。';
  }
  if (dom.loader) dom.loader.style.display = 'none';
  console.error('[樱之庭] 启动失败:', err);
}

// 启动耗时剖析：window.__bootProf = [[阶段名, 毫秒], ...]（相对上一阶段；第一项为从页面开始到此刻）
const bootProf = [];
let bootMarkT = 0;
function bootMark(label) {
  const n = performance.now();
  bootProf.push([label, Math.round(n - bootMarkT)]);
  bootMarkT = n;
}
if (typeof window !== 'undefined') { window.__bootProf = bootProf; bootMarkT = performance.now(); bootProf.push(['pageStart', Math.round(bootMarkT)]); }

async function runBoot() {
  cacheDom();
  if (typeof loadGame === 'function') loadGame();
  bootMark('cacheDom+loadGame');
  // 初始化界面（需要 renderer 之前的部分先准备好）
  try {
    // 先创建渲染器（initUI 需要 renderer.domElement 绑定事件）
    setLoader(6, '展开春日的绘卷…');
    await nextPaint();
    initPost();
    bootMark('initPost');
    initUI();
    bootMark('initUI');
    setLoader(18, '铺展天空、流云与远山…');
    await nextPaint();
    initSharedGeometry();
    bootMark('sharedGeo');
    initTextures();
    bootMark('textures');
    if (typeof initRealTextures === 'function') initRealTextures();
    bootMark('realTextures');
    createAtmosphere();
    bootMark('createAtmosphere');
    setLoader(34, '铺开草地、溪流与石桥…');
    await nextPaint();
    createTerrain();
    bootMark('createTerrain');
    createPath();
    createSpaPath();
    createWater();
    createBridge();
    createRocks();
    createKoi();
    bootMark('path+water+bridge+rocks+koi');
    createFlora();
    bootMark('createFlora');
    setLoader(54, '搭建鸟居、茶屋、古寺与街町…');
    await nextPaint();
    createBuildings();
    bootMark('createBuildings');
    setLoader(88, '种下漫天落樱与流萤…');
    await nextPaint();
    createMeadow();
    createFx();
    bootMark('meadow+fx');
    // 真实感重构：全局 Lambert → MeshStandardMaterial（带 bump/roughness/环境反射），并启动外接资产（失败自动降级）
    if (typeof realismUpgradeScene === 'function') realismUpgradeScene(scene);
    if (typeof realismStartExternal === 'function') realismStartExternal();
    bootMark('realismUpgradeScene');
    setLoader(90, '调匀午后的日光与花影…');
    await nextPaint();
    worldReady = true;
    if (typeof dayNightInit === 'function') dayNightInit();
    applyAtmosphere(1);
    if (typeof applySavedGame === 'function') applySavedGame();
    updateGrade();
    if (dom.btnAudio) dom.btnAudio.classList.toggle('muted', !audioState.enabled);
    bootMark('atmosphere+grade');
    // 预编译着色器 + 预热一帧
    try { if (renderer.compile) renderer.compile(scene, camera); } catch (err) { }
    bootMark('renderer.compile');
    updatePlay(0.016, 0);
    updateAtmosphere(0.001, 0);
    bootMark('updatePlay+Atmosphere');
    if (composer) composer.render();
    bootMark('first composer.render');
    setLoader(100, '樱之庭，已为你敞开');
    await nextPaint();
    bootMark('nextPaint');
    bootDone = true;
    clock.start();
    lookSetUi();
    requestAnimationFrame(frame);
    document.body.classList.add('loaded');
    setTimeout(() => { if (dom.loader) dom.loader.style.display = 'none'; }, 1600);
    setTimeout(() => {
      if (gameMode === 'play' && bootDone) flashChapter(atmoKey || 'afternoon');
    }, 950);
    setTimeout(() => {
      if (gameMode === 'play' && bootDone) {
        showToast('欢迎来到樱之庭', '古寺樱云殿周围如今是一片热闹的寺町：手水舍、绘马挂所、社务所、稻荷小社与千本鸟居，还有邮便局、花屋温室、水车小屋、舟小屋、见晴台与樱丘站。见晴台对面的樱丘站有慢车停靠——可以上车参观车厢与驾驶台，也能在站台摇发车钟、挂待避牌决定它何时出发。按 E 与风铃、屋舍和摊子互动，按 K 翻开风物图鉴，攒下的樱钱可以给花隐舍添置家具。', 'pink');
      }
    }, 3900);
  } catch (err) {
    showFatal(err);
  }
}

if (typeof window !== 'undefined') {
  window.ZEN_DEBUG = {
    sets: ZEN_SETS, zen: zen, townKey: zenTownKey,
    enterZen: enterZen, exitZen: exitZen,
    activeShots: () => (zen.shots || ZEN_SHOTS)
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { runBoot(); });
} else {
  runBoot();
}
