/* Turn pasted text into flashcards. Understands:
   - Quizlet and Anki exports and spreadsheet rows: question and answer split by a tab
   - notes such as "term - definition", "term: definition", "term = definition" or "term | definition"
   - Q: and A: lines, and a question line ending in "?" with its answer on the lines below.
   Returns {cards:[{q, a}], sep}, where sep says how the lines were split. */

/* [name, pattern, weight]: the separator that splits the most lines wins; weak ones need to win clearly */
const SEPS = [
  ['tabs', /\t/, 1.2],
  ['dashes', /\s+[-–—]{1,2}\s+/, 1],
  ['arrows', /\s*(?:->|=>|→)\s*/, 1],
  ['equals signs', /\s+=\s+/, 1],
  ['colons', /\s*:\s+/, 1],
  ['bars', /\s*\|\s*/, 1],
  ['semicolons', /\s*;\s*/, .7],
  ['commas', /\s*,\s*/, .5]];
const QL = /^(?:q|question)\s*\d*\s*[:.)\-]\s*/i, AL = /^(?:a|ans|answer)\s*\d*\s*[:.)\-]\s*/i;
const SUB = {0:'₀', 1:'₁', 2:'₂', 3:'₃', 4:'₄', 5:'₅', 6:'₆', 7:'₇', 8:'₈', 9:'₉', '+':'₊', '-':'₋', '=':'₌', '(':'₍', ')':'₎'};
const SUP = {0:'⁰', 1:'¹', 2:'²', 3:'³', 4:'⁴', 5:'⁵', 6:'⁶', 7:'⁷', 8:'⁸', 9:'⁹', '+':'⁺', '-':'⁻', '=':'⁼', '(':'⁽', ')':'⁾'};
const ENT = {nbsp:' ', amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", minus:'−', ndash:'–', mdash:'—', times:'×', divide:'÷', deg:'°', plusmn:'±',
  rarr:'→', larr:'←', harr:'↔', rlarr:'⇌', le:'≤', ge:'≥', ne:'≠', asymp:'≈', micro:'µ', hellip:'…', lsquo:'‘', rsquo:'’', ldquo:'“', rdquo:'”',
  alpha:'α', beta:'β', gamma:'γ', delta:'δ', Delta:'Δ', theta:'θ', lambda:'λ', mu:'μ', pi:'π', rho:'ρ', sigma:'σ', Sigma:'Σ', omega:'ω', Omega:'Ω'};
export const MAX_Q = 500, MAX_A = 1000;

/* Anki exports can hold HTML; keep sub- and superscript numbers, drop the rest */
function clean(text) {
  let t = String(text || '').replace(/\r\n?/g, '\n');
  if (/<\/?(?:br|div|p|b|i|u|em|strong|span|img|sub|sup|font)\b/i.test(t)) {
    t = t.replace(/<sub>([0-9+\-=()]+)<\/sub>/gi, (_, s) => [...s].map(ch => SUB[ch]).join(''))
      .replace(/<sup>([0-9+\-=()]+)<\/sup>/gi, (_, s) => [...s].map(ch => SUP[ch]).join(''))
      .replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, ' ').replace(/<[^>\n]*>/g, '');
  }
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? ENT[e.toLowerCase()] ?? m);
}
/* "quoted" spreadsheet cells: drop the quotes and undo doubled ones */
const unquote = s => { s = s.trim(); return /^"[\s\S]*"$/.test(s) && s.length > 1 ? s.slice(1, -1).replace(/""/g, '"').trim() : s; };
function splitAt(line, re) {
  if (re.source === '\\t') { const f = line.split('\t').map(unquote).filter(Boolean); return f.length >= 2 ? [f[0], f[1]] : null; }   // Anki may add a tags column: ignore it
  const m = line.match(re); if (!m || !m.index) return null;
  const q = unquote(line.slice(0, m.index)), a = unquote(line.slice(m.index + m[0].length));
  return q && a ? [q, a] : null;
}
export function parseCards(text) {
  const lines = clean(text).split('\n')
    .filter(l => !/^#[a-z ]+:/i.test(l))   // Anki's header lines, e.g. #separator:tab
    .map(l => l.replace(/^\s*(?:[-*•·▪◦‣]|\d{1,3}[.)])\s+/, '').replace(/[ \u00a0]+/g, ' ').trim());
  const qa = lines.some(l => QL.test(l)) && lines.some(l => AL.test(l));
  const plain = lines.filter(l => l && !(qa && (QL.test(l) || AL.test(l))));
  let sep = null, best = 0;
  for (const S of SEPS) {
    const n = plain.filter(l => splitAt(l, S[1])).length;
    if (S[2] < 1 && n < Math.max(2, .6 * plain.length)) continue;   // commas and semicolons must split most lines
    if (n * S[2] > best) { sep = S; best = n * S[2]; }
  }
  /* a line the main separator misses can still use another clear one (not for tab or comma files) */
  const split = l => !sep ? null : splitAt(l, sep[1]) || (sep[2] === 1 ? SEPS.filter(S => S[2] === 1).reduce((r, S) => r || splitAt(l, S[1]), null) : null);
  const out = []; let cur = null, last = null;
  const close = () => { if (cur?.q && cur.a) out.push({q:cur.q, a:cur.a}); cur = null; };
  for (const l of lines) {
    if (!l) { close(); last = null; continue; }
    if (qa && QL.test(l)) { close(); cur = {q:l.replace(QL, ''), a:'', in:'q'}; continue; }
    if (qa && AL.test(l)) { if (!cur) cur = {q:'', a:''}; cur.a = l.replace(AL, ''); cur.in = 'a'; continue; }
    if (cur?.in) { cur[cur.in] += (cur[cur.in] ? ' ' : '') + l; continue; }       // a Q: or A: running over several lines
    const s = split(l);
    if (s) { close(); out.push(last = {q:s[0], a:s[1]}); continue; }
    if (/\?\s*$/.test(l)) { close(); last = null; cur = {q:l, a:''}; continue; }   // a question, with its answer below
    if (cur) cur.a += (cur.a ? ' ' : '') + l;                                      // more of that answer
    else if (last && sep?.[0] === 'tabs') last.a += ' ' + l;                      // an exported answer that ran onto a new line
  }
  close();
  const seen = new Set(), cards = [];
  for (const c of out) {
    const q = c.q.trim().slice(0, MAX_Q), a = c.a.trim().slice(0, MAX_A), k = norm(q) + '\n' + norm(a);
    if (q && a && !seen.has(k)) { seen.add(k); cards.push({q, a}); }
  }
  /* a spreadsheet's header row isn't a card */
  if (cards.length > 1 && /^(term|terms|question|questions|front|word|prompt|q)$/.test(norm(cards[0].q)) && /^(definition|definitions|answer|answers|back|meaning|a)\b/.test(norm(cards[0].a))) cards.shift();
  return {cards, sep:qa ? 'Q: and A: lines' : sep?.[0] || (cards.length ? 'questions ending in ?' : '')};
}
export const norm = s => String(s).toLowerCase().replace(/[^a-z0-9À-ɏͰ-Ͽ]+/g, ' ').trim();
