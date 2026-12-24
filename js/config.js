// SIFFERKRIGET — spelets siffror samlade på ett ställe.
export const VERSION = '1.3.0';
// spelet på webben (GitHub Pages från main): självuppdateringens version.json och paket ligger här (js/appupdate.js)
export const WEB = 'https://8bitcat.github.io/sifferkriget/';

export const C = {
  ROAD_W: 10,            // vägens bredd (x från -5 till 5)
  SPEED: 7,            // truppen springer framåt, meter per sekund
  STEER: 1.0,            // hur mycket fingret flyttar truppen
  BULLET_SPEED: 48,
  BULLET_RANGE: 34,
  FIRE_BASE: 4,          // skott per sekund oavsett storlek …
  FIRE_PER: 0.16,        // … plus så här mycket per soldat (högst FIRE_CAP soldater räknas)
  FIRE_CAP: 70,
  GATE_HIT: 0.5,         // en träff på en +/−-port flyttar värdet så här mycket
  MELEE_RATE: 40,        // soldater som faller per sekund på varje sida när arméerna möts
  BARREL_CRUSH: 22,      // soldater som faller per sekund när truppen springer in i en tunna
  SHOW_MAX: 400,         // så många blå soldater ritas, fler räknas men syns inte
  MAX_ARMY: 9999,
  BOSS_REACH: 3.2,
  SIZE_AT: 130,          // så långt fram arméer och vapenlådor får sin storlek (de ritas först 110 m fram)
  REVEAL: 60,            // så långt fram en rad portar får sina tal (efter truppens storlek då)
  COIN_G: 1.075,         // mynten för en bana växer så här mycket per bana (priserna växer ×1.25 per uppgradering)
  LOST_K: 1.2,           // mynt när truppen faller: så stor del av banans mynt, gånger hur långt den kom (1.3, p3: var 3.0,
                         // så en förlust nära målet gav mer än en vinst)
  WIN_K: 1.0,            // 1.3 (p3): vinstens bonus efter hur många som kom fram, högst så stor del av banans mynt
  WIN_F: 0.3,            // bonusens lutning: WIN_F × log2(1 + överlevande/20) (botten: 0.3 gav 71 försök på bana 1–30, gamla reglerna 67)
  WIN_MIN: 0.25,         // minsta bonus, så att en vinst alltid ger mer än en förlust nära målet
};

// uppgraderingar mellan banorna: nivå 0.., priset växer med step per nivå (rakt, inte gånger), verkan gånger
// Balansrundan: från nivå 5 köps varje nivå i två halvor. Halvorna kostar tillsammans exakt lika mycket och ger exakt lika mycket
// som hela nivån gjorde förut, men något går att köpa ungefär dubbelt så ofta. Gamla sparningar har hela nivåer och påverkas inte.
export const HALV_FRAN = 5;
export const upgradeStep = l => l >= HALV_FRAN ? 0.5 : 1;
export const upgradeCost = (u, l) => {
  const hel = Math.floor(l), pris = Math.round(u.base * Math.pow(u.step, hel)), forsta = Math.floor(pris / 2);
  return hel < HALV_FRAN ? pris : l > hel ? pris - forsta : forsta;
};
export const UPGRADES = [
  { id: 'start', name: 'Fler soldater', icon: '🪖', desc: 'Börja banan med fler', base: 30, step: 1.25, val: l => Math.round(3 + l * 3), fmt: v => `${v} vid start` },
  { id: 'dmg', name: 'Skärpa', icon: '💥', desc: 'Skotten gör mer skada', base: 40, step: 1.25, val: l => Math.pow(1.18, l), fmt: v => `${v.toFixed(2)}× skada` },
  { id: 'rate', name: 'Eldtakt', icon: '⚡', desc: 'Fler skott per sekund', base: 40, step: 1.25, val: l => Math.pow(1.1, l), fmt: v => `${v.toFixed(2)}× skott` },
];

// vapnen: hittas i vapenlådor på vägen (skjut sönder lådan), och sparas så att man kan börja med dem.
//   rate = skott per sekund gånger, dmg = skada per kula, pellets = kulor per skott, spread = spridning (radianer),
//   speed/range = kulans fart och räckvidd, pierce = hur många saker en kula går igenom, splash = sprängradie
// icon = spelets egna ritade ikoner (js/icons.js), inte emojier
export const WEAPONS = [
  { id: 'gevar', name: 'Gevär', icon: '\ue001', tier: 0, from: 1, rate: 1, dmg: 1, pellets: 1, spread: 0, speed: 48, range: 34, pierce: 1, splash: 0,
    bullet: { col: '#fff27a', w: 0.13, l: 1.2 } },
  { id: 'kulspruta', name: 'Kulspruta', icon: '\ue002', tier: 1, from: 1, rate: 2.3, dmg: 0.62, pellets: 1, spread: 0.04, speed: 56, range: 34, pierce: 1, splash: 0,
    bullet: { col: '#ffc23a', w: 0.1, l: 1.0 } },
  { id: 'hagel', name: 'Hagelgevär', icon: '\ue003', tier: 2, from: 3, rate: 0.55, dmg: 0.62, pellets: 5, spread: 0.2, speed: 44, range: 22, pierce: 1, splash: 0,
    bullet: { col: '#ffe9b0', w: 0.11, l: 0.5 } },
  { id: 'raket', name: 'Raketgevär', icon: '\ue004', tier: 3, from: 5, rate: 0.24, dmg: 6.5, pellets: 1, spread: 0, speed: 30, range: 40, pierce: 1, splash: 2.6,
    bullet: { col: '#ff6a2a', w: 0.28, l: 0.9 } },
  { id: 'laser', name: 'Laser', icon: '\ue005', tier: 4, from: 8, rate: 1.15, dmg: 1.45, pellets: 1, spread: 0, speed: 90, range: 40, pierce: 3, splash: 0,
    bullet: { col: '#3ff0ff', w: 0.08, l: 3.0 } },
  // 1.2: Plasmakanonen (violetta klot som spricker) och Blixtkastaren (värld 2, går igenom fem saker)
  { id: 'plasma', name: 'Plasmakanon', icon: '\ue006', tier: 5, from: 30, rate: 0.85, dmg: 2.3, pellets: 1, spread: 0.02, speed: 60, range: 38, pierce: 2, splash: 1.4,
    bullet: { col: '#c86bff', w: 0.3, l: 0.6 } },
  { id: 'blixt', name: 'Blixtkastare', icon: '\ue007', tier: 6, from: 101, rate: 1.3, dmg: 2.1, pellets: 1, spread: 0.03, speed: 120, range: 44, pierce: 5, splash: 0,
    bullet: { col: '#fff7a0', w: 0.1, l: 3.6 } },
];
export const weaponById = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];

// 100 banor (Carl 2026-12-07): boss på var tionde, storboss på 25, 50 och 75, megaboss på 100. Övriga banor slutar
// med en stor röd armé före mållinjen.
// 1.2: värld 2, «Titanens rike», banorna 101–130 i Kristallgrottan och Molnriket. Kristalljätten på 110 och 120,
// storbossen på 125 och Titanen på 130. Efter 130 fortsätter det i samma mönster.
export const MAX_LEVEL = 130;
export const WORLD2 = 101;
export const worldOf = l => l >= WORLD2 ? 2 : 1;
export const levelKind = l => l === 100 ? 'mega' : l === 130 ? 'titan' : l % 25 === 0 ? 'big' : l % 10 === 0 ? (l > 100 ? 'kristall' : 'boss') : 'normal';
//   hp = gånger vanlig bosslivslängd, w = halva bredden skotten träffar, smash = slagets kraft,
//   summon = sekunder mellan varje röd trupp den kallar in, rockets = sekunder mellan raketsalvorna
export const BOSSES = {
  boss: { model: 'boss', scale: 2.3, hp: 1, w: 2.6, smash: 1, summon: 0, rockets: 0, walk: 1.2 },
  big: { model: 'bigboss', scale: 2.5, hp: 0.8, w: 3.4, smash: 1.3, summon: 6, rockets: 0, walk: 1.0 },
  mega: { model: 'megaboss', scale: 2.9, hp: 0.6, w: 4.2, smash: 1.5, summon: 10, rockets: 6, walk: 0.8 },
  kristall: { model: 'crystalboss', scale: 2.6, hp: 0.85, w: 3.4, smash: 1.25, summon: 8, rockets: 0, walk: 1.05 },
  titan: { model: 'titan', scale: 3.1, hp: 0.55, w: 4.6, smash: 1.6, summon: 8, rockets: 5, walk: 0.75 },
};

// 1.2 uniformer (E2): truppens färg. main/dark = jackan och byxorna/hjälmkanten. Låses upp av medaljer, uppdrag eller köp.
//   how: 'free' | { medal: id } | { iap: sku-slut } | { missions: antal dagar med alla tre uppdrag klara }
export const SKINS = [
  { id: 'bla', icon: '🔵', main: '#2f7fe0', dark: '#1f4f8f', how: 'free' },
  { id: 'oken', icon: '🏜️', main: '#d9b26a', dark: '#8a6a3a', how: { medal: 'boss1' }, pack: 1 },
  { id: 'djungel', icon: '🌴', main: '#3f9a4a', dark: '#25602c', how: { medal: 'big25' }, pack: 1 },
  { id: 'fjall', icon: '🏔️', main: '#e8eef5', dark: '#8a9aab', how: { medal: 'half' }, pack: 1 },
  { id: 'natt', icon: '🌙', main: '#3a3f4c', dark: '#16181d', how: { missions: 5 }, pack: 1 },
  { id: 'neon', icon: '💚', main: '#2ee6c8', dark: '#138a78', how: { iap: 'uniformer' } },
  { id: 'elit', icon: '🧡', main: '#ff7a1a', dark: '#a84a10', how: { iap: 'startpaket' } },
  { id: 'kristall', icon: '💜', main: '#9a6bff', dark: '#5a3aa8', how: { iap: 'titanpaket', medal: 'krist' } },
  { id: 'guld', icon: '👑', main: '#e8b31f', dark: '#9a6f10', how: { medal: 'alla' } },
];

// 1.2 medaljer (E3): en samling på tolv. Varje medalj ger mynt, hela samlingen ger Guldgardet och 3 000 mynt.
// gc = prestationens id i Game Center (io.eightbitcat.sifferkriget.<gc>).
export const MEDALS = [
  { id: 'first', icon: '🎖️', gc: 'm_first' },
  { id: 'boss1', icon: '💀', gc: 'm_boss1' },
  { id: 'big25', icon: '👹', gc: 'm_big25' },
  { id: 'half', icon: '🏅', gc: 'm_half' },
  { id: 'mega', icon: '🤖', gc: 'm_mega' },
  { id: 'krist', icon: '💎', gc: 'm_krist' },
  { id: 'titan', icon: '👑', gc: 'm_titan' },
  { id: 'arsenal', icon: '🧰', gc: 'm_arsenal' },
  { id: 'army1k', icon: '🪖', gc: 'm_army1k' },
  { id: 'gates', icon: '🚪', gc: 'm_gates' },
  { id: 'daily', icon: '📋', gc: 'm_daily' },
  { id: 'rich', icon: '💰', gc: 'm_rich' },
];
export const MEDAL_COINS = 150, SET_COINS = 3000;
export const GC_PREFIX = 'io.eightbitcat.sifferkriget.';
export const GC_BOARD = GC_PREFIX + 'hogsta_bana';

// 1.2 köp i appen (E4). Priserna i SEK som resten av våra spel (Sverige är basland).
export const IAP = {
  startpaket: { sku: 'io.eightbitcat.sifferkriget.startpaket', icon: '🎁', coins: 2000, skin: 'elit', weapons: ['kulspruta', 'hagel'], once: true },
  uniformer: { sku: 'io.eightbitcat.sifferkriget.uniformer', icon: '👕', skins: ['oken', 'djungel', 'fjall', 'natt', 'neon'], once: true },
  titanpaket: { sku: 'io.eightbitcat.sifferkriget.titanpaket', icon: '💎', coins: 5000, skin: 'kristall', weapons: ['plasma'], once: true },
  myntsack: { sku: 'io.eightbitcat.sifferkriget.myntsack', icon: '💰', coins: 3000 },
  // 1.3 (p4): Dubbla mynt, ×2 mynt i alla banor för alltid ($3.99)
  dubbla: { sku: 'io.eightbitcat.sifferkriget.dubbla', icon: '🪙<b class="x2">×2</b>', once: true, double: true },
};
