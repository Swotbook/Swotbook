/* Quick practice: short questions with new numbers every time, marked as you go. js/data/practice-*.js hold the kinds of question,
   and each kind makes endless versions of itself. This file says which kinds a topic has, picks the next one, and marks what you
   type: 3/2, 1.5 and "x = 3/2" are the same answer, and 17.4 kW is 17,400 W. A version is remade from its kind and its seed.

   A question: {q, a: its answer boxes, s: the working (the first line is the hint), and maybe
     t    slips: [[the answer it gives, what to say], …]
     tb   a small table · d  data you're given · any  the answers come in groups of this many, in any order
     say  (values) => what to say about an answer that's right but not finished}
   The boxes are described at the end of js/gen.js. */
import { topicRef, notYet, HOME } from './course.js';
import { S } from './store.js';
import { rng, an, exactly } from './gen.js';
import { read, value, parts, figure, tidy } from './calc.js';

const FILES = {ma:() => import('./data/practice-maths.js'), ph:() => import('./data/practice-physics.js'), ch:() => import('./data/practice-chemistry.js'), bi:() => import('./data/practice-biology.js')};
/* topics with no sums in them, on each board */
const NONE = {
  ch:{aqa:'halogenoalkanes alkenes amines', ocr:'alkenes'},
  bi:{aqa:'cell-recognition-and-the-immune-system nutrient-cycles stimuli-and-responses mutations-and-gene-expression essay-writing', 'edexcel-a':'scientific-article',
    ocr:'hormonal-communication communicable-diseases-and-the-immune-system cellular-control'},
};
const files = {}, waiting = {};
export const hasPractice = k => !!FILES[k];
export const practiceReady = k => !!files[k];
export function loadPractice(k) {
  if (!FILES[k] || files[k]) return Promise.resolve();
  return waiting[k] ||= FILES[k]().then(m => { files[k] = m; }).catch(() => { delete waiting[k]; });
}
const board = k => S.prefs.course?.[k], optionOf = r => HOME[r.k] ? S.prefs.choice?.[r.k + '-' + r.t] || '' : '';
/* does this topic have practice? Known without loading anything */
export function canPractise(id) {
  const r = topicRef(id); if (!r || r.own || !FILES[r.k]) return false;
  if (id === 'ph-option-topic' && HOME.ph && !optionOf(r)) return false;   // choose your option first
  return !(NONE[r.k]?.[board(r.k)] || '').split(' ').includes(id.slice(3));
}
/* every kind in a subject's file, by its id */
const byId = {}, kindsIn = k => files[k] ? byId[k] ||= new Map(Object.values(files[k].default).flat().map(x => [x.id, x])) : new Map();
/* the kinds of question a topic has, on your board: [{id, n (its name), g}]. Its subject's file must be loaded */
export function kindsFor(id) {
  const r = topicRef(id), F = r && !r.own && files[r.k]; if (!F) return [];
  const at = s => (s || '').split(' ').filter(Boolean).map(i => kindsIn(r.k).get(i)).filter(Boolean), lent = F.lent?.[board(r.k)];
  if (lent) return at(lent[id]);
  const opt = optionOf(r); return [...(F.default[id] || []), ...at(F.also?.[id])].filter(x => !x.o || x.o === opt);
}
export const kindBy = (k, id) => kindsIn(k).get(id);

/* a box's own answer, typed in; and what a slip gives, typed into every box (a slip is one box's answer, a list with a number for
   each box, where null is one that's right, or an expression) */
const typed = b => b.t === 'p' ? b.v : b.t === 'l' ? b.L.map(x => x.s).join(', ') : b.s + (b.c ? ' + c' : '');
const typedSlip = (q, w) => typeof w === 'string' ? [w + (q.a[0].c ? ' + c' : '')] : Array.isArray(w) ? q.a.map((b, i) => w[i] == null ? typed(b) : b.t === 'p' ? w[i] : String(+w[i].toPrecision(6))) : [typed(w)];
/* does a slip come out as the right answer, or too close to tell? You could get it wrong and never find out */
export const fooled = q => (q.t || []).some(([w]) => mark(q, typedSlip(q, w)).st === 'right');
/* the answers as they're shown: the same whether you carry four figures through the working, as it's set out, or keep every one? */
const said = q => JSON.stringify([].concat(q.a).map(typed));
export const steady = g => said(g()) === said(exactly(g));
/* one version of a kind, made again with other numbers if it can be fooled or it isn't steady. Its boxes are always a list, and
   "A 8 Ω" is put right */
export function make(kind, seed, k) {
  let q; for (let i = 0; i < 12; i++) {
    const g = () => kind.g(rng(seed + i * 7919), board(k)); q = g(); q = {...q, a:[].concat(q.a), kind:kind.id, name:kind.n, seed, k};
    if (!fooled(q) && steady(g)) break;
  }
  return {...q, q:an(q.q), s:q.s.map(an)};
}

/* ---------- choosing ---------- */
/* how each kind has gone, oldest first: {kind: [{v: 2 right first time, 1 with help, 0 not, d}, …]} */
export function past() { const H = {}; for (const z of S.qz.filter(z => z.g === 'drill').sort((a, b) => a.at - b.at)) for (const [id, v] of z.r || []) (H[id] ||= []).push({v, d:z.d}); return H; }
/* 'new', 'weak' (you didn't get the last one), 'ok' (the last two right first time) or 'mid' */
export const stateOf = L => !L?.length ? 'new' : L.at(-1).v === 0 ? 'weak' : L.length > 1 && L.at(-1).v === 2 && L.at(-2).v === 2 ? 'ok' : 'mid';
/* the next kind to ask. Ones you haven't met come in order, as the easier ones are first, mixed with ones that went wrong; ones
   you're sure of come back now and then. asked: the kinds asked so far this time, latest last */
export function pickKind(L, asked, H = past(), rnd = Math.random) {
  if (!L.length) return null;
  const last = asked.slice(-Math.min(3, L.length - 1) || asked.length), rest = L.filter(x => !last.includes(x.id)), any = X => X[Math.floor(rnd() * X.length)];
  const of = s => rest.filter(x => stateOf(H[x.id]) === s), once = X => X.filter(x => !asked.includes(x.id)), weak = of('weak'), nw = of('new'), mid = once(of('mid')), ok = once(of('ok')), r = rnd();
  if (weak.length && (r < .5 || !nw.length && r < .75)) return any(weak);
  if (nw.length && (r < .85 || !mid.length && !ok.length)) return nw[0];
  if (mid.length && (r < .95 || !ok.length)) return any(mid);
  /* the one you did longest ago */
  return [...(ok.length ? ok : rest)].sort((a, b) => (H[a.id]?.at(-1).d || '').localeCompare(H[b.id]?.at(-1).d || '') || rnd() - .5)[0];
}
/* which topic to ask on, out of several: the ones you find hardest more often, and not the same one twice in a row */
const HARD = {1:3, 2:2, 3:.8};
export function pickTopic(ids, was, rnd = Math.random) {
  const L = ids.length > 1 ? ids.filter(id => id !== was) : ids, w = L.map(id => HARD[S.conf[id]] || 1.3); let r = rnd() * w.reduce((a, b) => a + b, 0);
  return L.find((id, i) => (r -= w[i]) < 0) || L.at(-1);
}
export const taught = id => !!S.conf[id] || !notYet(id);

/* ---------- units ---------- */
const PRE = {T:12, G:9, M:6, k:3, d:-1, c:-2, m:-3, 'μ':-6, u:-6, n:-9, p:-12, f:-15, '':0};
const WORDS = {metres:'m', metre:'m', meters:'m', meter:'m', seconds:'s', second:'s', secs:'s', sec:'s', joules:'J', joule:'J', newtons:'N', newton:'N', watts:'W', watt:'W', volts:'V', volt:'V', amps:'A', amp:'A', ohms:'Ω', ohm:'Ω', degrees:'°', degree:'°', degs:'°', deg:'°', percent:'%', 'per cent':'%', radians:'rad', radian:'rad', moles:'mol', mole:'mol', grams:'g', gram:'g', pascals:'Pa', hertz:'Hz', kelvin:'K', coulombs:'C', tesla:'T',
  minutes:'min', minute:'min', mins:'min', hours:'h', hour:'h', hrs:'h', hr:'h', days:'day', years:'year', yr:'year', yrs:'year'};
const TIME = {s:1, min:60, h:3600, day:86400, year:31557600}, ONE = 'mol|rad|min|bar|Hz|Pa|eV|Wb|Bq|Gy|Sv|ly|pc|°C|[msgNJWCVAKFTHlLhuΩ%°]', BASE = RegExp(`^(${ONE})(-?\\d+)?`), UNIT = RegExp(`^(?:[TGMkdcmμunpf]?(?:${ONE})(?:-?\\d+)?)+$`);
/* one way of writing a unit: "m s⁻¹", "m/s", "ms^-1" and "metres per second" are all "ms-1" */
export function flat(u) {
  let t = String(u).normalize('NFKC').replace(/[−–]/g, '-').replace(/[µμ]/g, 'μ').replace(/Ω/g, 'Ω').trim().replace(/\bper cent\b/gi, '%').replace(/\s+per\s+/g, '/');
  t = t.replace(/[a-z]{3,}/gi, w => WORDS[w.toLowerCase()] || w).replace(/[\s^·*.()]/g, '');
  const [a, ...b] = t.split('/'); return a + b.map(x => x.replace(/(mol|rad|min|Hz|Pa|eV|Wb|Bq|[kcdmnμMG](?=[mgsJNWCVAΩ])[mgsJNWCVAΩ]|dm|[a-zA-ZΩ])(-?\d+)?/g, (m, n, p) => n + -(p || 1))).join('');
}
/* what to multiply by to go from the unit typed to the one asked for, or 0 if it isn't that kind of unit */
export function factor(typed, want) {
  const a = flat(typed), b = flat(want); if (a === b || alike(typed, want) && !/^m/i.test(a)) return 1;
  if (TIME[a] && TIME[b]) return TIME[a] / TIME[b];
  if (a === 'rad' && b === '°') return 180 / Math.PI; if (a === '°' && b === 'rad') return Math.PI / 180;
  for (const p in PRE) for (const q in PRE) {
    if (!a.startsWith(p) || !b.startsWith(q)) continue; const c = a.slice(p.length), m = BASE.exec(c);
    if (m && c === b.slice(q.length)) return 10 ** ((PRE[p] - PRE[q]) * (m[2] || 1));
  }
  return 0;
}
export const alike = (u, want) => !!want && flat(u).toLowerCase() === flat(want).toLowerCase();   // kj/mol, ev: typed in a hurry
export const unitLike = u => { const f = flat(u); return f in TIME || UNIT.test(f); };

/* ---------- reading what's typed ---------- */
/* "x = 3" is 3, and so is "2x = 6 so x = 3" */
const after = t => { const i = t.search(/=(?![^=]*=)/); return (i < 0 ? t : t.slice(i + 1)).trim(); };
/* a number: {v, n (as a tree), fig (its digits, if it was typed as a plain number)}, or {no: 'blank', 'unit' or 'what'} */
export function number(text, b, sci) {
  let t = after(String(text ?? '').trim()).replace(/^(?:≈|~|about |approx\.? |[<>≤≥]|£)\s*/i, '').replace(/(\d|\)) *x *(?=[-−\d.(√])/gi, '$1×').replace(/(\d)[ \u00a0\u2009\u202f](?=\d{3}(?!\d))/g, '$1');
  if (sci) t = t.replace(/(× *10) *[-−] *(\d+)(?=\D*$)/, '$1^-$2');   // 3.2 x 10-4: nobody means take away 4
  if (b.u && !unitLike(b.u) && t.replace(/\s/g, '').endsWith(b.u.replace(/\s/g, '')) && !read(t, {sci})) t = t.slice(0, t.lastIndexOf(b.u.trim()[0]));   // the ")" of a point, or ": 1"
  if (!t) return {no:'blank'};
  const got = (s, x) => { const n = read(s, {sci}), v = n ? value(n) : NaN; return Number.isFinite(v) ? {v:v * x, n, fig:figure(n)} : null; };
  /* a number with its unit after it: the shortest number with a whole unit left over ("3 eV" isn't 3e and a V) */
  for (let i = 1; i < t.length; i++) if (/[a-zµμΩΩ°%]/i.test(t[i]) && !/[a-z]/i.test(t[i - 1]) && (unitLike(t.slice(i)) || alike(t.slice(i), b.u))) {
    const g = got(t.slice(0, i), 1); if (!g) continue;
    if (!b.u) return g;
    const f = factor(t.slice(i), b.u); return f ? got(t.slice(0, i), f) : unitLike(b.u) ? {no:'unit'} : g;
  }
  return got(t, 1) || {no:read(t, {sci}) ? 'nan' : 'what'};
}

/* ---------- marking one answer ---------- */
const RIGHT = {st:'right'}, WRONG = {st:'wrong'}, near = say => ({st:'near', say}), same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
/* the digits of a plain number: [least figures it could be given to, most, the size of its last place] */
function digits(s) {
  const m = /^(\d*)(?:\.(\d*))?(?:e([-+]?\d+))?$/i.exec(s); if (!m) return [9, 9, 0];
  const w = m[1] || '', f = m[2], x = +(m[3] || 0), d = (w + (f || '')).replace(/^0+/, ''), z = f === undefined ? /0*$/.exec(d)[0].length : 0;
  return [Math.max(1, d.length - z), Math.max(1, d.length), 10 ** (x - (f || '').length + z)];
}
/* is it v, rounded as far as it was typed? */
const rounds = (g, v) => { if (!g.fig) return false; const [, , u] = digits(g.fig), by = Math.abs(g.v / +g.fig) || 1; return Math.abs(g.v - v) <= u * by / 2 * (1 + 1e-6); };   // by: × 10²³, or from km to m
/* the working left in it: a root, a power that isn't a whole number, a function */
const left = n => new Set(parts(n).flatMap(x => x.o === 'f' ? [x.f === 'sqrt' || x.f === 'cbrt' ? 'root' : x.f] : x.o === '^' ? (p => p > 0 && Math.abs(p - Math.round(p)) < 1e-9 ? [] : ['root'])(value(x.b)) : []));
const unfinished = (n, s) => { const want = left(read(s)); return [...left(n)].some(x => !want.has(x) && !(x === 'root' && want.has('exp'))); };
const figs = n => `${n} significant figure${n === 1 ? '' : 's'}`;
const EARLY = 'Very close. Keep every figure in your calculator until the end, then round.';
function judge(b, g) {
  const v = g.v;
  if (b.ok) return b.ok(v) ? RIGHT : WRONG;
  if (b.x) {
    if (same(v, b.v)) return g.n && !g.fig && unfinished(g.n, b.s) ? near('That’s equal, but there’s still something to work out.') : RIGHT;
    return g.fig?.includes('.') && digits(g.fig)[1] > 1 && rounds(g, b.v) ? near('You’ve rounded it. Give the exact answer, like a fraction or a root.') : WRONG;
  }
  const off = Math.abs(v - b.v), size = Math.abs(b.v);
  if (b.pc) {
    if (off <= b.pc * size * (1 + 1e-6)) return RIGHT;
    if (rounds(g, b.v)) return digits(g.fig)[0] > 1 ? RIGHT : near('Give it to at least 2 significant figures.');
    return off <= .03 * size ? {...near(EARLY), early:1} : WRONG;
  }
  const step = b.dp != null ? 10 ** -b.dp : size ? 10 ** (Math.floor(Math.log10(size)) - (b.sf || 3) + 1) : 1e-9;
  if (off <= step / 2 * (1 + 1e-6)) return RIGHT;
  if (rounds(g, b.v)) return near(b.dp != null ? b.dp ? `Give it to ${b.dp} decimal place${b.dp === 1 ? '' : 's'}.` : 'Give it to the nearest whole number.' : `Give it to ${figs(b.sf || 3)}.`);
  return off <= 3 * step && off <= .02 * size ? {...near(EARLY), early:1} : WRONG;
}

/* an expression: the same as the answer wherever it's tried. more: "+ c" is wanted too */
const PTS = [.37, 1.23, 2.71, -.64, -1.83, 3.46, .082, 5.19];
const sample = vars => PTS.map((p, i) => Object.fromEntries([...vars].map((x, j) => [x, PTS[(i + 3 * j) % PTS.length] * (j ? .9 : 1)])));
/* 1 if they're equal, −1 if one is minus the other, 'c' if they only differ by a constant, or 0 */
function compare(n, m, vars) {
  const P = sample(vars).map(p => [value(n, p), value(m, p)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)); if (P.length < 3) return 0;
  const eq = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
  if (P.every(([a, b]) => eq(a, b))) return 1; if (P.every(([a, b]) => eq(a, -b))) return -1;
  const c = P[0][0] - P[0][1]; return P.every(([a, b]) => eq(a - b, c)) ? 'c' : 0;
}
/* what's typed, as it was read: plain maths text for show() to set under the box. '' if there's nothing to add, as with a plain number;
   null if it can't be read, or not yet */
const dull = n => n.o === 'neg' || n.o === '()' ? dull(n.a) : n.o === 'n' && !n.c && !/e/i.test(n.s);
export function reading(b, text, sci) {
  if (b.t === 'e') { const g = expression(text, b); return g.no ? g.no === 'blank' ? '' : null : g.n.o === 'v' || dull(g.n) && !g.c ? '' : tidy(g.n) + (g.c ? ' + c' : ''); }
  const g = b.t === 'l' ? list(text, b, sci) : number(text, b, sci); if (g.no) return g.no === 'blank' ? '' : null;
  const L = g.L || [g]; return L.every(x => dull(x.n)) ? '' : L.map(x => tidy(x.n)).join(',  ');
}
const hasLetter = n => parts(n).some(x => x.o === 'v');
/* a bracket to a power, or something divided by an expression, where the answer has neither */
const loose = n => parts(n).some(x => x.o === '^' && x.a.o === '()' && hasLetter(x.a) && value(x.b) > 1 || x.o === '/' && hasLetter(x.b));
function expression(text, b) {
  let t = after(String(text ?? '').trim()); if (!t) return {no:'blank'};
  const c = !b.vars.includes('c') && /[-+−]\s*[cCkK]\s*$/.exec(t); if (c) t = t.slice(0, c.index); const n = read(t, {vars:b.vars});
  return n ? c && !b.c ? {no:'plusc'} : {n, c:!!c} : c && !t.trim() ? {no:'blank'} : {no:'what'};
}
function judgeE(b, g) {
  const m = read(b.s, {vars:b.vars}), r = compare(g.n, m, b.vars);
  if (r === 1 || b.c && r === 'c') return b.c && !g.c ? near('That’s right, apart from the constant. Add + c.') : loose(g.n) && !loose(m) ? near('That’s equal. Now multiply it out and tidy it up.') : RIGHT;
  return r === -1 ? {st:'wrong', say:'Check your signs: every one is the wrong way round.'} : WRONG;
}

/* all the answers to an equation, in any order: "2, −3", "x = 2 or x = −3", "1 ± √5" */
function list(text, b, sci) {
  const T = String(text ?? '').split(/,|;|\bor\b|\band\b|\n/i).map(s => s.trim()).filter(Boolean).flatMap(s => /±|\+\/?-/.test(s) ? [s.replace(/±|\+\/?-/, '+'), s.replace(/±|\+\/?-/, '-')] : [s]);
  if (!T.length) return {no:'blank'}; const L = T.map(s => number(s, b, sci)), bad = L.find(x => x.no); return bad ? {no:bad.no === 'blank' ? 'what' : bad.no} : {L:L.filter((x, i) => !L.slice(0, i).some(y => same(x.v, y.v)))};
}
function judgeL(b, g) {
  const left = [...b.L], got = [], out = []; let say = '';
  for (const x of g.L) { const J = left.map(y => judge(y, x)), i = J.findIndex(j => j.st === 'right'), n = i < 0 ? J.findIndex(j => j.st === 'near') : i; if (n < 0) { out.push(x); continue; } if (i < 0) say ||= J[n].say; got.push(left.splice(n, 1)[0]); }
  if (!out.length) return say ? near(say) : !left.length ? RIGHT : near(left.length === 1 ? 'That’s right so far, but there’s another.' : `That’s right so far, but there are ${left.length} more.`);
  return got.length ? {st:'wrong', say:`${got.map(x => x.s).join(' and ')} ${got.length > 1 ? 'are' : 'is'} right. Check the other${out.length > 1 ? 's' : ''}.`} : WRONG;
}

/* ---------- marking a question ---------- */
const NO = {
  n:'Just the number here, like 2.5, 3/4 or 2√3.', e:'That doesn’t make sense yet. Type it like 3x^2 − 5x + 2.', l:'Type each answer with a comma between, like 2, −3/4.',
};
const one = (x, b, sci) => { const g = number(x, b, sci), m = g.no === 'what' ? list(x, b, sci) : null; return m?.L?.length > 1 ? {no:'many', L:m.L} : g; };   // two answers where there's one
const reader = (b, x, sci) => b.t === 'p' ? x == null || x === '' ? {no:'blank'} : {i:+x} : b.t === 'e' ? expression(x, b) : b.t === 'l' ? list(x, b, sci) : one(x, b, sci);
const judgeBox = (b, g) => b.t === 'p' ? g.i === b.v ? RIGHT : WRONG : b.t === 'e' ? judgeE(b, g) : b.t === 'l' ? judgeL(b, g) : judge(b, g);
/* the slip that gives this answer, if there is one: the closest, when two come out nearly the same. fits: it's that slip's number to
   every figure typed */
function slipOf(q, A, G) {
  let best = null; const to = (g, w) => far(g.v, w) < 1e-3 || rounds(g, w), far = (v, w) => Math.abs(v - w) / Math.max(1e-12, Math.abs(w));
  for (const [ans, say] of q.t || []) {
    let d = null, fits = true;   // d: how far off it is, or null if it's not this one
    if (typeof ans === 'string') { const r = A[0].t === 'e' ? compare(G[0].n, read(ans, {vars:A[0].vars}), A[0].vars) : 0; if (r === 1 || A[0].c && r === 'c') d = 0; }
    else if (!Array.isArray(ans)) { if (ans.t === 'l' ? G[0].L && judgeL(ans, G[0]).st === 'right' : ans.t === A[0].t && !G[0].no && judgeBox(ans, G[0]).st !== 'wrong') { d = ans.t === 'n' ? far(G[0].v, ans.v) : 0; fits = ans.t !== 'n' || to(G[0], ans.v); } }
    else if (!G.some(g => g.no) && ans.every((v, i) => v == null || (A[i]?.t === 'p' ? G[i].i === v : A[i]?.t === 'n' && Number.isFinite(v) && judge({...A[i], v, ok:null}, G[i]).st !== 'wrong'))) { d = Math.max(0, ...ans.map((v, i) => v == null || A[i].t === 'p' ? 0 : far(G[i].v, v))); fits = ans.every((v, i) => v == null || A[i].t === 'p' || to(G[i], v)); }
    if (d !== null && (!best || d < best.d - 1e-9)) best = {d, say, fits};
  }
  return best;
}
/* the right size with the wrong sign, a power of ten out, a fraction where a percentage goes */
function usual(b, g, sci) {
  if (b.t !== 'n' || b.v == null || !b.v) return ''; const r = g.v / b.v;
  if (judge({...b, ok:null}, {...g, v:-g.v}).st === 'right') return 'Right size, wrong sign.';
  if (b.u === '%' && judge({...b, ok:null}, {...g, v:g.v * 100, fig:null}).st === 'right') return 'That’s the fraction. Multiply by 100 for the percentage.';
  if (sci && r > 0 && !b.dp) { const p = Math.round(Math.log10(r)); if (p && Math.abs(r / 10 ** p - 1) < .012) return `Right figures, but out by a factor of ${p > 0 ? BIG(p) : BIG(-p)}. Check the units and powers of ten.`; }
  return '';
}
const BIG = p => p < 7 ? (10 ** p).toLocaleString('en-GB') : '10' + [...String(p)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
/* Mark a question. X: what's in each box (text, or the place of the choice picked).
   → {st, say, box: each box's own st, at: the box to go back to}. st is 'right', 'wrong', 'near' (right, but not finished: it
   doesn't count against you), 'blank' or 'what' (can't be read) */
export function mark(q, X) {
  const A = q.a, sci = q.k !== 'ma', G = A.map((b, i) => reader(b, X[i], sci)), no = G.findIndex(g => g.no && g.no !== 'blank'), empty = G.findIndex(g => g.no === 'blank');
  const back = (st, say, at, box = []) => ({st, say, at, box});
  if (no >= 0 && G[no].no === 'many') { const s = A.length === 1 && slipOf(q, A, G); return s ? back('wrong', s.say, 0, ['wrong']) : back('what', 'There’s only one answer here.', no); }
  if (no >= 0) return back('what', G[no].no === 'unit' ? `Give it in ${A[no].u}. You can leave the unit out.` : G[no].no === 'plusc' ? 'No + c on this one. That’s for integrating.' : G[no].no === 'nan' ? 'That can’t be worked out. Check for a root of a negative number, or dividing by 0.' : A[no].t === 'n' && sci ? 'Just the number here, like 2.5 or 3.2 × 10^−4.' : NO[A[no].t], no);
  if (empty >= 0) return back('blank', G.every(g => g.no) ? A[empty].t === 'p' ? 'Choose an answer first.' : 'Type your answer first.' : A[empty].t === 'p' ? 'Choose one of these as well.' : 'There’s another part to fill in.', empty);
  let J = A.map((b, i) => judgeBox(b, G[i])); const ok = L => L.filter(j => j.st === 'right').length;
  if (q.any && ok(J) < A.length) { const n = q.any, H = [...G.slice(n), ...G.slice(0, n)], K = A.map((b, i) => judgeBox(b, H[i])); if (ok(K) > ok(J)) J = A.map((b, i) => K[(i + A.length - n) % A.length]); }   // the pairs the other way round
  const box = J.map(j => j.st), first = J.findIndex(j => j.st !== 'right');
  if (first < 0) return back('right', '', -1, box);
  const fin = q.say?.(G.map(g => g.i ?? g.v)); if (fin) return back('near', fin, first, box);
  const w = J.findIndex(j => j.st === 'wrong'), slip = slipOf(q, A, G);
  if (w < 0) {   // close, but that slip gives it exactly; or some of the answers, for a reason
    if (slip?.fits && A[first].t === 'n' && (J[first].early || slip.d < 1e-3)) return back('wrong', slip.say, first, box.map(s => s === 'near' ? 'wrong' : s));
    return back('near', slip && A[first].t === 'l' ? slip.say : J[first].say, first, box);
  }
  let say = slip?.say || J[w].say || usual(A[w], G[w], sci);
  if (!slip && say && A.length > 1 && J[w].say == null) { const l = (A[w].l || '').replace(/\s*=$/, ''); if (l) say = `${l}: ${say[0].toLowerCase()}${say.slice(1)}`; }
  return back('wrong', say || '', w, box);
}

/* the answer to a box, as you'd write it */
export const answerOf = b => b.t === 'p' ? b.o[b.v] : b.t === 'l' ? b.L.map(x => x.s + (b.u || '')).join(b.L.length > 2 ? ', ' : ' or ') : b.s + (b.c ? ' + c' : '') + (b.u ? (/^[°%]$/.test(b.u) ? '' : '\u00a0') + b.u : '');
