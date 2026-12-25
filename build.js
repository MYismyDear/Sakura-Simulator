/* =====================================================================
 *  樱之庭 · SAKURA SIMULATOR — 单文件构建脚本
 *  将 CSS / Three.js 及后期处理库 / 应用代码内联进一个离线 HTML 文件
 *  用法：node build.js
 * ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'sakura-garden.html');

const VENDOR_FILES = [
  'three.min.js',
  'fflate.min.js',
  'meshopt_decoder.js',
  'GLTFLoader.js',
  'CopyShader.js',
  'LuminosityHighPassShader.js',
  'FXAAShader.js',
  'EffectComposer.js',
  'RenderPass.js',
  'ShaderPass.js',
  'UnrealBloomPass.js'
];

const APP_FILES = [
  '00_i18n.js',
  '00a0_i18n_ui.js',
  '00a1_i18n_dict_a.js',
  '00a2_i18n_dict_b.js',
  '00a3_i18n_dict_c.js',
  '00b_i18n_tw.js',
  '01_base.js',
  '01b_real.js',
  '02_sky.js',
  '02b_zones.js',
  '03_terrain.js',
  '04_flora.js',
  '05a_arch_core.js',
  '05b_torii_tea.js',
  '05c_temple.js',
  '05d_places.js',
  '05e_town.js',
  '05x_houses.js',
  '05y_beds.js',
  '05z_furniture.js',
  '05f_picnic.js',
  '05g_sigils.js',
  '05h_buildings.js',
  '05l_towns.js',
  '05m_map.js',
  '05n_festival.js',
  '05p_temple_district.js',
  '05q_gameplay.js',
  '06a_petals.js',
  '06b_fx.js',
  '07_audio.js',
  '08_post.js',
  '09_main.js'
];

function readText(rel) {
  let s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
  return s;
}

// 内联到 <script> 中时避免提前闭合
function safeForScript(code, name) {
  const bad = code.match(/<\/script/gi);
  if (bad && bad.length) {
    console.log('  · ' + name + ': 转义 ' + bad.length + ' 处 </script');
    code = code.replace(/<\/script/gi, '<\\/script');
  }
  return code;
}

function main() {
  const tpl = readText('src/index.template.html');
  const css = readText('src/style.css');

  const vendor = VENDOR_FILES.map(f => {
    const code = readText(path.join('vendor', f));
    return '/* ---- vendor/' + f + ' ---- */\n' + safeForScript(code, 'vendor/' + f);
  }).join('\n;\n');

  const app = APP_FILES.map(f => {
    const code = readText(path.join('src/js', f));
    return '/* ========== src/js/' + f + ' ========== */\n' + safeForScript(code, 'src/js/' + f);
  }).join('\n;\n');

  // 备份合并后的应用脚本便于 node --check 语法检查
  const tmpDir = path.join(ROOT, 'src', '_build');
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'app.bundle.js'), app, 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'vendor.bundle.js'), vendor, 'utf8');

  const markers = ['/*__STYLE__*/', '/*__VENDOR__*/', '/*__APP__*/'];
  for (const m of markers) {
    if (tpl.indexOf(m) === -1) throw new Error('模板缺少占位符: ' + m);
  }
  const html = tpl
    .replace('/*__STYLE__*/', () => css)
    .replace('/*__VENDOR__*/', () => vendor)
    .replace('/*__APP__*/', () => app);

  fs.writeFileSync(OUT, html, 'utf8');
  const kb = n => (n / 1024).toFixed(1) + ' KB';
  console.log('✔ 已生成 ' + path.relative(ROOT, OUT));
  console.log('  CSS ' + kb(Buffer.byteLength(css)) + ' · vendor ' + kb(Buffer.byteLength(vendor)) + ' · app ' + kb(Buffer.byteLength(app)) + ' · 合计 ' + kb(Buffer.byteLength(html)));
}

main();
