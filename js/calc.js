/* Reads a sum someone has typed, "3x^2/2", "2√3", "(1+ln 2)/4", "5.2 × 10^-3", and works out its value. It's read letter by
   letter into a small tree and never run as code, so whatever is typed can only ever be a number, a letter or a sum.
   read(text, {vars, sci}) gives a tree, or null if it doesn't make sense. value(tree, {x:2}) gives its value, or NaN.
     vars  the letters it may use, e.g. 'x' or 'xt'; anything else isn't understood
     sci   3e8 means 3 × 10⁸ (in a science question, where e isn't the number 2.718…) */

const SUP = Object.fromEntries([...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ˣʸᵗⁿᵏᐟ'].map((c, i) => [c, [...'0123456789+-()xytnk/'][i]]));
const SUB = Object.fromEntries([...'₀₁₂₃₄₅₆₇₈₉ₐ'].map((c, i) => [c, '0123456789a'[i]]));
const VUL = {'½':'(1/2)', '⅓':'(1/3)', '⅔':'(2/3)', '¼':'(1/4)', '¾':'(3/4)', '⅕':'(1/5)', '⅖':'(2/5)', '⅗':'(3/5)', '⅘':'(4/5)', '⅙':'(1/6)', '⅚':'(5/6)', '⅛':'(1/8)', '⅜':'(3/8)', '⅝':'(5/8)', '⅞':'(7/8)'};
const FN = {
  sin:Math.sin, cos:Math.cos, tan:Math.tan, sec:x => 1 / Math.cos(x), cosec:x => 1 / Math.sin(x), csc:x => 1 / Math.sin(x), cot:x => 1 / Math.tan(x),
  arcsin:Math.asin, arccos:Math.acos, arctan:Math.atan, ln:x => x > 0 ? Math.log(x) : NaN, exp:Math.exp, sqrt:x => x >= 0 ? Math.sqrt(x) : NaN, cbrt:Math.cbrt, abs:Math.abs,
};
const NAMES = [...Object.keys(FN), 'log'].sort((a, b) => b.length - a.length);

/* the same signs however they were typed. 1 1/2 and 1½ are one and a half */
export const plain = s => String(s ?? '').normalize('NFC')
  .replace(/(\d+) ?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, (m, a, c) => `(${a}+${VUL[c]})`).replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, c => VUL[c])
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ˣʸᵗⁿᵏᐟ]+/g, r => `^(${[...r].map(c => SUP[c]).join('')})`)
  .replace(/log([₀-₉ₐ]+)/g, (m, b) => `log_(${[...b].map(c => SUB[c]).join('')})`)
  .replace(/[−–—‒]/g, '-').replace(/[×∙⋅·]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/[θϑ]/g, 'θ').replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/[‘’′]/g, "'").replace(/[\u00a0\u2009\u202f]/g, ' ')
  .replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\*\*/g, '^').replace(/(^|[^\d.])(\d+) +(\d+)\/(\d+)(?![\d.])/g, '$1($2+$3/$4)').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').trim();

/* the pieces: numbers, letters, names of functions and signs */
function pieces(s, {vars, sci}) {
  const T = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i), c = r[0]; let m;
    if (c === ' ') { i++; if (T.length) T.at(-1).gap = true; continue; }
    if ((m = (sci ? /^(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/ : /^(?:\d+\.?\d*|\.\d+)/).exec(r))) { T.push({t:'n', v:+m[0], s:m[0]}); i += m[0].length; continue; }
    if (/[a-zθ]/i.test(c)) {
      const w = /^[a-z]+/i.exec(r)?.[0].toLowerCase() || '', f = NAMES.find(n => w.startsWith(n));
      if (f) { T.push({t:'f', v:f}); i += f.length; continue; }
      if (w.startsWith('pi')) { T.push({t:'n', v:Math.PI, s:'pi', c:true}); i += 2; continue; }
      if (vars.includes(c)) { T.push({t:'v', v:c}); i++; continue; }
      if (c === 'e') { T.push({t:'n', v:Math.E, s:'e', c:true}); i++; continue; }
      const l = c.toLowerCase(); if (vars.includes(l)) { T.push({t:'v', v:l}); i++; continue; }   // a phone's keyboard may start with a capital
      return null;
    }
    if ('+-*/^()|_!'.includes(c)) { T.push({t:c}); i++; continue; }
    return null;
  }
  return T;
}

/* ---------- reading ----------  sum → product → minus → power → one thing */
export function read(text, {vars = '', sci = false} = {}) {
  const src = plain(text); if (!src || src.length > 200) return null;
  const T = pieces(src, {vars, sci}); if (!T || !T.length) return null;
  let p = 0, bars = 0, deep = 0; const at = () => T[p], is = t => T[p]?.t === t, no = () => { throw 0; }, need = t => { if (!is(t)) no(); p++; };
  const starts = () => { const x = at(); return !!x && ('nvf('.includes(x.t) || (x.t === '|' && !bars)); };
  function sum() {
    if (++deep > 40) no(); let a = product();
    while (is('+') || is('-')) { const o = T[p++].t; a = {o, a, b:product()}; }
    deep--; return a;
  }
  function product() {
    let a = minus();
    for (;;) {
      if (is('*') || is('/')) { const o = T[p++].t; a = {o, a, b:minus()}; }
      else if (starts()) a = {o:'*', a, b:power(), near:true};
      else return a;
    }
  }
  function minus() { let n = 0; while (is('-') || is('+')) if (T[p++].t === '-') n++; const a = power(); return n % 2 ? {o:'neg', a} : a; }
  function power() {
    const a = one(); if (is('!')) no(); if (!is('^')) return a; p++;
    let n = 0; while (is('-') || is('+')) if (T[p++].t === '-') n++; const b = power(); return {o:'^', a, b:n % 2 ? {o:'neg', a:b} : b};
  }
  /* what a function without brackets takes: ln 3x, sin 2x cos x, √3 + 1 */
  function bare(f) {
    if (is('-')) { p++; return {o:'neg', a:bare(f)}; }
    if (f === 'sqrt' || f === 'cbrt') { const x = at(); if (!x || !'nvf('.includes(x.t)) no(); if (x.t === 'f') return power(); return one(); }   // √3x is (√3)x
    let a = power(); while (at() && 'nv'.includes(at().t)) a = {o:'*', a, b:power(), near:true}; return a;   // ln x/2 is (ln x)/2
  }
  function one() {
    const x = at(); if (!x) no();
    if (x.t === 'n') { p++; return {o:'n', v:x.v, s:x.s, c:x.c}; }
    if (x.t === 'v') { p++; return {o:'v', v:x.v}; }
    if (x.t === '(') { p++; const b = bars; bars = 0; const a = sum(); need(')'); bars = b; return {o:'()', a}; }
    if (x.t === '|') { p++; bars++; const a = sum(); need('|'); bars--; return {o:'f', f:'abs', a}; }
    if (x.t !== 'f') no();
    p++; let base = null, pow = null;
    if (x.v === 'log' && is('_')) { p++; base = one(); }
    else if (x.v === 'log' && is('n') && T[p + 1]?.t === '(') { base = one(); }   // log2(8)
    if (is('^')) { p++; let n = 0; while (is('-')) { p++; n++; } pow = one(); if (n % 2) pow = {o:'neg', a:pow}; }
    if (is('_')) no();
    let a; if (is('(')) a = one(); else a = bare(x.v);
    const inv = pow && /^(?:sin|cos|tan)$/.test(x.v) && value(pow) === -1;   // sin⁻¹ x is arcsin x, not 1 over sin x
    const f = {o:'f', f:inv ? 'arc' + x.v : x.v, a, base}; return pow && !inv ? {o:'^', a:f, b:pow} : f;
  }
  try { const a = sum(); return p === T.length ? a : null; } catch (e) { if (e === 0 || e instanceof RangeError) return null; throw e; }
}

export function value(n, at = {}) {
  switch (n?.o) {
    case 'n': return n.v;
    case 'v': return at[n.v] ?? NaN;
    case '()': return value(n.a, at);
    case 'neg': return -value(n.a, at);
    case '+': return value(n.a, at) + value(n.b, at);
    case '-': return value(n.a, at) - value(n.b, at);
    case '*': return value(n.a, at) * value(n.b, at);
    case '/': { const b = value(n.b, at); return b === 0 ? NaN : value(n.a, at) / b; }
    case '^': { const a = value(n.a, at), b = value(n.b, at); if (a < 0 && Math.abs(b - Math.round(b)) > 1e-9) { const q = [3, 5, 7].find(q => Math.abs(b * q - Math.round(b * q)) < 1e-9); return q ? (Math.round(b * q) % 2 ? -1 : 1) * (-a) ** b : NaN; } return a === 0 && b <= 0 ? (b === 0 ? 1 : NaN) : a ** b; }
    case 'f': { const x = value(n.a, at); if (n.f !== 'log') return FN[n.f](x); const b = n.base ? value(n.base, at) : 10; return x > 0 && b > 0 && b !== 1 ? Math.log(x) / Math.log(b) : NaN; }
    default: return NaN;
  }
}

/* every part of a tree, to look at how something was written: is there a decimal in it, a bracket, a letter? */
export function parts(n, L = []) { if (!n) return L; L.push(n); for (const k of ['a', 'b', 'base']) if (n[k]) parts(n[k], L); return L; }
export const letters = n => new Set(parts(n).filter(x => x.o === 'v').map(x => x.v));
/* the powers of ten in "5.2 × 10⁻³" are how it's written, not a sum left to do */
const ten = n => n.o === '*' && !n.near && n.a.o === 'n' && !n.a.c && n.b.o === '^' && (x => x.o === 'n' && x.v === 10)(n.b.a);
/* is it a plain number: 12, −0.5, 3.2 × 10⁴? Then its text says how precisely it was given */
export function figure(n) { while (n?.o === '()') n = n.a; if (n?.o === 'neg') return figure(n.a); if (n?.o === 'n' && !n.c) return n.s; if (n && ten(n)) return n.a.s; return null; }
/* significant figures in "0.0520" (3), "1200" (2 to 4: so the most), "3.0e8" (2) */
export const sigs = s => { const d = String(s).replace(/[eE].*/, '').replace('.', '').replace(/^0+/, ''); return d.length || 1; };

/* a tree written out again, so you can see how what you typed was read. It's plain text that show() in js/maths.js sets */
const UP = s => /^[-\d+xyntk]+$/.test(s) ? [...s].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ˣʸⁿᵗᵏ'['0123456789+-xyntk'.indexOf(c)]).join('') : `^(${s})`;
const rank = n => ({'+':1, '-':1, '*':2, '/':2, neg:2, '^':4}[n.o] || 5);
export function tidy(n) {
  const w = (x, r) => rank(x) < r ? `(${tidy(x)})` : tidy(x), bare = x => x.o === '()' ? bare(x.a) : x;
  switch (n.o) {
    case 'n': return n.s === 'pi' ? 'π' : n.c ? n.s : n.s.replace(/^\./, '0.').replace(/\.$/, '').replace(/e\+?(-?)0*(\d+)/i, (m, a, b) => ` × 10${UP(a + b)}`);
    case 'v': return n.v;
    case '()': return `(${tidy(n.a)})`;
    case 'neg': return '−' + w(n.a, 2);
    case '+': return `${tidy(n.a)} + ${w(n.b, 2)}`;
    case '-': return `${tidy(n.a)} − ${w(n.b, 2)}`;
    case '*': {
      if (!n.near || (x => x.o === 'n' && !x.c || x.o === '^' && x.a.o === 'n' && !x.a.c)(n.b)) return `${w(n.a, 2)} × ${w(n.b, 2)}`;
      const word = x => x.o === 'f' && x.f !== 'sqrt' && x.f !== 'cbrt' && x.f !== 'abs', last = x => x.o === '*' ? last(x.b) : x;
      return (n.a.o === '/' ? `(${tidy(n.a)})` : w(n.a, 2)) + (word(n.b) || word(last(n.a)) ? ' ' : '') + w(n.b, 3);
    }
    case '/': { if (n.a.o === 'neg') return '−' + tidy({...n, a:n.a.a}); const a = bare(n.a), b = bare(n.b), one = x => rank(x) === 5 || x.o === '^' || x.o === '*' && x.near && rank(x.b) > 2 && x.a.o === 'n'; return `${one(a) ? tidy(a) : `(${tidy(a)})`}/${one(b) && !(b.o === '*') ? tidy(b) : `(${tidy(b)})`}`; }
    case '^': return (n.a.o === 'f' && n.a.f !== 'sqrt' && n.a.f !== 'abs' ? `(${tidy(n.a)})` : w(n.a, 5)) + UP(tidy(bare(n.b)).replace(/−/g, '-')).replace(/-/g, '−');
    case 'f': { const a = bare(n.a), simple = a.o === 'v' || a.o === 'n' || a.o === '*' && a.near && a.a.o === 'n' && a.b.o === 'v';
      if (n.f === 'sqrt' || n.f === 'cbrt') return (n.f === 'sqrt' ? '√' : '∛') + (a.o === 'n' || a.o === 'v' ? tidy(a) : `(${tidy(a)})`);
      if (n.f === 'abs') return `|${tidy(a)}|`; const name = n.f === 'exp' ? 'exp' : n.f + (n.base ? [...tidy(bare(n.base))].map(c => '₀₁₂₃₄₅₆₇₈₉ₐ'['0123456789a'.indexOf(c)] || c).join('') : '');
      return simple && n.f !== 'exp' ? `${name} ${tidy(a)}` : `${name}(${tidy(a)})`; }
    default: return '';
  }
}
