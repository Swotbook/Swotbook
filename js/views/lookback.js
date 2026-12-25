/* What an answer got, kept to look back at: what you missed, as soon as you've marked it (one tap makes a flashcard of it), and
   the whole answer beside its mark scheme whenever you open it again. Each attempt in S.exq keeps
     a  what you wrote · p  '1' or '0' for each point, ticked or not · l  the level you chose · f  what Claude said about it
     w  1 when it was on paper
   An answer marked before those were kept has only a. */
import { esc, fmtDay, emit } from '../util.js';
import { S, refresh } from '../store.js';
import { addCards, deleteCard } from '../decks.js';
import { same, MAX_Q } from '../parsecards.js';
import { marksOf, levelAt, dur, attemptsOf } from '../questions.js';
import { notice } from '../xp.js';
import { show, lines, passage } from '../maths.js';
import { typed } from '../typed.js';
import { sfx } from '../sound.js';

/* o: a mark sheet (see js/views/exam.js). What to keep of it with the attempt */
export const marksKept = o => ({p:o.ticks.map(t => t ? 1 : 0).join(''), ...(o.level != null ? {l:o.level} : {}), ...(o.ai?.feedback ? {f:o.ai.feedback} : {}), ...(o.paper ? {w:1} : {})});
/* which points were ticked: null when that wasn't kept, or when you've changed your question's mark scheme since */
const ticked = (q, a) => a.p?.length === q.ms.length ? [...a.p].map(x => x === '1') : null;
export const missed = (q, a) => { const T = a.s < a.m ? ticked(q, a) : null; return T ? q.ms.filter((x, i) => !T[i]) : []; };

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.6 4 4L18.5 7.8"/></svg>';
const point = (x, k, on) => `<li${on == null ? '' : ` class="${on ? 'got' : 'no'}"`}>${on == null ? '' : `<span class="pt">${on ? TICK : ''}</span>`}<span class="code">${esc(x[0])}</span><span>${lines(x[1], k)}${on == null ? '' : `<span class="sr">${on ? ' You got this.' : ' You missed this.'}</span>`}</span></li>`;
const points = (L, q, T) => `<ul class="ms look" style="--n:${Math.max(...q.ms.map(x => String(x[0]).length))}">${L.map((x, i) => point(x, q.k, T?.[i])).join('')}</ul>`;

/* ---------- a flashcard of what you missed ----------
   The question on the front, with its data if that's short, and the points on the back: four at most, or it's no longer a flashcard */
const front = q => { const t = [q.d, q.q].filter(Boolean).join('\n'); return t.length <= Math.min(420, MAX_Q) ? t : q.q; };
const cardFor = (q, a) => ({q:front(q), a:missed(q, a).slice(0, 4).map(x => x[1]).join('\n')});
const madeOne = (q, a) => { const c = cardFor(q, a), n = [same(c.q), same(c.a)]; return S.my.some(x => x.topic === q.topic && same(x.q) === n[0] && same(x.a) === n[1]); };
export function makeCard(q, a, draw) {
  const L = addCards(q.topic, [cardFor(q, a)]); if (!L.length) return;
  emit('card-made', {add:1}); sfx('tick'); refresh(); draw();
  notice('Added to your flashcards.', () => { deleteCard(L[0].id); refresh(); draw(); });
}
const cardButton = (q, a) => madeOne(q, a) ? '<p class="note mk-in">It’s in your flashcards.</p>' : '<button type="button" class="ghost x" data-mkcard>Make a flashcard of this</button>';

/* under your mark: the points that would have got you more */
export function missedBlock(q, a) {
  const L = missed(q, a), n = L.length; if (!n) return '';
  const spare = q.lv || L.reduce((t, x) => t + marksOf(x[0]), 0) > a.m - a.s;   // there were more points than you needed
  return `<div class="block miss"><h4>${spare ? 'What you could have said' : 'What you missed'}</h4>${points(L.slice(0, 5), q)}${n > 5 ? `<p class="note">And ${n - 5} more in the mark scheme.</p>` : ''}${cardButton(q, a)}</div>`;
}

/* ---------- the whole answer ----------
   o: {head, foot} the question above it and the buttons below */
export function lookPage(q, a, {head, foot}) {
  const goes = attemptsOf(q.id).sort((x, y) => y.at - x.at), T = ticked(q, a), text = String(a.a || '').trim(), L = q.lv && a.l >= 0 ? q.lv[levelAt(q, a.s)] : null;
  return `<article class="paper xlook" id="xLook" tabindex="-1">${goes.length > 1 ? `<div class="xgoes" role="group" aria-label="Your attempts">${goes.map(x => `<button type="button" class="ghost x" data-look="${esc(x.id)}" aria-pressed="${x === a}">${fmtDay(x.d)} <b>${x.s}/${x.m}</b></button>`).join('')}</div>` : ''}
    ${head}
    <div class="mgrid">
      <section><h4>Your answer<small>${fmtDay(a.d)}${a.t >= 5 ? `, ${dur(a.t)}` : ''}</small></h4>
        ${text ? `<div class="yourans">${typed(a.a, q.k)}</div>` : `<p class="onp">${a.w ? 'You did this one on paper.' : 'You didn’t type anything for this one.'}</p>`}
        ${a.f ? `<p class="aifb"><b>Claude’s feedback.</b> ${lines(a.f, q.k)}</p>` : ''}</section>
      <section><h4>Mark scheme</h4>
        ${T ? '' : '<p class="note">Your ticks weren’t kept for this one.</p>'}
        ${points(q.ms, q, T)}
        ${L ? `<p class="lk-lv"><b>${esc(L[0])}: ${L[1]}–${L[2]} marks</b><span>${show(L[3])}</span></p>` : ''}
        <div class="total"><span>Your mark</span><b>${a.s}</b><span>out of ${a.m}</span></div>
        ${missed(q, a).length ? cardButton(q, a) : ''}
        ${q.model ? `<details class="model" open><summary>Model answer</summary>${passage(q.model, q.k)}</details>` : ''}
        ${q.tip ? `<p class="tip"><b>Examiner’s tip.</b> ${show(q.tip, q.k)}</p>` : ''}</section>
    </div>
    <div class="row xfoot">${foot}</div></article>`;
}
