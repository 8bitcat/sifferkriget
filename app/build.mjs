// Bygger app/www/ – spelet som det ligger i appen (Capacitor, iOS). Spelet har inga byggsteg, så det här
// kopierar bara filerna och kontrollerar att inget hämtas utifrån (three.js ligger i vendor/).
//   node build.mjs       (körs av "npm run sync" och i codemagic.yaml)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const APP = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(APP, '..'), WWW = path.join(APP, 'www');
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
// audio/ (AI-ljuden, ai-ljud/ac_kedja.sh) får saknas: då spelar js/audio.js syntljuden. README-filerna packas inte med.
const VALFRI = new Set(['audio']);
for (const f of ['index.html', 'css', 'js', 'vendor', 'models', 'img', 'audio']) {
  if (!fs.existsSync(path.join(ROOT, f))) { if (VALFRI.has(f)) continue; throw new Error(`saknas i spelet: ${f}`); }
  fs.cpSync(path.join(ROOT, f), path.join(WWW, f), { recursive: true, filter: s => !(VALFRI.has(f) && /README\.md$/i.test(s)) });
}
const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
if (/(src|href)="https?:\/\//.test(html)) throw new Error('index.html hämtar något utifrån');
const antal = (function n(d) { let k = 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) k += e.isDirectory() ? n(path.join(d, e.name)) : 1; return k; })(WWW);
const ver = fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8').match(/VERSION = '([^']+)'/)?.[1];
console.log(`✓ app/www byggd: ${antal} filer, spelversion ${ver}`);
