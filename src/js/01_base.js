/* =====================================================================
 *  樱之庭 · SAKURA SIMULATOR
 *  01 · 基础工具 / 数学 / 颜色 / 几何构建器 / 程序化贴图
 * ===================================================================== */
'use strict';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeSine = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// 全局确定性随机（场景布局）
const RNG = mulberry32(20260321);
const rnd = (a = 1, b) => b === undefined ? RNG() * a : a + RNG() * (b - a);
const rndSign = () => RNG() < 0.5 ? -1 : 1;
const pick = arr => arr[Math.floor(RNG() * arr.length)];

// ---- 颜色：所有输入 sRGB hex，转为线性空间参与光照与后处理 ----
function srgb(hex) {
  const c = new THREE.Color(hex);
  if (c.convertSRGBToLinear) c.convertSRGBToLinear();
  else { c.r = Math.pow(c.r, 2.2); c.g = Math.pow(c.g, 2.2); c.b = Math.pow(c.b, 2.2); }
  return c;
}
function srgbHexRGB(hex) {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
}
function mixColorHex(a, b, t) {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  ca.lerp(cb, t);
  return '#' + ca.getHexString();
}
function v3(x, y, z) { return new THREE.Vector3(x, y, z); }
function vec3(x, y, z) { return new THREE.Vector3(x, y, z); }

const $ = id => document.getElementById(id);
const dom = {};

// 全局渲染对象（在 08 / 09 中初始化）
let scene, camera, renderer, composer, clock;
let MAX_ANISO = 4;

// 纹理与材质登记（供氛围切换）
const glowMaterials = [];     // 窗纸暖光
const lanternMaterials = [];  // 灯笼、纸灯
const emissiveWater = [];     // 预留
const nightSprites = [];      // 夜间光晕
const warmLights = [];        // 夜晚点光源
const interactables = [];     // 可互动对象
const hitTargets = [];        // 可点击射线目标（根节点）
const swayList = [];          // 随风摆动的小物
const softBlockers = [];      // 仅用于植被/花瓣避让的占地范围
function registerInteractable(o) { interactables.push(o); return o; }

// ---- 材质缓存 ----
const _matCache = {};
function lambert(hex, opts) {
  return new THREE.MeshLambertMaterial(Object.assign({ color: srgb(hex) }, opts || {}));
}
function standard(hex, rough, metal, opts) {
  return new THREE.MeshStandardMaterial(Object.assign({ color: srgb(hex), roughness: rough === undefined ? 0.7 : rough, metalness: metal || 0 }, opts || {}));
}
function basic(hex, opts) {
  return new THREE.MeshBasicMaterial(Object.assign({ color: srgb(hex) }, opts || {}));
}

const IDENTITY_M = new THREE.Matrix4();

// 矩阵辅助
function makeM(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
  m.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sx, sy, sz));
  return m;
}

// =====================================================================
//  MeshBuilder：将多个几何体合并为一个带顶点色的 BufferGeometry
// =====================================================================
class MeshBuilder {
  constructor() {
    this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = [];
    this._v = new THREE.Vector3(); this._n = new THREE.Vector3();
    this._nm = new THREE.Matrix3();
  }
  _baseColor(color) {
    if (color === null || color === undefined) return [1, 1, 1];
    if (Array.isArray(color)) return color;
    const c = (color.isColor) ? color : srgb(color);
    return [c.r, c.g, c.b];
  }
  add(geom, matrix, color, alpha) {
    const p = geom.attributes.position, n = geom.attributes.normal, u = geom.attributes.uv;
    const base = this.pos.length / 3;
    const c = this._baseColor(color);
    const nm = this._nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      this._v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(matrix);
      this.pos.push(this._v.x, this._v.y, this._v.z);
      if (n) {
        this._n.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(nm).normalize();
        this.nor.push(this._n.x, this._n.y, this._n.z);
      } else this.nor.push(0, 1, 0);
      if (u) this.uv.push(u.getX(i), u.getY(i)); else this.uv.push(0, 0);
      this.col.push(c[0], c[1], c[2]);
    }
    if (geom.index) {
      const ix = geom.index;
      for (let i = 0; i < ix.count; i++) this.idx.push(base + ix.getX(i));
    } else {
      for (let i = 0; i < p.count; i++) this.idx.push(base + i);
    }
    return this;
  }
  addColored(geom, matrix) {
    // 使用几何体自带 color 属性
    const p = geom.attributes.position, n = geom.attributes.normal, u = geom.attributes.uv, cA = geom.attributes.color;
    const base = this.pos.length / 3;
    const nm = this._nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      this._v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(matrix);
      this.pos.push(this._v.x, this._v.y, this._v.z);
      if (n) { this._n.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(nm).normalize(); this.nor.push(this._n.x, this._n.y, this._n.z); }
      else this.nor.push(0, 1, 0);
      if (u) this.uv.push(u.getX(i), u.getY(i)); else this.uv.push(0, 0);
      if (cA) this.col.push(cA.getX(i), cA.getY(i), cA.getZ(i)); else this.col.push(1, 1, 1);
    }
    if (geom.index) { const ix = geom.index; for (let i = 0; i < ix.count; i++) this.idx.push(base + ix.getX(i)); }
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  get empty() { return this.idx.length === 0; }
}

// 让 MeshBuilder#add 可以直接接受顶点色数组
function colorArr(hex, mul) {
  const c = srgb(hex); const m = mul === undefined ? 1 : mul;
  return [c.r * m, c.g * m, c.b * m];
}

// ---- 常用几何体缓存（不要修改缓存本身） ----
const GEO = {};
function initSharedGeometry() {
  GEO.box = new THREE.BoxGeometry(1, 1, 1);
  GEO.cyl6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  GEO.cyl8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  GEO.cyl12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  GEO.cyl16 = new THREE.CylinderGeometry(1, 1, 1, 16);
  GEO.cyl24 = new THREE.CylinderGeometry(1, 1, 1, 24);
  GEO.plane = new THREE.PlaneGeometry(1, 1, 1, 1);
  GEO.sphere = new THREE.SphereGeometry(1, 16, 12);
  GEO.sphereLo = new THREE.SphereGeometry(1, 10, 8);
  GEO.ico = new THREE.IcosahedronGeometry(1, 1);
  GEO.cone = new THREE.ConeGeometry(1, 1, 16);
  GEO.torus = new THREE.TorusGeometry(1, 0.08, 8, 28);
  GEO.rock = makeRockGeometry(1.0, 1);
}

// =====================================================================
//  程序化几何体
// =====================================================================
function makeTubeGeometry(points, radii, radial = 7, vScale = 1, capEnd = true) {
  // points: Vector3[]，radii: number[]（可与 points 等长）
  const pos = [], nor = [], uv = [], idx = [];
  const n = points.length;
  const tangents = [];
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
    tangents.push(new THREE.Vector3().subVectors(b, a).normalize());
  }
  let normal = new THREE.Vector3(1, 0, 0);
  let dist = 0;
  const ringStart = [];
  for (let i = 0; i < n; i++) {
    const t = tangents[i];
    // 平行传输法线，避免扭转
    if (i > 0) {
      const prevT = tangents[i - 1];
      const axis = new THREE.Vector3().crossVectors(prevT, t);
      const sinA = axis.length();
      if (sinA > 1e-5) {
        axis.normalize();
        const ang = Math.asin(clamp(sinA, -1, 1));
        normal.applyAxisAngle(axis, ang);
      }
      dist += points[i].distanceTo(points[i - 1]);
    }
    normal.addScaledVector(t, -normal.dot(t));
    if (normal.lengthSq() < 1e-6) normal.set(0, 0, 1).addScaledVector(t, -t.z);
    normal.normalize();
    const binormal = new THREE.Vector3().crossVectors(t, normal).normalize();
    const r = typeof radii === 'number' ? radii : radii[Math.min(i, radii.length - 1)];
    ringStart.push(pos.length / 3);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU;
      const cx = Math.cos(a), sx = Math.sin(a);
      const nx = normal.x * cx + binormal.x * sx, ny = normal.y * cx + binormal.y * sx, nz = normal.z * cx + binormal.z * sx;
      pos.push(points[i].x + nx * r, points[i].y + ny * r, points[i].z + nz * r);
      nor.push(nx, ny, nz);
      uv.push(j / radial, dist * vScale);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = ringStart[i] + j, b = ringStart[i] + j + 1, c = ringStart[i + 1] + j + 1, d = ringStart[i + 1] + j;
      idx.push(a, b, d, b, c, d);
    }
  }
  if (capEnd) {
    const last = n - 1;
    const t = tangents[last];
    const ci = pos.length / 3;
    pos.push(points[last].x + t.x * 0.02, points[last].y + t.y * 0.02, points[last].z + t.z * 0.02);
    nor.push(t.x, t.y, t.z); uv.push(0.5, dist * vScale + 0.02);
    const r0 = ringStart[last];
    for (let j = 0; j < radial; j++) idx.push(r0 + j, r0 + j + 1, ci);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// 沿曲线扫掠出带倒角的矩形梁（用于鸟居笠木、桥梁等）
function makeSweepGeometry(points, halfW, halfH, chamfer = 0.28) {
  const cs = [
    [1, 1 - chamfer], [1 - chamfer, 1], [-(1 - chamfer), 1], [-1, 1 - chamfer],
    [-1, -(1 - chamfer)], [-(1 - chamfer), -1], [1 - chamfer, -1], [1, -(1 - chamfer)]
  ];
  const pos = [], uv = [], idx = [];
  const n = points.length;
  const up = new THREE.Vector3(0, 1, 0);
  const ring = [];
  let dist = 0;
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
    const t = new THREE.Vector3().subVectors(b, a).normalize();
    const side = new THREE.Vector3().crossVectors(t, up);
    if (side.lengthSq() < 1e-5) side.set(1, 0, 0);
    side.normalize();
    const vert = new THREE.Vector3().crossVectors(side, t).normalize();
    if (i > 0) dist += points[i].distanceTo(points[i - 1]);
    ring.push(pos.length / 3);
    for (let j = 0; j < cs.length; j++) {
      const c = cs[j];
      const px = points[i].x + side.x * c[0] * halfW + vert.x * c[1] * halfH;
      const py = points[i].y + side.y * c[0] * halfW + vert.y * c[1] * halfH;
      const pz = points[i].z + side.z * c[0] * halfW + vert.z * c[1] * halfH;
      pos.push(px, py, pz); uv.push(j / cs.length, dist);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < cs.length; j++) {
      const j2 = (j + 1) % cs.length;
      const a = ring[i] + j, b = ring[i] + j2, c = ring[i + 1] + j2, d = ring[i + 1] + j;
      idx.push(a, b, d, b, c, d);
    }
  }
  // caps (simple fans)
  const addCap = (ri, flip) => {
    // 端盖封口中心必须取该端自己的环心（points[0] / points[n-1]）；
    // 旧写法 ri < n 恒成立，末端封口会被连回起点，在梁下拖出横贯全长的长条面片
    const ci = pos.length / 3; const p = points[ri];
    pos.push(p.x, p.y, p.z); uv.push(0.5, 0.5);
    for (let j = 0; j < cs.length; j++) {
      const j2 = (j + 1) % cs.length;
      if (flip) idx.push(ring[ri] + j, ring[ri] + j2, ci); else idx.push(ring[ri] + j2, ring[ri] + j, ci);
    }
  };
  addCap(0, true); addCap(n - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function makeRockGeometry(seed, detail) {
  // 使用多种噪声扰动二十面体，产生自然苔石
  const g = new THREE.IcosahedronGeometry(1, 2);
  const r = mulberry32(Math.floor(seed * 9871) + 77);
  const p = g.attributes.position;
  const offs = [r() * 10, r() * 10, r() * 10];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const len = v.length();
    v.normalize();
    const n1 = Math.sin(v.x * 3.1 + offs[0]) * Math.cos(v.z * 2.7 + offs[1]) * 0.16;
    const n2 = Math.sin(v.y * 5.3 + offs[2]) * 0.09;
    const n3 = Math.cos((v.x + v.y + v.z) * 6.7 + offs[0]) * 0.05;
    v.multiplyScalar(len * (0.86 + n1 + n2 + n3));
    v.y *= 0.78;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function makeBeveledPolygon(radius, sides, height, bevel = 0.02) {
  // 扁平不规则石板：八边形扁柱
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    const rr = radius * (0.86 + ((i * 37) % 11) / 40);
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  return g;
}

// =====================================================================
//  程序化 Canvas 贴图
// =====================================================================
function makeCanvasTexture(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = opts.wrapS || THREE.RepeatWrapping;
  tex.wrapT = opts.wrapT || THREE.RepeatWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.anisotropy = MAX_ANISO;
  tex.needsUpdate = true;
  return tex;
}

const TEX = {};
function initTextures() {
  // 木纹
  TEX.woodDark = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#5a3c31'; g.fillRect(0, 0, w, h);
    const r = mulberry32(11);
    for (let i = 0; i < 160; i++) {
      const x = r() * w, len = 40 + r() * 200, y = r() * h;
      g.strokeStyle = `rgba(${r() < 0.5 ? '32,20,18' : '126,88,64'},${0.08 + r() * 0.16})`;
      g.lineWidth = 0.6 + r() * 2.2;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6 * (r() - .5), y + len * .3, x - 5 * (r() - .5), y + len * .6, x + 3 * (r() - .5), y + len); g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = r() * w, y = r() * h;
      g.strokeStyle = 'rgba(36,22,18,.24)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 7 + r() * 7, 3 + r() * 3, 0, 0, TAU); g.stroke();
    }
  });
  TEX.woodMid = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#a67954'; g.fillRect(0, 0, w, h);
    const r = mulberry32(23);
    for (let i = 0; i < 130; i++) {
      const x = r() * w, len = 60 + r() * 190, y = r() * h;
      g.strokeStyle = `rgba(${r() < 0.55 ? '82,52,34' : '216,176,132'},${0.08 + r() * 0.14})`;
      g.lineWidth = 0.7 + r() * 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y + len); g.stroke();
    }
  });
  TEX.plaster = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#f3ecde'; g.fillRect(0, 0, w, h);
    const r = mulberry32(31);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() < .5 ? '205,190,170' : '255,250,240'},${0.03 + r() * 0.06})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 8, 1 + r() * 5);
    }
  });
  TEX.stone = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#9a9790'; g.fillRect(0, 0, w, h);
    const r = mulberry32(41);
    for (let i = 0; i < 1400; i++) {
      const v = 110 + Math.floor(r() * 95);
      g.fillStyle = `rgba(${v},${v - 3},${v - 8},${0.12 + r() * 0.25})`;
      g.beginPath(); g.arc(r() * w, r() * h, 0.5 + r() * 3.4, 0, TAU); g.fill();
    }
  });
  TEX.roof = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#47536a'; g.fillRect(0, 0, w, h);
    const r = mulberry32(53);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(20,26,40,${0.10 + r() * 0.08})`; g.fillRect(i * 20, 0, 8, h);
      g.fillStyle = `rgba(150,175,205,${0.05 + r() * 0.05})`; g.fillRect(i * 20 + 10, 0, 4, h);
    }
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(210,225,240,${0.02 + r() * 0.05})`;
      g.fillRect(r() * w, r() * h, 2 + r() * 15, 1.5);
    }
  });
  // 野餐垫格纹
  TEX.gingham = makeCanvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#fff7ed'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(226,102,104,0.55)';
    for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, h); g.fillRect(0, i * 64, w, 32); }
    g.fillStyle = 'rgba(190,62,76,0.52)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 64, j * 64, 32, 32);
    const r = mulberry32(61);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,60,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
  }, { repeat: [1.6, 1.3] });
  // 柔和光晕
  TEX.glow = makeCanvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.72)');
    gr.addColorStop(0.55, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  TEX.sparkle = makeCanvasTexture(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,245,225,.85)'); gr.addColorStop(0.5, 'rgba(255,220,200,.16)'); gr.addColorStop(1, 'rgba(255,220,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) {
      g.save(); g.translate(32, 32); g.rotate(k * Math.PI / 2);
      const lg = g.createLinearGradient(-30, 0, 30, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(-30, -1.4, 60, 2.8); g.restore();
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  // 云朵贴图（三种蓬松团块）
  for (let k = 0; k < 3; k++) TEX['cloud' + k] = makeCloudTexture(100 + k * 17);
  // 水波环形精灵
  TEX.ring = makeCanvasTexture(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 44, 0, TAU); g.stroke();
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  // 布帘 / 招牌
  TEX.norenIndigo = makeTextTexture('茶', { w: 256, h: 192, bg: '#2e3c62', fg: '#fff6e8', font: 120, border: false, motif: true });
  TEX.norenRed = makeTextTexture('甘味', { w: 256, h: 192, bg: '#b9423a', fg: '#fff4e2', font: 88, vertical: false });
  TEX.norenCream = makeTextTexture('桜', { w: 256, h: 192, bg: '#f3e6cf', fg: '#9b3e42', font: 112, motif: false });
  TEX.norenYu = makeTextTexture('ゆ', { w: 256, h: 192, bg: '#2f4a5c', fg: '#fff6e8', font: 132, border: false, motif: true });
  TEX.signTea = makeTextTexture('春風茶屋', { w: 512, h: 160, bg: '#3c2a24', fg: '#f4d79a', font: 84, horizontal: true, wood: true });
  TEX.signTorii = makeTextTexture('桜之庭', { w: 384, h: 160, bg: '#1e2230', fg: '#f7d58a', font: 92, horizontal: true, border: '#c9a24f', borderW: 10 });
  TEX.signStation = makeTextTexture('桜ヶ丘', { w: 512, h: 256, bg: '#f6f0e2', fg: '#332c35', font: 112, horizontal: true, sub: 'SAKURAGAOKA  ·  春の駅', subFg: '#b1484a' });
  TEX.signSweets = makeTextTexture('和菓子', { w: 320, h: 448, bg: '#f6ead2', fg: '#6e2e2e', font: 90, vertical: true, border: '#b8514b', borderW: 6 });
  TEX.signFlower = makeTextTexture('花', { w: 256, h: 256, bg: '#c8564c', fg: '#fff3df', font: 150, border: '#ffe4bd', borderW: 7 });
  TEX.signTeaHouseMenu = makeTextTexture('抹茶 · 団子 · 桜餅', { w: 384, h: 512, bg: '#f6eedf', fg: '#3c2c2c', font: 58, vertical: true, sub: '春の甘味処', subFg: '#b04a4a', border: '#8e6b4c', borderW: 5 });
  TEX.signSakura = makeTextTexture('桜', { w: 256, h: 256, bg: '#fff3e4', fg: '#c5484e', font: 164 });
  TEX.tanzaku1 = makeTextTexture('春風', { w: 96, h: 240, bg: '#ffe4ea', fg: '#a24e5c', font: 44, vertical: true });
  TEX.tanzaku2 = makeTextTexture('花見', { w: 96, h: 240, bg: '#e5f2ff', fg: '#47628e', font: 44, vertical: true });
  TEX.lantern = makeTextTexture('祭', { w: 128, h: 128, bg: '#f5d9a8', fg: '#9c322d', font: 72, circular: false });
  TEX.lanternTea = makeTextTexture('茶', { w: 128, h: 128, bg: '#f5d9a8', fg: '#7d2e2a', font: 72 });
  TEX.menuBoard = makeTextTexture('本日の甘味\n桜餅　抹茶\n花見団子', { w: 256, h: 320, bg: '#2e2a2c', fg: '#f4ead8', font: 34, lines: true });
}

function makeCloudTexture(seed) {
  return makeCanvasTexture(256, 256, (g, w, h) => {
    const r = mulberry32(seed);
    g.clearRect(0, 0, w, h);
    // 多个柔和圆块形成云团
    const blobs = [];
    for (let i = 0; i < 14; i++) {
      const a = r() * TAU, rad = r() * 62;
      blobs.push({ x: 128 + Math.cos(a) * rad * 1.15, y: 138 + Math.sin(a) * rad * 0.68 - 10, r: 34 + r() * 34 });
    }
    blobs.push({ x: 128, y: 132, r: 84 });
    // 底部阴影色
    for (const b of blobs) {
      const gr = g.createRadialGradient(b.x, b.y - b.r * 0.18, b.r * 0.1, b.x, b.y, b.r);
      gr.addColorStop(0, 'rgba(255,255,255,0.96)');
      gr.addColorStop(0.55, 'rgba(246,248,255,0.78)');
      gr.addColorStop(0.82, 'rgba(214,224,246,0.32)');
      gr.addColorStop(1, 'rgba(200,214,244,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill();
    }
    // 底部蓝灰阴影叠层
    g.globalCompositeOperation = 'source-atop';
    const sg = g.createLinearGradient(0, 95, 0, 238);
    sg.addColorStop(0, 'rgba(160,178,220,0)'); sg.addColorStop(0.55, 'rgba(150,168,214,0.22)'); sg.addColorStop(1, 'rgba(128,148,200,0.42)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    // 顶部高光
    const hg = g.createLinearGradient(0, 30, 0, 140);
    hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

function makeTextTexture(text, o = {}) {
  const w = o.w || 256, h = o.h || 256;
  return makeCanvasTexture(w, h, (g) => {
    g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, w, h);
    if (o.wood) {
      const r = mulberry32(99);
      for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() < .5 ? '20,12,10' : '130,92,64'},${.06 + r() * .12})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .6, y - 5, w, y + 2); g.stroke(); }
    }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.borderW || 6; g.strokeRect(g.lineWidth / 2 + 3, g.lineWidth / 2 + 3, w - g.lineWidth - 6, h - g.lineWidth - 6); }
    if (o.motif) {
      g.fillStyle = 'rgba(255,255,255,.12)';
      const cx = w / 2, cy = h / 2;
      g.beginPath(); g.arc(cx, cy, 55, 0, TAU); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.stroke();
    }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fontFam = '"KaiTi","STKaiti","Yu Mincho","Hiragino Mincho ProN","SimSun","Microsoft YaHei",serif';
    if (o.lines) {
      g.font = `600 ${o.font || 34}px ${fontFam}`;
      const lines = text.split('\n'); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.2 + i * (h * 0.26)));
    } else if (o.vertical) {
      g.font = `700 ${o.font}px ${fontFam}`;
      const chars = [...text]; const step = (h - 90) / Math.max(1, chars.length);
      chars.forEach((ch, i) => g.fillText(ch, w / 2, 50 + step * (i + 0.5) - (o.sub ? 15 : 0)));
      if (o.sub) { g.font = `600 22px ${fontFam}`; g.fillStyle = o.subFg || o.fg; g.fillText(o.sub, w / 2, h - 34); }
    } else if (o.horizontal) {
      g.font = `700 ${o.font}px ${fontFam}`;
      if (text.length > 2) g.fillText(text.split('').join(' '), w / 2, h * (o.sub ? 0.42 : 0.52));
      else g.fillText(text, w / 2, h * 0.5);
      if (o.sub) { g.font = `600 20px ${fontFam}`; g.fillStyle = o.subFg || o.fg; g.fillText(o.sub, w / 2, h * 0.8); }
    } else {
      g.font = `700 ${o.font}px ${fontFam}`;
      g.fillText(text, w / 2, h / 2 + 4);
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

// 扇形/格栅等小工具
function addBox(b, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
  b.add(GEO.box, makeM(x, y, z, rx, ry, rz, sx, sy, sz), color);
  return b;
}
function addCyl(b, x, y, z, rTop, rBot, h, color, seg = 12, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg);
  b.add(g, makeM(x, y, z, rx, ry, rz), color);
  g.dispose();
  return b;
}
function addSphere(b, x, y, z, r, color, sx = 1, sy = 1, sz = 1, seg = 12) {
  const g = seg <= 8 ? GEO.sphereLo : GEO.sphere;
  b.add(g, makeM(x, y, z, 0, 0, 0, r * sx, r * sy, r * sz), color);
  return b;
}
function addGeomMesh(parent, geom, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true, receive = false) {
  const m = new THREE.Mesh(geom, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m);
  return m;
}
function addTextPlane(parent, tex, w, h, x, y, z, ry = 0, rx = 0, basicMat = false, toneMapped = false) {
  const mat = basicMat ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ');
  parent.add(m);
  return m;
}
