// SIFFERKRIGET — spelets siffror samlade på ett ställe.
export const VERSION = '0.7.0';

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
  LOST_K: 3.0,           // mynt när truppen faller: så stor del av banans mynt, gånger hur långt den kom
};

// uppgraderingar mellan banorna: nivå 0.., priset växer med step per nivå (rakt, inte gånger), verkan gånger
export const upgradeCost = (u, l) => Math.round(u.base * Math.pow(u.step, l));
export const UPGRADES = [
  { id: 'start', name: 'Fler soldater', icon: '🪖', desc: 'Börja banan med fler', base: 30, step: 1.25, val: l => 3 + l * 3, fmt: v => `${v} vid start` },
  { id: 'dmg', name: 'Skärpa', icon: '💥', desc: 'Skotten gör mer skada', base: 40, step: 1.25, val: l => Math.pow(1.18, l), fmt: v => `${v.toFixed(2)}× skada` },
  { id: 'rate', name: 'Eldtakt', icon: '⚡', desc: 'Fler skott per sekund', base: 40, step: 1.25, val: l => Math.pow(1.1, l), fmt: v => `${v.toFixed(2)}× skott` },
];

// vapnen: hittas i vapenlådor på vägen (skjut sönder lådan), och sparas så att man kan börja med dem.
//   rate = skott per sekund gånger, dmg = skada per kula, pellets = kulor per skott, spread = spridning (radianer),
//   speed/range = kulans fart och räckvidd, pierce = hur många saker en kula går igenom, splash = sprängradie
export const WEAPONS = [
  { id: 'gevar', name: 'Gevär', icon: '🔫', tier: 0, from: 1, rate: 1, dmg: 1, pellets: 1, spread: 0, speed: 48, range: 34, pierce: 1, splash: 0,
    bullet: { col: '#fff27a', w: 0.13, l: 1.2 } },
  { id: 'kulspruta', name: 'Kulspruta', icon: '🎯', tier: 1, from: 1, rate: 2.3, dmg: 0.62, pellets: 1, spread: 0.04, speed: 56, range: 34, pierce: 1, splash: 0,
    bullet: { col: '#ffc23a', w: 0.1, l: 1.0 } },
  { id: 'hagel', name: 'Hagelgevär', icon: '💥', tier: 2, from: 3, rate: 0.55, dmg: 0.62, pellets: 5, spread: 0.2, speed: 44, range: 22, pierce: 1, splash: 0,
    bullet: { col: '#ffe9b0', w: 0.11, l: 0.5 } },
  { id: 'raket', name: 'Raketgevär', icon: '🚀', tier: 3, from: 5, rate: 0.24, dmg: 6.5, pellets: 1, spread: 0, speed: 30, range: 40, pierce: 1, splash: 2.6,
    bullet: { col: '#ff6a2a', w: 0.28, l: 0.9 } },
  { id: 'laser', name: 'Laser', icon: '⚡', tier: 4, from: 8, rate: 1.15, dmg: 1.45, pellets: 1, spread: 0, speed: 90, range: 40, pierce: 3, splash: 0,
    bullet: { col: '#3ff0ff', w: 0.08, l: 3.0 } },
];
export const weaponById = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];

// 100 banor (Carl 2026-12-07): boss på var tionde, storboss på 25, 50 och 75, megaboss på 100. Övriga banor slutar
// med en stor röd armé före mållinjen. Efter 100 fortsätter det i samma mönster.
export const MAX_LEVEL = 100;
export const levelKind = l => l === 100 ? 'mega' : l % 25 === 0 ? 'big' : l % 10 === 0 ? 'boss' : 'normal';
//   hp = gånger vanlig bosslivslängd, w = halva bredden skotten träffar, smash = slagets kraft,
//   summon = sekunder mellan varje röd trupp den kallar in, rockets = sekunder mellan raketsalvorna
export const BOSSES = {
  boss: { model: 'boss', scale: 2.3, hp: 1, w: 2.6, smash: 1, summon: 0, rockets: 0, walk: 1.2 },
  big: { model: 'bigboss', scale: 2.5, hp: 0.8, w: 3.4, smash: 1.3, summon: 6, rockets: 0, walk: 1.0 },
  mega: { model: 'megaboss', scale: 2.9, hp: 0.6, w: 4.2, smash: 1.5, summon: 10, rockets: 6, walk: 0.8 },
};
