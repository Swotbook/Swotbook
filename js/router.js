/* Tabs. Each tab is a section with id p-<name>; the URL hash remembers the open tab. */
import { $ } from './util.js';
import { enterPane, moveTabIndicator } from './motion.js';

export const TABS = ['welcome', 'today', 'cards', 'questions', 'subjects', 'plan', 'study', 'exam', 'quiz', 'homework', 'exams', 'progress', 'prefs'];
const OLD = {overview:'today', learn:'subjects', topics:'subjects', history:'progress', more:'prefs'};
const guards = [], navs = [], enter = {}; let gate = t => t, first = true;
export const setGuard = f => { guards.push(f); };   // lets a study session or exam question redirect or end itself
export const setNavFor = f => { navs.push(f); };    // which tab button lights up for hidden panes
export const setGate = f => { gate = f; };        // sends first-time visitors to the welcome screen
export const onEnter = (t, f) => { enter[t] = f; };   // tabs drawn only while open are drawn as they open

export function go(t, push) {
  t = OLD[t] || t;
  t = gate(guards.reduce((x, g) => g(x), TABS.includes(t) ? t : 'today'));
  document.body.classList.toggle('setup', t === 'welcome');
  const was = TABS.find(x => !$('p-' + x).hidden);
  TABS.forEach(x => { $('p-' + x).hidden = x !== t; });
  enter[t]?.();
  const lit = navs.reduce((x, f) => f(x), t);
  document.querySelectorAll('.navrow [data-go]').forEach(b => b.setAttribute('aria-selected', b.dataset.go === lit));
  document.querySelectorAll('.hicon[data-go]').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === lit));
  document.querySelector('.nav-more')?.classList.toggle('on', !['today', 'cards', 'questions', 'subjects'].includes(lit));   // phones: the open section is under More
  moveTabIndicator(first);
  if (first || was !== t) enterPane($('p-' + t));
  first = false;
  if (push !== false && !['study', 'exam', 'quiz', 'welcome'].includes(t)) { try { history.replaceState(null, '', '#' + t); } catch (_) {} }
  window.scrollTo({top:0});
}
export function initRouter() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  window.addEventListener('hashchange', () => go(location.hash.slice(1), false));
  window.addEventListener('resize', () => moveTabIndicator(true));
  document.fonts?.ready.then(() => moveTabIndicator(true));
}
