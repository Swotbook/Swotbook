/* Saved data: kept in this browser, and in your Claude account when the page runs there.
   S is one object that is never replaced, so every module can import it directly. */
import { $, T0 } from './util.js';
import { topicRef } from './course.js';

const LS = 'alevel-revision-v1';
const normP = o => { const p = Object.assign({exam:'', target:12, newPerDay:15, choice:{}, exams:{}}, o || {}); p.choice = {...(p.choice || {})}; p.exams = {...(p.exams || {})}; return p; };
const fromObj = o => ({hw:o.hw || [], sess:o.sess || [], conf:o.conf || {}, known:o.known || {}, my:o.my || [], srs:o.srs || {}, stats:{days:{...(o.stats?.days || {})}}, prefs:normP(o.prefs)});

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

/* topic names depend on the options you chose */
export const label = (k, t) => S.prefs.choice?.[k + '-' + t] || t;
export const topicLabel = id => { const r = topicRef(id); return r ? label(r.k, r.t) : ''; };

/* ---------- account sync ---------- */
let col = null, loaded = false;
const chains = {}, timers = {};
export function put(docId, body) {
  saveLocal();
  if (!col || !loaded) return;
  chains[docId] = (chains[docId] || Promise.resolve())
    .then(() => body === null ? col.doc(docId).delete() : col.doc(docId).set(body))
    .catch(e => setStatus(e && e.code === 'quota_exceeded' ? 'Storage is full: delete old sessions to keep saving online.' : 'Couldn’t save online just now; kept in this browser.'));
}
const later = (docId, fn, ms = 800) => { saveLocal(); clearTimeout(timers[docId]); timers[docId] = setTimeout(() => put(docId, fn()), ms); };
export const putConf = () => later('conf', () => ({map:S.conf}));
export const putSrs = () => later('srs', () => ({map:S.srs}), 1000);
export const putStats = () => later('stats', () => ({days:S.stats.days}), 1000);
export const putPrefs = () => put('prefs', JSON.parse(JSON.stringify(S.prefs)));
export function putAll() {
  S.hw.forEach(h => put('h-' + h.id, h)); S.sess.forEach(s => put('s-' + s.id, s)); S.my.forEach(c => put('c-' + c.id, c));
  put('conf', {map:S.conf}); put('known', {map:S.known}); put('srs', {map:S.srs}); put('stats', {days:S.stats.days}); putPrefs();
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
    const hasLocal = S.hw.length || S.sess.length || S.my.length || Object.keys(S.conf).length || Object.keys(S.srs).length;
    if (first && snap.empty && hasLocal) putAll();
    else if (!snap.empty) {
      const o = {hw:[], sess:[], my:[]};
      for (const d of snap.docs) {
        const v = d.data(); if (!v) continue; const id = d.id;
        if (id.startsWith('h-')) o.hw.push({...v}); else if (id.startsWith('s-')) o.sess.push({...v}); else if (id.startsWith('c-')) o.my.push({...v});
        else if (id === 'conf') o.conf = {...(v.map || {})}; else if (id === 'known') o.known = {...(v.map || {})}; else if (id === 'srs') o.srs = {...(v.map || {})};
        else if (id === 'stats') o.stats = {days:{...(v.days || {})}}; else if (id === 'prefs') o.prefs = v;
      }
      replaceS(o); migrateKnown();
    }
    setStatus('Saved to your account. Open this page on any device to see the same data.');
    saveLocal(); refresh();
  }, () => { clearTimeout(timer); setStatus('Online saving unavailable; saved in this browser only.'); });
}
