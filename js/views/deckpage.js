/* One deck's page, on the Flashcards tab: how much of it you've learned, the ways to study it, and every card in it.
   Add cards opens a small form for writing them one after another: Enter goes from the question to the answer, then
   to the next card. A list pasted into it is offered as cards. Cards you made (in your own decks, or added to a
   ready-made one) are changed where they are. A deck you made can also be renamed, moved to another subject, sent to a
   friend or deleted, and it keeps notes on a second tab. */
import { $, esc, T0, emit, draw, fit } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { deck, isDue, isNew, learned, short } from '../srs.js';
import { deckSteps } from './study.js';
import { quizCards } from './quiz.js';
import { canMatch } from './match.js';
import { saveDeck, deleteDeck, deckById, addCards, saveCard, deleteCard, MAX_NAME, MAX_NOTES } from '../decks.js';
import { parseCards, same, MAX_Q, MAX_A } from '../parsecards.js';
import { deckLink, deckText, phone, copy, send } from '../share.js';
import { notesHtml, untimed } from '../notes.js';
import { videoBox } from './video.js';
import { suggestAnswer, aiMsg } from '../ai.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';
import { show, lines } from '../maths.js';

const n0 = n => n.toLocaleString('en-GB');
export const plural = (n, w) => `${n0(n)} ${w}${n === 1 ? '' : 's'}`;
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1-4L16.2 4.8a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L8.5 18.5zM14.5 6.5l3 3"/></svg>';

/* one deck's numbers */
export function stat(id) {
  const d = deck(id), cs = d.cards, l = cs.filter(learned).length, du = cs.filter(isDue).length, nw = cs.filter(isNew).length;
  return {d, cs, n:cs.length, l, du, nw, seen:cs.length - nw, choose:!!d.choices && !d.variant};
}

/* P: the deck shown. tab: 'cards' or 'notes' · cover: answers hidden · write: the form for new cards is open · just: cards you've
   added since you opened it, newest first, kept at the top so you see each one land · ed: the card you're changing · all: every card in a long ready-made deck is listed ·
   head: you're changing the deck's name or subject · share: how to send it is showing, and the link, once it's ready · nt: you're changing its notes · sure: Delete has been tapped once */
let P = null, X = {}, sug = null;
export function openPage(id, o = {}) {
  P = {id, tab:'cards', cover:false, write:!deck(id).cards.length && !stat(id).choose, just:[], ed:'', all:false, head:false, share:null, nt:false, sure:false, ...o};
  $('fcDeck').innerHTML = ''; renderPage();
}

export function renderPage(force) {
  if (!P || !topicRef(P.id)) return;
  if (!$('dkHead')) $('fcDeck').innerHTML = ['dkHead', 'dkTabs', 'dkBar', 'dkWrite', 'dkVideo', 'dkBody', 'dkFoot'].map(id => `<div id="${id}"></div>`).join('');
  const s = stat(P.id), own = s.d.r.own, k = s.d.r.k, notes = own && P.tab === 'notes';
  $('p-cards').style.setProperty('--c', `var(--${k})`);
  draw('dkHead', P.head && own ? editHead(own, s) : head(s, k, own), force);
  draw('dkTabs', own ? `<div class="seg dk-tabs" role="group" aria-label="Show">${[['cards', 'Cards'], ['notes', 'Notes']].map(([v, l]) => `<button type="button" data-tab="${v}" aria-pressed="${P.tab === v}">${l}</button>`).join('')}</div>` : '');
  draw('dkBar', notes || s.choose && !s.n ? '' : `<div class="secthead dk-ch"><h3>${s.n ? plural(s.n, 'card') : 'No cards yet'}</h3><div class="row">${s.n ? `<button type="button" class="ghost x" id="dkCover" aria-pressed="${P.cover}">${P.cover ? 'Show answers' : 'Hide answers'}</button>` : ''}${P.write ? '' : '<button type="button" class="x" id="dkAdd">Add cards</button>'}</div></div>`);
  draw('dkWrite', P.write ? FORM() : ''); $('dkWrite').hidden = notes || !P.write;   // hidden, not taken away, so a half-written card is still there when you come back
  draw('dkVideo', notes && own.v ? videoBox(own.v) : '');   // on its own, so a playing video is left alone while you write
  draw('dkBody', notes ? notesTab(own) : list(s, own), force);
  draw('dkFoot', notes ? '' : foot(s, own));
  fitAll();
}

/* ---------- the top: its name, how much you know, and what to do with it ---------- */
function head(s, k, own) {
  const {d} = s, t = esc(topicLabel(P.id)), sc = 'd:' + P.id, on = s.seen - s.l;
  return `<button type="button" class="ghost x dk-back" id="dkBack"><span aria-hidden="true">←</span> ${own ? 'Flashcards' : esc(SUBJ[k].name)}</button>
    <div class="panel dk-head">
      <div class="dk-name"><h2 id="dkTitle" tabindex="-1">${t}</h2>${own ? `<span class="dk-acts">${s.n ? `<button type="button" class="ghost x" id="dkShare" aria-expanded="${!!P.share}">Share</button>` : ''}<button type="button" class="ghost x" id="dkEdit">Edit</button></span>` : ''}</div>
      ${own || d.r.y ? `<p class="dk-sub"><span class="sw"></span>${esc(own ? SUBJ[k].name : d.r.paper)}</p>` : ''}
      ${d.choices ? `<div class="opt">Your option<select data-dchoice="${esc(k + '-' + d.r.t)}" aria-label="Your option for ${t}">${d.variant ? '' : '<option value="">Choose…</option>'}${d.choices.map(o => `<option ${o === d.variant ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>` : ''}
      ${s.n ? `<p class="fc-st">${n0(s.l)} of ${n0(s.n)} learned${on ? ` · ${on} on the way` : ''}</p>
      <div class="fc-bar" role="img" aria-label="${s.l} of ${s.n} learned, ${on} on the way"><i style="width:${s.l / s.n * 100}%"></i><i class="on" style="width:${on / s.n * 100}%"></i></div>
      <div class="row">${deckSteps(P.id, 'cards').map(([l], i) => `<button type="button" id="${i ? 'dkNew' : 'dkGo'}" data-step="${i}"${i ? ' class="ghost"' : ''}>${esc(l)}</button>`).join('')}${quizCards(sc) >= 4 ? '<button type="button" class="ghost" id="dkQuiz">Quiz</button>' : ''}${canMatch(sc) ? '<button type="button" class="ghost" id="dkMatch">Match</button>' : ''}</div>`
      : `<p class="fc-st">${s.choose ? 'Choose your option to see its cards.' : own ? 'Add a few cards, then learn them, quiz yourself and play Match.' : 'No ready-made cards here yet. Add your own.'}</p>`}
      ${P.share && s.n ? shareBox(s) : ''}
    </div>`;
}
/* sending it to a friend: a link they open, or the cards as text. The copy inside Claude is private, so it has no link to give */
const shareBox = s => window.claude ? `<div class="dk-share"><p>Copy the cards and send them to a friend, who can paste them into a new deck in Swotbook or Quizlet. Your scores and notes aren’t included.</p>
        <div class="row"><button type="button" id="dkTxt">Copy the cards</button></div><p class="note" id="dkSaid" role="status"></p></div>`
  : `<div class="dk-share"><p>Send a friend this deck’s link and they get their own copy of ${s.n === 1 ? 'the card' : `all ${plural(s.n, 'card')}`}. Your scores and notes aren’t included.</p>
        <div class="row"><button type="button" id="dkLnk" ${P.share.link ? '' : 'disabled'}>${phone() ? 'Send the link' : 'Copy the link'}</button><button type="button" class="ghost" id="dkTxt">Copy as text</button></div>
        <p class="note" id="dkSaid" role="status">It’s a long link, because the cards travel inside it.</p></div>`;
async function share() {
  if (P.share) { P.share = null; renderPage(true); $('dkShare').focus({preventScroll:true}); return; }
  const me = P, id = P.id; P.share = {}; renderPage(true); $('dkShare').focus({preventScroll:true});
  if (window.claude) return;
  const link = await deckLink(id).catch(() => ''); if (P === me && P.share) { P.share.link = link; const b = $('dkLnk'); if (b) b.disabled = !link; }
}
function sendDeck() {
  const link = P.share?.link, t = topicLabel(P.id); if (link) send({title:t, text:`${t}: ${plural(deck(P.id).cards.length, 'flashcard')} on Swotbook`, url:link}, $('dkSaid'), 'Copied. Paste it in a message to your friend.', link);
}
const subjOpts = k => (KEYS.includes(k) ? KEYS : [k, ...KEYS]).map(x => `<option value="${esc(x)}" ${x === k ? 'selected' : ''}>${esc(SUBJ[x]?.name || 'Other')}</option>`).join('');
const editHead = (own, s) => `<button type="button" class="ghost x dk-back" id="dkBack"><span aria-hidden="true">←</span> Flashcards</button>
    <form class="panel dk-head dk-edit" id="dkEd" autocomplete="off">
      <label>Name<input id="dkN" required maxlength="${MAX_NAME}" value="${esc(own.n)}"></label>
      <label>Subject<select id="dkK">${subjOpts(s.d.r.k)}</select></label>
      <div class="row"><button type="submit">Save</button><button type="button" class="ghost" id="dkEdX">Cancel</button><button type="button" class="ghost dk-del" id="dkDel">${P.sure ? `Delete it and its ${plural(s.n, 'card')}?` : 'Delete deck'}</button></div>
    </form>`;

/* ---------- writing cards ---------- */
const HINT = 'Enter takes you to the answer, then to the next card.';
const FORM = () => `<form class="panel dk-new" id="dkForm" autocomplete="off">
    <label>Question<textarea id="dkQ" rows="1" maxlength="${MAX_Q}" enterkeyhint="next" placeholder="e.g. What does a buffer do?"></textarea></label>
    <label>Answer<textarea id="dkA" rows="1" maxlength="${MAX_A}" enterkeyhint="next" placeholder="Short answers stick best"></textarea></label>
    <div class="row"><button type="submit" id="dkPut">Add card</button><button type="button" class="ghost ai-only" id="dkSug">Suggest an answer</button><button type="button" class="ghost" id="dkShut">Close</button></div>
    <p class="note" id="dkMsg" role="status">${HINT}</p>
    <div class="dk-ways"><span>Or make a set from</span><button type="button" class="ghost x" id="dkMake">Notes, a PDF or a photo</button><button type="button" class="ghost x" id="dkVid">A YouTube video</button></div>
  </form>`;
const say = html => { const m = $('dkMsg'); if (m) m.innerHTML = html || HINT; };
function put() {
  const q = $('dkQ'), a = $('dkA'), Q = q.value.trim(), A = a.value.trim();
  if (!Q) { say('Write the question first.'); q.focus(); return; }
  if (!A) { a.focus(); return; }
  if (deck(P.id).cards.some(c => same((c.src || c).q) === same(Q) && same((c.src || c).a) === same(A))) { say('That card’s already in this deck.'); q.select(); return; }
  sug?.abort(); const [c] = addCards(P.id, [{q:Q, a:A}]); if (!c) return;
  P.just.unshift(c.id); q.value = a.value = ''; fit(q); fit(a); q.focus({preventScroll:true}); sfx('tick'); refresh();
  const n = deck(P.id).cards.length; say(`Added. ${plural(n, 'card')} in this deck.`); emit('card-made', {add:1});
}
/* a list pasted as the question: a pair fills in both boxes, several are offered as cards, and a page of notes goes to the maker */
let pasted = null;
function paste(e) {
  const t = e.clipboardData?.getData('text/plain') || ''; if (!/[\n\t]/.test(t.trim())) return;
  const {cards} = parseCards(t);
  if (cards.length === 1 && t.trim().split(/\n+/).length <= 2 && !$('dkQ').value.trim()) { e.preventDefault(); $('dkQ').value = cards[0].q; $('dkA').value = cards[0].a; fit($('dkQ')); fit($('dkA')); $('dkA').focus(); return; }
  if (cards.length < 2 && t.length < 300) return;
  e.preventDefault(); pasted = {t, cards};
  say(cards.length > 1 ? `<b>That looks like ${plural(cards.length, 'card')}.</b> <button type="button" class="x" id="dkAll2">Add them all</button> <button type="button" class="ghost x" id="dkLook">Check them first</button>`
    : '<b>That looks like a page of notes.</b> <button type="button" class="x" id="dkLook">Make cards from it</button>');
}
async function suggest() {
  const q = $('dkQ').value.trim(), a = $('dkA'), b = $('dkSug'), r = topicRef(P.id);
  if (sug) { sug.abort(); return; }
  if (!q) { say('Write the question first.'); $('dkQ').focus(); return; }
  const ctl = sug = new AbortController(), here = () => a.isConnected && $('dkQ').value.trim() === q;
  b.textContent = 'Stop'; say('Claude is thinking…');
  try { await suggestAnswer({subject:r.k === 'own' ? '' : SUBJ[r.k].name, deck:topicLabel(P.id), q, signal:ctl.signal, onText:t => { if (here()) { a.value = t; fit(a); } }}); if (here()) { say('Check it, change anything you like, then add the card.'); a.focus(); } }
  catch (e) { say(esc(aiMsg(e))); }
  finally { sug = null; if (b.isConnected) b.textContent = 'Suggest an answer'; }
}

/* ---------- the cards ---------- */
const TAG = {new:'New', due:'Due now', learning:'Learning', learned:'Learned'};
const state = c => { const x = S.srs[c.id]; return !x ? 'new' : learned(c) ? 'learned' : x.d <= T0() ? 'due' : 'learning'; };
/* a ready-made deck can be long, so it starts with your own cards in it and the first dozen. The rest are a tap away */
const FEW = 12;
function list(s, own) {
  if (!s.n) return '';
  const just = P.just.map(id => s.cs.find(c => c.mine === id)).filter(Boolean), rest = s.cs.filter(c => !just.includes(c)), mine = own ? [] : rest.filter(c => c.mine), L = [...just, ...mine, ...rest.filter(c => !mine.includes(c))];
  const cut = own || P.all || s.n < FEW * 1.5 ? L.length : Math.min(L.length, just.length + mine.length + FEW);
  return `<ol class="dk-cards">${L.slice(0, cut).map((c, i) => {
    const st = state(c), mark = c.mine && !own ? ' <em>· yours</em>' : '', q = `<i class="st-${st}" title="${TAG[st]}"></i><b>${show(c.q, c.k)}<span class="sr"> (${TAG[st]})</span></b>`;
    if (c.mine && c.mine === P.ed) return `<li class="ed"><textarea id="edQ" rows="1" maxlength="${MAX_Q}" aria-label="Question">${esc(c.src.q)}</textarea><textarea id="edA" rows="1" maxlength="${MAX_A}" aria-label="Answer">${esc(c.src.a)}</textarea><div class="row"><button type="button" class="x" id="edOk">Done</button><button type="button" class="ghost x" id="edDel">Delete</button></div></li>`;
    if (P.cover) return `<li><details><summary>${q}</summary><span>${lines(short(c), c.k)}${mark}</span></details></li>`;
    return `<li${c.mine ? ` class="own${i === 0 && just.length && c.mine === P.just[0] ? ' in' : ''}" data-own="${esc(c.mine)}"` : ''}>${q}<span>${lines(short(c), c.k)}${mark}</span>${c.mine ? `<button type="button" class="dk-pen" data-edit="${esc(c.mine)}" aria-label="Change this card: ${esc(c.q)}">${PEN}</button>` : ''}</li>`;
  }).join('')}</ol>
  ${cut < L.length ? `<div class="row dk-more"><button type="button" class="ghost" id="dkMore" data-n="${cut}">Show all ${L.length} cards</button></div>` : ''}
  <p class="dk-key" aria-hidden="true">${['new', 'learning', 'due', 'learned'].filter(x => s.cs.some(c => state(c) === x)).map(x => `<span><i class="st-${x}"></i>${TAG[x]}</span>`).join('')}</p>`;
}
function edit(id) { if (P.ed) keepEdit(); P.ed = id; renderPage(true); const a = $('edA'); fit($('edQ')); fit(a); a.focus({preventScroll:true}); a.setSelectionRange(a.value.length, a.value.length); $('fcDeck').querySelector('li.ed')?.scrollIntoView({block:'nearest'}); }
/* changes save when you finish with a card, however you leave it. One left empty stays as it was */
function keepEdit() {
  const id = P?.ed, q = $('edQ'), a = $('edA'); if (!id) return; P.ed = '';
  const c = S.my.find(x => x.id === id); if (c && q && a && q.value.trim() && a.value.trim() && (q.value.trim() !== c.q || a.value.trim() !== c.a)) saveCard(id, {q:q.value, a:a.value});
}
function endEdit(save = true) { const id = P.ed; if (save) keepEdit(); else P.ed = ''; renderPage(true); refresh(); $('fcDeck').querySelector(`[data-edit="${id}"]`)?.focus({preventScroll:true}); }
function foot(s, own) {
  const n = s.du + s.nw, L = [s.n && n && n < s.n ? `<button type="button" class="ghost x" id="dkAll">Practise all ${s.n}</button>` : '', own ? '' : '<button type="button" class="ghost x" id="dkTopic">Open the topic</button>'].filter(Boolean);
  return L.length ? `<div class="row dk-foot">${L.join('')}</div>` : '';
}

/* ---------- its notes ---------- */
const NOTES_PH = 'Write or paste your notes.\n# A line like this is a heading\n- and this is a bullet point';
function notesTab(d) {
  if (P.nt) return `<div class="panel dk-notes"><textarea id="ntText" rows="14" maxlength="${MAX_NOTES}" aria-label="Notes for ${esc(d.n)}" placeholder="${esc(NOTES_PH)}">${esc(d.notes || '')}</textarea><div class="row"><button type="button" id="ntDone">Done</button><span class="note">Saves as you type.</span></div></div>`;
  if (!d.notes) return `<div class="panel dk-notes none"><p>Keep your notes next to the cards you make from them.</p><div class="row"><button type="button" id="ntEdit">Write or paste notes</button>${d.v ? '' : '<button type="button" class="ghost" id="ntVid">Make them from a YouTube video</button>'}</div></div>`;
  return `<div class="panel dk-notes">${d.v?.web ? '<p class="note">Written by Claude from what it found about this video, not from watching it.</p>' : ''}<div class="nt">${notesHtml(d.notes, d.v)}</div></div>
    <div class="row dk-foot"><button type="button" class="ghost" id="ntEdit">Edit notes</button><button type="button" class="ghost" id="ntMake">Make cards from these</button></div>`;
}
let nTm = 0;
const saveNotes = () => { clearTimeout(nTm); const t = $('ntText'); if (t && P && deckById(P.id) && (deckById(P.id).notes || '') !== t.value.trim()) saveDeck(P.id, {notes:t.value.trim()}); };
/* leaving the page part way through a change keeps it */
export function leavePage() { if (!P) return; saveNotes(); keepEdit(); sug?.abort(); P = null; $('fcDeck').innerHTML = ''; }

/* boxes grow to fit their words */
const fitAll = () => requestAnimationFrame(() => ['dkQ', 'dkA', 'edQ', 'edA'].forEach(id => fit($(id))));

/* wired once by the Flashcards tab. o: back() · study(id, step) · quiz(id) · match(id) · all(id) · topic(id) · make(id, {text, cards}) · video(id) · gone() */
export function initPage(o) {
  X = o; const D = $('fcDeck'); let inside = false;
  D.addEventListener('click', e => {
    const b = e.target.closest('button'), row = !b && e.target.closest('li[data-own]');
    if (!P) return;
    if (row && !getSelection()?.toString()) { edit(row.dataset.own); return; }
    if (!b) return;
    const id = P.id;
    if (b.id === 'dkBack') X.back();
    else if (b.dataset.step) X.study(id, +b.dataset.step);
    else if (b.id === 'dkQuiz') X.quiz(id);
    else if (b.id === 'dkMatch') X.match(id);
    else if (b.id === 'dkAll') X.all(id);
    else if (b.id === 'dkTopic') X.topic(id);
    else if (b.id === 'dkMore') { const n = +b.dataset.n; P.all = true; renderPage(); const li = D.querySelectorAll('.dk-cards>li')[n]; if (li) { li.tabIndex = -1; li.focus({preventScroll:true}); } }
    else if (b.id === 'dkCover') { P.cover = !P.cover; P.ed = ''; renderPage(); }
    else if (b.id === 'dkAdd') { P.write = true; renderPage(); $('dkQ')?.focus(); $('dkForm').scrollIntoView({block:'nearest'}); }
    else if (b.id === 'dkShut') { P.write = false; P.just = []; sug?.abort(); renderPage(true); $('dkAdd')?.focus({preventScroll:true}); }
    else if (b.id === 'dkSug') suggest();
    else if (b.id === 'dkMake') X.make(id, {});
    else if (b.id === 'dkVid' || b.id === 'ntVid') X.video(id);
    else if (b.id === 'dkAll2' && pasted) {
      const have = new Set(deck(id).cards.map(c => same((c.src || c).q))), L = addCards(id, pasted.cards.filter(c => !have.has(same(c.q)))); pasted = null; P.just.unshift(...L.map(c => c.id)); refresh();
      say(L.length ? `Added ${plural(L.length, 'card')}.` : 'Those are all in this deck already.'); $('dkQ').focus(); if (L.length) { sfx('tick'); emit('card-made', {add:L.length}); notice(`Added ${plural(L.length, 'card')}.`, () => { L.forEach(c => deleteCard(c.id)); refresh(); }); }
    }
    else if (b.id === 'dkLook' && pasted) { const x = pasted; pasted = null; X.make(id, {text:x.t, ...(x.cards.length > 1 ? {cards:x.cards} : {})}); }
    else if (b.dataset.edit) edit(b.dataset.edit);
    else if (b.id === 'edOk') endEdit();
    else if (b.id === 'edDel') { const c = P.ed; P.ed = ''; const undo = deleteCard(c); renderPage(true); refresh(); sfx('off'); notice('Card deleted.', () => { undo(); refresh(); }); }
    else if (b.id === 'dkShare') share();
    else if (b.id === 'dkLnk') sendDeck();
    else if (b.id === 'dkTxt') copy(deckText(id), $('dkSaid'), 'Copied. It pastes into Swotbook or Quizlet as cards.');
    else if (b.id === 'dkEdit') { P.head = true; P.share = null; P.sure = false; renderPage(true); const n = $('dkN'); n.focus(); n.select(); }
    else if (b.id === 'dkEdX') { P.head = false; renderPage(true); $('dkEdit')?.focus(); }
    else if (b.id === 'dkDel') {
      if (!P.sure && deck(id).cards.length) { P.sure = true; renderPage(true); $('dkDel').focus(); return; }
      const n = topicLabel(id), undo = deleteDeck(id); leavePage(); X.gone(); refresh(); sfx('off'); notice(`Deleted ${n}.`, () => { undo(); refresh(); });
    }
    else if (b.dataset.tab) { saveNotes(); keepEdit(); P.tab = b.dataset.tab; P.nt = false; renderPage(true); $('dkTabs').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (b.id === 'ntEdit') { P.nt = true; renderPage(true); const t = $('ntText'); t.focus(); t.setSelectionRange(0, 0); t.scrollTop = 0; }
    else if (b.id === 'ntDone') { saveNotes(); P.nt = false; renderPage(true); refresh(); $('ntEdit')?.focus({preventScroll:true}); }
    else if (b.id === 'ntMake') X.make(id, {text:untimed(deckById(id).notes)});
  });
  D.addEventListener('submit', e => {
    e.preventDefault(); if (!P) return;
    if (e.target.id === 'dkForm') put();
    else if (e.target.id === 'dkEd') { const n = $('dkN').value.trim(); if (!n) return; saveDeck(P.id, {n, k:$('dkK').value}); P.head = false; renderPage(true); refresh(); $('dkEdit')?.focus({preventScroll:true}); }
  });
  D.addEventListener('keydown', e => {
    const t = e.target.id; if (e.isComposing || !P) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      if (t === 'dkQ') { e.preventDefault(); if ($('dkQ').value.trim()) $('dkA').focus(); }
      else if (t === 'dkA') { e.preventDefault(); put(); }
      else if (t === 'edQ') { e.preventDefault(); $('edA').focus(); }
      else if (t === 'edA') { e.preventDefault(); endEdit(); }
    } else if (e.key === 'Escape' && (t === 'edQ' || t === 'edA')) { e.stopPropagation(); endEdit(false); }
  });
  D.addEventListener('input', e => {
    const t = e.target; if (['dkQ', 'dkA', 'edQ', 'edA'].includes(t.id)) fit(t);
    if (t.id === 'dkQ' && pasted) { pasted = null; say(); }
    if (t.id === 'ntText') { clearTimeout(nTm); nTm = setTimeout(saveNotes, 700); }
  });
  D.addEventListener('paste', e => { if (e.target.id === 'dkQ') paste(e); });
  D.addEventListener('change', e => { const t = e.target; if (t.dataset.dchoice) { S.prefs.choice = {...S.prefs.choice, [t.dataset.dchoice]:t.value}; putPrefs(); P.write = false; refresh(); } });
  /* a tap anywhere else finishes the card you were changing. Safari doesn't focus a button you tap, so note where the tap was */
  addEventListener('pointerdown', e => { inside = !!e.target.closest?.('#fcDeck li.ed'); }, true);
  addEventListener('pointerup', () => setTimeout(() => { inside = false; }, 60), true);
  D.addEventListener('focusout', e => { if (P?.ed && e.target.closest('li.ed') && !e.relatedTarget?.closest?.('li.ed') && !inside) setTimeout(() => { if (P?.ed && !document.activeElement?.closest?.('li.ed')) { keepEdit(); renderPage(true); refresh(); } }, 0); });
  addEventListener('pagehide', () => { saveNotes(); });
}
