/* The Flashcards tab. Your own decks come first, then the ready-made ones, laid out by subject and paper (one subject
   at a time, folded by paper). Today's review is at the top, with the deck you were last on. Open a deck to add to it,
   study it, quiz or match on it (js/views/deckpage.js); or pick several at once. New deck asks for a name and a subject,
   or makes one from notes, a photo or a video (js/views/maker.js). A search over decks and cards replaces the page while
   you type. */
import { $, esc, draw, centre } from '../util.js';
import { SUBJ, KEYS, topicRef, topicGroups, ownDecks } from '../course.js';
import { CATALOGUE } from '../boards.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { allCards, deckCards, queueSize, learned, hardest, short, cardMins } from '../srs.js';
import { go, onEnter, setOver } from '../router.js';
import { startSession, deckSteps } from './study.js';
import { startQuiz, quizCards } from './quiz.js';
import { openTopic } from './subjects.js';
import { norm } from '../parsecards.js';
import { show, lines } from '../maths.js';
import { newDeck, knownSubject, addSubject, setBoard, MAX_NAME } from '../decks.js';
import { yearShown, showYearOf, ofYear, groupName, yearSwitch, yearWaits } from './years.js';
import { startMaker, renderMaker, initMaker } from './maker.js';
import { startMatch } from './match.js';
import { stat, plural, openPage, renderPage, leavePage, initPage } from './deckpage.js';

const n0 = n => n.toLocaleString('en-GB');
const where = c => `<span class="sw" style="--c:var(--${esc(c.k)})"></span>${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}`;
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const ICO = {type:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17zM14 8l3 3"/>', notes:'<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.5-2h4.8l1.5 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.4"/>', video:'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="m10.5 9.2 4.6 2.8-4.6 2.8z"/>'};
/* the ways to make a deck, as rows */
const WAYS = {type:['Type your own', 'One after another, or paste a list'], notes:['Use your notes', 'Paste them, or add a PDF or a photo'], video:['Use a YouTube video', 'Paste its link to get notes and cards']};
const ways = L => `<ul class="nw-ways">${L.map(w => `<li><button type="button" data-way="${w}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[w]}</svg><span><b>${WAYS[w][0]}</b><em>${WAYS[w][1]}</em></span>${CHEV}</button></li>`).join('')}</ul>`;

/* what you're looking at: the subject shown, the search, the deck or list open ('hard' your trickiest cards, 'mine' the
   ones you added to ready-made decks), whether the card maker is open, whether you're picking several decks and which,
   whether all your decks are listed, whether you've asked to see the ready-made ones (when you'd rather use your own), and which
   papers you've folded open or shut */
let find = '', sub = '', open = '', list = '', making = false, picking = false, all = false, shelf = false;
const pick = new Set(), folds = new Map();
/* the New deck screen: n, k: its name and subject · more: you're adding a subject, and what you've typed · known: one Swotbook has, waiting for its exam board */
let N = null;

/* the decks you used last, newest first (this device only) */
const RK = 'swotbook-decks';
const recent = () => { try { const r = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(r) ? r.filter(x => Array.isArray(x) && x.length && x.every(id => topicRef(id))) : []; } catch (e) { return []; } };
function remember(ids) {
  const key = ids.join(','), r = [ids, ...recent().filter(x => x.join(',') !== key)].slice(0, 12);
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

/* every word of the search is somewhere in the text */
const hit = (t, x) => { const n = norm(x); return t.every(w => n.includes(w)); };
const ready = sc => { const q = queueSize(sc); return q.due + q.nw; };

/* one deck: a ring for how much you've learned (a tick box while you pick several), its name, and one thing about it.
   k: its subject, for lists that hold more than one; sub: say which subject it is */
function deckRow(id, s, k, sub) {
  const on = pick.has(id), t = esc(topicLabel(id));
  const meta = s.choose && !s.n ? 'Choose your option' : !s.n ? 'No cards yet' : s.du ? `<b>${s.du} due</b>` : s.l === s.n ? 'Learned' : s.seen ? `${s.l} of ${s.n}` : plural(s.n, 'card');
  return `<li><button type="button" class="dkrow${on ? ' on' : ''}" data-deck="${esc(id)}"${k ? ` style="--c:var(--${esc(k)})"` : ''}${picking ? ` aria-pressed="${on}"${s.n ? '' : ' disabled'}` : ''}>
    <span class="${picking ? 'dk-tick' : 'dk-ring'}" style="--p:${s.n ? Math.round(s.l / s.n * 100) : 0}" aria-hidden="true"></span>
    <span class="dk-t">${t}${sub ? `<em>${esc(SUBJ[k].name)}</em>` : ''}</span><span class="dk-m">${meta}</span>${picking ? '' : CHEV}</button></li>`;
}

/* your own decks: the ones you used last first, then the newest. Six at first; all of them are listed by subject */
const SOME = 6;
function mineSorted() { const r = recent().flat(), at = id => { const i = r.indexOf(id); return i < 0 ? 99 : i; }; return [...ownDecks()].sort((a, b) => at(a.id) - at(b.id) || b.at - a.at); }
function renderMine() {
  const L = mineSorted(), k = d => topicRef(d.id).k;
  if (!L.length) { $('fcMine').innerHTML = `<h3>Your decks</h3><div class="panel nw-first"><p>Make a deck for anything you’re studying. The cards you write yourself are the ones you remember best.</p>${ways(['type', 'notes', 'video'])}</div>`; return; }
  const row = (d, s) => deckRow(d.id, stat(d.id), k(d), s), several = L.length + (SUBJ[sub]?.papers.length ? 2 : 0) > 1;
  const by = all && L.length > SOME ? [...KEYS, 'own'].map(x => [x, L.filter(d => k(d) === x)]).filter(x => x[1].length) : null;
  $('fcMine').innerHTML = `<div class="secthead"><h3>Your decks</h3>${several ? `<button type="button" class="ghost x" id="fcSeveral" aria-pressed="${picking}">${picking ? 'Done picking' : 'Pick several'}</button>` : ''}</div>
    <div class="fc-own">${by ? by.map(([x, ds]) => `<h4><span class="sw" style="--c:var(--${esc(x)})"></span>${esc(SUBJ[x].name)}</h4><ul class="dk-list">${ds.sort((a, b) => a.n.localeCompare(b.n)).map(d => row(d)).join('')}</ul>`).join('') : `<ul class="dk-list">${L.slice(0, SOME).map(d => row(d, true)).join('')}</ul>`}</div>
    ${L.length > SOME ? `<button type="button" class="ghost x" id="fcAll" aria-expanded="${all}">${all ? 'Show fewer' : `Show all ${L.length}`}</button>` : ''}`;
}

/* the ready-made decks for one subject, folded by paper. Maths goes by year: one at a time, folded into its parts */
function renderDecks() {
  const K = KEYS.filter(k => SUBJ[k].papers.length), off = S.prefs.ready === 'off'; $('fcReady').hidden = !K.length; if (!K.length) return;
  /* put away until you ask, if you said you'd start with your own */
  const shut = off && !shelf && !picking, b = $('fcShelf'); b.hidden = !off || picking; b.textContent = shut ? 'Show' : 'Hide'; b.setAttribute('aria-expanded', !shut); $('fcSubj').hidden = shut;
  if (shut) { $('fcDecks').innerHTML = `<p class="note fc-shut">One for every topic in ${esc(K.map(k => SUBJ[k].name).join(', ').replace(/, ([^,]+)$/, ' and $1'))}, if you ever want them.</p>`; return; }
  const k = sub, groups = ofYear(SUBJ[k].papers), cs = deckCards(groups.flatMap(p => p.ids)), l = cs.filter(learned).length, n = off ? 0 : ready(k);
  $('fcSubj').innerHTML = K.length > 1 ? K.map(x => `<button type="button" data-sub="${x}" aria-pressed="${x === k}">${esc(SUBJ[x].name)}</button>`).join('') : ''; centre($('fcSubj'));
  const papers = groups.map(p => ({p, rows:p.ids.map(id => [id, stat(id)])})).map(x => ({...x, du:x.rows.reduce((a, [, s]) => a + s.du, 0)}));
  /* to begin with, the paper with the most due is open (or the first) */
  const first = papers.reduce((a, x) => x.du > a.du ? x : a, papers[0]);
  $('fcDecks').innerHTML = `<div class="dk-sum"><p class="note">${esc(SUBJ[k].board)} · ${n0(l)} of ${n0(cs.length)}${groups[0].y ? ` Year ${yearShown()} cards` : ''} learned</p>
      <div class="row">${off ? '' : `<button type="button" class="ghost x" data-fs="${k}" ${n ? '' : 'disabled'}>${n ? `Study ${esc(SUBJ[k].name)} · ${n}` : 'Caught up'}</button>`}${ownDecks().length ? '' : `<button type="button" class="ghost x" id="fcSeveral" aria-pressed="${picking}">${picking ? 'Done picking' : 'Pick several'}</button>`}</div></div>
    ${yearSwitch(k)}${yearWaits(k)}
    ${papers.map(({p, rows, du}) => {
      const key = k + '|' + p.p, on = folds.has(key) ? folds.get(key) : p.p === first.p.p;
      return `<details class="dk-p" data-fold="${esc(key)}" ${on ? 'open' : ''}><summary><span>${esc(groupName(p))}</span><em>${du ? `<b>${du} due</b>` : plural(rows.length, 'deck')}</em></summary>
        <ul class="dk-list">${rows.map(([id, s]) => deckRow(id, s)).join('')}</ul></details>`;
    }).join('')}
    <label class="lchk fc-join"><input type="checkbox" id="fcJoin" ${off ? '' : 'checked'}><span>Add new cards from these to my daily review</span></label>`;
}

/* the bar that appears while you pick several decks */
function renderPick() {
  [...pick].forEach(id => { if (!topicRef(id)) pick.delete(id); });
  const bar = $('fcPick'); bar.hidden = !picking || !!find.trim();
  if (bar.hidden) return;
  const ids = [...pick], sc = 'd:' + ids.join(','), n = ids.length ? ready(sc) : 0;
  bar.innerHTML = !ids.length ? '<p>Tap the decks you want to study together.</p><div class="row"><button type="button" class="ghost" id="pkStop">Cancel</button></div>' : `<p><b>${plural(ids.length, 'deck')}</b> · ${plural(deckCards(ids).length, 'card')}</p>
    <div class="row"><button type="button" id="pkGo">${n ? `Study · ${n}` : 'Practise all'}</button>${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="pkQuiz">Quiz</button>' : ''}</div>`;
}

export function renderCards() {
  if (!KEYS.length || $('p-cards').hidden) return;
  if (open && !topicRef(open)) { leavePage(); open = ''; }
  setOver([list && closeDeck, open && closeDeck, N && closeNew, making && closeMaker].filter(Boolean));   // Back closes these, top one first
  $('fcHome').hidden = !!(open || list || making || N); $('fcDeck').hidden = !open || making; $('fcList').hidden = !list || !!open || making; $('fcNew').hidden = !N || making; $('fcMake').hidden = !making;
  if (making) return renderMaker();
  if (N) return renderNew();
  if (open) return renderPage();
  if (list) return renderList();
  const K = KEYS.filter(k => SUBJ[k].papers.length);
  if (!K.includes(sub)) { const r = recent().map(x => topicRef(x[0]).k).find(k => K.includes(k)); sub = r || K.map(k => [k, queueSize(k).due]).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; }
  const q = queueSize('mix'), n = q.due + q.nw, any = allCards().length, last = recent().find(x => deckCards(x).length), ln = last ? ready('d:' + last.join(',')) : 0;
  $('fcTop').innerHTML = !any ? '' : `<p class="fc-n"><b>${n ? plural(n, 'card') + ' to study' : 'All caught up'}</b><span>${n ? `${[q.due && `${q.due} due`, q.nw && `${q.nw} new`].filter(Boolean).join(', ')} · about ${cardMins(q.due, q.nw)} min` : 'Nothing left for today. Open a deck to practise anyway.'}</span></p>
    <div class="row">${n ? `<button type="button" id="fcGo">${n > 10 ? 'Study all' : 'Study'}</button>` : ''}${n > 10 ? '<button type="button" class="ghost" id="fcTen">Quick 10</button>' : ''}${quizCards('mix') >= 4 ? '<button type="button" class="ghost" id="fcQuiz">Quiz</button>' : ''}</div>
    ${last ? `<button type="button" class="fc-last" data-again="${esc(last.join(','))}"><span class="sw" style="--c:var(--${esc(topicRef(last[0]).k)})"></span><span>Carry on with <b>${esc(topicLabel(last[0]))}${last.length > 1 ? ` and ${last.length - 1} more` : ''}</b></span><em>${ln || ''}</em>${CHEV}</button>` : ''}`;
  $('p-cards').style.setProperty('--c', `var(--${sub || KEYS[0]})`);
  const h = hardest().length, mine = added().length;
  $('fcMore').innerHTML = [['hard', 'Trickiest cards', h], ['mine', 'Cards you added to these decks', mine]].filter(x => x[2]).map(([v, t, m]) => `<li><button type="button" class="dkrow" data-list="${v}"><span class="dk-t">${t}</span><span class="dk-m">${m}</span>${CHEV}</button></li>`).join(''); $('fcMore').hidden = !h && !mine;
  renderMine(); renderDecks(); renderPick(); renderFind();
}
/* the cards you've put in ready-made decks */
const added = () => S.my.filter(c => { const r = topicRef(c.topic); return r && !r.own; });

/* searching: only what matches, from every subject */
function renderFind() {
  const t = norm(find).split(' ').filter(Boolean), on = !!t.length;
  $('fcTop').hidden = on || !$('fcTop').firstChild; $('fcBrowse').hidden = on; $('fcRes').hidden = !on;
  if (!on) { $('fcRes').innerHTML = ''; return; }
  const hits = allCards().filter(c => hit(t, c.q + ' ' + c.a)), was = picking, inDeck = {}; picking = false;
  for (const c of hits) inDeck[c.topic] = (inDeck[c.topic] || 0) + 1;
  /* decks with those words in their name, then the ones with the most cards about it, yours before ready-made ones */
  const named = id => hit(t, topicLabel(id)), own = id => !!topicRef(id).own, most = Object.values(inDeck).sort((a, b) => b - a)[2] || 1;
  const decks = [...KEYS, 'own'].flatMap(k => topicGroups(k).flatMap(p => p.ids.map(id => [id, k]))).filter(([id]) => named(id) || inDeck[id] >= most)
    .sort(([a], [b]) => named(b) - named(a) || own(b) - own(a) || (inDeck[b] || 0) - (inDeck[a] || 0));
  $('fcRes').innerHTML = `<p class="sr" role="status">${plural(decks.length, 'deck')} and ${plural(hits.length, 'card')} found</p>
    ${decks.length ? `<h3>Decks</h3><ul class="dk-list">${decks.slice(0, 8).map(([id, k]) => deckRow(id, stat(id), k, own(id))).join('')}</ul>` : ''}
    ${hits.length ? `<h3>Cards</h3>${cardList(hits.slice(0, 20))}${hits.length > 20 ? `<p class="note">Showing 20 of ${n0(hits.length)}. Add a word to narrow it down.</p>` : ''}` : ''}
    ${decks.length || hits.length ? '' : `<p class="note">Nothing matches that. Try fewer words, or <button type="button" class="ghost x" id="fcMakeIt">make a deck called “${esc(find.trim().slice(0, MAX_NAME))}”</button></p>`}`;
  picking = was;
}
/* cards as rows that open their deck */
const cardList = (cs, foot = where) => `<ul class="fc-list">${cs.map(c => `<li><button type="button" data-deck="${esc(c.topic)}"><b>${show(c.q, c.k)}</b><span>${lines(short(c), c.k)}</span><em>${foot(c)}</em></button></li>`).join('')}</ul>`;

/* your trickiest cards, or the ones you added to ready-made decks */
function renderList() {
  const hard = list === 'hard', cs = hard ? hardest() : added().map(c => ({...c, id:'c:' + c.id, k:topicRef(c.topic).k})), l = c => S.srs[c.id].l;
  if (!cs.length) { list = ''; return renderCards(); }
  $('fcList').innerHTML = `<button type="button" class="ghost x dk-back" id="liBack"><span aria-hidden="true">←</span> Flashcards</button>
    <div class="secthead"><h2 id="liTitle" tabindex="-1">${hard ? 'Trickiest cards' : 'Cards you added'}</h2>${hard ? `<button type="button" id="fcHardGo">${cs.length > 20 ? 'Study the top 20' : `Study ${cs.length === 1 ? 'it' : `all ${cs.length}`}`}</button>` : ''}</div>
    <p class="note">${hard ? 'The cards you’ve forgotten most.' : 'Cards you’ve added to the ready-made decks. Open one to change it.'}</p>
    ${cardList(cs.slice(0, 40), hard ? c => `${where(c)} · forgotten ${l(c) === 1 ? 'once' : l(c) === 2 ? 'twice' : l(c) + ' times'}` : where)}`;
}

/* ---------- a new deck ---------- */
/* A level subjects there's no ready-made course for, offered as you type */
export const OTHERS = ['Accounting', 'Art and Design', 'Business', 'Classical Civilisation', 'Computer Science', 'Dance', 'Design and Technology', 'Drama and Theatre', 'Economics', 'English Language', 'English Language and Literature', 'English Literature', 'Environmental Science', 'Film Studies', 'Food Science', 'French', 'Further Maths', 'Geology', 'German', 'Health and Social Care', 'History', 'Italian', 'Latin', 'Law', 'Media Studies', 'Music', 'Philosophy', 'Physical Education', 'Politics', 'Religious Studies', 'Sociology', 'Spanish'];
const short1 = l => l.replace(/ \(.*\)$/, '');
function renderNew(force) {
  if (!SUBJ[N.k]) N.k = KEYS[0];
  if (!$('nwForm')) $('fcNew').innerHTML = `<button type="button" class="ghost x dk-back" id="nwBack"><span aria-hidden="true">←</span> Flashcards</button>
    <form class="panel nw" id="nwForm" autocomplete="off"><h2 id="nwTitle" tabindex="-1">New deck</h2>
      <label>Name<input id="nwN" required maxlength="${MAX_NAME}" value="${esc(N.n)}" placeholder="e.g. Cell membranes"></label>
      <div id="nwSubj"></div><div class="row"><button type="submit" id="nwGo">Create deck</button></div></form>
    <h3 class="nw-or">Or make one from</h3>${ways(['notes', 'video'])}`;
  draw('nwSubj', `<span class="nw-l" id="nwL">Subject</span><div class="nw-pills" role="group" aria-labelledby="nwL">${KEYS.map(k => `<button type="button" data-nk="${esc(k)}" aria-pressed="${!N.more && k === N.k}" style="--c:var(--${esc(k)})"><span class="sw"></span>${esc(SUBJ[k].name)}</button>`).join('')}<button type="button" id="nwMore" aria-pressed="${N.more}">Another subject</button></div>
    ${N.more ? N.known ? `<p class="note">Swotbook has ready-made ${esc(CATALOGUE[N.known].name)} decks and questions too. Which exam board are you with?</p><div class="nw-pills">${Object.entries(CATALOGUE[N.known].boards).map(([b, B]) => `<button type="button" data-nb="${b}">${esc(short1(B.label))}</button>`).join('')}<button type="button" data-nb="">I just want my own decks</button></div>`
      : `<div class="nw-add"><input id="nwS" list="nwList" maxlength="40" value="${esc(N.typed)}" aria-label="The subject’s name" placeholder="e.g. History"><datalist id="nwList">${OTHERS.map(o => `<option value="${o}">`).join('')}</datalist><button type="button" class="ghost" id="nwAdd">Add subject</button></div>` : ''}`, force);
}
function openNew(o = {}) {
  const last = S.decks.reduce((a, d) => !a || d.at > a.at ? d : a, null)?.k;   // most people make a few decks for one subject in a row
  N = {n:'', k:[last, sub, KEYS[0]].find(k => KEYS.includes(k)), more:false, typed:'', known:'', ...o};
  $('fcNew').innerHTML = ''; renderCards(); scrollTo({top:0, behavior:'instant'}); $('nwN').focus({preventScroll:true});
}
function closeNew() { N = null; $('fcNew').innerHTML = ''; renderCards(); scrollTo({top:0, behavior:'instant'}); }
/* adds the subject you typed, or asks for its exam board if it's one there's a ready-made course for */
async function subjectIn(name, board) {
  if (board) { await setBoard(N.known, board); N.k = N.known; }
  else {
    const known = board == null && knownSubject(name);
    if (known && !KEYS.includes(known)) { N.known = known; N.typed = name; renderNew(true); $('nwSubj').querySelector('[data-nb]').focus(); return; }
    N.k = await addSubject(name, board === '');
  }
  Object.assign(N, {more:false, typed:'', known:''}); renderNew(true); (N.n.trim() ? $('nwGo') : $('nwN')).focus();
}
async function create() {
  if (N.more && N.typed.trim()) { await subjectIn(N.typed.trim()); if (N.more) return; }
  const id = newDeck({n:N.n, k:N.k}); N = null; $('fcNew').innerHTML = ''; remember([id]); refresh(); openDeck(id); $('dkQ')?.focus({preventScroll:true});
}
/* the maker, over whatever you were on, with what the New deck screen has filled in */
function openMaker(o) {
  if (!o.to && N?.n.trim()) o = {...o, n:N.n.trim(), k:N.k};
  making = true; startMaker(o); $('fcMake').innerHTML = ''; renderCards();
  scrollTo({top:0, behavior:'instant'}); (o.mode === 'video' ? $('mkLink') : $('mkTitle'))?.focus({preventScroll:true});
}
function closeMaker() { making = false; renderCards(); scrollTo({top:0, behavior:'instant'}); }

/* ---------- opening and closing ---------- */
export function openDeck(id, o) {
  if (!topicRef(id)) return;
  open = id; openPage(id, o); renderCards(); scrollTo({top:0, behavior:'instant'}); $('dkTitle')?.focus({preventScroll:true});
}
function closeDeck() {
  const was = open; if (was) leavePage(); open = '';
  if (list && was) return renderCards();   // back to the list you came from
  list = ''; const r = was && topicRef(was); if (r && SUBJ[r.k].papers.length && !r.own) { sub = r.k; showYearOf(was); } renderCards();
  const at = () => document.querySelector(`#fcBrowse [data-deck="${CSS.escape(was)}"]`);
  if (was && !find) { const f = at()?.closest('details'); if (f) f.open = true; }
  scrollTo({top:0, behavior:'instant'});
  if (was) requestAnimationFrame(() => { const b = at(); if (b) { b.scrollIntoView({block:'center'}); b.focus({preventScroll:true}); } });
}
/* back to the front of the tab, whatever was open on it */
function home() { if (open) leavePage(); open = list = ''; N = null; making = false; picking = false; pick.clear(); $('fcNew').innerHTML = ''; }
/* from search, Today and the other tabs. what: 'new', 'notes', 'video', or a deck's id · o: a new deck's subject (k), or how to open the deck */
export function openCards(what, o) {
  home(); go('cards');
  if (what === 'new') openNew(o); else if (what === 'notes' || what === 'video') openMaker({mode:what}); else if (what) openDeck(what, o);
}

/* to a subject's ready-made decks */
export function openReady(k) { sub = k; shelf = true; openCards(); $('fcReady').scrollIntoView({block:'start', behavior:'instant'}); }

export function initCards() {
  onEnter('cards', renderCards);
  initMaker({back:closeMaker, done:(id, n) => { making = false; N = null; $('fcNew').innerHTML = ''; if (open && open !== id) leavePage(); remember([id]); openDeck(id, n ? {} : {tab:'notes'}); }});
  initPage({back:closeDeck, study:step, quiz:id => study([id], true), match:id => { startMatch('d:' + id, 'cards'); remember([id]); }, all:id => { startSession('a:' + id, 'cards'); remember([id]); },
    topic:id => { openTopic(id); go('subjects'); }, make:(id, o) => openMaker({to:id, ...o}), video:id => openMaker({to:id, mode:'video'}), gone:() => { open = ''; renderCards(); scrollTo({top:0, behavior:'instant'}); }});
  $('p-cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.closest('#fcDeck,#fcMake')) return;
    if (b.id === 'fcGo') startSession('mix', 'cards');
    else if (b.id === 'fcTen') startSession('mix', 'cards', 10);
    else if (b.id === 'fcQuiz') startQuiz('mix', 'cards');
    else if (b.id === 'fcSeveral') { picking = !picking; if (!picking) pick.clear(); renderMine(); renderDecks(); renderPick(); $('fcSeveral').focus({preventScroll:true}); }
    else if (b.id === 'pkStop') { picking = false; pick.clear(); renderMine(); renderDecks(); renderPick(); }
    else if (b.id === 'fcShelf') { shelf = !shelf; renderDecks(); }
    else if (b.id === 'fcAll') { all = !all; renderMine(); $('fcAll').focus({preventScroll:true}); }
    else if (b.dataset.list) { list = b.dataset.list; renderCards(); scrollTo({top:0, behavior:'instant'}); $('liTitle')?.focus({preventScroll:true}); }
    else if (b.id === 'liBack') closeDeck();
    else if (b.id === 'fcHardGo') startSession('hard', 'cards');
    else if (b.id === 'fcMake1') openNew();
    else if (b.id === 'fcMakeIt') { const n = find.trim(); find = $('fcFind').value = ''; openNew({n}); }
    else if (b.dataset.way) { if (b.dataset.way === 'type') openNew(); else openMaker({mode:b.dataset.way}); }
    else if (b.dataset.fs) startSession(b.dataset.fs, 'cards');
    else if (b.dataset.sub) { sub = b.dataset.sub; renderCards(); $('fcSubj').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (b.dataset.deck && picking && b.closest('#fcBrowse')) {
      const id = b.dataset.deck, on = !pick.has(id); if (on) pick.add(id); else pick.delete(id);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); renderPick();
    }
    else if (b.dataset.deck) openDeck(b.dataset.deck);
    else if (b.dataset.again) { const ids = b.dataset.again.split(','); if (ids.length > 1) study(ids); else step(ids[0], 0); }
    else if (b.id === 'pkGo') study([...pick]);
    else if (b.id === 'pkQuiz') study([...pick], true);
    else if (b.id === 'nwBack') closeNew();
    else if (b.dataset.nk) { Object.assign(N, {k:b.dataset.nk, more:false, typed:'', known:''}); renderNew(true); $('nwSubj').querySelector('[aria-pressed=true]').focus(); }
    else if (b.id === 'nwMore') { N.more = !N.more; N.known = ''; renderNew(true); $('nwS')?.focus(); }
    else if (b.id === 'nwAdd') { if (N.typed.trim()) subjectIn(N.typed.trim()); else $('nwS').focus(); }
    else if (b.dataset.nb != null) subjectIn(N.typed, b.dataset.nb);
  });
  $('p-cards').addEventListener('submit', e => { if (e.target.id !== 'nwForm') return; e.preventDefault(); if (N?.n.trim()) create(); });
  $('p-cards').addEventListener('input', e => { if (N && e.target.id === 'nwN') N.n = e.target.value; else if (N && e.target.id === 'nwS') N.typed = e.target.value; });
  $('p-cards').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'nwS') { e.preventDefault(); if (N.typed.trim()) subjectIn(N.typed.trim()); } });
  $('p-cards').addEventListener('change', e => { if (e.target.id === 'fcJoin') { if (e.target.checked) delete S.prefs.ready; else S.prefs.ready = 'off'; putPrefs(); refresh(); $('fcJoin')?.focus({preventScroll:true}); } });
  /* tapping Flashcards in the menu while a deck is open goes back to all your decks */
  document.addEventListener('click', e => { if (e.target.closest('.navrow [data-go=cards]') && !$('p-cards').hidden) home(); }, true);
  /* remember which papers you folded open or shut, so a redraw leaves them alone */
  $('p-cards').addEventListener('toggle', e => { const f = e.target.dataset?.fold; if (f) folds.set(f, e.target.open); }, true);
  let tm = 0;
  $('fcFind').addEventListener('input', e => { if (!find) scrollTo({top:0, behavior:'instant'}); find = e.target.value; clearTimeout(tm); tm = setTimeout(() => { renderFind(); renderPick(); }, 150); });
}
