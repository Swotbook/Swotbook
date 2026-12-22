/* Small motion helpers. Everything here does nothing when the device asks for reduced motion. */
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => mq.matches || document.documentElement.dataset.motion === 'off';   // or turned off in Settings
const ease = t => 1 - Math.pow(1 - t, 3);

/* ---------- numbers that count up ----------
   Mark an element with data-count="key". After each redraw its number tweens from the last value
   shown for that key (0 the first time), keeping any text around the number ("3.5h", "12/542"). */
const last = new Map();
function tween(el, from, to, dec, pre, post) {
  cancelAnimationFrame(el._raf);
  const t0 = performance.now(), dur = 700;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), v = from + (to - from) * ease(k);
    el.textContent = pre + v.toFixed(dec) + post;
    if (k < 1) el._raf = requestAnimationFrame(step);
  };
  el._raf = requestAnimationFrame(step);
}
export function animateCounts(root = document, fromZero = false) {
  root.querySelectorAll('[data-count]').forEach(el => {
    const m = (el._final || el.textContent).match(/^(\D*?)(\d+(?:\.\d+)?)([\s\S]*)$/);
    if (!m) return;
    const key = el.dataset.count, to = +m[2], dec = (m[2].split('.')[1] || '').length;
    el._final = el.textContent = m[0];
    const from = fromZero ? 0 : (last.get(key) ?? 0);
    last.set(key, to);
    if (reduced() || from === to) return;
    tween(el, from, to, dec, m[1], m[3]);
  });
}
/* call before a redraw replaces an element, so the tween restarts from what is on screen */
export const forget = el => { if (el) { cancelAnimationFrame(el._raf); el._final = null; } };

/* ---------- progress ring ---------- */
export const ring = (pct, cls = '') => `<svg class="ring ${cls}" viewBox="0 0 44 44" aria-hidden="true"><circle class="trk" cx="22" cy="22" r="19" pathLength="100"/><circle class="val" cx="22" cy="22" r="19" pathLength="100" style="--p:${Math.max(0, Math.min(100, pct)).toFixed(1)}"/></svg>`;

/* ---------- a tab coming into view: bars fill, rings sweep and numbers count up again ---------- */
export function enterPane(pane) {
  if (reduced() || !pane || pane._seen) return;   // once per tab: after that it just opens
  pane._seen = true;
  pane.classList.remove('enter'); void pane.offsetWidth; pane.classList.add('enter');
  clearTimeout(pane._enter); pane._enter = setTimeout(() => pane.classList.remove('enter'), 1100);
  animateCounts(pane, true);
}

/* ---------- a burst of confetti from a point (or an element's centre) ---------- */
const COLS = ['var(--ma)', 'var(--ph)', 'var(--ge)', 'var(--amb)', 'var(--acc)'];
export function confetti(at, n = 14) {
  if (reduced() || !at) return;
  let x, y;
  if (at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } else ({x, y} = at);
  const box = document.createElement('div'); box.className = 'confetti'; box.style.left = x + 'px'; box.style.top = y + 'px';
  document.body.appendChild(box);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = Math.PI * 2 * i / n + Math.random() * .5, d = 34 + Math.random() * 38;
    s.style.background = COLS[i % COLS.length]; box.appendChild(s);
    s.animate([
      {transform:'translate(-50%,-50%) scale(1) rotate(0)', opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 18}px)) scale(.6) rotate(${Math.random() * 360}deg)`, opacity:0}
    ], {duration:650 + Math.random() * 250, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'});
  }
  setTimeout(() => box.remove(), 1000);
}

/* ---------- sliding highlight behind the selected tab ---------- */
export function moveTabIndicator(instant) {
  const row = document.querySelector('.navrow'), ind = row?.querySelector('.navind'), b = row?.querySelector('[aria-selected=true]');
  if (!ind) return;
  if (!b) { ind.style.opacity = 0; return; }
  if (instant || reduced()) ind.classList.add('still');
  ind.style.opacity = 1; ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px'; ind.style.top = b.offsetTop + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`;
  if (instant || reduced()) { void ind.offsetWidth; ind.classList.remove('still'); }
  /* keep the selected tab visible on narrow screens without moving the page */
  const l = b.offsetLeft, r = l + b.offsetWidth;
  if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollTo({left:l - 16, behavior:reduced() ? 'auto' : 'smooth'});
}
