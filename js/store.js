/* Saved data: kept in this browser, and in your Claude account when the page runs there.
   S is one object that is never replaced, so every module can import it directly. */
import { $, T0 } from './util.js';
import { topicRef } from './course.js';
import { merge } from './merge.js';
import { clean } from './clean.js';
import { read, write, drop, changedHands, stopSaving } from './local.js';

const LS = 'alevel-revision-v1';
const normP = o => { const p = Object.assign({exam:'', target:12, newPerDay:15, choice:{}, exams:{}, course:null, year:0, timer:'on'}, o || {}); p.choice = {...(p.choice || {})}; p.exams = {...(p.exams || {})}; p.course = p.course && typeof p.course === 'object' ? {...p.course} : null; return p; };
/* my: flashcards you made · decks: the decks you made to put them in (js/decks.js)
   exq: your exam question attempts · myq: questions you added from real papers · qz: quiz rounds
   ev: calendar events (mocks, deadlines, busy days, holidays), see js/views/calendar.js */
const fromObj = x => { const o = clean(x); return {hw:o.hw, ev:o.ev, sess:o.sess, conf:o.conf, known:o.known, my:o.my, decks:o.decks, srs:o.srs, stats:o.stats, prefs:normP(o.prefs), exq:o.exq, myq:o.myq, qz:o.qz}; };

export const S = fromObj({});
export function replaceS(o) { const n = fromObj(o); for (const k of Object.keys(n)) S[k] = n[k]; }
let base = read(LS);   // the save this tab last read or wrote, to compare with when another tab has saved since
try { if (base) replaceS(JSON.parse(base)); } catch (e) {}

/* ---------- saving in this browser ---------- */
/* other modules (cloud sync) can ask to hear about every save */
const saveHooks = [];
export const onSave = f => saveHooks.push(f);
/* why this browser isn't keeping your progress: '' when it is, 'blocked' when it won't save anything, 'full' when there's no room */
export let trouble = '';
const told = [];
export const onTrouble = f => told.push(f);
function setTrouble(t) { if (t === trouble) return; trouble = t; told.forEach(f => f(t)); }
if (write('swotbook-test', '1')) drop('swotbook-test'); else trouble = base === null ? 'blocked' : 'full';

/* You can have Swotbook open in more than one tab. Before a tab saves, and when you come back to it, it takes in whatever
   the others have saved, so nothing done in one is lost by using another. True if anything had changed */
let gone = false;
export function catchUp() {
  if (!gone && changedHands()) { gone = true; stopSaving(); location.reload(); }   // signed out and cleared in another tab
  const raw = gone ? null : read(LS); if (raw === null || raw === base) return false;
  try { merge(S, fromObj(JSON.parse(base || '{}')), fromObj(JSON.parse(raw))); } catch (e) { return false; }
  base = raw; return true;
}
/* the same, and draws the page again if anything came in */
export function takeIn() { const came = catchUp(); if (came) setTimeout(fresh); return came; }
export function saveLocal() {
  takeIn(); if (gone) return;
  const now = JSON.stringify(S);
  if (write(LS, now)) { base = now; setTrouble(''); } else setTrouble(trouble === 'blocked' ? 'blocked' : 'full');
  saveHooks.forEach(f => f());
}
/* the screen, after another tab's changes have come in */
let seen = '';
const look = () => JSON.stringify([S.prefs.course, S.prefs.y2, S.prefs.year]);
function fresh() { const now = look(), same = now === seen; seen = now; if (same) refresh(); else reloaded(); }
export function watchTabs() {
  seen = look();
  const check = () => { if (!document.hidden && catchUp()) fresh(); };
  addEventListener('storage', check);
  addEventListener('pageshow', check); addEventListener('focus', check); document.addEventListener('visibilitychange', check);
}

/* other modules ask for a full redraw through refresh() */
const listeners = [];
export const onRefresh = f => listeners.push(f);
export const refresh = () => listeners.forEach(f => f());
export const setStatus = t => { $('status').textContent = t; };

/* after saved data is swapped in (restore, or the Claude copy loading), the course may need reloading first */
let afterReplace = () => refresh();
export const setAfterReplace = f => { afterReplace = f; };
export const reloaded = () => afterReplace();

/* topic names depend on the options you chose */
export const label = (k, t) => S.prefs.choice?.[k + '-' + t] || t;
export const topicLabel = id => { const r = topicRef(id); return !r ? '' : r.own ? r.t : label(r.k, r.t); };

/* ---------- account sync ---------- */
let col = null, loaded = false;
const chains = {}, timers = {};
export function put(docId, body) { putMany([[docId, body]]); }
/* several docs at once: one save in this browser, then each one online */
const LIST = {h:'hw', s:'sess', c:'my', d:'decks', x:'exq', q:'myq', z:'qz', e:'ev'};
export function putMany(pairs) {
  /* something you're part way through (a quiz round, say) goes back in its list if another device's changes have swapped it out */
  for (const [docId, body] of pairs) { const L = docId[1] === '-' && body?.id && S[LIST[docId[0]]]; if (L && !L.includes(body)) { const i = L.findIndex(x => x?.id === body.id); if (i < 0) L.push(body); else L[i] = body; } }
  saveLocal();
  if (!col || !loaded) return;
  for (const [docId, body] of pairs) chains[docId] = (chains[docId] || Promise.resolve())
    .then(() => body === null ? col.doc(docId).delete() : col.doc(docId).set(body))
    .catch(e => setStatus(e && e.code === 'quota_exceeded' ? 'Storage is full: delete old sessions to keep saving online.' : 'Couldn’t save online just now; kept in this browser.'));
}
const later = (docId, fn, ms = 800) => { saveLocal(); clearTimeout(timers[docId]); timers[docId] = setTimeout(() => put(docId, fn()), ms); };
export const putConf = () => later('conf', () => ({map:S.conf}));
export const putSrs = () => later('srs', () => ({map:S.srs}), 1000);
export const putStats = () => later('stats', () => ({days:S.stats.days}), 1000);
export const putPrefs = () => put('prefs', JSON.parse(JSON.stringify(S.prefs)));
const docs = () => Object.entries(LIST).flatMap(([p, k]) => S[k].map(x => [p + '-' + x.id, x]));
export function putAll(gone = []) {
  putMany([...gone, ...docs(), ['conf', {map:S.conf}], ['known', {map:S.known}], ['srs', {map:S.srs}], ['stats', {days:S.stats.days}], ['prefs', JSON.parse(JSON.stringify(S.prefs))]]);
}
/* a backup takes the place of everything here. Returns a function that puts it all back */
export function restore(o) {
  const was = JSON.stringify(S), old = docs().map(x => x[0]); replaceS(o);
  const kept = new Set(docs().map(x => x[0])); putAll(old.filter(d => !kept.has(d)).map(d => [d, null])); reloaded();
  return () => restore(JSON.parse(was));
}

/* data saved before you could choose subjects belongs to the original three: keep it working */
export function adoptLegacy(legacy) {
  if (S.prefs.course) return false;
  const has = S.hw.length || S.sess.length || S.my.length || S.decks.length || Object.keys(S.conf).length || Object.keys(S.srs).length || Object.keys(S.prefs.exams).length;
  if (!has) return false;
  S.prefs.course = {...legacy};
  if (!S.prefs.year) { const ys = Object.values(S.prefs.exams).map(e => +String(e.d || '').slice(0, 4)).filter(Boolean); S.prefs.year = ys.length ? Math.max(...ys) : 2028; }
  saveLocal(); return true;
}

/* the first flashcard version stored known/again flags: turn them into schedule entries once */
export function migrateKnown() {
  if (Object.keys(S.srs).length || !Object.keys(S.known || {}).length) return;
  const m = {};
  for (const [id, v] of Object.entries(S.known)) m[id] = {i:v === 1 ? 1 : 0, e:2.5, r:1, l:0, d:T0()};
  S.srs = m; putSrs();
}

export async function connect() {
  if (!window.claude?.use) return;
  const db = await window.claude.use('db'), user = await window.claude.use('user');
  if (!db || !user) return;
  const id = await user.id(); if (!id) return;
  col = db.collection('data/users/' + id);
  setStatus('Connecting to your saved data…');
  const timer = setTimeout(() => { if (!loaded) setStatus('Can’t reach your saved data yet; showing what’s in this browser.'); }, 10000);
  col.onSnapshot(snap => {
    if (snap.metadata.fromCache && !loaded) return;
    const first = !loaded; loaded = true; clearTimeout(timer);
    const hasLocal = S.hw.length || S.ev.length || S.sess.length || S.my.length || S.decks.length || S.exq.length || S.myq.length || S.qz.length || Object.keys(S.conf).length || Object.keys(S.srs).length;
    if (first && snap.empty && hasLocal) putAll();
    else if (!snap.empty) {
      const o = {hw:[], ev:[], sess:[], my:[], decks:[], exq:[], myq:[], qz:[]};
      for (const d of snap.docs) {
        const v = d.data(); if (!v) continue; const id = d.id;
        if (id.startsWith('h-')) o.hw.push({...v}); else if (id.startsWith('s-')) o.sess.push({...v}); else if (id.startsWith('c-')) o.my.push({...v}); else if (id.startsWith('d-')) o.decks.push({...v});
        else if (id.startsWith('x-')) o.exq.push({...v}); else if (id.startsWith('q-')) o.myq.push({...v}); else if (id.startsWith('z-')) o.qz.push({...v}); else if (id.startsWith('e-')) o.ev.push({...v});
        else if (id === 'conf') o.conf = {...(v.map || {})}; else if (id === 'known') o.known = {...(v.map || {})}; else if (id === 'srs') o.srs = {...(v.map || {})};
        else if (id === 'stats') o.stats = {days:{...(v.days || {})}}; else if (id === 'prefs') o.prefs = v;
      }
      replaceS(o); migrateKnown();
    }
    setStatus('Saved to your account. Open this page on any device to see the same data.');
    saveLocal(); reloaded();
  }, () => { clearTimeout(timer); setStatus('Online saving unavailable; saved in this browser only.'); });
}
