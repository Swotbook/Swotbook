/* Tabs. Each tab is a section with id p-<name>; the URL hash remembers the open tab. */
import { $ } from './util.js';
import { enterPane, moveTabIndicator } from './motion.js';
import { sfx, soft } from './sound.js';

export const TABS = ['welcome', 'today', 'cards', 'questions', 'subjects', 'plan', 'study', 'exam', 'quiz', 'practice', 'match', 'mock', 'homework', 'exams', 'prep', 'progress', 'prefs'];
const OLD = {overview:'today', learn:'subjects', topics:'subjects', history:'progress', more:'prefs'};
const FOCUS = ['study', 'exam', 'quiz', 'practice', 'match', 'mock'];   // screens you work in, opened from another tab
const guards = [], navs = [], enter = {}; let gate = t => t, first = true;
export const setGuard = f => { guards.push(f); };   // lets a study session or exam question redirect or end itself
export const setNavFor = f => { navs.push(f); };    // which tab button lights up for hidden panes
export const setGate = f => { gate = f; };        // sends first-time visitors to the welcome screen
export const onEnter = (t, f) => { (enter[t] ||= []).push(f); };   // tabs drawn only while open are drawn as they open

/* Back, or an edge swipe on a phone. Each tab is a step in the browser's history, and so is anything opened on top of
   one: a deck, the card maker, a study session. `over` holds how to close each of those, in the order they opened, so
   Back closes the top one. Every step remembers how many were open (over), and how many of those were opened before
   the last change of tab (base). In the copy inside Claude the page isn't in charge of the history, so nothing is added. */
let over = [], inFocus = false;
const at = () => (to ?? location.hash).slice(1) || 'today';
/* The browser takes a moment to step back. Until it has (going), whatever comes next waits its turn in `later`. `now` is
   the step you'll be on once all of it is done, and `to` its address */
let going = 0, now = null, to = null, backs = 0; const later = [];
function turn(state, f, url) { if (going) { later.push(f); now = state; if (url) to = url; } else f(); }
const add = (state, url = '') => turn(state, () => { try { history.pushState(state, '', url); } catch (_) {} }, url);
const swap = (state, url) => turn(state, () => { try { history.replaceState(state, '', url); } catch (_) {} }, url);
/* changes the address of the step you're on, and nothing else about it */
export const readdress = url => turn(now, () => { try { history.replaceState(history.state, '', url); } catch (_) {} }, url);
const back = (n, state) => { backs++; turn(state, () => { going = setTimeout(settled, 1000); history.go(-n); }); now = state; };
function settled() { clearTimeout(going); going = 0; while (later.length && !going) later.shift()(); if (!going) now = to = null; }
export function setOver(closers) {
  if (window.claude) return;
  const had = over.length, n = closers.length, st = now || history.state || {}, base = st.base || 0, up = (st.over || 0) - Math.max(n, base), here = {over:n, base:n};
  over = closers;
  for (let i = had + 1; i <= n; i++) add({over:i, base});
  if (n >= had) return;
  if (up > 0) back(up, {over:st.over - up, base});
  else if (st.over > n) turn(here, () => history.replaceState(here, ''));
}
const leaveFocus = () => { inFocus = false; go(at(), false); };
/* A pop-up is a step of its own on top of all that, so Back closes it and leaves the page under it as it was. Open one
   with popUp and close it with popDown: what's left of the click may open another page, which has to wait for this step
   to go. Esc closes one by itself */
const ups = [], heard = new WeakSet();
export function popUp(d) {
  if (d.open) return;
  if (!heard.has(d)) { heard.add(d); d.addEventListener('close', () => { if (!d.open) { soft('shut'); stepOff(d); } }); }
  d.showModal(); sfx('sheet'); if (window.claude) return;
  const under = now || history.state || {over:over.length, base:over.length};
  ups.push({d, under}); add({...under, up:ups.length});
}
export function popDown(d) { if (d.open) d.close(); stepOff(d); }
function stepOff(d) { const i = ups.findIndex(x => x.d === d); if (i >= 0) back(1, ups.splice(i, 1)[0].under); }

/* A friend's link, to a deck or a challenge, opens over the page you're on and leaves it as it was. Once it's been dealt
   with it comes out of the address, so going back or reloading doesn't ask again. d: its pop-up, whose own step has the
   same address, so that goes first */
const link = () => /^#(deck|beat)=/.test(location.hash);
export function dealtWith(d) {
  if (!link()) return;
  const t = document.body.dataset.tab; popDown(d); readdress('#' + (t === 'welcome' || FOCUS.includes(t) ? 'today' : t));
}

export const moved = () => !first;   // you've already picked a tab, before the page finished starting
export function go(t, push) {
  t = OLD[t] || t;
  t = gate(guards.reduce((x, g) => g(x), TABS.includes(t) ? t : 'today'));
  document.body.classList.toggle('setup', t === 'welcome');
  document.body.classList.toggle('focusing', FOCUS.includes(t));   // phones: just the work, no header or tab bar
  document.body.dataset.tab = t;
  const was = TABS.find(x => !$('p-' + x).hidden), focus = FOCUS.includes(t), left = inFocus && !focus, had = backs;
  if (focus && !inFocus) { inFocus = true; setOver([...over, leaveFocus]); }
  if (left) { inFocus = false; if (at() === t) setOver(over.slice(0, -1)); else over = over.slice(0, -1); }   // back to where it was opened from
  TABS.forEach(x => { $('p-' + x).hidden = x !== t; });
  enter[t]?.forEach(f => f());
  const lit = navs.reduce((x, f) => f(x), t);
  document.querySelectorAll('.navrow [data-go]').forEach(b => b.setAttribute('aria-selected', b.dataset.go === lit));
  document.querySelectorAll('.hicon[data-go]').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === lit));
  document.querySelector('.nav-more')?.classList.toggle('on', !['today', 'cards', 'questions', 'subjects'].includes(lit));   // phones: the open section is under More
  moveTabIndicator(first);
  if (first || was !== t) enterPane($('p-' + t));
  if (focus && was !== t) document.querySelectorAll('.toast.notice').forEach(x => x.remove());   // a message about the last thing would sit over this one
  if (push !== false && !focus && t !== 'welcome' && at() !== t) {
    const st = {over:over.length, base:over.length}, url = '#' + t;
    if (backs === had && (first || left || window.claude)) swap(st, url); else add(st, url);   // in place of the screen you were working in, unless its step has just gone
  }
  first = false;
  window.scrollTo({top:0, behavior:'instant'});
}
export function initRouter() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  if (!window.claude) { try { history.scrollRestoration = 'manual'; if (history.state?.over || history.state?.up) history.replaceState(null, ''); } catch (_) {} }
  window.addEventListener('popstate', e => {
    if (going) return settled();   // our own step back, after something was closed with its button
    if (ups.length > (e.state?.up || 0)) { while (ups.length > (e.state?.up || 0)) ups.pop().d.close(); return; }
    if (link()) return;
    if (e.state?.up > ups.length) history.replaceState({...e.state, up:ups.length}, '');   // Forward, to a pop-up that's gone
    for (let k = over.length - (e.state?.over || 0); k > 0; k--) { const f = over.pop(); f(); if (f === leaveFocus && inFocus) break; }   // stops if you choose to stay in a question
    const n = over.length; if (history.state?.over > n) history.replaceState({over:n, base:Math.min(n, history.state.base || 0)}, '');   // something this step remembers has been closed since
  });
  window.addEventListener('hashchange', () => { if (!link()) go(location.hash.slice(1), false); });
  window.addEventListener('resize', () => moveTabIndicator(true));
  document.fonts?.ready.then(() => moveTabIndicator(true));
}
