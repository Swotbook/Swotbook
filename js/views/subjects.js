/* Subjects tab: a subject's topics (and the decks you've made for it), and for each one your confidence, its flashcards,
   blurting and exam questions. A subject Swotbook has no specification for has only your decks. Cards are written and
   changed on the Flashcards tab (js/views/deckpage.js). */
import { $, esc, T0, centre } from '../util.js';
import { SUBJ, KEYS, SPECS, PMT, CONF, HOME, BASE, topicRef, topicGroups, myTopics } from '../course.js';
import { S, putSrs, putPrefs, refresh, topicLabel } from '../store.js';
import { rate } from '../journey.js';
import { greened } from './goals.js';
import { sfx } from '../sound.js';
import { deck, allCards, learned, isDue, isNew, queueSize, short } from '../srs.js';
import { startSession, deckSteps } from './study.js';
import { startQuiz, quizCards, startCheck, checkTopics } from './quiz.js';
import { startFocus, focusOn, focusMins } from './focus.js';
import { openQuestion } from './exam.js';
import { bankReady, loadBank, questionsFor, tally, nextIn } from '../questions.js';
import { openQuestions, openPapers } from './questionbank.js';
import { startPractice, skillsOf } from './practice.js';
import { canPractise, practiceReady, loadPractice } from '../practice.js';
import { notesHtml } from '../notes.js';
import { show } from '../maths.js';
import { typed } from '../typed.js';
import { openCards } from './flashcards.js';
import { hasFormulae, topicFormulae } from './formulae.js';
import { yearShown, showYearOf, ofYear, groupName, yearSwitch, yearWaits } from './years.js';

let lSubj = '', lTopic = '', blurt = null;
/* the first topic of a subject (in the year you're looking at), or '' for one of your own that has no decks yet */
const firstTopic = k => ofYear(topicGroups(k))[0]?.ids[0] || '';
/* after the subjects change, or a deck is deleted: start on the first topic there is */
export function resetSubjects() {
  const at = topicRef(lTopic); if (KEYS.includes(lSubj) && at?.k === lSubj && (!at.y || at.y === yearShown())) return;
  if (!KEYS.includes(lSubj)) lSubj = KEYS[0] || '';
  lTopic = lSubj ? firstTopic(lSubj) : ''; blurt = null;
}
const meter = c => { const n = c.reduce((a, b) => a + b, 0) || 1; return '<span class="mfill">' + [3, 2, 1].map(r => `<i style="width:${c[r] / n * 100}%;background:var(--${['', 'red', 'amb', 'grn'][r]})"></i>`).join('') + '</span>'; };
/* "2 green, 1 red, 17 to rate" */
export const confText = c => !c.some(Boolean) ? 'No topics yet' : !c[1] && !c[2] && !c[3] ? `${c[0]} topic${c[0] === 1 ? '' : 's'} to rate` : [c[3] && `${c[3]} green`, c[2] && `${c[2]} amber`, c[1] && `${c[1]} red`, c[0] && `${c[0]} to rate`].filter(Boolean).join(', ');
export const confCounts = ids => { const c = [0, 0, 0, 0]; ids.forEach(id => c[S.conf[id] || 0]++); return c; };
export { meter };

let aboutOpen = false;   // the fold with the exam's details and links
/* the focus timer button on a topic; hidden while a timer is running */
const focusBtn = () => focusOn() ? '' : `<button type="button" class="ghost x" id="tFocus">Focus for ${focusMins()} min</button>`;

export function renderSubjects() {
  resetSubjects(); if (!lSubj) return;
  if ($('tFocusSlot')) $('tFocusSlot').innerHTML = focusBtn();
  $('lTabs').innerHTML = KEYS.map(k => `<button type="button" data-l="${k}" aria-pressed="${k === lSubj}">${esc(SUBJ[k].name)}</button>`).join('');
  centre($('lTabs')); $('p-subjects').style.setProperty('--c', `var(--${lSubj})`);
  const S1 = SUBJ[lSubj], SP = SPECS[lSubj] || {}, groups = ofYear(topicGroups(lSubj)), mine = confCounts(myTopics(lSubj)), q = queueSize(lSubj), n = q.due + q.nw, cq = quizCards(lSubj) >= 4;
  const idle = !n && S.prefs.ready === 'off' && allCards(lSubj).some(isNew);   // the ready-made cards are only waiting to be asked for, so you're not "caught up"
  const links = [[PMT[lSubj], 'More questions'], [SP.url, 'Spec']].filter(x => x[0]).map(([u, t]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`).join('');
  $('subbar').innerHTML = `<div><h3>${esc(S1.name)} <span class="sb-b">${esc(S1.board)}</span></h3>
    <div class="meter" aria-hidden="true">${meter(mine)}</div>
    <div class="mstat">${confText(mine)}</div></div>
    <div class="row${cq && hasFormulae(lSubj) ? ' three' : ''}">${groups.length && !idle ? `<button type="button" id="subStudy" ${n ? '' : 'disabled'}>${n ? `Review ${esc(S1.name)} · ${n}` : `${esc(S1.name)} caught up`}</button>` : ''}${cq ? '<button type="button" class="ghost" id="subQuiz">Quiz</button>' : ''}${hasFormulae(lSubj) ? `<button type="button" class="ghost" data-fml="${lSubj}">Formulae</button>` : ''}</div>
    ${S1.own ? '' : `<details class="sb-more" ${aboutOpen ? 'open' : ''}><summary>About the exam, past papers and more</summary>${SP.sum ? `<p>${esc(SP.sum)}</p>` : ''}<div class="row">${checkTopics(lSubj).length >= 3 ? '<button type="button" class="ghost" id="subCheck">Find weak spots</button>' : ''}<button type="button" class="ghost" id="subPapers">Past papers</button><span class="links">${links}</span></div></details>`}`;
  $('lYear').innerHTML = yearSwitch(lSubj) + yearWaits(lSubj);
  $('lList').innerHTML = groups.map(p => `<h4>${esc(groupName(p))}</h4>` + p.ids.map(id => {
    const cs = deck(id).cards, ln = cs.filter(learned).length, du = cs.filter(isDue).length, r = S.conf[id] || 0;
    return `<button type="button" data-lt="${esc(id)}" aria-current="${id === lTopic}"><span class="dot ${CONF[r][1]}" title="${r ? CONF[r][0] : 'Not rated'}"></span><span>${esc(topicLabel(id))}<span class="sr">, ${r ? CONF[r][0].toLowerCase() : 'not rated'}</span></span><em>${du ? `<span class="ag">${du} due</span> · ` : ''}${cs.length ? ln + '/' + cs.length : ''}</em><span class="mini"><i style="width:${cs.length ? ln / cs.length * 100 : 0}%"></i></span></button>`;
  }).join('')).join('') + (S1.own && groups.length ? '<button type="button" class="ghost x l-new" data-lnew>New deck</button>' : '');
  $('lSel').innerHTML = groups.map(p => `<optgroup label="${esc(groupName(p))}">${p.ids.map(id => `<option value="${esc(id)}" ${id === lTopic ? 'selected' : ''}>${esc(topicLabel(id))}</option>`).join('')}</optgroup>`).join('');
  $('lSel').parentElement.hidden = !groups.length;
  if (!$('lDetail').contains(document.activeElement) || !$('lDetail').innerHTML) renderDetail();
}

function blurtPanel(cs) {
  if (!blurt || blurt.topic !== lTopic) return '';
  if (blurt.stage === 'write') return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">Write everything you remember</h4><p class="note" style="margin:0 0 10px">No notes. Definitions, equations, examples, case study facts.</p><textarea id="bText" aria-label="Everything you remember about it" placeholder="Start typing…">${esc(blurt.text)}</textarea><div class="row" style="margin-top:10px"><button type="button" id="bCheck">Check against key points</button><button type="button" class="ghost" id="bCancel">Cancel</button></div></div>`;
  if (blurt.stage === 'check') return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">Tick each point you got</h4><p class="yours">${typed(blurt.text, lSubj) || '(nothing written)'}</p><ul class="clist chk">${cs.map((c, i) => `<li><label><input type="checkbox" data-bi="${i}"><span><b>${show(c.q, c.k)}</b><br>${show(short(c), c.k)}</span></label></li>`).join('')}</ul><div class="row" style="margin-top:12px"><button type="button" id="bDone">Finish</button></div></div>`;
  return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">You recalled ${blurt.got} of ${blurt.of}</h4><p class="note" style="margin:0">${blurt.of - blurt.got ? `The ${blurt.of - blurt.got} you missed are now in today's review.` : 'Everything. Those cards stay on their schedule.'}</p><div class="row" style="margin-top:12px"><button type="button" class="ghost x" id="bCancel">Close</button></div></div>`;
}

/* exam questions for the open topic: how you've done, and the next one. The list, and adding your own, is on the Questions
   tab (js/views/questionbank.js) */
function examBlock() {
  const k = lSubj;
  if (!bankReady(k)) { const t = lTopic; loadBank(k).then(() => { if (lTopic === t) renderDetail(); }); return '<div class="block"><h4>Exam questions</h4><p class="note">Loading questions…</p></div>'; }
  const T = tally(questionsFor(lTopic));
  return `<div class="block"><h4>Exam questions</h4>${T.n ? `<p style="margin:0 0 12px">${T.tried ? `${T.tried} of ${T.n} tried · ${T.pct}% average` : `${T.n} question${T.n === 1 ? '' : 's'}, timed, then marked against a mark scheme`}</p>
    <div class="row"><button type="button" id="tAsk">${T.tried ? 'Next question' : 'Try one'}</button><button type="button" class="ghost" id="tAsks">See them all</button></div>`
    : `<p style="margin:0 0 12px">None for this topic yet. Add one from a real past paper, with its mark scheme.</p><button type="button" class="ghost" id="tAddQ">Add a question</button>`}</div>`;
}

/* quick practice on it: short questions with new numbers each time (js/views/practice.js) */
function quickBlock() {
  if (!canPractise(lTopic)) return ''; const k = lSubj;
  if (!practiceReady(k)) loadPractice(k).then(() => { if (practiceReady(k) && lTopic && topicRef(lTopic)?.k === k) renderDetail(); });
  const s = skillsOf(lTopic);
  return `<div class="block"><h4>Quick practice</h4><p style="margin:0 0 12px">${s?.ok ? `${s.ok} of ${s.n} skills secure` : 'Five short questions, with new numbers every time'}</p><div class="row"><button type="button" class="${s?.ok || s?.on ? '' : 'ghost'}" id="tDrill">Start</button>${topicFormulae(lTopic) ? `<button type="button" class="ghost" data-fml="${esc(lTopic)}">Formulae</button>` : ''}</div></div>`;
}

export function renderDetail() {
  if (!lTopic) { $('lDetail').innerHTML = `<div class="l-none"><h3>Nothing in ${esc(SUBJ[lSubj].name)} yet</h3><p>Make a deck for each topic you study. It’s listed here, and you can rate it, plan it and add exam questions to it.</p><button type="button" data-lnew>New deck</button></div>`; return; }
  if (!topicRef(lTopic)) return;
  const d = deck(lTopic), cs = d.cards, ln = cs.filter(learned).length, du = cs.filter(isDue).length, nw = cs.filter(isNew).length, r = S.conf[lTopic] || 0, own = d.r.own;
  $('lDetail').innerHTML = `<header class="dhead"><div><h3>${esc(topicLabel(lTopic))}</h3><p class="meta">${own ? 'Your own deck' : [d.r.paper, d.r.pd].filter(Boolean).map(esc).join(' · ')}</p></div><span id="tFocusSlot">${focusBtn()}</span></header>
  ${own ? own.notes ? `<div class="block"><h4>Your notes</h4><div class="nt l-nt">${notesHtml(own.notes, own.v)}</div><button type="button" class="ghost x" data-lcards="notes">Open the notes</button></div>` : ''
    : `<div class="block"><h4>What the spec covers</h4><p class="spec">${esc(d.spec) || `See the topic in your <a href="${esc(SPECS[lSubj]?.url || '')}" target="_blank" rel="noopener">${esc(SUBJ[lSubj].board)} specification</a>.`}</p>
    ${d.choices ? `<div class="opt">Your option<select data-choice="${esc(lSubj + '-' + d.r.t)}">${d.variant ? '' : '<option value="">Choose…</option>'}${d.choices.map(o => `<option ${o === d.variant ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>` : ''}</div>`}
  <div class="block"><h4>How confident are you?</h4><div class="conf" role="group" aria-label="Confidence">${CONF.map(([l, c], i) => `<button type="button" data-cf="${i}" aria-pressed="${i === r}">${i ? `<span class="dot ${c}"></span>` : ''}${l}</button>`).join('')}</div></div>
  <div class="block"><h4>Flashcards</h4><p style="margin:0 0 12px">${cs.length ? `${ln} of ${cs.length} learned · ${du} due · ${nw} new` : d.choices && !d.variant ? 'Choose your option above to see its cards.' : 'No cards here yet.'}</p>
    ${!HOME[lSubj] && BASE[lSubj] && cs.some(c => !c.mine) ? `<p class="note" style="margin:-6px 0 12px">These cards come from our ${esc(BASE[lSubj])} ${esc(SUBJ[lSubj].name)} deck, matched to this topic. Check your spec for anything they don't cover.</p>` : ''}
    <div class="row">${deckSteps(lTopic, 'subjects').map(([l], i) => `<button type="button" id="${i ? 'tNew' : 'tStudy'}" data-step="${i}"${i ? ' class="ghost"' : ''}>${esc(l)}</button>`).join('')}${quizCards('t:' + lTopic) >= 4 ? '<button type="button" class="ghost" id="tQuizT">Quiz</button>' : ''}${cs.length ? '<button type="button" class="ghost" id="tBlurt">Blurt it</button>' : ''}<button type="button" class="ghost" id="tCards" data-lcards="cards">${cs.length ? 'See and add cards' : 'Add cards'}</button></div>${blurtPanel(cs)}</div>
  ${quickBlock()}${examBlock()}`;
}

export function openTopic(id) { if (!topicRef(id)) return; lTopic = id; lSubj = topicRef(id).k; showYearOf(id); blurt = null; renderSubjects(); renderDetail(); }
export function openSubject(k) { lSubj = k; lTopic = firstTopic(k); blurt = null; renderSubjects(); renderDetail(); }
export const currentTopic = () => lTopic;
const redraw = () => { refresh(); renderDetail(); };

export function initSubjects() {
  $('lTabs').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) openSubject(b.dataset.l); });
  $('lList').addEventListener('click', e => { const b = e.target.closest('[data-lt]'); if (b) openTopic(b.dataset.lt); else if (e.target.closest('[data-lnew]')) openCards('new', {k:lSubj}); });
  $('lSel').addEventListener('change', e => openTopic(e.target.value));
  $('subbar').addEventListener('toggle', e => { if (e.target.matches('.sb-more')) aboutOpen = e.target.open; }, true);
  $('subbar').addEventListener('click', e => { if (e.target.id === 'subStudy') startSession(lSubj, 'subjects'); else if (e.target.id === 'subQuiz') startQuiz(lSubj, 'subjects'); else if (e.target.id === 'subCheck') startCheck(lSubj, 'subjects'); else if (e.target.id === 'subPapers') openPapers({k:lSubj}); });
  const D = $('lDetail');
  D.addEventListener('change', e => {
    const s = e.target.closest('[data-choice]'); if (!s) return; S.prefs.choice = {...S.prefs.choice, [s.dataset.choice]:s.value}; putPrefs(); redraw();
  });
  D.addEventListener('input', e => { if (e.target.id === 'bText' && blurt) blurt.text = e.target.value; });
  D.addEventListener('click', e => {
    const t = e.target, id = t.id, cf = t.closest('[data-cf]');
    if (cf) { const v = +cf.dataset.cf, was = S.conf[lTopic]; rate({[lTopic]:v}); redraw(); if (v === 3 && was !== 3) greened(lTopic, D.querySelector('[data-cf="3"]')); else sfx('tap'); }
    else if (t.dataset.step) deckSteps(lTopic, 'subjects')[+t.dataset.step]?.[1]();
    else if (id === 'tQuizT') startQuiz('t:' + lTopic, 'subjects');
    else if (id === 'tFocus') startFocus(lSubj, lTopic);
    else if (t.dataset.lcards) openCards(lTopic, {tab:t.dataset.lcards});
    else if (t.dataset.lnew != null) openCards('new', {k:lSubj});
    else if (id === 'tBlurt') { blurt = {topic:lTopic, stage:'write', text:''}; renderDetail(); $('bText')?.focus(); }
    else if (id === 'bCheck') { blurt.stage = 'check'; renderDetail(); }
    else if (id === 'bCancel') { blurt = null; renderDetail(); }
    else if (id === 'bDone') {
      const cs = deck(lTopic).cards, m = {...S.srs}; let got = 0;
      document.querySelectorAll('[data-bi]').forEach(x => { const c = cs[+x.dataset.bi]; if (x.checked) got++; else m[c.id] = {i:0, e:2.5, r:0, l:0, ...(m[c.id] || {}), i:0, d:T0()}; });
      S.srs = m; putSrs(); blurt = {...blurt, stage:'done', got, of:cs.length}; redraw();
    }
    else if (id === 'tDrill') startPractice({ids:[lTopic], from:'subjects'});
    else if (id === 'tAsk') openQuestion(nextIn(lTopic).id, 'subjects');
    else if (id === 'tAsks') openQuestions({topic:lTopic});
    else if (id === 'tAddQ') openQuestions({add:lTopic});
  });
}
