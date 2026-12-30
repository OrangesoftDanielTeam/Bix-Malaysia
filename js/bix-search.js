/* BIX Search – DESIGN PREVIEW with the ORIGINAL BIX Search filter set (options copied from https://www.bixmalaysia.com/investor-tools/bix-search).
   Results are generated SAMPLE rows (no real securities); every filter/sort/page/export works against them.
   To go live: replace ROWS with the BIX search API response and keep apply()/readForm()/match() as the query + render hooks.
   NOTE: slider limits (LIM) are not exposed in the original page's static HTML (they load at runtime) – set them to the platform values.
   Rating scales (RAM/MARC long- and short-term) are the agencies' standard scales and MUST be confirmed against the BIX database values. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REF = new Date('2026-11-17T00:00:00'), iso = d => d.toISOString().slice(0, 10), addD = (d, n) => new Date(+d + n * 864e5);
// slider limits. Manual Low/High inputs may go beyond min/max (the handle then sits at the end).
const LIM = {ytm: {min: 0, max: 15, step: .05, dec: 2, unit: '%'}, ten: {min: 0, max: 50, step: .5, dec: 1}, rlt: {min: 0, max: 9, step: 1, idx: 1}, rst: {min: 0, max: 3, step: 1, idx: 1}};
// ---------- credit rating scales (index 0 = best). Long-term scales are aligned grade-for-grade; the filter works on the index, never on the symbol text ----------
const RAM_LT = ['AAA', 'AA1', 'AA2', 'AA3', 'A1', 'A2', 'A3', 'BBB1', 'BBB2', 'BBB3', 'BB1', 'BB2', 'BB3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'D'];
const MARC_LT = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-', 'BB+', 'BB', 'BB-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D'];
const ST = {RAM: ['P1', 'P2', 'P3', 'Below P3'], MARC: ['MARC-1', 'MARC-2', 'MARC-3', 'Below MARC-3'], BOTH: ['P1/MARC-1', 'P2/MARC-2', 'P3/MARC-3', '< P3/MARC-3']};
const AGENCY = {'Rated (MARC & RAM)': 'BOTH', 'MARC Rating': 'MARC', 'RAM Rating': 'RAM'}, AGKEYS = {BOTH: ['ram', 'marc'], RAM: ['ram'], MARC: ['marc']};
// the rating sliders move over the design's labelled stops; STOPS maps each long-term stop to the grade indexes it covers (AAA ... BBB, BB, below BB)
const STOPS = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 9], [10, 12], [13, 19]];
const GR = {BOTH: {rlt: ['AAA', 'AA+ / AA1', 'AA / AA2', 'AA- / AA3', 'A+ / A1', 'A / A2', 'A- / A3', 'BBB / BBB2', 'BB / BB2', '< BB / BB2 and below'], rst: ['MARC-1 / P1', 'MARC-2 / P2', 'MARC-3 / P3', '< MARC-3 / P3 and below']},
  MARC: {rlt: ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB', 'BB', '< BB and below'], rst: ['MARC-1', 'MARC-2', 'MARC-3', '< MARC-3 and below']},
  RAM: {rlt: ['AAA', 'AA1', 'AA2', 'AA3', 'A1', 'A2', 'A3', 'BBB2', 'BB2', '< BB2 and below'], rst: ['P1', 'P2', 'P3', 'NP']}};
const LABELS = {rlt: GR.BOTH.rlt, rst: GR.BOTH.rst};
const ltIdx = g => g && {lo: g.lo == null ? null : STOPS[g.lo][0], hi: g.hi == null ? null : STOPS[g.hi][1]};
const IND = ['AGRICULTURE, FORESTRY AND FISHING', 'CONSTRUCTION', 'ELECTRICITY, GAS AND WATER', 'FINANCE, INSURANCE, REAL ESTATE AND BUSINESS SERVICES', 'GOVT. AND OTHER SERVICES', 'MANUFACTURING', 'MINING AND QUARRYING', 'TRANSPORT, STORAGE AND COMMUNICATIONS', 'WHOLESALE, RETAIL TRADE, HOTELS AND RESTAURANTS'];
const ISL = ['AL QARDHUL HASAN', "AL-BAI'", 'AL-WAKALAH', 'BAI BITHAMAN AJIL', 'BAI DAYN', 'BAI EINAH', "BAI' AT-TAWARRUQ", 'BIL ISTITHMAR', 'IJARAH', "ISTISNA'", 'ISTITHMAR', 'MUDHARABAH', 'MURABAHAH', 'MUSAWAMAH', 'MUSYARAKAH'];
const SUBS = ['Non SRI and ASEAN Bond', 'Sustainable and Responsible Investment (SRI)', 'ASEAN'];
const ISS = [['Sample Bank Berhad', 3], ['Sample Energy Berhad', 2], ['Sample Infra Sdn Bhd', 1], ['Sample Property Berhad', 1], ['Sample Utilities Berhad', 2], ['Sample Capital Berhad', 3], ['Sample Transport Berhad', 7], ['Sample Retail Group Berhad', 8]];
const ROWS = Array.from({length: 240}, (_, i) => {
  const gov = i % 5 === 0, sukuk = i % 3 === 2, tenure = +(0.5 + (i * 17 % 140) / 10).toFixed(1), cp = +(3 + (i * 19 % 30) / 10).toFixed(3), mat = addD(REF, Math.round(tenure * 365)), k = i % ISS.length;
  const gg = !gov && i % 11 === 0, nr = gov || (!gg && i % 13 === 0); let ramLT = null, marcLT = null, ramST = null, marcST = null;   // null = not rated by that agency (never treated as a grade)
  if (!gov && !gg && !nr) { const mode = i % 3, stOnly = i % 8 === 5, idx = i % 17 === 0 ? 14 : i % 19 === 0 ? 17 : (i * 7) % 12, sti = (i * 3) % 4;   // mode 0 = MARC only, 1 = RAM only, 2 = both
    if (!stOnly) { if (mode !== 1) marcLT = Math.min(19, idx + (mode === 2 && i % 10 === 3 ? 1 : 0)); if (mode !== 0) ramLT = idx; }
    if (stOnly || i % 4 === 0) { if (mode !== 1) marcST = sti; if (mode !== 0) ramST = sti; } }
  return {id: i, type: sukuk ? 'Sukuk' : 'Bond', cat: gov ? 'Government' : 'Corporate', issuer: gov ? 'Government of Malaysia (sample)' : ISS[k][0], industry: gov ? IND[4] : IND[ISS[k][1]], gg, nr, ramLT, marcLT, ramST, marcST,
    ytm: +(3.1 + (i * 53 % 260) / 100).toFixed(3), price: +(95 + (i * 29 % 90) / 10).toFixed(3), amt: 1 + i * 7 % 40, os: 100 + i * 131 % 1900, tenure, cp, size: 200 + i * 97 % 2800,
    traded: iso(addD(REF, -(i * 11 % 400))), issued: iso(addD(REF, -(365 * (1 + i % 8)))), mat: iso(mat), sub: i % 7 === 0 ? SUBS[1] : i % 9 === 0 ? SUBS[2] : SUBS[0], concept: sukuk ? ISL[i % ISL.length] : 'Not Applicable',
    name: `${gov ? (sukuk ? 'MGII' : 'MGS') : ISS[k][0].split(' ').slice(0, 2).join(' ') + (sukuk ? ' Sukuk' : ' IMTN')} ${cp.toFixed(3)}% ${mat.toISOString().slice(8, 10)}.${mat.toISOString().slice(5, 7)}.${mat.getFullYear()}`};
});
const COLS = [['name', 'Bond/Sukuk Name', 1], ['issuer', 'Issuer'], ['rating', 'Rating'], ['cat', 'Category'], ['traded', 'Last Traded Date'], ['ytm', 'Last Traded Yield (%)', 0, 1], ['price', 'Last Traded Price (RM)', 0, 1], ['amt', "Last Traded Amount (RM'mil)", 0, 1], ['os', "O/S Amount (RM'mil)", 0, 1], ['tenure', 'Residual Tenure (Year)', 0, 1]];
const vis = new Set(COLS.map(c => c[0])), S = {q: '', f: {}, sort: 'traded-desc', per: 20, page: 1, chip: 'all'};
const fmtD = d => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}), n3 = v => v.toFixed(3), n2 = v => v.toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const ltc = i => i === 0 ? 'r-aaa' : i < 4 ? 'r-aa' : i < 7 ? 'r-a' : 'r-nr', stc = i => i < 3 ? 'r-a' : 'r-nr';
const ratings = r => [['ram', 'LT', r.ramLT], ['marc', 'LT', r.marcLT], ['ram', 'ST', r.ramST], ['marc', 'ST', r.marcST]].filter(x => x[2] != null).map(([ag, t, i]) => ({ag: ag.toUpperCase(), t, i, txt: (t === 'LT' ? (ag === 'ram' ? RAM_LT : MARC_LT) : ST[ag.toUpperCase()])[i], cls: t === 'LT' ? ltc(i) : stc(i)}));
const ratingTxt = r => r.gg ? 'AAA (Government Guaranteed)' : ratings(r).map(x => `${x.ag} ${x.t === 'ST' ? 'ST ' : ''}${x.txt}`).join('; ') || 'Not rated';
const val = {name: r => `<b>${r.name}</b><small>${r.type}${r.concept !== 'Not Applicable' ? ' · ' + r.concept : ''}${r.sub !== SUBS[0] ? `<span class="tg ${r.sub === SUBS[1] ? 'sri' : 'asean'}">${r.sub === SUBS[1] ? 'SRI' : 'ASEAN'}</span>` : ''}</small>`, issuer: r => r.issuer,
  rating: r => r.gg ? '<span class="rr"><span class="rt r-aa">AAA</span><small class="ag">Govt guaranteed</small></span>' : ratings(r).map(x => `<span class="rr"><span class="rt ${x.cls}" title="${x.ag} ${x.t === 'LT' ? 'long-term' : 'short-term'} rating">${x.txt}</span><small class="ag">${x.ag}${x.t === 'ST' ? ' ST' : ''}</small></span>`).join('') || '—',
  cat: r => r.cat, traded: r => fmtD(r.traded), ytm: r => n3(r.ytm), price: r => n3(r.price), amt: r => n2(r.amt), os: r => n2(r.os), tenure: r => r.tenure.toFixed(1)};
// ---------- dual-handle range sliders (pointer + keyboard, role="slider") with optional editable Low/High inputs ----------
const parseNum = s => { s = String(s).trim().replace(/,/g, ''); return /^(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; };
function dual(host) {
  const k = host.dataset.k, C = LIM[k], {min, max, step} = C, dec = C.dec || 0, unit = C.unit || '', track = $('.dr-track', host), lo = $('.th-lo', host), hi = $('.th-hi', host), inLo = $('.in-lo', host), inHi = $('.in-hi', host), err = $('.dr-err', host); let a = min, b = max, eLo = false, eHi = false, bad = false;
  const clamp = (v, l, h) => Math.min(h, Math.max(l, v)), snap = v => clamp(+(Math.round((v - min) / step) * step + min).toFixed(dec + 2), min, max), fmt = v => C.idx ? LABELS[k][v] : v.toFixed(dec) + unit;
  [lo, hi].forEach(t => { t.setAttribute('aria-valuemin', min); t.setAttribute('aria-valuemax', max); });
  const paint = skip => { const p = v => (clamp(v, min, max) - min) / (max - min) * 100, pa = p(a), pb = Math.max(pa, p(b)); host.style.setProperty('--a', pa); host.style.setProperty('--b', pb);
    if (inLo && !skip) { inLo.value = a.toFixed(dec); inHi.value = b.toFixed(dec); } const gr = $('.dr-gr', host); if (gr) gr.innerHTML = LABELS[k].map((x, i) => `<span style="--i:${i / max}"${i >= a && i <= b ? ' class="on"' : ''}>${x.replace('<', '&lt;')}</span>`).join('');
    const sc = $$('.dr-sc span', host); if (sc.length) { sc[0].textContent = fmt(min); sc[1].textContent = fmt(max); }
    lo.setAttribute('aria-valuenow', clamp(a, min, max)); hi.setAttribute('aria-valuenow', clamp(b, min, max)); lo.setAttribute('aria-valuetext', fmt(a)); hi.setAttribute('aria-valuetext', fmt(b)); lo.style.zIndex = pa > 50 ? 3 : 2; };
  const check = () => { let m = ''; const pl = inLo ? inLo.value.trim() : '', ph = inHi ? inHi.value.trim() : '';
    if (inLo) { [inLo, inHi].forEach(i => i.setAttribute('aria-invalid', 'false'));
      if (pl !== '' && isNaN(parseNum(pl))) { m = 'Enter a number of 0 or more.'; inLo.setAttribute('aria-invalid', 'true'); } else if (ph !== '' && isNaN(parseNum(ph))) { m = 'Enter a number of 0 or more.'; inHi.setAttribute('aria-invalid', 'true'); }
      else if (a > b) { m = 'Low cannot be higher than High.'; inLo.setAttribute('aria-invalid', 'true'); inHi.setAttribute('aria-invalid', 'true'); } }
    if (err) err.textContent = m; bad = !!m; return !bad; };
  const fromX = x => { const r = track.getBoundingClientRect(); return snap(min + clamp((x - r.left - 10) / (r.width - 20), 0, 1) * (max - min)); };
  const move = (w, v) => { if (w === 'lo') { a = Math.min(v, Math.max(b, min)); eLo = false; } else { b = Math.max(v, Math.min(a, max)); eHi = false; } paint(); check(); };
  [[lo, 'lo'], [hi, 'hi']].forEach(([t, w]) => {
    let which = w, sx = 0, pend = false;   // when both handles overlap, the drag direction decides which one moves
    t.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); t.setPointerCapture(e.pointerId); sx = e.clientX; pend = a === b; which = w; if (!pend) t.classList.add('drag'); t.focus(); });
    t.addEventListener('pointermove', e => { if (!t.hasPointerCapture(e.pointerId)) return; if (pend) { if (Math.abs(e.clientX - sx) < 2) return; pend = false; which = e.clientX < sx ? 'lo' : 'hi'; lo.classList.toggle('drag', which === 'lo'); hi.classList.toggle('drag', which === 'hi'); (which === 'lo' ? lo : hi).focus(); } move(which, fromX(e.clientX)); });
    const up = e => { lo.classList.remove('drag'); hi.classList.remove('drag'); if (t.hasPointerCapture(e.pointerId)) t.releasePointerCapture(e.pointerId); }; t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    t.addEventListener('keydown', e => { const big = C.idx ? 3 : 10, d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: big, PageDown: -big}[e.key]; if (d) { e.preventDefault(); move(w, snap((w === 'lo' ? clamp(a, min, max) : clamp(b, min, max)) + d * step)); } else if (e.key === 'Home') { e.preventDefault(); move(w, min); } else if (e.key === 'End') { e.preventDefault(); move(w, max); } });
  });
  track.addEventListener('pointerdown', e => { if (e.target.closest('.dr-th')) return; const v = fromX(e.clientX); move(Math.abs(v - a) <= Math.abs(v - b) ? 'lo' : 'hi', v); });
  if (inLo) [[inLo, 'lo'], [inHi, 'hi']].forEach(([i, w]) => {
    i.addEventListener('input', () => { const t = i.value.trim(), v = parseNum(t); if (t === '') { if (w === 'lo') { a = min; eLo = false; } else { b = max; eHi = false; } } else if (!isNaN(v)) { if (w === 'lo') { a = v; eLo = true; } else { b = v; eHi = true; } } paint(true); check(); });
    i.addEventListener('change', () => { const t = i.value.trim(); if (t === '') { if (w === 'lo') { a = min; eLo = false; } else { b = max; eHi = false; } } else if (!isNaN(parseNum(t))) { const v = +parseNum(t).toFixed(dec); if (w === 'lo') a = v; else b = v; } paint(); check(); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { i.dispatchEvent(new Event('change')); } });
  });
  paint(); check();
  return {get: () => C.idx ? (a > min || b < max ? {lo: a, hi: b} : null) : (a > min || eLo || b < max || eHi ? {lo: a > min || eLo ? a : null, hi: b < max || eHi ? b : null} : null),
    set: r => { a = r && r.lo != null ? r.lo : min; b = r && r.hi != null ? r.hi : max; eLo = !!(r && r.lo != null && r.lo <= min); eHi = !!(r && r.hi != null && r.hi >= max); paint(); check(); },
    repaint: () => paint(), valid: () => { if (inLo) { if (inLo.value.trim() === '' ) { a = min; eLo = false; } if (inHi.value.trim() === '') { b = max; eHi = false; } } check(); return !bad; }, focusBad: () => { const i = [inLo, inHi].find(x => x && x.getAttribute('aria-invalid') === 'true'); if (i) i.focus(); }, dec};
}
const SL = {}; $$('.dr').forEach(h => SL[h.dataset.k] = dual(h));
// ---------- issuer combobox (searchable) ----------
const ISSUERS = [...new Set(ROWS.map(r => r.issuer))].sort(), iin = $('#f-issuer'), il = $('#issList'); let ia = -1;
const showIss = () => { const q = iin.value.trim().toLowerCase(), m = ISSUERS.filter(x => !q || x.toLowerCase().includes(q)); il.innerHTML = m.length ? m.map((x, i) => `<li role="option" id="io${i}" data-v="${x.replace(/"/g, '&quot;')}" aria-selected="false">${x}</li>`).join('') : '<li class="none" role="option" aria-disabled="true">No matching issuers</li>'; il.hidden = false; iin.setAttribute('aria-expanded', 'true'); ia = -1; };
const hideIss = () => { il.hidden = true; iin.setAttribute('aria-expanded', 'false'); iin.removeAttribute('aria-activedescendant'); };
iin.addEventListener('input', showIss); iin.addEventListener('focus', showIss);
iin.addEventListener('keydown', e => { const o = $$('li[data-v]', il); if (e.key === 'ArrowDown' && o.length) { e.preventDefault(); if (il.hidden) showIss(); ia = (ia + 1) % o.length; } else if (e.key === 'ArrowUp' && o.length) { e.preventDefault(); ia = (ia - 1 + o.length) % o.length; } else if (e.key === 'Enter' && ia > -1 && !il.hidden) { e.preventDefault(); iin.value = o[ia].dataset.v; hideIss(); return; } else if (e.key === 'Escape') { hideIss(); return; } else return; o.forEach((x, i) => x.setAttribute('aria-selected', i === ia)); iin.setAttribute('aria-activedescendant', o[ia].id); o[ia].scrollIntoView({block: 'nearest'}); });
il.addEventListener('mousedown', e => { const li = e.target.closest('li[data-v]'); if (li) { e.preventDefault(); iin.value = li.dataset.v; hideIss(); } });
document.addEventListener('click', e => { if (!e.target.closest('.cbx')) hideIss(); });
// ---------- form <-> state ----------
const num = v => v === '' || v == null ? null : +v;
const FIELDS = $$('[data-k]').filter(e => !e.closest('.dr')), LABEL = {cat: 'Category', credit: 'Credit Rating', ltd: 'Last Traded', ltFrom: 'Last traded from', ltTo: 'Last traded to', issuer: 'Issuer', cpLo: 'Coupon min', cpHi: 'Coupon max', szLo: 'Issue size min', szHi: 'Issue size max', idFrom: 'Issued from', idTo: 'Issued to', mdFrom: 'Matures from', mdTo: 'Matures to', industry: 'Industry', sub: 'Sub Category', concept: 'Islamic Concept', type: 'Security Type'};
const LTD = {'7': 'Last Week', '30': 'Last Month', '91': 'Last 3 Months', '182': 'Last 6 Months', '365': 'Last Year', '1095': 'Last 3 Years', '1826': 'Last 5 Years'};
const PAIRS = [['cpLo', 'cpHi', 'Coupon / Profit Rates'], ['szLo', 'szHi', 'Issue Size'], ['ltFrom', 'ltTo', 'Last Traded Date'], ['idFrom', 'idTo', 'Issue Date'], ['mdFrom', 'mdTo', 'Maturity Date']];
const pe = {}; PAIRS.forEach(p => { const host = $(`[data-k="${p[0]}"]`).closest('.fd'), s = document.createElement('div'); s.className = 'f-err'; s.setAttribute('role', 'alert'); host.appendChild(s); pe[p[0]] = s; });
function pairsOk() { let ok = true, first = null; PAIRS.forEach(([l, h, n]) => { const a = $(`[data-k="${l}"]`), b = $(`[data-k="${h}"]`), bad = a.value !== '' && b.value !== '' && (a.type === 'date' ? a.value > b.value : +a.value > +b.value); pe[l].textContent = bad ? `${n}: ${a.type === 'date' ? 'From' : 'Low'} cannot be after ${a.type === 'date' ? 'To' : 'High'}.` : ''; [a, b].forEach(x => x.setAttribute('aria-invalid', bad)); if (bad) { ok = false; first = first || a; } }); return ok ? true : first; }
PAIRS.forEach(([l, h]) => [l, h].forEach(k => $(`[data-k="${k}"]`).addEventListener('input', pairsOk)));
const credAg = () => AGENCY[$('#f-credit').value] || null, rtypeVal = () => ($('input[name=rtype]:checked') || {}).value || 'BOTH';
function syncRated() {   // the whole Rated section exists only while a rating agency is selected
  const ag = credAg(), box = $('#rated');
  if (!ag) { if (!box.hidden) { box.hidden = true; $('input[name=rtype][value=BOTH]').checked = true; SL.rlt.set(null); SL.rst.set(null); } }
  else { LABELS.rlt = GR[ag].rlt; LABELS.rst = GR[ag].rst; box.hidden = false; SL.rlt.repaint(); SL.rst.repaint(); }
  const t = rtypeVal(); $('#blkLT').hidden = t === 'ST'; $('#blkST').hidden = t === 'LT';
}
function readForm() {
  for (const k of ['ytm', 'ten']) if (!SL[k].valid()) { SL[k].focusBad(); return false; }
  const pk = pairsOk(); if (pk !== true) { pk.focus(); return false; }
  const f = {}; FIELDS.forEach(e => { if (e.value !== '') f[e.dataset.k] = e.value; });
  const bd = $('#st-bond').checked, sk = $('#st-sukuk').checked; if (bd !== sk) f.type = bd ? 'Bond' : 'Sukuk';   // both ticked or both clear = all security types
  ['ytm', 'ten'].forEach(k => { const r = SL[k].get(); if (r) f[k] = r; });
  if (credAg()) { f.rtype = rtypeVal(); if (f.rtype !== 'ST') { const r = SL.rlt.get(); if (r) f.rlt = r; } if (f.rtype !== 'LT') { const r = SL.rst.get(); if (r) f.rst = r; } }
  if (S.f.aaa) f.aaa = true; S.f = f; S.per = +$('#per').value; return true;
}
function writeForm() { const f = S.f; FIELDS.forEach(e => e.value = f[e.dataset.k] ?? ''); $('#st-bond').checked = !f.type || f.type === 'Bond'; $('#st-sukuk').checked = !f.type || f.type === 'Sukuk';
  syncRated(); const r = $(`input[name=rtype][value=${f.rtype || 'BOTH'}]`); if (r) r.checked = true; SL.rlt.set(f.rlt || null); SL.rst.set(f.rst || null); syncRated();
  ['ytm', 'ten'].forEach(k => SL[k].set(f[k] || null)); pairsOk(); $('#per').value = S.per; $('#qs').value = S.q; }
// ---------- filtering (all criteria combined) ----------
const inR = (arr, g) => arr.some(v => !g || ((g.lo == null || v >= g.lo) && (g.hi == null || v <= g.hi)));   // a missing rating is never a grade, so unrated records never match
const rangeOK = (v, g) => !g || ((g.lo == null || v >= g.lo) && (g.hi == null || v <= g.hi));
function ratingOK(r, f) {
  const ag = AGKEYS[AGENCY[f.credit]]; if (!ag) return true;
  const lt = ag.map(x => r[x + 'LT']).filter(v => v != null), st = ag.map(x => r[x + 'ST']).filter(v => v != null), t = f.rtype || 'BOTH';
  if (t === 'LT') return lt.length > 0 && inR(lt, ltIdx(f.rlt)); if (t === 'ST') return st.length > 0 && inR(st, f.rst);
  if (!f.rlt && !f.rst) return lt.length > 0 || st.length > 0; return (!f.rlt || inR(lt, ltIdx(f.rlt))) && (!f.rst || inR(st, f.rst));
}
function match(r) {
  const f = S.f, q = S.q.toLowerCase(); if (q && !(r.name + ' ' + r.issuer).toLowerCase().includes(q)) return false;
  if (f.type && r.type !== f.type) return false; if (f.cat && r.cat !== f.cat) return false;
  if (f.credit === 'Government Guaranteed' && !r.gg) return false; if (f.credit === 'Not Rated' && !r.nr) return false; if (AGENCY[f.credit] && !ratingOK(r, f)) return false;
  if (f.aaa && !(r.gg || [r.ramLT, r.marcLT].includes(0))) return false;
  if (!rangeOK(r.ytm, f.ytm) || !rangeOK(r.tenure, f.ten)) return false;
  const rg = (v, a, b) => (a == null || v >= a) && (b == null || v <= b); if (!rg(r.cp, num(f.cpLo), num(f.cpHi)) || !rg(r.size, num(f.szLo), num(f.szHi))) return false;
  if (f.ltd && (REF - new Date(r.traded)) / 864e5 > +f.ltd) return false; if ((f.ltFrom && r.traded < f.ltFrom) || (f.ltTo && r.traded > f.ltTo)) return false;
  if ((f.idFrom && r.issued < f.idFrom) || (f.idTo && r.issued > f.idTo) || (f.mdFrom && r.mat < f.mdFrom) || (f.mdTo && r.mat > f.mdTo)) return false;
  if (f.issuer && !r.issuer.toLowerCase().includes(f.issuer.toLowerCase())) return false; if (f.industry && r.industry !== f.industry) return false; if (f.sub && r.sub !== f.sub) return false; if (f.concept && r.concept !== f.concept) return false; return true;
}
// ---------- render ----------
const tb = $('#tb');
function head() { $('#th').innerHTML = '<tr>' + COLS.filter(c => vis.has(c[0])).map(c => `<th class="c-${c[0]}${c[3] ? ' num' : ''}" scope="col">${c[1]}</th>`).join('') + '</tr>'; }
function skeleton() { const n = COLS.filter(c => vis.has(c[0])).length; tb.innerHTML = Array.from({length: 6}, () => `<tr>${Array.from({length: n}, () => '<td><div class="sk"></div></td>').join('')}</tr>`).join(''); $('#cnt').textContent = 'Searching…'; $('#pg').innerHTML = ''; }
function sorted(rows) { const [k, d] = S.sort.split('-'), m = d === 'asc' ? 1 : -1; return rows.slice().sort((a, b) => (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]) * m || a.id - b.id); }
function pages(c, n) { const s = new Set([1, n, c - 1, c, c + 1].filter(p => p >= 1 && p <= n)), o = []; let l = 0; [...s].sort((a, b) => a - b).forEach(p => { if (p - l > 1) o.push('…'); o.push(p); l = p; }); return o; }
const rng = (g, fm, u = '') => g.lo != null && g.hi != null ? `${fm(g.lo)}–${fm(g.hi)}${u}` : g.lo != null ? `≥ ${fm(g.lo)}${u}` : `≤ ${fm(g.hi)}${u}`;
function chips() {
  const f = S.f, c = []; if (S.q) c.push(['q', 'Search: ' + S.q]);
  Object.keys(f).forEach(k => { if (k === 'rtype') { if (f.rtype !== 'BOTH') c.push(['rtype', 'Rating: ' + (f.rtype === 'LT' ? 'Long Term Only' : 'Short Term Only')]); } else if (k === 'ytm') c.push([k, 'Yield: ' + rng(f.ytm, v => v.toFixed(2), '%')]); else if (k === 'ten') c.push([k, 'Tenure: ' + rng(f.ten, v => v.toFixed(1), ' yrs')]);
    else if (k === 'rlt') c.push([k, 'Long-term rating: ' + rng(f.rlt, v => LABELS.rlt[v])]); else if (k === 'rst') c.push([k, 'Short-term rating: ' + rng(f.rst, v => LABELS.rst[v])]);
    else if (k === 'aaa') c.push([k, 'AAA Rated']); else if (k === 'ltd') c.push([k, 'Last traded: ' + LTD[f.ltd]]); else c.push([k, `${LABEL[k] || k}: ${f[k]}`]); });
  $('#actv').hidden = !c.length; $('#actv').innerHTML = c.map(x => `<span class="af">${x[1].replace(/</g, '&lt;')}<button type="button" data-k="${x[0]}" aria-label="Remove filter ${x[1].replace(/"/g, '').replace(/</g, 'below ')}">×</button></span>`).join('');
}
function render() {
  const all = sorted(ROWS.filter(match)), n = Math.max(1, Math.ceil(all.length / S.per)); S.page = Math.min(S.page, n); head(); chips();
  const cols = COLS.filter(c => vis.has(c[0])), rows = all.slice((S.page - 1) * S.per, S.page * S.per);
  tb.innerHTML = rows.length ? rows.map(r => '<tr>' + cols.map(c => `<td class="${c[3] ? 'num' : ''}${c[0] === 'name' ? ' nm' : ''}" data-l="${c[1]}">${val[c[0]](r)}</td>`).join('') + '</tr>').join('') : `<tr><td colspan="${cols.length}"><div class="empty"><h3>No bonds or sukuk match your search</h3><p>Try widening a range or clearing some filters.</p><button class="bt bt-navy" type="button" id="clr2">Clear all filters</button></div></td></tr>`;
  const b = $('#clr2'); if (b) b.onclick = () => reset(true);
  const a = (S.page - 1) * S.per + 1; $('#cnt').innerHTML = all.length ? `${all.length} result${all.length === 1 ? '' : 's'} found<small>Page ${S.page} of ${n} · showing ${a}–${a + rows.length - 1} of ${all.length} records</small>` : '0 results found';
  $('#pg').innerHTML = n < 2 ? '' : `<button data-p="${S.page - 1}" ${S.page < 2 ? 'disabled' : ''} aria-label="Previous page">Previous</button>` + pages(S.page, n).map(p => p === '…' ? '<span class="gap">…</span>' : `<button data-p="${p}" ${p === S.page ? 'aria-current="page"' : ''} aria-label="Page ${p}">${p}</button>`).join('') + `<button data-p="${S.page + 1}" ${S.page >= n ? 'disabled' : ''} aria-label="Next page">Next</button>`;
  $$('#pg button').forEach(b => b.onclick = () => { S.page = +b.dataset.p; render(); $('#resTop').scrollIntoView({behavior: 'smooth', block: 'start'}); });
  $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.chip));
}
// Results stay hidden until the user searches; filter edits after a search do not touch the results until Search is pressed again.
let tm, searched = false; const resBox = $('#resTop');
function apply(d = 380) { const first = resBox.hidden; resBox.hidden = false; searched = true; head(); skeleton(); clearTimeout(tm); tm = setTimeout(render, d); if (first) resBox.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start'}); }
const syncChips = () => $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.chip));
let tt; function say(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2600); }
// ---------- events ----------
const search = e => { e.preventDefault(); if (!readForm()) { say('Please correct the highlighted ranges before searching.'); return; } S.q = $('#qs').value.trim(); S.page = 1; S.chip = (!S.q && !Object.keys(S.f).length) ? 'all' : ''; hideIss(); apply(); };
$('#form').addEventListener('submit', search); $('#adv').addEventListener('submit', search);
$('#qs').addEventListener('input', () => $('#qclr').hidden = !$('#qs').value);
$('#qclr').onclick = () => { $('#qs').value = ''; $('#qclr').hidden = true; $('#qs').focus(); if (searched) { S.q = ''; S.page = 1; apply(); } };
$('#f-credit').addEventListener('change', syncRated); $$('input[name=rtype]').forEach(r => r.addEventListener('change', syncRated));
const PRESET = {all: {}, gov: {cat: 'Government'}, corp: {cat: 'Corporate'}, aaa: {aaa: true}, sri: {sub: SUBS[1]}, hy: {ytm: {lo: 5, hi: null}}, short: {ten: {lo: null, hi: 3}}, long: {ten: {lo: 10, hi: null}}};
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.chip = b.dataset.c; S.f = {...PRESET[S.chip]}; S.q = ''; S.page = 1; writeForm(); $('#qclr').hidden = true; apply(250); });
function reset(msg) {   // back to the initial state: defaults everywhere, results hidden and cleared, no search is run
  clearTimeout(tm); S.q = ''; S.f = {}; S.chip = 'all'; S.page = 1; S.per = 20; S.sort = 'traded-desc'; $('#sort').value = S.sort; searched = false; writeForm(); $('#qclr').hidden = true; hideIss(); qCloseAll();
  resBox.hidden = true; tb.innerHTML = ''; $('#cnt').textContent = ''; $('#pg').innerHTML = ''; $('#actv').hidden = true; $('#actv').innerHTML = ''; syncChips(); if (msg) say('Filters reset'); }
$('#reset').onclick = () => reset(true); $('#reset2').onclick = () => reset(true);
$('#actv').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (k === 'q') S.q = ''; else if (k === 'rtype') S.f.rtype = 'BOTH'; else if (k === 'credit') { ['credit', 'rtype', 'rlt', 'rst'].forEach(x => delete S.f[x]); } else delete S.f[k]; S.chip = ''; S.page = 1; writeForm(); apply(250); });
$('#sort').onchange = e => { S.sort = e.target.value; S.page = 1; render(); };
$('#per').onchange = e => { S.per = +e.target.value; S.page = 1; if (searched) render(); };   /* page size applies to the current results straight away; the filters do not */
$('#colBtn').onclick = e => { const o = $('#colMenu').hidden; $('#colMenu').hidden = !o; e.currentTarget.setAttribute('aria-expanded', o); };
$('#colMenu').innerHTML = COLS.map(c => `<label><input type="checkbox" value="${c[0]}" checked ${c[2] ? 'disabled' : ''}><span>${c[1]}</span></label>`).join('');
$('#colMenu').addEventListener('change', e => { e.target.checked ? vis.add(e.target.value) : vis.delete(e.target.value); render(); });
document.addEventListener('click', e => { if (!e.target.closest('.colwrap')) { $('#colMenu').hidden = true; $('#colBtn').setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#colMenu').hidden = true; $('#colBtn').setAttribute('aria-expanded', 'false'); } });
$('#exp').onclick = () => {
  const cols = COLS.filter(c => vis.has(c[0])), rows = sorted(ROWS.filter(match)), q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const raw = {name: r => r.name, issuer: r => r.issuer, rating: r => ratingTxt(r), cat: r => r.cat, traded: r => r.traded, ytm: r => n3(r.ytm), price: r => n3(r.price), amt: r => r.amt, os: r => r.os, tenure: r => r.tenure};
  const csv = [cols.map(c => q(c[1])).join(','), ...rows.map(r => cols.map(c => q(raw[c[0]](r))).join(','))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], {type: 'text/csv'})); a.download = 'bix-search-sample.csv'; document.body.appendChild(a); a.click(); a.remove(); say(`Exported ${rows.length} sample records`);
};
// ---------- information tooltips: hover, keyboard focus or tap/click on the (?) icon ----------
$$('.qtip').forEach((b, n) => { const t = document.createElement('span'); t.className = 'qbub'; t.id = 'qb' + n; t.setAttribute('role', 'tooltip'); t.textContent = b.dataset.tip; t.hidden = true; b.after(t); b.setAttribute('aria-describedby', t.id); b.setAttribute('aria-expanded', 'false'); });
let qT = 0; const qOpen = b => { qT = Date.now(); qCloseAll(b); const t = b.nextElementSibling; t.hidden = false; t.style.transform = ''; b.setAttribute('aria-expanded', 'true'); const r = t.getBoundingClientRect(); let dx = 0; if (r.right > innerWidth - 8) dx = innerWidth - 8 - r.right; if (r.left + dx < 8) dx = 8 - r.left; if (dx) t.style.transform = `translateX(${dx}px)`; };   /* keep the bubble inside the viewport */
const qCloseAll = except => $$('.qtip').forEach(b => { if (b !== except) { b.nextElementSibling.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
$$('.qtip').forEach(b => { b.addEventListener('mouseenter', () => qOpen(b)); b.addEventListener('mouseleave', () => { if (document.activeElement !== b) qCloseAll(); }); b.addEventListener('focus', () => qOpen(b)); b.addEventListener('blur', () => qCloseAll()); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (b.nextElementSibling.hidden) qOpen(b); else if (Date.now() - qT > 400) qCloseAll(); });   /* a tap fires hover+focus+click together: keep it open */ });
document.addEventListener('click', e => { if (!e.target.closest('.qw')) qCloseAll(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') qCloseAll(); });
const sp = new URLSearchParams(location.search), qp = sp.get('q'); if (qp) { S.q = qp; $('#qs').value = qp; $('#qclr').hidden = false; S.chip = ''; }
if (['Government', 'Corporate'].includes(sp.get('cat'))) { S.f.cat = sp.get('cat'); S.chip = sp.get('cat') === 'Government' ? 'gov' : 'corp'; }
if (['Bond', 'Sukuk'].includes(sp.get('type'))) { S.f.type = sp.get('type'); S.chip = ''; }
if ([...$('#f-credit').options].some(o => o.value && o.value === sp.get('credit'))) { S.f.credit = sp.get('credit'); S.chip = ''; }
if (sp.get('issuer')) { S.f.issuer = sp.get('issuer'); S.chip = ''; }
['ltFrom', 'ltTo'].forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(sp.get(k) || '')) { S.f[k] = sp.get(k); S.chip = ''; } });
writeForm(); head(); syncChips(); if (qp || ['cat', 'type', 'credit', 'issuer', 'ltFrom', 'ltTo'].some(k => sp.get(k))) apply(300);   // a search sent from the homepage / header runs; a plain visit shows no results
})();
