/* Small shared helpers: DOM lookup, escaping and local dates. */
export const $ = id => document.getElementById(id);
/* tells the study buddy (js/views/buddy.js) about a moment worth reacting to */
export const emit = (kind, d) => document.dispatchEvent(new CustomEvent('swot', {detail:{kind, ...d}}));
/* how much of the top of the window a stuck bar covers: the section tabs now sit in a sidebar or along the bottom, so normally none */
export const topOffset = () => { const n = document.querySelector('.nav'); return n && getComputedStyle(n).position === 'sticky' ? n.offsetHeight : 0; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* keeps a few words together on one line: "5 marks", "about 7 min" */
export const nb = s => String(s).replace(/ /g, '\u00a0');
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* words as you'd type them, for searching and comparing: H₂SO₄ is h2so4, x² and x^2 are x2, θ is theta */
const GREEK = {θ:'theta', λ:'lambda', μ:'mu', ω:'omega', π:'pi', σ:'sigma', ρ:'rho', φ:'phi', ε:'epsilon', Δ:'delta', δ:'delta', α:'alpha', β:'beta', γ:'gamma', ν:'nu', τ:'tau', Σ:'sum', Φ:'flux', Ω:'ohm', χ:'chi', η:'eta', Ψ:'psi'}, typing = new Map();
export function plain(s) {
  s = String(s ?? ''); let v = typing.get(s); if (v !== undefined) return v;
  v = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[α-ωΑ-Ω]/g, c => ` ${GREEK[c] || c} `).replace(/[−–]/g, '-').replace(/[⁄÷]/g, '/').replace(/[_^]/g, '').replace(/[’‘]/g, '\'').toLowerCase();
  if (typing.size > 2e4) typing.clear(); typing.set(s, v); return v;
}
const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parseISO = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const T0 = () => iso(today());
export const dayDiff = s => Math.round((parseISO(s) - today()) / 864e5);
export const fmtDay = s => parseISO(s).toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'});
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const hrs = m => { const h = m / 60; return (h < 10 ? Math.round(h * 10) / 10 : Math.round(h)) + 'h'; };
/* Draws html into an element, but only when it has changed and you aren't typing in it. force draws it whatever (and keeps
   your place in the box). An element with nothing in it is hidden. */
const drawn = new WeakMap();
export function draw(id, html, force) {
  const el = $(id), a = document.activeElement, on = el.contains(a), typing = on && a.matches('textarea,input:not([type=checkbox])');
  if (!force && (drawn.get(el) === html || typing)) return;
  const at = typing ? [a.selectionStart, a.selectionEnd] : null;
  drawn.set(el, html); el.innerHTML = html; el.hidden = !html;
  if (on && a.id) { const b = $(a.id); b?.focus({preventScroll:true}); if (at && b?.setSelectionRange) try { b.setSelectionRange(...at); } catch (e) {} }
}
/* a text box as tall as its words */
export const fit = t => { if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } };
/* a row of buttons that slides sideways on phones: brings the one that's on into the middle */
export function centre(row) { const b = row.querySelector('[aria-pressed=true]'); if (!b || row.scrollWidth <= row.clientWidth) return; const r = row.getBoundingClientRect(), x = b.getBoundingClientRect(); row.scrollLeft += x.left + x.width / 2 - r.left - r.width / 2; }
