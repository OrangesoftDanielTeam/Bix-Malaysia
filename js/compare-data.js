/* BIXCOMPARE – ILLUSTRATIVE DUMMY DATA for the Security Information chart and Compare Chart.
   Illustrative data for demonstration purposes only. Not actual BIX securities or market trading data.
   Names, issue/maturity dates, coupons and every yield value below are generated; none of it is real market data.
   >>> Integration point: replace BIXCOMPARE.load(sbid) with a call to the BIX data source. It must resolve with
       { main:   {id, name, series:[[ 'YYYY-MM-DD', yield% ], ...]},
         securities: [ {id, name, issuer, issuerShort, category:'BOND'|'SUKUK', issueDate, maturityDate, couponRate,
                        series:[[ 'YYYY-MM-DD', yield% ], ...]} , ... ] }
       (a paged/search API can be used instead: the UI only reads the `securities` array through load()). <<< */
(() => {
const AS_OF = '2026-11-17';   // last date of the dummy series (matches the "Last Traded Date" shown on the page)
const DAY = 864e5, ts = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
// deterministic PRNG so the dummy history is identical on every load
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
// shared "market" factor (weekdays) so the dummy lines move plausibly together
const T0 = ts('2018-12-31'), T1 = ts(AS_OF), market = new Map();
(() => { const r = rng(20261117); let m = 0; for (let t = T0; t <= T1; t += DAY) { const dow = new Date(t).getUTCDay(); if (dow === 0 || dow === 6) continue; m += -0.012 * m + 0.028 * gauss(r); market.set(t, m + 0.35 * Math.sin((t - T0) / DAY / 140)); } })();
// yield history: weekdays from the issue date to the last date (or maturity)
function series(spec) {
  const r = rng(hash(String(spec.id) + spec.name)), beta = 0.55 + r() * 0.5, spread = (r() - 0.5) * 0.3, out = [];
  const start = Math.max(ts(spec.issueDate), T0), end = Math.min(ts(spec.maturityDate), T1); let idio = 0;
  for (let t = start; t <= end; t += DAY) { const m = market.get(t); if (m == null) continue; idio += -0.04 * idio + 0.012 * gauss(r); out.push([t, Math.max(0.5, spec.couponRate + 0.1 + spread + beta * m + idio)]); }
  if (spec.lastYield != null && out.length) { const off = spec.lastYield - out[out.length - 1][1], n = out.length - 1 || 1; out.forEach((p, i) => p[1] += off * (i / n) ** 2); }   // end on the page's last traded yield
  return out.map(([t, y]) => [iso(t), +y.toFixed(3)]);
}
const ISS = {
  AMBANK: ['AMBANK (M) BERHAD', 'AMBANK'], MAYBANK: ['MALAYAN BANKING BERHAD', 'MAYBANK'], CIMB: ['CIMB BANK BERHAD', 'CIMB BANK'], TENAGA: ['TENAGA NASIONAL BERHAD', 'TENAGA NASIONAL'],
  PUBLIC: ['PUBLIC BANK BERHAD', 'PUBLIC BANK'], RHB: ['RHB BANK BERHAD', 'RHB BANK'], HLB: ['HONG LEONG BANK BERHAD', 'HONG LEONG BANK'], CAGAMAS: ['CAGAMAS BERHAD', 'CAGAMAS'],
  DANAINFRA: ['DANAINFRA NASIONAL BERHAD', 'DANAINFRA'], PRASARANA: ['PRASARANA MALAYSIA BERHAD', 'PRASARANA'], PLUS: ['PROJEK LEBUHRAYA USAHASAMA BERHAD', 'PLUS'], PETRONAS: ['PETRONAS CAPITAL LIMITED', 'PETRONAS CAPITAL']
};
// [issuer key, category, name, issue date, maturity date, coupon/profit rate]. Dates left null are derived from "<N>D <d.m.yyyy>" in the name (maturity − N days).
const SPEC = [
  ['AMBANK', 'BOND', 'AMBANK MTN 1824D 23.5.2031', null, null, 3.95], ['AMBANK', 'BOND', 'AMBANK MTN 2556D 19.6.2031', null, null, 4.05], ['AMBANK', 'BOND', 'AMBANK MTN 3653D 27.6.2033', null, null, 4.25],
  ['AMBANK', 'BOND', 'AMBANK MTN 3653D 28.3.2033', null, null, 4.20], ['AMBANK', 'BOND', 'AMBANK MTN 3653D 17.3.2036', null, null, 4.45], ['AMBANK', 'BOND', 'AMBANK MTN 3653D 12.10.2032', null, null, 4.15],
  ['AMBANK', 'SUKUK', 'AMBANK SUKUK 2030', '2020-09-14', '2030-09-14', 3.85], ['AMBANK', 'SUKUK', 'AMBANK SUKUK 2032', '2022-03-21', '2032-03-21', 4.10], ['AMBANK', 'SUKUK', 'AMBANK SUKUK 2035', '2025-02-10', '2035-02-10', 4.30], ['AMBANK', 'BOND', 'AMBANK MTN 2038', '2023-08-30', '2038-08-30', 4.60],
  ['MAYBANK', 'BOND', 'MAYBANK MTN 3653D 12.5.2032', null, null, 4.10], ['MAYBANK', 'BOND', 'MAYBANK MTN 2556D 8.9.2030', null, null, 3.90], ['MAYBANK', 'SUKUK', 'MAYBANK SUKUK 2029', '2019-11-04', '2029-11-04', 3.75], ['MAYBANK', 'SUKUK', 'MAYBANK SUKUK 2034', '2024-04-15', '2034-04-15', 4.20], ['MAYBANK', 'BOND', 'MAYBANK SUBORDINATED NOTES 2036', '2021-06-28', '2036-06-28', 4.55],
  ['CIMB', 'BOND', 'CIMB BANK MTN 3653D 21.7.2033', null, null, 4.15], ['CIMB', 'BOND', 'CIMB BANK MTN 1826D 3.12.2029', null, null, 3.85], ['CIMB', 'SUKUK', 'CIMB BANK SUKUK 2031', '2021-01-25', '2031-01-25', 3.95], ['CIMB', 'SUKUK', 'CIMB BANK SUKUK 2035', '2025-05-19', '2035-05-19', 4.30], ['CIMB', 'BOND', 'CIMB BANK MTN 2037', '2022-10-10', '2037-10-10', 4.50],
  ['TENAGA', 'BOND', 'TENAGA NASIONAL MTN 5479D 14.8.2034', null, null, 4.40], ['TENAGA', 'SUKUK', 'TENAGA NASIONAL SUKUK 2032', '2019-07-29', '2032-07-29', 4.20], ['TENAGA', 'SUKUK', 'TENAGA NASIONAL SUKUK 2040', '2020-02-17', '2040-02-17', 4.80], ['TENAGA', 'BOND', 'TENAGA NASIONAL MTN 3653D 2.4.2030', null, null, 3.95],
  ['PUBLIC', 'BOND', 'PUBLIC BANK MTN 2556D 30.1.2031', null, null, 3.90], ['PUBLIC', 'BOND', 'PUBLIC BANK MTN 3653D 18.6.2034', null, null, 4.20], ['PUBLIC', 'SUKUK', 'PUBLIC ISLAMIC BANK SUKUK 2030', '2020-05-11', '2030-05-11', 3.80], ['PUBLIC', 'SUKUK', 'PUBLIC ISLAMIC BANK SUKUK 2033', '2023-03-06', '2033-03-06', 4.10],
  ['RHB', 'BOND', 'RHB BANK MTN 3653D 9.11.2033', null, null, 4.25], ['RHB', 'BOND', 'RHB BANK MTN 1826D 25.4.2029', null, null, 3.90], ['RHB', 'SUKUK', 'RHB ISLAMIC BANK SUKUK 2031', '2021-08-23', '2031-08-23', 4.00], ['RHB', 'SUKUK', 'RHB ISLAMIC BANK SUKUK 2036', '2026-01-12', '2036-01-12', 4.45],
  ['HLB', 'BOND', 'HONG LEONG BANK MTN 2556D 15.3.2030', null, null, 3.85], ['HLB', 'SUKUK', 'HONG LEONG ISLAMIC BANK SUKUK 2032', '2022-09-19', '2032-09-19', 4.05], ['HLB', 'BOND', 'HONG LEONG BANK MTN 3653D 7.7.2035', null, null, 4.35],
  ['CAGAMAS', 'BOND', 'CAGAMAS MTN 1826D 11.10.2029', null, null, 3.70], ['CAGAMAS', 'SUKUK', 'CAGAMAS SUKUK 2031', '2021-04-12', '2031-04-12', 3.90], ['CAGAMAS', 'BOND', 'CAGAMAS MTN 2556D 26.2.2032', null, null, 4.00],
  ['DANAINFRA', 'SUKUK', 'DANAINFRA SUKUK 2033', '2018-12-31', '2033-12-30', 4.25], ['DANAINFRA', 'SUKUK', 'DANAINFRA SUKUK 2041', '2021-11-22', '2041-11-22', 4.75], ['DANAINFRA', 'BOND', 'DANAINFRA MTN 3653D 20.9.2034', null, null, 4.30],
  ['PRASARANA', 'SUKUK', 'PRASARANA SUKUK 2035', '2020-10-05', '2035-10-05', 4.20], ['PRASARANA', 'BOND', 'PRASARANA MTN 3653D 16.5.2032', null, null, 4.10], ['PRASARANA', 'SUKUK', 'PRASARANA SUKUK 2045', '2022-12-08', '2045-12-08', 4.85],
  ['PLUS', 'SUKUK', 'PLUS BERHAD SUKUK 2036', '2021-05-31', '2036-05-31', 4.50], ['PLUS', 'BOND', 'PLUS BERHAD MTN 5479D 13.1.2034', null, null, 4.40],
  ['PETRONAS', 'SUKUK', 'PETRONAS CAPITAL SUKUK 2032', '2019-03-18', '2032-03-18', 4.00], ['PETRONAS', 'BOND', 'PETRONAS CAPITAL MTN 3653D 22.8.2035', null, null, 4.25]
];
const dmy = s => { const m = s.match(/(\d+)D (\d+)\.(\d+)\.(\d{4})/); if (!m) return null; const mat = Date.UTC(+m[4], +m[3] - 1, +m[2]); return {days: +m[1], mat}; };
const securities = SPEC.map(([k, cat, name, iss, mat, cpn], i) => {
  const p = dmy(name); const issueDate = iss || iso(p.mat - p.days * DAY), maturityDate = mat || iso(p.mat);
  const rec = {id: 'DMY-' + String(i + 1).padStart(3, '0'), name, issuer: ISS[k][0], issuerShort: ISS[k][1], category: cat, issueDate, maturityDate, couponRate: cpn};
  rec.series = series(rec); return rec;
}).filter(s => s.series.length);
window.BIXCOMPARE = {
  asOf: AS_OF,
  disclaimerChart: 'Illustrative data for demonstration purposes only. Not actual market trading data.',
  disclaimerCompare: 'Illustrative data for demonstration purposes only. Not actual BIX securities or market trading data.',
  securities,
  /* Dummy yield history for the security shown on the page (replace with the real history of that security). */
  mainFor(spec) { const s = {id: spec.id, name: spec.name, issueDate: spec.issueDate, maturityDate: spec.maturityDate, couponRate: spec.couponRate, lastYield: spec.lastYield}; return {id: spec.id, name: spec.name, series: series(s)}; },
  load(sbid, spec) { return Promise.resolve({main: this.mainFor(spec), securities: this.securities}); }
};
})();
