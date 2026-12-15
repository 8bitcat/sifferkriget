// ADD & CONQUER (Sifferkriget) — meny, styrning, mätare, sparning.
import { C, UPGRADES, VERSION, WEAPONS, weaponById, levelKind, MAX_LEVEL, upgradeCost } from './config.js';
import { themeFor } from './themes.js';
import { Game } from './game.js';
import { Gfx } from './gfx.js';
import { sfx } from './audio.js';
import { t, translatePage, LANG } from './i18n.js';
import { happyMoment, playDay, RATE_URL, APP_ID } from './rate.js';
import { notifyApp, schedule, askOnce, listen } from './notify.js';
import { MORE } from './more.js';

translatePage();
const place = l => t('p_' + themeFor(l).id), wname = w => t('w_' + w.id);
const KIND = { boss: { icon: '💀', name: 'boss', near: 'bossNear' }, big: { icon: '👹', name: 'bigBoss', near: 'bigNear' }, mega: { icon: '🤖', name: 'megaBoss', near: 'megaNear' } };

const $ = id => document.getElementById(id);
const LS = 'sifferkriget';
// 📊 anonym statistik (js/stats8.js → stats.8bitcat.io): ett slumpat id, dagarna appen används och stegen i spelet.
// befintlig = spelaren hade en sparning innan statistiken fanns (räknas då inte som ny installation).
window.stats8?.start('add-and-conquer', { version: VERSION, befintlig: localStorage.getItem(LS) != null });
const stat = n => window.stats8?.h(n);
const nyInstallation = localStorage.getItem(LS) == null;
const save = Object.assign({ level: 1, coins: 0, up: { start: 0, dmg: 0, rate: 0 }, best: 1, weapons: ['gevar'], wpn: 'gevar', crateHints: 0, sound: true, notis: true }, JSON.parse(localStorage.getItem(LS) || '{}'));
const store = () => localStorage.setItem(LS, JSON.stringify(save));
const upVal = id => UPGRADES.find(u => u.id === id).val(save.up[id]);
const upCost = u => upgradeCost(u, save.up[u.id]);

const gfx = new Gfx($('c'));
sfx.setMuted(!save.sound);
playDay();
listen();
const G = { game: null, playing: false, last: performance.now(), drag: null, keys: {} };
window.__sk = { G, gfx, save };

// ------------------------------------------------------------------ meny
function renderMenu() {
  const K = KIND[levelKind(save.level)];
  $('menuLevel').textContent = `${t('level', { n: save.level })} · ${place(save.level)}${K ? ' ' + K.icon : ''}`;
  $('coins').textContent = save.coins;
  $('menuCoins').textContent = save.coins;
  const box = $('ups'); box.innerHTML = '';
  for (const u of UPGRADES) {
    const cost = upCost(u), b = document.createElement('button');
    b.className = 'up'; b.disabled = save.coins < cost;
    b.innerHTML = `<span class="ic">${u.icon}</span><b>${t('up_' + u.id)}</b><small>${t('up_' + u.id + '_v', { v: u.id === 'start' ? u.val(save.up[u.id]) : u.val(save.up[u.id]).toFixed(2) })}</small><span class="cost">🪙 ${cost}</span>`;
    b.onclick = () => { if (save.coins < cost) return; save.coins -= cost; save.up[u.id]++; store(); sfx.init(); sfx.coin(); renderMenu(); };
    box.appendChild(b);
  }
  // vapnen man har hittat: välj vilket truppen börjar med
  const wb = $('wpns'); wb.innerHTML = '';
  for (const w of WEAPONS) {
    const have = save.weapons.includes(w.id), b = document.createElement('button');
    b.className = 'wp' + (save.wpn === w.id ? ' on' : '') + (have ? '' : ' locked');
    b.innerHTML = have ? `<span>${w.icon}</span><small>${wname(w)}</small>` : `<span>🔒</span><small>${t('lockedFrom', { n: w.from })}</small>`;
    b.title = have ? wname(w) : t('lockedTip', { n: w.from });
    b.onclick = () => { if (!have) return; save.wpn = w.id; store(); sfx.init(); sfx.tick(); renderMenu(); };
    wb.appendChild(b);
  }
}
function showMenu() {
  $('menu').hidden = false; $('result').hidden = true; $('hud').classList.add('dim'); G.playing = false;
  // nästa banas plats syns bakom menyn
  G.game = new Game(save.level, upVal('start'), { dmg: 1, rate: 1, weapon: save.wpn }, () => {});
  gfx.build(G.game);
  renderMenu();
}
$('play').onclick = () => { sfx.init(); if (gI >= 0) { gI = GUIDE.length; guideStep(); } start(); };
// banorna: välj vilken nådd bana som helst (bossbanorna har egen färg)
$('mapBtn').onclick = () => {
  sfx.init(); sfx.tick();
  const grid = $('mapGrid'); grid.innerHTML = '';
  const top = Math.max(MAX_LEVEL, Math.ceil(save.best / 10) * 10);
  for (let l = 1; l <= top; l++) {
    const k = levelKind(l), b = document.createElement('button');
    const open = l <= save.best;
    b.className = `lv ${k}${l < save.best ? ' done' : ''}${l === save.level ? ' cur' : ''}${open ? '' : ' locked'}`;
    b.innerHTML = KIND[k] ? `<i>${KIND[k].icon}</i>${l}` : String(l);
    b.onclick = () => { if (!open) return; save.level = l; store(); sfx.tick(); $('map').hidden = true; showMenu(); };
    grid.appendChild(b);
  }
  $('map').hidden = false; $('menu').hidden = true;
  grid.querySelector('.cur')?.scrollIntoView({ block: 'center' });
};
$('mapClose').onclick = () => { $('map').hidden = true; $('menu').hidden = false; };
$('next').onclick = () => { sfx.init(); showMenu(); if (G.askNotis) { G.askNotis = false; askOnce(save, store); } };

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
$('swNotis').onclick = () => { save.notis = !save.notis; store(); sfx.tick(); renderSettings(); if (save.notis) askOnce(save, store); remind(); };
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
  const r = window.flerspel8?.dela ? await window.flerspel8.dela({ id: APP_ID, text, titel: 'Add & Conquer' }) : 'avbruten';
  if (r === 'delad') stat('delad');
  if (r === 'kopierad' && msgEl) { msgEl.textContent = t('shareCopied'); setTimeout(() => { if (msgEl.textContent === t('shareCopied')) msgEl.textContent = msgEl.id === 'ver' ? 'v' + VERSION : ''; }, 2500); }
}
$('shareBtn').onclick = () => share($('ver'));
// Guiden (Carl 13 dec: «en tutorial som visar på ett enkelt sätt hur man använder appen»): sex steg som pekar på menyns
// riktiga knappar. Visas en gång för nya spelare, kan hoppas över och öppnas igen under ⚙️ «Så spelar du».
const GUIDE = [['g1', 'play'], ['g2', null], ['g3', 'ups'], ['g4', 'wpns'], ['g5', 'mapBtn'], ['g6', 'setBtn']];
let gI = -1, gMal = null;
function guideStep() {
  gMal?.classList.remove('gmal'); gMal = null;
  if (gI >= GUIDE.length) { $('guide').hidden = true; gI = -1; save.guide = 1; store(); stat('guide_klar'); return; }
  const [k, id] = GUIDE[gI];
  $('gText').innerHTML = t(k); $('gStep').textContent = t('gStepOf', { i: gI + 1, n: GUIDE.length });
  $('gNext').textContent = t(gI === GUIDE.length - 1 ? 'gDone' : 'gNext');
  if (id) { gMal = $(id); gMal.classList.add('gmal'); gMal.scrollIntoView?.({ block: 'nearest' }); }
  // rutan hamnar på den halva av skärmen där knappen inte är
  const r = gMal?.getBoundingClientRect(), upp = r && r.top + r.height / 2 > innerHeight / 2;
  $('guide').classList.toggle('upp', !!upp);
}
function showGuide() {
  $('settings').hidden = true; $('more').hidden = true; $('menu').hidden = false;
  gI = 0; $('guide').hidden = false; guideStep();
}
$('gNext').onclick = () => { sfx.init(); sfx.tick(); gI++; guideStep(); };
$('gSkip').onclick = () => { sfx.tick(); gI = GUIDE.length; guideStep(); stat('guide_hoppad'); };
$('setGuide').onclick = () => { sfx.init(); sfx.tick(); showGuide(); };
$('setShare').onclick = () => share($('setMsg'));
$('moreBtn').onclick = () => showMore('menu');
$('setMore').onclick = () => showMore('settings');
$('moreClose').onclick = () => { sfx.tick(); $('more').hidden = true; $(G.moreFrom || 'menu').hidden = false; };

// påminnelserna läggs om varje gång appen går i bakgrunden (notify.js)
function remind() {
  const cheapest = Math.min(...UPGRADES.map(u => upCost(u)));
  schedule({ level: save.level, boss: levelKind(save.level) !== 'normal', place: place(save.level), canUpgrade: save.coins >= cheapest, turn: save.notisTurn = (save.notisTurn | 0) + 1 }, save.notis);
  store();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) remind(); });
$('ver').textContent = 'v' + VERSION;

function start() {
  const g = G.game = new Game(save.level, upVal('start'), { dmg: upVal('dmg'), rate: upVal('rate'), weapon: save.wpn }, onEvent);
  gfx.build(g);
  G.target = 0;
  $('menu').hidden = true; $('result').hidden = true; $('hud').classList.remove('dim');
  $('lvl').textContent = t('level', { n: save.level });
  $('bossBox').hidden = true;
  $('wpn').textContent = g.wpn.icon;
  const K = KIND[g.kind];
  $('bossBox').querySelector('b').textContent = K ? `${K.icon} ${t(K.name)}` : '';
  banner(t('level', { n: save.level }) + (K ? ' ' + K.icon : ''), K ? t(K.near) : place(save.level));
  G.crateHint = false;
  G.playing = true;
}

// ------------------------------------------------------------------ händelser från reglerna
function floater(text, x, z, cls) {
  const p = gfx.project(x, 1.6, z), d = document.createElement('div');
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
      gfx.burst(g.x, 1.5, g.z - 1, ev.d >= 0 ? '#5fb0ff' : '#ff5a4a', 10, 5);
      break;
    }
    case 'gateHit': gfx.gatePulse(ev.id); sfx.tick(); break;
    case 'barrelHit': gfx.barrelHit(ev.id); if (Math.random() < 0.3) sfx.thud(); break;
    case 'barrel': gfx.barrelDead(ev.id); sfx.boom(); floater(`+${ev.coins} 🪙`, ev.x, ev.z, 'coin'); break;
    case 'crate': {
      gfx.barrelDead(ev.id); sfx.boom();
      if (ev.weapon) {
        const w = weaponById(ev.weapon);
        sfx.weapon(); $('wpn').textContent = w.icon;
        const fresh = !save.weapons.includes(w.id);
        if (fresh) { save.weapons.push(w.id); store(); }
        banner(`${w.icon} ${wname(w)}!`, fresh ? t('newWeapon') : t('swapped'));
      } else floater(`+${ev.coins} 🪙`, ev.x, ev.z, 'coin');
      break;
    }
    case 'boom': gfx.boom(ev.x, ev.z, ev.r); sfx.rocket(); break;
    case 'crush': gfx.burst(g.x, 0.6, g.z - 1, '#2f7fe0', ev.k * 2, 4); break;
    case 'armyHit': gfx.burst(ev.x, 0.7, ev.z, '#d8402f', 3, 4); break;
    case 'melee': gfx.burst(g.x, 0.7, g.z - g.radius(), '#d8402f', ev.k * 2, 5); gfx.burst(g.x, 0.7, g.z - g.radius() + 0.4, '#2f7fe0', ev.k * 2, 5); sfx.melee(); break;
    case 'boss': $('bossBox').hidden = false; sfx.boss(); if (save.level === save.best && levelKind(save.level) !== 'normal' && save.level <= 10) stat('forsta_boss'); break;
    case 'smash': gfx.smash(); sfx.smash(); floater('−' + ev.k, g.x, g.z, 'bad'); break;
    case 'bossHit': break;
    case 'horde': banner(t('hordeBig'), t('hordeSmall')); sfx.boss(); break;
    case 'summon':banner(KIND[g.kind].icon + ' ' + t('summon'), ''); sfx.boss(); break;
    case 'rockets': gfx.rockets(g.x, g.z, g.radius()); sfx.rocket(); floater('−' + ev.k, g.x, g.z, 'bad'); break;
    case 'won': setTimeout(() => endLevel(true), 1300); sfx.won(); break;
    case 'lost': setTimeout(() => endLevel(false), 900); sfx.lost(); break;
  }
}
function banner(big, small) {
  const b = $('banner'); b.innerHTML = `<b>${big}</b><small>${small}</small>`;
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
function endLevel(won) {
  const g = G.game;
  G.playing = false;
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
    G.askNotis = true;
    save.coins += g.coins; save.level++; save.best = Math.max(save.best, save.level); store();
    $('resTitle').textContent = done === MAX_LEVEL ? t('conquered') : t('won');
    $('resText').innerHTML = done === MAX_LEVEL ? t('conqText', { c: g.coins }) : t('wonText', { n: g.n, c: g.coins, place: place(save.level) });
    $('next').textContent = t('next');
  } else {
    const consolation = g.coins;
    save.coins += consolation; store();
    $('resTitle').textContent = t('lost');
    $('resText').innerHTML = t('lostText') + (consolation ? '<br>' + t('keep', { c: consolation }) : '');
    $('next').textContent = t('retry');
  }
  $('result').hidden = false; $('result').classList.toggle('won', won);
}

// ------------------------------------------------------------------ styrning: dra fingret (eller musen) i sidled, eller piltangenterna
const cv = $('c');
addEventListener('pointerdown', e => { if (!G.playing) return; G.drag = { x0: e.clientX, gx: G.game.x }; });
addEventListener('pointermove', e => { if (!G.drag || !G.playing) return; G.target = G.drag.gx + (e.clientX - G.drag.x0) / Math.min(innerWidth, 520) * 13 * C.STEER; });
addEventListener('pointerup', () => { G.drag = null; });
addEventListener('pointercancel', () => { G.drag = null; });
addEventListener('keydown', e => { G.keys[e.code] = true; });
addEventListener('keyup', e => { G.keys[e.code] = false; });

// ------------------------------------------------------------------ slingan
function loop() {
  const now = performance.now(), dt = Math.min(0.05, (now - G.last) / 1000);
  G.last = now;
  const g = G.game;
  if (g) {
    if (G.playing) {
      const k = (G.keys.ArrowLeft || G.keys.KeyA ? -1 : 0) + (G.keys.ArrowRight || G.keys.KeyD ? 1 : 0);
      if (k) G.target = g.x + k * 0.6;
      if (G.target !== undefined) g.steer(g.x + Math.max(-14 * dt, Math.min(14 * dt, G.target - g.x)));
      // första vapenlådan på banan: förklara att den kostar soldater
      if (!G.crateHint && save.crateHints < 4) {
        const cr = g.objs.find(o => o.kind === 'crate' && !o.dead && o.z < g.z && g.z - o.z < 40);
        if (cr) { G.crateHint = true; save.crateHints++; store(); banner(t('crateBig'), t('crateSmall', { n: Math.ceil(cr.hp) })); }
      }
      const nb = g.bullets.length;
      g.step(dt);
      if (g.bullets.length > nb) sfx.shot();
    }
    gfx.frame(dt, g);
    hud(g);
  }
  requestAnimationFrame(loop);
}
function hud(g) {
  const p = gfx.project(g.x, 1.6 + Math.min(1.5, g.radius() * 0.35), g.z);
  const pill = $('count');
  pill.textContent = g.n; pill.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
  pill.classList.toggle('low', g.n < 5);
  if (G.combo && G.combo.el) { const q = gfx.project(g.x, 2.6 + Math.min(1.5, g.radius() * 0.35), g.z); G.combo.el.style.left = q.x + 'px'; G.combo.el.style.top = (q.y - 40) + 'px'; }
  const total = g.kind === 'normal' ? -g.lv.finishZ : -g.boss.z;
  $('progBar').style.width = Math.min(100, Math.max(0, -g.z / total * 100)) + '%';
  $('coins').textContent = save.coins + (g.coins ? ` +${g.coins}` : '');
  if (!$('bossBox').hidden) $('bossBar').style.width = Math.max(0, g.boss.hp / g.boss.mhp * 100) + '%';
}

addEventListener('resize', () => gfx.resize());
gfx.resize();
gfx.load(f => { $('loadBar').style.width = Math.round(f * 100) + '%'; }).then(() => {
  $('loading').hidden = true;
  showMenu();
  loop();
  if (!save.guide) { if (nyInstallation) showGuide(); else { save.guide = 1; store(); } }
});
