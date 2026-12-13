// SIFFERKRIGET — ljud gjorda i webbläsaren (inga ljudfiler).
let ctx = null, master = null, noiseBuf = null, lastShot = 0, muted = false;
function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.45; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function tone(f, dur, type = 'sine', vol = 0.2, slide = 0, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, freq, vol = 0.25, type = 'lowpass') {
  if (!ctx) return;
  const t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(f).connect(g).connect(master); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
}
export const sfx = {
  init,
  // ljudet av/på (⚙️ i menyn)
  setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.45; },
  shot() { if (!ctx || ctx.currentTime - lastShot < 0.07) return; lastShot = ctx.currentTime; noise(0.045, 2600, 0.06, 'highpass'); },
  gateGood(big) { const b = big ? 1.5 : 1; [523, 659, 784].forEach((f, i) => tone(f * b, 0.14, 'triangle', 0.16, 0, i * 0.05)); },
  gateBad() { tone(220, 0.25, 'sawtooth', 0.12, -90); },
  tick() { tone(880 + Math.random() * 200, 0.05, 'square', 0.05); },
  melee() { noise(0.08, 900, 0.18); },
  thud() { tone(90, 0.12, 'triangle', 0.18, -30); noise(0.06, 500, 0.12); },
  boom() { noise(0.6, 380, 0.45); tone(70, 0.5, 'sine', 0.35, -40); },
  smash() { noise(0.4, 260, 0.5); tone(55, 0.45, 'sine', 0.4, -20); },
  boss() { tone(110, 0.8, 'sawtooth', 0.14, -30); tone(82, 0.9, 'sawtooth', 0.12, -20, 0.1); },
  won() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, 0, i * 0.12)); },
  lost() { [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.18, 0, i * 0.18)); },
  weapon() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.09, 0, i * 0.06)); },
  rocket() { noise(0.35, 500, 0.3); tone(80, 0.3, 'sine', 0.25, -40); },
  coin() { tone(988, 0.06, 'square', 0.08); tone(1319, 0.1, 'square', 0.08, 0, 0.06); },
};
