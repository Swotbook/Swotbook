/* The Flashcards tab: your decks, one per topic, laid out by subject and paper.
   Pick one deck (or tick several) and study or quiz on exactly those. Open a deck to see every
   card in it. Today's review, a search over decks and cards, your trickiest cards and the
   cards you wrote are here too. */
import { $, esc, T0, fmtDay } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { allCards, deck, deckCards, queueSize, isDue, isNew, learned, hardest, week7, short } from '../srs.js';
import { go, onEnter } from '../router.js';
import { startSession } from './study.js';
import { startQuiz, quizCards } from './quiz.js';
import { openTopic, currentTopic } from './subjects.js';
import { norm } from '../parsecards.js';
import { startMaker, renderMaker, initMaker } from './maker.js';

const n0 = n => n.toLocaleString('en-GB');
const plural = (n, w) => `${n0(n)} ${w}${n === 1 ? '' : 's'}`;
const when = c => { const s = S.srs[c.id]; return !s ? 'new' : s.d <= T0() ? 'due now' : 'next ' + fmtDay(s.d); };
const where = c => `<span class="sw" style="--c:var(--${esc(c.k)})"></span>${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}`;

/* what you're looking at: the subject shown ('' for all), which decks, the search, the decks you ticked and the deck open */
let find = '', sub = '', show = 'all', open = '', making = false, makeFrom = '';
const pick = new Set();
const SHOW = [['all', 'All decks'], ['due', 'Due today'], ['going', 'Started'], ['fresh', 'Not started']];

/* the decks you studied last, newest first (this device only) */
const RK = 'swotbook-decks';
const recent = () => { try { const r = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(r) ? r.filter(x => Array.isArray(x) && x.length && x.every(id => topicRef(id))) : []; } catch (e) { return []; } };
function remember(ids) {
  const key = ids.join(','), r = [ids, ...recent().filter(x => x.join(',') !== key)].slice(0, 4);
  try { localStorage.setItem(RK, JSON.stringify(r)); } catch (e) {}
}
/* study or quiz on some decks, and remember them */
function study(ids, quiz) {
  ids = ids.filter(id => topicRef(id)); if (!ids.length) return;
  const sc = 'd:' + ids.join(',');
  if (quiz) { if (quizCards(sc) < 4) return; startQuiz(sc, 'cards'); } else startSession(sc, 'cards');
  remember(ids);
}

/* after moving to Subjects: bring a part of the open topic into view */
export function reveal(el, focus) { requestAnimationFrame(() => { if (!el) return; el.scrollIntoView({block:'start'}); focus?.focus({preventScroll:true}); }); }

/* one deck's numbers */
function stat(id) {
  const d = deck(id), cs = d.cards, l = cs.filter(learned).length, du = cs.filter(isDue).length, nw = cs.filter(isNew).length;
  return {d, cs, n:cs.length, l, du, nw, seen:cs.length - nw, choose:!!d.choices && !d.variant};
}
const metaOf = s => s.choose && !s.n ? 'Choose your option' : !s.n ? 'No cards yet' :
  [plural(s.n, 'card'), s.du ? `<b>${s.du} due</b>` : '', s.nw ? `${n0(s.nw)} new` : '', s.l === s.n ? 'all learned' : ''].filter(Boolean).join(' · ');
/* every word of the search is somewhere in the text */
const hit = (t, x) => { const n = norm(x); return t.every(w => n.includes(w)); };
const shows = s => show === 'due' ? s.du > 0 : show === 'going' ? s.seen > 0 && s.l < s.n : show === 'fresh' ? s.n > 0 && s.seen === 0 : true;

function deckRow(k, id, s) {
  const t = esc(topicLabel(id)), on = pick.has(id);
  return `<li class="dkrow${on ? ' on' : ''}">
    <input type="checkbox" class="dk-pick" data-pick="${esc(id)}" ${on ? 'checked' : ''} ${s.n ? '' : 'disabled'} aria-label="Pick ${t}">
    <button type="button" class="dk-open" data-deck="${esc(id)}"><span class="dk-t">${t}</span><span class="dk-m">${metaOf(s)}</span>
      <span class="mini" aria-hidden="true"><i style="width:${s.n ? s.l / s.n * 100 : 0}%"></i></span></button>
    <button type="button" class="ghost x dk-go" data-dgo="${esc(id)}" ${s.n ? '' : 'disabled'} aria-label="Study ${t}">Study</button></li>`;
}

function renderDecks() {
  const t = norm(find).split(' ').filter(Boolean), keys = sub && KEYS.includes(sub) ? [sub] : KEYS;
  let any = 0;
  const html = keys.map(k => {
    const cs = allCards(k), l = cs.filter(learned).length, qs = queueSize(k), m = qs.due + qs.nw;
    const papers = SUBJ[k].papers.map(p => {
      const rows = p.ids.map(id => [id, stat(id)]).filter(([id, s]) => shows(s) && (!t.length || hit(t, topicLabel(id) + ' ' + p.p) || s.cs.some(c => hit(t, c.q + ' ' + c.a))));
      any += rows.length;
      return rows.length ? `<h4 class="dk-paper">${esc(p.p)}${p.d ? `<span> · ${esc(p.d)}</span>` : ''}</h4><ul class="dk-list">${rows.map(([id, s]) => deckRow(k, id, s)).join('')}</ul>` : '';
    }).join('');
    if (!papers && (t.length || show !== 'all')) return '';
    return `<section class="dk-subj" style="--c:var(--${k})"><header class="dk-sh"><div><h3><span class="sw"></span>${esc(SUBJ[k].name)}</h3>
        <p class="note">${esc(SUBJ[k].board)} · ${n0(l)} of ${n0(cs.length)} learned</p></div>
        <div class="row"><button type="button" class="x" data-fs="${k}" ${m ? '' : 'disabled'}>${m ? `Review · ${m}` : 'Caught up'}</button>${quizCards(k) >= 4 ? `<button type="button" class="ghost x" data-fq="${k}">Quiz</button>` : ''}</div></header>
      ${papers || '<p class="note">No decks match.</p>'}</section>`;
  }).join('');
  $('fcDecks').innerHTML = html || `<p class="note dk-none">${t.length ? 'No decks match that.' : show === 'due' ? 'Nothing is due today in these decks.' : show === 'fresh' ? 'You’ve started every deck here.' : 'No decks here yet.'}</p>`;
  renderPick();
}

/* the bar that appears once you tick decks */
function renderPick() {
  [...pick].forEach(id => { if (!topicRef(id)) pick.delete(id); });
  const bar = $('fcPick'); bar.hidden = !pick.size;
  if (!pick.size) return;
  const ids = [...pick], cs = deckCards(ids), sc = 'd:' + ids.join(','), q = queueSize(sc), n = q.due + q.nw;
  bar.innerHTML = `<p><b>${plural(ids.length, 'deck')}</b> · ${plural(cs.length, 'card')}${n ? ` · ${n} to study` : ''}</p>
    <div class="row"><button type="button" id="pkGo">${n ? 'Study' : 'Practise all'}</button>${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="pkQuiz">Quiz</button>' : ''}<button type="button" class="ghost" id="pkClear">Clear</button></div>`;
}

function renderRecent() {
  const r = recent();
  $('fcRecent').hidden = !r.length;
  if (!r.length) return;
  $('fcRecent').innerHTML = `<h3>Pick up where you left off</h3><ul>${r.map(ids => {
    const q = queueSize('d:' + ids.join(',')), n = q.due + q.nw, k = topicRef(ids[0]).k;
    const name = ids.length === 1 ? topicLabel(ids[0]) : `${topicLabel(ids[0])} and ${ids.length - 1} more`;
    return `<li><button type="button" class="ghost dk-again" data-again="${esc(ids.join(','))}"><span class="sw" style="--c:var(--${k})"></span><span><b>${esc(name)}</b><em>${n ? `${n} to study` : 'practise again'}</em></span></button></li>`;
  }).join('')}</ul>`;
}

export function renderCards() {
  if (!KEYS.length || $('p-cards').hidden) return;
  if (open && !topicRef(open)) open = '';
  $('fcHome').hidden = !!(open || making); $('fcDeck').hidden = !open || making; $('fcMake').hidden = !making;
  /* while you type in the maker, a redraw from elsewhere waits */
  if (making) { if (!$('fcMake').firstChild || !$('fcMake').contains(document.activeElement)) renderMaker(); return; }
  if (open) return renderDeck();
  const all = allCards(), q = queueSize('mix'), n = q.due + q.nw, ln = all.filter(learned).length, w = week7(), qz = quizCards('mix') >= 4;
  $('fcCount').textContent = all.length ? `${n0(ln)} of ${n0(all.length)} learned` : '';
  $('fcTop').innerHTML = `<div class="fc-now"><div class="big">${n}</div><p class="sub">${n ? `to review today: ${q.due} due, ${q.nw} new` : all.length ? 'All caught up for today.' : 'No cards yet. Add your own on any topic.'}</p>
      <div class="row">${n ? '<button type="button" id="fcGo">Start review</button>' : ''}${qz ? `<button type="button" class="${n ? 'ghost' : ''}" id="fcQuiz">Quick quiz</button>` : ''}</div></div>
    <dl class="nums"><div><dt>Learned</dt><dd>${n0(ln)}</dd></div><div><dt>In your decks</dt><dd>${n0(all.length)}</dd></div><div><dt>Recall this week</dt><dd>${w.n ? Math.round(w.ok / w.n * 100) + '%' : '–'}</dd></div><div><dt>New cards a day</dt><dd>${+S.prefs.newPerDay || 15}</dd></div></dl>`;
  renderRecent();
  if (sub && !KEYS.includes(sub)) sub = '';
  $('fcSubj').innerHTML = KEYS.length > 1 ? [['', 'All subjects'], ...KEYS.map(k => [k, SUBJ[k].name])].map(([k, l]) => `<button type="button" data-sub="${k}" aria-pressed="${k === sub}">${k ? `<span class="sw" style="--c:var(--${k})"></span>` : ''}${esc(l)}</button>`).join('') : '';
  $('fcShow').innerHTML = SHOW.map(([v, l]) => `<button type="button" data-show="${v}" aria-pressed="${v === show}">${l}</button>`).join('');
  renderDecks();
  const h = hardest(), lapses = c => S.srs[c.id].l;
  $('fcHard').innerHTML = h.length ? `<ul class="fc-list">${h.slice(0, 5).map(c => `<li><b>${esc(c.q)}</b><span>${esc(short(c))}</span><em>${where(c)} · forgotten ${lapses(c) === 1 ? 'once' : lapses(c) === 2 ? 'twice' : lapses(c) + ' times'}</em></li>`).join('')}</ul>
      <div class="row" style="margin-top:12px"><button type="button" id="fcHardGo">${h.length > 20 ? 'Review your 20 trickiest' : h.length === 1 ? 'Review it' : `Review all ${h.length}`}</button></div>`
    : '<p class="note" style="margin:0">Cards you forget show up here, so you can go over them together.</p>';
  const mine = S.my.filter(c => topicRef(c.topic)), by = {};
  mine.forEach(c => { by[c.topic] = (by[c.topic] || 0) + 1; });
  const tops = Object.entries(by).sort((a, b) => b[1] - a[1]);
  $('fcMine').innerHTML = `<p style="margin:0 0 12px">${mine.length ? `You’ve added ${plural(mine.length, 'card')}${tops.length > 1 ? ` across ${tops.length} topics` : ''}.` : 'Make cards from photos of your notes, paste a set from Quizlet or Anki, or write your own.'}</p>
    ${tops.length ? `<ul class="fc-tops">${tops.slice(0, 6).map(([id, c]) => `<li><button type="button" class="ghost x" data-deck="${esc(id)}"><span class="sw" style="--c:var(--${topicRef(id).k})"></span>${esc(topicLabel(id))} · ${c}</button></li>`).join('')}</ul>` : ''}
    <div class="row"><button type="button" class="ghost" id="fcImp">Make cards from notes</button><button type="button" class="ghost" id="fcAdd">Write a card</button></div>`;
  renderFind();
}

/* the cards that match the search, under the decks that do */
function renderFind() {
  const t = norm(find).split(' ').filter(Boolean);
  if (!t.length) { $('fcRes').innerHTML = ''; return; }
  const keys = sub && KEYS.includes(sub) ? [sub] : null;
  const hits = allCards().filter(c => (!keys || keys.includes(c.k)) && hit(t, c.q + ' ' + c.a));
  $('fcRes').innerHTML = `<h3>Cards</h3><p class="note" role="status">${hits.length ? plural(hits.length, 'card') + ' found' + (hits.length > 30 ? ', showing the first 30' : '') : 'No cards match. Try fewer words.'}</p>
    ${hits.length ? `<ul class="fc-list">${hits.slice(0, 30).map(c => `<li><b>${esc(c.q)}</b><span>${esc(short(c))}</span><em>${where(c)} · ${when(c)}</em><button type="button" class="ghost x" data-deck="${esc(c.topic)}">Open deck</button></li>`).join('')}</ul>` : ''}`;
}

/* one deck, open: its numbers, what you can do with it and every card in it */
function renderDeck() {
  const s = stat(open), {d} = s, k = d.r.k, t = esc(topicLabel(open)), sc = 'd:' + open, q = queueSize(sc), n = q.due + q.nw;
  const state = c => { const x = S.srs[c.id]; return !x ? 'new' : learned(c) ? 'learned' : x.d <= T0() ? 'due' : 'learning'; };
  const tag = {new:'New', due:'Due now', learning:'Learning', learned:'Learned'};
  $('fcDeck').innerHTML = `<button type="button" class="ghost x dk-back" id="dkBack"><span aria-hidden="true">←</span> All decks</button>
    <div class="panel dk-head" style="--c:var(--${k})">
      <p class="dk-where"><span class="sw"></span>${esc(SUBJ[k].name)} · ${esc(d.r.paper)}${d.r.pd ? ' · ' + esc(d.r.pd) : ''}</p>
      <h2 id="dkTitle" tabindex="-1">${t}</h2>
      ${d.choices ? `<div class="opt">Your option<select data-dchoice="${esc(k + '-' + d.r.t)}" aria-label="Your option for ${t}">${d.variant ? '' : '<option value="">Choose…</option>'}${d.choices.map(o => `<option ${o === d.variant ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>` : ''}
      <div class="fc-bar" role="img" aria-label="${s.l} of ${s.n} learned"><i style="width:${s.n ? s.l / s.n * 100 : 0}%"></i></div>
      <p class="fc-st">${s.n ? `${n0(s.l)} of ${plural(s.n, 'card')} learned · ${s.du} due · ${n0(s.nw)} new` : s.choose ? 'Choose your option to see its cards, or add your own.' : 'No cards in this deck yet. Add your own, or make some from your notes.'}</p>
      <div class="row">${s.n ? `<button type="button" id="dkGo">${n ? `Study · ${n}` : `Practise all ${s.n}`}</button>` : ''}${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="dkQuiz">Quiz</button>' : ''}${s.n && n && n < s.n ? `<button type="button" class="ghost" id="dkAll">Practise all ${s.n}</button>` : ''}</div>
    </div>
    ${s.n ? `<h3 class="dk-ch">${plural(s.n, 'card')}</h3><ol class="dk-cards">${s.cs.map(c => { const st = state(c); return `<li><div><b>${esc(c.q)}</b><span>${esc(short(c))}</span></div><em class="st-${st}">${tag[st]}${c.mine ? ' · yours' : ''}</em></li>`; }).join('')}</ol>` : ''}
    <div class="row dk-more"><button type="button" class="ghost" id="dkMake">Make cards from notes</button><button type="button" class="ghost" id="dkAdd">Write a card</button><button type="button" class="ghost" id="dkTopic">Open the topic</button></div>`;
}

function openDeck(id) {
  if (!topicRef(id)) return;
  open = id; renderCards(); scrollTo({top:0, behavior:'instant'}); $('dkTitle')?.focus({preventScroll:true});
}
/* the maker, for a deck; from: the deck to come back to ('' for all decks) */
function openMaker(topic, from) {
  making = true; makeFrom = from; startMaker(topic); $('fcMake').innerHTML = ''; renderCards();
  scrollTo({top:0, behavior:'instant'}); $('mkTitle')?.focus({preventScroll:true});
}
/* from search and the feature list: the maker, on the Flashcards tab */
export function makeFromNotes() { go('cards'); openMaker(firstDeck(), ''); }
const firstDeck = () => recent()[0]?.[0] || (topicRef(currentTopic() || '') ? currentTopic() : SUBJ[KEYS[0]]?.papers[0]?.ids[0]);
function closeDeck() {
  const was = open; open = ''; renderCards();
  requestAnimationFrame(() => { const b = document.querySelector(`#fcDecks [data-deck="${CSS.escape(was)}"]`); if (b) { b.scrollIntoView({block:'center'}); b.focus({preventScroll:true}); } });
}

export function initCards() {
  onEnter('cards', renderCards);
  initMaker({back:() => { making = false; open = makeFrom; renderCards(); scrollTo({top:0, behavior:'instant'}); },
    done:t => { making = false; open = t; renderCards(); scrollTo({top:0, behavior:'instant'}); }});
  $('p-cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.fs || b.dataset.fq;
    if (b.id === 'fcGo') startSession('mix', 'cards');
    else if (b.id === 'fcQuiz') startQuiz('mix', 'cards');
    else if (b.id === 'fcHardGo') startSession('hard', 'cards');
    else if (b.id === 'fcImp' || b.id === 'fcMake1') openMaker(firstDeck(), '');
    else if (b.id === 'fcAdd') { openTopic(currentTopic()); go('subjects'); const d = $('fCard')?.closest('details'); if (d) { d.open = true; reveal(d, $('cQ')); } }
    else if (b.dataset.fs) startSession(k, 'cards');
    else if (b.dataset.fq) startQuiz(k, 'cards');
    else if (b.dataset.sub !== undefined) { sub = b.dataset.sub; renderCards(); }
    else if (b.dataset.show) { show = b.dataset.show; renderCards(); }
    else if (b.dataset.deck) openDeck(b.dataset.deck);
    else if (b.dataset.dgo) study([b.dataset.dgo]);
    else if (b.dataset.again) study(b.dataset.again.split(','));
    else if (b.id === 'pkGo') study([...pick]);
    else if (b.id === 'pkQuiz') study([...pick], true);
    else if (b.id === 'pkClear') { pick.clear(); renderDecks(); }
    else if (b.id === 'dkBack') closeDeck();
    else if (b.id === 'dkGo') study([open]);
    else if (b.id === 'dkQuiz') study([open], true);
    else if (b.id === 'dkAll') { startSession('a:' + open, 'cards'); remember([open]); }
    else if (b.id === 'dkAdd') { const id = open; openTopic(id); go('subjects'); const d = $('fCard')?.closest('details'); if (d) { d.open = true; reveal(d, $('cQ')); } }
    else if (b.id === 'dkMake') openMaker(open, open);
    else if (b.id === 'dkTopic') { openTopic(open); go('subjects'); }
  });
  $('p-cards').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.pick) { if (t.checked) pick.add(t.dataset.pick); else pick.delete(t.dataset.pick); t.closest('.dkrow')?.classList.toggle('on', t.checked); renderPick(); }
    else if (t.dataset.dchoice) { S.prefs.choice = {...S.prefs.choice, [t.dataset.dchoice]:t.value}; putPrefs(); refresh(); }
  });
  let tm = 0;
  $('fcFind').addEventListener('input', e => { find = e.target.value; clearTimeout(tm); tm = setTimeout(() => { renderDecks(); renderFind(); }, 150); });
}
