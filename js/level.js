// SIFFERKRIGET — banorna. Samma bana ur samma nummer. Vägen går mot -z.
import { C, WEAPONS, levelKind, BOSSES } from './config.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export const applyOp = (n, op, v) => Math.max(0, Math.min(C.MAX_ARMY, Math.floor(
  op === '+' ? n + v : op === '-' ? n - v : op === 'x' ? n * v : n / v)));

// Banan beror bara på numret, inte på spelarens uppgraderingar (Carl 2026-12-08: «man ska ju dö … runt bana 15, handla
// förbättringar, komma 2–4 banor längre»). Fienderna räknas mot en tänkt trupp som börjar med REF soldater, och STR växer
// med banan. Uppgraderingarna gör alltså spelaren starkare än den tänkta truppen. Ger { objs, length, bossHp }
export const REF = 5;
// S = en röd soldats styrka, mätt i den blå soldatens skada. Den växer med GROW per bana, lite fortare än skadan hos en
// spelare som köper för mynten (varje skadeuppgradering ger ×1.18). Förr eller senare faller truppen, köper en
// uppgradering för mynten och kommer ett par banor längre (Carl 2026-12-08). RATE = samma spelares eldtakt.
export const K = { STR: 3.3, GROW: 1.062, EARLY: 0.14, BOSS: 0.7, RATE: 1.031, ARMY: 1.0, FORT: 2.6, LEN: 4, FOE: 0.8, FORLAT: 0.3 };
// de första banorna är snällare (man har inget bra vapen än): full styrka från bana 15
export const strength = level => K.STR * Math.pow(K.GROW, level - 1) * Math.min(1, K.EARLY + (1 - K.EARLY) * (level - 1) / 14);
export const rateRef = level => Math.pow(K.RATE, level - 1);
export const tune = o => Object.assign(K, o);
// 1.3 lägena (rapportens s1–s9): sätts av js/modes.js före varje bana och nollas i karriären
//   kind: tvinga bansort (normal i ändlösa marschen, en boss i bossrusningen)   math: svårare tal (÷3, ×4, tre portar)
//   gammal: banlängden och reglerna från före balansrundan (marschen och bossrusningen, så att rekorden går att jämföra)
//   x5: eventveckans ×5-portar   len: banans längd gånger detta
export const MODE = { kind: null, math: false, x5: false, len: 1, gammal: false };
export const setMode = (o = {}) => Object.assign(MODE, { kind: null, math: false, x5: false, len: 1, gammal: false }, o);
// Balansrundan 23 dec 2026: banans delar (portar, arméer …) i karriären, dagens strid och eventet. Bana 1–3 tar ungefär en minut
// och från bana 13 ungefär två. Förut växte det till 44 delar (fem minuter), och en förlust sent kostade hela passet.
export const DELAR = { min: 8, per: 0.5, max: 13 };
export const delar = level => Math.min(DELAR.max, DELAR.min + Math.max(0, level - 3) * DELAR.per);
// Truppen ska hålla sig kring en lagom storlek, annars skenar den på de långa banorna: är den stor kommer det fler
// dåliga val och färre gånger-portar, är den liten tvärtom.
export const target = level => 40 + level * 12;
const BAD_SORTS = new Set(['minus', 'blandad']);
export function pickSort(n, level, rnd) {
  const hard = Math.min(1, (level - 1) / 12), pr = n / target(level), r = rnd();
  if (MODE.math && n >= 6 && level >= 2 && r < 0.4) return rnd() < 0.6 ? 'tre' : 'blandad';
  const bad2 = n >= 10 && level >= 2 ? Math.max(0.08, Math.min(0.6, 0.12 + hard * 0.1 + (pr - 1) * 0.3)) : 0;
  const g2 = pr > 1.5 ? 0.05 : 0.2;
  return r < bad2 ? 'minus' : r < bad2 + g2 ? 'ganger' : r < bad2 + g2 + 0.18 && level >= 2 ? 'blandad' : r < bad2 + g2 + 0.3 && level >= 3 ? 'tre' : 'latt';
}
// talen i en rad portar för en trupp på n soldater. Sorterna (Carl 2026-12-08: «mer negativa val … delat med och
// minus, delat med och gånger»):
//   lätt  = en bra mot en dålig       gånger = ×2 mot +tal, räkna vilken som ger mest
//   minus = ÷2 mot −tal, båda dåliga, räkna vilken som tar minst     blandad = ÷ mot ×, − mot ×, ÷ mot + …
//   tre   = tre portar över hela vägen
// ideal = truppen för den som valt rätt hela banan. Styrningen räknas på den större av de två, så den som räknat fel
// får ingen hjälp tillbaka (Carl 2026-12-08: «låt matten bestämma så att det blir svårt att komma vidare»), medan
// den som är för stor fortfarande bromsas.
export function rowOps(sort, n, level, rnd, ideal = n) {
  const hard = Math.min(1, (level - 1) / 12), pr = Math.max(n, ideal) / target(level);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
  const near = (x, lo = 3) => Math.max(lo, Math.round(x * (0.6 + rnd() * 0.8)));   // ungefär x: ibland bättre, ibland sämre
  const goodGate = () => rnd() < (pr > 1.2 ? 0.85 : 0.6) ? { op: '+', v: ri(4, 8 + level * 2) } : { op: 'x', v: rnd() < 0.92 || pr > 0.7 ? 2 : 3 };
  const badGate = () => rnd() < 0.6 ? { op: '-', v: Math.max(ri(4, 8 + level * 3), near(n * 0.3 * Math.min(2, pr))) } : { op: '/', v: rnd() < 0.85 ? 2 : 3 };
  // en jättetrupp får bara ÷ mot − (att räkna rätt där sparar mest), en pytteliten inga dubbla minus
  if (pr > 2 && sort !== 'first' && sort !== 'tre') sort = 'minus';
  if (n < 6 && BAD_SORTS.has(sort)) sort = 'latt';
  let ops;
  if (sort === 'first') ops = [{ op: '+', v: ri(5, 9) }, { op: '-', v: ri(2, 4) }];
  else if (sort === 'ganger') { const m = rnd() < 0.85 ? 2 : 3; ops = [{ op: 'x', v: m }, { op: '+', v: near(n * (m - 1)) }]; }
  else if (sort === 'minus') { const d = rnd() < 0.8 ? 2 : 3; ops = [{ op: '/', v: d }, { op: '-', v: near(n - n / d) }]; }
  else if (sort === 'blandad') ops = [pick([{ op: '/', v: 2 }, { op: '-', v: near(n * 0.4) }]), pick([{ op: 'x', v: 2 }, { op: '+', v: near(n * 0.7) }])];
  else if (sort === 'tre') ops = [goodGate(), badGate(), pr > 1 || rnd() < 0.5 ? badGate() : goodGate()];
  else ops = [goodGate(), rnd() < 0.35 + hard * 0.4 + Math.max(0, pr - 1) * 0.3 ? badGate() : goodGate()];
  // stor trupp: gånger blir plus, jättestor: bara dåliga portar
  if (pr > 1.5) ops = ops.map(o => o.op === 'x' ? { op: '+', v: ri(4, 8 + level * 2) } : o);
  if (pr > 3) ops = ops.map(o => o.op === '+' ? badGate() : o);
  // ett minus tar aldrig hela truppen
  ops = ops.map(o => o.op === '-' && sort !== 'first' ? { op: '-', v: Math.min(o.v, Math.max(2, Math.floor(n * 0.85))) } : o);
  // matteläget: ÷3 och ×4 i stället för ÷2 och ×2 (pickSort ger dessutom oftare tre portar)
  if (MODE.math && sort !== 'first') {
    ops = ops.map(o => o.op === 'x' && rnd() < 0.6 ? { op: 'x', v: pr > 1.2 ? 3 : 4 } : o.op === '/' && rnd() < 0.6 ? { op: '/', v: 3 } : o);
  }
  // eventveckan: en ×5-port i var tredje rad (en jättestor trupp får ingen)
  if (MODE.x5 && sort !== 'first' && pr < 2 && rnd() < 0.34) ops[0] = { op: 'x', v: 5 };
  return ops.sort(() => rnd() - 0.5);
}

// Varje försök slumpar en ny bana (Carl 2026-12-08: «banorna … behöver slumpas fram»). Svårigheten beror ändå bara på
// numret: samma styrka och samma sorts portar, men i ny ordning och med nya tal. seed ger samma bana igen (för proven).
export function makeLevel(level, seed = Math.floor(Math.random() * 2147483647)) {
  const start = REF, S = strength(level);
  const AM = 1 + (K.ARMY - 1) * Math.max(0, Math.min(1, (level - 8) / 12));   // arméerna växer in från bana 8 till 20
  const rnd = mulberry32(seed ^ (level * 7919 + 13));
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const objs = [];
  const H = C.ROAD_W / 2, L3 = C.ROAD_W / 3 - H;   // lanes: [-5,-1.67] [-1.67,1.67] [1.67,5]
  let z = -26, est = start, id = 1;
  // est = den tänkta truppen just före saken (bästa valet i varje rad). Spelet storleksbestämmer arméerna och lådorna
  // först när de nästan syns, efter hur stor truppen hade varit för den som räknat rätt (cf/cp = andel av den)
  const add = o => { o.id = id++; if (o.est == null) o.est = est; objs.push(o); return o; };
  const hard = Math.min(1, (level - 1) / 12), cap = 4000;
  const ARMY_MAX = 3000;   // så stor blir en röd armé högst; sedan växer bara styrkan (S)
  const lc = 15 + 12 * Math.pow(C.COIN_G, level - 1);   // mynt per bana (som i game.js)
  const fireAt = n => C.FIRE_BASE + C.FIRE_PER * Math.min(n, C.FIRE_CAP);
  // portarna styr truppen mot target(level), så fienderna räknas mot den (eller mot uppskattningen om den är större)
  const T = target(level), B0 = () => Math.max(est, T * 0.7);

  // en rad portar: sorten bestäms här, talen när raden syns (rowOps, efter truppens storlek just då)
  let pairs = 0, rowId = 0;
  function gateRow() {
    const first = pairs++ < 2 && level <= 3;   // de första portarna: ett plus mot ett minus, så att man förstår idén direkt
    const sort = first ? 'first' : pickSort(est, level, rnd);
    const row = ++rowId, est0 = est, ops = rowOps(sort, est, level, rnd), w = C.ROAD_W / ops.length;
    ops.forEach((o, i) => add({ kind: 'gate', x0: -H + w * i, x1: -H + w * (i + 1), z, ...o, row, sort, rev: 0 }));
    const res = ops.map(o => applyOp(est, o.op, o.v)), hi = Math.max(...res), lo = Math.min(...res);
    est = Math.min(cap, Math.max(3, hi));   // den som räknar rätt tar alltid den bästa porten
    for (const o of objs) if (o.row === row) o.ideal = est0;
  }
  function gatePair() { gateRow(); z -= 30; }
  // tre rader tätt efter varandra: man hinner bara räkna snabbt
  function gauntlet() { const n = ri(3, 4); for (let i = 0; i < n; i++) { gateRow(); z -= 15; } z -= 12; }
  // reklamfilmens bild: en rad +1-portar i ena kanten, en röd armé i mitten och en tunna som spärrar storportarna
  function triple() {
    const side = rnd() < 0.5 ? -1 : 1;
    const colX = side < 0 ? [-H, L3] : [-L3, H], bigX = side < 0 ? [-L3, H] : [-H, L3];
    // en lång rad +1:or tätt efter varandra (reklamfilmens kännetecken)
    const n = ri(16, 22), small = level >= 4 && rnd() < 0.5 ? 2 : 1, len = Math.max(34, 8 + n * 2.3);
    for (let i = 0; i < n; i++) add({ kind: 'gate', x0: colX[0], x1: colX[1], z: z - 3 - i * 2.3, op: '+', v: small, small: 1 });
    const army = Math.min(ARMY_MAX, Math.max(8, Math.round((B0() * (0.7 + hard * 0.5) + level * 4) * AM)));
    add({ kind: 'army', tough: S, x0: L3, x1: -L3, z: z - 4, count: army, cf: army / B0(), cmin: 8, depth: Math.min(len - 8, Math.max(4, army / 9)), march: 0 });
    const bx = (bigX[0] + bigX[1]) / 2;
    add({ kind: 'barrel', x: bx, z: z - 3, r: 1.1, hp: Math.round(fireAt(B0()) * (1.8 + hard * 0.8) * S * rateRef(level)), mhp: 0, coins: Math.round(lc * 0.12) });
    const bigN = ri(3, 5), bigV = Math.round(8 + level * 5 + rnd() * 10);
    for (let i = 0; i < bigN; i++) add({ kind: 'gate', x0: bigX[0], x1: bigX[1], z: z - 9 - i * 3.4, op: '+', v: bigV, big: 1 });
    add({ kind: 'lanes', z0: z + 1, z1: z - len, xs: [L3, -L3] });   // väggar mellan filerna
    est = Math.min(cap, est + Math.max(n * small, bigN * bigV * 0.45));   // försiktigt: tunnan kan vara för seg, då blir det +1-raden
    z -= len + 16;
  }
  function army() {
    const count = Math.min(ARMY_MAX, Math.max(6, Math.round(B0() * (0.35 + hard * 0.35 + rnd() * 0.15) * AM)));
    add({ kind: 'army', tough: S, x0: -H + 0.4, x1: H - 0.4, z, count, cf: count / B0(), cmin: 6, depth: Math.min(25, Math.max(2.5, count / 22)), march: 1.4 });
    est = Math.max(3, Math.round(est - count * 0.7));
    z -= 26 + count / 22;
  }
  function barrels() {
    const n = ri(1, 3);
    const xs = [-3.2, 0, 3.2].sort(() => rnd() - 0.5).slice(0, n);
    for (const x of xs) add({ kind: 'barrel', x, z: z - rnd() * 6, r: 1.1, hp: Math.round(fireAt(B0()) * (1.2 + hard) * S * rateRef(level)), coins: Math.round(lc * 0.06) });
    z -= 24;
  }

  // hela vägen full av röda soldater i vågor, inga filer att gömma sig i (Carl 2026-12-08). Fler men svagare soldater
  // (2,5 gånger så många, 0,4 av styrkan), så att det ser ut som ett hav av röda
  function horde() {
    const waves = ri(3, 5), tot = B0() * (0.9 + hard * 0.4) * AM;
    for (let i = 0; i < waves; i++) {
      const count = Math.min(ARMY_MAX, Math.max(15, Math.round(2.5 * tot / waves * (0.7 + rnd() * 0.6))));
      const depth = Math.min(25, Math.max(3, count / 20));
      add({ kind: 'army', tough: S * 0.4, x0: -H + 0.2, x1: H - 0.2, z, count, cf: count / B0(), cmin: 15, depth, march: 1.6, horde: i === 0 ? 1 : 2 });
      z -= depth + 6 + rnd() * 6;
    }
    est = Math.max(3, Math.round(est - tot * 0.6));
    z -= 22;
  }

  // vapenlådan: truppen måste springa in i den och offra soldater (hp = priset). Har man redan ett bättre vapen blir det mynt.
  // Skotten sänker priset (Carl 2026-12-08: «man ska kunna skjuta på lådan så man behöver offra mindre … den ska börja
  // högre»): priset börjar dubbelt så högt, och den tänkta truppen skjuter bort ungefär hälften innan den är framme.
  // Lägre än en femtedel går det inte, något måste offras.
  function crate() {
    const can = WEAPONS.filter(w => w.tier > 0 && w.from <= level);
    const w = rnd() < 0.4 ? can[can.length - 1] : pick(can);
    const x = pick([-3.2, 3.2]);
    const price = Math.round(B0() * (0.8 + hard * 0.3) + 16 + level * 3);
    const armor = fireAt(B0()) * 3.5 * S * rateRef(level) / (price * 0.55);   // skada per soldat som skjuts bort
    add({ kind: 'crate', x, z: z - 4, r: 1.0, hp: price, min: Math.ceil(price * 0.2), armor, cp: price / B0(), ak: armor * price, weapon: w.id, coins: Math.round(lc * 0.3) });
    z -= 26;
  }

  // slutstriden på en vanlig bana: en bred röd armé strax före mållinjen
  function fortress() {
    const count = Math.min(ARMY_MAX, Math.max(10, Math.round(B0() * (0.45 + hard * 0.3) * AM * (1 + (K.FORT - 1) * Math.min(1, level / 15)))));
    add({ kind: 'army', tough: S, x0: -H + 0.4, x1: H - 0.4, z, count, cf: count / B0(), cmin: 10, depth: Math.min(25, Math.max(3, count / 20)), march: 1.2, fort: 1 });
    z -= 18 + count / 20;
  }

  // banans ordning slumpas (Carl 2026-12-08: «banorna … funkar på samma sätt», «mycket längre, tänk 4 gånger»).
  // Tunga delar (armé, horde, filerna) kommer aldrig två i rad, och vapenlådor finns inte alltid.
  const kind = MODE.kind || levelKind(level);
  // 1.3 (rapporten m14): bana 1–3 på 45–60 sekunder (bana 1 tog 109 s), sedan växer längden tillbaka till den gamla vid bana 8
  const SHORT = level === 3 ? 0.35 : level <= 2 ? 0.42 : Math.min(1, 0.42 + (level - 3) * 0.116);
  const segs = Math.max(6, Math.round((MODE.gammal ? K.LEN * (5 + Math.min(6, Math.floor(level / 3))) * SHORT : delar(level)) * MODE.len));
  const heavy = new Set([army, horde, triple]);
  const pool = [[gatePair, 30], [gauntlet, level >= 2 ? 10 : 0], [army, 15], [horde, level >= 5 ? 8 : 0], [barrels, 11], [triple, 11]];
  const wsum = pool.reduce((s, p) => s + p[1], 0);
  const draw = () => { let r = rnd() * wsum; for (const [f, w] of pool) if ((r -= w) < 0) return f; return gatePair; };
  const plan = [gatePair, gatePair];
  while (plan.length < segs) {
    let f = draw();
    while (heavy.has(f) && heavy.has(plan[plan.length - 1])) f = draw();
    plan.push(f);
  }
  // 0–2 vapenlådor på slumpade ställen (ingen på bana 1)
  const r0 = rnd(), crates = level < 2 ? 0 : r0 < 0.3 ? 0 : r0 < 0.8 ? 1 : 2;
  for (let i = 0; i < crates; i++) plan.splice(2 + Math.floor(rnd() * (plan.length - 3)), 0, crate);
  plan.push(gatePair, kind === 'normal' ? fortress : army);
  for (const f of plan) f();

  for (const o of objs) if (o.kind === 'barrel' || o.kind === 'crate') o.mhp = o.hp;
  const fire = (C.FIRE_BASE + C.FIRE_PER * Math.min(est, C.FIRE_CAP));
  const B = BOSSES[kind] || BOSSES.boss;
  const bossHp = kind === 'normal' ? 0 : Math.round((fire * 10 + 60) * S * rateRef(level) * B.hp * K.BOSS);
  return { objs, seed, kind, S, T, length: -z + 10, finishZ: z - 4, bossZ: z - 22 - (B.scale - 2.3) * 4, bossHp, est };
}
