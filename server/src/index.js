// Add & Conquer – servern (Cloudflare Worker + en SQLite-Durable Object + larm varje timme, gratisnivån).
// Grundregel 5 (servernotiser) och bonus 15 («Vi saknar dig»). Spelet (js/push.js) skickar telefonens pushkod hit vid
// start och varje gång appen kommer fram. Servern skickar då och då en push till den som slutat spela:
//   - «Vi saknar dig» efter 14 och efter 21 dagar utan spel (dag 3 och 7 sköter de lokala påminnelserna i appen),
//     sedan inget mer. Den som hittas först efter 21 dagar får bara en.
//   - en gång: «Ny värld öppen! 30 nya banor väntar i Titanens rike» till den som har spelat, inte öppnat spelet på
//     minst 3 dagar och inte nått bana 101 – från LANSERING (wrangler.toml [vars]) och 30 dagar framåt.
// Högst en push per telefon och dygn, bara 17–20 i telefonens egen tid (aldrig 21–08). Inget konto, inget namn:
// bara pushkoden, språket, bästa banan, tidszonen och när appen senast öppnades (+ vad som redan skickats).
// Koder som inte hörts av på 60 dagar glöms.
//
//   POST /push {token, lang, best, tz, on}  → sparar/uppdaterar koden, sedd = nu (tz = getTimezoneOffset i minuter);
//                                             on: false (notiserna avstängda i spelet) → koden tas bort
//   POST /test/plan {nyckel, nu?, lansering?} → vilka koder larmet skulle skicka till vid `nu` (skickar inget)
//   POST /test/markera {nyckel, token, typ, steg, nu} → låtsas att en push skickats (för testet)
//   POST /test/skicka {nyckel, token}        → skickar en push till en kod och svarar med Apples svar
//   POST /test/stada {nyckel, tokens:[]}     → tar bort testkoder
//   GET  /                                   → {ok, tjanst, koder}
// Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC, LANSERING (YYYY-MM-DD).
import { DurableObject } from 'cloudflare:workers';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const H = 3600e3, DAG = 24 * H;
const TYST = 3 * DAG;          // minst så länge borta innan någon push alls
const STEG1 = 14 * DAG, STEG2 = 21 * DAG, SLUTA = 28 * DAG;   // «Vi saknar dig» dag 14 och 21, inget efter dag 28
const NYHET_DAGAR = 30 * DAG;  // nya världen-notisen skickas bara så här länge efter LANSERING
const GLOM = 60 * DAG;         // koder som inte hörts av på så länge tas bort
const MELLAN = 20 * H;         // högst en push per dygn (larmet går varje timme, fönstret är 3 timmar)
const SISTA_BANA = 130;

const SPRAK = ['sv', 'en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
// d14 = efter 14 dagar ({n} = banan spelaren står på), d21 = efter 21 dagar, nyhet = nya världen (en gång)
const TEXT = {
  sv: { d14: 'Vi saknar dig! Bana {n} väntar fortfarande på sin befälhavare.', d21: 'Vi saknar dig! Fienden har tagit tillbaka mark – kom och erövra den igen.', nyhet: 'Ny värld öppen! 30 nya banor väntar i Titanens rike.' },
  en: { d14: 'We miss you! Level {n} is still waiting for its commander.', d21: 'We miss you! The enemy has taken back ground – come and conquer it again.', nyhet: 'New world open! 30 new levels await in the Titan Realm.' },
  de: { d14: 'Wir vermissen dich! Level {n} wartet noch auf seinen Kommandanten.', d21: 'Wir vermissen dich! Der Feind hat Boden zurückerobert – hol ihn dir wieder.', nyhet: 'Neue Welt offen! 30 neue Level warten im Titanenreich.' },
  fr: { d14: 'Tu nous manques ! Le niveau {n} attend toujours son commandant.', d21: 'Tu nous manques ! L\'ennemi a repris du terrain – viens le reconquérir.', nyhet: 'Nouveau monde ouvert ! 30 nouveaux niveaux t\'attendent dans le Royaume du Titan.' },
  es: { d14: '¡Te echamos de menos! El nivel {n} sigue esperando a su comandante.', d21: '¡Te echamos de menos! El enemigo ha recuperado terreno: vuelve a conquistarlo.', nyhet: '¡Nuevo mundo abierto! 30 niveles nuevos te esperan en el Reino del Titán.' },
  it: { d14: 'Ci manchi! Il livello {n} aspetta ancora il suo comandante.', d21: 'Ci manchi! Il nemico ha ripreso terreno: torna a conquistarlo.', nyhet: 'Nuovo mondo aperto! 30 nuovi livelli ti aspettano nel Regno del Titano.' },
  pt: { d14: 'Sentimos sua falta! A fase {n} ainda espera seu comandante.', d21: 'Sentimos sua falta! O inimigo retomou terreno – volte e conquiste de novo.', nyhet: 'Novo mundo aberto! 30 novas fases esperam por você no Reino do Titã.' },
  nl: { d14: 'We missen je! Level {n} wacht nog op zijn commandant.', d21: 'We missen je! De vijand heeft terrein heroverd – kom het terugveroveren.', nyhet: 'Nieuwe wereld open! 30 nieuwe levels wachten in het Titanenrijk.' },
  nb: { d14: 'Vi savner deg! Bane {n} venter fortsatt på kommandanten sin.', d21: 'Vi savner deg! Fienden har tatt tilbake land – kom og erobre det igjen.', nyhet: 'Ny verden åpen! 30 nye baner venter i Titanens rike.' },
  da: { d14: 'Vi savner dig! Bane {n} venter stadig på sin kommandør.', d21: 'Vi savner dig! Fjenden har taget land tilbage – kom og erobr det igen.', nyhet: 'Ny verden åben! 30 nye baner venter i Titanens rige.' },
  fi: { d14: 'Kaipaamme sinua! Taso {n} odottaa yhä komentajaansa.', d21: 'Kaipaamme sinua! Vihollinen on vallannut maata takaisin – tule valloittamaan se uudelleen.', nyhet: 'Uusi maailma auki! 30 uutta tasoa odottaa Titaanin valtakunnassa.' },
  pl: { d14: 'Tęsknimy! Poziom {n} wciąż czeka na swojego dowódcę.', d21: 'Tęsknimy! Wróg odbił teren – wróć i podbij go znowu.', nyhet: 'Nowy świat otwarty! 30 nowych poziomów czeka w Królestwie Tytana.' },
  tr: { d14: 'Seni özledik! Seviye {n} hâlâ komutanını bekliyor.', d21: 'Seni özledik! Düşman toprak geri aldı – gel ve yeniden fethet.', nyhet: 'Yeni dünya açıldı! Titan Diyarı\'nda 30 yeni seviye seni bekliyor.' },
  id: { d14: 'Kami merindukanmu! Level {n} masih menunggu komandannya.', d21: 'Kami merindukanmu! Musuh merebut kembali wilayah – ayo taklukkan lagi.', nyhet: 'Dunia baru terbuka! 30 level baru menunggu di Kerajaan Titan.' },
  cs: { d14: 'Chybíš nám! Úroveň {n} pořád čeká na svého velitele.', d21: 'Chybíš nám! Nepřítel získal zpět území – vrať se a dobuď ho znovu.', nyhet: 'Nový svět je otevřený! V Titánově říši čeká 30 nových úrovní.' },
};
function notistext(typ, lang, best) {
  const T = TEXT[lang] || TEXT.en;
  if (typ === 'd14' && best > SISTA_BANA) typ = 'd21';   // allt erövrat: ingen bana att nämna
  return (T[typ] || T.d21).replace('{n}', String(best));
}
// telefonens lokala timme: tz = Date.getTimezoneOffset() (minuter, UTC − lokal)
const lokalTimme = (nu, tz) => new Date(nu - (tz || 0) * 60000).getUTCHours();
const lanseringMs = (s) => { const t = Date.parse(String(s || '') + 'T00:00:00Z'); return Number.isFinite(t) ? t : null; };

// ---------- APNs (samma upplägg som Toy Tycoon, Santa Surfer och Earn Your Time) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, body, typ = 'tillbaka') {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': 'tillbaka', 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title: 'Add & Conquer', body }, sound: 'default' }, typ }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');

const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));
async function tillbaka(env, nu = Date.now(), hub = hubOf(env)) {
  const lista = await hub.plan(nu, lanseringMs(env.LANSERING));
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, notistext(p.typ, p.lang, p.best), p.typ).catch((e) => ({ status: 0, reason: String(e) }))));
  await hub.skickat(lista.filter((p, i) => res[i].status === 200), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glom(bort);
  return { skickade: res.filter((r) => r.status === 200).length, borttagna: bort.length, fel: res.filter((r) => r.status !== 200 && !borta(r)).length };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method === 'GET' && url.pathname === '/') return svar({ ok: true, tjanst: 'Add & Conquer', koder: await hubOf(env).antal() });
    if (req.method !== 'POST') return svar({ ok: false, fel: 'bara POST' }, 405);
    let d;
    try { d = await req.json(); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const hub = hubOf(env);
    if (url.pathname.startsWith('/test/')) {
      if (!env.TEST_NYCKEL || String(d.nyckel || '') !== env.TEST_NYCKEL) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (url.pathname === '/test/plan') {
        const lans = d.lansering !== undefined ? lanseringMs(d.lansering) : lanseringMs(env.LANSERING);
        return svar({ ok: true, plan: (await hub.plan(+d.nu || Date.now(), lans, false)).map((p) => ({ token: p.token, typ: p.typ, text: notistext(p.typ, p.lang, p.best) })) });
      }
      if (url.pathname === '/test/markera') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        await hub.skickat([{ token: tok, typ: String(d.typ || 'd14'), steg: +d.steg || 0 }], +d.nu || Date.now());
        return svar({ ok: true });
      }
      if (url.pathname === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, notistext('d14', 'sv', 12)) });
      }
      if (url.pathname === '/test/stada') return svar({ ok: true, borttagna: await hub.glom((Array.isArray(d.tokens) ? d.tokens : []).map(String).filter((t) => TOKEN_RE.test(t))) });
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    const token = String(d.token || '');
    if (!TOKEN_RE.test(token)) return svar({ ok: false, fel: 'token' }, 400);
    if (url.pathname === '/push') {
      if (d.on === false) { await hub.glom([token]); return svar({ ok: true, av: true }); }
      const lang = SPRAK.includes(d.lang) ? d.lang : 'en';
      const best = Math.max(1, Math.min(1000, Math.round(+d.best || 1)));
      const tz = Math.max(-840, Math.min(720, Math.round(+d.tz || 0)));
      await hub.spara(token, lang, best, tz, Date.now());
      return svar({ ok: true });
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
};

// ---------- Hubben: pushkoderna i SQLite ----------
// koder  token, lang, best (bästa bana), tz (minuter), sedd (ms, senast appen öppnades),
//        skickat (ms, senaste push), steg (0/1/2: vilka «Vi saknar dig» som gått ut sedan sedd), nyhet (1 = nya världen skickad)
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS koder (token TEXT PRIMARY KEY, lang TEXT NOT NULL, best INTEGER NOT NULL, tz INTEGER NOT NULL,
        sedd INTEGER NOT NULL, skickat INTEGER, steg INTEGER NOT NULL DEFAULT 0, nyhet INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS koder_sedd ON koder (sedd);`);
  }
  // Kontots fem gratis cron-triggers är slut (Cloudflare 10072), så hubben väcker sig själv varje timme.
  async alarm() {
    try { await tillbaka(this.env, Date.now(), this); }
    finally { if (this.antal() > 0) await this.ctx.storage.setAlarm(Date.now() + H); }
  }
  antal() { return this.sql.exec('SELECT COUNT(*) AS n FROM koder').one().n; }
  async spara(token, lang, best, tz, nu) {
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + H);
    // appen öppnad: senast sedd = nu och «Vi saknar dig» börjar om från början; nya världen-notisen går bara en gång
    this.sql.exec(`INSERT INTO koder (token, lang, best, tz, sedd) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(token) DO UPDATE SET lang = excluded.lang, best = MAX(koder.best, excluded.best), tz = excluded.tz, sedd = excluded.sedd, steg = 0`,
      token, lang, best, tz, nu);
  }
  glom(tokens) { let n = 0; for (const t of tokens) n += this.sql.exec('DELETE FROM koder WHERE token = ?', t).rowsWritten; return n; }
  skickat(lista, nu) {
    for (const p of lista) {
      this.sql.exec('UPDATE koder SET skickat = ?, steg = MAX(steg, ?), nyhet = MAX(nyhet, ?) WHERE token = ?', nu, p.steg | 0, p.typ === 'nyhet' ? 1 : 0, p.token);
    }
  }
  // vilka som ska få en push nu: [{token, lang, best, typ, steg}]
  plan(nu, lansering, stada = true) {
    if (stada) this.sql.exec('DELETE FROM koder WHERE sedd < ?', nu - GLOM);   // inte från /test/plan (låtsastid)
    const rader = this.sql.exec('SELECT token, lang, best, tz, sedd, steg, nyhet FROM koder WHERE sedd < ? AND (skickat IS NULL OR skickat < ?) LIMIT 1000',
      nu - TYST, nu - MELLAN).toArray();
    const nyhetNu = lansering != null && nu >= lansering && nu < lansering + NYHET_DAGAR;
    const ut = [];
    for (const r of rader) {
      const h = lokalTimme(nu, r.tz);
      if (h < 17 || h >= 20) continue;
      const borta = nu - r.sedd;
      const steg = borta >= STEG2 ? 2 : borta >= STEG1 ? 1 : 0;   // vilken «Vi saknar dig» som är på tur
      // nya världen: spelat (bana 1 klar), inte nått bana 101, en gång. Räknas också som dagens «Vi saknar dig».
      if (nyhetNu && !r.nyhet && r.best >= 2 && r.best <= 100) ut.push({ token: r.token, lang: r.lang, best: r.best, typ: 'nyhet', steg });
      else if (r.steg < steg && borta < SLUTA) ut.push({ token: r.token, lang: r.lang, best: r.best, typ: steg === 2 ? 'd21' : 'd14', steg });
    }
    return ut;
  }
}
