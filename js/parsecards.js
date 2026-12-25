/* Turn pasted text into flashcards. Understands:
   - Quizlet and Anki exports and spreadsheet rows: question and answer split by a tab
   - notes such as "term - definition", "term: definition", "term = definition" or "term | definition"
   - Q: and A: lines, and a question line ending in "?" with its answer on the lines below.
   A spreadsheet cell with several lines in it stays in one piece.
   Returns {cards:[{q, a}], sep}, where sep says how the lines were split. */
import { plain } from './util.js';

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
/* a spreadsheet puts quotes round a cell with more than one line in it: its line breaks become BR until the end */
const BR = '\u2028', cells = t => t.includes('\t') ? t.replace(/(^|\t|\n)"((?:[^"\t]|"")*)"(?=\t|\n|$)/g, (m, b, s) => s.includes('\n') ? b + s.replace(/""/g, '"').replace(/\s*\n\s*/g, BR) : m) : t;
export function parseCards(text) {
  const lines = cells(clean(text)).split('\n')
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
    const q = c.q.replaceAll(BR, ' ').trim().slice(0, MAX_Q), a = c.a.replaceAll(BR, '\n').trim().slice(0, MAX_A), k = same(q) + '\n' + same(a);
    if (q && a && !seen.has(k)) { seen.add(k); cards.push({q, a}); }
  }
  /* a spreadsheet's header row isn't a card */
  if (cards.length > 1 && /^(term|terms|question|questions|front|word|prompt|q)$/.test(norm(cards[0].q)) && /^(definition|definitions|answer|answers|back|meaning|a)\b/.test(norm(cards[0].a))) cards.shift();
  return {cards, sep:qa ? 'Q: and A: lines' : sep?.[0] || (cards.length ? 'questions ending in ?' : '')};
}
/* just the words and numbers, for finding things */
export const norm = s => plain(s).replace(/[^a-z0-9À-ɏͰ-Ͽ]+/g, ' ').trim();
/* for telling whether two cards say the same thing. The signs count, as x³ isn't x² and −5 isn't 5, and so does a capital on its own: V isn't v */
export const same = s => plain(String(s ?? '').replace(/≠/g, '!=').replace(/\b[A-Z]\b/g, '$&$&')).replace(/([a-z])-(?=[a-z]{2})/g, '$1 ').replace(/\.(?!\d)/g, ' ').replace(/[^a-z0-9À-ɏͰ-Ͽ+\-*/=!<>≤≥±√∫∞×·→.%]+/g, ' ').trim();

/* Notes as you wrote them (or as read from a photo), rather than a set of cards: finds what makes a card.
   - lists of "term – meaning" lines, tabbed exports and Q: / A: lines go to parseCards
   - a heading with a list under it: "Features of enzymes (3)" → the list
   - "term – meaning" or "term: meaning" anywhere, and tables of two columns
   - sentences such as "Osmosis is the movement of water…" → "What is osmosis?", and
     "The movement of water … is called osmosis." → "What is the movement of water … called?"
   Returns [{q, a}]. Answers longer than a flashcard should be are left out. */
const BUL = /^\s*(?:[-*•·▪◦‣>]|\d{1,3}[.)]|[a-z][.)])\s+/i;
const NOT = /^(?:it|its|this|that|these|those|they|there|then|he|she|we|you|i|which|what|when|where|why|how|so|but|and|or|if|also|however|because|each|both|all|some|most|many)\b/i;
const PLAIN = /^(?:introduction|overview|contents?|objectives?|aims?|learning|lesson|starter|plenary|homework|questions?|tasks?|notes?|summary|recap|key (?:words?|terms?|points?)|part|chapter|page|topic|unit|section)\b/i;   // headings that say nothing about what's under them
const MAX_ANS = 220;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* lower-case the first letter, unless the word is a name or an abbreviation (DNA, Krebs, Na⁺) */
const low = s => /^[A-Z][a-z]*[A-Z0-9⁺⁻₀-₉]|^[A-Z]{2}/.test(s) || /^[A-Z][a-z]+\b/.test(s) && /^(?:Krebs|Calvin|Darwin|Newton|Hooke|Ohm|Boyle|Charles|Coulomb|Faraday|Kirchhoff|Hess|Le|Avogadro|Planck|Hardy|Mendel|Bowlby|Ainsworth|Milgram|Zimbardo|Asch|Freud|Piaget|Bandura|Pavlov|Skinner)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const end = s => s.replace(/[\s.;,]+$/, '');
function sentence(s) {
  s = end(s.trim()); if (s.length < 12 || s.length > 320) return null;
  let m = s.match(/^(.{6,150}?)\s+(is|are)\s+(?:called|known as|termed|named)\s+(?:an?\s+|the\s+)?(.{2,60})$/i);
  if (m && !NOT.test(m[1])) return {q:`What ${m[2].toLowerCase()} ${low(m[1])} called?`, a:cap(m[3])};
  m = s.match(/^(?:(the|an?)\s+)?([^,;:()]{2,60}?)\s+(is defined as|are defined as|is|are|means|mean|refers to|refer to|describes)\s+(.{3,})$/i);
  if (!m || NOT.test(m[2]) || m[2].split(/\s+/).length > 6 || /\b(?:is|are|was|were|has|have|can|will)\b/i.test(m[2])) return null;
  if (/^(?:is|are)$/i.test(m[3]) && /^(?:not\s+)?(?:\w+ed|formed|found|made|used|known|given|taken|broken|seen|shown|built|held|kept|carried|stored|split|bound|lost|done|thought|said|taught|caught|grown|drawn|written)\b/i.test(m[4])) return null;   // passive: "Glucose is phosphorylated…"
  const v = m[3].toLowerCase(), art = !m[1] || /mean|refer/i.test(m[3]) && !/^the$/i.test(m[1]) ? '' : m[1].toLowerCase() + ' ', x = art + low(m[2]), a = cap(m[4]);
  if (a.length > MAX_ANS) return null;
  const q = /mean/.test(v) ? `What does ${x} mean?` : /refer/.test(v) ? `What does ${x} refer to?` : v === 'describes' ? `What does ${x} describe?` : `What ${/^are/.test(v) ? 'are' : 'is'} ${x}?`;
  return {q, a};
}
/* what some notes are called: a short heading at the top of them, or '' */
export function titleOf(text) {
  const L = clean(text).split('\n').map(l => l.trim()).filter(Boolean), l = (L[0] || '').replace(/^#+\s*/, '').replace(/^\*\*(.+)\*\*$/, '$1');
  if (L.length < 2 || l.length < 3 || l.length > 60 || /[.?!;,]$|\t|https?:/.test(l) || BUL.test(L[0]) || !/[a-z]{3}/i.test(l) || PLAIN.test(l) && !/[:\-–—]\s*\S/.test(l)) return '';
  if (SEPS.some(x => x[2] >= 1 && x[0] !== 'dashes' && splitAt(l, x[1])) && !/^(?:topic|chapter|unit|lesson|section|module|week|part|page|title)\b/i.test(l)) return '';   // a "term: meaning" line isn't a heading
  const t = l.replace(/^(?:topic|chapter|unit|lesson|section|module|title)\s*[\d.]*\s*[:\-–—]\s*/i, '').replace(/[\s:]+$/, '');
  return cap(t);
}
/* a set of cards somebody has already made (a Quizlet or spreadsheet export, or Q: and A: lines), rather than notes: its cards, or null */
export function setIn(text, P = parseCards(text)) {
  const some = clean(text).split('\n').filter(l => l.trim() && !/^#[a-z ]+:/i.test(l));
  return P.cards.length && (P.sep === 'Q: and A: lines' || P.sep === 'tabs' && /\t/.test(some[0]) && some.filter(l => /\t/.test(l)).length >= .5 * some.length) ? P.cards : null;
}
export function notesToCards(text) {
  const P = parseCards(text), set = setIn(text, P);
  const all = clean(text).replace(/(\w)-\n(\w)/g, '$1$2').split('\n').map(l => l.replace(/[ \u00a0]+/g, ' ').trim());
  if (set) return set;   // a whole export, rather than a table in the middle of some notes
  /* a bullet that runs onto the next line is still one bullet */
  const lines = []; let bul = false;
  for (const l of all) { if (bul && /^[a-z(]/.test(l) && !BUL.test(l)) lines[lines.length - 1] += ' ' + l; else { lines.push(l); bul = BUL.test(l); } }
  const out = [], push = c => { if (c && c.q && c.a && c.a.length <= MAX_ANS) out.push({q:c.q.slice(0, MAX_Q), a:c.a.slice(0, MAX_A)}); };
  const term = l => { const c = l.split('\t'); if (c.length === 2 && c[0].length <= 120 && !/^(?:term|word|key ?word|definition|feature|example)s?$/i.test(c[0].trim())) return {q:c[0].trim(), a:c[1].trim()};
    for (const S of SEPS.filter(x => x[2] === 1 && x[0] !== 'bars')) { const s = splitAt(l, S[1]); if (s && s[0].split(/\s+/).length <= 8 && !/[.?!]$/.test(s[0])) return {q:s[0], a:s[1]}; } return null; };
  let para = '';
  const flush = () => { if (!para) return; para.replace(/([.!?])\s+(?=[A-Z(])/g, '$1\n').split('\n').forEach(s => push(sentence(s))); para = ''; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l) { flush(); continue; }
    const isBul = BUL.test(l), body = l.replace(BUL, '');
    /* a heading with a list under it */
    if (!isBul && l.length <= 80 && (/:$/.test(l) || l.length <= 60 && !/[.?!;,\t]$/.test(l) && !PLAIN.test(l))) {
      const items = [], colon = /:$/.test(l); let j = i + 1; if (!lines[j]) j++;
      while (j < lines.length && lines[j] && BUL.test(lines[j])) items.push(end(lines[j++].replace(BUL, '')));
      if (items.length >= 2 && items.every(x => x.length <= 90) && (colon || !items.some(x => term(x) || sentence(x)))) { flush(); push({q:`${end(l.replace(/:$/, ''))} (${items.length})`, a:items.join(' · ')}); i = j - 1; continue; }
    }
    const t = term(body);
    if (t) { flush(); while (lines[i + 1] && /^[a-z(]/.test(lines[i + 1]) && !BUL.test(lines[i + 1]) && !term(lines[i + 1])) t.a += ' ' + lines[++i]; push(t); continue; }   // an answer that runs onto the next line
    if (/\?$/.test(body) && lines[i + 1] && !BUL.test(lines[i + 1])) { flush(); push({q:body, a:end(lines[++i])}); continue; }
    if (isBul) { flush(); para = body; flush(); continue; }
    para += (para ? ' ' : '') + body;
    if (/[.!?]$/.test(body) && !(lines[i + 1] && /^[a-z]/.test(lines[i + 1]))) flush();
  }
  flush();
  const seen = new Set(), cards = out.filter(c => { const k = same(c.q); return k && !seen.has(k) && seen.add(k); });
  return P.cards.length > cards.length * 1.5 ? P.cards : cards;
}
