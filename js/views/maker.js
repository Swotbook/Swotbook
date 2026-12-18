/* Make cards from your notes, on the Flashcards tab: scan or upload photos of your notes, or paste them,
   check the cards it finds, then add them to a deck.
   In the copy of Swotbook inside Claude, Claude reads the photos and notes and writes the cards.
   Everywhere else the photos are read on this device (js/ocr.js) and the cards come from the
   notes themselves (notesToCards in js/parsecards.js). Nothing is uploaded either way, except to Claude in Claude. */
import { $, esc, uid } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putMany, refresh, topicLabel } from '../store.js';
import { deck } from '../srs.js';
import { notesToCards, norm, MAX_Q, MAX_A } from '../parsecards.js';
import { readPhotos } from '../ocr.js';
import { makeCards, aiMsg, imgMax } from '../ai.js';
import { toast } from '../xp.js';

const MAX_PICS = 6, MAX_CARDS = 60;
const claude = () => document.body.classList.contains('ai');
/* topic: the deck the cards go into · pics: [{f, url}] · cards: [{q, a, on}] · busy: a run in progress */
let M = null;
const fresh = topic => ({topic, text:'', pics:[], cards:null, busy:null, msg:'', by:''});
export function startMaker(topic) { if (!M || M.topic !== topic || !M.text && !M.pics.length) { dropPics(); M = fresh(topic); } }
const dropPics = () => M?.pics.forEach(p => URL.revokeObjectURL(p.url));

const deckOpts = () => KEYS.map(k => `<optgroup label="${esc(SUBJ[k].name)}">${SUBJ[k].papers.flatMap(p => p.ids).map(id => `<option value="${esc(id)}" ${id === M.topic ? 'selected' : ''}>${esc(topicLabel(id))}</option>`).join('')}</optgroup>`).join('');

export function renderMaker() {
  if (!M || !topicRef(M.topic)) return;
  const ai = claude(), picsAI = ai && imgMax > 0, n = M.cards ? M.cards.filter(c => c.on && c.q.trim() && c.a.trim()).length : 0;
  $('fcMake').innerHTML = `<button type="button" class="ghost x dk-back" id="mkBack"><span aria-hidden="true">←</span> Back</button>
  <div class="panel mk">
    <h2 id="mkTitle" tabindex="-1">Make cards from your notes</h2>
    <p class="mk-how">${picsAI ? 'Scan a page of your notes or a textbook, or paste your notes. Claude reads them and writes the cards for you to check.'
      : ai ? 'Scan a page of your notes, or paste them. The words in photos are read on this device; then Claude writes the cards for you to check.'
      : 'Scan a page of your notes, or paste them. Photos are read on this device and never uploaded. Printed or neat notes work best, and you can fix any words before making cards.'}</p>
    <label class="mk-deck">Add the cards to<select id="mkDeck">${deckOpts()}</select></label>
    <div class="mk-scan">
      <label class="filebtn">${M.pics.length ? 'Add another photo' : 'Scan or upload photos'}<input type="file" id="mkPic" accept="image/*" multiple ${M.busy ? 'disabled' : ''}></label>
      ${M.pics.length ? `<ul class="mk-pics">${M.pics.map((p, i) => `<li><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" class="mk-rm" data-mkrm="${i}" aria-label="Remove photo ${i + 1}" ${M.busy ? 'disabled' : ''}>×</button></li>`).join('')}</ul>` : ''}
    </div>
    <textarea id="mkText" rows="7" aria-label="Your notes" placeholder="Or paste or type your notes here. For example:&#10;Osmosis is the movement of water across a partially permeable membrane.&#10;Catalyst – speeds up a reaction without being used up" ${M.busy ? 'readonly' : ''}>${esc(M.text)}</textarea>
    <div class="row mk-go"><button type="button" id="mkGo">${M.busy ? 'Stop' : M.pics.length ? (picsAI ? 'Make cards' : 'Read photos and make cards') : 'Make cards'}</button><span class="note" id="mkMsg" role="status">${esc(M.msg)}</span></div>
  </div>
  ${M.cards ? M.cards.length ? `<div class="panel mk-out">
    <h3>${M.cards.length} card${M.cards.length === 1 ? '' : 's'} ${M.by === 'claude' ? 'written by Claude' : 'found'}</h3>
    <p class="note">Untick any you don’t want, and fix any words. Short answers are easiest to remember.</p>
    <ol class="mk-list">${M.cards.map((c, i) => `<li class="${c.dup ? 'dup' : ''}"><input type="checkbox" data-mk="${i}" ${c.on ? 'checked' : ''} aria-label="Keep card ${i + 1}">
      <div><input class="mk-q" data-mkq="${i}" value="${esc(c.q)}" maxlength="${MAX_Q}" aria-label="Card ${i + 1} question"><textarea class="mk-a" data-mka="${i}" rows="1" maxlength="${MAX_A}" aria-label="Card ${i + 1} answer">${esc(c.a)}</textarea>${c.dup ? '<em>Already in this deck</em>' : ''}</div></li>`).join('')}</ol>
    <div class="row"><button type="button" id="mkAdd" ${n ? '' : 'disabled'}>Add ${n} card${n === 1 ? '' : 's'} to ${esc(topicLabel(M.topic))}</button></div>
  </div>` : `<p class="note mk-none">No cards found in that. Notes work best as “term – meaning” lines, or sentences such as “Osmosis is the movement of water…”.</p>` : ''}`;
  fitAll();
}
/* answers grow to fit their words */
const fit = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
const fitAll = () => requestAnimationFrame(() => document.querySelectorAll('#fcMake .mk-a').forEach(fit));

function setCards(list, by) {
  const have = new Set(deck(M.topic).cards.map(c => norm(c.q)));
  M.cards = list.slice(0, MAX_CARDS).map(c => { const dup = have.has(norm(c.q)); return {q:c.q, a:c.a, on:!dup, dup}; });
  M.by = by;
}
const say = t => { M.msg = t; const m = $('mkMsg'); if (m) m.textContent = t; };

async function make() {
  if (M.busy) { M.busy.abort(); return; }
  const r = topicRef(M.topic); if (!r) return;
  if (!M.text.trim() && !M.pics.length) { say('Scan a photo or paste some notes first.'); $('mkText')?.focus(); return; }
  const ctl = M.busy = new AbortController(), me = M, picsAI = claude() && imgMax > 0;
  renderMaker();
  try {
    /* photos Claude can't see are read here first, and the words go in the box */
    let read = false;
    if (M.pics.length && !picsAI) {
      say('Getting the photo reader ready. The first time takes a little longer.');
      const words = await readPhotos(M.pics.map(p => p.f), {signal:ctl.signal, onStep:({i, n, p, ready}) => { if (M === me && ready) say(`Reading photo ${i + 1} of ${n}… ${Math.round(p * 100)}%`); }});
      if (M !== me) return;
      if (!words.trim()) { say('Couldn’t find any words in that photo. Try a clearer, closer photo in good light.'); return; }
      M.text = (M.text.trim() ? M.text.trim() + '\n\n' : '') + words; dropPics(); M.pics = []; read = true;
    }
    let why = '';
    if (claude()) {
      say('Claude is reading your notes. This can take up to a minute.');
      try {
        const cards = await makeCards({subject:SUBJ[r.k].name, board:SUBJ[r.k].board, topic:topicLabel(M.topic), spec:deck(M.topic).spec, notes:M.text.trim(), images:picsAI ? M.pics.map(p => p.f) : [], signal:ctl.signal});
        if (M !== me) return;
        if (cards.length) { setCards(cards, 'claude'); if (picsAI) { dropPics(); M.pics = []; } M.msg = ''; return; }
        why = 'No cards came back from Claude.';
      } catch (e) { if (e?.code === 'cancelled' || ctl.signal.aborted) { M.msg = ''; return; } why = aiMsg(e); }
      if (!M.text.trim()) { M.msg = why || 'No cards came back. Try a clearer photo.'; return; }
    }
    setCards(notesToCards(M.text), 'notes');
    M.msg = !M.cards.length ? why : why ? why + ' These were made from your notes without Claude.' : read ? 'A photo can misread a word, so check the cards (and your notes in the box).' : '';
  } catch (e) {
    if (M === me) M.msg = e?.code === 'cancelled' || ctl.signal.aborted ? '' : 'Couldn’t read the photo just now. Check your connection (the reader downloads the first time), or paste the text instead.';
  } finally {
    if (M === me) { M.busy = null; renderMaker(); if (M.cards?.length) $('fcMake').querySelector('.mk-out h3')?.scrollIntoView({block:'start', behavior:'smooth'}); }
  }
}

/* returns the deck to show afterwards, or '' */
function add() {
  const list = M.cards.filter(c => c.on && c.q.trim() && c.a.trim()).map(c => ({id:uid(), topic:M.topic, q:c.q.trim().slice(0, MAX_Q), a:c.a.trim().slice(0, MAX_A)}));
  if (!list.length) return '';
  S.my.push(...list); putMany(list.map(c => ['c-' + c.id, c]));
  const topic = M.topic; dropPics(); M = fresh(topic);
  toast(`Added ${list.length} card${list.length === 1 ? '' : 's'} to ${topicLabel(topic)}`, 'cards');
  refresh();
  return topic;
}

/* wired once by the Flashcards tab. back(topic) leaves the maker; done(topic) shows the deck */
export function initMaker({back, done}) {
  const el = $('fcMake');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !M) return;
    if (b.id === 'mkBack') { M.busy?.abort(); back(M.topic); }
    else if (b.id === 'mkGo') make();
    else if (b.id === 'mkAdd') { const t = add(); if (t) done(t); }
    else if (b.dataset.mkrm) { const [p] = M.pics.splice(+b.dataset.mkrm, 1); if (p) URL.revokeObjectURL(p.url); renderMaker(); }
  });
  el.addEventListener('change', e => {
    const t = e.target; if (!M) return;
    if (t.id === 'mkPic') {
      const room = MAX_PICS - M.pics.length, fs = [...t.files].filter(f => /^image\//.test(f.type) || !f.type).slice(0, Math.max(0, room));
      M.pics.push(...fs.map(f => ({f, url:URL.createObjectURL(f)})));
      M.msg = t.files.length > fs.length ? `Up to ${MAX_PICS} photos at a time.` : ''; renderMaker(); $('mkGo')?.focus();
    } else if (t.id === 'mkDeck') { M.topic = t.value; if (M.cards) setCards(M.cards.map(c => ({q:c.q, a:c.a})), M.by); renderMaker(); }
    else if (t.dataset.mk) { M.cards[+t.dataset.mk].on = t.checked; const n = M.cards.filter(c => c.on).length, a = $('mkAdd'); if (a) { a.disabled = !n; a.textContent = `Add ${n} card${n === 1 ? '' : 's'} to ${topicLabel(M.topic)}`; } }
  });
  el.addEventListener('input', e => {
    const t = e.target; if (!M) return;
    if (t.id === 'mkText') M.text = t.value;
    else if (t.dataset.mkq) M.cards[+t.dataset.mkq].q = t.value;
    else if (t.dataset.mka) { M.cards[+t.dataset.mka].a = t.value; fit(t); }
  });
}
