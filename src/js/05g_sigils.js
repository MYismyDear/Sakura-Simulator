/* =====================================================================
 *  05g · 五枚樱之印记（隐藏收集物）
 * ===================================================================== */

const sigilState = { items: [], tex: null, time: 0 };
let sigilEmblemTex = null;

function rotXZ(cx, cz, ry, lx, lz) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return [cx + lx * c + lz * s, cz - lx * s + lz * c];
}

function makeSigilEmblemTexture() {
  return makeCanvasTexture(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = 128, cy = 128;
    // 柔光底
    let gr = g.createRadialGradient(cx, cy, 6, cx, cy, 124);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)');
    gr.addColorStop(0.42, 'rgba(255,244,225,0.24)');
    gr.addColorStop(1, 'rgba(255,230,220,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy);
    // 外圈与放射细线
    g.strokeStyle = 'rgba(255,250,240,0.95)'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(0, 0, 106, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,240,220,0.55)'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 94, 0, TAU); g.stroke();
    g.setLineDash([4, 7]);
    g.strokeStyle = 'rgba(255,250,240,0.8)'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 113, 0, TAU); g.stroke();
    g.setLineDash([]);
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      const r0 = 97, r1 = i % 2 ? 103 : 108;
      g.strokeStyle = `rgba(255,248,235,${i % 2 ? 0.42 : 0.7})`; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
    }
    // 五瓣樱花
    const petal = (fill, stroke, lw, scale) => {
      g.save(); g.scale(scale, scale);
      const pg = g.createLinearGradient(0, -6, 0, -84);
      pg.addColorStop(0, fill[0]); pg.addColorStop(1, fill[1]);
      g.fillStyle = pg; g.strokeStyle = stroke; g.lineWidth = lw;
      g.beginPath();
      g.moveTo(0, -7);
      g.bezierCurveTo(-23, -20, -35, -54, -19, -77);
      g.quadraticCurveTo(-8, -87, 0, -78);
      g.quadraticCurveTo(8, -87, 19, -77);
      g.bezierCurveTo(35, -54, 23, -20, 0, -7);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
    };
    for (let k = 0; k < 5; k++) {
      g.save(); g.rotate(k / 5 * TAU);
      petal(['rgba(255,244,230,0.98)', 'rgba(255,214,226,0.86)'], 'rgba(255,255,255,1)', 2.6, 1.0);
      // 花瓣中脉
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -62); g.stroke();
      for (const dx of [-8, 8]) { g.beginPath(); g.moveTo(0, -24); g.lineTo(dx, -44); g.stroke(); }
      g.restore();
    }
    // 花心
    const cg = g.createRadialGradient(0, 0, 2, 0, 0, 24);
    cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.45, '#ffe9ad'); cg.addColorStop(1, '#e9ad55');
    g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,252,238,0.95)'; g.lineWidth = 2.2; g.stroke();
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * TAU;
      g.fillStyle = 'rgba(255,250,230,0.95)';
      g.beginPath(); g.arc(Math.cos(a) * 13, Math.sin(a) * 13, 2.1, 0, TAU); g.fill();
    }
    // 四角星芒
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (let k = 0; k < 4; k++) {
      g.save(); g.rotate(k / 4 * TAU);
      g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(2.4, -2.6, 0, 0); g.quadraticCurveTo(-2.4, -2.6, 0, -8); g.fill();
      g.restore();
    }
    g.restore();
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

function createSigil(def, idx) {
  if (!sigilEmblemTex) sigilEmblemTex = makeSigilEmblemTexture();
  const group = new THREE.Group();
  group.position.set(def.x, def.y, def.z);
  const spin = new THREE.Group();
  group.add(spin);
  const add = new THREE.MeshBasicMaterial({
    color: srgb(def.color || '#ffe0a6'), transparent: true, opacity: 0.82,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
  });
  // 徽记（始终朝向镜头的精灵）
  const emblem = new THREE.Sprite(new THREE.SpriteMaterial({
    map: sigilEmblemTex, color: srgb(def.color || '#ffe4b0'), transparent: true, opacity: 0.84,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  emblem.scale.set(1.14, 1.14, 1); emblem.renderOrder = 8; group.add(emblem);
  // 光晕
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: TEX.glow, color: srgb(def.halo || '#ffd08c'), transparent: true, opacity: 0.24,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  halo.scale.set(2.8, 2.8, 1); halo.renderOrder = 5; group.add(halo);
  // 竖向光柱（微弱，指引远处玩家）
  const beam = new THREE.Sprite(new THREE.SpriteMaterial({
    map: TEX.glow, color: srgb(def.halo || '#ffd08c'), transparent: true, opacity: 0.16,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  beam.scale.set(0.9, 4.6, 1); beam.position.y = 0.9; beam.renderOrder = 4; group.add(beam);
  // 立体环绕金环
  const rings = [];
  const mkRing = (r, tube, rx, ry, rz, op) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 44), add.clone());
    m.material.opacity = op; m.material.userData.baseOp = op; m.rotation.set(rx, ry, rz); spin.add(m); rings.push(m); return m;
  };
  mkRing(0.62, 0.014, 0, 0, 0, 0.85);
  mkRing(0.74, 0.011, Math.PI / 2, 0, 0, 0.68);
  mkRing(0.52, 0.009, 0.6, 0.4, 0.5, 0.6);
  // 环绕星点
  const dots = new THREE.Group(); spin.add(dots);
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU;
    const dm = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (k % 2) * 0.016, 6, 5), add.clone());
    dm.material.userData.baseOp = 0.82;
    dm.position.set(Math.cos(a) * 0.74, Math.sin(a * 2.3 + idx) * 0.22, Math.sin(a) * 0.74);
    dots.add(dm);
  }
  group.userData.interactable = null;
  scene.add(group);
  const item = {
    idx, def, group, spin, emblem, halo, beam, rings, dots,
    baseY: def.y, phase: idx * 1.37 + 0.6, collected: false, moteT: idx * 0.13
  };
  sigilState.items.push(item);
  return item;
}

function useSigil(it) {
  const s = (it && it.sigil) || it;
  if (!s || s.collected) return;
  if ((it.cool || 0) > 0) return;
  it.cool = 0.5;
  s.collected = true;
  if (s !== it) it.collected = true;
  if (s.group) s.group.visible = false;
  if (typeof collectSigilReward === 'function') collectSigilReward(it);
}

function updateSigils(dt, time) {
  for (const s of sigilState.items) {
    if (s.collected) continue;
    const bob = Math.sin(time * 1.35 + s.phase);
    s.group.position.y = s.baseY + bob * 0.085;
    s.spin.rotation.y = time * 0.55 + s.phase;
    s.rings[0].rotation.z = time * 0.4 + s.phase;
    s.rings[1].rotation.y = time * 0.34 + s.phase;
    s.rings[2].rotation.x = time * 0.27;
    s.dots.rotation.y = -time * 0.8;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.3 + s.phase);
    // 近距淡出：镜头贴近（泛舟穿过朱桥之印 / 玩家站到印记旁）时整组加色光效渐隐，避免糊屏泛白
    let near = 1;
    if (typeof camera !== 'undefined' && camera) {
      const dx = s.group.position.x - camera.position.x, dy = s.group.position.y - camera.position.y, dz = s.group.position.z - camera.position.z;
      near = clamp((Math.sqrt(dx * dx + dy * dy + dz * dz) - 1.15) / 2.15, 0, 1);
    }
    s.halo.material.opacity = (0.2 + pulse * 0.09) * near;
    s.halo.scale.setScalar(2.65 + pulse * 0.45);
    s.emblem.material.opacity = (0.78 + pulse * 0.12) * near;
    s.beam.material.opacity = (0.09 + pulse * 0.06) * near;
    s.spin.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.baseOp !== undefined) o.material.opacity = o.material.userData.baseOp * near; });
    s.moteT -= dt;
    if (s.moteT <= 0 && near > 0.45) {
      s.moteT = 0.24 + (s.idx % 3) * 0.05;
      if (typeof emitSigilMote === 'function') emitSigilMote(s, time);
    }
  }
}

function createSigils() {
  // 五处印记的坐标
  const teaP = rotXZ(TEA.x, TEA.z, TEA.rot, 6.05, 2.85);
  const bellP = rotXZ(14.7, -42.4, -0.52, 0, -2.05);
  const defs = [
    {
      id: 'sigil-flower', name: '花影之印', kanji: '花', color: '#ffe0e4', halo: '#ffc4d2',
      x: -6.45, y: walkHeight(-6.45, 21.85) + 1.22, z: 21.85,
      lore: '古樱树下，第一瓣落花认出了你。'
    },
    {
      id: 'sigil-wind', name: '风铃之印', kanji: '风', color: '#d8ecff', halo: '#a9d4ff',
      x: teaP[0], y: terrainHeight(teaP[0], teaP[1]) + 1.32, z: teaP[1],
      lore: '茶屋檐角的风铃，把春风折成了一封信。'
    },
    {
      id: 'sigil-bridge', name: '朱桥之印', kanji: '桥', color: '#ffe6c4', halo: '#ffb978',
      x: 0.35, y: WATER_Y + 1.16, z: -4.85,
      lore: '朱桥倒影之下，溪水替你藏好了一枚春天。'
    },
    {
      id: 'sigil-bell', name: '钟声之印', kanji: '钟', color: '#fff0c6', halo: '#ffd070',
      x: bellP[0], y: walkHeight(bellP[0], bellP[1]) + 1.28, z: bellP[1],
      lore: '梵钟余音绕梁，落进钟楼背后的花影里。'
    },
    {
      id: 'sigil-cloud', name: '云顶之印', kanji: '云', color: '#e4ecff', halo: '#bccbff',
      x: 13.45, y: TEMPLE.padH + 1.3, z: -50.4,
      lore: '古寺后庭，云影与落花一同停在你掌心。'
    }
  ];
  defs.forEach((d, i) => {
    const item = createSigil(d, i);
    const it = registerInteractable({
      id: d.id, label: '拾取 · ' + d.name, x: d.x, y: d.y, z: d.z, r: 1.95, kind: 'sigil',
      sigil: item, use: () => useSigil(it)
    });
    it.sigil = item;
    item.group.userData.interactable = it;
    hitTargets.push(item.group);
  });
}
