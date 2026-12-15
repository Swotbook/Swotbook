/* Quiz: quick rounds of up to 10 multiple-choice questions made from your flashcards.
   The wrong answers are other cards' answers, from the same topic where possible and of a similar
   length, so the longest answer isn't always the right one. A right answer earns 2 XP, or 3 once
   you're on a run of 3; finishing a round adds 5, or 15 if every answer was right.
   A miss puts that card into today's flashcard review. A right answer on a card that's due (or new)
   moves it on a little, less than recalling it would, because picking an answer is easier than
   remembering it. */
import { $, esc, uid, iso, addDays, today, T0 } from '../util.js';
import { SUBJ } from '../course.js';
import { S, put, putSrs, refresh, topicLabel } from '../store.js';
import { deck, allCards, isNew, isDue, schedule, rr } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { confetti } from '../motion.js';
import { xpNow, gain, quizXP, roundXP, icon, fmt } from '../xp.js';

const N = 10;
/* Q: the round. list: [{c, opts, right}] · i: question shown · picked: the answer chosen (null before)
   · run: right answers in a row · z: the saved round (made on the first answer) */
let Q = null, pools = {};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
const prio = id => ({1:0, 2:1, 0:2, 3:3})[S.conf[id] || 0];
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.6l4.4 4.4L19 7.4"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

/* how many cards a quiz on sc ('mix', a subject key or 't:<topic>') can draw on */
export const quizCards = sc => (sc.startsWith('t:') ? deck(sc.slice(2)).cards : allCards(sc === 'mix' ? null : sc)).filter(c => c.q && c.a).length;

/* due cards first, then ones you've seen (lowest ease first), then new ones from your weakest topics */
function pickCards(sc) {
  const topic = sc.startsWith('t:') ? sc.slice(2) : null;
  const pool = (topic ? deck(topic).cards : allCards(sc === 'mix' ? null : sc)).filter(c => c.q && c.a);
  const due = shuffle(pool.filter(isDue));
  const seen = shuffle(pool.filter(c => !isNew(c) && !isDue(c))).sort((a, b) => (S.srs[a.id].e || 2.5) - (S.srs[b.id].e || 2.5));
  const nw = shuffle(pool.filter(isNew)).sort((a, b) => prio(a.topic) - prio(b.topic));
  let L = [...due, ...seen, ...nw];
  if (!topic) L = rr(L.slice(0, N * 4), sc === 'mix' ? c => c.k : c => c.topic);
  return L.slice(0, N);
}
/* three wrong answers: same topic first, then the same subject, closest in length (with a little chance) */
function optionsFor(c) {
  const pool = pools[c.k] ||= allCards(c.k).filter(x => x.a), used = new Set([norm(c.a)]), out = [];
  const take = list => { for (const x of list) { const k = norm(x.a); if (used.has(k)) continue; used.add(k); out.push(x.a); if (out.length === 3) return; } };
  take(pool.filter(x => x.id !== c.id).map(x => [x, (x.topic === c.topic ? 0 : 1e4) + Math.abs(x.a.length - c.a.length) * (1 + Math.random() * .6)]).sort((a, b) => a[1] - b[1]).map(x => x[0]));
  if (out.length < 3) take(shuffle(allCards().filter(x => x.k !== c.k && x.a)));   // too few cards in this subject: borrow
  const opts = shuffle([c.a, ...out]);
  return {opts, right:opts.indexOf(c.a)};
}

export function startQuiz(sc, from) {
  pools = {};
  const cards = pickCards(sc); if (!cards.length) return;
  Q = {sc, from:from || 'today', list:cards.map(c => ({c, ...optionsFor(c)})), i:0, picked:null, run:0, best:0, ok:0, miss:[], z:null, end:false};
  go('quiz'); render();
}

/* a right answer on a due or new card: the next review is a bit further off, ease unchanged */
function nudge(c) { const o = {i:0, e:2.5, r:0, l:0, ...(S.srs[c.id] || {})}, i = o.i < 1 ? 1 : Math.max(o.i + 1, Math.round(o.i * 1.2)); return {...o, i, r:o.r + 1, d:iso(addDays(today(), i))}; }

function answer(o) {
  if (!Q || Q.end || Q.picked != null) return;
  const it = Q.list[Q.i], c = it.c, right = o === it.right, b = xpNow();
  Q.picked = o; Q.run = right ? Q.run + 1 : 0; Q.best = Math.max(Q.best, Q.run);
  if (right) Q.ok++; else Q.miss.push(it);
  if (!Q.z) { Q.z = {id:uid(), d:T0(), at:Date.now(), sc:Q.sc, n:0, ok:0, best:0, x:0, fin:false}; S.qz.push(Q.z); }
  const z = Q.z; z.n++; if (right) z.ok++; z.best = Q.best; z.x += quizXP(right, Q.run);
  if (!right) S.srs = {...S.srs, [c.id]:schedule(c, 1)};
  else if (isNew(c) || isDue(c)) S.srs = {...S.srs, [c.id]:nudge(c)};
  putSrs(); put('z-' + z.id, z);
  render();
  gain(b, $('qzOpts')?.children[o]);
}
function next() {
  if (!Q || Q.picked == null) return;
  if (Q.i + 1 < Q.list.length) { Q.i++; Q.picked = null; render(); toTop(); return; }
  const z = Q.z, b = xpNow(), n = Q.list.length;
  z.fin = true; if (n >= 5) z.x += roundXP(n, Q.ok); put('z-' + z.id, z);
  Q.end = true; refresh(); render(); toTop();
  gain(b, $('qzScore'));
  if (n >= 5 && Q.ok === n) confetti($('qzScore'), 26);
}

/* a new question starts at the top of the card, below the sticky tabs */
function toTop() { const y = $('qzBox').getBoundingClientRect().top + scrollY - (document.querySelector('.nav')?.offsetHeight || 0) - 12; if (y < scrollY) window.scrollTo({top:Math.max(0, y)}); }
function render() {
  const box = $('qzBox');
  if (Q.end) {
    const n = Q.list.length, z = Q.z;
    box.style.setProperty('--c', 'var(--amb)');
    box.innerHTML = `<div class="qcard qz qzend"><p class="qzeye">Round done</p><h2 id="qzScore">${Q.ok} out of ${n}</h2>
      <p class="meta">+${fmt(z?.x || 0)} XP${Q.best > 1 ? ` · longest run ${Q.best} in a row` : ''}${n >= 5 && Q.ok === n ? ' · every answer right' : ''}</p>
      <div class="row"><button type="button" id="qzAgain">Another round</button><button type="button" class="ghost" id="qzDone">Done</button></div>
      ${Q.miss.length ? `<div class="block"><h4>Look at these again</h4><p class="note" style="margin:0 0 6px">They’re in today’s flashcards, so you’ll practise remembering them, not just spotting them.</p><ul class="clist">${Q.miss.map(it => `<li><b>${esc(it.c.q)}</b><br><span>${esc(it.c.a)}</span></li>`).join('')}</ul></div>` : ''}</div>`;
    $('qzAgain').focus({preventScroll:true});
    return;
  }
  const it = Q.list[Q.i], c = it.c, done = Q.picked != null, n = Q.list.length, right = done && Q.picked === it.right;
  box.style.setProperty('--c', `var(--${c.k})`);
  box.innerHTML = `<div class="sbar qzbar"><button type="button" class="ghost x" id="qzEnd">End quiz</button><div class="prog"><i style="--k:${(Q.i + (done ? 1 : 0)) / n}"></i></div>
      <span class="qzrun${Q.run >= 3 ? ' hot' : ''}" ${Q.run >= 2 ? '' : 'hidden'}>${icon('streak')}${Q.run} in a row</span><span class="note qzn">${Q.i + 1} of ${n}</span></div>
    <div class="qcard qz">
      <div class="chip"><span class="sw" style="--c:var(--${c.k})"></span><span>${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}</span></div>
      <p class="q" id="qzQ">${esc(c.q)}</p>
      <div class="qzopts" id="qzOpts" role="group" aria-labelledby="qzQ">${it.opts.map((o, j) => {
        const st = !done ? '' : j === it.right ? 'right' : j === Q.picked ? 'wrong' : 'dim';
        return `<button type="button" data-o="${j}" class="${st}"${done ? ' aria-disabled="true"' : ''}><span class="k">${st === 'right' ? TICK : st === 'wrong' ? CROSS : j + 1}</span><span>${esc(o)}</span>${st === 'right' ? '<span class="sr"> (right answer)</span>' : st === 'wrong' ? '<span class="sr"> (your answer)</span>' : ''}</button>`;
      }).join('')}</div>
      <div class="qzfoot"><p class="qzfb" role="status">${!done ? '' : right ? `<b>Right.</b> ${Q.run >= 3 ? `${Q.run} in a row, 3 XP each.` : Q.run === 2 ? 'One more in a row for 3 XP each.' : ''}` : '<b>Not this one.</b> The right answer is ticked. It’s now in today’s flashcards.'}</p>
        ${done ? `<button type="button" id="qzNext">${Q.i + 1 < n ? 'Next' : 'See results'}</button>` : '<span class="note">Keys 1 to 4 also answer.</span>'}</div>
    </div>`;
  if (done) $('qzNext').focus({preventScroll:true});
  else box.querySelector('[data-o="0"]')?.focus({preventScroll:true});
}
function leave() { const to = Q?.from || 'today'; go(to); }

export function initQuiz() {
  /* the quiz pane only opens with a round; leaving it ends the round (answers so far are kept) */
  setGuard(t => { if (t === 'quiz' && !Q) return 'today'; if (t !== 'quiz' && Q) { Q = null; refresh(); } return t; });
  setNavFor(t => t === 'quiz' ? (Q?.from === 'subjects' ? 'subjects' : 'today') : t);
  const box = $('qzBox');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !Q) return;
    if (b.dataset.o != null) answer(+b.dataset.o);
    else if (b.id === 'qzNext') next();
    else if (b.id === 'qzEnd' || b.id === 'qzDone') leave();
    else if (b.id === 'qzAgain') { const {sc, from} = Q; startQuiz(sc, from); }
  });
  document.addEventListener('keydown', e => {
    if (!Q || Q.end || $('p-quiz').hidden || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = +e.key;
    if (Q.picked == null && k >= 1 && k <= Q.list[Q.i].opts.length) { e.preventDefault(); answer(k - 1); }
  });
}
