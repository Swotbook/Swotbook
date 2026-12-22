/* Finds your exams in a timetable: your school's list, an exam board's, a mock timetable, or anything with papers and
   dates in it. It works out how the timetable is laid out, then uses only the date that goes with each paper. When it
   can't tell which date that is, the paper is left for you to fill in. No date is ever guessed.
   readTimetable(text, {exams, course, names, year, today, kind, at}) →   at(offset) → {x, y}: where the words are on the page, in a PDF
     names  {key: name} for the subjects you added yourself. They have no exam board here, so they're found by name
     kind   'exam' (May to July of your exam year) or 'mock' (any other time). Pass kind to say which it is
     found  [{id, k, n, part, d:'2027-06-08', s:'AM' | 'PM' | '', at:'09:00' | '', from:'the words it came from', warn}]
            id: the exam paper (exams only) · n: paper number, 0 when a mock doesn't say · part: 'Pure', 'Human'…
     none   [exam ids it saw without a date it could be sure of]
     other  [{k, b, name, code}] papers from another board, or for a subject you haven't picked
     none is empty for mocks · year   the year of its dates · past: true when they're all over · codes: it has exam board codes in it
     summer all in May to July · wide: it lists far more exams than one student sits */
import { CATALOGUE } from './boards.js';
import { pageOf } from './layout.js';

const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const DAY = '(\\d{1,2})(?:st|nd|rd|th)?', WD = '(?:\\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?,?\\s*)?';
const monthOf = s => ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(s.slice(0, 3).toLowerCase()) + 1;
const pad = n => String(n).padStart(2, '0'), day = s => new Date(s + 'T12:00');
const summer = m => m >= 5 && m <= 7;

/* every match of a pattern, blanked out of the text so nothing else reads it as something it isn't */
const take = (t, re, f) => t.replace(re, (...a) => f(a, a[a.length - 2]) === false ? a[0] : a[0].replace(/[^\n]/g, ' '));

/* the dates: 8 June 2027, Tue 8th Jun, 08/06/27, 2027-06-08, June 8, 2027 */
function findDates(t, year) {
  const D = [], ok = y => y >= year - 2 && y <= year + 3, yr = s => s ? (s.length === 2 ? 2000 + +s : +s) : 0;
  const add = (pos, len, d, m, y, wd) => { if (y && !ok(y) || m < 1 || m > 12 || d < 1 || d > new Date(y || 2028, m, 0).getDate()) return; D.push({pos, end:pos + len, dd:+d, m, y:y || 0, wd:(wd || '').toLowerCase()}); };
  t = take(t, new RegExp(WD + '\\b(20\\d\\d)-(\\d\\d)-(\\d\\d)(?=\\b|T)', 'gi'), (a, p) => add(p, a[0].length, +a[4], +a[3], +a[2], a[1]));
  t = take(t, new RegExp(WD + '\\b' + MONTH + '\\.?\\s+' + DAY + ',?\\s+(20\\d\\d)\\b', 'gi'), (a, p) => add(p, a[0].length, +a[3], monthOf(a[2]), +a[4], a[1]));
  t = take(t, new RegExp(WD + '\\b' + DAY + '[ \\t\\-/.]*(?:of\\s+)?' + MONTH + '\\b\\.?,?(?:[ \\t\\-/\'’]*(20\\d\\d|\\d\\d(?![:.]\\d|\\d|\\s*(?:m|min|mins|marks)\\b)))?', 'gi'), (a, p) => { const y = yr(a[4]); add(p, a[0].length, +a[2], monthOf(a[3]), a[4]?.length === 2 && !ok(y) ? 0 : y, a[1]); });
  t = take(t, new RegExp('(^|[^\\d/.\\-\\w])' + WD + '(\\d{1,2})([/.\\-])(\\d{1,2})\\4(20\\d\\d|\\d\\d)(?![\\d/])', 'gi'), (a, p) => add(p + a[1].length, a[0].length - a[1].length, +a[3], +a[5], yr(a[6]), a[2]));
  if (!D.length) t = take(t, new RegExp('(^|[^\\w/.])' + WD + '(\\d{1,2})/(\\d{1,2})(?![\\w/.])', 'gi'), (a, p) => add(p + a[1].length, a[0].length - a[1].length, +a[3], +a[4], 0, a[2]));
  return [D.sort((a, b) => a.pos - b.pos), t];
}
/* morning or afternoon, and the start time. A length such as 2:00 or 1h 45m isn't a time, and nor is when it finishes */
function findTimes(t) {
  const L = [];
  t = take(t, /(^|[^\w:.])(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))? ?([ap])\.?m\b\.?/gi, (a, p) => {
    if (!a[3] && /(?:papers?|component|comp|unit|ppr|\bp|no\.?|[\d/])\s*$/i.test(t.slice(Math.max(0, p - 12), p + a[1].length))) return false;   // "Paper 1 AM"
    const pm = /p/i.test(a[4]), h = +a[2] % 12 + (pm ? 12 : 0); L.push({pos:p + a[1].length, end:p + a[0].length, s:pm ? 'PM' : 'AM', at:pad(h) + ':' + (a[3] || '00'), sure:true}); });
  t = take(t, /(^|[^a-z.])(a\.?m\b\.?|p\.?m\b\.?|morning|afternoon)(?![a-z])/gi, (a, p) => { L.push({pos:p + a[1].length, end:p + a[0].length, s:/^(p|afternoon)/i.test(a[2]) ? 'PM' : 'AM', at:'', sure:true}); });
  t = take(t, /(^|[^\d:.])(0?8|0?9|1[0-6])[:.]([0-5]\d)(?![\d:.]|\s*(?:h|hrs?|hours?|mins?)\b)/gi, (a, p) => { L.push({pos:p + a[1].length, end:p + a[0].length, s:+a[2] < 12 ? 'AM' : 'PM', at:pad(+a[2]) + ':' + a[3]}); });
  L.sort((a, b) => a.pos - b.pos);
  return [L.filter((x, i) => !(i && x.at && L[i - 1].at && /^[\s\-–—|]*(?:to|until|till)?[\s\-–—|]*$/i.test(t.slice(L[i - 1].end, x.pos)))), t];
}

/* a board's paper codes: AQA 7402/1, Edexcel 9MA0/01 (Paper 3 is /31 and /32), OCR H240/01. 0 looks like O, Q or D in a
   photo, and 1 like I or L. The second pattern is the code on its own */
const NOT_LEN = '(?!\\d|\\s*(?:H|HR|HRS|HOUR|HOURS|M|MIN|MINS|MINUTES)\\b)', SEP = '\\s*[/\\\\\\-–—_.|]?\\s*';
const codeRe = code => {
  const c = code.split('').join(' ?').replace(/0/g, '[0OQD]');
  return [new RegExp(`(^|\\W)${c}${SEP}[0OQD]?([1-3IL])([12](?!\\d)|\\s?[A-E]{1,2}(?!\\w))?${NOT_LEN}(?![A-Z0-9])`, 'g'), new RegExp(`(^|\\W)${c}(?!\\w)`, 'g')];
};
const ANYCODE = /(^|\W)(?:[78]\d{3}[A-Z]?\s*[/\-]\s*[1-9]|[1-9][A-Z]{2}\d\s*[/ ]\s*\d{1,2}|[HJY]\d{3}\s*\/\s*\d\d|[ABC]\d{3}U\w\d)(?![A-Z])/g;
const NAME = {ma:/\bmath(?:s|ematics)?\b/i, ph:/\bphysics\b/i, ch:/\bchemistry\b/i, bi:/\bbiology\b/i, ge:/\bgeog(?:raphy)?\b/i, ps:/\bpsych(?:ology)?\b/i};
/* other subjects, so that "Paper 2" under History isn't taken for the subject above it; and exams that aren't A levels */
const ELSE = /\b(?:further\s+(?:pure\s+)?math\w*|further\s+(?:pure|stat\w*|mech\w*)|core\s+math\w*|history|english|french|spanish|german|italian|latin|greek|economics|business|sociology|politics|law|comput\w+|religious|philosophy|art|music|drama|theatre|physical\s+education|media|film|design|electronics|geology|environmental|accounting|classic\w*|dance|photography|textiles|food|health|btec|epq|sport\w*)\b/gi;
const SKIP = /\b(?:gcse|igcse|level\s*2|as[ -]level|advanced\s+subsidiary|nea|non.?exam\w*|coursework|endorsement)\b/i, AS = /\bAS\b/;
const PART = {ma:[[/\bpure\b/i, 'Pure'], [/\bstat(?:s|istics)?\b/i, 'Statistics'], [/\bmech(?:anics)?\b/i, 'Mechanics'], [/\bapplied\b/i, 'Applied']], ge:[[/\bphysical\b/i, 'Physical'], [/\bhuman\b/i, 'Human']]};
const PNO = /\b(?:papers?|component|comp|unit|ppr|p)\s*(?:no\.?\s*|number\s*)?[#:]?\s*(?:0?([1-3])(?:[12](?!\d)|\s?[ab](?!\w))?(?![\d:.]\d|\d|\s*(?:h|hrs?|hours?|m|mins?)\b)|(one|two|three|i{1,3})\b)/gi;
const pno = m => m[1] ? +m[1] : {one:1, i:1, two:2, ii:2, three:3, iii:3}[m[2].toLowerCase()];
const plain = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
/* which paper a line is about when it doesn't give a number: by its title ("Unified Physics") */
function byTitle(line, k, board, exams) {
  const l = ' ' + plain(line) + ' ', T = exams.map((e, i) => [plain(e.p.split(': ')[1] || ''), i + 1]).filter((x, i, a) => x[0] && !/^(pure|synoptic)$/.test(x[0]) && a.filter(y => y[0] === x[0]).length === 1).sort((a, b) => b[0].length - a[0].length);
  const hit = T.find(([t]) => l.includes(' ' + t + ' ')); if (hit) return hit[1];
  return k === 'ma' && board === 'edexcel' && /\b(?:stat(?:s|istics)?|mech(?:anics)?|applied)\b/i.test(line) && !/\bpure\b/i.test(line) ? 3 : 0;
}
/* a subject you added yourself, by the name you gave it, allowing for the usual short forms: "Eng Lit", "Further Mathematics" */
const SHORT = {maths:'math(?:s|ematics)?', math:'math(?:s|ematics)?', mathematics:'math(?:s|ematics)?', english:'eng(?:lish)?', literature:'lit(?:erature)?', language:'lang(?:uage)?', and:'(?:and|&)', '&':'(?:and|&)', science:'sci(?:ence)?'};
const byName = n => new RegExp('(^|[^a-z])(' + n.toLowerCase().split(/\s+/).filter(Boolean).map(w => SHORT[w] || w.replace(/[^a-z0-9]/g, c => '\\' + c)).join('\\.?\\s+') + ')(?![a-z])', 'gi');
/* a line that's only a date (with a day, a session or a time), as a heading or a table's cell would be. One with more words is
   a sentence, and one about printing, results or a contingency day isn't about an exam */
const OK_WORD = /\b(?:day|date|week|session|start|time|exams?|examinations?|mocks?|summer|a[ -]?levels?|gce|year|on|the|\d+)\b/gi;
const NOISE = /\b(?:printed|issued|published|updated|created|generated|version|d\.?o\.?b|birth|born|contingency|results?|deadline|commencing|beginning|w\/?c|sent|received|between|until)\b/i;

/* A PDF or a photo is read in more than one way (js/layout.js, js/ocr.js): the one that finds most is used, with anything only
   the others found. A date they don't agree on is pointed out */
export function readPages(layouts, o) {
  const all = layouts.flatMap(l => [readTimetable(l.lines.text, {...o, at:l.lines.at}), readTimetable(l.rows.text, {...o, at:l.rows.at, rows:true})]);
  const score = r => r.found.length * 10 + r.found.filter(f => f.s).length - r.found.filter(f => f.warn).length * 2, best = all.reduce((a, b) => score(b) > score(a) ? b : a), key = f => f.id || f.k + f.n + f.part;
  for (const r of all) if (r !== best && r.kind === best.kind) for (const f of r.found) {
    const same = best.found.filter(g => key(g) === key(f));
    if (!same.length) best.found.push(f);
    else if (f.id && same[0].d !== f.d) same[0].warn ||= 'Swotbook wasn’t sure which date goes with this one';
    else { const g = same.find(g => g.d === f.d); if (g) { g.s ||= f.s; g.at ||= f.at; } }
  }
  const order = o.exams.map(e => e.id); best.found.sort((a, b) => best.kind === 'exam' ? order.indexOf(a.id) - order.indexOf(b.id) : a.d.localeCompare(b.d) || (a.s === 'PM') - (b.s === 'PM'));
  best.none = [...new Set(all.flatMap(r => r.none))].filter(id => best.kind === 'exam' && !best.found.some(f => f.id === id));
  return best;
}

export function readTimetable(text, o) {
  const {exams, course, today} = o, raw = String(text || '').replace(/\r\n?/g, '\n').replace(/[\u00a0\u2000-\u200b\u202f]/g, ' ').slice(0, 80000);
  let [D0, t] = findDates(raw, o.year), T; [T, t] = findTimes(t);
  const start = [0]; for (let i = 0; i < raw.length; i++) if (raw[i] === '\n') start.push(i + 1);
  const ln = p => { let a = 0, b = start.length - 1; while (a < b) { const m = (a + b + 1) >> 1; start[m] <= p ? a = m : b = m - 1; } return a; };
  const lines = t.split('\n'), rawLine = i => raw.slice(start[i], (start[i + 1] ?? raw.length + 1) - 1), up = t.toUpperCase().length === t.length ? t.toUpperCase() : t;

  /* ---------- the papers ---------- */
  const mine = Object.fromEntries(Object.keys(course).map(k => [k, exams.filter(e => e.k === k)])), P = [], X = [], other = [];
  const seen = (k, n, pos, end) => { if (n && !mine[k][n - 1]) return; const p = {k, n, id:n ? mine[k][n - 1].id : '', pos, end, ln:ln(pos)}; P.push(p); X.push(p); };
  for (const [k, C] of Object.entries(CATALOGUE)) for (const [b, B] of Object.entries(C.boards)) {
    const [unit, bare] = codeRe(B.code), at = new Set(); let any = false;
    for (const m of up.matchAll(unit)) { any = true; const p = m.index + m[1].length; at.add(p); if (course[k] === b) seen(k, /[IL]/.test(m[2]) ? 1 : +m[2], p, m.index + m[0].length); }
    for (const m of up.matchAll(bare)) {
      const p = m.index + m[1].length, i = ln(p); if (at.has(p)) continue; any = true;
      if (course[k] === b) { const rest = lines[i].slice(p - start[i] + m[0].length - m[1].length), q = [...rest.matchAll(PNO)][0], n = q ? pno(q) : byTitle(rest, k, b, mine[k]); if (n) seen(k, n, p, m.index + m[0].length); }
    }
    if (any && course[k] !== b) other.push({k, b, name:C.name, code:`${B.label} ${B.code}`});
  }
  const own = Object.entries(o.names || {}).filter(([k, n]) => mine[k] && n.trim()).sort((a, b) => b[1].length - a[1].length).map(([k, n]) => [k, byName(n)]);
  const codes = P.length > 0, coded = new Set([...P.map(p => p.k), ...other.map(x => x.k)]);
  for (const m of up.matchAll(ANYCODE)) { const pos = m.index + m[1].length; if (!X.some(x => x.pos <= pos && x.end > pos)) X.push({id:'~' + m[0].replace(/\W/g, ''), pos, end:m.index + m[0].length, ln:ln(pos)}); }
  /* and by name, for a subject with no codes: "Biology Paper 1", or a heading of Biology with its papers under it */
  let ctx = '';
  lines.forEach((l, i) => {
    const S = [], base = start[i], nope = (k, s) => P.push({k, n:0, id:'', pos:base + s.pos, end:base + s.end, ln:i, bare:true}); let rest = l;
    for (const [k, re] of own) rest = rest.replace(re, (m, a, w, p) => { S.push({k, pos:p + a.length, end:p + m.length}); return a + ' '.repeat(w.length); });
    rest = rest.replace(ELSE, (m, p) => { S.push({k:'', pos:p, end:p + m.length}); return ' '.repeat(m.length); });
    for (const k of Object.keys(NAME)) for (const m of rest.matchAll(new RegExp(NAME[k].source, 'gi'))) S.push({k:mine[k]?.length && (!coded.has(k) || o.photo && !other.some(x => x.k === k)) ? k : '', pos:m.index, end:m.index + m[0].length});
    S.sort((a, b) => a.pos - b.pos);
    if (SKIP.test(l) || AS.test(l)) { ctx = ''; return; }
    if (o.photo && codes && X.some(x => x.ln === i && x.end <= start[i] + l.length)) return;   // its code has been read
    const N = [...l.matchAll(PNO)].map(m => ({n:pno(m), pos:m.index, end:m.index + m[0].length}));
    if (!N.length && S[0]?.k) { const m = /^[\s:–-]*(?:a\s)?0?([1-3])(?![\d:./]|\s*(?:h|hrs?|hours?|m|mins?|(?:st|nd|rd|th)\b)\b)/.exec(l.slice(S[0].end)); if (m) N.push({n:+m[1], pos:S[0].pos, end:S[0].end + m[0].length}); }
    for (const q of N) {
      const s = S.filter(x => x.pos <= q.pos).pop() || S[0], k = s ? s.k : ctx, own = s && !s.used; if (s) s.used = true;
      if (k) seen(k, q.n, base + (own ? Math.min(s.pos, q.pos) : q.pos), base + Math.max(q.end, own ? s.end : 0)); else if (!codes) X.push({id:'~' + i + '.' + q.pos, pos:base + q.pos, end:base + q.end, ln:i});
    }
    if (!N.length && S.length) {
      const k = S[0].k || (S[0].k === '' ? '' : ctx), n = k ? byTitle(l, k, course[k], mine[k]) : 0;
      S[0].used = true;
      if (n) seen(k, n, base + S[0].pos, base + S[0].end); else if (k) nope(k, S[0]); else if (!codes) X.push({id:'~' + i, pos:base + S[0].pos, end:base + S[0].end, ln:i, bare:true});
    }
    /* "Biology (AM), Maths Pure (PM)": the others on the line, as long as they're listed and not where it is ("Maths block") */
    S.forEach((s, j) => { if (j && s.k && !s.used && S[j - 1].k !== s.k && /[,;&+]|\band\b/i.test(l.slice(S[j - 1].end, s.pos)) && !/^\s*(?:block|building|corridor|room|rooms|dep\w*|class\w*|office|\d)/i.test(l.slice(s.end))) nope(s.k, s); });
    if (S.length) ctx = S[S.length - 1].k;
  });
  X.sort((a, b) => a.pos - b.pos); P.sort((a, b) => a.pos - b.pos);

  /* Which heading across the page something is under. In a PDF, by where it is; in a table that was pasted, by its column, and
     only when the row has as many columns as the headings do */
  const tabs = (i, p = raw.length) => (raw.slice(start[i], Math.min(p, (start[i + 1] ?? raw.length + 1) - 1)).match(/\t/g) || []).length;
  const cx = x => (o.at(x.pos).x + o.at(x.end - 1).x) / 2;
  const under = (x, H) => {
    if (!o.at) return tabs(H[0].ln) > 0 && tabs(x.ln) === tabs(H[0].ln) ? H.find(h => tabs(h.ln, h.pos) === tabs(x.ln, x.pos)) || null : null;
    const c = cx(x), hs = H.map(cx), gap = Math.min(...hs.slice(1).map((v, i) => Math.abs(v - hs[i]))), j = hs.reduce((b, v, i) => Math.abs(v - c) < Math.abs(hs[b] - c) ? i : b, 0);
    return Math.abs(hs[j] - c) <= gap * .55 ? H[j] : null;
  };
  /* In a PDF or a photo, a date printed once beside several rows, level with the first of them or with the middle. Every row
     of the table counts, even ones about something else. If it could be read either way, it's left alone */
  const X0 = lines.map((l, i) => o.at ? o.at(start[i] + Math.max(0, rawLine(i).search(/\S/))) : null), sess = i => T.find(q => ln(q.pos) === i)?.s || '';
  function beside(D, all) {
    const got = new Map(), has = new Set(all.map(x => x.ln)), edge = Math.max(...D.map(d => o.at(d.end - 1).x)), step = Math.min(...[...has].map(i => X0[i].y).sort((a, b) => a - b).map((y, i, a) => i ? y - a[i - 1] : 1e9));
    if (Math.min(...all.map(x => o.at(x.pos).x)) < edge) return null;   // the dates aren't in a column of their own
    /* the table: from its first exam up and down, while each line is a date, an exam, or has nothing in the date column */
    const inT = i => rawLine(i).trim() && (has.has(i) || D.some(d => d.ln === i) || X0[i].x > edge), near = (i, j) => rawLine(j)?.trim() && pageOf(X0[i].y) === pageOf(X0[j].y) && Math.abs(X0[i].y - X0[j].y) < step * 1.4, done = new Set();
    for (const s of [...has].sort((a, b) => a - b)) {
      if (done.has(s)) continue;
      let a = s, b = s; while (a > 0 && near(a, a - 1) && inT(a - 1)) a--; while (b < lines.length - 1 && near(b, b + 1) && inT(b + 1)) b++;
      const R = [], Q = D.filter(d => d.ln >= a && d.ln <= b).map(d => ({d, y:o.at(d.pos).y}));
      for (let i = a; i <= b; i++) { if (has.has(i)) done.add(i); const q = D.find(d => d.ln === i); if (!q || has.has(i) || o.at(start[i] + rawLine(i).trimEnd().length - 1).x > edge + 1) R.push({i, y:X0[i].y, s:sess(i)}); }
      if (!Q.length) continue;
      const lvl = (y, q) => Math.abs(y - q.y) < step * .2, ok = G => G && G.every(([, L]) => !L.some((r, i) => i && r.s === 'AM' && L[i - 1].s === 'PM')) ? G : null;   // a day never goes from afternoon back to morning
      const top = () => { const at = Q.map(q => R.findIndex(r => lvl(r.y, q))); return at[0] === 0 && at.every((v, i) => !i || v > at[i - 1]) ? Q.map((q, i) => [q.d, R.slice(at[i], at[i + 1] ?? R.length)]) : null; };
      const mid = () => { let i = 0; const G = []; for (const q of Q) { let n = 1; while (i + n <= R.length && !lvl((R[i].y + R[i + n - 1].y) / 2, q)) n++; if (i + n > R.length) return null; G.push([q.d, R.slice(i, i + n)]); i += n; } return i === R.length ? G : null; };
      const t = ok(top()), m = ok(mid()), G = t && m ? (JSON.stringify(t.map(g => g[1].length)) === JSON.stringify(m.map(g => g[1].length)) ? t : null) : t || m; if (!G) continue;
      for (const [d, L] of G) for (const r of L) for (const x of all) if (x.ln === r.i) got.set(x, d);
    }
    return got;
  }

  /* ---------- which date goes with which paper ---------- */
  const mode = o.kind || (D0.some(d => summer(d.m) && (!d.y || d.y >= o.year || codes)) && P.some(p => p.n) ? 'exam' : 'mock');
  /* the date in full. With no year: your exam year, or for a mock the nearest one */
  const full = d => {
    const f = y => `${y}-${pad(d.m)}-${pad(d.dd)}`; if (d.y) return f(d.y); if (mode === 'exam') return f(o.year);
    const y = +today.slice(0, 4), near = [y - 1, y, y + 1].map(f).filter(x => (day(x) - day(today)) / 864e5 > -75); return near[0];
  };
  function match(kind) {
    const D = D0.filter(d => kind === 'exam' ? summer(d.m) : o.kind === 'mock' || !summer(d.m) || d.y && d.y < o.year).map(d => ({...d, ln:ln(d.pos)}));
    if (!D.length) return {found:[], none:[]};
    /* mocks can be a subject with no paper number: when the date is on the same line, or it's under a date and has no papers of its own */
    const dated = new Set(D.map(d => d.ln)), bare = kind === 'exam' ? [] : P.filter(p => p.bare && (dated.has(p.ln) || !P.some(q => q.n && q.k === p.k && q.pos > p.pos && !P.some(r => r.bare && r.pos > p.pos && r.pos < q.pos))));
    let mineP = [...P.filter(p => p.n), ...bare], all = kind === 'exam' ? X.filter(x => !x.bare) : [...X, ...bare];
    all = all.sort((a, b) => a.pos - b.pos);
    /* a list of what you're entered for, above the timetable itself */
    const d1 = D.find(d => !NOISE.test(rawLine(d.ln)))?.pos ?? 0; for (const L of [mineP, all]) for (let i = L.length - 1; i >= 0; i--) if (L[i].pos < d1 && ln(d1) !== L[i].ln && L[i].id && L.some(q => q.id === L[i].id && q.pos > d1)) L.splice(i, 1);
    mineP.sort((a, b) => a.pos - b.pos);
    if (!mineP.length) return {found:[], none:[]};
    for (const d of D) {
      const n = D.filter(e => e.ln === d.ln).length, l = lines[d.ln]; d.many = n > 1; d.solo = !all.some(x => x.ln === d.ln); d.noise = NOISE.test(l);
      d.head = d.solo && n === 1 && !d.noise && (l.replace(OK_WORD, ' ').match(/[a-z]{2,}/gi) || []).length <= 2;
    }
    const got = new Map(), warn = new Map(), onLine = new Set(all.filter(x => D.some(d => d.ln === x.ln && !d.solo)).map(x => x.ln));
    /* a date on the paper's own line. With several of each, they go together in order */
    for (const i of onLine) {
      const L = all.filter(x => x.ln === i), Q = D.filter(d => d.ln === i), ids = [...new Set(L.map(x => x.id || x.pos))];
      /* a photo's rows can run into each other when it misses a date, so one date there is only for exams side by side */
      if (Q.length === 1) { if (!(o.photo && o.rows && ids.length > 1 && new Set(L.map(x => Math.round(o.at(x.pos).y / 6))).size > 1)) L.forEach(x => got.set(x, Q[0])); }
      else if (ids.length === Q.length) L.forEach(x => got.set(x, Q[ids.indexOf(x.id || x.pos)]));
      else if (ids.length === 1) { const x = L[0], d = Q.reduce((a, b) => Math.abs(b.pos - x.pos) < Math.abs(a.pos - x.pos) ? b : a); L.forEach(y => { got.set(y, d); if (new Set(Q.map(full)).size > 1) warn.set(y, 'There’s more than one date on that line'); }); }
    }
    /* a week across the page, with each day's exams under its date */
    for (const x of all) if (!onLine.has(x.ln)) { const d = D.filter(q => q.ln < x.ln).pop(), H = d ? D.filter(q => q.ln === d.ln) : []; if (H.length > 1 && !onLine.has(d.ln)) { const h = under(x, H); if (h) { got.set(x, h); x.grid = H; } } }
    const first = all[0], last = all[all.length - 1], prev = x => D.filter(d => d.pos < x.pos).pop(), groups = all.filter((x, i) => !i || x.id !== all[i - 1].id || !x.id);
    const col = o.at && all.some(x => !got.has(x)) ? D.filter(d => !d.noise && !d.many) : [], side = col.length && !o.rows ? beside(col, all) : null;
    /* the dates have a column of their own, so they aren't headings with papers under them */
    const apart = side || col.length && Math.max(...col.map(d => o.at(d.end - 1).x)) < Math.min(...all.map(x => o.at(x.pos).x));
    if (side) side.forEach((d, x) => { if (!got.has(x)) got.set(x, d); });
    if (apart || o.at && onLine.size) ;
    else if (onLine.size) {
      /* a table with the date on the first row of each day: the rows under it leave the date empty */
      const left = [...onLine].every(i => D.find(d => d.ln === i).pos < all.find(x => x.ln === i).pos), split = D.some(d => d.solo && d.ln > first.ln && d.ln < last.ln);
      if (left && !split && onLine.has(first.ln)) for (const x of all) if (!onLine.has(x.ln)) {
        const lead = lines[x.ln].slice(0, x.pos - start[x.ln]).replace(/\b(?:aqa|edexcel|pearson|ocr|wjec|eduqas|gce|a[ -]?level|session)\b/gi, ' '), o2 = all.filter(y => y.ln < x.ln && onLine.has(y.ln)).pop();
        if (!/[a-z]{2,}|\d/i.test(lead) && !/\b(?:tb[cad]|no date|not yet|see|unknown)\b/i.test(lines[x.ln]) && got.get(o2)) { got.set(x, got.get(o2)); warn.set(x, 'Its date was on the line above'); }
      }
    } else {
      /* a date with its papers under it, or one thing to a line, with the date always on the same side of the paper */
      const next = (x, i) => D.find(d => d.pos > x.pos && !d.noise && !d.many && d.pos < (groups[i + 1]?.pos ?? 1e9)), mid = L => { const a = L.sort((x, y) => x - y); return a[a.length >> 1]; };
      const before = !!prev(first)?.head, after = groups.every((x, i) => next(x, i));
      let use = before && !after ? 'before' : after && !before ? 'after' : '';
      if (before && after) { const b = mid(groups.map(x => x.pos - prev(x).end)), a = mid(groups.map((x, i) => next(x, i).pos - x.end)); use = b < a * .6 ? 'before' : a < b * .6 ? 'after' : ''; }
      if (use === 'before') all.forEach(x => { const d = prev(x); if (d?.head) got.set(x, d); });
      if (use === 'after') groups.forEach((x, i) => { const d = next(x, i); all.filter(y => y === x || x.id && y.id === x.id && y.pos > x.pos && y.pos < d.pos).forEach(y => got.set(y, d)); });
    }

    /* ---------- morning or afternoon ---------- */
    const when = (x, d) => {
      const on = T.filter(q => ln(q.pos) === x.ln), mates = all.filter(y => y.ln === x.ln).sort((a, b) => a.pos - b.pos), nx = groups.find(g => g.pos > x.pos && (g.id !== x.id || !x.id))?.pos ?? 1e9, nd = D.find(q => q.pos > Math.max(x.end, d.end))?.pos ?? 1e9;
      /* sessions across the top: Date, Morning, Afternoon; or down the side, with a week across the page */
      const TH = T.filter(q => q.sure && ln(q.pos) < x.ln).map(q => ({...q, ln:ln(q.pos)})), hl = TH.length ? TH[TH.length - 1].ln : -1, H = TH.filter(q => q.ln === hl);
      if (x.grid) { const same = on.filter(q => under({...q, ln:x.ln}, x.grid) === d), lab = on.filter(q => q.pos < x.pos && (o.at ? o.at(q.end - 1).x < o.at(x.grid[0].pos).x : tabs(x.ln, q.pos) === 0)), g = same.length ? same : lab; return {s:g[0]?.s || '', at:g.find(q => q.at)?.at || ''}; }
      if (!on.length && H.length > 1 && new Set(H.map(q => q.s)).size > 1 && !all.some(y => y.ln === hl) && !D.some(q => q.ln === hl)) { const h = under(x, H); return {s:h?.s || '', at:''}; }
      let L = on; const ids = [...new Set(mates.map(y => y.id || y.pos))];
      if (ids.length > 1 && on.length > 1 && new Set(on.map(q => q.s)).size > 1) L = on.length === ids.length ? [on[ids.indexOf(x.id || x.pos)]] : o.rows ? [] : on[0].pos < mates[0].pos ? on.filter(q => q.pos < x.pos).slice(-1) : on.filter(q => q.pos > x.pos).slice(0, 1);
      if (!L.length && o.rows && on.length) return {s:'', at:''};
      if (!L.length && d.ln !== x.ln) {
        const free = T.filter(q => !all.some(y => y.ln === ln(q.pos) && y.ln !== x.ln)), A = free.filter(q => q.pos > start[d.ln] && q.pos < x.pos && d.pos < x.pos), g = A.length ? free.filter(q => ln(q.pos) === ln(A[A.length - 1].pos)) : [];
        L = g.length ? (new Set(g.filter(q => q.sure).map(q => q.s)).size > 1 ? [] : g) : free.filter(q => q.pos > x.pos && q.pos < Math.min(nx, nd)).slice(0, 2);
      }
      const s = L.find(q => q.sure)?.s || L[0]?.s || '', c = L.find(q => q.at && q.s === s);
      return {s, at:c?.at || ''};
    };
    const out = [], key = p => p.id && kind === 'exam' ? p.id : p.k + p.n + full(got.get(p)), none = new Set();
    for (const p of mineP) {
      const d = got.get(p); if (!d) { if (p.id) none.add(p.id); continue; }
      const line = rawLine(p.ln), from = ((d.ln === p.ln ? '' : raw.slice(d.pos, d.end).trim() + ' … ') + line).replace(/\s+/g, ' ').trim(), w = when(p, d), stop = P.find(q => q.ln === p.ln && q.pos > p.pos), bit = raw.slice(p.pos, stop ? stop.pos : start[p.ln + 1] ?? raw.length), part = !p.n && PART[p.k]?.find(([r]) => r.test(bit))?.[1] || '';
      const f = {id:kind === 'exam' ? p.id : '', k:p.k, n:p.n, part, d:full(d), s:w.s, at:w.at, from:from.length > 120 ? from.slice(0, 118) + '…' : from, warn:warn.get(p) || '', wd:d.wd, key:key(p)};
      const g = out.find(x => x.key === f.key);
      if (!g) out.push(f); else if (g.d !== f.d) g.warn = 'It’s in there twice, on different dates'; else { g.s ||= f.s; g.at ||= f.at; if (!f.warn) g.warn = ''; }
    }
    /* things that don't look right are pointed out, not changed */
    for (const f of out) if (f.wd && f.wd !== ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][day(f.d).getDay()]) f.warn = 'That date isn’t a ' + {mon:'Monday', tue:'Tuesday', wed:'Wednesday', thu:'Thursday', fri:'Friday', sat:'Saturday', sun:'Sunday'}[f.wd];
    return {found:out.map(({key, wd, ...f}) => f), none:[...none].filter(id => !out.some(f => f.id === id))};
  }
  let kind = mode, r = match(kind);
  if (!r.found.length && !o.kind) { const k2 = kind === 'exam' ? 'mock' : 'exam', r2 = match(k2); if (r2.found.length) { kind = k2; r = r2; } }
  const found = kind === 'exam' ? exams.map(e => r.found.find(f => f.id === e.id)).filter(Boolean) : r.found.sort((a, b) => a.d.localeCompare(b.d) || (a.s === 'PM') - (b.s === 'PM'));
  if (kind === 'exam') for (const f of found) if (!f.warn && found.some(g => g !== f && g.k === f.k && g.d === f.d)) f.warn = 'Two of your papers have this date';
  const ys = found.map(f => +f.d.slice(0, 4)), y = [...ys].sort((a, b) => ys.filter(v => v === b).length - ys.filter(v => v === a).length)[0] || o.year;
  return {kind, found, none:kind === 'exam' ? r.none : [], other, year:y, codes, past:found.length > 0 && found.every(f => f.d < today), wide:new Set(X.map(x => x.id)).size > 14, summer:found.length > 0 && found.every(f => summer(+f.d.slice(5, 7)))};
}
