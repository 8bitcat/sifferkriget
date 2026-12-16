// ADD & CONQUER (Sifferkriget) — texterna på 15 språk (grundregel 0). Engelska och svenska står här, de andra 13 i js/lang/<id>.js
// (samma 13 som Frostline Angler: latinskt alfabet). Språket följer telefonens språklista; finns inget av dem blir det engelska.
// Saknas en nyckel i ett språk används engelskan.   Kolla: node tools/i18n-koll.mjs
import da from './lang/da.js'; import de from './lang/de.js'; import es from './lang/es.js'; import fr from './lang/fr.js';
import it from './lang/it.js'; import nl from './lang/nl.js'; import nb from './lang/nb.js'; import fi from './lang/fi.js';
import pl from './lang/pl.js'; import pt from './lang/pt.js'; import tr from './lang/tr.js'; import id from './lang/id.js'; import cs from './lang/cs.js';
const EXTRA = { da, de, es, fr, it, nl, nb, fi, pl, pt, tr, id, cs };
export const LANGS = ['en', 'sv', ...Object.keys(EXTRA)];
function valj() {
  const lista = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of lista) { let k = String(l || '').toLowerCase().split(/[-_]/)[0]; if (k === 'no' || k === 'nn') k = 'nb'; if (LANGS.includes(k)) return k; }
  return 'en';
}
export const LANG = valj();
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
    g1: 'Drag sideways to steer. Run through gates that grow your army: <b>+</b> and <b>×</b> are good, <b>−</b> and <b>÷</b> are bad.',
    g2: 'Tap an <b>upgrade</b>. The first one is on us.', g3: 'Tap your <b>weapon</b>. Shoot weapon crates in the levels to find more.',
    g4: 'Tap <b>Daily Missions</b>.', g5: 'Three new missions every day give extra coins. Tap <b>Close</b>.',
    g6: 'Tap <b>PLAY</b> to start. The map and ⚙️ are in the menu, and so is this guide.',
    share: 'Share with a friend', shareText: 'I have cleared level {n} in Add & Conquer. Can you beat me?', shareCopied: 'Link copied', shareText0: 'Play Add & Conquer with me! Grow your army and beat the boss.',
    nNext0: 'Level {n} is waiting – {place} needs a commander!', nNext1: 'Your troops are lined up for level {n}. Ready?',
    nNext2: 'New gates, new math: level {n} awaits.', nBoss: 'A boss guards level {n}. Bring your biggest army!',
    nUpgrade: 'You have enough coins for an upgrade – make your army stronger.', nBack3: 'Your army is still waiting at level {n}.',
    nBack7: 'The enemy is getting bolder. Come back and conquer!',
    p_stad: 'The City', p_oken: 'The Desert', p_djungel: 'The Jungle', p_vinter: 'Snow Peak', p_hav: 'Ocean Bridge', p_vulkan: 'The Volcano',
    // 1.2 expansionen
    p_kristall: 'Crystal Cave', p_moln: 'Cloud Kingdom', w_plasma: 'Plasma', w_blixt: 'Lightning',
    crystalBoss: 'CRYSTAL GIANT', crystalNear: 'The Crystal Giant calls in troops!', titanBoss: 'THE TITAN', titanNear: 'The Titan smashes, fires and calls in troops – keep moving!',
    w2open: 'A NEW WORLD!', w2text: 'The Mega Mech is scrap. Behind it lies <b>the Titan Realm</b> – 30 new levels in the Crystal Cave and the Cloud Kingdom.<br>You earned <b>🪙 {c}</b>.',
    titanText: 'The Titan has fallen. You conquered both worlds!<br>You earned <b>🪙 {c}</b>.<br><small>The war goes on – level 131 and beyond.</small>',
    world1: 'World 1 · The Front', world2: 'World 2 · Titan Realm', w2locked: 'Clear level 100 to open', new: 'NEW',
    missions: 'Daily Missions', misTip: 'New missions every day. Rewards are paid when a level ends.', misAll: 'All three done: +🪙 {c} bonus',
    misDone: 'Mission complete!', misPaid: '📋 Missions: <b>+🪙 {c}</b>', misAllDone: 'All of today’s missions done!',
    m_win: 'Clear {n} levels', m_gates: 'Pass {n} gates', m_kill: 'Defeat {n} red soldiers', m_barrels: 'Blow up {n} barrels', m_crates: 'Open {n} weapon crates',
    collection: 'Collection', medals: 'Medals', uniforms: 'Uniforms', medalTip: '{n} of 12 – the full set gives the Golden Guard and 🪙 3000',
    medalGot: 'Medal: {m}', medalCoins: '+🪙 {c}', setDone: 'Collection complete! Golden Guard + 🪙 3000', wear: 'Wear', wearing: 'Wearing',
    md_first: 'First Victory', md_first_d: 'Clear level 1', md_boss1: 'Boss Hunter', md_boss1_d: 'Beat the boss on level 10',
    md_big25: 'Warlord Down', md_big25_d: 'Beat the Warlord on level 25', md_half: 'Halfway', md_half_d: 'Clear level 50',
    md_mega: 'Scrap Metal', md_mega_d: 'Beat the Mega Mech on level 100', md_krist: 'Crystal Breaker', md_krist_d: 'Beat the Crystal Giant on level 110',
    md_titan: 'Titan Slayer', md_titan_d: 'Beat the Titan on level 130', md_arsenal: 'Full Arsenal', md_arsenal_d: 'Find all 7 weapons',
    md_army1k: 'Thousand Strong', md_army1k_d: 'Have 1,000 soldiers in one level', md_gates: 'Gatekeeper', md_gates_d: 'Pass 500 gates ({n}/500)',
    md_daily: 'On Duty', md_daily_d: 'Complete 10 daily missions ({n}/10)', md_rich: 'War Chest', md_rich_d: 'Earn 10,000 coins ({n}/10,000)',
    sk_bla: 'Blue Army', sk_oken: 'Desert Patrol', sk_djungel: 'Jungle Rangers', sk_fjall: 'Mountain Troop', sk_natt: 'Night Force',
    sk_neon: 'Neon Squad', sk_elit: 'Elite Force', sk_kristall: 'Crystal Guard', sk_guld: 'Golden Guard',
    how_medal: 'Medal: {m}', how_missions: 'All missions done on {n} days ({d}/{n})', how_iap: 'Shop: {p}', how_or: ' · or ',
    shop: 'Shop', buy: 'Buy', owned: 'Owned', restore: 'Restore Purchases', restored: '{n} purchases restored', nothingRestore: 'Everything you bought is already here',
    restoreFail: 'Could not restore right now', shopWeb: 'Purchases are made in the iPhone and iPad app.', thanks: 'Thank you! It is yours.',
    pending: 'Waiting for approval – it arrives when approved.', buyFail: 'The purchase did not go through. Try again in a moment.',
    ip_startpaket: 'Starter Pack', ip_startpaket_d: '🪙 2000, the Elite Force uniform, Machine Gun and Shotgun',
    ip_uniformer: 'Uniform Pack', ip_uniformer_d: '5 uniforms right away, including the Neon Squad',
    ip_titanpaket: 'Titan Pack', ip_titanpaket_d: 'Crystal Guard uniform, Plasma Cannon and 🪙 5000',
    ip_myntsack: 'Bag of Coins', ip_myntsack_d: '🪙 3000 for upgrades', gc: 'Game Center',
    nWorld: 'A new world is open: the Titan Realm! Plus daily missions, medals and uniforms.', nMission: 'Today’s missions are waiting – earn bonus coins.',
    // 1.3 rapportvalen
    missionsShort: 'Missions', menuMore: 'Menu', upNextStart: '+{d} → {v}', upNext_dmg: '+{p} % damage', upNext_rate: '+{p} % shots',
    paused: 'Paused', resume: 'Resume', restart: 'Restart', quit: 'Leave level', pauseInfo: 'Level {n} · {p} % of the way · {s} soldiers',
    crateTip: 'Shoot the crate to make it cheaper. Then run into it for the weapon.',
    nextLevel: 'Next level', menuBack: 'Menu', lostWay: 'You made it {p} % of the way.',
    lostWhy_army: 'The red army was stronger.', lostWhy_boss: 'The boss was too strong.', lostWhy_barrel: 'The barrels took too many soldiers.',
    lostWhy_crate: 'The crate cost too many soldiers.', lostWhy_gate: 'The bad gates took too many soldiers.',
    helpUp: '{u} gives {x}.', buyUp: 'Buy {u} · 🪙 {c}', needCoins: '🪙 {c} more for {u}', upBought: '✓ {u} bought – try again!',
    notisTitle: 'Well done, commander!', notisText: 'Want to know when new daily missions arrive and when the next boss is waiting? At most two reminders a day, never at night.',
    notisYes: 'Yes, remind me', notisLater: 'Not now',
    bestBuy: 'Best value', coinsWorth: '🪙 {c} = about {n} upgrades',
    nextBoss: 'Next boss: {i} <b>Level {n}</b> · {k} levels to go',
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
    g1: 'Dra fingret åt sidorna för att styra. Spring genom portar som gör armén större: <b>+</b> och <b>×</b> är bra, <b>−</b> och <b>÷</b> är dåliga.',
    g2: 'Tryck på en <b>uppgradering</b>. Den första bjuder vi på.', g3: 'Tryck på ditt <b>vapen</b>. Skjut på vapenlådor i banorna för att hitta fler.',
    g4: 'Tryck på <b>Dagens uppdrag</b>.', g5: 'Tre nya uppdrag varje dag ger extra mynt. Tryck på <b>Stäng</b>.',
    g6: 'Tryck på <b>SPELA</b> för att börja. Kartan och ⚙️ finns i menyn, och där finns också den här guiden.',
    share: 'Tipsa en kompis', shareText: 'Jag har klarat bana {n} i Add & Conquer. Kan du slå mig?', shareCopied: 'Länken är kopierad', shareText0: 'Spela Add & Conquer med mig! Väx din armé och besegra bossen.',
    nNext0: 'Bana {n} väntar – {place} behöver en befälhavare!', nNext1: 'Truppen står uppställd för bana {n}. Redo?',
    nNext2: 'Nya portar, ny matte: bana {n} väntar.', nBoss: 'En boss vaktar bana {n}. Ta med din största armé!',
    nUpgrade: 'Du har mynt nog för en uppgradering – gör armén starkare.', nBack3: 'Din armé väntar fortfarande på bana {n}.',
    nBack7: 'Fienden blir djärvare. Kom tillbaka och erövra!',
    p_stad: 'Staden', p_oken: 'Öknen', p_djungel: 'Djungeln', p_vinter: 'Snöfjället', p_hav: 'Havsbron', p_vulkan: 'Vulkanen',
    p_kristall: 'Kristallgrottan', p_moln: 'Molnriket', w_plasma: 'Plasma', w_blixt: 'Blixt',
    crystalBoss: 'KRISTALLJÄTTEN', crystalNear: 'Kristalljätten kallar in trupper!', titanBoss: 'TITANEN', titanNear: 'Titanen slår, skjuter och kallar in trupper – håll truppen i rörelse!',
    w2open: 'EN NY VÄRLD!', w2text: 'Megaroboten är skrot. Bakom den ligger <b>Titanens rike</b> – 30 nya banor i Kristallgrottan och Molnriket.<br>Du fick <b>🪙 {c}</b>.',
    titanText: 'Titanen har fallit. Du har erövrat båda världarna!<br>Du fick <b>🪙 {c}</b>.<br><small>Kriget fortsätter – bana 131 och framåt.</small>',
    world1: 'Värld 1 · Fronten', world2: 'Värld 2 · Titanens rike', w2locked: 'Klara bana 100 för att öppna', new: 'NYTT',
    missions: 'Dagens uppdrag', misTip: 'Nya uppdrag varje dag. Belöningen betalas när banan är slut.', misAll: 'Alla tre klara: +🪙 {c} i bonus',
    misDone: 'Uppdrag klart!', misPaid: '📋 Uppdrag: <b>+🪙 {c}</b>', misAllDone: 'Alla dagens uppdrag klara!',
    m_win: 'Klara {n} banor', m_gates: 'Gå igenom {n} portar', m_kill: 'Besegra {n} röda soldater', m_barrels: 'Spräng {n} tunnor', m_crates: 'Öppna {n} vapenlådor',
    collection: 'Samling', medals: 'Medaljer', uniforms: 'Uniformer', medalTip: '{n} av 12 – hela samlingen ger Guldgardet och 🪙 3000',
    medalGot: 'Medalj: {m}', medalCoins: '+🪙 {c}', setDone: 'Samlingen är klar! Guldgardet + 🪙 3000', wear: 'Bär', wearing: 'Bärs',
    md_first: 'Första segern', md_first_d: 'Klara bana 1', md_boss1: 'Bossjägaren', md_boss1_d: 'Besegra bossen på bana 10',
    md_big25: 'Krigsherren föll', md_big25_d: 'Besegra krigsherren på bana 25', md_half: 'Halvvägs', md_half_d: 'Klara bana 50',
    md_mega: 'Skrothandlaren', md_mega_d: 'Besegra megaroboten på bana 100', md_krist: 'Kristallkrossaren', md_krist_d: 'Besegra Kristalljätten på bana 110',
    md_titan: 'Titanfällaren', md_titan_d: 'Besegra Titanen på bana 130', md_arsenal: 'Hela arsenalen', md_arsenal_d: 'Hitta alla 7 vapen',
    md_army1k: 'Tusen man stark', md_army1k_d: 'Ha 1 000 soldater på en bana', md_gates: 'Portvakten', md_gates_d: 'Gå igenom 500 portar ({n}/500)',
    md_daily: 'I tjänst', md_daily_d: 'Klara 10 dagliga uppdrag ({n}/10)', md_rich: 'Krigskassan', md_rich_d: 'Tjäna 10 000 mynt ({n}/10 000)',
    sk_bla: 'Blå armén', sk_oken: 'Ökenpatrullen', sk_djungel: 'Djungeljägarna', sk_fjall: 'Fjälljägarna', sk_natt: 'Nattstyrkan',
    sk_neon: 'Neontruppen', sk_elit: 'Elitstyrkan', sk_kristall: 'Kristallgardet', sk_guld: 'Guldgardet',
    how_medal: 'Medalj: {m}', how_missions: 'Alla uppdrag klara {n} dagar ({d}/{n})', how_iap: 'Butiken: {p}', how_or: ' · eller ',
    shop: 'Butik', buy: 'Köp', owned: 'Din', restore: 'Återställ köp', restored: '{n} köp återställda', nothingRestore: 'Allt du köpt finns redan här',
    restoreFail: 'Det gick inte att återställa just nu', shopWeb: 'Köpen görs i appen för iPhone och iPad.', thanks: 'Tack! Nu är det ditt.',
    pending: 'Köpet väntar på godkännande – det kommer när det är klart.', buyFail: 'Köpet gick inte igenom. Försök igen om en stund.',
    ip_startpaket: 'Startpaketet', ip_startpaket_d: '🪙 2000, uniformen Elitstyrkan, kulspruta och hagelgevär',
    ip_uniformer: 'Uniformpaketet', ip_uniformer_d: '5 uniformer direkt, med Neontruppen',
    ip_titanpaket: 'Titanpaketet', ip_titanpaket_d: 'Uniformen Kristallgardet, Plasmakanonen och 🪙 5000',
    ip_myntsack: 'Myntsäcken', ip_myntsack_d: '🪙 3000 till uppgraderingar', gc: 'Game Center',
    nWorld: 'Ny värld öppen: Titanens rike! Och nya dagliga uppdrag, medaljer och uniformer.', nMission: 'Dagens uppdrag väntar – tjäna extra mynt.',
    // 1.3 rapportvalen
    missionsShort: 'Uppdrag', menuMore: 'Meny', upNextStart: '+{d} → {v}', upNext_dmg: '+{p} % skada', upNext_rate: '+{p} % skott',
    paused: 'Paus', resume: 'Fortsätt', restart: 'Börja om', quit: 'Lämna banan', pauseInfo: 'Bana {n} · {p} % av vägen · {s} soldater',
    crateTip: 'Skjut på lådan så blir den billigare. Spring sedan in för vapnet.',
    nextLevel: 'Nästa bana', menuBack: 'Meny', lostWay: 'Ni kom {p} % av vägen.',
    lostWhy_army: 'Den röda armén var starkare.', lostWhy_boss: 'Bossen var för stark.', lostWhy_barrel: 'Tunnorna tog för många soldater.',
    lostWhy_crate: 'Lådan kostade för många soldater.', lostWhy_gate: 'De dåliga portarna tog för många soldater.',
    helpUp: '{u} ger {x}.', buyUp: 'Köp {u} · 🪙 {c}', needCoins: '🪙 {c} till för {u}', upBought: '✓ {u} köpt – försök igen!',
    notisTitle: 'Bra jobbat, befälhavare!', notisText: 'Vill du få veta när dagens uppdrag är nya och när nästa boss väntar? Högst två påminnelser om dagen, aldrig på natten.',
    notisYes: 'Ja, påminn mig', notisLater: 'Inte nu',
    bestBuy: 'Bästa köpet', coinsWorth: '🪙 {c} = ungefär {n} uppgraderingar',
    nextBoss: 'Nästa boss: {i} <b>Bana {n}</b> · {k} banor kvar',
  },
};
Object.assign(T, EXTRA);
export { T };
export function t(key, vars = {}) {
  const s = (T[LANG][key] ?? T.en[key] ?? key);
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
// texterna i index.html: data-t="nyckel"
export function translatePage() {
  document.documentElement.lang = LANG;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
}
