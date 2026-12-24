// ADD & CONQUER (Sifferkriget) — meny, styrning, mätare, sparning.
import { C, UPGRADES, VERSION, WEAPONS, weaponById, levelKind, MAX_LEVEL, upgradeCost, upgradeStep, WORLD2, SKINS, MEDALS, IAP } from './config.js';
import { themeFor } from './themes.js';
import { Game } from './game.js';
import { Gfx } from './gfx.js';
import { sfx } from './audio.js';
import { t, translatePage, LANG } from './i18n.js';
import { happyMoment, playDay, RATE_URL, APP_ID } from './rate.js';
import { notifyApp, schedule, askOnce, listen } from './notify.js';
import { startPush, pushSync } from './push.js';
import { MORE } from './more.js';
import { startaAppuppdatering, vidAppinfo, appinfo } from './appupdate.js';
import * as MD from './modes.js';
import { lyssna, rita, skrivText } from './icons.js';
import { initMeta, checkMedals, skinOwned, skinById, missions, missionTick, missionPay, missionReward, missionBonus, iapApp, loadPrices, owned, buy, restore,
  gcSignIn, gcApp, gcScore, gcShow, gcSync, gcPost, listenPurchases } from './meta.js';

translatePage();
lyssna();   // tecknen i texterna (🪙, 🔒 …) visas som spelets egna ritade ikoner
const place = l => t('p_' + themeFor(l).id), wname = w => t('w_' + w.id);
const KIND = { boss: { icon: '💀', name: 'boss', near: 'bossNear' }, big: { icon: '👹', name: 'bigBoss', near: 'bigNear' }, mega: { icon: '🤖', name: 'megaBoss', near: 'megaNear' },
  kristall: { icon: '💎', name: 'crystalBoss', near: 'crystalNear' }, titan: { icon: '👑', name: 'titanBoss', near: 'titanNear' } };

const $ = id => document.getElementById(id);
const PLACE_ICON = { stad: '🏙️', oken: '🏜️', djungel: '🌴', vinter: '🏔️', hav: '🌊', vulkan: '🌋', kristall: '💎', moln: '☁️' };
const LS = 'sifferkriget';
// 📊 anonym statistik (js/stats8.js → stats.8bitcat.io): ett slumpat id, dagarna appen används och stegen i spelet.
// befintlig = spelaren hade en sparning innan statistiken fanns (räknas då inte som ny installation).
startaAppuppdatering();   // 1.3 (p1): självuppdateringen, tidigt (notifyAppReady inom 15 s)
window.stats8?.start('add-and-conquer', { version: VERSION, befintlig: localStorage.getItem(LS) != null });
const stat = n => window.stats8?.h(n);
const balans = window.balans8;   // js/balans8.js
const nyInstallation = localStorage.getItem(LS) == null;
const save = Object.assign({ level: 1, coins: 0, up: { start: 0, dmg: 0, rate: 0 }, best: 1, weapons: ['gevar'], wpn: 'gevar', crateHints: 0, sound: true, notis: true }, JSON.parse(localStorage.getItem(LS) || '{}'));
const store = () => localStorage.setItem(LS, JSON.stringify(save));
initMeta(save); save.tips ||= {};
const upVal = id => UPGRADES.find(u => u.id === id).val(save.up[id]);
const upCost = u => upgradeCost(u, save.up[u.id]);

const gfx = new Gfx($('c'));
gfx.setSkin(skinById(save.skin));
sfx.setMuted(!save.sound);
playDay();
listen();
startPush(save);   // servernotiser (js/push.js): pushkoden till addconquer.8bitcat.io, bara med lov
const G = { game: null, playing: false, last: performance.now(), drag: null, keys: {} };
window.__sk = { G, gfx, save };

// ------------------------------------------------------------------ meny
function renderMenu() {
  const K = KIND[levelKind(save.level)];
  $('menuLevel').textContent = `${t('level', { n: save.level })} · ${place(save.level)}${K ? ' ' + K.icon : ''}`;
  $('coins').textContent = save.coins;
  $('menuCoins').textContent = save.coins;
  // NYTT på de nya knapparna tills de öppnats, och hur många av dagens uppdrag som är kvar
  for (const e of document.querySelectorAll('[data-new]')) e.textContent = save.seen[e.dataset.new] ? '' : t('new');
  if (offerActive()) $('shopBtn').querySelector('.nb').textContent = '⏳ ' + Math.ceil((save.offer.slut - Date.now()) / 3600e3) + ' h';   // 1.3 (p7)
  const left = missions(save).list.filter(m => !m.done).length;
  $('misCnt').textContent = left ? String(left) : '';
  $('gcBtn').hidden = !gcApp();
  const box = $('ups'); box.innerHTML = '';
  for (const u of UPGRADES) {
    const cost = upCost(u), b = document.createElement('button');
    b.className = 'up' + (save.coins < cost ? ' poor' : '');
    // 1.3 (u1): vad nästa köp ger, inte bara totalen
    b.innerHTML = `<span class="ic">${u.icon}</span><b>${t('up_' + u.id)}</b><span class="nx">${upNext(u)}</span><span class="cost">🪙 ${cost}</span>`;
    // 1.3 (p8): för lite mynt – från bana 6 visar ett tryck Myntsäcken i butiken
    b.onclick = () => { if (save.coins < cost) { balans?.valutaSlut(); sfx.init(); sfx.tick(); if (save.best > 5) showShop('mynt', 'myntsack'); return; } buyUp(u); renderMenu(); };
    box.appendChild(b);
  }
  // vapnen: de man har först, fyra åt gången, och de låsta bakom pilen (1.3, u1)
  const wb = $('wpns'); wb.innerHTML = '';
  const list = [...WEAPONS.filter(w => save.weapons.includes(w.id)), ...WEAPONS.filter(w => !save.weapons.includes(w.id))];
  const pages = Math.ceil(list.length / 4);
  if (G.wpnPage == null) G.wpnPage = Math.floor(Math.max(0, list.findIndex(w => w.id === save.wpn)) / 4);
  G.wpnPage %= pages;
  for (const w of list.slice(G.wpnPage * 4, G.wpnPage * 4 + 4)) {
    const have = save.weapons.includes(w.id), b = document.createElement('button');
    b.className = 'wp' + (save.wpn === w.id ? ' on' : '') + (have ? '' : ' locked');
    const wl = MD.vapenNiva(save, w.id), wp = MD.vapenPris(save, w.id), kan = wp && (save.parts || 0) >= wp.delar && save.coins >= wp.mynt;
    const st = have && MD.upplast(save, 'wlvl') && (wl > 1 || kan) ? `<em class="st">${'★'.repeat(wl)}${kan ? '<b>⬆</b>' : ''}</em>` : '';
    b.innerHTML = have ? `<span>${w.icon}</span><small>${wname(w)}</small>${st}` : `<span>🔒</span><small>${t('lockedFrom', { n: w.from })}</small>`;
    b.title = have ? wname(w) : t('lockedTip', { n: w.from });
    b.onclick = () => {
      // 1.3 (p8): ett låst vapen som finns i ett paket visar paketet (Plasmakanonen → Titanpaketet)
      if (!have) { const k = Object.keys(IAP).find(k => IAP[k].weapons?.includes(w.id) && !owned(save, k)); if (k) showShop('vapen', k); return; }
      // 1.3 (s7): ett tryck på det valda vapnet öppnar dess nivåer
      if (save.wpn === w.id && MD.upplast(save, 'wlvl')) { sfx.init(); sfx.tick(); visaVapen(w); return; }
      save.wpn = w.id; store(); sfx.init(); sfx.tick(); renderMenu();
    };
    wb.appendChild(b);
  }
  for (let i = list.length - G.wpnPage * 4; i < 4; i++) wb.appendChild(document.createElement('i'));
  const pil = document.createElement('button');
  pil.className = 'wp pil'; pil.textContent = G.wpnPage < pages - 1 ? '›' : '‹'; pil.setAttribute('aria-label', 'More weapons');
  pil.onclick = () => { sfx.init(); sfx.tick(); G.wpnPage = (G.wpnPage + 1) % pages; renderMenu(); };
  wb.appendChild(pil);
  if (!UPGRADES.some(u => save.coins >= upCost(u))) balans?.ingetAttKopa();
  renderExtra();   // 1.3: lägen, lägret, förmågan, vapnens stjärnor
}
// vad nästa uppgradering ger: «+3 → 33», «+18 % skada», «+10 % skott»
function upNext(u) {
  const l = save.up[u.id], a = u.val(l), b = u.val(l + upgradeStep(l));
  return u.id === 'start' ? t('upNextStart', { d: b - a, v: b }) : t('upNext_' + u.id, { p: Math.round((b / a - 1) * 100) });
}
function buyUp(u) { const cost = upCost(u); if (save.coins < cost) return false; save.coins -= cost; save.up[u.id] += upgradeStep(save.up[u.id]); store(); sfx.init(); sfx.coin(); return true; }
function showMenu() {
  $('menu').hidden = false; $('result').hidden = true; $('hud').classList.add('dim'); G.playing = false;
  sfx.music('meny');   // börjar låta vid första trycket (webbläsaren kräver det)
  // nästa banas plats syns bakom menyn
  G.mode = null; MD.stageOf(save, {});
  G.game = new Game(save.level, upVal('start'), { dmg: 1, rate: 1, weapon: save.wpn }, () => {});
  gfx.build(G.game);
  renderMenu();
  setTimeout(visaGava, 400);   // 1.3 (s2): dagens gåva när menyn visas
}
$('play').onclick = () => { sfx.init(); if (gI >= 0) { gI = GUIDE.length; guideStep(); } start(); };
// banorna: välj vilken nådd bana som helst (bossbanorna har egen färg)
$('mapBtn').onclick = () => {
  sfx.init(); sfx.tick();
  const grid = $('mapGrid'); grid.innerHTML = '';
  const top = Math.max(MAX_LEVEL, Math.ceil(save.best / 10) * 10);
  const head = (cls, txt, small) => { const h = document.createElement('div'); h.className = 'wh ' + cls; h.innerHTML = txt + (small ? `<small>${small}</small>` : ''); grid.appendChild(h); };
  // 1.3 (u6): en rad om nästa boss överst, fem rutor per rad och platsens ikon på varje ruta
  let nb = save.best; while (levelKind(nb) === 'normal') nb++;
  const NK = KIND[levelKind(nb)];
  $('mapNext').innerHTML = t('nextBoss', { i: NK.icon, n: nb, k: nb - save.best });
  $('mapLegend').innerHTML = Object.entries(PLACE_ICON).filter(([id]) => save.best > 100 || !['kristall', 'moln'].includes(id)).map(([id, ic]) => `<span>${ic} ${t('p_' + id)}</span>`).join('');
  for (let l = 1; l <= top; l++) {
    if (l === 1) head('w1', t('world1'));
    if (l === WORLD2) head('w2', '💎 ' + t('world2'), save.best <= 100 ? t('w2locked') : '');
    const k = levelKind(l), b = document.createElement('button');
    const open = l <= save.best;
    b.className = `lv ${k}${l >= WORLD2 ? ' w2' : ''}${l < save.best ? ' done' : ''}${l === save.level ? ' cur' : ''}${open ? '' : ' locked'}`;
    b.innerHTML = `<i>${KIND[k] ? KIND[k].icon : PLACE_ICON[themeFor(l).id]}</i>${l}`; b.title = place(l);
    b.onclick = () => { if (!open) return; save.level = l; store(); sfx.tick(); $('map').hidden = true; showMenu(); };
    grid.appendChild(b);
  }
  $('map').hidden = false; $('menu').hidden = true;
  grid.querySelector('.cur')?.scrollIntoView({ block: 'center' });
};
$('mapClose').onclick = () => { $('map').hidden = true; $('menu').hidden = false; };
// 1.3 (u3): «Nästa bana» och «Försök igen» startar direkt, «Meny» går till menyn. Efter första vinsten (och efter första
// bossen om svaret var «Inte nu») kommer först spelets egen notisfråga (u4).
const efterResultat = go => () => {
  sfx.init(); $('result').hidden = true;
  const offer = () => { if (G.showOffer) { G.showOffer = false; visaErbjudande(go); } else go(); };
  if (G.askNotis) { G.askNotis = false; notisFraga(offer); } else offer();
};

// ------------------------------------------------------------------ 1.3 Startpaketet som erbjudande (rapporten p7)
// En gång, efter första besegrade bossen (bana 10). I 48 timmar ger Startpaketet 1 000 extra mynt, och Butik får ett märke
// med timmarna som är kvar. Priset är detsamma (priset på ett köp som är ute ändras aldrig), så nedräkningen gäller bonusen.
const OFFER_BONUS = 1000;
const offerActive = () => !!save.offer && Date.now() < save.offer.slut && !owned(save, 'startpaket');
const kvar = () => { const ms = Math.max(0, save.offer.slut - Date.now()), h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60; return `${h} h ${String(m).padStart(2, '0')} min`; };
async function visaErbjudande(go) {
  stat('erbjudande_visat');
  $('offerText').innerHTML = prodText('startpaket') + `<span class="pt">🎉 +🪙 ${tal(OFFER_BONUS)} ${t('offerExtra')}</span>`;
  $('offerTime').textContent = t('offerLeft', { t: kvar() });
  const pr = iapApp() ? await loadPrices() : null, price = pr?.[IAP.startpaket.sku];
  $('offerBuy').textContent = price ? t('buy') + ' · ' + price : t('offerSee');
  $('offer').hidden = false;
  const klar = () => { $('offer').hidden = true; go(); };
  $('offerBuy').onclick = () => { $('offer').hidden = true; stat('erbjudande_tryck'); showShop('erbjudande', 'startpaket'); };
  $('offerLater').onclick = () => { sfx.tick(); klar(); };
}
$('next').onclick = efterResultat(() => { if (G.mode) G.mode = MD.nyttLage(save, G.mode.id); start(); });
$('resMenu').onclick = efterResultat(() => { G.mode = null; showMenu(); });

// ------------------------------------------------------------------ 1.3 egen notisfråga före iOS-rutan (rapporten u4)
// I 1.2 öppnades iOS-rutan direkt efter första vinsten, och 0 av 6 sa ja. Nu frågar spelet först i sin egen stil, och bara
// ett «Ja» öppnar iOS-rutan. Ett «Inte nu» frågar igen efter första bossen, och efter två «Inte nu» frågar spelet inte mer
// (iOS-rutan är då fortfarande oanvänd, så påminnelserna kan slås på under ⚙️).
const kanFragaNotis = () => (notifyApp() || window.__notisTest) && !save.notisAsked && save.notisSoft !== 'no';
function notisFraga(go) {
  $('notisAsk').hidden = false; stat('notis_fraga');
  const klar = () => { $('notisAsk').hidden = true; go(); };
  $('nYes').onclick = () => { sfx.tick(); stat('notis_egen_ja'); save.notisSoft = 'ja'; store(); askOnce(save, store).then(pushSync).finally(klar); };
  $('nLater').onclick = () => { sfx.tick(); stat('notis_egen_nej'); save.notisSoft = save.notisSoft === 'later' ? 'no' : 'later'; store(); klar(); };
}

// ------------------------------------------------------------------ inställningar och fler spel
function renderSettings() {
  $('swSound').classList.toggle('on', save.sound); $('swSound').querySelector('i').textContent = t(save.sound ? 'on' : 'off');
  $('swNotis').hidden = !notifyApp();
  $('swNotis').classList.toggle('on', save.notis); $('swNotis').querySelector('i').textContent = t(save.notis ? 'on' : 'off');
}
$('rateLink').href = RATE_URL;
$('setBtn').onclick = () => { sfx.init(); sfx.tick(); renderSettings(); $('settings').hidden = false; $('menu').hidden = true; };
$('setClose').onclick = () => { sfx.tick(); $('settings').hidden = true; $('menu').hidden = false; };
$('swSound').onclick = () => { save.sound = !save.sound; store(); sfx.setMuted(!save.sound); sfx.init(); sfx.tick(); renderSettings(); };
$('swNotis').onclick = () => { save.notis = !save.notis; store(); sfx.tick(); renderSettings(); (save.notis ? askOnce(save, store) : Promise.resolve()).then(pushSync); remind(); };
// Fler spel: listan kommer från appar.8bitcat.io/flerspel (App Store direkt, bara våra spel som är ute, utan Add & Conquer).
// js/more.js med ikonerna i img/more är reserven när nätet saknas. Saknas en Apple-ikon offline: appens egen, annars ingen.
const MORE_RESERV = () => MORE.filter(g => !g.bara || g.bara === LANG).map(g => ({ id: g.id, namn: g[LANG] || g.en,
  ikon: `img/more/${g.id}.jpg`, url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=addconquer-flerspel&mt=8` }));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function renderMore(list) {
  $('moreGrid').innerHTML = list.filter(a => a && a.url && /^https:\/\/apps\.apple\.com\//.test(a.url)).map(a => {
    const lokal = MORE.some(g => g.id === String(a.id)) ? `img/more/${a.id}.jpg` : '';
    return `<a href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.ikon || lokal)}" alt="" data-lokal="${lokal}">${esc(a.namn)}</a>`;
  }).join('');
  for (const img of $('moreGrid').querySelectorAll('img')) img.onerror = () => {
    if (img.dataset.lokal && !img.src.endsWith(img.dataset.lokal)) img.src = img.dataset.lokal; else img.style.visibility = 'hidden';
  };
}
function showMore(from) {
  sfx.init(); sfx.tick();
  const hamta = window.flerspel8?.hamta;
  if (!hamta) renderMore(MORE_RESERV());
  else hamta({ app: 'addconquer', bundle: 'io.eightbitcat.sifferkriget', reserv: MORE_RESERV() }).then(renderMore, () => renderMore(MORE_RESERV()));
  G.moreFrom = from; $(from).hidden = true; $('more').hidden = false;
}
// Dela: alltid appens riktiga App Store-länk (flerspel8.dela), med bästa banan i texten
async function share(msgEl) {
  sfx.init(); sfx.tick();
  const klarat = (save.best || 1) - 1, text = klarat > 0 ? t('shareText', { n: klarat }) : t('shareText0');
  const r = window.flerspel8?.dela ? await window.flerspel8.dela({ id: APP_ID, text, titel: 'Crowd Runner' }) : 'avbruten';
  if (r === 'delad') stat('delad');
  if (r === 'kopierad' && msgEl) { msgEl.textContent = t('shareCopied'); setTimeout(() => { if (msgEl.textContent === t('shareCopied')) msgEl.textContent = msgEl.id === 'ver' ? 'v' + VERSION : ''; }, 2500); }
}
// Guiden (Carl 13 dec: «en tutorial som visar på ett enkelt sätt hur man använder appen»; 15 dec, grundregel 1c: spelaren
// gör för att komma framåt). Ett steg som pekar på en knapp går vidare först när spelaren trycker på just den, utan «Nästa».
// Resten av skärmen är nedtonad och tar inte emot tryck, och en hand pekar på knappen. Bara första steget förklarar och har
// «Nästa». Uppgraderingssteget bjuder på mynten som behövs. Visas en gång för nya spelare, kan hoppas över och öppnas igen
// under ⚙️ «Så spelar du».
//   mal = knappen som lyser, klick = det i den som räknas som rätt tryck (annars hela knappen)
const GUIDE = [{ k: 'g1' }, { k: 'g2', mal: 'ups', klick: 'button' }, { k: 'g3', mal: 'wpns', klick: '.wp:not(.locked)' },
  { k: 'g4', mal: 'misBtn' }, { k: 'g5', mal: 'misClose' }, { k: 'g6', mal: 'play' }];
let gI = -1;
function guideStep() {
  if (gI >= GUIDE.length) { $('guide').hidden = true; gI = -1; save.guide = 1; store(); stat('guide_klar'); return; }
  const s = GUIDE[gI];
  if (s.mal === 'ups') {   // den billigaste uppgraderingen ska gå att köpa, annars fastnar steget
    const min = Math.min(...UPGRADES.map(upCost));
    if (save.coins < min) { save.coins = min; store(); renderMenu(); }
  }
  $('gText').innerHTML = t(s.k); $('gStep').textContent = t('gStepOf', { i: gI + 1, n: GUIDE.length });
  $('gNext').hidden = !!s.mal; $('gNext').textContent = t('gNext');
  $('guide').classList.toggle('mal', !!s.mal);
  if (s.mal) $(s.mal).scrollIntoView?.({ block: 'nearest' });
  guidePlace();
}
// hålet i den nedtonade skärmen, handen och rutan följer knappen (menyn kan skrollas och vridas)
function guidePlace() {
  if (gI < 0) return;
  const s = GUIDE[gI], el = s.mal && $(s.mal), r = el?.getBoundingClientRect(), h = $('gHole'), hand = $('gHand');
  if (r && r.width) {
    Object.assign(h.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    const ner = r.top + r.height / 2 > innerHeight / 2;   // knappen i nedre halvan: rutan överst och handen ovanför knappen
    $('guide').classList.toggle('upp', ner); hand.classList.toggle('ner', ner); hand.textContent = ner ? '👇' : '👆';
    Object.assign(hand.style, { left: r.left + r.width / 2 + 'px', top: (ner ? r.top - 8 : r.bottom + 8) + 'px' });
    hand.hidden = false;
  } else { Object.assign(h.style, { left: '50%', top: '50%', width: '0', height: '0' }); hand.hidden = true; $('guide').classList.remove('upp'); }
}
const guideLoop = () => { if (gI < 0) return; guidePlace(); requestAnimationFrame(guideLoop); };
// alla tryck under guiden: rätt knapp tas emot och för guiden vidare, allt annat utanför rutan stoppas
document.addEventListener('click', e => {
  if (gI < 0 || $('guide').contains(e.target)) return;
  const s = GUIDE[gI], el = s.mal && $(s.mal);
  if (el && el.contains(e.target) && (!s.klick || e.target.closest(s.klick)?.closest('#' + s.mal))) {
    const i = gI; setTimeout(() => { if (gI === i) { gI++; guideStep(); } }, 0); return;
  }
  e.preventDefault(); e.stopPropagation();
}, true);
function showGuide() {
  for (const id of ['settings', 'more', 'map', 'missions', 'collection', 'shop']) $(id) && ($(id).hidden = true);
  $('menu').hidden = false; renderMenu();
  gI = 0; $('guide').hidden = false; guideStep(); requestAnimationFrame(guideLoop);
}
$('gNext').onclick = () => { sfx.init(); sfx.tick(); gI++; guideStep(); };
$('gSkip').onclick = () => { sfx.tick(); gI = GUIDE.length; guideStep(); stat('guide_hoppad'); };
$('setGuide').onclick = () => { sfx.init(); sfx.tick(); showGuide(); };
$('setShare').onclick = () => share($('setMsg'));
$('setRestore').onclick = async () => {
  sfx.tick(); $('setMsg').textContent = '…';
  const n = await restore(save, false); store();
  $('setMsg').textContent = n < 0 ? (iapApp() ? t('restoreFail') : t('shopWeb')) : n ? t('restored', { n }) : t('nothingRestore');
};
$('gcBtn').onclick = () => { sfx.init(); sfx.tick(); gcShow(); };

// ------------------------------------------------------------------ 1.2: dagens uppdrag, samlingen och butiken
const seen = k => { if (!save.seen[k]) { save.seen[k] = 1; store(); } };
const open = id => { sfx.init(); sfx.tick(); $('menu').hidden = true; $(id).hidden = false; };
const closeTo = id => { sfx.tick(); $(id).hidden = true; showMenu(); };
const MIS_ICON = { win: '🏁', gates: '🚪', kill: '⚔️', barrels: '🛢️', crates: '📦' };
function renderMissions() {
  const M = missions(save), lc = 15 + 12 * Math.pow(C.COIN_G, save.level - 1), rw = missionReward(save, lc);
  $('misList').innerHTML = M.list.map(m => `<div class="mis${m.done ? ' done' : ''}"><span class="ic">${m.done ? '✅' : MIS_ICON[m.k]}</span><div><b>${t('m_' + m.k, { n: m.goal })}</b>
    <small>${m.n} / ${m.goal}</small><div class="bar"><i style="width:${Math.round(m.n / m.goal * 100)}%"></i></div></div><span class="rw">🪙 ${rw}</span></div>`).join('') +
    `<p class="misall">${M.all ? '🎉 ' + t('misAllDone') : t('misAll', { c: missionBonus(lc) })}</p>`;
}
$('misBtn').onclick = () => { seen('mis'); renderMissions(); open('missions'); };
$('misClose').onclick = () => closeTo('missions');

let colTab = 'med';
const howText = s => {
  const h = s.how, parts = [];
  if (h.medal) parts.push(h.medal === 'alla' ? t('how_all') : t('how_medal', { m: t('md_' + h.medal) }));   // 1.3: «Medalj: md_alla» rättad
  if (h.missions) parts.push(t('how_missions', { n: h.missions, d: Math.min(h.missions, save.missionDays) }));
  if (h.iap) parts.push(t('how_iap', { p: t('ip_' + h.iap) }));
  if (h.gift) parts.push(t('how_gift'));
  if (h.event) parts.push(t('how_event'));
  if (s.pack) parts.push(t('how_iap', { p: t('ip_uniformer') }));
  return parts.join(t('how_or'));
};
function renderCollection() {
  $('tabMed').classList.toggle('on', colTab === 'med'); $('tabSkin').classList.toggle('on', colTab === 'skin');
  const g = $('colGrid');
  if (colTab === 'med') {
    $('colTip').textContent = t('medalTip', { n: save.medals.length });
    const prog = { gates: save.gatesTotal, daily: save.missionsDone, rich: save.coinsTotal };
    g.innerHTML = MEDALS.map(m => `<div class="md${save.medals.includes(m.id) ? ' got' : ''}"><span>${m.icon}</span><b>${t('md_' + m.id)}</b><small>${t('md_' + m.id + '_d', { n: Math.min(prog[m.id] | 0, m.id === 'rich' ? 10000 : m.id === 'gates' ? 500 : 10) })}</small></div>`).join('');
  } else {
    $('colTip').textContent = '';
    g.innerHTML = '';
    for (const sk of SKINS) {
      const have = skinOwned(save, sk), b = document.createElement('button');
      b.className = 'sk' + (save.skin === sk.id ? ' on' : '') + (have ? '' : ' lock');
      b.innerHTML = `<span>${sk.icon}</span><b>${t('sk_' + sk.id)}</b>` +
        (have ? `<em>${save.skin === sk.id ? t('wearing') : t('wear')}</em>` : `<small>🔒 ${howText(sk)}</small>${sk.how.iap || sk.pack ? `<em class="kop">🛒 ${t('buy')}</em>` : ''}`);
      b.onclick = () => {
        if (!have) { if (sk.how.iap || sk.pack) { $('collection').hidden = true; showShop('uniform'); } return; }
        save.skin = sk.id; store(); gfx.setSkin(sk); sfx.tick(); renderCollection();
      };
      g.appendChild(b);
    }
  }
}
$('colBtn').onclick = () => { seen('col'); colTab = 'med'; renderCollection(); open('collection'); };
$('tabMed').onclick = () => { colTab = 'med'; sfx.tick(); renderCollection(); };
$('tabSkin').onclick = () => { colTab = 'skin'; sfx.tick(); renderCollection(); };
$('colClose').onclick = () => closeTo('collection');

async function renderShop() {
  const pr = iapApp() ? await loadPrices() : null;
  // 1.3 (u5): Startpaketet först med ram, innehållet som ikoner, och Myntsäcken säger vad mynten räcker till
  $('shopList').innerHTML = ['startpaket', 'dubbla', 'titanpaket', 'uniformer', 'myntsack'].map(k => {
    const p = IAP[k], own = owned(save, k), price = pr?.[p.sku], best = k === 'startpaket' && !own, off = k === 'startpaket' && offerActive();
    return `<div class="prod${own ? ' own' : ''}${best ? ' best' : ''}${G.shopMark === k ? ' mark' : ''}" data-p="${k}">${off ? `<em class="bestb">⏳ ${t('offer')}</em>` : ''}<span class="ic">${p.icon}</span><div><b>${t('ip_' + k)}</b><small>${prodText(k)}${off ? `<span class="pt off">🎉 +🪙 ${tal(OFFER_BONUS)} ${t('offerExtra')} · ${kvar()}</span>` : ''}</small></div>
      <button data-k="${k}" ${own || !iapApp() || !price ? 'disabled' : ''}>${own ? '✓ ' + t('owned') : price || '–'}</button></div>`;
  }).join('');
  if (!iapApp()) $('shopMsg').textContent = t('shopWeb');
  $('shopList').querySelector('.mark')?.scrollIntoView?.({ block: 'nearest' });
  for (const b of $('shopList').querySelectorAll('button[data-k]')) b.onclick = async () => {
    b.disabled = true; sfx.tick(); $('shopMsg').textContent = '…';
    const bonus = b.dataset.k === 'startpaket' && offerActive();
    const r = await buy(save, b.dataset.k);
    if (r === 'ok' && bonus) { save.coins += OFFER_BONUS; stat('erbjudande_kopt'); }
    store();
    $('shopMsg').textContent = r === 'ok' ? t('thanks') : r === 'pending' ? t('pending') : r === 'cancel' ? '' : r === 'web' ? t('shopWeb') : r === 'owned' ? t('owned') : t('buyFail');
    if (r === 'ok') { sfx.weapon(); gfx.setSkin(skinById(save.skin)); stat('kop_' + b.dataset.k); }
    else if (r === 'cancel') stat('kop_avbrutet_' + b.dataset.k);
    renderShop();
  };
}
// innehållet i ett köp som ikoner: «🪙 2 000 · 🧡 Elitstyrkan · 🎯 Kulspruta · 💥 Hagelgevär»
const tal = n => n.toLocaleString(LANG === 'en' ? 'en-US' : LANG);
function prodText(k) {
  const p = IAP[k];
  if (k === 'myntsack') return t('coinsWorth', { c: tal(p.coins), n: upgradesFor(p.coins) });
  if (k === 'uniformer' || k === 'dubbla') return t('ip_' + k + '_d');
  const parts = [];
  if (p.coins) parts.push('🪙 ' + tal(p.coins));
  if (p.skin) parts.push(`${skinById(p.skin).icon} ${t('sk_' + p.skin)}`);
  for (const w of p.weapons || []) parts.push(`${weaponById(w).icon} ${wname(weaponById(w))}`);
  return parts.map(x => `<span class="pt">${x}</span>`).join('');
}
// hur många uppgraderingar mynten räcker till om man köper den billigaste varje gång
function upgradesFor(coins) {
  const lv = { ...save.up }; let n = 0;
  for (;;) { const u = UPGRADES.reduce((a, b) => upgradeCost(a, lv[a.id]) <= upgradeCost(b, lv[b.id]) ? a : b), c = upgradeCost(u, lv[u.id]); if (c > coins) return n; coins -= c; lv[u.id] += upgradeStep(lv[u.id]); n++; }
}
function showShop(fran = 'meny', mark) { stat('butik_oppnad'); stat('butik_' + fran); seen('shop'); $('shopMsg').textContent = ''; G.shopMark = mark; G.shopBack = fran === 'resultat' ? 'result' : null; renderShop(); open('shop'); }
$('shopBtn').onclick = () => showShop('meny');
$('shopRestore').onclick = async () => {
  sfx.tick(); $('shopMsg').textContent = '…';
  const n = await restore(save, false); store();
  $('shopMsg').textContent = n < 0 ? (iapApp() ? t('restoreFail') : t('shopWeb')) : n ? t('restored', { n }) : t('nothingRestore');
  gfx.setSkin(skinById(save.skin)); renderShop();
};
$('shopClose').onclick = () => closeTo('shop');
$('setMore').onclick = () => showMore('settings');
$('moreClose').onclick = () => { sfx.tick(); $('more').hidden = true; $(G.moreFrom || 'menu').hidden = false; };

// påminnelserna läggs om varje gång appen går i bakgrunden (notify.js)
function remind() {
  const cheapest = Math.min(...UPGRADES.map(u => upCost(u)));
  // E6: första gången efter uppdateringen till 1.2 handlar «kom tillbaka»-notisen om nya världen
  const news = save.newsFor !== '1.2'; if (news) save.newsFor = '1.2';
  schedule({ level: save.level, boss: levelKind(save.level) !== 'normal', place: place(save.level), canUpgrade: save.coins >= cheapest, turn: save.notisTurn = (save.notisTurn | 0) + 1, news }, save.notis);
  store();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { remind(); if (G.playing) pause(); } });

// ------------------------------------------------------------------ 1.3 paus (rapporten u2)
function pauseSound() { $('pSound').classList.toggle('on', save.sound); $('pSound').querySelector('i').textContent = t(save.sound ? 'on' : 'off'); }
function pause() {
  if (!G.playing || G.game.state === 'won' || G.game.state === 'lost') return;
  G.playing = false; G.paused = true; G.drag = null;
  const g = G.game, total = g.kind === 'normal' ? -g.lv.finishZ : -g.boss.z;
  $('pauseInfo').textContent = t('pauseInfo', { n: save.level, p: Math.round(Math.min(100, Math.max(0, -g.z / total * 100))), s: g.n });
  pauseSound(); $('pause').hidden = false; sfx.tick();
}
function resume() { if (!G.paused) return; G.paused = false; $('pause').hidden = true; G.last = performance.now(); G.playing = true; sfx.init(); if (G.etappVantar) { G.etappVantar = false; start(); } }
$('pauseBtn').onclick = e => { e.stopPropagation(); sfx.init(); pause(); };
$('pResume').onclick = () => resume();
$('pRestart').onclick = () => { G.paused = false; G.etappVantar = false; $('pause').hidden = true; sfx.init(); sfx.tick(); stat('borja_om'); if (G.mode) { G.mode = MD.nyttLage(save, G.mode.id); G.modeCoins = 0; } start(); };
$('pQuit').onclick = () => { G.paused = false; G.etappVantar = false; $('pause').hidden = true; sfx.tick(); stat('lamna_bana'); showMenu(); };
$('pSound').onclick = () => { save.sound = !save.sound; store(); sfx.setMuted(!save.sound); sfx.init(); sfx.tick(); pauseSound(); };
const visaVer = () => appinfo().then(i => { $('ver').textContent = 'v' + VERSION + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${i.vantar} ${t('updReady')}` : ''); });
visaVer(); vidAppinfo(visaVer);

function start() {
  // 1.3 (s1–s9): ett läge bestämmer banan (nummer, frö, sort) och truppen följer med mellan etapperna
  const M = G.mode, S = MD.stageOf(save, M || {}), lvl = S.level;
  let n0 = M && M.carry != null ? M.carry : upVal('start');
  G.usedReserve = 0;
  if (!M && save.reserve) { n0 += save.reserve; G.usedReserve = save.reserve; save.reserve = 0; store(); }   // s4: kasernens soldater
  const wl = MD.WLVL.skada(MD.vapenNiva(save, save.wpn));   // s7: vapnets nivå
  const g = G.game = new Game(lvl, n0, { dmg: upVal('dmg') * wl, rate: upVal('rate'), weapon: save.wpn, seed: S.seed }, onEvent);
  gfx.build(g); gfx.intro(); $('vignette').classList.remove('on');
  G.target = 0;
  $('menu').hidden = true; $('result').hidden = true; $('hud').classList.remove('dim');
  $('lvl').textContent = M && M.id !== 'daily' ? `${MD.MODES[M.id].icon} ${t('stage', { n: M.stage })}` : (M ? MD.MODES.daily.icon + ' ' : '') + t('level', { n: lvl });
  $('bossBox').hidden = true;
  $('wpn').textContent = g.wpn.icon;
  const K = KIND[g.kind];
  $('bossBox').querySelector('b').textContent = K ? `${K.icon} ${t(K.name)}` : '';
  if (M) banner(`${MD.MODES[M.id].icon} ${t('mode_' + M.id)}`, M.id === 'rush' ? t('rushStage', { n: M.stage, k: M.list.length }) : M.id === 'event' ? t('eventStage', { n: M.stage, k: MD.EVENT.stages }) : M.id === 'endless' ? t('stage', { n: M.stage }) : t('dailyGo'));
  else banner(t('level', { n: lvl }) + (K ? ' ' + K.icon : ''), G.usedReserve ? t('reserveIn', { n: G.usedReserve }) : K ? t(K.near) : place(lvl));
  abilStart();
  G.crateHint = false; G.barrelHint = 0; G.maxArmy = 0; G.paid = false; G.slow = 1; $('tip').hidden = true;
  G.lg = !M && !save.guideLvl && save.best === 1 && save.level === 1 ? { step: 0 } : null;
  G.playing = true;
  sfx.music('strid');
}

// ------------------------------------------------------------------ händelser från reglerna
function floater(text, x, z, cls, y = 1.6) {
  const p = gfx.project(x, y, z), d = document.createElement('div');
  d.className = 'floater ' + (cls || ''); d.textContent = text;
  d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  $('floaters').appendChild(d); setTimeout(() => d.remove(), 900);
}
function onEvent(ev) {
  const g = G.game;
  switch (ev.e) {
    case 'gate': {
      const o = g.objs.find(x => x.id === ev.id);
      if (o && o.small && ev.d >= 0) {
        // +1:or i rad räknas ihop i en växande siffra över truppen
        const now = performance.now();
        if (!G.combo || now - G.combo.t > 900) G.combo = { sum: 0, el: null };
        G.combo.sum += ev.d; G.combo.t = now;
        if (!G.combo.el) { const d = document.createElement('div'); d.className = 'combo'; $('floaters').appendChild(d); G.combo.el = d; }
        const el = G.combo.el; el.textContent = '+' + G.combo.sum;
        el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
        clearTimeout(G.combo.kill); G.combo.kill = setTimeout(() => { el.remove(); if (G.combo && G.combo.el === el) G.combo = null; }, 1100);
      } else floater((ev.d >= 0 ? '+' : '−') + Math.abs(ev.d), g.x, g.z - 1, ev.d >= 0 ? 'good' : 'bad');
      ev.d >= 0 ? sfx.gateGood(o && o.big) : sfx.gateBad();
      if (ev.d > 0 && !(o && o.small)) { save.gatesTotal++; misDone(missionTick(save, 'gates')); }
      gfx.burst(g.x, 1.5, g.z - 1, ev.d >= 0 ? '#5fb0ff' : '#ff5a4a', 10, 5);
      break;
    }
    case 'gateHit': gfx.gatePulse(ev.id); sfx.tick(); gateTip(g, ev.id); break;
    case 'barrelHit': gfx.barrelHit(ev.id); if (Math.random() < 0.3) sfx.thud(); break;
    case 'barrel': gfx.barrelDead(ev.id); sfx.boom(); misDone(missionTick(save, 'barrels')); floater(`+${ev.coins} 🪙`, ev.x, ev.z, 'coin'); flyCoins(ev.x, ev.z); break;
    case 'crate': {
      gfx.barrelDead(ev.id); sfx.boom(); misDone(missionTick(save, 'crates'));
      if (ev.weapon) {
        const w = weaponById(ev.weapon);
        sfx.weapon(); $('wpn').textContent = w.icon;
        const fresh = !save.weapons.includes(w.id);
        if (fresh) { save.weapons.push(w.id); store(); }
        banner(`${w.icon} ${wname(w)}!`, fresh ? t('newWeapon') : t('swapped'));
      } else { floater(`+${ev.coins} 🪙`, ev.x, ev.z, 'coin'); flyCoins(ev.x, ev.z); }
      if (MD.upplast(save, 'wlvl')) { const k = ev.weapon ? 1 : 2; MD.ladaDelar(save, k); store(); setTimeout(() => floater(`+${k} 🔩`, ev.x, ev.z, 'coin', 2.4), 350); }   // s7: delar
      break;
    }
    case 'ability': {   // 1.3 (s6): befälhavarens förmåga
      if (ev.id === 'granat') { gfx.boom(g.x, ev.z, 4); sfx.rocket(); }
      else if (ev.id === 'skold') { $('count').classList.add('shield'); setTimeout(() => $('count').classList.remove('shield'), 4000); sfx.weapon(); banner('🛡️ ' + t('ab_skold'), t('ab_skold_d')); }
      else { floater('+' + ev.k, g.x, g.z - 1, 'good'); sfx.gateGood(true); gfx.burst(g.x, 1.5, g.z - 1, '#5fb0ff', 24, 6); }
    }
    case 'boom': gfx.boom(ev.x, ev.z, ev.r); sfx.rocket(); break;
    case 'crush': gfx.burst(g.x, 0.6, g.z - 1, '#2f7fe0', ev.k * 2, 4); break;
    case 'armyHit': gfx.burst(ev.x, 0.7, ev.z, '#d8402f', 3, 4); if (ev.k) misDone(missionTick(save, 'kill', ev.k)); break;
    case 'melee': gfx.burst(g.x, 0.7, g.z - g.radius(), '#d8402f', ev.k * 2, 5); gfx.burst(g.x, 0.7, g.z - g.radius() + 0.4, '#2f7fe0', ev.k * 2, 5); sfx.melee(); misDone(missionTick(save, 'kill', ev.k)); break;
    case 'boss': $('bossBox').hidden = false; sfx.boss(); if (save.level === save.best && levelKind(save.level) !== 'normal' && save.level <= 10) stat('forsta_boss'); break;
    case 'smash': gfx.smash(); sfx.smash(); floater('−' + ev.k, g.x, g.z, 'bad'); break;
    case 'bossHit': {
      // 1.3 (a3): små tal när skotten träffar bossen (samlade fyra gånger i sekunden), och mätaren blinkar vid stora träffar
      G.bossDmg = (G.bossDmg || 0) + ev.d;
      const now = performance.now();
      if (ev.d >= g.boss.mhp * 0.03) { const bx = $('bossBox'); bx.classList.remove('hit'); void bx.offsetWidth; bx.classList.add('hit'); }
      if (now - (G.bossDmgT || 0) > 250) {
        G.bossDmgT = now;
        const v = Math.round(G.bossDmg); G.bossDmg = 0;
        if (v > 0) floater('−' + (v >= 10000 ? Math.round(v / 1000) + 'K' : v), (Math.random() - 0.5) * g.B.w * 1.2, gfx.boss.position.z + 1, 'dmg', 3 + g.B.scale);
      }
      break;
    }
    case 'horde': banner(t('hordeBig'), t('hordeSmall')); sfx.boss(); break;
    case 'summon':banner(KIND[g.kind].icon + ' ' + t('summon'), ''); sfx.boss(); break;
    case 'rockets': gfx.rockets(g.x, g.z, g.radius()); sfx.rocket(); floater('−' + ev.k, g.x, g.z, 'bad'); break;
    // 1.3: målgången med jubel och kamerasväng (a5), bossen hinner falla (a4); förlusten i halv fart med röd kant (a8)
    case 'won': sfx.won(); if (G.mode) modeEtapp(true); else setTimeout(() => endLevel(true), 2000); break;
    case 'lost': gfx.slowmo = 0.5; $('vignette').classList.add('on'); sfx.lost(); if (G.mode) modeEtapp(false); else setTimeout(() => endLevel(false), 1700); break;
  }
}
// 1.3 (a7): mynt som flyger från tunnan till räknaren uppe till höger
function flyCoins(x, z) {
  const p = gfx.project(x, 1.5, z), dst = $('coins').getBoundingClientRect();
  for (let i = 0; i < 5; i++) {
    const c = document.createElement('i'); c.className = 'flycoin'; c.textContent = '🪙';
    c.style.left = p.x + (Math.random() - 0.5) * 40 + 'px'; c.style.top = p.y + (Math.random() - 0.5) * 30 + 'px';
    $('floaters').appendChild(c);
    setTimeout(() => { c.style.transform = `translate(${dst.left + 10 - parseFloat(c.style.left)}px, ${dst.top + 10 - parseFloat(c.style.top)}px) scale(.6)`; c.style.opacity = '0.4'; }, 30 + i * 70);
    setTimeout(() => { c.remove(); const ch = $('coins').parentElement; ch.classList.remove('bump'); void ch.offsetWidth; ch.classList.add('bump'); }, 650 + i * 70);
  }
}
function countUp(el) {
  const m = el.textContent.match(/([\d\s,.]+)\s*$/); if (!m) return;
  const end = parseInt(m[1].replace(/\D/g, ''), 10), pre = el.textContent.slice(0, m.index), t0 = performance.now();
  if (!(end > 0)) return;
  const step = now => { const e = Math.min(1, (now - t0) / 800); el.textContent = pre + Math.round(end * (1 - Math.pow(1 - e, 3))); if (e < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// ett uppdrag blev klart mitt i banan: kort ruta (belöningen betalas när banan är slut)
function misDone(list) { for (const m of list) { banner('📋 ' + t('misDone'), t('m_' + m.k, { n: m.goal })); sfx.coin(); } }
function banner(big, small, long) {
  const b = $('banner'); b.innerHTML = `<b>${big}</b><small>${small || ''}</small>`;
  b.classList.toggle('long', !!long || (small || '').length > 40);
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  G.bannerT = performance.now();
}
function endLevel(won) {
  const g = G.game;
  G.playing = false; G.paused = false; $('pause').hidden = true; G.paid = true;
  $('next').hidden = false; $('resShare').hidden = true; $('resBoard').hidden = true;
  if (save.math) g.coins = Math.round(g.coins * 1.25);   // 1.3 (s9): matteläget ger 25 % mer
  const dub = owned(save, 'dubbla'), extraDub = g.coins;   // 1.3 (p4): Dubbla mynt
  if (dub) g.coins *= 2;
  save.coinsTotal += g.coins;
  if (won) misDone(missionTick(save, 'win'));
  const lc = 15 + 12 * Math.pow(C.COIN_G, save.level - 1);
  if (won) {
    const done = save.level;
    // 📊 första gången banan klaras (bana 1 = introduktionen och första vinsten)
    if (done === save.best) {
      if (done === 1) { stat('intro_klar'); stat('forsta_vinst'); }
      if (done === 3) stat('bana3_klar');
      if (done === 10) stat('bana10_klar');
    }
    // glada ögonblick för betygsfrågan: bossbanor räknas alltid, vanliga banor från bana 5
    if (levelKind(done) !== 'normal' || done >= 5) happyMoment(levelKind(done) !== 'normal' ? 'boss' : 'bana');
    G.askNotis = kanFragaNotis() && (save.notisSoft !== 'later' || levelKind(done) !== 'normal');
    save.coins += g.coins; save.level++; save.best = Math.max(save.best, save.level); store(); if (save.best > done && save.level === save.best) balans?.niva(save.best);
    $('resTitle').textContent = done === 100 ? t('w2open') : done === MAX_LEVEL ? t('conquered') : t('won');
    $('resText').innerHTML = done === 100 ? t('w2text', { c: g.coins }) : done === MAX_LEVEL ? t('titanText', { c: g.coins }) : t('wonText', { n: g.n, c: g.coins, place: place(save.level) });
    if (done === 100) stat('varld2_oppnad');
    if (done === 10 && !save.offer && !owned(save, 'startpaket')) { save.offer = { slut: Date.now() + 48 * 3600e3 }; G.showOffer = true; }
    gcScore(save.best);
    $('next').textContent = t('nextLevel') + ' ▶';
    // 1.3 (p4): visa vad Dubbla mynt hade gett (från bana 4, så att nya spelare inte möts av köp)
    if (!dub && done >= 4 && extraDub > 0) $('resText').innerHTML += `<button class="dublink" id="dubLink">🪙×2 ${t('dubMore', { c: extraDub })} ›</button>`;
    $('resHelp').hidden = true;
  } else {
    const consolation = g.coins;
    save.coins += consolation; store();
    $('resTitle').textContent = t('lost');
    $('resText').innerHTML = t('lostWay', { p: Math.round(g.progress() * 100) }) + (consolation ? ' ' + t('keep', { c: consolation }) : '');
    // 1.3 (u3): varför truppen föll och uppgraderingen som hjälper, med köpknapp direkt i rutan
    const hit = g.lastHit || 'army', u = UPGRADES.find(x => x.id === ({ army: 'dmg', boss: 'dmg', barrel: 'rate', crate: 'start', gate: 'start' }[hit] || 'dmg'));
    $('resWhy').innerHTML = t('lostWhy_' + hit) + ' ' + t('helpUp', { u: `${u.icon} ${t('up_' + u.id)}`, x: upNext(u) });
    helpButton(u);
    $('resHelp').hidden = false;
    $('next').textContent = '↺ ' + t('retry');
    stat('forlust_' + Math.min(save.level, 30));
  }
  // uppdragen och medaljerna betalas här, så att spelaren ser dem samlat
  const mp = missionPay(save, lc), md = checkMedals(save, { maxArmy: G.maxArmy });
  let extra = '';
  if (mp.coins) extra += `<br>${t('misPaid', { c: mp.coins })}${mp.all ? ' 🎉' : ''}`;
  for (const m of md.fresh) extra += `<br>${m.icon} ${t('medalGot', { m: t('md_' + m.id) })} <b>${t('medalCoins', { c: 150 })}</b>`;
  if (md.set) extra += `<br>👑 <b>${t('setDone')}</b>`;
  if (extra) $('resText').innerHTML += `<span class="extra">${extra}</span>`;
  if ($('dubLink')) $('dubLink').onclick = () => { $('result').hidden = true; stat('dubbla_lank'); showShop('resultat', 'dubbla'); };
  for (const b of $('resText').querySelectorAll('b')) if (b.textContent.includes('🪙')) countUp(b);   // 1.3 (a7): mynten räknas upp
  store();
  $('result').hidden = false; $('result').classList.toggle('won', won);
}
function helpButton(u) {
  const b = $('resBuy'), cost = upCost(u);
  b.className = 'buy'; b.disabled = save.coins < cost;
  b.textContent = save.coins >= cost ? t('buyUp', { u: t('up_' + u.id), c: cost }) : t('needCoins', { c: cost - save.coins, u: t('up_' + u.id) });
  // 1.3 (p8): för lite mynt – en väg till Myntsäcken direkt i rutan
  $('resShop').hidden = save.coins >= cost || save.best <= 5;
  $('resShop').textContent = `💰 ${t('ip_myntsack')}: 🪙 ${tal(IAP.myntsack.coins)}`;
  $('resShop').onclick = () => { $('result').hidden = true; showShop('resultat', 'myntsack'); };
  b.onclick = () => { if (!buyUp(u)) return; stat('uppgradering_resultat'); b.className = 'buy done'; b.disabled = true; b.textContent = t('upBought', { u: t('up_' + u.id) }); };
}

// ------------------------------------------------------------------ styrning: dra fingret (eller musen) i sidled, eller piltangenterna
const cv = $('c');
addEventListener('pointerdown', e => { if (!G.playing || e.target.closest?.('button')) return; G.drag = { x0: e.clientX, gx: G.game.x }; });
addEventListener('pointermove', e => { if (!G.drag || !G.playing) return; G.target = G.drag.gx + (e.clientX - G.drag.x0) / Math.min(innerWidth, 520) * 13 * C.STEER; });
addEventListener('pointerup', () => { G.drag = null; });
addEventListener('pointercancel', () => { G.drag = null; });
addEventListener('keydown', e => { G.keys[e.code] = true; });
addEventListener('keyup', e => { G.keys[e.code] = false; });

// ------------------------------------------------------------------ 1.3 lapparna i banan (rapporten m7–m10)
// Guiden lärde ut menyn men inte banan: att skott gör portarna bättre, filväggarna och tunnorna förklarades aldrig.
const recent = () => performance.now() - (G.bannerT || 0) < 2600;
function tips(g) {
  // första vapenlådan på banan: förklara att den kostar soldater
  if (!G.crateHint && save.crateHints < 4) {
    const cr = g.objs.find(o => o.kind === 'crate' && !o.dead && o.z < g.z && g.z - o.z < 40);
    if (cr) { G.crateHint = true; save.crateHints++; store(); banner(t('crateBig'), t('crateTip'), true); return; }
  }
  if (recent() || G.lg?.tip) return;
  // m9: filväggarna första gången, med pilar vid filernas ingång
  if (!save.tips.lanes) {
    const ln = g.objs.find(o => o.kind === 'lanes' && o.z1 < g.z - 8 && g.z - o.z0 < 36);
    if (ln) { save.tips.lanes = 1; store(); banner('⬇ ' + t('laneBig') + ' ⬇', t('laneTip'), true); gfx.laneArrows(ln); stat('lapp_filer'); return; }
  }
  // m10: de två första gångerna en tunna står i vägen
  if ((save.tips.barrel | 0) < 2 && !G.barrelHint) {
    const b = g.objs.find(o => o.kind === 'barrel' && !o.dead && o.z < g.z && g.z - o.z < 36);
    if (b) { G.barrelHint = 1; save.tips.barrel = (save.tips.barrel | 0) + 1; store(); banner('🛢️ ' + t('barrelBig'), t('barrelTip'), true); return; }
  }
}
// m8: första gången skotten gör en minusport bättre: kort lapp, och porten blinkar
function gateTip(g, id) {
  if (save.tips.gate || recent() || G.lg?.tip) return;
  const o = g.objs.find(x => x.id === id);
  if (!o || o.s0 == null || o.s0 >= 0 || (o.op === '-' ? -o.v : o.v) - o.s0 < 1) return;
  save.tips.gate = 1; store(); gfx.gateFlash(id); banner('🎯 ' + t('gateBig'), t('gateTip'), true); stat('lapp_port');
}
// m7: guiden fortsätter in i första banan för nya spelare. Två steg, och spelaren gör för att komma vidare (grundregel 1c):
// dra truppen genom den blå porten, och skjut på den röda porten tills den blivit bättre. Spelet går i halv fart under stegen.
function levelGuide(g) {
  const L = G.lg; if (!L) return;
  const row = pred => { const r = g.objs.filter(o => o.kind === 'gate' && o.row && o.rev === 1 && !o.used && o.z < g.z - 4 && g.z - o.z < 30).sort((a, b) => b.z - a.z); const f = r.length && r.filter(o => o.row === r[0].row); return f && f.find(pred); };
  const val = o => o.op === '-' ? -o.v : o.op === '/' ? -o.v : o.v;
  if (L.step === 0) { const o = row(x => x.op === '+' || x.op === 'x'); if (o) { L.step = 1; showTip(t('lg1'), o); } }
  else if (L.step === 1) { if (L.tip.used) { L.step = 2; hideTip(); } }
  else if (L.step === 2) { const o = row(x => x.op === '-'); if (o) { L.step = 3; L.v0 = val(o); showTip(t('lg2'), o); } }
  else if (L.step === 3 && (L.tip.used || val(L.tip) - L.v0 >= 2)) {
    hideTip(); G.lg = null; save.guideLvl = 1; save.tips.gate = 1; store(); gfx.gateFlash(L.tipId); banner('👍 ' + t('lgDone'), t('gateTip'), true); stat('guide_bana_klar');
  }
}
function showTip(text, o) { const L = G.lg; L.tip = o; L.tipId = o.id; $('tipText').innerHTML = text; $('tip').hidden = false; $('banner').classList.remove('show'); G.slow = 0.5; }
function hideTip() { if (G.lg) G.lg.tip = null; $('tip').hidden = true; G.slow = 1; }
function tipPlace(g) {
  const o = G.lg?.tip; if (!o) return;
  const p = gfx.project((o.x0 + o.x1) / 2, 2.6, o.z), h = $('tipHand');
  h.style.left = p.x + 'px'; h.style.top = p.y + 'px';
}

// ------------------------------------------------------------------ 1.3 utbyggnaderna (rapportens s1–s9)
// Rapporten: «130 banor men bara ett sätt att spela. Det som saknas är ett skäl att öppna appen i morgon.»
// Reglerna ligger i js/modes.js. Här är rutorna: lägena, lägret, gåvan, vapnens nivåer, förmågan och slutrutan.
function renderExtra() {
  const harLagen = MD.upplast(save, 'math'), harLager = MD.upplast(save, 'camp');
  $('modebar').hidden = !harLagen && !harLager;
  $('modesBtn').hidden = !harLagen; $('campBtn').hidden = !harLager;
  $('modesDot').hidden = !((MD.upplast(save, 'daily') && !MD.dagensSpelad(save)) || (MD.eventAktiv() && MD.upplast(save, 'event') && !MD.eventLage(save).klar));
  $('campDot').hidden = !(harLager && MD.lagerAttHamta(save));
  const f = MD.vald(save), alla = MD.formagor(save), ab = $('abilBtn');
  ab.hidden = !f || !MD.upplast(save, 'ability');
  if (f) ab.innerHTML = `<small>${t('ability')}</small> ${f.icon} ${t('ab_' + f.id)}${alla.length > 1 ? ' ›' : ''}`;
  ab.onclick = () => { if (alla.length < 2) return; sfx.init(); sfx.tick(); save.abil = alla[(alla.indexOf(f) + 1) % alla.length].id; store(); renderExtra(); };
}

// ---- lägena (s1 dagens strid, s3 ändlösa marschen, s5 eventet, s8 bossrusningen, s9 matte)
function renderModes() {
  const box = $('modeList'); box.innerHTML = '';
  const rad = (id, desc, hoger, kan, lasTxt, prick) => {
    const b = document.createElement('button');
    b.className = 'moderow' + (kan ? '' : ' locked') + (id === 'event' ? ' ev' : '');
    b.innerHTML = `<span class="mi">${MD.MODES[id].icon}</span><span class="mt"><b>${t('mode_' + id)}${prick ? ' <em class="dot"></em>' : ''}</b><small>${kan ? desc : '🔒 ' + lasTxt}</small></span><span class="mr">${kan ? hoger : ''}</span>`;
    b.onclick = () => { if (!kan) return; startMode(id); };
    box.appendChild(b);
  };
  if (MD.eventAktiv() && MD.upplast(save, 'event')) {
    const e = MD.eventLage(save);
    rad('event', e.klar ? t('eventDoneText') : t('mode_event_d', { n: e.stage, k: MD.EVENT.stages }), e.klar ? '✓' : `${e.stage}/${MD.EVENT.stages}`, !e.klar, '', !e.klar);
  }
  const d = MD.dagensBana(), spelad = MD.dagensSpelad(save);
  rad('daily', t('mode_daily_d', { n: d.level }), spelad ? `🏆 ${tal(save.daily.bast)}` : `<em class="ny">${t('newToday')}</em>`, MD.upplast(save, 'daily'), t('lockedFrom', { n: MD.LAS.daily }), !spelad);
  rad('endless', t('mode_endless_d'), save.rek?.marschen ? `🏆 ${tal(save.rek.marschen)} m` : '', MD.upplast(save, 'endless'), t('lockedFrom', { n: MD.LAS.endless }));
  const bl = MD.bossar(save.best);
  rad('rush', t('mode_rush_d', { k: bl.length }), save.rek?.rush ? `🏆 ${save.rek.rush}/${bl.length}` : '', MD.upplast(save, 'rush') && bl.length > 0, t('rushLocked'));
  $('swMath').hidden = !MD.upplast(save, 'math');
  $('swMath').classList.toggle('on', !!save.math);
  $('swMath').querySelector('i').textContent = save.math ? t('on') : t('off');
}
$('modesBtn').onclick = () => { renderModes(); open('modes'); stat('lagen_oppnad'); };
$('modesClose').onclick = () => closeTo('modes');
$('swMath').onclick = () => { save.math = !save.math; store(); sfx.tick(); renderModes(); stat(save.math ? 'matte_pa' : 'matte_av'); };
function startMode(id) {
  sfx.init(); sfx.tick();
  G.mode = MD.nyttLage(save, id); G.modeCoins = 0;
  $('modes').hidden = true; stat('lage_' + id);
  start();
}
// en etapp är slut: marschen och rusningen fortsätter med samma trupp, annars slutrutan
function modeEtapp(won) {
  const M = G.mode, g = G.game;
  if (won && MD.etappVann(M, g)) {
    const c = g.coins * (owned(save, 'dubbla') ? 2 : 1);
    save.coins += c; G.modeCoins = (G.modeCoins || 0) + c; G.paid = true; store();
    setTimeout(() => { if (G.mode === M && !G.paused) start(); else if (G.mode === M) G.etappVantar = true; }, 1700);
    return;
  }
  if (!won) MD.etappFoll(M, g);
  setTimeout(() => endMode(won), won ? 1900 : 1700);
}
function endMode(won) {
  const M = G.mode, g = G.game;
  G.playing = false; G.paused = false; $('pause').hidden = true; G.paid = true;
  const c = g.coins * (owned(save, 'dubbla') ? 2 : 1);
  save.coins += c; G.modeCoins = (G.modeCoins || 0) + c; save.coinsTotal += G.modeCoins;
  let title, text, score = 0, nyRek = false, again = '↺ ' + t('playAgain');
  const share = $('resShare'); share.hidden = true; $('next').hidden = false;
  if (M.id === 'daily') {
    const r = MD.dagensResultat(save, won ? g.n : 0); score = r.bast;
    title = won ? t('dailyDone') : t('lost');
    text = won ? t('dailyText', { n: tal(g.n), b: tal(r.bast) }) : t('dailyLost', { b: tal(r.bast) });
    if (r.mynt) text += `<br>${t('dailyPay', { c: r.mynt })}`;
    if (won) { share.hidden = false; share.textContent = '📤 ' + t('shareResult'); share.onclick = () => delaResultat(g.n); }
    stat(won ? 'dagens_klar' : 'dagens_forlust');
  } else if (M.id === 'endless') {
    score = M.meter; nyRek = MD.rekord(save, 'marschen', score);
    title = t('marchEnd'); text = t('marchText', { m: tal(score), s: M.stage - 1 });
    stat('marschen_' + Math.min(10, M.stage - 1));
  } else if (M.id === 'rush') {
    score = won ? M.list.length : M.stage - 1; nyRek = MD.rekord(save, 'rush', score);
    title = won ? t('rushAll') : t('rushEnd'); text = t('rushText', { n: score, k: M.list.length });
    stat('rusning_' + score);
  } else {
    if (won) {
      const r = MD.eventVann(save);
      title = r.klar ? t('eventDone') : t('stageDone');
      text = r.ny ? t('eventReward', { c: tal(MD.EVENT.mynt) }) : r.klar ? t('eventDoneText') : t('eventNext', { n: save.event.stage, k: MD.EVENT.stages });
      if (r.klar) $('next').hidden = true; else again = t('nextStage') + ' ▶';
      if (r.ny) { stat('event_klar'); checkMedals(save, {}); }
      else stat('event_etapp_' + (save.event.stage - 1));
    } else { title = t('lost'); text = t('eventRetry'); }
  }
  if (nyRek) text += ` <b>${t('newRecord')}</b>`;
  if (M.id === 'endless' || M.id === 'rush') text += `<br>${t('bestIs', { v: M.id === 'endless' ? tal(save.rek.marschen) + ' m' : save.rek.rush })}`;
  if (G.modeCoins) text += `<br>${t('keep', { c: G.modeCoins })}`;
  const board = MD.MODES[M.id].board;
  if (board && score > 0) gcPost(board, score);
  $('resBoard').hidden = !(board && gcApp()); $('resBoard').textContent = '🏆 ' + t('gc'); $('resBoard').onclick = () => gcShow();
  $('resTitle').textContent = title; $('resText').innerHTML = text; $('resHelp').hidden = true;
  $('next').textContent = again;
  for (const b of $('resText').querySelectorAll('b')) if (b.textContent.includes('🪙')) countUp(b);
  store();
  $('result').hidden = false; $('result').classList.toggle('won', won);
}
// s1: en bild att dela – «412 soldater kom fram» med en armé, dagens datum och spelets namn (ritad här, ingen server)
async function delaResultat(n) {
  sfx.init(); sfx.tick();
  const text = t('dailyShare', { n: tal(n) }), url = `https://apps.apple.com/app/id${APP_ID}`;
  try {
    const blob = await delningsbild(n), file = new File([blob], 'add-and-conquer.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${url}` }); stat('delad_bild'); return; }
  } catch (e) { if (/abort|cancel/i.test(String(e?.name || e?.message))) return; }
  const r = window.flerspel8?.dela ? await window.flerspel8.dela({ id: APP_ID, text, titel: 'Crowd Runner' }) : 'avbruten';
  if (r === 'delad') stat('delad');
}
window.__sk.delbild = n => delningsbild(n);   // för proven
function delningsbild(n) {
  const c = document.createElement('canvas'); c.width = c.height = 1080;
  const x = c.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round';
  const poly = (col, ...q) => { x.fillStyle = col; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
  // himmel med solstrålar i samma kantiga stil som spelet
  const sky = x.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#1c4f9c'); sky.addColorStop(1, '#8fd0ff');
  x.fillStyle = sky; x.fillRect(0, 0, 1080, 1080);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .1; poly('rgba(255,255,255,.08)', [540, 420], [540 + Math.cos(a) * 1100, 420 + Math.sin(a) * 1100], [540 + Math.cos(a + .26) * 1100, 420 + Math.sin(a + .26) * 1100]); }
  // berg och mark
  poly('#5f86b8', [0, 640], [150, 520], [290, 610], [420, 540], [540, 640]); poly('#7ba2cf', [150, 520], [200, 560], [120, 570]); poly('#5f86b8', [540, 640], [700, 530], [820, 600], [960, 500], [1080, 610], [1080, 660]); poly('#7ba2cf', [960, 500], [1010, 560], [930, 556]);
  x.fillStyle = '#5da84c'; x.fillRect(0, 634, 1080, 446); poly('#4b9340', [0, 634], [300, 634], [0, 860]); poly('#6cba58', [1080, 634], [800, 634], [1080, 900]);
  // vägen
  poly('#dfe6ee', [404, 634], [676, 634], [1110, 1080], [-30, 1080]); poly('#5a6070', [424, 634], [656, 634], [1050, 1080], [30, 1080]); poly('#656c7d', [424, 634], [540, 634], [540, 1080], [30, 1080]);
  for (let i = 0; i < 5; i++) { const y = 660 + i * 84, w = 5 + i * 3; poly('#fff3c8', [540 - w, y], [540 + w, y], [540 + w * 1.25, y + 42 + i * 6], [540 - w * 1.25, y + 42 + i * 6]); }
  // en blå ×3-port längre fram
  poly('#1f58ad', [440, 606], [640, 606], [640, 684], [440, 684]); poly('#3f93f5', [446, 612], [634, 612], [634, 678], [446, 678]); poly('#6fb4ff', [446, 612], [634, 612], [446, 640]);
  for (const q of [430, 634]) { poly('#e6eaf0', [q, 596], [q + 16, 596], [q + 16, 700], [q, 700]); poly('#ffe27a', [q + 8, 582], [q + 18, 594], [q + 8, 604], [q - 2, 594]); }
  x.fillStyle = '#fff'; x.font = '900 54px system-ui,-apple-system,sans-serif'; x.fillText('×3', 540, 664);
  // armén: blå soldater i en solros-formation, fler ju fler som kom fram
  const k = Math.min(170, Math.max(14, Math.round(Math.sqrt(n) * 7))), pts = [];
  for (let i = 0; i < k; i++) { const a = i * 2.39996, r = 21 * Math.sqrt(i); pts.push([540 + Math.cos(a) * r * 1.7, 905 + Math.sin(a) * r * 0.55]); }
  pts.sort((a, b) => a[1] - b[1]);
  const skin = skinById(save.skin);
  for (const [px, py] of pts) {
    x.fillStyle = 'rgba(20,16,40,.28)'; x.beginPath(); x.ellipse(px + 3, py + 20, 17, 7, 0, 0, 7); x.fill();
    x.fillStyle = skin.dark; x.fillRect(px - 9, py + 6, 7, 14); x.fillRect(px + 2, py + 6, 7, 14);
    x.fillStyle = '#8a7a55'; x.fillRect(px - 11, py - 4, 22, 14); x.fillStyle = '#e8dcc0'; x.fillRect(px - 11, py - 6, 22, 5);
    rita(x, skin.icon, px, py - 13, 34);
  }
  // texten överst, med mörk kant så att den läses mot himlen
  const T = (s, y, px, col) => { x.__kant = true; x.lineWidth = px * .16; x.strokeStyle = 'rgba(12,30,66,.85)'; x.fillStyle = col; skrivText(x, s, 540, y, px, 1000); };
  T('CROWD RUNNER', 118, 78, '#fff');
  T(`📅 ${t('mode_daily')} · ${new Date().toLocaleDateString(LANG === 'en' ? 'en-US' : LANG, { day: 'numeric', month: 'long' })}`, 190, 42, '#ffd54a');
  T(tal(n), 408, 210, '#fff'); T(t('dailyImg'), 492, 56, '#fff'); T(t('dailyImg2'), 560, 40, '#e4f1ff');
  return new Promise(r => c.toBlob(r, 'image/png'));
}

// ---- s2 dagliga gåvan och sviten
function visaGava() {
  if (!MD.upplast(save, 'gift') || $('menu').hidden || gI >= 0 || G.mode || !$('offer').hidden || !$('notisAsk').hidden) return;
  const L = MD.gavaLage(save); if (!L.kan) return;
  const lc = MD.banMynt(save.best || 1), dagar = $('giftDays'); dagar.innerHTML = '';
  MD.GAVA.forEach((g, i) => {
    const d = document.createElement('div');
    d.className = 'gd' + (i + 1 < L.steg ? ' done' : i + 1 === L.steg ? ' now' : '');
    const ic = g === 'lada' ? '📦' : g === 'uniform' ? '🎖️' : '🪙';
    d.innerHTML = `<small>${t('giftDay', { n: i + 1 })}</small><span>${i + 1 < L.steg ? '✓' : ic}</span><b>${typeof g === 'number' ? tal(Math.round(lc * g)) : g === 'lada' ? '3 🔩' : t('sk_veteran')}</b>`;
    dagar.appendChild(d);
  });
  $('giftSub').textContent = L.borta ? t('giftForgiven') : t('giftStreak', { n: L.svit });
  $('giftWhat').textContent = '';
  const btn = $('giftTake'); btn.textContent = t('giftTake');
  btn.onclick = () => {
    const u = MD.hamtaGava(save); store(); sfx.init(); sfx.coin(); stat('gava_dag' + u.steg);
    $('giftWhat').innerHTML = t('giftGot', { c: tal(u.mynt) }) + (u.delar ? ` · +${u.delar} 🔩` : '') + (u.skin ? `<br>🎖️ ${t('sk_veteran')}!` : '');
    dagar.querySelector('.now')?.classList.replace('now', 'done');
    btn.textContent = t('close'); btn.onclick = () => closeTo('gift');
  };
  $('menu').hidden = true; $('gift').hidden = false; stat('gava_visad');
}

// ---- s4 lägret
function renderCamp() {
  const box = $('campList'); box.innerHTML = '';
  for (const b of MD.LAGER) {
    const I = MD.lagerHar(save, b), pris = b.pris(I.niva), max = I.niva >= b.max, d = document.createElement('div');
    d.className = 'bld';
    d.innerHTML = `<span class="bi">${b.icon}</span><div class="bt"><b>${t('camp_' + b.id)} · ${t('lvlShort', { n: I.niva })}</b><small>${t('camp_' + b.id + '_d', { n: tal(I.perH) })}</small>` +
      `<div class="bar"><i style="width:${Math.round(I.andel * 100)}%"></i></div></div><div class="bb"><button class="take"${I.har > 0 ? '' : ' disabled'}>${b.id === 'kasern' ? '🪖' : '🪙'} +${tal(I.har)}</button>` +
      `<button class="build"${!max && save.coins >= pris ? '' : ' disabled'}>${max ? t('maxed') : `⬆ 🪙 ${tal(pris)}`}</button></div>`;
    d.querySelector('.take').onclick = () => { const v = MD.lagerHamta(save, b.id); if (v) { store(); sfx.coin(); stat('lager_hamta_' + b.id); } renderCamp(); };
    d.querySelector('.build').onclick = () => { if (MD.lagerBygg(save, b.id)) { store(); sfx.coin(); stat('lager_bygg_' + b.id + '_' + (I.niva + 1)); } renderCamp(); };
    box.appendChild(d);
  }
  $('campReserve').innerHTML = save.reserve ? t('campReserve', { n: save.reserve }) : '';
  $('menuCoins').textContent = save.coins;
}
$('campBtn').onclick = () => { renderCamp(); open('camp'); stat('lager_oppnat'); };
$('campClose').onclick = () => closeTo('camp');

// ---- s7 vapnens nivåer
function visaVapen(w) {
  const l = MD.vapenNiva(save, w.id), p = MD.vapenPris(save, w.id), delar = save.parts || 0;
  $('wsTitle').textContent = `${w.icon} ${wname(w)}`;
  $('wsStars').textContent = '★'.repeat(l) + '☆'.repeat(MD.WLVL.max - l);
  $('wsText').innerHTML = t('wlvlNow', { p: Math.round((MD.WLVL.skada(l) - 1) * 100) }) + '<br>' +
    (p ? t('wlvlCost', { n: p.niva, p: Math.round((MD.WLVL.skada(p.niva) - 1) * 100), d: p.delar, h: delar, c: tal(p.mynt) }) : t('wlvlMax')) + `<br><small>${t('wlvlParts')}</small>`;
  const up = $('wsUp'), kan = p && delar >= p.delar && save.coins >= p.mynt;
  up.hidden = !p; up.disabled = !kan;
  if (p) up.textContent = `⬆ ${'★'.repeat(p.niva)} · 🪙 ${tal(p.mynt)} + ${p.delar} 🔩`;
  up.onclick = () => { if (!MD.vapenUpp(save, w.id)) return; store(); sfx.weapon(); stat('vapen_niva_' + w.id + '_' + (l + 1)); visaVapen(w); };
  $('wsUse').hidden = true;
  $('menu').hidden = true; $('wsheet').hidden = false;
}
$('wsClose').onclick = () => closeTo('wsheet');

// ---- s6 befälhavarens förmåga: knappen laddas under banan
function abilStart() {
  G.abil = MD.upplast(save, 'ability') ? MD.vald(save) : null;
  G.abilT = MD.LADDNING * 0.4;
  $('abil').hidden = !G.abil;
  if (G.abil) $('abilIcon').textContent = G.abil.icon;
  abilTick(0);
}
function abilTick(dt) {
  if (!G.abil) return;
  G.abilT = Math.min(MD.LADDNING, G.abilT + dt);
  const p = G.abilT / MD.LADDNING, b = $('abil');
  b.style.setProperty('--p', Math.round(p * 100));
  b.classList.toggle('ready', p >= 1);
}
$('abil').onclick = e => {
  e.stopPropagation();
  if (!G.abil || !G.playing || G.paused || G.abilT < MD.LADDNING) return;
  if (G.game.ability(G.abil.id)) { G.abilT = 0; stat('formaga_' + G.abil.id); if (!save.abilUsed) { save.abilUsed = 1; store(); } }
};

// ------------------------------------------------------------------ slingan
function loop() {
  const now = performance.now(), dt = Math.min(0.05, (now - G.last) / 1000);
  G.last = now; if (!document.hidden) balans?.tick(dt);
  const g = G.game;
  if (g) {
    if (G.playing) {
      const k = (G.keys.ArrowLeft || G.keys.KeyA ? -1 : 0) + (G.keys.ArrowRight || G.keys.KeyD ? 1 : 0);
      if (k) G.target = g.x + k * 0.6;
      if (G.target !== undefined) g.steer(g.x + Math.max(-14 * dt, Math.min(14 * dt, G.target - g.x)));
      tips(g); levelGuide(g);
      const nb = g.bullets.length;
      g.step(dt * (G.slow || 1));
      if (g.n > G.maxArmy) G.maxArmy = g.n;
      abilTick(dt * (G.slow || 1));
      if (g.bullets.length > nb) sfx.shot();
    }
    gfx.frame(dt, g);
    hud(g);
  }
  requestAnimationFrame(loop);
}
function hud(g) {
  tipPlace(g);
  const p = gfx.project(g.x, 1.6 + Math.min(1.5, g.radius() * 0.35), g.z);
  const pill = $('count');
  pill.textContent = g.n; pill.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
  // 1.3 (a10): siffran studsar och blinkar grönt eller rött när antalet ändras
  if (G.lastN != null && g.n !== G.lastN && performance.now() - (G.pulseT || 0) > 160) {
    G.pulseT = performance.now(); const up = g.n > G.lastN;
    pill.classList.remove('opp', 'ner'); void pill.offsetWidth; pill.classList.add(up ? 'opp' : 'ner');
  }
  G.lastN = g.n;
  pill.classList.toggle('low', g.n < 5);
  pill.style.opacity = g.state === 'won' ? '0' : '';
  if (G.combo && G.combo.el) { const q = gfx.project(g.x, 2.6 + Math.min(1.5, g.radius() * 0.35), g.z); G.combo.el.style.left = q.x + 'px'; G.combo.el.style.top = (q.y - 40) + 'px'; }
  const total = g.kind === 'normal' ? -g.lv.finishZ : -g.boss.z;
  $('progBar').style.width = Math.min(100, Math.max(0, -g.z / total * 100)) + '%';
  $('coins').textContent = save.coins + (g.coins && !G.paid ? ` +${g.coins}` : '');
  if (!$('bossBox').hidden) $('bossBar').style.width = Math.max(0, g.boss.hp / g.boss.mhp * 100) + '%';
}

addEventListener('resize', () => gfx.resize());
gfx.resize();
gfx.load(f => { $('loadBar').style.width = Math.round(f * 100) + '%'; }).then(() => {
  $('loading').hidden = true;
  // 1.2: medaljer för det spelaren redan klarat före uppdateringen, köp som ska tillbaka, Game Center tyst
  checkMedals(save); store();
  showMenu();
  loop();
  listenPurchases(save, () => { store(); gfx.setSkin(skinById(save.skin)); if (!$('menu').hidden) renderMenu(); if (!$('shop').hidden) { renderShop(); $('shopMsg').textContent = t('thanks'); } });
  restore(save, true).then(n => { if (n > 0) { store(); gfx.setSkin(skinById(save.skin)); renderMenu(); } });
  gcSignIn().then(() => { gcSync(save); renderMenu(); });
  if (!save.guide) { if (nyInstallation) showGuide(); else { save.guide = 1; store(); } }
});
