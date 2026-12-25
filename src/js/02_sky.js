/* =====================================================================
 *  02 · 天空 / 积云 / 远山 / 大气与时间
 * ===================================================================== */

// ---------------------------------------------------------------------
//  氛围预设
// ---------------------------------------------------------------------
const ATMOS_PRESETS = {
  afternoon: {
    key: 'afternoon', label: '晴朗午后', en: 'CLEAR AFTERNOON', icon: 'sun',
    chapter: '春 · 午后', chapterTitle: '晴空樱庭', chapterSub: '风过樱枝，落英如雪',
    skyTop: '#2c78c9', skyMid: '#6fb8ef', skyHorizon: '#e4f3fb', skyBottom: '#d9ebf2',
    sunGlow: '#ffe6b5', sunAz: -34, sunEl: 41, sunColor: '#fff1d2', sunIntensity: 2.25,
    sunDisc: 1.0, moonDisc: 0, stars: 0, moonLight: 0,
    moonAz: 34, moonEl: 34, moonColor: '#e8f1ff',
    hemiSky: '#a9d9ff', hemiGround: '#f4d9c2', hemiIntensity: 0.78,
    ambientColor: '#ffeadc', ambientIntensity: 0.22,
    fillColor: '#ffddc7', fillIntensity: 0.30,
    fogColor: '#cfe5ef', fogDensity: 0.00225,
    cloudLight: '#fffdf8', cloudShade: '#b5c6e2', cloudWarm: '#ffe7dc', cloudOpacity: 0.92,
    mountainBase: '#6f8fae', mountainPeak: '#9bb7cf', mountainSnow: '#eaf3fb', mountainHaze: '#d8e7ee', mountainSun: '#ffe9d6',
    waterDeep: '#266b83', waterShallow: '#6fb9b7', waterSky: '#b8e1ef', waterSun: '#fff3c9',
    lamp: 0.0, windowGlow: 0.12, fireflies: 0, petalsWind: 1.0, petalsRate: 1.0,
    bloom: 0.38, bloomRadius: 0.55, bloomThreshold: 0.92, exposure: 1.03,
    gradeSat: 1.05, gradeTemp: 0.02, gradeContrast: 1.01,
    bird: 1, stream: 1, wind: 1, cloudDrift: 0.7
  },
  dusk: {
    key: 'dusk', label: '浪漫黄昏', en: 'GOLDEN DUSK', icon: 'sunset',
    chapter: '暮 · 逢魔', chapterTitle: '暮色樱庭', chapterSub: '落日熔金，归鸟入云',
    skyTop: '#4d6aa8', skyMid: '#c58fa8', skyHorizon: '#ffd6a4', skyBottom: '#f4c7a7',
    sunGlow: '#ffc177', sunAz: -10, sunEl: 7.5, sunColor: '#ffca8d', sunIntensity: 1.65,
    sunDisc: 1.0, moonDisc: 0, stars: 0.04, moonLight: 0,
    moonAz: 44, moonEl: 30, moonColor: '#f1e9ff',
    hemiSky: '#d3a8c3', hemiGround: '#e5b48e', hemiIntensity: 0.65,
    ambientColor: '#f5c7b3', ambientIntensity: 0.25,
    fillColor: '#f4b0a0', fillIntensity: 0.26,
    fogColor: '#ecc5b0', fogDensity: 0.00255,
    cloudLight: '#ffe5cd', cloudShade: '#9d8daf', cloudWarm: '#ffb986', cloudOpacity: 0.95,
    mountainBase: '#756a8d', mountainPeak: '#a68a9f', mountainSnow: '#ffe3d1', mountainHaze: '#ecc7b2', mountainSun: '#ffbf88',
    waterDeep: '#365c74', waterShallow: '#77969a', waterSky: '#f3c6ad', waterSun: '#ffd28f',
    lamp: 0.68, windowGlow: 0.85, fireflies: 0.16, petalsWind: 1.15, petalsRate: 1.05,
    bloom: 0.62, bloomRadius: 0.62, bloomThreshold: 0.82, exposure: 1.05,
    gradeSat: 1.08, gradeTemp: 0.34, gradeContrast: 1.015,
    bird: 0.65, stream: 1, wind: 1.05, cloudDrift: 0.5
  },
  bluehour: {
    key: 'bluehour', label: '蓝调时分', en: 'BLUE HOUR', icon: 'twilight',
    chapter: '宵 · 蓝调', chapterTitle: '蓝调樱庭', chapterSub: '天色将暗，灯火初明',
    skyTop: '#1e3468', skyMid: '#4e6fa8', skyHorizon: '#e0a9ac', skyBottom: '#9f9ab9',
    sunGlow: '#e8b0ae', sunAz: 12, sunEl: -2.5, sunColor: '#c8b6d4', sunIntensity: 0.58,
    sunDisc: 0, moonDisc: 0.25, stars: 0.25, moonLight: 0.35,
    moonAz: 34, moonEl: 26, moonColor: '#dfe9ff',
    hemiSky: '#7d95c9', hemiGround: '#8b7787', hemiIntensity: 0.52,
    ambientColor: '#b5a9c9', ambientIntensity: 0.20,
    fillColor: '#9c88a8', fillIntensity: 0.15,
    fogColor: '#a79bb3', fogDensity: 0.00285,
    cloudLight: '#e4d4d3', cloudShade: '#777c9e', cloudWarm: '#e9a7a2', cloudOpacity: 0.9,
    mountainBase: '#515c7f', mountainPeak: '#75758f', mountainSnow: '#d9d8e4', mountainHaze: '#a89db1', mountainSun: '#e5b7b2',
    waterDeep: '#233f5f', waterShallow: '#506f86', waterSky: '#b9a8be', waterSun: '#f2bfb4',
    lamp: 1.0, windowGlow: 1.0, fireflies: 0.55, petalsWind: 0.85, petalsRate: 0.9,
    bloom: 0.82, bloomRadius: 0.66, bloomThreshold: 0.74, exposure: 1.09,
    gradeSat: 1.04, gradeTemp: -0.1, gradeContrast: 1.02,
    bird: 0.22, stream: 1, wind: 0.8, cloudDrift: 0.35
  },
  night: {
    key: 'night', label: '繁星夜晚', en: 'STARRY NIGHT', icon: 'moon',
    chapter: '夜 · 星樱', chapterTitle: '星夜樱庭', chapterSub: '月照花林，灯影浮香',
    skyTop: '#07142f', skyMid: '#152b56', skyHorizon: '#4e607d', skyBottom: '#25324d',
    sunGlow: '#a9c4ff', sunAz: 24, sunEl: -20, sunColor: '#a8b7d9', sunIntensity: 0.13,
    sunDisc: 0, moonDisc: 1.0, stars: 1.0, moonLight: 1.0,
    moonAz: 27, moonEl: 38, moonColor: '#dce8ff',
    hemiSky: '#52648f', hemiGround: '#514358', hemiIntensity: 0.38,
    ambientColor: '#8395bd', ambientIntensity: 0.13,
    fillColor: '#6679a0', fillIntensity: 0.08,
    fogColor: '#2b3a57', fogDensity: 0.00295,
    cloudLight: '#a7b7d4', cloudShade: '#465677', cloudWarm: '#a6a6c9', cloudOpacity: 0.72,
    mountainBase: '#26344e', mountainPeak: '#3c4b64', mountainSnow: '#a9b8d1', mountainHaze: '#2d3b55', mountainSun: '#9aafd0',
    waterDeep: '#0d2137', waterShallow: '#1e3d51', waterSky: '#3e587a', waterSun: '#d8e7ff',
    lamp: 1.0, windowGlow: 1.0, fireflies: 1.0, petalsWind: 0.65, petalsRate: 0.75,
    bloom: 1.0, bloomRadius: 0.7, bloomThreshold: 0.6, exposure: 1.12,
    gradeSat: 0.97, gradeTemp: -0.2, gradeContrast: 1.035,
    bird: 0.08, stream: 0.9, wind: 0.65, cloudDrift: 0.22
  },
  fubuki: {
    key: 'fubuki', label: '樱吹雪', en: 'SAKURA FUBUKI', icon: 'petals',
    chapter: '花 · 吹雪', chapterTitle: '樱吹雪', chapterSub: '风起花如雪，春深不知处',
    skyTop: '#3e82c6', skyMid: '#8fc4e8', skyHorizon: '#f8dfe5', skyBottom: '#f3d6dd',
    sunGlow: '#ffe4c4', sunAz: -28, sunEl: 31, sunColor: '#fff0dd', sunIntensity: 2.0,
    sunDisc: 0.8, moonDisc: 0, stars: 0, moonLight: 0,
    moonAz: 34, moonEl: 34, moonColor: '#e8f1ff',
    hemiSky: '#b4dcff', hemiGround: '#f6d3d1', hemiIntensity: 0.82,
    ambientColor: '#ffdfe5', ambientIntensity: 0.25,
    fillColor: '#ffcfd7', fillIntensity: 0.32,
    fogColor: '#ecd8e1', fogDensity: 0.00275,
    cloudLight: '#fff8f4', cloudShade: '#d3bdd8', cloudWarm: '#ffe1e2', cloudOpacity: 0.94,
    mountainBase: '#8097b0', mountainPeak: '#b0b8cb', mountainSnow: '#fff3f4', mountainHaze: '#eedbe2', mountainSun: '#ffe8e2',
    waterDeep: '#3d7b8b', waterShallow: '#86c1bb', waterSky: '#d9e8ef', waterSun: '#fff0da',
    lamp: 0.12, windowGlow: 0.2, fireflies: 0.0, petalsWind: 3.4, petalsRate: 3.0,
    bloom: 0.52, bloomRadius: 0.64, bloomThreshold: 0.86, exposure: 1.02,
    gradeSat: 1.13, gradeTemp: 0.18, gradeContrast: 1.012,
    bird: 0.5, stream: 1, wind: 2.0, cloudDrift: 1.3
  },
  morning: {
    key: 'morning', label: '初光清晨', en: 'FRESH MORNING', icon: 'sunrise',
    chapter: '晨 · 初光', chapterTitle: '晨光樱庭', chapterSub: '鸟声初起，花露未干',
    skyTop: '#5b8fd4', skyMid: '#9cc4e8', skyHorizon: '#ffe0c4', skyBottom: '#f7d8cd',
    sunGlow: '#ffd6a2', sunAz: -56, sunEl: 15, sunColor: '#ffe0b8', sunIntensity: 1.95,
    sunDisc: 1.0, moonDisc: 0, stars: 0, moonLight: 0,
    moonAz: 34, moonEl: 34, moonColor: '#e8f1ff',
    hemiSky: '#bdd9f5', hemiGround: '#f3d2ba', hemiIntensity: 0.74,
    ambientColor: '#ffe6d6', ambientIntensity: 0.23,
    fillColor: '#ffd2bd', fillIntensity: 0.33,
    fogColor: '#ead9dc', fogDensity: 0.00305,
    cloudLight: '#fff4ea', cloudShade: '#c3b6d2', cloudWarm: '#ffcfba', cloudOpacity: 0.95,
    mountainBase: '#7c89a8', mountainPeak: '#aaa5bb', mountainSnow: '#fff0e6', mountainHaze: '#e6d3d8', mountainSun: '#ffd6c0',
    waterDeep: '#2f6a86', waterShallow: '#79b3b8', waterSky: '#d9e6ee', waterSun: '#ffe4c0',
    lamp: 0.08, windowGlow: 0.16, fireflies: 0, petalsWind: 0.7, petalsRate: 0.85,
    bloom: 0.5, bloomRadius: 0.6, bloomThreshold: 0.86, exposure: 1.05,
    gradeSat: 1.07, gradeTemp: 0.12, gradeContrast: 1.01,
    bird: 1.3, stream: 1, wind: 0.75, cloudDrift: 0.55
  }
};
const ATMOS_ORDER = ['afternoon', 'dusk', 'bluehour', 'night', 'fubuki', 'morning'];
const ATMO_COLOR_KEYS = ['skyTop', 'skyMid', 'skyHorizon', 'skyBottom', 'sunGlow', 'sunColor', 'moonColor',
  'hemiSky', 'hemiGround', 'ambientColor', 'fillColor', 'fogColor', 'cloudLight', 'cloudShade', 'cloudWarm',
  'mountainBase', 'mountainPeak', 'mountainSnow', 'mountainHaze', 'mountainSun',
  'waterDeep', 'waterShallow', 'waterSky', 'waterSun'];
const ATMO_NUM_KEYS = ['sunAz', 'sunEl', 'sunIntensity', 'sunDisc', 'moonDisc', 'stars', 'moonLight',
  'moonAz', 'moonEl', 'hemiIntensity', 'ambientIntensity', 'fillIntensity', 'fogDensity', 'cloudOpacity',
  'lamp', 'windowGlow', 'fireflies', 'petalsWind', 'petalsRate', 'bloom', 'bloomRadius', 'bloomThreshold',
  'exposure', 'gradeSat', 'gradeTemp', 'gradeContrast', 'bird', 'stream', 'wind', 'cloudDrift'];

let atmoKey = 'afternoon';
let atmo = null;          // 当前插值状态
let atmoTarget = null;    // 目标状态
let atmoLight = null;
// 暖光池：场景里几十盏夜灯只在镜头附近点亮最亮的几盏，点光源数量恒定，着色器只编译一次
const WARM_POOL_MAX = 6;
let warmPool = null;
let warmPoolScratch = [];
function ensureWarmPool() {
  if (warmPool) return warmPool;
  warmPool = [];
  for (let i = 0; i < WARM_POOL_MAX; i++) {
    const l = new THREE.PointLight(0xffad66, 0, 16, 1.8);
    l.position.set(0, -999, 0);
    scene.add(l); warmPool.push(l);
  }
  return warmPool;
}
function updateWarmPool(lamp) {
  const pool = ensureWarmPool();
  const list = warmPoolScratch; list.length = 0;
  if (lamp > 0.01) {
    const cx = camera ? camera.position.x : 0, cz = camera ? camera.position.z : 0;
    for (let i = 0; i < warmLights.length; i++) {
      const r = warmLights[i];
      if (!r || r.visible === false || !(r.base > 0)) continue;
      const dx = r.x - cx, dz = r.z - cz;
      r._score = (r.base * (r.dist || 16)) / (dx * dx + dz * dz + 49);
      list.push(r);
    }
    list.sort((a, b) => b._score - a._score);
  }
  for (let i = 0; i < pool.length; i++) {
    const l = pool[i], r = list[i];
    if (!r) { l.intensity = 0; l.position.set(0, -999, 0); continue; }
    l.position.set(r.x, r.y, r.z);
    l.color.copy(r.color);
    l.distance = r.dist || 16;
    l.intensity = r.base * lamp;
  }
}
let hemiLight = null, ambientLight = null, fillLight = null;
let skyMat = null, skyDome = null;
let cloudGroup = null;
const cloudSprites = [];
let sunSprite = null, moonSprite = null;
let mountainMats = [];
let atmoChangeCallback = null;

function stateFromPreset(p) {
  const s = { key: p.key, label: p.label, en: p.en, icon: p.icon, chapter: p.chapter, chapterTitle: p.chapterTitle, chapterSub: p.chapterSub };
  for (const k of ATMO_COLOR_KEYS) s[k] = srgb(p[k]);
  for (const k of ATMO_NUM_KEYS) s[k] = p[k];
  return s;
}
function copyAtmoState(src, dst) {
  for (const k of ATMO_COLOR_KEYS) dst[k].copy(src[k]);
  for (const k of ATMO_NUM_KEYS) dst[k] = src[k];
  dst.key = src.key; dst.label = src.label; dst.en = src.en; dst.icon = src.icon;
  dst.chapter = src.chapter; dst.chapterTitle = src.chapterTitle; dst.chapterSub = src.chapterSub;
}
function setAtmosphere(key, instant) {
  const p = ATMOS_PRESETS[key];
  if (!p) return;
  atmoKey = key;
  if (!atmoTarget) atmoTarget = stateFromPreset(p);
  else {
    const next = stateFromPreset(p);
    copyAtmoState(next, atmoTarget);
  }
  if (instant || !atmo) {
    if (!atmo) atmo = stateFromPreset(p);
    else copyAtmoState(atmoTarget, atmo);
    applyAtmosphere(1);
  }
  if (atmoChangeCallback) atmoChangeCallback(key, instant);
}

function sunDirection(azDeg, elDeg) {
  const az = azDeg * DEG, el = elDeg * DEG;
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
}

// ---------------------------------------------------------------------
//  天空 Shader
// ---------------------------------------------------------------------
const SKY_VERT = `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(wp.xyz - cameraPosition);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SKY_FRAG = `
precision highp float;
varying vec3 vDir;
uniform vec3 uTop, uMid, uHorizon, uBottom, uSunColor, uSunGlow, uMoonColor, uCloudTint;
uniform vec3 uSunDir, uMoonDir;
uniform float uTime, uSunDisc, uMoonDisc, uStars, uCloudCover;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm2(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { s += a * noise2(p); p = rot * p * 2.03 + 13.7; a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.30, h));
  col = mix(col, uTop, smoothstep(0.22, 0.85, h));
  col = mix(uBottom, col, smoothstep(-0.10, 0.015, h));

  float sunDot = max(dot(d, uSunDir), 0.0);
  float sunAz = dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + 1e-5));
  float horizonWarm = pow(max(sunAz, 0.0), 3.0) * pow(1.0 - clamp(h, 0.0, 1.0), 6.0);
  col = mix(col, uSunGlow, horizonWarm * 0.42);
  col += uSunGlow * (pow(sunDot, 8.0) * 0.18 + pow(sunDot, 80.0) * 0.36);

  // 高空气流云
  float az = atan(d.z, d.x);
  vec2 skyUv = vec2(az * 1.8, h * 5.2);
  float cir = fbm2(skyUv * vec2(1.25, 2.5) + vec2(uTime * 0.004, uTime * 0.001));
  cir = smoothstep(0.56, 0.8, cir) * smoothstep(0.10, 0.42, h) * 0.30;
  vec3 cirColor = mix(uCloudTint, uSunGlow, horizonWarm * 0.45);
  col = mix(col, cirColor, cir * uCloudCover);

  // 太阳
  float sunCore = smoothstep(0.99955, 0.9998, sunDot);
  col += uSunColor * sunCore * 3.2 * uSunDisc;
  col += uSunColor * pow(sunDot, 420.0) * 0.8 * uSunDisc;

  // 月亮
  float moonDot = max(dot(d, uMoonDir), 0.0);
  float moonCore = smoothstep(0.99935, 0.9997, moonDot);
  float mottle = 0.8 + 0.2 * noise2(d.xy * 180.0 + 2.3);
  col += uMoonColor * moonCore * 1.7 * uMoonDisc * mottle;
  col += uMoonColor * pow(moonDot, 180.0) * 0.22 * uMoonDisc;

  // 星空
  if (uStars > 0.002) {
    vec2 sp = vec2(atan(d.z, d.x) / 6.2831853, asin(clamp(h, -1.0, 1.0)) / 3.1415926) * vec2(340.0, 170.0);
    vec2 cell = floor(sp);
    vec2 f = fract(sp) - 0.5;
    float hs = hash21(cell);
    float star = 0.0;
    if (hs > 0.92) {
      vec2 off = vec2(hash21(cell + 2.1), hash21(cell + 8.3)) - 0.5;
      float dist = length(f - off * 0.72);
      float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + hs * 3.0) + hs * 50.0);
      star = smoothstep(0.055, 0.0, dist) * pow((hs - 0.92) / 0.08, 1.6) * twinkle;
    }
    float mw = fbm2(vec2(atan(d.z, d.x) * 2.4 + 2.0, h * 4.2));
    star += pow(max(mw - 0.54, 0.0), 2.0) * 0.22;
    star *= smoothstep(0.03, 0.25, h);
    col += vec3(0.66, 0.78, 1.0) * star * uStars * 1.8;
  }

  // 地平线薄雾
  col = mix(col, uHorizon, exp(-max(h, 0.0) * 10.0) * 0.10);
  // 轻微抖动，避免色带
  col += (hash21(gl_FragCoord.xy) - 0.5) / 380.0;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <tonemapping_fragment>
}`;

function createSky() {
  const uniforms = {
    uTop: { value: srgb('#2c78c9') }, uMid: { value: srgb('#6fb8ef') },
    uHorizon: { value: srgb('#e4f3fb') }, uBottom: { value: srgb('#d9ebf2') },
    uSunColor: { value: srgb('#fff1d2') }, uSunGlow: { value: srgb('#ffe6b5') },
    uMoonColor: { value: srgb('#e8f1ff') }, uCloudTint: { value: srgb('#fffdf8') },
    uSunDir: { value: sunDirection(-34, 41) }, uMoonDir: { value: sunDirection(34, 34) },
    uTime: { value: 0 }, uSunDisc: { value: 1 }, uMoonDisc: { value: 0 },
    uStars: { value: 0 }, uCloudCover: { value: 0.7 }
  };
  skyMat = new THREE.ShaderMaterial({
    uniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false
  });
  skyDome = new THREE.Mesh(new THREE.SphereGeometry(1400, 48, 28), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -1000;
  scene.add(skyDome);
}

// ---------------------------------------------------------------------
//  程序化积云（Sprite 组合）
// ---------------------------------------------------------------------
function addCloudPuff(x, y, z, s, seed, shade, opacity, texIdx) {
  const mat = new THREE.SpriteMaterial({
    map: TEX['cloud' + texIdx], transparent: true, depthWrite: false,
    color: srgb('#ffffff'), opacity, fog: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(x, y, z);
  sp.scale.set(s * (0.95 + RNG() * 0.2), s * (0.6 + RNG() * 0.12), 1);
  sp.userData.shade = shade;
  sp.userData.baseOpacity = opacity;
  cloudSprites.push(sp);
  cloudGroup.add(sp);
  return sp;
}
function createCloudBank(cx, baseY, cz, width, height, count, seed, spreadZ) {
  const r = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const t = Math.pow(r(), 0.78);
    const yFrac = t;
    const bulge = Math.sin(Math.min(1, t) * Math.PI) * 0.6 + 0.45;
    const x = cx + (r() - 0.5) * width * bulge * (1.0 - t * 0.38);
    const y = baseY + t * height + (r() - 0.5) * 18;
    const z = cz + (r() - 0.5) * spreadZ;
    const s = (height * 0.22 + 24) * (0.7 + r() * 0.55) * (1.0 - t * 0.22);
    const shade = clamp(0.22 + (1.0 - t) * 0.72 + r() * 0.22, 0, 1);
    const op = 0.52 + r() * 0.3;
    addCloudPuff(x, y, z, s, seed + i, shade, op, Math.floor(r() * 3));
  }
  // 底部横向小云
  for (let i = 0; i < Math.floor(count * 0.3); i++) {
    const x = cx + (r() - 0.5) * width * 1.05;
    const y = baseY + r() * height * 0.18;
    const s = 36 + r() * 34;
    addCloudPuff(x, y, cz + (r() - 0.5) * spreadZ, s, seed + i + 90, 0.7 + r() * 0.25, 0.32 + r() * 0.18, Math.floor(r() * 3));
  }
}
function createClouds() {
  cloudGroup = new THREE.Group();
  cloudGroup.renderOrder = -700;
  scene.add(cloudGroup);
  createCloudBank(180, 20, -570, 280, 300, 46, 701, 60);   // 主积云
  createCloudBank(-300, 18, -530, 200, 165, 28, 702, 44);  // 左侧
  createCloudBank(470, 12, -470, 170, 115, 22, 703, 38);   // 右侧低云
  createCloudBank(-520, 8, -400, 170, 70, 16, 704, 32);
  createCloudBank(60, 5, -730, 500, 55, 18, 705, 30);      // 地平线云带
  // 太阳 / 月亮光晕
  const sunMat = new THREE.SpriteMaterial({ map: TEX.glow, color: srgb('#ffe3b0'), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  sunSprite = new THREE.Sprite(sunMat); sunSprite.scale.set(180, 180, 1); sunSprite.renderOrder = -900; scene.add(sunSprite);
  const moonMat = new THREE.SpriteMaterial({ map: TEX.glow, color: srgb('#dbe9ff'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  moonSprite = new THREE.Sprite(moonMat); moonSprite.scale.set(70, 70, 1); moonSprite.renderOrder = -900; scene.add(moonSprite);
}

// ---------------------------------------------------------------------
//  远山（顶点属性 + 随氛围改变颜色的 Shader）
// ---------------------------------------------------------------------
const MOUNT_VERT = `
attribute float aAlt;
attribute float aVar;
attribute float aSnow;
varying float vAlt; varying float vVar; varying float vSnow; varying vec3 vWorld;
void main(){
  vAlt = aAlt; vVar = aVar; vSnow = aSnow;
  vec4 wp = modelMatrix * vec4(position,1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const MOUNT_FRAG = `
varying float vAlt; varying float vVar; varying float vSnow; varying vec3 vWorld;
uniform vec3 uBase, uPeak, uSnow, uHaze, uSunTint;
uniform vec3 uSunDir;
float mh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mh(i), mh(i+vec2(1.0,0.0)), f.x), mix(mh(i+vec2(0.0,1.0)), mh(i+vec2(1.0,1.0)), f.x), f.y); }
float mf(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * mn(p); p = p * 2.07 + vec2(11.3, 7.1); a *= 0.5; } return s; }
void main(){
  // 多尺度噪声：岩层纹理 / 植被斑块 / 雪线起伏（替代光滑渐变的“馒头山”着色）
  vec2 q = vWorld.xz * 0.011;
  float n1 = mf(q);
  float n2 = mf(q * 3.3 + 5.2);
  float strata = mf(vec2(q.x * 0.55 + vAlt * 2.2, vAlt * 13.0 + n1 * 2.0));
  float alt = vAlt + (n1 - 0.5) * 0.2;
  // 山脚植被 → 岩石 → 雪线
  vec3 forest = mix(uBase * 0.66, uBase * 0.98, n2);
  vec3 rock = mix(uBase, uPeak, smoothstep(0.06, 0.82, alt));
  rock *= 0.8 + 0.42 * strata * (0.55 + 0.45 * n2);
  vec3 c = mix(forest, rock, smoothstep(0.1, 0.32, alt));
  float snowAmt = clamp(vSnow * 1.05, 0.0, 0.82);
  float snow = smoothstep(0.56, 0.72, alt + (n2 - 0.5) * 0.24) * snowAmt;
  c = mix(c, uSnow * (0.86 + 0.2 * n2), snow);
  // 沟壑明暗
  c *= 0.84 + 0.3 * smoothstep(0.22, 0.78, n2);
  c = mix(c, uHaze, (1.0 - smoothstep(0.0, 0.2, vAlt)) * 0.72);
  float sunFace = clamp(dot(normalize(vec3(vWorld.x, 0.5, vWorld.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))) * 0.5 + 0.5, 0.0, 1.0);
  c = mix(c, uSunTint, sunFace * 0.15 * (1.0 - snow * 0.55));
  c *= 0.93 + 0.14 * vVar;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
}`;
function createMountainMaterial() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: srgb('#6f8fae') }, uPeak: { value: srgb('#9bb7cf') },
      uSnow: { value: srgb('#eaf3fb') }, uHaze: { value: srgb('#d8e7ee') },
      uSunTint: { value: srgb('#ffe9d6') }, uSunDir: { value: sunDirection(-34, 41) }
    },
    vertexShader: MOUNT_VERT, fragmentShader: MOUNT_FRAG, fog: false, side: THREE.DoubleSide
  });
  mountainMats.push(mat);
  return mat;
}
function createRidgeRing(radius, maxH, seed, baseH, snowline) {
  const segs = 360, rings = 7;
  const r = mulberry32(seed);
  const pos = [], idx = [], aAlt = [], aVar = [], aSnow = [];
  const heights = [];
  // 多组山峰叠加
  const peaks = [];
  for (let i = 0; i < 9; i++) peaks.push({ a: r() * TAU, w: 0.18 + r() * 0.35, h: 0.4 + r() * 0.7 });
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU;
    let hv = baseH;
    for (const p of peaks) {
      let d = Math.abs(((a - p.a + Math.PI * 3) % TAU) - Math.PI);
      hv += Math.exp(-(d * d) / (p.w * p.w)) * maxH * p.h;
    }
    hv += Math.sin(a * 13.0 + seed) * maxH * 0.045 + Math.sin(a * 31.0 + seed * 2) * maxH * 0.02;
    // 多倍频脊线噪声：山脊有起伏与棱线，而不是圆滑弧线
    let ridge = 0, amp = 0.5, freq = 5.0;
    for (let o = 0; o < 4; o++) {
      const n = 1 - Math.abs(Math.sin(a * freq + seed * (o + 1) * 0.7 + o * 1.9));
      ridge += amp * n * n; amp *= 0.5; freq *= 2.13;
    }
    hv = hv * (0.8 + 0.34 * ridge) + (ridge - 0.45) * maxH * 0.18;
    heights.push(hv);
  }
  for (let j = 0; j <= rings; j++) {
    const v = j / rings;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU;
      const h = heights[i];
      const y = -22 + v * (h + 22) + Math.sin(a * 17 + j * 2.3 + seed) * maxH * 0.05 * Math.sin(Math.PI * v);
      const rad = radius + Math.sin(a * 7 + j) * 2.5 + Math.cos(a * 3.1 + seed) * 4
        + Math.sin(a * 23 + j * 1.7 + seed * 0.5) * 5.0 * v + Math.cos(a * 41 + seed) * 2.2 * v;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      pos.push(x, y, z);
      const alt = clamp((y + 18) / (maxH + 30), 0, 1);
      aAlt.push(alt);
      aVar.push(r() * 0.6 + Math.sin(a * 9 + j) * 0.2 + 0.5);
      let snow = smoothstep(snowline, snowline + 0.16, alt);
      if (j === 0) snow = 0;
      aSnow.push(snow * (seed % 2 ? 0.75 : 0.35));
    }
  }
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < segs; i++) {
      const a = j * (segs + 1) + i, b = a + 1, c = a + segs + 2, d = a + segs + 1;
      idx.push(a, d, b, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aAlt', new THREE.Float32BufferAttribute(aAlt, 1));
  g.setAttribute('aVar', new THREE.Float32BufferAttribute(aVar, 1));
  g.setAttribute('aSnow', new THREE.Float32BufferAttribute(aSnow, 1));
  g.setIndex(idx); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, createMountainMaterial());
  mesh.frustumCulled = false;
  return mesh;
}
function createFuji() {
  const radial = 64, rings = 28;
  const pos = [], idx = [], aAlt = [], aVar = [], aSnow = [];
  const H = 185, baseR = 160;
  const r = mulberry32(882);
  const phases = [r() * 10, r() * 10, r() * 10];
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const y = -20 + t * (H + 20);
    const profile = Math.pow(1 - t, 0.72);
    for (let i = 0; i <= radial; i++) {
      const a = (i / radial) * TAU;
      const wob = 1 + Math.sin(a * 5 + phases[0]) * 0.07 + Math.sin(a * 11 + phases[1]) * 0.035 + Math.sin(a * 23 + phases[2]) * 0.012;
      const rad = baseR * profile * wob + Math.sin(a * 7 + t * 9) * 4
        + Math.sin(a * 15 + 2.1) * baseR * 0.055 * profile * profile
        + Math.sin(a * 31 + t * 5) * baseR * 0.018 * profile;
      const yy = y + Math.sin(a * 11 + t * 4) * 3.2 * Math.sin(Math.PI * t);
      pos.push(Math.cos(a) * rad, yy, Math.sin(a) * rad);
      aAlt.push(t);
      aVar.push(0.5 + 0.5 * Math.sin(a * 9 + t * 20));
      const snowLine = 0.55 + Math.sin(a * 8 + 1.7) * 0.035 + Math.sin(a * 23) * 0.015;
      aSnow.push(smoothstep(snowLine, snowLine + 0.06, t));
    }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < radial; i++) {
    const a = j * (radial + 1) + i, b = a + 1, c = a + radial + 2, d = a + radial + 1;
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aAlt', new THREE.Float32BufferAttribute(aAlt, 1));
  g.setAttribute('aVar', new THREE.Float32BufferAttribute(aVar, 1));
  g.setAttribute('aSnow', new THREE.Float32BufferAttribute(aSnow, 1));
  g.setIndex(idx); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, createMountainMaterial());
  mesh.position.set(-155, 0, -560);
  mesh.frustumCulled = false;
  return mesh;
}
function createMountains() {
  // 群山环抱整张地图（樱花村 z≈0、南行石路、大版市 z≈330 都在环内）：圆心放在地图中部，
  // 半径相应外扩，避免山体切入大版市南端把建筑盖住；对樱花村来说北侧山距与原先一致
  const cz = 168;
  const far = createRidgeRing(768, 112, 101, 18, 0.62);
  far.position.set(0, 4, cz); scene.add(far);
  const mid = createRidgeRing(638, 88, 207, 14, 0.7);
  mid.position.set(0, 2, cz); scene.add(mid);
  const near = createRidgeRing(523, 46, 311, 8, 1.2);
  near.position.set(0, 0, cz); scene.add(near);
  scene.add(createFuji());
}

// ---------------------------------------------------------------------
//  灯光初始化 & 每帧应用氛围
// ---------------------------------------------------------------------
function createAtmosphere() {
  atmo = stateFromPreset(ATMOS_PRESETS.afternoon);
  atmoTarget = stateFromPreset(ATMOS_PRESETS.afternoon);
  createSky();
  createClouds();
  createMountains();

  hemiLight = new THREE.HemisphereLight(srgb('#a9d9ff'), srgb('#f4d9c2'), 0.8);
  scene.add(hemiLight);
  ambientLight = new THREE.AmbientLight(srgb('#ffeadc'), 0.2);
  scene.add(ambientLight);

  atmoLight = new THREE.DirectionalLight(srgb('#fff1d2'), 2.2);
  atmoLight.castShadow = true;
  atmoLight.shadow.mapSize.set(2048, 2048);
  atmoLight.shadow.camera.near = 20;
  atmoLight.shadow.camera.far = 260;
  atmoLight.shadow.camera.left = -55;
  atmoLight.shadow.camera.right = 55;
  atmoLight.shadow.camera.top = 60;
  atmoLight.shadow.camera.bottom = -60;
  atmoLight.shadow.bias = -0.0006;
  atmoLight.shadow.normalBias = 0.035;
  atmoLight.target.position.set(0, 2, -8);
  scene.add(atmoLight); scene.add(atmoLight.target);

  fillLight = new THREE.DirectionalLight(srgb('#ffddc7'), 0.3);
  fillLight.position.set(35, 32, 70);
  fillLight.target.position.set(0, 2, -10);
  scene.add(fillLight); scene.add(fillLight.target);

  scene.fog = new THREE.FogExp2(srgb('#cfe5ef'), 0.00225);
  applyAtmosphere(1);
}

function applyAtmosphere(dtFactor) {
  if (!atmo) return;
  const a = atmo;
  const sunDir = sunDirection(a.sunAz, a.sunEl);
  const moonDir = sunDirection(a.moonAz, a.moonEl);
  // 光照方向：夜晚过渡到月光
  const lightDir = sunDir.clone().lerp(moonDir, clamp(a.moonLight, 0, 1)).normalize();
  const lightColor = a.sunColor.clone().lerp(a.moonColor, clamp(a.moonLight, 0, 1));
  // 阴影视锥跟随玩家（按 4m 对齐避免阴影抖动）：无论在樱花村还是大版市都有清晰投影
  const plx = (typeof player !== 'undefined' && player) ? player.x : 0;
  const plz = (typeof player !== 'undefined' && player) ? player.z : -8;
  atmoLight.target.position.set(Math.round(plx / 4) * 4, 2, Math.round(plz / 4) * 4);
  atmoLight.position.copy(lightDir).multiplyScalar(120).add(atmoLight.target.position);
  atmoLight.color.copy(lightColor);
  atmoLight.intensity = a.sunIntensity;
  hemiLight.color.copy(a.hemiSky);
  hemiLight.groundColor.copy(a.hemiGround);
  // 环境光照 IBL 已承担一部分漫反射补光，半球光与环境光略降，画面更通透、有明暗层次
  hemiLight.intensity = a.hemiIntensity * 0.8;
  ambientLight.color.copy(a.ambientColor);
  ambientLight.intensity = a.ambientIntensity * 0.58;
  fillLight.color.copy(a.fillColor);
  fillLight.intensity = a.fillIntensity;
  if (scene.fog) { scene.fog.color.copy(a.fogColor); scene.fog.density = a.fogDensity; }

  if (skyMat) {
    const u = skyMat.uniforms;
    u.uTop.value.copy(a.skyTop); u.uMid.value.copy(a.skyMid);
    u.uHorizon.value.copy(a.skyHorizon); u.uBottom.value.copy(a.skyBottom);
    u.uSunColor.value.copy(a.sunColor); u.uSunGlow.value.copy(a.sunGlow);
    u.uMoonColor.value.copy(a.moonColor); u.uCloudTint.value.copy(a.cloudLight);
    u.uSunDir.value.copy(sunDir); u.uMoonDir.value.copy(moonDir);
    u.uSunDisc.value = a.sunDisc; u.uMoonDisc.value = a.moonDisc;
    u.uStars.value = a.stars;
    u.uCloudCover.value = 0.55 + a.cloudOpacity * 0.35;
  }
  // 云的颜色：底部偏蓝紫、顶部偏白暖
  for (const sp of cloudSprites) {
    const ud = sp.userData;
    const shade = clamp(ud.shade, 0, 1);
    const c = a.cloudLight.clone().lerp(a.cloudShade, shade * 0.85);
    // 朝向太阳的一侧略暖
    c.lerp(a.cloudWarm, (1 - shade) * 0.16);
    sp.material.color.copy(c);
    sp.material.opacity = ud.baseOpacity * a.cloudOpacity;
  }
  // 山体
  for (const m of mountainMats) {
    m.uniforms.uBase.value.copy(a.mountainBase);
    m.uniforms.uPeak.value.copy(a.mountainPeak);
    m.uniforms.uSnow.value.copy(a.mountainSnow);
    m.uniforms.uHaze.value.copy(a.mountainHaze);
    m.uniforms.uSunTint.value.copy(a.mountainSun);
    m.uniforms.uSunDir.value.copy(sunDir);
  }
  // 灯笼、窗纸、发光
  for (const m of lanternMaterials) {
    m.emissiveIntensity = 0.12 + a.lamp * 2.4;
    if (m.userData.baseEmissive) m.emissive.copy(m.userData.baseEmissive).multiplyScalar(0.4 + a.lamp * 0.8);
  }
  for (const m of glowMaterials) {
    m.emissiveIntensity = 0.05 + a.windowGlow * 1.55;
  }
  for (const sp of nightSprites) {
    sp.material.opacity = (sp.userData.baseOpacity || 0.5) * a.lamp;
  }
  updateWarmPool(a.lamp);
  if (typeof updateGrade === 'function') updateGrade();
  if (typeof updateWaterAtmosphere === 'function') updateWaterAtmosphere(a);
  if (typeof updatePetalAtmosphere === 'function') updatePetalAtmosphere(a);
  if (sunSprite) {
    sunSprite.material.color.copy(a.sunGlow);
    sunSprite.material.opacity = 0.35 * a.sunDisc * (a.sunEl > -2 ? 1 : 0);
  }
  if (moonSprite) {
    moonSprite.material.color.copy(a.moonColor);
    moonSprite.material.opacity = 0.32 * a.moonDisc;
  }
  if (composer && composer.passes) {
    const bloom = composer.passes.find(p => p instanceof THREE.UnrealBloomPass);
    if (bloom) {
      bloom.strength = a.bloom * (typeof getGradeBloomMul === 'function' ? getGradeBloomMul() : 1);
      bloom.radius = a.bloomRadius; bloom.threshold = a.bloomThreshold;
    }
  }
}

function updateAtmosphere(dt, time) {
  if (!atmo || !atmoTarget) return;
  const k = 1 - Math.exp(-dt * 0.72);
  for (const key of ATMO_COLOR_KEYS) atmo[key].lerp(atmoTarget[key], k);
  for (const key of ATMO_NUM_KEYS) atmo[key] = lerp(atmo[key], atmoTarget[key], k);
  applyAtmosphere();
  if (skyMat) skyMat.uniforms.uTime.value = time;
  if (skyDome) skyDome.position.copy(camera.position);
  if (sunSprite) sunSprite.position.copy(camera.position).add(sunDirection(atmo.sunAz, atmo.sunEl).multiplyScalar(1000));
  if (moonSprite) moonSprite.position.copy(camera.position).add(sunDirection(atmo.moonAz, atmo.moonEl).multiplyScalar(1000));
  if (cloudGroup) {
    cloudGroup.position.x = Math.sin(time * 0.0045 * atmo.cloudDrift) * 12;
    cloudGroup.position.y = Math.sin(time * 0.0031) * 2.0;
  }
  if (typeof updateDayNight === 'function') updateDayNight(dt);
}

// ---------------------------------------------------------------------
//  现实时间昼夜：按玩家设备时钟自动切换氛围（8:00 清晨 / 20:00 夜晚）
//   · 05:00–09:00 初光清晨；09:00–16:30 晴朗白昼；16:30–18:30 浪漫黄昏；
//     18:30–20:00 蓝调时分；20:00–05:00 繁星夜晚。
//   · 手动切换（氛围按钮 / 1–6 键 / 睡到清晨）只在当前时段内生效，跨入下一时段自动回到实时。
// ---------------------------------------------------------------------
const DAYNIGHT_PERIODS = [
  { key: 'morning', name: '清晨', from: 5.0, to: 9.0 },
  { key: 'afternoon', name: '白昼', from: 9.0, to: 16.5 },
  { key: 'dusk', name: '黄昏', from: 16.5, to: 18.5 },
  { key: 'bluehour', name: '入夜', from: 18.5, to: 20.0 },
  { key: 'night', name: '夜晚', from: 20.0, to: 29.0 }
];
let dayNightDebugHour = null;   // 调试用：临时指定「现在几点」（null = 跟随真实设备时间）
let dayNightManual = null;      // 手动氛围覆盖（null = 自动跟随现实时间）
let dayNightManualPeriod = '';  // 覆盖发生时所在的现实时段：时段一变就失效，回到实时昼夜
let dayNightLastPeriod = '';
let dayNightCheckT = 0;
let dayNightLastChip = '';
let dayNightUiCallback = null;

function dayNightPad2(n) { return (n < 10 ? '0' : '') + n; }
function dayNightHour() {
  if (dayNightDebugHour !== null) return dayNightDebugHour;
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
function dayNightClock() {
  if (dayNightDebugHour !== null) {
    const h = ((dayNightDebugHour % 24) + 24) % 24;
    return { h: Math.floor(h), m: Math.floor((h % 1) * 60), hour: dayNightDebugHour };
  }
  const d = new Date();
  return { h: d.getHours(), m: d.getMinutes(), hour: d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 };
}
function dayNightPeriodAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 9) return DAYNIGHT_PERIODS[0];
  if (h >= 9 && h < 16.5) return DAYNIGHT_PERIODS[1];
  if (h >= 16.5 && h < 18.5) return DAYNIGHT_PERIODS[2];
  if (h >= 18.5 && h < 20) return DAYNIGHT_PERIODS[3];
  return DAYNIGHT_PERIODS[4];
}
function dayNightNow() {
  const hour = dayNightHour();
  const p = dayNightPeriodAt(hour);
  const c = dayNightClock();
  return {
    hour: hour, key: p.key, periodName: p.name,
    text: dayNightPad2(c.h) + ':' + dayNightPad2(c.m),
    manual: dayNightManual, manualPeriod: dayNightManualPeriod
  };
}
function dayNightKey() { return dayNightPeriodAt(dayNightHour()).key; }
function dayNightIsNight() { return dayNightKey() === 'night'; }
function dayNightUi() {
  const info = dayNightNow();
  const sig = info.text + '|' + info.key + '|' + (dayNightManual || '');
  if (sig === dayNightLastChip) return;
  dayNightLastChip = sig;
  if (typeof dayNightUiCallback === 'function') dayNightUiCallback(info);
}
// 应用当前该有的氛围：手动覆盖仍在本时段内则保持手动，否则跟随现实时间
function dayNightApply(instant) {
  if (typeof atmoLight === 'undefined' || !atmoLight || !atmo) return;
  const hour = dayNightHour();
  const p = dayNightPeriodAt(hour);
  let key = p.key;
  if (dayNightManual) {
    if (dayNightManualPeriod === p.key) key = dayNightManual;
    else { dayNightManual = null; dayNightManualPeriod = ''; }
  }
  dayNightLastPeriod = p.key;
  if (atmoKey !== key && typeof setAtmosphere === 'function') {
    const zen = (typeof gameMode !== 'undefined' && gameMode === 'zen');
    if (!zen) setAtmosphere(key, !!instant);
  }
  dayNightUi();
}
// 手动切换氛围（按钮 / 数字键 / 睡到清晨）：当前时段内保持，跨时段自动回到实时昼夜
function dayNightSetManual(key, instant) {
  if (!ATMOS_PRESETS[key]) return;
  dayNightManual = key;
  dayNightManualPeriod = dayNightPeriodAt(dayNightHour()).key;
  if (typeof setAtmosphere === 'function') setAtmosphere(key, !!instant);
  dayNightLastChip = '';
  dayNightUi();
}
function dayNightClearManual() {
  if (!dayNightManual) return false;
  dayNightManual = null; dayNightManualPeriod = '';
  dayNightLastChip = '';
  dayNightApply(false);
  return true;
}
function dayNightInit() {
  dayNightManual = null; dayNightManualPeriod = '';
  dayNightLastPeriod = dayNightPeriodAt(dayNightHour()).key;
  if (typeof setAtmosphere === 'function') setAtmosphere(dayNightKey(), true);
  dayNightLastChip = '';
  dayNightUi();
  if (typeof document !== 'undefined' && !dayNightInit._bound) {
    dayNightInit._bound = true;
    const wake = () => {
      dayNightCheckT = 1;
      if (atmoLight && atmo) { dayNightLastChip = ''; dayNightApply(false); }
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    if (typeof window !== 'undefined') window.addEventListener('focus', wake);
  }
}
function updateDayNight(dt) {
  dayNightCheckT += dt;
  if (dayNightCheckT < 0.5) return;
  dayNightCheckT = 0;
  if (typeof atmoLight === 'undefined' || !atmoLight || !atmo) return;
  const p = dayNightPeriodAt(dayNightHour());
  if (p.key !== dayNightLastPeriod) { dayNightLastChip = ''; dayNightApply(false); return; }
  // 静心模式固定镜头氛围，不在这里抢；退出后下一拍自动回到实时
  if (typeof gameMode !== 'undefined' && gameMode === 'zen') { dayNightUi(); return; }
  const want = dayNightManual ? dayNightManual : p.key;
  if (atmoKey !== want) { dayNightLastChip = ''; dayNightApply(false); return; }
  dayNightUi();
}
if (typeof window !== 'undefined') {
  window.DAYNIGHT = {
    periods: DAYNIGHT_PERIODS,
    now: dayNightNow,
    hour: dayNightHour,
    key: dayNightKey,
    isNight: dayNightIsNight,
    periodAt: dayNightPeriodAt,
    setManual: dayNightSetManual,
    clearManual: dayNightClearManual,
    apply: dayNightApply,
    setDebugHour: (h) => {
      dayNightDebugHour = (h === null || h === undefined || !isFinite(+h)) ? null : +h;
      dayNightLastChip = '';
      if (atmoLight && atmo) dayNightApply(false);
      else dayNightUi();
    }
  };
}
