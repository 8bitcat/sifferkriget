// ADD & CONQUER (Sifferkriget) — texterna på engelska och svenska. Svenska om telefonen är på svenska, annars engelska.
const SV = /^sv/i.test(navigator.language || '');
export const LANG = SV ? 'sv' : 'en';
const T = {
  en: {
    level: 'Level {n}', boss: 'BOSS', bigBoss: 'BIG BOSS', megaBoss: 'MEGA BOSS', bossNear: 'A boss waits at the end!',
    bigNear: 'The Warlord calls in troops!', megaNear: 'The Mega Mech fires rockets – keep moving!', summon: 'Reinforcements!',
    map: 'Levels', mapTip: 'Replay any level you have reached', close: 'Close',
    conquered: 'YOU CONQUERED IT ALL!', conqText: 'The Mega Mech is scrap. All 100 levels cleared!<br>You earned <b>🪙 {c}</b>.<br><small>The war goes on – level 101 and beyond.</small>', play: 'PLAY', next: 'Continue', retry: 'Try Again',
    sub: 'Pick the right gates, trade troops for weapons and beat the boss.',
    hint: 'Drag sideways to steer. Your troops fire on their own.',
    startWeapon: 'Starting weapon', lockedFrom: 'Level {n}+', lockedTip: 'Found in weapon crates from level {n}',
    won: 'Level Clear!', wonText: '{n} soldiers made it.<br>You earned <b>🪙 {c}</b>.<br><small>Next: {place}</small>',
    lost: 'Your Troops Fell', lostText: 'Try again – pick your gates carefully and blast the barrels.', keep: 'You keep <b>🪙 {c}</b>.',
    newWeapon: 'New weapon – choose it as your starter in the menu', swapped: 'Weapon upgraded',
    crateBig: 'Sacrifice troops!', crateSmall: 'Shoot the crate to lower its price ({n}), then run into it',
    hordeBig: 'HORDE!', hordeSmall: 'The whole road is full – shoot fast!',
    up_start: 'More Troops', up_start_v: '{v} at start', up_dmg: 'Firepower', up_dmg_v: '{v}× damage', up_rate: 'Fire Rate', up_rate_v: '{v}× shots',
    w_gevar: 'Rifle', w_kulspruta: 'Machine Gun', w_hagel: 'Shotgun', w_raket: 'Rockets', w_laser: 'Laser',
    settings: 'Settings', sound: 'Sound', reminders: 'Reminders', on: 'On', off: 'Off', rate: 'Rate Add & Conquer',
    moreGames: 'More games from 8bitcat', moreTip: 'Free to try in the App Store',
    guide: 'How to play', gSkip: 'Skip', gNext: 'Next', gDone: "Let's go!", gStepOf: '{i} of {n}',
    g1: 'Tap <b>PLAY</b> to start a level.', g2: 'Drag sideways to steer. Run through gates that grow your army: <b>+</b> and <b>×</b> are good, <b>−</b> and <b>÷</b> are bad.',
    g3: 'Spend your coins here: more troops, more firepower and faster shots.', g4: 'Pick your starting weapon. Shoot weapon crates in the levels to find new ones.',
    g5: 'The map lets you replay any level you have reached. Every tenth level has a boss.', g6: 'Settings: sound, reminders and this guide again.',
    share: 'Share with a friend', shareText: 'I have cleared level {n} in Add & Conquer. Can you beat me?', shareCopied: 'Link copied', shareText0: 'Play Add & Conquer with me! Grow your army and beat the boss.',
    nNext0: 'Level {n} is waiting – {place} needs a commander!', nNext1: 'Your troops are lined up for level {n}. Ready?',
    nNext2: 'New gates, new math: level {n} awaits.', nBoss: 'A boss guards level {n}. Bring your biggest army!',
    nUpgrade: 'You have enough coins for an upgrade – make your army stronger.', nBack3: 'Your army is still waiting at level {n}.',
    nBack7: 'The enemy is getting bolder. Come back and conquer!',
    p_stad: 'The City', p_oken: 'The Desert', p_djungel: 'The Jungle', p_vinter: 'Snow Peak', p_hav: 'Ocean Bridge', p_vulkan: 'The Volcano',
  },
  sv: {
    level: 'Bana {n}', boss: 'BOSSEN', bigBoss: 'STORBOSSEN', megaBoss: 'MEGABOSSEN', bossNear: 'En boss väntar i slutet!',
    bigNear: 'Krigsherren kallar in trupper!', megaNear: 'Megaroboten skjuter raketer – håll truppen i rörelse!', summon: 'Förstärkning!',
    map: 'Banor', mapTip: 'Spela om vilken bana du har nått', close: 'Stäng',
    conquered: 'DU HAR ERÖVRAT ALLT!', conqText: 'Megaroboten är skrot. Alla 100 banor klara!<br>Du fick <b>🪙 {c}</b>.<br><small>Kriget fortsätter – bana 101 och framåt.</small>', play: 'SPELA', next: 'Vidare', retry: 'Försök igen',
    sub: 'Välj rätt portar, offra soldater för vapen och besegra bossen.',
    hint: 'Dra fingret åt sidorna för att styra. Truppen skjuter själv.',
    startWeapon: 'Vapen att börja med', lockedFrom: 'Bana {n}+', lockedTip: 'Hittas i vapenlådor från bana {n}',
    won: 'Bana klar!', wonText: '{n} soldater kom fram.<br>Du fick <b>🪙 {c}</b>.<br><small>Nästa: {place}</small>',
    lost: 'Truppen föll', lostText: 'Försök igen – välj portarna noga och skjut sönder tunnorna.', keep: 'Du behåller <b>🪙 {c}</b>.',
    newWeapon: 'Nytt vapen – du kan börja med det i menyn', swapped: 'Truppen bytte vapen',
    crateBig: 'Offra soldater!', crateSmall: 'Skjut på lådan så blir den billigare ({n}), spring sedan in',
    hordeBig: 'HORDEN!', hordeSmall: 'Hela vägen är full – skjut allt du kan!',
    up_start: 'Fler soldater', up_start_v: '{v} vid start', up_dmg: 'Skärpa', up_dmg_v: '{v}× skada', up_rate: 'Eldtakt', up_rate_v: '{v}× skott',
    w_gevar: 'Gevär', w_kulspruta: 'Kulspruta', w_hagel: 'Hagelgevär', w_raket: 'Raketgevär', w_laser: 'Laser',
    settings: 'Inställningar', sound: 'Ljud', reminders: 'Påminnelser', on: 'På', off: 'Av', rate: 'Betygsätt Add & Conquer',
    moreGames: 'Fler spel från 8bitcat', moreTip: 'Gratis att prova i App Store',
    guide: 'Så spelar du', gSkip: 'Hoppa över', gNext: 'Nästa', gDone: 'Kör!', gStepOf: '{i} av {n}',
    g1: 'Tryck på <b>SPELA</b> för att starta en bana.', g2: 'Dra fingret åt sidorna för att styra. Spring genom portar som gör armén större: <b>+</b> och <b>×</b> är bra, <b>−</b> och <b>÷</b> är dåliga.',
    g3: 'Här lägger du dina mynt: fler soldater, mer skärpa och snabbare skott.', g4: 'Välj vapnet du börjar med. Skjut på vapenlådor i banorna för att hitta nya.',
    g5: 'Kartan låter dig spela om varje bana du har nått. Var tionde bana har en boss.', g6: 'Inställningar: ljud, påminnelser och den här guiden igen.',
    share: 'Tipsa en kompis', shareText: 'Jag har klarat bana {n} i Add & Conquer. Kan du slå mig?', shareCopied: 'Länken är kopierad', shareText0: 'Spela Add & Conquer med mig! Väx din armé och besegra bossen.',
    nNext0: 'Bana {n} väntar – {place} behöver en befälhavare!', nNext1: 'Truppen står uppställd för bana {n}. Redo?',
    nNext2: 'Nya portar, ny matte: bana {n} väntar.', nBoss: 'En boss vaktar bana {n}. Ta med din största armé!',
    nUpgrade: 'Du har mynt nog för en uppgradering – gör armén starkare.', nBack3: 'Din armé väntar fortfarande på bana {n}.',
    nBack7: 'Fienden blir djärvare. Kom tillbaka och erövra!',
    p_stad: 'Staden', p_oken: 'Öknen', p_djungel: 'Djungeln', p_vinter: 'Snöfjället', p_hav: 'Havsbron', p_vulkan: 'Vulkanen',
  },
};
export function t(key, vars = {}) {
  const s = (T[LANG][key] ?? T.en[key] ?? key);
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
// texterna i index.html: data-t="nyckel"
export function translatePage() {
  document.documentElement.lang = LANG;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
}
