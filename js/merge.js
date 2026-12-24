/* Two tabs (or windows) of Swotbook share one saved copy, and each has its own copy in memory. When another tab has saved
   since this one last did, merge() takes its changes in without losing this one's. It compares both with was, the save they
   both started from:
     - lists (homework, sessions, cards…) go item by item, by id
     - ratings, flashcard schedules and settings go key by key
     - the number of cards done each day is added up
   Where both changed the same thing, this tab's wins: it's the one being used. */
export const LISTS = ['hw', 'ev', 'sess', 'my', 'decks', 'exq', 'myq', 'qz'];
const MAPS = ['conf', 'known', 'srs'], WHOLE = ['plan', 'week', 'les'];   // a plan or a timetable is taken whole: half of one and half of another makes no sense
const J = JSON.stringify, plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const same = (a, b) => a === b || J(a) === J(b);

/* key by key. deep(k): go inside that one too, rather than taking it whole */
function keys(mine, was, theirs, deep) {
  mine = plain(mine) ? mine : {}; was = plain(was) ? was : {}; theirs = plain(theirs) ? theirs : {};
  const out = {...theirs};
  for (const k of new Set([...Object.keys(mine), ...Object.keys(was)])) {
    const m = mine[k], w = was[k]; if (same(m, w)) continue;
    if (m === undefined) delete out[k]; else out[k] = deep?.(k) && plain(m) && plain(theirs[k]) ? keys(m, w, theirs[k]) : m;
  }
  return out;
}
const idOf = x => x?.id ?? J(x);
/* the same object with new contents, because a quiz or a page may be holding on to it */
function become(o, n) { if (!plain(o) || !plain(n)) return; for (const k of Object.keys(o)) if (!(k in n)) delete o[k]; Object.assign(o, n); }
function items(mine, was, theirs) {
  const W = new Map(was.map(x => [idOf(x), J(x)])), M = new Map(mine.map(x => [idOf(x), x])), seen = new Set(), out = [];
  for (const t of theirs) {
    const id = idOf(t), m = M.get(id), w = W.get(id), tj = J(t); if (seen.has(id)) continue; seen.add(id);
    if (!m) { if (tj !== w) out.push(t); continue; }   // new there, or changed there after I'd deleted it. Otherwise it stays deleted
    if (tj !== w) { const mj = J(m); if (mj !== tj) become(m, mj === w ? t : keys(m, w ? JSON.parse(w) : {}, t)); }
    out.push(m);
  }
  for (const m of mine) { const id = idOf(m); if (!seen.has(id) && W.get(id) !== J(m)) { seen.add(id); out.push(m); } }   // new or changed here. Otherwise it was deleted there
  return out;
}
function days(mine = {}, was = {}, theirs = {}) {
  const out = {};
  for (const d of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    const m = mine[d] || {}, w = was[d] || {}, v = {...theirs[d]};
    for (const k of new Set([...Object.keys(m), ...Object.keys(w)])) { const n = (+m[k] || 0) - (+w[k] || 0); if (n) v[k] = Math.max(0, (+v[k] || 0) + n); }
    if (Object.keys(v).length) out[d] = v;
  }
  return out;
}
/* changes S, whose contents are this tab's */
export function merge(S, was, theirs) {
  for (const k of LISTS) S[k] = items(S[k] || [], was[k] || [], theirs[k] || []);
  for (const k of MAPS) S[k] = keys(S[k], was[k], theirs[k]);
  S.stats = {days:days(S.stats?.days, was.stats?.days, theirs.stats?.days)};
  S.prefs = keys(S.prefs, was.prefs, theirs.prefs, k => !WHOLE.includes(k));
}
