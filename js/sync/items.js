/* Cloud sync, part 1: splitting saved data into small items and merging changes.
   Each homework task, session, deck and card you made, topic rating, flashcard schedule, exam date and setting
   is one item with its own "last changed" time, so two devices can change different things without
   overwriting each other. When both changed the same item, the newer change wins.
   Flashcard counts per day are stored per device and added together. */
import { S } from '../store.js';
import { uid } from '../util.js';

const LS = 'alevel-sync-v1';
const ZERO = {n:0, ok:0, nw:0};
const add = (a = ZERO, b = ZERO) => ({n:(a.n || 0) + (b.n || 0), ok:(a.ok || 0) + (b.ok || 0), nw:(a.nw || 0) + (b.nw || 0)});
const sub = (a = ZERO, b = ZERO) => ({n:Math.max(0, (a.n || 0) - (b.n || 0)), ok:Math.max(0, (a.ok || 0) - (b.ok || 0)), nw:Math.max(0, (a.nw || 0) - (b.nw || 0))});

/* device: this browser's id · snap: last saved JSON of each item · stamps: when each item last changed (ms;
   0 = data from before sync existed) · dirty: items waiting to upload · others: other devices' daily card counts
   · lastPull: server time of the newest change already downloaded · user: account this browser last synced with */
function load() {
  try { const o = JSON.parse(localStorage.getItem(LS)); if (o && o.device) return {stamps:{}, snap:null, dirty:{}, others:{}, lastPull:null, user:null, ...o}; } catch (e) {}
  return {device:uid(), stamps:{}, snap:null, dirty:{}, others:{}, lastPull:null, user:null};
}
export const st = load();
export const saveSync = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };
export const pendingCount = () => Object.keys(st.dirty).length;

/* settings that joined the account later: your calendar's plan, whether you've done the weak-spot check, topics you
   haven't learned yet, your buddy and its outfit, whether new cards are shown before they're asked, whether the
   ready-made decks join your daily review, whether Year 2 topics do too (y2), and that Maths ratings have moved to its
   newer topics (split), and which subjects you answer on paper (paper) */
const LATER = ['plan', 'diag', 'later', 'pet', 'pip', 'meet', 'ready', 'y2', 'split', 'paper'];

const othersSum = d => Object.values(st.others[d] || {}).reduce((a, b) => add(a, b), ZERO);

/* everything in S as {key: value} */
function itemsOf() {
  const m = {};
  S.hw.forEach(h => { m['hw:' + h.id] = h; });
  S.ev.forEach(v => { m['ev:' + v.id] = v; });
  S.sess.forEach(s => { m['sess:' + s.id] = s; });
  S.my.forEach(c => { m['card:' + c.id] = c; });
  S.decks.forEach(d => { m['deck:' + d.id] = d; });
  S.exq.forEach(x => { m['exq:' + x.id] = x; });
  S.myq.forEach(q => { m['myq:' + q.id] = q; });
  S.qz.forEach(z => { m['quiz:' + z.id] = z; });
  for (const [k, v] of Object.entries(S.conf)) if (v) m['conf:' + k] = v;
  for (const [k, v] of Object.entries(S.srs)) if (v) m['srs:' + k] = v;
  for (const [d, v] of Object.entries(S.stats.days)) { const mine = sub(v, othersSum(d)); if (mine.n || mine.ok || mine.nw) m[`stat:${d}:${st.device}`] = mine; }
  const p = S.prefs;
  if (p.target !== undefined && p.target !== '') m['pref:target'] = +p.target;
  if (p.newPerDay !== undefined && p.newPerDay !== '') m['pref:newPerDay'] = +p.newPerDay;
  if (p.course) m['pref:course'] = p.course;
  if (p.year) m['pref:year'] = +p.year;
  if (p.timer && p.timer !== 'on') m['pref:timer'] = p.timer;
  if (p.focusMins) m['pref:focusMins'] = +p.focusMins;
  if (p.goal) m['pref:goal'] = +p.goal;
  for (const k of LATER) if (p[k]) m['pref:' + k] = p[k];
  for (const [k, v] of Object.entries(p.choice || {})) if (v) m['choice:' + k] = v;
  for (const [k, v] of Object.entries(p.exams || {})) if (v && (v.d || v.s)) m['exam:' + k] = v;
  return m;
}

/* the first time: everything already here counts as "old data", waiting to upload */
export function baseline() {
  if (st.snap) return;
  st.snap = {};
  for (const [k, v] of Object.entries(itemsOf())) { st.snap[k] = JSON.stringify(v); st.stamps[k] = 0; st.dirty[k] = 1; }
  saveSync();
}

/* compare S with the last snapshot; stamp and queue whatever changed. Returns how many changed. */
export function track() {
  if (!st.snap) baseline();
  const cur = itemsOf(), now = Date.now(); let n = 0;
  /* the first time those are seen on a device that already syncs they count as old data, so anything newer in the
     account wins and one device's plan can't wipe another's */
  if (!st.later) { st.later = 1; for (const k of LATER.map(x => 'pref:' + x)) if (k in cur && !(k in st.snap)) { st.snap[k] = JSON.stringify(cur[k]); st.stamps[k] = 0; st.dirty[k] = 1; n++; } }
  for (const [k, v] of Object.entries(cur)) {
    const j = JSON.stringify(v);
    if (st.snap[k] !== j) { st.snap[k] = j; st.stamps[k] = now; st.dirty[k] = 1; n++; }
  }
  for (const k of Object.keys(st.snap)) if (!(k in cur)) { delete st.snap[k]; st.stamps[k] = now; st.dirty[k] = 1; n++; }
  if (n) saveSync();
  return n;
}

/* rows waiting to upload */
export function pending() {
  return Object.keys(st.dirty).map(k => ({
    key:k, value:k in st.snap ? JSON.parse(st.snap[k]) : null, deleted:!(k in st.snap),
    updated_at:new Date(st.stamps[k] || 0).toISOString(), _t:st.stamps[k]
  }));
}
/* uploaded: clear them, unless they changed again meanwhile */
export function markPushed(rows) { rows.forEach(r => { if (st.stamps[r.key] === r._t) delete st.dirty[r.key]; }); saveSync(); }

/* after the first download, old data that nobody else had becomes "changed now" */
export function stampLegacy() {
  const now = Date.now();
  for (const k of Object.keys(st.stamps)) if (st.stamps[k] === 0) { st.stamps[k] = now; if (k in st.snap) st.dirty[k] = 1; }
  saveSync();
}

/* a new account on this browser: upload everything here to it */
export function switchUser(id) {
  if (st.user === id) return;
  st.user = id; st.lastPull = null; st.others = {};
  for (const k of Object.keys(st.snap || {})) st.dirty[k] = 1;
  saveSync();
}

/* put one item into S (value undefined = remove it) */
function setItem(key, v) {
  const i = key.indexOf(':'), p = key.slice(0, i), id = key.slice(i + 1);
  const list = name => {
    const L = S[name].filter(x => x.id !== id);
    if (v !== undefined) { const at = S[name].findIndex(x => x.id === id); L.splice(at < 0 ? L.length : at, 0, v); }
    S[name] = L;
  };
  const map = (obj, val) => { const o = {...obj}; if (val === undefined) delete o[id]; else o[id] = val; return o; };
  switch (p) {
    case 'hw': list('hw'); break;
    case 'ev': list('ev'); break;
    case 'sess': list('sess'); break;
    case 'card': list('my'); break;
    case 'deck': list('decks'); break;
    case 'exq': list('exq'); break;
    case 'myq': list('myq'); break;
    case 'quiz': list('qz'); break;
    case 'conf': S.conf = map(S.conf, v); break;
    case 'srs': S.srs = map(S.srs, v); break;
    case 'pref': if (v !== undefined) S.prefs[id] = v; else if (id === 'timer') S.prefs.timer = 'on'; break;   // 'on' is never stored
    case 'choice': S.prefs.choice = map(S.prefs.choice, v); break;
    case 'exam': S.prefs.exams = map(S.prefs.exams, v); break;
  }
}

/* merge downloaded rows into S. Returns true if anything on screen changed. */
export function applyRemote(rows) {
  let changed = false;
  for (const r of rows) {
    const k = r.key, t = Date.parse(r.updated_at), lt = st.stamps[k];
    if (k.startsWith('stat:')) {                     // another device's flashcard counts for a day
      const [, d, dev] = k.split(':');
      if (dev === st.device || (lt !== undefined && lt >= t)) continue;
      const old = st.others[d]?.[dev] || ZERO, nv = r.deleted ? ZERO : r.value;
      st.others[d] = {...(st.others[d] || {}), [dev]:nv};
      S.stats = {days:{...S.stats.days, [d]:add(sub(S.stats.days[d], old), nv)}};
      st.stamps[k] = t; changed = true; continue;
    }
    if (lt !== undefined && lt !== 0 && lt >= t) continue;       // ours is the same or newer
    if (lt === 0 && k in st.snap && k.startsWith('srs:') && !r.deleted) {
      /* old data on both sides: keep the flashcard that has been reviewed more */
      if ((JSON.parse(st.snap[k]).r || 0) > (r.value?.r || 0)) { st.stamps[k] = Date.now(); st.dirty[k] = 1; continue; }
    }
    if (!r.deleted || k in st.snap) changed = true;
    setItem(k, r.deleted ? undefined : r.value);
    if (r.deleted) delete st.snap[k]; else st.snap[k] = JSON.stringify(r.value);
    st.stamps[k] = t; delete st.dirty[k];
  }
  saveSync();
  return changed;
}
