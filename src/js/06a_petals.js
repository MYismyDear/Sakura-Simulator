/* =====================================================================
 *  06a · 漫天落樱（InstancedMesh 粒子：飘落 / 落地 / 浮水 / 追随身畔）
 * ===================================================================== */

const petalFx = {
  mesh: null, cap: 0, items: [], time: 0, windX: 0.5, windZ: 0.05, gustAcc: 0,
  tmpM: new THREE.Matrix4(), tmpQ: new THREE.Quaternion(), tmpE: new THREE.Euler(),
  tmpP: new THREE.Vector3(), tmpS: new THREE.Vector3(), tmpC: new THREE.Color()
};
let petalAtmoState = { rate: 1, wind: 1 };

function updatePetalAtmosphere(a) {
  if (!a) return;
  petalAtmoState.rate = a.petalsRate;
  petalAtmoState.wind = a.petalsWind;
}

function _petalCanHome() {
  if (petalFx.grace > 0) return false;
  return typeof gameMode === 'undefined' || gameMode === 'play';
}

function _pickNearbyLobe(px, pz) {
  const lobes = canopyLobes;
  if (!lobes || !lobes.length) return null;
  let best = null, bestScore = 1e12;
  for (let k = 0; k < 4; k++) {
    const l = lobes[(Math.random() * lobes.length) | 0];
    if (!l) continue;
    const dx = l.x - px, dz = l.z - pz;
    const d2 = dx * dx + dz * dz;
    // 最近优先，同时保留一点随机，让远处树也有花飘来
    const score = d2 + Math.random() * 260 - l.r * 22;
    if (score < bestScore) { bestScore = score; best = l; }
  }
  return best;
}

function _petalRespawn(p, initial) {
  const px = (typeof player !== 'undefined' && player) ? player.x : 1.6;
  const pz = (typeof player !== 'undefined' && player) ? player.z : 29.0;
  const lobe = _pickNearbyLobe(px, pz);
  let x, y, z;
  if (lobe) {
    const a = Math.random() * TAU, rr = Math.sqrt(Math.random()) * lobe.r * 0.95;
    x = lobe.x + Math.cos(a) * rr;
    z = lobe.z + Math.sin(a) * rr;
    const top = lobe.y + (Math.random() - 0.3) * lobe.r * 0.75;
    const ground = petalSurface(x, z);
    if (initial) {
      y = lerp(ground + 0.25, Math.max(top, 2.2), Math.pow(Math.random(), 0.85));
    } else {
      y = Math.max(top, 1.8);
    }
    // 若落点在水里，初始也可以在溪面附近
    if (initial && Math.random() < 0.06) y = WATER_Y + 0.5 + Math.random() * 1.5;
  } else {
    const a = Math.random() * TAU, rr = 4 + Math.random() * 18;
    x = px + Math.cos(a) * rr; z = pz + Math.sin(a) * rr;
    y = initial ? 1.5 + Math.random() * 8 : 7 + Math.random() * 4;
  }
  // 出生点若落在屋顶 / 屋内 / 站舍 / 车厢的遮挡体内，换个位置与高度重试；实在不行就落在玩家身旁上空
  if (typeof petalBlockedAt === 'function') {
    const bx = lobe ? lobe.x : px, bz = lobe ? lobe.z : pz, br = lobe ? lobe.r * 0.95 : 4.5;
    for (let tries = 0; tries < 4 && petalBlockedAt(x, y, z); tries++) {
      const a2 = Math.random() * TAU, r2 = Math.sqrt(Math.random()) * br;
      x = bx + Math.cos(a2) * r2; z = bz + Math.sin(a2) * r2;
      y = (lobe ? lobe.y : 4.5) + 1.2 + Math.random() * 1.6;
    }
    if (petalBlockedAt(x, y, z)) {
      x = px + (Math.random() - 0.5) * 2.4; z = pz + (Math.random() - 0.5) * 2.4;
      y = (typeof walkHeight === 'function' ? walkHeight(x, z) : 2) + 3.4;
    }
  }
  p.x = x; p.y = y; p.z = z;
  const w = petalAtmoState.wind || 1;
  p.vx = (Math.random() - 0.3) * 0.4 * w;
  p.vz = (Math.random() - 0.5) * 0.3 * w;
  p.vy = -(0.35 + Math.random() * 0.35);
  p.rx = Math.random() * TAU; p.ry = Math.random() * TAU; p.rz = Math.random() * TAU;
  p.wx = (Math.random() - 0.5) * 5.5 * (0.7 + w * 0.3);
  p.wy = (Math.random() - 0.5) * 4.2;
  p.wz = (Math.random() - 0.5) * 5.5 * (0.7 + w * 0.3);
  p.scale = 0.78 + Math.random() * 0.62;
  p.age = 0; p.life = 6 + Math.random() * 5;
  p.phase = Math.random() * TAU;
  p.freq = 0.85 + Math.random() * 1.35;
  p.seed = Math.random();
  p.state = 0; p.homing = false; p.burst = false;
  p.rest = 0; p.groundY = 0; p.homeT = 0;
}

function _petalBurstSlot(p, x, y, z, count, power) {
  const a = Math.random() * TAU, sp = (0.5 + Math.random() * 0.9) * (power || 1);
  p.x = x + (Math.random() - 0.5) * 0.4;
  p.y = y + (Math.random() - 0.5) * 0.25;
  p.z = z + (Math.random() - 0.5) * 0.4;
  p.vx = Math.cos(a) * sp + (Math.random() - 0.5) * 0.8;
  p.vz = Math.sin(a) * sp + (Math.random() - 0.5) * 0.8;
  p.vy = 0.9 + Math.random() * 1.5;
  p.rx = Math.random() * TAU; p.ry = Math.random() * TAU; p.rz = Math.random() * TAU;
  p.wx = (Math.random() - 0.5) * 9; p.wy = (Math.random() - 0.5) * 7; p.wz = (Math.random() - 0.5) * 9;
  p.scale = 0.86 + Math.random() * 0.5;
  p.age = 0; p.life = 3.4 + Math.random() * 2.6;
  p.phase = Math.random() * TAU; p.freq = 1 + Math.random();
  p.seed = Math.random();
  p.state = 0; p.homing = false; p.burst = true; p.rest = 0; p.homeT = 0;
}

function petalBurst(x, y, z, count) {
  if (!petalFx.mesh) return;
  const n = count || 4;
  for (let k = 0; k < n; k++) {
    const i = (Math.random() * petalFx.cap) | 0;
    const p = petalFx.items[i];
    // 优先替换已落地/水面的花瓣，其次随机
    let idx = i;
    for (let t = 0; t < 4; t++) {
      const j = (Math.random() * petalFx.cap) | 0;
      if (petalFx.items[j].state !== 0) { idx = j; break; }
    }
    _petalBurstSlot(petalFx.items[idx], x, y, z, n, 1.0);
  }
}

// 花瓣遮挡：屋顶体量 / 可进入屋舍 / 行驶中的慢车（都不会让花瓣飘进室内）
function petalBlockedAt(x, y, z) {
  if (typeof petalRoofBlocked === 'function' && petalRoofBlocked(x, y, z)) return true;
  if (typeof houseInteriorBlocked === 'function' && houseInteriorBlocked(x, y, z)) return true;
  if (typeof petalTrainBlocked === 'function' && petalTrainBlocked(x, y, z)) return true;
  return false;
}

function _waterAt(x, z) {
  if (Math.abs(x) > 70.5) return null;
  const d = Math.abs(z - streamZ(x));
  const w = streamWidth(x) + 0.55;
  if (d > w) return null;
  if (terrainHeight(x, z) > WATER_Y + 0.08) return null;
  return d / w;
}

function createPetalFx() {
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const cap = coarse ? 880 : 1500;
  petalFx.cap = cap;
  const geo = makePetalGeometry(0.245, 0.172);
  const mat = new THREE.MeshLambertMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    emissive: srgb('#3b1e29'), emissiveIntensity: 0.34
  });
  const mesh = new THREE.InstancedMesh(geo, mat, cap);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = false; mesh.receiveShadow = false;
  mesh.name = 'falling-petals';
  mesh.renderOrder = 3;
  scene.add(mesh);
  petalFx.mesh = mesh;
  const palette = ['#ffffff', '#fff6f9', '#fff0f5', '#ffe8ef', '#ffe0ea', '#ffd6e3', '#ffccd9', '#fff2ea'].map(h => srgb(h));
  for (let i = 0; i < cap; i++) {
    const p = {
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0,
      scale: 1, age: 0, life: 8, phase: 0, freq: 1, seed: 0, state: 0, homing: false,
      burst: false, rest: 0, groundY: 0, homeT: 0
    };
    petalFx.items.push(p);
    _petalRespawn(p, true);
    petalFx.tmpC.copy(palette[i % palette.length]);
    // 轻微明度差异
    const sh = 0.9 + Math.random() * 0.14;
    petalFx.tmpC.multiplyScalar(sh);
    mesh.setColorAt(i, petalFx.tmpC);
  }
  mesh.instanceColor.needsUpdate = true;
  petalFx.grace = 1.4;
  // 初始矩阵
  _petalWriteAll(0);
}

function _petalWrite(i, p) {
  const m = petalFx.tmpM, q = petalFx.tmpQ, e = petalFx.tmpE;
  e.set(p.rx, p.ry, p.rz, 'XYZ');
  q.setFromEuler(e);
  petalFx.tmpP.set(p.x, p.y, p.z);
  petalFx.tmpS.set(p.scale, p.scale, p.scale);
  m.compose(petalFx.tmpP, q, petalFx.tmpS);
  petalFx.mesh.setMatrixAt(i, m);
}

function _petalWriteAll(dt) {
  const items = petalFx.items, mesh = petalFx.mesh;
  for (let i = 0; i < petalFx.cap; i++) {
    const p = items[i];
    const m = petalFx.tmpM, q = petalFx.tmpQ, e = petalFx.tmpE;
    e.set(p.rx, p.ry, p.rz, 'XYZ');
    q.setFromEuler(e);
    petalFx.tmpP.set(p.x, p.y, p.z);
    petalFx.tmpS.set(p.scale, p.scale, p.scale);
    m.compose(petalFx.tmpP, q, petalFx.tmpS);
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function updatePetalFx(dt, time) {
  if (!petalFx.mesh) return;
  const st = petalAtmoState;
  const windAmt = st.wind;
  const rate = st.rate;
  const gust = Math.sin(time * 0.43) * 0.35 + Math.sin(time * 0.19 + 1.7) * 0.22;
  petalFx.windX = (0.50 + 0.20 * Math.sin(time * 0.21 + 0.6) + gust) * windAmt;
  petalFx.windZ = (0.10 + 0.18 * Math.sin(time * 0.17 + 2.1)) * windAmt;
  const windX = petalFx.windX, windZ = petalFx.windZ;
  const hasPlayer = typeof player !== 'undefined' && player;
  const plx = hasPlayer ? player.x : 1.6, plz = hasPlayer ? player.z : 29.0;
  const ply = hasPlayer ? player.y : 0.7;
  const pvx = hasPlayer ? (player.vx || 0) : 0, pvz = hasPlayer ? (player.vz || 0) : 0;
  const pSpeed = Math.hypot(pvx, pvz);
  const canHome = _petalCanHome();
  const tx = plx, ty = ply + 1.08, tz = plz;
  const items = petalFx.items, cap = petalFx.cap;
  // 落花密度随花瓣速率轻微变化（在樱吹雪中落得更密、更快）
  const fallSpeed = 0.55 + 0.28 * Math.min(2.2, rate);
  const spinBoost = 0.7 + 0.45 * Math.min(2.5, windAmt);
  // 樱吹雪：持续从上游风口卷入成幕花瓣，形成漫天飞雪的花岚
  if (rate > 1.7) {
    petalFx.gustAcc += dt * (78 + 44 * Math.min(2, rate - 1.0));
    let nGust = Math.min(12, Math.floor(petalFx.gustAcc));
    if (nGust > 0) {
      petalFx.gustAcc -= nGust;
      const dirX = windX >= 0 ? 1 : -1;
      for (let g = 0; g < nGust; g++) {
        const gp = items[(Math.random() * cap) | 0];
        if (gp.homing) continue;
        _petalRespawn(gp, false);
        gp.x = plx - dirX * (2.2 + Math.random() * 11.5);
        gp.z = plz + (Math.random() - 0.5) * 25 - dirX * 1.5;
        gp.y = 1.3 + Math.random() * 6.6;
        gp.scale = (0.86 + Math.random() * 0.56) * 1.16;
        gp.vx = dirX * (1.7 + Math.random() * 1.4);
        gp.vz = (Math.random() - 0.5) * 0.9;
        gp.vy = -(0.36 + Math.random() * 0.5);
        gp.age = 0;
        gp.life = 5 + Math.random() * 4;
      }
    }
  }
  for (let i = 0; i < cap; i++) {
    const p = items[i];
    if (p.state === 0) {
      // 屋舍 / 站舍 / 列车等：花瓣不穿屋顶/外墙飘进室内，落到屋身范围即回收重落
      if (petalBlockedAt(p.x, p.y, p.z)) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
      if (p.homing) {
        p.homeT += dt;
        const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z;
        const dl = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4;
        if (!canHome) { p.homing = false; p.vx *= 0.5; }
        else if (dl < 0.42 || p.homeT > 3.2) {
          if (dl < 0.55 && typeof onPetalCollected === 'function') onPetalCollected(1, p.x, p.y, p.z);
          _petalRespawn(p, false);
          _petalWrite(i, p);
          continue;
        } else {
          // 螺旋吸附
          const pull = 13.5;
          const nx = dx / dl, ny = dy / dl, nz = dz / dl;
          const sw = Math.sin(time * 15 + p.phase) * 0.35;
          p.vx = lerp(p.vx, nx * pull - nz * sw * 3, 1 - Math.exp(-dt * 8));
          p.vy = lerp(p.vy, ny * pull + 0.45, 1 - Math.exp(-dt * 7));
          p.vz = lerp(p.vz, nz * pull + nx * sw * 3, 1 - Math.exp(-dt * 8));
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          p.rx += 9 * dt; p.ry += 7 * dt; p.rz += 8 * dt;
          p.scale = Math.max(0.46, p.scale - dt * 0.28);
          if (petalBlockedAt(p.x, p.y, p.z)) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
          _petalWrite(i, p);
          continue;
        }
      }
      p.age += dt;
      const wf = p.freq;
      const flX = Math.sin(time * wf * 1.9 + p.phase) * 0.58;
      const flZ = Math.cos(time * wf * 1.55 + p.phase * 1.3) * 0.46;
      const flY = Math.sin(time * wf * 2.4 + p.phase * 0.7) * 0.17;
      let tvx, tvy, tvz;
      if (p.burst) {
        tvx = windX * 0.35 + flX * 0.3; tvz = windZ * 0.35 + flZ * 0.3;
        tvy = Math.max(-1.15, p.vy - dt * 2.4) + flY * 0.4;
        p.vx = lerp(p.vx, tvx, 1 - Math.exp(-dt * 0.9));
        p.vz = lerp(p.vz, tvz, 1 - Math.exp(-dt * 0.9));
        p.vy = lerp(p.vy, tvy, 1 - Math.exp(-dt * 2.0));
        if (p.age > 1.2) p.burst = false;
      } else {
        tvx = windX + flX * (0.5 + windAmt * 0.16);
        tvz = windZ + flZ * (0.45 + windAmt * 0.14);
        tvy = -fallSpeed * (0.82 + p.seed * 0.36) + flY - Math.abs(gust) * 0.06;
        const k = 1 - Math.exp(-dt * 1.7);
        p.vx = lerp(p.vx, tvx, k);
        p.vz = lerp(p.vz, tvz, k);
        p.vy = lerp(p.vy, tvy, 1 - Math.exp(-dt * 2.2));
      }
      p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
      p.rx += p.wx * dt * spinBoost; p.ry += p.wy * dt * spinBoost; p.rz += p.wz * dt * spinBoost;
      // 远离玩家太远则回收重生
      const ddx = p.x - plx, ddz = p.z - plz;
      if (ddx * ddx + ddz * ddz > 78 * 78) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
      // 自动吸附：走近落花或空中花瓣
      if (canHome && !p.homing && p.homeT <= 0) {
        const hx = p.x - tx, hz = p.z - tz, hy = p.y - ty;
        if (hx * hx + hz * hz < 1.02 * 1.02 && Math.abs(hy) < 2.0) {
          p.homing = true; p.homeT = 0; p.burst = false;
        }
      }
      // 落地 / 落水
      if (petalBlockedAt(p.x, p.y, p.z)) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
      const wi = _waterAt(p.x, p.z);
      if (wi !== null) {
        const wy = WATER_Y + 0.022;
        if (p.y <= wy) {
          p.state = 2; p.y = wy; p.vx = 0.36 + p.seed * 0.4; p.vz = 0; p.vy = 0;
          p.rx = 0.04 * (p.seed - 0.5); p.rx = (p.seed - 0.5) * 0.1; p.rz = (p.seed - 0.5) * 0.1; p.ry = Math.random() * TAU;
          p.rest = 14 + Math.random() * 10;
          if (Math.random() < 0.5) triggerWaterRipple(p.x, p.z, 0.45 + p.scale * 0.25, time);
        }
      } else {
        const surf = petalSurface(p.x, p.z);
        if (p.y <= surf + 0.012) {
          p.state = 1; p.y = surf + 0.012; p.vx = 0; p.vy = 0; p.vz = 0;
          p.rx = (p.seed - 0.5) * 0.14; p.rz = (p.seed - 0.5) * 0.14;
          p.rest = 4 + Math.random() * 5.5;
        }
      }
      _petalWrite(i, p);
    } else if (p.state === 1) {
      // 落地花瓣：静置；玩家走过时被风带起（若建筑遮挡体登记后才落地，同样回收重落）
      if (petalBlockedAt(p.x, p.y, p.z)) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
      p.rest -= dt;
      const dx = p.x - plx, dz = p.z - plz;
      const d2 = dx * dx + dz * dz;
      if (canHome && pSpeed > 0.45 && d2 < 1.32 * 1.32) {
        const inv = 1 / (Math.sqrt(d2) + 0.12);
        p.state = 0; p.burst = false; p.age = 0; p.life = 4 + Math.random() * 2;
        p.vx = dx * inv * (1.0 + Math.random() * 0.7) + pvx * 0.55 + windX * 0.3;
        p.vz = dz * inv * (1.0 + Math.random() * 0.7) + pvz * 0.55 + windZ * 0.3;
        p.vy = 0.95 + Math.random() * 1.0;
        p.wx = (Math.random() - 0.5) * 9; p.wy = (Math.random() - 0.5) * 7; p.wz = (Math.random() - 0.5) * 9;
        p.homeT = 0;
        _petalWrite(i, p);
        continue;
      }
      if (p.rest <= 0) { _petalRespawn(p, false); _petalWrite(i, p); continue; }
      // 微风偶尔轻颤
      p.rx = Math.sin(time * 2.6 + p.phase) * 0.05;
      if ((i & 3) === (Math.floor(time * 30) & 3)) _petalWrite(i, p);
    } else {
      // 水面漂浮：顺流而下 + 轻微起伏
      p.rest -= dt;
      const flow = 0.42 + 0.18 * Math.sin(p.x * 0.23 + p.phase);
      p.vx = lerp(p.vx, flow, 1 - Math.exp(-dt * 1.2));
      const nx = p.x + p.vx * dt;
      const sz0 = streamZ(p.x), sz1 = streamZ(nx);
      p.x = nx;
      p.z += (sz1 - sz0) * 0.9 + Math.sin(time * 0.8 + p.phase) * 0.06 * dt;
      // 向溪心轻推
      const cz = streamZ(p.x), off = p.z - cz, lim = streamWidth(p.x) * 0.82;
      if (Math.abs(off) > lim) p.z -= (off - Math.sign(off) * lim) * (1 - Math.exp(-dt * 0.9));
      p.y = WATER_Y + 0.024 + Math.sin(time * 2.3 + p.phase + p.x * 0.9) * 0.022;
      p.ry += (0.22 + p.wy * 0.08) * dt;
      p.rx = Math.sin(time * 1.9 + p.phase) * 0.08;
      p.rz = Math.cos(time * 1.7 + p.phase * 1.2) * 0.08;
      // 玩家涉水惊动
      if (hasPlayer && pSpeed > 0.4) {
        const dx = p.x - plx, dz = p.z - plz, d2 = dx * dx + dz * dz;
        if (d2 < 1.45 * 1.45) {
          const inv = 1 / (Math.sqrt(d2) + 0.16);
          p.state = 0; p.burst = false; p.age = 0; p.homeT = 0;
          p.vx = dx * inv * 0.9 + pvx * 0.25; p.vz = dz * inv * 0.9 + pvz * 0.25; p.vy = 0.55 + Math.random() * 0.5;
          p.rx = Math.random() * 2; p.rz = Math.random() * 2;
          triggerWaterRipple(p.x, p.z, 1.0, time);
          if (Math.random() < 0.28 && typeof spawnSplash === 'function') spawnSplash(p.x, p.z, 0.7);
          _petalWrite(i, p); continue;
        }
      }
      if (p.rest <= 0 || p.x > 69 || p.x < -69 || _waterAt(p.x, p.z) === null) {
        _petalRespawn(p, false); _petalWrite(i, p); continue;
      }
      _petalWrite(i, p);
    }
  }
  petalFx.mesh.instanceMatrix.needsUpdate = true;
}
