/* Reusable newsletter form: <div data-subscribe="id"></div>. Config in subscribe-config.js. */
(() => {
const C = window.BIX_SUBSCRIBE || {}, K = C.captcha || {}; let rc, n = 0;
const loadRc = () => rc || (rc = new Promise((res, rej) => { if (window.grecaptcha && grecaptcha.render) return res(); const s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/api.js?render=explicit'; s.async = true; s.onload = () => grecaptcha.ready ? grecaptcha.ready(res) : res(); s.onerror = () => rej(new Error('captcha-load')); document.head.appendChild(s); }));
const adapter = K.adapter || (K.provider === 'recaptcha' && K.siteKey ? {render: async (el, ok, exp) => { await loadRc(); return grecaptcha.render(el, {sitekey: K.siteKey, callback: ok, 'expired-callback': exp, 'error-callback': exp}); }, reset: h => { try { grecaptcha.reset(h); } catch (e) {} }} : null);
const ready = !!(C.endpoint && adapter);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
document.querySelectorAll('[data-subscribe]').forEach(host => {
  const id = 'sf' + (++n), src = host.dataset.subscribe, row = host.dataset.layout === 'row', dz = src === 'home' || src === 'lc', root = document.body.dataset.root || '';   // row = compact public layout: no setup/developer notices
  if ((row || dz) && !ready) console.warn('[BIX subscribe] Not configured: set endpoint and CAPTCHA site key in js/subscribe-config.js');
  host.innerHTML = `<form class="subf" novalidate aria-label="Newsletter subscription">
  <div class="sf-fld"><label for="${id}e"${row ? ' class="sr"' : ''}>Email Address</label><input id="${id}e" name="email" type="email" autocomplete="email" placeholder="${row ? 'Enter your email address' : 'you@example.com'}" required aria-describedby="${id}ee"><span class="sf-err" id="${id}ee"></span></div>
  <div class="sf-fld"><label class="sf-ck"><input id="${id}c" name="consent" type="checkbox" required aria-describedby="${id}ce"><span class="box" aria-hidden="true"></span><span>I agree to receive BIX newsletters and confirm that I have read and understood the <a href="${esc(C.disclaimerUrl || 'https://www.bixmalaysia.com/Disclaimer')}" target="_blank" rel="noopener">Disclaimer</a>.</span></label><span class="sf-err" id="${id}ce"></span></div>
  <div class="sf-fld"><div class="sf-cap" id="${id}k" aria-label="CAPTCHA verification"></div><span class="sf-err" id="${id}ke"></span></div>
  <button class="sf-btn${dz ? ' bt' : ''}" type="submit">Subscribe${dz ? ' <img src="' + root + 'assets/figma/arrow-right-white.svg" alt="">' : ''}</button><p class="sf-status" role="status" aria-live="polite"></p>${ready || row || dz ? '' : '<p class="sf-setup"><b>Setup required:</b> connect the subscription endpoint and a CAPTCHA site key in <code>js/subscribe-config.js</code> before this form can accept subscriptions.</p>'}</form>`;
  const f = host.querySelector('form'), $ = s => f.querySelector(s), em = $('#' + id + 'e'), ck = $('#' + id + 'c'), cap = $('#' + id + 'k'), st = $('.sf-status'), btn = $('.sf-btn'); let token = '', handle = null;
  const setErr = (el, msg) => { $('#' + el.id + (el === em ? 'e' : el === ck ? 'e' : 'e')); };
  const err = (key, msg) => { const m = {e: [em, id + 'ee'], c: [ck, id + 'ce'], k: [cap, id + 'ke']}[key]; f.querySelector('#' + m[1]).textContent = msg || ''; if (m[0] !== cap) m[0].setAttribute('aria-invalid', !!msg); };
  if (adapter) Promise.resolve(adapter.render(cap, t => { token = t; err('k', ''); }, () => { token = ''; })).then(h => { handle = h; }).catch(() => { cap.innerHTML = '<p class="sf-capoff">The CAPTCHA could not be loaded. Please check your connection and reload the page.</p>'; });
  else if (dz) cap.innerHTML = '<div class="sf-ph"><label class="sf-ck"><input type="checkbox"><span class="box" aria-hidden="true"></span><span>I’m not a robot</span></label><small>CAPTCHA</small></div>';   // design placeholder: verifies nothing, the real widget replaces it once a site key is set
  else if (row) cap.parentNode.hidden = true;
  else cap.innerHTML = '<p class="sf-capoff">CAPTCHA not configured (see <code>js/subscribe-config.js</code>).</p>';
  const say = (m, ok) => { st.textContent = m; st.className = 'sf-status ' + (m ? (ok ? 'ok' : 'bad') : ''); };
  em.addEventListener('input', () => err('e', '')); ck.addEventListener('change', () => err('c', ''));
  f.addEventListener('submit', async e => {
    e.preventDefault(); say(''); let bad = 0; const v = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err('e', v ? 'Please enter a valid email address.' : 'Please enter your email address.'); bad++; } else err('e', '');
    if (!ck.checked) { err('c', 'Please tick the box to agree before subscribing.'); bad++; } else err('c', '');
    if (adapter && !token) { err('k', 'Please complete the CAPTCHA verification.'); bad++; } else err('k', '');
    if (bad) { (f.querySelector('[aria-invalid=true]') || em).focus(); return; }
    if (!ready) { say(row ? 'Subscription is temporarily unavailable. Please try again later.' : 'Subscription is not available yet: the subscription service and CAPTCHA have not been connected to this website.', false); return; }
    btn.disabled = true; btn.classList.add('busy'); say('Submitting…', true);
    try {
      const r = await fetch(C.endpoint, {method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify({email: v, consent: true, captchaToken: token, source: src + ':' + location.pathname})});
      let d = {}; try { d = await r.json(); } catch (_) {}
      if (r.ok) { say(d.message || 'Thank you for subscribing.', true); f.reset(); token = ''; if (adapter.reset) adapter.reset(handle); }
      else { say(d.message || 'We could not complete your subscription. Please try again.', false); token = ''; if (adapter.reset) adapter.reset(handle); }
    } catch (x) { say('Network error: your subscription could not be sent. Please try again.', false); }
    btn.disabled = false; btn.classList.remove('busy');
  });
});
})();
