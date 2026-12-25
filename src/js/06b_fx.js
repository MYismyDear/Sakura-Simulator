/* =====================================================================
 *  06b · 光尘 / 水花涟漪 / 流萤 / 飞鸟
 * ===================================================================== */

const fxSprites = { pools: {}, cursor: {} };
const splashFx = { items: [], index: 0, ringGeo: null };

function _initSpritePool(kind, tex, count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex, color: srgb('#fff0d0'), transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.visible = false; sp.renderOrder = 7;
    scene.add(sp);
    items.push({
      sp, mat, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1,
      size: 1, sizeEnd: 1, opacity: 1, gravity: 0, drag: 0, age: 0, twinkle: 0, phase: 0
    });
  }
  fxSprites.pools[kind] = items;
  fxSprites.cursor[kind] = 0;
}

function _spawnSprite(kind, x, y, z, vx, vy, vz, life, size, color, o) {
  const pool = fxSprites.pools[kind];
  if (!pool) return null;
  const opt = o || {};
  let n = pool.length, start = fxSprites.cursor[kind] || 0, pick = -1;
  for (let k = 0; k < n; k++) {
    const j = (start + k) % n;
    if (!pool[j].active) { pick = j; break; }
  }
  if (pick < 0) pick = start % n; // 池满时回收最旧
  fxSprites.cursor[kind] = (pick + 1) % n;
  const s = pool[pick];
  s.active = true; s.age = 0; s.life = life; s.maxLife = life;
  s.x = x; s.y = y; s.z = z; s.vx = vx; s.vy = vy; s.vz = vz;
  s.size = size; s.sizeEnd = opt.sizeEnd === undefined ? size * 0.55 : size * opt.sizeEnd;
  s.opacity = opt.opacity === undefined ? 1 : opt.opacity;
  s.gravity = opt.gravity === undefined ? 0.8 : opt.gravity;
  s.drag = opt.drag === undefined ? 1.2 : opt.drag;
  s.twinkle = opt.twinkle || 0; s.phase = Math.random() * TAU;
  s.sp.visible = true;
  s.sp.position.set(x, y, z);
  s.sp.scale.set(size, size, 1);
  s.mat.color.copy(typeof color === 'string' ? srgb(color) : color);
  s.mat.opacity = 0;
  return s;
}

function updateFxSprites(dt) {
  for (const kind in fxSprites.pools) {
    const pool = fxSprites.pools[kind];
    let any = false;
    for (let i = 0; i < pool.length; i++) {
      const s = pool[i];
      if (!s.active) continue;
      any = true;
      s.age += dt;
      const t = s.age / s.life;
      if (t >= 1) { s.active = false; s.sp.visible = false; continue; }
      const k = Math.exp(-s.drag * dt);
      s.vx *= k; s.vz *= k; s.vy = s.vy * k - s.gravity * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      s.sp.position.set(s.x, s.y, s.z);
      const sc = lerp(s.size, s.sizeEnd, easeOut(t));
      s.sp.scale.set(sc, sc, 1);
      let op = s.opacity * Math.min(1, t * 9) * Math.pow(1 - t, 1.25);
      if (s.twinkle) op *= 0.65 + 0.35 * Math.sin(s.age * 22 + s.phase);
      s.mat.opacity = op;
    }
  }
}

function burstSparkles(x, y, z, count, opts) {
  const o = opts || {};
  const spd = o.speed === undefined ? 1.6 : o.speed;
  const up = o.up === undefined ? 0.8 : o.up;
  const life = o.life === undefined ? 1.0 : o.life;
  const size = o.size === undefined ? 1.5 : o.size;
  const color = o.color || '#ffe4ad';
  const spread = o.spread === undefined ? 0.55 : o.spread;
  const gravity = o.gravity === undefined ? 0.8 : o.gravity;
  const drag = o.drag === undefined ? 1.2 : o.drag;
  const n = count || 8;
  if (o.ring) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + Math.random() * 0.15;
      const rr = spread * (0.5 + Math.random() * 0.18);
      const sp = spd * (0.85 + Math.random() * 0.35);
      _spawnSprite('ring', x + Math.cos(a) * rr, y + (Math.random() - 0.3) * 0.25, z + Math.sin(a) * rr,
        Math.cos(a) * sp, up * 0.25 + Math.random() * 0.15, Math.sin(a) * sp,
        life * (0.85 + Math.random() * 0.3), size * (0.7 + Math.random() * 0.5), color,
        { gravity: gravity, drag: drag * 1.15, sizeEnd: 1.9, opacity: 0.9, twinkle: 0 });
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, u = Math.random() * 2 - 1, sq = Math.sqrt(1 - u * u);
    const dirY = Math.abs(u) * 0.75 + 0.12;
    const sp = spd * (0.32 + Math.random() * 0.8);
    const sx = (Math.random() - 0.5) * spread, sy = (Math.random() - 0.4) * spread * 0.5, sz = (Math.random() - 0.5) * spread;
    const star = Math.random() < 0.72;
    _spawnSprite(star ? 'star' : 'glow',
      x + sx, y + sy, z + sz,
      Math.cos(a) * sq * sp, (dirY * up + 0.1) * sp, Math.sin(a) * sq * sp,
      life * (0.6 + Math.random() * 0.65), size * (0.55 + Math.random() * 0.75), color,
      { gravity: gravity, drag: drag, sizeEnd: star ? 0.35 : 0.7, opacity: 0.95, twinkle: star ? 1 : 0 });
  }
}

// 落樱印记的环绕微光
function emitSigilMote(s, time) {
  if (!fxSprites.pools.star) return;
  s.moteSeq = (s.moteSeq || 0) + 1;
  const a = s.moteSeq * 2.05 + s.idx * 1.3;
  const r = 0.55 + Math.random() * 0.5;
  const px = s.group.position.x + Math.cos(a) * r;
  const py = s.group.position.y + 0.12 + Math.sin(a * 1.7) * 0.3 + (Math.random() - 0.5) * 0.2;
  const pz = s.group.position.z + Math.sin(a) * r;
  _spawnSprite('star', px, py, pz, -Math.sin(a) * 0.45, 0.22 + Math.random() * 0.18, Math.cos(a) * 0.45,
    1.25 + Math.random() * 0.6, 0.5 + Math.random() * 0.35, s.def.color || '#ffe4b0',
    { gravity: -0.05, drag: 0.3, sizeEnd: 0.35, opacity: 0.9, twinkle: 1 });
  if (Math.random() < 0.35) {
    _spawnSprite('glow', px, py, pz, 0, 0.15, 0, 1.6, 1.7, s.def.halo || '#ffd08c',
      { gravity: 0, drag: 0.2, sizeEnd: 0.6, opacity: 0.35, twinkle: 0 });
  }
}

function createSplashFx() {
  splashFx.ringGeo = new THREE.RingGeometry(0.7, 0.82, 36);
  splashFx.ringGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: srgb('#e3f6ff'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, side: THREE.DoubleSide, fog: false
    });
    const mesh = new THREE.Mesh(splashFx.ringGeo, mat);
    mesh.visible = false; mesh.renderOrder = 4;
    scene.add(mesh);
    splashFx.items.push({ mesh, mat, active: false, age: 0, life: 1, x: 0, z: 0, s0: 0.3, s1: 1.4 });
  }
}

function spawnSplash(x, z, strength) {
  const st = strength === undefined ? 1 : strength;
  if (typeof triggerWaterRipple === 'function') triggerWaterRipple(x, z, st, petalFx.time || 0);
  if (splashFx.items.length) {
    const it = splashFx.items[splashFx.index % splashFx.items.length];
    splashFx.index++;
    it.active = true; it.age = 0; it.life = 0.9 + st * 0.45;
    it.x = x; it.z = z; it.s0 = 0.22; it.s1 = (1.1 + st * 0.95);
    it.mesh.position.set(x, WATER_Y + 0.03, z);
    it.mesh.visible = true;
  }
  // 几点飞溅的亮珠
  const n = 2 + Math.round(st * 2);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, sp = 0.3 + Math.random() * 0.7 * st;
    _spawnSprite('star', x + Math.cos(a) * 0.16, WATER_Y + 0.08, z + Math.sin(a) * 0.16,
      Math.cos(a) * sp * 1.3, 0.8 + Math.random() * 1.1 * st, Math.sin(a) * sp * 1.3,
      0.55 + Math.random() * 0.35, 0.55 + Math.random() * 0.4, '#e6f7ff',
      { gravity: 3.8, drag: 0.7, sizeEnd: 0.3, opacity: 0.85, twinkle: 0 });
  }
}

function updateSplashFx(dt) {
  for (const it of splashFx.items) {
    if (!it.active) continue;
    it.age += dt;
    const t = it.age / it.life;
    if (t >= 1) { it.active = false; it.mesh.visible = false; continue; }
    const sc = lerp(it.s0, it.s1, easeOut(t));
    it.mesh.scale.set(sc, 1, sc);
    it.mat.opacity = 0.55 * Math.pow(1 - t, 1.5);
  }
}

// =====================================================================
//  流萤（GPU 点精灵，夜晚与蓝调时分在溪畔、花下明灭）
// =====================================================================
const fireflyFx = { points: null, mat: null };

function createFireflies() {
  const N = 150;
  const R = mulberry32(818181);
  const pos = [], phase = [], speed = [], size = [];
  for (let i = 0; i < N; i++) {
    let x, z, y;
    if (i < N * 0.62) {
      x = -44 + R() * 88;
      const side = R() < 0.5 ? -1 : 1;
      const off = streamWidth(x) + 1.2 + R() * 5.5;
      z = streamZ(x) + side * off;
    } else if (i < N * 0.82) {
      // 野餐花下
      const a = R() * TAU, rr = 2 + R() * 8;
      x = PICNIC.x + Math.cos(a) * rr; z = PICNIC.z + Math.sin(a) * rr;
    } else {
      // 古寺与茶屋
      const a = R() * TAU, rr = 3 + R() * 9;
      const cx = R() < 0.5 ? TEA.x - 3 : TEMPLE.x - 2, cz = R() < 0.5 ? TEA.z + 2 : TEMPLE.z + 6;
      x = cx + Math.cos(a) * rr; z = cz + Math.sin(a) * rr;
    }
    y = Math.max(terrainHeight(x, z), WATER_Y) + 0.45 + R() * 2.1;
    pos.push(x, y, z);
    phase.push(R() * TAU);
    speed.push(0.35 + R() * 0.75);
    size.push(0.32 + R() * 0.36);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1));
  geo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speed, 1));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: 0 }, uPx: { value: 1 },
      uColA: { value: srgb('#ffe88a') }, uColB: { value: srgb('#c4ff9d') }
    },
    vertexShader: `
      attribute float aPhase; attribute float aSpeed; attribute float aSize;
      uniform float uTime, uPx;
      varying float vBlink; varying float vWarm;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * aSpeed + aPhase) * 0.62 + sin(uTime * aSpeed * 0.43 + aPhase * 1.7) * 0.45;
        p.y += sin(uTime * aSpeed * 1.3 + aPhase * 2.1) * 0.26;
        p.z += cos(uTime * aSpeed * 0.9 + aPhase) * 0.62;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.5 + 0.5 * sin(uTime * (1.4 + aSpeed * 2.0) + aPhase * 3.0);
        vBlink = 0.14 + 0.86 * pow(tw, 2.1);
        vWarm = fract(aPhase * 0.37 + 0.2);
        gl_PointSize = aSize * uPx * (300.0 / max(6.0, -mv.z));
      }`,
    fragmentShader: `
      precision highp float;
      uniform vec3 uColA, uColB; uniform float uOpacity;
      varying float vBlink; varying float vWarm;
      void main() {
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float core = smoothstep(0.5, 0.0, d);
        float glow = pow(core, 2.8);
        float hr = smoothstep(0.055, 0.0, abs(c.y)) * smoothstep(0.34, 0.0, abs(c.x));
        vec3 col = mix(uColA, uColB, vWarm) * (glow * 1.7 + hr * 0.55);
        float a = (glow * 0.95 + hr * 0.3) * vBlink * uOpacity;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 6; pts.name = 'fireflies';
  scene.add(pts);
  fireflyFx.points = pts; fireflyFx.mat = mat;
}

function updateFireflies(time) {
  if (!fireflyFx.mat) return;
  const a = atmo ? atmo.fireflies : 0;
  fireflyFx.mat.uniforms.uTime.value = time;
  fireflyFx.mat.uniforms.uOpacity.value = clamp(a * 1.15, 0, 1);
  fireflyFx.mat.uniforms.uPx.value = renderer ? renderer.getPixelRatio() : 1;
  fireflyFx.points.visible = a > 0.015;
}

// =====================================================================
//  飞鸟（InstancedMesh 双翼，V 字编队绕庭飞行）
// =====================================================================
const birdsFx = { mesh: null, mat: null, flocks: [], boost: 0, dayCol: null, nightCol: null };
const _bV = new THREE.Vector3(), _bT = new THREE.Vector3(), _bR = new THREE.Vector3();
const _bM = new THREE.Matrix4(), _bM2 = new THREE.Matrix4(), _bQ = new THREE.Quaternion();
const _bP = new THREE.Vector3(), _bS = new THREE.Vector3(), _bUp = new THREE.Vector3(0, 1, 0);

function createBirds() {
  // 单翼几何（+X 方向伸展，前方为 -Z）
  const g = new THREE.BufferGeometry();
  const v = new Float32Array([
    0.02, 0, -0.1,   0.82, 0.02, 0.1,   0.36, 0, 0.26,
    0.02, 0, -0.1,   0.36, 0, 0.26,    0.05, 0, 0.18
  ]);
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ color: srgb('#38445e'), side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const maxBirds = 7 + 5 + 9;
  const mesh = new THREE.InstancedMesh(g, mat, maxBirds * 2);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.name = 'birds';
  mesh.count = 0;
  scene.add(mesh);
  birdsFx.mesh = mesh; birdsFx.mat = mat;
  birdsFx.dayCol = srgb('#3b4864'); birdsFx.nightCol = srgb('#1b2336');
  birdsFx.flocks = [
    { n: 7, cx: 2, cz: -13, R: 30, alt: 17.5, ang: 0.125, a0: 0.55, size: 0.95, back: 1.12, lat: 1.35, bob: 1.5, boostOnly: false, flap: 6.4, boost: 1 },
    { n: 5, cx: -12, cz: -42, R: 46, alt: 26.0, ang: -0.072, a0: 2.35, size: 1.15, back: 1.55, lat: 1.7, bob: 1.2, boostOnly: false, flap: 5.6, boost: 0.8 },
    { n: 9, cx: 5, cz: -27, R: 21, alt: 13.0, ang: 0.27, a0: 0.2, size: 0.8, back: 0.95, lat: 1.08, bob: 1.8, boostOnly: true, flap: 9.4, boost: 0 }
  ];
}

function boostBirds(sec) {
  birdsFx.boost = Math.max(birdsFx.boost, sec || 8);
}

function updateBirds(dt, time) {
  const mesh = birdsFx.mesh;
  if (!mesh) return;
  if (birdsFx.boost > 0) birdsFx.boost = Math.max(0, birdsFx.boost - dt);
  const birdAmt = atmo ? atmo.bird : 1;
  // 颜色随昼夜微调
  birdsFx.mat.color.copy(birdsFx.dayCol).lerp(birdsFx.nightCol, clamp(1 - birdAmt * 1.15, 0, 1));
  let cursor = 0;
  const maxBirds = mesh.instanceMatrix.count;
  for (let fi = 0; fi < birdsFx.flocks.length; fi++) {
    const f = birdsFx.flocks[fi];
    let allowed;
    if (f.boostOnly) allowed = birdsFx.boost > 0 ? f.n : 0;
    else if (f.boost) allowed = birdAmt > 0.035 ? Math.min(f.n, Math.max(fi === 0 ? 1 : 0, Math.round(f.n * Math.pow(birdAmt, 0.8) * 1.05))) : 0;
    else allowed = birdAmt > 0.2 ? Math.round(f.n * birdAmt) : 0;
    if (allowed <= 0) continue;
    const a = f.a0 + time * f.ang;
    const ca = Math.cos(a), sa = Math.sin(a);
    const cx = f.cx + ca * f.R, cz = f.cz + sa * f.R;
    const cy = f.alt + Math.sin(time * 0.27 + f.a0 * 2.0) * f.bob;
    // 切线（前进方向）与水平右向
    const sgn = Math.sign(f.ang) || 1;
    _bT.set(-sa * sgn, 0, ca * sgn).normalize();
    _bR.set(-_bT.z, 0, _bT.x);
    for (let k = 0; k < allowed; k++) {
      const row = Math.ceil(k / 2), side = (k % 2 === 0) ? -1 : 1;
      const along = k === 0 ? 0 : -row * f.back;
      const lat = k === 0 ? 0 : side * (row * f.lat + 0.08 * Math.sin(time * 0.8 + k));
      const vert = Math.sin(time * 0.5 + k * 1.7 + fi) * 0.38;
      _bP.set(cx + _bT.x * along + _bR.x * lat, cy + vert, cz + _bT.z * along + _bR.z * lat);
      // 朝向（带轻微蛇形）
      const wob = Math.sin(time * 0.6 + k * 1.3 + fi * 2.1) * 0.08;
      const tx = _bT.x + _bR.x * wob, tz = _bT.z + _bR.z * wob;
      const yaw = Math.atan2(-tx, -tz);
      _bQ.setFromAxisAngle(_bUp, yaw);
      const sc = f.size * (k === 0 ? 1.08 : 0.94 + ((k * 7) % 3) * 0.04);
      _bS.set(sc, sc, sc);
      _bM.compose(_bP, _bQ, _bS);
      const flapW = Math.sin(time * (f.flap + (k % 3) * 0.35) + k * 1.15 + fi) * 0.58 + 0.1;
      for (let w = 0; w < 2; w++) {
        const sg = w === 0 ? 1 : -1;
        _bM2.makeRotationZ(sg * flapW);
        _bM2.premultiply(_bM); // base * Rz
        // scale.x 镜像左翼
        const e = _bM2.elements;
        if (sg < 0) { e[0] = -e[0]; e[1] = -e[1]; e[2] = -e[2]; }
        if (cursor < maxBirds) mesh.setMatrixAt(cursor++, _bM2);
      }
    }
  }
  mesh.count = cursor;
  mesh.instanceMatrix.needsUpdate = true;
}

// =====================================================================
//  烟花（夜祭 20:00）：单点精灵粒子系统 —— 升空拖尾 → 球状 / 环形 / 菊状 / 垂柳炸开
//   · 所有粒子写进同一个 THREE.Points（自定义着色器：径向柔光 + 叠加混合 + 闪烁），
//     由 launchFireworkShell() 发射一枚，updateFireworks(dt) 每帧推进；
//   · 另配一盏可复用的点光源，在炸开瞬间把街面照亮一下。
//   · 调度（几点放、放几发、祭典夜加量）在 05n_festival.js。
// =====================================================================
const fireworksFx = {
  max: 2400, pts: null, geo: null, mat: null, light: null,
  lightT: 0, lightDur: 0.6, lightBase: 0, cursor: 0, any: false,
  parts: [], pos: null, col: null, size: null, alpha: null
};
const FW_COL = {};
function fwColor(hex) {
  if (!FW_COL[hex]) { const c = srgb(hex); FW_COL[hex] = [c.r, c.g, c.b]; }
  return FW_COL[hex];
}
function createFireworks() {
  if (fireworksFx.pts) return;
  const fw = fireworksFx, N = fw.max;
  fw.pos = new Float32Array(N * 3);
  fw.col = new Float32Array(N * 3);
  fw.size = new Float32Array(N);
  fw.alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) fw.parts.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, life: 1, s0: 1, s1: 1, a0: 1, r: 1, g: 1, b: 1, drag: 1, grav: 0, twinkle: 0, fadeIn: 0.05, trail: 0, trailT: 0, trailCol: null, rocket: null, phase: 0 });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(fw.pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aColor', new THREE.BufferAttribute(fw.col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aSize', new THREE.BufferAttribute(fw.size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(fw.alpha, 1).setUsage(THREE.DynamicDrawUsage));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 20, 50), 500);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 900 } },
    vertexShader: `
      attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
      uniform float uScale;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vColor = aColor; vAlpha = aAlpha;
        gl_PointSize = min(aSize * uScale / max(4.0, -mv.z), 820.0);
      }`,
    fragmentShader: `
      precision highp float;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float glow = smoothstep(0.5, 0.0, d);
        float core = pow(glow, 2.4);
        float a = (core * 0.95 + glow * glow * 0.22) * vAlpha;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vColor * (0.55 + 1.15 * core), a);
      }`,
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 8; pts.visible = false; pts.name = 'fireworks';
  scene.add(pts);
  const light = new THREE.PointLight(srgb('#ffd9a0'), 0, 130, 2.0);
  light.position.set(0, 26, 92); light.name = 'fireworks-light';
  scene.add(light);
  fw.pts = pts; fw.geo = geo; fw.mat = mat; fw.light = light;
}

// 分配一个粒子槽位并初始化（池满时回收游标处最旧的一粒）
function _fwSpawn(x, y, z, vx, vy, vz, life, s0, s1, rgb, a0, o) {
  const fw = fireworksFx;
  if (!fw.pts) return null;
  const n = fw.max;
  let pick = -1;
  for (let k = 0; k < n; k++) {
    const j = (fw.cursor + k) % n;
    if (!fw.parts[j].on) { pick = j; break; }
  }
  if (pick < 0) pick = fw.cursor % n;
  fw.cursor = (pick + 1) % n;
  const p = fw.parts[pick], opt = o || {};
  p.on = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
  p.age = 0; p.life = life; p.s0 = s0; p.s1 = s1; p.a0 = a0 === undefined ? 1 : a0;
  p.r = rgb[0]; p.g = rgb[1]; p.b = rgb[2];
  p.drag = opt.drag === undefined ? 1.4 : opt.drag;
  p.grav = opt.grav === undefined ? 1.0 : opt.grav;
  p.twinkle = opt.twinkle || 0;
  p.fadeIn = opt.fadeIn === undefined ? 0.05 : opt.fadeIn;
  p.trail = opt.trail || 0; p.trailT = 0;
  p.trailCol = opt.trailCol || rgb;
  p.rocket = opt.rocket || null;
  p.phase = Math.random() * TAU;
  return p;
}
function _fwTrail(p) {
  const c = p.trailCol || [1, 0.85, 0.6];
  _fwSpawn(p.x + (Math.random() - 0.5) * 0.12, p.y + (Math.random() - 0.5) * 0.12, p.z + (Math.random() - 0.5) * 0.12,
    -p.vx * 0.06 + (Math.random() - 0.5) * 0.4, -p.vy * 0.06 - 0.25 + (Math.random() - 0.5) * 0.3, -p.vz * 0.06 + (Math.random() - 0.5) * 0.4,
    0.4 + Math.random() * 0.28, 0.58, 0.12, c, 0.8, { drag: 2.0, grav: 0.5, twinkle: 0.6, fadeIn: 0.02 });
}
function _fwBurst(p) {
  const b = p.rocket || {};
  const type = b.type || 'peony';
  const power = b.power || 1;
  const c1 = fwColor(b.color || '#ffb0c0');
  const c2 = fwColor(b.color2 || '#fff0e0');
  const x = p.x, y = p.y, z = p.z;
  // 炸开瞬间的白芯闪光
  _fwSpawn(x, y, z, 0, 0, 0, 0.26, 1.7 * power, 2.6 * power,
    [Math.min(1, c1[0] * 0.7 + 0.3), Math.min(1, c1[1] * 0.7 + 0.3), Math.min(1, c1[2] * 0.7 + 0.3)], 0.5,
    { drag: 0, grav: 0, fadeIn: 0.03 });
  _fwSpawn(x, y, z, 0, 0, 0, 0.18, 0.85 * power, 1.4 * power, [1, 0.97, 0.9], 0.8, { drag: 0, grav: 0, fadeIn: 0.02 });
  // 照亮街面的闪光
  const fw = fireworksFx;
  if (fw.light) {
    fw.light.position.set(x, Math.max(8, y - 4), z);
    fw.light.color.setRGB(Math.min(1, c1[0] * 0.75 + 0.25), Math.min(1, c1[1] * 0.75 + 0.25), Math.min(1, c1[2] * 0.75 + 0.25));
    fw.lightBase = 1.15 * power; fw.lightT = 0.5; fw.lightDur = 0.5;
  }
  if (typeof audioFireworkBurst === 'function') {
    const pan = (typeof camera !== 'undefined' && camera) ? clamp((x - camera.position.x) / 34, -0.8, 0.8) : 0;
    audioFireworkBurst(power, pan);
  }
  if (type === 'ring') {
    // 随机倾斜的圆环（法线偏向镜头方向）
    const nx = (Math.random() - 0.5) * 0.5, ny = 0.15 + Math.random() * 0.35, nz = 1;
    const nl = Math.hypot(nx, ny, nz);
    const N = [nx / nl, ny / nl, nz / nl];
    let ux = N[2], uy = 0, uz = -N[0];
    const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const vx = N[1] * uz - N[2] * uy, vy = N[2] * ux - N[0] * uz, vz = N[0] * uy - N[1] * ux;
    const n = Math.round(92 * power);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (Math.random() - 0.5) * 0.06;
      const ca = Math.cos(a), sa = Math.sin(a);
      const dx = ux * ca + vx * sa, dy = uy * ca + vy * sa, dz = uz * ca + vz * sa;
      const sp = 7.6 * power * (0.95 + Math.random() * 0.1);
      _fwSpawn(x + dx * 0.3, y + dy * 0.3, z + dz * 0.3, dx * sp, dy * sp, dz * sp, 1.75 + Math.random() * 0.55, 1.0, 0.34,
        (i % 5 === 0) ? c2 : c1, 1, { drag: 1.35, grav: 0.85, twinkle: i % 3 === 0 ? 1 : 0 });
    }
    // 环心小花芯
    for (let i = 0; i < 26; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, sq = Math.sqrt(1 - u * u);
      const sp = 2.2 * power * Math.random();
      _fwSpawn(x, y, z, Math.cos(a) * sq * sp, u * sp, Math.sin(a) * sq * sp, 1.0 + Math.random() * 0.4, 0.62, 0.24, c2, 0.9, { drag: 1.8, grav: 0.8, twinkle: 1 });
    }
    return;
  }
  const spec = type === 'chrys' ? { n: 74, sp0: 5.4, sp1: 8.2, life0: 1.9, life1: 2.8, size: 0.95, drag: 1.9, grav: 1.15, trail: 0.062, upBias: 0.12, tw: 0.25 }
    : type === 'willow' ? { n: 86, sp0: 4.2, sp1: 6.0, life0: 2.6, life1: 3.5, size: 0.85, drag: 2.3, grav: 1.65, trail: 0.085, upBias: -0.1, tw: 0.5 }
      : { n: 128, sp0: 5.2, sp1: 8.4, life0: 1.65, life1: 2.5, size: 1.0, drag: 1.55, grav: 1.0, trail: 0, upBias: 0, tw: 0.35 };
  const n = Math.round(spec.n * power);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * TAU, sq = Math.sqrt(1 - u * u);
    const dy0 = u + spec.upBias;
    const dl = Math.hypot(sq * Math.cos(a), dy0, sq * Math.sin(a)) || 1;
    const sp = (spec.sp0 + Math.random() * (spec.sp1 - spec.sp0)) * power * (0.92 + Math.random() * 0.14);
    const dx = sq * Math.cos(a) / dl, dy = dy0 / dl, dz = sq * Math.sin(a) / dl;
    const col = (type === 'willow') ? ((i % 3 === 0) ? c2 : c1) : ((i % 6 === 0) ? c2 : c1);
    _fwSpawn(x, y, z, dx * sp, dy * sp, dz * sp, spec.life0 + Math.random() * (spec.life1 - spec.life0),
      spec.size * (0.8 + Math.random() * 0.35), 0.26, col, 1,
      { drag: spec.drag, grav: spec.grav, twinkle: Math.random() < spec.tw ? 1 : 0, trail: spec.trail, trailCol: col });
  }
}

// 发射一枚烟花：从地面升空，到顶后炸开
function launchFireworkShell(o) {
  const fw = fireworksFx;
  if (!fw.pts) createFireworks();
  const opt = o || {};
  const rise = opt.rise || 1.15;
  const y0 = opt.y0 === undefined ? 2 : opt.y0, y1 = opt.y1 === undefined ? 28 : opt.y1;
  const vy = (y1 - y0) / rise;
  const pan = (typeof camera !== 'undefined' && camera) ? clamp((opt.x - camera.position.x) / 34, -0.8, 0.8) : 0;
  if (typeof audioFireworkLaunch === 'function') audioFireworkLaunch(pan);
  _fwSpawn(opt.x, y0, opt.z, (Math.random() - 0.5) * 0.5, vy, (Math.random() - 0.5) * 0.5, rise, 1.5, 0.9, [1, 0.94, 0.78], 1,
    { drag: 0, grav: 0, fadeIn: 0.02, trail: 0.028, trailCol: [1, 0.8, 0.5], rocket: { type: opt.type || 'peony', color: opt.color, color2: opt.color2, power: opt.power || 1 } });
}
// 是否还有烟花在飞 / 在亮（供 05n 判断一场烟花是否结束）
function fireworksFxActive() {
  return fireworksFx.any || fireworksFx.lightT > 0;
}
function updateFireworks(dt) {
  const fw = fireworksFx;
  if (!fw.pts) return;
  if (fw.lightT > 0) {
    fw.lightT = Math.max(0, fw.lightT - dt);
    fw.light.intensity = fw.lightBase * Math.pow(fw.lightT / fw.lightDur, 2.2);
  }
  const parts = fw.parts, N = fw.max;
  let any = false;
  for (let i = 0; i < N; i++) {
    const p = parts[i];
    if (!p.on) continue;
    p.age += dt;
    if (p.age >= p.life) {
      p.on = false; fw.alpha[i] = 0;
      if (p.rocket) _fwBurst(p);
      continue;
    }
    if (p.trail) {
      p.trailT -= dt;
      let guard = 0;
      while (p.trailT <= 0 && guard++ < 4) { p.trailT += p.trail; _fwTrail(p); }
    }
    const k = Math.exp(-p.drag * dt);
    p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const t = p.age / p.life;
    let a = p.a0 * Math.min(1, p.age / Math.max(0.01, p.fadeIn)) * Math.pow(1 - t, 1.35);
    if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(p.age * 26 + p.phase);
    const s = p.s0 + (p.s1 - p.s0) * t;
    const i3 = i * 3;
    fw.pos[i3] = p.x; fw.pos[i3 + 1] = p.y; fw.pos[i3 + 2] = p.z;
    fw.col[i3] = p.r; fw.col[i3 + 1] = p.g; fw.col[i3 + 2] = p.b;
    fw.size[i] = s; fw.alpha[i] = a;
    any = true;
  }
  if (any || fw.any) {
    fw.geo.attributes.position.needsUpdate = true;
    fw.geo.attributes.aColor.needsUpdate = true;
    fw.geo.attributes.aSize.needsUpdate = true;
    fw.geo.attributes.aAlpha.needsUpdate = true;
  }
  fw.any = any;
  fw.pts.visible = any;
  if (any && fw.mat && typeof renderer !== 'undefined' && renderer && typeof camera !== 'undefined' && camera) {
    fw.mat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  }
}

// =====================================================================
//  FX 总装配与更新（由 09 调用）
// =====================================================================
function createFx() {
  createPetalFx();
  _initSpritePool('star', TEX.sparkle, 130);
  _initSpritePool('glow', TEX.glow, 36);
  _initSpritePool('ring', TEX.ring, 28);
  createSplashFx();
  createFireflies();
  createBirds();
}

function updateFx(dt, time) {
  petalFx.time = time;
  if (petalFx.grace > 0) petalFx.grace = Math.max(0, petalFx.grace - dt);
  updatePetalFx(dt, time);
  updateFxSprites(dt);
  updateSplashFx(dt);
  updateFireflies(time);
  updateBirds(dt, time);
  updateFireworks(dt);
}
