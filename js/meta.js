// ADD & CONQUER 1.2 — det som håller spelaren kvar mellan banorna (expansionen E2–E5):
//   medaljer (en samling på tolv), dagliga uppdrag, uniformer, köpen i appen och Game Center.
// Allt sparas i samma sparning som resten (main.js: save). Inget här får stoppa spelet: utan Apple-pluginerna
// (webben, proven) blir köpen «finns i appen» och Game Center gör ingenting.
import { MEDALS, MEDAL_COINS, SET_COINS, SKINS, IAP, WEAPONS, GC_PREFIX, GC_BOARD } from './config.js';

const plug = n => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.[n] || null : null; } catch { return null; } };
const stat = n => { try { window.stats8?.h(n); } catch { /* ingen statistik */ } };

export function initMeta(save) {
  save.medals ||= []; save.skins ||= ['bla']; save.skin ||= 'bla'; save.bought ||= []; save.seen ||= {};
  save.gatesTotal |= 0; save.coinsTotal |= 0; save.missionsDone |= 0; save.missionDays |= 0;
}

// ------------------------------------------------------------------ medaljerna
// ctx = { maxArmy } från banan som just spelades. Ger listan med nya medaljer (och om samlingen blev hel).
export function checkMedals(save, ctx = {}) {
  const b = save.best, have = new Set(save.medals), fresh = [];
  const ok = {
    first: b > 1, boss1: b > 10, big25: b > 25, half: b > 50, mega: b > 100, krist: b > 110, titan: b > 130,
    arsenal: WEAPONS.every(w => save.weapons.includes(w.id)),
    army1k: (ctx.maxArmy | 0) >= 1000 || save.army1k,
    gates: save.gatesTotal >= 500, daily: save.missionsDone >= 10, rich: save.coinsTotal >= 10000,
  };
  if (ctx.maxArmy >= 1000) save.army1k = true;
  for (const m of MEDALS) if (ok[m.id] && !have.has(m.id)) { save.medals.push(m.id); save.coins += MEDAL_COINS; fresh.push(m); gcAchieve(m.gc); }
  let set = false;
  if (fresh.length && save.medals.length === MEDALS.length) { save.coins += SET_COINS; set = true; if (!save.skins.includes('guld')) save.skins.push('guld'); stat('samling_klar'); }
  return { fresh, set };
}

// ------------------------------------------------------------------ uniformerna
export function skinOwned(save, s) {
  const h = s.how;
  if (h === 'free' || save.skins.includes(s.id)) return true;
  if (h.medal === 'alla' && save.medals.length === MEDALS.length) return true;
  if (h.medal && save.medals.includes(h.medal)) return true;
  if (h.iap && save.bought.includes(h.iap)) return true;
  if (h.iap && Object.entries(IAP).some(([k, p]) => save.bought.includes(k) && (p.skin === s.id || p.skins?.includes(s.id)))) return true;
  if (h.missions && save.missionDays >= h.missions) return true;
  return false;
}
export const skinById = id => SKINS.find(s => s.id === id) || SKINS[0];

// ------------------------------------------------------------------ dagliga uppdrag
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function rng(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
// tre uppdrag per dag, samma hela dagen. Målen följer hur långt spelaren har kommit.
export function missions(save) {
  const day = today();
  if (save.mis?.day === day) return save.mis;
  const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const r = rng(seed * 2654435761), lv = save.best, ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const pool = [
    { k: 'win', goal: ri(2, 3) },
    { k: 'gates', goal: ri(3, 6) * 5 },
    { k: 'kill', goal: Math.round(Math.min(5000, 150 + lv * 25) / 50) * 50 },
    { k: 'barrels', goal: ri(3, 6) },
    ...(lv >= 2 ? [{ k: 'crates', goal: ri(1, 2) }] : []),
  ];
  const list = [];
  while (list.length < 3) { const p = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({ ...p, n: 0, done: false }); }
  save.mis = { day, list, all: false };
  return save.mis;
}
// räkna en händelse (win, gates, kill, barrels, crates). Ger uppdragen som just blev klara.
export function missionTick(save, k, n = 1) {
  const M = missions(save), done = [];
  for (const m of M.list) if (m.k === k && !m.done) { m.n = Math.min(m.goal, m.n + n); if (m.n >= m.goal) { m.done = true; done.push(m); } }
  return done;
}
// belöningen följer banans mynt: ett uppdrag ≈ en och en halv bana, alla tre + bonus ≈ sju banor (köpen är fortfarande värda sitt pris)
export const missionReward = (save, levelCoins) => Math.round(levelCoins * 1.5);
export const missionBonus = levelCoins => Math.round(levelCoins * 3);
// betala ut klara uppdrag (görs när banan är slut). Ger { coins, all }
export function missionPay(save, levelCoins) {
  const M = missions(save);
  let coins = 0, all = false;
  for (const m of M.list) if (m.done && !m.paid) { m.paid = true; coins += missionReward(save, levelCoins); save.missionsDone++; stat('uppdrag_klart'); }
  if (!M.all && M.list.every(m => m.done)) { M.all = true; all = true; coins += missionBonus(levelCoins); save.missionDays++; }
  save.coins += coins;
  return { coins, all };
}

// ------------------------------------------------------------------ köpen (E4) via @capgo/native-purchases
export const iapApp = () => !!plug('NativePurchases');
let prices = null;
export async function loadPrices() {
  const P = plug('NativePurchases');
  if (!P) return null;
  if (prices) return prices;
  try {
    const r = await P.getProducts({ productIdentifiers: Object.values(IAP).map(p => p.sku), productType: 'inapp' });
    const m = {};
    for (const x of r?.products || []) if (x?.identifier) m[x.identifier] = String(x.priceString || '');
    prices = Object.keys(m).length ? m : null;   // tomt svar: fråga igen nästa gång
  } catch { prices = null; }
  return prices;
}
export const owned = (save, key) => IAP[key].once && save.bought.includes(key);
// ge innehållet i ett köp
export function grant(save, key) {
  const p = IAP[key];
  if (p.once && save.bought.includes(key)) return false;
  if (p.once) save.bought.push(key);
  if (p.coins) save.coins += p.coins;
  for (const w of p.weapons || []) if (!save.weapons.includes(w)) save.weapons.push(w);
  for (const s of [p.skin, ...(p.skins || [])]) if (s && !save.skins.includes(s)) save.skins.push(s);
  if (p.skin) save.skin = p.skin;
  return true;
}
// en transaktion från Apple bokförs en gång: köpet kommer både som svar från köprutan och som transactionUpdated
function book(save, tx) {
  const key = Object.keys(IAP).find(k => IAP[k].sku === tx?.productIdentifier);
  if (!key || tx.revocationDate) return null;
  const id = String(tx.transactionId || '');
  save.tx = Array.isArray(save.tx) ? save.tx : [];
  if (id && save.tx.includes(id)) return null;
  if (id) save.tx = [...save.tx, id].slice(-200);
  return grant(save, key) ? key : null;
}
// köp som blir klara senare (en förälder godkänner, kortet byts, appen stängdes mitt i köpet)
export function listenPurchases(save, onBought) {
  const P = plug('NativePurchases');
  try { P?.addListener?.('transactionUpdated', tx => { const key = book(save, tx); if (key) onBought(key); }); } catch { /* äldre app */ }
}
// köp: 'ok' | 'cancel' | 'pending' | 'fail' | 'web' | 'owned'
export async function buy(save, key) {
  const P = plug('NativePurchases');
  if (!P) return 'web';
  if (owned(save, key)) return 'owned';
  try {
    const tx = await P.purchaseProduct({ productIdentifier: IAP[key].sku, productType: 'inapp', quantity: 1, isConsumable: !IAP[key].once });
    if (tx && tx.productIdentifier && tx.productIdentifier !== IAP[key].sku) return 'fail';
    if (tx?.transactionId) book(save, tx); else grant(save, key);
    stat('kop');
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    if (/pending/i.test(m)) return 'pending';
    if (/cancel/i.test(m)) return 'cancel';
    return 'fail';
  }
}
// återställ engångsköpen. tyst = vid start (ingen inloggningsruta). Ger antalet som kom tillbaka eller -1 vid fel.
export async function restore(save, tyst) {
  const P = plug('NativePurchases');
  if (!P) return -1;
  try {
    if (!tyst) await P.restorePurchases();
    const r = await P.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) {
      const key = Object.keys(IAP).find(k => IAP[k].sku === tx?.productIdentifier);
      if (!key || !IAP[key].once || tx.revocationDate || save.bought.includes(key)) continue;
      grant(save, key); n++;
    }
    return n;
  } catch { return -1; }
}

// ------------------------------------------------------------------ Game Center (eget plugin, ios-linux/mall/GameCenterPlugin.swift)
const GC = () => plug('GameCenter') || globalThis.__gcTest || null;
let gcIn = false;
export async function gcSignIn() { const g = GC(); if (!g) return; try { gcIn = !!(await g.signIn())?.inloggad; } catch { gcIn = false; } }
export const gcApp = () => !!GC();
export function gcAchieve(id) { const g = GC(); if (!g || !gcIn) return; g.reportAchievement({ id: GC_PREFIX + id, percent: 100 }).catch(() => {}); }
// 1.3 (s1, s3, s8): topplistorna för dagens strid, marschen och bossrusningen
export function gcPost(board, score) { const g = GC(); if (!g || !gcIn) return; g.submitScore({ leaderboardId: GC_PREFIX + board, score: Math.max(1, Math.round(score)) }).catch(() => {}); }
export function gcScore(best) { const g = GC(); if (!g || !gcIn) return; g.submitScore({ leaderboardId: GC_BOARD, score: Math.max(1, best - 1) }).catch(() => {}); }
export async function gcShow() { const g = GC(); if (!g) return false; try { const r = await g.show(); if (r?.ok && !r.inloggning) gcIn = true; return !!r?.ok; } catch { return false; } }
// efter inloggningen: skicka allt som redan är klart (medaljer från före 1.2, bästa banan)
export function gcSync(save) { if (!gcIn) return; for (const m of MEDALS) if (save.medals.includes(m.id)) gcAchieve(m.gc); gcScore(save.best); }
