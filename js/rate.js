// ADD & CONQUER — betygsfrågan i App Store (@capacitor-community/in-app-review, förlaga santa-surfer/js/rate.js).
// Ställs bara i ett glatt ögonblick (bana klar, bossen besegrad, nytt vapen), aldrig för en helt ny spelare
// (minst 3 speldagar eller 4 glada ögonblick), högst var 120:e dag – och Apple visar själv rutan högst 3 gånger om året.
// Aldrig från en knapp: knappen «Betygsätt» i inställningarna öppnar i stället App Store-sidan (RATE_URL).
// På webben händer ingenting.
const KEY = 'sifferkriget.rate';
export const APP_ID = '6844266864';
export const RATE_URL = `https://apps.apple.com/app/id${APP_ID}?action=write-review`;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
const plug = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.InAppReview || null : null; } catch { return null; } };

// speldagar: varje dag appen öppnas räknas en gång
export function playDay() {
  const s = read(), d = new Date().toDateString();
  if (s.day !== d) { s.day = d; s.days = (s.days | 0) + 1; write(s); }
  return s.days | 0;
}

export function happyMoment(why) {
  const s = read(); s.happy = (s.happy | 0) + 1; write(s);
  const P = plug() || window.__betygTest;   // låtsaspluginen i proven
  if (!P?.requestReview) return false;
  if ((s.days | 0) < 3 && s.happy < 4) return false;
  if (s.last && Date.now() - s.last < 120 * 864e5) return false;
  s.last = Date.now(); s.n = (s.n | 0) + 1; s.why = String(why || '').slice(0, 12); write(s);
  try { window.stats8?.h('betyg_fragad'); } catch { /* ingen statistik */ }
  // vänta tills resultatrutan har synts en stund
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1600);
  return true;
}
