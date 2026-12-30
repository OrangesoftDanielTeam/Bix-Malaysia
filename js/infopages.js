/* Security / Facility information pages. Real header data comes from SECFEED; runtime tables from SECFEED.load(). */
(() => {
const F = window.SECFEED, CL = document.body.classList, SEC = CL.contains('pg-sec'), ISS = CL.contains('pg-iss'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const qs = new URLSearchParams(location.search), id = SEC ? (qs.get('SBid') || '14557') : ISS ? (qs.get('issuerID') || '706') : (qs.get('FacilityID') || '246'), rec = (SEC ? F.securities : ISS ? F.issuers : F.facilities)[id];
const liveUrl = SEC ? `${F.live}/security-info-page?SBid=${id}` : ISS ? `${F.live}/issuer-info-page?issuerID=${id}` : `${F.live}/facility-info-page?FacilityID=${id}`;
const ICON = {calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2m4 0h2M8 16h2m4 0h2"/>', dots: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>', share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>', xl: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13l4 5M13 13l-4 5"/>', cmp: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 20h16"/>', dl: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/>'};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2800); };
if (!rec) { $('#info').innerHTML = `<div class="wrap"><div class="glass nf"><h1>${SEC ? 'Security' : ISS ? 'Issuer' : 'Facility'} not found</h1><p>No ${SEC ? 'security' : ISS ? 'issuer' : 'facility'} information is available in this project for ID ${esc(id)}.</p><a class="btn-o" href="${liveUrl}" target="_blank" rel="noopener">Open on the BIX platform</a></div></div>`; return; }
document.title = rec.name + ' | BIX Malaysia';
const money = v => Number(v).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const fieldHtml = ([k, v, x]) => `<div class="fl"><dt>${esc(k)}</dt><dd>${x === 'money' ? money(v) : /^[a-z-]+\.html/.test(x || '') ? `<a href="${esc(x)}">${esc(v)}</a>` : v === '' ? '<span class="nil">–</span>' : esc(v)}</dd></div>`;
// ---------- header ----------
const get = l => { for (const [, fs] of rec.groups || []) { const f = fs.find(x => x[0] === l); if (f) return f[1]; } return ''; };
const dmy = s => { const m = String(s).match(/^(\d{2})[-\/]([\w]{2,3})[-\/](\d{4})$/); if (!m) return null; const mo = isNaN(m[2]) ? 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[2].slice(0, 3)) / 3 : +m[2] - 1; return new Date(+m[3], mo, +m[1]); };
const actions = (calc, cmp) => `<div class="acts">${calc ? `<a class="btn-o" href="${F.live}/investor-tools/BIX-Calculator?strSBID=${id}" target="_blank" rel="noopener"><img src="../assets/figma/info/calculator-18.svg" alt="" width="18" height="18">Calculator</a>` : ''}${cmp ? `<button class="btn-o" type="button" id="cmpBtn"><img class="off" src="../assets/figma/info/chart-line-up.svg" alt="" width="18" height="18"><img class="on" src="../assets/figma/info/chart-line-up-white.svg" alt="" width="18" height="18">Compare Chart</button>` : ''}<div class="more"><button class="btn-i" type="button" id="moreBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="moreMenu" aria-label="More actions"><img src="../assets/figma/info/more.svg" alt="" width="44" height="44"></button><div class="menu" id="moreMenu" role="menu" hidden><button role="menuitem" type="button" id="shareBtn">${ic('share')}<span>Share</span></button><button role="menuitem" type="button" id="exportAll">${ic('xl')}<span>Export to Excel</span></button></div></div></div>`;
if (SEC) {
  const cat = get('Category'), isl = get('Islamic Concept'), badges = [cat && `<span class="bd b-p">${esc(cat)}</span>`, isl && isl !== 'N/A' ? `<span class="bd b-m">Sukuk</span>` : '', get('Instrument Code') && `<span class="bd b-c">${esc(get('Instrument Code'))}</span>`].join('');
  $('#head').innerHTML = `<div class="hmain"><div><div class="bds">${badges}</div><h1>${esc(rec.name)}</h1><p class="iss">Issuer Name: <a href="${esc(rec.issuer.url)}">${esc(rec.issuer.name)}</a></p><p class="sub">${esc(get('Coupon Type'))} · Coupon ${esc(get('Coupon Rate'))}% · Matures ${esc(get('Maturity Date'))}</p></div>${actions(1, 1)}</div>`;
  const mat = dmy(get('Maturity Date')), out = parseFloat(get("Amount Outstanding (RM'mil)")), active = mat && mat > new Date() && out > 0, st = rec.suspended ? 'Suspended' : !mat ? '–' : mat <= new Date() ? 'Matured' : out > 0 ? 'Active' : 'Not outstanding';   // Figma: Active (green), Matured (grey), Suspended (red)
  const K = [['Profit / Coupon Rate', get('Coupon Rate') + '%', get('Coupon Type') + ' · ' + get('Coupon Frequency'), 'cy'], ['Last Traded Yield', get('Last Traded Yield (%)') + '%', 'Traded ' + get('Last Traded Date'), 'or'], ['Residual Tenure', get('Residual Tenure (Years)') + ' yrs', 'Issue tenure ' + get('Issue Tenure (Years)') + ' yrs', 'pu'], ['Credit Rating', get('Ratings'), 'Category: ' + get('Category'), 'ma'], ['Issue Size', 'RM ' + get("Amount Issued (RM'mil)") + ' mil', 'Outstanding RM ' + get("Amount Outstanding (RM'mil)") + ' mil', 'na'], ['Issue Date', get('Issue Date'), 'Issue tenure ' + get('Issue Tenure (Years)') + ' yrs', 'cy'], ['Maturity Date', get('Maturity Date'), 'Day count ' + get('Day Count'), 'pu'], ['Status', st, rec.suspended ? '' : 'Derived from maturity date and amount outstanding', 'li']];
  $('#kpis').innerHTML = K.map(k => `<div class="kpi k-${k[3]}"><span class="kl">${k[0]}</span><b class="kv${k[0] === 'Status' ? ' st' : ''}" ${k[0] === 'Status' ? `data-s="${rec.suspended ? 's' : active ? 'a' : 'n'}"` : ''}>${esc(k[1])}</b>${k[2] ? `<span class="ks">${esc(k[2])}</span>` : ''}</div>`).join('');
  const G = Object.fromEntries(rec.groups), card = (t, cls) => `<section class="gc ${cls}"><h3>${t}</h3><dl>${G[t].map(fieldHtml).join('')}</dl></section>`;
  $('#bsi-cards').innerHTML = `<div class="cg"><div class="stack">${card('Security Information', 'cols3')}${card('Coupon Payment Details', '')}</div><div class="stack">${['Latest Trading', 'Ratings', 'Issuance', 'Additional Info'].map(t => card(t, '')).join('')}</div></div>`;
  $('#redf').innerHTML = `<dl class="gc rf">${rec.redemption.map(fieldHtml).join('')}</dl>`;
} else if (ISS) {
  $('#head').innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> &gt; Issuer Info Page</nav><div class="hmain"><div><h1>${esc(rec.name)}</h1><div class="bds"><span class="bd b-c">Issuer Short Name: ${esc(rec.short)}</span><span class="bd b-p">Registration Number: ${esc(rec.reg)}</span></div></div>${actions(0, 0)}</div>`;
} else {
  $('#head').innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> &gt; Facility Info Page</nav><div class="hmain"><div><h1>${esc(rec.name)}</h1><p class="iss">Issuer Name: <a href="${esc(rec.issuer.url)}">${esc(rec.issuer.name)}</a></p><div class="bds"><span class="bd b-c">Facility Code ${esc(rec.general[0][1])}</span><span class="bd b-p">Facility Number ${esc(rec.general[1][1])}</span></div></div>${actions(0, 0)}</div>`;
  $('#gen').innerHTML = `<section class="gc"><h3>General Information</h3><dl>${rec.general.map(fieldHtml).join('')}</dl></section>`; $('#fin').innerHTML = `<section class="gc"><h3>Facility Information</h3><dl>${rec.info.map(fieldHtml).join('')}</dl></section>`;
}
// ---------- tables with independent pagination ----------
const TABLES = {
 docs: {title: 'Related Documents and Financials', cols: [['seq', 'Seq'], ['type', 'Document Type'], ['name', 'Document Name']], dl: 1, w: ['88px', '280px', '', '172px']},
 rating: {title: 'Rating Movements', cols: [['agency', 'Rating Agency'], ['date', 'Effective Date'], ['tenure', 'Rating Tenure'], ['rating', 'Rating'], ['action', 'Rating Action'], ['outlook', 'Rating Outlook'], ['watch', 'Rating Watch']]},
 pay: {title: 'Payment Schedules', cols: [['seq', 'Seq'], ['start', 'Start Date'], ['end', 'End Date'], ['pay', 'Payment Date'], ['ex', 'Ex-Date'], ['rate', 'Coupon Rate (%)', 1], ['adj', 'Adjustment Date', 1]], w: ['88px', '', '', '', '', '150px', '186px']},
 call: {title: 'Call Schedule', cols: [['start', 'Start Date'], ['end', 'End Date'], ['price', 'Call Price', 1]]},
 lock: {title: 'Lockout Period', cols: [['start', 'Start Date'], ['end', 'End Date']]},
 trade: {title: 'Trading Activities', cols: [['date', 'Trade Date'], ['time', 'Input Time'], ['amt', "Amount (RM'mil)", 1], ['price', 'Price (RM)', 1], ['yield', 'Yield (%)', 1], ['value', 'Value Date', 1]]},
 ann: {title: 'Announcements', cols: [['date', 'Announce Date'], ['cat', 'Category'], ['title', 'Announcement Title']]},
 active: {title: 'List of Active Bond + Sukuk', cols: [['name', 'Bond/Sukuk Name'], ['rating', 'Rating'], ['cat', 'Category'], ['date', 'Last Traded Date'], ['yield', 'Last Traded Yield (%)', 1], ['price', 'Last Traded Price (RM)', 1], ['amt', "Last Traded Amount (RM 'mil)", 1], ['os', "O/S Amount (RM'mil)", 1], ['tenure', 'Residual Tenure (Years)', 1]]}
};
const PER = 10, D = {}, mounted = {}, DLI = '<img src="../assets/figma/ui/download-link.svg" alt="" width="16" height="16">';
const SUM = {rating: ['rating action', () => 'Newest first'], trade: ['trade', (a, b, n) => 'Newest first' + (n > 1 ? ` · showing ${a}–${b}` : '')], pay: ['coupon payment', () => SEC ? [get('Coupon Type').replace('Rate', 'rate'), get('Coupon Frequency'), get('Coupon Rate') + '%'].join(' · ') : '']};
function cell(key, c, r) {
  const v = r[c[0]]; if (key === 'ann' && c[0] === 'title') return r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v); if (key === 'docs' && c[0] === 'name') return `<span class="dn"><span class="fi"><img src="../assets/figma/ui/file-pdf.svg" alt="" width="20" height="20"></span>${esc(v)}</span>`;
  if (key === 'active' && c[0] === 'name') return r.sbid ? `<a class="nm" href="security-info.html?SBid=${esc(r.sbid)}">${esc(v)}</a>` : esc(v);
  if (c[0] === 'rating' && (key === 'active' || key === 'rating')) return `<span class="rb">${esc(v)}</span>`; return esc(v);
}
function mount(el, key) {
  const C = TABLES[key], st = {page: 1}, ncol = C.cols.length + (C.dl ? 1 : 0);
  const w = C.w || C.cols.map((c, i) => i ? '' : (p => ((100 - p) / ncol + p).toFixed(3) + '%')(ncol < 4 ? 2.469 : 1.22)); if (ncol < 4) el.style.setProperty('--mw', '0');
  el.innerHTML = `<div class="tw"><table><colgroup>${w.map(x => `<col${x ? ` style="width:${x}"` : ''}>`).join('')}</colgroup><thead><tr>${C.cols.map(c => `<th scope="col" class="${c[2] ? 'num' : ''}">${c[1]}</th>`).join('')}${C.dl ? '<th scope="col" class="dlc">Download</th>' : ''}</tr></thead><tbody></tbody></table></div><div class="tfoot"><span class="rg" aria-live="polite"></span><nav class="pgx" aria-label="${C.title} pagination"></nav></div>`;
  const tb = $('tbody', el), rg = $('.rg', el), pg = $('.pgx', el);
  const draw = () => {
    const rows = D[key] || [], n = Math.max(1, Math.ceil(rows.length / PER)); st.page = Math.min(st.page, n); const a = (st.page - 1) * PER;
    tb.innerHTML = rows.length ? rows.slice(a, a + PER).map(r => `<tr>${C.cols.map(c => `<td class="${c[2] ? 'num' : ''}">${cell(key, c, r)}</td>`).join('')}${C.dl ? `<td class="dlc">${r.url ? `<a class="dlb" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Download ${esc(r.name)}">${DLI}Download</a>` : `<button class="dlb" type="button" data-nofile aria-label="Download ${esc(r.name)}">${DLI}Download</button>`}</td>` : ''}</tr>`).join('') : `<tr><td colspan="${ncol}"><div class="none"><span>No records to display</span><a href="${liveUrl}" target="_blank" rel="noopener">View on the BIX platform</a></div></td></tr>`;
    rg.textContent = `Page ${st.page} of ${n}`; $('.tfoot', el).hidden = n < 2; $$('[data-nofile]', tb).forEach(b => b.onclick = () => toast('Sample document: no file attached'));
    const S = SUM[key], tc = $('#tc-' + key), ts = $('#ts-' + key); if (S && tc) { tc.textContent = `${rows.length} ${rows.length === 1 ? S[0] : S[0] + 's'}`; ts.textContent = S[1](a + 1, Math.min(a + PER, rows.length), n); }
    const near = n <= 7 ? Array.from({length: n}, (_, i) => i + 1) : [...new Set([1, n, st.page - 1, st.page, st.page + 1].filter(p => p >= 1 && p <= n))].sort((x, y) => x - y); let last = 0, h = '';
    near.forEach(p => { if (p - last > 1) h += '<span class="gap">…</span>'; h += `<button type="button" data-p="${p}" ${p === st.page ? 'aria-current="page"' : ''} aria-label="Page ${p}">${p}</button>`; last = p; });
    pg.innerHTML = n < 2 ? '' : `<button type="button" data-p="${st.page - 1}" ${st.page < 2 ? 'disabled' : ''} aria-label="Previous page">Previous</button>${h}<button type="button" data-p="${st.page + 1}" ${st.page >= n ? 'disabled' : ''} aria-label="Next page">Next</button>`;
    $$('button', pg).forEach(b => b.onclick = () => { st.page = +b.dataset.p; draw(); });
  };
  const skel = () => { tb.innerHTML = Array.from({length: 4}, () => `<tr>${Array.from({length: ncol}, () => '<td><div class="sk"></div></td>').join('')}</tr>`).join(''); };
  mounted[key] = {draw, skel, state: st}; skel();
}
$$('[data-table]').forEach(el => mount(el, el.dataset.table));
// ---------- export ----------
const xrows = key => { const C = TABLES[key]; return {name: C.title.replace(/ and /g, ' & '), header: true, num: C.cols.map((c, i) => c[2] ? i : -1).filter(i => i >= 0), rows: [C.cols.map(c => c[1]), ...(D[key] || []).map(r => C.cols.map(c => r[c[0]] ?? ''))]}; };
const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const fname = s => s.replace(/[^\w.-]+/g, '_');
function exportAll() {
  const S = [];
  if (SEC) { const rows = [['Section', 'Field', 'Value']]; rec.groups.forEach(([g, fs]) => fs.forEach(f => rows.push([g, f[0], f[1]]))); rec.redemption.forEach(f => rows.push(['Redemption', f[0], f[1]])); S.push({name: 'Bond+Sukuk Information', header: true, rows}); ['docs', 'rating', 'pay', 'call', 'lock', 'trade'].forEach(k => S.push(xrows(k))); }
  else if (ISS) { S.push({name: 'Issuer Information', header: true, rows: [['Field', 'Value'], ['Issuer Name', rec.name], ['Issuer Short Name', rec.short], ['Registration Number', rec.reg]]}); ['active', 'ann', 'docs'].forEach(k => S.push(xrows(k))); }
  else { S.push({name: 'General + Facility Info', header: true, rows: [['Section', 'Field', 'Value'], ...rec.general.map(f => ['General Information', f[0], f[1]]), ...rec.info.map(f => ['Facility Information', f[0], f[1]])]}); ['rating', 'docs', 'active'].forEach(k => S.push(xrows(k))); }
  dl(XLSX.build(S), fname(rec.name) + '.xlsx'); toast('Exported to Excel');
}
$$('[data-export]').forEach(b => b.onclick = () => { const k = b.dataset.export; dl(XLSX.build([xrows(k)]), fname(rec.name + ' ' + TABLES[k].title) + '.xlsx'); toast('Exported to Excel'); });
// ---------- more menu + share ----------
const mb = $('#moreBtn'), mm = $('#moreMenu'), closeM = () => { mm.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
mb.onclick = e => { e.stopPropagation(); const o = mm.hidden; mm.hidden = !o; mb.setAttribute('aria-expanded', o); if (o) $('button', mm).focus(); };
mm.addEventListener('keydown', e => { const b = $$('button', mm), i = b.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); b[(i + 1) % b.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); b[(i - 1 + b.length) % b.length].focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.more')) closeM(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mm.hidden) { closeM(); mb.focus(); } });
$('#exportAll').onclick = () => { closeM(); exportAll(); };
$('#shareBtn').onclick = async () => {
  closeM(); const d = {title: rec.name + ' | BIX Malaysia', text: rec.name, url: location.href};
  if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(d.url); } catch (e) { const t = document.createElement('textarea'); t.value = d.url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (_) {} t.remove(); }
  toast('Link copied to clipboard');
};
// ---------- tab navigation: only the selected tab's content is displayed ----------
const tabs = $$('.inav a'), panels = tabs.map(a => $(a.getAttribute('href'))), tl = $('.inav-in');
tl.setAttribute('role', 'tablist');
tabs.forEach((a, i) => { a.setAttribute('role', 'tab'); a.id = 'tab-' + panels[i].id; a.setAttribute('aria-controls', panels[i].id); panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', a.id); });
function showTab(id, focus, user) {
  let i = panels.findIndex(p => p.id === id); if (i < 0) i = 0;
  tabs.forEach((a, k) => { const on = k === i; a.setAttribute('aria-selected', on); a.tabIndex = on ? 0 : -1; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); panels[k].hidden = !on; });
  const a = tabs[i]; if (tl.scrollWidth > tl.clientWidth) tl.scrollTo({left: a.offsetLeft - tl.clientWidth / 2 + a.offsetWidth / 2}); if (focus) a.focus();
  if (user) { try { history.replaceState(null, '', location.pathname + location.search + '#' + panels[i].id); } catch (e) {} }   // only on a real click: writing the hash at load makes the browser scroll to the panel
}
tabs.forEach((a, i) => { a.addEventListener('click', e => { e.preventDefault(); showTab(panels[i].id, false, true); }); a.addEventListener('keydown', e => { const n = tabs.length, k = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (k) { e.preventDefault(); showTab(panels[(i + k + n) % n].id, true, true); } else if (e.key === 'Home') { e.preventDefault(); showTab(panels[0].id, true, true); } else if (e.key === 'End') { e.preventDefault(); showTab(panels[n - 1].id, true, true); } }); });
addEventListener('hashchange', () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1));
// The security chart and Compare Chart live in js/sec-compare.js (data: js/compare-data.js).
if (SEC) window.BIXINFO = {showTab, toast, esc, liveUrl, rec, id, get};
// ---------- load runtime data ----------
Promise.resolve(F.load(SEC ? 'security' : 'facility', id)).then(d => { Object.assign(D, d); }).catch(() => {}).finally(() => { Object.keys(mounted).forEach(k => mounted[k].draw()); });
})();
