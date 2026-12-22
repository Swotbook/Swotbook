/* Saved data: kept in this browser, and in your Claude account when the page runs there.
   S is one object that is never replaced, so every module can import it directly. */
import { $, T0 } from './util.js';
import { topicRef } from './course.js';

const LS = 'alevel-revision-v1';
const normP = o => { const p = Object.assign({exam:'', target:12, newPerDay:15, choice:{}, exams:{}, course:null, year:0, timer:'on'}, o || {}); p.choice = {...(p.choice || {})}; p.exams = {...(p.exams || {})}; p.course = p.course && typeof p.course === 'object' ? {...p.course} : null; return p; };
/* my: flashcards you made · decks: the decks you made to put them in (js/decks.js)
   exq: your exam question attempts · myq: questions you added from real papers · qz: quiz rounds
   ev: calendar events (mocks, deadlines, busy days, holidays), see js/views/calendar.js */
const fromObj = o => ({hw:o.hw || [], ev:o.ev || [], sess:o.sess || [], conf:o.conf || {}, known:o.known || {}, my:o.my || [], decks:o.decks || [], srs:o.srs || {}, stats:{days:{...(o.stats?.days || {})}}, prefs:normP(o.prefs), exq:o.exq || [], myq:o.myq || [], qz:o.qz || []});

export const S = fromObj({});
export function replaceS(o) { const n = fromObj(o); for (const k of Object.keys(n)) S[k] = n[k]; }
try { const raw = localStorage.getItem(LS); if (raw) replaceS(JSON.parse(raw)); } catch (e) {}
/* other modules (cloud sync) can ask to hear about every save */
const saveHooks = [];
export const onSave = f => saveHooks.push(f);
export const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} saveHooks.forEach(f => f()); };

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
export function putMany(pairs) {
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
export function putAll() {
  S.hw.forEach(h => put('h-' + h.id, h)); S.sess.forEach(s => put('s-' + s.id, s)); S.my.forEach(c => put('c-' + c.id, c)); S.decks.forEach(d => put('d-' + d.id, d));
  S.exq.forEach(x => put('x-' + x.id, x)); S.myq.forEach(q => put('q-' + q.id, q)); S.qz.forEach(z => put('z-' + z.id, z)); S.ev.forEach(v => put('e-' + v.id, v));
  put('conf', {map:S.conf}); put('known', {map:S.known}); put('srs', {map:S.srs}); put('stats', {days:S.stats.days}); putPrefs();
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
