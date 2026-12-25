/* What the practice questions are made with: random numbers that come out the same each time from the same seed, and ways of
   writing numbers and sums as plain maths text ("3x² − 5x + 2"), which show() in js/maths.js sets like a printed paper. */
import { read, value } from './calc.js';

/* ---------- random numbers ---------- */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const i = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const R = {
    i,                                                   // a whole number from lo to hi
    nz:(lo, hi) => { let v; do v = i(lo, hi); while (!v); return v; },   // the same, never 0
    d:(lo, hi, dp = 1) => { const p = 10 ** dp; return i(Math.round(lo * p), Math.round(hi * p)) / p; },   // a decimal
    p:L => L[i(0, L.length - 1)],                        // one of a list
    b:() => next() < .5, s:() => next() < .5 ? 1 : -1,
    sh:L => { const o = [...L]; for (let j = o.length - 1; j > 0; j--) { const k = i(0, j); [o[j], o[k]] = [o[k], o[j]]; } return o; },
    /* n different whole numbers, smallest first */
    di:(n, lo, hi, ok = () => true) => { const o = new Set(); let t = 0; while (o.size < n && t++ < 500) { const v = i(lo, hi); if (ok(v)) o.add(v); } return [...o].sort((x, y) => x - y); },
    /* try again until it's a good one */
    till:(make, ok) => { let v; for (let t = 0; t < 400; t++) { v = make(); if (ok(v)) break; } return v; },
  };
  return R;
}

/* ---------- whole numbers ---------- */
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const isPrime = n => { if (n < 2 || n % 1) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); };
/* √n as [a, b], meaning a√b with b as small as it goes */
export const surdOf = n => { let a = 1, b = n; for (let i = 2; i * i <= b; i++) while (b % (i * i) === 0) { b /= i * i; a *= i; } return [a, b]; };

/* ---------- writing numbers ---------- */
const minus = s => String(s).replace(/^-/, '−');
const DIG = '⁰¹²³⁴⁵⁶⁷⁸⁹', LOW = '₀₁₂₃₄₅₆₇₈₉';
export const up = n => String(n).replace(/-/g, '⁻').replace(/\d/g, c => DIG[c]);
export const low = n => String(n).replace(/\d/g, c => LOW[c]);
/* a number as it's normally written, to at most dp places */
export const N = (v, dp = 6) => minus(String(+(+v).toFixed(dp)));
/* a number with a comma in the thousands, for people, money and masses */
export const big = v => minus((+v).toLocaleString('en-GB', {maximumFractionDigits:4}));
/* a computer keeps 50.05 as 50.04999…, so exact halves need a tiny push to round away from zero, the way you'd do it by hand */
const push = v => v * (1 + 1e-12);
/* to n significant figures, keeping the noughts on the end: 0.0520 */
export const sf = (v, n = 3) => {
  if (!v) return '0'; const r = +push(v).toPrecision(n); return minus(r.toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(r))))));
};
export const dp = (v, n) => minus(push(v).toFixed(n));
/* 3.21 × 10⁻⁴ */
export const sci = (v, n = 3) => { if (!v) return '0'; const [m, e] = push(v).toExponential(n - 1).split('e'); return `${minus(m)} × 10${up(+e)}`; };
/* a number halfway through the working, to four figures: r4 to carry on with, and sci4 or eng4 as it's printed (fewer if that's all
   of it). Carrying on from the number on the page means each line follows from the one above. exactly(f) runs f with every figure
   kept: js/practice.js uses it to pick numbers that come to the same answer either way */
let every = false;
export const exactly = f => { every = true; try { return f(); } finally { every = false; } };
const four = v => +push(v).toPrecision(4);
export const r4 = (v, n = 4) => every ? v : +push(v).toPrecision(n);
/* the same to so many decimal places, for an angle, a probability or a z value */
export const rd = (v, n) => every ? v : +push(v).toFixed(n);
export const sci4 = v => sci(v, four(v) === +push(v).toPrecision(3) ? 3 : 4);
/* the tidier of the two: 0.0321 and 4 500 as they are, 3.21 × 10⁻⁴ and 4.50 × 10⁷ in standard form */
export const eng = (v, n = 3) => { const a = Math.abs(v); return !v || (a >= .001 && a < 1e5) ? sf(v, n) : sci(v, n); };
export const eng4 = v => { const a = Math.abs(v); return !v || (a >= .001 && a < 1e5) ? N(four(v)) : sci4(v); };
/* a/b in its lowest terms: "3/4", "−3/4", "2" */
export const fr = (a, b = 1) => { if (b < 0) { a = -a; b = -b; } const g = gcd(a, b) || 1; a /= g; b /= g; return b === 1 ? N(a) : `${N(a)}/${N(b)}`; };
/* a√b, tidied: "√3", "−2√5", "6" (when b is 1) */
export const rt = (a, b) => { const [k, r] = surdOf(b); a *= k; return r === 1 ? N(a) : Math.abs(a) === 1 ? `${a < 0 ? '−' : ''}√${r}` : `${N(a)}√${r}`; };
/* " + 3" or " − 3", to follow something */
export const plus = (v, s = '') => { const neg = typeof v === 'string' ? /^−/.test(v) : v < 0, t = typeof v === 'string' ? v.replace(/^−/, '') : N(Math.abs(v)); return ` ${neg ? '−' : '+'} ${s && t === '1' ? '' : t.includes('/') && s ? `(${t})` : t}${s}`; };
/* a number in front of something: x, −x, 3x, (3/4)x */
export const times = (v, s) => { const t = typeof v === 'string' ? v : N(v); return t === '1' ? s : t === '−1' ? '−' + s : t.includes('/') ? (/^−/.test(t) ? `−(${t.slice(1)})${s}` : `(${t})${s}`) : t + s; };
/* a power of x: 1, x, x², x⁻¹, x^(3/2). p is a number or a fraction written out, "3/2" or "−1/2" */
export const pw = (x, p) => { const t = typeof p === 'string' ? p : N(p); return t === '0' ? '' : t === '1' ? x : t.includes('/') || t.includes('.') ? `${x}^(${t})` : x + up(t.replace('−', '-')); };
/* a sum of terms [[number, power], …], biggest first as given: "3x² − 5x + 2". Numbers can be written fractions */
export function poly(terms, x = 'x') {
  let o = '';
  for (const [c, p] of terms) {
    if (!c || c === '0') continue; const xp = pw(x, p), t = typeof c === 'string' ? c : N(c);
    o += !o ? (xp ? times(t, xp) : t) : plus(t, xp);
  }
  return o || '0';
}
/* ax² + bx + c from [a, b, c] */
export const quad = (cs, x = 'x') => poly(cs.map((c, i) => [c, cs.length - 1 - i]), x);
export const lin = (a, b, x = 'x') => poly([[a, 1], [b, 0]], x);
/* (x − 3) */
export const br = (r, x = 'x') => r ? `(${x}${plus(-r)})` : x;
/* 3i − 4j, and with k */
export const ij = (a, b, c) => { let o = ''; for (const [v, s] of [[a, 'i'], [b, 'j'], [c, 'k']]) if (v) o += !o ? times(v, s) : plus(v, s); return o || '0'; };
/* "a, b and c" */
export const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1);
/* "A 8 Ω" reads as "An 8 Ω", and so do 11 and 18. The names are listed because a sum is full of things called A ("A is 3 m² …") */
export const an = s => s.replace(/(^|[^\d] )([Aa]) (?=8|1[18](?!\d)|(?:aluminium|oxygen|iron|iodine|argon|americium)\b)/g, '$1$2n ');
/* degrees and back */
export const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

/* ---------- the normal distribution ---------- */
/* P(Z < z), to about 1 part in 10⁹ */
export function phi(z) {
  if (z < -9) return 0; if (z > 9) return 1; const x = Math.abs(z);
  /* a series near the middle, a continued fraction further out */
  let p; if (x < 3) { let t = x, s = x; for (let n = 1; n < 120 && Math.abs(t) > 1e-17; n++) { t *= x * x / (2 * n + 1); s += t; } p = s * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); return z < 0 ? .5 - p : .5 + p; }
  let f = 0; for (let n = 80; n > 0; n--) f = n / (x + f); p = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) / (x + f); return z < 0 ? p : 1 - p;
}
/* the z with P(Z < z) = p */
export function inv(p) { let a = -9, b = 9; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (phi(m) < p) a = m; else b = m; } return (a + b) / 2; }
export const bin = (n, p, r) => choose(n, r) * p ** r * (1 - p) ** (n - r);
export const binTo = (n, p, r) => { let s = 0; for (let i = 0; i <= r; i++) s += bin(n, p, i); return s; };

/* ---------- the answers ----------
   A question is {q, a, s, …}: q the question, a its answer boxes, s the working, line by line (the first line is the hint).
   Each box is one of these. l goes before it and u (its unit) after it. */
const box = (t, o, more) => ({t, ...o, ...more});
/* an exact number, written as it would be in the answer: "−3/4", "2√3", "(1 + ln 5)/2" */
export const X = (s, l = '', more) => { const v = value(read(s)); if (!Number.isFinite(v)) throw Error('not a number: ' + s); return box('n', {v, s, l, x:true}, more); };
/* a number to so many significant figures (3 unless you say), or decimal places with {dp:2} */
export const V = (v, l = '', u = '', more = {}) => box('n', {v, l, u, sf:more.dp == null ? 3 : 0, s:more.dp != null ? dp(v, more.dp) : sf(v, more.sf || 3)}, more);
/* a measured amount, as in Physics: right within 1% */
export const Q = (v, l = '', u = '', more) => box('n', {v, l, u, sf:3, pc:.01, s:eng(v, 3)}, more);
/* an expression in x (or other letters) */
export const E = (s, l = '', more = {}) => { const vars = more.vars || 'x'; if (!read(s, {vars})) throw Error('not a sum: ' + s); return box('e', {s, l, vars}, more); };
/* all the answers to an equation, typed with commas between. Each is text (exact) or a number (rounded) */
export const L = (list, l = 'x =', more = {}) => box('l', {l, L:list.map(v => typeof v === 'string' ? X(v) : V(v, '', '', more))}, more);
/* one of a few choices, shown as buttons. The right one is given first and they're mixed up */
export const P = (R, list, l = '', more) => { const o = R.sh(list); return box('p', {o, v:o.indexOf(list[0]), s:list[0], l}, more); };
/* the same, left in the order given: i is the right one */
export const C = (o, i, l = '', more) => box('p', {o, v:i, s:o[i], l}, more);
