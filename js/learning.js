/* Learning Center: Article and Video tabs (Overview tab = overview.js). Content comes from window.BIX (data.js). */
(() => {
const B = window.BIX, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], PER = 9;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const TAG = {'Getting Started': 'gs', 'Investing': 'in', 'Market Insights': 'mi', 'SRI & ESG': 'es'}, tag = c => `<span class="tgx ${TAG[c] || ''}">${esc(c)}</span>`;
const vsrc = v => `<span class="tgx ${v.bix ? 'bix' : ''}">${v.bix ? 'BIX Videos' : 'External Videos'}</span>`, pic = (o, size) => timg(o, size ? 'play' : 'doc').replace('</div>', size ? `<span class="ply">${fig('ui/play.svg')}</span></div>` : '</div>');
/* picture card shared by the Overview and Videos tabs */
const card = (o, kind, chip) => `<a class="pc h-card" href="${esc(o.u)}" ${kind === 'v' ? `data-vid="${esc(o.id)}" data-title="${esc(o.t)}"` : 'target="_blank" rel="noopener"'}>${pic(o, kind === 'v')}<span class="pc-b"><span class="pc-m">${chip}<time datetime="${o.d}">${fmtDate(o.d)}</time></span><span class="pc-t"><strong>${esc(o.t)}</strong>${o.s ? `<span>${esc(o.s)}</span>` : ''}</span><span class="lk md">${kind === 'v' ? 'Watch video' : 'Read Article'} ${fig('ui/arrow-link.svg')}</span></span></a>`;
window.LC = {card, tag};
const ref = new Date(Math.max(...[...B.articles, ...B.videos].map(i => +new Date(i.d))));
const DATES = '<option value="">Any date</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option>';
const within = (o, d) => !d || (ref - new Date(o.d)) / 864e5 <= +d;
function pager(el, page, n, go) {
  const near = n <= 7 ? Array.from({length: n}, (_, i) => i + 1) : [...new Set([1, n, page - 1, page, page + 1].filter(p => p >= 1 && p <= n))].sort((a, b) => a - b); let last = 0, h = '';
  near.forEach(p => { if (p - last > 1) h += '<span class="gap">…</span>'; h += `<button type="button" data-p="${p}" ${p === page ? 'aria-current="page"' : ''} aria-label="Page ${p}">${p}</button>`; last = p; });
  el.innerHTML = n < 2 ? '' : `<button type="button" data-p="${page - 1}" ${page < 2 ? 'disabled' : ''} aria-label="Previous page">Previous</button>${h}<button type="button" data-p="${page + 1}" ${page >= n ? 'disabled' : ''} aria-label="Next page">Next</button>`;
  $$('button', el).forEach(b => b.onclick = () => go(+b.dataset.p));
}
const range = (page, len, total) => `Showing ${(page - 1) * PER + 1}–${(page - 1) * PER + len} of ${total}`;
/* ---------------- ARTICLES (editorial: Featured left 30% / Latest right 70%) ---------------- */
(() => {
  const pane = $('#pane-article'); if (!pane) return;
  const AP = 10, WPM = 200, list = B.articles, feat = list.filter(a => a.p).slice(0, 5), S = {q: '', cat: '', d: '', s: 'new', page: 1};
  const cats = ['Getting Started', 'Investing', 'Market Insights', 'SRI & ESG', 'General'].filter(c => list.some(a => a.c === c));
  /* Reading time: measured from the article's own paragraphs when the article page can be read (same-origin on the BIX site, cached),
     else from CMS word counts (o.words / o.body); otherwise estimated from the summary text and marked "~". 200 words per minute. */
  const MEAS = {}, words = t => (String(t || '').match(/\S+/g) || []).length;
  const wordsOf = o => MEAS[o.u] || o.words || (o.body ? words(o.body) : 0);
  const rt = o => { const w = wordsOf(o); return (w ? '' : '~') + Math.max(1, Math.ceil((w || words((o.t || '') + ' ' + (o.s || ''))) / WPM)) + ' min read'; };
  const meta = o => `<span class="mt"><time datetime="${o.d}">${fmtDate(o.d)}</time><span class="dot" aria-hidden="true">·</span><span class="rtm" data-u="${esc(o.u)}" data-src="${wordsOf(o) ? 'measured' : 'estimated'}">${rt(o)}</span></span>`;
  pane.innerHTML = `<div class="ac"><aside class="ac-f h-card clip" aria-label="Featured Articles"><div class="cb"><h2>Featured Articles</h2></div>${feat.map(o => `<a class="af" href="${esc(o.u)}" target="_blank" rel="noopener">${pic(o)}<span><strong>${esc(o.t)}</strong>${meta(o)}</span></a>`).join('')}</aside>
  <div class="ac-m h-card"><div class="cb mg"><h2>Latest Articles</h2></div><div class="ac-b">
  <div class="fd flt" role="search"><input class="q" type="search" id="q-article" placeholder="Search articles…" aria-label="Search articles"><select id="c-article" aria-label="Topic"><option value="">All topics</option>${cats.map(c => `<option>${c}</option>`).join('')}</select><select id="d-article" aria-label="Date">${DATES}</select><select id="s-article" aria-label="Sort"><option value="new">Latest</option><option value="old">Oldest</option></select></div>
  <p class="cnt" id="cnt-article" aria-live="polite"></p><ul class="al" id="g-article"></ul><nav class="pgx" id="pg-article" aria-label="Article pagination"></nav></div></div></div>`;
  const draw = () => {
    const dir = S.s === 'old' ? 1 : -1, q = S.q.toLowerCase();
    const r = list.filter(o => (!q || (o.t + ' ' + (o.s || '')).toLowerCase().includes(q)) && (!S.cat || o.c === S.cat) && within(o, S.d)).sort((a, b) => a.d.localeCompare(b.d) * dir || list.indexOf(a) - list.indexOf(b));
    const n = Math.max(1, Math.ceil(r.length / AP)); S.page = Math.min(S.page, n); const rows = r.slice((S.page - 1) * AP, S.page * AP);
    $('#g-article').innerHTML = rows.length ? rows.map(o => `<li><a class="ai" href="${esc(o.u)}" target="_blank" rel="noopener">${pic(o)}<span class="ai-t"><span class="ai-m">${tag(o.c)}${meta(o)}</span><strong>${esc(o.t)}</strong>${o.s ? `<span class="ai-s">${esc(o.s)}</span>` : ''}</span>${fig('ui/arrow-link-20.svg')}</a></li>`).join('') : '<li class="none">No articles match your filters. Try a different keyword or category.</li>';
    $('#cnt-article').textContent = r.length ? `Showing ${(S.page - 1) * AP + 1}–${(S.page - 1) * AP + rows.length} of ${r.length} articles` : '0 articles'; $('#c-article').value = S.cat;
    pager($('#pg-article'), S.page, n, p => { S.page = p; draw(); $('#cnt-article').scrollIntoView({behavior: 'smooth', block: 'center'}); });
  };
  $('#q-article').addEventListener('input', e => { S.q = e.target.value.trim(); S.page = 1; draw(); }); $('#c-article').addEventListener('input', e => { S.cat = e.target.value; S.page = 1; draw(); });
  $('#d-article').addEventListener('input', e => { S.d = e.target.value; S.page = 1; draw(); }); $('#s-article').addEventListener('input', e => { S.s = e.target.value; S.page = 1; draw(); });
  draw();
  async function measure(o) {
    const k = 'bixrt:' + o.u; let w = 0; try { w = +localStorage.getItem(k) || 0; } catch (_) {}
    if (!w) { try { const r = await fetch(o.u, {credentials: 'omit'}); if (!r.ok) return; const d = new DOMParser().parseFromString(await r.text(), 'text/html'); w = [...d.querySelectorAll('p')].map(p => p.textContent.trim()).filter(t => t.length > 60).reduce((s, t) => s + words(t), 0); if (w < 60) return; try { localStorage.setItem(k, w); } catch (_) {} } catch (_) { return; } }
    MEAS[o.u] = w; $$('.rtm', pane).filter(e => e.dataset.u === o.u).forEach(e => { e.textContent = rt(o); e.dataset.src = 'measured'; });
  }
  (async () => { const q = [...list]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await measure(q.shift()); })); })();
})();
/* ---------------- VIDEOS ---------------- */
(() => {
  const pane = $('#pane-video'); if (!pane) return;
  const S = {q: '', src: '', d: '', s: 'new', page: 1}, p = B.videos.filter(v => v.p), one = [...p, ...B.videos.filter(v => !v.p && v.bix)].slice(0, 4), fv = [...one, ...(B.featuredVideos2 || [])];
  pane.innerHTML = `<section class="vf"><div class="sh"><div><h2>Featured Videos</h2></div><div class="vf-n"><button type="button" class="nb" id="vf-p" aria-label="Previous videos">${fig('ui/caret-left-white.svg')}</button><button type="button" class="nb" id="vf-x" aria-label="More videos">${fig('ui/caret-right-white.svg')}</button></div></div><div class="vf-v"><div class="vf-t">${fv.map(v => card({...v, s: ''}, 'v', vsrc(v))).join('')}</div></div></section>
  <section><div class="sh"><div><h2>Latest Videos</h2></div></div>
  <div class="h-card fd flt vflt" role="search"><input class="q" type="search" id="q-video" placeholder="Search videos…" aria-label="Search videos"><div class="seg" role="group" aria-label="Video source"><button type="button" data-s="bix" aria-pressed="false">BIX Videos</button><button type="button" data-s="ext" aria-pressed="false">External Videos</button></div><select id="d-video" aria-label="Date">${DATES}</select><select id="s-video" aria-label="Sort"><option value="new">Latest</option><option value="old">Oldest</option></select></div>
  <p class="cnt" id="cnt-video" aria-live="polite"></p><div class="vg" id="g-video"></div><nav class="pgx" id="pg-video" aria-label="Video pagination"></nav></section>`;
  /* arrows move one full view (4 cards on desktop, 2 on tablet, 1 on mobile) */
  { const v = $('.vf-v', pane), P = $('#vf-p'), X = $('#vf-x'), upd = () => { P.disabled = v.scrollLeft < 4; X.disabled = v.scrollLeft + v.clientWidth > v.scrollWidth - 4; }, mv = n => v.scrollBy({left: n * (v.clientWidth - 16), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
    P.onclick = () => mv(-1); X.onclick = () => mv(1); v.addEventListener('scroll', upd); new ResizeObserver(upd).observe(v); }
  const draw = () => {
    const dir = S.s === 'old' ? 1 : -1, q = S.q.toLowerCase();
    const r = B.videos.filter(o => (!q || (o.t + ' ' + (o.s || '')).toLowerCase().includes(q)) && (!S.src || (S.src === 'bix') === !!o.bix) && within(o, S.d)).sort((a, b) => a.d.localeCompare(b.d) * dir || B.videos.indexOf(a) - B.videos.indexOf(b));
    const n = Math.max(1, Math.ceil(r.length / PER)); S.page = Math.min(S.page, n); const rows = r.slice((S.page - 1) * PER, S.page * PER);
    $('#g-video').innerHTML = rows.length ? rows.map(o => `<a class="vi h-card" href="${esc(o.u)}" data-vid="${esc(o.id)}" data-title="${esc(o.t)}">${pic(o, 1)}<span class="vi-t">${vsrc(o)}<strong>${esc(o.t)}</strong>${o.s ? `<span>${esc(o.s)}</span>` : ''}<time datetime="${o.d}">${fmtDate(o.d)}</time></span></a>`).join('') : '<p class="none">No videos match your filters.</p>';
    $('#cnt-video').textContent = (r.length ? `${range(S.page, rows.length, r.length)} videos` : '0 videos') + (S.src ? ` · ${S.src === 'bix' ? 'BIX Videos' : 'External Videos'}` : ' · all sources');
    $$('.seg button', pane).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.src)); pager($('#pg-video'), S.page, n, p => { S.page = p; draw(); $('#cnt-video').scrollIntoView({behavior: 'smooth', block: 'center'}); });
  };
  $('#q-video').addEventListener('input', e => { S.q = e.target.value.trim(); S.page = 1; draw(); }); $('#d-video').addEventListener('input', e => { S.d = e.target.value; S.page = 1; draw(); }); $('#s-video').addEventListener('input', e => { S.s = e.target.value; S.page = 1; draw(); });
  $('.seg', pane).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.src = S.src === b.dataset.s ? '' : b.dataset.s; S.page = 1; draw(); });
  draw();
})();
/* ---------------- tab routing: #overview | #article | #article/<Topic> | #video ---------------- */
const tabs = $$('[role=tab]');
const pick = h => { const [k, topic] = decodeURIComponent((h || '').replace('#', '')).split('/'), t = tabs.find(x => x.dataset.k === k); if (!t) return; t.click(); if (k === 'article' && topic) { const sel = $('#c-article'); if (sel && [...sel.options].some(o => o.value === topic)) { sel.value = topic; sel.dispatchEvent(new Event('input', {bubbles: true})); } } };
tabs.forEach(t => t.addEventListener('click', () => history.replaceState(null, '', '#' + t.dataset.k)));
pick(location.hash); addEventListener('hashchange', () => pick(location.hash));
})();
