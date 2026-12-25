/* Exam questions: the built-in banks (each loads only when a topic needs it) and the ones you
   add yourself from real past papers.
   A question is {m, q, ms, d?, lv?, model?, tip?, v?, src?}:
     m  total marks · q the question · d data or context shown above it
     ms mark scheme points: [label, text, match?]. label is the mark code: 'M1', 'A1', 'B1', 'B2',
        '1' or '2' (marks), or '•' for indicative content in a levels-marked answer.
        match is an optional regular expression (or list of them) that spots the point in an answer.
     lv levels for extended answers: [[name, lowest mark, highest mark, descriptor], ...], best first
     v  the topic option it belongs to (e.g. 'Coastal landscapes and change')
   Banks are written for one board; js/data/lend-questions.js lists them under the other boards' topics.
   Built-in ids are 'q:<topic>:<position>', so only ever ADD questions to the end of a bank.
   Your own questions are 'u:<id>'. */
import { dayDiff } from './util.js';
import { topicRef, HOME } from './course.js';
import { S, topicLabel } from './store.js';
import { factor, alike, unitLike } from './practice.js';
import { keyed, proper } from './typed.js';
import { LENT } from './data/lend-questions.js';

const BANKS = {ma:() => import('./data/questions-maths.js'), ph:() => import('./data/questions-physics.js'), ge:() => import('./data/questions-geography.js'),
  ch:() => import('./data/questions-chemistry.js'), bi:() => import('./data/questions-biology.js'), ps:() => import('./data/questions-psychology.js')};
const banks = {}, waiting = {};
export const hasBank = k => !!BANKS[k];
export const bankReady = k => !BANKS[k] || !!banks[k];
export function loadBank(k) {
  if (!BANKS[k] || banks[k]) return Promise.resolve();
  return waiting[k] ||= BANKS[k]().then(m => { banks[k] = m.default; }).catch(() => { delete waiting[k]; });
}

/* minutes per mark, close to the pace of each subject's real papers (e.g. 100 marks in 2 hours for Maths) */
const MPM = {ma:1.2, ph:1.3, ch:1.2, bi:1.3, ge:1.25, ps:1.25};
/* seconds allowed, to the nearest 15 s. mode: 'on', 'extra' (25% extra time) or 'off' */
export const timeFor = (k, m, mode = 'on') => mode === 'off' ? 0 : Math.max(60, Math.round(m * (MPM[k] || 1.25) * 60 * (mode === 'extra' ? 1.25 : 1) / 15) * 15);
export const dur = s => { const m = Math.floor(s / 60), r = s % 60; return [m && m + ' min', r && r + ' s'].filter(Boolean).join(' ') || '0 s'; };
export const clock = s => { s = Math.max(0, Math.round(s)); const p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + p(m) : m) + ':' + p(s % 60); };

export const marksOf = label => /^\D*$/.test(label) ? (label === '•' ? 0 : 1) : +String(label).match(/\d+/)[0];

/* the bank a topic's questions come from: [[topic in the bank, places in its list, or null for all]] when your board
   borrows them from another board's bank, or null when the topic has its own. A question keeps its id wherever it's
   listed, so your marks follow it. */
function lentTo(id, r = topicRef(id)) {
  const x = r && LENT[r.k]?.[S.prefs.course?.[r.k]]?.[id]; if (x === undefined || !r) return null;
  const list = typeof x === 'string' ? x : x[S.prefs.choice?.[r.k + '-' + r.t]] || '';
  return list.split(',').filter(Boolean).map(s => { const [t, ...n] = s.trim().split(' '); return [r.k + '-' + t, n.length ? n.map(Number) : null]; });
}
/* a question you added, set the way the exam prints it (the one you typed is still in S.myq) */
const neat = new WeakMap();
function yourQuestion(x, k) {
  const was = JSON.stringify([k, x.q, x.ms]); let n = neat.get(x);
  if (n?.was !== was) neat.set(x, n = {was, q:proper(x.q, k), ms:x.ms.map(([l, t, ...more]) => [l, proper(t, k), ...more])});
  return {...x, q:n.q, ms:n.ms, id:'u:' + x.id, mine:x.id};
}
export function questionsFor(id) {
  const r = topicRef(id); if (!r) return [];
  const variant = HOME[r.k] ? S.prefs.choice?.[r.k + '-' + r.t] || '' : '', lent = lentTo(id, r);
  const from = t => (banks[r.k]?.[t] || []).map((x, i) => ({...x, id:'q:' + t + ':' + i, i})).filter(x => !x.x);   // x: retired
  const built = lent ? lent.flatMap(([t, n]) => from(t).filter(x => !n || n.includes(x.i)).map(x => ({...x, v:''})))
    : from(id).filter(x => !x.v || (HOME[r.k] && (!variant || x.v === variant)));
  /* Geography's go from short to long, as they do on the paper (an option at a time, until you've chosen yours) */
  if (r.k === 'ge') { const V = built.map(x => x.v); built.sort((a, b) => V.indexOf(a.v) - V.indexOf(b.v) || a.m - b.m); }
  const mine = S.myq.filter(x => x.topic === id).map(x => yourQuestion(x, r.k));
  return built.concat(mine).map(x => ({...x, k:r.k, topic:id}));
}
/* false for a question on an option when you haven't chosen yours: you can look at it, but mocks, random questions and
   Today's plan leave it out */
export const yours = q => !q.v || !!S.prefs.choice?.[q.k + '-' + topicRef(q.topic)?.t];
/* where a question comes from, by name: your option, or the option it belongs to if you haven't chosen one */
export const placeOf = q => q.v && !yours(q) ? q.v : topicLabel(q.topic);
/* a question on a line or two of a list. All of it runs on, because the first line is often only the set-up */
export const brief = q => { const t = q.q.replace(/\s+/g, ' ').trim(); return t.length > 170 ? t.slice(0, 170).replace(/\s+\S*$/, '') + '…' : t; };
export function findQuestion(qid) { const t = topicOf(qid); return t && topicRef(t) ? questionsFor(t).find(y => y.id === qid) || null : null; }
/* the topic a question is listed under on your board */
export function topicOf(qid) {
  if (qid.startsWith('u:')) return S.myq.find(y => y.id === qid.slice(2))?.topic;
  const [, t, i] = qid.split(':'); if (!t) return ''; const k = t.slice(0, 2), L = LENT[k]?.[S.prefs.course?.[k]];
  for (const id in L || {}) if (lentTo(id)?.some(([src, n]) => src === t && (!n || n.includes(+i)))) return id;
  return t;
}
export const attemptsOf = qid => S.exq.filter(a => a.q === qid);
export const ago = d => { const n = -dayDiff(d); return n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? `${n} days ago` : `${Math.round(n / 7)} weeks ago`; };
export const bestOf = qid => attemptsOf(qid).reduce((b, a) => !b || a.s / a.m > b.s / b.m ? a : b, null);
/* your best mark on each question you've tried, by question */
export function bests(L = S.exq) { const o = {}; for (const a of L) if (!o[a.q] || a.s / a.m > o[a.q].s / o[a.q].m) o[a.q] = a; return o; }
/* how a set of questions has gone: how many you've tried, and the marks you've got on those as a percentage (your best go at each) */
export function tally(qs, B = bests()) {
  const L = qs.map(q => B[q.id]).filter(Boolean), m = L.reduce((a, x) => a + x.m, 0);
  return {n:qs.length, tried:L.length, pct:m ? Math.round(L.reduce((a, x) => a + x.s, 0) / m * 100) : 0};
}
export const WEAK = .6;   // under this share of the marks, a question waits for another go
/* the question to do next on a topic: one you haven't tried, then the one you did worst on, leaving out any you got 80% on.
   Middling lengths come first. not: ones you've passed over */
export function pickQuestion(id, not = []) {
  const pc = q => { const b = bestOf(q.id); return b ? b.s / b.m : -1; }, long = q => q.m >= 3 && q.m <= 9 ? 0 : 1;
  return questionsFor(id).filter(q => yours(q) && !not.includes(q.id)).map(q => ({q, p:pc(q), r:Math.random()})).filter(x => x.p < .8)
    .sort((a, b) => (a.p >= 0) - (b.p >= 0) || long(a.q) - long(b.q) || a.p - b.p || a.r - b.r)[0]?.q || null;
}
/* working through a topic in order: the first you haven't tried, then the one that needs another go most, then any of them */
export function nextIn(id) {
  const L = questionsFor(id), B = bests();
  return L.find(q => yours(q) && !B[q.id]) || pickQuestion(id) || L[Math.floor(Math.random() * L.length)] || null;
}

/* ---------- marking ---------- */
/* answers are compared in one plain form: x⁻³ → x^-3, H₀ → h0, ≤ → <=, 3 × 4 or 3 x 4 → 3*4 */
const SUP = {'⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9', '⁻':'-', '⁺':'+', 'ⁿ':'n', 'ˣ':'x'};
const SYM = {'½':'1/2', '¼':'1/4', '¾':'3/4', '⅓':'1/3', '⅔':'2/3', '⅕':'1/5', '⅖':'2/5', '⅗':'3/5', '⅘':'4/5', '⅙':'1/6', '⅚':'5/6', '⅛':'1/8', '⅜':'3/8', '⅝':'5/8', '⅞':'7/8', '−':'-', '–':'-', '×':'*', '÷':'/', '√':'sqrt', 'π':'pi', 'θ':'theta', 'λ':'lambda', 'Ω':'ohm', 'μ':'u', '°':' deg', '≤':'<=', '≥':'>=', '′':"'", '’':"'"};
export const norm = s => String(s || '')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ]+/g, r => '^' + [...r].map(c => SUP[c]).join(''))
  .replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
  .replace(/[½¼¾⅓⅔⅕-⅞−–×÷√πθλΩμ°≤≥′’]/g, c => SYM[c])
  .toLowerCase().replace(/(\d)\s+x\s+(?=\d)/g, '$1*').replace(/\s+/g, ' ');
const STOP = new Set('that this with from have which their there when where will into than then them they what your also more most each such only some very been being because about other these those both does used using uses gives give correct answer mark marks award allow accept ignore state states stated explain explains idea show shown shows must correctly reference named name example e.g. any one two three relevant valid point points level'.split(' '));
/* Patterns are tried on the answer as typed, and again with its spaces taken out, so that "x = 3", "3 m s^-1" and "run off" match "x=3", "3ms^-1" and "runoff".
   A word has to match from its beginning: "different" isn't "rent", "unsaturated" isn't "saturated", and letters can't be borrowed from the word next door
   ("earthquakeS OF The" isn't "soft", "AN ION" isn't "anion"). Formulas run together, so anything with a number or a sign in it, and names like sin and sqrt, can start anywhere.
   To accept a longer word too, a pattern says so: /(land)?slide/ */
const LINK = new Set('an the of to is as it or and by at be he we if so'.split(' ')), abc = c => c >= 'a' && c <= 'z';
const SUMS = /[^a-z\s'’,.-]|^(sqrt|a?sin|a?cos|a?tan|sec|cosec|cot|ln|log|exp|pi|theta|lambda|omega|delta|d[a-z]$)/;
function finds(re, A) {
  const starts = (T, i) => !(i && abc(T[i]) && abc(T[i - 1]));
  let m; re.lastIndex = 0;
  while ((m = re.exec(A))) { if (starts(A, m.index) || SUMS.test(m[0])) return true; re.lastIndex = m.index + 1; }
  let C = ''; const at = [];
  for (let i = 0; i < A.length; i++) if (!/\s/.test(A[i])) { C += A[i]; at.push(i); }
  const gap = i => i > 0 && at[i] !== at[i - 1] + 1 && abc(C[i]) && abc(C[i - 1]);      // a space between two letters came out just before this one
  re.lastIndex = 0;
  while ((m = re.exec(C))) {
    const from = m.index, to = from + m[0].length; let i = from + 1; while (i < to && !gap(i)) i++;
    const fresh = starts(C, from) || gap(from);
    if (i >= to ? fresh || SUMS.test(m[0]) : fresh && !LINK.has(C.slice(from, i)) && (C.slice(from, i) !== 'a' || to >= C.length || !abc(C[to]) || gap(to))) return true;
    re.lastIndex = from + 1;
  }
  return false;
}
/* ---------- the right number, rounded another way ----------
   Patterns look for the scheme's own figures, but 2.8 eV and 2.7625 eV are right too when the scheme says 2.76 eV. So a point that ends on a number is also
   compared with each number you give as an answer. Fewer figures than the scheme are fine down to 2, or 3 in Maths unless it uses g = 9.8 (as the boards do),
   but not when the question says how many to give, when it's a count, a bond angle or a pH, or when it's only a number copied from the question */
const NUMBER = /(?:\d{1,3}(?:[ ,\u00a0\u202f]\d{3})+(?!\d)|\d+)(?:\.\d+)?(?:\s*[×x*]\s*10(?:\s*\^\s*\(?\s*([-−+]?\s*\d+)\)?|([-−]\d+)|([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))|[eE]([-−+]?\d+))?|\.\d+/g;
/* v: its size · n: how many figures · z: how many of them are noughts on the end of a whole number · u: what 1 in its last place is worth · i, j: where it starts and stops */
const numbers = t => [...t.matchAll(NUMBER)].map(m => {
  const p = +(m[1] || m[2] || m[3] || m[4] || '0').replace(/[−⁻]/g, '-').replace(/[⁺\s]/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP[c]), s = /^[\d ,\u00a0\u202f]*(?:\.\d+)?/.exec(m[0])[0].replace(/[ ,\u00a0\u202f]/g, '');
  const [w, f = ''] = s.split('.'), d = (w + f).replace(/^0+/, '');
  return {v:+s * 10 ** p, n:d.length, z:f ? 0 : /0*$/.exec(d)[0].length, u:10 ** (p - f.length), i:m.index, j:m.index + m[0].length};
});
const WORDY = /^(?:so|and|the|is|as|at|to|in|on|of|or|by|for|but|if|we|per|up|it|are|was|then|that|this|when|with|from|which|each|more|less|than|not|also|hence|out|all)$/i;
/* the unit straight after a number: up to four words of it ("metres per second"), or a short word that has to be one */
function unitAt(t) {
  const W = /^\s*([^,;:=≈()\n]*)/.exec(t)[1].split(/\s+/).slice(0, 4).map(w => w.replace(/[.!?]+$/, ''));
  for (let n = W.length; n; n--) if (W[0] && unitLike(W.slice(0, n).join(' '))) return W.slice(0, n).join(' ');
  return /^[a-zμµ]{1,3}$/i.test(W[0]) && !WORDY.test(W[0]) ? W[0] : '';
}
const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.abs(b), to = (v, u) => Math.sign(v) * Math.floor(Math.abs(v) / u + .5 + 1e-9) * u;
const SUM = /[*×/÷+^√]\s*$|\d\s*x\s*$/i, SAYS = /(?:^|[=≈~:)]|\b(?:is|was|be|of|about|gives?|get|so|approx|approximately|answer)|^\s*\(?[a-h][.):])\s*$/i, SIGN = /(?:^[-−–]|(?:[=≈~:(<>,;]\s*|\b(?:is|of|about|by|be|so|to|gives?)\s+)[-−–]\s*)$/i;
const NAME = /(?:^|[^a-z])([a-zα-ω])\s*=\s*[-−]?\s*$/i;   // "x" in "x = 3", but nothing in "speed = 3"
/* the number a point ends on: "(b) = 3.02 × 10⁻¹⁹ J (allow 3.0)" → its size, figures and unit */
function ending(text) {
  const t = String(text).replace(/[\s.]+$/, '').replace(/\s*\([^()]*\)$/, ''), a = numbers(t).at(-1); if (!a) return null;
  const b = t.slice(0, a.i), rest = t.slice(a.j), unit = unitAt(rest), neg = SIGN.test(b); if (!neg && !SAYS.test(b) || /[=≈,;:.(*×/÷+−^]/.test(rest.slice(rest.indexOf(unit) + unit.length)) || !a.v) return null;
  return {...a, v:neg ? -a.v : a.v, unit, said:[(neg ? '−' : '') + t.slice(a.i, a.j), rest], name:NAME.exec(b)?.[1], point:/\.\d/.test(t.slice(a.i, a.j))};
}
/* must: the scheme only takes it with its unit */
function rightNumber(e, answer, q, text, must) {
  const maths = q?.k === 'ma', bond = q?.k === 'ch' && e.unit === '°', given = numbers(`${q?.q || ''} ${q?.d || ''}`).map(x => x.v);
  const told = /significant figure|decimal place|\bs\.?f\b|\bd\.?p\b|nearest/i.test(q?.q || ''), least = Math.max(maths && !/9\.8/.test(q.q) ? 3 : 2, e.n - e.z - 2), keep = 10 ** Math.min(e.z, e.n - 3) * e.u;
  const loose = !told && !bond && !/\bpH\b/.test(text) && (e.unit || e.point);
  return String(answer).split('\n').some(t => numbers(t).some(a => {
    let b = t.slice(0, a.i), rest = t.slice(a.j), v = a.v, u = a.u; if (/[\w.^√₀-₉]$/.test(b)) return false;
    if (SIGN.test(b)) { v = -v; b = b.replace(/[-−–]\s*$/, ''); } else if (/[-−–]\s*$/.test(b)) { if (!/^\s*[-–]\s+$/.test(b)) return false; b = ''; }   // "- 2.8 eV" at the start of a line is a bullet
    const unit = unitAt(rest); rest = rest.slice(rest.indexOf(unit) + unit.length);
    if (SUM.test(b) || /^\s*(?:[*×/÷+^−]|-\s*\d|x\s*\d)|^[⁰¹²³⁴-⁹⁻ⁿˣ(√π]/i.test(rest)) return false;
    if (unit) { const f = !e.unit ? 0 : alike(unit, e.unit) ? 1 : factor(unit, e.unit); if (!f) return false; v *= f; u *= f; }
    else if (must || !SAYS.test(b)) return false;
    const name = NAME.exec(b)?.[1], named = !!name && name === e.name; if (!e.unit && e.name && name && !named) return false;   // "n = 3" isn't "x = 3"
    if (!(named && same(v, e.v)) && given.some(g => same(g, a.v))) return false;
    if (same(v, e.v) || e.n > 2 && same(to(v, keep), e.v)) return true;
    return loose && a.n >= least && same(to(e.v, u * 10 ** Math.min(a.z, a.n - least)), v);
  }));
}

/* the answer with its typing put right ("kg m s-2" is kg m s⁻², "mu" is μ), which is read as well as the way you typed it. t: the words, n: in the plain form */
let put = {}; const righted = (s, k) => { if (put.s !== s || put.k !== k) { const t = keyed(s, k); put = {s, k, t, n:norm(t)}; } return put; };
/* the same thing written out: "NH4+" or "2x + 3", whatever the spaces, but not as part of something longer */
const written = (text, T) => { const w = norm(text).replace(/\s\([^)]*[a-z]{3}[^)]*\)$/, '').replace(/[\s.]+$/, '').replace(/\s/g, ''); return w.length > 1 && w.length < 60 && new RegExp('(?:^|[^a-z0-9.^])' + [...w].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*') + '(?!\\.?\\d|[a-z^])').test(T); };
/* does the answer seem to make this point? A hint for you to check, never the final word. q: the question it belongs to */
export function spotted(point, answer, q) {
  const [label, text, match] = point, A = norm(answer);
  if (!A.trim()) return false;
  const R = righted(answer, q?.k), right = (e, must) => rightNumber(e, answer, q, text, must) || R.t !== answer && rightNumber(e, R.t, q, text, must);
  if (match) {
    const e = ending(text), hit = T => [].concat(match).some(r => { try { return finds(new RegExp(r, 'gi'), T); } catch (x) { return false; } });
    return hit(A) || hit(R.n) || !!e && hit(norm('= ' + e.said.join(''))) && right(e, !hit(norm('= ' + e.said[0])));
  }
  if (/^M\d/.test(label)) return false;         // method marks need checking by eye
  const words = [...new Set(norm(text).replace(/\([^)]*\)/g, ' ').match(/[a-z]{4,}/g) || [])].filter(w => !STOP.has(w)).map(w => w.slice(0, 5)), short = !words.length;
  const sums = /[=≈]/.test(text) || /^A\d/.test(label) || short ? String(text).split(/[,;]\s(?![^()]*\))|\b(?:and|or)\b/).map(ending).filter(e => e && (!short || !/[a-z]/i.test(e.said[1].replace(e.unit, '')))) : [];   // "x = 3 or x = −2" needs both
  if (sums.length) return sums.every(e => right(e));
  if (short && (written(text, A) || written(text, R.n))) return true;
  if (/^A\d/.test(label)) return false;
  const said = A.match(/[a-z]+/g) || [], has = w => said.some(x => x.startsWith(w));
  if (words.length < 2) return words.length === 1 && has(words[0]);
  return words.filter(has).length / words.length >= 0.6;
}
/* the points to tick for you to check. A mark for extending a point needs the point as well, so it isn't ticked on its own */
export const suggest = (q, answer) => q.ms.reduce((L, p) => L.concat(spotted(p, answer, q) && (!/^Extension\b(?!, or)/.test(p[1]) || !!L[L.length - 1])), []);
/* a mark scheme pasted from a real paper: one point per line, e.g. "M1 uses the chain rule" or "energy is conserved (1)" */
export function parseScheme(text) {
  return String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
    let label = '1', t = l.replace(/^[•\-–*·]\s*/, '');
    const code = /^([MAB]\d)\b[:.]?\s*/.exec(t);
    if (code) { label = code[1]; t = t.slice(code[0].length); }
    else { const end = /\s*[\[(](\d{1,2})\s*(?:marks?)?[\])]\s*$|\s+(\d{1,2})\s*marks?\s*$/i.exec(t); if (end) { label = end[1] || end[2]; t = t.slice(0, end.index); } }
    return [label, t.trim().slice(0, 400)];
  }).filter(p => p[1]).slice(0, 30);
}
/* the level a mark is in: -1 for no marks, null when there's no mark or none of the levels has it. What you saved goes by
   its mark, not by the level's place in the list, as a question's levels can change */
export const levelAt = (q, m) => { if (!q.lv || m == null) return null; const i = m <= 0 ? -1 : q.lv.findIndex(([, lo, hi]) => m >= lo && m <= hi); return i < 0 && m > 0 ? null : i; };
/* the mark: ticked points (capped at the question's total), or the chosen mark for a levels-marked answer */
export function scoreOf(q, ticks, lmark) {
  if (q.lv) return lmark ?? 0;
  return Math.min(q.m, q.ms.reduce((a, p, i) => a + (ticks[i] ? marksOf(p[0]) : 0), 0));
}
