/* Cloud sync, part 1: splitting saved data into small items and merging changes.
   Each homework task, session, deck and card you made, topic rating, flashcard schedule, exam date and setting
   is one item with its own "last changed" time, so two devices can change different things without
   overwriting each other. When both changed the same item, the newer change wins.
   Flashcard counts per day are stored per device and added together.
   Each account's progress stays its own: when a different one signs in on this browser, nothing here goes to it (swap). */
import { S, takeIn } from '../store.js';
import { uid } from '../util.js';
import { read, write, load, keep, wipe, handOver, changedHands } from '../local.js';
import { LISTS, pref, oneExam, oneCard, oneRating, oneCount } from '../clean.js';

const LS = 'alevel-sync-v1', ASIDE = 'swotbook-aside', COPY = 'swotbook-other';
const ZERO = {n:0, ok:0, nw:0};
const add = (a = ZERO, b = ZERO) => ({n:(a.n || 0) + (b.n || 0), ok:(a.ok || 0) + (b.ok || 0), nw:(a.nw || 0) + (b.nw || 0)});
const sub = (a = ZERO, b = ZERO) => ({n:Math.max(0, (a.n || 0) - (b.n || 0)), ok:Math.max(0, (a.ok || 0) - (b.ok || 0)), nw:Math.max(0, (a.nw || 0) - (b.nw || 0))});

/* a fingerprint of an item's JSON: enough to tell that it has changed, without keeping a second copy of everything */
function print(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const mark = v => print(JSON.stringify(v));

/* device: this browser's id · snap: the fingerprint of each item as last saved · stamps: when each item last changed (ms;
   0 = data from before sync existed) · dirty: items waiting to upload · others: other devices' daily card counts
   · lastPull: server time of the newest change already downloaded · user: account this browser last synced with */
const blank = () => ({v:2, device:uid(), stamps:{}, snap:null, dirty:{}, others:{}, lastPull:null, user:null});
export const st = {};
let last;
/* reads it, and reads it again whenever another tab has saved it since */
function fresh() {
  const raw = read(LS); if (st.device && raw === last) return;
  let o = null; try { o = JSON.parse(raw); } catch (e) {}
  if (st.device && !o?.device) return;   // nothing there any more: carry on with what's in memory
  last = raw; for (const k of Object.keys(st)) delete st[k];
  Object.assign(st, blank(), o?.device ? o : {});
  if (o?.device && o.v !== 2) { st.v = 2; if (st.snap) for (const k of Object.keys(st.snap)) st.snap[k] = print(st.snap[k]); }   // it used to keep the whole of each item
}
fresh();
export const saveSync = () => { const j = JSON.stringify(st); if (write(LS, j)) last = j; };
export const pendingCount = () => Object.keys(st.dirty).length;

/* settings that joined the account later: your calendar's plan, whether you've done the weak-spot check, topics you
   haven't learned yet, your buddy and its outfit, whether new cards are shown before they're asked, whether the
   ready-made decks join your daily review, whether Year 2 topics do too (y2), and that Maths ratings have moved to its
   newer topics (split), which subjects you answer on paper (paper), and your journey (js/journey.js): the grades you're
   aiming for (or that you'd rather not be asked: aims), the ones you've had, what they're for, when each topic turned green and
   this week's topics */
const LATER = ['plan', 'diag', 'later', 'pet', 'pip', 'meet', 'ready', 'y2', 'split', 'paper', 'aim', 'aims', 'grades', 'why', 'went', 'week', 'les', 'now'];
/* the ones that are cleared when you turn something back on, which your other devices have to hear about too */
const OFF = ['plan', 'later', 'pet', 'pip', 'meet', 'ready', 'y2', 'paper', 'aim', 'aims', 'grades', 'why', 'went', 'week', 'les', 'now'];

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
  fresh(); if (st.snap) return;
  st.snap = {};
  for (const [k, v] of Object.entries(itemsOf())) { st.snap[k] = mark(v); st.stamps[k] = 0; st.dirty[k] = 1; }
  saveSync();
}

/* compare S with the last snapshot; stamp and queue whatever changed. Returns how many changed. */
export function track() {
  if (changedHands()) return 0;   // this tab still has the last person's progress, and it's about to be loaded again
  takeIn(); baseline();   // what another tab has saved first, or this tab's older copy of it would count as a change
  const cur = itemsOf(), now = Date.now(); let n = 0;
  /* the first time those are seen on a device that already syncs they count as old data, so anything newer in the
     account wins and one device's plan can't wipe another's */
  if (!st.later) { st.later = 1; for (const k of LATER.map(x => 'pref:' + x)) if (k in cur && !(k in st.snap)) { st.snap[k] = mark(cur[k]); st.stamps[k] = 0; st.dirty[k] = 1; n++; } }
  /* always later than the change before it, even if this device's clock (or the last one's) is wrong: a phone set to next year
     would otherwise make changes that nothing could ever replace */
  const change = k => { st.stamps[k] = Math.max(now, (st.stamps[k] || 0) + 1); st.dirty[k] = 1; n++; };
  for (const [k, v] of Object.entries(cur)) { const j = mark(v); if (st.snap[k] !== j) { st.snap[k] = j; change(k); } }
  for (const k of Object.keys(st.snap)) if (!(k in cur)) { delete st.snap[k]; change(k); }
  if (n) saveSync();
  return n;
}

/* rows waiting to upload */
export function pending() {
  const cur = itemsOf();
  return Object.keys(st.dirty).map(k => ({key:k, value:cur[k] ?? null, deleted:cur[k] == null, updated_at:new Date(st.stamps[k] || 0).toISOString(), _t:st.stamps[k]}));
}
/* uploaded: clear them, unless they changed again meanwhile */
export function markPushed(rows) { fresh(); rows.forEach(r => { if (st.stamps[r.key] === r._t) delete st.dirty[r.key]; }); saveSync(); }

/* after the first download, old data that nobody else had becomes "changed now" */
export function stampLegacy() {
  const now = Date.now();
  for (const k of Object.keys(st.stamps)) if (st.stamps[k] === 0) { st.stamps[k] = now; if (k in st.snap) st.dirty[k] = 1; }
  saveSync();
}

/* the first account to sign in on this browser gets everything that's here. False if a different one has been using it */
export function switchUser(id) {
  fresh(); if (st.user === id) return true;
  if (st.user && Object.keys(itemsOf()).length) return false;
  if (st.user) Object.assign(st, blank(), {snap:{}});   // it's been used by someone else, but there's nothing left here
  st.user = id; st.lastPull = null; st.others = {};
  for (const k of Object.keys(st.snap || {})) st.dirty[k] = 1;
  saveSync(); return true;
}
/* nobody has signed in on this browser yet, so the first one to gets what's here */
export const unclaimed = () => !st.user;
/* everything up to this server time has been downloaded */
export function pulled(t) { fresh(); st.lastPull = t; saveSync(); }
/* Someone else has signed in on this browser. What's here isn't theirs, so the two are kept apart: this browser is cleared and
   starts again with their own account, and anything the last one hadn't uploaded yet waits here until that person is back (owed).
   A copy stays in this tab for as long as it's open, in case both accounts are the same person's (addOther). The page has to be
   loaded again afterwards */
export function swap(id) {
  track(); const all = load(ASIDE) || {}, rows = pending().map(({_t, ...r}) => r); if (rows.length) all[st.user] = rows;
  try { sessionStorage.setItem(COPY, JSON.stringify(S)); } catch (e) {}
  wipe('alevel-auth'); handOver(LS, JSON.stringify({...blank(), snap:{}, user:id})); if (Object.keys(all).length) handOver(ASIDE, JSON.stringify(all));
}
/* what this account did here last time and never uploaded */
export const owed = id => (load(ASIDE) || {})[id] || [];
export function paid(id) { const all = load(ASIDE) || {}; delete all[id]; keep(ASIDE, all); }
/* the other account's progress, while this tab still has it */
export const other = () => { try { const o = JSON.parse(sessionStorage.getItem(COPY)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
export const dropOther = () => { try { sessionStorage.removeItem(COPY); } catch (e) {} };

const LIST = {hw:'hw', ev:'ev', sess:'sess', card:'my', deck:'decks', exq:'exq', myq:'myq', quiz:'qz'};
const PREFS = ['target', 'newPerDay', 'course', 'year', 'timer', 'focusMins', 'goal', ...LATER];
/* what this version makes of an item from the account: undefined when it doesn't know it (a newer version's, or something broken),
   and then it's left alone rather than taken for deleted */
function checked(p, id, v) {
  if (LIST[p]) { const x = LISTS[LIST[p]](v); return x?.id === id ? x : undefined; }
  switch (p) {
    case 'conf': return oneRating(v);
    case 'srs': return oneCard(v);
    case 'pref': return PREFS.includes(id) ? pref(id, v) : undefined;
    case 'choice': return pref('choice', {[id]:v})?.[id];
    case 'exam': return oneExam(v);
  }
}
/* put one item into S (value undefined = remove it) */
function setItem(p, id, v) {
  const map = obj => { const o = {...obj}; if (v === undefined) delete o[id]; else o[id] = v; return o; };
  if (LIST[p]) {
    const name = LIST[p], at = S[name].findIndex(x => x.id === id), L = S[name].filter(x => x.id !== id);
    if (v !== undefined) L.splice(at < 0 ? L.length : at, 0, v); S[name] = L; return;
  }
  switch (p) {
    case 'conf': S.conf = map(S.conf); break;
    case 'srs': S.srs = map(S.srs); break;
    case 'pref': if (v !== undefined) S.prefs[id] = v; else if (id === 'timer') S.prefs.timer = 'on'; else if (OFF.includes(id)) delete S.prefs[id]; break;   // 'on' is never stored
    case 'choice': S.prefs.choice = map(S.prefs.choice); break;
    case 'exam': S.prefs.exams = map(S.prefs.exams); break;
  }
}

/* merge downloaded rows into S. Returns true if anything on screen changed. */
export function applyRemote(rows) {
  fresh(); let changed = false;
  for (const r of rows) {
    const k = String(r.key), t = Date.parse(r.updated_at), lt = st.stamps[k]; if (!(t >= 0)) continue;
    if (k.startsWith('stat:')) {                     // another device's flashcard counts for a day
      const [, d, dev] = k.split(':'); if (!/^\d{4}-\d\d-\d\d$/.test(d) || !/^\w+$/.test(dev || '') || dev in {}) continue;
      if (dev === st.device || (lt !== undefined && lt >= t)) continue;
      const old = st.others[d]?.[dev] || ZERO, nv = r.deleted ? ZERO : oneCount(r.value);
      st.others[d] = {...(st.others[d] || {}), [dev]:nv};
      S.stats = {days:{...S.stats.days, [d]:add(sub(S.stats.days[d], old), nv)}};
      st.stamps[k] = t; changed = true; continue;
    }
    if (lt !== undefined && lt !== 0 && lt >= t) continue;       // ours is the same or newer
    if (lt === 0 && k in st.snap && k.startsWith('srs:') && !r.deleted) {
      /* old data on both sides: keep the flashcard that has been reviewed more */
      if ((S.srs[k.slice(4)]?.r || 0) > (r.value?.r || 0)) { st.stamps[k] = Date.now(); st.dirty[k] = 1; continue; }
    }
    const i = k.indexOf(':'), p = k.slice(0, i), id = k.slice(i + 1), v = r.deleted ? undefined : checked(p, id, r.value);
    if (!r.deleted && v === undefined) continue;
    if (!r.deleted || k in st.snap) changed = true;
    setItem(p, id, v);
    if (r.deleted) delete st.snap[k]; else st.snap[k] = mark(v);
    st.stamps[k] = t; delete st.dirty[k];
  }
  saveSync();
  return changed;
}
