// SIFFERKRIGET — spelets siffror samlade på ett ställe.
export const VERSION = '0.1.0';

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
};

// uppgraderingar mellan banorna: nivå 0.., pris växer
export const UPGRADES = [
  { id: 'start', name: 'Fler soldater', icon: '🪖', desc: 'Börja banan med fler', base: 30, step: 1.55, val: l => 3 + l * 2, fmt: v => `${v} vid start` },
  { id: 'dmg', name: 'Skärpa', icon: '💥', desc: 'Skotten gör mer skada', base: 40, step: 1.6, val: l => 1 + l * 0.35, fmt: v => `${v.toFixed(2)}× skada` },
  { id: 'rate', name: 'Eldtakt', icon: '⚡', desc: 'Fler skott per sekund', base: 40, step: 1.6, val: l => 1 + l * 0.15, fmt: v => `${v.toFixed(2)}× skott` },
];
