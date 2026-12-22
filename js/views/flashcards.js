/* The Flashcards tab: your decks, one per topic, laid out by subject and paper.
   One subject shows at a time, folded by paper. Open a deck to study, quiz or match on just that, and to see
   every card in it; or pick several decks at once. Today's review is at the top, with the deck you were last on.
   A search over decks and cards replaces the page while you type. */
import { $, esc, T0 } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { allCards, deck, deckCards, queueSize, isDue, isNew, learned, hardest, short, cardMins } from '../srs.js';
import { go, onEnter, setOver } from '../router.js';
import { startSession, deckSteps } from './study.js';
import { startQuiz, quizCards } from './quiz.js';
import { openTopic, currentTopic } from './subjects.js';
import { norm } from '../parsecards.js';
import { startMaker, renderMaker, initMaker } from './maker.js';
import { startMatch, canMatch } from './match.js';

const n0 = n => n.toLocaleString('en-GB');
const plural = (n, w) => `${n0(n)} ${w}${n === 1 ? '' : 's'}`;
const where = c => `<span class="sw" style="--c:var(--${esc(c.k)})"></span>${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}`;

/* what you're looking at: the subject shown, the search, the deck or list open ('hard' your trickiest cards, 'mine'
   your own), whether you're picking several decks and which, and which papers you've folded open or shut */
let find = '', sub = '', open = '', list = '', making = false, makeFrom = '', picking = false, cover = false;
const pick = new Set(), folds = new Map();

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
  if (quiz && quizCards(sc) < 4) return;
  picking = false; pick.clear();   // done picking: “Carry on with” studies the same ones again
  if (quiz) startQuiz(sc, 'cards'); else startSession(sc, 'cards');
  remember(ids);
}
/* one deck: the i-th thing there is to do with it (review what's due, learn what's new, practise) */
const step = (id, i) => { deckSteps(id, 'cards')[i]?.[1](); remember([id]); };

/* after moving to Subjects: bring a part of the open topic into view */
export function reveal(el, focus) { requestAnimationFrame(() => { if (!el) return; for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; el.scrollIntoView({block:'start'}); focus?.focus({preventScroll:true}); }); }

/* one deck's numbers */
function stat(id) {
  const d = deck(id), cs = d.cards, l = cs.filter(learned).length, du = cs.filter(isDue).length, nw = cs.filter(isNew).length;
  return {d, cs, n:cs.length, l, du, nw, seen:cs.length - nw, choose:!!d.choices && !d.variant};
}
/* every word of the search is somewhere in the text */
const hit = (t, x) => { const n = norm(x); return t.every(w => n.includes(w)); };
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const ready = sc => { const q = queueSize(sc); return q.due + q.nw; };

/* one deck: a ring for how much you've learned (a tick box while you pick several), its name, and one thing about it */
function deckRow(id, s, k) {
  const on = pick.has(id), t = esc(topicLabel(id));
  const meta = s.choose && !s.n ? 'Choose your option' : !s.n ? 'No cards yet' : s.du ? `<b>${s.du} due</b>` : s.l === s.n ? 'Learned' : s.seen ? `${s.l} of ${s.n}` : `${s.n} cards`;
  return `<li><button type="button" class="dkrow${on ? ' on' : ''}" data-deck="${esc(id)}"${k ? ` style="--c:var(--${k})"` : ''}${picking ? ` aria-pressed="${on}"${s.n ? '' : ' disabled'}` : ''}>
    <span class="${picking ? 'dk-tick' : 'dk-ring'}" style="--p:${s.n ? Math.round(s.l / s.n * 100) : 0}" aria-hidden="true"></span>
    <span class="dk-t">${t}</span><span class="dk-m">${meta}</span>${picking ? '' : CHEV}</button></li>`;
}

/* one subject's decks, folded by paper */
function renderDecks() {
  const k = sub, cs = allCards(k), l = cs.filter(learned).length, n = ready(k);
  const papers = SUBJ[k].papers.map(p => ({p, rows:p.ids.map(id => [id, stat(id)])})).map(x => ({...x, du:x.rows.reduce((a, [, s]) => a + s.du, 0)}));
  /* to begin with, the paper with the most due is open (or the first) */
  const first = papers.reduce((a, x) => x.du > a.du ? x : a, papers[0]);
  $('fcDecks').innerHTML = `<div class="dk-sum"><p class="note">${esc(SUBJ[k].board)} · ${n0(l)} of ${n0(cs.length)} learned</p>
      <div class="row"><button type="button" class="ghost x" data-fs="${k}" ${n ? '' : 'disabled'}>${n ? `Study ${esc(SUBJ[k].name)} · ${n}` : 'Caught up'}</button><button type="button" class="ghost x" id="fcSeveral" aria-pressed="${picking}">${picking ? 'Done picking' : 'Pick several'}</button></div></div>
    ${papers.map(({p, rows, du}) => {
      const key = k + '|' + p.p, on = folds.has(key) ? folds.get(key) : p.p === first.p.p;
      return `<details class="dk-p" data-fold="${esc(key)}" ${on ? 'open' : ''}><summary><span>${esc(p.p)}</span><em>${du ? `<b>${du} due</b>` : plural(rows.length, 'deck')}</em></summary>
        <ul class="dk-list">${rows.map(([id, s]) => deckRow(id, s)).join('')}</ul></details>`;
    }).join('')}`;
}

/* the bar that appears while you pick several decks */
function renderPick() {
  [...pick].forEach(id => { if (!topicRef(id)) pick.delete(id); });
  const bar = $('fcPick'); bar.hidden = !picking || !!find.trim();
  if (bar.hidden) return;
  const ids = [...pick], sc = 'd:' + ids.join(','), n = ids.length ? ready(sc) : 0;
  bar.innerHTML = !ids.length ? '<p>Tap the decks you want to study together.</p>' : `<p><b>${plural(ids.length, 'deck')}</b> · ${plural(deckCards(ids).length, 'card')}</p>
    <div class="row"><button type="button" id="pkGo">${n ? `Study · ${n}` : 'Practise all'}</button>${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="pkQuiz">Quiz</button>' : ''}</div>`;
}

export function renderCards() {
  if (!KEYS.length || $('p-cards').hidden) return;
  if (open && !topicRef(open)) open = '';
  setOver([list && closeDeck, open && closeDeck, making && closeMaker].filter(Boolean));   // Back closes these, top one first
  $('fcHome').hidden = !!(open || list || making); $('fcDeck').hidden = !(open || list) || making; $('fcMake').hidden = !making;
  /* while you type in the maker, a redraw from elsewhere waits */
  if (making) { if (!$('fcMake').firstChild || !$('fcMake').contains(document.activeElement)) renderMaker(); return; }
  if (open) return renderDeck();
  if (list) return renderList();
  if (!KEYS.includes(sub)) { const r = recent()[0]; sub = r ? topicRef(r[0]).k : KEYS.map(k => [k, queueSize(k).due]).sort((a, b) => b[1] - a[1])[0][0]; }
  const q = queueSize('mix'), n = q.due + q.nw, last = recent()[0], ln = last ? ready('d:' + last.join(',')) : 0;
  $('fcTop').innerHTML = `<p class="fc-n"><b>${n ? plural(n, 'card') : allCards().length ? 'All caught up' : 'No cards yet'}</b><span>${n ? `${[q.due && `${q.due} due`, q.nw && `${q.nw} new`].filter(Boolean).join(', ')} · about ${cardMins(q.due, q.nw)} min` : allCards().length ? 'Nothing left for today. Open a deck to practise anyway.' : 'Make some from your notes to get started.'}</span></p>
    <div class="row">${n ? `<button type="button" id="fcGo">${n > 10 ? 'Study all' : 'Study'}</button>` : ''}${n > 10 ? '<button type="button" class="ghost" id="fcTen">Quick 10</button>' : ''}${quizCards('mix') >= 4 ? '<button type="button" class="ghost" id="fcQuiz">Quiz</button>' : ''}</div>
    ${last ? `<button type="button" class="fc-last" data-again="${esc(last.join(','))}"><span class="sw" style="--c:var(--${topicRef(last[0]).k})"></span><span>Carry on with <b>${esc(topicLabel(last[0]))}${last.length > 1 ? ` and ${last.length - 1} more` : ''}</b></span><em>${ln || ''}</em>${CHEV}</button>` : ''}`;
  $('fcSubj').innerHTML = KEYS.length > 1 ? KEYS.map(k => `<button type="button" data-sub="${k}" aria-pressed="${k === sub}">${esc(SUBJ[k].name)}</button>`).join('') : '';
  $('p-cards').style.setProperty('--c', `var(--${sub})`);
  const h = hardest().length, mine = S.my.filter(c => topicRef(c.topic)).length;
  $('fcMore').innerHTML = [['hard', 'Trickiest cards', h ? `${h}` : '', h], ['mine', 'Your own cards', mine ? `${mine}` : '', mine]].filter(x => x[3]).map(([v, t, m]) => `<li><button type="button" class="dkrow" data-list="${v}"><span class="dk-t">${t}</span><span class="dk-m">${m}</span>${CHEV}</button></li>`).join('');
  renderDecks(); renderPick(); renderFind();
}

/* searching: only what matches, from every subject */
function renderFind() {
  const t = norm(find).split(' ').filter(Boolean), on = !!t.length;
  $('fcTop').hidden = $('fcBrowse').hidden = on; $('fcMore').hidden = on || !$('fcMore').firstChild; $('fcRes').hidden = !on;
  if (!on) { $('fcRes').innerHTML = ''; return; }
  const hits = allCards().filter(c => hit(t, c.q + ' ' + c.a)), was = picking, inDeck = {}; picking = false;
  for (const c of hits) inDeck[c.topic] = (inDeck[c.topic] || 0) + 1;
  /* decks with those words in their name, then the ones with the most cards about it */
  const named = id => hit(t, topicLabel(id)), most = Object.values(inDeck).sort((a, b) => b - a)[2] || 1;
  const decks = KEYS.flatMap(k => SUBJ[k].papers.flatMap(p => p.ids.map(id => [id, k]))).filter(([id]) => named(id) || inDeck[id] >= most)
    .sort(([a], [b]) => named(b) - named(a) || (inDeck[b] || 0) - (inDeck[a] || 0));
  $('fcRes').innerHTML = `<p class="sr" role="status">${plural(decks.length, 'deck')} and ${plural(hits.length, 'card')} found</p>
    ${decks.length ? `<h3>Decks</h3><ul class="dk-list">${decks.slice(0, 8).map(([id, k]) => deckRow(id, stat(id), k)).join('')}</ul>` : ''}
    ${hits.length ? `<h3>Cards</h3>${cardList(hits.slice(0, 20))}${hits.length > 20 ? `<p class="note">Showing 20 of ${n0(hits.length)}. Add a word to narrow it down.</p>` : ''}` : ''}
    ${decks.length || hits.length ? '' : '<p class="note">Nothing matches that. Try fewer words.</p>'}`;
  picking = was;
}
/* cards as rows that open their deck */
const cardList = (cs, foot = where) => `<ul class="fc-list">${cs.map(c => `<li><button type="button" data-deck="${esc(c.topic)}"><b>${esc(c.q)}</b><span>${esc(short(c))}</span><em>${foot(c)}</em></button></li>`).join('')}</ul>`;

/* your trickiest cards, or the ones you made */
function renderList() {
  const hard = list === 'hard', cs = hard ? hardest() : S.my.filter(c => topicRef(c.topic)).map(c => ({...c, id:'c:' + c.id, k:topicRef(c.topic).k})), l = c => S.srs[c.id].l;
  if (!cs.length) { list = ''; return renderCards(); }
  $('fcDeck').innerHTML = `<button type="button" class="ghost x dk-back" id="dkBack"><span aria-hidden="true">←</span> Flashcards</button>
    <div class="secthead"><h2 id="dkTitle" tabindex="-1">${hard ? 'Trickiest cards' : 'Your own cards'}</h2>${hard ? `<button type="button" id="fcHardGo">${cs.length > 20 ? 'Study the top 20' : `Study ${cs.length === 1 ? 'it' : `all ${cs.length}`}`}</button>` : '<button type="button" class="ghost" id="fcAdd">Write a card</button>'}</div>
    <p class="note">${hard ? 'The cards you’ve forgotten most.' : 'Cards you wrote, scanned or imported. Each one is in its topic’s deck too.'}</p>
    ${cardList(cs.slice(0, 40), hard ? c => `${where(c)} · forgotten ${l(c) === 1 ? 'once' : l(c) === 2 ? 'twice' : l(c) + ' times'}` : where)}`;
}

/* one deck, open: its numbers, what you can do with it and every card in it */
function renderDeck() {
  const s = stat(open), {d} = s, k = d.r.k, t = esc(topicLabel(open)), sc = 'd:' + open, n = s.du + s.nw, on = s.seen - s.l;
  const state = c => { const x = S.srs[c.id]; return !x ? 'new' : learned(c) ? 'learned' : x.d <= T0() ? 'due' : 'learning'; };
  const tag = {new:'New', due:'Due now', learning:'Learning', learned:'Learned'};
  $('p-cards').style.setProperty('--c', `var(--${k})`);
  $('fcDeck').innerHTML = `<button type="button" class="ghost x dk-back" id="dkBack"><span aria-hidden="true">←</span> ${esc(SUBJ[k].name)}</button>
    <div class="panel dk-head">
      <h2 id="dkTitle" tabindex="-1">${t}</h2>
      ${d.choices ? `<div class="opt">Your option<select data-dchoice="${esc(k + '-' + d.r.t)}" aria-label="Your option for ${t}">${d.variant ? '' : '<option value="">Choose…</option>'}${d.choices.map(o => `<option ${o === d.variant ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>` : ''}
      <p class="fc-st">${s.n ? `${n0(s.l)} of ${n0(s.n)} learned${on ? ` · ${on} on the way` : ''}` : s.choose ? 'Choose your option to see its cards, or add your own.' : 'No cards in this deck yet. Add your own, or make some from your notes.'}</p>
      ${s.n ? `<div class="fc-bar" role="img" aria-label="${s.l} of ${s.n} learned, ${on} on the way"><i style="width:${s.l / s.n * 100}%"></i><i class="on" style="width:${on / s.n * 100}%"></i></div>` : ''}
      <div class="row">${deckSteps(open, 'cards').map(([l], i) => `<button type="button" id="${i ? 'dkNew' : 'dkGo'}" data-step="${i}"${i ? ' class="ghost"' : ''}>${esc(l)}</button>`).join('')}${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="dkQuiz">Quiz</button>' : ''}${canMatch(sc) ? '<button type="button" class="ghost" id="dkMatch">Match</button>' : ''}</div>
    </div>
    ${s.n ? `<div class="secthead dk-ch"><h3>${plural(s.n, 'card')}</h3><button type="button" class="ghost x" id="dkCover" aria-pressed="${cover}">${cover ? 'Show answers' : 'Hide answers'}</button></div>
    <ol class="dk-cards">${s.cs.map(c => { const st = state(c), own = c.mine ? ' <em>· yours</em>' : '', q = `<i class="st-${st}" title="${tag[st]}"></i><b>${esc(c.q)}<span class="sr"> (${tag[st]})</span></b>`; return cover ? `<li><details><summary>${q}</summary><span>${esc(short(c))}${own}</span></details></li>` : `<li>${q}<span>${esc(short(c))}${own}</span></li>`; }).join('')}</ol>
    <p class="dk-key" aria-hidden="true">${['new', 'learning', 'due', 'learned'].filter(x => s.cs.some(c => state(c) === x)).map(x => `<span><i class="st-${x}"></i>${tag[x]}</span>`).join('')}</p>` : ''}
    <details class="dk-more" ${s.n ? '' : 'open'}><summary>Add cards and more</summary><div class="row"><button type="button" class="ghost" id="dkMake">Make cards from notes</button><button type="button" class="ghost" id="dkAdd">Write a card</button><button type="button" class="ghost" id="dkTopic">Open the topic</button>${s.n && n && n < s.n ? `<button type="button" class="ghost" id="dkAll">Practise all ${s.n}</button>` : ''}</div></details>`;
}

function openDeck(id) {
  if (!topicRef(id)) return;
  cover = false; open = id; renderCards(); scrollTo({top:0, behavior:'instant'}); $('dkTitle')?.focus({preventScroll:true});
}
/* the maker, for a deck; from: the deck to come back to ('' for all decks) */
function openMaker(topic, from) {
  making = true; makeFrom = from; startMaker(topic, !from); $('fcMake').innerHTML = ''; renderCards();
  scrollTo({top:0, behavior:'instant'}); $('mkTitle')?.focus({preventScroll:true});
}
/* from search and the feature list: the maker, on the Flashcards tab */
export function makeFromNotes() { go('cards'); openMaker(firstDeck(), ''); }
const firstDeck = () => recent()[0]?.[0] || (topicRef(currentTopic() || '') ? currentTopic() : SUBJ[KEYS[0]]?.papers[0]?.ids[0]);
function closeMaker() { making = false; open = makeFrom; renderCards(); scrollTo({top:0, behavior:'instant'}); }
function closeDeck() {
  const was = open; open = '';
  if (list && was) return renderCards();   // back to the list you came from
  list = ''; if (was) sub = topicRef(was).k; renderCards();
  if (was && !find) { const f = document.querySelector(`#fcDecks [data-deck="${CSS.escape(was)}"]`)?.closest('details'); if (f) { f.open = true; } }
  scrollTo({top:0, behavior:'instant'});
  if (was) requestAnimationFrame(() => { const b = document.querySelector(`#fcDecks [data-deck="${CSS.escape(was)}"]`); if (b) { b.scrollIntoView({block:'center'}); b.focus({preventScroll:true}); } });
}

export function initCards() {
  onEnter('cards', renderCards);
  initMaker({back:closeMaker,
    done:t => { making = false; open = t; renderCards(); scrollTo({top:0, behavior:'instant'}); }});
  $('p-cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.fs || b.dataset.fq;
    if (b.id === 'fcGo') startSession('mix', 'cards');
    else if (b.id === 'fcTen') startSession('mix', 'cards', 10);
    else if (b.id === 'fcQuiz') startQuiz('mix', 'cards');
    else if (b.id === 'fcSeveral') { picking = !picking; if (!picking) pick.clear(); renderDecks(); renderPick(); $('fcSeveral').focus({preventScroll:true}); }
    else if (b.dataset.list) { list = b.dataset.list; renderCards(); scrollTo({top:0, behavior:'instant'}); $('dkTitle')?.focus({preventScroll:true}); }
    else if (b.id === 'fcHardGo') startSession('hard', 'cards');
    else if (b.id === 'fcMake1') openMaker(firstDeck(), '');
    else if (b.id === 'fcAdd') { openTopic(currentTopic()); go('subjects'); const d = $('fCard')?.closest('details'); if (d) { d.open = true; reveal(d, $('cQ')); } }
    else if (b.dataset.fs) startSession(k, 'cards');
    else if (b.dataset.sub) { sub = b.dataset.sub; renderCards(); $('fcSubj').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (b.dataset.deck && picking && b.closest('#fcDecks')) {
      const id = b.dataset.deck, on = !pick.has(id); if (on) pick.add(id); else pick.delete(id);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); renderPick();
    }
    else if (b.dataset.deck) openDeck(b.dataset.deck);
    else if (b.dataset.again) { const ids = b.dataset.again.split(','); if (ids.length > 1) study(ids); else step(ids[0], 0); }
    else if (b.id === 'pkGo') study([...pick]);
    else if (b.id === 'pkQuiz') study([...pick], true);
    else if (b.id === 'dkBack') closeDeck();
    else if (b.dataset.step) step(open, +b.dataset.step);
    else if (b.id === 'dkQuiz') study([open], true);
    else if (b.id === 'dkMatch') { startMatch('d:' + open, 'cards'); remember([open]); }
    else if (b.id === 'dkCover') { cover = !cover; renderDeck(); $('dkCover').focus({preventScroll:true}); }
    else if (b.id === 'dkAll') { startSession('a:' + open, 'cards'); remember([open]); }
    else if (b.id === 'dkAdd') { const id = open; openTopic(id); go('subjects'); const d = $('fCard')?.closest('details'); if (d) { d.open = true; reveal(d, $('cQ')); } }
    else if (b.id === 'dkMake') openMaker(open, open);
    else if (b.id === 'dkTopic') { openTopic(open); go('subjects'); }
  });
  $('p-cards').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.dchoice) { S.prefs.choice = {...S.prefs.choice, [t.dataset.dchoice]:t.value}; putPrefs(); refresh(); }
  });
  /* tapping Flashcards in the menu while a deck is open goes back to all your decks */
  document.addEventListener('click', e => { if (e.target.closest('.navrow [data-go=cards]') && !$('p-cards').hidden && !making) { open = list = ''; picking = false; pick.clear(); } }, true);
  /* remember which papers you folded open or shut, so a redraw leaves them alone */
  $('p-cards').addEventListener('toggle', e => { const f = e.target.dataset?.fold; if (f) folds.set(f, e.target.open); }, true);
  let tm = 0;
  $('fcFind').addEventListener('input', e => { if (!find) scrollTo({top:0, behavior:'instant'}); find = e.target.value; clearTimeout(tm); tm = setTimeout(() => { renderFind(); renderPick(); }, 150); });
}
