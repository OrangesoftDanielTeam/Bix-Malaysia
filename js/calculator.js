/* BIX Calculator. Real calculation (no sample figures). Conventions: ACT/365 day count, coupons generated backwards from the
   maturity (or call) date, price/yield per the standard street formula (same as spreadsheet PRICE/YIELD, basis 3, redemption 100).
   NOTE: these are standard formulas; the BIX server-side engine is not available to this static project. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const F = window.SECFEED || {securities: {}};
// ---------- date helpers (UTC midnight) ----------
const P = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
const iso = d => d.toISOString().slice(0, 10), DAY = 864e5, days = (a, b) => Math.round((b - a) / DAY);
const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const addM = (d, n) => { const t = d.getUTCFullYear() * 12 + d.getUTCMonth() + n, y = Math.floor(t / 12), m = t - y * 12; return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), dim(y, m)))); };
const wk = d => { const x = new Date(d); const g = x.getUTCDay(); if (g === 6) x.setUTCDate(x.getUTCDate() + 2); if (g === 0) x.setUTCDate(x.getUTCDate() + 1); return x; };   // weekend roll-forward (display only)
const fmtD = d => d.toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC'});
// ---------- bond maths ----------
function schedule(settle, mat, f) {
  const step = 12 / f, all = []; for (let k = 0; ; k++) { const d = addM(mat, -k * step); all.push(d); if (d <= settle || k > 1200) break; }
  const pcd = all[all.length - 1], coupons = all.filter(d => d > settle).reverse();   // coupons: ncd ... maturity
  return {pcd, ncd: coupons[0], coupons, N: coupons.length, A: days(pcd, settle), DSC: days(settle, coupons[0]), E: 365 / f};
}
function cleanPrice(y, c, f, S) {   // y, c decimals; returns clean price per 100
  const cp = 100 * c / f, {N, A, E, DSC} = S;
  if (N === 1) return (100 + cp) / (1 + (DSC / E) * (y / f)) - cp * A / E;
  let p = 100 / Math.pow(1 + y / f, N - 1 + DSC / E); for (let k = 1; k <= N; k++) p += cp / Math.pow(1 + y / f, k - 1 + DSC / E); return p - cp * A / E;
}
function solveYield(price, c, f, S) { let lo = -0.95, hi = 5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; (cleanPrice(m, c, f, S) > price) ? lo = m : hi = m; } return (lo + hi) / 2; }
function totalReturn(c, f, r, tenor) { const n = tenor * f, cp = 100 * c / f, i = r / f, fv = i === 0 ? cp * n : cp * (Math.pow(1 + i, n) - 1) / i; return {ret: fv, withPrincipal: 100 + fv}; }
window.BIXCALC = {schedule, cleanPrice, solveYield, totalReturn, P, addM};
// ---------- formatting ----------
const nf = (v, d = 2) => Number(v).toLocaleString('en-MY', {minimumFractionDigits: d, maximumFractionDigits: d}), rm = v => 'RM ' + nf(v), sgn = v => (v >= 0 ? '+' : '–') + nf(Math.abs(v));
// ---------- securities (real records from SECFEED) ----------
const FREQ = {'Annually': 1, 'Semi-annually': 2, 'Quarterly': 4, 'Monthly': 12}, FREQ_TXT = {1: 'Annually', 2: 'Semi-annually', 4: 'Quarterly', 12: 'Monthly'};
const dmy = s => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const SECS = Object.entries(F.securities).map(([id, s]) => { const g = Object.fromEntries(s.groups.flatMap(([, fs]) => fs.map(f => [f[0], f[1]]))); return {id, name: s.name, issuer: s.issuer.name, stock: g['Stock Code'], coupon: g['Coupon Rate'], freq: FREQ[g['Coupon Frequency']] || 2, mat: dmy(g['Maturity Date']), type: g['Islamic Concept'] && g['Islamic Concept'] !== 'N/A' ? 'Sukuk' : 'Bond'}; });
let sec = null, last = null, trcRes = null;
// ---------- security selection ----------
const sIn = $('#sec'), sg = $('#sugg');
function suggest() { const q = sIn.value.trim().toLowerCase(), r = SECS.filter(s => !q || (s.name + ' ' + s.issuer + ' ' + s.stock).toLowerCase().includes(q)); sg.innerHTML = r.map(s => `<button type="button" data-id="${s.id}" role="option">${s.name}<small>${s.issuer} · ${s.stock}</small></button>`).join('') + `<button type="button" data-manual="1" role="option">Enter security details manually<small>Use your own coupon, frequency and maturity</small></button>`; sg.hidden = false; sIn.setAttribute('aria-expanded', true); }
function showCard() { const s = sec; $('#secCard').hidden = !s; if (!s) return; $('#secCard').classList.toggle('manual', !s.id); $('#cIssuer').textContent = s.issuer; $('#cStock').textContent = s.stock; const v = $('#viewSec'); if (s.id) { v.href = 'security-info.html?SBid=' + encodeURIComponent(s.id); v.hidden = false; } else { v.removeAttribute('href'); v.hidden = true; } syncCard(); }
function syncCard() { if (!sec) return; $('#cCoupon').textContent = $('#cp').value ? nf($('#cp').value, 4) : '–'; const m = P($('#md').value); $('#cMat').textContent = m ? fmtD(m) : '–'; $('#cFreq').textContent = FREQ_TXT[$('#fq').value] || $('#fq').value; }
function choose(s) { sec = s; sIn.value = s.name; sg.hidden = true; sIn.setAttribute('aria-expanded', false); $('#cp').value = s.coupon; $('#fq').value = String(s.freq); $('#md').value = s.mat; $('#tf').value = String(s.freq); $('#tc').value = s.coupon; showCard(); validate(); }
sIn.addEventListener('focus', suggest); sIn.addEventListener('input', () => { sec = null; showCard(); suggest(); validate(); });
sg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.manual) { sec = {name: sIn.value.trim() || 'Custom security', issuer: '–', stock: '–', type: '–'}; sIn.value = sec.name; sg.hidden = true; sIn.setAttribute('aria-expanded', false); showCard(); validate(); $('#cp').focus(); } else choose(SECS.find(s => s.id === b.dataset.id)); });
document.addEventListener('click', e => { if (!e.target.closest('.search')) sg.hidden = true; sIn.setAttribute('aria-expanded', false); });
$('#secClear').onclick = () => { sec = null; sIn.value = ''; showCard(); validate(); sIn.focus(); };
// ---------- inputs ----------
const tgt = $('#target'), ytc = $('#ytc');
const mode = () => { $('#wrapYtm').hidden = tgt.value !== 'ytm'; $('#wrapPrice').hidden = tgt.value !== 'price'; $('#wrapCd').hidden = ytc.value !== 'call'; validate(); };
tgt.onchange = mode; ytc.onchange = mode;
const val = id => $('#' + id).value.trim(), numv = id => val(id) === '' ? NaN : +val(id);
function problems() {
  const p = {}, sd = P(val('sd')), md = P(val('md')), cd = P(val('cd'));
  if (!sd) p.sd = 'Select a settlement date.'; if (!(numv('nv') > 0)) p.nv = val('nv') === '' ? 'Enter a nominal value.' : 'Nominal value must be greater than zero.';
  if (tgt.value === 'price') { if (!(numv('price') > 0)) p.price = val('price') === '' ? 'Enter a price.' : 'Price must be greater than zero.'; } else if (isNaN(numv('ytm')) || numv('ytm') <= -100) p.ytm = isNaN(numv('ytm')) ? 'Enter a yield.' : 'Enter a valid yield.';
  if (!(numv('cp') >= 0)) p.cp = val('cp') === '' ? 'Enter a coupon rate.' : 'Coupon rate cannot be negative.';
  if (!md) p.md = 'Select a maturity date.'; if (ytc.value === 'call' && !cd) p.cd = 'Select a call date.';
  const end = ytc.value === 'call' ? cd : md; if (sd && end && end <= sd) p[ytc.value === 'call' ? 'cd' : 'md'] = 'Must be after the settlement date.';
  if (ytc.value === 'call' && cd && md && cd > md) p.cd = 'Call date cannot be after maturity.';
  return p;
}
function validate(show) { const p = problems(), ok = sec && !Object.keys(p).length; $('#calc').disabled = !ok; $('#hint').textContent = ok ? '' : (!sec ? 'Select a security to start.' : 'Complete the required fields (*) to calculate.');
  ['sd', 'nv', 'price', 'ytm', 'cp', 'md', 'cd'].forEach(id => { const e = $('#' + id + '-e'); if (!e) return; const touched = show || $('#' + id).dataset.t; e.textContent = touched && p[id] ? p[id] : ''; $('#' + id).setAttribute('aria-invalid', !!(touched && p[id])); }); syncCard(); return ok; }
$$('.pg-calc input,.pg-calc select').forEach(e => { e.addEventListener('input', () => validate()); e.addEventListener('blur', () => { e.dataset.t = 1; validate(); }); });
// ---------- calculate ----------
function calculate() {
  const settle = P(val('sd')), mat = P(val('md')), call = P(val('cd')), end = ytc.value === 'call' ? call : mat, f = +val('fq'), c = numv('cp') / 100, nominal = numv('nv');
  const S = schedule(settle, end, f); let y, clean; if (tgt.value === 'price') { clean = numv('price'); y = solveYield(clean, c, f, S); } else { y = numv('ytm') / 100; clean = cleanPrice(y, c, f, S); }
  const accr100 = 100 * c / f * S.A / S.E, principal = clean / 100 * nominal, accrued = accr100 / 100 * nominal, total = principal + accrued, cpn = nominal * c / f;
  const flows = S.coupons.map((d, i) => ({d: wk(d), coupon: cpn, principal: i === S.coupons.length - 1 ? nominal : 0})), cfStep = autoStep(settle, end);
  const years = groupFlows(flows, cfStep), totalCoupons = cpn * S.N, gain = nominal - principal, totRet = totalCoupons + gain - accrued;
  return {inputs: {sec: sec.name, issuer: sec.issuer, stock: sec.stock, settle, mat, call, target: tgt.value, nominal, c, f, end, basis: ytc.value}, y, clean, accr100, principal, accrued, total, days: S.A, prev: wk(S.pcd), next: wk(S.ncd), years, flows, cfStep, totalCoupons, gain, totRet, totPct: totRet / total * 100, N: S.N, tenor: days(settle, end) / 365};
}
const CALC = $('#calc').innerHTML;
$('#calc').addEventListener('click', () => {
  if (!validate(true)) return; const b = $('#calc'); b.disabled = true; b.innerHTML = '<span class="spin" aria-hidden="true"></span> Calculating…'; b.setAttribute('aria-busy', 'true');
  setTimeout(() => { b.innerHTML = CALC; b.removeAttribute('aria-busy'); validate(); last = calculate(); render(last); }, 450);
});
function render(r) {
  $('#rYtm').textContent = nf(r.y * 100, 4) + '%'; $('#rClean').textContent = nf(r.clean, 3); $('#rTotal').textContent = rm(r.total); $('#rPrev').textContent = fmtD(r.prev); $('#rNext').textContent = fmtD(r.next); $('#rPrin').textContent = nf(r.principal); $('#rAcc').textContent = nf(r.accrued); $('#rDays').textContent = r.days; $('#rProceeds').textContent = nf(r.total);
  $('#tCoup').textContent = nf(r.totalCoupons); const g = $('#tGain'); g.textContent = sgn(r.gain); g.className = r.gain >= 0 ? 'pos' : 'neg'; const t = $('#tRet'), p = $('#tPct'); t.textContent = sgn(r.totRet); p.textContent = sgn(r.totPct) + '%'; t.className = p.className = r.totRet >= 0 ? 'pos' : 'neg';
  $('#resSec').hidden = false; $('#cfSec').hidden = false; drawChart(r); $('#pdf').disabled = false; $('#pdfHint').hidden = true;
  if (!$('#tt').value) $('#tt').value = r.tenor.toFixed(1); $('#resSec').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start'});
}
// ---- Cash Flow Timeline: grouping of the calculator's own dated cash flows ----
// Auto rule (by years from settlement to maturity/call): <=10 -> annual, 11-30 -> 5-year periods, 31-100 (and beyond) -> 10-year periods.
// tier is decided by whole-year anniversaries of the settlement date, so leap days never push an exact 10/30-year bond into the next tier
const autoStep = (a, b) => { const within = n => b <= new Date(Date.UTC(a.getUTCFullYear() + n, a.getUTCMonth(), a.getUTCDate())); return within(10) ? 1 : within(30) ? 5 : 10; };
function groupFlows(flows, g) {
  if (!flows.length) return []; const y0 = flows[0].d.getUTCFullYear(), yN = flows[flows.length - 1].d.getUTCFullYear(), out = [];
  flows.forEach(x => { const yr = x.d.getUTCFullYear(), k = Math.floor((yr - y0) / g); out[k] = out[k] || {coupon: 0, principal: 0, n: 0}; out[k].coupon += x.coupon; out[k].principal += x.principal; out[k].n++; });
  return out.map((o, k) => o && Object.assign(o, {from: y0 + k * g, to: Math.min(y0 + k * g + g - 1, yN)})).filter(Boolean).map(o => Object.assign(o, {year: o.from === o.to ? String(o.from) : o.from + '–' + o.to}));
}
let cfMode = 'auto', cfLast = null;
const CF_STEP = {annual: 1, '5y': 5, '10y': 10};
function drawChart(r) {
  cfLast = r; const g = cfMode === 'auto' ? r.cfStep : CF_STEP[cfMode], groups = cfMode === 'auto' ? r.years : groupFlows(r.flows, g);
  $('#chart').innerHTML = chart(groups);
  $$('#cfSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === cfMode));
  const sc = groups.reduce((a, x) => a + x.coupon, 0), sp = groups.reduce((a, x) => a + x.principal, 0);
  $('#cfNote').textContent = (cfMode === 'auto' ? 'Auto: ' : '') + (g === 1 ? 'annual view' : g + '-year periods') + ` · ${groups.length} bar${groups.length > 1 ? 's' : ''} · coupons RM${nf(sc)} + principal RM${nf(sp)} = RM${nf(sc + sp)}`;
}
function chart(ys) {
  // geometry from the design: 1280 x 300 at full width, plot from x 88, baseline 260, top 24, bars 80 wide
  const avail = Math.round($('#chart').clientWidth) || 1280, n = ys.length, L = 88, W = Math.max(avail, L + n * 64), H = 300, B = 260, T = 24, ph = B - T;
  const max = Math.max(...ys.map(y => y.coupon + y.principal)) * 1.1 || 1, step = 10 ** Math.floor(Math.log10(max / 4)), nice = [1, 2, 2.5, 5, 10].map(m => m * step).find(s => max / s <= 5) || step * 10, top = Math.ceil(max / nice) * nice;
  const y = v => B - v / top * ph, gap = (W - L) / n, bw = Math.min(80, gap * .62);
  let s = `<div class="cf-scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Cash flow timeline bar chart: coupon payments and principal repayment by period. Use Tab to move between bars.">`;
  for (let v = 0; v <= top + 1e-9; v += nice) s += `<rect class="gl${v ? '' : ' z'}" x="${L}" y="${y(v)}" width="${W - L}" height="1"/><text class="ax" x="${L - 13}" y="${y(v) + 5}" text-anchor="end">${v >= 1e6 ? nf(v / 1e6, v % 1e6 ? 1 : 0) + 'm' : nf(v, 0)}</text>`;
  ys.forEach((d, i) => { const x = L + gap * i + (gap - bw) / 2, ch = Math.max(d.coupon / top * ph, 2), h2 = d.principal / top * ph, tp = d.principal ? B - ch - 2 - h2 : B - ch, r = Math.min(4, h2);
    s += `<g class="cf-bar" tabindex="0" data-i="${i}" role="img" aria-label="${d.year}: coupon ${rm(d.coupon)}, principal ${rm(d.principal)}, total ${rm(d.coupon + d.principal)}"><rect class="hit" x="${L + gap * i}" y="${T}" width="${gap}" height="${ph}"/><rect class="b1" x="${x}" y="${B - ch}" width="${bw}" height="${ch}"/>`;
    if (d.principal) s += `<path class="b2" d="M${x} ${tp + h2}V${tp + r}q0 ${-r} ${r} ${-r}H${x + bw - r}q${r} 0 ${r} ${r}V${tp + h2}z"/>`;
    s += `<text class="vl" x="${x + bw / 2}" y="${tp - 11}" text-anchor="middle">${nf(d.coupon + d.principal, 0)}</text><text class="xl" x="${x + bw / 2}" y="288" text-anchor="middle">${d.year}</text></g>`; });
  s += `<text class="ax" x="13" y="142" transform="rotate(-90 13 142)" text-anchor="middle">Amount (RM)</text></svg></div><div class="cf-tip" id="cfTip" role="status" hidden></div>`;
  setTimeout(() => wireTip(ys), 0); return s;
}
let cfW = innerWidth; addEventListener('resize', () => { if (cfLast && innerWidth !== cfW) { cfW = innerWidth; drawChart(cfLast); } });
function wireTip(ys) {
  const wrap = $('#chart'), tip = $('#cfTip'); if (!tip) return;
  const show = g => { const d = ys[+g.dataset.i], w = wrap.getBoundingClientRect(), b = g.getBoundingClientRect();
    tip.innerHTML = `<b>Period: ${d.year}</b><span>Coupon Payments: ${rm(d.coupon)}</span><span>Principal Repayment: ${rm(d.principal)}</span><span class="tt">Total Cash Flow: ${rm(d.coupon + d.principal)}</span>`; tip.hidden = false;
    const tw = tip.offsetWidth; tip.style.left = Math.max(4, Math.min(w.width - tw - 4, b.left - w.left + b.width / 2 - tw / 2)) + 'px'; tip.style.top = Math.max(0, b.top - w.top + 8) + 'px'; };
  $$('.cf-bar', wrap).forEach(g => { g.addEventListener('mouseenter', () => show(g)); g.addEventListener('focus', () => show(g)); g.addEventListener('click', () => show(g)); g.addEventListener('mouseleave', () => { tip.hidden = true; }); g.addEventListener('blur', () => { tip.hidden = true; }); });
  wrap.addEventListener('mouseleave', () => { tip.hidden = true; });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const t = $('#cfTip'); if (t) t.hidden = true; } });
$$('#cfSeg button').forEach(b => b.addEventListener('click', () => { cfMode = b.dataset.m; if (cfLast) drawChart(cfLast); else $$('#cfSeg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === cfMode)); }));
// ---------- Total Return Calculator (collapsible) ----------
const trcBtn = $('#trcBtn'), trcBox = $('#trcBox');
trcBtn.onclick = () => { const o = trcBtn.getAttribute('aria-expanded') !== 'true'; trcBtn.setAttribute('aria-expanded', o); trcBox.classList.toggle('open', o); trcBox.querySelector('.inner').toggleAttribute('inert', !o); if (o && !$('#tc').value && $('#cp').value) $('#tc').value = $('#cp').value; if (o) setTimeout(() => $('#tr').focus({preventScroll: true}), 380); };
$('#trcCalc').onclick = () => { const f = +val('tf'), c = numv('tc'), r = numv('tr'), t = numv('tt'), e = {}; if (!(c >= 0)) e.tc = 'Enter a coupon rate.'; if (isNaN(r) || r < 0) e.tr = 'Enter a reinvestment rate (0 or more).'; if (!(t > 0)) e.tt = 'Enter a tenor greater than zero.';
  ['tc', 'tr', 'tt'].forEach(id => { $('#' + id + '-e').textContent = e[id] || ''; $('#' + id).setAttribute('aria-invalid', !!e[id]); }); if (Object.keys(e).length) { trcRes = null; $('#trcOut').hidden = true; return; }
  const x = totalReturn(c / 100, f, r / 100, t); trcRes = {f, c, r, t, ...x}; $('#trcRet').textContent = nf(x.ret) + '%'; $('#trcPrin').textContent = nf(x.withPrincipal) + '%'; $('#trcOut').hidden = false; };
$$('#trcBox input,#trcBox select').forEach(e => e.addEventListener('input', () => { trcRes = null; $('#trcOut').hidden = true; }));
// ---------- reset ----------
$('#reset').onclick = () => { $$('.pg-calc input[type=text],.pg-calc input[type=date],.pg-calc input[type=number]').forEach(i => { i.value = ''; i.removeAttribute('aria-invalid'); delete i.dataset.t; }); $$('.err').forEach(e => e.textContent = ''); sec = null; last = null; trcRes = null; tgt.value = 'ytm'; ytc.value = 'maturity'; $('#fq').value = '2'; $('#tf').value = '2'; $('#sd').value = iso(new Date()); showCard(); mode(); $('#resSec').hidden = true; $('#cfSec').hidden = true; $('#pdf').disabled = true; $('#pdfHint').hidden = false; $('#trcOut').hidden = true; };
// ---------- PDF report ----------
function buildPdf(r) {
  const {Doc, CLR} = PDF, d = new Doc(), X = 50, VX = 235, rgb = CLR;
  d.rect(0, 842 - 78, 595, 78, rgb.navy); d.rect(0, 842 - 82, 595, 4, rgb.cyan); d.text(X, 842 - 38, 'BIX Malaysia', 11, true, rgb.cyan); d.text(X, 842 - 62, 'Calculator Report', 22, true, rgb.white); d.text(595 - 200, 842 - 62, 'Generated ' + fmtD(new Date()), 9, false, rgb.white); d.y = 842 - 108;
  const sect = t => { d.need(40); d.text(X, d.y, t.toUpperCase(), 10, true, rgb.cyan); d.line(X, d.y - 5, 545, d.y - 5, rgb.cyan, 1); d.y -= 22; };
  const kv = (k, v) => { d.need(16); d.text(X, d.y, k, 9.5, false, rgb.mute); d.text(VX, d.y, v, 10, true); d.y -= 15; };
  const i = r.inputs; sect('Security');
  kv('Bond / Sukuk Name', i.sec); kv('Issuer Name', i.issuer); kv('Stock Code', i.stock); kv('Coupon / Profit Rate', nf(i.c * 100, 4) + '%'); kv('Maturity Date', fmtD(i.mat)); d.y -= 6;
  sect('Calculation inputs'); kv('Settlement Date', fmtD(i.settle)); kv('Nominal Value', rm(i.nominal)); kv('Calculate Target', i.target === 'ytm' ? 'Yield to Maturity (%)' : 'Price (RM)'); kv(i.target === 'ytm' ? 'Yield to Maturity (%) (input)' : 'Price (RM, clean per 100) (input)', i.target === 'ytm' ? nf(r.y * 100, 4) : nf(r.clean, 3)); kv('Yield to', i.basis === 'call' ? 'Call Date (' + fmtD(i.call) + ')' : 'Maturity Date'); kv('Annual Frequency', String(i.f)); d.y -= 6;
  sect('Results'); const mx = [['Yield to Maturity', nf(r.y * 100, 4) + '%', rgb.cyan], ['Clean Price (RM)', nf(r.clean, 3), rgb.magenta], ['Total Investment', rm(r.total), rgb.purple]]; d.need(60);
  mx.forEach((m, k) => { const bx = X + k * 166; d.rect(bx, d.y - 44, 156, 50, rgb.light); d.rect(bx, d.y - 44, 4, 50, m[2]); d.text(bx + 12, d.y - 6, m[0], 8.5, false, rgb.mute); d.text(bx + 12, d.y - 30, m[1], 15, true); }); d.y -= 66;
  kv('Previous Date', fmtD(r.prev)); kv('Next Date', fmtD(r.next)); kv('Principal (RM)', nf(r.principal)); kv('Accrued Interest (RM)', nf(r.accrued)); kv('Days Accrued', String(r.days)); kv('Total Proceeds (RM)', nf(r.total)); d.y -= 6;
  sect('Total return analysis'); kv('Total Coupon Received (RM)', nf(r.totalCoupons)); kv('Capital Gain / (Loss) (RM)', sgn(r.gain)); kv('Total Return (RM)', sgn(r.totRet)); kv('Total Return (%)', sgn(r.totPct) + '%'); d.y -= 6;
  sect('Cash flow timeline'); const ys = r.years, CH = 130, top = Math.max(...ys.map(y => y.coupon + y.principal)) * 1.12; d.need(CH + 70); const bx0 = X + 8, aw = 487, gap = aw / ys.length, bw = Math.min(46, gap * .6), base = d.y - CH;
  d.line(X, base, 545, base, rgb.mute, .8); ys.forEach((y, k) => { const x = bx0 + gap * k + (gap - bw) / 2, hc = Math.max(y.coupon / top * CH, 1.5), hp = y.principal / top * CH; d.rect(x, base, bw, hc, rgb.cyan); if (y.principal) d.rect(x, base + hc, bw, hp, rgb.orange); d.text(x - 2, base + hc + hp + 4, nf(y.coupon + y.principal, 0), 7.5, true); d.text(x + bw / 2 - 9, base - 12, String(y.year), 8.5); });
  d.y = base - 26; d.rect(X, d.y - 1, 9, 9, rgb.cyan); d.text(X + 14, d.y, 'Coupon Payment', 8.5); d.rect(X + 110, d.y - 1, 9, 9, rgb.orange); d.text(X + 124, d.y, 'Principal Repayment', 8.5); d.y -= 22;
  d.need(18); d.text(X, d.y, 'Year', 8.5, true, rgb.mute); d.text(150, d.y, 'Coupon (RM)', 8.5, true, rgb.mute); d.text(280, d.y, 'Principal (RM)', 8.5, true, rgb.mute); d.text(420, d.y, 'Total (RM)', 8.5, true, rgb.mute); d.y -= 4; d.line(X, d.y, 545, d.y, rgb.mute); d.y -= 13;
  ys.forEach(y => { d.need(14); d.text(X, d.y, String(y.year), 9.5); d.text(150, d.y, nf(y.coupon), 9.5); d.text(280, d.y, y.principal ? nf(y.principal) : '-', 9.5); d.text(420, d.y, nf(y.coupon + y.principal), 9.5, true); d.y -= 14; }); d.y -= 8;
  if (trcRes) { sect('Total return calculator'); kv('Frequency (per annum)', String(trcRes.f)); kv('Coupon Rate (%)', nf(trcRes.c, 4)); kv('Reinvestment Rate (%)', nf(trcRes.r, 4)); kv('Tenor (Years)', String(trcRes.t)); kv('Total Return (%)', nf(trcRes.ret) + '%'); kv('Return + Principal at Maturity (%)', nf(trcRes.withPrincipal) + '%'); d.y -= 6; }
  d.need(50); d.line(X, d.y, 545, d.y, rgb.light, 1); d.y -= 14; ['Indicative figures calculated from the inputs above using standard ACT/365 bond price/yield formulas. Coupon dates are shown adjusted for weekends only;', 'public holidays are not applied. This report does not constitute investment advice. Source: BIX Malaysia (www.bixmalaysia.com).'].forEach(t => { d.text(X, d.y, t, 7.5, false, rgb.mute); d.y -= 10; });
  return d.build();
}
$('#pdf').onclick = () => { if (!last) return; const a = document.createElement('a'); a.href = URL.createObjectURL(buildPdf(last)); a.download = ('BIX-Calculator-' + last.inputs.sec + '-' + iso(new Date())).replace(/[^\w.-]+/g, '_') + '.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
// ---------- init ----------
$('#sd').value = iso(new Date()); mode(); showCard(); validate();
// values sent from the homepage calculator (?sb=<security id>|name=<typed name>&sd=&nv=&t=ytm|price)
(() => {
  const q = new URLSearchParams(location.search), sb = q.get('sb'), nm = (q.get('name') || '').trim(), sdv = q.get('sd'), nvv = q.get('nv'), t = q.get('t'), s = sb && SECS.find(x => x.id === sb);
  if (s) choose(s); else if (nm) { sec = {name: nm, issuer: '–', stock: '–', type: '–'}; sIn.value = nm; showCard(); }
  if (/^\d{4}-\d{2}-\d{2}$/.test(sdv || '')) $('#sd').value = sdv; if (nvv && +nvv > 0) $('#nv').value = nvv;
  if (t === 'ytm' || t === 'price') { tgt.value = t; mode(); } validate();
  if (s || nm || sdv || nvv || t) setTimeout(() => (nm && !s ? $('#cp') : t === 'price' ? $('#price') : $('#ytm')).focus(), 60);
})();
})();
