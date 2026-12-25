/* Quick practice for Maths: each entry makes a question with new numbers every time, and its working. Shared by every board.
   {id, n: what it practises, g: R => question}, in order from the first thing to learn. See js/gen.js for what the letters do.
   s is the working, a line at a time; its first line is what a hint shows. t is slips to look out for: [answer, what to say].
   Ids are saved with your results, so never change one. */
import { X, V, E, L, P, C, N, r4, rd, fr, rt, plus, times, poly, quad, lin, br, pw, ij, and, up, low, sf, dp, big, gcd, isPrime, choose, surdOf, rad, deg, phi, inv, bin, binTo } from '../gen.js';

const sum = L => L.reduce((a, b) => a + b, 0), sgn = v => v < 0 ? '−' : '+', J = L => L.map(v => N(v)).join(', ');
const vals = (cs, x) => cs.reduce((a, c) => a * x + c, 0);   // a polynomial [a, b, c] at x
/* a/b as text for a line: y = mx + c */
const line = (m, c) => { const [a, b] = m, [p, q] = c; return poly([[fr(a, b), 1], [fr(p, q), 0]]); };
const G = 9.8;
/* ax + b with the plus term first: 5 − 2x */
const nice = (a, b, x = 'x') => a < 0 && b > 0 ? N(b) + plus(a, x) : lin(a, b, x);
/* two factors, with a bare letter in front: t(t + 2) */
const two = (p, q, x = 'x') => q === 0 ? br(q, x) + br(p, x) : br(p, x) + br(q, x);
/* a/b, in brackets unless it's a whole number: ln (3/2), ln 6 */
const br_ = (a, b) => { const t = fr(a, b); return t.includes('/') ? `(${t})` : t; };
/* aπ/b as text: π/6, 5π/6, 2π */
const pi = (a, b) => { const g = gcd(a, b), p = a / g, q = b / g; return (p === 1 ? '' : p === -1 ? '−' : N(p)) + 'π' + (q === 1 ? '' : '/' + q); };

export default {

/* ================= Year 1: Pure ================= */
'ma-proof':[
  {id:'pf-counter', n:'Find a counter-example', g(R) {
    const n0 = (test, say) => ({t:'n', s:say, l:'', ok:v => Number.isFinite(v) && test(v)}), k = R.i(0, 4), whole = v => v > 0 && v % 1 === 0;
    if (k === 0) { const p = R.p([5, 11, 17, 41]); return {q:`Someone says: “n² + n + ${p} is a prime number for every positive integer n.”\nGive a value of n that shows this is wrong.`, a:n0(v => whole(v) && !isPrime(v * v + v + p), N(p - 1)), s:['You only need one value of n that gives a number with a factor.', `Try n = ${p - 1}: ${p - 1}² + ${p - 1} + ${p} = ${(p - 1) ** 2 + p - 1 + p}`, `${p ** 2} = ${p}², so it isn’t prime.`]}; }
    if (k === 1) { const a = R.i(2, 9); return {q:`Someone says: “If x² > ${a * a} then x > ${a}.”\nGive a value of x that shows this is wrong.`, a:n0(v => v * v > a * a && !(v > a), N(-a - 1)), s:['Think about negative numbers: their squares are positive too.', `Try x = ${N(-a - 1)}: x² = ${(a + 1) ** 2}, which is more than ${a * a}`, `But ${N(-a - 1)} isn’t more than ${a}.`]}; }
    if (k === 2) { const a = R.i(2, 9); return {q:`Someone says: “x² ≥ ${a}x for every real number x.”\nGive a value of x that shows this is wrong.`, a:n0(v => v > 0 && v < a, '1'), s:[`x² < ${a}x when x is between 0 and ${a}.`, `Try x = 1: x² = 1 but ${a}x = ${a}`, `1 is less than ${a}, so the statement is wrong.`]}; }
    if (k === 3) { const [m, n] = R.p([[12, 6], [8, 4], [9, 3], [18, 6], [20, 10], [50, 10], [45, 15], [28, 14]]); return {q:`Someone says: “If n² is divisible by ${m} then n is divisible by ${m}.”\nGive a positive integer n that shows this is wrong.`, a:n0(v => whole(v) && v * v % m === 0 && v % m !== 0, N(n)), s:[`Look for an n that isn’t a multiple of ${m} but whose square is.`, `Try n = ${n}: ${n}² = ${n * n} = ${m} × ${n * n / m}`, `But ${n} isn’t divisible by ${m}.`]}; }
    const b = R.p([2, 4, 6]); return {q:`Someone says: “2ⁿ + ${b - 1} is prime for every positive integer n.”\nGive a value of n that shows this is wrong.`, a:n0(v => whole(v) && v <= 40 && !isPrime(2 ** v + b - 1), N([1, 2, 3, 4, 5, 6, 7, 8, 9].find(v => !isPrime(2 ** v + b - 1)))), s:(n => ['Work out the value for n = 1, 2, 3 … until one has a factor.', `n = ${n}: 2${up(n)} + ${b - 1} = ${2 ** n + b - 1}`, `${2 ** n + b - 1} = ${[2, 3, 5, 7, 11, 13].find(f => (2 ** n + b - 1) % f === 0)} × ${(2 ** n + b - 1) / [2, 3, 5, 7, 11, 13].find(f => (2 ** n + b - 1) % f === 0)}, so it isn’t prime.`])([1, 2, 3, 4, 5, 6, 7, 8, 9].find(v => !isPrime(2 ** v + b - 1)))};
  }},
  {id:'pf-algebra', n:'Simplify for a proof', g(R) {
    const k = R.i(0, 3);
    if (k === 0) { const a = R.p([1, 3, 5, 7]); return {q:`Prove that the difference between the squares of two consecutive odd numbers is a multiple of 8.\nTake the odd numbers as 2n + ${a + 2} and 2n + ${a}. What does (2n + ${a + 2})² − (2n + ${a})² simplify to?`, a:E(poly([[8, 1], [(a + 2) ** 2 - a * a, 0]], 'n'), '', {vars:'n'}), s:['Expand both brackets, or use the difference of two squares.', `4n² + ${4 * (a + 2)}n + ${(a + 2) ** 2} − (4n² + ${4 * a}n + ${a * a})`, `= 8n + ${(a + 2) ** 2 - a * a}`, `= 8(n + ${((a + 2) ** 2 - a * a) / 8}), which is a multiple of 8`]}; }
    if (k === 1) { const a = R.i(1, 6); return {q:`Prove that the sum of the squares of three consecutive integers is always 2 more than a multiple of 3.\nTake the integers as n${plus(a - 1)}, n${plus(a)} and n${plus(a + 1)}. Expand and simplify the sum of their squares.`.replace('n + 0', 'n'), a:E(quad([3, 6 * a, 3 * a * a + 2], 'n'), '', {vars:'n'}), s:['Square each one, then collect like terms.', `(n² ${a > 1 ? `+ ${2 * (a - 1)}n + ${(a - 1) ** 2}` : ''}) + (n² + ${2 * a}n + ${a * a}) + (n² + ${2 * (a + 1)}n + ${(a + 1) ** 2})`.replace('(n² )', 'n²'), `= 3n² + ${6 * a}n + ${3 * a * a + 2}`, `= 3(n² + ${2 * a}n + ${a * a}) + 2`]}; }
    if (k === 2) { const a = R.i(1, 5); return {q:`Prove that (n + ${a + 1})³ − (n + ${a})³ is odd for every positive integer n.\nFirst expand and simplify it.`, a:E(quad([3, 3 * (2 * a + 1), 3 * a * a + 3 * a + 1], 'n'), '', {vars:'n'}), s:['(n + a)³ = n³ + 3an² + 3a²n + a³', `(n³ + ${3 * (a + 1)}n² + ${3 * (a + 1) ** 2}n + ${(a + 1) ** 3}) − (n³ + ${3 * a}n² + ${3 * a * a}n + ${a ** 3})`, `= 3n² + ${3 * (2 * a + 1)}n + ${3 * a * a + 3 * a + 1}`, `= 3n(n + ${2 * a + 1}) + ${3 * a * a + 3 * a + 1}: one of n and n + ${2 * a + 1} is even, so 3n(n + ${2 * a + 1}) is even and the total is odd`]}; }
    const a = R.i(2, 7), b = R.i(1, a - 1); return {q:`Prove that (n + ${a})² − (n − ${b})² is a multiple of ${a + b} for every positive integer n.\nFirst expand and simplify it.`, a:E(lin(2 * (a + b), a * a - b * b, 'n'), '', {vars:'n'}), s:['Expand each bracket, and be careful with the minus in front of the second.', `n² + ${2 * a}n + ${a * a} − (n² − ${2 * b}n + ${b * b})`, `= ${2 * (a + b)}n + ${a * a - b * b}`, `= ${a + b}(2n + ${a - b}), a multiple of ${a + b}`]};
  }},
  {id:'pf-square', n:'Show it’s always positive', g(R) {
    const a = R.nz(-9, 9), b = R.i(1, 12), c = a * a + b;
    return {q:`Prove that ${quad([1, 2 * a, c])} is positive for every real x, by writing it in the form (x + a)² + b.\nFind a and b.`, a:[X(N(a), 'a ='), X(N(b), 'b =')], t:[[[-a, b], 'Check the sign of a: (x + a)² should give you the x term.']],
      s:['Halve the number in front of x: that’s a.', `(x${plus(a)})² = ${quad([1, 2 * a, a * a])}`, `So ${quad([1, 2 * a, c])} = (x${plus(a)})² − ${a * a} + ${c} = (x${plus(a)})² + ${b}`, `A square is never negative, so it’s always at least ${b}.`]};
  }},
],

'ma-indices-and-surds':[
  {id:'in-eval', n:'Powers that are fractions or negative', g(R) {
    const [b, q] = R.p([[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [10, 3]]), p = R.p(q === 2 ? [3, 3, 5].filter(p => b ** p < 1200) : [2, 2, 4].filter(p => p !== q && b ** p < 1200)) || 3, neg = R.i(0, 2) > 0, B = b ** q, v = b ** p;
    const root = {2:'square root', 3:'cube root', 4:'fourth root', 5:'fifth root'}[q];
    return {q:`Find the exact value of ${B}^(${neg ? '−' : ''}${p}/${q}).`, a:X(neg ? `1/${v}` : N(v)), t:[...(neg ? [[X(N(v)), 'A negative power means 1 over it.'], [X(N(-v)), 'A negative power doesn’t make it negative. It means 1 over it.']] : []), [X(fr(neg ? -B * p : B * p, q)), 'That’s multiplying by the power. The bottom of the fraction is a root, and the top is a power.']],
      s:[`The ${q} on the bottom means a ${root}, and the ${p} on top is a power${neg ? '. The minus means 1 over it' : ''}.`, `${{2:'√', 3:'∛'}[q] ? {2:'√', 3:'∛'}[q] + B : `${B}^(1/${q})`} = ${b}`, `${b}${up(p)} = ${v}`, ...(neg ? [`So ${B}^(−${p}/${q}) = 1/${v}`] : [])]};
  }},
  {id:'in-surd', n:'Simplify surds', g(R) {
    const b = R.p([2, 3, 5, 6, 7]);
    if (R.b()) { const a = R.i(2, b > 5 ? 5 : 9), n = a * a * b; return {q:`Write √${n} in the form a√b, where a and b are integers and b is as small as it can be.`, a:[X(N(a), 'a ='), X(N(b), 'b =')], say:([x, y]) => x > 0 && y > 0 && x * x * y === n ? 'That’s equal, but the number in the root still has a square in it.' : '', s:[`Look for the biggest square number that goes into ${n}.`, `${n} = ${a * a} × ${b}`, `√${n} = √${a * a} × √${b} = ${rt(a, b)}`]}; }
    const [x, y] = R.sh([2, 3, 4, 5, 6]), minus = R.b(), v = minus ? x - y : x + y, z = R.p([0, 0, 1, 2]); if (v + z === 0) return this.g(R);
    return {q:`Write √${x * x * b} ${minus ? '−' : '+'} √${y * y * b}${z ? ` + ${times(z, '√' + b)}` : ''} in the form k√${b}.`, a:X(N(v + z), 'k ='), s:['Simplify each root first, so they all have the same surd.', `√${x * x * b} = ${rt(x, b)} and √${y * y * b} = ${rt(y, b)}`, `${rt(x, b)} ${minus ? '−' : '+'} ${rt(y, b)}${z ? ` + ${times(z, '√' + b)}` : ''} = ${times(v + z, '√' + b)}${Math.abs(v + z) === 1 ? `, so k = ${N(v + z)}` : ''}`]};
  }},
  {id:'in-expand', n:'Expand brackets with surds', g(R) {
    const n = R.p([2, 3, 5, 6, 7]), a = R.i(1, 7), b = R.p([1, 1, 2, 3]), c = R.i(1, 6), d = R.p([-1, 1, -2, 2]), p = a * c + b * d * n, q = a * d + b * c, B = times(b, '√' + n), D = times(Math.abs(d), '√' + n);
    if (R.i(0, 3) === 0) return {q:`Expand and simplify (${a} + ${B})². Give your answer in the form p + q√${n}.`, a:[X(N(a * a + b * b * n), 'p ='), X(N(2 * a * b), 'q =')], t:[[[a * a + b * b * n, 0], 'Don’t forget the middle term: (x + y)² = x² + 2xy + y².']], s:['(x + y)² = x² + 2xy + y²', `= ${a * a} + 2 × ${a} × ${B} + ${b * b === 1 ? '' : b * b + ' × '}${n}`, `= ${a * a + b * b * n} + ${times(2 * a * b, '√' + n)}`]};
    if (!q) return this.g(R);
    return {q:`Expand and simplify (${a} + ${B})(${c} ${sgn(d)} ${D}). Give your answer in the form p + q√${n}.`, a:[X(N(p), 'p ='), X(N(q), 'q =')], s:[`Multiply everything in the first bracket by everything in the second. √${n} × √${n} = ${n}.`, `= ${a * c} ${sgn(d)} ${times(Math.abs(a * d), '√' + n)} + ${times(b * c, '√' + n)} ${sgn(d)} ${Math.abs(b * d) === 1 ? n : Math.abs(b * d) + ' × ' + n}`, `= ${N(p)}${plus(q, '√' + n)}`]};
  }},
  {id:'in-rational', n:'Rationalise the denominator', g(R) {
    const {n, b, s, k, top} = R.till(() => { const n = R.p([2, 3, 5, 6, 7, 11]), b = R.i(1, 5), s = R.s(), D = b * b - n; return {n, b, s, k:D ? R.p([Math.abs(D), 2 * Math.abs(D), 1, 4]) : 0, top:R.p([0, 0, 1])}; }, x => x.k && Math.abs(x.b * x.b - x.n) < 23 && x.k < 30), D = b * b - n;
    /* k/(b + s√n), or (k + √n)/(b + s√n) */
    const p = top ? k * b - s * n : k * b, q = top ? b - s * k : -s * k;
    if (top && !q) return this.g(R);
    return {q:`Write ${top ? `(${k} + √${n})` : k}/(${b} ${sgn(s)} √${n}) in the form p + q√${n}, where p and q are rational numbers.`, a:[X(fr(p, D), 'p ='), X(fr(q, D), 'q =')], t:[[[p / D, -q / D], 'Check the sign of q.']],
      s:[`Multiply the top and the bottom by ${b} ${sgn(-s)} √${n}: the same as the bottom, with the sign changed.`, `Bottom: (${b} ${sgn(s)} √${n})(${b} ${sgn(-s)} √${n}) = ${b * b} − ${n} = ${N(D)}`, `Top: ${top ? `(${k} + √${n})` : k}(${b} ${sgn(-s)} √${n}) = ${N(p)}${plus(q, '√' + n)}`, `Top ÷ bottom: ${poly([[fr(p, D), 0]])}${/^−/.test(fr(q, D)) ? ' − ' : ' + '}${times(fr(Math.abs(q), Math.abs(D)), '√' + n)}`]};
  }},
  {id:'in-equation', n:'Solve with powers of the same base', g(R) {
    const b = R.p([2, 2, 3, 5]), {m, n, p, q, u, v} = R.till(() => ({m:R.i(1, 2), n:R.i(2, b === 5 ? 2 : 3), p:R.i(1, 4), q:R.nz(-4, 5), u:R.i(1, 3), v:R.nz(-4, 5)}), o => o.m !== o.n && o.m * o.p !== o.n * o.u);
    const x = [n * v - m * q, m * p - n * u], A = b ** m, B = b ** n, one = (B, m, p, q) => m === 1 ? lin(p, q) : `${m}(${lin(p, q)})`;
    return {q:`Solve ${A}^(${lin(p, q)}) = ${B}^(${lin(u, v)}).`, a:X(fr(...x), 'x ='), s:[`Write both sides as powers of ${b}.`, `${b}^(${one(A, m, p, q)}) = ${b}^(${one(B, n, u, v)})`, `So ${lin(m * p, m * q)} = ${lin(n * u, n * v)}`, `x = ${fr(...x)}`]};
  }},
  {id:'in-power', n:'Write as powers of x', g(R) {
    const a = R.i(2, 6), b = R.i(2, 9), d = R.p([1, 2]), hi = R.i(d + 1, 4), root = R.p([[1, 2, '√x'], [3, 2, 'x√x']]), q = [root[0] - 2 * d, root[1]];
    return {q:`(${times(a, pw('x', hi))} + ${times(b, root[2])})/${pw('x', d)} can be written as ${a}x^p + ${b}x^q. Find p and q.`, a:[X(N(hi - d), 'p ='), X(fr(...q), 'q =')], s:[`Divide each term on the top by ${pw('x', d)}. ${root[2]} is x^(${root[0]}/2).`, `${times(a, pw('x', hi))} ÷ ${pw('x', d)} = ${times(a, pw('x', hi - d))}`, `${times(b, `x^(${root[0]}/2)`)} ÷ ${pw('x', d)} = ${times(b, `x^(${root[0]}/2 − ${d})`)} = ${times(b, `x^(${fr(...q)})`)}`, `p = ${hi - d} and q = ${fr(...q)}`]};
  }},
],

'ma-algebra-and-functions':[
  {id:'qu-factor', n:'Solve by factorising', g(R) {
    const a = R.p([1, 1, 2, 2, 3, 5]), {r, s} = R.till(() => ({r:R.nz(-7, 7), s:R.nz(-7, 7)}), o => a === 1 ? o.r !== o.s : gcd(a, o.r) === 1);
    /* (ax − r)(x − s) */
    const c = [a, -(a * s + r), r * s], f = `(${lin(a, -r)})${br(s)}`;
    return {q:`Solve ${quad(c)} = 0.`, a:L([fr(r, a), N(s)]), t:[[L([fr(-r, a), N(-s)]), 'Check the signs: if (x − 3) is a factor, x = 3 is the solution.']], s:[a === 1 ? `Find two numbers that multiply to ${N(c[2])} and add to ${N(c[1])}.` : `Look for two brackets, (${times(a, 'x')} …)(x …), that multiply out to it.`, `${f} = 0`, `x = ${fr(r, a)} or x = ${N(s)}`]};
  }},
  {id:'qu-square', n:'Complete the square', g(R) {
    const a = R.p([1, 1, 2, 3, -1]), b = R.nz(-6, 6), c = R.nz(-12, 12), Q = [a, 2 * a * b, a * b * b + c];
    return {q:`Write ${quad(Q)} in the form a(x + b)² + c.`, a:[X(N(a), 'a ='), X(N(b), 'b ='), X(N(c), 'c =')], t:[[[a, -b, c], 'Check the sign of b.'], ...(a !== 1 ? [[[a, b, a * b * b + c - b * b], 'Nearly: when you take the square off again, multiply it by a.']] : [])],
      s:a === 1 ? ['Halve the number in front of x to get b, then take b² off again.', `(x${plus(b)})² = ${quad([1, 2 * b, b * b])}`, `So it’s (x${plus(b)})² − ${b * b}${Q[2] ? plus(Q[2]) : ''}${Q[2] ? ` = (x${plus(b)})²${plus(c)}` : ''}`] : [`Take ${N(a)} out of the x² and x terms first.`, `${N(a) === '−1' ? '−' : N(a)}(${quad([1, 2 * b, 0])})${plus(Q[2])}`.replace(/ [+−] 0$/, ''), `= ${N(a) === '−1' ? '−' : N(a)}[(x${plus(b)})² − ${b * b}]${plus(Q[2])}`.replace(/ [+−] 0$/, ''), `= ${N(a) === '−1' ? '−' : N(a)}(x${plus(b)})²${plus(c)}`]};
  }},
  {id:'qu-formula', n:'Solve with the formula, exactly', g(R) {
    const p = R.nz(-6, 6), {q, r} = R.till(() => ({q:R.i(1, 4), r:R.p([2, 3, 5, 6, 7, 10, 11, 13])}), o => o.q * o.q * o.r < 80), c = p * p - q * q * r, Q = [1, -2 * p, c], D = 4 * p * p - 4 * c;
    return {q:`Solve ${quad(Q)} = 0. Give your answers in the form p ± q√r, where p, q and r are integers and r is as small as it can be.`, a:[X(N(p), 'p ='), X(N(q), 'q ='), X(N(r), 'r =')], say:([a, b, d]) => a === p && b > 0 && d > 0 && b * b * d === q * q * r ? 'That’s right, but the number in the root still has a square in it.' : '', t:[[[-p, q, r], 'Check the sign of p: the formula starts with −b.']],
      s:['x = (−b ± √(b² − 4ac))/(2a)', `b² − 4ac = ${N(Q[1]) === '−1' ? '(−1)²' : Q[1] < 0 ? `(${N(Q[1])})²` : `${Q[1]}²`} − 4 × 1 × ${c < 0 ? `(${N(c)})` : c} = ${D}`, `x = (${N(2 * p)} ± √${D})/2, and √${D} = ${rt(1, D)}`, `x = ${N(p)} ± ${rt(q, r)}`]};
  }},
  {id:'qu-disc', n:'Use the discriminant', g(R) {
    const k = R.i(0, 3);
    if (k === 0) { const a = R.p([1, 1, 4, 9]), c = R.i(1, 6) ** 2, v = 2 * Math.sqrt(a * c); return {q:`The equation ${times(a, 'x²')} + kx + ${c} = 0 has equal roots. Find the possible values of k.`, a:L([N(v), N(-v)], 'k ='), s:['Equal roots means b² − 4ac = 0.', `k² − 4 × ${a} × ${c} = 0`, `k² = ${v * v}`, `k = ±${v}`]}; }
    if (k === 1) { const a = R.p([1, 2, 3]), b = 2 * R.i(1, 6), lim = b * b / (4 * a), none = R.b(), txt = none ? 'has no real roots' : 'has two different real roots'; return {q:`The equation ${times(a, 'x²')}${plus(R.b() ? b : -b, 'x')} + k = 0 ${txt}. Find the range of values of k.`, a:[P(R, none ? ['k >', 'k <'] : ['k <', 'k >']), X(fr(b * b, 4 * a))], s:[none ? 'No real roots means b² − 4ac < 0.' : 'Two different real roots means b² − 4ac > 0.', `${b * b} − ${4 * a}k ${none ? '<' : '>'} 0`, `${4 * a}k ${none ? '>' : '<'} ${b * b}`, `k ${none ? '>' : '<'} ${fr(b * b, 4 * a)}`], h:lim}; }
    if (k === 2) { /* x² + (k + d)x + e = 0 with e a square: (k + d)² = 4e */ const e = R.i(1, 5) ** 2, d = R.nz(-6, 6), r = 2 * Math.sqrt(e); return {q:`The equation x² + (k${plus(d)})x + ${e} = 0 has equal roots. Find the possible values of k.`, a:L([N(r - d), N(-r - d)], 'k ='), s:['Equal roots means b² − 4ac = 0.', `(k${plus(d)})² − 4 × ${e} = 0`, `(k${plus(d)})² = ${4 * e}, so k${plus(d)} = ±${r}`, `k = ${N(r - d)} or k = ${N(-r - d)}`]}; }
    const n = R.p([0, 0, 1, 2, 2]), Q = R.till(() => { if (n === 1) { const a = R.i(1, 3), b = R.nz(-4, 4); return [a, 2 * a * b, a * b * b]; } return [R.i(1, 3), R.nz(-7, 7), R.nz(-6, 6)]; }, q => n === 1 || Math.sign(q[1] ** 2 - 4 * q[0] * q[2]) === n - 1), D = Q[1] ** 2 - 4 * Q[0] * Q[2]; return {q:`Find the discriminant of ${quad(Q)}, and say how many real roots ${quad(Q)} = 0 has.`, a:[X(N(D), 'b² − 4ac ='), C(['None', 'One', 'Two'], D < 0 ? 0 : D ? 2 : 1, 'Real roots')], s:[`a = ${N(Q[0])}, b = ${N(Q[1])} and c = ${N(Q[2])}.`, `b² − 4ac = ${Q[1] ** 2} − 4 × ${Q[0]} × ${Q[2] < 0 ? `(${N(Q[2])})` : Q[2]} = ${N(D)}`, D < 0 ? 'It’s negative, so there are no real roots.' : D ? 'It’s positive, so there are two real roots.' : 'It’s zero, so there’s one (repeated) root.']};
  }},
  {id:'qu-hidden', n:'Hidden quadratics', g(R) {
    const k = R.i(0, 2), [p, q] = R.di(2, 1, 6);
    if (k === 0) return {q:`Solve x⁴ − ${p * p + q * q}x² + ${p * p * q * q} = 0.`, a:L([N(p), N(-p), N(q), N(-q)]), s:['Let u = x². It’s a quadratic in u.', `u² − ${p * p + q * q}u + ${p * p * q * q} = 0, so (u − ${p * p})(u − ${q * q}) = 0`, `x² = ${p * p} or x² = ${q * q}`, `x = ±${p} or x = ±${q}`]};
    if (k === 1) return {q:`Solve x − ${p + q}√x + ${p * q} = 0.`, a:L([N(p * p), N(q * q)]), t:[[L([N(p), N(q)]), 'Those are the values of √x. Square them to get x.']], s:['Let u = √x, so x = u².', `u² − ${p + q}u + ${p * q} = 0, so (u − ${p})(u − ${q}) = 0`, `√x = ${p} or √x = ${q}`, `x = ${p * p} or x = ${q * q}`]};
    const b = R.p([2, 3]), [m, n] = R.di(2, 0, b === 2 ? 5 : 3), A = b ** m, B = b ** n; return {q:`Solve ${b}^(2x) − ${A + B}(${b}ˣ) + ${A * B} = 0.`, a:L([N(m), N(n)]), t:[[L([N(A), N(B)]), `Those are the values of ${b}ˣ. Now find x.`]], s:[`Let u = ${b}ˣ, so ${b}^(2x) = u².`, `u² − ${A + B}u + ${A * B} = 0, so (u − ${A})(u − ${B}) = 0`, `${b}ˣ = ${A} or ${b}ˣ = ${B}`, `x = ${m} or x = ${n}`]};
  }},
],

'ma-equations-and-inequalities':[
  {id:'eq-linear', n:'Simultaneous equations', g(R) {
    const {x, y, a, b, c, d} = R.till(() => ({x:R.nz(-6, 6), y:R.nz(-6, 6), a:R.i(1, 6), b:R.nz(-6, 6), c:R.i(1, 6), d:R.nz(-6, 6)}), o => o.a * o.d !== o.b * o.c && o.a !== o.c && Math.abs(o.b) !== Math.abs(o.d)), e = a * x + b * y, f = c * x + d * y, g = gcd(b, d), m = Math.abs(d / g), n = Math.abs(b / g), add = b * d < 0;
    const co = add ? a * m + c * n : a * m - c * n, rh = add ? e * m + f * n : e * m - f * n;
    return {q:`Solve the simultaneous equations\n${times(a, 'x')}${plus(b, 'y')} = ${N(e)}\n${times(c, 'x')}${plus(d, 'y')} = ${N(f)}`, a:[X(N(x), 'x ='), X(N(y), 'y =')], s:['Multiply one or both equations so the y terms match, then add or subtract.', `${m === 1 ? 'The first' : `The first × ${m}`}: ${times(a * m, 'x')}${plus(b * m, 'y')} = ${N(e * m)}`, `${n === 1 ? 'The second' : `The second × ${n}`}: ${times(c * n, 'x')}${plus(d * n, 'y')} = ${N(f * n)}`, `${add ? 'Add' : 'Subtract'}: ${times(co, 'x')} = ${N(rh)}, so x = ${N(x)}`, `Put that back in: y = ${N(y)}`]};
  }},
  {id:'eq-curve', n:'Where a line meets a curve', g(R) {
    if (R.b()) { const [p, q] = R.di(2, -5, 5, v => v), m = R.nz(-3, 3), c = R.nz(-6, 6), Q = [1, m - p - q, p * q + c]; return {q:`Find the coordinates of the points where y = ${lin(m, c)} meets y = ${quad(Q)}.`, a:[X(N(p), '('), X(N(m * p + c), ',', {u:')'}), X(N(q), 'and ('), X(N(m * q + c), ',', {u:')'})], any:2, s:['Where they meet, the y values are equal.', `${quad(Q)} = ${lin(m, c)}`, `${quad([1, -p - q, p * q])} = 0, so ${br(p)}${br(q)} = 0`, `x = ${N(p)}: y = ${N(m * p + c)}. x = ${N(q)}: y = ${N(m * q + c)}`]}; }
    /* x² + y² = r with a line through two of its points */
    const [p, q, r] = R.p([[3, 4, 25], [1, 2, 5], [1, 3, 10], [2, 3, 13], [1, 4, 17], [2, 4, 20], [2, 5, 29], [1, 5, 26], [6, 8, 100]]), s = R.s(); /* (p, q) and (−q, −p) lie on y = x + (q − p); (p, −q)… on y = x − (p + q) */
    const [A, B] = s > 0 ? [[p, q], [-q, -p]] : [[p, -q], [q, -p]], c = A[1] - A[0];
    return {q:`Solve the simultaneous equations\ny = ${lin(1, c)}\nx² + y² = ${r}`, a:[X(N(A[0]), 'x ='), X(N(A[1]), ', y ='), X(N(B[0]), 'or x ='), X(N(B[1]), ', y =')], any:2, s:['Put the first equation into the second.', `x² + (${lin(1, c)})² = ${r}`, `${quad([2, 2 * c, c * c - r])} = 0, so ${quad([1, c, (c * c - r) / 2])} = 0`, `${br(A[0])}${br(B[0])} = 0`, `x = ${N(A[0])}, y = ${N(A[1])} or x = ${N(B[0])}, y = ${N(B[1])}`]};
  }},
  {id:'eq-lineq', n:'Linear inequalities', g(R) {
    const {a, b, c, d} = R.till(() => ({a:R.nz(-6, 6), b:R.nz(-9, 9), c:R.i(-3, 5), d:R.nz(-12, 12)}), o => o.a !== o.c && Math.abs(o.d - o.b) > 0), k = a - c, v = d - b, op = R.p(['<', '>', '≤', '≥']), flip = {'<':'>', '>':'<', '≤':'≥', '≥':'≤'}, o = k < 0 ? flip[op] : op;
    return {q:`Solve ${lin(a, b)} ${op} ${lin(c, d)}.`, a:[P(R, [`x ${o}`, `x ${flip[o]}`]), X(fr(v, k))], s:['Collect the x terms on one side and the numbers on the other.', k === 1 ? `${times(a, 'x')}${c ? plus(-c, 'x') : ''} ${op} ${N(d)}${plus(-b)}` : `${times(k, 'x')} ${op} ${N(v)}`, k < 0 ? `Dividing by a negative number turns the sign round: x ${o} ${fr(v, k)}` : `x ${o} ${fr(v, k)}`]};
  }},
  {id:'eq-quadineq', n:'Quadratic inequalities', g(R) {
    const a = R.p([1, 1, 1, 2]), {r, s} = R.till(() => ({r:R.i(-7, 7), s:R.i(-7, 7)}), o => gcd(a, o.r) === 1 && o.r / a < o.s && (o.r || a === 1)), Q = [a, -(a * s + r), r * s], inside = R.b(), eq = R.b(), op = inside ? (eq ? '≤' : '<') : (eq ? '≥' : '>'), l = eq ? '≤' : '<', g = eq ? '≥' : '>';
    return {q:`Solve ${quad(Q)} ${op} 0. Call the two critical values p and q, with p < q.`, a:[X(fr(r, a), 'p ='), X(N(s), 'q ='), P(R, inside ? [`p ${l} x ${l} q`, `x ${l} p or x ${g} q`] : [`x ${l} p or x ${g} q`, `p ${l} x ${l} q`], 'Solution')], s:['Solve the equation first, then think about the shape of the graph.', `(${lin(a, -r)})${br(s)} = 0, so x = ${fr(r, a)} or x = ${N(s)}`, `The graph is a U shape, so it’s ${inside ? 'below' : 'above'} the x-axis ${inside ? 'between them' : 'outside them'}.`, inside ? `${fr(r, a)} ${l} x ${l} ${N(s)}` : `x ${l} ${fr(r, a)} or x ${g} ${N(s)}`]};
  }},
  {id:'eq-both', n:'Two inequalities at once', g(R) {
    const [r, s] = R.di(2, -4, 9), c = R.i(r + 1, Math.max(r + 1, s - 1)), a = R.i(2, 5), b = R.nz(-6, 6); if (s - r < 2) return this.g(R);
    return {q:`Find the set of values of x for which both ${lin(a, b)} > ${N(a * c + b)} and ${quad([1, -r - s, r * s])} < 0.`, a:[X(N(c), ''), X(N(s), '< x <')], t:[[[r, s], 'That’s only the second inequality. x has to fit the first one too.']], s:['Solve each one, then find where they overlap.', `${lin(a, b)} > ${N(a * c + b)} gives x > ${N(c)}`, `${br(r)}${br(s)} < 0 gives ${N(r)} < x < ${N(s)}`, `Both are true when ${N(c)} < x < ${N(s)}`]};
  }},
],

'ma-graphs-and-transformations':[
  {id:'gr-point', n:'Where a point moves to', g(R) {
    const x = R.nz(-6, 6), y = R.nz(-6, 6), a = R.i(2, 5), k = R.p([2, 3, 4]), kind = R.p(['maximum', 'minimum', 'turning']);
    const [eq, X1, Y1, why, bad] = R.p([
      [`f(x + ${a})`, x - a, y, `the x + ${a} inside the bracket moves it ${a} to the left`, [x + a, y]], [`f(x − ${a})`, x + a, y, `the x − ${a} inside the bracket moves it ${a} to the right`, [x - a, y]],
      [`f(x) + ${a}`, x, y + a, `adding ${a} outside moves it up ${a}`], [`f(x) − ${a}`, x, y - a, `taking ${a} off outside moves it down ${a}`],
      [`${k}f(x)`, x, k * y, `a ${k} outside multiplies the y-coordinate by ${k}`, [k * x, y]], [`f(${k}x)`, [x, k], y, `a ${k} inside divides the x-coordinate by ${k}`, [k * x, y]], [`f(x/${k})`, k * x, y, `the x/${k} inside multiplies the x-coordinate by ${k}`, [x / k, y]],
      ['−f(x)', x, -y, 'a minus outside reflects it in the x-axis, so y changes sign', [-x, y]], ['f(−x)', -x, y, 'a minus inside reflects it in the y-axis, so x changes sign', [x, -y]],
      [`${k}f(x + ${a})`, x - a, k * y, `the x + ${a} inside moves it ${a} to the left, and the ${k} outside multiplies y by ${k}`, [x + a, k * y]], [`f(${k}x) + ${a}`, [x, k], y + a, `the ${k} inside divides x by ${k}, and adding ${a} moves it up ${a}`, [k * x, y + a]],
    ]), nx = Array.isArray(X1) ? fr(...X1) : N(X1);
    return {q:`The curve y = f(x) has a ${kind} point at (${N(x)}, ${N(y)}).\nFind the coordinates of this point on the curve y = ${eq}.`, a:[X(nx, '('), X(N(Y1), ',', {u:')'})], t:bad ? [[bad, 'Changes inside the bracket act on x, and they do the opposite of what you’d expect.']] : [], s:['Changes outside the bracket act on y. Changes inside act on x, and do the opposite of what you’d expect.', why[0].toUpperCase() + why.slice(1) + '.', `(${nx}, ${N(Y1)})`]};
  }},
  {id:'gr-translate', n:'Equation after a translation', g(R) {
    const p = R.nz(-5, 5), q = R.nz(-6, 6), b = R.nz(-6, 6), c = R.i(-5, 5), Q = [1, b, c], T = [1, b - 2 * p, p * p - b * p + c + q];
    return {q:`The curve y = ${quad(Q)} is moved ${Math.abs(p)} ${Math.abs(p) === 1 ? 'unit' : 'units'} ${p > 0 ? 'right' : 'left'} and ${Math.abs(q)} ${Math.abs(q) === 1 ? 'unit' : 'units'} ${q > 0 ? 'up' : 'down'}. Find the equation of the new curve in the form y = x² + bx + c.`, a:E(quad(T), 'y ='), t:[[quad([1, b + 2 * p, p * p + b * p + c + q]), `Moving ${p > 0 ? 'right' : 'left'} ${Math.abs(p)} means replacing x with x ${sgn(-p)} ${Math.abs(p)}, not x ${sgn(p)} ${Math.abs(p)}.`]],
      s:[`Replace x with (x ${sgn(-p)} ${Math.abs(p)}), then ${q > 0 ? 'add' : 'take off'} ${Math.abs(q)}.`, `y = ${br(p)}²${plus(b, br(p))}${c ? plus(c) : ''}${plus(q)}`, `= ${quad([1, -2 * p, p * p])}${plus(b, 'x')}${plus(-b * p)}${plus(c + q)}`.replace(/ [+−] 0$/, ''), `= ${quad(T)}`]};
  }},
  {id:'gr-asymptote', n:'Asymptotes', g(R) {
    const a = R.nz(-9, 9), b = R.nz(-7, 7), c = R.nz(-7, 7);
    return {q:`Write down the equations of the asymptotes of the curve y = ${a < 0 ? '−' : ''}${Math.abs(a)}/(x${plus(b)})${plus(c)}.`, a:[X(N(-b), 'x ='), X(N(c), 'y =')], t:[[[b, c], 'The bottom is zero there, so check the sign of x.']], s:['The vertical one is where the bottom of the fraction is zero. The other is what y gets close to when x is huge.', `x${plus(b)} = 0, so x = ${N(-b)}`, `The fraction gets close to 0, so y gets close to ${N(c)}: y = ${N(c)}`]};
  }},
  {id:'gr-cubic', n:'Where a cubic crosses the axes', g(R) {
    if (R.b()) { const [p, q] = R.di(2, -6, 6, v => v), Q = [1, -p - q, p * q, 0]; return {q:`Find the x-coordinates of the points where y = ${quad(Q)} crosses the x-axis.`, a:L(['0', N(p), N(q)]), s:['Every term has an x in it, so take x out first.', `x(${quad([1, -p - q, p * q])}) = 0`, `x${br(p)}${br(q)} = 0`, `x = 0, x = ${N(p)} or x = ${N(q)}`]}; }
    const p = R.nz(-4, 4), q = R.nz(-4, 4), a = R.p([1, 1, 2, -1]), sq = R.b(); const f = sq ? `${times(a, '')}${br(p)}²${br(q)}` : `${times(a, '')}${br(p)}${br(q)}${br(-q - 1 || 5)}`, z = sq ? a * p * p * -q : a * -p * -q * (q + 1 || -5);
    if (!sq && (p === q || p === -q - 1)) return this.g(R);
    return {q:`Where does the curve y = ${f.replace('1(', '(')} cross the y-axis?`, a:X(N(z), 'y ='), s:['On the y-axis, x = 0.', `y = ${a === 1 ? '' : N(a) + ' × '}${sq ? `(${N(-p)})² × ${-q < 0 ? `(${N(-q)})` : N(-q)}` : [-p, -q, -(-q - 1 || 5)].map(v => v < 0 ? `(${N(v)})` : N(v)).join(' × ')}`, `= ${N(z)}`]};
  }},
],

'ma-coordinate-geometry':[
  {id:'li-two', n:'Line through two points', g(R) {
    const {x, y, u, v} = R.till(() => ({x:R.i(-6, 6), y:R.i(-6, 6), u:R.i(-6, 6), v:R.i(-6, 6)}), o => o.x < o.u && o.y !== o.v && o.u - o.x < 9), m = [v - y, u - x], c = [y * m[1] - m[0] * x, m[1]];
    return {q:`Find the equation of the line through (${N(x)}, ${N(y)}) and (${N(u)}, ${N(v)}), in the form y = mx + c.`, a:[X(fr(...m), 'm ='), X(fr(...c), 'c =')], t:[[[m[1] / m[0], null], 'The gradient is the change in y over the change in x, not the other way up.']], s:['Gradient = (change in y)/(change in x)', `m = (${N(v)} − ${y < 0 ? `(${N(y)})` : y})/(${N(u)} − ${x < 0 ? `(${N(x)})` : x}) = ${fr(...m)}`, `Put in a point: ${N(y)} = ${fr(...m).includes('/') ? fr(...m) : N(m[0] / m[1])} × ${x < 0 ? `(${N(x)})` : x} + c, so c = ${fr(...c)}`, `y = ${line(m, c)}`]};
  }},
  {id:'li-perp', n:'Perpendicular lines', g(R) {
    const {a, b, x, y} = R.till(() => ({a:R.nz(-5, 5), b:R.nz(-5, 5), x:R.nz(-6, 6), y:R.i(-6, 6)}), o => gcd(o.a, o.b) === 1 && o.a > 0), k = R.nz(-12, 12), g = [-a, b], m = [b, a], c = [y * a - b * x, a];
    return {q:`Line l has equation ${times(a, 'x')}${plus(b, 'y')} = ${N(k)}. Find the equation of the line perpendicular to l that passes through (${N(x)}, ${N(y)}), in the form y = mx + c.`, a:[X(fr(...m), 'm ='), X(fr(...c), 'c =')], t:[[[-a / b, null], 'That’s the gradient of l. The perpendicular gradient is −1 over it.'], [[-b / a, null], 'Check the sign: the two gradients multiply to make −1.'], [[a / b, null], 'The perpendicular gradient is −1 over the gradient of l.']], s:['Find the gradient of l, then use −1 over it.', `Gradient of l: ${fr(...g)}`, `Perpendicular gradient: ${fr(...m)}`, `${N(y)} = ${fr(...m)} × ${x < 0 ? `(${N(x)})` : x} + c, so c = ${fr(...c)}`, `y = ${line(m, c)}`]};
  }},
  {id:'li-bisect', n:'Perpendicular bisector', g(R) {
    const {x, y, u, v} = R.till(() => ({x:R.i(-6, 6), y:R.i(-6, 6), u:R.i(-6, 6), v:R.i(-6, 6)}), o => o.x < o.u && o.y !== o.v && (o.x + o.u) % 2 === 0 && (o.y + o.v) % 2 === 0), M = [(x + u) / 2, (y + v) / 2], g = [v - y, u - x], m = [-g[1], g[0]], c = [M[1] * m[1] - m[0] * M[0], m[1]];
    return {q:`A is (${N(x)}, ${N(y)}) and B is (${N(u)}, ${N(v)}). Find the equation of the perpendicular bisector of AB, in the form y = mx + c.`, a:[X(fr(...m), 'm ='), X(fr(...c), 'c =')], t:[[[g[0] / g[1], null], 'That’s the gradient of AB. The bisector is perpendicular to it.']], s:['It goes through the midpoint of AB, at right angles to AB.', `Midpoint: (${N(M[0])}, ${N(M[1])})`, `Gradient of AB: ${fr(...g)}, so the bisector’s is ${fr(...m)}`, `${N(M[1])} = ${fr(...m)} × ${M[0] < 0 ? `(${N(M[0])})` : N(M[0])} + c, so c = ${fr(...c)}`, `y = ${line(m, c)}`]};
  }},
  {id:'li-length', n:'Length between two points', g(R) {
    const {x, y, u, v} = R.till(() => ({x:R.i(-7, 7), y:R.i(-7, 7), u:R.i(-7, 7), v:R.i(-7, 7)}), o => o.x !== o.u && o.y !== o.v), n = (u - x) ** 2 + (v - y) ** 2;
    return {q:`Find the exact distance between (${N(x)}, ${N(y)}) and (${N(u)}, ${N(v)}).`, a:X(rt(1, n)), s:['Use Pythagoras on the change in x and the change in y.', `√(${u - x < 0 ? `(${N(u - x)})` : u - x}² + ${v - y < 0 ? `(${N(v - y)})` : v - y}²) = √${n}`, ...(rt(1, n) !== '√' + n ? [`= ${rt(1, n)}`] : [])]};
  }},
  {id:'li-area', n:'Triangle made with the axes', g(R) {
    const p = R.i(1, 5), q = R.till(() => R.i(1, 6), v => gcd(v, p) === 1), k = p * q * R.i(1, 3), s = R.s(), A = [k * k, 2 * p * q];
    return {q:`The line ${times(p, 'x')} ${sgn(s)} ${times(q, 'y')} = ${k} crosses the x-axis at A and the y-axis at B. O is the origin. Find the area of triangle OAB.`, a:X(fr(...A), 'Area ='), s:['Put y = 0 to find A, and x = 0 to find B.', `A is (${k / p}, 0) and B is (0, ${N(s * k / q)})`, `Area = ½ × ${k / p} × ${k / q} = ${fr(...A)}`]};
  }},
],

'ma-circles':[
  {id:'ci-centre', n:'Centre and radius', g(R) {
    const a = R.nz(-7, 7), b = R.nz(-7, 7), r2 = R.p([4, 9, 16, 25, 36, 49, 5, 8, 10, 12, 18, 20, 45]), c = a * a + b * b - r2;
    return {q:`Find the centre and the radius of the circle x² + y²${plus(-2 * a, 'x')}${plus(-2 * b, 'y')}${c ? plus(c) : ''} = 0.`, a:[X(N(a), 'Centre ('), X(N(b), ',', {u:')'}), X(rt(1, r2), 'Radius =')], t:[[[-a, -b, null], 'Check the signs of the centre: (x − 3)² means the x-coordinate is 3.'], [[a, b, r2], 'That’s the radius squared.']], s:['Complete the square for x and for y.', `(x${plus(-a)})² − ${a * a} + (y${plus(-b)})² − ${b * b}${c ? plus(c) : ''} = 0`, `(x${plus(-a)})² + (y${plus(-b)})² = ${r2}`, `Centre (${N(a)}, ${N(b)}), radius ${rt(1, r2)}`]};
  }},
  {id:'ci-diameter', n:'Equation from a diameter', g(R) {
    const {x, y, u, v} = R.till(() => ({x:R.i(-8, 8), y:R.i(-8, 8), u:R.i(-8, 8), v:R.i(-8, 8)}), o => (o.x + o.u) % 2 === 0 && (o.y + o.v) % 2 === 0 && (o.x !== o.u || o.y !== o.v) && o.x + o.u && o.y + o.v), a = (x + u) / 2, b = (y + v) / 2, k = (x - a) ** 2 + (y - b) ** 2;
    return {q:`A (${N(x)}, ${N(y)}) and B (${N(u)}, ${N(v)}) are the ends of a diameter of a circle. Its equation is (x − a)² + (y − b)² = k. Find a, b and k.`, a:[X(N(a), 'a ='), X(N(b), 'b ='), X(N(k), 'k =')], t:[[[a, b, 4 * k], 'That uses the diameter. k is the radius squared.']], s:['The centre is the midpoint of the diameter.', `Centre (${N(a)}, ${N(b)})`, `k is the radius squared: the distance from the centre to A, squared`, `k = ${(x - a) < 0 ? `(${N(x - a)})` : N(x - a)}² + ${(y - b) < 0 ? `(${N(y - b)})` : N(y - b)}² = ${k}`]};
  }},
  {id:'ci-tangent', n:'Tangent to a circle', g(R) {
    const a = R.i(-4, 4), b = R.i(-4, 4), [p, q] = R.p([[3, 4], [1, 2], [2, 3], [1, 3], [2, 1], [4, 3], [3, 1], [5, 2], [1, 4]]), dx = p * R.s(), dy = q * R.s(), x = a + dx, y = b + dy, m = [-dx, dy], c = [y * dy + dx * x, dy];
    return {q:`P (${N(x)}, ${N(y)}) is on the circle with centre C (${N(a)}, ${N(b)}). Find the equation of the tangent at P, in the form y = mx + c.`, a:[X(fr(...m), 'm ='), X(fr(...c), 'c =')], t:[[[dy / dx, null], 'That’s the gradient of the radius. The tangent is perpendicular to it.']], s:['The tangent is perpendicular to the radius CP.', `Gradient of CP = ${fr(dy, dx)}`, `Gradient of the tangent = ${fr(...m)}`, `${N(y)} = ${fr(...m)} × ${x < 0 ? `(${N(x)})` : x} + c, so c = ${fr(...c)}`, `y = ${line(m, c)}`]};
  }},
  {id:'ci-touch', n:'When a line just touches', g(R) {
    const m = R.p([1, -1, 2, -2, 3]), j = R.i(1, 4), r2 = (1 + m * m) * j * j, k = (1 + m * m) * j;
    return {q:`The line y = ${times(m, 'x')} + k is a tangent to the circle x² + y² = ${r2}. Find the possible values of k.`, a:L([N(k), N(-k)], 'k ='), s:['Put the line into the circle. A tangent meets it once, so the discriminant is zero.', `x² + (${times(m, 'x')} + k)² = ${r2} gives ${1 + m * m}x²${plus(2 * m, 'kx')} + k² − ${r2} = 0`, `b² − 4ac = 0: ${4 * m * m}k² − ${4 * (1 + m * m)}(k² − ${r2}) = 0`, `4k² = ${4 * (1 + m * m) * r2}, so k² = ${k * k}`, `k = ±${k}`]};
  }},
  {id:'ci-tanlength', n:'Length of a tangent', g(R) {
    const [r, t] = R.p([[3, 4], [5, 12], [6, 8], [8, 15], [2, 3], [3, 5], [4, 5], [1, 4], [2, 6], [3, 6], [4, 3], [5, 5]]), d2 = r * r + t * t, {x, y} = R.till(() => { const x = R.i(0, 17); return {x, y:Math.sqrt(d2 - x * x)}; }, o => Number.isInteger(o.y)), a = R.i(-3, 3), b = R.i(-3, 3);
    if (!Number.isInteger(y)) return this.g(R);
    return {q:`A circle has centre C (${N(a)}, ${N(b)}) and radius ${r}. The tangent from P (${N(a + x)}, ${N(b + y)}) touches the circle at T. Find the exact length of PT.`, a:X(rt(1, t * t), 'PT ='), t:[[X(rt(1, d2)), 'That’s PC. PT is one of the shorter sides of the right-angled triangle.']], s:['The radius CT meets the tangent at a right angle, so PCT is a right-angled triangle.', `PC² = ${x}² + ${y}² = ${d2}`, `PT² = PC² − ${r}² = ${d2} − ${r * r} = ${t * t}`, `PT = ${rt(1, t * t)}`]};
  }},
],

'ma-polynomials-and-factor-theorem':[
  {id:'po-find', n:'Find the missing number', g(R) {
    const a = R.nz(-3, 3), p = R.i(1, 3), {r, s} = R.till(() => ({r:R.nz(-6, 6), s:R.nz(-6, 6)}), o => p * a * a + o.r * a + o.s === p * a * a + o.r * a + o.s), Q = [p, r - p * a, s - a * r, -a * s], which = R.p([1, 2].filter(i => Q[i])) ?? 1; void s;
    if (!Q[which] || !Q[3]) return this.g(R); const T = Q.map((c, i) => i === which ? null : c), f = T.map((c, i) => { const xp = pw('x', 3 - i), first = i === 0; return c === null ? (first ? '' : ' + ') + (xp === 'x' ? 'kx' : 'k' + xp) : !c ? '' : first ? times(c, xp) : plus(c, xp); }).join('');
    const rest = vals(T.map(c => c ?? 0), a), co = a ** (3 - which);
    return {q:`(${lin(1, -a)}) is a factor of f(x) = ${f}. Find the value of k.`, a:X(N(Q[which]), 'k ='), t:[[X(N(-Q[which])), 'Check the signs when you rearrange.']], s:[`If (${lin(1, -a)}) is a factor, f(${N(a)}) = 0.`, `f(${N(a)}) = ${N(rest)}${plus(co, 'k')} = 0`, `k = ${N(Q[which])}`]};
  }},
  {id:'po-solve', n:'Solve a cubic from one factor', g(R) {
    const [p, q, r] = R.sh(R.di(3, -5, 5, v => v)), c = R.p([1, 1, 2]), {m} = c === 1 ? {m:r} : {m:R.p([1, 3, -1, -3, 5])}; /* (x − p)(x − q)(cx − m) */
    if (c === 1 && (m === p || m === q)) return this.g(R); const B = [c, -(c * q + m), q * m], Q = [B[0], B[1] - p * B[0], B[2] - p * B[1], -p * B[2]];
    return {q:`(${lin(1, -p)}) is a factor of f(x) = ${quad(Q)}. Solve f(x) = 0.`, a:L([N(p), N(q), fr(m, c)]), s:[`Divide f(x) by (${lin(1, -p)}) to get a quadratic.`, `f(x) = (${lin(1, -p)})(${quad(B)})`, `= (${lin(1, -p)})(${lin(1, -q)})(${lin(c, -m)})`, `x = ${N(p)}, x = ${N(q)} or x = ${fr(m, c)}`]};
  }},
  {id:'po-divide', n:'Algebraic division', g(R) {
    const p = R.nz(-4, 4), a = R.i(1, 4), b = R.nz(-6, 6), c = R.nz(-8, 8), Q = [a, b - p * a, c - p * b, -p * c];
    return {q:`Divide ${quad(Q)} by (${lin(1, -p)}).`, a:E(quad([a, b, c])), s:[`The answer starts with ${times(a, 'x²')}, because ${times(a, 'x²')} × x = ${times(a, 'x³')}.`, `${times(a, 'x²')}(${lin(1, -p)}) = ${quad([a, -a * p, 0, 0])}. Take it off, which leaves ${quad([b, c - p * b, -p * c])}`, `Then ${times(b, 'x')}(${lin(1, -p)}), which leaves ${lin(c, -p * c)}`, `Then ${N(c)}. The answer is ${quad([a, b, c])}`]};
  }},
  {id:'po-fraction', n:'Simplify an algebraic fraction', g(R) {
    const [r, s, t] = R.sh(R.di(3, -7, 7, v => v)); const T = [1, -(r + s), r * s], B = [1, -(r + t), r * t];
    return {q:`(${quad(T)})/(${quad(B)}) simplifies to (x + a)/(x + b). Find a and b.`, a:[X(N(-s), 'a ='), X(N(-t), 'b =')], t:[[[s, t], 'Check the signs.']], s:['Factorise the top and the bottom, then cancel what they share.', `= (${br(r)}${br(s)})/(${br(r)}${br(t)})`, `Cancel ${br(r)}: (x${plus(-s)})/(x${plus(-t)})`, `a = ${N(-s)} and b = ${N(-t)}`]};
  }},
],

'ma-binomial-expansion':[
  {id:'bi-first', n:'First three terms', g(R) {
    const n = R.i(5, 10), a = R.p([1, 1, 1, 2]), b = R.p([2, 3, -2, -3, -1, 4]), N0 = a === 2 ? R.i(4, 6) : n, c = [0, 1, 2].map(r => choose(N0, r) * a ** (N0 - r) * b ** r);
    return {q:`Find the first three terms of the expansion of (${a}${plus(b, 'x')})${up(N0)}, in ascending powers of x.`, a:E(poly([[c[0], 0], [c[1], 1], [c[2], 2]])), f3:1, t:[[poly([[c[0], 0], [c[1], 1], [c[2] / b, 2]]), `Square the whole of ${times(b, 'x')}, not just the x.`], ...(b < 0 ? [[poly([[c[0], 0], [Math.abs(c[1]), 1], [c[2], 2]]), 'Check the sign of the x term.']] : [])],
      s:['Each term is ⁿCᵣ × (first number)ⁿ⁻ʳ × (x term)ʳ.'.replace('ⁿCᵣ × (first number)ⁿ⁻ʳ × (x term)ʳ', '“n choose r”, times the powers of the two parts'), `${a === 1 ? '1' : `${a}${up(N0)}`} + ${N0} × ${a === 1 ? '' : `${a}${up(N0 - 1)} × `}(${times(b, 'x')}) + ${choose(N0, 2)} × ${a === 1 ? '' : `${a}${up(N0 - 2)} × `}(${times(b, 'x')})²`, `= ${poly([[c[0], 0], [c[1], 1], [c[2], 2]])}`]};
  }},
  {id:'bi-coeff', n:'One coefficient', g(R) {
    const n = R.i(5, 9), a = R.p([1, 2, 3]), b = R.p([2, -2, 3, -1, 5, -3]), r = R.i(2, 3), v = choose(n, r) * a ** (n - r) * b ** r;
    return {q:`Find the coefficient of ${pw('x', r)} in the expansion of (${a}${plus(b, 'x')})${up(n)}.`, a:X(N(v)), t:[[X(N(-v)), 'Check the sign.'], ...(b * b !== 1 ? [[X(N(choose(n, r) * a ** (n - r) * b)), `The ${N(b)} has to be raised to the power ${r} as well.`]] : [])], s:[`Choose ${r} of the ${n} brackets to give the x term: that’s “${n} choose ${r}”.`, `${n} choose ${r} = ${choose(n, r)}`, `${choose(n, r)} × ${a}${up(n - r)} × (${N(b)})${up(r)} = ${N(v)}`]};
  }},
  {id:'bi-find', n:'Find the number in the bracket', g(R) {
    const n = R.i(5, 12), k = R.i(2, 6), c = choose(n, 2) * k * k;
    return {q:`The coefficient of x² in the expansion of (1 + kx)${up(n)} is ${big(c)}. k is positive. Find k.`, a:X(N(k), 'k ='), s:[`The x² term is “${n} choose 2” × (kx)².`, `${choose(n, 2)}k² = ${big(c)}`, `k² = ${k * k}, so k = ${k}`]};
  }},
  {id:'bi-product', n:'An extra bracket in front', g(R) {
    const n = R.i(4, 8), p = R.i(1, 4), q = R.nz(-4, 4), b = R.p([2, -2, 3, -1, -3]), c1 = n * b, c2 = choose(n, 2) * b * b, v = p * c2 + q * c1;
    return {q:`Find the coefficient of x² in the expansion of (${lin(q, 0) === 'x' ? `${p} + x` : `${p}${plus(q, 'x')}`})(1${plus(b, 'x')})${up(n)}.`, a:X(N(v)), t:[[X(N(p * c2)), `There’s another x² term: ${times(q, 'x')} times the x term.`]], s:['Two pairs of terms make x²: number × x², and x × x.', `(1${plus(b, 'x')})${up(n)} = 1${plus(c1, 'x')}${plus(c2, 'x²')} + …`, `${p} × ${N(c2)} + ${q < 0 ? `(${N(q)})` : q} × ${c1 < 0 ? `(${N(c1)})` : c1} = ${N(v)}`]};
  }},
],

'ma-sine-and-cosine-rules':[
  {id:'tr-cosside', n:'Cosine rule: find a side', g(R) {
    const b = R.d(4, 14), c = R.d(4, 14), A = R.till(() => R.i(25, 140), a => Math.abs(a - 90) > 6), v = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A)));
    return {q:`In triangle ABC, AB = ${N(c)} cm, AC = ${N(b)} cm and angle BAC = ${A}°. Find the length of BC, to 3 significant figures.`, a:V(v, 'BC =', 'cm'), t:[[X(N(v * v)), 'That’s BC². Take the square root.'], [V(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A))), 'Check your calculator is in degrees.'], [V(Math.sqrt(b * b + c * c)), 'That’s Pythagoras, which needs a right angle. Use the cosine rule.']], s:['You know two sides and the angle between them: a² = b² + c² − 2bc cos A.', `BC² = ${N(b)}² + ${N(c)}² − 2 × ${N(b)} × ${N(c)} × cos ${A}° = ${sf(v * v, 5)}`, `BC = ${sf(v)} cm`]};
  }},
  {id:'tr-cosangle', n:'Cosine rule: find an angle', g(R) {
    const {a, b, c} = R.till(() => ({a:R.i(5, 16), b:R.i(5, 16), c:R.i(5, 16)}), o => o.a + o.b > o.c + 1 && o.b + o.c > o.a + 1 && o.a + o.c > o.b + 1 && new Set([o.a, o.b, o.c]).size === 3 && o.b * o.b + o.c * o.c !== o.a * o.a), k = (b * b + c * c - a * a) / (2 * b * c), v = deg(Math.acos(k));
    return {q:`A triangle has sides AB = ${c} cm, BC = ${a} cm and CA = ${b} cm. Find angle BAC, to 1 decimal place.`, a:V(v, '', '°', {dp:1}), t:[[V(Math.acos(k)), 'Check your calculator is in degrees.'], [V(180 - v, '', '', {dp:1}), 'Check the sign of cos A.']], s:['You know all three sides: cos A = (b² + c² − a²)/(2bc), where a is opposite the angle.', `cos A = (${b}² + ${c}² − ${a}²)/(2 × ${b} × ${c}) = ${sf(k, 4)}`, `A = ${dp(v, 1)}°`]};
  }},
  {id:'tr-sineside', n:'Sine rule: find a side', g(R) {
    const A = R.i(30, 100), B = R.i(25, 150 - A), a = R.d(5, 15), v = a * Math.sin(rad(B)) / Math.sin(rad(A));
    return {q:`In triangle ABC, angle A = ${A}°, angle B = ${B}° and BC = ${N(a)} cm. Find the length of AC, to 3 significant figures.`, a:V(v, 'AC =', 'cm'), t:[[V(a * Math.sin(rad(A)) / Math.sin(rad(B))), 'It’s the other way up: AC is opposite angle B.'], [V(a * Math.sin(B) / Math.sin(A)), 'Check your calculator is in degrees.']], s:['You know a side and the angle opposite it: use a/sin A = b/sin B.', `AC/sin ${B}° = ${N(a)}/sin ${A}°`, `AC = ${N(a)} × sin ${B}° ÷ sin ${A}° = ${sf(v)} cm`]};
  }},
  {id:'tr-sineangle', n:'Sine rule: an obtuse angle', g(R) {
    const {A, a, b} = R.till(() => ({A:R.i(20, 50), a:R.i(5, 12), b:R.i(6, 18)}), o => o.b > o.a + 1 && o.b * Math.sin(rad(o.A)) / o.a < .97), k = r4(b * Math.sin(rad(A)) / a), ac = rd(deg(Math.asin(k)), 1), v = 180 - ac;
    return {q:`In triangle ABC, angle A = ${A}°, BC = ${a} cm and AC = ${b} cm. Angle B is obtuse. Find angle B, to 1 decimal place.`, a:V(v, 'B =', '°', {dp:1}), t:[[V(ac, '', '', {dp:1}), 'That’s the acute answer. Angle B is obtuse, so take it from 180°.'], [V(Math.asin(k)), 'Check your calculator is in degrees.']], s:['Use sin B/b = sin A/a, then remember sin x = sin (180° − x).', `sin B = ${b} × sin ${A}° ÷ ${a} = ${sf(k, 4)}`, `sin⁻¹(${sf(k, 4)}) = ${dp(ac, 1)}°, but B is obtuse`, `B = 180° − ${dp(ac, 1)}° = ${dp(v, 1)}°`]};
  }},
  {id:'tr-area', n:'Area of a triangle', g(R) {
    const a = R.d(4, 15), b = R.d(4, 15), C0 = R.i(25, 150), A = a * b * Math.sin(rad(C0)) / 2;
    if (R.b()) return {q:`In triangle ABC, AC = ${N(b)} cm, BC = ${N(a)} cm and angle ACB = ${C0}°. Find the area of the triangle, to 3 significant figures.`, a:V(A, 'Area =', 'cm²'), t:[[V(2 * A), 'Don’t forget the ½.'], [V(a * b * Math.sin(C0) / 2), 'Check your calculator is in degrees.']], s:['Area = ½ab sin C, where C is the angle between the two sides.', `= ½ × ${N(a)} × ${N(b)} × sin ${C0}°`, `= ${sf(A)} cm²`]};
    const x = R.i(5, 12), y = R.i(5, 12), ar = R.i(Math.ceil(x * y * .2), Math.floor(x * y * .46)), v = deg(Math.asin(2 * ar / (x * y)));
    return {q:`Triangle PQR has area ${ar} cm², PQ = ${x} cm and QR = ${y} cm. Angle PQR is acute. Find angle PQR, to 1 decimal place.`, a:V(v, '', '°', {dp:1}), t:[[V(Math.asin(2 * ar / (x * y))), 'Check your calculator is in degrees.']], s:['Area = ½ab sin C, so work back to find the angle.', `½ × ${x} × ${y} × sin Q = ${ar}, so sin Q = ${sf(2 * ar / (x * y), 4)}`, `Q = ${dp(v, 1)}°`]};
  }},
],

'ma-trigonometry':[
  {id:'te-basic', n:'Solve sin, cos and tan equations', g(R) {
    const f = R.p(['sin', 'cos', 'tan']), k = f === 'tan' ? R.d(-3, 3, 1) || 1.2 : R.p([-1, 1]) * R.i(1, 9) / 10, a = deg({sin:Math.asin, cos:Math.acos, tan:Math.atan}[f](k)), v = (f === 'sin' ? [a, 180 - a] : f === 'cos' ? [a, 360 - a] : [a, a + 180]).map(x => (x + 360) % 360).sort((x, y) => x - y);
    return {q:`Solve ${f} x = ${N(k)} for 0° ≤ x < 360°. Give your answers to 1 decimal place.`, a:L(v, 'x =', {dp:1, u:'°'}), s:[`Your calculator gives one answer. ${f === 'sin' ? 'The other is 180° minus it' : f === 'cos' ? 'The other is 360° minus it' : 'The next is 180° on from it'}. Add 360° to any that are below 0°.`, `${f}⁻¹(${N(k)}) = ${dp(a, 1)}°`, f === 'sin' ? `180° − ${a < 0 ? `(${dp(a, 1)}°)` : dp(a, 1) + '°'} = ${dp(180 - a, 1)}°${a < 0 ? `, and ${dp(a, 1)}° + 360° = ${dp(a + 360, 1)}°` : ''}` : f === 'cos' ? `360° − ${dp(a, 1)}° = ${dp(360 - a, 1)}°` : a < 0 ? `${dp(a, 1)}° + 180° = ${dp(a + 180, 1)}°, and ${dp(a, 1)}° + 360° = ${dp(a + 360, 1)}°` : `${dp(a, 1)}° + 180° = ${dp(a + 180, 1)}°`, `x = ${and(v.map(x => dp(x, 1) + '°'))}`]};
  }},
  {id:'te-multiple', n:'Equations in 2x or x + 30°', g(R) {
    if (R.b()) { const f = R.p(['sin', 'cos', 'tan']), n = R.p([2, 2, 3]), [k, a] = R.p({sin:[['½', 30], ['√3/2', 60], ['√2/2', 45], ['−½', -30]], cos:[['½', 60], ['√3/2', 30], ['−½', 120], ['√2/2', 45]], tan:[['1', 45], ['√3', 60], ['−1', -45], ['√3/3', 30]]}[f]), all = new Set(); for (let t = -720; t <= 1440; t += 360) for (const b of f === 'sin' ? [a, 180 - a] : f === 'cos' ? [a, -a] : [a, a + 180]) { const x = (b + t) / n; if (x >= 0 && x <= 180) all.add(+x.toFixed(6)); }
      const v = [...all].sort((x, y) => x - y); return {q:`Solve ${f} ${n}x = ${k} for 0° ≤ x ≤ 180°.`, a:L(v.map(x => N(x)), 'x =', {u:'°'}), s:[`Let u = ${n}x. If x goes from 0° to 180°, u goes from 0° to ${180 * n}°.`, `${f} u = ${k} gives u = ${and(v.map(x => N(x * n) + '°'))}`, `Divide by ${n}: x = ${and(v.map(x => N(x) + '°'))}`]}; }
    const f = R.p(['sin', 'cos']), c = R.p([-1, 1]) * R.p([10, 20, 30, 40, 50, 70]), k = R.i(2, 9) / 10, a = deg(f === 'sin' ? Math.asin(k) : Math.acos(k)), v = (f === 'sin' ? [a, 180 - a] : [a, 360 - a]).map(x => ((x - c) % 360 + 360) % 360).sort((x, y) => x - y);
    if (Math.abs(v[0]) < .06 || v[1] > 359.94) return this.g(R);
    return {q:`Solve ${f}(x ${sgn(c)} ${Math.abs(c)}°) = ${N(k)} for 0° ≤ x < 360°. Give your answers to 1 decimal place.`, a:L(v, 'x =', {dp:1, u:'°'}), s:[`Let u = x ${sgn(c)} ${Math.abs(c)}°, and find the values of u first.`, `${f} u = ${N(k)} gives u = ${dp(a, 1)}° or u = ${dp((f === 'sin' ? 180 : 360) - a, 1)}°`, `${c > 0 ? 'Take off' : 'Add'} ${Math.abs(c)}°, and add or take off 360° to stay in the range.`, `x = ${and(v.map(x => dp(x, 1) + '°'))}`]};
  }},
  {id:'te-quad', n:'Quadratics in sin and cos', g(R) {
    /* (2u − p)(u − r) = 0 or (u − r)(cu − p) with nice angles, set as an equation with both sin² and cos² */
    const f = R.p(['sin', 'cos']), o = f === 'sin' ? 'cos' : 'sin', [c, p, r] = R.p([[2, 1, 1], [2, -1, 1], [2, 1, -1], [2, -1, -1], [2, 1, 3], [2, -1, 2], [2, 1, 0], [2, -1, 0], [2, 1, -2], [2, -1, -3]]), sol = v => Math.abs(v) > 1 ? [] : f === 'sin' ? [deg(Math.asin(v)), 180 - deg(Math.asin(v))] : [deg(Math.acos(v)), 360 - deg(Math.acos(v))];
    const v = [...new Set([...sol(p / c), ...sol(r)].map(x => Math.round((x + 360) % 360)))].sort((x, y) => x - y), Q = [c, -(c * r + p), p * r];
    /* c(1 − o²) + b f + q = 0 → c o² − b f = c + q */
    const b = -Q[1], e = c + Q[2], F = `${f} x`; if (!b) return this.g(R);
    return {q:`Solve ${times(c, `${o}² x`)}${plus(b, F)} = ${N(e)} for 0° ≤ x < 360°.`, a:L(v.map(x => N(x)), 'x =', {u:'°'}), s:[`Use ${o}² x = 1 − ${f}² x, so it’s all in ${f} x.`, `${c}(1 − ${f}² x)${plus(b, F)} = ${N(e)}`, `${poly([[c, 2], [Q[1], 1], [Q[2], 0]], 'u')} = 0, where u = ${F}`, `${Q[2] ? `(${lin(c, -p, 'u')})(${lin(1, -r, 'u')})` : `u(${lin(c, -p, 'u')})`} = 0, so ${F} = ${fr(p, c)} or ${F} = ${N(r)}${Math.abs(r) > 1 ? ', which is impossible' : ''}`, `x = ${and(v.map(x => N(x) + '°'))}`]};
  }},
  {id:'te-exact', n:'One ratio from another', g(R) {
    const [a, b, c] = R.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [1, 2, 0], [2, 3, 0], [1, 3, 0], [2, 5, 0], [7, 24, 25]]), H = c || 0, obt = R.b(), want = R.p(['cos', 'tan']);
    /* sin θ = a/h */
    const h = H || b, adj2 = h * h - a * a, [k, r] = surdOf(adj2), g1 = gcd(k, h), cos = `${obt ? '−' : ''}${rt(k / g1, r)}/${h / g1}`.replace(/\/1$/, ''), T0 = r === 1 ? fr(a, k) : (g => `${rt(a / g, r)}/${k * r / g}`.replace(/\/1$/, ''))(gcd(a, k * r)), tan = (obt ? '−' : '') + T0;
    return {q:`θ is ${obt ? 'obtuse' : 'acute'} and sin θ = ${fr(a, h)}. Find the exact value of ${want} θ.`, a:X(want === 'cos' ? cos : tan, `${want} θ =`), t:[[X((want === 'cos' ? cos : tan).replace(/^−|^/, m => m ? '' : '−')), obt ? 'θ is obtuse, so think about which of sin, cos and tan are negative.' : 'θ is acute, so all three are positive.']], s:['Use sin² θ + cos² θ = 1.', `cos² θ = 1 − ${a * a}/${h * h} = ${fr(adj2, h * h)}`, `θ is ${obt ? 'obtuse, so cos θ is negative' : 'acute, so cos θ is positive'}: cos θ = ${cos}`, ...(want === 'tan' ? [`tan θ = sin θ ÷ cos θ = ${tan}`] : [])]};
  }},
  {id:'te-tan', n:'Turn sin and cos into tan', g(R) {
    const {a, b} = R.till(() => ({a:R.i(1, 9), b:R.nz(-9, 9)}), o => gcd(o.a, o.b) === 1 && Math.abs(o.b) !== o.a), v0 = deg(Math.atan(b / a)), v = [v0, v0 + 180].map(x => (x + 360) % 360).sort((x, y) => x - y);
    return {q:`Solve ${times(a, 'sin x')} = ${times(b, 'cos x')} for 0° ≤ x < 360°. Give your answers to 1 decimal place.`, a:L(v, 'x =', {dp:1, u:'°'}), s:['Divide both sides by cos x, because sin x/cos x = tan x.', `${times(a, 'tan x')} = ${N(b)}, so tan x = ${fr(b, a)}`, `tan⁻¹(${fr(b, a)}) = ${dp(v0, 1)}°, and the answers are 180° apart`, `x = ${and(v.map(x => dp(x, 1) + '°'))}`]};
  }},
],

'ma-vectors':[
  {id:'ve-size', n:'Size and direction', g(R) {
    const x = R.nz(-9, 9), y = R.nz(-9, 9), n = x * x + y * y, ang = deg(Math.atan2(Math.abs(y), Math.abs(x)));
    if (R.b()) return {q:`a = ${ij(x, y)}. Find the exact value of |a|.`, a:X(rt(1, n), '|a| ='), s:['Use Pythagoras on the i and j parts.', `|a| = √(${x < 0 ? `(${N(x)})` : x}² + ${y < 0 ? `(${N(y)})` : y}²) = √${n}${rt(1, n) !== '√' + n ? ` = ${rt(1, n)}` : ''}`]};
    const A = R.i(2, 12), B = R.i(2, 12), th = deg(Math.atan2(B, A)); void ang;
    return {q:`Find the angle that the vector ${ij(A, B)} makes with i, to 1 decimal place.`, a:V(th, '', '°', {dp:1}), t:[[V(90 - th, '', '', {dp:1}), 'That’s the angle with j.'], [V(Math.atan2(B, A)), 'Check your calculator is in degrees.']], s:['Draw it: i goes across and j goes up, so they make a right-angled triangle.', `tan θ = ${B}/${A}`, `θ = ${dp(th, 1)}°`]};
  }},
  {id:'ve-unit', n:'Unit vectors', g(R) {
    const [p, q, h] = R.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [4, 3, 5]]), x = p * R.s(), y = q * R.s(), m = R.p([0, 0, 2, 3]);
    if (m) { const k = m * h; return {q:`Find the vector of size ${k} in the same direction as ${ij(x, y)}.`, a:[X(N(m * x), '', {u:'i +'}), X(N(m * y), '', {u:'j'})], s:['Find its size, then scale it.', `|${ij(x, y)}| = ${h}`, `${k} ÷ ${h} = ${m}, so multiply it by ${m}`, `${ij(m * x, m * y)}`]}; }
    return {q:`Find the unit vector in the direction of ${ij(x, y)}.`, a:[X(fr(x, h), '', {u:'i +'}), X(fr(y, h), '', {u:'j'})], t:[[[x, y], 'A unit vector has size 1. Divide by the size.']], s:['Divide the vector by its size.', `Size = √(${p * p} + ${q * q}) = ${h}`, `Unit vector = (1/${h})(${ij(x, y)})`]};
  }},
  {id:'ve-ab', n:'Position vectors', g(R) {
    const [a, b, c, d] = [R.nz(-7, 7), R.nz(-7, 7), R.nz(-7, 7), R.nz(-7, 7)], x = c - a, y = d - b; if (!x || !y) return this.g(R);
    if (R.b()) return {q:`A and B have position vectors ${ij(a, b)} and ${ij(c, d)}. Find the vector from A to B.`, a:[X(N(x), '', {u:'i +'}), X(N(y), '', {u:'j'})], t:[[[-x, -y], 'That’s from B to A.']], s:['From A to B is b − a.', `(${ij(c, d)}) − (${ij(a, b)})`, `= ${ij(x, y)}`]};
    return {q:`A and B have position vectors ${ij(a, b)} and ${ij(c, d)}. Find the exact distance AB.`, a:X(rt(1, x * x + y * y), 'AB ='), s:['Find the vector from A to B first: b − a.', `b − a = ${ij(x, y)}`, `AB = √(${x * x} + ${y * y}) = ${rt(1, x * x + y * y)}`]};
  }},
  {id:'ve-parallel', n:'Parallel vectors', g(R) {
    const {a, b} = R.till(() => ({a:R.nz(-6, 6), b:R.nz(-6, 6)}), o => gcd(o.a, o.b) === 1 && Math.abs(o.a) !== 1), k = R.p([-3, -2, 2, 3, 4]), first = R.b();
    return {q:`The vector ${first ? `pi${plus(k * b, 'j')}` : `${times(k * a, 'i')} + pj`} is parallel to ${ij(a, b)}. Find p.`, a:X(N(first ? k * a : k * b), 'p ='), s:['Parallel vectors are multiples of each other.', first ? `${N(k * b)} ÷ ${b < 0 ? `(${N(b)})` : b} = ${N(k)}, so it’s ${N(k)} times ${ij(a, b)}` : `${N(k * a)} ÷ ${a < 0 ? `(${N(a)})` : a} = ${N(k)}, so it’s ${N(k)} times ${ij(a, b)}`, `p = ${N(k)} × ${(first ? a : b) < 0 ? `(${N(first ? a : b)})` : first ? a : b} = ${N(first ? k * a : k * b)}`]};
  }},
  {id:'ve-ratio', n:'A point part way along', g(R) {
    const [m, n] = R.p([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]), t = m + n, a = R.i(-6, 6), b = R.i(-6, 6), u = R.nz(-3, 3), v = R.nz(-3, 3), c = a + t * u, d = b + t * v, x = a + m * u, y = b + m * v; if (!(a || b) || !(c || d) || !(x || y)) return this.g(R);
    return {q:`A and B have position vectors ${ij(a, b)} and ${ij(c, d)}. P is on the line AB with AP : PB = ${m} : ${n}. Find the position vector of P.`, a:[X(N(x), '', {u:'i +'}), X(N(y), '', {u:'j'})], t:[[[a + n * u, b + n * v], `That’s ${n}/${t} of the way. AP is ${m} parts out of ${t}.`], [[m * u, m * v], 'That’s the vector from A to P. Add it to the position vector of A.']], s:[`P is ${m}/${t} of the way from A to B.`, `From A to B: ${ij(t * u, t * v)}`, `${m}/${t} of it: ${ij(m * u, m * v)}`, `Add the position vector of A: ${ij(x, y)}`]};
  }},
],

'ma-differentiation':[
  {id:'di-poly', n:'Differentiate powers of x', g(R) {
    const n = R.i(3, 5), a = R.nz(-5, 6), m = R.i(2, n - 1), b = R.nz(-9, 9), c = R.nz(-9, 9), d = R.i(-9, 9), f = [[a, n], [b, m], ...(m > 1 ? [[c, 1]] : []), [d, 0]], D = f.filter(t => t[1]).map(([k, p]) => [k * p, p - 1]);
    return {q:`y = ${poly(f)}. Find dy/dx.`, a:E(poly(D), 'dy/dx ='), t:[[poly(f.filter(t => t[1]).map(([k, p]) => [k, p - 1])), 'Multiply by the power as well as taking 1 off it.']], s:['Multiply by the power, then take 1 off the power. A number on its own goes.', ...f.filter(t => t[1]).map(([k, p]) => `${poly([[k, p]])} becomes ${poly([[k * p, p - 1]])}`), `dy/dx = ${poly(D)}`]};
  }},
  {id:'di-power', n:'Roots and fractions first', g(R) {
    const a = R.i(2, 9) * 2, b = R.nz(-6, 6), n = R.i(1, 3), root = R.p([[1, 2, '√x'], [3, 2, 'x√x']]), D = [[fr(a * root[0], 2), fr(root[0] - 2, 2)], [-n * b, -n - 1]];
    return {q:`y = ${times(a, root[2])} ${sgn(b)} ${Math.abs(b)}/${pw('x', n)}. Find dy/dx.`, a:E(poly(D), 'dy/dx ='), t:[[poly([D[0], [n * b, -n - 1]]), 'Check the sign of the second term: the power is negative, so it changes the sign.']], s:[`Write each term as a power of x: ${root[2]} is x^(${root[0]}/2), and 1/${pw('x', n)} is ${pw('x', -n)}.`, `y = ${poly([[a, `${root[0]}/2`], [b, -n]])}`, 'Multiply by the power, then take 1 off it.', `dy/dx = ${poly(D)}`]};
  }},
  {id:'di-gradient', n:'Gradient at a point', g(R) {
    const Q = [R.p([1, 2, -1, 3]), R.nz(-6, 6), R.nz(-9, 9), R.i(-9, 9)], x = R.nz(-3, 4), D = [3 * Q[0], 2 * Q[1], Q[2]], v = vals(D, x), y = vals(Q, x);
    return {q:`Find the gradient of the curve y = ${quad(Q)} at the point (${N(x)}, ${N(y)}).`, a:X(N(v)), t:y !== v ? [[X(N(y)), 'That’s y. Differentiate first, then put x in.']] : [], s:['Differentiate, then put in the x-coordinate.', `dy/dx = ${quad(D)}`, `At x = ${N(x)}: ${D[0]  === 1 ? '' : N(D[0]) + ' × '}${x < 0 ? `(${N(x)})` : x}²${D[1] < 0 ? ' − ' : ' + '}${Math.abs(D[1])} × ${x < 0 ? `(${N(x)})` : x}${plus(D[2])} = ${N(v)}`]};
  }},
  {id:'di-tangent', n:'Tangents and normals', g(R) {
    const {Q, x} = R.till(() => ({Q:[R.p([1, 1, 2, -1]), R.nz(-6, 6), R.i(-9, 9)], x:R.nz(-4, 4)}), o => 2 * o.Q[0] * o.x + o.Q[1]), m = 2 * Q[0] * x + Q[1], y = vals(Q, x), norm = R.b(), g = norm ? [-1, m] : [m, 1], c = [y * g[1] - g[0] * x, g[1]];
    return {q:`Find the equation of the ${norm ? 'normal' : 'tangent'} to y = ${quad(Q)} at the point where x = ${N(x)}. Give it in the form y = mx + c.`, a:[X(fr(...g), 'm ='), X(fr(...c), 'c =')], t:norm ? [[[m, null], 'That’s the gradient of the tangent. The normal is at right angles to it.']] : [], s:['Find y and the gradient at that point.', `y = ${N(y)}, and dy/dx = ${lin(2 * Q[0], Q[1])} = ${N(m)}`, ...(norm ? [`The normal is perpendicular, so its gradient is ${fr(...g)}`] : []), `${N(y)} = ${fr(...g)} × ${x < 0 ? `(${N(x)})` : x} + c, so c = ${fr(...c)}`, `y = ${line(g, c)}`]};
  }},
  {id:'di-stationary', n:'Stationary points', g(R) {
    const [p, q] = R.di(2, -5, 5), k = (p + q) % 2 ? 2 : R.p([1, 2]), c = R.i(-9, 9), Q = [k, -3 * k * (p + q) / 2, 3 * k * p * q, c], D = [3 * k, -3 * k * (p + q), 3 * k * p * q];
    if (R.b()) return {q:`Find the x-coordinates of the stationary points of y = ${quad(Q)}.`, a:L([N(p), N(q)]), s:['At a stationary point, dy/dx = 0.', `dy/dx = ${quad(D)}`, `${quad(D)} = 0, so ${quad(D.map(v => v / (3 * k)))} = 0`, `${br(p)}${br(q)} = 0, so x = ${N(p)} or x = ${N(q)}`]};
    const max = R.b(), x = max ? p : q, y = vals(Q, x);
    return {q:`Find the coordinates of the ${max ? 'maximum' : 'minimum'} point of y = ${quad(Q)}.`, a:[X(N(x), '('), X(N(y), ',', {u:')'})], t:[[[max ? q : p, null], `That’s the ${max ? 'minimum' : 'maximum'}. Check the sign of d²y/dx².`]], s:['Solve dy/dx = 0, then use d²y/dx² to see which is which.', `dy/dx = ${quad(D)} = 0 gives x = ${N(p)} or x = ${N(q)}`, `d²y/dx² = ${lin(6 * k, -3 * k * (p + q))}. At x = ${N(x)} it’s ${N(6 * k * x - 3 * k * (p + q))}, which is ${max ? 'negative: a maximum' : 'positive: a minimum'}`, `y = ${N(y)}, so it’s (${N(x)}, ${N(y)})`]};
  }},
  {id:'di-optimise', n:'Biggest and smallest', g(R) {
    if (R.b()) { const m = R.i(2, 8), V0 = 4 * m ** 3, x = 2 * m, A = 3 * x * x; return {q:`An open box has a square base of side x cm and a volume of ${big(V0)} cm³. The area of card it uses is A = x² + ${big(4 * V0)}/x. Find the value of x that makes A as small as possible, and the smallest A.`, a:[X(N(x), 'x ='), X(N(A), 'A =', {u:'cm²'})], s:['Differentiate A, then solve dA/dx = 0.', `A = x² + ${4 * V0}x⁻¹, so dA/dx = 2x − ${4 * V0}/x²`, `2x = ${4 * V0}/x², so x³ = ${2 * V0} and x = ${x}`, `A = ${x}² + ${4 * V0} ÷ ${x} = ${A}`, 'd²A/dx² is positive there, so it’s a minimum.']}; }
    const L0 = R.i(3, 15) * 4, w = L0 / 4, A = L0 * L0 / 8; return {q:`A farmer uses ${L0} m of fence for three sides of a rectangular pen. The fourth side is a wall. If the two equal sides are x m each, the area is A = ${L0}x − 2x². Find the value of x that gives the biggest area, and that area.`, a:[X(N(w), 'x ='), X(N(A), 'A =', {u:'m²'})], s:['Differentiate A, then solve dA/dx = 0.', `dA/dx = ${L0} − 4x`, `${L0} − 4x = 0, so x = ${N(w)}`, `A = ${L0} × ${N(w)} − 2 × ${N(w)}² = ${N(A)}`, 'd²A/dx² = −4, which is negative, so it’s a maximum.']};
  }},
  {id:'di-increasing', n:'Where a function is decreasing', g(R) {
    const [p, q] = R.di(2, -5, 6), k = (p + q) % 2 ? 2 : 1, Q = [k, -3 * k * (p + q) / 2, 3 * k * p * q, R.i(-6, 6)], D = [3 * k, -3 * k * (p + q), 3 * k * p * q];
    return {q:`Find the range of values of x for which f(x) = ${quad(Q)} is decreasing.`, a:[X(N(p)), X(N(q), '< x <')], s:['It’s decreasing where f′(x) < 0.', `f′(x) = ${quad(D)}`, `${3 * k}${br(p)}${br(q)} < 0`, `The graph of f′ is a U shape, so it’s below zero between the roots: ${N(p)} < x < ${N(q)}`]};
  }},
],

'ma-integration':[
  {id:'ig-poly', n:'Integrate powers of x', g(R) {
    const n = R.i(2, 4), a = R.nz(-4, 4) * (n + 1), m = R.i(1, n - 1), b = R.nz(-5, 5) * (m + 1), c = R.nz(-9, 9), I = [[a / (n + 1), n + 1], [b / (m + 1), m + 1], [c, 1]];
    return {q:`Find ∫ (${poly([[a, n], [b, m], [c, 0]])}) dx.`, a:E(poly(I), '', {c:true}), t:[[poly([[a * n, n - 1], [b * m, m - 1]]), 'That’s differentiating. Integrating puts the power up.'], [poly([[a, n + 1], [b, m + 1], [c, 1]]), 'Divide each term by its new power as well.']], s:['Add 1 to the power, then divide by the new power.', `${poly([[a, n]])} becomes ${poly([[a / (n + 1), n + 1]])}`, `${poly([[b, m]])} becomes ${poly([[b / (m + 1), m + 1]])}, and ${N(c)} becomes ${times(c, 'x')}`, `${poly(I)} + c`]};
  }},
  {id:'ig-power', n:'Roots and fractions first', g(R) {
    const a = R.i(1, 4) * 3, b = R.nz(-8, 8), n = R.i(2, 3), B = b * (n - 1), root = R.p([[1, '√x', a * 2 / 3, '3/2'], [-1, '1/√x', a * 2, '1/2']]), I = [[root[2], root[3]], [-B / (n - 1), 1 - n]], one = root[0] === 1 ? times(a, '√x') : `${a}/√x`;
    return {q:`Find ∫ (${one} ${sgn(B)} ${Math.abs(B)}/${pw('x', n)}) dx.`, a:E(poly(I), '', {c:true}), t:[[poly([I[0], [-I[1][0], 1 - n]]), 'Check the sign of the second term: you divide by a negative power.']], s:[`Write each term as a power of x: ${root[1]} is x^(${root[0] === 1 ? '1/2' : '−1/2'}).`, `∫ (${poly([[a, root[0] === 1 ? '1/2' : '−1/2'], [B, -n]])}) dx`, 'Add 1 to the power, then divide by the new power. Dividing by a half is doubling.', `${poly(I)} + c`]};
  }},
  {id:'ig-definite', n:'Definite integrals', g(R) {
    const a = R.nz(-2, 3) * 3, b = R.nz(-4, 4) * 2, c = R.i(-6, 6), lo = R.i(-2, 2), hi = lo + R.i(1, 3), I = [a / 3, b / 2, c, 0], u = vals(I, hi), v = vals(I, lo);
    return {q:`Find ∫${lo < 0 ? '₋' : ''}${low(Math.abs(lo))}${up(hi)} (${quad([a, b, c])}) dx.`, a:X(N(u - v)), t:u - v ? [[X(N(v - u)), 'It’s the top number’s value minus the bottom number’s.']] : [], s:['Integrate, then put in the top number and take away what the bottom number gives.', `[${quad(I)}]${lo < 0 ? '₋' : ''}${low(Math.abs(lo))}${up(hi)}`, `At ${N(hi)}: ${N(u)}. At ${N(lo)}: ${N(v)}`, `${N(u)} − ${v < 0 ? `(${N(v)})` : N(v)} = ${N(u - v)}`]};
  }},
  {id:'ig-curve', n:'Find the curve from its gradient', g(R) {
    const a = R.nz(-2, 3), b = R.nz(-5, 5), c = R.nz(-6, 6), d = R.i(-9, 9), x = R.p([1, 2, -1, 3]), Q = [a, b, c, d], y = vals(Q, x);
    return {q:`A curve has dy/dx = ${quad([3 * a, 2 * b, c])} and passes through (${N(x)}, ${N(y)}). Find its equation.`, a:E(quad(Q), 'y ='), t:d ? [[quad([a, b, c, 0]), 'Don’t forget + c. Use the point to find it.']] : [], s:['Integrate, then use the point to find c.', `y = ${quad([a, b, c, 0])} + k`, `At (${N(x)}, ${N(y)}): ${N(y)} = ${N(y - d)} + k, so k = ${N(d)}`, `y = ${quad(Q)}`]};
  }},
  {id:'ig-area', n:'Area under a curve', g(R) {
    const [p, q] = R.di(2, -3, 6); if (R.b()) { const k = R.p([1, 1, 2, 3]), n = [k * (q - p) ** 3, 6], Q = [-k, k * (p + q), -k * p * q]; return {q:`Find the area between the curve y = ${quad(Q)} and the x-axis.`, a:X(fr(...n), 'Area ='), s:['Find where the curve crosses the x-axis, then integrate between those points.', `${k === 1 ? '−' : N(-k)}${br(p)}${br(q)} = 0, so x = ${N(p)} and x = ${N(q)}`, `Integrate ${quad(Q)} from ${N(p)} to ${N(q)}`, `Area = ${fr(...n)}`]}; }
    /* y = x(s − x) and y = mx */
    const m = R.i(1, 4), t = R.i(2, 6), s = m + t; return {q:`Find the area enclosed by the curve y = ${s}x − x² and the line y = ${times(m, 'x')}.`, a:X(fr(t ** 3, 6), 'Area ='), t:[[X(fr(s ** 3, 6)), 'That’s the area between the curve and the x-axis.']], s:['Find where they meet, then integrate (curve − line) between those points.', `${s}x − x² = ${times(m, 'x')}, so x = 0 or x = ${t}`, `Integrate ${s}x − x² − ${times(m, 'x')} = ${t}x − x² from 0 to ${t}`, `[(${t}/2)x² − (1/3)x³] at x = ${t} is ${fr(t ** 3, 2)} − ${fr(t ** 3, 3)} = ${fr(t ** 3, 6)}`]};
  }},
],

'ma-exponentials-and-logarithms':[
  {id:'lo-solve', n:'Solve with logs', g(R) {
    const a = R.i(2, 9), b = R.i(10, 90), {p, q} = R.till(() => ({p:R.i(1, 3), q:R.nz(-4, 5)}), () => true), l = Math.log(b) / Math.log(a), x = (l - q) / p;
    return {q:`Solve ${a}^(${lin(p, q)}) = ${b}. Give your answer to 3 significant figures.`, a:V(x, 'x ='), s:['Take logs of both sides, so the power comes down to the front.', `(${lin(p, q)}) log ${a} = log ${b}`, `${lin(p, q)} = log ${b}/log ${a} = ${sf(l, 4)}`, `x = ${sf(x)}`]};
  }},
  {id:'lo-laws', n:'Write as a single log', g(R) {
    const b = R.p([2, 3, 5, 10]), n = R.p([2, 2, 3]), {x, y, z} = R.till(() => ({x:R.i(2, n === 3 ? 5 : 8), y:R.i(2, 9), z:R.i(2, 12)}), o => o.x ** n * o.y % o.z === 0 && o.x ** n * o.y / o.z > 1 && new Set([o.x, o.y, o.z]).size === 3), v = x ** n * y / z, B = b === 10 ? 'log₁₀' : `log${low(b)}`;
    return {q:`${n} ${B} ${x} + ${B} ${y} − ${B} ${z} can be written as ${B} k. Find k.`, a:X(N(v), 'k ='), t:[[X(fr(n * x * y, z)), `A number in front of a log goes up as a power: ${n} log ${x} is log ${x}${up(n)}.`], [X(N(x ** n + y - z)), 'Adding logs multiplies the numbers, and taking away divides.']], s:['A number in front becomes a power. Adding multiplies, and taking away divides.', `${n} ${B} ${x} = ${B} ${x ** n}`, `k = ${x ** n} × ${y} ÷ ${z} = ${v}`]};
  }},
  {id:'lo-equation', n:'Log equations', g(R) {
    const b = R.p([2, 2, 3]), k = b === 2 ? R.i(3, 6) : R.i(2, 4), n = b ** k;
    /* log(x + p) + log(x + q) = k: (x + p)(x + q) = n */
    const f = R.p([1, 2, 3, 4, 6, 8].filter(d => n % d === 0 && n / d > d)), x = R.i(1, 8), p = f - x, q = n / f - x; if (Math.abs(p) > 14 || Math.abs(q) > 30 || !p && !q || p === q) return this.g(R);
    const other = -(p + q) - x, B = `log${low(b)}`, one = s => s ? `${B}(${lin(1, s)})` : `${B} x`;
    return {q:`Solve ${one(p)} + ${one(q)} = ${k}.`, a:X(N(x), 'x ='), t:[[L([N(x), N(other)]), `x = ${N(other)} would need the log of a negative number, so it isn’t a solution.`], [X(N(other)), 'That would need the log of a negative number.']], s:[`Adding logs multiplies: ${B}[${p ? `(${lin(1, p)})` : 'x'}${q ? `(${lin(1, q)})` : 'x'}] = ${k}.`, `${p ? `(${lin(1, p)})` : 'x'}${q ? `(${lin(1, q)})` : 'x'} = ${b}${up(k)} = ${n}`, `${quad([1, p + q, p * q - n])} = 0, so x = ${N(x)} or x = ${N(other)}`, `x = ${N(other)} makes ${lin(1, Math.min(p, q))} negative, and you can’t take the log of that. So x = ${N(x)}`]};
  }},
  {id:'lo-exact', n:'Solve with e and ln, exactly', g(R) {
    const a = R.i(2, 6), b = R.i(2, 11), p = R.i(2, 5), q = R.nz(-5, 5);
    if (R.b()) return {q:`Solve ${a}e^(${lin(p, q)}) = ${a * b}. Give your answer in exact form.`, a:X(`(ln ${b}${plus(-q)})/${p}`, 'x ='), s:[`Divide by ${a} first, then take ln of both sides.`, `e^(${lin(p, q)}) = ${b}`, `${lin(p, q)} = ln ${b}`, `x = (ln ${b}${plus(-q)})/${p}`]};
    const k = R.i(1, 4); return {q:`Solve ln(${lin(p, q)}) = ${k}. Give your answer in exact form.`, a:X(`(e${k === 1 ? '' : up(k)}${plus(-q)})/${p}`, 'x ='), s:['e undoes ln, so make both sides a power of e.', `${lin(p, q)} = e${k === 1 ? '' : up(k)}`, `x = (e${k === 1 ? '' : up(k)}${plus(-q)})/${p}`]};
  }},
  {id:'lo-model', n:'Growth and decay', g(R) {
    const up_ = R.b(), A = R.i(2, 40) * 50, k = R.i(3, 25) / 100, what = up_ ? R.p([['A colony of bacteria', 'N', 'bacteria', 'hours']]) : R.p([['A sample of a radioactive material', 'm', 'g', 'days'], ['A drug in the blood', 'm', 'mg', 'hours']]), [who, L0, u, tu] = what;
    if (R.b()) { const t = R.i(3, 12), v = A * Math.exp((up_ ? k : -k) * t) * k; return {q:`${who} follows ${L0} = ${A}e^(${up_ ? '' : '−'}${N(k)}t), where t is in ${tu} and ${L0} is in ${u}. Find the rate at which it’s ${up_ ? 'growing' : 'falling'} when t = ${t}, to 3 significant figures.`.replace('N is in bacteria', 'N is the number of them'), a:V(v, '', `${u} per ${tu.slice(0, -1)}`), t:[[V(v / k), `That’s ${L0}. The rate is d${L0}/dt.`]], s:['The rate is the gradient, so differentiate. The number in the power comes to the front.', `d${L0}/dt = ${up_ ? '' : '−'}${N(A * k)}e^(${up_ ? '' : '−'}${N(k)}t)`, `At t = ${t} it’s ${up_ ? '' : '−'}${sf(v)}, so it’s ${up_ ? 'growing' : 'falling'} at ${sf(v)} ${u} per ${tu.slice(0, -1)}`]}; }
    const m = up_ ? R.p([2, 3, 4, 5]) : R.p([2, 4, 5, 10]), t = Math.log(m) / k; return {q:`${who} follows ${L0} = ${A}e^(${up_ ? '' : '−'}${N(k)}t), where t is in ${tu}. How long does it take to ${up_ ? `reach ${m} times its starting value` : `fall to ${m === 2 ? 'half' : m === 4 ? 'a quarter' : m === 5 ? 'a fifth' : 'a tenth'} of its starting value`}? Give your answer to 3 significant figures.`, a:V(t, 't =', tu), s:['The starting value cancels, so you only need the e part.', `e^(${up_ ? '' : '−'}${N(k)}t) = ${up_ ? m : `1/${m}`}`, `${up_ ? '' : '−'}${N(k)}t = ln ${up_ ? m : `(1/${m})`}`, `t = ln ${m} ÷ ${N(k)} = ${sf(t)} ${tu}`]};
  }},
  {id:'lo-graph', n:'Straight-line graphs with logs', g(R) {
    const m = R.i(2, 40) / 100, c = R.i(5, 25) / 10;
    if (R.b()) return {q:`y = abˣ. The graph of log₁₀ y against x is a straight line with gradient ${N(m)} and intercept ${N(c)}. Find a and b, to 3 significant figures.`, a:[V(10 ** c, 'a ='), V(10 ** m, 'b =')], t:[[[10 ** m, 10 ** c], 'They’re the wrong way round: the intercept gives a and the gradient gives b.']], s:['Take logs: log₁₀ y = log₁₀ a + x log₁₀ b. It’s a straight line.', `Intercept: log₁₀ a = ${N(c)}, so a = 10^(${N(c)}) = ${sf(10 ** c)}`, `Gradient: log₁₀ b = ${N(m)}, so b = 10^(${N(m)}) = ${sf(10 ** m)}`]};
    const g = R.i(12, 35) / 10; return {q:`y = axⁿ. The graph of log₁₀ y against log₁₀ x is a straight line with gradient ${N(g)} and intercept ${N(c)}. Find n, and find a to 3 significant figures.`, a:[X(N(g), 'n ='), V(10 ** c, 'a =')], t:[[[10 ** g, null], 'n is the gradient itself. Only a needs a power of 10.']], s:['Take logs: log₁₀ y = log₁₀ a + n log₁₀ x. It’s a straight line.', `The gradient is n, so n = ${N(g)}`, `Intercept: log₁₀ a = ${N(c)}, so a = 10^(${N(c)}) = ${sf(10 ** c)}`]};
  }},
],

/* ================= Year 1: Statistics ================= */
'ma-statistical-sampling':[
  {id:'sa-strat', n:'Stratified samples', g(R) {
    const [who, one, G] = R.p([['A gym', 'members', ['under 25', 'aged 25 to 50', 'over 50']], ['A college', 'students', ['doing sciences', 'doing arts', 'doing languages']], ['A company', 'workers', ['in the office', 'in the warehouse', 'on the road']], ['A town', 'homes', ['rented', 'owned', 'empty']]]), k = R.p([10, 12, 15, 20, 25]), L = R.sh([R.i(3, 6), R.i(7, 10), R.i(11, 15)]), T = sum(L), i = R.i(0, 2);
    return {q:`${who} has ${L[0] * k} ${one} ${G[0]}, ${L[1] * k} ${G[1]} and ${L[2] * k} ${G[2]}. A stratified sample of ${T} ${one} is taken. How many should be ${G[i]}?`, a:X(N(L[i])), t:[[X(fr(T, 3)), 'The groups aren’t the same size, so they don’t get the same share.']], s:['Each group should make up the same fraction of the sample as it does of the whole.', `Total = ${L[0] * k} + ${L[1] * k} + ${L[2] * k} = ${T * k}`, `${L[i] * k}/${T * k} × ${T} = ${L[i]}`]};
  }},
  {id:'sa-system', n:'Systematic samples', g(R) {
    const n = R.p([20, 25, 30, 40, 50]), k = R.i(8, 24), a = R.i(2, k - 1), j = R.i(4, 9);
    return {q:`A list has ${n * k} names on it. A systematic sample of ${n} is taken, and the first name picked is number ${a} on the list. Find the gap between one name picked and the next, and the number of the ${j}th name picked.`, a:[X(N(k), 'Gap ='), X(N(a + (j - 1) * k), `The ${j}th is number`)], t:[[[k, a + j * k], `The first is number ${a}, so there are only ${j - 1} gaps before the ${j}th.`]], s:['The gap is the number on the list divided by the size of the sample.', `${n * k} ÷ ${n} = ${k}`, `${a} + ${j - 1} × ${k} = ${a + (j - 1) * k}`]};
  }},
  {id:'sa-name', n:'Name the method', g(R) {
    const n = R.i(4, 12) * 10, k = R.i(6, 30), M = ['Simple random', 'Systematic', 'Stratified', 'Quota', 'Opportunity'];
    const [i, d, why] = R.p([
      [0, `Each of a club’s ${n * 5} members has a number. A computer picks ${n} different numbers at random.`, 'Everyone has the same chance, and so does every possible group.'],
      [0, `The names of all ${n * 3} students in a year are put in a hat, mixed up, and ${n / 2} are pulled out.`, 'Everyone has the same chance, and so does every possible group.'],
      [1, `Every ${k}th box off a production line is weighed, starting with one picked at random from the first ${k}.`, 'It starts somewhere random and then goes up in equal steps.'],
      [1, `A shop has a list of its orders in date order. It checks order ${R.i(2, k)} and then every ${k}th one after it.`, 'It goes up in equal steps through a list.'],
      [2, `A school picks ${R.p([5, 10, 15, 20])}% of the students in each year group, using random numbers.`, 'It’s split into groups, and each group is sampled at random in proportion to its size.'],
      [2, `A factory has a day shift and a night shift. Workers are picked at random from each, in proportion to how many work on it.`, 'It’s split into groups, and each group is sampled at random in proportion to its size.'],
      [3, `A researcher in a shopping centre stops people until they’ve asked ${n} adults under 40 and ${n} over 40.`, 'There’s a number to fill from each group, but the people aren’t picked at random.'],
      [3, `An interviewer is told to ask ${n / 2} men and ${n / 2} women, and picks who to ask.`, 'There’s a number to fill from each group, but the people aren’t picked at random.'],
      [4, `A student asks the first ${n} people to walk into the canteen.`, 'It’s whoever happens to be there.'],
      [4, `To find out how people travel, someone asks ${n} people waiting at the station near their home.`, 'It’s whoever happens to be there. It would also be biased, as they’re all catching a train.'],
    ]);
    return {q:`${d}\nWhich kind of sample is this?`, a:C(M, i), s:['Ask yourself: is it random, and are people put into groups first?', why, `It’s ${/^[OE]/.test(M[i]) ? 'an' : 'a'} ${M[i].toLowerCase()} sample.`]};
  }},
],

'ma-data-presentation-and-interpretation':[
  {id:'av-sums', n:'Mean and standard deviation from totals', g(R) {
    const n = R.i(8, 60), m = R.d(8, 70), s = m * R.i(12, 40) / 100, X1 = +(m * n).toFixed(1), X2 = +(n * (s * s + m * m)).toFixed(1), M = r4(X1 / n, 5), v = r4(X2 / n - M * M), sd = Math.sqrt(v);
    return {q:`For ${n} values of x, Σx = ${big(X1)} and Σx² = ${big(X2)}. Find the mean and the standard deviation of x, to 3 significant figures.`, a:[V(M, 'Mean ='), V(sd, 'Standard deviation =')], t:[[[null, v], 'That’s the variance. Take the square root.']], s:['Mean = Σx/n, and variance = Σx²/n − mean².', `Mean = ${big(X1)}/${n} = ${sf(M, 5)}`, `Variance = ${big(X2)}/${n} − ${sf(M, 5)}² = ${sf(v, 4)}`, `Standard deviation = √${sf(v, 4)} = ${sf(sd)}`]};
  }},
  {id:'av-list', n:'Mean and standard deviation of a list', g(R) {
    const n = R.i(5, 8), c = R.i(10, 60), L = R.till(() => Array.from({length:n}, () => c + R.i(-9, 9)), L => new Set(L).size > 3), M = sum(L) / n, v = sum(L.map(x => x * x)) / n - M * M, sd = Math.sqrt(v), s1 = Math.sqrt(v * n / (n - 1));
    return {q:`Find the mean and the standard deviation (σ) of these values, to 3 significant figures.\n${J(L)}`, a:[V(M, 'Mean ='), V(sd, 'σ =')], t:[[[null, s1], 'That’s the one calculators call s, which divides by n − 1. Look for σ, which divides by n.'], [[null, v], 'That’s the variance. Take the square root.']], s:['Put the list into your calculator’s statistics mode, or work out Σx and Σx².', `n = ${n}, Σx = ${sum(L)} and Σx² = ${big(sum(L.map(x => x * x)))}`, `Mean = ${sum(L)}/${n} = ${sf(M, 4)}`, `σ = √(Σx²/n − mean²) = ${sf(sd)}`]};
  }},
  {id:'av-coding', n:'Coded data', g(R) {
    const a = R.i(2, 30) * 5, b = R.p([2, 5, 10, 0.5, 100]), my = R.d(1, 12), sy = R.d(0.5, 5), mx = +(b * my + a).toFixed(4), sx = +(b * sy).toFixed(4);
    return {q:`Values of x are coded with y = (x − ${a})/${N(b)}. The mean of y is ${N(my)} and its standard deviation is ${N(sy)}. Find the mean and the standard deviation of x.`, a:[X(N(mx), 'Mean ='), X(N(sx), 'Standard deviation =')], t:[[[null, sx + a], `Adding ${a} moves every value by the same amount, so it doesn’t change the spread.`], [[null, sy], 'Multiplying does change the spread.']], s:['Undo the coding. Adding only changes the mean. Multiplying changes both.', `x = ${N(b)}y + ${a}`, `Mean = ${N(b)} × ${N(my)} + ${a} = ${N(mx)}`, `Standard deviation = ${N(b)} × ${N(sy)} = ${N(sx)}`]};
  }},
  {id:'av-combine', n:'Combine two groups', g(R) {
    const n = R.i(8, 30), m = R.till(() => R.i(8, 30), v => v !== n), a = R.d(20, 70), b = R.till(() => R.d(20, 70), v => Math.abs(v - a) > 3), t = +(n * a + m * b).toFixed(4), M = t / (n + m);
    if (R.b()) return {q:`${n} students have a mean mark of ${N(a)}. Another ${m} have a mean mark of ${N(b)}. Find the mean mark of all ${n + m}, to 3 significant figures.`, a:V(M, 'Mean ='), t:Math.abs((a + b) / 2 - M) > .1 ? [[V((a + b) / 2), 'The groups aren’t the same size, so you can’t just average the two means.']] : [], s:['Find the total for each group, then divide by everyone.', `${n} × ${N(a)} + ${m} × ${N(b)} = ${N(t)}`, `${N(t)} ÷ ${n + m} = ${sf(M)}`]};
    const k = R.i(5, 12), A = R.i(12, 60), x = A + R.p([-2, -1, 1, 2, 3]) * (k + 1), B = (k * A + x) / (k + 1);
    return {q:`The mean of ${k} numbers is ${A}. One more number is added, and the mean becomes ${N(B)}. What number was added?`, a:X(N(x)), s:['Work with the totals, before and after.', `Before: ${k} × ${A} = ${k * A}`, `After: ${k + 1} × ${N(B)} = ${N((k + 1) * B)}`, `${N((k + 1) * B)} − ${k * A} = ${N(x)}`]};
  }},
  {id:'av-interp', n:'Median and quartiles from a table', g(R) {
    const [what, x, u, who] = R.p([['Time', 't', 'min', 'People'], ['Mass', 'm', 'kg', 'Parcels'], ['Height', 'h', 'cm', 'Plants'], ['Distance', 'd', 'km', 'Drivers']]), w = R.p([5, 10, 20]), st = R.i(0, 3) * w, F = [R.i(3, 9), R.i(8, 20), R.i(12, 26), R.i(8, 20), R.i(3, 9)], n = sum(F), [name, p] = R.p([['median', .5], ['median', .5], ['lower quartile', .25], ['upper quartile', .75], ['90th percentile', .9]]), pos = n * p;
    let i = 0, c = 0; while (c + F[i] < pos) c += F[i++]; const lo = st + i * w, v = lo + (pos - c) / F[i] * w;
    return {q:`Use interpolation to estimate the ${name}, to 3 significant figures.`, tb:[[`${what}, ${x} (${u})`, who], ...F.map((f, j) => [`${st + j * w} ≤ ${x} < ${st + (j + 1) * w}`, N(f)])], a:V(v, '', u), s:['Find which class it’s in, then go the right fraction of the way through that class.', `There are ${n} altogether, and ${N(p)} × ${n} = ${N(pos)}`, `The classes before ${lo} ≤ ${x} < ${lo + w} hold ${c}, and that one holds ${F[i]}, so it’s in there.`, `${lo} + (${N(pos)} − ${c})/${F[i]} × ${w} = ${sf(v)} ${u}`]};
  }},
  {id:'av-grouped', n:'Mean from a grouped table', g(R) {
    const w = R.p([4, 10, 20]), st = R.i(0, 3) * w, F = [R.i(3, 12), R.i(5, 20), R.i(5, 20), R.i(2, 12)], n = sum(F), mid = F.map((f, j) => st + (j + .5) * w), t = sum(F.map((f, j) => f * mid[j])), M = t / n;
    return {q:'Estimate the mean, to 3 significant figures.', tb:[['Time, t (s)', 'Runners'], ...F.map((f, j) => [`${st + j * w} ≤ t < ${st + (j + 1) * w}`, N(f)])], a:V(M, '', 's'), t:[[V(M - w / 2), 'Use the middle of each class, not the start.'], [V(M + w / 2), 'Use the middle of each class, not the end.']], s:['Pretend everyone is in the middle of their class.', `Middles: ${J(mid)}`, `Total = ${F.map((f, j) => `${f} × ${N(mid[j])}`).join(' + ')} = ${N(t)}`, `Mean = ${N(t)}/${n} = ${sf(M)} s`]};
  }},
],

'ma-charts-and-outliers':[
  {id:'ch-fence', n:'Outliers from the quartiles', g(R) {
    const q = R.d(10, 60), I = R.i(8, 60) / 5, r = +(q + I).toFixed(4), lo = +(q - 1.5 * I).toFixed(4), hi = +(r + 1.5 * I).toFixed(4);
    return {q:`An outlier is a value more than 1.5 × the interquartile range below Q₁ or above Q₃. Q₁ = ${N(q)} and Q₃ = ${N(r)}. Find the two limits.`, a:[X(N(lo), 'Lower limit ='), X(N(hi), 'Upper limit =')], t:[[[r - 1.5 * I, q + 1.5 * I], 'Go down from Q₁ and up from Q₃.'], [[q - I, r + I], 'It’s 1.5 times the interquartile range.']], s:['Find the interquartile range first: Q₃ − Q₁.', `IQR = ${N(r)} − ${N(q)} = ${N(I)}`, `Lower: ${N(q)} − 1.5 × ${N(I)} = ${N(lo)}`, `Upper: ${N(r)} + 1.5 × ${N(I)} = ${N(hi)}`]};
  }},
  {id:'ch-sd', n:'Outliers from the mean', g(R) {
    const m = R.d(20, 80), s = R.d(2, 9), k = R.p([2, 2, 3]), lo = +(m - k * s).toFixed(4), hi = +(m + k * s).toFixed(4), up_ = R.b(), out = R.b(), off = R.i(3, 15) / 10, v = +(up_ ? hi + (out ? off : -off) : lo - (out ? off : -off)).toFixed(4);
    return {q:`Some data has mean ${N(m)} and standard deviation ${N(s)}. An outlier is more than ${k} standard deviations from the mean. Find the two limits, and say if ${N(v)} is an outlier.`, a:[X(N(lo), 'Lower limit ='), X(N(hi), 'Upper limit ='), C(['Yes', 'No'], out ? 0 : 1, `Is ${N(v)} an outlier?`)], s:[`Go ${k} standard deviations each way from the mean.`, `${N(m)} − ${k} × ${N(s)} = ${N(lo)}`, `${N(m)} + ${k} × ${N(s)} = ${N(hi)}`, `${N(v)} is ${out ? 'outside' : 'inside'} those limits, so it ${out ? 'is' : 'isn’t'} an outlier.`]};
  }},
  {id:'ch-hist', n:'Bars on a histogram', g(R) {
    const o = R.till(() => { const w1 = R.p([5, 10, 4]), w2 = w1 * R.p([.5, 1.5, 2, 3]), sx = R.p([.2, .4, .5, .25]), h1 = R.d(2, 9), f1 = R.i(5, 30), f2 = R.i(4, 40), b1 = w1 * sx, A = b1 * h1 / f1; return {w1, w2, sx, h1, f1, f2, b1, b2:w2 * sx, h2:A * f2 / (w2 * sx), A}; }, o => Math.abs(o.h2 * 10 - Math.round(o.h2 * 10)) < 1e-9 && Math.abs(o.A * 100 - Math.round(o.A * 100)) < 1e-9 && o.h2 > .8 && o.h2 < 14 && o.b1 >= 1 && Math.abs(o.b2 * 10 - Math.round(o.b2 * 10)) < 1e-9 && o.w2 % 1 === 0), s = R.i(1, 6) * 10, e = s + o.w1;
    return {q:`On a histogram, the bar for ${s} ≤ x < ${e} is ${N(o.b1)} cm wide and ${N(o.h1)} cm high. It stands for ${o.f1} people. The class ${e} ≤ x < ${e + o.w2} has ${o.f2} people in it. How wide and how high is its bar?`, a:[X(N(o.b2), 'Width =', {u:'cm'}), X(N(o.h2), 'Height =', {u:'cm'})], t:[[[null, o.h1 * o.f2 / o.f1], 'It’s the area that goes with the number of people, not the height.']], s:['The width goes with the size of the class, and the area goes with the number of people.', `Width: ${o.w1} units is ${N(o.b1)} cm, so ${o.w2} units is ${N(o.b2)} cm`, `Area for each person: ${N(o.b1)} × ${N(o.h1)} ÷ ${o.f1} = ${N(o.A)} cm²`, `Height: ${o.f2} × ${N(o.A)} ÷ ${N(o.b2)} = ${N(o.h2)} cm`]};
  }},
  {id:'ch-quart', n:'Median and interquartile range of a list', g(R) {
    const n = R.p([7, 11, 11, 15]), c = R.i(5, 40), L = Array.from({length:n}, () => c + R.i(0, 30)).sort((a, b) => a - b), k = (n + 1) / 4, q1 = L[k - 1], m = L[2 * k - 1], q3 = L[3 * k - 1]; if (q3 === q1) return this.g(R);
    return {q:`Find the median and the interquartile range of these ${n} values.\n${J(R.b() ? L : R.sh(L))}`, a:[X(N(m), 'Median ='), X(N(q3 - q1), 'Interquartile range =')], s:['Put them in order first, then count along to a quarter, halfway and three quarters.', J(L), `Median: the ${2 * k}th, which is ${m}`, `Q₁ is the ${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'}, ${q1}, and Q₃ is the ${3 * k}th, ${q3}`, `Interquartile range = ${q3} − ${q1} = ${q3 - q1}`]};
  }},
],

'ma-correlation-and-regression':[
  {id:'co-predict', n:'Use a regression line', g(R) {
    const [q, x, y, a, b, X0, u, more, none] = R.p([
      ['For some students, the regression line of test score s on hours of revision h is', 'h', 's', R.d(20, 40), R.d(2, 6), R.i(3, 12), 'marks', ['hour of revision', 'marks'], 'A student who does no revision scores about '],
      ['For some cars, the regression line of value v (£1000s) on age a (years) is', 'a', 'v', R.d(18, 30), -R.d(1, 2), R.i(2, 8), '£1000s', ['year of age', 'thousand pounds'], 'A new car is worth about £1000 × '],
      ['For some days, the regression line of ice creams sold n on temperature t (°C) is', 't', 'n', R.d(5, 30), R.d(4, 11), R.i(12, 28), 'ice creams', ['degree', 'ice creams'], 'At 0 °C they’d sell about '],
      ['For some springs, the regression line of length L (cm) on mass hung m (kg) is', 'm', 'L', R.d(8, 20), R.d(1, 5), R.i(2, 9), 'cm', ['kilogram', 'cm of length'], 'With nothing on it, a spring is about '],
    ]), v = +(a + b * X0).toFixed(4), eq = `${y} = ${N(a)}${plus(b, x)}`;
    if (R.b()) return {q:`${q} ${eq}. Use it to estimate ${y} when ${x} = ${X0}.`, a:X(N(v), `${y} =`), s:[`Put ${x} = ${X0} into the equation.`, `${y} = ${N(a)}${b < 0 ? ' − ' : ' + '}${N(Math.abs(b))} × ${X0} = ${N(v)}`]};
    const B = N(Math.abs(b)), way = b < 0 ? 'fewer' : 'more', w2 = b < 0 ? 'less' : 'more', say = more[1] === 'thousand pounds' ? `Each extra ${more[0]} goes with about ${B} ${more[1]} ${w2}` : `Each extra ${more[0]} goes with about ${B} ${/^cm/.test(more[1]) ? 'cm more length' : `${way} ${more[1]}`}`;
    return {q:`${q} ${eq}. What does the ${N(b)} tell you?`, a:P(R, [say, `${none}${B}`, `${B}% of the points are close to the line`, `The correlation is ${b < 0 ? 'weak' : 'strong'}`]), s:['The number in front of the letter is the gradient: how much one changes when the other goes up by 1.', `${x} going up by 1 changes ${y} by ${N(b)}.`, say + '.']};
  }},
  {id:'co-mean', n:'Through the mean point', g(R) {
    const mx = R.d(5, 40), my = R.d(20, 90), b = R.p([-1, 1]) * R.d(0.3, 4), a = +(my - b * mx).toFixed(4);
    return {q:`Some data has mean values x̄ = ${N(mx)} and ȳ = ${N(my)}. The regression line of y on x is y = a${plus(b, 'x')}. Find a.`, a:X(N(a), 'a ='), s:['A regression line always goes through the point (x̄, ȳ).', `${N(my)} = a${b < 0 ? ' − ' : ' + '}${N(Math.abs(b))} × ${N(mx)}`, `a = ${N(my)}${b < 0 ? ' + ' : ' − '}${N(+(Math.abs(b) * mx).toFixed(4))} = ${N(a)}`]};
  }},
  {id:'co-trust', n:'Can you trust the estimate?', g(R) {
    const lo = R.i(2, 9), hi = lo + R.i(8, 20), k = R.i(0, 2), v = k === 0 ? R.i(lo + 1, hi - 1) : hi + R.i(8, 25), r = R.i(88, 98) / 100;
    const O = ['Yes, it’s inside the range of the data', 'No, it’s outside the range of the data', 'No, this line is for finding y from x'];
    return {q:`Data with values of x from ${lo} to ${hi} has a correlation of ${N(r)}. ${k === 2 ? `The regression line of y on x is used to estimate x when y is known.` : `The regression line of y on x is used to estimate y when x = ${v}.`} Is that sensible?`, a:C(O, k), s:['Check two things: is the value inside the data, and is the line being used the right way round?', k === 0 ? `${v} is between ${lo} and ${hi} and the correlation is strong, so it’s sensible.` : k === 1 ? `${v} is well outside ${lo} to ${hi}. That’s extrapolation: the pattern may not carry on.` : 'The line of y on x is only for estimating y from x.']};
  }},
],

'ma-probability':[
  {id:'pr-venn', n:'Two events that overlap', g(R) {
    const {i, a, b} = R.till(() => ({i:R.i(1, 6), a:R.i(1, 9), b:R.i(1, 9)}), o => o.i + o.a + o.b < 20 && o.a !== o.b), f = v => N(v / 20), A = i + a, B = i + b, U = i + a + b, [want, v, how] = R.p([['P(A′ ∩ B)', b, `P(B) − P(A ∩ B) = ${f(B)} − ${f(i)}`], ['P(A ∩ B′)', a, `P(A) − P(A ∩ B) = ${f(A)} − ${f(i)}`], ['P(A′ ∩ B′)', 20 - U, `1 − P(A ∪ B) = 1 − ${f(U)}`]]);
    return {q:`P(A) = ${f(A)}, P(B) = ${f(B)} and P(A ∪ B) = ${f(U)}. Find P(A ∩ B) and ${want}.`, a:[X(f(i), 'P(A ∩ B) ='), X(f(v), `${want} =`)], t:[[[A * B / 400, null], 'You can only multiply if A and B are independent, and it doesn’t say they are.']], s:['P(A ∪ B) = P(A) + P(B) − P(A ∩ B). A Venn diagram helps with the rest.', `P(A ∩ B) = ${f(A)} + ${f(B)} − ${f(U)} = ${f(i)}`, `${want} = ${how} = ${f(v)}`]};
  }},
  {id:'pr-indep', n:'Independent or mutually exclusive', g(R) {
    const a = R.i(1, 8) / 10, ind = R.b(), b = ind ? R.i(1, 9) / 10 : R.i(1, 19 - a * 20) / 20, U = +(ind ? a + b - a * b : a + b).toFixed(4);
    return {q:`A and B are ${ind ? 'independent' : 'mutually exclusive'} events. P(A) = ${N(a)} and P(A ∪ B) = ${N(U)}. Find P(B).`, a:X(N(b), 'P(B) ='), t:ind ? [[X(N(U - a)), 'That’s how it works for mutually exclusive events. These can happen together.']] : [[X(N((U - a) / (1 - a), 12)), 'That’s how it works for independent events. These can’t happen together.']], s:ind ? ['Independent means P(A ∩ B) = P(A) × P(B). Put that into the addition rule.', `Let P(B) = p: ${N(U)} = ${N(a)} + p − ${N(a)}p`, `${N(U - a)} = ${N(1 - a)}p`, `p = ${N(U - a)} ÷ ${N(1 - a)} = ${N(b)}`] : ['Mutually exclusive means they can’t both happen, so P(A ∩ B) = 0.', 'P(A ∪ B) = P(A) + P(B)', `P(B) = ${N(U)} − ${N(a)} = ${N(b)}`]};
  }},
  {id:'pr-tree', n:'Two picks, not put back', g(R) {
    const r = R.i(3, 9), b = R.i(3, 9), n = r + b, D = n * (n - 1), [want, v, vw, how] = R.p([
      ['they’re different colours', 2 * r * b, 2 * r * b, `P(red, blue) + P(blue, red) = ${r}/${n} × ${b}/${n - 1} + ${b}/${n} × ${r}/${n - 1}`],
      ['they’re the same colour', r * (r - 1) + b * (b - 1), r * r + b * b, `P(red, red) + P(blue, blue) = ${r}/${n} × ${r - 1}/${n - 1} + ${b}/${n} × ${b - 1}/${n - 1}`],
      ['at least one is red', D - b * (b - 1), n * n - b * b, `1 − P(blue, blue) = 1 − ${b}/${n} × ${b - 1}/${n - 1}`],
    ]);
    return {q:`A bag holds ${r} red counters and ${b} blue ones. Two are taken out at random, without putting the first one back. Find the probability that ${want}.`, a:X(fr(v, D)), t:[[X(fr(vw, n * n)), 'The first counter isn’t put back, so there’s one fewer in the bag for the second.']], s:['Draw a tree diagram. The second pick has one fewer counter in the bag.', how, `= ${fr(v, D)}`]};
  }},
],

'ma-statistical-distributions':[
  {id:'bn-table', n:'A probability table', g(R) {
    const o = R.till(() => { const c = [R.i(1, 6), R.i(1, 6)], m = R.p([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3]]), rest = 20 - c[0] - c[1]; return {c, m, k:rest / (m[0] + m[1])}; }, o => o.k > 0 && Number.isInteger(o.k * 4)), k = o.k / 20, x0 = R.i(0, 1), P0 = R.sh([[N(o.c[0] / 20), o.c[0] / 20], [N(o.c[1] / 20), o.c[1] / 20], [times(o.m[0], 'k'), o.m[0] * k], [times(o.m[1], 'k'), o.m[1] * k]]), hi = P0[2][1] + P0[3][1];
    return {q:`X has this probability distribution. Find k and P(X ≥ ${x0 + 2}).`, tb:[['x', ...[0, 1, 2, 3].map(i => N(i + x0))], ['P(X = x)', ...P0.map(p => p[0])]], a:[X(N(k), 'k ='), X(N(hi), `P(X ≥ ${x0 + 2}) =`)], s:['All the probabilities add up to 1.', `${N((o.c[0] + o.c[1]) / 20)} + ${times(o.m[0] + o.m[1], 'k')} = 1`, `k = ${N(1 - (o.c[0] + o.c[1]) / 20)} ÷ ${o.m[0] + o.m[1]} = ${N(k)}`, `P(X ≥ ${x0 + 2}) = ${N(P0[2][1])} + ${N(P0[3][1])} = ${N(hi)}`]};
  }},
  {id:'bn-exact', n:'Exactly so many', g(R) {
    const {n, p, r} = R.till(() => ({n:R.i(8, 30), p:R.i(1, 14) / 20, r:R.i(1, 14)}), o => o.r < o.n && bin(o.n, o.p, o.r) > .02), v = bin(n, p, r);
    return {q:`X ~ B(${n}, ${N(p)}). Find P(X = ${r}), to 3 significant figures.`, a:V(v), t:[[V(p ** r * (1 - p) ** (n - r)), `Don’t forget to multiply by “${n} choose ${r}”: the ${r} can come in any order.`], [V(binTo(n, p, r)), `That’s P(X ≤ ${r}). You want exactly ${r}.`]], s:['Use your calculator’s binomial PD, or “n choose r” × pʳ × (1 − p)ⁿ⁻ʳ.'.replace('pʳ × (1 − p)ⁿ⁻ʳ', 'p^r × (1 − p)^(n − r)'), `${n} choose ${r} = ${big(choose(n, r))}`, `${big(choose(n, r))} × ${N(p)}${up(r)} × ${N(1 - p)}${up(n - r)} = ${sf(v)}`]};
  }},
  {id:'bn-cumul', n:'At least, more than, fewer than', g(R) {
    const op = R.p(['≤', '<', '≥', '>']), {n, p, r} = R.till(() => ({n:R.i(10, 40), p:R.i(1, 15) / 20, r:R.i(2, 24)}), o => o.r < o.n && binTo(o.n, o.p, o.r - 1) > .03 && binTo(o.n, o.p, o.r) < .97), c = op === '≤' || op === '>' ? r : r - 1, low_ = binTo(n, p, c), up_ = op === '≥' || op === '>', v = up_ ? 1 - low_ : low_, bad = binTo(n, p, op === '≥' ? r : op === '<' ? r : op === '>' ? r - 1 : r - 1);
    return {q:`X ~ B(${n}, ${N(p)}). Find P(X ${op} ${r}), to 3 significant figures.`, a:V(v), t:[[V(up_ ? 1 - bad : bad), `Check the end: does X ${op} ${r} include ${r}?`], [V(1 - v), 'That’s the probability of the opposite.']], s:[`Your calculator gives P(X ≤ something), so write it like that first.`, op === '≤' ? `P(X ≤ ${r}) comes straight from the calculator.` : op === '<' ? `P(X < ${r}) = P(X ≤ ${r - 1})` : `P(X ${op} ${r}) = 1 − P(X ≤ ${c})`, up_ ? `= 1 − ${dp(low_, 4)} = ${sf(v)}` : `= ${sf(v)}`]};
  }},
  {id:'bn-between', n:'Between two numbers', g(R) {
    const {n, p, a, b} = R.till(() => { const a = R.i(2, 14); return {n:R.i(15, 40), p:R.i(2, 14) / 20, a, b:a + R.i(3, 7)}; }, o => o.b < o.n && binTo(o.n, o.p, o.b) - binTo(o.n, o.p, o.a) > .15 && binTo(o.n, o.p, o.a) > .02), l = R.b(), g = R.b(), A = l ? a : a - 1, B = g ? b - 1 : b, v = binTo(n, p, B) - binTo(n, p, A);
    return {q:`X ~ B(${n}, ${N(p)}). Find P(${a} ${l ? '<' : '≤'} X ${g ? '<' : '≤'} ${b}), to 3 significant figures.`, a:V(v), t:[[V(binTo(n, p, B) - binTo(n, p, l ? A - 1 : A + 1)), `Check the lower end: is ${a} included?`], [V(binTo(n, p, g ? B + 1 : B - 1) - binTo(n, p, A)), `Check the top end: is ${b} included?`]], s:['Write it as one P(X ≤ …) take away another.', `X can be ${A + 1} up to ${B}, so it’s P(X ≤ ${B}) − P(X ≤ ${A})`, `= ${dp(binTo(n, p, B), 4)} − ${dp(binTo(n, p, A), 4)} = ${sf(v)}`]};
  }},
  {id:'bn-context', n:'In real life', g(R) {
    const [q, one, pl] = R.p([['A seed grows with probability', 'grows', 'seeds'], ['A bus is late with probability', 'is late', 'buses'], ['A free throw goes in with probability', 'goes in', 'throws'], ['A light bulb is faulty with probability', 'is faulty', 'bulbs'], ['A player wins a prize with probability', 'wins', 'players']]);
    if (R.b()) { const p = R.i(1, 6) / 20, L0 = R.p([.9, .95, .99]), n = Math.ceil(Math.log(1 - L0) / Math.log(1 - p)); return {q:`${q} ${N(p)}, independently of the others. Find the smallest number of ${pl} for which the probability that at least one ${one} is more than ${N(L0)}.`, a:X(N(n)), t:[[X(N(n - 1)), 'Check it: that’s one too few.']], s:['At least one is 1 − none.', `1 − ${N(1 - p)}ⁿ > ${N(L0)}, so ${N(1 - p)}ⁿ < ${N(1 - L0)}`, `n > log ${N(1 - L0)} ÷ log ${N(1 - p)} = ${sf(Math.log(1 - L0) / Math.log(1 - p), 4)}`, `So n = ${n}`]}; }
    const {n, p, r} = R.till(() => ({n:R.i(10, 40), p:R.i(1, 18) / 20, r:R.i(1, 34)}), o => o.r < o.n && 1 - binTo(o.n, o.p, o.r - 1) > .03 && 1 - binTo(o.n, o.p, o.r - 1) < .9), v = 1 - binTo(n, p, r - 1);
    return {q:`${q} ${N(p)}, independently of the others. Out of ${n} ${pl}, find the probability that at least ${r} ${r === 1 ? one : one.replace(/^is /, 'are ').replace(/^(grow|win)s$/, '$1').replace(/^goes in$/, 'go in')}, to 3 significant figures.`, a:V(v), t:[[V(1 - binTo(n, p, r)), `“At least ${r}” includes ${r}.`], [V(bin(n, p, r)), `That’s exactly ${r}. “At least” means that many or more.`]], s:['Say what X is and write down its distribution first.', `X ~ B(${n}, ${N(p)})`, `P(X ≥ ${r}) = 1 − P(X ≤ ${r - 1}) = 1 − ${dp(1 - v, 4)} = ${sf(v)}`]};
  }},
],

'ma-hypothesis-testing':[
  {id:'hy-state', n:'Write the hypotheses', g(R) {
    const p = N(R.i(2, 16) / 20), d = R.p(['>', '<', '≠']), pc = N(p * 100), say = {'>':['is higher now', 'more', 'has gone up'], '<':['is lower now', 'fewer', 'has gone down'], '≠':['is different now', 'a different number', 'has changed']}[d];
    const q = R.p([`In the past, ${pc}% of a train company’s trains were late. A passenger wants to test if the proportion ${say[0]}.`, `Usually ${pc}% of patients get better in a week. A doctor tests a new treatment to see if ${d === '≠' ? 'the proportion is different' : `${say[1]} do`}.`, `A game says you win ${pc}% of the time. A player wants to test if the true chance of winning is ${{'>':'higher', '<':'lower', '≠':'different'}[d]}.`, `Last year, ${pc}% of students walked to college. A teacher wants to test if the proportion ${say[2]}.`]), H = (a, b) => `H₀: p ${a}, H₁: p ${b}`, o = ['>', '<', '≠'].filter(x => x !== d);
    return {q:`${q}\nWhich hypotheses should they use?`, a:P(R, [H(`= ${p}`, `${d} ${p}`), H(`= ${p}`, `${o[0]} ${p}`), H(`= ${p}`, `${o[1]} ${p}`), H(`${d} ${p}`, `= ${p}`)]), s:['H₀ always says nothing has changed, with an equals sign. H₁ is what they’re looking for.', `H₀: p = ${p}`, d === '≠' ? 'They haven’t said which way, so it’s a two-tailed test.' : `They only want to know if it’s ${d === '>' ? 'more' : 'less'}, so it’s a one-tailed test.`, `H₁: p ${d} ${p}`]};
  }},
  {id:'hy-test', n:'One-tailed test', g(R) {
    const L0 = R.p([.05, .05, .1, .01]), hi = R.b(), {n, p, x, v} = R.till(() => { const n = R.i(15, 40), p = R.i(3, 15) / 20, x = R.i(1, n - 1); return {n, p, x, v:hi ? 1 - binTo(n, p, x - 1) : binTo(n, p, x)}; }, o => o.v > .002 && o.v < .2 && Math.abs(o.v - L0) > L0 * .15 && (hi ? o.x > o.n * o.p : o.x < o.n * o.p)), rej = v < L0, op = hi ? '≥' : '≤';
    return {q:`X ~ B(${n}, p). Test H₀: p = ${N(p)} against H₁: p ${hi ? '>' : '<'} ${N(p)} at the ${N(L0 * 100)}% level. The value of X is ${x}. Find the probability you need, to 3 significant figures, and the conclusion.`, a:[V(v, `P(X ${op} ${x}) =`), C(['Reject H₀', 'Don’t reject H₀'], rej ? 0 : 1)], t:[[[bin(n, p, x), null], `That’s P(X = ${x}). You need ${x} or anything ${hi ? 'higher' : 'lower'}.`], [[hi ? 1 - binTo(n, p, x) : binTo(n, p, x - 1), null], `Don’t leave out ${x} itself.`]], s:[`Assume H₀ is true, and find the probability of ${x} or anything ${hi ? 'higher' : 'lower'}.`, hi ? `P(X ≥ ${x}) = 1 − P(X ≤ ${x - 1}) = ${sf(v)}` : `P(X ≤ ${x}) = ${sf(v)}`, `${sf(v)} ${rej ? '<' : '>'} ${N(L0)}, so ${rej ? 'reject H₀' : 'don’t reject H₀'}`, rej ? `There’s evidence that p is ${hi ? 'more' : 'less'} than ${N(p)}.` : `There isn’t enough evidence that p is ${hi ? 'more' : 'less'} than ${N(p)}.`]};
  }},
  {id:'hy-critical', n:'Critical region', g(R) {
    const L0 = R.p([.05, .05, .1, .01]), hi = R.b(), {n, p, c, v} = R.till(() => { const n = R.i(15, 40), p = R.i(3, 15) / 20; let c, v; if (hi) { c = n; while (1 - binTo(n, p, c - 2) <= L0) c--; v = 1 - binTo(n, p, c - 1); } else { c = 0; while (binTo(n, p, c + 1) <= L0) c++; v = binTo(n, p, c); } return {n, p, c, v}; }, o => o.v > L0 * .1 && o.v < L0 * .96 && (hi ? 1 - binTo(o.n, o.p, o.c - 2) : binTo(o.n, o.p, o.c + 1)) > L0 * 1.05), next = hi ? 1 - binTo(n, p, c - 2) : binTo(n, p, c + 1);
    return {q:`X ~ B(${n}, p). H₀: p = ${N(p)} is tested against H₁: p ${hi ? '>' : '<'} ${N(p)} at the ${N(L0 * 100)}% level. Find the critical region, and the actual significance level as a probability to 3 significant figures.`, a:[X(N(c), hi ? 'X ≥' : 'X ≤'), V(v, 'Actual level =')], t:[[[hi ? c - 1 : c + 1, null], `That’s one step too far: its probability is more than ${N(L0)}.`]], s:[`Find the ${hi ? 'smallest' : 'biggest'} value that keeps the probability at ${N(L0)} or below.`, `P(X ${hi ? '≥' : '≤'} ${hi ? c - 1 : c + 1}) = ${sf(next)}, which is too big`, `P(X ${hi ? '≥' : '≤'} ${c}) = ${sf(v)}, which is below ${N(L0)}`, `Critical region: X ${hi ? '≥' : '≤'} ${c}. The actual significance level is ${sf(v)}`]};
  }},
  {id:'hy-two', n:'Two-tailed critical region', g(R) {
    const L0 = R.p([.05, .05, .1, .02]), h = L0 / 2, o = R.till(() => { const n = R.i(20, 40), p = R.i(5, 15) / 20; let a = 0, b = n; while (binTo(n, p, a + 1) < h) a++; while (1 - binTo(n, p, b - 2) < h) b--; return {n, p, a, b, u:binTo(n, p, a), v:1 - binTo(n, p, b - 1), u2:binTo(n, p, a + 1), v2:1 - binTo(n, p, b - 2)}; }, o => o.u < h * .97 && o.v < h * .97 && o.u2 > h * 1.04 && o.v2 > h * 1.04 && o.u > h * .05 && o.v > h * .05);
    return {q:`X ~ B(${o.n}, p). H₀: p = ${N(o.p)} is tested against H₁: p ≠ ${N(o.p)} at the ${N(L0 * 100)}% level. Find the critical region, with a probability of less than ${N(h)} in each tail.`, a:[X(N(o.a), 'X ≤'), X(N(o.b), 'or X ≥')], s:[`Split the ${N(L0 * 100)}% between the two ends: less than ${N(h)} in each.`, `Bottom: P(X ≤ ${o.a}) = ${sf(o.u)} but P(X ≤ ${o.a + 1}) = ${sf(o.u2)}`, `Top: P(X ≥ ${o.b}) = ${sf(o.v)} but P(X ≥ ${o.b - 1}) = ${sf(o.v2)}`, `X ≤ ${o.a} or X ≥ ${o.b}`]};
  }},
],

/* ================= Year 1: Mechanics ================= */
'ma-quantities-and-units':[
  {id:'un-convert', n:'Change the units', g(R) {
    const k = R.i(0, 4), n = R.i(1, 12);
    if (k === 0) return {q:`Write ${18 * n} km h⁻¹ in m s⁻¹.`, a:X(N(5 * n), '', {u:'m s⁻¹'}), t:[[X(N(18 * n * 3.6)), 'It should be a smaller number: divide by 3.6.']], s:['1 km is 1000 m, and 1 hour is 3600 s.', `${18 * n} × 1000 ÷ 3600 = ${5 * n} m s⁻¹`]};
    if (k === 1) return {q:`Write ${N(2.5 * n)} m s⁻¹ in km h⁻¹.`, a:X(N(9 * n), '', {u:'km h⁻¹'}), t:[[X(N(2.5 * n / 3.6, 12)), 'It should be a bigger number: multiply by 3.6.']], s:['There are 3600 s in an hour and 1000 m in a km.', `${N(2.5 * n)} × 3600 ÷ 1000 = ${9 * n} km h⁻¹`]};
    if (k === 2) { const d = R.i(8, 90) / 10; return {q:`Write a density of ${N(d)} g cm⁻³ in kg m⁻³.`, a:X(N(d * 1000), '', {u:'kg m⁻³'}), t:[[X(N(d * 10)), 'There are 100³ cm³ in a m³, not 100.']], s:['1 m³ is 100 × 100 × 100 cm³, and 1 kg is 1000 g.', `${N(d)} × 1,000,000 ÷ 1000 = ${N(d * 1000)} kg m⁻³`]}; }
    if (k === 3) { const d = R.i(5, 90) * 10; return {q:`Write an area of ${d} cm² in m².`, a:X(N(d / 10000), '', {u:'m²'}), t:[[X(N(d / 100)), 'There are 100 × 100 cm² in a m².']], s:['1 m² is 100 × 100 = 10,000 cm².', `${d} ÷ 10,000 = ${N(d / 10000)} m²`]}; }
    const m = R.i(3, 95) * 10; return {q:`Find the weight of a ${m} g mass, in newtons. Take g = 9.8 m s⁻².`, a:X(N(m * 9.8 / 1000), '', {u:'N'}), t:[[X(N(m * 9.8)), 'Change the grams into kilograms first.']], s:['Weight = mass × g, with the mass in kg.', `${m} g = ${N(m / 1000)} kg`, `${N(m / 1000)} × 9.8 = ${N(m * 9.8 / 1000)} N`]};
  }},
  {id:'un-words', n:'What the words let you assume', g(R) {
    const W = [['light string', 'It has no mass, so its weight can be ignored'], ['inextensible string', 'Both ends move with the same speed and acceleration'], ['smooth surface', 'There’s no friction'], ['smooth pulley', 'The tension is the same on both sides'], ['particle', 'Its size doesn’t matter, and there’s no spinning'], ['uniform rod', 'Its weight acts at its middle'], ['rough surface', 'There may be friction'], ['rigid rod', 'It doesn’t bend'], ['small ball moving freely under gravity', 'Air resistance can be ignored']], [a, b, c, d] = R.sh(W);
    const an = /^i/.test(a[0]) ? 'an' : 'a'; return {q:`In a mechanics question, something is described as ${an} “${a[0]}”. What does that let you assume?`, a:P(R, [a[1], b[1], c[1], d[1]]), s:['Each of these words is there to make the sums simpler.', `A${an.slice(1)} ${a[0]}: ${a[1][0].toLowerCase()}${a[1].slice(1)}.`]};
  }},
],

'ma-kinematics':[
  {id:'ki-suvat', n:'Choose the right suvat equation', g(R) {
    const u = R.i(0, 12), a = R.p([.5, 1, 1.5, 2, 2.5, 3, 4]), t = R.i(2, 10), v = u + a * t, d = u * t + a * t * t / 2, who = R.p(['A car', 'A cyclist', 'A train', 'A sledge', 'A skier']), they = /cyclist|skier/.test(who), far = they ? 'How far do they go?' : 'How far does it go?', from = u ? `from ${u} m s⁻¹` : 'from rest', k = R.i(0, 5);
    if (k === 0) return {q:`${who} accelerates ${from} at ${N(a)} m s⁻² for ${t} s. ${far}`, a:X(N(d), 's =', {u:'m'}), t:u ? [[X(N(a * t * t / 2)), `${they ? 'They were' : 'It was'} already moving, so don’t forget the ut.`]] : [[X(N(a * t * t)), 'Don’t forget the ½.']], s:['You know u, a and t and want s: s = ut + ½at².', `s = ${u} × ${t} + ½ × ${N(a)} × ${t}²`, `= ${N(d)} m`]};
    if (k === 1) return {q:`${who} accelerates ${from} to ${N(v)} m s⁻¹ in ${t} s. ${far}`, a:X(N(d), 's =', {u:'m'}), t:[[X(N(v * t)), `${they ? 'They weren’t' : 'It wasn’t'} going that fast the whole time. Use the average speed.`]], s:['You know u, v and t and want s: s = ½(u + v)t.', `s = ½ × (${u} + ${N(v)}) × ${t}`, `= ${N(d)} m`]};
    if (k === 2) return {q:`${who} accelerates ${from} to ${N(v)} m s⁻¹ over ${N(d)} m. Find ${they ? 'their' : 'its'} acceleration.`, a:X(N(a), 'a =', {u:'m s⁻²'}), s:['You know u, v and s and want a: v² = u² + 2as.', `${N(v)}² = ${u}² + 2 × a × ${N(d)}`, `a = (${N(v * v)} − ${u * u})/${N(2 * d)} = ${N(a)} m s⁻²`]};
    if (k === 3) return {q:`${who} accelerates ${from} at ${N(a)} m s⁻² and goes ${N(d)} m. How fast ${they ? 'are they' : 'is it'} going at the end?`, a:X(N(v), 'v =', {u:'m s⁻¹'}), t:[[X(N(v * v)), 'That’s v². Take the square root.']], s:['You know u, a and s and want v: v² = u² + 2as.', `v² = ${u}² + 2 × ${N(a)} × ${N(d)} = ${N(v * v)}`, `v = ${N(v)} m s⁻¹`]};
    if (k === 4) return {q:`${who} accelerates ${from} at ${N(a)} m s⁻². How long does it take to go ${N(d)} m?`, a:X(N(t), 't =', {u:'s'}), s:['You know u, a and s and want t: s = ut + ½at².', `${N(d)} = ${u ? times(u, 't') + ' + ' : ''}${times(a / 2, 't²')}`, u ? 'It’s a quadratic in t. Take the positive answer.' : `t² = ${N(d / (a / 2))}`, `t = ${t} s`]};
    const V0 = R.i(8, 30), D = R.p([1, 1.5, 2, 2.5, 4, 5]), S = V0 * V0 / (2 * D);
    return {q:`${who} going at ${V0} m s⁻¹ slows down at ${N(D)} m s⁻² until ${they ? 'they stop' : 'it stops'}. ${far}`, a:X(N(S), 's =', {u:'m'}), s:['You know u, v and a and want s: v² = u² + 2as. The speed is falling, so a is negative.', `0 = ${V0}² − 2 × ${N(D)} × s`, `s = ${V0 * V0}/${N(2 * D)} = ${N(S)} m`]};
  }},
  {id:'ki-graph', n:'Velocity–time graphs', g(R) {
    const V0 = R.i(6, 30), a = R.i(4, 20), b = R.i(10, 60), c = R.i(4, 20), D = V0 * (b + (a + c) / 2);
    if (R.b()) return {q:`A tram speeds up steadily from rest for ${a} s, travels at V m s⁻¹ for ${b} s, then slows steadily to rest in ${c} s. It goes ${N(D)} m altogether. Find V.`, a:X(N(V0), 'V ='), t:[[X(N(D / (a + b + c), 12)), 'It isn’t going at V the whole time. Sketch the graph and use its area.']], s:['Sketch the velocity–time graph. The area under it is the distance.', `It’s a trapezium: ½(${b} + ${a + b + c})V = ${N(D)}`, `${N((a + 2 * b + c) / 2)}V = ${N(D)}`, `V = ${V0}`]};
    return {q:`A tram speeds up steadily from rest to ${V0} m s⁻¹ in ${a} s, stays at that speed for ${b} s, then slows steadily to rest in ${c} s. Find its acceleration at the start, to 3 significant figures, and how far it goes altogether.`, a:[V(V0 / a, 'a =', 'm s⁻²'), X(N(D), 'Distance =', {u:'m'})], s:['On a velocity–time graph, the gradient is the acceleration and the area is the distance.', `Acceleration = ${V0}/${a} = ${sf(V0 / a)} m s⁻²`, `Distance = ½ × (${b} + ${a + b + c}) × ${V0} = ${N(D)} m`]};
  }},
  {id:'ki-vertical', n:'Up and down under gravity', g(R) {
    const u = R.i(6, 28), h = R.i(4, 40), k = R.i(0, 3), note = ' Take g = 9.8 m s⁻² and give your answer to 3 significant figures.';
    if (k === 0) return {q:`A ball is thrown straight up at ${u} m s⁻¹. How high above that point does it go?${note}`, a:V(u * u / 19.6, '', 'm'), s:['At the top its velocity is 0. Take up as positive, so a = −9.8.', `0 = ${u}² − 2 × 9.8 × s`, `s = ${u * u}/19.6 = ${sf(u * u / 19.6)} m`]};
    if (k === 1) return {q:`A ball is thrown straight up at ${u} m s⁻¹. How long does it take to come back to the same point?${note}`, a:V(2 * u / G, '', 's'), t:[[V(u / G), 'That’s only the time to the top. It has to come back down as well.']], s:['When it’s back where it started, s = 0.', `0 = ${u}t − 4.9t²`, `t(${u} − 4.9t) = 0, so t = ${u}/4.9 = ${sf(u / 4.9)} s`]};
    if (k === 2) { const v = Math.sqrt(u * u + 19.6 * h); return {q:`A stone is thrown straight down at ${u} m s⁻¹ from the top of a cliff ${h} m high. How fast is it going when it hits the ground?${note}`, a:V(v, '', 'm s⁻¹'), t:[[V(Math.sqrt(19.6 * h)), 'It was already moving, so don’t leave out u.']], s:['Take down as positive: u, a and s are all known.', `v² = ${u}² + 2 × 9.8 × ${h} = ${N(u * u + 19.6 * h)}`, `v = ${sf(v)} m s⁻¹`]}; }
    const t = (u + Math.sqrt(u * u + 19.6 * h)) / G; return {q:`A ball is thrown straight up at ${u} m s⁻¹ from a point ${h} m above the ground. How long is it before it hits the ground?${note}`, a:V(t, '', 's'), t:[[V(2 * u / G), 'That’s the time to get back to where it was thrown. The ground is lower.']], s:['Take up as positive. The ground is below the start, so s is negative.', `−${h} = ${u}t − 4.9t²`, `4.9t² − ${u}t − ${h} = 0`, `The positive answer is t = ${sf(t)} s`]};
  }},
  {id:'ki-catch', n:'One catches up another', g(R) {
    const v = R.i(8, 30), a = R.p([1, 1.5, 2, 2.5, 3]), d = R.p([0, 2, 3, 4, 5]), t = d ? (v + Math.sqrt(v * v + 2 * a * v * d)) / a : 2 * v / a;
    return {q:`A van passes a parked motorbike at a steady ${v} m s⁻¹. ${d ? `${d} s later` : 'At that moment'} the motorbike sets off from rest, speeding up at ${N(a)} m s⁻². How long does it take the motorbike to catch the van? Give your answer to 3 significant figures.`, a:V(t, '', 's'), t:d ? [[V(t + d), 'That’s from when the van passed. The motorbike set off later.']] : [[V(v / a), 'That’s when they’re going at the same speed. The motorbike is still behind.']], s:['When it catches up, they’ve both gone the same distance.', `Van: ${d ? `${v}(t + ${d})` : v + 't'}. Motorbike: ½${a === 1 ? '' : ` × ${N(a)}`}t²`, d ? `${N(a / 2) === '1' ? '' : N(a / 2)}t² − ${v}t − ${v * d} = 0` : `${times(a / 2, 't²')} = ${v}t`, `t = ${sf(t)} s`]};
  }},
],

'ma-forces-and-newton-s-laws':[
  {id:'fo-fma', n:'F = ma with resistance', g(R) {
    const m = R.i(8, 30) * 50, a = R.p([.4, .5, .8, 1.2, 1.5, 2, 2.4]), r = R.i(2, 12) * 50, F = +(m * a + r).toFixed(4);
    if (R.b()) return {q:`A car of mass ${m} kg accelerates at ${N(a)} m s⁻² along a flat road. The resistance is ${r} N. Find the driving force.`, a:X(N(F), '', {u:'N'}), t:[[X(N(m * a)), 'That’s the resultant force. The engine has to beat the resistance as well.'], [X(N(m * a - r)), 'The resistance acts backwards, so the driving force has to be bigger.']], s:['Resultant force = mass × acceleration.', `F − ${r} = ${m} × ${N(a)}`, `F = ${N(m * a)} + ${r} = ${N(F)} N`]};
    return {q:`A car of mass ${m} kg has a driving force of ${N(F)} N. The resistance is ${r} N. Find its acceleration.`, a:X(N(a), '', {u:'m s⁻²'}), t:[[X(N(F / m, 12)), 'Take the resistance off first.']], s:['Resultant force = mass × acceleration.', `${N(F)} − ${r} = ${m}a`, `a = ${N(F - r)}/${m} = ${N(a)} m s⁻²`]};
  }},
  {id:'fo-lift', n:'In a lift', g(R) {
    const m = R.i(40, 90), a = R.i(3, 25) / 10, up_ = R.b(), r = m * (up_ ? G + a : G - a);
    if (R.b()) return {q:`A person of mass ${m} kg stands in a lift that is accelerating ${up_ ? 'upwards' : 'downwards'} at ${N(a)} m s⁻². Find the force on them from the floor, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(r, 'R =', 'N'), t:[[V(m * (up_ ? G - a : G + a)), `It’s accelerating ${up_ ? 'upwards, so R must be bigger' : 'downwards, so R must be smaller'} than their weight.`], [V(m * G), 'That’s their weight. The lift is accelerating, so the forces aren’t balanced.']], s:['Draw the two forces on the person: their weight down and R up.', up_ ? `R − ${m}g = ${m} × ${N(a)}` : `${m}g − R = ${m} × ${N(a)}`, `R = ${m} × 9.8 ${up_ ? '+' : '−'} ${N(m * a)} = ${sf(r)} N`]};
    const M = R.i(4, 12) * 100, T = (M + m) * (up_ ? G + a : G - a); return {q:`A lift of mass ${M} kg carries a person of mass ${m} kg. It accelerates ${up_ ? 'upwards' : 'downwards'} at ${N(a)} m s⁻². Find the tension in the cable, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(T, 'T =', 'N'), t:[[V((M + m) * (up_ ? G - a : G + a)), 'Check the direction of the acceleration.']], s:['Treat the lift and the person as one object.', up_ ? `T − ${M + m}g = ${M + m} × ${N(a)}` : `${M + m}g − T = ${M + m} × ${N(a)}`, `T = ${N(+((M + m) * G).toFixed(2))} ${up_ ? '+' : '−'} ${N(+((M + m) * a).toFixed(2))} = ${sf(T)} N`]};
  }},
  {id:'fo-trailer', n:'Car and trailer', g(R) {
    const M = R.i(8, 18) * 100, m = R.i(3, 8) * 100, a = R.p([.5, .8, 1, 1.2, 1.5]), r = R.i(2, 6) * 100, q = R.i(1, 4) * 100, D = +((M + m) * a + r + q).toFixed(4), T = +(m * a + q).toFixed(4);
    return {q:`A car of mass ${M} kg pulls a trailer of mass ${m} kg. The resistance is ${r} N on the car and ${q} N on the trailer. The driving force is ${N(D)} N. Find the acceleration, and the tension in the tow bar.`, a:[X(N(a), 'a =', {u:'m s⁻²'}), X(N(T), 'T =', {u:'N'})], t:[[[null, m * a], 'The tow bar has to beat the resistance on the trailer as well.']], s:['Use F = ma for both together to find a, then for the trailer on its own.', `Both: ${N(D)} − ${r} − ${q} = ${M + m}a, so a = ${N(a)} m s⁻²`, `Trailer: T − ${q} = ${m} × ${N(a)}`, `T = ${N(m * a)} + ${q} = ${N(T)} N`]};
  }},
  {id:'fo-pulley', n:'Two masses over a pulley', g(R) {
    const [b, A] = R.di(2, 2, 9), a = (A - b) * G / (A + b), T = b * (G + a);
    return {q:`Particles of mass ${A} kg and ${b} kg hang from the ends of a light string over a smooth pulley. They’re let go from rest. Find the acceleration and the tension, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(a, 'a =', 'm s⁻²'), V(T, 'T =', 'N')], s:['Use F = ma for each particle on its own, then add the two equations.', `Heavy one, going down: ${A}g − T = ${A}a`, `Light one, going up: T − ${times(b, 'g')} = ${times(b, 'a')}`, `Add them: ${times(A - b, 'g')} = ${A + b}a, so a = ${sf(a)} m s⁻²`, `T = ${b} × (9.8 + ${sf(a, 4)}) = ${sf(T)} N`]};
  }},
  {id:'fo-table', n:'One on a table, one hanging', g(R) {
    const {M, m, F, a} = R.till(() => { const M = R.i(2, 9), m = R.i(2, 7), F = R.p([0, 0, 4, 6, 8, 10, 12]); return {M, m, F, a:r4((m * G - F) / (M + m))}; }, o => o.a > .6), T = M * a + F;
    return {q:`A block of mass ${M} kg is on a ${F ? '' : 'smooth '}horizontal table${F ? `, with a constant resistance of ${F} N` : ''}. A light string joins it, over a smooth pulley at the edge, to a mass of ${m} kg hanging down. They’re let go from rest. Find the acceleration and the tension, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(a, 'a =', 'm s⁻²'), V(T, 'T =', 'N')], t:[[[m * G / M, null], 'The hanging mass has to be moved as well, so use both masses.'], [[null, m * G], 'If T were the same as its weight, the hanging mass wouldn’t accelerate.']], s:['Use F = ma for each one on its own, then add the two equations.', `Hanging: ${times(m, 'g')} − T = ${times(m, 'a')}`, `On the table: T${F ? ` − ${F}` : ''} = ${times(M, 'a')}`, `Add them: ${N(+(m * G).toFixed(4))}${F ? ` − ${F}` : ''} = ${M + m}a, so a = ${sf(a, 4)} m s⁻²`, `T = ${M} × ${sf(a, 4)}${F ? ` + ${F}` : ''} = ${sf(T)} N`]};
  }},
  {id:'fo-vector', n:'Forces as vectors', g(R) {
    const [a, b, c, d] = [R.nz(-9, 9), R.nz(-9, 9), R.nz(-9, 9), R.nz(-9, 9)], x = a + c, y = b + d, m = R.p([2, 4, 5, .5]); if (!x || !y) return this.g(R); const v = Math.hypot(x, y) / m;
    return {q:`Forces of (${ij(a, b)}) N and (${ij(c, d)}) N act on a particle of mass ${N(m)} kg. Find the size of its acceleration, to 3 significant figures.`, a:V(v, '', 'm s⁻²'), t:[[V(Math.hypot(x, y)), 'That’s the size of the force. Divide by the mass.']], s:['Add the forces, find the size of the total, then divide by the mass.', `Total = (${ij(x, y)}) N`, `Size = √(${x * x} + ${y * y}) = ${sf(Math.hypot(x, y), 4)} N`, `a = ${sf(Math.hypot(x, y), 4)} ÷ ${N(m)} = ${sf(v)} m s⁻²`]};
  }},
],

'ma-variable-acceleration':[
  {id:'va-diff', n:'Differentiate to find v and a', g(R) {
    const a = R.i(1, 3), b = R.nz(-9, 9), c = R.nz(-9, 9), t = R.i(1, 5), S0 = [a, b, c, 0], W = [3 * a, 2 * b, c], A = [6 * a, 2 * b];
    return {q:`A particle moves in a straight line. At time t s its displacement is s = ${quad(S0, 't')} metres. Find its velocity and its acceleration when t = ${t}.`, a:[X(N(vals(W, t)), 'v =', {u:'m s⁻¹'}), X(N(vals(A, t)), 'a =', {u:'m s⁻²'})], s:['v = ds/dt and a = dv/dt.', `v = ${quad(W, 't')}`, `a = ${quad(A, 't')}`, `At t = ${t}: v = ${N(vals(W, t))} and a = ${N(vals(A, t))}`]};
  }},
  {id:'va-rest', n:'When is it at rest?', g(R) {
    const [p, q] = R.di(2, 1, 9), k = (p + q) % 2 ? 2 : R.p([1, 2]), S0 = [k, -3 * k * (p + q) / 2, 3 * k * p * q, 0], W = [3 * k, -3 * k * (p + q), 3 * k * p * q];
    return {q:`A particle’s displacement at time t s is s = ${quad(S0, 't')} metres. Find the times when it’s at rest.`, a:L([N(p), N(q)], 't ='), s:['At rest means v = 0, so differentiate first.', `v = ${quad(W, 't')}`, `${3 * k}(t − ${p})(t − ${q}) = 0`, `t = ${p} or t = ${q}`]};
  }},
  {id:'va-int', n:'Integrate to go back', g(R) {
    const a = R.nz(-3, 5) * 2, b = R.nz(-8, 8), u = R.i(0, 9), t = R.i(1, 5), v = a * t * t / 2 + b * t + u, d = a * t ** 3 / 6 + b * t * t / 2 + u * t;
    if (R.b()) return {q:`A particle has acceleration a = ${lin(a, b, 't')} m s⁻² at time t s. When t = 0 its velocity is ${u} m s⁻¹. Find its velocity when t = ${t}.`, a:X(N(v), 'v =', {u:'m s⁻¹'}), t:u ? [[X(N(v - u)), 'Don’t forget the constant: it was already moving when t = 0.']] : [], s:['Integrate a to get v, and use t = 0 to find the constant.', `v = ${quad([a / 2, b, 0], 't')} + c, and c = ${u}`, `At t = ${t}: v = ${N(v)} m s⁻¹`]};
    return {q:`A particle starts at O and moves in a straight line. Its velocity at time t s is v = ${quad([a / 2, b, u], 't')} m s⁻¹. Find its displacement from O when t = ${t}.`, a:X(fr(Math.round(d * 6), 6), 's =', {u:'m'}), s:['Integrate v to get s. It starts at O, so there’s no constant.', `s = ${quad([fr(a, 6), fr(b, 2), u, 0], 't')}`, `At t = ${t}: s = ${fr(Math.round(d * 6), 6)} m`]};
  }},
  {id:'va-max', n:'Greatest velocity', g(R) {
    const T = R.i(1, 8), k = R.p([1, 1, 2, 3]), c = R.i(0, 12), W = [-k, 2 * k * T, c], v = k * T * T + c;
    return {q:`A particle’s velocity at time t s is v = ${quad(W, 't')} m s⁻¹, for t ≥ 0. Find its greatest velocity.`, a:X(N(v), '', {u:'m s⁻¹'}), t:T !== v ? [[X(N(T)), 'That’s the time when it happens. Put it into v.']] : [], s:['v is greatest when dv/dt = 0.', `dv/dt = ${lin(-2 * k, 2 * k * T, 't')} = 0, so t = ${T}`, `v = ${k === 1 ? '−' : `−${k} × `}${T}² + ${2 * k * T} × ${T}${c ? ` + ${c}` : ''} = ${v} m s⁻¹`]};
  }},
  {id:'va-total', n:'Distance when it turns round', g(R) {
    /* v = k(t − p) times nothing else: from 0 to T with p between; or a quadratic with one root inside */
    const p = R.i(1, 4), q = p + R.i(2, 5), T = R.i(p + 1, q), I = t => t ** 3 / 3 - (p + q) * t * t / 2 + p * q * t, A = I(p), B = I(T) - I(p), f = v => fr(Math.round(v * 6), 6);
    return {q:`A particle moves in a straight line with velocity v = ${quad([1, -(p + q), p * q], 't')} m s⁻¹. Find the total distance it travels between t = 0 and t = ${T}.`, a:X(f(A - B), '', {u:'m'}), t:[[X(f(A + B)), 'That’s how far it ends up from where it started. It turns round, so do each part separately.']], s:['Find when it turns round (v = 0), then do each part separately.', `(t − ${p})(t − ${q}) = 0, so it turns at t = ${p}`, `s = ${quad(['1/3', fr(-(p + q), 2), p * q, 0], 't')}. From 0 to ${p}: ${f(A)}. From ${p} to ${T}: ${f(B)}`, `Total = ${f(A)} + ${f(-B)} = ${f(A - B)} m`]};
  }},
],

/* ================= Year 2: Pure ================= */
'ma-proof-by-contradiction':[
  {id:'pc-assume', n:'What to assume first', g(R) {
    const p = R.p([2, 3, 5, 7, 11]), m = R.p([3, 5, 7]), [a, b, c] = R.p([[6, 9, 20], [4, 10, 15], [10, 15, 42], [8, 12, 30], [14, 21, 30]]);
    const [st, ...o] = R.p([
      ['there’s no largest even number', 'There’s a largest even number', 'There’s no largest odd number', 'There’s a smallest even number', 'Every number is even'],
      [`√${p} is irrational`, `√${p} is rational`, `√${p} is an integer`, `√${p} is irrational`, `√${p} is negative`],
      ['if n² is even then n is even', 'n² is even and n is odd', 'n² is odd and n is even', 'n² and n are both even', 'n² and n are both odd'],
      ['if n³ is odd then n is odd', 'n³ is odd and n is even', 'n³ is even and n is odd', 'n³ and n are both odd', 'n³ and n are both even'],
      [`if n² is a multiple of ${m} then n is a multiple of ${m}`, `n² is a multiple of ${m} and n isn’t`, `n is a multiple of ${m} and n² isn’t`, `n and n² are both multiples of ${m}`, `Neither n nor n² is a multiple of ${m}`],
      ['there are infinitely many prime numbers', 'There are only so many prime numbers', 'There’s no largest prime number', 'Every number is prime', 'There are infinitely many prime numbers'],
      ['if a is rational and b is irrational then a + b is irrational', 'a is rational, b is irrational and a + b is rational', 'a and b are rational and a + b is irrational', 'a, b and a + b are all irrational', 'a is irrational, b is rational and a + b is irrational'],
      ['if ab is irrational then at least one of a and b is irrational', 'ab is irrational and a and b are both rational', 'ab is rational and a and b are both irrational', 'ab is irrational and so are a and b', 'a, b and ab are all rational'],
      [`no integers m and n make ${a}m + ${b}n = ${c}`, `There are integers m and n with ${a}m + ${b}n = ${c}`, `There are no integers m and n with ${a}m + ${b}n = ${c}`, `${a}m + ${b}n = ${c} for all integers m and n`, 'm and n aren’t integers'],
      ['x + 1/x ≥ 2 for every positive x', 'There’s a positive x with x + 1/x < 2', 'There’s a positive x with x + 1/x ≥ 2', 'x + 1/x < 2 for every positive x', 'There’s a negative x with x + 1/x < 2'],
    ]);
    return {q:`You want to prove by contradiction that ${st}. What should you assume first?`, a:P(R, o), s:['Assume the opposite of what you’re trying to prove. For “if … then …”, keep the “if” and flip the “then”.', o[0] + '.', 'Then show it leads to something impossible.']};
  }},
  {id:'pc-root', n:'Fill the gap: irrational roots', g(R) {
    const p = R.p([2, 3, 5, 7, 11, 13]), c = R.b(), k = c ? p * p : p, n = c ? 3 : 2;
    return {q:`Here’s part of a proof that ${c ? '∛' : '√'}${p} is irrational.\nSuppose ${c ? '∛' : '√'}${p} = a/b in its lowest terms. Then a${up(n)} = ${p}b${up(n)}, so a is a multiple of ${p}. Write a = ${p}k.\nWhat is b${up(n)} in terms of k?`, a:E(`${k}k${up(n)}`, `b${up(n)} =`, {vars:'k'}), t:[[`${p ** n}k${up(n)}`, `That’s a${up(n)}. Now divide by ${p}.`]], s:[`Put a = ${p}k into a${up(n)} = ${p}b${up(n)}.`, `(${p}k)${up(n)} = ${p}b${up(n)}, so ${p ** n}k${up(n)} = ${p}b${up(n)}`, `b${up(n)} = ${k}k${up(n)}, so b is a multiple of ${p} too`, 'But a/b was in its lowest terms, so they can’t both be. That’s the contradiction.']};
  }},
  {id:'pc-divide', n:'Fill the gap: no integers work', g(R) {
    const g = R.p([3, 4, 5, 6, 7]), [a, b] = R.till(() => [R.i(2, 7), R.i(2, 9)], ([a, b]) => a !== b && gcd(a, b) === 1), c = R.till(() => R.i(12, 90), v => v % g !== 0);
    return {q:`To prove that no integers m and n make ${a * g}m + ${b * g}n = ${c}, suppose that some do.\nWhich number, bigger than 1, goes into the left-hand side every time but doesn’t go into ${c}?`, a:{t:'n', s:N(g), l:'', ok:v => v > 1 && v % 1 === 0 && a * g % v === 0 && b * g % v === 0 && c % v !== 0}, s:[`Find what ${a * g} and ${b * g} have in common.`, `${a * g}m + ${b * g}n = ${g}(${a}m + ${b}n)`, `So ${a}m + ${b}n = ${c}/${g}, which isn’t a whole number`, 'But m and n are integers, so it has to be. That’s the contradiction.']};
  }},
],

'ma-partial-fractions':[
  {id:'pa-two', n:'Two brackets', g(R) {
    const {A, B, c, d, f} = R.till(() => ({A:R.nz(-6, 6), B:R.nz(-6, 6), c:R.p([1, 1, 1, 2, 3]), d:R.nz(-6, 6), f:R.nz(-6, 6)}), o => gcd(o.c, o.d) === 1 && o.d !== o.c * o.f && o.c * o.B + o.A), p = c * B + A, q = B * d + A * f, one = lin(c, d), two = lin(1, f), r2 = -f, v2 = c * r2 + d, r1 = fr(-d, c), num = lin(p, q);
    /* A/(cx + d) + B/(x + f) */
    return {q:`(${num})/((${one})(${two})) = A/(${one}) + B/(${two}). Find A and B.`.replace(/^\((−?\d*x)\)\//, '$1/'), a:[X(N(A), 'A ='), X(N(B), 'B =')], t:[[[B, A], 'They’re the wrong way round.']], s:['Multiply up, then put in the values of x that make each bracket zero.', `${num} = A(${two}) + B(${one})`, `x = ${N(r2)}: ${N(p * r2 + q)} = ${times(v2, 'B')}, so B = ${N(B)}`, `x = ${r1}: ${fr(-p * d + q * c, c)} = ${times(fr(-d + f * c, c), 'A')}, so A = ${N(A)}`]};
  }},
  {id:'pa-repeat', n:'A repeated bracket', g(R) {
    const {A, B, C:C0, a, b} = R.till(() => ({A:R.nz(-4, 5), B:R.nz(-5, 5), C:R.nz(-4, 5), a:R.nz(-4, 4), b:R.nz(-4, 4)}), o => o.a !== o.b && o.A + o.C), Q = [A + C0, -A * (a + b) + B - 2 * a * C0, A * a * b - B * b + C0 * a * a];
    /* A/(x − a) + B/(x − a)² + C/(x − b) */
    return {q:`(${quad(Q)})/(${br(a)}²${br(b)}) = A/${br(a)} + B/${br(a)}² + C/${br(b)}. Find A, B and C.`, a:[X(N(A), 'A ='), X(N(B), 'B ='), X(N(C0), 'C =')], s:['Multiply up. Put in the two values of x that make brackets zero, then compare the x² terms.', `${quad(Q)} = A${br(a)}${br(b)} + B${br(b)} + C${br(a)}²`, `x = ${N(a)}: ${N(vals(Q, a))} = ${times(a - b, 'B')}, so B = ${N(B)}`, `x = ${N(b)}: ${N(vals(Q, b))} = ${times((b - a) ** 2, 'C')}, so C = ${N(C0)}`, `x²: ${N(Q[0])} = A + C, so A = ${N(A)}`]};
  }},
  {id:'pa-top', n:'Top-heavy fractions', g(R) {
    const {A, B, D, a, b} = R.till(() => ({A:R.i(1, 5), B:R.nz(-6, 6), D:R.nz(-6, 6), a:R.nz(-5, 5), b:R.nz(-5, 5)}), o => o.a !== o.b), Q = [A, -A * (a + b) + B + D, A * a * b - B * b - D * a];
    return {q:`(${quad(Q)})/(${br(a)}${br(b)}) = A + B/${br(a)} + C/${br(b)}. Find A, B and C.`, a:[X(N(A), 'A ='), X(N(B), 'B ='), X(N(D), 'C =')], s:['The top and the bottom both start with x², so there’s a number in front. It’s the x² on top divided by the x² underneath.', `A = ${A}`, `${quad(Q)} = ${A === 1 ? '' : A}${br(a)}${br(b)} + B${br(b)} + C${br(a)}`, `x = ${N(a)}: ${N(vals(Q, a))} = ${times(a - b, 'B')}, so B = ${N(B)}`, `x = ${N(b)}: ${N(vals(Q, b))} = ${times(b - a, 'C')}, so C = ${N(D)}`]};
  }},
],

'ma-functions-and-modulus':[
  {id:'fu-comp', n:'Composite functions', g(R) {
    const a = R.i(2, 5), b = R.nz(-7, 7), c = R.nz(-7, 7), f = lin(a, b), g = lin(0, 0) && quad([1, 0, c]), fg = [a, 0, a * c + b], gf = [a * a, 2 * a * b, b * b + c], F = R.b(), x = R.nz(-4, 4);
    if (R.b()) { const v = vals(F ? fg : gf, x), w = vals(F ? gf : fg, x); return {q:`f(x) = ${f} and g(x) = ${g}. Find ${F ? 'fg' : 'gf'}(${N(x)}).`, a:X(N(v)), t:w !== v ? [[X(N(w)), `That’s ${F ? 'gf' : 'fg'}(${N(x)}). In ${F ? 'fg' : 'gf'}, the function next to the bracket goes first: ${F ? 'g' : 'f'}.`]] : [], s:[`Do the function next to the bracket first: ${F ? 'g' : 'f'}.`, `${F ? 'g' : 'f'}(${N(x)}) = ${N(F ? x * x + c : a * x + b)}`, `${F ? 'f' : 'g'}(${N(F ? x * x + c : a * x + b)}) = ${N(v)}`]}; }
    return {q:`f(x) = ${f} and g(x) = ${g}. Find ${F ? 'fg' : 'gf'}(x) in its simplest form.`, a:E(quad(F ? fg : gf), `${F ? 'fg' : 'gf'}(x) =`), t:[[quad(F ? gf : fg), `That’s ${F ? 'gf' : 'fg'}(x). In ${F ? 'fg' : 'gf'}, ${F ? 'g' : 'f'} goes first.`]], s:[`${F ? 'g' : 'f'} goes first, so put ${F ? 'g(x) into f' : 'f(x) into g'}.`, F ? `f(${g}) = ${a}(${g})${plus(b)}` : `g(${f}) = (${f})²${plus(c)}`, `= ${quad(F ? fg : gf)}`]};
  }},
  {id:'fu-inv', n:'Inverse functions', g(R) {
    const k = R.i(0, 3), a = R.i(2, 6), b = R.nz(-7, 7);
    if (k === 0) return {q:`f(x) = e^(${lin(a, b)}). Find f⁻¹(x).`, a:E(`(ln x${plus(-b)})/${a}`, 'f⁻¹(x) ='), s:['Write y = f(x), then make x the subject.', `ln y = ${lin(a, b)}`, `x = (ln y${plus(-b)})/${a}`, `f⁻¹(x) = (ln x${plus(-b)})/${a}`]};
    if (k === 1) return {q:`f(x) = ln(${lin(a, b)}). Find f⁻¹(x).`, a:E(`(eˣ${plus(-b)})/${a}`, 'f⁻¹(x) ='), s:['Write y = f(x), then make x the subject.', `e^y = ${lin(a, b)}`, `x = (e^y${plus(-b)})/${a}`, `f⁻¹(x) = (eˣ${plus(-b)})/${a}`]};
    const {p, q, r, s} = R.till(() => ({p:R.i(1, 6), q:R.nz(-7, 7), r:R.i(1, 4), s:R.nz(-7, 7)}), o => o.p * o.s !== o.q * o.r && gcd(gcd(o.p, o.q), gcd(o.r, o.s)) === 1), ans = `(${lin(s, -q)})/(${lin(-r, p)})`, top = lin(p, q);
    return {q:`f(x) = (${top})/(${lin(r, s)}). Find f⁻¹(x).`, a:E(ans, 'f⁻¹(x) ='), t:[[`(${lin(r, s)})/(${top})`, 'That’s 1/f(x). The inverse undoes f instead.']], s:['Write y = f(x), then make x the subject.', `y(${lin(r, s)}) = ${top}`, `Get the x terms together: ${s < 0 ? `−${times(-s, 'y')}` : times(s, 'y')}${plus(-q)} = x(${p}${plus(-r, 'y')})`, `f⁻¹(x) = ${ans}`]};
  }},
  {id:'fu-modeq', n:'Modulus equations', g(R) {
    const {a, b, c, d} = R.till(() => ({a:R.i(1, 4), b:R.nz(-9, 9), c:R.p([0, 0, 1, 2, -1]), d:R.nz(-3, 12)}), o => o.a > Math.abs(o.c) && (o.c || o.d > 0) && (o.d - o.b) * (o.a + o.c) !== (-o.d - o.b) * (o.a - o.c)), x1 = [d - b, a - c], x2 = [-d - b, a + c], ok = ([p, q]) => c * p / q + d >= 0, good = [x1, x2].filter(ok); if (!good.length) return this.g(R);
    const rhs = c ? nice(c, d) : N(d), bad = [x1, x2].filter(x => !ok(x)); if ([x1, x2].some(([p, q]) => c * p / q + d === 0)) return this.g(R);
    return {q:`Solve |${lin(a, b)}| = ${rhs}.`, a:L(good.map(x => fr(...x))), t:bad.length ? [[L([fr(...x1), fr(...x2)]), `Check them: x = ${fr(...bad[0])} makes the right-hand side negative, and a modulus can’t be.`]] : [], s:['What’s inside can be positive or negative, so there are two equations to solve.', `${lin(a, b)} = ${rhs} gives x = ${fr(...x1)}`, `−(${lin(a, b)}) = ${rhs} gives x = ${fr(...x2)}`, bad.length ? `x = ${fr(...bad[0])} makes the right-hand side negative, so it doesn’t work. x = ${fr(...good[0])}` : `x = ${fr(...x1)} or x = ${fr(...x2)}`]};
  }},
  {id:'fu-modineq', n:'Modulus inequalities', g(R) {
    const a = R.i(1, 4), b = R.nz(-9, 9), d = R.i(2, 12), inside = R.b(), lo = fr(-d - b, a), hi = fr(d - b, a);
    return {q:`Solve |${lin(a, b)}| ${inside ? '<' : '>'} ${d}. Call the two end values p and q, with p < q.`, a:[X(lo, 'p ='), X(hi, 'q ='), P(R, inside ? ['p < x < q', 'x < p or x > q'] : ['x < p or x > q', 'p < x < q'], 'Solution')], s:[inside ? `Less than ${d} means it’s between −${d} and ${d}.` : `More than ${d} means it’s above ${d} or below −${d}.`, inside ? `−${d} < ${lin(a, b)} < ${d}` : `${lin(a, b)} > ${d} or ${lin(a, b)} < −${d}`, inside ? `${lo} < x < ${hi}` : `x < ${lo} or x > ${hi}`]};
  }},
  {id:'fu-range', n:'Range of a function', g(R) {
    const a = R.p([1, 1, 2, -1, -2]), p = R.nz(-6, 6), q = R.nz(-9, 9), cut = R.b(), r = p + R.i(1, 4), Q = [a, -2 * a * p, a * p * p + q], v = cut ? a * (r - p) ** 2 + q : q;
    return {q:`f(x) = ${quad(Q)}, ${cut ? `for x ≥ ${N(r)}` : 'for all real x'}. Find the range of f.`, a:[P(R, a > 0 ? ['f(x) ≥', 'f(x) ≤'] : ['f(x) ≤', 'f(x) ≥']), X(N(v))], t:cut ? [[[null, q], `The turning point is at x = ${N(p)}, which isn’t in the domain.`]] : [], s:['Complete the square to find the turning point.', `f(x) = ${a === 1 ? '' : a === -1 ? '−' : N(a)}(x${plus(-p)})²${plus(q)}`, cut ? `It turns at x = ${N(p)}, before the domain starts, so f(${N(r)}) = ${N(v)} is the ${a > 0 ? 'smallest' : 'biggest'} value.` : `The turning point is (${N(p)}, ${N(q)}), and it’s a ${a > 0 ? 'minimum' : 'maximum'}.`, `f(x) ${a > 0 ? '≥' : '≤'} ${N(v)}`]};
  }},
],

'ma-sequences-and-series':[
  {id:'se-ap', n:'Arithmetic: a term and a sum', g(R) {
    const a = R.i(-9, 20), d = R.nz(-6, 8), n = R.i(10, 40), u = a + (n - 1) * d, S0 = n * (2 * a + (n - 1) * d) / 2;
    return {q:`An arithmetic sequence starts ${J([a, a + d, a + 2 * d])}, … Find the ${n}th term, and the sum of the first ${n} terms.`.replace(/(\d*[^1]?)(1|2|3)th/, (m, p, x) => /1$/.test(p) && p ? m : p + x + {1:'st', 2:'nd', 3:'rd'}[x]), a:[X(N(u), 'Term ='), X(N(S0), 'Sum =')], t:[[[a + n * d, null], `The ${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'} term has only ${n - 1} steps before it.`]], s:['Find a and d. Then uₙ = a + (n − 1)d and Sₙ = ½n(2a + (n − 1)d).', `a = ${N(a)} and d = ${N(d)}`, `Term: ${N(a)}${d < 0 ? ' − ' : ' + '}${n - 1} × ${Math.abs(d)} = ${N(u)}`, `Sum: ½ × ${n} × (${N(a)}${u < 0 ? ' − ' : ' + '}${Math.abs(u)}) = ${N(S0)}`]};
  }},
  {id:'se-apfind', n:'Arithmetic: find a and d', g(R) {
    const a = R.i(-12, 20), d = R.nz(-6, 9), p = R.i(3, 6), q = p + R.i(3, 9), th = n => n + (n === 3 ? 'rd' : 'th');
    return {q:`The ${th(p)} term of an arithmetic sequence is ${N(a + (p - 1) * d)} and the ${th(q)} term is ${N(a + (q - 1) * d)}. Find the first term a and the common difference d.`, a:[X(N(a), 'a ='), X(N(d), 'd =')], t:[[[a - d, d], 'Count the steps again: the first term is a, and the second is a + d.']], s:['Write both terms using a + (n − 1)d, then take one from the other.', `a${plus((p - 1), 'd')} = ${N(a + (p - 1) * d)} and a${plus(q - 1, 'd')} = ${N(a + (q - 1) * d)}`, `${times(q - p, 'd')} = ${N((q - p) * d)}, so d = ${N(d)}`, `a = ${N(a + (p - 1) * d)}${d < 0 ? ' + ' : ' − '}${p - 1} × ${Math.abs(d)} = ${N(a)}`]};
  }},
  {id:'se-gp', n:'Geometric: a term and a sum', g(R) {
    const [r, rs, r0] = R.p([[2, '2', '2'], [3, '3', '3'], [-2, '−2', '(−2)'], [.5, '1/2', '(1/2)'], [1.5, '3/2', '(3/2)'], [.8, '0.8', '0.8'], [1.2, '1.2', '1.2']]), a = r === .5 ? R.i(1, 5) * 32 : r === 1.5 ? R.i(1, 4) * 16 : R.i(2, 12), n = R.i(6, 10), u = a * r ** (n - 1), S0 = a * (1 - r ** n) / (1 - r);
    return {q:`A geometric sequence has first term ${a} and common ratio ${rs}. Find the ${n}th term, and the sum of the first ${n} terms, to 3 significant figures.`, a:[V(u, 'Term ='), V(S0, 'Sum =')], t:[[[a * r ** n, null], `The ${n}th term is multiplied by r only ${n - 1} times.`]], s:['uₙ = arⁿ⁻¹ and Sₙ = a(1 − rⁿ)/(1 − r).'.replace('arⁿ⁻¹', 'ar^(n − 1)'), `Term: ${a} × ${r0}${up(n - 1)} = ${sf(u)}`, `Sum: ${a}(1 − ${r0}${up(n)})/(1 − ${r < 0 ? '(−2)' : rs}) = ${sf(S0)}`]};
  }},
  {id:'se-gpfind', n:'Geometric: find a and r', g(R) {
    const [p, q] = R.p([[2, 1], [3, 1], [1, 2], [-2, 1], [-1, 2], [3, 2], [2, 3], [-3, 1]]), m = R.i(2, 3), a = R.nz(1, 5) * q ** (m + 2), g = 3, T = k => a * p ** (k - 1) / q ** (k - 1), th = n => n + ({2:'nd', 3:'rd'}[n] || 'th');
    return {q:`The ${th(m)} term of a geometric sequence is ${fr(a * p ** (m - 1), q ** (m - 1))} and the ${th(m + g)} term is ${fr(a * p ** (m + g - 1), q ** (m + g - 1))}. Find the common ratio r and the first term a.`, a:[X(fr(p, q), 'r ='), X(N(a), 'a =')], s:['Divide one term by the other, so a cancels.', `r³ = ${fr(a * p ** (m + g - 1), q ** (m + g - 1))} ÷ ${T(m) < 0 ? `(${fr(a * p ** (m - 1), q ** (m - 1))})` : fr(a * p ** (m - 1), q ** (m - 1))} = ${fr(p ** 3, q ** 3)}`, `r = ${fr(p, q)}`, `a = ${fr(a * p ** (m - 1), q ** (m - 1))} ÷ ${p > 0 && q === 1 ? p : `(${fr(p, q)})`}${m > 2 ? up(m - 1) : ''} = ${N(a)}`]};
  }},
  {id:'se-inf', n:'Sum to infinity', g(R) {
    const [p, q] = R.p([[1, 2], [1, 3], [2, 3], [-1, 2], [1, 4], [3, 4], [2, 5], [-1, 3], [3, 5], [-2, 3], [4, 5]]), a = R.i(1, 6) * q, S0 = [a * q, q - p];
    if (R.b()) return {q:`A geometric series starts ${a} ${sgn(p)} ${Math.abs(a * p / q)} + ${fr(a * p * p, q * q)} ${sgn(p)} … Find its sum to infinity.`, a:X(fr(...S0)), t:[[X(fr(a * q, q + p)), 'Check the sign of r.']], s:['Find r, then use S = a/(1 − r).', `r = ${N(a * p / q)} ÷ ${a} = ${fr(p, q)}`, `S = ${a}/(1 − ${p < 0 ? `(${fr(p, q)})` : fr(p, q)}) = ${fr(...S0)}`]};
    return {q:`A geometric series has first term ${a} and sum to infinity ${fr(...S0)}. Find the common ratio.`, a:X(fr(p, q), 'r ='), s:['S = a/(1 − r), so rearrange for r.', `1 − r = ${a} ÷ ${S0[0] % S0[1] ? `(${fr(...S0)})` : fr(...S0)} = ${fr(q - p, q)}`, `r = 1 − ${fr(q - p, q)} = ${fr(p, q)}`]};
  }},
  {id:'se-sigma', n:'Sigma notation', g(R) {
    const a = R.i(2, 7), b = R.nz(-9, 9), n = R.i(8, 30), m = R.p([1, 1, 1, 3, 4, 5]), k = n - m + 1, f = a * m + b, l = a * n + b;
    return {q:`Find Σ_(r=${m})^(${n}) (${lin(a, b, 'r')}).`, a:X(N(k * (f + l) / 2)), t:m > 1 ? [[X(N((k - 1) * (f + l) / 2)), `Count the terms again: from r = ${m} to r = ${n} there are ${k}.`]] : [], s:['Write out the first few terms: it’s an arithmetic series.', `First term (r = ${m}): ${N(f)}. Last term (r = ${n}): ${N(l)}`, `There are ${k} terms.`, `Sum = ½ × ${k} × (${N(f)}${plus(l)}) = ${N(k * (f + l) / 2)}`]};
  }},
  {id:'se-recur', n:'Recurrence relations', g(R) {
    const {p, q, u} = R.till(() => ({p:R.p([2, 3, -2, -3, 4]), q:R.nz(-7, 7), u:R.i(1, 6)}), o => o.p * o.u + o.q !== o.u), U = [u]; while (U.length < 4) U.push(p * U.at(-1) + q);
    return {q:`u₁ = ${u} and u_(n+1) = ${times(p, 'u_(n)').replace('u_(n)', 'uₙ')}${plus(q)}. Find u₄.`, a:X(N(U[3]), 'u₄ ='), t:[[X(N(U[2])), 'That’s u₃. Go one further.'], [X(N(p * U[3] + q)), 'That’s u₅. You’ve gone one too far.']], s:['Put each term back in to get the next one.', ...[1, 2, 3].map(i => `u${low(i + 1)} = ${N(p) === '−1' ? '−1' : N(p)} × ${U[i - 1] < 0 ? `(${N(U[i - 1])})` : N(U[i - 1])}${plus(q)} = ${N(U[i])}`)]};
  }},
  {id:'se-howmany', n:'How many terms?', g(R) {
    const a = R.i(2, 9), r = R.p([1.05, 1.1, 1.2, 1.5, 2]), {K, x} = R.till(() => { const K = R.i(5, 90) * 100; return {K, x:Math.log(K * (r - 1) / a + 1) / Math.log(r)}; }, o => Math.abs(o.x - Math.round(o.x)) > .05), n = Math.ceil(x), d = +(r - 1).toFixed(4);
    return {q:`A geometric series has first term ${a} and common ratio ${N(r)}. How many terms are needed for the sum to go over ${K}?`, a:X(N(n), 'n ='), t:[[X(N(n - 1)), 'Check it: that’s one too few.']], s:['Put the sum formula into an inequality, then take logs.', `${a}(${N(r)}ⁿ − 1)${d === 1 ? '' : `/${N(d)}`} > ${K}, so ${N(r)}ⁿ > ${sf(K * d / a + 1, 6).replace(/\.?0+$/, m => m.includes('.') ? '' : m)}`, `n > log ${sf(K * d / a + 1, 6).replace(/\.?0+$/, m => m.includes('.') ? '' : m)} ÷ log ${N(r)} = ${sf(x, 4)}`, `So n = ${n}`]};
  }},
],

'ma-binomial-expansion-any-power':[
  {id:'bx-one', n:'Expand (1 + ax)ⁿ', g(R) {
    const [p, q, A] = R.p([[1, 2, [2, -2, 4, -4, 6]], [-1, 1, [2, 3, -2, -3, 4, 5]], [-2, 1, [1, 2, -2, 3, -3]], [-3, 1, [1, -1, 2, -2]], [1, 3, [3, -3, 6, 9]], [-1, 2, [2, -2, 4, -4, 6]], [3, 2, [2, -2, 4]]]), a = R.p(A), n = fr(p, q), c = [[1, 1], [p * a, q], [p * (p - q) * a * a, 2 * q * q]], T = [[1, 0], [fr(...c[1]), 1], [fr(...c[2]), 2]];
    return {q:`Find the first three terms of the expansion of (1${plus(a, 'x')})${n.includes('/') ? `^(${n})` : up(p)}, in ascending powers of x. Say which values of x it’s valid for.`, a:[E(poly(T)), X(fr(1, Math.abs(a)), 'Valid for |x| <')], t:Math.abs(a) > 1 ? [[[null, Math.abs(a)], `It’s |${times(a, 'x')}| that has to be less than 1.`]] : [], s:['(1 + y)ⁿ = 1 + ny + ½n(n − 1)y² + …, for |y| < 1. Here y is the whole of the x term.', `n = ${n} and y = ${times(a, 'x')}`, `1 + ${p < 0 || n.includes('/') ? `(${n})` : n}(${times(a, 'x')}) + ½(${n})(${fr(p - q, q)})(${times(a, 'x')})²`, `= ${poly(T)}`, `|${times(a, 'x')}| < 1, so |x| < ${fr(1, Math.abs(a))}`]};
  }},
  {id:'bx-two', n:'Take a number out first', g(R) {
    const [m, p, q, k, kd] = R.p([[4, 1, 2, 2, 1], [9, 1, 2, 3, 1], [2, -1, 1, 1, 2], [3, -1, 1, 1, 3], [2, -2, 1, 1, 4], [3, -2, 1, 1, 9], [8, 1, 3, 2, 1], [4, -1, 2, 1, 2], [2, -3, 1, 1, 8]]), b = R.p([1, -1, 2, -2, 3, -3, 4]), n = fr(p, q), T = [[fr(k, kd), 0], [fr(k * p * b, kd * q * m), 1], [fr(k * p * (p - q) * b * b, kd * 2 * q * q * m * m), 2]], pn = n.includes('/') ? `^(${n})` : up(p);
    return {q:`Find the first three terms of the expansion of (${m}${plus(b, 'x')})${pn}, in ascending powers of x.`, a:E(poly(T)), t:[[poly([[1, 0], [fr(p * b, q * m), 1], [fr(p * (p - q) * b * b, 2 * q * q * m * m), 2]]), `Don’t forget to multiply by ${m}${pn} at the end.`]], s:[`The expansion only works for (1 + …), so take ${m} out of the bracket first.`, `(${m}${plus(b, 'x')})${pn} = ${m}${pn}(1 ${sgn(b)} ${times(fr(Math.abs(b), m), 'x')})${pn}, and ${m}${pn} = ${fr(k, kd)}`, `Expand the bracket: ${poly([[1, 0], [fr(p * b, q * m), 1], [fr(p * (p - q) * b * b, 2 * q * q * m * m), 2]])}`, `Multiply by ${fr(k, kd)}: ${poly(T)}`]};
  }},
  {id:'bx-use', n:'Use an expansion to estimate', g(R) {
    const a = R.p([2, 4, -2, -4]), x = R.i(1, 5) / 100, c1 = a / 2, c2 = -a * a / 8, v = 1 + c1 * x + c2 * x * x, T = [[1, 0], [c1, 1], [fr(-a * a, 8), 2]];
    return {q:`√(1${plus(a, 'x')}) = ${poly(T)} + …\nUse these three terms, with x = ${N(x)}, to estimate √${N(1 + a * x)}.`, a:X(N(v, 10)), t:[[X(N(Math.sqrt(1 + a * x), 12)), 'That’s the calculator’s answer for the root. Put x into the three terms.']], s:[`Check that x = ${N(x)} gives the right root, then put it into the three terms.`, `1${plus(a)} × ${N(x)} = ${N(1 + a * x)}`, `1${c1 < 0 ? ' − ' : ' + '}${Math.abs(c1) === 1 ? '' : Math.abs(c1) + ' × '}${N(x)} − ${fr(a * a, 8) === '1' ? '' : `${fr(a * a, 8).includes('/') ? `(${fr(a * a, 8)})` : fr(a * a, 8)} × `}${N(x)}² = ${N(v, 10)}`]};
  }},
],

'ma-radians':[
  {id:'ra-convert', n:'Degrees and radians', g(R) {
    const d = R.p([15, 30, 36, 40, 45, 50, 54, 60, 72, 75, 90, 105, 108, 120, 135, 140, 144, 150, 210, 225, 240, 270, 300, 315, 330]), t = pi(d, 180);
    if (R.b()) return {q:`Write ${d}° in radians, in terms of π.`, a:X(t), s:['180° is π radians, so multiply by π/180.', `${d}/180 = ${fr(d, 180)}, so it’s ${t}`]};
    if (R.b()) return {q:`Write ${t} radians in degrees.`, a:X(N(d), '', {u:'°'}), s:['π radians is 180°, so put 180 in place of π.', `${t.replace('π', d % 180 && !/^π/.test(t) ? ' × 180' : '180')} = ${d}°`]};
    const r = R.d(0.4, 5.8); return {q:`Write ${N(r)} radians in degrees, to 1 decimal place.`, a:V(deg(r), '', '°', {dp:1}), t:[[V(rad(r), '', '', {dp:3}), 'That’s going the other way. Multiply by 180/π.']], s:['Multiply by 180/π.', `${N(r)} × 180/π = ${dp(deg(r), 1)}°`]};
  }},
  {id:'ra-sector', n:'Arc length and sector area', g(R) {
    const r = R.d(3, 14), t = R.i(4, 29) / 10, l = +(r * t).toFixed(6), A = +(r * r * t / 2).toFixed(6), k = R.i(0, 2);
    if (k === 0) return {q:`A sector has radius ${N(r)} cm and angle ${N(t)} radians. Find its arc length and its area.`, a:[X(N(l), 'Arc =', {u:'cm'}), X(N(A), 'Area =', {u:'cm²'})], t:[[[null, 2 * A], 'Don’t forget the ½.']], s:['In radians, arc length = rθ and area = ½r²θ.', `Arc = ${N(r)} × ${N(t)} = ${N(l)} cm`, `Area = ½ × ${N(r)}² × ${N(t)} = ${N(A)} cm²`]};
    if (k === 1) return {q:`A sector has radius ${N(r)} cm and angle ${N(t)} radians. Find its perimeter.`, a:X(N(+(l + 2 * r).toFixed(6)), '', {u:'cm'}), t:[[X(N(l)), 'That’s only the arc. The perimeter has the two straight sides as well.']], s:['The perimeter is the arc and two radii.', `Arc = ${N(r)} × ${N(t)} = ${N(l)} cm`, `Perimeter = ${N(l)} + 2 × ${N(r)} = ${N(+(l + 2 * r).toFixed(6))} cm`]};
    return {q:`A sector has radius ${N(r)} cm and area ${N(A)} cm². Find its angle in radians.`, a:X(N(t), 'θ ='), t:[[X(N(t / 2)), 'Don’t forget the ½ in the area formula.']], s:['Area = ½r²θ, so rearrange for θ.', `θ = 2 × ${N(A)} ÷ ${N(r)}² = ${N(t)}`]};
  }},
  {id:'ra-segment', n:'Area of a segment', g(R) {
    const r = R.i(4, 15), t = R.i(6, 28) / 10, A = r * r * (t - Math.sin(t)) / 2;
    return {q:`A chord of a circle with radius ${r} cm makes an angle of ${N(t)} radians at the centre. Find the area of the smaller segment it cuts off, to 3 significant figures.`, a:V(A, '', 'cm²'), t:[[V(r * r * (t - Math.sin(rad(t))) / 2), 'Check your calculator is in radians.'], [V(r * r * t / 2), 'That’s the whole sector. Take the triangle off.']], s:['Segment = sector − triangle.', `Sector: ½ × ${r}² × ${N(t)} = ${N(r * r * t / 2)}`, `Triangle: ½ × ${r}² × sin ${N(t)} = ${sf(r * r * Math.sin(t) / 2, 4)}`, `Segment = ${sf(A)} cm²`]};
  }},
  {id:'ra-small', n:'Small angles', g(R) {
    const a = R.i(2, 6), b = R.i(1, 5), c = R.i(2, 5), k = R.i(0, 2);
    if (k === 0) return {q:`Find what (1 − cos ${a}θ)/(${times(b, 'θ')} sin ${c}θ) is close to when θ is small.`, a:X(fr(a * a, 2 * b * c)), s:['When θ is small, sin θ ≈ θ, tan θ ≈ θ and cos θ ≈ 1 − ½θ².', `Top: 1 − (1 − ½(${a}θ)²) = ${fr(a * a, 2).includes('/') ? `(${fr(a * a, 2)})` : fr(a * a, 2)}θ²`, `Bottom: ${times(b, 'θ')} × ${c}θ = ${b * c}θ²`, `Top ÷ bottom: ${fr(a * a, 2 * b * c)}`]};
    if (k === 1) return {q:`Find what (sin ${a}θ + tan ${c}θ)/(${b + 1}θ) is close to when θ is small.`, a:X(fr(a + c, b + 1)), s:['When θ is small, sin θ ≈ θ and tan θ ≈ θ.', `Top: ${a}θ + ${c}θ = ${a + c}θ`, `Top ÷ bottom: ${fr(a + c, b + 1)}`]};
    return {q:`When θ is small, ${times(b + 1, `cos ${a}θ`)} + sin ${c}θ is close to p + qθ + rθ². Find p, q and r.`, a:[X(N(b + 1), 'p ='), X(N(c), 'q ='), X(fr(-(b + 1) * a * a, 2), 'r =')], s:['Use cos θ ≈ 1 − ½θ² and sin θ ≈ θ, with the whole angle in place of θ.', `${b + 1}(1 − ½(${a}θ)²) + ${c}θ`, `= ${b + 1} + ${c}θ − ${fr((b + 1) * a * a, 2).includes('/') ? `(${fr((b + 1) * a * a, 2)})` : fr((b + 1) * a * a, 2)}θ²`]};
  }},
  {id:'ra-solve', n:'Solve in radians, exactly', g(R) {
    const f = R.p(['sin', 'cos', 'tan']), n = R.p([1, 1, 2]), [k, a] = R.p({sin:[['1/2', 30], ['√3/2', 60], ['√2/2', 45], ['−1/2', 210], ['−√3/2', 240]], cos:[['1/2', 60], ['√3/2', 30], ['−1/2', 120], ['√2/2', 45], ['−√2/2', 135]], tan:[['1', 45], ['√3', 60], ['−1', 135], ['√3/3', 30]]}[f]), all = new Set(); for (let t = 0; t <= 720; t += 360) for (const b of f === 'sin' ? [a, 180 - a + (a > 180 ? 360 : 0)] : f === 'cos' ? [a, 360 - a] : [a, a + 180]) if ((b + t) / n < 360) all.add((b + t) / n);
    const top = n === 2 ? 180 : 360, v = [...all].filter(x => x <= top).sort((x, y) => x - y), T = v.map(x => pi(x, 180));
    return {q:`Solve ${f} ${n === 1 ? '' : n}x = ${k} for 0 ≤ x ≤ ${n === 2 ? 'π' : '2π'}. Give your answers in terms of π.`, a:L(T, 'x ='), s:[n === 1 ? 'Find the angles in degrees if it helps, then change them to radians.' : 'Let u = 2x, so u goes from 0 to 2π.', `${n === 1 ? 'x' : 'u'} = ${and(v.map(x => `${N(x * n)}°`))}, which is ${and(v.map(x => pi(x * n, 180)))}`, ...(n === 1 ? [] : [`Halve them: x = ${and(T)}`])]};
  }},
],

'ma-sec-cosec-and-cot':[
  {id:'sc-exact', n:'Exact values', g(R) {
    const T = {sec:{0:'1', 30:'2√3/3', 45:'√2', 60:'2', 120:'−2', 135:'−√2', 150:'−2√3/3', 180:'−1', 210:'−2√3/3', 300:'2'}, cosec:{30:'2', 45:'√2', 60:'2√3/3', 90:'1', 120:'2√3/3', 135:'√2', 150:'2', 210:'−2', 240:'−2√3/3', 270:'−1'}, cot:{30:'√3', 45:'1', 60:'√3/3', 90:'0', 120:'−√3/3', 135:'−1', 150:'−√3', 210:'√3', 225:'1'}}, f = R.p(['sec', 'cosec', 'cot']), a = R.p(Object.keys(T[f])), v = T[f][a], u = {sec:'cos', cosec:'sin', cot:'tan'}[f], r = R.b(), at = r ? (+a ? pi(+a, 180) : '0') : a + '°';
    return {q:`Find the exact value of ${f} ${at.includes('/') ? `(${at})` : at}.`, a:X(v), t:+a > 90 && v !== '0' ? [[X(v.startsWith('−') ? v.slice(1) : '−' + v), `Think about the sign of ${u} there.`]] : [], s:[f === 'cot' ? 'cot x is cos x/sin x.' : `${f} x is 1 over ${u} x.`, f === 'cot' ? `cot ${a}° = cos ${a}° ÷ sin ${a}°` : `${f} ${a}° = 1 ÷ ${u} ${a}°`, `= ${v}`]};
  }},
  {id:'sc-from', n:'One ratio from another', g(R) {
    const [p, q, h] = R.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13], [15, 8, 17]]), obt = R.b(), s = obt ? -1 : 1, V0 = {sec:[s * h, q], cosec:[h, p], cot:[s * q, p]}, G0 = {'tan':[s * p, q], 'sin':[p, h], 'cos':[s * q, h]}, g = R.p(['tan', 'sin', 'cos']), w = R.p(['sec', 'cosec', 'cot']);
    return {q:`θ is ${obt ? 'obtuse' : 'acute'} and ${g} θ = ${fr(...G0[g])}. Find the exact value of ${w} θ.`, a:X(fr(...V0[w]), `${w} θ =`), t:[[X(fr(-V0[w][0], V0[w][1])), obt ? 'θ is obtuse: cos and tan are negative, and sin is positive.' : 'θ is acute, so they’re all positive.']], s:['Draw a right-angled triangle, or use sec² θ = 1 + tan² θ or cosec² θ = 1 + cot² θ.', `The triangle has sides ${p}, ${q} and ${h}`, obt ? `θ is obtuse, so cos θ = ${fr(-q, h)} and tan θ = ${fr(-p, q)}` : `cos θ = ${fr(q, h)} and tan θ = ${fr(p, q)}`, `${w} θ = ${fr(...V0[w])}`]};
  }},
  {id:'sc-solve', n:'Solve sec, cosec and cot equations', g(R) {
    const f = R.p(['sec', 'cosec', 'cot']), k = f === 'cot' ? R.p([-1, 1]) * R.i(3, 40) / 10 : R.p([-1, 1]) * R.i(12, 60) / 10, u = {sec:'cos', cosec:'sin', cot:'tan'}[f], a = deg({cos:Math.acos, sin:Math.asin, tan:Math.atan}[u](1 / k)), v = (u === 'sin' ? [a, 180 - a] : u === 'cos' ? [a, 360 - a] : [a, a + 180]).map(x => (x + 360) % 360).sort((x, y) => x - y);
    if (Math.abs(k) === 1) return this.g(R);   // that's an exact one: sc-exact has those
    return {q:`Solve ${f} x = ${N(k)} for 0° ≤ x < 360°. Give your answers to 1 decimal place.`, a:L(v, 'x =', {dp:1, u:'°'}), s:[`Turn it into ${u}: ${u} x is 1 over ${f} x.`, `${u} x = 1/${k < 0 ? `(${N(k)})` : N(k)} = ${sf(1 / k, 4)}`, `${u}⁻¹ gives ${dp(a, 1)}°`, `x = ${and(v.map(x => dp(x, 1) + '°'))}`]};
  }},
  {id:'sc-quad', n:'Quadratics in sec and cosec', g(R) {
    const sec = R.b(), F = sec ? 'sec x' : 'cosec x', G0 = sec ? 'tan² x' : 'cot² x', S0 = sec ? {'2':[60, 300], '-2':[120, 240], '-1':[180]} : {'2':[30, 150], '-2':[210, 330], '1':[90], '-1':[270]}, ks = Object.keys(S0).map(Number), [r1, r2] = R.p([[R.p(ks), R.p(ks)], [R.p(ks), R.p([0.5, 0, -0.5])]]); if (r1 === r2 || (r2 === 0)) return this.g(R);
    const m = r2 % 1 ? 2 : 1, Q = [m, -m * (r1 + r2), m * r1 * r2], v = [...new Set([...S0[r1], ...(S0[r2] || [])])].sort((a, b) => a - b); if (!Q[1]) return this.g(R);
    /* m f² + b f + c = 0 → m(t² + 1) + b f + c = 0 */
    const rhs = -(Q[2] + m), one = r => r % 1 ? `(${lin(2, -2 * r, 'u')})` : `(${lin(1, -r, 'u')})`;
    return {q:`Solve ${times(m, G0)}${plus(Q[1], F)} = ${N(rhs)} for 0° ≤ x < 360°.`, a:L(v.map(x => N(x)), 'x =', {u:'°'}), s:[sec ? 'Use tan² x = sec² x − 1, so it’s all in sec x.' : 'Use cot² x = cosec² x − 1, so it’s all in cosec x.', `${quad(Q, 'u')} = 0, where u = ${F}`, `${one(r1)}${one(r2)} = 0, so ${F} = ${fr(r1 * 2, 2)} or ${F} = ${fr(r2 * 2, 2)}${r2 % 1 ? `, but ${F} can’t be between −1 and 1` : ''}`, `x = ${and(v.map(x => x + '°'))}`]};
  }},
  {id:'sc-same', n:'Simplify with the identities', g(R) {
    const L0 = [['sec² x − tan² x', '1', 'sec² x = 1 + tan² x'], ['cosec x tan x', 'sec x', 'cosec x tan x = (1/sin x)(sin x/cos x)'], ['(1 + tan² x) cos² x', '1', '1 + tan² x = sec² x'], ['(cosec² x − 1) sin² x', 'cos² x', 'cosec² x − 1 = cot² x'], ['cot x sec x', 'cosec x', 'cot x sec x = (cos x/sin x)(1/cos x)'], ['(sec² x − 1) cot x', 'tan x', 'sec² x − 1 = tan² x'], ['(1 − cos² x) sec² x', 'tan² x', '1 − cos² x = sin² x'], ['(1 + cot² x) tan² x', 'sec² x', '1 + cot² x = cosec² x'], ['sin x cot x', 'cos x', 'sin x cot x = sin x (cos x/sin x)'], ['(sec x − cos x) cosec x', 'tan x', 'sec x − cos x = (1 − cos² x)/cos x = sin² x/cos x']], [e, v, why] = R.p(L0), all = R.sh(['1', 'sec x', 'cos² x', 'cosec x', 'tan x', 'tan² x', 'sec² x', 'cos x', 'sin x', 'cot x'].filter(x => x !== v)).slice(0, 3);
    return {q:`Which of these is the same as ${e}?`, a:P(R, [v, ...all]), s:['Use the identities, or write everything with sin x and cos x.', why, `So it’s ${v}.`]};
  }},
],

'ma-compound-and-double-angles':[
  {id:'ca-exact', n:'Exact values from two angles', g(R) {
    const T = {'sin 15°':['(√6 − √2)/4', 'sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30°'], 'sin 75°':['(√6 + √2)/4', 'sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30°'], 'sin 105°':['(√6 + √2)/4', 'sin(60° + 45°) = sin 60° cos 45° + cos 60° sin 45°'], 'cos 15°':['(√6 + √2)/4', 'cos(45° − 30°) = cos 45° cos 30° + sin 45° sin 30°'], 'cos 75°':['(√6 − √2)/4', 'cos(45° + 30°) = cos 45° cos 30° − sin 45° sin 30°'], 'cos 105°':['(√2 − √6)/4', 'cos(60° + 45°) = cos 60° cos 45° − sin 60° sin 45°'], 'tan 15°':['2 − √3', 'tan(45° − 30°) = (tan 45° − tan 30°)/(1 + tan 45° tan 30°)'], 'tan 75°':['2 + √3', 'tan(45° + 30°) = (tan 45° + tan 30°)/(1 − tan 45° tan 30°)'], 'tan 105°':['−2 − √3', 'tan(60° + 45°) = (tan 60° + tan 45°)/(1 − tan 60° tan 45°)']}, k = R.p(Object.keys(T)), [v, how] = T[k];
    return {q:`Find the exact value of ${k}.`, a:X(v), s:['Split it into two angles you know the exact values for, like 45° and 30°.', how, `= ${v}`]};
  }},
  {id:'ca-value', n:'sin(A + B) from two triangles', g(R) {
    const [[a, b, c], [d, e, f]] = R.sh([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13], [15, 8, 17]]).slice(0, 2), fn = R.p(['sin', 'cos']), pl = R.b(), obt = R.b(), cA = obt ? -b : b, D = c * f; /* sin A = a/c, cos A = ±b/c; sin B = d/f, cos B = e/f */
    const v = fn === 'sin' ? a * e + (pl ? 1 : -1) * cA * d : cA * e - (pl ? 1 : -1) * a * d, w = fn === 'sin' ? a * e - (pl ? 1 : -1) * cA * d : cA * e + (pl ? 1 : -1) * a * d, k = `${fn}(A ${pl ? '+' : '−'} B)`;
    return {q:`sin A = ${a}/${c} and cos B = ${e}/${f}. A is ${obt ? 'obtuse' : 'acute'} and B is acute. Find the exact value of ${k}.`, a:X(fr(v, D), `${k} =`), t:obt && fn === 'sin' ? [[X(fr(w, D)), `A is obtuse, so cos A is negative. If you’ve got that, check the formula: ${k} = sin A cos B ${pl ? '+' : '−'} cos A sin B.`]]   // both slips give the same answer
        : [[X(fr(w, D)), `Check the formula’s sign: ${k} = ${fn === 'sin' ? `sin A cos B ${pl ? '+' : '−'} cos A sin B` : `cos A cos B ${pl ? '−' : '+'} sin A sin B`}.`], ...(obt ? [[X(fr(b * e - (pl ? 1 : -1) * a * d, D)), 'A is obtuse, so cos A is negative.']] : [])],
      s:['Find cos A and sin B first, from right-angled triangles.', `cos A = ${fr(cA, c)} and sin B = ${fr(d, f)}`, `${k} = ${fn === 'sin' ? `sin A cos B ${pl ? '+' : '−'} cos A sin B` : `cos A cos B ${pl ? '−' : '+'} sin A sin B`}`, `= ${fr(v, D)}`]};
  }},
  {id:'ca-double', n:'Double angles', g(R) {
    const [a, b, c] = R.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13], [1, 0, 3], [1, 0, 4], [2, 0, 3], [3, 0, 7]]), obt = R.b(), w = b ? R.p(['sin 2θ', 'cos 2θ']) : 'cos 2θ', C0 = obt ? -b : b, v = w === 'sin 2θ' ? [2 * a * C0, c * c] : [c * c - 2 * a * a, c * c];
    return {q:`θ is ${obt ? 'obtuse' : 'acute'} and sin θ = ${a}/${c}. Find the exact value of ${w}.`, a:X(fr(...v), `${w} =`), t:w === 'sin 2θ' ? [[X(fr(-v[0], v[1])), obt ? 'θ is obtuse, so cos θ is negative.' : 'θ is acute, so cos θ is positive.'], [X(fr(2 * a, c)), 'sin 2θ isn’t 2 sin θ. It’s 2 sin θ cos θ.']] : [[X(fr(-v[0], v[1])), 'It’s 1 − 2 sin² θ, not the other way round.']],
      s:w === 'sin 2θ' ? ['sin 2θ = 2 sin θ cos θ, so find cos θ first.', `cos θ = ${fr(C0, c)}`, `sin 2θ = 2 × ${a}/${c} × ${C0 < 0 ? `(${fr(C0, c)})` : fr(C0, c)} = ${fr(...v)}`] : ['Pick the version that only needs sin θ: cos 2θ = 1 − 2 sin² θ.', `= 1 − 2 × ${a * a}/${c * c}`, `= ${fr(...v)}`]};
  }},
  {id:'ca-r', n:'Write as R cos(x − α)', g(R) {
    const [a, b] = R.till(() => [R.i(1, 12), R.i(1, 12)], ([a, b]) => a !== b), n = a * a + b * b, [form, exp, tn] = R.p([[`${times(a, 'cos x')} + ${times(b, 'sin x')}`, 'R cos(x − α)', [b, a]], [`${times(a, 'cos x')} − ${times(b, 'sin x')}`, 'R cos(x + α)', [b, a]], [`${times(a, 'sin x')} + ${times(b, 'cos x')}`, 'R sin(x + α)', [b, a]], [`${times(a, 'sin x')} − ${times(b, 'cos x')}`, 'R sin(x − α)', [b, a]]]), al = deg(Math.atan(tn[0] / tn[1]));
    return {q:`Write ${form} in the form ${exp}, where R > 0 and 0° < α < 90°. Give R exactly and α to 1 decimal place.`, a:[X(rt(1, n), 'R ='), V(al, 'α =', '°', {dp:1})], t:[[[null, 90 - al], 'tan α is the other way up.'], [[null, rad(al)], 'Check your calculator is in degrees.']], s:['Expand the form you want, and match up the numbers in front of sin x and cos x.', `R = √(${a}² + ${b}²) = ${rt(1, n)}`, `R ${/cos\(/.test(exp) ? 'cos α' : 'cos α'} = ${a} and R sin α = ${b}, so tan α = ${fr(b, a)}`, `α = ${dp(al, 1)}°`]};
  }},
  {id:'ca-rsolve', n:'Solve a cos x + b sin x = c', g(R) {
    const [a, b] = R.till(() => [R.i(1, 9), R.i(1, 9)], ([a, b]) => a !== b), r = Math.hypot(a, b), c = R.till(() => R.nz(-Math.floor(r - .4), Math.floor(r - .4)), v => v !== a), al = deg(Math.atan(b / a)), k = deg(Math.acos(c / r)), v = [al + k, al - k].map(x => (x % 360 + 360) % 360).sort((x, y) => x - y); if (v[1] - v[0] < 1 || v[0] < .1) return this.g(R);
    return {q:`Solve ${times(a, 'cos x')} + ${times(b, 'sin x')} = ${N(c)} for 0° ≤ x < 360°. Give your answers to 1 decimal place.`, a:L(v, 'x =', {dp:1, u:'°'}), s:['Write the left-hand side as R cos(x − α) first.', `R = √${a * a + b * b} and α = ${dp(al, 2)}°`, `cos(x − ${dp(al, 2)}°) = ${N(c)}/√${a * a + b * b}, so x − ${dp(al, 2)}° = ±${dp(k, 2)}°, or 360° more or less`, `x = ${and(v.map(x => dp(x, 1) + '°'))}`]};
  }},
  {id:'ca-max', n:'Greatest and least values', g(R) {
    const [a, b, r] = R.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [8, 15, 17]]), c = R.i(r + 1, r + 12), al = deg(Math.atan(b / a));
    return {q:`f(x) = ${c} + ${a}cos x + ${b}sin x. Find the greatest value of f(x), the least value, and the smallest positive x (in degrees, to 1 decimal place) that gives the greatest.`, a:[X(N(c + r), 'Greatest ='), X(N(c - r), 'Least ='), V(al, 'x =', '°', {dp:1})], t:[[[null, null, 90 - al], 'tan α is the other way up.']], s:['Write the sin and cos part as R cos(x − α). It goes between −R and R.', `${a}cos x + ${b}sin x = ${r}cos(x − ${dp(al, 1)}°)`, `Greatest: ${c} + ${r} = ${c + r}. Least: ${c} − ${r} = ${c - r}`, `The greatest is when x − ${dp(al, 1)}° = 0, so x = ${dp(al, 1)}°`]};
  }},
  {id:'ca-solve', n:'Equations with double angles', g(R) {
    if (R.b()) { /* sin 2x = k sin x or k cos x, with nice angles */ const [f, k, v, say] = R.p([['sin x', '1', [0, 60, 180, 300], 'sin x = 0 or cos x = 1/2'], ['cos x', '1', [30, 90, 150, 270], 'cos x = 0 or sin x = 1/2'], ['sin x', '√3', [0, 30, 180, 330], 'sin x = 0 or cos x = √3/2'], ['cos x', '√3', [60, 90, 120, 270], 'cos x = 0 or sin x = √3/2'], ['cos x', '−1', [90, 210, 270, 330], 'cos x = 0 or sin x = −1/2'], ['sin x', '−1', [0, 120, 180, 240], 'sin x = 0 or cos x = −1/2']]), o = f === 'sin x' ? 'cos x' : 'sin x', rhs = k === '1' ? f : k === '−1' ? '−' + f : k + ' ' + f;
      return {q:`Solve sin 2x = ${rhs} for 0° ≤ x < 360°.`, a:L(v.map(x => N(x)), 'x =', {u:'°'}), t:[[L(v.filter(x => f === 'sin x' ? x % 180 : x % 180 !== 90).map(x => N(x))), `Don’t divide by ${f}, because it could be 0. Factorise instead.`]], s:['Use sin 2x = 2 sin x cos x, then get everything on one side.', `2 sin x cos x ${k.startsWith('−') ? '+' : '−'} ${rhs.replace('−', '')} = 0`, `${f}(2 ${o} ${k.startsWith('−') ? '+' : '−'} ${k.replace('−', '')}) = 0, so ${say}`, `x = ${and(v.map(x => x + '°'))}`]}; }
    const f = R.p(['cos', 'sin']), [p, r] = R.p([[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 2], [-1, 2], [1, -3], [-1, -2]]), sol = v => Math.abs(v) > 1 ? [] : f === 'sin' ? [deg(Math.asin(v)), 180 - deg(Math.asin(v))] : [deg(Math.acos(v)), 360 - deg(Math.acos(v))], v = [...new Set([...sol(p / 2), ...sol(r)].map(x => Math.round((x + 360) % 360)))].sort((x, y) => x - y);
    /* (2u − p)(u − r) = 2u² − (2r + p)u + pr = 0. cos: 2u² = cos 2x + 1. sin: 2u² = 1 − cos 2x */
    const B = -(2 * r + p), c = p * r, F = `${f} x`, eq = f === 'cos' ? `cos 2x${plus(B, F)} = ${N(-c - 1)}` : `cos 2x${plus(-B, F)} = ${N(c + 1)}`; if (!B) return this.g(R);
    return {q:`Solve ${eq} for 0° ≤ x < 360°.`, a:L(v.map(x => N(x)), 'x =', {u:'°'}), s:[f === 'cos' ? 'Use cos 2x = 2 cos² x − 1, so it’s all in cos x.' : 'Use cos 2x = 1 − 2 sin² x, so it’s all in sin x.', `${quad([2, B, c], 'u')} = 0, where u = ${F}`, `(${lin(2, -p, 'u')})(${lin(1, -r, 'u')}) = 0, so ${F} = ${fr(p, 2)} or ${F} = ${N(r)}${Math.abs(r) > 1 ? ', which is impossible' : ''}`, `x = ${and(v.map(x => x + '°'))}`]};
  }},
],

'ma-parametric-equations':[
  {id:'pm-cart', n:'Change to a normal equation', g(R) {
    const k = R.i(0, 2), a = R.nz(-5, 5), b = R.nz(-6, 6), c = R.nz(-6, 6), m = R.i(2, 4);
    if (k === 0) return {q:`A curve has parametric equations x = t${plus(a)}, y = t²${plus(b, 't')}. Find y in terms of x, simplified.`, a:E(quad([1, b - 2 * a, a * a - a * b]), 'y ='), t:[[quad([1, b + 2 * a, a * a + a * b]), `Check the sign: if x = t${plus(a)} then t = x${plus(-a)}.`]], s:['Make t the subject of the simpler one, then put it into the other.', `t = x${plus(-a)}`, `y = (x${plus(-a)})²${plus(b, `(x${plus(-a)})`)}`, `= ${quad([1, b - 2 * a, a * a - a * b])}`]};
    if (k === 1) return {q:`A curve has parametric equations x = ${m}t, y = ${Math.abs(c) * m}/t${plus(b)}. Find y in terms of x.`, a:E(`${Math.abs(c) * m * m}/x${plus(b)}`, 'y ='), s:['Make t the subject of the first one, then put it into the other.', `t = x/${m}`, `y = ${Math.abs(c) * m} ÷ (x/${m})${plus(b)}`, `= ${Math.abs(c) * m * m}/x${plus(b)}`]};
    return {q:`A curve has parametric equations x = e^t, y = e^(${m}t)${plus(b, 'e^t')}. Find y in terms of x.`, a:E(`x${up(m)}${plus(b, 'x')}`, 'y ='), s:['Write everything using e^t, which is x.', `e^(${m}t) = (e^t)${up(m)} = x${up(m)}`, `y = x${up(m)}${plus(b, 'x')}`]};
  }},
  {id:'pm-circle', n:'Circles', g(R) {
    const p = R.nz(-7, 7), q = R.nz(-7, 7), r = R.i(2, 9);
    return {q:`A curve has parametric equations x = ${r}cos t${plus(p)}, y = ${r}sin t${plus(q)}. It’s a circle. Find its centre and its radius.`, a:[X(N(p), 'Centre ('), X(N(q), ',', {u:')'}), X(N(r), 'Radius =')], t:[[[-p, -q, null], 'Check the signs of the centre.'], [[p, q, r * r], 'That’s the radius squared.']], s:['Make cos t and sin t the subjects, then use cos² t + sin² t = 1.', `cos t = (x${plus(-p)})/${r} and sin t = (y${plus(-q)})/${r}`, `(x${plus(-p)})² + (y${plus(-q)})² = ${r * r}`, `Centre (${N(p)}, ${N(q)}), radius ${r}`]};
  }},
  {id:'pm-grad', n:'Gradient of a parametric curve', g(R) {
    const a = R.nz(-5, 5), b = R.nz(-9, 9), {t} = R.till(() => ({t:R.nz(-3, 4)}), o => 2 * o.t + a !== 0), X1 = 2 * t + a, Y1 = 3 * t * t + b; if (!X1) return this.g(R);
    return {q:`A curve has parametric equations x = t²${plus(a, 't')}, y = t³${plus(b, 't')}. Find its gradient when t = ${N(t)}.`, a:X(fr(Y1, X1)), t:Y1 ? [[X(fr(X1, Y1)), 'It’s the other way up: dy/dt goes on top.']] : [], s:['dy/dx = dy/dt ÷ dx/dt.', `dx/dt = ${lin(2, a, 't')} and dy/dt = ${quad([3, 0, b], 't')}`, `At t = ${N(t)}: dx/dt = ${N(X1)} and dy/dt = ${N(Y1)}`, `Gradient = ${fr(Y1, X1)}`]};
  }},
  {id:'pm-tangent', n:'Tangent to a parametric curve', g(R) {
    const a = R.nz(-6, 6), b = R.nz(-6, 6), m = R.p([2, 4, 6]), t = R.nz(-3, 3), x = t * t + a, y = m * t + b, g = [m, 2 * t], c = [y * g[1] - g[0] * x, g[1]];
    return {q:`A curve has parametric equations x = t²${plus(a)}, y = ${m}t${plus(b)}. Find the equation of the tangent where t = ${N(t)}, in the form y = mx + c.`, a:[X(fr(...g), 'm ='), X(fr(...c), 'c =')], t:[[[g[1] / g[0], null], 'It’s dy/dt over dx/dt, not the other way up.']], s:['Find the point and the gradient at that value of t.', `Point: (${N(x)}, ${N(y)})`, `dy/dx = ${m}/(2t) = ${fr(...g)}`, `${N(y)} = ${fr(...g)} × ${x < 0 ? `(${N(x)})` : x} + c, so c = ${fr(...c)}`]};
  }},
  {id:'pm-axes', n:'Where it crosses the axes', g(R) {
    const [p, q] = R.di(2, -5, 5), a = R.nz(-6, 6), b = R.i(1, 3), X0 = t => b * t + a; if (R.b()) return {q:`A curve has parametric equations x = ${lin(b, a, 't')}, y = ${quad([1, -p - q, p * q], 't')}. Find the x-coordinates of the points where it crosses the x-axis.`, a:L([N(X0(p)), N(X0(q))]), t:X0(p) !== p ? [[L([N(p), N(q)]), 'Those are the values of t. Put them into x.']] : [], s:['On the x-axis, y = 0. Find t first.', `${two(p, q, 't')} = 0, so t = ${N(p)} or t = ${N(q)}`, `x = ${lin(b, a, 't')} gives x = ${N(X0(p))} or x = ${N(X0(q))}`]};
    const s = R.i(1, 5), c = R.nz(-6, 6), Y = t => c * t + 2; return {q:`A curve has parametric equations x = t² − ${s * s}, y = ${lin(c, 2, 't')}. Find the y-coordinates of the points where it crosses the y-axis.`, a:L([N(Y(s)), N(Y(-s))], 'y ='), t:[[L([N(Y(s))]), `t can be −${s} as well.`]], s:['On the y-axis, x = 0. Find t first.', `t² = ${s * s}, so t = ±${s}`, `y = ${lin(c, 2, 't')} gives y = ${N(Y(s))} or y = ${N(Y(-s))}`]};
  }},
],

'ma-further-differentiation':[
  {id:'df-chain', n:'Chain rule', g(R) {
    const a = R.nz(-5, 6), b = R.nz(-7, 7), n = R.i(3, 6), k = R.i(0, 4), m = Math.abs(a) < 2 ? 3 : a;
    const [y, d, bad, u, how] = [
      [`(${nice(m, b)})${up(n)}`, `${N(n * m)}(${nice(m, b)})${up(n - 1)}`, `${n}(${nice(m, b)})${up(n - 1)}`, nice(m, b), `Bring down the ${n}, take 1 off the power, then multiply by the ${N(m)} from inside.`],
      [`e^(${nice(m, b)})`, times(m, `e^(${nice(m, b)})`), `e^(${nice(m, b)})`, nice(m, b), 'e to a power stays the same, multiplied by the derivative of the power.'],
      [`ln(x²${plus(Math.abs(b))})`, `2x/(x²${plus(Math.abs(b))})`, `1/(x²${plus(Math.abs(b))})`, `x²${plus(Math.abs(b))}`, 'ln of something gives 1 over it, multiplied by its derivative.'],
      [`${times(Math.abs(b), `sin ${Math.abs(m)}x`)}`, `${N(Math.abs(b * m))}cos ${Math.abs(m)}x`, times(Math.abs(b), `cos ${Math.abs(m)}x`), `${Math.abs(m)}x`, 'sin becomes cos, multiplied by the derivative of what’s inside.'],
      [`${times(Math.abs(b), `cos ${Math.abs(m)}x`)}`, `−${N(Math.abs(b * m))}sin ${Math.abs(m)}x`, `${N(Math.abs(b * m))}sin ${Math.abs(m)}x`, `${Math.abs(m)}x`, 'cos becomes −sin, multiplied by the derivative of what’s inside.'],
    ][k];
    return {q:`y = ${y}. Find dy/dx.`, a:E(d, 'dy/dx ='), t:[[bad, k === 4 ? 'Check the sign: cos differentiates to −sin.' : `Don’t forget to multiply by the derivative of ${u}.`]], s:['Differentiate the outside, then multiply by the derivative of the inside.', how, `dy/dx = ${d}`]};
  }},
  {id:'df-product', n:'Product rule', g(R) {
    const n = R.i(1, 4), a = R.i(2, 5), k = R.i(0, 3), xn = pw('x', n), dx = times(n, pw('x', n - 1)) || '1', D1 = n === 1 ? '1' : dx;
    const [v, dv] = [[`e^(${a}x)`, `${a}e^(${a}x)`], [`sin ${a}x`, `${a}cos ${a}x`], [`cos ${a}x`, `−${a}sin ${a}x`], ['ln x', '1/x']][k];
    const one = n === 1 ? v : `${dx}${/^[a-z]/.test(v) && k ? ' ' : ''}${v}`, two = k === 3 ? (n === 1 ? '1' : pw('x', n - 1)) : `${a}${xn}${k ? ' ' : ''}${v.replace('sin', '§').replace('cos', 'sin').replace('§', 'cos')}`, ans = `${one} ${k === 2 ? '−' : '+'} ${two}`;
    return {q:`y = ${xn}${k ? ' ' : ''}${v}. Find dy/dx.`, a:E(ans, 'dy/dx ='), t:[[k === 3 ? (n === 1 ? '1/x' : `${dx}/x`) : `${n === 1 ? '' : dx}${n === 1 ? '' : ' × '}${dv.startsWith('−') ? `(${dv})` : dv}`, 'You can’t just multiply the two derivatives. Use the product rule.']], s:['Product rule: (first × derivative of second) + (second × derivative of first).', `u = ${xn}, so du/dx = ${D1}`, `v = ${v}, so dv/dx = ${dv}`, `dy/dx = ${ans}`]};
  }},
  {id:'df-quotient', n:'Quotient rule', g(R) {
    const k = R.i(0, 2), {a, b, c, d} = R.till(() => ({a:R.i(1, 6), b:R.nz(-7, 7), c:R.i(1, 4), d:R.nz(-7, 7)}), o => o.a * o.d !== o.b * o.c), D = a * d - b * c;
    if (k === 0) return {q:`y = (${lin(a, b)})/(${lin(c, d)}). Find dy/dx.`, a:E(`${N(D)}/(${lin(c, d)})²`, 'dy/dx ='), t:[[`${N(-D)}/(${lin(c, d)})²`, 'The top is the wrong way round: it’s v du/dx − u dv/dx.']], s:['Quotient rule: (v du/dx − u dv/dx)/v².', `u = ${lin(a, b)} and v = ${lin(c, d)}`, `Top: ${a}(${lin(c, d)}) − ${c === 1 ? '' : c}(${lin(a, b)}) = ${N(D)}`, `dy/dx = ${N(D)}/(${lin(c, d)})²`]};
    const m = R.i(2, 5); if (k === 1) return {q:`y = e^(${m}x)/x. Find dy/dx.`, a:E(`e^(${m}x)(${m}x − 1)/x²`, 'dy/dx ='), t:[[`e^(${m}x)(1 − ${m}x)/x²`, 'The top is the wrong way round: it’s v du/dx − u dv/dx.'], [`${m}e^(${m}x)`, 'You can’t just divide the two derivatives. Use the quotient rule.']], s:['Quotient rule: (v du/dx − u dv/dx)/v².', `u = e^(${m}x) and v = x`, `Top: ${m}xe^(${m}x) − e^(${m}x)`, `dy/dx = (${m}x − 1)e^(${m}x)/x²`]};
    return {q:`y = (ln x)/${pw('x', m)}. Find dy/dx.`, a:E(`(1 − ${m} ln x)/${pw('x', m + 1)}`, 'dy/dx ='), s:['Quotient rule: (v du/dx − u dv/dx)/v².', `u = ln x and v = ${pw('x', m)}`, `Top: ${pw('x', m)} × 1/x − ln x × ${times(m, pw('x', m - 1))} = ${pw('x', m - 1)}(1 − ${m} ln x)`, `dy/dx = (1 − ${m} ln x)/${pw('x', m + 1)}`]};
  }},
  {id:'df-implicit', n:'Implicit differentiation', g(R) {
    const {a, b, c, p, q} = R.till(() => ({a:R.i(1, 4), b:R.p([0, 1, 2, 3, -1, -2, -3]), c:R.p([1, 2, 3, -1]), p:R.nz(-4, 4), q:R.nz(-4, 4)}), o => o.b * o.p + 2 * o.c * o.q !== 0 && 2 * o.a * o.p + o.b * o.q !== 0 && o.a * o.p * o.p + o.b * o.p * o.q + o.c * o.q * o.q > 0), k = a * p * p + b * p * q + c * q * q, T = -(2 * a * p + b * q), B = b * p + 2 * c * q;
    return {q:`The curve ${times(a, 'x²')}${b ? plus(b, 'xy') : ''}${plus(c, 'y²')} = ${k} goes through (${N(p)}, ${N(q)}). Find its gradient there.`, a:X(fr(T, B)), t:[[X(fr(-T, B)), 'Check the signs when you rearrange for dy/dx.']], s:['Differentiate every term with respect to x. A y term gets a dy/dx as well.', `${times(2 * a, 'x')}${b ? `${plus(b, 'y')}${plus(b, 'x')} dy/dx` : ''}${plus(2 * c, 'y')} dy/dx = 0`, `At (${N(p)}, ${N(q)}): ${N(-T)}${plus(B)} dy/dx = 0`.replace(/([+−]) 1 dy/, '$1 dy'), `dy/dx = ${fr(T, B)}`]};
  }},
  {id:'df-rates', n:'Connected rates of change', g(R) {
    const k = R.i(0, 2), r = R.i(2, 12), c = R.i(2, 20) / 10;
    if (k === 0) { const v = 2 * Math.PI * r * c; return {q:`The radius of a circular oil patch grows at ${N(c)} m per minute. How fast is its area growing when the radius is ${r} m? Give your answer to 3 significant figures.`, a:V(v, '', 'm² per minute'), t:[[V(Math.PI * r * r * c), 'Differentiate πr² first: dA/dr = 2πr.']], s:['Link the rates: dA/dt = dA/dr × dr/dt.', `A = πr², so dA/dr = 2πr = ${2 * r}π`, `dA/dt = ${2 * r}π × ${N(c)} = ${sf(v)} m² per minute`]}; }
    const V0 = R.i(2, 30) * 5; if (k === 1) { const v = V0 / (4 * Math.PI * r * r); return {q:`Air goes into a round balloon at ${V0} cm³ per second. How fast is its radius growing when it’s ${r} cm? Give your answer to 3 significant figures.`, a:V(v, '', 'cm per second'), t:[[V(V0 * 4 * Math.PI * r * r), 'Check which way up it goes: dr/dt = dV/dt ÷ dV/dr.']], s:['Link the rates: dV/dt = dV/dr × dr/dt.', `V = (4/3)πr³, so dV/dr = 4πr² = ${4 * r * r}π`, `dr/dt = ${V0} ÷ (${4 * r * r}π) = ${sf(v)} cm per second`]}; }
    const v = 3 * r * r * c, S0 = 12 * r * c; return {q:`Each edge of a metal cube grows at ${N(c)} mm per hour as it’s heated. When its edges are ${r} mm long, how fast are its volume and its surface area growing?`, a:[X(N(v), 'Volume:', {u:'mm³ per hour'}), X(N(S0), 'Surface area:', {u:'mm² per hour'})], s:['Link the rates: dV/dt = dV/dx × dx/dt, and the same for the area.', `V = x³, so dV/dt = 3x² × ${N(c)} = ${N(v)} mm³ per hour`, `A = 6x², so dA/dt = 12x × ${N(c)} = ${N(S0)} mm² per hour`]};
  }},
  {id:'df-second', n:'Points of inflection', g(R) {
    const a = R.p([1, 1, 2, -1]), h = R.nz(-4, 4), b = -3 * a * h, c = R.nz(-9, 9), d = R.i(-9, 9), Q = [a, b, c, d], y = vals(Q, h);
    return {q:`Find the coordinates of the point of inflection of y = ${quad(Q)}.`, a:[X(N(h), '('), X(N(y), ',', {u:')'})], s:['At a point of inflection, d²y/dx² = 0 and changes sign.', `dy/dx = ${quad([3 * a, 2 * b, c])}`, `d²y/dx² = ${lin(6 * a, 2 * b)} = 0, so x = ${N(h)}`, `y = ${N(y)}`]};
  }},
],

'ma-further-integration':[
  {id:'if-reverse', n:'Reverse chain rule', g(R) {
    const a = R.i(2, 6), b = R.nz(-7, 7), k = R.i(0, 4), c = R.i(1, 6), n = R.i(2, 5), kx = lin(a, b);
    const [f, F, bad, why] = [
      [times(c, `e^(${kx})`), times(fr(c, a), `e^(${kx})`), times(c * a, `e^(${kx})`), `Divide by the ${a} from inside. Multiplying by it is what differentiating does.`],
      [times(c, `cos ${a}x`), times(fr(c, a), `sin ${a}x`), times(fr(-c, a), `sin ${a}x`), 'Check the sign: cos integrates to sin.'],
      [times(c, `sin ${a}x`), times(fr(-c, a), `cos ${a}x`), times(fr(c, a), `cos ${a}x`), 'Check the sign: sin integrates to −cos.'],
      [`${c}/(${kx})`, times(fr(c, a), `ln|${kx}|`), times(c, `ln|${kx}|`), `Divide by the ${a} in front of x as well.`],
      [`(${kx})${up(n)}`, `(${kx})${up(n + 1)}/${a * (n + 1)}`, `(${kx})${up(n + 1)}/${n + 1}`, `Divide by the ${a} in front of x as well.`],
    ][k];
    return {q:`Find ∫ ${f} dx.`, a:E(F, '', {c:true}), t:[[bad, why]], s:['Think what would differentiate to give this, then fix the number in front.', ['e to a power integrates to itself, divided by the number in front of x.', `sin ${a}x differentiates to ${a}cos ${a}x, so divide by ${a}.`, `cos ${a}x differentiates to −${a}sin ${a}x, so divide by −${a}.`, `ln|${kx}| differentiates to ${a}/(${kx}), so divide by ${a}.`, `(${kx})${up(n + 1)} differentiates to ${a * (n + 1)}(${kx})${up(n)}, so divide by ${a * (n + 1)}.`][k], `${F} + c`]};
  }},
  {id:'if-inside', n:'When the derivative is there too', g(R) {
    const k = R.i(0, 3), c = R.i(1, 9), n = R.i(2, 5), a = R.i(2, 5);
    const [f, F, d, dd] = [
      [`x(x² + ${c})${up(n)}`, `(x² + ${c})${up(n + 1)}/${2 * (n + 1)}`, `(x² + ${c})${up(n + 1)}`, `${2 * (n + 1)}x(x² + ${c})${up(n)}`],
      [`x/(x² + ${c})`, `(1/2)ln(x² + ${c})`, `ln(x² + ${c})`, `2x/(x² + ${c})`],
      [`${a}xe^(x²)`, times(fr(a, 2), 'e^(x²)'), 'e^(x²)', '2xe^(x²)'],
      [`cos x sin${up(n)} x`, `sin${up(n + 1)} x/${n + 1}`, `sin${up(n + 1)} x`, `${n + 1}sin${up(n)} x cos x`],
    ][k];
    return {q:`Find ∫ ${f} dx.`, a:E(F, '', {c:true}), s:['One part is (nearly) the derivative of what’s inside the other. Guess, differentiate, then fix the number.', `Try ${d}`, `It differentiates to ${dd}`, `So the answer is ${F} + c`]};
  }},
  {id:'if-parts', n:'By parts', g(R) {
    const a = R.i(2, 5), k = R.i(0, 3), n = R.i(1, 4);
    const [f, F, u, dv, v, mid] = [
      [`xe^(${a}x)`, `(x/${a})e^(${a}x) − (1/${a * a})e^(${a}x)`, 'x', `e^(${a}x)`, `(1/${a})e^(${a}x)`, `(x/${a})e^(${a}x) − ∫ (1/${a})e^(${a}x) dx`],
      [`x cos ${a}x`, `(x/${a})sin ${a}x + (1/${a * a})cos ${a}x`, 'x', `cos ${a}x`, `(1/${a})sin ${a}x`, `(x/${a})sin ${a}x − ∫ (1/${a})sin ${a}x dx`],
      [`x sin ${a}x`, `−(x/${a})cos ${a}x + (1/${a * a})sin ${a}x`, 'x', `sin ${a}x`, `−(1/${a})cos ${a}x`, `−(x/${a})cos ${a}x + ∫ (1/${a})cos ${a}x dx`],
      [`${pw('x', n)} ln x`, `(${pw('x', n + 1)}/${n + 1})ln x − ${pw('x', n + 1)}/${(n + 1) ** 2}`, 'ln x', pw('x', n), `${pw('x', n + 1)}/${n + 1}`, `(${pw('x', n + 1)}/${n + 1})ln x − ∫ ${pw('x', n)}/${n + 1} dx`],
    ][k];
    return {q:`Use integration by parts to find ∫ ${f} dx.`, a:E(F, '', {c:true}), s:[`∫ u dv/dx dx = uv − ∫ v du/dx dx. Let u = ${u}.`, `u = ${u}, so du/dx = ${u === 'x' ? '1' : '1/x'}`, `dv/dx = ${dv}, so v = ${v}`, `So it’s ${mid}`, `= ${F} + c`]};
  }},
  {id:'if-lnk', n:'Partial fractions, then integrate', g(R) {
    /* ∫ A/(x + a) + B/(x + b) from p to q = ln k */
    const {A, B, a, b, p, q} = R.till(() => { const p = R.i(0, 3); return {A:R.p([1, 1, 2, -1]), B:R.p([1, 1, -1, 2]), a:R.i(1, 5), b:R.i(1, 6), p, q:p + R.i(1, 4)}; }, o => o.a !== o.b && o.A + o.B !== 0 || o.A === -o.B && o.a !== o.b), Pw = (x, n) => n < 0 ? [x[1] ** -n, x[0] ** -n] : [x[0] ** n, x[1] ** n], u = Pw([q + a, p + a], A), v = Pw([q + b, p + b], B), k = [u[0] * v[0], u[1] * v[1]], T = [A + B, A * b + B * a], num = lin(...T); if (k[0] === k[1] || k[0] > 3000) return this.g(R);
    return {q:`Find ∫ (${num})/((x + ${a})(x + ${b})) dx from x = ${p} to x = ${q}, in the form ln k.`.replace(/∫ \((\d+)\)\//, '∫ $1/'), a:X(fr(...k), 'k ='), s:['Split it into partial fractions. Each one integrates to a log.', `${N(A)}/(x + ${a}) ${sgn(B)} ${Math.abs(B)}/(x + ${b})`, `[${times(A, `ln(x + ${a})`)}${plus(B, `ln(x + ${b})`)}] from ${p} to ${q}`, `= ${times(A, `ln ${br_(q + a, p + a)}`)}${plus(B, `ln ${br_(q + b, p + b)}`)} = ln ${br_(...k)}`]};
  }},
  {id:'if-def', n:'Definite and exact', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const a = R.i(2, 4); return {q:`Find the exact value of ∫₀¹ xe^(${a}x) dx.`, a:X(`(${a - 1 === 1 ? '' : a - 1}e${up(a)} + 1)/${a * a}`), s:['Integrate by parts, with u = x.', `[(x/${a})e^(${a}x) − (1/${a * a})e^(${a}x)]₀¹`, `At 1: e${up(a)}/${a} − e${up(a)}/${a * a}. At 0: −1/${a * a}`, `Take away: e${up(a)}/${a} − e${up(a)}/${a * a} + 1/${a * a} = (${a - 1 === 1 ? '' : a - 1}e${up(a)} + 1)/${a * a}`]}; }
    if (k === 1) { const f = R.p(['sin', 'cos']), [t, r, s] = R.p([['π/2', 'π/4', ''], ['π/4', 'π/8', '1/4'], ['π/3', 'π/6', '√3/8'], ['π/6', 'π/12', '√3/8'], ['π', 'π/2', '']]), sg = f === 'sin' ? '−' : '+'; return {q:`Find the exact value of the integral of ${f}² x from x = 0 to x = ${t}.`, a:X(s ? `${r} ${sg} ${s}` : r), t:s ? [[X(`${r} ${sg === '−' ? '+' : '−'} ${s}`), `Check the sign: ${f}² x = ½(1 ${sg} cos 2x).`]] : [], s:['Use a double angle formula to get rid of the square.', `${f}² x = ½(1 ${sg} cos 2x)`, `It integrates to ½x ${sg} ¼ sin 2x`, `From 0 to ${t} that’s ${s ? `${r} ${sg} ${s}` : r}`]}; }
    const c = R.p([1, 1, 4, 3, 2, 5]), {s, t} = R.till(() => { const s = R.i(1, 3); return {s, t:s + R.i(1, 2)}; }, o => o.s * o.s >= c && c !== o.s * o.s + 1 || o.s * o.s - c >= 0), A = s * s - c, B = t * t - c; if (A < 0) return this.g(R);
    const v = [2 * (t ** 3 - s ** 3) - 6 * c * (t - s), 3]; return {q:`Use the substitution u = x + ${c} to find ∫ x/√(x + ${c}) dx from x = ${A} to x = ${B}.`, a:X(fr(...v)), s:['Change everything into u: x = u − c, dx = du, and the limits as well.'.replace('u − c', `u − ${c}`), `When x = ${A}, u = ${s * s}. When x = ${B}, u = ${t * t}`, `∫ (u − ${c})/√u du = ∫ (u^(1/2) − ${times(c, 'u^(−1/2)')}) du`, `[(2/3)u^(3/2) − ${2 * c}u^(1/2)] from ${s * s} to ${t * t} = ${fr(...v)}`]};
  }},
],

'ma-differential-equations':[
  {id:'de-solve', n:'Separate the variables', g(R) {
    const k = R.i(0, 4), A = R.i(2, 9), a = R.i(2, 5);
    const [eq, y0, F, s, l] = [
      [`${a}y`, `y = ${A} when x = 0`, `${A}e^(${a}x)`, [`∫ (1/y) dy = ∫ ${a} dx`, `ln y = ${a}x + c, so y = Ae^(${a}x)`]],
      [`${times(a, 'xy')}`, `y = ${A} when x = 0`, `${A}e^(${times(fr(a, 2), 'x²')})`, [`∫ (1/y) dy = ∫ ${a}x dx`, `ln y = ${times(fr(a, 2), 'x²')} + c, so y = Ae^(${times(fr(a, 2), 'x²')})`]],
      ['y cos x', `y = ${A} when x = 0`, `${A}e^(sin x)`, ['∫ (1/y) dy = ∫ cos x dx', 'ln y = sin x + c, so y = Ae^(sin x)']],
      [`${a}y²`, `y = 1/${A} when x = 0`, `1/(${A} − ${a}x)`, [`∫ y⁻² dy = ∫ ${a} dx`, `−1/y = ${a}x + c, and x = 0 gives c = −${A}`]],
      [`${times(a, 'x')}/y`, `y = ${A} when x = 0`, `${a}x² + ${A * A}`, [`∫ y dy = ∫ ${a}x dx`, `½y² = ${times(fr(a, 2), 'x²')} + c, and x = 0 gives c = ${fr(A * A, 2)}`], 'y² ='],
    ][k];
    return {q:`dy/dx = ${eq}, and ${y0}. Find ${l ? 'y²' : 'y'} in terms of x.`, a:E(F, l || 'y ='), s:['Get the y terms on one side with dy and the x terms on the other with dx, then integrate.', ...s, `${l || 'y ='} ${F}`]};
  }},
  {id:'de-model', n:'Growth and decay', g(R) {
    const P0 = R.i(2, 40) * 50, r = R.i(12, 30) / 10, up_ = R.b(), t1 = R.i(2, 6), t2 = t1 + R.i(3, 9), P1 = Math.round(up_ ? P0 * r : P0 / r), k = r4(Math.log(P1 / P0) / t1), P2 = P0 * Math.exp(k * t2), K = Math.abs(k);
    return {q:`The number of ${up_ ? 'cells in a dish' : 'fish in a lake'}, N, ${up_ ? 'grows' : 'falls'} at a rate proportional to N, so dN/dt = ${up_ ? '' : '−'}kN. There are ${P0} at the start and ${P1} after ${t1} days. Find k, and the number after ${t2} days. Give both to 3 significant figures.`, a:[V(K, 'k ='), V(P2, `After ${t2} days:`)], s:[`The solution is N = ${P0}e^(${up_ ? '' : '−'}kt). Use the second fact to find k.`, `${P1} = ${P0}e^(${up_ ? '' : '−'}${t1}k), so k = ln(${up_ ? `${P1}/${P0}` : `${P0}/${P1}`}) ÷ ${t1} = ${sf(K, 4)}`, `N = ${P0}e^(${up_ ? '' : '−'}${sf(K, 4)} × ${t2}) = ${sf(P2)}`]};
  }},
  {id:'de-cool', n:'Cooling down', g(R) {
    const a = R.i(15, 22), T0 = R.i(75, 98), t1 = R.i(3, 9), T1 = R.i(50, 68), T2 = R.i(28, 42), k = r4(Math.log((T0 - a) / (T1 - a)) / t1), t = Math.log((T0 - a) / (T2 - a)) / k;
    return {q:`Tea at ${T0} °C is left in a room at ${a} °C. Its temperature T follows dT/dt = −k(T − ${a}). After ${t1} minutes it’s ${T1} °C. How long after the start does it reach ${T2} °C? Give your answer to 3 significant figures.`, a:V(t, '', 'min'), t:[[V(t - t1), `That’s from when it was ${T1} °C. Count from the start.`]], s:[`Separate and integrate: T = ${a} + Ae^(−kt).`, `At the start: A = ${T0} − ${a} = ${T0 - a}`, `At ${t1} minutes: ${T1 - a} = ${T0 - a}e^(−${t1}k), so k = ${sf(k, 4)}`, `${T2 - a} = ${T0 - a}e^(−${sf(k, 4)}t), so t = ln(${T0 - a}/${T2 - a}) ÷ ${sf(k, 4)} = ${sf(t)} min`]};
  }},
  {id:'de-form', n:'Write the equation from the words', g(R) {
    const a = R.i(15, 25), [q, ...o] = R.p([
      ['A population P grows at a rate proportional to its size.', 'dP/dt = kP', 'dP/dt = kt', 'P = kt', 'dP/dt = k'],
      ['Water drains from a tank. The depth h falls at a rate proportional to the square root of the depth.', 'dh/dt = −k√h', 'dh/dt = k√h', 'dh/dt = −k√t', 'dh/dt = −kh²'],
      [`An object at temperature T cools in a room at ${a} °C, at a rate proportional to the difference between them.`, `dT/dt = −k(T − ${a})`, `dT/dt = −kT`, `dT/dt = −k(t − ${a})`, `dT/dt = k(T − ${a})`],
      ['A circular stain has radius r. The radius grows at a rate inversely proportional to the radius.', 'dr/dt = k/r', 'dr/dt = kr', 'dr/dt = k/t', 'dr/dt = −kr'],
      ['A rumour spreads at a rate proportional to the product of x, the fraction who’ve heard it, and the fraction who haven’t.', 'dx/dt = kx(1 − x)', 'dx/dt = kx', 'dx/dt = k(1 − x)', 'dx/dt = kt(1 − t)'],
      ['A car’s velocity v falls at a rate proportional to the square of its velocity.', 'dv/dt = −kv²', 'dv/dt = kv²', 'dv/dt = −kt²', 'dv/dt = −k√v'],
      ['The mass m of a radioactive sample decays at a rate proportional to the mass left.', 'dm/dt = −km', 'dm/dt = −kt', 'dm/dt = km', 'm = −kt'],
    ]);
    return {q:`${q}\nWhich equation says this? (k is a positive constant.)`, a:P(R, o), s:['A rate means d-something/dt. If it’s falling, it needs a minus sign.', o[0]]};
  }},
],

'ma-numerical-methods':[
  {id:'nu-iter', n:'Iteration', g(R) {
    const {k, a, b, x1, txt, f} = R.till(() => { const k = R.i(0, 2), a = R.i(2, 6), b = R.i(1, 9), x1 = R.i(1, 3), [txt, f] = [[`√(${a}xₙ + ${b})`, x => Math.sqrt(a * x + b)], [`∛(${a}xₙ + ${b})`, x => Math.cbrt(a * x + b)], [`${b + 1}/(xₙ + ${a})`, x => (b + 1) / (x + a)]][k]; return {k, a, b, x1, txt, f}; }, o => Math.abs(o.f(o.x1) - o.x1) > .05), x2 = f(x1), x3 = f(x2), x4 = f(x3);
    return {q:`x_(n+1) = ${txt} and x₁ = ${x1}. Find x₂ and x₃, to 4 decimal places.`, a:[V(x2, 'x₂ =', '', {dp:4}), V(x3, 'x₃ =', '', {dp:4})], t:[[[x3, x4], 'Those are x₃ and x₄. x₁ is the one you’re given.']], s:['Put x₁ in to get x₂, then put x₂ in to get x₃. Use the ANS button, and don’t round until the end.', `x₂ = ${txt.replace('xₙ', k === 2 ? String(x1) : ` × ${x1}`)} = ${dp(x2, 4)}`, `x₃ = ${dp(x3, 4)}`]};
  }},
  {id:'nu-newton', n:'Newton–Raphson', g(R) {
    const {a, b, x} = R.till(() => ({a:R.nz(-7, 5), b:R.nz(-12, 12), x:R.i(1, 4)}), o => { const d = 3 * o.x ** 2 + o.a, f = o.x ** 3 + o.a * o.x + o.b; return d > 2 && f && Math.abs(f / d) < 1.5; }), f = x ** 3 + a * x + b, d = 3 * x * x + a, v = x - f / d;
    return {q:`f(x) = ${quad([1, 0, a, b])}. Use the Newton–Raphson method once, starting from x₀ = ${x}, to find x₁. Give your answer to 4 significant figures.`, a:V(v, 'x₁ =', '', {sf:4}), t:[[V(x + f / d, '', '', {sf:4}), 'It’s x₀ minus f(x₀)/f′(x₀).']], s:['x₁ = x₀ − f(x₀)/f′(x₀).', `f(${x}) = ${N(f)}`, `f′(x) = ${quad([3, 0, a])}, so f′(${x}) = ${N(d)}`, `x₁ = ${x} − ${f < 0 ? `(${N(f)})` : f}/${d} = ${sf(v, 4)}`]};
  }},
  {id:'nu-sign', n:'Find where a root is', g(R) {
    const n = R.i(1, 4), a = R.i(1, 6), f0 = x => x ** 3 + a * x, b = R.i(f0(n) + 1, f0(n + 1) - 1), f = x => f0(x) - b;
    return {q:`f(x) = ${quad([1, 0, a, -b])}. The equation f(x) = 0 has one root. Which two consecutive whole numbers is it between?`, a:[X(N(n), 'Between'), X(N(n + 1), 'and')], s:['Work out f for a few whole numbers and look for a change of sign.', `f(${n}) = ${N(f(n))}, which is negative`, `f(${n + 1}) = ${N(f(n + 1))}, which is positive`, `f is continuous and changes sign, so there’s a root between ${n} and ${n + 1}.`]};
  }},
  {id:'nu-trap', n:'Trapezium rule', g(R) {
    const [t, f, over] = R.p([['√(x² + 1)', x => Math.sqrt(x * x + 1), true], ['ln x', x => Math.log(x), false], ['√x', x => Math.sqrt(x), false], ['√(2x + 3)', x => Math.sqrt(2 * x + 3), false], ['ln(x + 2)', x => Math.log(x + 2), false], ['1/x', x => 1 / x, true], ['e^(x²/10)', x => Math.exp(x * x / 10), true], ['2ˣ', x => 2 ** x, true]]), h = R.p([.5, .5, 1, .25]), n = 4, p = R.i(1, 3), q = p + n * h, Y = Array.from({length:n + 1}, (_, i) => f(p + i * h)), v = h / 2 * (Y[0] + Y[n] + 2 * (Y[1] + Y[2] + Y[3]));
    return {q:`Use the trapezium rule with 4 strips to estimate the area under y = ${t} from x = ${p} to x = ${N(q)}, to 3 significant figures. Is your answer too big or too small?`, a:[V(v), C(['Too big', 'Too small'], over ? 0 : 1)], t:[[[h * sum(Y), null], 'The two end values are only counted once, and the ones in the middle twice.']], s:['Area ≈ ½h[first + last + 2(the rest)].', `h = ${N(h)}. The y values are ${Y.map(y => sf(y, 5)).join(', ')}`, `½ × ${N(h)} × [${sf(Y[0], 5)} + ${sf(Y[n], 5)} + 2(${[1, 2, 3].map(i => sf(Y[i], 5)).join(' + ')})] = ${sf(v)}`, over ? 'The curve bends upwards (it’s convex), so the tops of the trapezia are above it: too big.' : 'The curve bends downwards (it’s concave), so the tops of the trapezia are below it: too small.']};
  }},
],

'ma-vectors-in-3d':[
  {id:'vt-size', n:'Size and distance in 3D', g(R) {
    const [a, b, c] = [R.nz(-7, 7), R.nz(-7, 7), R.nz(-7, 7)], n = a * a + b * b + c * c;
    if (R.b()) return {q:`Find the exact size of ${ij(a, b, c)}.`, a:X(rt(1, n)), s:['It’s Pythagoras with three numbers.', `√(${a * a} + ${b * b} + ${c * c}) = √${n}${rt(1, n) !== '√' + n ? ` = ${rt(1, n)}` : ''}`]};
    const [p, q, r] = [R.i(-5, 5), R.i(-5, 5), R.i(-5, 5)]; return {q:`A is (${N(p)}, ${N(q)}, ${N(r)}) and B is (${N(p + a)}, ${N(q + b)}, ${N(r + c)}). Find the exact distance AB.`, a:X(rt(1, n), 'AB ='), s:['Find the vector from A to B, then its size.', `From A to B: ${ij(a, b, c)}`, `AB = √(${a * a} + ${b * b} + ${c * c}) = ${rt(1, n)}`]};
  }},
  {id:'vt-unit', n:'Unit vectors in 3D', g(R) {
    const [p, q, r, h] = R.p([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 10, 11, 15], [3, 4, 12, 13]]), [a, b, c] = R.sh([p, q, r]).map(v => v * R.s());
    return {q:`Find the unit vector in the direction of ${ij(a, b, c)}.`, a:[X(fr(a, h), '', {u:'i +'}), X(fr(b, h), '', {u:'j +'}), X(fr(c, h), '', {u:'k'})], t:[[[a, b, c], 'A unit vector has size 1. Divide by the size.']], s:['Divide the vector by its size.', `Size = √(${a * a} + ${b * b} + ${c * c}) = ${h}`, `(1/${h})(${ij(a, b, c)})`]};
  }},
  {id:'vt-axis', n:'Angle with an axis', g(R) {
    const v = [R.nz(-8, 8), R.nz(-8, 8), R.nz(-8, 8)], i = R.i(0, 2), n = Math.hypot(...v), t = deg(Math.acos(v[i] / n));
    return {q:`Find the angle that ${ij(...v)} makes with the positive ${'xyz'[i]}-axis, to 1 decimal place.`, a:V(t, '', '°', {dp:1}), t:v[i] < 0 ? [[V(180 - t, '', '', {dp:1}), `The ${'ijk'[i]} part is negative, so the angle is more than 90°.`]] : [], s:[`cos θ = (the ${'ijk'[i]} part) ÷ (the size of the vector).`, `Size = √${v.reduce((a, b) => a + b * b, 0)}`, `cos θ = ${N(v[i])}/√${v.reduce((a, b) => a + b * b, 0)}, so θ = ${dp(t, 1)}°`]};
  }},
  {id:'vt-find', n:'Find a missing coordinate', g(R) {
    const [a, b, c, h] = R.p([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 6, 2, 7], [2, 2, 1, 3]]), [p, q, r] = [R.i(-4, 5), R.i(-4, 5), R.i(-4, 5)];
    return {q:`A is (${N(p)}, ${N(q)}, ${N(r)}) and B is (${N(p + a)}, ${N(q + b)}, k). AB = ${h}. Find the possible values of k.`, a:L([N(r + c), N(r - c)], 'k ='), s:['Use Pythagoras in three dimensions.', `${a}² + ${b}² + (k${r ? plus(-r) : ''})² = ${h}²`, `(k${r ? plus(-r) : ''})² = ${h * h - a * a - b * b}, so k${r ? plus(-r) : ''} = ±${c}`, `k = ${N(r + c)} or k = ${N(r - c)}`]};
  }},
  {id:'vt-para', n:'Parallelograms', g(R) {
    const A = [R.i(-5, 6), R.i(-5, 6), R.i(-5, 6)], u = [R.nz(-5, 5), R.nz(-5, 5), R.nz(-5, 5)], v = [R.nz(-5, 5), R.nz(-5, 5), R.nz(-5, 5)], B = A.map((x, i) => x + u[i]), D = A.map((x, i) => x + v[i]), Q = B.map((x, i) => x + v[i]), w = p => `(${p.map(x => N(x)).join(', ')})`; if (u[0] * v[1] === u[1] * v[0]) return this.g(R);
    return {q:`ABCD is a parallelogram. A is ${w(A)}, B is ${w(B)} and C is ${w(Q)}. Find the coordinates of D.`, a:[X(N(D[0]), '('), X(N(D[1]), ','), X(N(D[2]), ',', {u:')'})], t:[[Q.map((x, i) => x + u[i]), 'Go round in order: A to B is the same as D to C.']], s:['Opposite sides are the same vector, so A to D is the same as B to C.', `B to C: ${ij(...v)}`, `D = A + that = ${w(D)}`]};
  }},
],

/* ================= Year 2: Statistics ================= */
'ma-conditional-probability':[
  {id:'cp-given', n:'P(A given B)', g(R) {
    const {i, a, b} = R.till(() => ({i:R.i(1, 6), a:R.i(1, 9), b:R.i(1, 9)}), o => o.i + o.a + o.b < 20 && o.a !== o.b), f = v => N(v / 20), A = i + a, B = i + b, U = i + a + b, k = R.b();
    if (k) return {q:`P(A) = ${f(A)}, P(B) = ${f(B)} and P(A ∪ B) = ${f(U)}. Find P(A | B).`, a:X(fr(i, B)), t:[[X(fr(i, A)), 'That’s P(B | A). “Given B” means you divide by P(B).'], [X(f(i)), 'That’s P(A ∩ B). Now divide by P(B).']], s:['P(A | B) = P(A ∩ B)/P(B), so find P(A ∩ B) first.', `P(A ∩ B) = ${f(A)} + ${f(B)} − ${f(U)} = ${f(i)}`, `P(A | B) = ${f(i)}/${f(B)} = ${fr(i, B)}`]};
    return {q:`P(A) = ${f(A)}, P(B) = ${f(B)} and P(A | B) = ${fr(i, B)}. Find P(A ∪ B).`, a:X(f(U)), s:['Find P(A ∩ B) first: P(A | B) × P(B).', `P(A ∩ B) = ${fr(i, B)} × ${f(B)} = ${f(i)}`, `P(A ∪ B) = ${f(A)} + ${f(B)} − ${f(i)} = ${f(U)}`]};
  }},
  {id:'cp-table', n:'From a two-way table', g(R) {
    const [a, b, c, d] = [R.i(4, 30), R.i(4, 30), R.i(4, 30), R.i(4, 30)], [r1, r2, c1, c2] = R.p([['Year 12', 'Year 13', 'Drives', 'Doesn’t'], ['Phone', 'Laptop', 'Under 18', '18 and over'], ['Bus', 'Walks', 'Late', 'On time']]), flip = R.b(), say = {Drives:['is in Year 12', 'drives'], 'Under 18':['uses a phone', 'is under 18'], Late:['takes the bus', 'was late']}[c1], v = flip ? [a, a + c] : [a, a + b], w = flip ? [a, a + b] : [a, a + c];
    return {q:`One person is picked at random. Given that they ${flip ? say[1].replace(/^is/, 'are').replace(/^was/, 'were').replace(/s$/, '') : say[0].replace(/^is/, 'are').replace(/s (a|the) /, ' $1 ')}, find the probability that the person ${flip ? say[0] : say[1]}.`, tb:[['', c1, c2], [r1, N(a), N(b)], [r2, N(c), N(d)]], a:X(fr(...v)), t:[[X(fr(a, a + b + c + d)), '“Given that” means you only look at part of the table, so divide by that total.'], ...(v[1] !== w[1] ? [[X(fr(...w)), 'That’s the other way round. Divide by the total for what you’re told.']] : [])], s:['You already know one thing about them, so only look at that row or column.', `That ${flip ? 'column' : 'row'} adds up to ${v[1]}, and ${a} of those fit.`, `${a}/${v[1]}${gcd(a, v[1]) > 1 ? ` = ${fr(...v)}` : ''}`]};
  }},
  {id:'cp-bayes', n:'Working back up a tree', g(R) {
    const p = R.i(1, 12) / 100, s = R.i(85, 99) / 100, f = R.i(2, 12) / 100, T = p * s + (1 - p) * f, v = p * s / T;
    if (R.b()) return {q:`${N(p * 100)}% of people have an illness. A test is positive for ${N(s * 100)}% of people who have it, and for ${N(f * 100)}% of people who don’t. Someone tests positive. Find the probability that they have the illness, to 3 significant figures.`, a:V(v), t:[[V(s), 'That’s the chance of testing positive if they’re ill. You want it the other way round.'], [V(p * s), 'That’s the chance of being ill and testing positive. Now divide by the chance of testing positive.']], s:['Draw a tree. You want P(ill | positive) = P(ill and positive)/P(positive).', `P(ill and positive) = ${N(p)} × ${N(s)} = ${N(p * s)}`, `P(positive) = ${N(p * s)} + ${N(1 - p)} × ${N(f)} = ${N(T)}`, `${N(p * s)}/${N(T)} = ${sf(v)}`]};
    const a = R.i(3, 7) / 10, x = R.i(1, 6) / 100, y = R.till(() => R.i(1, 9) / 100, k => k !== x), T2 = a * x + (1 - a) * y, w = a * x / T2; return {q:`Machine A makes ${N(a * 100)}% of a factory’s parts and machine B makes the rest. ${N(x * 100)}% of A’s parts are faulty, and ${N(y * 100)}% of B’s. A part is faulty. Find the probability that it came from A, to 3 significant figures.`, a:V(w), t:[[V(a * x), 'That’s the chance of coming from A and being faulty. Now divide by the chance of being faulty.']], s:['Draw a tree. You want P(A | faulty) = P(A and faulty)/P(faulty).', `P(A and faulty) = ${N(a)} × ${N(x)} = ${N(a * x)}`, `P(faulty) = ${N(a * x)} + ${N(1 - a)} × ${N(y)} = ${N(T2)}`, `${N(a * x)}/${N(T2)} = ${sf(w)}`]};
  }},
  {id:'cp-indep', n:'Are they independent?', g(R) {
    const a = R.i(2, 8) / 10, b = R.till(() => R.i(2, 8) / 10, v => v !== a), ind = R.b(), pr = +(a * b).toFixed(4), x = ind ? pr : +(pr + R.p([-.04, -.03, .02, .03, .05])).toFixed(4); if (x <= 0 || x > Math.min(a, b) || a + b - x > 1) return this.g(R);
    return {q:`P(A) = ${N(a)}, P(B) = ${N(b)} and P(A ∩ B) = ${N(x)}. Find P(A) × P(B), and say if A and B are independent.`, a:[X(N(pr), 'P(A) × P(B) ='), C(['Yes', 'No'], ind ? 0 : 1, 'Independent?')], s:['If they’re independent, P(A ∩ B) is the same as P(A) × P(B).', `P(A) × P(B) = ${N(a)} × ${N(b)} = ${N(pr)}`, ind ? `That’s the same as P(A ∩ B), so they’re independent.` : `P(A ∩ B) is ${N(x)}, which is different, so they’re not independent.`]};
  }},
],

'ma-normal-distribution':[
  {id:'no-prob', n:'Find a probability', g(R) {
    const m = R.i(20, 90), s = R.p([2, 3, 4, 5, 6, 8, 10]), z = R.p([-1, 1]) * R.i(3, 22) / 10, x = +(m + z * s).toFixed(1), hi = R.b(), v = hi ? 1 - phi((x - m) / s) : phi((x - m) / s);
    return {q:`X ~ N(${m}, ${s}²). Find P(X ${hi ? '>' : '<'} ${N(x)}), to 3 significant figures.`, a:V(v), t:[[V(1 - v), 'That’s the other side. Sketch the curve and shade the bit you want.'], [V(hi ? 1 - phi((x - m) / (s * s)) : phi((x - m) / (s * s))), `The standard deviation is ${s}, not ${s * s}.`]], s:['Use your calculator’s normal CD. A quick sketch shows if it should be more or less than a half.', `z = (${N(x)} − ${m})/${s} = ${sf((x - m) / s)}`, `P(X ${hi ? '>' : '<'} ${N(x)}) = ${sf(v)}`]};
  }},
  {id:'no-between', n:'Between two values', g(R) {
    const m = R.i(20, 90), s = R.p([2, 4, 5, 6, 8, 10]), a = +(m - R.i(3, 20) / 10 * s).toFixed(1), b = +(m + R.i(3, 20) / 10 * s).toFixed(1), pb = rd(phi((b - m) / s), 4), pa = rd(phi((a - m) / s), 4), v = rd(pb - pa, 4), n = R.i(5, 40) * 10;
    if (R.b()) return {q:`X ~ N(${m}, ${s}²). Find P(${N(a)} < X < ${N(b)}), to 3 significant figures.`, a:V(v), t:[[V(1 - v), 'That’s outside those values. You want the middle.']], s:['Use normal CD with both values, or take one probability from the other.', `P(X < ${N(b)}) = ${dp(pb, 4)} and P(X < ${N(a)}) = ${dp(pa, 4)}`, `Difference = ${dp(pb, 4)} − ${dp(pa, 4)} = ${sf(v)}`]};
    return {q:`The masses of ${n} apples are normally distributed with mean ${m + 60} g and standard deviation ${s} g. About how many have a mass between ${N(a + 60)} g and ${N(b + 60)} g? Give your answer to the nearest whole number.`, a:V(n * v, '', '', {dp:0}), s:['Find the probability for one apple, then multiply by how many there are.', `P(${N(a + 60)} < X < ${N(b + 60)}) = ${dp(v, 4)}`, `${n} × ${dp(v, 4)} = ${dp(n * v, 1)}, so about ${dp(n * v, 0)}`]};
  }},
  {id:'no-inverse', n:'Work back to a value', g(R) {
    const m = R.i(20, 90), s = R.p([2, 3, 4, 5, 6, 8, 10]), p = R.p([.01, .02, .05, .1, .15, .2, .25, .3, .7, .75, .8, .9, .95, .99]), hi = R.b(), x = m + s * inv(hi ? 1 - p : p);
    return {q:`X ~ N(${m}, ${s}²). Find the value of a for which P(X ${hi ? '>' : '<'} a) = ${N(p)}, to 3 significant figures.`, a:V(x, 'a ='), t:[[V(2 * m - x), 'That’s the other side of the mean. Check which way the inequality goes.']], s:[hi ? `Your calculator works with the area to the left, which is 1 − ${N(p)} = ${N(1 - p)}.` : 'Use your calculator’s inverse normal, with the area to the left.', `z = ${dp(inv(hi ? 1 - p : p), 4)}`, `a = ${m} ${sgn(inv(hi ? 1 - p : p))} ${dp(Math.abs(inv(hi ? 1 - p : p)), 4)} × ${s} = ${sf(x)}`]};
  }},
  {id:'no-find', n:'Find the mean or standard deviation', g(R) {
    const m = R.i(20, 90), s = R.d(2, 9), p = R.p([.02, .05, .1, .15, .2, .25]), hi = R.b(), z = inv(hi ? 1 - p : p), x = +(m + z * s).toFixed(1), z4 = rd(z, 4), S1 = (x - m) / z4, M1 = x - z4 * s;
    if (R.b()) return {q:`X ~ N(${m}, σ²) and P(X ${hi ? '>' : '<'} ${N(x)}) = ${N(p)}. Find σ, to 3 significant figures.`, a:V(S1, 'σ ='), s:['Turn the probability into a z value, then use z = (x − μ)/σ.', `z = ${dp(z, 4)}`, `${dp(z, 4)} = (${N(x)} − ${m})/σ`, `σ = ${N(x - m)} ÷ ${z < 0 ? `(${dp(z, 4)})` : dp(z, 4)} = ${sf(S1)}`]};
    return {q:`X ~ N(μ, ${N(s)}²) and P(X ${hi ? '>' : '<'} ${N(x)}) = ${N(p)}. Find μ, to 3 significant figures.`, a:V(M1, 'μ ='), t:[[V(x + z * s), 'Check the sign: is the mean above or below that value?']], s:['Turn the probability into a z value, then use z = (x − μ)/σ.', `z = ${dp(z, 4)}`, `${dp(z, 4)} = (${N(x)} − μ)/${N(s)}`, `μ = ${N(x)} ${z < 0 ? '+' : '−'} ${dp(Math.abs(z), 4)} × ${N(s)} = ${sf(M1)}`]};
  }},
  {id:'no-approx', n:'Instead of the binomial', g(R) {
    const n = R.i(8, 30) * 10, p = R.i(6, 14) / 20, m = n * p, v = m * (1 - p), s = Math.sqrt(v), hi = R.b(), r = Math.round(m + R.p([-1, 1]) * R.i(4, 16) / 10 * s), b = hi ? r - .5 : r + .5, P0 = hi ? 1 - phi((b - m) / s) : phi((b - m) / s);
    return {q:`X ~ B(${n}, ${N(p)}). Use a normal approximation, with a continuity correction, to estimate P(X ${hi ? '≥' : '≤'} ${r}), to 3 significant figures.`, a:V(P0), t:[[V(hi ? 1 - phi((r - m) / s) : phi((r - m) / s)), `Use the continuity correction: P(X ${hi ? '≥' : '≤'} ${r}) becomes P(Y ${hi ? '>' : '<'} ${N(b)}).`]], s:['Match the mean np and the variance np(1 − p), then go half a unit further so the end value is included.', `Mean = ${N(m)}, variance = ${N(v)}`, `P(X ${hi ? '≥' : '≤'} ${r}) ≈ P(Y ${hi ? '>' : '<'} ${N(b)})`, `= ${sf(P0)}`]};
  }},
],

'ma-further-hypothesis-testing':[
  {id:'fh-mean', n:'Test a mean', g(R) {
    const m = R.i(20, 90), s = R.i(2, 12), n = R.p([16, 20, 25, 30, 36, 40, 50, 64]), hi = R.b(), L0 = R.p([.05, .05, .01, .1]), {x, p} = R.till(() => { const x = +(m + (hi ? 1 : -1) * R.i(8, 30) / 10 * s / Math.sqrt(n)).toFixed(1), z = (x - m) * Math.sqrt(n) / s; return {x, p:hi ? 1 - phi(z) : phi(z)}; }, o => Math.abs(o.p - L0) > L0 * .12 && o.p > .0005 && o.x !== m), rej = p < L0, c = hi ? '>' : '<';
    return {q:`X is normally distributed with standard deviation ${s}. A sample of ${n} values has mean ${N(x)}. Test H₀: μ = ${m} against H₁: μ ${c} ${m} at the ${N(L0 * 100)}% level. Find the probability of a sample mean ${hi ? 'at least this big' : 'this small or smaller'}, to 3 significant figures, and the conclusion.`, a:[V(p, 'Probability ='), C(['Reject H₀', 'Don’t reject H₀'], rej ? 0 : 1)], t:[[[hi ? 1 - phi((x - m) / s) : phi((x - m) / s), null], `A sample mean varies less than one value does: divide the standard deviation by √${n}.`]], s:['If H₀ is true, the sample mean is normal with mean μ and standard deviation σ/√n.', `σ/√n = ${s}/√${n} = ${sf(s / Math.sqrt(n), 4)}`, `Probability = ${sf(p)}, which is ${rej ? 'less' : 'more'} than ${N(L0)}`, rej ? `Reject H₀: there’s evidence that the mean is ${hi ? 'more' : 'less'} than ${m}.` : `Don’t reject H₀: there isn’t enough evidence that the mean is ${hi ? 'more' : 'less'} than ${m}.`]};
  }},
  {id:'fh-critical', n:'Critical region for a mean', g(R) {
    const m = R.i(20, 90), s = R.i(2, 12), n = R.p([16, 20, 25, 30, 36, 40, 50, 64]), hi = R.b(), L0 = R.p([.05, .05, .01, .1]), z = inv(1 - L0), v = m + (hi ? 1 : -1) * z * s / Math.sqrt(n);
    return {q:`X ~ N(μ, ${s}²). A sample of ${n} values is used to test H₀: μ = ${m} against H₁: μ ${hi ? '>' : '<'} ${m} at the ${N(L0 * 100)}% level. The critical region is “sample mean ${hi ? 'more' : 'less'} than c”. Find c, to 3 significant figures.`, a:V(v, 'c ='), t:[[V(m + (hi ? 1 : -1) * z * s), `A sample mean varies less than one value does: divide the standard deviation by √${n}.`], [V(2 * m - v), 'Check which side of the mean it should be.']], s:[`Find the z value that cuts off ${N(L0 * 100)}% at the ${hi ? 'top' : 'bottom'}, then turn it back into a mean.`, `z = ${hi ? '' : '−'}${dp(z, 4)}`, `c = ${m} ${hi ? '+' : '−'} ${dp(z, 4)} × ${s}/√${n} = ${sf(v)}`]};
  }},
  {id:'fh-pmcc', n:'Test a correlation', g(R) {
    const T = {8:[.6215, .7067], 10:[.5494, .6319], 12:[.4973, .5760], 15:[.4409, .5140], 20:[.3783, .4438], 25:[.3365, .3961], 30:[.3061, .3610]}, n = +R.p(Object.keys(T)), two = R.b(), c = T[n][two ? 1 : 0], neg = R.b(), rej = R.b(), r = (neg ? -1 : 1) * +(c + (rej ? 1 : -1) * R.i(3, 15) / 100).toFixed(3); if (Math.abs(r) >= .99) return this.g(R);
    return {q:`A sample of ${n} pairs of values has r = ${N(r)}. ${two ? 'Test at the 5% level, two-tailed, if there’s any correlation in the population.' : `Test at the 5% level if there’s ${neg ? 'negative' : 'positive'} correlation in the population.`} The critical value is ±${N(c)}. What is H₁, and what’s the conclusion?`, a:[P(R, two ? ['ρ ≠ 0', 'ρ > 0', 'ρ < 0'] : neg ? ['ρ < 0', 'ρ > 0', 'ρ ≠ 0'] : ['ρ > 0', 'ρ < 0', 'ρ ≠ 0'], 'H₁:'), C(['Reject H₀', 'Don’t reject H₀'], rej ? 0 : 1)], s:['H₀ is always ρ = 0. H₁ says what you’re looking for. Then see if r is further from 0 than the critical value.', `H₁: ρ ${two ? '≠' : neg ? '<' : '>'} 0`, `${N(Math.abs(r))} is ${rej ? 'more' : 'less'} than ${N(c)}, so ${rej ? 'reject H₀' : 'don’t reject H₀'}`, rej ? `There’s evidence of ${two ? 'correlation' : neg ? 'negative correlation' : 'positive correlation'}.` : `There isn’t enough evidence of ${two ? 'correlation' : neg ? 'negative correlation' : 'positive correlation'}.`]};
  }},
],

/* ================= Year 2: Mechanics ================= */
'ma-moments':[
  {id:'mo-seesaw', n:'Balancing', g(R) {
    const {a, x, b, y} = R.till(() => { const a = R.i(20, 60), x = R.i(8, 25) / 10, b = R.i(20, 70); return {a, x, b, y:a * x / b}; }, o => Math.abs(o.y * 100 - Math.round(o.y * 100)) < 1e-9 && o.y < 3 && o.a !== o.b);
    return {q:`A child of mass ${a} kg sits ${N(x)} m from the middle of a uniform seesaw that pivots at its middle. How far from the middle, on the other side, should a child of mass ${b} kg sit to balance it?`, a:X(N(y), '', {u:'m'}), s:['Balanced means the moments each way are equal. The seesaw’s own weight acts at the pivot, so it has no moment.', `${a}g × ${N(x)} = ${b}g × d`, `d = ${N(a * x)}/${b} = ${N(y)} m`]};
  }},
  {id:'mo-beam', n:'Beam on two supports', g(R) {
    const l = R.i(4, 10), M = R.i(10, 60), m = R.i(5, 50), c = R.i(0, 1), d = l - R.i(0, 1), x = R.till(() => R.i(1, l - 1), v => v !== c && v !== d), w = d - c, Rd = (M * (l / 2 - c) + m * (x - c)) * G / w, Rc = (M + m) * G - Rd; if (Rd < 5 || Rc < 5) return this.g(R);
    const at = (p, e) => p ? `${p} m from ${e}` : `at ${e}`;
    return {q:`A uniform beam AB is ${l} m long and has mass ${M} kg. It rests on supports C, ${at(c, 'A')}, and D, ${at(l - d, 'B')}. A box of mass ${m} kg sits on it ${x} m from A. Find the force from each support, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(Rc, 'At C:', 'N'), V(Rd, 'At D:', 'N')], t:[[[Rd, Rc], 'They’re the wrong way round.']], s:['Take moments about one support, so its force drops out. Then the forces up equal the forces down.', `About C: ${w} × D = ${M}g × ${N(l / 2 - c)}${plus(m, 'g')} × ${x - c < 0 ? `(${N(x - c)})` : N(x - c)}`, `D = ${sf(Rd)} N`, `C + D = ${M + m}g, so C = ${N(+((M + m) * G).toFixed(2))} − ${sf(Rd, 5)} = ${sf(Rc)} N`]};
  }},
  {id:'mo-tilt', n:'About to tip', g(R) {
    const {l, M, d, m} = R.till(() => { const l = R.i(4, 10), M = R.i(10, 60), d = R.i(1, 3); return {l, M, d, m:M * (l / 2 - d) / d}; }, o => o.l / 2 - o.d >= .5 && Math.abs(o.m * 10 - Math.round(o.m * 10)) < 1e-9);
    return {q:`A uniform plank AB is ${l} m long and has mass ${M} kg. It rests on two supports, one at A and one ${d} m from B. A mass is put on the end B and the plank is just about to tip. Find the mass.`, a:X(N(m), '', {u:'kg'}), s:['When it’s about to tip, the force from the support at A is zero.', `Take moments about the other support: mg × ${d} = ${M}g × (${N(l / 2)} − ${d})`, `m = ${M} × ${N(l / 2 - d)} ÷ ${d} = ${N(m)} kg`]};
  }},
  {id:'mo-centre', n:'Find the centre of mass', g(R) {
    const {l, W, a, x} = R.till(() => { const l = R.i(2, 8), W = R.i(10, 60) * 10, a = R.i(3, 17) * W / 20; return {l, W, a, x:a * l / W}; }, o => o.a * 2 !== o.W);
    return {q:`A non-uniform rod AB is ${l} m long. It’s held level by a vertical string at each end. The tension is ${N(W - a)} N at A and ${N(a)} N at B. How far from A is the centre of mass?`, a:X(N(x), '', {u:'m'}), t:[[X(N(l - x)), 'That’s the distance from B.'], [X(N(l / 2)), 'It’s non-uniform, so the weight doesn’t act at the middle.']], s:['The weight is the two tensions added together. Then take moments about A.', `Weight = ${N(W - a)} + ${N(a)} = ${W} N`, `${W} × d = ${N(a)} × ${l}`, `d = ${N(x)} m`]};
  }},
],

'ma-friction-and-slopes':[
  {id:'fs-resolve', n:'Split a force into parts', g(R) {
    const F = R.i(8, 90), t = R.i(12, 75), a = F * Math.cos(rad(t)), b = F * Math.sin(rad(t));
    return {q:`A force of ${F} N acts at ${t}° above the horizontal. Find its horizontal and vertical parts, to 3 significant figures.`, a:[V(a, 'Horizontal =', 'N'), V(b, 'Vertical =', 'N')], t:[[[b, a], 'They’re the wrong way round: cos goes with the side next to the angle.'], [[F * Math.cos(t), F * Math.sin(t)], 'Check your calculator is in degrees.']], s:['Draw the right-angled triangle with the force as its longest side.', `Horizontal = ${F}cos ${t}° = ${sf(a)} N`, `Vertical = ${F}sin ${t}° = ${sf(b)} N`]};
  }},
  {id:'fs-smooth', n:'Down a smooth slope', g(R) {
    const t = R.till(() => R.i(12, 50), t => Math.abs(t - 45) > 2), d = R.i(2, 20), a = r4(G * Math.sin(rad(t))), v2 = r4(2 * a * d), v = Math.sqrt(v2);
    return {q:`A block is let go from rest on a smooth slope at ${t}° to the horizontal. Find its acceleration, and its speed after it has slid ${d} m. Take g = 9.8 m s⁻² and give both to 3 significant figures.`, a:[V(a, 'a =', 'm s⁻²'), V(v, 'v =', 'm s⁻¹')], t:[[[G * Math.cos(rad(t)), null], 'It’s sin θ down the slope, and cos θ into it.']], s:['Only part of the weight pulls it down the slope: mg sin θ. The mass cancels.', `a = 9.8 sin ${t}° = ${sf(a, 4)} m s⁻²`, `v² = 2 × ${sf(a, 4)} × ${d} = ${sf(v2, 4)}`, `v = √${sf(v2, 4)} = ${sf(v)} m s⁻¹`]};
  }},
  {id:'fs-rough', n:'Down a rough slope', g(R) {
    const {t, u} = R.till(() => ({t:R.i(20, 55), u:R.i(10, 60) / 100}), o => Math.tan(rad(o.t)) > o.u * 1.25), m = R.i(2, 20), R0 = r4(m * G * Math.cos(rad(t))), F = r4(u * R0), a = G * Math.sin(rad(t)) - F / m;
    return {q:`A block of mass ${m} kg slides down a rough slope at ${t}° to the horizontal. The coefficient of friction is ${N(u)}. Find its acceleration, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(a, '', 'm s⁻²'), t:[[V(G * Math.sin(rad(t))), 'That’s without friction.'], [V(G * (Math.sin(rad(t)) - u)), `The reaction isn’t mg on a slope. It’s mg cos ${t}°.`]], s:['Find the reaction first, then the friction (μR), then use F = ma down the slope.', `R = ${m}g cos ${t}° = ${sf(R0, 4)} N`, `Friction = ${N(u)} × ${sf(R0, 4)} = ${sf(F, 4)} N`, `${m}g sin ${t}° − ${sf(F, 4)} = ${m}a, so a = ${sf(a)} m s⁻²`]};
  }},
  {id:'fs-mu', n:'On the point of slipping', g(R) {
    const t = R.i(10, 40), v = Math.tan(rad(t)), m = R.i(2, 15), P0 = R.i(6, 10 * m > 60 ? 60 : 7 * m), w = P0 / (m * G);
    if (R.b()) return {q:`A book is on a rough board. The board is tilted slowly, and the book is just about to slip when it’s at ${t}° to the horizontal. Find the coefficient of friction, to 3 significant figures.`, a:V(v, 'μ ='), t:[[V(Math.sin(rad(t))), 'You need the reaction as well, which is mg cos θ.']], s:['On the point of slipping, friction is as big as it can be: F = μR.', `Down the slope: F = mg sin ${t}°. Into the slope: R = mg cos ${t}°`, `μ = F/R = tan ${t}° = ${sf(v)}`]};
    return {q:`A box of mass ${m} kg is on a rough horizontal floor. A horizontal push of ${P0} N is just enough to make it start to move. Find the coefficient of friction, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(w, 'μ ='), t:[[V(P0 / m), 'The reaction is the weight, mg, not the mass.']], s:['On the point of moving, friction equals the push and F = μR.', `R = ${m} × 9.8 = ${N(+(m * G).toFixed(2))} N`, `μ = ${P0}/${N(+(m * G).toFixed(2))} = ${sf(w)}`]};
  }},
  {id:'fs-pull', n:'Pulled by a rope at an angle', g(R) {
    const o = R.till(() => { const m = R.i(4, 30), t = R.i(15, 40), P0 = R.i(20, 150), u = R.i(10, 50) / 100, N0 = r4(m * G - P0 * Math.sin(rad(t))), F = r4(u * N0), a = (P0 * Math.cos(rad(t)) - F) / m; return {m, t, P0, u, N0, F, a}; }, o => o.N0 > 10 && o.a > .3 && o.a < 8);
    return {q:`A crate of mass ${o.m} kg is pulled along a rough horizontal floor by a rope at ${o.t}° above the horizontal. The tension is ${o.P0} N and the coefficient of friction is ${N(o.u)}. Find its acceleration, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(o.a, '', 'm s⁻²'), t:[[V((o.P0 * Math.cos(rad(o.t)) - o.u * o.m * G) / o.m), 'The rope lifts it a little as well, so the reaction is less than the weight.']], s:['The rope pulls upwards as well as forwards, so find the reaction first.', `R + ${o.P0}sin ${o.t}° = ${o.m}g, so R = ${sf(o.N0, 4)} N`, `Friction = ${N(o.u)} × ${sf(o.N0, 4)} = ${sf(o.F, 4)} N`, `${o.P0}cos ${o.t}° − ${sf(o.F, 4)} = ${o.m}a, so a = ${sf(o.a)} m s⁻²`]};
  }},
  {id:'fs-up', n:'Sliding up a rough slope', g(R) {
    const t = R.i(12, 40), u = R.i(10, 50) / 100, v = R.i(4, 16), a = r4(G * (Math.sin(rad(t)) + u * Math.cos(rad(t)))), d = v * v / (2 * a);
    return {q:`A block is pushed off up a rough slope at ${v} m s⁻¹. The slope is at ${t}° to the horizontal and the coefficient of friction is ${N(u)}. How far up does it go before it stops? Take g = 9.8 m s⁻² and give your answer to 3 significant figures.`, a:V(d, '', 'm'), t:[[V(v * v / (2 * G * Math.sin(rad(t)))), 'That’s without friction.'], ...(Math.tan(rad(t)) > u * 1.05 ? [[V(v * v / (2 * G * (Math.sin(rad(t)) - u * Math.cos(rad(t))))), 'It’s moving up, so friction acts down the slope as well.']] : [])], s:['It’s moving up, so the weight’s pull and the friction both act down the slope.', `Slowing down at g(sin ${t}° + ${N(u)}cos ${t}°) = ${sf(a, 4)} m s⁻²`, `0 = ${v}² − 2 × ${sf(a, 4)} × s`, `s = ${sf(d)} m`]};
  }},
],

'ma-projectiles':[
  {id:'pj-height', n:'Greatest height', g(R) {
    const u = R.i(8, 45), t = R.i(20, 75), v = r4(u * Math.sin(rad(t))), h = v * v / 19.6;
    return {q:`A ball is kicked from the ground at ${u} m s⁻¹, at ${t}° above the horizontal. Find its greatest height, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(h, '', 'm'), t:[[V(u * u / 19.6), 'Only the vertical part of the velocity takes it up.'], [V((u * Math.cos(rad(t))) ** 2 / 19.6), 'Use sin for the vertical part.']], s:['Use only the vertical part of its velocity. At the top, that part is zero.', `Vertical: ${u}sin ${t}° = ${sf(v, 4)} m s⁻¹`, `0 = ${sf(v, 4)}² − 2 × 9.8 × h`, `h = ${sf(h)} m`]};
  }},
  {id:'pj-range', n:'Time and range', g(R) {
    const u = R.i(8, 45), t = R.i(20, 70), up_ = r4(u * Math.sin(rad(t))), T = r4(up_ / 4.9), r = u * Math.cos(rad(t)) * T;
    return {q:`A ball is hit from the ground at ${u} m s⁻¹, at ${t}° above the horizontal. How long is it in the air, and how far away does it land? Take g = 9.8 m s⁻² and give both to 3 significant figures.`, a:[V(T, 'Time =', 's'), V(r, 'Range =', 'm')], t:[[[T / 2, null], 'That’s the time to the top. It comes down again as well.']], s:['Use the vertical motion to find the time, then the horizontal motion to find how far.', `Vertically: 0 = ${sf(up_, 4)}t − 4.9t², so t = ${sf(T, 4)} s`, `Horizontally: ${u}cos ${t}° × ${sf(T, 4)} = ${sf(r)} m`]};
  }},
  {id:'pj-cliff', n:'Thrown sideways off a cliff', g(R) {
    const u = R.i(5, 35), h = R.i(5, 90), T = r4(Math.sqrt(h / 4.9)), r = u * T;
    return {q:`A stone is thrown horizontally at ${u} m s⁻¹ from a cliff ${h} m above the sea. How long does it take to hit the water, and how far out does it land? Take g = 9.8 m s⁻² and give both to 3 significant figures.`, a:[V(T, 'Time =', 's'), V(r, 'Distance =', 'm')], t:[[[h / u, null], 'The time depends on how far it falls, not on how fast it was thrown sideways.']], s:['It starts with no vertical velocity, so falling is the same as being dropped.', `${h} = ½ × 9.8 × t², so t = ${sf(T, 4)} s`, `Distance = ${u} × ${sf(T, 4)} = ${sf(r)} m`]};
  }},
  {id:'pj-speed', n:'Speed and direction part way', g(R) {
    const u = R.i(12, 40), t = R.i(25, 65), s = R.i(5, 30) / 10, h = r4(u * Math.cos(rad(t))), v = r4(u * Math.sin(rad(t)) - G * s), w = Math.hypot(h, v), y = u * Math.sin(rad(t)) * s - 4.9 * s * s, an = deg(Math.atan2(Math.abs(v), h)); if (y < .5 || Math.abs(v) < .4) return this.g(R);
    return {q:`A ball is thrown from the ground at ${u} m s⁻¹, at ${t}° above the horizontal. Find its speed after ${N(s)} s, and the angle its path makes with the horizontal then. Take g = 9.8 m s⁻² and give both to 3 significant figures.`, a:[V(w, 'Speed =', 'm s⁻¹'), V(an, 'Angle =', '°')], t:[[[Math.abs(v), null], 'That’s only the vertical part. Put it together with the horizontal part.']], s:['The horizontal part stays the same. The vertical part changes by 9.8 every second.', `Horizontal: ${u}cos ${t}° = ${sf(h, 4)} m s⁻¹`, `Vertical: ${u}sin ${t}° − 9.8 × ${N(s)} = ${sf(v, 4)} m s⁻¹, so it’s going ${v > 0 ? 'up' : 'down'}`, `Speed = √(${sf(h, 4)}² + ${sf(Math.abs(v), 4)}²) = ${sf(w)} m s⁻¹`, `tan θ = ${sf(Math.abs(v), 4)}/${sf(h, 4)}, so θ = ${sf(an)}°`]};
  }},
],

'ma-equilibrium-and-ladders':[
  {id:'la-forces', n:'Forces that balance', g(R) {
    const [a, b, c, d] = [R.nz(-9, 9), R.nz(-9, 9), R.nz(-9, 9), R.nz(-9, 9)], x = -(a + c), y = -(b + d); if (!x || !y) return this.g(R);
    return {q:`Three forces, (${ij(a, b)}) N, (${ij(c, d)}) N and (pi + qj) N, keep a particle in equilibrium. Find p and q.`, a:[X(N(x), 'p ='), X(N(y), 'q =')], t:[[[-x, -y], 'That’s the total of the first two. The third has to cancel it out.']], s:['In equilibrium the forces add up to zero, across and up.', `i: ${N(a)}${plus(c)} + p = 0, so p = ${N(x)}`, `j: ${N(b)}${plus(d)} + q = 0, so q = ${N(y)}`]};
  }},
  {id:'la-string', n:'Hanging, and pulled sideways', g(R) {
    const m = R.i(2, 15), t = R.till(() => R.i(15, 55), t => Math.abs(t - 45) > 2), T = m * G / Math.cos(rad(t)), P0 = m * G * Math.tan(rad(t));
    return {q:`A lamp of mass ${m} kg hangs from a light string. A horizontal force of P N holds it still with the string at ${t}° to the vertical. Find the tension and P, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(T, 'T =', 'N'), V(P0, 'P =', 'N')], t:[[[m * G / Math.sin(rad(t)), null], 'The angle is with the vertical, so the vertical part of the tension is T cos θ.']], s:['Balance the forces up and down first, then across.', `Up: T cos ${t}° = ${m}g, so T = ${N(+(m * G).toFixed(2))} ÷ cos ${t}° = ${sf(T, 4)} N`, `Across: P = T sin ${t}° = ${sf(P0)} N`]};
  }},
  {id:'la-two', n:'Held by two strings', g(R) {
    const m = R.i(2, 15), a = R.i(20, 60), b = R.till(() => R.i(20, 60), v => v !== a), W = m * G, k = Math.sin(rad(a + b)), T1 = W * Math.cos(rad(b)) / k, T2 = W * Math.cos(rad(a)) / k;
    return {q:`A particle of mass ${m} kg hangs from two light strings. One makes ${a}° with the horizontal and the other makes ${b}°. Find the tension in each, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(T1, `The ${a}° one:`, 'N'), V(T2, `The ${b}° one:`, 'N')], t:[[[T2, T1], 'They’re the wrong way round.']], s:['Call the tensions S and T. Balance the forces across, then up.', `Across: S cos ${a}° = T cos ${b}°`, `Up: S sin ${a}° + T sin ${b}° = ${m}g`, `Put one into the other: S = ${sf(T1)} N and T = ${sf(T2)} N`]};
  }},
  {id:'la-ladder', n:'Ladder against a wall', g(R) {
    const m = R.i(10, 30), t = R.i(50, 75), l = R.i(3, 8), S0 = r4(m * G / (2 * Math.tan(rad(t)))), u = S0 / (m * G);
    if (R.b()) return {q:`A uniform ladder of mass ${m} kg and length ${l} m leans on a smooth wall, at ${t}° to rough horizontal ground. It’s about to slip. Find the force from the wall and the coefficient of friction, to 3 significant figures. Take g = 9.8 m s⁻².`, a:[V(S0, 'Wall:', 'N'), V(u, 'μ =')], t:[[[2 * S0, null], 'The weight acts at the middle of the ladder, so it’s half as far along.']], s:['Take moments about the foot of the ladder, so only the weight and the wall’s force count.', `S × ${l}sin ${t}° = ${m}g × ${N(l / 2)}cos ${t}°`, `S = ${sf(S0, 4)} N`, `Friction balances S and the reaction from the ground is ${m}g, so μ = ${sf(S0, 4)}/${N(+(m * G).toFixed(2))} = ${sf(u)}`]};
    const M = R.i(50, 90), x = R.i(1, l - 1), S1 = (m * l / 2 + M * x) * G * Math.cos(rad(t)) / (l * Math.sin(rad(t))); return {q:`A uniform ladder of mass ${m} kg and length ${l} m leans on a smooth wall, at ${t}° to rough horizontal ground. A person of mass ${M} kg stands ${x} m up the ladder from its foot. Find the friction at the ground, to 3 significant figures. Take g = 9.8 m s⁻².`, a:V(S1, '', 'N'), t:[[V(S0), 'Don’t forget the person’s weight in the moments.']], s:['The friction is the same size as the force S from the wall. Take moments about the foot to find it.', `S × ${l}sin ${t}° = ${m}g × ${N(l / 2)}cos ${t}° + ${M}g × ${times(x, `cos ${t}°`)}`, `S = ${sf(S1)} N, so the friction is ${sf(S1)} N`]};
  }},
],

'ma-motion-with-vectors':[
  {id:'mv-pos', n:'Position at a steady velocity', g(R) {
    const [a, b, u, v] = [R.i(-9, 9), R.i(-9, 9), R.nz(-6, 6), R.nz(-6, 6)], t = R.i(2, 6), x = a + u * t, y = b + v * t; if (!(a || b)) return this.g(R);
    if (R.b()) return {q:`A boat is at (${ij(a, b)}) km and moves with a steady velocity of (${ij(u, v)}) km h⁻¹. Find its position after ${t} hours.`, a:[X(N(x), '', {u:'i +'}), X(N(y), '', {u:'j km'})], t:[[[u * t, v * t], 'That’s how far it has moved. Add where it started.']], s:['New position = old position + velocity × time.', `(${ij(a, b)}) + ${t}(${ij(u, v)})`, `= ${ij(x, y)}`]};
    return {q:`A boat moves with a steady velocity from (${ij(a, b)}) km to (${ij(x, y)}) km in ${t} hours. Find its speed, to 3 significant figures.`, a:V(Math.hypot(u, v), '', 'km h⁻¹'), t:[[V(Math.hypot(u, v) * t), 'That’s the distance. Divide by the time.']], s:['Find its velocity first: change in position ÷ time.', `(${ij(u * t, v * t)}) ÷ ${t} = ${ij(u, v)}`, `Speed = √(${u * u} + ${v * v}) = ${sf(Math.hypot(u, v))} km h⁻¹`]};
  }},
  {id:'mv-suvat', n:'suvat with vectors', g(R) {
    const [a, b, c, d] = [R.nz(-7, 7), R.nz(-7, 7), R.nz(-3, 3), R.nz(-3, 3)], t = R.i(2, 6), x = a + c * t, y = b + d * t; if (!x || !y) return this.g(R);
    if (R.b()) return {q:`A particle has velocity (${ij(a, b)}) m s⁻¹ and constant acceleration (${ij(c, d)}) m s⁻². Find its speed ${t} s later, to 3 significant figures.`, a:V(Math.hypot(x, y), '', 'm s⁻¹'), s:['Use v = u + at with vectors, then find the size.', `v = ${ij(a, b)} + ${t}(${ij(c, d)}) = ${ij(x, y)}`, `Speed = √(${x * x} + ${y * y}) = ${sf(Math.hypot(x, y))} m s⁻¹`]};
    const p = a * t + c * t * t / 2, q = b * t + d * t * t / 2; return {q:`A particle starts at O with velocity (${ij(a, b)}) m s⁻¹ and has constant acceleration (${ij(c, d)}) m s⁻². Find its position vector after ${t} s.`, a:[X(N(p), '', {u:'i +'}), X(N(q), '', {u:'j m'})], t:[[[a * t + c * t * t, b * t + d * t * t], 'Don’t forget the ½.']], s:['Use s = ut + ½at² with vectors.', `s = ${t}(${ij(a, b)}) + ½ × ${t * t}(${ij(c, d)})`, `= ${ij(p, q)}`]};
  }},
  {id:'mv-diff', n:'Differentiate a position vector', g(R) {
    const a = R.i(1, 3), b = R.nz(-6, 6), c = R.nz(-4, 4), d = R.nz(-6, 6), t = R.i(1, 4), x = 3 * a * t * t + b, y = 2 * c * t + d; if (!x || !y) return this.g(R);
    return {q:`At time t s a particle has position vector r = (${quad([a, 0, b, 0], 't')})i + (${quad([c, d, 0], 't')})j metres. Find its velocity when t = ${t}, and its speed then to 3 significant figures.`, a:[X(N(x), 'v =', {u:'i +'}), X(N(y), '', {u:'j'}), V(Math.hypot(x, y), 'Speed =', 'm s⁻¹')], s:['Differentiate each part to get the velocity.', `v = (${quad([3 * a, 0, b], 't')})i + (${lin(2 * c, d, 't')})j`, `At t = ${t}: v = ${ij(x, y)}`, `Speed = √(${x * x} + ${y * y}) = ${sf(Math.hypot(x, y))} m s⁻¹`]};
  }},
  {id:'mv-int', n:'Integrate to find position', g(R) {
    const a = R.nz(-3, 3), b = R.nz(-6, 6), c = R.nz(-4, 4), p = R.nz(-6, 6), q = R.nz(-6, 6), t = R.i(1, 4), x = a * t * t + b * t + p, y = c * t ** 3 + q;
    return {q:`A particle has velocity v = (${nice(2 * a, b, 't')})i${plus(3 * c, 't²')}j m s⁻¹. When t = 0 its position vector is (${ij(p, q)}) m. Find its position vector when t = ${t}.`.replace('+ −', '− '), a:[X(N(x), '', {u:'i +'}), X(N(y), '', {u:'j m'})], t:[[[x - p, y - q], 'Don’t forget where it started.']], s:['Integrate each part, then use t = 0 to find the constants.', `r = (${quad([a, b, p], 't')})i + (${quad([c, 0, 0, q], 't')})j`, `At t = ${t}: ${ij(x, y)}`]};
  }},
  {id:'mv-dir', n:'When is it going due north?', g(R) {
    const a = R.i(1, 4), T = R.i(1, 6), c = R.nz(-5, 5), d = R.i(1, 9), k = R.b(), y = c * T + d; if (y <= 0) return this.g(R);
    return {q:`A particle’s velocity at time t s is (${lin(k ? a : -a, k ? -a * T : a * T, 't')})i + (${lin(c, d, 't')})j m s⁻¹, where i is due east and j is due north. Find when it’s going due north, and how fast it’s going then.`, a:[X(N(T), 't ='), X(N(y), 'Speed =', {u:'m s⁻¹'})], s:['Going due north means there’s no east part, so the i part is zero.', `${lin(k ? a : -a, k ? -a * T : a * T, 't')} = 0, so t = ${T}`, `The j part is ${c < 0 ? N(c) : c} × ${T} + ${d} = ${y}, so its speed is ${y} m s⁻¹`]};
  }},
],
};
