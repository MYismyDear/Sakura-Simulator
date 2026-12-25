/* =====================================================================
 *  08 · 渲染器 / HDR 后期（泛光 · 电影调色 · 摄影滤镜 · FXAA）/ 截图
 * ===================================================================== */

// ---------------------------------------------------------------------
//  摄影滤镜预设（叠加在氛围基础调色之上）
//  exp 曝光倍率 / sat 饱和 / temp 色温（+暖 -冷）/ contrast 对比
//  gain 通道增益 / lift 暗部抬升 / shadow,high 分离色调 / fade 褪色 / vignette 暗角 / grain 颗粒 / bloom 泛光倍率
// ---------------------------------------------------------------------
const PHOTO_FILTERS = [
  { id: 'natural', name: '原画', en: 'Natural',
    exp: 1.00, sat: 1.02, temp: 0.00, contrast: 1.00, gain: [1.000, 1.000, 1.000], lift: [0.000, 0.000, 0.000],
    shadow: [0.000, 0.000, 0.000], high: [0.000, 0.000, 0.000], fade: 0.000, vignette: 0.12, grain: 0.012, bloom: 1.00 },
  { id: 'shinkai', name: '新海', en: 'Celestial',
    exp: 1.045, sat: 1.18, temp: -0.02, contrast: 1.035, gain: [1.000, 1.006, 1.022], lift: [0.004, 0.008, 0.018],
    shadow: [0.000, 0.012, 0.030], high: [0.030, 0.012, 0.022], fade: 0.020, vignette: 0.09, grain: 0.008, bloom: 1.18 },
  { id: 'golden', name: '鎏金', en: 'Golden Hour',
    exp: 1.025, sat: 1.12, temp: 0.34, contrast: 1.03, gain: [1.035, 1.000, 0.940], lift: [0.012, 0.004, 0.000],
    shadow: [0.020, 0.008, 0.000], high: [0.036, 0.022, 0.000], fade: 0.030, vignette: 0.21, grain: 0.018, bloom: 1.25 },
  { id: 'azure', name: '青空', en: 'Azure',
    exp: 1.05, sat: 1.16, temp: -0.22, contrast: 1.04, gain: [0.970, 1.010, 1.045], lift: [0.000, 0.008, 0.016],
    shadow: [0.000, 0.010, 0.028], high: [0.000, 0.012, 0.022], fade: 0.000, vignette: 0.10, grain: 0.008, bloom: 1.12 },
  { id: 'sakura', name: '绯樱', en: 'Sakura',
    exp: 1.03, sat: 1.14, temp: 0.14, contrast: 1.02, gain: [1.036, 0.974, 1.006], lift: [0.014, 0.003, 0.008],
    shadow: [0.024, 0.000, 0.014], high: [0.032, 0.010, 0.022], fade: 0.035, vignette: 0.20, grain: 0.016, bloom: 1.22 },
  { id: 'nostalgia', name: '旧梦', en: 'Nostalgia',
    exp: 0.985, sat: 0.84, temp: 0.20, contrast: 0.95, gain: [1.020, 0.995, 0.930], lift: [0.020, 0.014, 0.008],
    shadow: [0.030, 0.020, 0.005], high: [0.036, 0.020, 0.000], fade: 0.12, vignette: 0.34, grain: 0.050, bloom: 1.05 },
  { id: 'sumi', name: '墨染', en: 'Sumi Ink',
    exp: 1.00, sat: 0.07, temp: -0.06, contrast: 1.13, gain: [0.980, 0.990, 1.020], lift: [0.004, 0.004, 0.008],
    shadow: [0.000, 0.004, 0.012], high: [0.020, 0.020, 0.018], fade: 0.050, vignette: 0.36, grain: 0.055, bloom: 0.90 }
];

// 整体曝光微调（结合 ACES 曲线统一校准画面明度）
const GRADE_EXPOSURE = 1.0;

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uExposure: { value: 1.0 },
    uSat: { value: 1.0 },
    uTemp: { value: 0.0 },
    uContrast: { value: 1.0 },
    uGain: { value: new THREE.Vector3(1, 1, 1) },
    uLift: { value: new THREE.Vector3(0, 0, 0) },
    uShadowTint: { value: new THREE.Vector3(0, 0, 0) },
    uHighTint: { value: new THREE.Vector3(0, 0, 0) },
    uFade: { value: 0.0 },
    uVignette: { value: 0.12 },
    uGrain: { value: 0.012 },
    uTime: { value: 0.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D tDiffuse;
    uniform float uExposure, uSat, uTemp, uContrast, uFade, uVignette, uGrain, uTime;
    uniform vec3 uGain, uLift, uShadowTint, uHighTint;

    vec3 ACESFilm(vec3 x) {
      // Narkowicz ACES 拟合：高光柔和收束，保留通透的亮部层次
      const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }
    vec3 toSRGB(vec3 c) {
      vec3 lo = c * 12.92;
      vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
      return mix(lo, hi, step(vec3(0.0031308), c));
    }
    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = max(c, vec3(0.0)) * uExposure;
      // 场景材质阶段已完成 ACESFilmic 色调映射（renderer.toneMapping + toneMappingExposure），
      // 这里只做 线性 → sRGB 显示编码，再进入电影调色
      c = toSRGB(c);
      // 白平衡：temp > 0 偏暖，< 0 偏冷
      c.r *= 1.0 + uTemp * 0.085;
      c.g *= 1.0 + uTemp * 0.012;
      c.b *= 1.0 - uTemp * 0.095;
      // 滤镜通道增益
      c *= uGain;
      // 分离色调：暗部 / 高光分别染色
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float shMask = 1.0 - smoothstep(0.0, 0.58, l);
      float hiMask = smoothstep(0.45, 1.0, l);
      c += uShadowTint * shMask + uHighTint * hiMask;
      // 饱和度
      l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uSat);
      // 对比（围绕中灰）+ 轻微 S 曲线：让明暗层次更立体、减少“发灰”
      c = (c - 0.5) * uContrast + 0.5;
      c = clamp(c, 0.0, 1.0);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
      // 褪色胶片：黑位轻抬 + 少量奶白底
      c = c * (1.0 - uFade * 0.34) + uFade * vec3(0.090, 0.080, 0.074) + uLift;
      // 柔和暗角
      vec2 q = vUv - 0.5;
      float vd = length(q * vec2(1.0, 0.86));
      float vig = smoothstep(0.34, 0.88, vd);
      c *= 1.0 - vig * uVignette;
      // 细微胶片颗粒（亮部更轻）
      float g = hash12(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
      c += g * uGrain * (0.55 + 0.45 * (1.0 - l));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`
};

let renderPass = null;
let bloomPass = null;
let gradePass = null;
let fxaaPass = null;
const gradeState = { filter: 0 };

function getGradeFilter() {
  return PHOTO_FILTERS[gradeState.filter] || PHOTO_FILTERS[0];
}
function getGradeBloomMul() {
  const f = getGradeFilter();
  return f ? f.bloom : 1;
}

function initPost() {
  const canvas = document.getElementById('scene');
  renderer = new THREE.WebGLRenderer({
    canvas: canvas, antialias: false, alpha: false,
    powerPreference: 'high-performance', preserveDrawingBuffer: true, stencil: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // 真实感管线：场景材质阶段直接做 ACES 色调映射并输出 sRGB（r128 的等价写法：outputEncoding = sRGBEncoding）
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 1700);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  clock = new THREE.Clock();

  initComposer();
  bootMark('composer');
  // IBL 环境光照（程序化等距柱状环境即时可用 → 异步替换为外接 HDRI，失败自动降级）
  if (typeof realismInitRenderer === 'function') realismInitRenderer();
  bootMark('realismInitRenderer');
}

function initComposer() {
  const w = window.innerWidth, h = window.innerHeight;
  const pr = renderer.getPixelRatio();
  const pw = Math.max(2, Math.floor(w * pr));
  const ph = Math.max(2, Math.floor(h * pr));

  // HDR 线性渲染目标：WebGL2 需确认可渲染半浮点，否则回退 8bit
  let hdrType = THREE.UnsignedByteType;
  if (renderer.capabilities.isWebGL2) {
    if (renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float')) hdrType = THREE.HalfFloatType;
  } else if (renderer.extensions.get('EXT_color_buffer_half_float') || renderer.extensions.get('OES_texture_half_float')) {
    hdrType = THREE.HalfFloatType;
  }
  const rt = new THREE.WebGLRenderTarget(pw, ph, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: hdrType,
    stencilBuffer: false,
    depthBuffer: true
  });
  rt.texture.generateMipmaps = false;
  rt.texture.name = 'SakuraHDR';

  composer = new THREE.EffectComposer(renderer, rt);
  composer.setPixelRatio(1);
  composer.setSize(pw, ph);

  renderPass = new THREE.RenderPass(scene, camera);
  bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(pw, ph), 0.38, 0.55, 0.92);
  gradePass = new THREE.ShaderPass(GradeShader);
  fxaaPass = new THREE.ShaderPass(THREE.FXAAShader);
  fxaaPass.material.uniforms.resolution.value.set(1 / pw, 1 / ph);

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(gradePass);
  composer.addPass(fxaaPass);

  updateGrade();
}

function resizePost() {
  if (!renderer) return;
  const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  if (camera) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if (composer) {
    const pr = renderer.getPixelRatio();
    const pw = Math.max(2, Math.floor(w * pr));
    const ph = Math.max(2, Math.floor(h * pr));
    composer.setSize(pw, ph);
    if (fxaaPass) fxaaPass.material.uniforms.resolution.value.set(1 / pw, 1 / ph);
  }
}

// 根据氛围与当前滤镜刷新调色 uniform（由 applyAtmosphere 与 09 调用）
function updateGrade() {
  if (!gradePass) return;
  const f = getGradeFilter();
  const u = gradePass.uniforms;
  const a = atmo;
  // 曝光交给渲染器的 ACES 色调映射（renderer.toneMappingExposure），滤镜的 exp 作为后期增益
  if (renderer) renderer.toneMappingExposure = (a ? a.exposure : 1.03) * GRADE_EXPOSURE;
  u.uExposure.value = f.exp;
  if (typeof realismApplyEnv === 'function') realismApplyEnv();
  u.uSat.value = (a ? a.gradeSat : 1.05) * f.sat * 1.05;
  u.uTemp.value = (a ? a.gradeTemp : 0.02) + f.temp;
  u.uContrast.value = (a ? a.gradeContrast : 1.01) * f.contrast * 1.03;
  u.uGain.value.set(f.gain[0], f.gain[1], f.gain[2]);
  u.uLift.value.set(f.lift[0], f.lift[1], f.lift[2]);
  u.uShadowTint.value.set(f.shadow[0], f.shadow[1], f.shadow[2]);
  u.uHighTint.value.set(f.high[0], f.high[1], f.high[2]);
  u.uFade.value = f.fade;
  u.uVignette.value = f.vignette;
  u.uGrain.value = f.grain;
}

function setPhotoFilter(idx) {
  const n = PHOTO_FILTERS.length;
  gradeState.filter = ((idx % n) + n) % n;
  updateGrade();
  if (typeof onPhotoFilterChanged === 'function') onPhotoFilterChanged(getGradeFilter(), gradeState.filter);
  return getGradeFilter();
}

function stampNow() {
  const d = new Date();
  const p = n => (n < 10 ? '0' : '') + n;
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

// 重新渲染一帧并导出 PNG（保存到下载目录）
function capturePhoto() {
  try {
    if (composer) composer.render();
    const url = renderer.domElement.toDataURL('image/png');
    const name = 'sakura-garden-' + stampNow() + '.png';
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); }, 80);
    return name;
  } catch (err) {
    console.warn('截图保存失败', err);
    return null;
  }
}
