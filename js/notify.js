// ADD & CONQUER — lokala påminnelser (@capacitor/local-notifications), grundregel 4: notiser som får folk att komma tillbaka.
// Schemaläggs i telefonen när appen går i bakgrunden:
//   - nästa kväll: «bana N väntar» (växlande texter, bossen nämns när nästa bana är en bossbana)
//   - «du har råd med en uppgradering» när mynten räcker
//   - kom tillbaka efter 3 och 7 dagar; efter det kommer inget mer
// Regler: lov frågas först när första banan är klar (inte vid start), högst 2 per dag, inga mellan 21 och 08,
// kan stängas av under ⚙️. Inget av detta lämnar telefonen. Servernotiserna (grundregel 5, dag 14/21 och nya
// världen) finns i push.js och använder samma lov.
import { t } from './i18n.js';

const LN = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.LocalNotifications || null : null; } catch { return null; } };
export const notifyApp = () => !!LN();
const IDS = { tomorrow: 401, upgrade: 402, back3: 403, back7: 404 };
const H = 3600000, DAY = 24 * H;
const st8 = h => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };

function allowed(ms) {
  const d = new Date(ms);
  if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0);
  return d.getTime();
}
const at = (daysAhead, h) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, 0, 0, 0); return d.getTime(); };

// alla påminnelser som borde ligga i kö just nu. s = { level, boss (nästa bana är bossbana), place, canUpgrade, turn }
export function plan(s, now = Date.now()) {
  const out = [];
  const v = (s.turn | 0) % 4;   // texterna växlar mellan gångerna (1.2: var fjärde gång dagens uppdrag)
  out.push({ id: IDS.tomorrow, prio: 0, t: at(1, 18), body: s.boss ? t('nBoss', { n: s.level }) : v === 3 ? t('nMission') : t('nNext' + v, { n: s.level, place: s.place }) });
  if (s.canUpgrade) out.push({ id: IDS.upgrade, prio: 1, t: now + 20 * H, body: t('nUpgrade') });
  // 1.2 (E6): den som slutar spela får höra om nya världen och det nya i spelet, en gång per version (s.news)
  out.push({ id: IDS.back3, prio: 2, t: at(3, 17), body: s.news ? t('nWorld') : t('nBack3', { n: s.level }) });
  out.push({ id: IDS.back7, prio: 3, t: at(7, 17), body: s.news ? t('nBack3', { n: s.level }) : t('nBack7') });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Add & Conquer'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), c = perDay.get(d) || 0; if (c < 2) { perDay.set(d, c + 1); keep.push(n); } }
  return keep.filter(n => n.t > now + H && n.t < now + 10 * DAY).sort((a, b) => a.t - b.t);
}

async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
export async function cancelAll() { const ln = LN(); if (!ln) return; try { await ln.cancel({ notifications: Object.values(IDS).map(id => ({ id })) }); } catch { /* ok */ } }
export async function schedule(state, on) {
  const ln = LN(); if (!ln) return;
  await cancelAll();
  if (!on || !(await granted())) return;
  try {
    const list = plan(state);
    if (list.length) await ln.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}

// iOS-rutan en gång, när första banan är klar. Svaret går till statistiken (notis_ja / notis_nej).
export async function askOnce(save, store) {
  const ln = LN(); if (!ln || save.notisAsked) return;
  save.notisAsked = true; store();
  try {
    if ((await ln.checkPermissions())?.display === 'prompt') {
      const r = await ln.requestPermissions();
      st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej');
    }
  } catch { /* ok */ }
}

// tryck på en påminnelse: räknas i statistiken (appen öppnar ändå menyn med nästa bana)
export function listen() {
  const ln = LN(); if (!ln) return;
  try { ln.addListener('localNotificationActionPerformed', () => st8('notis_oppnad')); } catch { /* ok */ }
}
