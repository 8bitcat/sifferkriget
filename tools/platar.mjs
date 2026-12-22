// Fasade plattor till gränssnittet: skriver css/platar.css med en SVG per färg (border-image, så att hörnen aldrig dras ut).
// node tools/platar.mjs
import { writeFileSync } from 'node:fs';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const ton = (h, k) => '#' + hex(h).map((v, i) => { const m = k > 0 ? [255, 250, 236][i] : [14, 18, 44][i]; return Math.round(v + (m - v) * Math.abs(k)).toString(16).padStart(2, '0'); }).join('');
const P = { // namn: [yta, kant, djup, opacitet]
  kort: ['#1c2842', '#4a6596', 0, 0.95], rad: ['#2b3b5e', '#4d669a', 6, 1], chip: ['#1a2438', '#41567f', 0, 0.86],
  bla: ['#2a86ee', '#4a9df8', 12, 1], gron: ['#37ab55', '#55c472', 12, 1], guld: ['#f2bd2e', '#ffd658', 12, 1], rod: ['#dc4638', '#f0695a', 12, 1],
  stal: ['#3b4f7a', '#5a74a8', 10, 1], vald: ['#5b5234', '#ffd84a', 6, 1], klar: ['#24523f', '#4cc46a', 6, 1], tom: ['#253049', '#38476a', 4, 1],
  isbla: ['#1f5673', '#4fd1ff', 6, 1], gradde: ['#fff4e0', '#ffffff', 10, 1], blaljus: ['#23497f', '#4aa3ff', 6, 1],
  lila: ['#6b46bd', '#9a78e8', 8, 1], orange: ['#b5532f', '#d9764c', 8, 1], mork: ['#101727', '#2a3856', 0, 0.9],
};
const okt = (x0, y0, x1, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
const poly = (p, f) => `<path fill='${f}' d='M${p.map(q => q.join(' ')).join('L')}Z'/>`;
const LJUS = [.5, .12, -.12, -.3, -.42, -.22, .16, .42]; // kanterna medsols från överkanten, solen uppe till vänster
let ut = '/* skriven av tools/platar.mjs – ändra där */\n:root {\n';
for (const [n, [yta, kant, d, op]] of Object.entries(P)) {
  const H = 120, a = okt(0, 0, 120, H, 26), b = okt(7, 7, 113, H - 7, 22);
  let s = '';
  if (d) s += poly(a.map(([x, y]) => [x, y + d]), ton(yta, -.5)) + poly([[0, 94], [120, 94], [120, 94 + d], [0, 94 + d]], ton(yta, -.5));
  s += poly(a, kant); a.forEach((p, i) => { const j = (i + 1) % 8; s += poly([p, a[j], b[j], b[i]], ton(kant, LJUS[i])); });
  s += poly(b, yta);
  const k = d || n === 'gradde' ? 1 : .6; // fasetter i ytan
  s += poly([b[0], b[1], [70, 52], [7, 62], b[7]], ton(yta, .1 * k)) + poly([b[1], b[2], [113, 60], [70, 52]], ton(yta, .05 * k)) + poly([b[3], b[4], [52, 113], [70, 52], [113, 60]], ton(yta, -.09 * k)) + poly([b[5], [52, 113], [70, 52], [7, 62], b[6]], ton(yta, -.02));
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='${H + d}' viewBox='0 0 120 ${H + d}'><g opacity='${op}'>${s}</g></svg>`;
  ut += `  --p-${n}: url("data:image/svg+xml,${svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}") 30 30 ${30 + d} 30 fill / calc(15px * var(--k, 1)) calc(15px * var(--k, 1)) calc(${(30 + d) / 2}px * var(--k, 1)) calc(15px * var(--k, 1)) / 0 0 calc(${d / 2}px * var(--k, 1)) 0;\n`;
}
writeFileSync(new URL('../css/platar.css', import.meta.url), ut + '}\n'); console.log('css/platar.css', ut.length);
