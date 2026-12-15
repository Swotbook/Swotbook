/* Appearance (Settings): theme, accent colour, heading font, text size and animations, saved in prefs.look.
   A small script in index.html applies the saved look before the page first draws, so a dark page never
   flashes white; this keeps it in step when it changes, when it arrives from sync, and when the device's
   theme (or, in the Claude copy, Claude's theme) changes while "Match device" is chosen. */
import { $ } from './util.js';
import { S, putPrefs } from './store.js';

export const LOOK = {theme:'auto', accent:'mint', font:'inter', size:'m', motion:'on'};
const ACCENTS = [['mint', 'Green', '#13804b'], ['sky', 'Blue', '#1d63d8'], ['lilac', 'Violet', '#6d3fd6'], ['peach', 'Orange', '#c2410c'], ['lemon', 'Gold', '#a16207'], ['rose', 'Pink', '#be185d'], ['grey', 'Graphite', '#3f3f46']];
const ZOOM = {s:.92, m:1, l:1.1, xl:1.2};
const FONT_CSS = {serif:'https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap'};
const GROUPS = [['lTheme', 'theme'], ['lAccent', 'accent'], ['lFont', 'font'], ['lSize', 'size']];
const sys = matchMedia('(prefers-color-scheme: dark)');
/* looks saved before version 2 had Grotesk headings as the default, not as a choice */
const cur = () => { const s = S.prefs.look || {}, o = {...LOOK, ...s}; if (!s.v && o.font === 'grotesk') o.font = 'inter'; return o; };

export function applyLook() {
  const o = cur(), r = document.documentElement, host = r.dataset.theme;
  const dark = o.theme === 'dark' || (o.theme === 'auto' && (host ? host === 'dark' : sys.matches));
  r.dataset.look = dark ? 'dark' : 'light';
  r.dataset.accent = o.accent; r.dataset.font = o.font; r.dataset.motion = o.motion;
  r.style.zoom = ZOOM[o.size] && ZOOM[o.size] !== 1 ? ZOOM[o.size] : '';
  const url = FONT_CSS[o.font];
  if (url && !document.querySelector(`link[data-font="${o.font}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; l.dataset.font = o.font; document.head.append(l);
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0c0c0d' : '#ffffff');
}

export function renderLook() {
  const o = cur();
  for (const [id, k] of GROUPS) $(id).querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === o[k]));
  $('lMotion').checked = o.motion !== 'off';
}

function set(k, v) { S.prefs.look = {...cur(), [k]:v, v:2}; putPrefs(); applyLook(); renderLook(); }

export function initLook() {
  $('lAccent').innerHTML = ACCENTS.map(([v, name, c]) => `<button type="button" data-v="${v}" style="--sw:${c}" aria-label="${name}" title="${name}"></button>`).join('');
  for (const [id, k] of GROUPS) $(id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) set(k, b.dataset.v); });
  $('lMotion').addEventListener('change', e => set('motion', e.target.checked ? 'on' : 'off'));
  $('lReset').addEventListener('click', () => { S.prefs.look = {...LOOK, v:2}; putPrefs(); applyLook(); renderLook(); });
  sys.addEventListener('change', applyLook);
  new MutationObserver(applyLook).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  applyLook(); renderLook();
}
