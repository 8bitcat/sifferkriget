// ADD & CONQUER — servernotiser (grundregel 5 och bonus 15 «Vi saknar dig»), @capacitor/push-notifications.
// Telefonens pushkod skickas till vår server addconquer.8bitcat.io (server/) vid start och varje gång appen kommer
// fram, med språket, bästa banan och tidszonen. Servern skickar «Vi saknar dig» efter 14 och 21 dagar utan spel och en
// gång «Ny värld öppen!» (Titanens rike) – aldrig mellan 21 och 08 hos spelaren. Dag 3 och 7 sköter de lokala
// påminnelserna i notify.js.
// Lov: samma iOS-ruta som de lokala påminnelserna (notify.js askOnce, när första banan är klar). Pushkoden hämtas
// först när lovet finns; utan lov eller med notiserna avstängda under ⚙️ skickas ingenting (avstängt = koden tas bort).
import { LANG } from './i18n.js';

export const SERVER = 'https://addconquer.8bitcat.io';
const KEY = 'sifferkriget.push';   // pushkoden, för sig (inte i sparningen)
const PN = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.PushNotifications || null : null; } catch { return null; } };
const st8 = h => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
let token = '';
try { token = localStorage.getItem(KEY) || ''; } catch { /* ingen lagring */ }
let S = null;   // sparningen (main.js): best, notis, notisAsked

async function lov() { const pn = PN(); if (!pn) return false; try { return (await pn.checkPermissions())?.receive === 'granted'; } catch { return false; } }

// koden + språk + bästa bana + tidszon till servern. Avstängt i spelet eller lovet borttaget i iOS: koden tas bort där.
async function tell() {
  if (!token || !S) return;
  const on = S.notis !== false && await lov();
  try {
    fetch(SERVER + '/push', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, lang: LANG, best: S.best | 0 || 1, tz: new Date().getTimezoneOffset(), on }) }).catch(() => {});
  } catch { /* inget nät */ }
}
// hämta pushkoden (händelsen "registration") – bara om frågan redan ställts, lovet finns och notiserna är på
async function register() {
  const pn = PN(); if (!pn || !S?.notisAsked || S.notis === false || !(await lov())) return;
  try { await pn.register(); } catch { /* ok */ }
}

export function startPush(save) {
  S = save;
  const pn = PN(); if (!pn) return;
  try {
    pn.addListener('registration', t => { if (t?.value) { token = t.value; try { localStorage.setItem(KEY, token); } catch { /* ok */ } tell(); } });
    pn.addListener('pushNotificationActionPerformed', () => st8('notis_oppnad'));
  } catch { /* ok */ }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tell(); });
  tell();
  register();
}
// efter iOS-rutan (askOnce) och när notiserna slås på/av under ⚙️
export function pushSync() { register(); tell(); }
