/* Learning Center > Overview tab. Content comes from window.BIX (articles/videos/reports) and BIXFEED.research (real records). */
(() => {
const B = window.BIX, F = window.BIXFEED || {}, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pane = $('#pane-overview'); if (!pane) return;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const SL = [
 {t: 'Start Your Bond & Sukuk Journey', s: 'Explore bonds and sukuk through easy-to-understand articles, videos and educational resources. Learn at your own pace and build your financial knowledge.', cta: 'Explore Learning Center', go: 'tab:article'},
 {t: 'Learn the Basics', s: 'New to fixed income? Understand what bonds and sukuk are, how they work and how to start investing in Malaysia.', cta: 'Start with the basics', go: 'topic:Getting Started'},
 {t: 'Explore Investment Knowledge', s: 'Discover investment concepts and market insights from BIX quarterly reports and market commentary.', cta: 'Explore market insights', go: 'topic:Market Insights'},
 {t: 'Sustainable Finance', s: 'Learn about SRI, ESG and sustainable sukuk, including the newly unveiled Sukuk PRISMA framework.', cta: 'Explore SRI & ESG', go: 'topic:SRI & ESG'}];
const tab = k => { const t = $(`[role=tab][data-k="${k}"]`); if (t) { t.click(); history.replaceState(null, '', '#' + k); $('.lts').scrollIntoView({behavior: 'smooth', block: 'start'}); } };
function openTopic(name) { tab('article'); const sel = $('#c-article'); if (sel) { sel.value = [...sel.options].some(o => o.value === name) ? name : ''; sel.dispatchEvent(new Event('input', {bubbles: true})); } }
const feat = (arr, n) => { const p = arr.filter(x => x.p); return (p.length >= n ? p : [...p, ...arr.filter(x => !x.p && x.x)]).slice(0, n); };
const TOPICS = [
 ['Getting Started', 'student', 'cyan', ['Introduction to Bonds & Sukuk', 'How the Bond Market Works', 'Understanding Bond Terminology', 'Bond Investment Basics']],
 ['Investing', 'hand', 'purple', ['How to Invest in Bonds & Sukuk', 'Retail Bonds & Sukuk', 'Understanding Bond Returns', 'Risks and Investment Considerations']],
 ['Market Insights', 'trend-up', 'orange', ['Malaysian Bond Market Updates', 'Market Trends & Analysis', 'Interest Rates and Economic Developments', 'Bond Market Education']],
 ['SRI & ESG', 'leaf', 'green', ['Sustainable and Responsible Investment (SRI)', 'Green, Social and Sustainability Bonds', 'ESG and Sustainable Finance', 'SRI Sukuk']]];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const reports = (F.research || []).slice().sort((a, b) => b.d.localeCompare(a.d)).slice(0, 6);
const arts = feat(B.articles, 4), vids = feat(B.videos, 4);
const head = (t, s, link) => `<div class="sh"><div><h2>${t}</h2><p>${s}</p></div>${link}</div>`, navy = (label, attrs) => `<a class="bt bt-navy" ${attrs}>${label} ${fig('ui/arrow-white.svg')}</a>`;
pane.innerHTML = `<section class="lcc" id="hero" role="region" aria-roledescription="carousel" aria-label="Learning Center highlights" tabindex="0"><div class="lcc-track">${SL.map((s, i) => `<div class="lcc-s" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SL.length}"><div><h2>${s.t}</h2><p>${s.s}</p></div><a class="bt bt-white" href="#article" data-go="${esc(s.go)}">${s.cta} ${fig('ui/arrow-ink.svg')}</a></div>`).join('')}</div><button class="lcc-b prev" type="button" aria-label="Previous slide">${fig('ui/caret-left.svg')}</button><button class="lcc-b next" type="button" aria-label="Next slide">${fig('ui/caret-right.svg')}</button><div class="lcc-d"></div></section>
<section aria-label="Explore Learning Topics">${head('Explore Learning Topics', 'Discover essential knowledge and resources to help you understand bonds, sukuk and the Malaysian fixed income market.', '')}<div class="tps">${TOPICS.map(c => `<a class="tp h-card" href="#article" data-topic="${esc(c[0])}"><span class="tp-h"><span class="tp-i ${c[2]}">${fig(`lc/${c[1]}.svg`)}</span><h3>${esc(c[0])}</h3></span><ul>${c[3].map(x => `<li>${fig(`lc/bullet-${c[2]}.svg`)}<span>${esc(x)}</span></li>`).join('')}</ul><span class="lk md">Explore ${esc(c[0])} ${fig('ui/arrow-link.svg')}</span></a>`).join('')}</div></section>
<section>${head('Featured Articles', 'Explore our latest educational articles and insights on bonds and sukuk.', navy('View all articles', 'href="#article" data-tab="article"'))}<div class="g4">${arts.map(a => LC.card(a, 'a', LC.tag(a.c))).join('')}</div></section>
<section>${head('Featured Videos', 'Watch and learn about bonds, sukuk and the latest developments in the fixed income market.', navy('View all videos', 'href="#video" data-tab="video"'))}<div class="g4">${vids.map(v => LC.card(v, 'v', LC.tag(v.c))).join('')}</div></section>
<section aria-label="Latest Research Reports">${head('Latest Research Reports', 'Explore the latest research, market reports and insights from the Malaysian bond and sukuk market.', navy('View all research reports', 'href="research-reports.html"'))}<div class="h-card clip"><table class="rp"><thead><tr><th scope="col">Report / Publication Name</th><th scope="col">Published Date</th><th scope="col">Download</th></tr></thead><tbody>${reports.length ? reports.map(r => `<tr><td><span class="rp-n"><span class="rp-i">${fig('ui/file-pdf.svg')}</span>${esc(r.n)}</span></td><td>${+r.d.slice(8)} ${MON[+r.d.slice(5, 7) - 1]} ${r.d.slice(0, 4)}</td><td>${r.u ? `<a class="rp-d" href="${esc(r.u)}" target="_blank" rel="noopener" aria-label="Download ${esc(r.n)}">${fig('ui/download.svg')}Download</a>` : '<span class="na">Not available</span>'}</td></tr>`).join('') : '<tr><td colspan="3"><span class="na">Report records are served by the BIX platform. <a href="research-reports.html">Open Research Reports</a></span></td></tr>'}</tbody></table></div></section>`;
// carousel
(() => {
  const root = $('#hero'), tr = $('.lcc-track', root), n = SL.length, dots = $('.lcc-d', root); let i = 0, t;
  dots.innerHTML = SL.map((_, k) => `<button type="button" aria-label="Go to slide ${k + 1}"></button>`).join('');
  const go = k => { i = (k + n) % n; tr.style.transform = `translateX(-${i * 100}%)`; [...dots.children].forEach((d, j) => d.setAttribute('aria-current', j === i)); $$('.lcc-s', root).forEach((s, j) => { s.setAttribute('aria-hidden', j !== i); s.inert = j !== i; }); };
  const play = () => { stop(); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) t = setInterval(() => go(i + 1), 7000); }, stop = () => clearInterval(t);
  $('.prev', root).onclick = () => go(i - 1); $('.next', root).onclick = () => go(i + 1); [...dots.children].forEach((d, k) => d.onclick = () => go(k));
  root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', play); root.addEventListener('focusin', stop); root.addEventListener('focusout', play); root.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play()); go(0); play();
})();
// navigation inside the page (no page reload)
$$('[data-go]', pane).forEach(a => a.addEventListener('click', e => { const g = a.dataset.go; if (g.startsWith('href:')) return; e.preventDefault(); g.startsWith('topic:') ? openTopic(g.slice(6)) : tab(g.slice(4)); }));
$$('.tp', pane).forEach(a => a.addEventListener('click', e => { e.preventDefault(); openTopic(a.dataset.topic); }));
$$('[data-tab]', pane).forEach(a => a.addEventListener('click', e => { e.preventDefault(); tab(a.dataset.tab); }));
})();
