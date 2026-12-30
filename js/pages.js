/* Page behaviours: reports, issuances, events, FAQ, contact, related sites */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], CL = document.body.classList;
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const F = window.BIXFEED || {}, LIVE = 'https://www.bixmalaysia.com';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const live = (m, u) => `<div class="none">${m} <a href="${u}" target="_blank" rel="noopener">Open on the BIX platform →</a></div>`;
const opts = a => a.map(o => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('');
function pager(el, page, pages, go) {
  el.innerHTML = pages < 2 ? '' : `<button data-p="${page - 1}" ${page < 2 ? 'disabled' : ''} aria-label="Previous">‹</button>` + Array.from({length: pages}, (_, i) => `<button data-p="${i + 1}" ${i + 1 === page ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('') + `<button data-p="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="Next">›</button>`;
  $$('button', el).forEach(b => b.onclick = () => go(+b.dataset.p));
}
/* ---- Reports (Research / MARC / RAM) ---- */
function reports(key, o) {
  const rows = (F[key] || []).slice(), root = $('#rep'), PER = 10;
  const uniq = f => [...new Set(rows.map(r => r[f]).filter(Boolean))].sort().map(v => [v, v]);
  const yrs = [...new Set(rows.map(r => r.d.slice(0, 4)))].sort().reverse().map(v => [v, v]);
  const sel = (id, l, op) => `<label class="fl"><span>${l}</span><select id="f-${id}"><option value="">All</option>${opts(op)}</select></label>`;
  const filters = {c: sel('c', o.typeLabel, uniq('c')), pub: o.pub ? sel('pub', 'Publisher', uniq('pub')) : '', m: sel('m', 'Month', MON.map((m, i) => [String(i + 1).padStart(2, '0'), m])), y: sel('y', 'Year', yrs)};
  root.innerHTML = `<div class="fbar glass"><label class="fl grow"><span>Search</span><input id="f-q" type="search" placeholder="Search report name…"></label>${o.noType ? '' : filters.c}${filters.pub}${filters.m}${filters.y}<label class="fl"><span>Sort</span><select id="f-s"><option value="new">Latest First</option><option value="old">Older First</option></select></label></div>
  <p class="count" id="cnt" aria-live="polite"></p><div class="table-wrap"><table class="stack"><thead><tr><th>Report Name</th>${o.date ? '<th>Date (Month)</th>' : ''}<th class="dl">Download</th></tr></thead><tbody id="tb"></tbody></table></div><nav class="pager" id="pg" aria-label="Pagination"></nav>`;
  let page = 1;
  const draw = () => {
    const v = id => { const e = $('#f-' + id); return e ? e.value : ''; }, q = v('q').toLowerCase();
    const r = rows.filter(x => (!q || x.n.toLowerCase().includes(q)) && (!v('c') || x.c === v('c')) && (!v('pub') || x.pub === v('pub')) && (!v('m') || x.d.slice(5, 7) === v('m')) && (!v('y') || x.d.slice(0, 4) === v('y')))
      .sort((a, b) => v('s') === 'old' ? a.d.localeCompare(b.d) : b.d.localeCompare(a.d));
    const pages = Math.max(1, Math.ceil(r.length / PER)); page = Math.min(page, pages);
    $('#cnt').textContent = `${r.length} report${r.length === 1 ? '' : 's'}`;
    $('#tb').innerHTML = r.length ? r.slice((page - 1) * PER, page * PER).map(x => `<tr><td data-label="Report Name">${esc(x.n)}</td>${o.date ? `<td data-label="Date (Month)">${MON[+x.d.slice(5, 7) - 1]} ${x.d.slice(0, 4)}</td>` : ''}<td class="dl" data-label="Download">${x.u ? `<a class="btn btn-primary btn-sm" href="${x.u}" target="_blank" rel="noopener">↓ Download</a>` : '<span class="muted">Not available</span>'}</td></tr>`).join('') : `<tr><td colspan="${o.date ? 3 : 2}">${rows.length ? '<div class="none">No reports match your filters.</div>' : live('Report records for this page are served by the BIX platform.', o.live)}</td></tr>`;
    pager($('#pg'), page, pages, p => { page = p; draw(); });
  };
  $$('#rep input,#rep select').forEach(e => e.addEventListener('input', () => { page = 1; draw(); })); draw();
}
if (CL.contains('pg-research')) reports('research', {typeLabel: 'Category', noType: 1, pub: 1, date: 1, live: LIVE + '/market-insights/research-doc'});
if (CL.contains('pg-marc')) reports('marc', {typeLabel: 'Report Type', live: LIVE + '/market-insights/marc-reports'});
if (CL.contains('pg-ram')) reports('ram', {typeLabel: 'Report Type', live: LIVE + '/market-insights/ram-reports'});
/* ---- Issuances ---- */
if (CL.contains('pg-issuances')) {
  const K = ['n', 'i', 'r', 'c', 'd', 't', 'cr', 'sz', 'os'], H = ['Bond/Sukuk Name', 'Issuer', 'Rating', 'Category', 'Issue Date', 'Issue Tenure (Years)', 'Coupon Rate (%)', "Issue Size (RM'mil)", "O/S Amount (RM'mil)"];
  const S = {tab: 'new', per: 20, page: 1}, tabs = $$('[role=tab]'), src = {new: 'newIssuances', upcoming: 'upcomingIssuances'}, url = {new: '/news-announcements/new-issuances', upcoming: '/news-announcements/upcoming-issuances'};
  $('#ih').innerHTML = `<tr>${H.map((h, i) => `<th class="${i > 4 ? 'num' : ''}">${h}</th>`).join('')}</tr>`;
  const draw = () => {
    const r = F[src[S.tab]] || [], pages = Math.max(1, Math.ceil(r.length / S.per)); S.page = Math.min(S.page, pages);
    $('#icnt').textContent = r.length ? `Showing ${(S.page - 1) * S.per + 1}–${Math.min(S.page * S.per, r.length)} of ${r.length}` : '';
    $('#ib').innerHTML = r.length ? r.slice((S.page - 1) * S.per, S.page * S.per).map(x => `<tr>${K.map((k, i) => `<td class="${i > 4 ? 'num' : ''}" data-label="${H[i]}">${esc(x[k] ?? '')}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="9">${live('Issuance records are served by the BIX platform.', LIVE + url[S.tab])}</td></tr>`;
    $('#inote').hidden = S.tab !== 'new'; pager($('#ipg'), S.page, pages, p => { S.page = p; draw(); });
  };
  const pick = t => { S.tab = t; S.page = 1; tabs.forEach(b => { const on = b.dataset.k === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); draw(); };
  tabs.forEach(b => b.addEventListener('click', () => { pick(b.dataset.k); history.replaceState(null, '', '#' + b.dataset.k); }));
  $('#per').addEventListener('change', e => { S.per = +e.target.value; S.page = 1; draw(); });
  const fromHash = () => pick(location.hash === '#upcoming' ? 'upcoming' : 'new'); addEventListener('hashchange', fromHash); fromHash();
}
/* ---- Events ---- */
if (CL.contains('pg-events')) {
  const ev = F.events, ys = [...new Set(ev.map(e => e.y))].sort().reverse(), S = {y: ys.includes('2026') ? '2026' : ys[0], t: 'all'};
  $('#ey').innerHTML = ys.map(y => `<option>${y}</option>`).join(''); $('#ey').value = S.y;
  const draw = () => {
    const q = $('#eq').value.toLowerCase(), r = ev.filter(e => e.y === S.y && (S.t === 'all' || (S.t === 'hol') === e.h) && (!q || (e.e + e.o).toLowerCase().includes(q)));
    $('#ecnt').textContent = `${r.length} item${r.length === 1 ? '' : 's'} in ${S.y}`;
    $('#eb').innerHTML = r.length ? r.map(e => `<tr class="${e.h ? 'hol' : ''}"><td data-label="Date" class="nw">${esc(e.d)}</td><td data-label="Event">${e.u && !e.h ? `<a href="${e.u}" target="_blank" rel="noopener">${esc(e.e)}</a>` : esc(e.h ? e.e.replace(/\s*HOLIDAY$/, '') : e.e)}${e.h ? ' <span class="badge">Holiday</span>' : ''}</td><td data-label="Organiser">${e.h ? '–' : e.u ? `<a href="${e.u}" target="_blank" rel="noopener">${esc(e.o)} ↗</a>` : esc(e.o)}</td></tr>`).join('') : '<tr><td colspan="3"><div class="none">No events found.</div></td></tr>';
  };
  $('#ey').onchange = e => { S.y = e.target.value; draw(); }; $('#eq').oninput = draw;
  $$('[data-t]').forEach(b => b.onclick = () => { S.t = b.dataset.t; $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }); draw();
}
/* ---- Eligible distributors (retail) ---- */
if (CL.contains('pg-eligible')) { const r = F.retailDistributors || []; $('#retail').innerHTML = r.length ? '<div class="grid g3">' + r.map(d => `<a class="card accent" href="${d.u}" target="_blank" rel="noopener"><h3>${esc(d.n)}</h3><p>${esc(d.desc || '')}</p><span class="go">Visit →</span></a>`).join('') + '</div>' : live('The retail bond distributor list is maintained on the BIX platform.', LIVE + '/news-announcements/eligible-distributor'); }
/* ---- FAQ ---- */
if (CL.contains('pg-faq')) {
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, L = LIVE + '/Learning-Center/', T = LIVE + '/Investor-Tools/';
  const Q = [
   ['General', 'What types of bond and sukuk information are available on the BIX?', 'All Ringgit Government and corporate bonds and sukuk issued in Malaysia are available. These comprise short and long-term issues.'],
   ['General', 'How often are the information on bonds and sukuk on the BIX updated?', 'Information such as traded prices, primary market information, credit rating announcements and new issuer documentation are updated daily. As for the educational content, we aim to provide new articles monthly and will endeavor to upload new videos at regular intervals.'],
   ['General', 'What are BIX tools?', `The BIX tools comprise of the ${A(T + 'BIX-Search', 'BIX Search')} and the ${A(T + 'BIX-Calculator', 'BIX Calculator')}. The BIX Search enables you to undertake a comprehensive search of Malaysian Ringgit bond or sukuk issues. The BIX Calculator assists you in calculating the price and yield of a bond or sukuk.`],
   ['General', 'I do not know much about bonds and sukuk. How can I find out more?', `Please visit our Learning Center. A variety of educational content can be found here such as ${A(L + 'Articles-Tutorials', 'articles')}, ${A(L + 'Video-Gallery', 'videos')} and a ${A('glossary.html', 'glossary')}.`],
   ['General', 'I am new to the bond market and unsure of certain bond and sukuk terminology. How can I find out more?', `There are tool tips within the pages of the platform and also a ${A('glossary.html', 'glossary')}. If you would like to know more or need any clarification, please do get in touch with us via the <a href="contact.html">CONTACT US</a> page and we will be happy to assist.`],
   ['General', 'Does BIX provide any investment advice on bond and sukuk?', `The BIX does not offer any financial advice. Please have a look at the ${A(LIVE + '/Disclaimer', 'Disclaimer')} for more information.`],
   ['Bond Basics', 'What is “clean price” and “dirty price” of a bond?', 'The “clean price” is the price of a bond that excludes any accrued interest since issue or the most recent coupon payment. The “dirty price” is the price of a bond including the accrued interest.'],
   ['Risks', 'What are the risks involved in bond/sukuk investments?', 'Investors need to be aware of some potential risks to investing in bonds and they are namely: Interest rate risk, Credit risk and Market risk.'],
   ['Risks', 'What is the interest rate risk of a bond?', 'Interest rate risk is the risk that changes in interest rates may reduce the market value of a bond you hold.'],
   ['Risks', 'What is the credit risk of a bond?', 'Credit risk refers to the risk that a bond issuer may fail to make all interest and principal payments in full and on schedule which is a critical concern for investors.'],
   ['Risks', 'What is the market risk of a bond?', 'Market risk is also called systematic risk where the overall market or asset class will change in value according to economic conditions or other factors that may override any characteristics specific to a bond.'],
   ['Credit Ratings', 'What does a corporate bond credit rating mean?', 'Credit ratings are not buy or sell recommendations, nor are they substitutes for independent investment analysis. Instead, ratings are an opinion about the capacity and willingness of a borrower to meet its financial obligations in full and on time.'],
   ['Credit Ratings', 'How does a change in credit rating impact the bond investment?', 'A rating downgrade of a bond leads to rise in yield payable on the bond and that leads to fall in price. However, a word of caution, changes in global interest rates, domestic liquidity, monetary policy actions, fiscal situations of a country among other factors also impact interest rates.']];
  const cats = ['All', ...new Set(Q.map(x => x[0]))]; let cat = 'All';
  $('#fchips').innerHTML = cats.map(c => `<button class="chipbtn" aria-pressed="${c === 'All'}" data-c="${c}">${c}</button>`).join('');
  const draw = () => {
    const q = $('#fq').value.toLowerCase(), r = Q.filter(x => (cat === 'All' || x[0] === cat) && (!q || (x[1] + x[2].replace(/<[^>]+>/g, '')).toLowerCase().includes(q)));
    $('#fcnt').textContent = `${r.length} question${r.length === 1 ? '' : 's'}`;
    $('#faql').innerHTML = r.length ? r.map((x, i) => `<div class="acc"><h3><button class="acc-b" aria-expanded="false" aria-controls="a${i}" id="b${i}"><span class="acc-c">${x[0]}</span><span class="acc-q">${x[1]}</span><span class="acc-i" aria-hidden="true"></span></button></h3><div class="acc-p" id="a${i}" role="region" aria-labelledby="b${i}" hidden><p>${x[2]}</p></div></div>`).join('') : '<div class="none">No matching questions. Try another keyword or <a href="contact.html">contact us</a>.</div>';
    $$('.acc-b').forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); $('#' + b.getAttribute('aria-controls')).hidden = !o; });
  };
  $('#fq').oninput = draw; $('#fchips').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; $$('#fchips button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  $('#fall').onclick = e => { const open = e.target.dataset.o !== '1'; e.target.dataset.o = open ? '1' : '0'; e.target.textContent = open ? 'Collapse all' : 'Expand all'; $$('.acc-b').forEach(b => { b.setAttribute('aria-expanded', open); $('#' + b.getAttribute('aria-controls')).hidden = !open; }); }; draw();
}
/* ---- Contact form (front-end validation; submission needs the BIX backend) ---- */
if (CL.contains('pg-contact')) {
  const f = $('#cf'), ok = $('#cok');
  f.addEventListener('submit', e => {
    e.preventDefault(); let bad = 0;
    $$('[data-req]', f).forEach(i => { const v = i.value.trim(), e2 = i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), err = !v || e2; i.setAttribute('aria-invalid', err); $('#' + i.id + '-e').textContent = err ? (i.type === 'email' ? 'Please enter a valid email address.' : 'This field is required.') : ''; if (err) bad++; });
    if (!bad) { f.hidden = true; ok.hidden = false; ok.focus(); }
  });
}
/* ---- Related sites ---- */
$$('[data-related]').forEach(el => {
  const cols = ['#00C1D5', '#7A4183', '#AC145A', '#7DB800', '#F68D2E', '#253747'];
  el.innerHTML = BIX.related.map((r, i) => `<a class="rs" style="--c:${cols[i % 6]}" href="${r[1]}" target="_blank" rel="noopener"><span class="rs-i">${r[0].replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}</span><span class="rs-t"><strong>${r[0]}</strong><small>${new URL(r[1]).hostname.replace('www.', '')}</small></span><span class="rs-a" aria-hidden="true">↗</span></a>`).join('');
});
})();
