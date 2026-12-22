/* The Questions tab: every exam question for your subjects in one list, to filter and pick from,
   with your best mark on each, a random pick, what the command words mean, and links to real
   past papers. Built-in banks load the first time this tab (or a topic) needs them. */
import { $, esc, iso, addDays, today, centre } from '../util.js';
import { SUBJ, KEYS, PAST, PMT, topicRef, topicGroups, splitByYear, yearNow, nextYear } from '../course.js';
import { S, topicLabel } from '../store.js';
import { go, onEnter } from '../router.js';
import { hasBank, bankReady, loadBank, questionsFor, bestOf, yours, placeOf, brief } from '../questions.js';
import { openQuestion, started, lastStarted } from './exam.js';
import { openMock, resumeMock, mockOn } from './mock.js';
import { openTopic, openSubject, currentTopic } from './subjects.js';
import { reveal } from './flashcards.js';
import { show } from '../maths.js';

const PAGE = 12, F = {k:'', y:null, topic:'', len:'', st:'', shown:PAGE};   // filters: subject, year (Maths; null until you choose), topic, length, status; how many rows show
let loading = false; const failed = new Set();   // a bank that can't load (offline) isn't tried again in a loop
const LEN = [['', 'Any length'], ['s', '1–3 marks'], ['m', '4–6 marks'], ['l', '7+ marks']];
const ST = [['', 'All'], ['new', 'Not tried'], ['retry', 'Under 60%']];
const fitLen = (q, l) => !l || (l === 's' ? q.m <= 3 : l === 'm' ? q.m >= 4 && q.m <= 6 : q.m >= 7);
const pc = b => b.s / b.m;
const fitSt = (q, s) => { if (!s) return true; const b = bestOf(q.id); return s === 'new' ? !b : !!b && pc(b) < .6; };
const seg = (list, key, cur) => list.map(([v, l]) => `<button type="button" data-${key}="${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('');
/* a subject split by year shows the year you ask for: 1, 2 or 0 for both. In Year 1 it starts on Year 1, and the list of every
   subject leaves out Year 2's questions you haven't tried */
const YR = [[0, 'Both years'], [1, 'Year 1'], [2, 'Year 2']], split = () => !!F.k && splitByYear(F.k), year = () => F.y ?? (yearNow() === 1 ? 1 : 0);
const wanted = q => { const y = topicRef(q.topic).y; return !y || (split() ? !year() || y === year() : !nextYear(q.topic) || !!bestOf(q.id)); };
const every = () => KEYS.flatMap(k => topicGroups(k).flatMap(p => p.ids.flatMap(id => questionsFor(id))));
const shown = (L = every().filter(wanted)) => L.filter(q => (!F.k || q.k === F.k) && (!F.topic || q.topic === F.topic) && fitLen(q, F.len) && fitSt(q, F.st));

/* what each command word asks for: the same across AQA, Edexcel and OCR */
const WORDS = [
  ['State, give or name', 'A short answer. No reasons needed.'],
  ['Outline', 'The main points, briefly.'],
  ['Describe', 'Say what something is like or what happens, step by step. No reasons needed.'],
  ['Explain', 'Give reasons: how or why it happens. Link each point with because or so.'],
  ['Calculate', 'Work out a value. Show your working and give units.'],
  ['Show that', 'The answer is given: the marks are for every step that gets you there.'],
  ['Determine or find', 'Work out the answer, which may take a few steps.'],
  ['Sketch', 'A rough graph or diagram with the key features labelled, such as shape and intercepts.'],
  ['Suggest', 'Use what you know in a new situation. More than one answer can get the marks.'],
  ['Compare', 'What is similar and what is different about both, side by side.'],
  ['Analyse', 'Break it down: what the data or source shows, and how the parts link.'],
  ['Discuss', 'Explore the issue from different sides, with reasons and evidence.'],
  ['Assess or evaluate', 'Weigh up the strengths and weaknesses, or the evidence for and against, then reach a judgement.'],
  ['To what extent', 'Arguments both ways, then a clear overall judgement on how far it is true.'],
  ['Justify', 'Back up a decision or conclusion with evidence.'],
];

const row = q => {
  const b = bestOf(q.id);
  return `<li style="--c:var(--${q.k})"><div><b><span class="sw"></span>${esc(F.k ? placeOf(q) : SUBJ[q.k].name)}</b>${F.k ? '' : ` · ${esc(placeOf(q))}`} · ${q.m} mark${q.m === 1 ? '' : 's'}${q.mine ? ' · added by you' : ''}<span class="xq">${show(brief(q), q.k)}</span></div><em class="${b ? (pc(b) >= .6 ? 'hi' : 'lo') : ''}">${b ? `best ${b.s}/${b.m}` : ''}</em><button type="button" data-xq="${esc(q.id)}">${started(q.id) ? 'Carry on' : 'Start'}</button></li>`;
};
/* a paper or an answer you're part way through, with the way back to it */
function renderOn() {
  const m = mockOn(), a = m ? null : lastStarted(), k = m?.k || topicRef(a?.topic)?.k;
  $('qbMock').classList.toggle('ghost', !!m);   // carrying on comes first
  $('qbOn').innerHTML = !k ? '' : `<div class="panel carry" style="--c:var(--${k})"><p><b>${m ? `${esc(m.name)} mini mock` : `Your answer on ${esc(topicLabel(a.topic))}`}</b><span><span class="sw"></span>${m ? esc([m.text, m.time].filter(Boolean).join(' · ')) : a.state === 'mark' ? 'Written, not marked yet' : `${esc(SUBJ[k].name)} · part written`}</span></p><button type="button" data-on="${m ? 'mock' : esc(a.id)}">Carry on</button></div>`;
}

export function renderQs() {
  if (!KEYS.length || $('p-questions').hidden) return;
  const wait = KEYS.filter(k => hasBank(k) && !bankReady(k) && !failed.has(k));
  if (wait.length && !loading) { loading = true; Promise.all(wait.map(k => loadBank(k).then(() => { if (!bankReady(k)) failed.add(k); }))).then(() => { loading = false; renderQs(); }); }
  if (F.k && !KEYS.includes(F.k)) F.k = '';
  const at = F.topic && topicRef(F.topic); if (F.topic && (at?.k !== F.k || (at.y && split() && year() && at.y !== year()))) F.topic = '';
  const raw = every(), all = raw.filter(wanted), list = shown(all), tried = new Set(S.exq.map(a => a.q)), wk = iso(addDays(today(), -6));
  const sum = S.exq.reduce((a, x) => [a[0] + (+x.s || 0), a[1] + (+x.m || 0)], [0, 0]);
  const mine = raw.filter(q => !nextYear(q.topic) || tried.has(q.id)), nt = mine.filter(q => tried.has(q.id)).length, nw = S.exq.filter(a => a.d >= wk).length;
  $('qbStats').textContent = nt ? `${nt} of ${mine.length} tried · ${sum[1] ? Math.round(sum[0] / sum[1] * 100) + '% average' : 'no marks yet'}${nw ? ` · ${nw} this week` : ''}` : 'Timed, then marked against a mark scheme.';
  $('qbSubj').innerHTML = seg([['', 'All'], ...KEYS.map(k => [k, SUBJ[k].name])], 'qk', F.k); centre($('qbSubj'));
  $('qbYear').hidden = !split(); $('qbYear').innerHTML = split() ? YR.map(([v, l]) => `<button type="button" data-qy="${v}" aria-pressed="${v === year()}">${l}</button>`).join('') : '';
  /* topics that have questions, in spec order, grouped by subject (and year) */
  const per = {}; all.forEach(q => { per[q.topic] = (per[q.topic] || 0) + 1; });
  const groups = (F.k ? [F.k] : KEYS).flatMap(k => { const G = topicGroups(k); return [...new Set(G.map(p => p.y || 0))].map(y => [SUBJ[k].name + (y ? `, Year ${y}` : ''), G.filter(p => (p.y || 0) === y).flatMap(p => p.ids).filter(id => per[id])]); }).filter(g => g[1].length);
  $('qbTopic').innerHTML = `<option value="">All topics</option>` + groups.map(([name, ids]) => `<optgroup label="${esc(name)}">${ids.map(id => `<option value="${id}" ${F.topic === id ? 'selected' : ''}>${esc(topicLabel(id))} (${per[id]})</option>`).join('')}</optgroup>`).join('');
  const nf = !!F.len + !!F.st; $('qbMoreN').textContent = nf ? `Filters · ${nf}` : 'Filters';
  $('qbLen').innerHTML = seg(LEN, 'ql', F.len);
  $('qbSt').innerHTML = seg(ST, 'qs', F.st);
  $('qbRand').disabled = !list.length; $('qbRand').hidden = !all.length && !wait.length; $('qbMock').hidden = !KEYS.some(hasBank);
  renderOn();
  const names = L => L.map(k => SUBJ[k].name).join(' or ').replace(/ or (?=.* or )/g, ', ');
  const none = KEYS.filter(k => !hasBank(k)), only = F.k ? (hasBank(F.k) ? [] : [F.k]) : none.length === KEYS.length ? none : [];
  $('qbList').innerHTML = list.length ? `<p class="note qb-n" role="status">${list.length} question${list.length === 1 ? '' : 's'}${!F.k && raw.length > all.length ? ' · Year 2 Maths waits until you start it' : ''}</p><ol class="xlist qb-list">${list.slice(0, F.shown).map(row).join('')}</ol>${list.length > F.shown ? `<button type="button" class="ghost" id="qbMore">Show ${Math.min(PAGE, list.length - F.shown)} more</button>` : ''}`
    : `<div class="panel"><p style="margin:0">${wait.length ? 'Loading questions…' : only.length ? `No built-in questions for ${esc(names(only))} yet. Add real ones from past papers, with their mark schemes, and they’ll be listed here.` : F.st === 'retry' ? 'Nothing under 60%. Questions you score less than 60% on wait here for another go.' : F.st === 'new' ? 'You’ve tried every question here. Try another subject, or add questions from real past papers.' : 'No questions match. Try fewer filters.'}</p>${only.length && !wait.length ? '<button type="button" class="qb-add" data-qadd>Add a question</button>' : ''}</div>`;
  $('qbPast').innerHTML = `<ul class="qb-links">${KEYS.filter(k => PAST[k] || PMT[k]).map(k => `<li><span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}</span><span>${PAST[k] ? `<a href="${esc(PAST[k])}" target="_blank" rel="noopener">Past papers ↗</a>` : ''}${PMT[k] ? `<a href="${esc(PMT[k])}" target="_blank" rel="noopener">By topic ↗</a>` : ''}</span></li>`).join('')}</ul>
    <p class="note">${none.length ? `There are no built-in questions for ${esc(names(none))} yet. ` : ''}Copy a real question and its mark scheme into any topic and it’s marked the same way, saved on this device.</p>
    <div class="row" style="margin-top:10px"><button type="button" class="ghost" id="qbAdd">Add a past paper question</button></div>`;
}

export function initQs() {
  onEnter('questions', renderQs);
  $('cwList').innerHTML = WORDS.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('');
  const redraw = () => { F.shown = PAGE; renderQs(); };
  $('p-questions').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.qk != null) { F.k = b.dataset.qk; F.topic = ''; redraw(); }
    else if (b.dataset.qy != null) { F.y = +b.dataset.qy; redraw(); $('qbYear').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (b.dataset.ql != null) { F.len = b.dataset.ql; redraw(); }
    else if (b.dataset.qs != null) { F.st = b.dataset.qs; redraw(); }
    else if (b.dataset.xq) openQuestion(b.dataset.xq, 'questions');
    else if (b.dataset.on) b.dataset.on === 'mock' ? resumeMock('questions') : openQuestion(b.dataset.on, 'questions', true);
    else if (b.id === 'qbMock') openMock(F.k);
    else if (b.id === 'qbMore') { F.shown += PAGE; renderQs(); $('qbList').querySelectorAll('li')[F.shown - PAGE]?.querySelector('button')?.focus(); }
    else if (b.id === 'qbRand') { const all = shown(), mine = all.filter(yours), l = mine.length ? mine : all, fresh = l.filter(q => !bestOf(q.id)), from = fresh.length ? fresh : l; if (from.length) openQuestion(from[Math.floor(Math.random() * from.length)].id, 'questions'); }
    else if (b.id === 'qbAdd' || b.dataset.qadd != null) {
      /* the topic you're looking at, or the first one in this subject. One with no topics yet asks for a deck first */
      const at = F.topic || (F.k && topicRef(currentTopic())?.k !== F.k ? topicGroups(F.k).flatMap(p => p.ids)[0] : currentTopic()); if (at) openTopic(at); else openSubject(F.k || KEYS[0]); go('subjects'); const d = document.querySelector('#lDetail .addq'); if (d) { d.open = true; reveal(d, $('qQ')); } }
  });
  $('qbTopic').addEventListener('change', e => { F.topic = e.target.value; if (F.topic) F.k = topicRef(F.topic).k; redraw(); });
}
