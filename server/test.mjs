// Test av servern (addconquer.8bitcat.io, eller lokalt: PP_SERVER=http://127.0.0.1:8787 med `npx wrangler dev`).
// Sparar påhittade pushkoder, kollar larmets plan vid låtsade tider (14/21 dagar, natt, en per dygn, nya världen,
// tidszon), skickar en push till en påhittad kod (Apple ska svara BadDeviceToken = nyckeln och JWT:n godtas, koden
// okänd) och städar bort koderna. Nyckeln läses ur C:/Users/palss/.secrets/addconquer-test.txt och skrivs aldrig ut.
//   node server/test.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';

const URL = process.env.PP_SERVER || 'https://addconquer.8bitcat.io';
const LOKAL = /127\.0\.0\.1|localhost/.test(URL);
const nyckel = fs.readFileSync('C:/Users/palss/.secrets/addconquer-test.txt', 'utf8').trim();
const post = async (p, body) => { const r = await fetch(URL + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
let fel = 0;
const check = (ok, what) => { console.log((ok ? 'OK   ' : 'FEL  ') + what); if (!ok) fel++; };

const DAG = 864e5;
const ny = () => crypto.randomBytes(32).toString('hex');
const tok = ny(), tok2 = ny(), tok3 = ny();
const idag = new Date();
// UTC-klockslag `h:30`, `d` dagar fram
const vid = (d, h) => Date.UTC(idag.getUTCFullYear(), idag.getUTCMonth(), idag.getUTCDate() + d, h, 30);
const datum = (ms) => new Date(ms).toISOString().slice(0, 10);
const plan = async (nu, lansering = null) => (await post('/test/plan', { nyckel, nu, lansering })).plan;
const typ = async (t, nu, lansering = null) => (await plan(nu, lansering)).find((p) => p.token === t)?.typ || null;

check((await post('/push', { token: 'xyz', lang: 'sv', best: 3, tz: 0 })).status === 400, 'trasig kod nekas');
check((await post('/push', { token: tok, lang: 'sv', best: 12, tz: 0 })).ok, 'koden sparas');
const g = await (await fetch(URL + '/')).json();
check(g.ok && g.koder >= 1, `GET / svarar (${g.koder} koder)`);

check(await typ(tok, Date.now()) === null, 'nyss sedd: ingen push');
check(await typ(tok, vid(5, 17)) === null, '5 dagar borta: ingen push (dag 3 och 7 är lokala)');
const p14 = (await plan(vid(15, 17))).find((p) => p.token === tok);
check(p14?.typ === 'd14' && /Bana 12/.test(p14.text), `15 dagar, 17:30 hos telefonen: «Vi saknar dig» (${p14?.text})`);
check(await typ(tok, vid(15, 22)) === null, '15 dagar, 22:30: ingen push (natt)');
check(await typ(tok, vid(15, 7)) === null, '15 dagar, 07:30: ingen push (natt)');
check(await typ(tok, vid(22, 17)) === 'd21', '22 dagar utan någon push än: bara den sista (d21)');
check(await typ(tok, vid(29, 17)) === null, '29 dagar: tyst');

await post('/test/markera', { nyckel, token: tok, typ: 'd14', steg: 1, nu: vid(15, 17) });
check(await typ(tok, vid(15, 19)) === null, 'samma dygn efter en push: ingen till');
check(await typ(tok, vid(16, 17)) === null, 'dagen efter d14: inget (nästa är dag 21)');
check(await typ(tok, vid(22, 17)) === 'd21', 'dag 22 efter d14: d21');
await post('/test/markera', { nyckel, token: tok, typ: 'd21', steg: 2, nu: vid(22, 17) });
check(await typ(tok, vid(25, 17)) === null, 'efter d21: tyst');

// nya världen (egen kod, så att markeringarna ovan inte stör): LANSERING i går, spelaren borta 4 dagar, bana 12
check((await post('/push', { token: tok3, lang: 'sv', best: 12, tz: 0 })).ok, 'kod 3 sparas');
const lans = datum(vid(3, 0));
const nv = (await plan(vid(4, 17), lans)).find((p) => p.token === tok3);
check(nv?.typ === 'nyhet' && /Titanens rike/.test(nv.text), `nya världen efter LANSERING: ${nv?.text}`);
check(await typ(tok3, vid(4, 17), datum(vid(10, 0))) === null, 'före LANSERING: ingen nyhet');
check(await typ(tok3, vid(2, 17), datum(vid(1, 0))) === null, 'bara 2 dagar borta: ingen nyhet');
check(await typ(tok3, vid(5, 17), datum(vid(-27, 0))) === null, 'mer än 30 dagar efter LANSERING: ingen nyhet');
await post('/test/markera', { nyckel, token: tok3, typ: 'nyhet', steg: 0, nu: vid(4, 17) });
check(await typ(tok3, vid(5, 17), lans) === null, 'nyheten går bara en gång');
check((await post('/push', { token: tok3, lang: 'sv', best: 101, tz: 0 })).ok, 'bana 101 nådd (sparas)');
check(await typ(tok3, vid(15, 17), lans) === 'd14', 'efter nyheten: d14 som vanligt dag 14');
const tok4 = ny();
check((await post('/push', { token: tok4, lang: 'sv', best: 101, tz: 0 })).ok, 'kod 4 (bana 101 nådd) sparas');
check(await typ(tok4, vid(4, 17), lans) === null, 'nått bana 101: ingen nyhet');

// tidszon: tz = -60 (UTC+1) → 16:30 UTC är 17:30 hos telefonen; engelska
check((await post('/push', { token: tok2, lang: 'xx', best: 40, tz: -60 })).ok, 'okänt språk sparas som engelska');
const p2 = (await plan(vid(15, 16))).find((p) => p.token === tok2);
check(p2?.typ === 'd14' && /^We miss you! Level 40/.test(p2.text), `tidszon UTC+1, 16:30 UTC = 17:30: ${p2?.text}`);
check(await typ(tok2, vid(15, 19)) === null, 'tidszon UTC+1, 19:30 UTC = 20:30: ingen push');
check((await post('/push', { token: tok2, on: false })).av === true, 'notiserna avstängda: koden tas bort');
check(await typ(tok2, vid(15, 16)) === null, 'avstängd kod: ingen push');

check((await post('/test/plan', { nyckel: 'fel', nu: vid(15, 17) })).status === 403, 'fel testnyckel nekas');
const a = (await post('/test/skicka', { nyckel, token: tok })).apple;
if (LOKAL && a.reason === 'ingen APNS_KEY') console.log('--   Apple-provet hoppas över lokalt (ingen APNS_KEY)');
else check(a.status === 400 && a.reason === 'BadDeviceToken', `Apple godtar JWT:n (svar ${a.status} ${a.reason})`);
check((await post('/test/stada', { nyckel, tokens: [tok, tok2, tok3, tok4] })).borttagna === 3, 'testkoderna städade');
console.log(fel ? `SERVERTEST UNDERKÄNT (${fel})` : 'SERVERTEST GODKÄNT');
process.exit(fel ? 1 : 0);
