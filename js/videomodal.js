/* Video popup: plays YouTube videos in an on-page modal (no new tab, no redirect).
   Any element with [data-vid="<11-char YouTube id>"] (and optional data-title) opens it. Uses the YouTube IFrame API so that
   embedding restrictions (error 101/150) and unavailable videos can be reported inside the popup. */
(() => {
const API = 'https://www.youtube.com/iframe_api';
let vm, frame, titleEl, closeBtn, player = null, apiP = null, opener = null, closing = false, token = 0;
const idOf = v => { const m = String(v || '').match(/^[\w-]{11}$/) ? [0, v] : String(v || '').match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
function build() {
  vm = document.createElement('div'); vm.className = 'vm'; vm.hidden = true;
  vm.innerHTML = '<div class="vm-d" role="dialog" aria-modal="true" aria-labelledby="vmT"><button type="button" class="vm-x" aria-label="Close video">×</button><div class="vm-frame" id="vmFrame"></div><p class="vm-t" id="vmT"></p></div>';
  document.body.appendChild(vm); frame = vm.querySelector('#vmFrame'); titleEl = vm.querySelector('#vmT'); closeBtn = vm.querySelector('.vm-x');
  closeBtn.addEventListener('click', close); vm.addEventListener('mousedown', e => { if (e.target === vm) close(); });
  document.addEventListener('keydown', e => {
    if (vm.hidden) return; if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') { const f = [...vm.querySelectorAll('button,iframe,[tabindex]:not([tabindex="-1"])')]; if (!f.length) return; if (!vm.contains(document.activeElement)) { e.preventDefault(); closeBtn.focus(); } else if (f.length === 1) { e.preventDefault(); closeBtn.focus(); } }
  });
}
const loadApi = () => apiP || (apiP = new Promise((res, rej) => { if (window.YT && YT.Player) return res(); const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); }; const s = document.createElement('script'); s.src = API; s.async = true; s.onerror = () => rej(new Error('api')); document.head.appendChild(s); setTimeout(() => rej(new Error('timeout')), 7000); }));
const msg = t => { frame.innerHTML = `<div class="vm-msg" role="alert"><b>This video can’t be played here</b><span>${t}</span></div>`; };
const ERR = {2: 'The video link is invalid.', 5: 'Your browser could not play this video.', 100: 'The video is unavailable or private.', 101: 'The video owner has disabled playback on other websites.', 150: 'The video owner has disabled playback on other websites.'};
async function open(id, title, from) {
  if (!id) return; if (!vm) build(); const my = ++token; opener = from || document.activeElement; closing = false;
  titleEl.textContent = title || ''; frame.innerHTML = '<div id="vmPlayer"></div>'; vm.hidden = false; document.body.classList.add('vm-lock');
  requestAnimationFrame(() => requestAnimationFrame(() => vm.classList.add('open'))); closeBtn.focus();
  try {
    await loadApi(); if (my !== token) return;
    player = new YT.Player('vmPlayer', {videoId: id, width: '100%', height: '100%', playerVars: {autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1}, events: {onReady: e => { try { e.target.playVideo(); } catch (_) {} }, onError: e => msg(ERR[e.data] || 'The video could not be loaded.')}});
  } catch (_) {
    if (my !== token) return;   // API unavailable: plain embedded iframe (still inside the popup)
    frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${(title || 'Video').replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
}
function stop() { token++; try { if (player) { player.stopVideo(); player.destroy(); } } catch (_) {} player = null; frame.innerHTML = ''; }   // removes the iframe => audio stops immediately
function close() {
  if (!vm || vm.hidden || closing) return; closing = true; stop(); vm.classList.remove('open');
  const done = () => { vm.hidden = true; document.body.classList.remove('vm-lock'); closing = false; if (opener && document.contains(opener)) opener.focus(); };
  matchMedia('(prefers-reduced-motion:reduce)').matches ? done() : setTimeout(done, 220);
}
document.addEventListener('click', e => { const a = e.target.closest('[data-vid]'); if (!a) return; const id = idOf(a.dataset.vid) || idOf(a.getAttribute('href')); if (!id) return; e.preventDefault(); open(id, a.dataset.title, a); });
window.VideoModal = {open, close, idOf};
})();
