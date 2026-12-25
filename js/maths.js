/* Maths set the way a printed paper sets it: stacked fractions, roots, powers and subscripts, with letters in italics.
   Cards and questions are written as plain text ("y = (2x³ − x)/x²"), so they can be typed, searched and read aloud.
   show() turns that text into HTML for the page. Whatever it isn't sure is maths is left exactly as written. */
import { esc } from './util.js';
import { SUBJ } from './course.js';

const map = (a, b) => Object.fromEntries([...a].map((c, i) => [c, [...b][i]]));
const SUP = map('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱʲˣʸᵃᵇᶜᵈᵉᵏᵐᵖʳᵗʰᴬᴮᐟ', '0123456789+−=()nijxyabcdekmprthAB/');
const SUB = map('₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ', '0123456789+−=()aehijklmnoprstuvx');
const VUL = {'½':'1/2', '⅓':'1/3', '⅔':'2/3', '¼':'1/4', '¾':'3/4', '⅕':'1/5', '⅖':'2/5', '⅗':'3/5', '⅘':'4/5', '⅙':'1/6', '⅚':'5/6', '⅛':'1/8', '⅜':'3/8', '⅝':'5/8', '⅞':'7/8'};
const FN = /^(?:sin|cos|tan|sec|cosec|csc|cot|arcsin|arccos|arctan|sinh|cosh|tanh|ln|log|exp)$/;
const NAME = /^(?:Var|KE|PE|GPE|EPE|SD|sd|IQR|SE|emf|pd|pH|Arc|arc|age|max|min|sat|IL|uud|udd|kg|cm|mm|km)$/;   // names, not letters multiplied together
const CSUB = /^(?:p?K[acpw]|Ea|[AM]r)$/;   // chemistry's constants: Kc, Ea, Mr
const DIFF = /^d[xytrvuhspzwAVNPTθQ]$/;
const UNIT = /^(?:m|s|g|kg|mg|N|kN|MN|J|kJ|MJ|W|kW|MW|GW|kWh|C|V|kV|mV|MV|A|mA|K|Pa|kPa|MPa|GPa|Hz|kHz|MHz|GHz|F|pF|nF|T|mT|H|Wb|mol|rad|eV|keV|MeV|GeV|min|h|mm|cm|dm|km|nm|pm|fm|ms|ns|u|dB|Bq|Gy|Sv|ly|pc|Mpc|AU|D|l|t)$/;
const NB = '\u00a0';
const LATER = /^(?:m|s|g|kg|N|J|W|C|V|K|Pa|Hz|T|F|mol|rad|cm|mm|km|dm|nm)$/;   // units that can follow another one with no power
const SPEED = /^(?:m|cm|km|mm)²?\/(?:s²?|h|min)$|^k?g\/c?m³$/;   // units written with a slash
const STOP = /^(?:is|it|in|an|if|on|or|of|to|at|as|by|be|do|go|he|me|my|no|so|up|us|we|am|the|and|for|are|but|not|you|all|any|can|had|has|her|was|one|our|out|day|get|him|his|how|new|now|old|see|two|way|who|its|let|put|say|she|too|use|per|via|due|yes|nor|may|six|ten|odd|red|sum|top|end|off|low|big|hot|air|gas|oil|sea|sun|ice|net|pH|vs|st|nd|rd|th|ie|eg|ok|AND|OR|NOT)$/, stop = w => STOP.test(w === w.toUpperCase() ? w : w.toLowerCase());
const BIN = /^[=+−×÷<>≤≥≈≠≡±∓·∝∩∪→⇒⇔:*~-]$/, SIGN = /^[=+−×÷<>≤≥≈≠≡±∓∩∪~]$/, AS = {'-':'−', '*':'×', '~':'∼'};
const TOK = /(?<ws>\s+)|(?<lit>i\.e\.|e\.g\.|[sd]\.[fp]\.)|(?<num>£?(?:\d{1,3}(?:[ \u00a0\u2009\u202f]\d{3})+(?!\d)|\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?)|(?<vul>[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])|(?<sup>[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱʲˣʸᵃᵇᶜᵈᵉᵏᵐᵖʳᵗʰᴬᴮᐟ]+)|(?<sub>[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]+)|(?<word>[A-Za-zȳūȲŪ]+)|(?<gr>[\u0391-\u03a9\u03b1-\u03c9ϕϵµ∞])|(?<mark>[\u0300-\u036f]+)|(?<ch>[^])/gu;

/* straight quotes to the printed kind */
export const curly = s => String(s ?? '').replace(/(\w|[)\]])'(?=\w|\s|[.,;:?!)]|$)/g, '$1’').replace(/'(?=\w)/g, (m, i, t) => /[\s([“—–]|^$/.test(t[i - 1] ?? '') ? '‘' : '’').replace(/'/g, '’')
  .replace(/"(?=[\w(‘£−√])/g, (m, i, t) => /[\s([‘—–]|^$/.test(t[i - 1] ?? '') ? '“' : '”').replace(/"/g, '”');

/* ---------- reading ----------
   One string at a time: T is its tokens, p the place it has read to. Each reader returns nodes, or null and p back where it was.
   A node: {t:'num'|'let'|'up'|'op'|'txt', v} · {t:'frac', n, d, np, dp} · {t:'root', c, v} · {t:'grp', o, e, c} · {t:'sup'|'sub', c} · {t:'int'|'sum'} */
function reader(str, o) {
  const T = []; for (const m of str.matchAll(TOK)) { const [k, v] = Object.entries(m.groups).find(x => x[1] !== undefined); T.push({k, v, i:m.index}); }
  let p = 0, maths = 0, integ = false;   // integ: inside an integral. maths: how much of what was read could only be maths
  const at = (n = 0) => T[p + n] || {k:'end', v:''}, is = (v, n = 0) => at(n).v === v && at(n).k !== 'word';
  const ws = (n = 0) => at(n).k === 'ws';
  /* a word split in two while it's read (cosx, √kT) is put back together if that reading is given up */
  const cuts = [], cut = (...L) => { cuts.push([p, T[p], L.length]); T.splice(p, 1, ...L); };
  const back = (q, m) => { while (cuts.length && cuts.at(-1)[0] >= q) { const [i, t, n] = cuts.pop(); T.splice(i, n, t); } p = q; if (m != null) maths = m; return null; };
  const letters = w => [...w].map(v => ({t:'let', v}));

  /* m s⁻¹, kg m⁻³, μF, °C, km/h … from token q: where it ends, or q if there isn't one */
  function unitEnd(q, bare) {
    let i = q, n = 0, neg = false;
    for (;;) {
      let j = i; if (n) { if (T[j]?.k !== 'ws') break; j++; }
      if (T[j]?.v === '°') { if (T[j + 1]?.v !== 'C' && T[j + 1]?.v !== 'F') break; j += 2; }
      else {
        const micro = /^[μµ]$/.test(T[j]?.v) && T[j + 1]?.k === 'word'; if (micro) j++;
        const u = T[j]; if (!u) break;
        const ohm = u.v === 'Ω' || (/^[kM]$/.test(u.v) && T[j + 1]?.v === 'Ω'); if (ohm && u.v !== 'Ω') j++;
        if (!ohm && !(u.k === 'word' && UNIT.test(u.v))) break;
        const pow = T[j + 1]?.k === 'sup' ? T[j + 1].v : '';
        if (n && !pow && !(LATER.test(u.v) && (neg || n < 2))) break;
        j++; if (pow) { j++; if (pow[0] === '⁻') neg = true; }
        if (T[j]?.v === '/' && T[j + 1]?.k === 'word' && UNIT.test(T[j + 1].v)) { j += 2; if (T[j]?.k === 'sup') j++; neg = true; }
      }
      if (T[j] && /^(?:word|num|sub|gr|vul)$/.test(T[j].k) || T[j]?.v === '(' || T[j]?.v === '_' || T[j]?.v === '^') break;   // it goes on: not a unit
      i = j; n++;
    }
    return n && (!bare || neg) ? i : q;
  }
  const unit = q => { const v = T.slice(p, q).map(t => t.v).join(''); p = q; return {t:'txt', v}; };

  /* a power or a subscript written with ^ or _ : a bracket, a number, a letter or a word */
  function script(t) {
    const q = p, m = maths; p++;
    let c = null;
    if (is('(')) { const g = group(0, 'on'); if (g) c = g.c; }
    else if (t === 'sub' && (at().k === 'word' || at().k === 'num')) { c = [{t:at().v.length > 1 && at().k === 'word' ? 'up' : at().k === 'num' ? 'num' : 'let', v:at().v}]; p++; }
    else { const s = is('−') || is('-') || is('+') ? at().v : ''; if (s) p++; const k = at().k; if (k === 'num' || k === 'vul' || k === 'gr' || (k === 'word' && at().v.length < 3)) { c = [...(s ? [{t:'op', v:s === '-' ? '−' : s}] : []), ...(k === 'word' ? letters(at().v) : [{t:k === 'num' || k === 'vul' ? 'num' : 'let', v:at().v}])]; p++; } }
    if (!c) return back(q, m);
    maths++; return {t, c};
  }
  const small = (t, v) => { const M = t === 'sup' ? SUP : SUB, out = []; for (const c of v) { const x = M[c], k = /\d/.test(x) ? 'num' : x === 'e' ? 'up' : /[a-zA-Z]/.test(x) ? 'let' : 'op', l = out.at(-1); if (l?.t === k && k === 'num') l.v += x; else out.push({t:k, v:x}); } return {t, c:out}; };
  /* what can hang on the end of something: a prime, a power, a subscript, %, °, ! */
  function tail(out) {
    for (;;) {
      const t = at();
      if (t.k === 'sup' || t.k === 'sub') { out.push(small(t.k, t.v)); p++; maths++; }
      else if (t.k === 'mark') { out.at(-1).v += t.v; p++; maths++; }
      else if (is('^') || is('_')) { const s = script(is('^') ? 'sup' : 'sub'); if (!s) break; out.push(s); }
      else if (is('′') || is('″') || (/^['’]$/.test(t.v) && out.at(-1)?.t === 'let' && out.at(-1).v.length === 1 && (is('(', 1) || (/[A-Z]/.test(out.at(-1).v) && at(1).k !== 'word')))) { out.push({t:'op', v:/['’]/.test(t.v) ? '′' : t.v}); p++; maths++; }
      else if (t.v === '½' && /^[tT]$/.test(out.at(-1)?.v)) { out.push({t:'sub', c:[{t:'num', v:'½'}]}); p++; maths++; }
      else if (at().v === '∞' && out.at(-1)?.v === 'S') { out.push({t:'sub', c:[{t:'num', v:'∞'}]}); p++; maths++; }
      else if (is('…') && out.at(-1)?.t === 'num') { out.at(-1).v += '…'; p++; }
      else if (is('°') || is('%')) { out.push({t:'num', v:t.v}); p++; }
      else if (is('!') && /^(?:num|let|grp)$/.test(out.at(-1)?.t) && !(at(1).k === 'end' || (ws(1) && at(2).k === 'word'))) { out.push({t:'num', v:'!'}); p++; maths++; }
      else break;
    }
    return out;
  }
  /* ( … ), [ … ] or { … }: maths, or a list of it, all the way to the matching bracket */
  function group(raw, on) {
    const o1 = at().v, e = {'(':')', '[':']', '{':'}'}[o1], q = p, m = maths; if (!e || at().k !== 'ch') return null;
    p++; const c = [];
    for (;;) {
      const x = expr(on); if (!x) { back(q, m); break; } c.push(...x);
      if (is(e)) { p++; return {t:'grp', o:o1, e, c}; }
      if (is(',') || is(';')) { c.push({t:'op', v:at().v}); p++; if (ws()) { c.push({t:'op', v:NB}); p++; } continue; }
      if (ws() && is('|', 1) && ws(2)) { c.push({t:'op', v:' | '}); p += 3; continue; }
      back(q, m); break;
    }
    if (!raw) return null;
    /* P(rain tomorrow): words in the brackets */
    let i = p + 1, d = 1; while (i < T.length && d) { if (T[i].v === '(') d++; if (T[i].v === ')') d--; i++; }
    const v = T.slice(p + 1, i - 1).map(t => t.v).join(''); if (d || v.length > 48 || /\n/.test(v)) return null;
    p = i; return {t:'grp', o:'(', e:')', c:[{t:'say', v}]};
  }
  const bars = () => { const q = p, m = maths; if (!is('|') || ws(1)) return null; p++; const c = expr('on'); if (!c || !is('|')) return back(q, m); p++; maths++; return {t:'grp', o:'|', e:'|', c}; };
  function root() {
    const v = at().v; if (!/^[√∛∜]$/.test(v)) return null; const q = p, m = maths; p++;
    if (is('(')) { const g = group(0, 'on'); if (g) { maths++; return {t:'root', v, c:g.c, par:1}; } return back(q, m); }
    const k = at().k; if (k !== 'num' && k !== 'gr' && k !== 'vul' && !(k === 'word' && at().v.length < 4)) return back(q, m);
    const w = at().v, first = k === 'word' ? [{t:'let', v:w[0]}] : [{t:k === 'num' || k === 'vul' ? 'num' : 'let', v:w}];
    maths++; if (k === 'word' && w.length > 1) { cut({k:'let', v:w[0]}, {...T[p], v:w.slice(1)}); p++; return {t:'root', v, c:first}; }   // √x, then whatever it's multiplied by
    p++; const c = tail([...first]); return {t:'root', v, c};
  }
  /* sin 2x, cos²θ, ln|y|, log₂ 8: the name and what it's of, as one piece */
  function func() {
    if (at().k !== 'word') return null; const q = p, m = maths; let w = at().v;
    if (!FN.test(w)) { const s = /^(sin|cos|tan|ln|log)([xy])$/.exec(w); if (!s) return null; cut({k:'word', v:s[1]}, {k:'word', v:s[2]}); w = s[1]; }
    p++; const out = tail([{t:'up', v:w}]);
    const s = ws(); if (s) p++;
    const g = is('(') ? group(0, 'on') : is('|') ? bars() : null;
    if (g) { maths++; return tail([...out, ...(s ? [{t:'op', v:' '}] : []), g]); }
    const neg = is('−') && !ws(1); if (neg) p++;
    const a = near(true); if (!a) return back(q, m);
    maths++; return [...out, {t:'op', v:' '}, ...(neg ? [{t:'op', v:'−'}] : []), ...a];
  }
  /* a little word, unless it's a product that looks like one: Q = It, r = mv/(Be) */
  const little = () => { const w = at().v, a = T[p - 1]; return stop(w) && !(o.k === 'ph' && (w === 'Be' ? /^[(/]$/.test(a?.v) : w === 'It' && (a?.v === '=' || (a?.k === 'ws' && T[p - 2]?.v === '=')))); };
  /* letters multiplied together, like mv or GMm. tight: something touches it, or an operator is beside it */
  function word(tight) {
    const w = at().v, n = w.length;
    if (n === 1) { const b = at(1), c = at(2), over = (b.k === 'sup' && c.k === 'word' && at(3).v === '/') || (b.v === '/' && DIFF.test(c.v)) || (b.k === 'gr' && (integ || (c.v === '/' && /^d/.test(at(3).v)) || T[p - 1]?.v === '/')); p++; return w === 'd' && over && !o.plain ? [{t:'up', v:'d'}] : letters(w); }
    if (o.k === 'ch' && CSUB.test(w) && T[p - 1]?.v !== '[') { if (!tight) return null; p++; return [{t:'let', v:w.slice(0, -1)}, {t:'sub', c:[{t:'up', v:w.at(-1)}]}]; }
    if (DIFF.test(w) && !o.plain) { p++; maths++; if (T[p - 2]?.v !== '/' && at().v !== '/') integ = false; return [{t:'up', v:'d'}, {t:'let', v:w[1]}]; }
    if (NAME.test(w) || FN.test(w)) { if (!tight) return null; p++; return [{t:'up', v:w}]; }
    const num = /^(?:num|vul)$/.test(T[p - 1]?.k);
    if (n > 3 || !tight || (little() && !(num ? !/^(?:st|nd|rd|th)$/.test(w) : (w === 'at' || w === 'by') && (tight === 'op' || at(1).k === 'sup')))) return null;
    p++; return letters(w);
  }
  /* one thing to multiply by: a number, a letter, a bracket, a root, a function … */
  function factor(tight, inFn) {
    const t = at();
    if (t.k === 'num') { p++; if (o.k === 'ph' && at().v === 'g') maths++; if (o.k === 'ma' && at().k === 'word' && at().v.length < 3 && !stop(at().v) && /^[a-z]+$/.test(at().v) && !/£/.test(t.v)) maths++; return tail([{t:'num', v:t.v}]); }
    if (t.k === 'vul') { p++; maths++; return tail([{t:'frac', n:[{t:'num', v:VUL[t.v][0]}], d:[{t:'num', v:VUL[t.v].slice(2)}], v:t.v}]); }
    if (t.k === 'gr') { p++; maths++; return tail([{t:/[Α-ΩΔπ∞]/.test(t.v) || (o.k === 'ph' && /^ν/.test(t.v)) ? 'up' : 'let', v:t.v}]); }
    if (t.k === 'sup') { if (/^[⁺⁻⁰]+$/.test(t.v)) return null; const q = p; p++; if (is('√')) { const r = root(); if (r) { maths++; r.ix = small('sup', t.v).c; return tail([r]); } return back(q); } if (at().k !== 'word' || at().v.length > 2) return back(q); const w = at().v; p++; maths++; return tail([small('sup', t.v), {t:'up', v:w}]); }
    if (t.k === 'word') {
      if (!inFn) { const f = func(); if (f) return f; }
      const next = at(1), touch = tight || (next.k === 'sup' || next.k === 'sub' || next.v === '′' || (/^[_^(/]$/.test(next.v) && next.k === 'ch' && !ws(2)) || (ws(1) && at(2).k === 'word' && FN.test(at(2).v)) ? 'on' : '');
      const L = word(touch); if (!L) return null;
      /* f(x), P(X = 3): the brackets belong to the letter */
      if (L.length === 1 && is('(') && /^[fghA-Z]$/.test(L[0].v)) {
        const l = L[0], q = p, m = maths, prob = o.k === 'ma' && !/^\((?:−?[\d.]+|[a-z]), /.test(str.slice(at().i)), g = group(prob && /^[PE]$/.test(l.v), 'on'), list = g?.c.some(x => x.v === ',');
        if (g && (list || /^[fghPEFV]$/.test(l.v))) {
          maths++; if (o.k === 'ma' && ((l.v === 'P' && prob) || (l.v === 'N' && list) || (l.v === 'B' && list && /~|binomial/i.test(str)) || (l.v === 'E' && /^[A-Z]$/.test(FLAT(g.c))))) l.t = 'up';
          L.push(g); L.call = /[fghPE]/.test(l.v) || list;
        } else back(q, m);
      }
      else if (is('(') && (/^[fgh]{2}$/.test(t.v) || (is(')', 2) && at(1).k === 'word' && at(1).v.length === 1))) maths++;   // fg(x)
      const r = tail(L); if (L.call) r.call = true;
      if (r.at(-1)?.v === '′' && is('(')) { const g = group(0, 'on'); if (g) { r.push(g); r.call = true; } }
      return r;
    }
    if (t.k !== 'ch') return null;
    if (is('%') && at(1).v === '(') { p++; const g = group(0, 'on'); if (g) return tail([{t:'num', v:'%'}, g]); p--; return null; }
    const r = root(); if (r) return tail([r]);
    const g = is('|') ? bars() : group(0, tight === 'on' || (o.k === 'ch' && is('[')) ? 'on' : ''); if (g) return tail([g]);
    if (is('…') && (tight === 'op' || is('(', -1) || (tight === 'on' && at(1).k === 'word' && at(1).v.length === 1))) { p++; return [{t:'num', v:'…'}]; }
    return null;
  }
  /* things that touch: 4πε₀r², 2x(x + 1). inFn stops at the next function, so sin x cos x is two pieces */
  function near(inFn) {
    const out = [], q = p; let tight = 'op';
    for (;;) { if (inFn && at().k === 'word' && FN.test(at().v)) break; const f = factor(tight, inFn); if (!f) break; out.push(...f); tight = 'on'; if (f.call && inFn) break; }
    if (!out.length) p = q; return out.length ? out : null;
  }
  /* what goes under a fraction's line */
  function under() {
    const t = at(), q = p;
    if (t.k === 'ch' && /^[([|]$/.test(t.v)) { const g = is('|') ? bars() : group(0, 'on'); return g ? tail([g]) : null; }
    const f = factor('on'); if (!f) return back(q);
    if (f.call || f.some(x => x.t === 'up' && (FN.test(x.v) || x.v === 'd'))) { return f; }
    for (;;) { if (is('(') || is('|') || is('/') || (at().k === 'word' && FN.test(at().v))) break; const x = factor('on'); if (!x) break; f.push(...x); if (x.call) break; }
    return f;
  }
  const one = L => L.length === 1 && L[0].t === 'grp' && (o.k === 'ch' ? /^\($/ : /^[([]$/).test(L[0].o) ? L[0].o : '';   // [HA] is a concentration: the brackets stay
  const ion = x => o.k === 'ch' && x?.t === 'sup' && x.c.at(-1)?.t === 'op';   // MnO₄⁻/Mn²⁺ is a pair of ions, not a fraction
  const frac = (n, d) => { maths++; return {t:'frac', n:one(n) ? n[0].c : n, d:one(d) ? d[0].c : d, np:one(n), dp:one(d)}; };
  /* 4.80 × 10⁻¹⁹/(1.17 × 10⁻²⁶): all of the first number goes over the line, not just its 10⁻¹⁹ */
  function ten() {
    if (at().k !== 'num' || !ws(1) || at(2).v !== '×' || !ws(3) || at(4).v !== '10' || !(at(5).k === 'sup' || is('^', 5))) return null;
    const q = p, m = maths, n = at().v; p += 5; const c = tail([{t:'num', v:'10'}]);
    if (c.length === 2 && (is('/') ? !ws(1) : ws() && is('/', 1) && ws(2))) return [{t:'num', v:n}, {t:'op', v:' × '}, ...c];
    return back(q, m);
  }
  /* a run of things multiplied or divided */
  function term(tight) {
    if (tight === 'op' && T[p - 2]?.v === '×' && T[p - 4]?.v === 'kg') { const u = unitEnd(p); if (u > p) return [unit(u)]; }   // kg × m s⁻²
    const out = []; let from = 0, first = true;   // from: where the part touching the next thing starts
    for (;;) {
      const f = (first && ten()) || factor(first ? tight : 'on'); if (!f) break; first = false; out.push(...f);
      while (is('/') && !ws(1)) { const q = p, m = maths; p++; const n = out.slice(from), d = n.length && under(); if (!d || ion(n.at(-1)) || n.some(x => x.t === 'txt')) { back(q, m); break; } out.splice(from, out.length, frac(n, d)); if (at().k === 'sup') tail(out); }
      /* past a space: a unit, a function, dx, eˣ, or a slash with space round it */
      if (ws()) {
        const l = out.at(-1), num = /^(?:num|frac|root|grp|sup)$/.test(l?.t) || l?.v === 'π', sure = at(1).k === 'word' && at(1).v.length > 1 && at(2).k === 'sup';
        const u = num || out.length === 1 || sure ? unitEnd(p + 1) : unitEnd(p + 1, true);
        if (u > p + 1 && !(T[u]?.k === 'ws' && /^[=≈<>≤≥]$/.test(T[u + 1]?.v) && !num)) { p++; out.push({t:'op', v:' '}); const x = unit(u); out.push(x); break; }
        const n = at(1);
        if (is('/', 1) && ws(2)) { const q = p, m = maths; p += 3; const d = term('op'); if (d && !d.some(x => x.t === 'txt')) { out.splice(0, out.length, frac([...out], d)); from = 0; continue; } back(q, m); }
        if (n.k === 'word' && (FN.test(n.v) || (DIFF.test(n.v) && !o.plain) || (n.v === 'e' && (at(2).v === '^' || at(2).k === 'sup')) || (o.vec && /^[ijk]$/.test(n.v) && out.at(-1)?.t === 'root') || (/^[PE]$/.test(n.v) && at(2).v === '(' && o.k === 'ma'))) { p++; out.push({t:'op', v:' '}); if (DIFF.test(n.v)) from = out.length; continue; }
        if (at(1).v === '(' && (integ || (l?.t === 'frac' && l.n[0]?.v === 'd'))) { const q = p; p++; const g = group(0, 'on'); if (g) { back(q + 1); out.push({t:'op', v:' '}); from = out.length; continue; } back(q); }
        break;
      }
    }
    return out.length ? out : null;
  }
  /* terms joined by + − = < and the like, each with the same space on both sides */
  function expr(on) {
    const q0 = p, m0 = maths, out = [];
    const sign = () => { if (at().k === 'ch' && /^[−+±∓-]$/.test(at().v) && !ws(1) && at(1).k !== 'end') { out.push({t:'op', v:at().v === '-' ? '−' : at().v, un:1}); p++; return true; } return false; };
    const big = () => { if (is('∫')) { p++; maths++; integ = true; out.push(...tail([{t:'int'}])); if (ws()) { p++; out.push({t:'op', v:' '}); } } else if (at().v === 'Σ' && (ws(1) || is('_', 1))) { p++; maths++; out.push(...tail([{t:'up', v:'Σ'}])); if (ws()) { p++; out.push({t:'op', v:' '}); } } };
    if (!p && at().k === 'ch' && /^[+−]$/.test(at().v) && ws(1)) { out.push({t:'op', v:at().v + ' '}); p += 2; }
    sign(); big(); sign();
    const n0 = out.length, first = term(on || start()); if (!first) { if (out.some(x => x.t === 'int')) return out; return back(q0, m0); } out.push(...first);
    for (;;) {
      const q = p, m = maths, n = out.length, s = ws(); if (s) p++;
      const op = at(); if (op.k !== 'ch' || !BIN.test(op.v) || (s && !ws(1)) || (!s && ws(1)) || (op.v === ':' && !s) || (op.v === '·' && s) || (op.v === '-' && !s && !tightMinus())) { p = q; break; }
      p++; if (s) p++;
      if (SIGN.test(op.v)) maths++;
      out.push({t:'op', v:s ? ` ${AS[op.v] || op.v} ` : AS[op.v] || op.v});
      sign(); big(); sign();
      const x = term('op'); if (!x && out.at(-1)?.t !== 'int' && out.at(-2)?.t !== 'int') { out.length = n; back(q, m); break; }
      if (x) out.push(...x);
    }
    return out.length > n0 ? out : back(q0, m0);
  }
  /* x-1 is a sum, x-axis isn't */
  const tightMinus = () => { const a = T[p - 1], b = at(1); return !!a && /^(?:num|sup|word)$|^ch$/.test(a.k) && (a.k !== 'word' || a.v.length === 1) && (b.k === 'num' || (b.k === 'word' && b.v.length === 1) || b.v === '('); };
  /* a word can only start a sum when an operator follows: "mv = 6", "AB = 5" */
  const start = () => { const j = ws(1) ? 2 : 1, n = at(j); if (at().k === 'word' && T[p - 1]?.k === 'ws' && T[p - 2]?.v === '=' && /^[a-zA-Z]{2,3}$/.test(at().v) && !little() && !/^(?:word|ch)$/.test(at(2).k === 'word' ? 'word' : '')) { maths++; return 'on'; } if (at().k === 'word' && at().v.length > 1 && at().v.length < 4 && at(1).k === 'gr' && !stop(at().v)) return 'on'; return at().k === 'word' && at().v.length > 1 && n.k === 'ch' && SIGN.test(n.v) && (j === 1 || at(3).k === 'ws') ? 'on' : ''; };

  const out = [];   // {maths, nodes} or {text}
  const text = v => { const l = out.at(-1); if (l && 'text' in l) l.text += v; else out.push({text:v}); };
  while (p < T.length) {
    const t = at(), q = p, before = T[p - 1];
    if (t.k === 'ws' || t.k === 'lit' || (before?.k === 'word' && before.v.length > 1 && t.k === 'num' && at(1).v === '/') || (before && t.k === 'word' && (before.k === 'word' || before.k === 'num' || (/^['’]$/.test(before.v) && T[p - 2]?.k === 'word')))) { text(t.v); p++; continue; }
    /* (a), (ii): a part of a question, not a letter in brackets */
    if (t.v === '(' && (!before || before.k === 'ws') && at(1).k === 'word' && /^(?:[a-h]|i{1,3}|iv|v)$/.test(at(1).v) && is(')', 2) && (at(3).k === 'ws' || at(3).k === 'end') && !(at(4).k === 'ch' && SIGN.test(at(4).v))) { text(`(${at(1).v})`); p += 3; continue; }
    /* a unit with no number in front: "in m s⁻¹", "km/h", "μF means" */
    if (/^[μµ]$/.test(t.v) && o.k === 'ph' && at(1).k === 'word' && at(1).v.length < 3 && UNIT.test(at(1).v) && at(1).v !== 'mg' && (ws(2) || at(2).k === 'end')) { out.push({unit:unit(p + 2).v}); continue; }
    if (T[p - 2]?.v === 'in' && before.k === 'ws') { const e = unitEnd(p), v = T.slice(p, e).map(x => x.v).join(''); if (/^(?:[cdk]m|mm)[²³]$|^[kM]Ω$/.test(v) || (o.k === 'ph' && /^m[²³]$/.test(v))) { out.push({unit:unit(e).v}); continue; } }   // "in cm²", "in kΩ"
    if (o.k === 'ph' && t.k === 'sup' && at(1).k === 'sub' && /^(?:word|gr)$/.test(at(2).k)) { text(t.v + at(1).v + at(2).v); p += 3; continue; }   // a nuclide: ⁹²₃₆Kr
    /* α, β and γ on their own are particles and rays, unless it's an angular acceleration or a gas's γ */
    if (o.k === 'ph' && /^[αβγ]$/.test(t.v) && !/[ωθ]|for air|adiabat|angular|relativ|lorentz/i.test(o.s) && !/^(?:sup|sub)$/.test(at(1).k)) {
      const sum = /^[=≈<>≤≥×÷+−±/^_∝]$/; if (!sum.test(at(ws(1) ? 2 : 1).v) && !(before?.k === 'ws' && (sum.test(T[p - 2]?.v) || /^(?:find|calculate|where|angle|coefficient)$/i.test(T[p - 2]?.v)))) { text(t.v); p++; continue; }
    }
    const u = unitEnd(p, true); if (u > p) { const v = unit(u).v; if (SPEED.test(v) || /[⁻]/.test(v)) { out.push({unit:v}); continue; } p = q; }
    maths = 0; const eq = is('=') && ws(1) && (!before || before.k === 'ws'); if (eq) p += 2;
    const x = expr();
    if (x && maths && !(o.need && !o.need(x, eq))) { out.push({nodes:eq ? [{t:'op', v:' = '}, ...x] : x, raw:T.slice(q, p).map(k => k.v).join('')}); continue; }
    /* not maths after all. A number, or a bracket with only text in it, goes back as text, one token at a time */
    back(q); text(t.v); p++;
    if (t.k === 'num' || (t.k === 'ch' && t.v === ')')) { while (is('…') || is('°') || is('%')) { if (is('°') && /^[CF]$/.test(at(1).v)) break; text(at().v); p++; } const j = ws() ? 1 : 0, e = unitEnd(p + j); if (e > p + j && (j || (t.k === 'num' && (T[p].v.length > 1 || T[p].v === '°' || e > p + 1)))) out.push({unit:unit(e).v}); }
  }
  return out;
}

/* ---------- setting ---------- */
const FLAT = L => L.map(x => x.t === 'frac' ? (x.v ? x.v : `${x.np ? `(${FLAT(x.n)})` : FLAT(x.n)}/${x.dp ? `(${FLAT(x.d)})` : FLAT(x.d)}`) : x.t === 'root' ? x.v + (x.par ? `(${FLAT(x.c)})` : FLAT(x.c)) : x.t === 'grp' ? x.o + FLAT(x.c) + x.e : x.t === 'sup' || x.t === 'sub' ? '' : esc(x.v ?? '')).join('');
const TALL = (L, deep) => L.some(x => (x.t === 'frac' && !(deep && x.v)) || ((x.t === 'root' || x.t === 'grp') && TALL(x.c, deep)));
/* Its own tags (m-x, m-f …), so none of the page's rules for span, b or i touch it. The look is in css/style.css.
   m-h holds what the drawing stands in for (the slash, brackets a line replaces), so copying still gives the sum */
const hid = s => `<m-h>${s}</m-h>`;
const SHUT = {'(':')', '[':']'}, EDGE = {'(':'', '[':' class="sq"', '|':' class="bar"'};
/* a power and a subscript on the same thing, one above the other */
const lims = (s, o, far) => { const f = {...o, flat:1}, of = t => { const x = s.find(x => x.t === t); return x ? set(x.c, f) : ''; }; return `<m-l${far ? ' class="far"' : ''}><m-n>${of('sup')}</m-n><m-n>${of('sub')}</m-n></m-l>`; };
const isTail = x => x?.t === 'sup' || x?.t === 'sub', TAG = {sup:'m-u', sub:'m-b'};
/* the powers and subscripts from L[i] on: [html, how many] */
function tails(L, i, o, far) {
  let h = '', n = 0;
  while (isTail(L[i + n])) { const a = L[i + n], b = L[i + n + 1]; if (isTail(b) && b.t !== a.t) { h += lims([a, b], o, far); n += 2; } else { h += far ? lims([a], o, far) : `<${TAG[a.t]}>${set(a.c, {...o, flat:1})}</${TAG[a.t]}>`; n++; } }
  return [h, n];
}
/* Vectors. With i and j about, the letters they are set equal to are vectors as well: bold, or with an arrow when it's two (AB).
   ai + bj and (a + 2)i are left alone: those letters are numbers. V collects what was found, for the rest of the text */
const isI = (x, o) => x.t === 'let' && (o.vk ? /^[ijk]$/ : /^[ij]$/).test(x.v), hasI = (L, o) => L.some(x => isI(x, o) || (x.t === 'grp' && x.o !== '|' && hasI(x.c, o)) || (x.t === 'frac' && hasI(x.n, o)));
const CAP = x => x?.t === 'let' && /^[A-Z]$/.test(x.v), VL = /^[abcdfpqrsuvwFRPQW]$/;
function vectors(L, o, V, on) {
  for (const x of L) { if (isI(x, o)) x.b = 1; if (x.t === 'grp' && x.o === '|') vectors(x.c, o, V); if (x.t === 'root') vectors(x.c, o, V); }
  if (!on && !hasI(L, o)) return;
  let from = 0; for (let i = 0; i <= L.length; i++) if (i === L.length || (L[i].t === 'op' && /[−+=≈]/.test(L[i].v))) {
    const T = L.slice(from, i), num = hasI(T, o); from = i + 1;
    T.forEach((x, j) => {
      if (x.t === 'grp' && x.o !== '|' && (!num || hasI(x.c, o))) vectors(x.c, o, V, !num);
      if (x.t === 'frac') vectors(x.n, o, V, !num);
      if (num || x.t !== 'let' || x.b) return;
      if (CAP(x) && CAP(T[j + 1])) { x.a = T[j + 1].v; T[j + 1].b = -1; V.add(x.v + x.a); }
      else if (VL.test(x.v)) { x.b = 1; V.add(x.v); }
    });
  }
}
const L_EQ = x => x?.t === 'op' && /=/.test(x.v);
const named = (L, V) => L.forEach((x, i) => { if (x.c && x.t !== 'sub' && x.t !== 'sup') named(x.c, V); if (x.n) { named(x.n, V); named(x.d, V); } if (x.t !== 'let' || x.b) return; if (V.has(x.v) && !(L[i + 1]?.t === 'let' && L[i + 1].b === 1)) x.b = 1; else if (CAP(x) && CAP(L[i + 1]) && V.has(x.v + L[i + 1].v)) { x.a = L[i + 1].v; L[i + 1].b = -1; } });
/* the number e has a power on it. In physics e² is a charge squared */
const expo = (x, n, o) => x.v === 'e' && n?.t === 'sup' && !(o.k === 'ph' && n.c.length === 1 && n.c[0].v === '2');
/* o: {it: letters in italics, vk: k is a unit vector too, flat: no stacking (inside a power), deep: inside a fraction} */
function set(L, o) {
  let h = '';
  for (let i = 0; i < L.length; i++) {
    const x = L[i], n = L[i + 1];
    if (x.t === 'let') {
      let v = x.v, j = i;
      if (x.b === -1) continue;
      if (x.a) { h += `<m-a><m-i>${v}${x.a}</m-i></m-a>`; continue; }
      if (x.b) { h += `<m-v>${v}</m-v>`; continue; }
      if ((expo(x, n, o) && o.it) || (v === 'H' && n?.t === 'sub' && n.c.length === 1 && /^[01]$/.test(n.c[0].v) && o.k === 'ma')) { h += v; continue; }
      while (L[j + 1]?.t === 'let' && !L[j + 1].b && !L[j + 1].a && !expo(L[j + 1], L[j + 2], o)) v += L[++j].v;
      i = j; h += o.it ? `<m-i${/f$/.test(v) && (L[j + 1]?.t === 'grp' || L[j + 1]?.v === '′') ? ' class="f"' : ''}>${esc(v)}</m-i>` : esc(v);
    }
    else if (x.t === 'int') { const [t, k] = tails(L, i + 1, o, true); h += '<m-s>∫</m-s>' + t; i += k; }
    else if (x.v === 'Σ' && n?.t === 'sub' && L[i + 2]?.t === 'sup' && !o.flat) { const q = {...o, flat:1}; h += `<m-z><m-n>${set(L[i + 2].c, q)}</m-n><m-s>Σ</m-s><m-d>${set(n.c, q)}</m-d></m-z>`; i += 2; }
    else if (isTail(x)) { const [t, k] = tails(L, i, o); h += t; i += k - 1; }
    else if (x.t === 'frac') {
      const num = L => L.every(y => y.t === 'num'), side = (c, par, q) => (par ? (q.flat ? par : hid(par)) : '') + set(c, q) + (par ? (q.flat ? SHUT[par] : hid(SHUT[par])) : '');
      if (x.v && o.deep && !o.flat) h += x.v;
      else if (o.flat) h += side(x.n, x.np, {...o, flat:1}) + '/' + side(x.d, x.dp, {...o, flat:1});
      else h += `<m-f${num(x.n) && num(x.d) ? ' class="num"' : ''}><m-n>${side(x.n, x.np, {...o, deep:1})}</m-n>${hid('/')}<m-d>${side(x.d, x.dp, {...o, deep:1})}</m-d></m-f>`;
    }
    else if (x.t === 'root') h += o.flat ? x.v + (x.par ? '(' : '') + set(x.c, o) + (x.par ? ')' : '') : `${x.v === '√' && !x.ix ? '' : `<m-u class="ix">${x.ix ? set(x.ix, {...o, flat:1}) : x.v === '∛' ? 3 : 4}</m-u>`}<m-r>${hid(x.v + (x.par ? '(' : ''))}${set(x.c, o)}${x.par ? hid(')') : ''}</m-r>`;
    else if (x.t === 'grp') {
      /* (3/2)kT: the fraction's line does the brackets' job */
      const only = x.o === '(' && x.c.length === 1 && x.c[0].t === 'frac' ? x.c[0] : null, prev = L[i - 1];
      if (only && !o.flat && n && !isTail(n) && n.t !== 'frac' && !(n.t === 'grp' && n.c.length === 1) && (!prev || prev.t === 'op') && !(n.t === 'op' && n.v !== ' ') && [...only.n, ...only.d].every(y => y.t === 'num')) { h += hid('(') + set(x.c, o) + hid(')'); continue; }
      if (o.flat || !TALL(x.c, o.deep) || !(x.o in EDGE)) { h += esc(x.o) + set(x.c, o) + esc(x.e); continue; }
      const [t, k] = tails(L, i + 1, o, x.o === '['); i += k;
      h += `${t ? '<m-t>' : ''}<m-g${EDGE[x.o]}>${hid(x.o)}${set(x.c, o)}${hid(x.e)}</m-g>${t}${t ? '</m-t>' : ''}`;
    }
    else h += x.t === 'say' ? prose(x.v, o) : x.t === 'txt' || (x.v === ' ' && n?.t === 'txt') ? esc(x.v).replace(/ /g, NB) : esc(x.v);   // a number and its unit stay on one line
  }
  return h;
}

/* a whole sum. It breaks across lines before an equals sign if it can: each piece between them holds together unless it's long */
const REL = /^ [=<>≤≥≈≠≡→⇒⇔∼] $/;
function run(L, o, pre = '', post = '') {
  const parts = [[]]; for (const x of L) { if (x.t === 'op' && REL.test(x.v)) parts.push([{t:'op', v:x.v.trim() + '\u00a0'}]); else parts.at(-1).push(x); }
  if (!parts[0].length) parts.shift();
  const out = parts.map(c => { const h = set(c, o); return FLAT(c).length < 30 ? `<m-k>${h}</m-k>` : h; });
  if (out.length > 1 && (FLAT(L).length < 17 || (FLAT(parts[0]).length < 6 && FLAT(parts[1]).length < 28))) out.splice(0, 2, `<m-k>${out[0]} ${out[1]}</m-k>`);   // a line never ends "… the curve y"
  const body = t => t ? `<m-p>${esc(t)}</m-p>` : '';
  if (pre) out[0] = `<m-k>${body(pre)}${out[0]}</m-k>`;
  if (post) out.push(`<m-k>${out.pop()}${body(post)}</m-k>`);
  return out.join(' ');
}

/* a letter on its own in a sentence is a variable: "find k", "supports at A and C". Not the word a, nor a part label like (a) */
/* In physics m, s, V, T and the rest are units as often as they are letters, so those need a word beside them that says which */
const UNITISH = /[msgACNTVW]/, LABEL = /\b(?:star|section|paper|type|class|planet|vitamin|option|part|group|grade|hepatitis) $/i;
const PH1 = /(?:^|[.:;(] ?|\b(?:of|at|by|is|are|on|with|find|and|or|for|against|where|if|happens to|into it|increase|increasing|decrease|decreasing|keep|double|doubles|when|gradient|intercept|acceleration|weight|slope|difference|pd|emf|mass|charge|current|force|speed|velocity|radius|length|height|time|distance|area|volume|tension|period|angle|side|sides|each|constant|than|give|gives|value|between|from|record|plot|measure|calculate|use|how|do|shows?|larger|smaller|higher|lower|bigger|greater|same|graph|proportional to|in terms of|uncertainty in|% in|without) |[×÷=+−∝] )$/i;
const PH2 = /^(?:[.,;:?)]| ?$| \(| (?:and|is|of|to|for|from|with|at|in|by|against|then|on|has|gives|when|→|or|are|go|goes|into) )/;
/* a quantity does things a unit can't ("V rises", "the V axis", "N lines"), or it's named or listed first: "mass m", "the extension, x, of", "in terms of F, L, A and ΔL" */
const DOES = /^ (?:axis|rises|falls|stays|increases|decreases|doubles|halves|drops|varies|isn[’']t|doesn[’']t)\b/, DOES2 = /^ (?:must|all|constant|zero|lines|turns|atoms|nuclei|molecules)\b/;
const NAMED = /\b(?:mass|charge|current|force|speed|velocity|tension|period|volume|area|weight|time|temperature|capacitance|displacement|pd|emf) $/i;
const LISTED = /(?:\b(?!met|sec|gram|newt|volt|amp|coul|tesl|watt|joul|kelv)[a-z]{3,}|(?:^|[ (])(?:[BDEILMPQRXYZa-fh-lnp-rt-zα-ωΔ]|\S[₀-₉])), $|\bin terms of [^.?!]*, $/;
/* kg, m, s and A: a list of four units, or of three if one of them can't be anything else */
const ONEOF = '(?:kg|mol|cd|Pa|Hz|rad|[gmsAKNJWVCT]|Ω|°C)', ROW = new RegExp(`(?:^|[^\\w’'])((?:${ONEOF}(?:, and |, | and | or )){2,}${ONEOF})(?![\\w’'])`, 'g');
const units = s => [...s.matchAll(ROW)].some(m => /kg|mol|cd|Pa|Hz|rad|Ω|°/.test(m[1]) || m[1].split(/, | and | or /).length > 3);
const NOTPTS = /^(?:IQR|SI|ANS|SD|SE|KE|PE|LHS|RHS|HCF|LCM|OK|UK|US|USA|TV|OR|AND|NOT|IS|IT|IF|TO|OF|ON|NO|SO|DO|BE|AS|AT|BY|CDF|PDF|PMCC|AQA|OCR|PM|AM|XP)$/;
/* was: what the page has just before this piece of text */
function prose(t, o, end = true, was = '') {
  let s = t; if (o.k === 'ch') return esc(s).replace(/\[?[A-Za-z]+/g, w => CSUB.test(w) ? `${w.slice(0, -1)}<m-b>${w.at(-1)}</m-b>` : w);
  if (!o.it) return esc(s);
  if (o.k === 'ma') s = s.replace(/ ~ /g, ' ∼ ').replace(/\((−?[\w.½¼]+), (−?[\w.½¼]+)\)/g, `($1,${NB}$2)`);
  let h = '', at = 0, last = -9;   // last: where the letter before this one ended, if it was in italics
  for (const m of s.matchAll(/[\p{L}\p{N}’'&\/°-]+/gu)) {
    const w = m[0], c = w[0], i = m.index, pre = s.slice(0, i), post = s.slice(i + w.length);
    /* AB, triangle PQR: points, in italics too. After "Find", among vectors, it's the vector */
    if (o.k === 'ma' && /^[A-Z]{2,4}$/.test(w) && !NOTPTS.test(w) && !/(?:(?:^| )(?:an?|the)|normal|binomial) $/i.test(pre) && (w.length === 2 || /\b(?:triangle|angle|sector|parallelogram|rectangle|square|rhombus|trapezium|quadrilateral|kite) $/i.test(pre) || /^(?:ABCD?|PQRS?|OABC?)$/.test(w))) {
      const v = w.length === 2 && /(?:Find|vector) $/.test(pre) && o.V && [...o.V].some(x => x.length === 2);
      h += esc(s.slice(at, i)) + `<m-x>${v ? '<m-a>' : ''}<m-i>${w}</m-i>${v ? '</m-a>' : ''}</m-x>`; at = i + w.length; continue;
    }
    if ((o.k === 'ma' ? /^(?:xy|uv|kx|kP|kt|mg|ma|mv|ax|ab)$/ : /^(?:hf|mv|rv|QV|IR|RC|BQ|BA|pV|mg|mgh|FA)$/).test(w)) { h += esc(s.slice(at, i)) + `<m-x><m-i>${w}</m-i></m-x>`; at = i + w.length; continue; }
    if (w.length > 1 ? !(/^[a-zA-Z]-(?:axis|axes|value|coord|intercept|direction|component)/.test(w) || (o.k === 'ma' && /^[A-Z]’s$/.test(w))) : !/[a-zA-Z]/.test(w) || /^\.[a-z]/.test(post) || /[a-z]\.$/.test(pre)) continue;
    if (w.length === 1) {
      const pair = /[A-Za-z]–$/.test(pre) || /^–[A-Za-z](?![A-Za-z])/.test(post);   // an I–V graph, but the H–R diagram
      if (c === 'I' && !pair && !/^ [=∝≈] /.test(post) && !(o.k === 'ph' && (DOES.test(post) || ((/(?:\b(?:currents?|intensity|and|of|against|from|by|finger|thumb|record|plot|shows|happens to) |[×÷=+−∝] )$/i.test(pre) || (i === last + 2 && /, $/.test(pre))) && PH2.test(post + ' '))))) continue;
      if ((/^[A-Z]$/.test(c) && !pair && /(?:^| )[Aa]n? $/.test(pre)) || (/[UV]/.test(c) && /[Tt]he $/.test(pre))) continue;   // a U shape
      if (/(?:^|[^\p{L}\p{N}]|\p{L}\p{L})\($/u.test(pre) && /^\)/.test(post)) continue;   // (a), or value(s)
      if (c === 'a' && (!end && /^\s*$/.test(post) || !/^\s*(?:[.,;:?)=]|$)|^ (?:and|or|is|in terms|against|to \d|to (?:be|the nearest)|when|for|from|by|with|if|at|are|so|then|but|on|than) /.test(post + ' '))) continue;
      if (c === 'A' && (/^ level/.test(post) || !(/^\s*(?:[.,;:?)=”’]|$)|^ (?:and|or|is|to|has|given [A-Z]|at|on|in|with|from|for|by|are|than|then|when|where|but|so|does|will|would|can|cannot|moves|lies|acts|hits|meets|only|nor|if|as|of|reaches|passes)\b/.test(post) || /\b(?:at|from|to|about|of|through|and|or|on|between|near|point|event|events|not|over|than) $/.test(pre)))) continue;
      if (/\d $/.test(pre) || LABEL.test(pre) || (pair && /H–R/.test(s.slice(Math.max(0, i - 2), i + 3)))) continue;
      if (o.k === 'ma' && ((c === 'N' && /^ [ms]\b/.test(post)) || (/[ms]/.test(c) && /(?:^| )N $/.test(pre)))) continue;   // N m, N s
      if (o.k === 'ph' && !pair && !/^ [=∝≈×÷+−<>] /.test(post)) {
        if (/[JK]/.test(c) || /[⁻¹²³] (?:or|and|with) $/.test(was + pre) || (UNITISH.test(c) && /\bunits?\b[^.?!]*$/i.test(pre) && !/\bper unit\b/i.test(pre)) || /^ waves?\b/.test(post) || (c === 'U' && /pside-down $/.test(pre))) continue;   // N C⁻¹ or V, a P wave, a U shape
        if (/[udscbt]/.test(c) && (/(?:→|\bquarks?) $/.test(pre) || /^ →/.test(post))) continue;
        if (UNITISH.test(c) && !DOES.test(post) && !DOES2.test(post) && !NAMED.test(pre) && !((PH1.test(was + pre) || LISTED.test(was + pre) || (i === last + 2 && /, $/.test(pre))) && PH2.test(post + ' '))) continue;
      }
    }
    h += esc(s.slice(at, i)) + (o.V?.has(c) || (o.vec && (o.vk ? /[ijkFR]/ : /[ijFR]/).test(c)) ? `<m-x><m-v>${c}</m-v></m-x>` : `<m-x><m-i>${c}</m-i></m-x>`); at = last = i + 1;
    if (w.length > 1 && w[1] === '-') { h += '-\u2060'; at++; }   // x-axis stays in one piece
  }
  return h + esc(s.slice(at));
}

/* ---------- what the rest of the app calls ---------- */
const NUMS = L => L.every(y => y.t === 'num' || y.t === 'op' && y.un);
const sum = x => x.some(y => y.t === 'op' && /=/.test(y.v)) || !(function f(L) { return L.some(y => y.t === 'frac' ? !NUMS(y.n) && !NUMS(y.d) && !y.n.some(z => z.t === 'sub') : y.c && f(y.c)); })(x);
const HARD = x => x.some(y => y.t === 'frac' || y.t === 'root' || ((y.t === 'grp' || y.t === 'sup' || y.t === 'sub') && HARD(y.c)));
/* U + n → Ba + Kr + 3n: elements, not letters multiplied together */
const FISSION = /→.*\b(?:He|Li|Be|Na|Al|Si|Fe|Co|Ni|Kr|Rb|Sr|Zr|Mo|Tc|Te|Xe|Cs|Ba|La|Tl|Pb|Bi|Po|Rn|Ra|Th|Np|Pu|Am)\b/;
/* HNO₃/H₂SO₄: two chemicals used together, not one over the other */
export const EL = '(?:He|Li|Be|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Sc|Ti|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr|Rb|Sr|Zr|Ag|Cd|Sn|Xe|Cs|Ba|Pt|Au|Hg|Pb|[HBCNOFPSKVIRXUA])';
const LOW = '(?:[₂-₉]|[₁-₉][₀-₉])?', MIX = `(?:${EL}${LOW}|\\((?:${EL}${LOW})+\\)${LOW})+(?:[²³⁴]?[⁺⁻])?`, BOTH = new RegExp(`(^|[^\\w₀-₉⁰-⁹])(${MIX})/(?=${MIX}(?![\\wα-ω₀₁]))`, 'g');
const charged = L => L.some((x, i) => x.t === 'sup' && x.c.length && x.c.every(y => y.t === 'op' && /[+−]/.test(y.v)) || (x.t === 'grp' && charged(x.c)));
/* how a subject's text is set: maths and physics in full; chemistry's sums with upright letters; elsewhere only what's typed with ^ or √ */
export function kind(k) {
  if (k === 'ma' || k === 'ph' || k === 'ch') return k;
  const n = SUBJ[k]?.name || ''; return /math|mechanic|statistic/i.test(n) ? 'ma' : /physic|engineer|electron/i.test(n) ? 'ph' : /chem/i.test(n) ? 'ch' : '';
}
const seen = new Map();
/* where a line can't break: before a dot between two things, inside a number like 1.6 × 10⁻¹⁹, or between an equals sign and its number */
const hold = h => h.replace(/ · /g, NB + '· ').replace(/(\d) × (?=10(?:[⁰¹²³⁴-⁹⁻]|<m-u))/g, `$1${NB}×${NB}`).replace(/ = (?=[−\d])/g, ` =${NB}`)
  .replace(/\b([A-Z][a-z]?–)(?=[A-Z][a-z]?\b)/g, '$1\u2060').replace(/\([\d.,]+ [×÷+−→] [\d.,]+(?: =[ \u00a0][\d.,]+)?\)/g, m => m.length < 19 ? m.replace(/ /g, NB) : m);
/* text for the page, as HTML. k: the subject key it belongs to */
/* V: the letters in it that are vectors, when it hasn't got i and j to show they are: 'a b AB' */
export function show(s, k, V) {
  s = String(s ?? ''); if (!s) return '';
  const m = kind(k); if (!m && !/[\^√_]/.test(s)) return hold(esc(curly(s)));
  const key = m + (V || '') + '\n' + s; let h = seen.get(key);
  if (h == null) { h = hold(typeset(s, m, V)); if (seen.size > 600) seen.clear(); seen.set(key, h); }
  return h;
}
function typeset(s, m, V) {
  s = curly(s); if (m === 'ch') s = s.replace(BOTH, '$1$2∕');
  const o = {k:m, it:m === 'ma' || m === 'ph', plain:!(m === 'ma' || m === 'ph')};
  if (m === 'ph' && (/\bprefix/i.test(s) || units(s))) o.it = false;   // the prefixes k, M and G are upright, and so are kg, m, s
  o.s = s;
  o.vec = m === 'ma' && /(?:^|[^A-Za-z])[a-z]?j(?![\w’'])|\b[ij] (?:part|component|direction)/.test(s); o.vk = o.vec && /[ij] [+−] (?:\([^()]*\)|[\d.√½]*[a-z]?)k(?!\w)/.test(s);
  if (o.plain) o.need = m === 'ch' ? (x, eq) => HARD(x) && (eq || sum(x) || /Δ/.test(FLAT(x))) && !charged(x) && !/[A-Za-z]-?[A-Za-z]{4,}/.test(FLAT(x)) || /[\^_]/.test(s) : x => HARD(x) || x.some(y => y.t === 'sup' || y.t === 'sub');
  const L = []; for (const line of s.split('\n')) { if (L.length) L.push({text:'\n'}); try { L.push(...reader(line, o)); } catch (e) { L.push({text:line}); } }
  if (o.vec) {
    o.V = new Set(); const R = L.filter(x => x.nodes).map(x => x.nodes); for (const x of R) vectors(x, o, o.V);
    for (const x of R) if (!x.some((y, i) => y.t === 'num' && L_EQ(x[i - 1]) && (!x[i + 1] || L_EQ(x[i + 1]) || x[i + 1].v === ' '))) { named(x, o.V); if (x.some(y => y.a)) vectors(x, o, o.V, true); }
  }
  if (V) { o.V = new Set(V.split(' ')); for (const x of L) if (x.nodes) named(x.nodes, o.V); }
  L.forEach((x, i) => {
    if (!x.nodes) return; const a = L[i - 1], b = L[i + 1];
    const m = a && 'text' in a && /(?:^|\s)([(“‘]+)$/.exec(a.text); if (m) { x.pre = m[1]; a.text = a.text.slice(0, -m[1].length); }
    const n = b && 'text' in b && /^[.,;:?!)’”%]+(?=\s|$)/.exec(b.text); if (n) { x.post = n[0]; b.text = b.text.slice(n[0].length); }
  });
  return L.map((x, i) => x.unit ? esc(x.unit).replace(/ /g, NB) : x.nodes ? `<m-x role="img" aria-label="${esc(spoken(x.raw))}">${run(x.nodes, charged(x.nodes) || (o.k === 'ph' && FISSION.test(x.raw)) ? {...o, it:false} : o, x.pre, x.post)}</m-x>` : prose(x.text, o, !L[i + 1] || L[i + 1].text === '\n', L[i - 1]?.unit || (L[i - 1]?.nodes ? 'x' + (L[i - 1].post || '') : ''))).join('').replaceAll('∕', '/');
}
/* the same, over more than one line */
export const lines = (s, k) => rows(s, k).join('<br>');
/* things set apart by a wide gap ("h = 6.63 × 10⁻³⁴ J s    c = 3.00 × 10⁸ m s⁻¹") stay apart, and each keeps to one line where it fits */
const rows = (s, k) => { const H = show(s, k).split('\n'); return String(s ?? '').split('\n').map((t, i) => / {3}/.test(t) ? t.split(/ {3,}/).map(x => `<span class="bit">${show(x, k)}</span>`).join(' ') : H[i]); };
/* a model answer: its bullet points as a list, an essay's paragraphs with space between them, and lines of working kept together */
export function passage(s, k) {
  const T = String(s ?? '').split('\n'), H = rows(s, k), dot = /^•\s*/, long = t => t.length > 140, plain = T.filter(t => !dot.test(t)), apart = plain.filter(long).length * 2 >= plain.length, out = [];
  T.forEach((t, i) => {
    const is = dot.test(t) ? 'ul' : 'p', last = out.at(-1), h = is === 'ul' ? `<li>${H[i].replace(dot, '')}</li>` : H[i];
    if (last?.is === is && (is === 'ul' || !apart && !long(t) && !last.long)) last.h += (is === 'ul' ? '' : '<br>') + h;
    else out.push({is, h, long:long(t)});
  });
  return out.map(x => `<${x.is}>${x.h}</${x.is}>`).join('');
}
/* ---------- read aloud ----------
   A sum in words: "x² − 3" is "x squared minus 3", "dy/dx" is "d y by d x", "5 m s⁻²" is "5 m per s squared" */
const few = v => [...v].map(c => SUP[c] ?? SUB[c] ?? c).join('').replace(/−/g, ' minus ').replace(/\+/g, ' plus ');
const pow = v => v === '2' ? ' squared' : v === '3' ? ' cubed' : ' to the power ' + v;
const SAY = [
  [/(^|[^\w)])([⁰¹²³⁴-⁹ⁿ]+)C([₀-₉ᵣ]+)/g, (m, a, n, r) => `${a}${few(n)} choose ${few(r)} `], [/(\d|\b[nmr]|[nr]\))!(?=[\s/)(×+−=,.?]|$)/g, '$1 factorial'], [/ (s|kg|m|cm|dm|mm|mol|K|C|A|T|N|J|W|F|Hz|Mpc|h)⁻([¹²³⁴])(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (m, u, n) => ` per ${u}${n === '¹' ? '' : pow(SUP[n])}`], [/\b(c?m|km|mm)\/(s|h)\b/g, '$1 per $2'], [/\bd(²?)([a-zA-Zθ])\/d([a-zθ])(²?)/g, (m, a, y, x, b) => ` d ${a ? '2 ' : ''}${y} by d ${x}${b ? ' squared' : ''} `],
  [/Σ_\(([^()]*)\)\^\(?(\w+)\)?/g, ' the sum from $1 to $2 of '], [/([∫\]])([₀-₉₋ₐ-ₜ]+)(?:\^\(([^()]*)\)|([⁰¹²³⁴-⁹⁻ⁿᵉ]+))/g, (m, s, a, c, b) => `${s} from ${few(a)} to ${c || few(b)}${s === '∫' ? ' of' : ''} `], [/∫ from/g, ' the integral from'], [/∫/g, ' the integral of '], [/log([₀-₉]+)/g, (m, b) => `log base ${few(b)} of `], [/\|([^|]+)\|/g, ' the size of $1,'],
  [/(^|[\s(=+−×÷/])([ⁿᵐ³⁴⁵])√/g, (m, a, v) => `${a} the ${v === '³' ? 'cube' : SUP[v] + 'th'} root of `], [/\^\(([^()]*)\)/g, (m, v) => ` to the power ${few(v)},`], [/\^(-?\w+)/g, (m, v) => pow(v)], [/[⁰¹²³⁴-⁹⁺⁻⁼⁽⁾ⁿⁱʲˣʸᵃᵇᶜᵈᵉᵏᵐᵖʳᵗʰᴬᴮᐟ]+/g, m => m === '⁺' || m === '⁻' ? m : pow(few(m))], [/[₀-₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]+/g, m => ' ' + few(m) + ' '], [/_/g, ' '],
  [/([\w)π])\/([\w(π√])/g, '$1 over $2'], [/√\(/g, ' the square root of ('], [/√/g, ' root '], [/∛/g, ' the cube root of '], [/½/g, ' a half '], [/ \| /g, ' given '],
  [/×/g, ' times '], [/÷/g, ' divided by '], [/±/g, ' plus or minus '], [/(^|[^\w)] ?)−/g, '$1 minus '], [/−/g, ' minus '], [/≠/g, ' is not equal to '], [/≈/g, ' is about '], [/≤/g, ' is at most '], [/≥/g, ' is at least '], [/</g, ' is less than '], [/>/g, ' is more than '], [/=/g, ' equals '], [/∝/g, ' is proportional to '], [/→/g, ' goes to '], [/⇔/g, ' means the same as '], [/⇒/g, ' so '], [/∓/g, ' minus or plus '],
  [/∩/g, ' and '], [/∪/g, ' or '], [/∞/g, ' infinity'], [/′/g, ' dash '], [/Δ/g, ' change in '], [/Σ/g, ' the sum of '], [/π/g, ' pi '], [/·/g, ','], [/ +/g, ' '],
];
export const spoken = s => SAY.reduce((t, [a, b]) => t.replace(a, b), String(s ?? '')).trim().replace(/,$/, '').replace(/,(?=[.,;?])/g, '');
/* the same for a card, by its subject */
export const aloud = (s, k) => { const t = String(s ?? '').replace(/([^\s.,;:?!])[ \t]*\n+/g, '$1.\n'); return kind(k) ? spoken(t) : t.replace(/[_^*]/g, ' '); };      // a new line is a pause
