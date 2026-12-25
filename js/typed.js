/* What you typed, set the way the exam prints it, when it's shown back to you beside the model answer.
   - the signs a keyboard hasn't got: sqrt(2), <=, +-, 2pir, nlambda, log2(8), int x^2 dx, e^-2x, 25oC, and √2gh is the root of all of it
   - an x that means times: 4.4 x 10^-19, 9.81 x sin 25, force x distance
   - fractions: 1/2mv^2 is half of mv², not 1 over 2mv², and x^-1/2 is a power
   - units, with or without the ^ and the spaces: 9.8 m s^-2, 12ms-1 (m s⁻¹, never per millisecond), 5mmoldm-3, 4.0m/s^2, 25cm3, 9J
   - formulas: H2O, SO42-, Fe3+, [Cu(H2O)6]2+, 2e-, 1s2 2s2
   Where the x or the unit could be a quantity (3 x + 2, 2T − 3mg, 4m^2 in maths, 2s = (u + v)t) it's left as one, and words are left alone (into, interaction, weight - drag). */
import { show, kind, EL } from './maths.js';
import { SUBJ } from './course.js';

const GREEK = {theta:'θ', lambda:'λ', omega:'ω', rho:'ρ'}, UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', DOWN = '₀₁₂₃₄₅₆₇₈₉';
const up = v => v.replace(/[\d+−–-]/g, c => c === '+' ? '⁺' : c < '0' || c > '9' ? '⁻' : UP[c]), low = v => v.replace(/\d/g, d => DOWN[d]);
/* one or two letters that could be a symbol: V, mg, hf. Not a little word */
const WEE = '(?!(?:is|so|if|at|as|to|of|or|in|by|on|we|be|an|it|no|do|up)\\b)', SYMBOL = `${WEE}[A-Za-z]{1,2}(?![A-Za-z'’])`, FUN = '(?:sin|cos|tan|ln|log)\\b';

/* functions run together: 2sinxcosx, e^xsinx, a^xlna, e^lnx. And inverses: sin-1(0.5), f-1(x) */
const FN = '(?:sin|cosec|cos|tan|sec|cot|ln)', INTO = `(?=${FN}(?:\\^?\\d|[²³]|[a-zθ (]))`;
const JOINED = [[/(^|[^A-Za-z])log([abc])(?= ?\(| (?:\d|√|[a-z](?![a-z])))/g, '$1log_$2'], [new RegExp(`(${FN}(?:\\^?[2-4](?=[a-zθ])|[²³])?) ?(\\d?[a-zθλω])${INTO}`, 'g'), '$1 $2 '], [new RegExp(`\\^([-−]?\\d*[a-z])${INTO}`, 'g'), '^$1 '], [/e\^\(?(ln ?\d*[a-z])\)?(?![a-z])/g, 'e^($1)'],
  [/(sin|cos|tan)(\d?[A-Z])(?=(?:sin|cos|tan)[A-Z])/g, '$1 $2 '], [/(sin|cos|tan)(?=\d?[A-Z](?![A-Za-z]))/g, '$1 '], [/\blog(?=(?:[abckmnpqtxyzN]|ab|xy|pq)(?![A-Za-z]))/g, 'log '],
  [/\b(sin|cos|tan)\^?[-−]1(?= ?[(\d.√½]| ?[a-zθ](?![a-z]))/g, '$1⁻¹'], [/(ab|bc|ac)sin ?(?=[A-Cθ](?![A-Za-z]))/g, '$1 sin ']];
const LOGS = [[/\b(\d*[a-zθ])ln(?=[\da-z(|])/g, '$1 ln '], [/\bln(?=[A-Za-zθλ]{1,3}\d?(?![A-Za-z]))/g, 'ln ']];   // xlnx, lnV0
/* P(AnB) and P(A u B), ar^n-1, uv' + vu', and xn+1 beside xn */
const DASH = [/(^|[^A-Za-z])([uvfgy]{1,2})(['’]{1,2})(?=[\s()+−\-*/=.,^]|[uvfgy]\b|$)/g, (m, a, w, d, i, s) => /(?:^|[\s(])['‘][A-Za-z]/.test(s) ? m : a + w + (d.length > 1 ? '″' : '′')];
const SETS = [DASH, [/P\(([A-Z]['′’]?) ?([nuU]) ?([A-Z]['′’]?)(?=\)| ?\|)/g, (m, a, o, b) => `P(${a} ${o === 'n' ? '∩' : '∪'} ${b}`], [/\b([fg])\^?[-−]1(?=\()/g, '$1⁻¹'], [/\b(ar|a?nx|nax)\^n[-−]1(?![\d.])/g, '$1^(n−1)']];
const nextOnes = t => /\b[xu]n\+1\b/.test(t) ? t.replace(/\b([xu])n\+1\b/g, '$1ₙ₊₁').replace(/\b([xu])n\b/g, '$1ₙ') : t;
/* R1 and R2 in the same answer are two of something, and so are m1 and m2. On its own, v2 could be v² */
const PAIR = /([A-Za-zλθρ]+)([1-9])(?!\d|\.\d)/g;
function pairs(t, ch) {
  const is = w => w.length < 3 && w !== 'ln' && (!ch || /^[cnpvVTPktm]+$/.test(w)), has = {}; for (const [, w, n] of t.matchAll(PAIR)) if (is(w)) (has[w.slice(-1)] ||= new Set()).add(n);
  return t.replace(PAIR, (m, w, n) => is(w) && has[w.slice(-1)].has('1') && has[w.slice(-1)].has('2') ? w + low(n) : m);
}

/* √2gh, √2eV/m and √l/g are the root of all of it. √2Vrms and √2mv are √2 lots of it, and so could √2x be, so a number only goes with the ones that are always one root */
const LAST = '(?![\\wθλρμωεσ₀-₉(^²³⁻[])', SQUARE = '[A-Za-z\\d.]{1,6}(?:\\^2|²)', BY = ' ?[x×*] ?';
/* √a^2+b^2, √b^2-4ac, √u^2+2as and √2x9.81x5: the root of a square plus something is never just the square's */
const SUMS = [new RegExp(`√(${SQUARE}(?:(?: ?[-+−–] ?${SQUARE}){1,2}| ?[-+−–] ?(?:4ac|4${BY}[-−]?\\d{1,4}${BY}[-−]?\\d{1,4}|2(?:as|g[hsdxy])))|2${BY}9\\.81?${BY}\\d{1,6}(?:\\.\\d{1,6})?|1 ?[-−–] ?v(?:\\^2|²)\\/c(?:\\^2|²))(?![\\w(^²³]|\\.\\d|${BY}\\d|\\/)`, 'g'), '√($1)'];
const ROOT = {
  ph:[SUMS, [new RegExp(`√(\\d?g(?:Δ?h|[sdxylr])|2a[sdxh]|2m_?e?(?:KE|E_?k?|[eq]V)|[23]?Gm(?:\\/r(?:\\^?3|³)?)?|[23]?(?:kT|[eq]V|KE|E_?k)(?:\\/m(?:_?e)?)?|3?RT(?:\\/M(?:_?r)?)?|2?Δ?[hsdxyl]\\/[ga]|2?[EWT]\\/m|k\\/m|m\\/k|g\\/l|[TF]\\/μ|r(?:\\^?3|³)\\/Gm)${LAST}`, 'gi'), '√($1)'],
    [new RegExp(`√(?![a-z]{4}|(?:of|the|and|both|is|it|in|to|on|by|or|as)\\b)([A-Za-zθλρμωεσ][\\wθλρμωεσ₀-₉]+)${LAST}`, 'g'), '√($1)']],
  ma:[SUMS, [/√(\d*g[hsdx]|2as)(?![\w(^²³])/g, '√($1)']],
  ch:[[/√K_?([acpw]|sp)(c|C|\[[^[\]\s]+\])?(?![\w([])/g, (m, a, c = '') => `√(${a === 'a' ? 'Kₐ' : 'K_' + a}${c})`]]};
/* 25oC, sin 30o, a 2o alcohol. Not the 2 in h2o */
const DEGREE = [/(^|[^\w.₀-₉θ]|sin|cos|tan)(\d{0,6}\.?\d{1,6})(?: ?o(?=[CNSEW](?![A-Za-z]))|o(?![\w'’-]| ?clock))/gm, '$1$2°'];
/* the power of a number in standard form, and × 100 */
const TENS = [[/(× 10\^?) ?–(?=\d)/g, '$1−'], [/(\d\.\d+ × 10) ?(?=[-−]\d)/g, '$1^'], [/(× 10) ?(?=[-−](?:\d\d(?!\d)|\d(?!\d| ?[=+])))/g, '$1^'], [/ x (?=100\b)/g, ' × '], [/(× 10\^[-−]?\d{1,3}) ?x ?(?=[(\d])/g, '$1 × ']];
const SIGNS = [
  [/<([a-zA-Z])(\^2|²)>/g, '⟨$1$2⟩'],   // <c^2>, the mean square speed, before its > meets an =
  [/(^|[^A-Za-z])([A-Za-z]{0,3})(theta|lambda|omega|rho)(?=sqrt|sin|cos|tan|[A-Za-z]{0,2}(?![A-Za-z]))/g, (m, a, b, w) => a + b + GREEK[w]],
  [/(^|[^A-Za-z])[Pp]i(?=(?:[rd][hlL]?|sqrt|ft|[a-dfhj-mq-su-zA-Z])?(?![A-Za-z]))(?! ?[-−+] ?[\d.]*[a-z]?j\b)/g, '$1π'], [/(\d)pi(?!nt|e|p|xel|ll|g|n(?![a-z]))/g, '$1π'],
  [/\bmu(?=([A-Zx]|mg)?(?![A-Za-z]|²|\^2))/g, (m, by, i, s) => !by && /\b[mM]v\b/.test(s) ? m : 'μ'], [/(\d ?)mu(?=[gsmACFJNVW](?![A-Za-z]))/g, '$1μ'], [/(^|[^A-Za-z]|\b[A-Zd]{1,3}(?=phi))(phi|sigma|epsilon|eta|tau)(?=[A-Z\d]{0,4}(?![A-Za-z]))(?! notation)/g, (m, a, w) => a + ({phi:'φ', sigma:'σ', epsilon:'ε', eta:'η', tau:'τ'})[w]], [/(^|[^A-Za-z]|\b[A-Za-z]{1,3})[Dd]elta ?(?=[A-Zxtpvmrhlθλωφ](?![a-z])|mc ?[\^²2])/g, '$1Δ'], [/(^|[\s(=×+−/-])([B-HJ-Zb-z]) (?=[φλθωρ](?![A-Za-z]))/g, '$1$2'],
  [/\blog(\d\d?)(?= ?[([]| \d| [a-z](?![a-z])|K[acpw]?(?![A-Za-z]))/g, (m, n) => 'log' + low(n)],
  [/sqrt\s*(?=[\w(πθλωΔ])(?!(?:of|the|both|and)\b)/gi, '√'], [/√(?=(?:of|the|both|and)\b)/g, '√ '], [/<=/g, '≤'], [/>=/g, '≥'], [/(\d|[nrk)](?=!=[A-Za-z(]))!=/g, '$1! = '], [/!=|=\/=/g, '≠'], [/\bV_?\+ ?[-−–] ?V_?[-−–](?![\w(])/g, 'V₊ − V₋'], [/\+\/?-/g, '±'], [/-+>/g, '→'], [/=>/g, '⇒'], [/([\w)²³πθ] ?)\*(?= ?[\w(√π])/g, '$1×'],
  [/e\^([-−][A-Za-zθλμω]{1,2}\/(?:[A-Za-zτλ]{1,2}|\([A-Za-z]{2,3}\))|[-−]?(?:\d+(?:\.\d+)?)?[A-Za-zθλμω]{1,2})(?![A-Za-z(^])/g, (m, x) => x[1] ? `e^(${x})` : m],
  [/\bint(?:egral)?(?: (?=(?:[a-z]|\d+[a-z]*|(?:sin|cos|tan|sec|cosec|cot|ln)[a-z]?)(?![a-z])|[(√])|(?=[(\d√]))/g, '∫ '],
  DEGREE,
  /* a hyphen that's a minus sign */
  [/(^|[\s(=[])[-–](?=[\d.]|(?:ln|log|sin|cos|tan)\b)/gm, '$1−'], [/(= ?)[-–](?=\S)/g, '$1−'], [/([<>≤≥≈≠] ?)[-–](?=[\d.√(π]|[a-z](?![a-z]))/g, '$1−'],
  [new RegExp(`([\\d)\\]%°²³πθλωρμφσετηε₀′]|\\b${WEE}[A-Za-z]{1,2}\\d?) - (?=[\\d(\\[√∫πθλωρμφσετηΔΣ.−]|${SYMBOL})`, 'g'), '$1 − '],
  [/(\d) ?x ?(?=10 ?(?:\^|[-−–]\d|[⁻⁰¹²³⁴-⁹]))/gi, '$1 × '], ...TENS];
/* N0 and I0 are the values at the start, H0 and H1 are hypotheses */
const NOUGHT = [/(^|[^A-Za-z])([VINQREBvxhTpAamfrμελω])0(?![\d.])/g, '$1$2₀'], HYP = [/\bH([01])\b/g, (m, n) => 'H' + DOWN[n]];
/* before a letter it's a minus in maths and physics; in chemistry it's a bond: C-H, -OH */
const MINUS = [/(^|[\s(=[])-(?=(?!(?:ol|al|yl|ed|er|en|ly|ic|by|in|up|on)\b)[A-Za-zπθλωμ](?![a-z]{2}))/gm, '$1−'], NEXT = [/(^|[\s(=,])([a-z])-(?=\d|[a-z](?![a-z]))/g, '$1$2−'];
const BONDS = [[/(^|[\s(])-(?=(?:COOH|COO|CHO|CO|CN|CH[23]?|OH|OR|NH2?|SH|H|Cl|Br|I|R|C)\b)/gm, '$1–'], [/\b(C|H|N|O|S|F|Cl|Br|I|Si|P)-(?=(?:C|H|N|O|S|F|Cl|Br|I|Si|P)\b)/g, '$1–']];

const AMOUNT = 'force|mass|distance|time|velocity|speed|acceleration|strain|stress|area|volume|density|pressure|current|voltage|pd|emf|resistance|charge|moles?|amount|conc(?:entration)?|height|length|width|depth|power|energy|work|gradient|frequency|wavelength|number|change|momentum|radius|weight|temp(?:erature)?|moment|flux|half|modulus|constant|capacity|rate';
/* 5x9.8 and 0.3x0.4: nothing is to the power of 9.8, so that x means times, and so do two of them (4x1x6). 3x2 could be 3x². And 10C3 is ¹⁰C₃ */
const PRODUCT = [/(^|[^\w.]|\dC)(\d[\d.]{0,9}g?(?:x\d[\d.]{0,9}g?){1,9}(?:x(?=\([-−]?[\d.]{1,9}\)))?)(?![\d.])/g, (all, a, c) => /x\d*\.\d|gx|x.*x/.test(c) ? a + c.replace(/x/g, ' × ') : all], CHOOSE = [/(^|[^\w.^])(\d{1,3})C(\d{1,2})(?!\d|\.\d)/g, (m, a, n, r) => a + up(n) + 'C' + low(r)];
const TIMES = {
  ma:[PRODUCT, [/(\d)x (?=\d)/g, '$1 × '], [/(\b|\d)x x (?=[\dA-Za-z(√π½⅓¼¾⅔])/g, '$1x × '], [/([)\]πθ°²³½⅓¼¾⅔!]|\d ?(?:[NJWVCATFKmsg]|kg|[ckm]m|k[NJWV]|mol|Pa|Hz|[a-wyz])?|\b[A-Z]{1,2}|_\w{1,4}) x (?=−?[\d(√π[½⅓¼¾⅔]|(?:sin|cos|tan) ?[\dA-Zθ])/g, '$1 × '], [/([)\]°½⅓¼¾⅔]|\d ?(?:[Nmg]|kg)?|\b[A-Z]{1,2}) x (?=P\(|[a-wzA-Z](?![A-Za-z]))/g, '$1 × '],
    [/(\/d[A-Za-zθ]) ?x ?(?=d[A-Za-zθ]\/)/g, '$1 × '], [/(\bd[a-zθ]\/d[a-zθ]|(?:^|[^\w)])1) ?\/ ?(?=d[a-zθ]\/d[a-zθ])/gm, '$1 ÷ '], [/\)x(?=P\()/g, ') × '], CHOOSE],
  ph:[[/(\d)x ?(?=\d|\([-−]?[\d.]{1,9}(?: × 10\^?[-−]?\d{1,3})?\))/g, '$1 × '], [/(\d\/\d) (?=(?:N?kT|CV)(?![A-Za-z]))/g, '$1'], [new RegExp(`([)\\]\\dπθλωρμ°²³¹]|[A-Za-fh-zμε][₀-₉]|(?:\\b|\\d)${WEE}[A-Za-z]{1,2}\\d?|_\\w{1,4}) x (?=−?[\\d([√πθλωρμΔ]|${FUN}|${SYMBOL}|the change|(?:${AMOUNT})\\b)`, 'gi'), '$1 × '],
    [new RegExp(`\\b(${AMOUNT}) x (?=[\\dπθλωρΔ]|${SYMBOL}|the change|(?:${AMOUNT})\\b)`, 'gi'), '$1 × '], [/(\d) x (?=(?!and|for|when|where|then|with|from|but|over|plus|minus|axis|squared|cubed|equals|that)[a-z]{3})/g, '$1 × '],
    [/(\d ?)([NJWVACKms])-([\d.]+ ?)\2(?![A-Za-z])/g, '$1$2 − $3$2']]};   // 5N-2N

/* ---------- units ---------- */
const PART = '(?:[kmnμµu]?mol|rad|atm|[kMGT]Wh|[cd]m|Bq|Wb|K|[kMGmnpμµu]?(?:Pa|Hz|eV|m|s|g|N|J|W|C|V|A|F|T|Ω))', POW = '(?:\\^?[-−–][1-4](?!\\.?\\d)|\\^[1-9](?!\\d))?', ONE = `(?:(?:dm\\^?[-−–]?[69]|mol[23]|[cdkm]?m[23])(?!\\d)|${PART}${POW})`;
const MEASURE = new RegExp(`(^|[\\d\\s(])( ?)(${ONE}(?:[ /]?${ONE}|/h){0,5})(?![\\w^(⟨Ω√Δπθλωρμ\\[⁰¹²³⁴-⁹⁻₀-₉])`, 'gm'), PIECE = new RegExp(`/?(?:${ONE}|h)(?=(?:[ /]?(?:${ONE}|h))*$)`, 'g');   // each piece only counts if the rest is units too, so nothing goes missing
const SURE = /\^[-−–]|^(?:J|kg|[kmnμµu]?mol|rad|atm|[kMGT]Wh|N ?m|N ?s|T ?m\^2|[kMGmnpμµu]?(?:Hz|Pa|Ω)|[kMG]?eV|[kM][JNWV]|m[AVTJW]|[nμµup][ACF]|[cdkmn]m|[cdkm]m\^[23])$|^(?:(?:[kc]?m|rad|kg|J|C|Wb)\/s(?:\^2)?|km\/h|(?:kg|g)\/[cd]?m\^3|N\/(?:C|kg|m(?:\^2)?)|V\/m|W\/m\^2|k?J\/(?:kg|mol|K|C)|C\/kg|g\/mol|(?:mol|g)\/dm\^3)$/;
const LONE = /^(?:[NWVACTFsm]|ms)$/;   // a letter that's a unit or a quantity, depending on what's around it
const ANSWER = /(?:^|= ?[-−]?|[a-z)] )(?!9\.81?$)(?:\d{2,}|\d*\.\d+)$/m;   // "= 28.3m" is a distance, but R = 9.8m and 100 - 19.6s aren't
const measured = (t, k) => t.replace(MEASURE, (all, a, gap, raw, i) => {
  const next = t.slice(i + all.length), was = t.slice(0, i + a.length), num = /\d/.test(a), P = raw.match(PIECE), n = P.length, u = raw.replace(/([A-Za-zΩ])([-−–]?\d)/g, '$1^$2'), bare = raw !== u;   // bare: a power with no ^
  const ten = /10\^[-−]?\d+$/.test(was), sure = SURE.test(u);
  if (num && !gap && /√\([\d.]*$/.test(was)) return all;                                                                              // √(2eV)/m
  if (num && !ten && /(?:\^[-−]?|[A-Za-z_]|[A-Za-z]-)\d[\d.]*$|\b(?:the|early|late|mid)[ -]1\d\d0$/i.test(was)) return all;            // nor are the 2 in ω^2A, the 1 in m1m2, technetium-99m or the 1700s
  const far = k === 'ma' && num && /^(?:m(?:\^[23])?|s)$/.test(u) && ANSWER.test(was) && !/^ ?[-−+×*/=^]/.test(next);
  if (bare && n === 1 && !far && !/^(?:ms|mol|kg|[cdk]m)/.test(raw) && (k === 'ma' || !num)) return all;                             // 5s-1 in maths is 5s take away 1
  if (!num) return /\^/.test(u) && sure && (n > 1 || bare) ? a + gap + tidy(P) : all;
  const [, by, L] = /^ ?[-−+×*] ?([\d.]*) ?([A-Za-z]{0,4})/.exec(next) || [], per = /^ ?\/ ?\(?[\d.]+ ?([A-Za-z]{1,2})(?![A-Za-z])/.exec(next);
  const taken = (/^ ?\//.test(next) && !LONE.test(per?.[1])) || /^ ?(?:sin|cos|tan)\b/.test(next)                                    // 2s/t, 2T cos 30
    || (u !== 'N' && L && L.length < 4 && (!by || !(SURE.test(L) || LONE.test(L))))                                                  // 2T − 3mg, but 5V + 3V
    || (/^[TFm]$/.test(u) && ((by && !L) || /\/\(?[\d.]*$/.test(was))) || (/^[TFms]$/.test(u) && /[\d)²³] ?[-−+] ?[\d.]*$/.test(was))   // 2T − 5, p²/(2m), 100 − 19.6s
    || (/^[A-Zsm]$/.test(u) && /(?:(?:^|[^\w.²³^])[A-Za-z][A-Za-z\d²³^]*|\((?:[^()]*[^\w.()])?[A-Za-z][^()]*\)) ?\/ ?\(?\d$/.test(was))   // Q^2/2C and (v^2 - u^2)/2s, but 12V/2A
    || (/^ ?=/.test(next) && !((/^[NVAWCms]$/.test(u) || /\.\d+$/.test(was)) && /^ ?= ?[-−]?\d/.test(next)));                        // 2s = (u + v)t
  const lone = !gap && !taken && (k === 'ph' ? LONE.test(u) : k === 'ch' ? /^(?:[NWVAC]|ms)$/.test(u) : u === 'N' || (u === 's' && /\b[tT] ?= ?[\d.]+$/.test(was)));
  return sure || ten || lone || far || (gap && /\^/.test(u)) || (k !== 'ma' && /^K$|^m\^[23]$/.test(u)) ? a + ' ' + tidy(P) : all;
});
/* ms-1 is metres per second, never per millisecond */
const tidy = P => P.map((x, j) => (j && x[0] !== '/' ? ' ' : '') + x.replace(/^(\/?m)(?=s\^?[-−–]\d$)/, '$1 ').replace(/\^?([-−–]?\d)$/, (_, v) => up(v)).replace(/^(\/?)u(?=[A-Z])/, '$1μ')).join('');

/* ---------- fractions ----------
   A power like x^1/2, A^1/3 or 2/3x^3/2 is all of it. x^3/2 on its own could be x³ over 2, so that's left */
const POWERS = [[/\be\^([-−]?\d+\/\d+[a-zλμ]{1,2})(?![A-Za-z(])/g, 'e^($1)'], [/(\d\/\d+ ?[a-z])\^([-−]?\d+)\/(\d)(?![\d.])/g, '$1^($2/$3)'],
  [/\^([-−]?)1\/([2-9])(?![\d.])/g, (m, s, d) => `^(${s}1/${d})`], [/([a-df-z)])\^([-−]\d+)\/([2-9])(?![\d.])/g, '$1^($2/$3)'], [/4 ?(?:pi|π) ?(?:epsilon|[eε])_?[0₀]/g, '4πε₀'], [/(?:mu|μ)_?[0₀] ?(?:epsilon|[eε])_?[0₀]/g, 'μ₀ε₀']];
/* 1/2mv^2 and 4/3pir^3: the number multiplies what's after it. In physics 1/2pi, 1/4pie0, (1/2l) and the 1/2l before a root are 1 over all of that */
const CUT = {'1/2':'½', '1/3':'⅓', '2/3':'⅔', '1/4':'¼', '3/4':'¾', '1/5':'⅕', '2/5':'⅖', '3/5':'⅗', '4/5':'⅘', '1/6':'⅙', '5/6':'⅚', '1/8':'⅛', '3/8':'⅜', '5/8':'⅝', '7/8':'⅞'};
/* √1x10^-14 is the root of the whole number, 3x10^8/500x10^-9 is one over the other, and in [C]^2/[A][B] both are under the line */
const TEN = '\\d[\\d.]* × 10\\^[-−]?\\d+', CONC = '\\[[^\\[\\]\\s]+\\](?:\\^?\\d(?![+−-])|[²³])?', NUMB = `\\([\\d.]+(?: × 10\\^[-−]?\\d+)?\\)(?:\\^\\d|[²³])?`;
const UNDER = [[new RegExp(`√(${TEN})`, 'g'), '√($1)'], [new RegExp(` ?\\/ ?(${TEN})`, 'g'), '/($1)'], [new RegExp(` ?\\/ ?(${CONC}(?: ?${CONC})+)`, 'g'), '/($1)'], [new RegExp(` ?\\/ ?(${NUMB}(?: ?×? ?${NUMB})+)`, 'g'), '/($1)'], [/ ?\/ ?(?=p_?\([A-Z])/g, ' ÷ ']];
/* Vs/Vp = Ns/Np: a transformer's two coils */
const coils = t => !/(?:^|[^A-Za-z])(?:[VNI]s)+(?![A-Za-z])/.test(t) || !/(?:^|[^A-Za-z])(?:[VNI]p)+(?![A-Za-z])/.test(t) ? t : t.replace(/(^|[^A-Za-z])(?!Is [A-Za-z])((?:[VNI][sp])+)(?![A-Za-z'’])/g, (m, a, w) => a + w.replace(/s/g, 'ₛ').replace(/p/g, 'ₚ'));
const HALF = /(^|[^\w.^)\]/²³⁴₀-₉])(\d\d?)\/(\d\d?)(?=[A-Za-zα-ωΑ-Ω√])(?!(?:rd|th|nd|st)s?\b|(?!sin|cos|cot|tan|sec|log)[a-z]{3})/g;
function halves(t, m) {
  if (m === 'ch') return t.replace(/(^|[^\w.^)\]/])([1-9])\/2 ?(?=[A-Z][a-z]?[₀-₉(A-Z])/g, (all, a, n) => n % 2 ? a + ((n - 1) / 2 || '') + '½' : all);   // 1/2O2, and 3/2O2 is 1½O₂
  return t.replace(HALF, (all, a, n, d, i) => m === 'ph' && n === '1' && (a === '(' ? /^[A-Za-zπ]{1,3}\)/ : /^(?:π|[lL] ?√)/).test(t.slice(i + all.length)) ? all : a + (CUT[n + '/' + d] || `(${n}/${d})`)).replace(/(1\/2(?:[lL]|π(?=√\([^()]{1,20}\/)))√/g, '$1 √');
}

/* ---------- formulas ----------
   A number after a letter or a bracket is small and low, a charge is small and high. In SO42- the 2 is part of the charge; in NO3- the 3 isn't */
const BIT = `(?:${EL}\\d*|\\((?:${EL}\\d*)+\\)\\d*)`;
const FORMULA = new RegExp(`(^|[^A-Za-z₀-₉^])(\\d*)(\\[?${BIT}+\\]?)(\\^?\\d?[+−-])?(?![A-Za-z\\d⁰-⁹₀-₉^])`, 'g'), ALONE = new RegExp(`^${EL}\\d*$`);
const ORBITAL = /\b([1-7][spdf])(1\d|\d)(?![\d.])/g, ORDER = /(\[[A-Z][^\]\s]{0,8}\])(\d)(?![\d+−-])/g;   // 2p6, and the 2 in k[A]2[B]
const PARTICLE = /(^|[\s(\d])(e|W|K|π|β|μ|p|Σ)\^?([+-])(?=[\s,.;:)]|$)/g;
const formulas = t => t.replace(ORBITAL, (m, a, n) => a + up(n)).replace(ORDER, (m, a, n) => a + up(n)).replace(FORMULA, (all, a, n, body, ch = '') => {
  if ((!/\d/.test(body) && !ch) || /^SN[12]$/.test(body)) return all;
  let q = ch.replace(/\^|[+−-]$/g, ''); const sign = ch.slice(-1), alone = ALONE.test(body.replace('[', '')), D = /\d+$/.exec(body)?.[0] || '';
  if (sign === '+' && !q && /^(?:H|O|N|F|Cl|Br|I)2$/.test(body)) return a + n + low(body) + ch;   // H2+ O2: a plus sign
  if (sign && !q && ch[0] !== '^' && D && (alone || D.length > 1)) { q = alone && D.length < 2 ? D : D.slice(-1); body = body.slice(0, -q.length); }
  return a + n + low(body) + (sign ? up(q + sign) : '');
});

/* ---------- biology, geography and psychology ----------
   Only what can't be anything else: CO2, NO3-, Ca2+, NAD+, km2, m3 s-1, p <= 0.05. COP26, H1N1 and PS1 look like formulas and aren't */
const WET = [/(^|[^A-Za-z\d₀-₉^])(\d{0,3})(h2o|co2)(?![A-Za-z\d₀-₉^]|\)\d)/g, (m, a, n, f) => a + n + f.toUpperCase()];   // h2o and co2 in small letters can't be anything else
const SMALL = /(^|[^A-Za-z\d₀-₉^]|\b\d\d?)((?:C6H1[02]O[56]|C12H22O11|Ca\(HCO3\)2|CaCO3|CaSO4|CaCl2|MgCl2|CuSO4|FeSO4|KNO3|NaHCO3|H2CO3|H2SO4|H2O2|H2O|HNO3|CO2|CH4|SiO2|Fe2O3|Al2O3|N2O|NO[23]|SO[234]|NH[34]|PO4|H?CO3|O[23]|N2)(?![A-Za-z\d]|\+(?!\d?[A-Z])|[−-](?![a-z]{2}))|(?:(?:HCO3|NO[23]|SO42|PO43|CO32|Cl|OH)\^?[−-]|(?:NH4|Ca2|Mg2|Fe[23]|Cu2|Zn2|Na|K|H)\^?\+)(?![A-Za-z\d+−-]))/g;
/* units run together in biology and geography: 0.4ms-1, 12m3s-1, 20kJm-2yr-1 */
const BIT_OF = '(?:k?J|[kM]?W|[kmµu]?g|[mnµu]?mol|mins?|[cdkm]?m|years?|yrs?|hrs?|days?|ha|h|s)(?:\\^?[-−–]?[1-4](?!\\.?\\d))?', TOGETHER = new RegExp(`(^|[\\s\\d(])(?!(?:has|days|years)\\b)((?:${BIT_OF}){2,6})(?![\\w^])`, 'gm'), BITS = new RegExp(`${BIT_OF}(?=(?:${BIT_OF})*$)`, 'g');
const apart = [TOGETHER, (all, a, u) => /[-−–]\d/.test(u) ? a + (/\d/.test(a) ? '\u00a0' : '') + u.match(BITS).map(x => x.replace(/\^?([-−–]?\d)$/, (_, v) => up(v)).replace(/^u/, 'µ')).join('\u00a0') : all];
const SOME = [[/<(?:=+|-+)>/g, '⇌'], [/-+>/g, '→'], [/<=/g, '≤'], [/>=/g, '≥']];
const FEW = [...SOME, apart, [/\b((?:[GMk]?t)?CO|HbO)([28])(?=e?q?\b)/g, (m, a, n) => a + low(n)], [/(^|[\s(=])-(?=\d)/g, '$1−'], [/(\d|\b[A-Z]) x (?=\d|[A-Z]\b)/g, '$1 × '], [/(\d)x ?(?=\d)/g, '$1 × '], [/(^|[\s(=])x(?=\d\d+(?![\w.]))/g, '$1×'], [/(\d ?|\b(?:in|to) )um\b/g, '$1µm'], WET, [SMALL, (m, a, x) => a + formulas(x)], [/\b(NADP?)\+(?![A-Za-z\d+])/g, '$1⁺'], [/(^|[\s\d(/])([cdkm]?m)\^?([23])(?![\w^]|\.\d)/g, (m, a, u, n) => a + u + up(n)],
  [/(^|[\s\d(])(s|min|hr?|yr|year|[cdk]?m|[mk]?g|mol|ha)\^?[-−–]([123])(?![\w^]|\.\d)/g, (m, a, u, n) => a + u + '⁻' + up(n)],
  [/(\d)(?=(?:mV|[kM]Pa|[cdkmnµ]m[²³]?|ms|k?Hz|k[JW]|[kmµ]g|m[lL]|ppm|atm)(?![\w⁰-⁹]))/g, '$1\u00a0']];
/* 3x10^8 and 1.2x10-3 in any subject. 3 x 10-12 reps is a range, so there it takes a decimal or a power under 10 */
const FORM = [[/(\d) ?x ?(?=10 ?(?:\^|[-−–]\d(?!\d)|[⁻⁰¹²³⁴-⁹]))|(\d\.\d+) ?x ?(?=10 ?[-−–]\d)/gi, (m, a, b) => (a || b) + ' × '], ...TENS, DEGREE];
const some = k => k === 'ps' || /psych/i.test(SUBJ[k]?.name || ''), few = k => k === 'bi' || k === 'ge' || /\b(?:bio|geo|environ)/i.test(SUBJ[k]?.name || '');

/* the same words with the signs, units and formulas put right. The marker reads this as well as what you typed */
export function keyed(s, k) {
  let t = String(s ?? ''); const m = kind(k); if (!m) return [...FORM, ...(few(k) ? FEW : some(k) ? SOME : [])].reduce((t, [a, b]) => t.replace(a, b), t);
  t = t.replace(/<(?:=+|-+)>/g, m === 'ma' ? '⇔' : '⇌'); if (m !== 'ma') t = t.replace(/\b([Tt])_?\(?1\/2\)?(?!\w)/g, m === 'ch' ? '$1_½' : '$1½'); if (m === 'ma') t = nextOnes(t);
  for (const [a, b] of [...POWERS, ...(m === 'ch' ? [] : JOINED), ...LOGS, ...(m === 'ma' ? SETS : []), ...SIGNS, ...ROOT[m], ...{ch:[WET, ...BONDS, [/(Δ[HGS]|\d)[-–](?=TΔ|\([-−]?\d)/g, '$1−']], ph:[MINUS, NOUGHT, [/(^|[^A-Za-z])((?:N?m)?)([cvVI])rms\b/g, '$1$2$3_rms'], [/\bNd(?=φ)/g, 'N d'], [/(^|[^A-Za-z])V(in|out)(?:x(?=[RV])|(?![a-z]))/g, (m, a, w) => `${a}V_${w}${m.slice(-1) === 'x' ? ' × ' : ''}`], [/(V_(?:in|out))(?=[A-Z])/g, '$1 '], [/(\d) ?([kM]?) ?ohms?\b/g, '$1 $2Ω'], [/\bohm m\b/g, 'Ω m']], ma:[MINUS, NEXT, HYP]}[m]]) t = t.replace(a, b);
  t = pairs(m === 'ph' ? coils(t) : t, m === 'ch');
  if (m !== 'ch') t = t.replace(/([₀-₉])[-–](?=[A-Za-zμ\d(√])|([A-Za-z²³)\]])[-–](?=[πθλωρμφσετηΔ](?![A-Za-z]{2}|[^ ]{0,3} (?:graph|plot|axis|curve)))/g, '$1$2−');   // y₂-y₁, X-μ, hf-φ
  if (m !== 'ma') t = t.replace(PARTICLE, (all, a, b, c) => a + b + up(c)); if (m === 'ch') t = formulas(t);
  for (const [a, b] of TIMES[m] || TIMES.ph) t = t.replace(a, b);
  t = measured(t, m); for (const [a, b] of UNDER) t = t.replace(a, b);
  return halves(t, m);
}
/* v=u+at in a hurry: the exam leaves a space each side of the equals sign, and that's where a long line can break.
   Not in the little r=1 under a Σ, in C=C, or in <c^2>, the mean square speed */
function airy(t, k) {
  const m = kind(k), mean = /<[^<>=\s]{1,9}>/.test(t); if (!m || /:\/\/|www\./.test(t)) return t;
  return t.replace(/^([=≈≤≥∝→⇒⇔]) ?(?=[^\s=<>])/gm, '$1 ').replace(/([^\s=<>([{_^:“‘"]) ?([=≈≠≤≥<>∝→⇌⇒⇔~]) ?(?=([^\s=<>)\]}]))/g, (all, a, op, z, i) => {
    if (/_\([^()]{0,12}$/.test(t.slice(Math.max(0, i - 14), i + 1)) || (mean && /[<>]/.test(op)) || (op === '~' && !(m === 'ma' && /^ ?~ ?(?:N|B|Po|Geo)\(/.test(t.slice(i + 1, i + 9))))) return all;
    return m === 'ch' && op === '=' && all.length === 2 && /[CNOSPH\d₀-₉)\]]/.test(a) && /[CNOSPR]/.test(z) && t[i - 1] !== 'Δ' ? all : `${a} ${op} `;
  });
}
/* ready to show: your own cards and questions, and what you typed */
export const proper = (s, k) => airy(keyed(s, k), k), typed = (s, k) => show(proper(s, k), k);
