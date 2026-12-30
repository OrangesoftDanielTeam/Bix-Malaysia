/* Security Information page: yield chart + Compare Chart. Data comes from window.BIXCOMPARE (js/compare-data.js, ILLUSTRATIVE dummy data). */
(() => {
const I = window.BIXINFO, C = window.BIXCOMPARE; if (!I || !C) return;
const {toast, esc, rec, id, get} = I, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MAX = 5, PER = 10, DAY = 864e5, RG = {'1M': 30, '3M': 91, '1Y': 365, '3Y': 1095, '5Y': 1825, ALL: Infinity};
const COL = ['#0099ab', '#b01657', '#f7941e', '#7f3e98', '#557726'], REF = '#263746', MAIN = '#007380';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, smooth = () => reduce ? 'auto' : 'smooth';
const AS_OF = Date.parse(C.asOf + 'T00:00:00Z');
const fD = t => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
const toSeries = s => s._p || (s._p = s.series.map(([d, y]) => [Date.parse(d + 'T00:00:00Z'), y]));

// ---------- generic responsive SVG line chart ----------
function nice(lo, hi, n) { const span = hi - lo || 1, raw = span / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p, a = Math.floor(lo / st) * st, t = []; for (let v = a; v <= hi + st * .999; v += st) t.push(+v.toFixed(6)); return t; }
function lineChart(host, series, rg, label) {
  host.querySelector('svg')?.remove(); host.querySelector('.none')?.remove();
  let tip = host.querySelector('.tip'); if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; host.appendChild(tip); } tip.hidden = true;
  const pts = series.map(s => ({...s, p: toSeries(s.src)}));
  if (!pts.length) return false;
  const first = Math.min(...pts.map(s => s.p[0][0])), from = rg === 'ALL' ? first : AS_OF - RG[rg] * DAY;
  const vis = pts.map(s => ({...s, v: s.p.filter(q => q[0] >= from)})), have = vis.filter(s => s.v.length);
  if (!have.length) { const n = document.createElement('div'); n.className = 'none'; n.textContent = 'No data in the selected period.'; host.appendChild(n); return false; }
  const t0 = rg === 'ALL' ? first : from, t1 = AS_OF, W = Math.max(280, Math.floor(host.clientWidth || 600)), H = W < 820 ? 320 : 390, L = 64, R = 12, T = 24, B = 66;
  const all = have.flatMap(s => s.v.map(q => q[1])), ticks = nice(Math.min(...all), Math.max(...all), 5), y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const X = t => L + (t - t0) / Math.max(1, t1 - t0) * (W - L - R), Y = v => T + (1 - (v - y0) / ((y1 - y0) || 1)) * (H - T - B);
  const span = (t1 - t0) / DAY, nx = W < 480 ? 3 : 5, fmt = t => new Date(t).toLocaleDateString('en-GB', span <= 120 ? {day: 'numeric', month: 'short', timeZone: 'UTC'} : {month: 'short', year: '2-digit', timeZone: 'UTC'});
  let g = ''; ticks.forEach(v => { const y = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#dcdfe1"/><text x="${L - 12}" y="${y + 4.5}" text-anchor="end">${v.toFixed(2)}</text>`; });
  for (let i = 0; i <= nx; i++) { const t = t0 + i * (t1 - t0) / nx; g += `<text x="${X(t)}" y="${H - 43}" text-anchor="${i === 0 ? 'start' : i === nx ? 'end' : 'middle'}">${fmt(t)}</text>`; }
  g += `<text x="${(L + W - R) / 2}" y="${H - 17}" text-anchor="middle" class="ax">Date</text><text transform="translate(13 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" class="ax">Yield (%)</text>`;
  const path = s => 'M' + s.v.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L');
  const lines = have.map(s => `<path d="${path(s)}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="6 4"' : ''} data-line="${esc(s.key)}"/>${s.v.length === 1 ? `<circle cx="${X(s.v[0][0])}" cy="${Y(s.v[0][1])}" r="3" fill="${s.color}"/>` : ''}`).join('');
  host.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">${g}${lines}<line class="cur" y1="${T}" y2="${H - B}" stroke="#263746" stroke-opacity=".35" hidden/><g class="dots"></g><rect class="hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent" style="touch-action:pan-y"/></svg>`);
  const svg = host.querySelector('svg'), hit = $('.hit', svg), cur = $('.cur', svg), dots = $('.dots', svg);
  const near = (v, t) => { let lo = 0, hi = v.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (v[m][0] < t) lo = m + 1; else hi = m; } if (lo > 0 && Math.abs(v[lo - 1][0] - t) < Math.abs(v[lo][0] - t)) lo--; return v[lo]; };
  const move = ev => { const b = svg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * W, t = t0 + (x - L) / (W - L - R) * (t1 - t0);
    const hits = have.map(s => { const q = near(s.v, t); return Math.abs(q[0] - t) <= 6 * DAY ? {s, q} : null; }).filter(Boolean); if (!hits.length) { cur.hidden = true; tip.hidden = true; dots.innerHTML = ''; return; }
    const td = hits.reduce((a, h) => Math.abs(h.q[0] - t) < Math.abs(a - t) ? h.q[0] : a, hits[0].q[0]), px = X(td);
    cur.setAttribute('x1', px); cur.setAttribute('x2', px); cur.hidden = false; dots.innerHTML = have.length === 1 ? `<image href="../assets/figma/info/hover-point.svg" x="${X(hits[0].q[0]) - 6}" y="${Y(hits[0].q[1]) - 6}" width="12" height="12"/>` : hits.map(h => `<circle cx="${X(h.q[0])}" cy="${Y(h.q[1])}" r="4" fill="${h.s.color}" stroke="#fff" stroke-width="1.5"/>`).join('');
    tip.innerHTML = have.length === 1 ? `${fD(td)}<strong>Yield ${hits[0].q[1].toFixed(2)}%</strong>` : `<b>${fD(td)}</b>` + hits.map(h => `<span><i style="background:${h.s.color}"></i>${esc(h.s.name)}${hits.length > 1 || h.q[0] !== td ? ' · ' + fD(h.q[0]) : ''}: <strong>${h.q[1].toFixed(3)}%</strong></span>`).join(''); tip.hidden = false;
    const cb = host.getBoundingClientRect(), tw = tip.offsetWidth, left = px / W * b.width + 12; tip.style.left = Math.max(4, Math.min(cb.width - tw - 4, left + tw > cb.width ? left - tw - 24 : left)) + 'px'; tip.style.top = (have.length === 1 ? Math.max(0, Math.min(H - B - 40, Y(hits[0].q[1]) - 20)) * b.height / H : 8) + 'px'; };
  hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move); hit.addEventListener('pointerleave', () => { cur.hidden = true; tip.hidden = true; dots.innerHTML = ''; });
  return true;
}
const watch = (host, fn) => { let w = host.clientWidth; new ResizeObserver(() => { const n = host.clientWidth; if (n && Math.abs(n - w) > 1) { w = n; fn(); } }).observe(host); };
const bindRange = (box, get, set) => $$('button', box).forEach(b => b.onclick = () => set(b.dataset.r));
const markRange = (box, rg) => $$('button', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.r === rg));

// ---------- state ----------
const S = {main: null, secs: [], sel: [], slot: {}, bond: true, sukuk: true, q: '', page: 1, mrg: 'ALL', crg: 'ALL', open: false};
const mainCv = $('#cv'), cCv = $('#cCv'), comp = $('#compare'), btn = $('#cmpBtn');
$('#mainDsc').textContent = C.disclaimerChart; $('#cmpDsc').textContent = C.disclaimerCompare;

// ---------- main chart ----------
function drawMain() {
  markRange($('#mRng'), S.mrg);
  if (!S.main) { $('#legend').innerHTML = ''; mainCv.innerHTML = '<div class="none">Loading chart…</div>'; return; }
  $('#legend').innerHTML = `<span><i style="background:${MAIN}"></i>${esc(S.main.name)} – Yield (%)</span>`;
  lineChart(mainCv, [{key: S.main.id, name: S.main.name, color: MAIN, src: S.main}], S.mrg, 'Historical yield (%) of ' + S.main.name + ' – illustrative data');
}
bindRange($('#mRng'), null, r => { S.mrg = r; drawMain(); }); watch(mainCv, drawMain);

// ---------- compare: search / filter ----------
const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); m = Math.min(m, c[j]); } if (m > max) return max + 1; p = c; } return p[b.length]; }
const fuzzy = (t, w) => { if (t.length < 4 || /\d/.test(t)) return false; const mx = t.length >= 8 ? 2 : 1; return lev(t, w, mx) <= mx || lev(t, w.slice(0, t.length), mx) <= mx; };
function rank(s, q) { if (!s._h) { s._h = norm(s.name + ' ' + s.issuer + ' ' + (s.issuerShort || '')); s._w = [...new Set(s._h.split(' '))]; }
  if (s._h.includes(q)) return 1; const qt = q.split(' ');
  return qt.every(t => s._w.some(w => w.includes(t)) || s._w.some(w => fuzzy(t, w))) ? 2 : 0; }
function filtered() { const q = norm(S.q); let rows = S.secs.filter(s => (s.category === 'BOND' ? S.bond : S.sukuk));
  if (q) { rows = rows.map(s => [rank(s, q), s]).filter(x => x[0]).sort((a, b) => a[0] - b[0]).map(x => x[1]); } return rows; }

// ---------- compare: table + pagination ----------
function renderTable() {
  const rows = filtered(), n = rows.length, pages = Math.max(1, Math.ceil(n / PER)); S.page = Math.min(Math.max(1, S.page), pages);
  const a = (S.page - 1) * PER, cur = rows.slice(a, a + PER);
  $('#catNote').textContent = !S.bond && !S.sukuk ? 'No category selected. Tick Bond and/or Sukuk to list securities.' : `Showing: ${S.bond && S.sukuk ? 'Bond + Sukuk' : S.bond ? 'Bond only' : 'Sukuk only'}${S.q.trim() ? ' · matching "' + S.q.trim() + '"' : ''}`;
  $('#cmpBody').innerHTML = cur.length ? cur.map(s => `<tr class="${S.sel.includes(s.id) ? 'sel' : ''}" data-id="${esc(s.id)}"><td><label class="ck"><input type="checkbox" value="${esc(s.id)}" ${S.sel.includes(s.id) ? 'checked' : ''} aria-label="Compare with ${esc(s.name)}"></label></td><td>${esc(s.name)}<span class="tg ${s.category === 'BOND' ? 'bo' : 'su'}">${s.category === 'BOND' ? 'Bond' : 'Sukuk'}</span></td></tr>`).join('')
    : `<tr><td colspan="2"><div class="none">${!S.bond && !S.sukuk ? 'Select Bond and/or Sukuk to list securities.' : 'No securities match your search. Check the spelling or clear the filters.'}</div></td></tr>`;
  const btnP = (p, l, dis, cls) => `<button type="button" data-p="${p}" ${dis ? 'disabled' : ''} ${cls ? 'aria-current="page"' : ''} aria-label="${/^\d+$/.test(l) ? 'Page ' + l : l === 'Previous' ? 'Previous page' : 'Next page'}">${l}</button>`;
  let nums = []; if (pages <= 7) nums = Array.from({length: pages}, (_, i) => i + 1); else { const set = new Set([1, pages, S.page - 1, S.page, S.page + 1]); nums = [...set].filter(p => p >= 1 && p <= pages).sort((x, y) => x - y); }
  let nav = btnP(S.page - 1, 'Previous', S.page === 1); let prev = 0; nums.forEach(p => { if (prev && p - prev > 1) nav += '<span class="gap" aria-hidden="true">…</span>'; nav += btnP(p, String(p), false, p === S.page); prev = p; }); nav += btnP(S.page + 1, 'Next', S.page === pages);
  $('#cmpPg').innerHTML = `<span id="pgTxt">${n ? `Displaying results ${a + 1}–${a + cur.length} of ${n}` : 'Displaying results 0 of 0'}</span>${n > PER ? `<nav class="pgx" aria-label="Compare table pages">${nav}</nav>` : ''}`;
  $$('#cmpPg button').forEach(b => b.onclick = () => { S.page = +b.dataset.p; renderTable(); });
}

// ---------- compare: chart + legend + count ----------
const selRec = i => S.secs.find(s => s.id === i);
function renderCompare() {
  $('#cmpCount').textContent = `Selected: ${S.sel.length} of ${MAX}`; markRange($('#cRng'), S.crg);
  const items = S.sel.map(i => selRec(i)).filter(Boolean);
  $('#cRng').hidden = !items.length; $('#cLegend').innerHTML = items.length ? `<span class="lg"><i style="background:${REF}"></i>${esc(S.main?.name || '')} (this security)</span>` + items.map(s => `<span class="lg"><i style="background:${COL[S.slot[s.id]]}"></i>${esc(s.name)}<button type="button" class="lgx" data-rm="${esc(s.id)}" aria-label="Remove ${esc(s.name)} from comparison">×</button></span>`).join('') : '';
  $$('#cLegend [data-rm]').forEach(b => b.onclick = () => deselect(b.dataset.rm));
  if (!items.length) { cCv.innerHTML = '<div class="none">Select securities from the table below to compare their yield history.</div>'; return; }
  const ser = items.map(s => ({key: s.id, name: s.name, color: COL[S.slot[s.id]], src: s}));
  if (S.main) ser.unshift({key: 'ref', name: S.main.name + ' (this security)', color: REF, dash: true, src: S.main});
  lineChart(cCv, ser, S.crg, 'Yield comparison of ' + items.length + ' selected securities – illustrative data');
}
function setMsg(m) { $('#cmpMsg').textContent = m || ''; }
function select(i) { if (S.sel.includes(i)) return true; if (S.sel.length >= MAX) { setMsg(`You can compare up to ${MAX} securities. Remove one to add another.`); return false; }
  const free = COL.findIndex((_, k) => !Object.values(S.slot).includes(k)); S.slot[i] = free; S.sel.push(i); setMsg(''); return true; }
function deselect(i) { S.sel = S.sel.filter(v => v !== i); delete S.slot[i]; setMsg(''); renderTable(); renderCompare(); }
$('#cmpBody').addEventListener('click', e => { if (e.target.closest('label')) return; e.target.closest('tr')?.querySelector('input')?.click(); });
$('#cmpBody').addEventListener('change', e => { const cb = e.target.closest('input[type=checkbox]'); if (!cb) return; const tr = cb.closest('tr');
  if (cb.checked) { if (!select(cb.value)) { cb.checked = false; toast(`You can compare up to ${MAX} securities`); renderCompare(); return; } tr.classList.add('sel'); }
  else { S.sel = S.sel.filter(v => v !== cb.value); delete S.slot[cb.value]; setMsg(''); tr.classList.remove('sel'); }
  renderCompare(); });
bindRange($('#cRng'), null, r => { S.crg = r; renderCompare(); }); watch(cCv, renderCompare);

// category checkboxes (All = Bond + Sukuk)
const syncCats = () => { $('#fBond').checked = S.bond; $('#fSukuk').checked = S.sukuk; $('#fAll').checked = S.bond && S.sukuk; };
$('#fAll').onchange = () => { S.bond = S.sukuk = true; S.page = 1; syncCats(); renderTable(); };
$('#fBond').onchange = e => { S.bond = e.target.checked; S.page = 1; syncCats(); renderTable(); };
$('#fSukuk').onchange = e => { S.sukuk = e.target.checked; S.page = 1; syncCats(); renderTable(); };
$('#cIss').oninput = e => { S.q = e.target.value; S.page = 1; renderTable(); };

// ---------- open / close / clear ----------
const panelNow = () => $$('.isec').find(p => !p.hidden) || $('.inav');
function setOpen(o) { S.open = o; comp.hidden = !o; btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-pressed', o); btn.setAttribute('aria-controls', 'compare'); }
function openCmp() { I.showTab('chart', false, true); setOpen(true); renderTable(); renderCompare(); comp.scrollIntoView({behavior: smooth(), block: 'start'}); comp.focus({preventScroll: true}); }
function closeCmp() { setOpen(false); setMsg(''); panelNow().scrollIntoView({behavior: smooth(), block: 'start'}); }   // selections are kept in S.sel / S.slot
btn.onclick = () => S.open ? closeCmp() : openCmp();
$('#cmpClose').onclick = closeCmp;
$('#cmpClear').onclick = () => { S.sel = []; S.slot = {}; setMsg(''); renderTable(); renderCompare(); };
setOpen(false);

// ---------- load data ----------
const lastY = parseFloat(get('Last Traded Yield (%)')), cpn = parseFloat(get('Coupon Rate'));
const dmy = s => { const m = String(s).match(/^(\d{2})-(\d{2})-(\d{4})$/); return m ? `${m[3]}-${m[2]}-${m[1]}` : null; };
const spec = {id, name: rec.name, issueDate: dmy(get('Issue Date')) || '2020-01-01', maturityDate: dmy(get('Maturity Date')) || C.asOf, couponRate: isNaN(cpn) ? 4 : cpn, lastYield: isNaN(lastY) ? null : lastY};
Promise.resolve(C.load(id, spec)).then(d => { S.main = d.main; S.secs = (d.securities || []).filter(s => s.id !== id); }).catch(() => { S.main = null; S.secs = []; }).finally(() => { drawMain(); if (S.open) { renderTable(); renderCompare(); } });
S.secs = []; drawMain();
})();
