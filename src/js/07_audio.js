/* =====================================================================
 *  07 · 程序化环境声：风、溪流、鸟鸣、虫吟、风铃、梵钟与印记琶音
 *  全部由 WebAudio 实时合成，不加载任何音频文件
 * ===================================================================== */

const audioState = {
  ctx: null, master: null, dry: null, reverb: null, wet: null, comp: null,
  enabled: true, ready: false, building: false,
  windGain: null, windFilter: null, leafGain: null, leafFilter: null,
  streamGain: null, streamFilter: null, streamGain2: null, streamFilter2: null,
  noiseBuf: null, lastUpdate: 0, nextBird: 0, nextCricket: 0, nextChime: 0,
  lastCollect: 0, lastSplash: 0, lastStep: 0
};

function _audioCtx() { return audioState.ctx; }

function _makeNoiseBuffer(ctx, seconds, warm) {
  const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let slow = 0, med = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (warm) {
        slow += (w - slow) * 0.018; med += (w - med) * 0.11;
        d[i] = slow * 2.6 + med * 0.75 + w * 0.18;
      } else d[i] = w;
    }
  }
  return buf;
}

function _makeReverbIR(ctx) {
  const sr = ctx.sampleRate, len = Math.floor(sr * 3.0);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const n = Math.random() * 2 - 1;
      lp += (n - lp) * 0.28;
      const decay = Math.pow(1 - t, 2.6) * Math.exp(-t * 2.2);
      d[i] = (lp * 0.8 + n * 0.2) * decay;
    }
    // 几个早期反射
    for (const ms of [23, 47, 71, 113]) {
      const p = Math.floor(ms * sr / 1000) + ch * 17;
      if (p < len) d[p] += (0.5 + Math.random() * 0.3) * (ch ? 0.8 : 1);
    }
  }
  return buf;
}

function audioInit() {
  if (audioState.ready || audioState.building) return audioState.ready;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  audioState.building = true;
  try {
    const ctx = new AC();
    audioState.ctx = ctx;
    // 主链：master → compressor → destination
    const master = ctx.createGain(); master.gain.value = audioState.enabled ? 0.82 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 22; comp.ratio.value = 4.5; comp.attack.value = 0.008; comp.release.value = 0.22;
    master.connect(comp); comp.connect(ctx.destination);
    const dry = ctx.createGain(); dry.gain.value = 0.92; dry.connect(master);
    const conv = ctx.createConvolver(); conv.buffer = _makeReverbIR(ctx);
    const wet = ctx.createGain(); wet.gain.value = 0.46; conv.connect(wet); wet.connect(master);
    audioState.master = master; audioState.comp = comp; audioState.dry = dry; audioState.reverb = conv; audioState.wet = wet;
    // 噪声素材
    const windBuf = _makeNoiseBuffer(ctx, 4.2, true);
    const whiteBuf = _makeNoiseBuffer(ctx, 2.4, false);
    audioState.noiseBuf = { wind: windBuf, white: whiteBuf };
    // ---- 风：低频呼啸 + 叶隙沙沙 ----
    const ws = ctx.createBufferSource(); ws.buffer = windBuf; ws.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.55;
    const wg = ctx.createGain(); wg.gain.value = 0.0;
    ws.connect(wf); wf.connect(wg); wg.connect(dry); wg.connect(conv); ws.start();
    const ls = ctx.createBufferSource(); ls.buffer = whiteBuf; ls.loop = true;
    const lf = ctx.createBiquadFilter(); lf.type = 'bandpass'; lf.frequency.value = 2600; lf.Q.value = 0.75;
    const lg = ctx.createGain(); lg.gain.value = 0.0;
    ls.connect(lf); lf.connect(lg); lg.connect(dry); ls.start();
    audioState.windGain = wg; audioState.windFilter = wf; audioState.leafGain = lg; audioState.leafFilter = lf;
    // ---- 溪流：两段带通噪声叠加 ----
    const s1 = ctx.createBufferSource(); s1.buffer = windBuf; s1.loop = true; s1.playbackRate.value = 1.11;
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 820; f1.Q.value = 0.62;
    const g1 = ctx.createGain(); g1.gain.value = 0;
    s1.connect(f1); f1.connect(g1); g1.connect(dry); s1.start();
    const s2 = ctx.createBufferSource(); s2.buffer = whiteBuf; s2.loop = true; s2.playbackRate.value = 0.87;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2150; f2.Q.value = 1.6;
    const g2 = ctx.createGain(); g2.gain.value = 0;
    s2.connect(f2); f2.connect(g2); g2.connect(dry); g2.connect(conv); s2.start();
    audioState.streamGain = g1; audioState.streamFilter = f1; audioState.streamGain2 = g2; audioState.streamFilter2 = f2;
    audioState.ready = true;
    audioState.nextBird = ctx.currentTime + 1.2;
    audioState.nextCricket = ctx.currentTime + 2.0;
    audioState.nextChime = ctx.currentTime + 2.4;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (e) {
    console.warn('Audio init failed', e);
    audioState.ready = false;
    audioState.ctx = null;
  }
  audioState.building = false;
  return audioState.ready;
}

function audioSetEnabled(flag) {
  audioState.enabled = !!flag;
  const ctx = audioState.ctx;
  if (!ctx || !audioState.master) return;
  const now = ctx.currentTime;
  audioState.master.gain.cancelScheduledValues(now);
  audioState.master.gain.setTargetAtTime(audioState.enabled ? 0.82 : 0.0, now, 0.04);
  if (audioState.enabled) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    audioState.nextBird = now + 1.4; audioState.nextCricket = now + 2.2; audioState.nextChime = now + 2.6;
  }
}

// 统一路由：声源 → 声像 → 干声 + 混响送出
function _aRoute(node, pan, wet) {
  const ctx = audioState.ctx;
  let last = node;
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1);
    last.connect(p); last = p;
  }
  last.connect(audioState.dry);
  if (wet > 0) {
    const sg = ctx.createGain(); sg.gain.value = wet;
    last.connect(sg); sg.connect(audioState.reverb);
  }
}
function _aOn() { return audioState.ctx && audioState.ready && audioState.enabled && audioState.ctx.state !== 'closed'; }

function _tone(freq, t0, dur, peak, type, opts) {
  const ctx = audioState.ctx, o = opts || {};
  const osc = ctx.createOscillator(); osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + (o.glide || dur));
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + (o.attack || 0.012));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  _aRoute(g, o.pan === undefined ? (Math.random() - 0.5) * 0.5 : o.pan, o.wet === undefined ? 0.4 : o.wet);
  osc.start(t0); osc.stop(t0 + dur + 0.04);
  return osc;
}

function _noiseBurst(t0, dur, peak, filterType, freq, q, pan, wet, bufKind) {
  const ctx = audioState.ctx;
  const buf = audioState.noiseBuf[bufKind || 'white'];
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = filterType || 'bandpass'; f.frequency.value = freq || 1000; f.Q.value = q || 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g);
  _aRoute(g, pan || 0, wet === undefined ? 0.2 : wet);
  const off = Math.random() * Math.max(0.01, buf.duration - dur - 0.1);
  src.start(t0, off); src.stop(t0 + dur + 0.05);
}

// ---- 玻璃风铃 ----
function audioChime(idx, strength) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  const st = clamp(strength === undefined ? 0.8 : strength, 0.1, 1.6);
  const bases = [1510, 1720, 1340];
  const base = bases[(idx || 0) % 3];
  const partials = [[1, 1.0, 1.0], [1.006, 0.55, 1.15], [2.72, 0.42, 0.62], [5.16, 0.24, 0.38], [8.3, 0.11, 0.24]];
  const pan = (Math.random() - 0.5) * 0.6;
  for (const p of partials) {
    const dur = (0.55 + 1.15 / Math.sqrt(p[0])) * (0.8 + st * 0.25);
    _tone(base * p[0], t0 + Math.random() * 0.004, dur, 0.085 * st * p[1], 'sine', { attack: 0.004, pan: pan, wet: 0.5 });
  }
  // 金属小锤轻碰的细碎泛音
  _noiseBurst(t0, 0.06, 0.03 * st, 'highpass', 5200, 0.7, pan, 0.35);
  // 纸签轻颤
  _tone(base * 0.5, t0 + 0.03, 0.32, 0.02 * st, 'triangle', { pan: -pan, wet: 0.3 });
}

// ---- 鸟鸣 / 虫吟 ----
function _birdChirp(vol, panBase) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, now = ctx.currentTime + 0.02;
  const notes = 1 + ((Math.random() * 3) | 0);
  const base = 2050 + Math.random() * 1700;
  const pan = panBase === undefined ? (Math.random() - 0.5) * 1.3 : panBase;
  for (let n = 0; n < notes; n++) {
    const t = now + n * (0.085 + Math.random() * 0.06);
    const f0 = base * (0.86 + Math.random() * 0.28), f1 = f0 * (1.16 + Math.random() * 0.5), f2 = f0 * (0.82 + Math.random() * 0.28);
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + 0.048); osc.frequency.exponentialRampToValueAtTime(f2, t + 0.115);
    const g = ctx.createGain();
    const v = vol * (0.7 + Math.random() * 0.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.016); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g); _aRoute(g, pan + (Math.random() - 0.5) * 0.2, 0.42);
    osc.start(t); osc.stop(t + 0.18);
  }
}

function _cricketChirp(vol) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, now = ctx.currentTime + 0.02;
  const pan = (Math.random() - 0.5) * 1.6;
  const f = 3900 + Math.random() * 700;
  const pulses = 3 + ((Math.random() * 2) | 0);
  for (let n = 0; n < pulses; n++) {
    const t = now + n * 0.075;
    const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.045); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(g); _aRoute(g, pan, 0.2);
    osc.start(t); osc.stop(t + 0.07);
  }
}

// ---- 鸟居合掌：柔和锡杖铃 ----
function audioBellSoft() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  const base = 560;
  const partials = [[1, 1.0, 1.5], [2.02, 0.5, 1.2], [2.98, 0.3, 0.9], [4.21, 0.2, 0.7], [5.5, 0.12, 0.5]];
  for (const p of partials) {
    _tone(base * p[0], t0, p[2], 0.065 * p[1], 'sine', { attack: 0.008, pan: (Math.random() - 0.5) * 0.25, wet: 0.55 });
  }
  _noiseBurst(t0 - 0.005, 0.05, 0.025, 'bandpass', 700, 1.4, 0, 0.25);
}

// ---- 古寺梵钟 ----
function audioBell() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.02;
  const base = 102;
  const partials = [[1, 1.0, 6.8], [1.007, 0.72, 7.2], [2.03, 0.46, 4.6], [2.052, 0.32, 4.9], [2.93, 0.26, 3.4], [4.08, 0.15, 2.6], [5.42, 0.09, 1.9], [6.85, 0.05, 1.4]];
  for (const p of partials) {
    const g = 0.13 * p[1];
    _tone(base * p[0], t0, p[2], g, 'sine', { attack: 0.012, pan: (Math.random() - 0.5) * 0.15, wet: 0.58 });
  }
  // 撞木闷响
  _noiseBurst(t0, 0.22, 0.16, 'lowpass', 210, 1.0, 0, 0.35, 'wind');
  _tone(62, t0, 0.55, 0.12, 'sine', { to: 44, glide: 0.35, attack: 0.01, pan: 0, wet: 0.15 });
  // 余韵泛音
  _tone(base * 9.1, t0 + 0.02, 1.2, 0.018, 'sine', { wet: 0.6 });
}

// ---- 拾取花瓣（极轻的清脆音符，带节流） ----
const _PENTA = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
function audioCollect(step) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, now = ctx.currentTime;
  if (now - audioState.lastCollect < 0.085) return;
  audioState.lastCollect = now;
  const idx = ((step || 0) % _PENTA.length + _PENTA.length) % _PENTA.length;
  const f = _PENTA[idx];
  const pan = (Math.random() - 0.5) * 0.7;
  _tone(f, now + 0.005, 0.42, 0.038, 'sine', { attack: 0.004, pan: pan, wet: 0.42 });
  _tone(f * 2.01, now + 0.005, 0.2, 0.014, 'sine', { attack: 0.003, pan: pan, wet: 0.35 });
}

function audioRankUp() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.02;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((f, i) => {
    const t = t0 + i * 0.095;
    _tone(f, t, 1.7, 0.075, 'sine', { attack: 0.01, pan: (i - 2) * 0.18, wet: 0.55 });
    _tone(f * 2.0, t, 0.7, 0.022, 'triangle', { attack: 0.008, pan: (i - 2) * 0.18, wet: 0.5 });
  });
  _noiseBurst(t0, 0.65, 0.028, 'bandpass', 3200, 0.6, 0, 0.5);
}

// ---- 集齐印记的琶音圣咏 ----
function audioSigil(idx) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.03;
  const roots = [440, 493.88, 523.25, 587.33, 659.25];
  const root = roots[(idx || 0) % roots.length];
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  for (let i = 0; i < 8; i++) {
    const f = root * Math.pow(2, scale[i] / 12);
    const t = t0 + i * 0.08;
    _tone(f, t, 2.5, 0.07, 'sine', { attack: 0.012, pan: (i / 7 - 0.5) * 0.9, wet: 0.6 });
    _tone(f * 2.005, t, 1.2, 0.022, 'triangle', { attack: 0.01, pan: (0.5 - i / 7) * 0.8, wet: 0.55 });
  }
  // 暖色底 chord
  _tone(root * 0.5, t0, 2.8, 0.05, 'sine', { attack: 0.35, pan: 0, wet: 0.35 });
  _tone(root * 0.75, t0 + 0.05, 2.6, 0.035, 'sine', { attack: 0.4, pan: 0, wet: 0.35 });
  _tone(root, t0 + 0.1, 2.4, 0.03, 'sine', { attack: 0.4, pan: 0, wet: 0.4 });
  // 上升的气流
  _noiseBurst(t0, 0.9, 0.04, 'bandpass', 2400, 0.5, 0, 0.5);
  _tone(root * 4, t0 + 0.62, 1.4, 0.03, 'sine', { attack: 0.03, pan: 0, wet: 0.65 });
  _tone(root * 5, t0 + 0.74, 1.6, 0.022, 'sine', { attack: 0.03, pan: 0, wet: 0.65 });
}

function audioSplash(strength) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, now = ctx.currentTime;
  if (now - audioState.lastSplash < 0.16) return;
  audioState.lastSplash = now;
  const st = clamp(strength === undefined ? 1 : strength, 0.25, 1.6);
  _noiseBurst(now + 0.005, 0.24 + st * 0.08, 0.06 * st, 'bandpass', 760 + Math.random() * 380, 0.7, (Math.random() - 0.5) * 0.4, 0.25);
  _noiseBurst(now + 0.02, 0.14, 0.028 * st, 'highpass', 2600, 0.6, (Math.random() - 0.5) * 0.5, 0.2);
}

function audioStep(kind) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, now = ctx.currentTime;
  if (now - audioState.lastStep < 0.13) return;
  audioState.lastStep = now;
  let freq = 520, q = 0.9, peak = 0.02, dur = 0.075, type = 'bandpass';
  if (kind === 'wood') { freq = 360; q = 1.1; peak = 0.032; dur = 0.09; }
  else if (kind === 'grass') { freq = 260; q = 0.6; peak = 0.014; dur = 0.06; type = 'lowpass'; }
  else if (kind === 'water') { freq = 900; q = 0.7; peak = 0.035; dur = 0.12; }
  _noiseBurst(now + 0.004, dur, peak, type, freq, q, (Math.random() - 0.5) * 0.3, 0.15, kind === 'grass' ? 'wind' : 'white');
}

function audioClick(up) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.005;
  _tone(up ? 740 : 560, t0, 0.11, 0.045, 'sine', { to: up ? 1080 : 420, glide: 0.08, attack: 0.004, pan: 0, wet: 0.25 });
}

function audioShutter() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  _noiseBurst(t0, 0.035, 0.11, 'highpass', 2200, 0.7, 0, 0.1);
  _noiseBurst(t0 + 0.055, 0.05, 0.09, 'bandpass', 1200, 0.9, 0, 0.1);
  _tone(190, t0 + 0.055, 0.08, 0.035, 'triangle', { to: 120, glide: 0.06, attack: 0.004, pan: 0, wet: 0.1 });
}

// ---- 抽屉 / 壁橱推拉 ----
function audioDrawer(open) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  _noiseBurst(t0, open ? 0.3 : 0.22, 0.05, 'bandpass', open ? 560 : 430, 1.0, 0.05, 0.12, 'wind');
  _tone(open ? 160 : 118, t0, 0.2, 0.035, 'triangle', { to: open ? 92 : 74, glide: 0.17, attack: 0.012, pan: 0, wet: 0.1 });
  if (!open) _noiseBurst(t0 + 0.19, 0.07, 0.075, 'lowpass', 230, 1.0, 0, 0.1, 'wind');
}

// ---- 斟茶：细流落入茶碗 ----
function audioPourTea(dur) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.06;
  const d = dur || 0.9;
  const src = ctx.createBufferSource(); src.buffer = audioState.noiseBuf.white; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = 2.2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.034, t0 + 0.12);
  g.gain.setValueAtTime(0.034, t0 + Math.max(0.14, d - 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  src.connect(f); f.connect(g); _aRoute(g, 0.06, 0.2);
  src.start(t0); src.stop(t0 + d + 0.06);
  for (let i = 0; i < 6; i++) {
    _tone(520 + Math.random() * 420, t0 + 0.12 + Math.random() * Math.max(0.1, d - 0.25), 0.09, 0.012, 'sine', { pan: (Math.random() - 0.5) * 0.3, wet: 0.3 });
  }
}

// ---- 温泉受付的呼铃：两声清亮的铜铃 ----
function audioOnsenBell() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  for (const d of [0, 0.17]) {
    _tone(1318.5, t0 + d, 1.3, 0.05, 'sine', { attack: 0.004, pan: 0.05, wet: 0.5 });
    _tone(1975.5, t0 + d, 0.8, 0.02, 'sine', { attack: 0.004, pan: -0.05, wet: 0.45 });
    _tone(2637, t0 + d, 0.45, 0.01, 'sine', { attack: 0.003, pan: 0, wet: 0.4 });
  }
}
// ---- 冰镇牛奶：拔塞「啵」一声，咕咚两口 ----
function audioOnsenMilk() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  _noiseBurst(t0, 0.03, 0.09, 'highpass', 2400, 0.7, 0, 0.15);
  _tone(420, t0, 0.09, 0.05, 'sine', { to: 900, glide: 0.06, attack: 0.003, pan: 0, wet: 0.2 });
  for (let i = 0; i < 3; i++) {
    const t = t0 + 0.22 + i * 0.2;
    _tone(260 - i * 24, t, 0.14, 0.04, 'sine', { to: 170 - i * 18, glide: 0.12, attack: 0.02, pan: 0.05, wet: 0.2 });
    _noiseBurst(t, 0.1, 0.02, 'lowpass', 520, 0.8, 0, 0.15);
  }
}

// ---- 入睡摇篮曲 / 清晨醒来的一串轻音 ----
function audioSleepLull() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.05;
  [783.99, 659.25, 587.33, 523.25].forEach((f, i) => {
    const t = t0 + i * 0.42;
    _tone(f, t, 2.2, 0.045, 'sine', { attack: 0.05, pan: (i - 1.5) * 0.16, wet: 0.55 });
    _tone(f * 0.5, t, 2.0, 0.022, 'triangle', { attack: 0.08, pan: 0, wet: 0.4 });
  });
}
function audioWakeChime() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const t = t0 + i * 0.16;
    _tone(f, t, 2.4, 0.05, 'sine', { attack: 0.02, pan: (i - 1.5) * 0.2, wet: 0.55 });
    _tone(f * 2, t, 0.9, 0.016, 'triangle', { attack: 0.012, pan: (1.5 - i) * 0.18, wet: 0.5 });
  });
}
// ---- 清晨鸟鸣（醒来时的一阵啁啾） ----
function audioMorningBirds() {
  if (!audioState.ctx || !audioState.ready) return;
  const bursts = [0.05, 0.5, 0.95, 1.5, 2.05, 2.7, 3.3, 3.9];
  for (const d of bursts) {
    const pan = (Math.random() - 0.5) * 1.1;
    setTimeout(() => {
      if (!_aOn()) return;
      _birdChirp(0.055 + Math.random() * 0.03, pan);
      if (Math.random() < 0.5) setTimeout(() => { if (_aOn()) _birdChirp(0.035, pan + 0.2); }, 160);
    }, d * 1000);
  }
}

// =====================================================================
//  室内乐器：留声机圆舞曲 / 三味线小调（程序化合成，循环播放直到停下或走远）
// =====================================================================
const _MUSIC = {
  gramophone: { playing: false, nextT: 0, step: 0 },
  shamisen: { playing: false, nextT: 0, step: 0 },
  matsuri: { playing: false, nextT: 0, step: 0 }
};
const _GRAMO_BEAT = 0.46;
const _GRAMO_BASS = [174.61, 130.81, 196.0, 174.61, 233.08, 130.81, 174.61, 130.81];
const _GRAMO_CHORD = [
  [220.0, 261.63], [164.81, 196.0], [246.94, 293.66], [220.0, 261.63],
  [233.08, 293.66], [164.81, 196.0], [220.0, 261.63], [164.81, 196.0]
];
// [小节, 拍, 频率, 时值(拍)]
const _GRAMO_MELODY = [
  [0, 0, 698.46, 1.5], [0, 1.5, 880.0, 0.5], [0, 2, 783.99, 0.9],
  [1, 0, 659.25, 1.5], [1, 1.5, 523.25, 0.5], [1, 2, 587.33, 0.9],
  [2, 0, 698.46, 0.9], [2, 1, 783.99, 0.9], [2, 2, 880.0, 0.9],
  [3, 0, 1046.5, 1.9], [3, 2, 880.0, 0.9],
  [4, 0, 932.33, 1.5], [4, 1.5, 880.0, 0.5], [4, 2, 783.99, 0.9],
  [5, 0, 698.46, 0.9], [5, 1, 659.25, 0.9], [5, 2, 587.33, 0.9],
  [6, 0, 698.46, 1.5], [6, 1.5, 523.25, 0.5], [6, 2, 659.25, 0.9],
  [7, 0, 523.25, 2.2]
];
function _scheduleGramoBeat(t, step) {
  const s = step % 24;
  const bar = Math.floor(s / 3), beat = s % 3;
  if (beat === 0) _tone(_GRAMO_BASS[bar], t, 1.25, 0.05, 'sine', { attack: 0.018, pan: 0.04, wet: 0.32 });
  if (beat > 0) {
    const ch = _GRAMO_CHORD[bar];
    _tone(ch[0], t, 0.5, 0.02, 'triangle', { attack: 0.016, pan: -0.18, wet: 0.3 });
    _tone(ch[1], t + 0.012, 0.46, 0.016, 'triangle', { attack: 0.016, pan: 0.16, wet: 0.3 });
  }
  for (let i = 0; i < _GRAMO_MELODY.length; i++) {
    const m = _GRAMO_MELODY[i];
    if (m[0] !== bar || Math.floor(m[1]) !== beat) continue;
    const off = (m[1] - beat) * _GRAMO_BEAT;
    _tone(m[2], t + off, Math.max(0.3, m[3] * _GRAMO_BEAT * 1.9), 0.052, 'sine', { attack: 0.008, pan: 0.12, wet: 0.42 });
    _tone(m[2] * 2.0, t + off, 0.3, 0.014, 'triangle', { attack: 0.006, pan: -0.1, wet: 0.38 });
  }
  // 老唱片细碎的沙沙声
  if (Math.random() < 0.55) _noiseBurst(t + Math.random() * 0.3, 0.02, 0.006, 'highpass', 3600 + Math.random() * 800, 0.8, (Math.random() - 0.5) * 0.5, 0.06);
}
const _SHAMI_BEAT = 0.44;
// 都节音阶小调（D 调）；0 为休止
const _SHAMI_NOTES = [
  293.66, 0, 311.13, 392.0, 440.0, 0, 466.16, 440.0,
  392.0, 0, 311.13, 293.66, 0, 392.0, 440.0, 0,
  293.66, 311.13, 392.0, 466.16, 440.0, 0, 392.0, 311.13,
  293.66, 0, 0, 0, 0, 0, 0, 0
];
function _pluck(f, t0, dur, peak, pan) {
  const ctx = audioState.ctx;
  const osc = ctx.createOscillator(); osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(f * 1.02, t0);
  osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.05);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3400, t0); lp.frequency.exponentialRampToValueAtTime(680, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(lp); lp.connect(g); _aRoute(g, pan, 0.34);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
  _noiseBurst(t0, 0.028, peak * 0.55, 'bandpass', 1900, 1.1, pan, 0.14);   // 拨子擦弦
  _tone(f * 0.5, t0, dur * 0.5, peak * 0.32, 'triangle', { attack: 0.004, pan: pan, wet: 0.22 }); // 琴身共鸣
}
function _scheduleShamiBeat(t, step) {
  const s = step % _SHAMI_NOTES.length;
  const f = _SHAMI_NOTES[s];
  if (!f) return;
  const pan = 0.08 + Math.sin(step * 0.7) * 0.12;
  _pluck(f, t, 0.62, 0.07, pan);
  if (s % 4 === 3) _pluck(f * 1.5, t + _SHAMI_BEAT * 0.5, 0.32, 0.035, pan + 0.08);
}
// ---- 祭典囃子：太鼓 + 缔太鼓 + 篠笛 + 摺钲（阳旋法 D 调五声音阶） ----
const _MATSURI_BEAT = 0.285;
const _MATSURI_MELODY = [
  587.33, 0, 739.99, 880.0, 0, 739.99, 659.25, 0,
  587.33, 0, 659.25, 739.99, 880.0, 0, 987.77, 880.0,
  739.99, 0, 659.25, 587.33, 659.25, 739.99, 880.0, 0,
  987.77, 880.0, 739.99, 0, 659.25, 0, 587.33, 0
];
function _matsuriFlute(f, t, dur, peak, pan) {
  // 篠笛：基音 + 竹节泛音 + 起音气息
  _tone(f, t, dur, peak, 'sine', { attack: 0.028, pan: pan, wet: 0.42 });
  _tone(f * 2.0, t, dur * 0.72, peak * 0.3, 'triangle', { attack: 0.02, pan: pan - 0.06, wet: 0.38 });
  _tone(f * 3.01, t, dur * 0.4, peak * 0.1, 'sine', { attack: 0.016, pan: pan + 0.05, wet: 0.34 });
  _noiseBurst(t, 0.055, peak * 0.32, 'bandpass', f * 2.2, 2.4, pan, 0.2);
}
function _scheduleMatsuriBeat(t, step) {
  const s = ((step % 32) + 32) % 32;
  const r = s % 4;
  // 大太鼓「ドン」：每拍正拍 + 小节末的加花
  if (r === 0 || s === 11 || s === 19 || s === 27) {
    const strong = r === 0;
    _tone(strong ? 82 : 96, t, strong ? 0.42 : 0.26, strong ? 0.125 : 0.075, 'sine', { to: strong ? 44 : 54, glide: strong ? 0.24 : 0.16, attack: 0.006, pan: -0.04, wet: 0.26 });
    _tone(strong ? 124 : 148, t, 0.12, strong ? 0.05 : 0.03, 'triangle', { to: 70, glide: 0.08, attack: 0.004, pan: -0.04, wet: 0.18 });
    _noiseBurst(t, 0.09, strong ? 0.085 : 0.05, 'lowpass', 210, 0.8, -0.04, 0.22, 'wind');
  }
  // 缔太鼓「カッ」：弱拍与十六分加花
  if (r === 1 || r === 3 || s === 6 || s === 14 || s === 22 || s === 30) {
    const accent = r === 3;
    _tone(accent ? 300 : 260, t, 0.075, accent ? 0.034 : 0.02, 'triangle', { to: accent ? 220 : 190, glide: 0.055, attack: 0.003, pan: 0.16, wet: 0.2 });
    _noiseBurst(t, 0.04, accent ? 0.036 : 0.022, 'bandpass', 1750 + (s % 3) * 140, 1.5, 0.16, 0.18);
  }
  // 摺钲「チャン」：二、四拍的小铜钲
  if (s % 8 === 4) {
    _tone(1568, t, 0.24, 0.014, 'triangle', { attack: 0.004, pan: 0.3, wet: 0.4 });
    _tone(2093, t + 0.004, 0.16, 0.007, 'sine', { attack: 0.003, pan: 0.3, wet: 0.36 });
  }
  // 篠笛旋律
  const f = _MATSURI_MELODY[s];
  if (f) {
    const next = _MATSURI_MELODY[(s + 1) % 32];
    const hold = next ? 1 : 2;
    const dur = hold === 1 ? 0.25 : 0.62;
    const pan = 0.2 + Math.sin(s * 0.55) * 0.08;
    _matsuriFlute(f, t, dur, 0.038, pan);
    if (s === 12 || s === 28) _matsuriFlute(f * 1.5, t + _MATSURI_BEAT * 0.5, 0.2, 0.018, pan + 0.06);
  }
}
function _updateMusic(ctx, now) {
  for (const key in _MUSIC) {
    const m = _MUSIC[key];
    if (!m.playing) continue;
    if (m.nextT < now - 0.5) m.nextT = now + 0.06;
    let guard = 0;
    while (m.nextT < now + 0.22 && guard++ < 10) {
      if (key === 'gramophone') _scheduleGramoBeat(m.nextT, m.step);
      else if (key === 'matsuri') _scheduleMatsuriBeat(m.nextT, m.step);
      else _scheduleShamiBeat(m.nextT, m.step);
      m.nextT += key === 'gramophone' ? _GRAMO_BEAT : (key === 'matsuri' ? _MATSURI_BEAT : _SHAMI_BEAT);
      m.step++;
    }
  }
}
function audioInstrumentSet(type, on) {
  const m = _MUSIC[type]; if (!m) return;
  m.playing = !!on;
  const ctx = audioState.ctx;
  m.nextT = (ctx ? ctx.currentTime : 0) + 0.08;
  m.step = 0;
}

// ---- 祭典：烟花升空 / 炸开 / 摊前铜钱 / 开摊收摊的铜铃 ----
function audioFireworkLaunch(pan) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  const p = clamp(pan || 0, -1, 1);
  // 升空的「咻——」：带通噪声上扫 + 细笛音
  const buf = audioState.noiseBuf.white;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
  f.frequency.setValueAtTime(520, t0); f.frequency.exponentialRampToValueAtTime(2800, t0 + 1.05);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.16);
  g.gain.setValueAtTime(0.045, t0 + 0.78); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.16);
  src.connect(f); f.connect(g); _aRoute(g, p * 0.7, 0.42);
  src.start(t0, Math.random() * 0.6); src.stop(t0 + 1.22);
  _tone(440, t0 + 0.05, 1.0, 0.018, 'sine', { to: 1680, glide: 0.92, attack: 0.09, pan: p * 0.7, wet: 0.4 });
}
function audioFireworkBurst(power, pan) {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.008;
  const pw = clamp(power || 1, 0.45, 1.7);
  const p = clamp(pan || 0, -1, 1);
  // 低沉的主爆
  _tone(92, t0, 1.15, 0.26 * pw, 'sine', { to: 34, glide: 0.5, attack: 0.005, pan: p, wet: 0.55 });
  _tone(58, t0 + 0.01, 1.7, 0.15 * pw, 'sine', { to: 30, glide: 0.95, attack: 0.02, pan: p, wet: 0.45 });
  _noiseBurst(t0, 0.52, 0.21 * pw, 'lowpass', 330, 0.7, p, 0.55, 'wind');
  // 山谷回响
  _tone(70, t0 + 0.3, 1.1, 0.055 * pw, 'sine', { to: 36, glide: 0.7, attack: 0.05, pan: -p * 0.6, wet: 0.6 });
  // 炸开的「哗——」与漫天火花噼啪
  _noiseBurst(t0 + 0.01, 0.95, 0.07 * pw, 'bandpass', 1050, 0.45, p, 0.6);
  _noiseBurst(t0 + 0.02, 0.35, 0.05 * pw, 'highpass', 3200, 0.6, p, 0.5);
  const crackles = 10 + Math.round(8 * pw);
  for (let i = 0; i < crackles; i++) {
    const dt = 0.14 + Math.random() * 0.95;
    _noiseBurst(t0 + dt, 0.022 + Math.random() * 0.03, (0.012 + Math.random() * 0.024) * pw, 'highpass', 2800 + Math.random() * 2600, 0.8, p + (Math.random() - 0.5) * 0.5, 0.45);
  }
}
function audioPurchase() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  // 铜钱两枚相碰 + 一声轻快的「叮」
  _tone(2093, t0, 0.16, 0.03, 'triangle', { attack: 0.003, pan: -0.08, wet: 0.3 });
  _tone(2793, t0 + 0.065, 0.2, 0.026, 'triangle', { attack: 0.003, pan: 0.1, wet: 0.3 });
  _tone(3520, t0 + 0.11, 0.3, 0.016, 'sine', { attack: 0.003, pan: 0.04, wet: 0.42 });
  _tone(880, t0 + 0.02, 0.5, 0.028, 'sine', { attack: 0.008, pan: 0, wet: 0.42 });
  _noiseBurst(t0, 0.035, 0.03, 'highpass', 4200, 0.7, 0, 0.2);
}
function audioFestivalBell() {
  if (!_aOn()) return;
  const ctx = audioState.ctx, t0 = ctx.currentTime + 0.01;
  // 开摊 / 收摊：两下清亮的铜铃
  for (const d of [0, 0.19]) {
    const base = 987.77;
    const partials = [[1, 1.0, 1.3], [2.01, 0.5, 0.8], [3.02, 0.28, 0.55], [4.18, 0.14, 0.36], [5.43, 0.07, 0.24]];
    for (const q of partials) _tone(base * q[0], t0 + d, q[2], 0.055 * q[1], 'sine', { attack: 0.004, pan: 0.05 * (d ? -1 : 1), wet: 0.55 });
    _noiseBurst(t0 + d, 0.045, 0.022, 'highpass', 5200, 0.8, 0, 0.3);
  }
}

// ---- 每帧环境混音（约 16Hz 更新调度） ----
function updateAudio(dt, time) {
  if (!audioState.ready || !audioState.ctx) return;
  const ctx = audioState.ctx, now = ctx.currentTime;
  if (!audioState.enabled) return;
  if (now - audioState.lastUpdate < 0.06) return;
  audioState.lastUpdate = now;
  const a = atmo || { wind: 1, stream: 1, bird: 1, stars: 0 };
  const wind = a.wind, stream = a.stream, bird = a.bird;
  // 风与叶隙
  const gust = 0.62 + 0.22 * Math.sin(time * 0.47) + 0.14 * Math.sin(time * 0.21 + 1.3) + 0.08 * Math.sin(time * 0.93 + 0.4);
  const wTarget = (0.035 + 0.075 * gust) * wind;
  audioState.windGain.gain.setTargetAtTime(wTarget, now, 0.45);
  audioState.windFilter.frequency.setTargetAtTime(300 + 240 * wind * (0.6 + 0.5 * gust), now, 0.5);
  audioState.leafGain.gain.setTargetAtTime((0.006 + 0.022 * gust) * wind * wind, now, 0.35);
  audioState.leafFilter.frequency.setTargetAtTime(2100 + 900 * gust * Math.min(2, wind), now, 0.5);
  // 溪流（按与溪岸的距离衰减）
  let prox = 0.8;
  if (camera) {
    const d = Math.abs(camera.position.z - streamZ(clamp(camera.position.x, -70, 70)));
    prox = clamp(1.08 - (d - 3.0) / 26.0, 0.22, 1.0);
  }
  const bub = 0.82 + 0.18 * Math.sin(time * 1.9) + 0.08 * Math.sin(time * 3.7 + 0.7);
  audioState.streamGain.gain.setTargetAtTime(0.05 * stream * prox * bub, now, 0.35);
  audioState.streamGain2.gain.setTargetAtTime(0.016 * stream * prox * (1.15 - 0.25 * bub), now, 0.3);
  audioState.streamFilter2.frequency.setTargetAtTime(1900 + 520 * Math.sin(time * 0.8), now, 0.4);
  // 白天鸟鸣
  if (now >= audioState.nextBird) {
    if (bird > 0.04) {
      const vol = (0.03 + Math.random() * 0.028) * (0.3 + bird * 0.8);
      _birdChirp(vol);
      if (Math.random() < 0.35) setTimeout(() => _birdChirp(vol * 0.8, (Math.random() - 0.5) * 1.2), 180 + Math.random() * 220);
    }
    const baseInt = lerp(4.6, 1.15, clamp(bird, 0, 1.3));
    audioState.nextBird = now + baseInt * (0.55 + Math.random() * 0.9);
  }
  // 夜晚虫吟
  const cricketVol = clamp(1 - bird * 1.25, 0, 1) * clamp((a.stars || 0) * 1.2 + 0.18, 0, 1);
  if (now >= audioState.nextCricket) {
    if (cricketVol > 0.14) {
      _cricketChirp((0.012 + Math.random() * 0.01) * cricketVol);
      if (Math.random() < 0.3) setTimeout(() => _cricketChirp(0.01 * cricketVol), 130 + Math.random() * 180);
    }
    const ci = lerp(2.4, 0.55, clamp(cricketVol, 0, 1));
    audioState.nextCricket = now + ci * (0.5 + Math.random() * 0.9);
  }
  // 风铃偶自鸣响
  if (now >= audioState.nextChime) {
    if (wind > 0.3) audioChime((Math.random() * 3) | 0, 0.22 + Math.random() * 0.3 * Math.min(2, wind));
    audioState.nextChime = now + clamp(8.2 / (0.45 + wind * 0.75), 2.2, 11) * (0.55 + Math.random() * 0.9);
  }
  // 室内乐器（留声机 / 三味线）
  _updateMusic(ctx, now);
}
