// 1.3 utbyggnaderna (rapportens s1–s9): lägena, dagliga gåvan, lägret, vapennivåerna, befälhavarens förmåga och
// eventveckan. Bara regler och sparning här (ingen grafik), så att allt går att prova i node. main.js ritar rutorna.
import { C, levelKind, SKINS } from './config.js';
import { setMode } from './level.js';

const H = 3600e3, DAG = 864e5;
export const utcDag = (t = Date.now()) => Math.floor(t / DAG);                         // samma dag för alla (topplistan)
export const lokalDag = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAG);
export const banMynt = l => 15 + 12 * Math.pow(C.COIN_G, l - 1);                       // som levelCoins() i game.js

// ------------------------------------------------------------------ vad som är upplåst
// Lägena kommer efter guiden och de första banorna, så att en ny spelare bara ser det viktiga först
export const LAS = { daily: 5, endless: 6, rush: 11, math: 4, camp: 4, ability: 3, wlvl: 3, gift: 2, event: 3 };
export const upplast = (save, k) => (save.best || 1) >= LAS[k];

// ------------------------------------------------------------------ lägena
// mode = { id, stage, carry, score, level, seed, list } – nytt för varje körning, sparas inte
export const MODES = {
  // s1 dagens strid: samma bana (nummer och frö) för alla i dag. Poängen = soldater i mål.
  daily: { icon: '📅', board: 'dagens', single: true },
  // s3 ändlösa marschen: etapper som blir svårare, armén följer med. Poängen = meter.
  endless: { icon: '♾️', board: 'marschen' },
  // s8 bossrusningen: alla besegrade bossar i rad med samma armé. Poängen = bossar.
  rush: { icon: '👹', board: 'bossrusning' },
  // s5 eventveckan: fem etapper med ×5-portar och Titanen sist
  event: { icon: '⚡', single: true },
};
export function dagensBana(dag = utcDag()) { return { level: 5 + ((dag * 7) % 10), seed: (dag * 7919) % 2147483647 }; }
export function bossar(best) { const l = []; for (let i = 10; i < best && i <= 130; i += 5) if (levelKind(i) !== 'normal') l.push(i); return l; }

// mode → bana: nummer, frö och flaggor för level.js
export function stageOf(save, M) {
  if (M.id === 'daily') { const d = dagensBana(); setMode({ kind: 'normal' }); return { level: d.level, seed: d.seed }; }
  if (M.id === 'endless') { setMode({ kind: 'normal', len: 0.55 }); return { level: 3 + 2 * (M.stage - 1) }; }
  if (M.id === 'rush') { const l = M.list[M.stage - 1]; setMode({ kind: levelKind(l), len: 0.3 }); return { level: l }; }
  if (M.id === 'event') {
    const L = eventNiva(save) + M.stage - 1, last = M.stage === EVENT.stages;
    setMode({ kind: last ? 'titan' : 'normal', x5: !last, len: last ? 0.4 : 0.6 });
    return { level: L, titan: last };
  }
  setMode({ math: !!save.math });
  return { level: save.level };
}
export const nyttLage = (save, id) => ({ id, stage: id === 'event' ? eventLage(save).stage : 1, carry: null, score: 0, meter: 0, list: id === 'rush' ? bossar(save.best) : null });
// en etapp vann: fortsätter läget? (marschen och rusningen fortsätter tills truppen faller eller bossarna är slut)
export function etappVann(M, g) {
  M.carry = Math.max(5, g.n);
  if (M.id === 'endless') { M.meter += Math.round(g.lv.finishZ * -1); M.score = M.meter; M.stage++; return true; }
  if (M.id === 'rush') { M.score = M.stage; M.stage++; return M.stage <= M.list.length; }
  if (M.id === 'daily') { M.score = g.n; return false; }
  if (M.id === 'event') { M.score = M.stage; return false; }
  return false;
}
export function etappFoll(M, g) { if (M.id === 'endless') { M.meter += Math.round(g.z * -1); M.score = M.meter; } }

// dagens strid: bästa resultatet i dag och belöningen första gången (två gånger banans mynt)
export function dagensResultat(save, n) {
  const d = utcDag();
  if (!save.daily || save.daily.dag !== d) save.daily = { dag: d, bast: 0, forsok: 0, betald: false };
  save.daily.forsok++;
  const nytt = n > save.daily.bast; if (nytt) save.daily.bast = n;
  let mynt = 0;
  if (n > 0 && !save.daily.betald) { save.daily.betald = true; mynt = Math.round(banMynt(dagensBana(d).level) * 2); save.coins += mynt; }
  return { nytt, bast: save.daily.bast, mynt };
}
export const dagensSpelad = save => save.daily?.dag === utcDag() && save.daily.forsok > 0;
export function rekord(save, id, v) { save.rek ||= {}; const ny = v > (save.rek[id] || 0); if (ny) save.rek[id] = v; return ny; }

// ------------------------------------------------------------------ s5 eventveckan «Titanens rike» (som händelsen i App Store)
export const EVENT = { id: 'titan', start: Date.UTC(2026, 11, 21, 8), slut: Date.UTC(2027, 0, 20, 8), stages: 5, skin: 'titanvakt', mynt: 2000 };
export const eventAktiv = (t = Date.now()) => !!globalThis.__eventTest || (t >= EVENT.start && t < EVENT.slut);
// banorna följer spelarens nivå, så att eventet går att klara för alla (minst bana 4, högst 60)
export const eventNiva = save => Math.max(4, Math.min(60, (save.best || 1) - 2));
export function eventLage(save) { save.event ||= { id: EVENT.id, stage: 1, klar: false }; if (save.event.id !== EVENT.id) save.event = { id: EVENT.id, stage: 1, klar: false }; return save.event; }
export function eventVann(save) {
  const e = eventLage(save);
  if (e.klar) return { klar: true, ny: false };
  e.stage++;
  if (e.stage > EVENT.stages) { e.klar = true; save.skins.includes(EVENT.skin) || save.skins.push(EVENT.skin); save.coins += EVENT.mynt; return { klar: true, ny: true }; }
  return { klar: false };
}

// ------------------------------------------------------------------ s2 daglig gåva och svit
// Dag 1–7 i en svit. En missad dag förlåts en gång per vecka. Dag 5 = vapenlåda (delar + mynt), dag 7 = uniformen Veteranen.
export const GAVA = [1, 1.5, 2, 2.5, 'lada', 3, 'uniform'];
export function gavaLage(save, idag = lokalDag()) {
  const G = save.gava || { dag: 0, svit: 0, nad: false };
  if (G.dag === idag) return { kan: false, svit: G.svit, steg: ((G.svit - 1) % 7) + 1 };
  const glapp = idag - G.dag;
  const svit = G.dag && glapp === 1 ? G.svit + 1 : G.dag && glapp === 2 && !G.nad ? G.svit + 1 : 1;
  return { kan: true, svit, steg: ((svit - 1) % 7) + 1, forlat: !!G.dag && glapp === 2 && !G.nad, bruten: !!G.dag && svit === 1 && G.svit > 1 };
}
export function hamtaGava(save, idag = lokalDag()) {
  const L = gavaLage(save, idag); if (!L.kan) return null;
  const G = save.gava || {};
  const nad = L.forlat ? true : (L.steg === 1 ? false : !!G.nad);   // nåden räknas per vecka i sviten
  save.gava = { dag: idag, svit: L.svit, nad };
  const sak = GAVA[L.steg - 1], lc = banMynt(save.best || 1), ut = { steg: L.steg, svit: L.svit, mynt: 0, delar: 0, skin: null };
  if (typeof sak === 'number') ut.mynt = Math.round(lc * sak);
  else if (sak === 'lada') { ut.delar = 3; ut.mynt = Math.round(lc * 2); }
  else { ut.mynt = Math.round(lc * 3); if (!save.skins.includes('veteran')) { save.skins.push('veteran'); ut.skin = 'veteran'; } }
  save.coins += ut.mynt; save.parts = (save.parts || 0) + ut.delar;
  return ut;
}

// ------------------------------------------------------------------ s4 lägret mellan banorna
// Kasernen samlar soldater som följer med in i nästa bana, skattkammaren samlar mynt. Båda fylls i högst 8 timmar.
export const LAGER = [
  { id: 'kasern', icon: '🏰', per: l => 3 * l, max: 10, pris: l => Math.round(150 * Math.pow(1.7, l)) },     // soldater per timme
  { id: 'skatt', icon: '💰', per: (l, best) => Math.round(banMynt(best) * 0.12 * l), max: 10, pris: l => Math.round(200 * Math.pow(1.7, l)) },
];
export const TAK_H = 8;
export function lager(save) { save.camp ||= { kasern: 1, skatt: 1, t: { kasern: Date.now(), skatt: Date.now() } }; return save.camp; }
export function lagerHar(save, b, now = Date.now()) {
  const c = lager(save), l = c[b.id], h = Math.min(TAK_H, Math.max(0, (now - (c.t[b.id] || now)) / H));
  return { niva: l, perH: b.per(l, save.best || 1), har: Math.floor(b.per(l, save.best || 1) * h), full: h >= TAK_H, andel: h / TAK_H };
}
export function lagerHamta(save, id, now = Date.now()) {
  const b = LAGER.find(x => x.id === id), v = lagerHar(save, b, now).har; if (v <= 0) return 0;
  const c = lager(save); c.t[id] = now;
  if (id === 'kasern') save.reserve = Math.min(500, (save.reserve || 0) + v); else save.coins += v;
  return v;
}
export function lagerBygg(save, id, now = Date.now()) {
  const b = LAGER.find(x => x.id === id), c = lager(save), l = c[id];
  if (l >= b.max || save.coins < b.pris(l)) return false;
  lagerHamta(save, id, now);   // det som samlats hämtas först, sedan räknas nya takten
  save.coins -= b.pris(l); c[id] = l + 1; c.t[id] = now;
  return true;
}
export const lagerAttHamta = save => LAGER.some(b => lagerHar(save, b).andel >= 0.25 && lagerHar(save, b).har > 0);

// ------------------------------------------------------------------ s7 vapennivåer
// Varje vapen kan bli ★★★. Nivå 2 och 3 kostar mynt och delar (vapenlådor ger delar). Skadan ×1,25 per nivå.
export const WLVL = { max: 3, delar: [0, 0, 3, 6], mynt: l => [0, 0, 8, 20][l], skada: l => 1 + 0.25 * (l - 1) };
export const vapenNiva = (save, id) => (save.wlvl && save.wlvl[id]) || 1;
export function vapenPris(save, id) { const l = vapenNiva(save, id) + 1; return l > WLVL.max ? null : { niva: l, delar: WLVL.delar[l], mynt: Math.round(banMynt(save.best || 1) * WLVL.mynt(l)) }; }
export function vapenUpp(save, id) {
  const p = vapenPris(save, id); if (!p || (save.parts || 0) < p.delar || save.coins < p.mynt) return false;
  save.parts -= p.delar; save.coins -= p.mynt; save.wlvl ||= {}; save.wlvl[id] = p.niva; return true;
}
export const ladaDelar = (save, n = 1) => { save.parts = (save.parts || 0) + n; };

// ------------------------------------------------------------------ s6 befälhavarens förmåga
export const FORMAGOR = [
  { id: 'granat', icon: '💣', from: 3 },
  { id: 'skold', icon: '🛡️', from: 12 },
  { id: 'forstarkning', icon: '📯', from: 20 },
];
export const LADDNING = 18;   // sekunder tills knappen är laddad igen
export const formagor = save => FORMAGOR.filter(f => (save.best || 1) >= f.from);
export const vald = save => { const f = formagor(save); return f.find(x => x.id === save.abil) || f[0] || null; };

// uniformerna som kommer med 1.3 (läggs till SKINS i config.js)
export const NYA_SKINS = [
  { id: 'veteran', icon: '🎖️', main: '#6b8e3a', dark: '#3a521c', how: { gift: 7 } },
  { id: 'titanvakt', icon: '⚡', main: '#4fd1ff', dark: '#1a5f86', how: { event: 'titan' } },
];
for (const s of NYA_SKINS) if (!SKINS.find(x => x.id === s.id)) SKINS.push(s);
