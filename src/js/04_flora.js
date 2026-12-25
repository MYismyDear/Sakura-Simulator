/* =====================================================================
 *  04 · 樱花树 / 花冠 / 落花地毯 / 草地野花 / 溪畔鸢尾
 * ===================================================================== */

const windUniforms = { time: { value: 0 }, strength: { value: 1 } };
let barkBuilder = null;
let blossomCount = 0;
const canopyLobes = [];
const blossomMatrices = [], blossomColors = [];
let blossomMesh = null;
const groundFlowerMats = [];

function injectInstancedWind(mat, mode) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.time;
    shader.uniforms.uWind = windUniforms.strength;
    let code;
    if (mode === 'blossom') {
      code = `
        vec3 transformed = vec3(position);
        #ifdef USE_INSTANCING
          vec3 iPos = vec3(instanceMatrix[3]);
          float ph = iPos.x * 0.47 + iPos.z * 0.39 + iPos.y * 0.31;
          float gust = 0.55 + 0.45 * sin(uTime * 0.62 + iPos.x * 0.075 + iPos.z * 0.052);
          float sway = sin(uTime * 2.05 + ph) * 0.052 + sin(uTime * 3.7 + ph * 1.73) * 0.02;
          transformed.x += sway * uWind * gust;
          transformed.z += cos(uTime * 1.72 + ph * 1.4) * 0.036 * uWind * gust;
          transformed.y += sin(uTime * 2.9 + ph * 2.1) * 0.018 * uWind * gust;
          transformed *= 1.0 + 0.035 * sin(uTime * 2.6 + ph * 2.3) * uWind;
        #endif
      `;
    } else {
      code = `
        vec3 transformed = vec3(position);
        #ifdef USE_INSTANCING
          vec3 iPos = vec3(instanceMatrix[3]);
          float ph = iPos.x * 0.53 + iPos.z * 0.41;
          float gust = 0.5 + 0.5 * sin(uTime * 0.58 + iPos.x * 0.06 + iPos.z * 0.05);
          float bend = max(position.y, 0.0);
          float sway = sin(uTime * 2.25 + ph) * 0.17 + sin(uTime * 4.6 + ph * 1.6) * 0.055;
          transformed.x += sway * bend * bend * uWind * (0.45 + gust) * ${mode === 'reed' ? '0.85' : '1.25'};
          transformed.z += cos(uTime * 1.95 + ph * 1.3) * bend * bend * uWind * (0.35 + gust * 0.65) * ${mode === 'reed' ? '0.6' : '0.95'};
        #endif
      `;
    }
    shader.vertexShader = 'uniform float uTime;\nuniform float uWind;\n' + shader.vertexShader.replace('#include <begin_vertex>', code);
  };
  mat.customProgramCacheKey = () => 'instwind_' + mode;
  return mat;
}

// =====================================================================
//  花簇几何体
// =====================================================================
function makeBlossomClusterGeometry() {
  const pos = [], nor = [], col = [], idx = [];
  const cBase = srgb('#ff9dbb'), cMid = srgb('#ffcddb'), cTip = srgb('#fff8fa'), cCenter = srgb('#ffe1a6');
  const rng = mulberry32(77441);
  const L = 0.215, W = 0.105;
  const flowerDefs = [
    { x: 0.02, y: 0.0, z: 0.01, s: 1.0, rx: 0.12, rz: -0.10, ry: 0.2 },
    { x: -0.135, y: -0.015, z: 0.06, s: 0.86, rx: 0.52, rz: 0.42, ry: 1.7 },
    { x: 0.12, y: -0.035, z: -0.085, s: 0.9, rx: -0.48, rz: 0.34, ry: 3.1 },
    { x: -0.045, y: 0.065, z: -0.12, s: 0.78, rx: -0.62, rz: -0.25, ry: 4.6 }
  ];
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), nrm = new THREE.Vector3();
  // 单片花瓣局部：XY 平面，+Y 向外延伸
  function petalVerts() {
    // [x, y, z]（z 为花瓣翘起）
    return {
      b: [0.0, 0.012, 0.0],
      l: [-W, L * 0.44, 0.016], r: [W, L * 0.44, 0.016],
      tl: [-W * 0.42, L * 0.9, 0.052], tr: [W * 0.42, L * 0.9, 0.052],
      nk: [0.0, L * 0.82, 0.034]
    };
  }
  for (let fi = 0; fi < flowerDefs.length; fi++) {
    const f = flowerDefs[fi];
    e.set(f.rx, 0, f.rz, 'XYZ'); e.y = f.ry;
    // 用 YXZ：先自转再倾斜
    q.setFromEuler(new THREE.Euler(f.rx, f.ry, f.rz, 'YXZ'));
    for (let p = 0; p < 5; p++) {
      const a = p * TAU / 5 + 0.2 * fi;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pv = petalVerts();
      const base = pos.length / 3;
      const names = ['b', 'l', 'tl', 'nk', 'tr', 'r'];
      const cols = [cBase, cMid, cTip, cTip, cTip, cMid];
      for (let k = 0; k < names.length; k++) {
        const P = pv[names[k]];
        // 绕 Y 旋转花瓣，乘 scale，加花朵偏移
        let px = (P[0] * ca + P[1] * sa) * f.s + f.x;
        let py = P[2] * f.s + f.y;
        let pz = (-P[0] * sa + P[1] * ca) * f.s + f.z;
        // 整朵花旋转
        v.set(px, py, pz).applyQuaternion(q);
        pos.push(v.x, v.y, v.z);
        nrm.set(0, 0.93, 0.37 * (k > 1 ? 1 : 0.4)).normalize().applyQuaternion(q);
        nor.push(nrm.x, nrm.y, nrm.z);
        const c = cols[k];
        col.push(c.r, c.g, c.b);
      }
      idx.push(base + 0, base + 5, base + 1, base + 0, base + 4, base + 5, base + 0, base + 3, base + 4, base + 0, base + 2, base + 3);
      // 小换色：背面略深
    }
    // 花心
    const cb = pos.length / 3;
    const cq = new THREE.Vector3();
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU;
      cq.set(Math.cos(a) * 0.026 * f.s + f.x, 0.036 * f.s + f.y, Math.sin(a) * 0.026 * f.s + f.z).applyQuaternion(q);
      pos.push(cq.x, cq.y, cq.z); nor.push(0, 1, 0); col.push(cCenter.r, cCenter.g, cCenter.b);
    }
    for (let k = 1; k < 5; k++) idx.push(cb, cb + k, cb + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

// =====================================================================
//  程序化樱花树
// =====================================================================
const BLOSSOM_PALETTE = [
  ['#ffffff', 0.18], ['#fff0f4', 0.20], ['#ffe3ec', 0.19], ['#ffd3e0', 0.17],
  ['#ffc2d5', 0.12], ['#ffb0c9', 0.085], ['#ff9dbd', 0.045], ['#ff8ab2', 0.01]
].map(([h, w]) => ({ c: srgb(h), w }));
function pickBlossomColor(rng) {
  let r = rng();
  for (const p of BLOSSOM_PALETTE) { if (r < p.w) return p.c; r -= p.w; }
  return BLOSSOM_PALETTE[0].c;
}
const _upVec = new THREE.Vector3(0, 1, 0);
const _tmpQ1 = new THREE.Quaternion(), _tmpQ2 = new THREE.Quaternion(), _tmpQ3 = new THREE.Quaternion();
const _oneVec = new THREE.Vector3(1, 1, 1);

function buildSakuraTree(spec) {
  const rng = mulberry32(spec.seed * 7919 + 17);
  const s = spec.s, x = spec.x, z = spec.z;
  const baseY = terrainHeight(x, z) - 0.12;
  const weeping = !!spec.weeping;
  const density = spec.density === undefined ? 1 : spec.density;
  const bg = density < 0.7;
  const radial = bg ? 6 : (s > 1.08 ? 9 : 8);
  const tint = [0.94 * (0.9 + rng() * 0.18), 0.92 * (0.9 + rng() * 0.14), 0.9 * (0.9 + rng() * 0.12)];
  const barkTint = [tint[0] * 1.08, tint[1] * 1.06, tint[2] * 1.03];
  const barkBuild = (pts, radii, rad, vScale) => {
    const g = makeTubeGeometry(pts, radii, rad, vScale, true);
    barkBuilder.add(g, IDENTITY_M, barkTint);
    g.dispose();
  };
  // ---- 主干 ----
  const forkH = (weeping ? 2.55 : 2.7) * s + rng() * 0.6 * s;
  const leanA = rng() * TAU, lean = (0.10 + rng() * 0.15) * (weeping ? 1.35 : 0.85);
  let dir = new THREE.Vector3(Math.cos(leanA) * lean, 1, Math.sin(leanA) * lean).normalize();
  let p = new THREE.Vector3(x, baseY, z);
  const trunkPts = [p.clone()], trunkRad = [0.45 * s * (weeping ? 1.08 : 1)];
  const tSegs = 6;
  for (let i = 1; i <= tSegs; i++) {
    dir.x += (rng() - 0.5) * 0.25 + Math.cos(leanA + i * 0.9) * 0.07;
    dir.z += (rng() - 0.5) * 0.25 + Math.sin(leanA + i * 0.8) * 0.07;
    dir.y = Math.max(dir.y, 0.8); dir.normalize();
    p = p.clone().addScaledVector(dir, forkH / tSegs);
    trunkPts.push(p.clone());
    trunkRad.push(lerp(0.41 * s, 0.245 * s, i / tSegs) * (i === tSegs ? 1.06 : 1));
  }
  // 主干用分段管（略带节疤感）
  for (let i = 0; i < tSegs; i++) {
    barkBuild([trunkPts[i], trunkPts[i].clone().lerp(trunkPts[i + 1], 0.5).add(new THREE.Vector3((rng() - .5) * .04, 0, (rng() - .5) * .04)), trunkPts[i + 1]], [trunkRad[i], lerp(trunkRad[i], trunkRad[i + 1], 0.5) * 1.035, trunkRad[i + 1]], radial, 0.3);
  }
  // 根部隆起
  const rootN = bg ? 3 : 5;
  for (let k = 0; k < rootN; k++) {
    const a = k / rootN * TAU + rng() * 0.5;
    const dx = Math.cos(a), dz = Math.sin(a);
    const r0 = 0.46 * s * (weeping ? 1.08 : 1);
    const start = new THREE.Vector3(x + dx * r0 * 0.5, baseY + 0.3 * s, z + dz * r0 * 0.5);
    const mid = new THREE.Vector3(x + dx * (r0 + 0.35 * s), baseY + 0.07, z + dz * (r0 + 0.35 * s));
    const end = new THREE.Vector3(x + dx * (r0 + 0.95 * s + rng() * 0.45 * s), baseY, z + dz * (r0 + 0.95 * s + rng() * 0.45 * s));
    end.y = terrainHeight(end.x, end.z) - 0.08;
    mid.y = lerp(baseY + 0.2 * s, end.y + 0.09, 0.55);
    barkBuild([start, mid, end], [0.2 * s, 0.13 * s, 0.028 * s], bg ? 5 : 7, 0.45);
  }
  const fork = p.clone();
  const forkAz = rng() * TAU;

  // ---- 花团散布 ----
  function emitLobe(cx, cy, cz, r, lobeDensity) {
    r = Math.max(0.42, r);
    const minY = baseY + 1.45 + r * 0.22;
    if (cy < minY) cy = minY;
    // 花团不探进任何建筑的屋顶 / 屋身（含站台雨棚、站舍、古寺、町屋等）
    if (typeof petalLobeBlocked === 'function' && petalLobeBlocked(cx, cy, cz, r)) return;
    const lobe = { x: cx, y: cy, z: cz, r, tree: spec.seed, b0: blossomMatrices.length, b1: blossomMatrices.length };
    canopyLobes.push(lobe);
    const dens = density * (lobeDensity === undefined ? 1 : lobeDensity);
    const baseN = Math.pow(r / 0.85, 2) * 9.0 * dens;
    let count = Math.round(baseN);
    if (count < 1) return;
    for (let i = 0; i < count; i++) {
      // 球面外壳偏向
      const u = rng() * 2 - 1, phi = rng() * TAU;
      const sq = Math.sqrt(1 - u * u);
      const dx = sq * Math.cos(phi), dy = u, dz = sq * Math.sin(phi);
      const rr = r * (0.16 + 0.84 * Math.pow(rng(), 0.34));
      const px = cx + dx * rr, py = cy + dy * rr * 0.8, pz = cz + dz * rr;
      // 朝向：由花团中心指向外，略朝上
      _tmpQ1.setFromUnitVectors(_upVec, new THREE.Vector3(dx + (rng() - .5) * .55, dy * 0.8 + 0.52, dz + (rng() - .5) * .55).normalize());
      _tmpQ2.setFromAxisAngle(_upVec, rng() * TAU);
      _tmpQ3.setFromEuler(new THREE.Euler((rng() - .5) * 0.55, 0, (rng() - .5) * 0.55));
      _tmpQ1.multiply(_tmpQ2).multiply(_tmpQ3);
      const sc = (0.86 + rng() * 0.52) * (0.92 + s * 0.09) * (spec.bloomScale || 1);
      const m = new THREE.Matrix4();
      m.compose(new THREE.Vector3(px, py, pz), _tmpQ1, new THREE.Vector3(sc, sc, sc));
      blossomMatrices.push(m);
      const col = pickBlossomColor(rng).clone().multiplyScalar(0.9 + rng() * 0.16);
      blossomColors.push(col);
    }
    lobe.b1 = blossomMatrices.length;
  }

  // ---- 非垂枝：向上舒展的伞形枝干 ----
  function growCurved(start, az0, el0, elEnd, len, r0, r1, segs, azWander, rad, elDropPow) {
    const pts = [start.clone()];
    const rads = [r0];
    let pp = start.clone();
    const dirs = [];
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const el = lerp(el0, elEnd, Math.pow(t, elDropPow || 1.0)) + Math.sin(t * 5 + az0 * 3) * 0.035;
      const az = az0 + Math.sin(t * 3.6 + az0) * azWander;
      const d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
      pp = pp.clone().addScaledVector(d, len / segs);
      pts.push(pp.clone());
      rads.push(lerp(r0, r1, Math.pow(t, 0.82)));
      dirs.push(az);
    }
    barkBuild(pts, rads, rad, 0.36);
    return { pts, rads, azEnd: az0 + Math.sin(3.6 + az0) * azWander };
  }

  if (!weeping) {
    // 中央领导枝
    const lead = growCurved(fork.clone().add(new THREE.Vector3(0, -0.1 * s, 0)), forkAz + (rng() - .5) * 0.8, 1.06 + rng() * 0.16, 0.72 + rng() * 0.14, (2.9 + rng() * 0.5) * s, 0.205 * s, 0.04 * s, 5, 0.42, radial, 1.0);
    emitLobe(lead.pts[5].x, lead.pts[5].y + 0.12, lead.pts[5].z, 1.08 * s, 1.08);
    emitLobe(lead.pts[4].x, lead.pts[4].y + 0.1, lead.pts[4].z, 0.84 * s);
    // 中央枝侧梢
    for (let t = 0; t < 2; t++) {
      const bp = lead.pts[3 + t];
      const azS = forkAz + (t === 0 ? 1.8 : -1.9) + (rng() - .5) * 0.5;
      const sec = growCurved(bp, azS, 0.36 + rng() * 0.25, 0.12, (1.65 + rng() * 0.5) * s, 0.075 * s, 0.022 * s, 4, 0.3, 5, 1.0);
      emitLobe(sec.pts[4].x, sec.pts[4].y + 0.08, sec.pts[4].z, (0.8 + rng() * 0.16) * s);
      emitLobe(sec.pts[2].x, sec.pts[2].y + 0.05, sec.pts[2].z, (0.58 + rng() * 0.1) * s, 0.9);
    }
    const outN = 3 + (rng() < 0.72 ? 1 : 0);
    for (let k = 0; k < outN; k++) {
      const az0 = forkAz + 0.5 + k / outN * TAU + (rng() - 0.5) * 0.5;
      const el0 = 0.58 + rng() * 0.28;
      const len = (3.35 + rng() * 1.05) * s * (0.9 + (spec.spread || 0) * 0.15);
      const prim = growCurved(fork.clone().add(new THREE.Vector3(Math.cos(az0) * 0.22 * s, -0.12 * s, Math.sin(az0) * 0.22 * s)), az0, el0, 0.11 + rng() * 0.14, len, 0.2 * s, 0.036 * s, 5, 0.22, radial, 1.0);
      emitLobe(prim.pts[5].x, prim.pts[5].y + 0.1, prim.pts[5].z, (0.95 + rng() * 0.16) * s, 1.04);
      emitLobe(prim.pts[4].x, prim.pts[4].y + 0.16 * s, prim.pts[4].z, (0.86 + rng() * 0.14) * s);
      emitLobe(prim.pts[3].x, prim.pts[3].y + 0.22 * s, prim.pts[3].z, (0.72 + rng() * 0.12) * s, 0.92);
      // 侧枝
      const secCount = 4;
      for (let j = 0; j < secCount; j++) {
        const idx = j === 0 ? 2 : (j === 1 ? 3 : (j === 2 ? 3 : 4));
        const bp = prim.pts[idx];
        const sgn = (j % 2 === 0 ? 1 : -1);
        const azS = az0 + sgn * (0.72 + rng() * 0.48) + (rng() - .5) * 0.25;
        const elS = 0.32 + rng() * 0.34;
        const lenS = (1.9 + rng() * 0.85) * s * (j >= 2 ? 0.9 : 1.0);
        const sec = growCurved(bp, azS, elS, elS - 0.26 - rng() * 0.16, lenS, 0.078 * s, 0.022 * s, 4, 0.34, 5, 1.0);
        emitLobe(sec.pts[4].x, sec.pts[4].y + 0.10, sec.pts[4].z, (0.8 + rng() * 0.18) * s, 1.0);
        emitLobe(sec.pts[2].x, sec.pts[2].y + 0.06, sec.pts[2].z, (0.62 + rng() * 0.13) * s, 0.9);
        // 细梢
        for (let tw = 0; tw < 2; tw++) {
          const tp = sec.pts[tw === 0 ? 3 : 4];
          const azT = azS + sgn * (0.55 + rng() * 0.55) * (tw === 0 ? 1 : -0.7);
          const elT = 0.18 + rng() * 0.4;
          const twig = growCurved(tp, azT, elT, elT - 0.15, (0.85 + rng() * 0.45) * s, 0.032 * s, 0.011 * s, 3, 0.3, 5, 1.0);
          emitLobe(twig.pts[3].x, twig.pts[3].y + 0.08, twig.pts[3].z, (0.62 + rng() * 0.15) * s, 0.95);
        }
      }
    }
  } else {
    // ---- 垂枝樱：优雅拱起并垂落的枝帘 ----
    const outN = 5 + (rng() < 0.4 ? 1 : 0);
    for (let k = 0; k < outN; k++) {
      const az0 = forkAz + k / outN * TAU + (rng() - 0.5) * 0.36;
      const el0 = 0.56 + rng() * 0.24;
      const elEnd = -0.42 - rng() * 0.2;
      const len = (4.6 + rng() * 0.85) * s;
      const prim = growCurved(fork.clone().add(new THREE.Vector3(Math.cos(az0) * 0.18 * s, -0.05 * s, Math.sin(az0) * 0.18 * s)), az0, el0, elEnd, len, 0.19 * s, 0.03 * s, 6, 0.26, radial, 1.14);
      for (let idx = 2; idx <= 6; idx++) {
        const pt = prim.pts[idx];
        const r = (0.72 + (idx >= 4 ? 0.12 : 0)) * s;
        emitLobe(pt.x, pt.y + 0.04, pt.z, r, 1.02);
        if (idx >= 3) {
          // 垂落的小枝与花帘
          const downLen = (0.85 + rng() * 0.6) * s;
          const end = pt.clone().add(new THREE.Vector3((rng() - .5) * 0.25, -downLen, (rng() - .5) * 0.25));
          const mid = pt.clone().lerp(end, 0.5).add(new THREE.Vector3(0.08 * Math.cos(az0 + idx), 0.02, 0.08 * Math.sin(az0 + idx)));
          barkBuild([pt, mid, end], [0.04 * s, 0.026 * s, 0.01 * s], 5, 0.4);
          emitLobe(end.x, end.y - 0.02, end.z, (0.62 + rng() * 0.14) * s, 1.04);
          emitLobe(mid.x, mid.y - 0.26 * s, mid.z, (0.5 + rng() * 0.1) * s, 0.95);
        }
      }
    }
  }
  // 树干碰撞
  if (!bg) addCircleCollider(x, z, 0.58 * s + 0.15);
}

const BG_TREES = [
  [-52, -30], [-47, -48], [-58, -12], [-49, 15], [-57, 32], [50, -38], [58, -18], [61, 14],
  [61, 36], [45, -49], [32, -56], [-42, -66], [-9, -64], [14, -65], [66, -6], [-65, -1],
  [-22, 46], [26, 47], [-7.6, 69.0], [5, -77],
  // 南面山坡与村外缘的远景樱林（南町背后）
  [-20, 71], [10, 72.5], [30, 70.5], [-46, 69], [49, 69], [62, 50], [-63, 45],
  [-62, 14], [62, 22], [40, 73], [-36, 73]
].map(([x, z], i) => ({ x, z, s: 0.95 + (i % 4) * 0.06, seed: 60 + i, density: 0.44 }));

// 樱树不得种在寺町/站区的台地（TEMPLE_SITES）里：温室、社务所、站舍等台地建筑会把树干包进屋里（穿模）。
// 命中则整株跳过（连同树冠花团一起不生成），与 petalLobeBlocked 的裁剪互补。
function treeOnSite(x, z) {
  if (typeof TEMPLE_SITES === 'undefined') return false;
  for (let i = 0; i < TEMPLE_SITES.length; i++) {
    const tp = TEMPLE_SITES[i];
    const dx = x - tp.x, dz = z - tp.z;
    if (dx * dx + dz * dz > 26 * 26) continue;
    const c = Math.cos(tp.ry || 0), s = Math.sin(tp.ry || 0);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    const hw = (tp.rect ? tp.hw : tp.w / 2) + 1.35, hd = (tp.rect ? tp.hd : tp.d / 2) + 1.35;
    if (Math.abs(lx) < hw && Math.abs(lz) < hd) return true;
  }
  return false;
}

function createFlora() {
  // 树皮贴图
  TEX.bark = makeCanvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#6a5048'; g.fillRect(0, 0, w, h);
    const r = mulberry32(90210);
    for (let i = 0; i < 220; i++) {
      const x = r() * w, y = r() * h, len = 30 + r() * 150;
      const dark = r() < 0.58;
      g.strokeStyle = dark ? `rgba(38,24,24,${0.12 + r() * 0.24})` : `rgba(190,152,128,${0.08 + r() * 0.2})`;
      g.lineWidth = 1 + r() * 3.2;
      g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + (r() - .5) * 16, y + len * .33, x + (r() - .5) * 16, y + len * .66, x + (r() - .5) * 12, y + len);
      g.stroke();
    }
    // 横向皮孔与苔点
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h;
      g.fillStyle = `rgba(30,20,20,${0.16 + r() * 0.2})`;
      g.beginPath(); g.ellipse(x, y, 3 + r() * 6, 1 + r() * 1.4, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = h * 0.45 + r() * h * 0.55;
      g.fillStyle = `rgba(110,140,92,${0.05 + r() * 0.14})`;
      g.beginPath(); g.ellipse(x, y, 5 + r() * 14, 3 + r() * 8, r() * 3, 0, TAU); g.fill();
    }
  });
  TEX.bark.repeat.set(1, 1);

  barkBuilder = new MeshBuilder();
  blossomCount = 0; blossomMatrices.length = 0; blossomColors.length = 0; canopyLobes.length = 0;
  for (const spec of TREE_SPECS) { if (treeOnSite(spec.x, spec.z)) continue; buildSakuraTree(spec); }
  for (const spec of BG_TREES) { if (treeOnSite(spec.x, spec.z)) continue; buildSakuraTree(spec); }
  // 樱树主干网格
  const barkMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.bark });
  const barkMesh = new THREE.Mesh(barkBuilder.build(), barkMat);
  barkMesh.castShadow = true; barkMesh.receiveShadow = true; barkMesh.name = 'sakura-limbs';
  scene.add(barkMesh);

  // 花簇实例化
  const clusterGeo = makeBlossomClusterGeometry();
  const blossomMat = new THREE.MeshLambertMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    emissive: srgb('#ff9db9'), emissiveIntensity: 0.16
  });
  injectInstancedWind(blossomMat, 'blossom');
  const count = blossomMatrices.length;
  blossomCount = count;
  blossomMesh = new THREE.InstancedMesh(clusterGeo, blossomMat, count);
  for (let i = 0; i < count; i++) {
    blossomMesh.setMatrixAt(i, blossomMatrices[i]);
    blossomMesh.setColorAt(i, blossomColors[i]);
  }
  blossomMesh.instanceMatrix.needsUpdate = true;
  if (blossomMesh.instanceColor) blossomMesh.instanceColor.needsUpdate = true;
  blossomMesh.castShadow = true; blossomMesh.receiveShadow = false;
  blossomMesh.frustumCulled = false;
  blossomMesh.name = 'sakura-blossoms';
  scene.add(blossomMesh);
  groundFlowerMats.push(blossomMat);
}

// ---- 建筑落成后的花团裁剪：樱花枝冠不探进屋顶 / 屋身 / 站台雨棚 / 古寺 ----
// （樱树先于建筑生成，此时遮挡体才登记完毕，所以在 createBuildings 末尾统一裁剪）
function petalClusterBlocked(x, y, z, m) {
  for (let i = 0; i < PETAL_BLOCKERS.length; i++) {
    const b = PETAL_BLOCKERS[i];
    if (y < b.base - 0.1 || y > b.top + m) continue;
    const dx = x - b.x, dz = z - b.z, lim = b.hw + b.hd + m + 2;
    if (dx * dx + dz * dz > lim * lim) continue;
    const lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    if (Math.abs(lx) < b.hw + m && Math.abs(lz) < b.hd + m) return true;
  }
  return false;
}
function cullFloraAgainstBlockers() {
  if (!blossomMesh || !PETAL_BLOCKERS.length) return { lobes: 0, clusters: 0 };
  const keepM = [], keepC = [];
  let removedLobes = 0, removedClusters = 0, outN = 0;
  const v = new THREE.Vector3();
  for (let li = 0; li < canopyLobes.length; li++) {
    const l = canopyLobes[li];
    if (petalLobeBlocked(l.x, l.y, l.z, l.r)) { removedLobes++; continue; }
    const nb0 = keepM.length;
    for (let i = l.b0; i < l.b1; i++) {
      const m = blossomMatrices[i];
      v.setFromMatrixPosition(m);
      if (petalClusterBlocked(v.x, v.y, v.z, 0.28)) { removedClusters++; continue; }
      keepM.push(m); keepC.push(blossomColors[i]);
    }
    l.b0 = nb0; l.b1 = keepM.length;
    canopyLobes[outN++] = l;
  }
  canopyLobes.length = outN;
  window.__floraCull = { lobes: removedLobes, clusters: removedClusters, kept: keepM.length };
  if (!removedClusters && !removedLobes) return window.__floraCull;
  blossomMatrices.length = 0; blossomColors.length = 0;
  for (let i = 0; i < keepM.length; i++) { blossomMatrices.push(keepM[i]); blossomColors.push(keepC[i]); }
  const old = blossomMesh;
  const count = Math.max(1, keepM.length);
  const mesh = new THREE.InstancedMesh(old.geometry, old.material, count);
  for (let i = 0; i < keepM.length; i++) { mesh.setMatrixAt(i, keepM[i]); mesh.setColorAt(i, keepC[i]); }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
  mesh.name = 'sakura-blossoms';
  scene.remove(old); if (old.dispose) old.dispose();
  scene.add(mesh);
  blossomMesh = mesh; blossomCount = keepM.length;
  return window.__floraCull;
}

// =====================================================================
//  单片花瓣几何（地面落花 & 飘落花瓣共用）
// =====================================================================
function makePetalGeometry(L = 0.21, W = 0.15) {
  const pos = [], nor = [], col = [], idx = [];
  const cBase = srgb('#ff9fbe'), cMid = srgb('#ffd2df'), cTip = srgb('#fff7f9');
  // 中心位于原点，+Z 为花蒂方向，-Z 为花瓣尖端（带缺口），Y 向上形成浅杯
  const V = [
    [0.0, 0.022, L * 0.48, cBase],       // 0 花蒂
    [-W * 0.5, 0.012, L * 0.12, cMid],   // 1 左
    [W * 0.5, 0.012, L * 0.12, cMid],    // 2 右
    [-W * 0.34, 0.036, -L * 0.38, cTip], // 3 左尖
    [W * 0.34, 0.036, -L * 0.38, cTip],  // 4 右尖
    [0.0, 0.018, -L * 0.24, cMid],       // 5 缺口
    [0.0, 0.008, 0.03, cBase]            // 6 中心折痕
  ];
  for (const v of V) { pos.push(v[0], v[1], v[2]); nor.push(0, 1, 0.12); col.push(v[3].r, v[3].g, v[3].b); }
  idx.push(0, 1, 6, 0, 6, 2, 1, 5, 6, 6, 5, 2, 1, 3, 5, 5, 4, 2, 5, 3, 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

function isInsideOBB(x, z, o, margin = 0) {
  const dx = x - o.x, dz = z - o.z;
  // 世界→局部（旋转 -rot）
  const cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  return Math.abs(lx) <= o.hw + margin && Math.abs(lz) <= o.hd + margin;
}
function pointInAnyOBB(x, z, margin = 0) {
  for (const c of colliders) if (c.type === 'obb') {
    const dx = x - c.x, dz = z - c.z;
    // 旋转矩阵：[cos -sin; sin cos] 的逆（存储的 cos/sin 是旋转 rot 的余弦正弦）
    const lx = dx * c.cos - dz * c.sin;
    const lz = dx * c.sin + dz * c.cos;
    if (Math.abs(lx) <= c.hw + margin && Math.abs(lz) <= c.hd + margin) return true;
  }
  return false;
}

const GROUND_PETAL_PALETTE = ['#ffffff', '#fff0f4', '#ffe0ea', '#ffcbd9', '#ffb8ce', '#ffa8c3', '#ffd8e3'].map(h => srgb(h));
function createGroundPetals() {
  const R = mulberry32(515151);
  const geo = makePetalGeometry(0.22, 0.155);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const items = [];
  function add(x, z, opt = {}) {
    if (pointInAnyOBB(x, z, 0.05)) return;
    const dS = Math.abs(z - streamZ(x));
    const w = streamWidth(x);
    const inWater = dS < w + 0.15;
    let y;
    if (opt.water || inWater) {
      if (!opt.water && inWater) {
        // 溪水中的静态落花仅落在近岸浅水
        if (dS < w * 0.55) return;
        if (Math.abs(x) < BRIDGE.halfW + 0.15 && z > BRIDGE.z1 && z < BRIDGE.z0) return;
      }
      y = WATER_Y + 0.008 + R() * 0.004;
    } else y = petalSurface(x, z) + 0.008 + R() * 0.01;
    const sc = (opt.scale || 1) * (0.68 + R() * 0.62);
    const yaw = R() * TAU;
    const tiltX = inWater ? 0 : (R() - .5) * 0.38, tiltZ = inWater ? 0 : (R() - .5) * 0.38;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, yaw, tiltZ, 'YXZ'));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sc, sc, sc * (0.88 + R() * 0.25)));
    items.push({ m, c: GROUND_PETAL_PALETTE[Math.floor(R() * GROUND_PETAL_PALETTE.length)] });
  }
  // 树下花毯（按树大小加权）
  const treeWeights = [];
  let wsum = 0;
  for (const t of ALL_TREES) { const w = Math.pow(t.s, 2.2) * (t.weeping ? 1.25 : 1.0) * (t.density || 1); wsum += w; treeWeights.push(wsum); }
  const totalTree = 10200;
  for (let i = 0; i < totalTree; i++) {
    const pickR = R() * wsum;
    let ti = 0; while (treeWeights[ti] < pickR) ti++;
    const t = ALL_TREES[ti];
    const a = R() * TAU;
    const dist = Math.pow(R(), 0.62) * 4.6 * t.s;
    const x = t.x + Math.cos(a) * dist, z = t.z + Math.sin(a) * dist;
    if (teaPadMask(x, z) > 0.62 && Math.hypot(x - TEA.x, z - TEA.z) < 5.0) continue;
    add(x, z, { scale: 1.05 - dist * 0.045 });
  }
  // 参道落花
  for (let i = 0; i < 2500; i++) {
    const z = lerp(43, -42.6, Math.pow(R(), 0.92));
    const edge = R() < 0.62;
    let x = edge ? (R() < 0.5 ? -1 : 1) * (1.25 + R() * 1.75) : (R() - .5) * 3.0;
    x += 0.15 * Math.sin(z * 0.4 + i);
    add(x, z, { scale: 0.86 + R() * 0.25 });
  }
  // 溪面静态浮花
  for (let i = 0; i < 420; i++) {
    const x = (R() - .5) * 78;
    const side = R() < .5 ? -1 : 1;
    const w = streamWidth(x);
    const d = (0.15 + R() * 0.75) * w;
    const z = streamZ(x) + side * d;
    if (Math.abs(x) < BRIDGE.halfW + 0.35 && z > BRIDGE.z1 - 0.2 && z < BRIDGE.z0 + 0.2) continue;
    add(x, z, { scale: 1.0 + R() * 0.25 }); // 落在水面
    // 强制水面：inWater 判定已经足够（位于河道内）
  }
  // 修正：上面的静态水上花瓣调用 add 时，非桥区且 dS<w 会被设为水面
  // 构建 InstancedMesh
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  for (let i = 0; i < items.length; i++) {
    mesh.setMatrixAt(i, items[i].m);
    mesh.setColorAt(i, items[i].c);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true; mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.name = 'ground-petals';
  scene.add(mesh);
}

// =====================================================================
//  草地 / 野花 / 芦苇 / 鸢尾
// =====================================================================
function makeGrassTuftGeometry() {
  const pos = [], nor = [], col = [], idx = [];
  const cBase = srgb('#4f7d3c'), cMid = srgb('#78a84d'), cTip = srgb('#b7d06e');
  const rng = mulberry32(6601);
  const blades = 6;
  for (let b = 0; b < blades; b++) {
    const ang = (b / blades) * TAU + rng() * 0.8;
    const lean = 0.22 + rng() * 0.34;
    const h = 0.26 + rng() * 0.26;
    const w = 0.028 + rng() * 0.016;
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const px = dx * 0.06 * rng(), pz = dz * 0.06 * rng();
    const bx = px + dx * w, bz = pz + dz * w;
    const base = pos.length / 3;
    // 下层两点
    pos.push(px + dx * 0.05, 0, pz + dz * 0.05 - 0.02); pos.push(px - dx * 0.05 + dz * w, 0, pz - dz * 0.05 - dx * w);
    // 中段（弯曲）
    const mx = px + dx * (0.07 + lean * 0.3), mz = pz + dz * (0.07 + lean * 0.3), my = h * 0.58;
    pos.push(mx + dz * w * 0.82, my, mz - dx * w * 0.82); pos.push(mx - dz * w * 0.82, my, mz + dx * w * 0.82);
    // 叶尖
    pos.push(px + dx * (0.18 + lean * 0.7), h, pz + dz * (0.18 + lean * 0.7));
    for (let k = 0; k < 5; k++) nor.push(dx * 0.25, 0.92, dz * 0.25);
    col.push(cBase.r, cBase.g, cBase.b, cBase.r, cBase.g, cBase.b, cMid.r, cMid.g, cMid.b, cMid.r, cMid.g, cMid.b, cTip.r, cTip.g, cTip.b);
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

function makeWildflowerGeometry() {
  // 五瓣小花 + 花茎，顶点色：花瓣白（由实例色染）、花心黄、茎绿
  const pos = [], nor = [], col = [], idx = [];
  const cPetal = srgb('#ffffff'), cCenter = srgb('#ffd66b'), cStem = srgb('#4d7d3c');
  // 茎（细长双三角）
  const sh = 0.25;
  pos.push(-0.012, 0, 0, 0.012, 0, 0, 0.008, sh, 0.015, -0.008, sh, 0.015); for (let i = 0; i < 4; i++) { nor.push(0, 0.5, 0.86); col.push(cStem.r, cStem.g, cStem.b); }
  idx.push(0, 1, 2, 0, 2, 3);
  // 花头（朝上略前倾）
  const cy = sh, tilt = 0.15;
  const cb = pos.length / 3;
  for (let p = 0; p < 5; p++) {
    const a = p / 5 * TAU;
    const ca = Math.cos(a), sa = Math.sin(a);
    const base = pos.length / 3;
    const coords = [[0, 0, 0.012], [-0.032, 0.028, -0.04], [0.032, 0.028, -0.04], [0, 0.06, -0.056], [0, 0.005, -0.022]];
    for (let k = 0; k < coords.length; k++) {
      const c = coords[k];
      pos.push(c[0] * ca + c[1] * sa, cy + c[2] + c[1] * (-tilt), -c[0] * sa + c[1] * ca);
      nor.push(0, 0.95, 0.3);
      if (k === 4) col.push(cCenter.r, cCenter.g, cCenter.b); else col.push(cPetal.r, cPetal.g, cPetal.b);
    }
    idx.push(base, base + 4, base + 1, base, base + 2, base + 4, base + 1, base + 4, base + 3, base + 4, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

function makeReedGeometry(iris) {
  const pos = [], nor = [], col = [], idx = [];
  const cLow = srgb('#4c733c'), cHigh = srgb('#8aa85a');
  const cLeaf2 = srgb('#6f9557');
  const rng = mulberry32(iris ? 8801 : 8802);
  const blades = iris ? 5 : 4;
  for (let b = 0; b < blades; b++) {
    const a = b / blades * TAU + rng() * 0.7;
    const dx = Math.cos(a), dz = Math.sin(a);
    const h = iris ? (0.72 + rng() * 0.34) : (0.85 + rng() * 0.55);
    const w = iris ? 0.04 : 0.028;
    const bend = 0.18 + rng() * 0.2;
    const base = pos.length / 3;
    // 剑形叶：3 段，2 次折弯
    const seg = 4;
    for (let sI = 0; sI <= seg; sI++) {
      const t = sI / seg;
      const cx = dx * (0.02 + bend * t * t), cz = dz * (0.02 + bend * t * t), cy = h * t;
      const ww = w * Math.sin(Math.PI * Math.min(1, t * 1.08 + 0.12)) * (iris ? 1.0 : 0.75);
      pos.push(cx + dz * ww, cy, cz - dx * ww); pos.push(cx - dz * ww, cy, cz + dx * ww);
      const cc = [lerp(cLow.r, cHigh.r, t), lerp(cLow.g, cHigh.g, t), lerp(cLow.b, cHigh.b, t)];
      col.push(cc[0], cc[1], cc[2], cc[0], cc[1], cc[2]);
      nor.push(dx * 0.2, 0.85, dz * 0.2, dx * 0.2, 0.85, dz * 0.2);
    }
    for (let sI = 0; sI < seg; sI++) {
      const r = base + sI * 2;
      idx.push(r, r + 1, r + 2, r + 1, r + 3, r + 2);
    }
  }
  if (iris) {
    // 紫色鸢尾花：三片垂瓣 + 三片旗瓣
    const cV = srgb('#8c6fd6'), cV2 = srgb('#bba6f2'), cY = srgb('#ffd66b');
    const h = 0.78;
    for (let p = 0; p < 3; p++) {
      const a = p / 3 * TAU + 0.3;
      const ca = Math.cos(a), sa = Math.sin(a);
      const base = pos.length / 3;
      // 垂瓣
      pos.push(0.02 * ca, h, 0.02 * sa); pos.push(0.17 * ca - 0.05 * sa, h - 0.07, 0.17 * sa + 0.05 * ca);
      pos.push(0.12 * ca + 0.085 * sa, h - 0.16, 0.12 * sa - 0.085 * ca); pos.push(0.2 * ca, h - 0.24, 0.2 * sa);
      col.push(cV.r, cV.g, cV.b, cV2.r, cV2.g, cV2.b, cV.r, cV.g, cV.b, cV2.r, cV2.g, cV2.b);
      for (let k = 0; k < 4; k++) nor.push(0, 0.8, 0.6);
      idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      // 旗瓣（向上）
      const b2 = pos.length / 3;
      pos.push(0.02 * ca, h, 0.02 * sa); pos.push(0.07 * ca - 0.055 * sa, h + 0.13, 0.07 * sa + 0.055 * ca);
      pos.push(0.09 * ca + 0.06 * sa, h + 0.15, 0.09 * sa - 0.06 * ca); pos.push(0.15 * ca, h + 0.2, 0.15 * sa);
      col.push(cV2.r, cV2.g, cV2.b, cV.r, cV.g, cV.b, cV.r, cV.g, cV.b, cV2.r, cV2.g, cV2.b);
      for (let k = 0; k < 4; k++) nor.push(0, 0.9, 0.4);
      idx.push(b2, b2 + 1, b2 + 2, b2 + 1, b2 + 3, b2 + 2);
    }
    // 花茎
    const sb = pos.length / 3;
    pos.push(-0.015, 0, 0, 0.015, 0, 0, 0.01, h, 0.01, -0.01, h, 0.01);
    for (let k = 0; k < 4; k++) { nor.push(0, 0.5, 0.86); col.push(0.22, 0.38, 0.16); }
    idx.push(sb, sb + 1, sb + 2, sb, sb + 2, sb + 3);
    // 黄色花心
    const cb = pos.length / 3;
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; pos.push(0.035 * Math.cos(a), h - 0.01, 0.035 * Math.sin(a)); nor.push(0, 1, 0); col.push(cY.r, cY.g, cY.b); }
    idx.push(cb, cb + 1, cb + 2, cb, cb + 2, cb + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

function goodMeadowPoint(x, z, opt = {}) {
  const dP = Math.abs(x);
  const dS = Math.abs(z - streamZ(x)), w = streamWidth(x);
  if (dS < w + (opt.streamGap === undefined ? 0.75 : opt.streamGap)) return false;
  if (dP < (opt.pathGap === undefined ? 2.25 : opt.pathGap) && !(opt.overPath)) return false;
  if (teaPadMask(x, z) > 0.55) return false;
  if (templePadMask(x, z) > 0.55) return false;
  if (picnicMask(x, z) > 0.62) return false;
  if (pointInAnyOBB(x, z, 0.12)) return false;
  // 新屋舍（南町新街 / 村外缘）：屋身与台地整平范围内不长草花，避免草叶从室内地板缝里穿出来
  if (typeof NEW_HOUSE_SITES !== 'undefined') {
    for (let i = 0; i < NEW_HOUSE_SITES.length; i++) {
      const hp = NEW_HOUSE_SITES[i];
      const dx = x - hp.x, dz = z - hp.z;
      if (Math.abs(dx) > hp.w / 2 + 7.5 || Math.abs(dz) > hp.d / 2 + 7.5) continue;
      const cs = Math.cos(hp.ry), sn = Math.sin(hp.ry);
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      if (Math.abs(lx) < hp.w / 2 + 0.9 && Math.abs(lz) < hp.d / 2 + 1.0) return false;
    }
  }
  // 寺町各建筑（社务所 / 稻荷社 / 舟小屋 / 温室 / 水车小屋 / 见晴台 / 樱丘站等）：屋身与站台范围内同样不长草花
  if (typeof TEMPLE_SITES !== 'undefined') {
    for (let i = 0; i < TEMPLE_SITES.length; i++) {
      const tp = TEMPLE_SITES[i];
      const hwT = tp.rect ? tp.hw : tp.w / 2, hdT = tp.rect ? tp.hd : tp.d / 2;
      const dx = x - tp.x, dz = z - tp.z;
      if (Math.abs(dx) > hwT + 5 || Math.abs(dz) > hdT + 5) continue;
      const cs = Math.cos(tp.ry), sn = Math.sin(tp.ry);
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      if (Math.abs(lx) < hwT + 0.4 && Math.abs(lz) < hdT + 0.4) return false;
    }
  }
  return true;
}

function createMeadow() {
  const R = mulberry32(737373);
  // ---------- 草地 ----------
  const grassGeo = makeGrassTuftGeometry();
  const grassMat = injectInstancedWind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'grass');
  const grassItems = [];
  let tries = 0;
  while (grassItems.length < 7600 && tries < 60000) {
    tries++;
    let x, z;
    // 部分集中在参道两侧与树下
    if (R() < 0.42) {
      x = (R() - 0.5) * 78; z = lerp(42, -56, R());
      if (Math.abs(x) > 10 + R() * 10 && R() < 0.5) continue;
    } else { x = (R() - 0.5) * 96; z = (R() - 0.5) * 108 - 6; }
    if (!goodMeadowPoint(x, z, { pathGap: 2.28 })) continue;
    // 远离中心区域减少密度
    const r = Math.hypot(x, z + 5);
    if (r > 55 && R() < 0.55) continue;
    const s = 0.72 + R() * 0.72;
    const sc2 = 0.85 + R() * 0.4;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, terrainHeight(x, z) - 0.01, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * TAU, 0)), new THREE.Vector3(s, s * sc2, s));
    const tint = 0.82 + R() * 0.28;
    grassItems.push({ m, c: new THREE.Color(tint * (0.93 + R() * 0.12), tint * (0.95 + R() * 0.1), tint * (0.8 + R() * 0.15)) });
  }
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassItems.length);
  for (let i = 0; i < grassItems.length; i++) { grass.setMatrixAt(i, grassItems[i].m); grass.setColorAt(i, grassItems[i].c); }
  grass.instanceMatrix.needsUpdate = true; if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  grass.frustumCulled = false; grass.receiveShadow = false; grass.castShadow = false;
  grass.name = 'meadow-grass';
  scene.add(grass);

  // ---------- 野花 ----------
  const flowerGeo = makeWildflowerGeometry();
  const flowerMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: srgb('#442a1a'), emissiveIntensity: 0.1 });
  const flowerCols = ['#ffffff', '#fff4c4', '#ffe1ec', '#d9d2ff', '#cfe6ff', '#ffd76e', '#ffc7dc'].map(h => srgb(h));
  const flowerItems = [];
  tries = 0;
  while (flowerItems.length < 820 && tries < 30000) {
    tries++;
    let x, z;
    const clusterMode = R() < 0.45;
    if (clusterMode) {
      // 花丛：参道边或溪岸
      if (R() < 0.5) { x = (R() < .5 ? -1 : 1) * (2.5 + R() * 3.6); z = lerp(40, -40, R()); }
      else { x = (R() - .5) * 84; const side = R() < .5 ? -1 : 1; z = streamZ(x) + side * (streamWidth(x) + 0.9 + R() * 2.2); }
    } else { x = (R() - .5) * 76; z = (R() - .5) * 86 - 2; }
    if (!goodMeadowPoint(x, z, { pathGap: 2.45, streamGap: 0.55 })) continue;
    const s = 0.72 + R() * 0.72;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, terrainHeight(x, z) + 0.02, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * 0.22, R() * TAU, (R() - .5) * 0.22)), new THREE.Vector3(s, s, s));
    flowerItems.push({ m, c: flowerCols[Math.floor(R() * flowerCols.length)] });
    // 群生 2-4 朵
    if (R() < 0.55) {
      for (let k = 0; k < 2 + Math.floor(R() * 2); k++) {
        const a = R() * TAU, d = 0.18 + R() * 0.38;
        const xx = x + Math.cos(a) * d, zz = z + Math.sin(a) * d;
        if (!goodMeadowPoint(xx, zz, { pathGap: 2.45, streamGap: 0.55 })) continue;
        const ss = 0.65 + R() * 0.65;
        flowerItems.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(xx, terrainHeight(xx, zz) + 0.02, zz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * TAU, 0)), new THREE.Vector3(ss, ss, ss)), c: flowerCols[Math.floor(R() * flowerCols.length)] });
      }
    }
  }
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerItems.length);
  for (let i = 0; i < flowerItems.length; i++) { flowers.setMatrixAt(i, flowerItems[i].m); flowers.setColorAt(i, flowerItems[i].c); }
  flowers.instanceMatrix.needsUpdate = true; if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  flowers.frustumCulled = false; flowers.name = 'wildflowers';
  scene.add(flowers);

  // ---------- 溪畔芦苇 / 鸢尾 ----------
  function scatterBankPlant(geo, count, colFn, opt) {
    const mat = injectInstancedWind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'reed');
    const arr = [];
    let t = 0;
    while (arr.length < count && t < count * 40) {
      t++;
      const x = (R() - 0.5) * 104;
      if (Math.abs(x) < 4.2) continue;
      const side = R() < .5 ? 1 : -1;
      const d = streamWidth(x) + opt.min + R() * opt.range;
      const z = streamZ(x) + side * d;
      if (Math.abs(x) < 5.0 && z > -12 && z < 2) continue;
      if (pointInAnyOBB(x, z, 0.3)) continue;
      const y = terrainHeight(x, z);
      if (y < WATER_Y - 0.15) continue;
      const sc = opt.scale * (0.8 + R() * 0.45);
      arr.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, y - 0.02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * TAU, 0)), new THREE.Vector3(sc, sc * (0.85 + R() * 0.35), sc)), c: colFn(R) });
    }
    const mesh = new THREE.InstancedMesh(geo, mat, arr.length);
    for (let i = 0; i < arr.length; i++) { mesh.setMatrixAt(i, arr[i].m); mesh.setColorAt(i, arr[i].c); }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false; scene.add(mesh);
    return mesh;
  }
  scatterBankPlant(makeReedGeometry(false), 260, r => new THREE.Color(0.82 + r() * 0.25, 0.86 + r() * 0.2, 0.72 + r() * 0.2), { min: 0.15, range: 1.15, scale: 1.15 });
  scatterBankPlant(makeReedGeometry(true), 96, r => new THREE.Color(0.92 + r() * 0.1, 0.9 + r() * 0.12, 0.92 + r() * 0.1), { min: 0.45, range: 1.45, scale: 1.1 });
}

function updateFlora(time) {
  windUniforms.time.value = time;
  if (atmo) windUniforms.strength.value = lerp(1, atmo.petalsWind, 0.8);
}
