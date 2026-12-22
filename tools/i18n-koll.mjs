// Kollar de 15 språken (grundregel 0): varje språk i js/lang/ har alla engelska nycklar, samma {variabler}, lika många <b>-taggar
// och inga okända nycklar. App Store-texterna i app/store/sprak/ håller Apples gränser.   node tools/i18n-koll.mjs
import fs from 'node:fs';
Object.defineProperty(globalThis, 'navigator', { value: { languages: ['en'] }, configurable: true });
const { T, LANGS } = await import('../js/i18n.js');
let fel = 0;
const vars = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
const btag = s => (String(s).match(/<b>/g) || []).length;
for (const l of LANGS.filter(x => x !== 'en')) {
  const L = T[l], saknas = [], skilda = [];
  for (const k of Object.keys(T.en)) {
    if (L[k] == null) { saknas.push(k); continue; }
    if (vars(L[k]) !== vars(T.en[k]) || btag(L[k]) !== btag(T.en[k])) skilda.push(k);
  }
  const okanda = Object.keys(L).filter(k => !(k in T.en));
  const ok = !saknas.length && !skilda.length && !okanda.length;
  if (!ok) fel++;
  console.log(`${ok ? '✓' : '✗'} ${l}: ${Object.keys(L).length}/${Object.keys(T.en).length}` + (saknas.length ? ` saknas ${saknas.length} (${saknas.slice(0, 5).join(' ')}…)` : '') +
    (skilda.length ? ` fel {}/<b> i ${skilda.join(' ')}` : '') + (okanda.length ? ` okända ${okanda.join(' ')}` : ''));
}
const GR = { Name: 30, Subtitle: 30, 'Promotional Text': 170, Description: 4000, Keywords: 100, "What's New": 4000 };
const mapp = new URL('../app/store/sprak/', import.meta.url);
const filer = fs.readdirSync(mapp).filter(f => f.endsWith('.md'));
for (const f of filer) {
  const md = fs.readFileSync(new URL(f, mapp), 'utf8').replace(/\r\n/g, '\n'), probl = [];
  for (const [r, max] of Object.entries(GR)) {
    const m = md.match(new RegExp(`\\*\\*${r.replace(/[()]/g, '\\$&')}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``));
    if (!m) { probl.push(`saknar ${r}`); continue; }
    if ([...m[1].trim()].length > max) probl.push(`${r} ${[...m[1].trim()].length}/${max}`);
    if (r === 'Keywords' && / ,|, /.test(m[1])) probl.push('mellanslag runt komma i Keywords');
  }
  if (probl.length) fel++;
  console.log(`${probl.length ? '✗' : '✓'} butik ${f}${probl.length ? ': ' + probl.join(', ') : ''}`);
}
console.log(`${filer.length + 1} butiksspråk (en-US + ${filer.length}), ${LANGS.length} språk i spelet`);
console.log(fel ? `${fel} fel` : 'allt ok'); process.exit(fel ? 1 : 0);
