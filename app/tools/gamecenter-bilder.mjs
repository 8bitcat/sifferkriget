// Prestationsbilderna för Game Center (1024×1024 PNG utan alfa) med spelets egna ikoner (js/icons.js).
//   node tools/serve.mjs 8978 &   node app/tools/gamecenter-bilder.mjs [port]   → app/store/gamecenter/<id>.png
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const HERE = path.dirname(fileURLToPath(import.meta.url)), UT = path.join(HERE, '../store/gamecenter');
const { chromium } = createRequire(path.join(HERE, '../../tools/_npm/'))('playwright');
const M = { m_first: '🎖', m_boss1: '💀', m_big25: '👹', m_half: '🏅', m_mega: '🤖', m_krist: '💎', m_titan: '👑', m_arsenal: '🧰', m_army1k: '🪖', m_gates: '🚪', m_daily: '📋', m_rich: '💰' };
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
await p.goto(`http://127.0.0.1:${process.argv[2] || 8978}/privacy.html`);
for (const [id, sym] of Object.entries(M)) {
  await p.evaluate(async sym => {
    const { rita } = await import('/js/icons.js'); document.body.innerHTML = '<canvas width=1024 height=1024 style="position:fixed;inset:0"></canvas>'; const x = document.querySelector('canvas').getContext('2d'), C = 512;
    const okt = (r, f, v = Math.PI / 8) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 8; i++) x.lineTo(C + Math.cos(v + i * Math.PI / 4) * r, C + 20 + Math.sin(v + i * Math.PI / 4) * r); x.fill(); };
    const tri = (pts, f) => { x.fillStyle = f; x.beginPath(); pts.forEach(q => x.lineTo(...q)); x.fill(); };
    x.fillStyle = '#1f6fd1'; x.fillRect(0, 0, 1024, 1024); tri([[0, 0], [1024, 0], [0, 1024]], '#2a86ee'); tri([[0, 0], [620, 0], [0, 430]], '#4a9df8'); tri([[1024, 520], [1024, 1024], [380, 1024]], '#17539f');
    tri([[280, 0], [470, 0], [560, 330], [400, 360]], '#fff4e0'); tri([[744, 0], [554, 0], [464, 330], [624, 360]], '#e0453a'); tri([[744, 0], [650, 0], [545, 340], [624, 360]], '#b5332a');
    okt(410, '#7d560c'); okt(392, '#f2bd2e');
    const N = 8; for (let i = 0; i < N; i++) { const a = Math.PI / 8 + i * Math.PI / 4, c = a + Math.PI / 4, m = (a + c) / 2, l = Math.cos(m + Math.PI * .75), q = (r, w) => [C + Math.cos(w) * r, C + 20 + Math.sin(w) * r]; tri([q(392, a), q(392, c), q(322, c), q(322, a)], `hsl(43 ${88}% ${55 + l * 20}%)`); }
    okt(322, '#24365e'); tri([[C - 297, 409], [C - 123, 235], [C + 123, 235], [C - 297, 640]], '#2f4678'); tri([[C + 297, 520], [C + 297, 655], [C + 123, 829], [C - 60, 829]], '#1b2949');
    rita(x, sym, C, C + 20, 430);
  }, sym);
  await p.screenshot({ path: path.join(UT, id + '.png') });
}
await b.close();
execFileSync('python', ['-c', "import sys,glob\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+'/*.png'): Image.open(f).convert('RGB').save(f)", UT], { stdio: 'inherit' }); console.log('klart');
