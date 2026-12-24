/* Checks saved data as it comes in: a backup file, your account, the copy in this browser or an older version's. Ids, dates, numbers
   and the like have to look right, because pages are drawn with them as they are; a file someone sends you could hold anything.
   Words are only cut to a sensible length: they're escaped wherever they're drawn. What doesn't look right is left out, and anything
   this version doesn't know about is kept as it is, so a newer version on your other device never loses something by syncing. */
import { T0 } from './util.js';

const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
/* each of these gives back the value, put right if it can be, or undefined */
const code = v => typeof v === 'number' && isFinite(v) ? String(v) : typeof v === 'string' && v.length <= 4000 && /^[\w:.,+-]*$/.test(v) && !(v in {}) ? v : undefined;
const id = v => { const c = code(v); return c && c.length <= 200 ? c : undefined; };
const day = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + 'T12:00')) ? v : undefined;
const now = v => day(v) || T0();
const clock = v => typeof v === 'string' && /^(?:\d\d?:\d\d|AM|PM)?$/.test(v) ? v : undefined;
const num = v => v !== null && v !== '' && typeof v !== 'object' && typeof v !== 'boolean' && isFinite(v) ? +v : undefined;
const yes = v => !!v;
const text = max => v => typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : undefined;
const GRADES = ['A*', 'A', 'B', 'C', 'D', 'E', 'U'], grade = v => GRADES.includes(v) ? v : undefined;
const list = f => v => Array.isArray(v) ? v.map(f).filter(x => x !== undefined) : undefined;
const either = (...F) => v => { for (const f of F) { const x = f(v); if (x !== undefined) return x; } };
/* an object with these fields. need: the ones it can't do without */
const obj = (F, need = []) => v => {
  if (!plain(v)) return undefined; const o = {...v};
  for (const k of Object.keys(F)) if (k in o || need.includes(k)) { const x = F[k](o[k]); if (x === undefined) { if (need.includes(k)) return undefined; delete o[k]; } else o[k] = x; }
  return o;
};
/* an object of {id: value} */
const map = f => v => { const o = {}; if (plain(v)) for (const [k, x] of Object.entries(v)) if (id(k)) { const y = f(x); if (y !== undefined) o[k] = y; } return o; };

/* a mark needs both halves */
const marked = f => v => { const o = f(v); if (o && ('score' in o || 'outOf' in o) && !(o.score >= 0 && o.outOf > 0)) { delete o.score; delete o.outOf; } return o; };
/* a past paper is one of the board's in a year, or has a name */
const paper = v => { const o = obj({e:id, y:id, n:text(120)})(v); return o && (o.n || (o.e && o.y)) ? o : undefined; };
const card = {id, topic:code, q:text(4000), a:text(8000), w:list(text(4000))};
export const LISTS = {
  hw:obj({id, subj:code, title:text(500), due:now, done:yes, dd:day, src:text(40)}, ['id', 'title', 'due']),
  ev:obj({id, t:code, title:text(300), d:day, e:day, k:code, at:clock, s:clock, rep:code, tp:list(id), ask:v => v === 'no' ? v : day(v)}, ['id', 't', 'd']),
  sess:marked(obj({id, date:day, at:num, subj:code, topic:code, mins:num, sec:num, kind:text(80), src:code, via:code, score:num, outOf:num, g:text(12), lost:list(id), pp:paper, ev:id}, ['id', 'date'])),
  my:obj(card, ['id', 'q', 'a']),
  decks:obj({id:v => /^my-/.test(v) ? id(v) : undefined, n:text(200), k:code, at:num, notes:text(100000), v:obj({id:code, n:text(400), by:text(200)}, ['id']), f:yes}, ['id', 'n']),
  exq:obj({id, q:id, topic:code, k:code, d:day, at:num, s:num, m:num, t:num, lim:num, o:num, a:text(8000), p:v => typeof v === 'string' && /^[01]{0,60}$/.test(v) ? v : undefined, l:num, f:text(4000), w:num}, ['id', 'q', 'd', 's', 'm']),
  myq:obj({id, topic:code, m:num, q:text(6000), d:text(6000), ms:list(v => Array.isArray(v) ? [text(40)(v[0]) ?? '1', text(2000)(v[1]) ?? '', ''] : undefined), model:text(8000), tip:text(4000), src:text(200)}, ['id', 'q', 'm', 'ms']),
  qz:v => {
    const o = obj({id, d:day, at:num, sc:code, g:code, k:code, name:text(200), n:num, ok:num, best:num, x:num, xp:num, s:num, m:num, t:num, lim:num, fin:yes, q:list(v => Array.isArray(v) && id(v[0]) ? [id(v[0]), code(v[1]) ?? '', num(v[2]) ?? 0, num(v[3]) ?? 0, num(v[4]) ?? 0] : undefined),
      r:list(v => Array.isArray(v) && id(v[0]) && [0, 1, 2].includes(v[1]) ? [id(v[0]), v[1]] : undefined)}, ['id', 'd'])(v);
    return o && (o.g !== 'mock' || (o.s >= 0 && o.m > 0 && o.q?.length)) ? o : undefined;
  },
};
const nought = v => num(v) ?? 0, srs = obj({i:nought, e:v => Math.min(9, Math.max(1.3, num(v) ?? 2.5)), r:nought, l:nought, d:now}, ['i', 'e', 'r', 'l', 'd']), rating = v => [1, 2, 3].includes(+v) ? +v : undefined;
export const MAPS = {conf:map(rating), known:map(num), srs:map(srs)};
const count = obj({n:nought, ok:nought, nw:nought}, ['n', 'ok', 'nw']);
const session = obj({k:code, t:code, how:text(200), at:clock, m:num}, ['t', 'm']);
const exam = obj({d:v => v === '' ? '' : day(v), s:clock});
const week = v => Array.isArray(v) ? v.slice(0, 5).map(d => Array.isArray(d) ? d.slice(0, 10).map(k => id(k) ?? '') : []) : undefined;   // Monday to Friday, a subject for each period
const PREFS = {
  target:num, newPerDay:num, year:num, goal:num, focusMins:num, exam:text(20),
  timer:code, sound:code, opts:code, fsnd:code, diag:code, split:code, pip:code, pet:code, meet:code, buddy:code, ready:code, y2:code,
  choice:v => { const o = {}; if (plain(v)) for (const [k, x] of Object.entries(v)) if (typeof x === 'string' && !(k in {})) o[k] = x.slice(0, 200); return o; },
  exams:map(exam), later:map(day), paper:map(yes), look:map(either(num, code)),
  course:v => { if (!plain(v)) return undefined; const o = {}; for (const [k, x] of Object.entries(v)) if (/^[a-z][\w-]*$/i.test(k) && !(k in {})) { const y = plain(x) ? obj({n:text(80), c:num, ex:num}, ['n'])(x) : id(x); if (y) o[k] = y; } return o; },
  aim:map(grade), aims:code, why:text(80), went:map(day), week:obj({d:day, t:list(id), x:list(id)}, ['d', 't']),
  les:obj({n:num, a:week, b:week, w:day, wk:code, made:day}, ['a']), now:map(id),
  grades:map(v => list(x => Array.isArray(x) && day(x[0]) && grade(x[1]) ? [x[0], x[1]] : undefined)(v)),
  plan:obj({wk:num, we:num, wkAt:clock, weAt:clock, len:num, off:list(num), wks:num, made:day, days:list(obj({d:day, b:list(session), ex:list(text(200)), o:code}, ['d']))}),
};
/* one setting, by name */
export const pref = (k, v) => k in PREFS ? PREFS[k](v) : v;
export const oneExam = exam, oneCard = srs, oneRating = rating, oneCount = v => count(v) || {n:0, ok:0, nw:0};
/* everything at once */
export function clean(o) {
  if (!plain(o)) o = {}; const out = {...o};
  for (const k of Object.keys(LISTS)) { const seen = new Set(); out[k] = list(LISTS[k])(o[k] || [])?.filter(x => !seen.has(x.id) && seen.add(x.id)) || []; }
  for (const k of Object.keys(MAPS)) out[k] = MAPS[k](o[k]);
  const D = {}; for (const [d, v] of Object.entries(plain(o.stats?.days) ? o.stats.days : {})) if (day(d) && plain(v)) D[d] = count(v);
  out.stats = {days:D}; out.prefs = {};
  for (const [k, v] of Object.entries(plain(o.prefs) ? o.prefs : {})) { const x = k in {} || v === undefined ? undefined : v === null ? null : pref(k, v); if (x !== undefined) out.prefs[k] = x; }
  return out;
}
