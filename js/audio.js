// ADD & CONQUER (Sifferkriget) — ljud och musik.
// Filerna i audio/sfx/ och audio/music/ görs med vår lokala AI (Stable Audio Open för effekterna, ACE-Step för musiken,
// se audio/README.md) och spelas med WebAudio. js/ljudfiler.js säger vilka filer som finns, så att inget hämtas förgäves.
// Saknas en fil, eller går den inte att ladda, spelas syntljudet för just det ljudet. Musiken finns bara som fil.
import { LJUDFILER } from './ljudfiler.js';

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, lastShot = 0, muted = false;
const MASTER = 0.45;

// ---------- tabellerna ----------
// spelets ljud → { f: fil i audio/sfx/, v: volym, j: slumpad tonhöjd ± }
const FIL = {
  shot: { f: 'skott', v: 0.16, j: 0.08 },        // geväret (var 0,07 s som tätast)
  gateGood: { f: 'plus', v: 0.4, j: 0.03 },       // port med plus
  gateGoodBig: { f: 'plus_stor', v: 0.45, j: 0 }, // stor port med plus
  gateBad: { f: 'minus', v: 0.4, j: 0.03 },       // port med minus
  tick: { f: 'tick', v: 0.25, j: 0.1 },           // knappar och skott som träffar en port
  melee: { f: 'narstrid', v: 0.35, j: 0.08 },     // närstrid mot fiendetruppen
  thud: { f: 'duns', v: 0.3, j: 0.1 },            // skott i en tunna
  boom: { f: 'small', v: 0.55, j: 0.06 },         // tunna eller låda sprängs
  smash: { f: 'krasch', v: 0.65, j: 0.04 },       // bossens klubba
  boss: { f: 'boss', v: 0.55, j: 0 },             // bossen (eller horden) dyker upp
  won: { f: 'vinst', v: 0.55, j: 0 },
  lost: { f: 'forlust', v: 0.5, j: 0 },
  weapon: { f: 'vapen', v: 0.45, j: 0 },          // nytt vapen ur lådan, köpt skin
  rocket: { f: 'raket', v: 0.5, j: 0.06 },
  coin: { f: 'mynt', v: 0.35, j: 0.05 },
};
// låg volym under spelets ljud: meny i menyn, strid under en bana
const MUSIC = { meny: { f: 'meny', v: 0.32 }, strid: { f: 'strid', v: 0.26 } };
const FINNS = { sfx: new Set(LJUDFILER?.sfx || []), music: new Set(LJUDFILER?.music || []) };

// ---------- laddning ----------
const buf = {}, pending = {};   // nyckel → AudioBuffer (null = gick inte att ladda)
function decode(ab) {           // Safari äldre än 14.1 har bara callback-varianten
  return new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
}
function load(key, path) {
  if (key in buf) return Promise.resolve(buf[key]);
  if (pending[key]) return pending[key];
  return (pending[key] = fetch(new URL(path, document.baseURI).href)
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    .then(r => { if ((!r.ok && r.status !== 0)) throw new Error(r.status); return r.arrayBuffer(); })
    .then(decode).then(b => (buf[key] = b)).catch(() => (buf[key] = null)));
}
const loadSfx = f => FINNS.sfx.has(f) ? load('s_' + f, `audio/sfx/${f}.m4a`) : Promise.resolve(null);
const loadMusic = n => FINNS.music.has(MUSIC[n].f) ? load('m_' + MUSIC[n].f, `audio/music/${MUSIC[n].f}.m4a`) : Promise.resolve(null);
function preload() {   // önskad låt först, sedan effekterna en i taget; den andra låten laddas när den behövs
  const first = want ? loadMusic(want) : Promise.resolve();
  first.then(() => [...new Set(Object.values(FIL).map(s => s.f))].reduce((p, f) => p.then(() => loadSfx(f)), Promise.resolve()));
}

// ---------- grund ----------
function init() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : MASTER; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      preload();
      sync();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();   // 'suspended', eller 'interrupted' på iOS
  } catch { /* inget ljud */ }
}
// i bakgrunden (appen lämnad, skärmen släckt) ska inget låta, inte heller musiken
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch { /* ok */ }
});

// ---------- syntljuden (reserv tills filerna finns) ----------
function tone(f, dur, type = 'sine', vol = 0.2, slide = 0, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, freq, vol = 0.25, type = 'lowpass') {
  if (!ctx) return;
  const t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(f).connect(g).connect(sfxBus); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
}

// ---------- effekter ----------
// spelar filen och svarar true; false = ingen fil (än), då tar syntljudet över
function fil(name) {
  const s = FIL[name], b = s && buf['s_' + s.f];
  if (!b) return false;
  if (muted) return true;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = b; src.playbackRate.value = 1 + (Math.random() * 2 - 1) * (s.j || 0); g.gain.value = s.v;
  src.connect(g).connect(sfxBus); src.start();
  return true;
}

// ---------- musik ----------
let want = null, cur = null, curName = null, token = 0;
const FADE = 1.2;
function trimLoop(src, b) { // AAC kan ha tystnad i början/slutet; hoppa över den så att slingan inte klickar
  const x = b.getChannelData(0), eps = 1e-4; let a = 0, e = x.length - 1;
  while (a < e && Math.abs(x[a]) < eps) a++; while (e > a && Math.abs(x[e]) < eps) e--;
  if (e - a > b.sampleRate * 0.5) { src.loopStart = a / b.sampleRate; src.loopEnd = (e + 1) / b.sampleRate; }
  return src.loopStart || 0;
}
// spelar want när ljudet är på; med ljudet av står musiken still (ingen tyst slinga som drar batteri)
function sync() {
  if (!ctx) return;
  const name = muted ? null : want;
  if (name === curName) return;
  curName = name; const my = ++token, t = ctx.currentTime;
  if (cur) {
    const o = cur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + FADE);
    try { o.src.stop(t + FADE + 0.05); } catch { /* ok */ }
    cur = null;
  }
  if (!name) return;
  loadMusic(name).then(b => {
    if (!b || my !== token) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), t0 = ctx.currentTime;
    src.buffer = b; src.loop = true;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(MUSIC[name].v, t0 + FADE);
    src.connect(g).connect(musicBus); src.start(t0, trimLoop(src, b)); cur = { src, g };
  });
}

export const sfx = {
  init,
  // ljudet av/på (⚙️ i menyn) gäller både effekterna och musiken
  setMuted(m) { muted = !!m; if (master) master.gain.setTargetAtTime(muted ? 0 : MASTER, ctx.currentTime, 0.03); sync(); },
  // music('meny') i menyn, music('strid') under en bana, music(null) tyst; byter med övertoning, slingar utan glapp
  music(name) { want = name && MUSIC[name] ? name : null; sync(); },
  shot() { if (!ctx || ctx.currentTime - lastShot < 0.07) return; lastShot = ctx.currentTime; fil('shot') || noise(0.045, 2600, 0.06, 'highpass'); },
  gateGood(big) {
    if (!ctx || fil(big ? 'gateGoodBig' : 'gateGood')) return;
    const b = big ? 1.5 : 1; [523, 659, 784].forEach((f, i) => tone(f * b, 0.14, 'triangle', 0.16, 0, i * 0.05));
  },
  gateBad() { if (ctx && !fil('gateBad')) tone(220, 0.25, 'sawtooth', 0.12, -90); },
  tick() { if (ctx && !fil('tick')) tone(880 + Math.random() * 200, 0.05, 'square', 0.05); },
  melee() { if (ctx && !fil('melee')) noise(0.08, 900, 0.18); },
  thud() { if (ctx && !fil('thud')) { tone(90, 0.12, 'triangle', 0.18, -30); noise(0.06, 500, 0.12); } },
  boom() { if (ctx && !fil('boom')) { noise(0.6, 380, 0.45); tone(70, 0.5, 'sine', 0.35, -40); } },
  smash() { if (ctx && !fil('smash')) { noise(0.4, 260, 0.5); tone(55, 0.45, 'sine', 0.4, -20); } },
  boss() { if (ctx && !fil('boss')) { tone(110, 0.8, 'sawtooth', 0.14, -30); tone(82, 0.9, 'sawtooth', 0.12, -20, 0.1); } },
  won() { if (ctx && !fil('won')) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, 0, i * 0.12)); },
  lost() { if (ctx && !fil('lost')) [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.18, 0, i * 0.18)); },
  weapon() { if (ctx && !fil('weapon')) [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.09, 0, i * 0.06)); },
  rocket() { if (ctx && !fil('rocket')) { noise(0.35, 500, 0.3); tone(80, 0.3, 'sine', 0.25, -40); } },
  coin() { if (ctx && !fil('coin')) { tone(988, 0.06, 'square', 0.08); tone(1319, 0.1, 'square', 0.08, 0, 0.06); } },
};

// för proven: vilka filer som laddats och vilka som inte gick
window.__acLjud = {
  status: () => ({
    ctx: ctx ? ctx.state : null, muted, want, music: curName, playing: !!cur,
    master: master ? master.gain.value : 0, listed: { sfx: [...FINNS.sfx], music: [...FINNS.music] },
    loaded: Object.keys(buf).filter(k => buf[k]), failed: Object.keys(buf).filter(k => !buf[k]),
  }),
};
