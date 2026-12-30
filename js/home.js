/* Homepage rendering from window.BIX (replace with CMS/API output) */
const $ = (s, r = document) => r.querySelector(s);
const tbl = (cols, rows) => `<div class="mt"><table><colgroup>${cols.map(c => `<col${c[1] ? ` style="width:${c[1]}"` : ''}>`).join('')}</colgroup><thead><tr>${cols.map(c => `<th scope="col"${c[2] ? ' class="mid"' : ''}>${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td${cols[i][2] ? ' class="mid"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// main search
$('#main-search').addEventListener('submit', e => { e.preventDefault(); location.href = 'pages/bix-search.html?q=' + encodeURIComponent($('#ms-in').value.trim()); });
// carousel
(() => {
  const c = $('#carousel'), s = $('.slides', c), n = BIX.banners.length; let i = 0, t;
  s.innerHTML = BIX.banners.map((b, k) => `<a class="cr-s" style="background-image:linear-gradient(#0009,#0009),url(${b.img || 'assets/figma/carousel.jpg'})" href="${b.u}" target="_blank" rel="noopener" aria-label="Slide ${k + 1} of ${n}: ${b.t}"><div><h2>${b.t}</h2><p>${b.s}</p></div><span class="bt bt-white">Learn more ${fig('arrow-right-ink.svg')}</span></a>`).join('');
  const dots = $('.dots-nav', c); dots.innerHTML = BIX.banners.map((_, k) => `<button aria-label="Go to slide ${k + 1}"></button>`).join('');
  const go = k => { i = (k + n) % n; s.style.transform = `translateX(-${i * 100}%)`; [...dots.children].forEach((d, j) => d.setAttribute('aria-current', j === i)); [...s.children].forEach((x, j) => x.tabIndex = j === i ? 0 : -1); };
  const play = () => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) t = setInterval(() => go(i + 1), 6000); }, stop = () => clearInterval(t);
  $('.prev', c).onclick = () => go(i - 1); $('.next', c).onclick = () => go(i + 1);
  [...dots.children].forEach((d, k) => d.onclick = () => go(k));
  c.addEventListener('mouseenter', stop); c.addEventListener('mouseleave', play); c.addEventListener('focusin', stop); c.addEventListener('focusout', play);
  c.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  go(1); play();   // the design opens on the second slide
})();
(() => { const m = BIX.market, el = $('#indicators'); $('#mkSrc').textContent = 'Source: BIX Quarterly Report ' + m.report.label + ' · ' + m.asOf;
  const row = (c, b, ic, t, v, e) => `<div class="mk-i${e ? ' t3' : ''}" style="--c:${c};--b:${b}"><span class="tile">${fig(ic)}</span><span><small>${t}</small><b>${v}</b>${e ? `<em>${e}</em>` : ''}</span></div>`;
  el.innerHTML = row('var(--cyan)', 'var(--cyan-50)', 'tile-coins.svg', 'Total Outstanding Bonds &amp; Sukuk', m.outstanding)
    + row('var(--orange)', 'var(--orange-50)', 'tile-percent.svg', 'Overnight Policy Rate (OPR)', m.opr, m.oprNote)
    + row('var(--purple)', 'var(--purple-50)', 'tile-trend.svg', 'Market Growth (MoM)', m.mom || '—', m.mom ? 'Month-on-month change' : m.momNote)
    + `<a class="mk-i" style="--c:var(--magenta);--b:var(--magenta-50)" href="${m.report.url}" target="_blank" rel="noopener"><span class="tile">${fig('tile-report.svg')}</span><span><small>Latest Quarterly Bond Market Report</small><b>${m.report.label}</b><em>Explore the latest Malaysian bond market report</em></span>${fig('arrow-right-magenta.svg')}</a>`; })();
const cIssue = [['Bond/Sukuk Name', '47.23%'], ['Issue Date', '17.59%'], ['Tenure (Years)', '', 1], ['Rate (%)', '14.66%']], cTop = [['Bond/Sukuk Name', '42.51%'], ["Last Traded Amount (RM'mil)", '', 1], ['Yield (%)', '15.96%']];
$('#p-new').innerHTML = tbl(cIssue, BIX.issuance.new); $('#p-up').innerHTML = tbl(cIssue, BIX.issuance.up);
$('#p-corp').innerHTML = tbl(cTop, BIX.top.corp); $('#p-gov').innerHTML = tbl(cTop, BIX.top.gov);
$('#anns').innerHTML = BIX.announcements.map(a => `<li><a href="https://www.bixmalaysia.com/news-announcements/announcement-details?id=${a[1]}" target="_blank" rel="noopener"><time datetime="${a[3]}">${fmtDate(a[3])}</time><span>${a[0]}</span>${fig('arrow-up-right.svg')}</a></li>`).join('');
// date fields: grey dd/mm/yyyy until a date is chosen
document.querySelectorAll('.fd input[type=date]').forEach(i => { const f = () => i.classList.toggle('empty', !i.value); i.addEventListener('input', f); f(); });
// BIX Search form: only filled-in filters go into the search page URL
$('#hsearch').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, a = $('#hs-from'), b = $('#hs-to'), bad = !!(a.value && b.value && a.value > b.value);
  $('#hs-ew').hidden = !bad; $('#hs-e').textContent = bad ? 'Last traded from cannot be after last traded to.' : ''; [a, b].forEach(x => x.setAttribute('aria-invalid', bad)); if (bad) { a.focus(); return; }
  const p = new URLSearchParams(); new FormData(f).forEach((v, k) => { if (v.trim()) p.set(k, v.trim()); }); location.href = f.getAttribute('action') + '?' + p;
});
// ---- Related Sites: sets of six logos; a new set every 4s, looping; pauses on hover, keyboard focus and reduced motion ----
(() => {
  const root = $('#rel'), tr = $('.rl-tr', root), L = BIX.related, sets = []; for (let i = 0; i < L.length; i += 6) sets.push(L.slice(i, i + 6));
  // MyBursa is drawn from twelve separate shapes in the design: [asset, top, right, bottom, left] in %
  const MB = [[1445, 19.17, 84.88, 18.23, 3.95], [1449, 2.83, 81.52, 51.31, 4.14], [1453, 51.32, 85.03, 2.83, .63], [1457, 55.98, 92.5, 28.76, 4.83], [1461, 23.09, 85.44, 42.97, 7.86], [1465, 19.63, 86.93, 44.03, 7.3], [1469, 57.03, 91.92, 26.54, 6.03], [1473, 52.97, 92.07, 39.32, 7.42], [1477, 67.11, 89.45, 18.67, 4.05], [1481, 19.17, 84.88, 18.23, 3.95], [1485, 53.66, 52.88, 27.79, 17.04], [1505, 53.66, .63, 27.8, 49.74]];
  const art = r => r[2] === 'mybursa' ? MB.map(m => `<img src="assets/figma/mybursa-${m[0]}.svg" alt="" style="top:${m[1]}%;left:${m[4]}%;width:${100 - m[2] - m[4]}%;height:${100 - m[1] - m[3]}%">`).join('') : `<img src="assets/figma/logo-${r[2]}.png" alt="">`;
  const slot = r => `<a href="${r[1]}" target="_blank" rel="noopener" aria-label="${r[0]}"><span class="rl-i" style="--w:${r[3]}px;--h:${r[4]}px${r[5] ? `;--ih:${r[5]};--it:${r[6]}` : ''}">${art(r)}</span></a>`;
  tr.innerHTML = [...sets, sets[0]].map(s => `<div class="rl-set">${s.map(slot).join('')}</div>`).join('');   // the last panel repeats the first so the loop has no visible jump
  const n = sets.length, still = matchMedia('(prefers-reduced-motion:reduce)'); let i = 0, t, hov = false, foc = false;
  const show = () => { tr.style.transform = `translateX(-${i * 100}%)`; [...tr.children].forEach((s, k) => s.inert = k !== i); };
  const jump = k => { tr.classList.add('jump'); i = k; show(); tr.offsetWidth; tr.classList.remove('jump'); };
  const go = d => { if (d > 0 && i === n) jump(0); if (d < 0 && i === 0) jump(n); i += d; show(); };
  const arm = () => { clearInterval(t); if (!hov && !foc && !still.matches) t = setInterval(() => { if (!document.hidden) go(1); }, 4000); };
  $('#rel-next').onclick = () => go(1); $('#rel-prev').onclick = () => go(-1);
  root.addEventListener('mouseenter', () => { hov = true; arm(); }); root.addEventListener('mouseleave', () => { hov = false; arm(); });
  root.addEventListener('focusin', e => { foc = e.target.matches(':focus-visible'); arm(); }); root.addEventListener('focusout', () => { foc = false; arm(); });
  still.addEventListener('change', arm); show(); arm();
})();

// ---- BIX Calculator (same fields as the original BIX homepage calculator) ----
(() => {
  const f = $('#hcalc'); if (!f) return; const S = (window.SECFEED && SECFEED.securities) || {}, secs = Object.entries(S).map(([id, s]) => ({id, name: s.name})), nm = $('#hc-name'), ls = $('#hc-list'); let act = -1;
  const show = () => { const q = nm.value.trim().toLowerCase(), m = secs.filter(x => !q || x.name.toLowerCase().includes(q)); ls.innerHTML = m.length ? m.map((x, k) => `<li role="option" id="hco${k}" data-id="${x.id}" aria-selected="false">${x.name}</li>`).join('') : '<li class="none" role="option" aria-disabled="true">No match in this preview. Press Calculate to continue with the name you typed.</li>'; ls.hidden = false; nm.setAttribute('aria-expanded', 'true'); act = -1; };
  const hide = () => { ls.hidden = true; nm.setAttribute('aria-expanded', 'false'); nm.removeAttribute('aria-activedescendant'); };
  nm.addEventListener('input', show); nm.addEventListener('focus', show);
  nm.addEventListener('keydown', e => { const o = [...ls.querySelectorAll('li[data-id]')]; if (e.key === 'ArrowDown' && o.length) { e.preventDefault(); if (ls.hidden) show(); act = (act + 1) % o.length; } else if (e.key === 'ArrowUp' && o.length) { e.preventDefault(); act = (act - 1 + o.length) % o.length; } else if (e.key === 'Enter' && act > -1 && !ls.hidden) { e.preventDefault(); nm.value = o[act].textContent; hide(); return; } else if (e.key === 'Escape') { hide(); return; } else return; o.forEach((x, k) => x.setAttribute('aria-selected', k === act)); nm.setAttribute('aria-activedescendant', o[act].id); });
  ls.addEventListener('mousedown', e => { const li = e.target.closest('li[data-id]'); if (li) { e.preventDefault(); nm.value = li.textContent; hide(); $('#hc-sd').focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.calc-home .cbx')) hide(); });
  const err = (id, m) => { const e = $('#' + id + '-e'); if (e) e.textContent = m || ''; const el = $('#' + id); if (el) el.setAttribute('aria-invalid', !!m); };
  f.addEventListener('submit', e => {
    e.preventDefault(); const name = nm.value.trim(), sd = $('#hc-sd').value, nv = +$('#hc-nv').value, t = (f.querySelector('input[name=hc-t]:checked') || {}).value; let bad = 0;
    if (!name) { err('hc-name', 'Please enter a bond or sukuk name.'); bad++; } else err('hc-name'); if (!sd) { err('hc-sd', 'Please select a settlement date.'); bad++; } else err('hc-sd');
    if (!(nv > 0)) { err('hc-nv', $('#hc-nv').value === '' ? 'Please enter a nominal value.' : 'Nominal value must be greater than zero.'); bad++; } else err('hc-nv'); $('#hc-t-e').textContent = t ? '' : 'Please choose your target.'; if (!t) bad++;
    if (bad) { const first = f.querySelector('[aria-invalid=true]') || f.querySelector('input[name=hc-t]'); first.focus(); return; }
    const hit = secs.find(x => x.name.toLowerCase() === name.toLowerCase()), p = new URLSearchParams({sd, nv: String(nv), t}); if (hit) p.set('sb', hit.id); else p.set('name', name); location.href = 'pages/calculator.html?' + p.toString();
  });
})();
