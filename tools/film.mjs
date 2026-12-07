// Skärmfilm till App Review (Apple vill ha en för nya appar): laddning → meny → bana 1 med portarna, vapenlådan
// (truppen offrar soldater), +1-raden och bossen. Spelas in i skärmstorlek (Playwright filmar CSS-punkter: med
// deviceScaleFactor 2 hamnade bilden i övre vänstra fjärdedelen) och skalas upp till → app/store/film/granskning.mp4
//   node tools/serve.mjs &   node tools/film.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const OUT = new URL('../app/store/film/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
fs.mkdirSync(OUT, { recursive: true });
const tmp = OUT + 'tmp/'; fs.rmSync(tmp, { recursive: true, force: true });
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const c = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1, locale: 'en-US', hasTouch: true, recordVideo: { dir: tmp, size: { width: 402, height: 874 } } });
const p = await c.newPage();
await p.goto('http://localhost:8957/');
await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
await p.waitForTimeout(2500);
await p.tap('#play');
// en bot styr: tar vapenlådan om truppen har råd, annars den bästa porten
await p.evaluate(() => {
  const { G } = window.__sk;
  setInterval(() => {
    const g = G.game; if (!g || !G.playing) return;
    const cr = g.objs.find(o => o.kind === 'crate' && !o.dead && o.z < g.z && g.z - o.z < 30);
    if (cr && g.n > cr.hp + 6) { G.target = cr.x; return; }
    const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.z < g.z && g.z - o.z < 28).sort((a, b) => b.z - a.z);
    if (!ahead.length) { G.target = 0; return; }
    const row = ahead.filter(o => Math.abs(o.z - ahead[0].z) < 0.5);
    const val = o => o.op === '+' ? g.n + o.v : o.op === '-' ? g.n - o.v : o.op === 'x' ? g.n * o.v : g.n / o.v;
    const best = row.reduce((a, b) => val(a) >= val(b) ? a : b);
    G.target = (best.x0 + best.x1) / 2;
  }, 100);
});
// tills banan är klar (eller högst 90 s), och resultatet en stund
for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !document.getElementById('result').hidden)) break; }
await p.waitForTimeout(2500);
const res = await p.evaluate(() => ({ state: window.__sk.G.game.state, n: window.__sk.G.game.n, wpn: window.__sk.G.game.wpn.id }));
await c.close(); await b.close();
const webm = fs.readdirSync(tmp).find(f => f.endsWith('.webm'));
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', tmp + webm, '-c:v', 'libx264', '-vf', 'scale=804:1748:flags=lanczos', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '23', '-r', '30', '-movflags', '+faststart', OUT + 'granskning.mp4']);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('✓ film', JSON.stringify(res), (fs.statSync(OUT + 'granskning.mp4').size / 1e6).toFixed(1) + ' MB');
