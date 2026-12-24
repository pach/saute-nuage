// Dates de Paris, puis vols en attente d'envoi. Lancer : node --test atelier/essai-attente.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
const { jourParis, lundi, periodeDe } = await import('../public/jeu/dates.js'), T = Date.UTC(2026, 11, 24, 12);
test('jour et semaine de Paris', () => { assert.equal(jourParis(Date.UTC(2026, 11, 24, 23, 30)), '2026-12-25'); assert.equal(jourParis(Date.UTC(2026, 6, 14, 21, 59)), '2026-07-14'); assert.equal(jourParis(Date.UTC(2026, 6, 14, 22)), '2026-07-15'); assert.equal(jourParis(Date.UTC(2027, 2, 28, 0, 59)), '2027-03-28'); assert.equal(lundi('2026-12-24'), '2026-12-21'); assert.equal(lundi('2027-01-03'), '2026-12-28'); assert.equal(periodeDe('jour', T), 'j:2026-12-24'); assert.equal(periodeDe('semaine', T), 's:2026-12-21'); assert.equal(periodeDe('toujours', T), 'toujours'); });
test('changements d’heure : le dernier dimanche de mars et d’octobre, à 1 h UTC', () => {
  for (const [m, j] of [[2, 28], [9, 31]]) { const d = Date.UTC(2027, m, j, 1); assert.equal(new Date(d).getUTCDay(), 0); }
  const intl = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }); for (let t = Date.UTC(2026, 0, 1, .5); t < Date.UTC(2029, 0, 1); t += 30 * 6e4 * 3) assert.equal(jourParis(t), intl.format(t), new Date(t).toISOString());
});
