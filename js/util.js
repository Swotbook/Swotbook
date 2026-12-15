/* Small shared helpers: DOM lookup, escaping and local dates. */
export const $ = id => document.getElementById(id);
/* tells the study buddy (js/views/buddy.js) about a moment worth reacting to */
export const emit = (kind, d) => document.dispatchEvent(new CustomEvent('swot', {detail:{kind, ...d}}));
/* how much of the top of the window a stuck bar covers: the section tabs now sit in a sidebar or along the bottom, so normally none */
export const topOffset = () => { const n = document.querySelector('.nav'); return n && getComputedStyle(n).position === 'sticky' ? n.offsetHeight : 0; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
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
