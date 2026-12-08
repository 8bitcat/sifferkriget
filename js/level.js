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
export const K = { STR: 5, GROW: 1.062, EARLY: 0.22, BOSS: 0.7, RATE: 1.031, ARMY: 1.0, FORT: 2.6 };
// de första banorna är snällare (man har inget bra vapen än): full styrka från bana 15
export const strength = level => K.STR * Math.pow(K.GROW, level - 1) * Math.min(1, K.EARLY + (1 - K.EARLY) * (level - 1) / 14);
export const rateRef = level => Math.pow(K.RATE, level - 1);
export const tune = o => Object.assign(K, o);
export function makeLevel(level) {
  const start = REF, S = strength(level);
  const AM = 1 + (K.ARMY - 1) * Math.max(0, Math.min(1, (level - 8) / 12));   // arméerna växer in från bana 8 till 20
  const rnd = mulberry32(level * 7919 + 13);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const objs = [];
  const H = C.ROAD_W / 2, L3 = C.ROAD_W / 3 - H;   // lanes: [-5,-1.67] [-1.67,1.67] [1.67,5]
  let z = -26, est = start, id = 1;
  const add = o => { o.id = id++; objs.push(o); return o; };
  const hard = Math.min(1, (level - 1) / 12), cap = 4000;
  const ARMY_MAX = 3000;   // så stor blir en röd armé högst; sedan växer bara styrkan (S)
  const lc = 15 + 12 * Math.pow(C.COIN_G, level - 1);   // mynt per bana (som i game.js)
  const fireAt = n => C.FIRE_BASE + C.FIRE_PER * Math.min(n, C.FIRE_CAP);

  const goodGate = () => rnd() < 0.6 ? { op: '+', v: ri(4, 8 + level * 2) } : { op: 'x', v: rnd() < 0.92 ? 2 : 3 };
  const badGate = () => rnd() < 0.7 ? { op: '-', v: ri(4, 8 + level * 3) } : { op: '/', v: 2 };

  let pairs = 0;
  function gatePair() {
    // de första portarna: ett plus mot ett minus, så att man förstår idén direkt
    const first = pairs++ < 2 && level <= 3;
    const a = first ? { op: '+', v: ri(5, 9) } : goodGate(), b = first ? { op: '-', v: ri(2, 4) } : rnd() < 0.35 + hard * 0.4 ? badGate() : goodGate();
    const flip = rnd() < 0.5;
    const L = flip ? a : b, R = flip ? b : a;
    add({ kind: 'gate', x0: -H, x1: 0, z, ...L });
    add({ kind: 'gate', x0: 0, x1: H, z, ...R });
    const hi = Math.max(applyOp(est, L.op, L.v), applyOp(est, R.op, R.v)), lo = Math.min(applyOp(est, L.op, L.v), applyOp(est, R.op, R.v));
    est = Math.min(cap, Math.round(hi * 0.8 + lo * 0.2));
    z -= 30;
  }
  // reklamfilmens bild: en rad +1-portar i ena kanten, en röd armé i mitten och en tunna som spärrar storportarna
  function triple() {
    const side = rnd() < 0.5 ? -1 : 1;
    const colX = side < 0 ? [-H, L3] : [-L3, H], bigX = side < 0 ? [-L3, H] : [-H, L3];
    // en lång rad +1:or tätt efter varandra (reklamfilmens kännetecken)
    const n = ri(16, 22), small = level >= 4 && rnd() < 0.5 ? 2 : 1, len = Math.max(34, 8 + n * 2.3);
    for (let i = 0; i < n; i++) add({ kind: 'gate', x0: colX[0], x1: colX[1], z: z - 3 - i * 2.3, op: '+', v: small, small: 1 });
    const army = Math.min(ARMY_MAX, Math.max(8, Math.round((est * (0.7 + hard * 0.5) + level * 4) * AM)));
    add({ kind: 'army', tough: S, x0: L3, x1: -L3, z: z - 4, count: army, depth: Math.min(len - 8, Math.max(4, army / 9)), march: 0 });
    const bx = (bigX[0] + bigX[1]) / 2;
    add({ kind: 'barrel', x: bx, z: z - 3, r: 1.1, hp: Math.round(fireAt(est) * (1.8 + hard * 0.8) * S * rateRef(level)), mhp: 0, coins: Math.round(lc * 0.12) });
    const bigN = ri(3, 5), bigV = Math.round(8 + level * 5 + rnd() * 10);
    for (let i = 0; i < bigN; i++) add({ kind: 'gate', x0: bigX[0], x1: bigX[1], z: z - 9 - i * 3.4, op: '+', v: bigV, big: 1 });
    add({ kind: 'lanes', z0: z + 1, z1: z - len, xs: [L3, -L3] });   // väggar mellan filerna
    est = Math.min(cap, est + Math.max(n * small, bigN * bigV * 0.45));   // försiktigt: tunnan kan vara för seg, då blir det +1-raden
    z -= len + 16;
  }
  function army() {
    const count = Math.min(ARMY_MAX, Math.max(6, Math.round(est * (0.35 + hard * 0.35 + rnd() * 0.15) * AM)));
    add({ kind: 'army', tough: S, x0: -H + 0.4, x1: H - 0.4, z, count, depth: Math.min(25, Math.max(2.5, count / 22)), march: 1.4 });
    est = Math.max(3, est - count);
    z -= 26 + count / 22;
  }
  function barrels() {
    const n = ri(1, 3);
    const xs = [-3.2, 0, 3.2].sort(() => rnd() - 0.5).slice(0, n);
    for (const x of xs) add({ kind: 'barrel', x, z: z - rnd() * 6, r: 1.1, hp: Math.round(fireAt(est) * (1.2 + hard) * S * rateRef(level)), coins: Math.round(lc * 0.06) });
    z -= 24;
  }

  // vapenlådan: truppen måste springa in i den och offra soldater (hp = priset). Har man redan ett bättre vapen blir det mynt.
  function crate() {
    const can = WEAPONS.filter(w => w.tier > 0 && w.from <= level);
    const w = rnd() < 0.6 ? can[can.length - 1] : pick(can);
    const x = pick([-3.2, 3.2]);
    const price = Math.round(est * (0.4 + hard * 0.15) + 8 + level * 1.5);
    add({ kind: 'crate', x, z: z - 4, r: 1.0, hp: price, weapon: w.id, coins: Math.round(lc * 0.3) });
    z -= 24;
  }

  // slutstriden på en vanlig bana: en bred röd armé strax före mållinjen
  function fortress() {
    const count = Math.min(ARMY_MAX, Math.max(10, Math.round(est * (0.45 + hard * 0.3) * AM * (1 + (K.FORT - 1) * Math.min(1, level / 15)))));
    add({ kind: 'army', tough: S, x0: -H + 0.4, x1: H - 0.4, z, count, depth: Math.min(25, Math.max(3, count / 20)), march: 1.2, fort: 1 });
    z -= 18 + count / 20;
  }

  const kind = levelKind(level);
  const plan = [gatePair, crate, gatePair, triple];
  const pool = [gatePair, gatePair, army, barrels, triple, army, crate];
  const segs = 5 + Math.min(6, Math.floor(level / 3));
  for (let i = 4; i < segs; i++) plan.push(pick(pool));
  plan.push(gatePair, kind === 'normal' ? fortress : army);
  for (const f of plan) f();

  for (const o of objs) if (o.kind === 'barrel' || o.kind === 'crate') o.mhp = o.hp;
  const fire = (C.FIRE_BASE + C.FIRE_PER * Math.min(est, C.FIRE_CAP));
  const B = BOSSES[kind] || BOSSES.boss;
  const bossHp = kind === 'normal' ? 0 : Math.round((fire * 10 + 60) * S * rateRef(level) * B.hp * K.BOSS);
  return { objs, kind, S, length: -z + 10, finishZ: z - 4, bossZ: z - 22 - (B.scale - 2.3) * 4, bossHp, est };
}
