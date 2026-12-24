/* Goals and exams: the grades you're aiming for (js/views/goals.js), then your journey to them as one timeline: how your tests,
   mocks and past papers have gone, what this week is for, the tests and mocks to come, how many topics to have green by the end
   of each month, every exam, and results day. The sums are in js/journey.js.
   Each test and exam opens its page (js/views/prep.js). Exam dates have an editor here, and can be filled in from a timetable
   (js/views/filldates.js). */
import { $, esc, iso, parseISO, addDays, today, T0, dayDiff, nb } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { applyCourse } from '../setup.js';
import { examList } from '../derive.js';
import { evName, evEnd, evOn } from '../events.js';
import { isTest, been, resultOf, isMarked } from '../prep.js';
import { pct, short, about, seriesName, paperOf } from '../papers.js';
import { road, thisWeek, unrated, checkpoints, moreTopics, swapTopic, isGreen, mondayOf, aimOf, toGo, gradesOf, hasPapers, why, examYear, RESULTS } from '../journey.js';
import { go, onEnter } from '../router.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';
import { goalsPanel } from './goals.js';
import { startCheck } from './quiz.js';
import { openTopic } from './subjects.js';
import { openPapers } from './questionbank.js';
import { openAdd } from './add.js';
import { openItem } from './prep.js';
import { filling, openDates, renderDates, initDates } from './filldates.js';

let exEdit = false, all = false;   // editing your dates · everything behind you is showing
const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 3.5 7.5 7 11M4 7.5h12.5M17 13l3.5 3.5L17 20M20 16.5H7.5"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>', TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9"/></svg>';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const parts = e => { const [a, b] = e.p.split(': '); return {name:`${SUBJ[e.k].name} ${a}`, paper:a, sub:b || ''}; };
const say = (d, o) => parseISO(d).toLocaleDateString('en-GB', o);
const long = d => say(d, {day:'numeric', month:'long', ...(dayDiff(d) > 300 && {year:'numeric'})});
const away = n => n < 0 ? 'Done' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days`;

/* ---------- the date editor ---------- */
function editor(L) {
  return KEYS.map(k => { const own = SUBJ[k].own, n = own ? L.filter(e => e.k === k).length : 0; return `<li class="exg"><h4><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}</h4>` + L.filter(e => e.k === k).sort((a, b) => own ? a.id.localeCompare(b.id) : 0).map(e => {
    const n = parts(e);
    return `<div class="exe"><span class="lab">${esc(n.paper)}${n.sub ? `<small>${esc(n.sub)}</small>` : ''}</span>
      <span class="dpick ${e.d ? '' : 'empty'}" data-ph="Pick a date"><input type="date" data-exd="${e.id}" value="${esc(e.d || '')}" min="${examYear() - 1}-09-01" max="${examYear()}-07-31" aria-label="${esc(n.name)} date"></span>
      <span class="ampm" role="group" aria-label="${esc(n.name)} session">${['AM', 'PM'].map(v => `<button type="button" data-exs="${e.id}" data-v="${v}" aria-pressed="${e.s === v}">${v}</button>`).join('')}</span></div>`;
  }).join('') + (own ? `<p class="exe-n">${n < 6 ? `<button type="button" class="ghost x" data-exn="${k}" data-n="${n + 1}">Add a paper</button>` : ''}${n ? `<button type="button" class="ghost x" data-exn="${k}" data-n="${n - 1}">Take off Paper ${n}</button>` : ''}</p>` : '') + '</li>'; }).join('');
}

/* ---------- the timeline ---------- */
/* one step: d the day (results day may not have one yet) · k its subject · t, sub, more, right: what it says · id: a test or exam to
   open, s: a paper's result to open · cls: 'past', 'cp' (how far to have got), 'end' (results day) */
const step = x => `<li class="${x.cls || ''}${x.id || x.s ? ' go' : ''}" style="--c:${x.k ? `var(--${x.k})` : 'var(--tint)'}">
    <span class="d">${x.d ? `${say(x.d, {day:'numeric'})}<small>${say(x.d, {month:'short'})}</small>` : `<b>Aug</b><small>${examYear()}</small>`}</span><span class="jn-n" aria-hidden="true"></span>
    <span class="p">${x.id ? `<button type="button" class="ex-m" data-exm="${esc(x.id)}">${esc(x.t)}</button>` : x.s ? `<button type="button" class="ex-m" data-exs1="${esc(x.s)}">${esc(x.t)}</button>` : esc(x.t)}${x.sub?.length ? `<small>${x.sub.filter(Boolean).map(s => esc(nb(s))).join('\u00a0· ')}</small>` : ''}${x.more || ''}</span>
    <span class="left">${x.right || ''}</span></li>`;
const chip = g => `<span class="jn-g">${esc(g)}</span>`, mark = s => `<b>${pct(s)}%</b>${s.g ? chip(s.g) : ''}`;
const wd = d => say(d, {weekday:'short'}), named = e => `${SUBJ[e.k].name} ${nb(short(e))}`;
const names = L => { const n = L.map(topicLabel); return n.length > 4 ? [...n.slice(0, 3), `${n.length - 3} more`] : n; };

/* behind you: how each test, mock and past paper went, grades you've added, and the topics that turned green each week */
const LATELY = 28, SHOWN = 3;
function behind(r) {
  const L = [], grades = {}, weeks = {};
  for (const v of S.ev) {
    const end = evEnd(v), s = resultOf(v.id), k = SUBJ[v.k] ? v.k : ''; if (!isTest(v) || v.rep || !been(end, v.at || v.s) || !isMarked(s) && dayDiff(end) <= -LATELY) continue;
    L.push({d:end, k, id:v.id, t:evName(v), sub:[wd(end)], right:isMarked(s) ? mark(s) : k ? '<span class="lk">Add your mark</span>' : 'Done', keep:!isMarked(s) && !!k && v.ask !== 'no', cls:'past'});
  }
  for (const s of S.sess) if (s.pp && !s.ev && +s.outOf > 0 && SUBJ[s.subj]) {
    const e = s.pp.e && paperOf(s.pp.e), n = SUBJ[s.subj].name;
    L.push({d:s.date, k:s.subj, s:s.id, t:e ? `${n} ${short(e)}` : s.pp.n || `${n} past paper`, sub:[e ? seriesName(s.pp.y) : n], right:mark(s), cls:'past'});
  }
  for (const k of KEYS) for (const [d, g] of S.prefs.grades?.[k] || []) (grades[d] ||= []).push([k, g]);
  const from = Object.keys(grades).sort()[0], first = from && !S.sess.some(s => s.g && +s.outOf > 0 && s.date < from);
  for (const [d, x] of Object.entries(grades)) { const t = first && d === from ? 'Where you started' : x.length > 1 ? 'Grades you added' : 'A grade you added'; L.push(x.length > 1 ? {d, t, sub:x.map(([k, g]) => `${SUBJ[k].name} ${g}`), cls:'past'} : {d, k:x[0][0], t:SUBJ[x[0][0]].name, sub:[t], right:chip(x[0][1]), cls:'past'}); }
  for (const [id, d] of Object.entries(S.prefs.went || {})) if (d < r.M && topicRef(id) && isGreen(id)) (weeks[mondayOf(parseISO(d))] ||= []).push(id);
  for (const [m, x] of Object.entries(weeks)) L.push({d:iso(addDays(parseISO(m), 6)), t:`${plural(x.length, 'topic')} turned green`, sub:names(x), cls:'past'});
  L.sort((a, b) => a.d.localeCompare(b.d));
  const show = L.filter((x, i) => all || x.keep || i >= L.length - SHOWN || L.length === SHOWN + 1);
  return {show, more:L.length - show.length};
}
/* still to come, soonest first. A test every week is there once, on its next day */
const nextOn = v => { if (!v.rep) return v.d; for (let i = 0; i < 7; i++) { const d = iso(addDays(today(), i)); if (d >= v.d && evOn(d).includes(v) && !been(d, v.at || v.s)) return d; } return v.d > T0() ? v.d : ''; };
function coming(r) {
  const L = [];
  for (const v of S.ev) if ((isTest(v) || v.t === 'due') && !(v.t === 'due' ? dayDiff(evEnd(v)) < 0 : been(evEnd(v), v.at || v.s))) {
    const d = nextOn(v), end = v.rep ? d : evEnd(v), n = dayDiff(d); if (d) L.push({d, k:SUBJ[v.k] ? v.k : '', id:v.id, t:evName(v), sub:[wd(d), end !== d && `until ${say(end, {weekday:'short', day:'numeric', month:'short'})}`, v.at || v.s, v.rep && 'every week'], right:n < 0 ? 'On now' : away(n)});
  }
  for (const e of examList()) if (e.d && SUBJ[e.k] && !been(e.d, e.s) && !(r.stage === 'exams' && r.next?.id === e.id)) L.push({d:e.d, k:e.k, id:e.id, t:named(e), sub:[[wd(e.d), e.s].filter(Boolean).join(' '), about(e)], right:away(dayDiff(e.d))});   // the next one's on the card by then
  for (const c of checkpoints(r)) L.push({d:c.d, t:plural(c.n, 'topic') + ' green', sub:[`of your ${r.total}`], cls:'cp'});
  if (r.stage === 'topics' && r.total && !r.tight) L.push({d:r.by, t:'Every topic green', sub:['Past papers from here'], cls:'cp'});
  return L.sort((a, b) => a.d.localeCompare(b.d));
}
/* with more than a year to go, where each new year starts */
function years(L) { let y = T0().slice(0, 4), far = dayDiff(`${examYear()}-08-01`) > 365; return L.map(x => { const n = x.d.slice(0, 4), on = far && n !== y; y = n; return (on ? `<li class="jn-y"><span>${n}</span><span class="jn-n" aria-hidden="true"></span></li>` : '') + step(x); }).join(''); }

/* this week: the step you're on */
const tickRow = (on, attr, t, side, swap) => `<li><button type="button" class="jw${on ? ' on' : ''}" ${attr}><span class="jw-c" aria-hidden="true">${on ? TICK : ''}</span><span class="jw-t">${esc(t)}</span><span class="jw-r">${side}</span>${swap ? '' : CHEV}</button>${swap || ''}</li>`;
const RATED = {0:'Not rated', 1:'<span class="dot r1"></span>Red', 2:'<span class="dot r2"></span>Amber', 3:'<span class="dot r3"></span>Green'};
function now(r) {
  const card = (t, side, html) => `<li class="jn-now"><section class="panel" aria-labelledby="jnT"><div class="td-h"><h3 id="jnT">${t}</h3>${side ? `<p class="jn-of">${side}</p>` : ''}</div>${html}</section></li>`;
  if (r.stage === 'over') {
    const out = RESULTS[examYear()] || `${examYear()}-08-15`; if (T0() < out) return card('That’s every exam done', '', '<p class="note">However it felt, you got through all of them. Have a proper rest.</p>');
    const mine = KEYS.map(k => [k, gradesOf(k)]).filter(([, L]) => L.at(-1)?.d >= out);
    return mine.length ? card('Look how far you’ve come', '', `<p class="jn-got">${mine.map(([k, L]) => `<span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)} <b>${L[0].g !== L.at(-1).g ? `${L[0].g} to ` : ''}${L.at(-1).g}</b></span>`).join('')}</p>`)
      : card('Got your results?', '', '<p class="note">Add your grades and see how far you’ve come.</p><div class="row"><button type="button" data-goals="got">Add your grades</button></div>');
  }
  if (r.stage === 'exams') { const e = r.next; const n = e && dayDiff(e.d); return e ? card(`Next: ${esc(named(e))}`, n > 1 ? `in ${n} days` : away(n), `<p class="note">${esc([say(e.d, {weekday:'long', day:'numeric', month:'long'}), e.s, e.len].filter(Boolean).join(' · '))}</p><div class="row"><button type="button" data-exm="${esc(e.id)}">Get ready</button></div>`) : ''; }
  if (!r.total) return '';
  if (r.stage === 'topics' && unrated()) return card('First, find your weak spots', '', '<p class="note">Twelve quick questions rate your topics for you. Then each week has a few to work on.</p><div class="row"><button type="button" data-jcheck>Start</button></div>');
  const w = thisWeek(r); if (!w) return '';
  if (w.kind === 'papers') return card('This week', `<b>${w.got} of ${w.n}</b> done`, `<ul class="jw-l">${w.t.map(k => tickRow(w.done.includes(k), `data-jp="${k}" style="--c:var(--${k})"`, `${SUBJ[k].name} past paper`, '')).join('')}</ul>
    <p class="note">${r.green === r.total ? 'Every topic’s green. Now do' : 'Do'} a timed paper${w.n > 1 ? ' in each subject' : ''}, mark it, and go over what cost you marks.</p>`);
  if (!w.n) return card('This week', '', '<p class="note">Every topic you’ve covered so far is green. When you finish the next one in class, rate it on its page and it joins your weeks.</p>');
  const done = w.got >= w.n, sun = !today().getDay(), pace = r.tight ? 'There isn’t time for every topic, and that’s normal. These are the ones that will help you most.'
    : `${done ? 'About' : `Turn ${w.n > 1 ? 'these' : 'it'} green by ${sun ? 'tonight' : 'Sunday'}. About`} ${nb((r.per > 1 ? r.per : 'one') + ' a week')} gets you through every topic by ${long(r.by).replace(' ', '\u00a0')}.`;
  const papers = dayDiff(r.start) < 70 && KEYS.some(hasPapers) ? ' Fit in a <button type="button" class="lk" data-jpp>past paper</button> each week too.' : '';
  return card('This week', `<b>${w.got} of ${w.n}</b> green`, `<ul class="jw-l">${w.t.map(id => tickRow(isGreen(id), `data-jt="${esc(id)}" style="--c:var(--${topicRef(id).k})"`, topicLabel(id), RATED[S.conf[id] || 0], !isGreen(id) && `<button type="button" class="hicon jw-s" data-jswap="${esc(id)}" aria-label="Swap ${esc(topicLabel(id))} for another topic" title="Swap it for another topic">${SWAP}</button>`)).join('')}</ul>
    <p class="note">${done ? 'That’s this week done. ' : ''}${pace}${papers}</p>${done ? '<div class="row"><button type="button" class="ghost x" data-jmore>Add two more</button></div>' : ''}`);
}
/* papers with no date yet: all of them to begin with */
function undated(L) {
  const miss = KEYS.map(k => [k, L.filter(e => e.k === k && !e.d)]).filter(([, m]) => m.length), n = L.filter(e => !e.d).length; if (!n) return '';
  const none = n === L.length, head = none ? `Your summer ${examYear()} exams` : `${plural(n, 'paper')} still ${n === 1 ? 'needs' : 'need'} a date`;
  return `<li class="jn-miss"><section class="panel"><div><b>${head}</b>${none ? '<p>Got your timetable? Choose the PDF or a photo of it, or paste it in, and your dates fill themselves in for you to check.</p>'
    : `<p>${miss.map(([k, m]) => `<span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}: ${m.map(e => esc(short(e))).join(', ')}</span>`).join('')}</p>`}</div>
    <div class="row"><button type="button" class="x" id="exUse3">Use my timetable</button><button type="button" class="ghost x" id="exAdd">Add them by hand</button></div></section></li>`;
}

export function renderExams() {
  if ($('p-exams').hidden) return;
  $('exMain').hidden = filling(); renderDates();
  const L = examList(), set = L.filter(e => e.d).length;
  $('exTip').hidden = !exEdit; $('exEdit').textContent = exEdit ? 'Done' : 'Exam dates'; $('exEdit').hidden = !exEdit && !set; $('exNote').hidden = !exEdit;
  $('exList').className = exEdit ? 'exedit' : 'exl jn'; $('exGoals').hidden = $('exHead').hidden = exEdit;
  if (exEdit) { $('exList').innerHTML = editor(L); return; }
  const r = road(), past = behind(r), sat = L.filter(e => e.d && SUBJ[e.k] && been(e.d, e.s)), aims = KEYS.filter(aimOf);
  $('exGoals').innerHTML = goalsPanel();
  $('exHead').innerHTML = `<div class="secthead ex-hd"><h3 class="ex-h">Your journey</h3><button type="button" class="ghost x" id="exNew">Add a date</button></div>
    ${r.total && r.stage !== 'exams' && r.stage !== 'over' ? `<div class="jn-sum"><p><b>${r.green} of ${r.total}</b> topics green</p><div class="fc-bar" aria-hidden="true"><i style="width:${r.green / r.total * 100}%"></i></div></div>` : ''}`;
  const back = [...past.show, ...sat.map(e => ({d:e.d, k:e.k, id:e.id, t:named(e), sub:[[wd(e.d), e.s].filter(Boolean).join(' ')], right:'Done', cls:'past sat'}))].sort((a, b) => a.d.localeCompare(b.d));
  $('exList').innerHTML = (past.more ? `<li class="jn-more"><button type="button" class="lk" data-jall>Show ${past.more} earlier</button></li>` : '') + back.map(step).join('') + now(r) + years(coming(r)) + undated(L)
    + step({d:RESULTS[examYear()], t:'Results day', sub:[aims.length ? why() : RESULTS[examYear()] ? wd(RESULTS[examYear()]) : 'In the middle of the month'], cls:'end',
      more:aims.length ? `<span class="jn-aim">${aims.map(k => `<span style="--c:var(--${k})"><b class="gl-a${toGo(k) === 0 ? ' ok' : ''}">${aimOf(k)}</b>${esc(SUBJ[k].name)}</span>`).join('')}</span>` : ''});
}
export function initExams() {
  initDates(saved => { if (saved) exEdit = false; renderExams(); });   // once they're saved, show the list
  onEnter('exams', () => { exEdit = all = false; renderExams(); });
  $('exUse').addEventListener('click', openDates);
  $('exEdit').addEventListener('click', () => { exEdit = !exEdit; renderExams(); });
  $('exHead').addEventListener('click', e => { if (e.target.closest('#exNew')) openAdd({t:'test', kinds:'some'}); });
  const save = (id, k, v, focus) => {
    const cur = {...(S.prefs.exams[id] || {})}; cur[k] = v;
    S.prefs.exams = {...S.prefs.exams, [id]:cur}; putPrefs(); refresh();
    document.querySelector(focus)?.focus();
  };
  const list = $('exList');
  list.addEventListener('change', e => { const id = e.target.dataset.exd; if (id) save(id, 'd', e.target.value, `[data-exd="${id}"]`); });
  list.addEventListener('input', e => { const w = e.target.closest('.dpick'); if (w) w.classList.toggle('empty', !e.target.value); });
  list.addEventListener('click', e => {
    const d = e.target.closest('[data-exd]'); if (d) { try { d.showPicker(); } catch (_) {} return; }
    const b = e.target.closest('button') || e.target.closest('li.go')?.querySelector('.ex-m'), D = b?.dataset; if (!b) return;   // anywhere on its row
    if (D.exm) openItem(D.exm);
    else if (D.exs1) { const s = S.sess.find(x => x.id === D.exs1); if (s) openPapers({k:s.subj, ...(s.pp.e ? {e:s.pp.e, y:s.pp.y} : {id:s.id})}); }
    else if (D.jt) { openTopic(D.jt); go('subjects'); }
    else if (D.jp) openPapers({k:D.jp});
    else if (D.jpp != null) openPapers({k:KEYS.find(hasPapers)});
    else if (D.jcheck != null) startCheck('mix', 'exams');
    else if (D.jmore != null) { if (moreTopics()) refresh(); else notice('That’s every topic for now.'); }
    else if (D.jswap) {
      const id = D.jswap, w = swapTopic(id), at = id => list.querySelector(`[data-jt="${id}"]`)?.focus({preventScroll:true}); if (!w) return notice('There’s nothing left to swap it for.');
      sfx('flip'); refresh(); at(w.to);
      /* a topic you haven't been taught yet can wait until you say so, as on Today */
      if (!S.conf[id]) notice(`Swapped. Not learned ${topicLabel(id)} yet?`, () => { S.prefs.later = {...S.prefs.later, [id]:T0()}; putPrefs(); refresh(); notice('OK. It won’t be suggested for now.'); }, 'Not yet');
      else notice(`${topicLabel(w.to)} this week instead.`, () => { w.undo(); refresh(); at(id); });
    }
    else if (D.jall != null) { all = true; const y = list.getBoundingClientRect().bottom; renderExams(); scrollBy(0, list.getBoundingClientRect().bottom - y); }   // what you were looking at stays put
    else if (b.id === 'exAdd') { exEdit = true; renderExams(); scrollTo({top:0, behavior:'instant'}); }
    else if (b.id === 'exUse3') openDates();
    /* how many papers a subject of your own has */
    else if (D.exn) { const k = D.exn, n = +D.n, c = S.prefs.course; S.prefs.course = {...c, [k]:{...c[k], ex:n}}; putPrefs(); applyCourse().then(() => list.querySelector(`[data-exn="${k}"]`)?.focus({preventScroll:true})); }
    else if (D.exs) { const id = D.exs, cur = S.prefs.exams[id]?.s; save(id, 's', cur === D.v ? '' : D.v, `[data-exs="${id}"][data-v="${D.v}"]`); }   // tap again to clear
  });
}
