/* =====================================================================
 *  05a · 建筑基础：共享材质 / 建模工具包 / 和风曲面屋顶
 * ===================================================================== */

const BMAT = {};
function initArchMaterials() {
  if (BMAT.plain) return;
  // 全部升级为 PBR（colorMap + roughnessMap + bumpMap），颜色仍由顶点色控制
  const P = REAL.pbr;
  const std = (set, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({
      vertexColors: true,
      map: set.map, bumpMap: set.bumpMap, bumpScale: set.bumpScale,
      roughnessMap: set.roughnessMap, roughness: 1.0, metalness: set.metalness || 0.0
    }, extra || {}));
    return m;
  };
  BMAT.wood = std(P.wood);
  BMAT.woodDark = std(P.woodDark);
  BMAT.plaster = std(P.plaster);
  BMAT.stone = std(P.stone);
  BMAT.roof = std(P.roof);
  BMAT.plain = std(P.micro, { side: THREE.DoubleSide });
  // 玻璃：清透微反射（室内窗格用；不写深度，避免遮挡室内陈设）
  BMAT.glass = new THREE.MeshPhysicalMaterial({
    color: srgb('#d9edf2'), roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.22,
    side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.0
  });
  // 布艺：窗帘 / 坐垫 / 被褥（布纹贴图由 05x_houses.js 在 initHouses 时挂上）
  BMAT.cloth = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide
  });
  // 窗纸 / 灯笼：和纸纤维贴图 + 自发光贴图（夜晚泛光更柔和）
  BMAT.glow = new THREE.MeshStandardMaterial({
    vertexColors: true, map: P.shoji.map, bumpMap: P.shoji.bumpMap, bumpScale: P.shoji.bumpScale,
    roughness: 0.82, metalness: 0, emissive: srgb('#ffb765'), emissiveMap: P.shoji.map, emissiveIntensity: 0.2
  });
  BMAT.lantern = new THREE.MeshStandardMaterial({
    vertexColors: true, map: P.shoji.map, roughness: 0.74, metalness: 0, emissive: srgb('#ff9d58'), emissiveMap: P.shoji.map, emissiveIntensity: 0.2
  });
  // 冰晶：物理材质（清漆层 + 低粗糙度 + 环境反射），带冰裂纹凹凸
  BMAT.ice = new THREE.MeshPhysicalMaterial({
    vertexColors: true, map: P.ice.map, bumpMap: P.ice.bumpMap, bumpScale: P.ice.bumpScale,
    roughnessMap: P.ice.roughnessMap, roughness: 1.0, metalness: 0.04,
    clearcoat: 1.0, clearcoatRoughness: 0.06, reflectivity: 0.9,
    transparent: true, opacity: 0.84, emissive: srgb('#5aa8e0'), emissiveIntensity: 0.22, side: THREE.DoubleSide
  });
  // 霓虹：不受光照影响的纯色自发光（现代都市 / 游乐园 / 沙漠高科技城）
  BMAT.neon = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
  glowMaterials.push(BMAT.glow);
  lanternMaterials.push(BMAT.lantern);
  // 登记环境反射强度（黄昏/夜晚自动减弱）
  realRegisterMat(BMAT.wood, 0.42); realRegisterMat(BMAT.woodDark, 0.42); realRegisterMat(BMAT.plaster, 0.4);
  realRegisterMat(BMAT.stone, 0.42); realRegisterMat(BMAT.roof, 0.5); realRegisterMat(BMAT.plain, 0.42);
  realRegisterMat(BMAT.glow, 0.22); realRegisterMat(BMAT.lantern, 0.22); realRegisterMat(BMAT.ice, 1.8);
  realRegisterMat(BMAT.glass, 1.6); realRegisterMat(BMAT.cloth, 0.28);
}

// ---- 建模工具包：按材质分桶合并几何体，一座建筑仅 5~7 个 draw call ----
function createKit() {
  const parts = {
    wood: new MeshBuilder(), woodDark: new MeshBuilder(), plaster: new MeshBuilder(),
    stone: new MeshBuilder(), roof: new MeshBuilder(), plain: new MeshBuilder(), glow: new MeshBuilder(), lantern: new MeshBuilder(),
    ice: new MeshBuilder(), neon: new MeshBuilder(), glass: new MeshBuilder(), cloth: new MeshBuilder()
  };
  const kit = {
    parts,
    add(part, geom, m, color) { parts[part].add(geom, m, color); return kit; },
    addColored(part, geom, m) { parts[part].addColored(geom, m || IDENTITY_M); return kit; },
    box(part, x, y, z, sx, sy, sz, color, rx, ry, rz) {
      parts[part].add(GEO.box, makeM(x, y, z, rx || 0, ry || 0, rz || 0, sx, sy, sz), color); return kit;
    },
    cyl(part, x, y, z, rTop, rBot, h, color, seg, rx, ry, rz) {
      const g = new THREE.CylinderGeometry(rTop, rBot, h, seg || 10);
      parts[part].add(g, makeM(x, y, z, rx || 0, ry || 0, rz || 0), color); g.dispose(); return kit;
    },
    cone(part, x, y, z, r, h, color, seg, rx, ry, rz) {
      const g = new THREE.ConeGeometry(r, h, seg || 10);
      parts[part].add(g, makeM(x, y, z, rx || 0, ry || 0, rz || 0), color); g.dispose(); return kit;
    },
    sphere(part, x, y, z, r, color, sx, sy, sz) {
      parts[part].add(GEO.sphere, makeM(x, y, z, 0, 0, 0, r * (sx === undefined ? 1 : sx), r * (sy === undefined ? 1 : sy), r * (sz === undefined ? 1 : sz)), color); return kit;
    },
    torus(part, x, y, z, r, tube, color, rx, ry, rz, arc) {
      const g = new THREE.TorusGeometry(r, tube, 7, 20, arc === undefined ? TAU : arc);
      parts[part].add(g, makeM(x, y, z, rx || 0, ry || 0, rz || 0), color); g.dispose(); return kit;
    },
    sweep(part, pts, hw, hh, chamfer, color) {
      const g = makeSweepGeometry(pts, hw, hh, chamfer === undefined ? 0.3 : chamfer);
      parts[part].add(g, IDENTITY_M, color); g.dispose(); return kit;
    },
    build(group, opts) {
      const o = opts || {};
      for (const k in parts) {
        if (parts[k].empty) continue;
        const mesh = new THREE.Mesh(parts[k].build(), BMAT[k]);
        mesh.castShadow = o.cast !== false && k !== 'glow' && k !== 'glass' && k !== 'cloth';
        mesh.receiveShadow = k !== 'glass';
        if (k === 'glass') mesh.renderOrder = 4;
        group.add(mesh);
      }
      return group;
    }
  };
  return kit;
}

function placeArchGroup(x, y, z, rot) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rot || 0;
  scene.add(g);
  return g;
}

// 夜景光晕（Sprite，随氛围 lamp 淡入淡出）
function addNightGlow(x, y, z, size, opacity, hex) {
  const mat = new THREE.SpriteMaterial({
    map: TEX.glow, color: srgb(hex || '#ffae63'), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(x, y, z); sp.scale.set(size, size, 1);
  sp.userData.baseOpacity = opacity; sp.renderOrder = 6;
  scene.add(sp); nightSprites.push(sp);
  return sp;
}
function addWarmLight(x, y, z, base, dist, hex) {
  // 只登记光源数据：真正的点光源由 02_sky 的暖光池按镜头位置就近分配（最多 6 盏同时点亮），
  // 避免场景里常驻五十多盏点光源拖慢着色器编译与逐帧渲染
  const rec = { x: x, y: y, z: z, base: base, dist: dist || 16, color: srgb(hex || '#ffad66'), visible: true, light: null };
  warmLights.push(rec);
  return rec;
}

// 文字/布帘平面（带微弱自发光，让招牌在逆光与夜晚也清晰）
function addArchPlane(group, tex, w, h, x, y, z, ry, rx, opts) {
  const o = opts || {};
  const mat = new THREE.MeshLambertMaterial({
    map: tex, side: THREE.DoubleSide, transparent: !!o.transparent
  });
  mat.emissive = new THREE.Color(1, 1, 1);
  mat.emissiveMap = tex;
  mat.emissiveIntensity = o.glow === undefined ? 0.2 : o.glow;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx || 0, ry || 0, 0, 'YXZ');
  group.add(m);
  return m;
}

// =====================================================================
//  和风曲面屋顶：反宇（凹曲坡面）+ 翼角起翘 + 瓦垄起伏 + 白灰檐口
//  四面坡顶（rl=0 时为四角攒尖），局部坐标：屋脊沿 X 轴，y 为檐口高度
// =====================================================================
function addRoof(kit, opts) {
  const o = opts;
  const w = o.w, d = o.d, hw = w / 2, hd = d / 2;
  const rl = clamp(o.ridgeLen === undefined ? w * 0.5 : o.ridgeLen, 0, w - 0.02);
  const H = o.h, curve = o.curve || 1.5, lift = o.lift === undefined ? 0.55 : o.lift;
  const ox = o.x || 0, oy = o.y || 0, oz = o.z || 0;
  const colTop = colorArr(o.color || '#3b4a62');
  const colLow = colorArr(o.colorLow || o.color || '#3b4a62', 0.88);
  const colUnder = colorArr(o.under || '#4a3028');
  const colFascia = colorArr(o.fascia || '#f1e8d6');
  const ribN = o.ribs === undefined ? 8 : o.ribs;
  const ribAmp = o.ribAmp === undefined ? 0.03 : o.ribAmp;
  const th = o.thickness === undefined ? 0.15 : o.thickness;
  const su = Math.max(8, ribN * 6), sv = 7;

  function pt(face, un, v) {
    const u = un * 2 - 1;
    let x, z;
    if (face === 0 || face === 1) {
      const half = lerp(hw, rl / 2, v);
      x = ox + u * half;
      z = oz + (face === 0 ? 1 : -1) * hd * (1 - v);
    } else {
      const half = hd * (1 - v);
      z = oz + u * half;
      x = ox + (face === 2 ? -1 : 1) * lerp(hw, rl / 2, v);
    }
    const corner = Math.pow(Math.abs(u), 2.6) * Math.pow(1 - v, 1.6);
    const rib = Math.pow(Math.abs(Math.sin(un * Math.PI * ribN)), 0.55);
    const y = oy + H * Math.pow(v, curve) + lift * corner + ribAmp * rib * (0.3 + 0.7 * Math.sin(Math.PI * clamp(v, 0, 1))) * (1 - 0.45 * v);
    return [x, y, z];
  }

  const panels = [];
  for (const face of [0, 1, 2, 3]) {
    function surface(offY, colorAt, flip) {
      const pos = [], uv = [], col = [], idx = [];
      const row = su + 1;
      for (let j = 0; j <= sv; j++) {
        const v = j / sv;
        for (let i = 0; i <= su; i++) {
          const un = i / su;
          const p = pt(face, un, v);
          pos.push(p[0], p[1] + offY, p[2]);
          uv.push(un, v);
          const c = colorAt(un, v);
          col.push(c[0], c[1], c[2]);
        }
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const a = j * row + i, b = a + 1, c = a + row, e = c + 1;
        if (!flip) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      panels.push(g);
    }
    // 瓦面
    surface(0, (un, v) => {
      const k = Math.pow(v, 0.72);
      const rib = Math.pow(Math.abs(Math.sin(un * Math.PI * ribN)), 0.55);
      const hl = 1 + 0.16 * rib + 0.06 * (1 - v);
      return [lerp(colLow[0], colTop[0], k) * hl, lerp(colLow[1], colTop[1], k) * hl, lerp(colLow[2], colTop[2], k) * (hl + 0.02)];
    }, false);
    // 檐底木色
    const cu = 0.82 + 0.18 * Math.sin(face * 2.1);
    surface(-th, (un, v) => [colUnder[0] * (0.72 + 0.3 * v) * cu, colUnder[1] * (0.72 + 0.3 * v) * cu, colUnder[2] * (0.72 + 0.3 * v) * cu], true);
    // 檐口白灰封边
    {
      const pos = [], uv = [], col = [], idx = [];
      for (let i = 0; i <= su; i++) {
        const un = i / su;
        const p = pt(face, un, 0);
        pos.push(p[0], p[1], p[2], p[0], p[1] - th, p[2]);
        uv.push(un, 0, un, 1);
        const shade = 0.92 + 0.08 * Math.sin(un * Math.PI * ribN);
        col.push(colFascia[0] * shade, colFascia[1] * shade, colFascia[2] * shade, colFascia[0] * 0.72, colFascia[1] * 0.72, colFascia[2] * 0.72);
      }
      for (let i = 0; i < su; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      panels.push(g);
    }
  }
  for (let pi = 0; pi < panels.length; pi++) {
    const g = panels[pi];
    if (!g.attributes.color) {
      const n = g.attributes.position.count;
      const cols = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { cols[i * 3] = 0.94; cols[i * 3 + 1] = 0.91; cols[i * 3 + 2] = 0.86; }
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    }
    kit.addColored('roof', g, IDENTITY_M);
    g.dispose();
  }

  const ridgeCol = o.ridgeColor || '#2b3649';
  // 垂脊（四角戗脊）
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const v = k / 6;
      const x = ox + sx * lerp(hw, rl / 2, v);
      const z = oz + sz * hd * (1 - v);
      const y = oy + H * Math.pow(v, curve) + lift * Math.pow(1 - v, 1.6) + 0.075;
      pts.push(new THREE.Vector3(x, y, z));
    }
    kit.sweep('plain', pts, 0.085, 0.08, 0.3, ridgeCol);
  }
  // 正脊与鬼瓦
  if (rl > 0.3) {
    const ry0 = oy + H;
    const pts = [
      new THREE.Vector3(ox - rl / 2 - 0.2, ry0 + 0.19, oz),
      new THREE.Vector3(ox, ry0 + 0.13, oz),
      new THREE.Vector3(ox + rl / 2 + 0.2, ry0 + 0.19, oz)
    ];
    kit.sweep('plain', pts, 0.16, 0.14, 0.3, ridgeCol);
    const orn = o.ornament || ridgeCol;
    for (const s of [-1, 1]) {
      const ex = ox + s * (rl / 2 + 0.22), ey = ry0 + 0.3;
      kit.box('plain', ex, ey, oz, 0.28, 0.42, 0.32, orn, 0, 0, s * 0.24);
      kit.box('plain', ex + s * 0.09, ey + 0.25, oz, 0.16, 0.22, 0.26, orn, 0, 0, s * 0.55);
      if (o.goldTips !== false) kit.sphere('plain', ex + s * 0.03, ey + 0.46, oz, 0.075, '#f2c66a', 1, 1.25, 1);
    }
    if (o.ridgeJewel) {
      kit.sphere('plain', ox, ry0 + 0.4, oz, 0.16, '#f2c66a', 1, 1.1, 1);
      kit.cone('plain', ox, ry0 + 0.62, oz, 0.07, 0.24, '#f2c66a', 8);
    }
  }
}

// 瓦片檐下椽子
function addRafters(kit, x0, x1, y, z, count, len, color) {
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, count === 1 ? 0.5 : i / (count - 1));
    kit.box('woodDark', x, y, z, 0.07, 0.085, len, color || '#b39a86', 0.16, 0, 0);
  }
}
