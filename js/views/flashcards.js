/* The Flashcards tab: all your cards in one place. Today's review across every subject, each
   subject's deck, a search over every card, the cards you forget most, and the ones you wrote. */
import { $, esc, T0, fmtDay } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, topicLabel } from '../store.js';
import { allCards, queueSize, isDue, isNew, learned, hardest, week7, short } from '../srs.js';
import { go, onEnter } from '../router.js';
import { startSession } from './study.js';
import { startQuiz, quizCards } from './quiz.js';
import { openTopic, openImport, currentTopic } from './subjects.js';
import { norm } from '../parsecards.js';

const n0 = n => n.toLocaleString('en-GB');
const plural = (n, w) => `${n0(n)} ${w}${n === 1 ? '' : 's'}`;
const when = c => { const s = S.srs[c.id]; return !s ? 'new' : s.d <= T0() ? 'due now' : 'next ' + fmtDay(s.d); };
const where = c => `<span class="sw" style="--c:var(--${esc(c.k)})"></span>${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}`;
let find = '';

/* after moving to Subjects: bring a part of the open topic into view */
export function reveal(el, focus) { requestAnimationFrame(() => { if (!el) return; el.scrollIntoView({block:'start'}); focus?.focus({preventScroll:true}); }); }

export function renderCards() {
  if (!KEYS.length || $('p-cards').hidden) return;
  const all = allCards(), q = queueSize('mix'), n = q.due + q.nw, ln = all.filter(learned).length, w = week7(), qz = quizCards('mix') >= 4;
  $('fcCount').textContent = all.length ? `${n0(ln)} of ${n0(all.length)} learned` : '';
  $('fcTop').innerHTML = `<div class="fc-now"><div class="big">${n}</div><p class="sub">${n ? `to review today: ${q.due} due, ${q.nw} new` : all.length ? 'All caught up for today.' : 'No cards yet. Add your own on any topic.'}</p>
      <div class="row">${n ? '<button type="button" id="fcGo">Start review</button>' : ''}${qz ? `<button type="button" class="${n ? 'ghost' : ''}" id="fcQuiz">Quick quiz</button>` : ''}</div></div>
    <dl class="nums"><div><dt>Learned</dt><dd>${n0(ln)}</dd></div><div><dt>In your decks</dt><dd>${n0(all.length)}</dd></div><div><dt>Recall this week</dt><dd>${w.n ? Math.round(w.ok / w.n * 100) + '%' : '–'}</dd></div><div><dt>New cards a day</dt><dd>${+S.prefs.newPerDay || 15}</dd></div></dl>`;
  $('fcSubs').innerHTML = KEYS.map(k => {
    const cs = allCards(k), l = cs.filter(learned).length, d = cs.filter(isDue).length, nw = cs.filter(isNew).length, qs = queueSize(k), m = qs.due + qs.nw;
    return `<div class="panel fc-sub" style="--c:var(--${k})"><h3><span class="sw"></span>${esc(SUBJ[k].name)}</h3><p class="note">${esc(SUBJ[k].board)}</p>
      <div class="fc-bar" role="img" aria-label="${l} of ${cs.length} learned"><i style="width:${cs.length ? l / cs.length * 100 : 0}%"></i></div>
      <p class="fc-st">${n0(l)} of ${n0(cs.length)} learned · ${d} due · ${n0(nw)} new</p>
      <div class="row"><button type="button" data-fs="${k}" ${m ? '' : 'disabled'}>${m ? `Review · ${m}` : 'Caught up'}</button>${quizCards(k) >= 4 ? `<button type="button" class="ghost" data-fq="${k}">Quiz</button>` : ''}<button type="button" class="ghost x" data-ft="${k}">Topics</button></div></div>`;
  }).join('');
  const h = hardest(), lapses = c => S.srs[c.id].l;
  $('fcHard').innerHTML = h.length ? `<ul class="fc-list">${h.slice(0, 5).map(c => `<li><b>${esc(c.q)}</b><span>${esc(short(c))}</span><em>${where(c)} · forgotten ${lapses(c) === 1 ? 'once' : lapses(c) === 2 ? 'twice' : lapses(c) + ' times'}</em></li>`).join('')}</ul>
      <div class="row" style="margin-top:12px"><button type="button" id="fcHardGo">${h.length > 20 ? 'Review your 20 trickiest' : h.length === 1 ? 'Review it' : `Review all ${h.length}`}</button></div>`
    : '<p class="note" style="margin:0">Cards you forget show up here, so you can go over them together.</p>';
  const mine = S.my.filter(c => topicRef(c.topic)), by = {};
  mine.forEach(c => { by[c.topic] = (by[c.topic] || 0) + 1; });
  const tops = Object.entries(by).sort((a, b) => b[1] - a[1]);
  $('fcMine').innerHTML = `<p style="margin:0 0 12px">${mine.length ? `You’ve added ${plural(mine.length, 'card')}${tops.length > 1 ? ` across ${tops.length} topics` : ''}.` : 'Add cards of your own to any topic, or import a set from Quizlet, Anki or your notes.'}</p>
    ${tops.length ? `<ul class="fc-tops">${tops.slice(0, 6).map(([id, c]) => `<li><button type="button" class="ghost x" data-fo="${esc(id)}"><span class="sw" style="--c:var(--${topicRef(id).k})"></span>${esc(topicLabel(id))} · ${c}</button></li>`).join('')}</ul>` : ''}
    <div class="row"><button type="button" class="ghost" id="fcImp">Import cards</button><button type="button" class="ghost" id="fcAdd">Write a card</button></div>`;
  if (find) renderFind();
}

function renderFind() {
  const t = norm(find).split(' ').filter(Boolean);
  if (!t.length) { $('fcRes').innerHTML = ''; return; }
  const hits = allCards().filter(c => { const s = norm(c.q + ' ' + c.a); return t.every(x => s.includes(x)); });
  $('fcRes').innerHTML = `<p class="note" role="status">${hits.length ? plural(hits.length, 'card') + ' found' + (hits.length > 30 ? ', showing the first 30' : '') : 'No cards match. Try fewer words.'}</p>
    ${hits.length ? `<ul class="fc-list">${hits.slice(0, 30).map(c => `<li><b>${esc(c.q)}</b><span>${esc(short(c))}</span><em>${where(c)} · ${when(c)}</em><button type="button" class="ghost x" data-fo="${esc(c.topic)}">Open topic</button></li>`).join('')}</ul>` : ''}`;
}

export function initCards() {
  onEnter('cards', renderCards);
  $('p-cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.fs || b.dataset.fq || b.dataset.ft;
    if (b.id === 'fcGo') startSession('mix', 'cards');
    else if (b.id === 'fcQuiz') startQuiz('mix', 'cards');
    else if (b.id === 'fcHardGo') startSession('hard', 'cards');
    else if (b.id === 'fcImp') { openImport(currentTopic()); go('subjects'); reveal($('ciBox'), $('ciText')); }
    else if (b.id === 'fcAdd') { openTopic(currentTopic()); go('subjects'); const d = $('fCard')?.closest('details'); if (d) { d.open = true; reveal(d, $('cQ')); } }
    else if (b.dataset.fs) startSession(k, 'cards');
    else if (b.dataset.fq) startQuiz(k, 'cards');
    else if (b.dataset.ft) { openTopic(topicRef(currentTopic())?.k === k ? currentTopic() : SUBJ[k].papers[0].ids[0]); go('subjects'); }
    else if (b.dataset.fo) { openTopic(b.dataset.fo); go('subjects'); }
  });
  let tm = 0;
  $('fcFind').addEventListener('input', e => { find = e.target.value; clearTimeout(tm); tm = setTimeout(renderFind, 150); });
}
