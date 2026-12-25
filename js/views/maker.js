/* Make cards, on the Flashcards tab: from your notes, or from a YouTube video.
   Notes: scan or upload photos of them, choose a PDF, or paste them. Check the cards it finds, then put them in a new deck
   (named and filed from the notes unless you say), one of your own decks, or a ready-made one. The notes can stay with the
   deck, to read or to make more cards from.
   A video: paste its link. On the website it plays beside a box for your notes, and those become cards. In the copy inside
   Claude, Claude looks up what the video covers, or reads its transcript if you paste it, and writes the notes and cards.
   In that copy Claude also reads the photos and notes and writes the cards. Everywhere else the photos are read on this
   device (js/ocr.js) and the cards come from the notes themselves (notesToCards in js/parsecards.js).
   Nothing is uploaded either way, except to Claude in Claude. */
import { $, esc, draw, fit, emit } from '../util.js';
import { SUBJ, KEYS, topicRef, ownDecks } from '../course.js';
import { refresh, topicLabel } from '../store.js';
import { deck } from '../srs.js';
import { newDeck, saveDeck, deleteDeck, deckById, addCards, deleteCard, MAX_NAME, MAX_NOTES } from '../decks.js';
import { notesToCards, setIn, titleOf, parseCards, norm, same, MAX_Q, MAX_A } from '../parsecards.js';
import { deckIn, readDeck } from '../share.js';
import { readPhotos } from '../ocr.js';
import { takeFiles, isPdf, isPic } from '../files.js';
import { guessTopic } from '../whichdeck.js';
import { guessSubj } from './importer.js';
import { makeCards, videoNotes, canSearch, aiMsg, imgMax, NOTES_MAX, TRANSCRIPT_MAX } from '../ai.js';
import { notesHtml, untimed, hms } from '../notes.js';
import { videoIn, videoBox, videoInfo, videoTime, onVideo, plays, watch, transcript } from './video.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';

const MAX_PICS = 6, MAX_CARDS = 300;
const claude = () => document.body.classList.contains('ai');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/* mode: 'notes' or 'video' · to: the deck the cards go in, 'new' for a new one · n, k: that new deck's name and subject;
   named, filed: whether you chose them (otherwise they come from the notes) · guess: the ready-made topic the notes look like ·
   text: the notes or transcript in the box · pics: [{f, url}] · cards: [{q, a, w, on}] · keep: keep the notes with the deck ·
   link: what's in the link box · v: the video · title: its name, if you had to say · notes: the notes Claude wrote on it ·
   src: the pages those came from · edit: you're changing them · busy: a run in progress */
let M = null;
const fresh = o => ({mode:'notes', to:'new', n:'', k:KEYS[0], named:false, filed:false, guess:'', text:'', pics:[], cards:null, keep:true, link:'', v:null, title:'', ask:false, notes:'', src:[], edit:false, busy:null, msg:'', by:'', ...o});
/* o: {to} for a deck you have, or {n, k} for a new one, and optionally mode, text, cards and by. Notes you hadn't finished with are still here */
export function startMaker(o = {}) {
  const to = o.to && topicRef(o.to) ? o.to : 'new', mode = o.mode || 'notes', kept = M && !o.text && (M.text || M.pics.length || M.link) && M.to === to && M.mode === mode;
  if (!kept) { M?.busy?.abort(); dropPics(); M = fresh({}); }
  Object.assign(M, o, {to, mode});
  if (o.n) M.named = true;
  if (o.k && SUBJ[o.k]) M.filed = true; else if (!SUBJ[M.k]) M.k = KEYS[0];
  if (o.cards) setCards(o.cards, o.by || 'notes');
}
/* work out what the notes are about: the subject and a name for the deck, unless you've said. A title that names a subject
   ("Enzymes | A level Biology") settles which one it is */
function place(text, title = '') {
  const said = M.filed ? '' : guessSubj(title || text.trim().split('\n')[0].slice(0, 80));
  M.guess = said && SUBJ[said].own ? '' : guessTopic(text, said);
  if (!M.filed && (said || M.guess)) M.k = said || topicRef(M.guess).k;
  if (!M.named) M.n = shortTitle(title) || titleOf(text) || M.n || (M.guess ? topicLabel(M.guess) : '');
}
/* "Enzymes | A level Biology | Revision" is called Enzymes */
const shortTitle = t => { const p = String(t || '').replace(/#\S+/g, '').split(/\s+[|•·]\s+|\s+[-–—]\s+(?=A[ -]?level|AQA|OCR|Edexcel|GCSE)/i).map(x => x.trim()).filter(Boolean); return (p.find(x => x.length > 5 && !/^(?:A[ -]?level|AQA|OCR|Edexcel|GCSE)\b/i.test(x)) || p[0] || '').slice(0, MAX_NAME); };
const dropPics = () => M?.pics.forEach(p => URL.revokeObjectURL(p.url));
const toName = () => M.to === 'new' ? M.n.trim() || 'a new deck' : topicLabel(M.to);
const ownTo = () => M.to === 'new' || !!topicRef(M.to)?.own;
/* notes are worth keeping, a list of ready-made cards isn't */
const notesy = () => ownTo() && M.text.trim().length > 40 && !['tabs', 'Q: and A: lines'].includes(parseCards(M.text).sep);
const kept = () => M.mode === 'video' ? (M.notes || M.text).trim() : M.keep && notesy() ? M.text.trim() : '';

const opt = (v, t, on) => `<option value="${esc(v)}" ${on ? 'selected' : ''}>${esc(t)}</option>`;
const deckOpts = () => opt('new', 'A new deck', M.to === 'new')
  + (ownDecks().length ? `<optgroup label="Your decks">${ownDecks().map(d => opt(d.id, d.n, d.id === M.to)).join('')}</optgroup>` : '')
  + (M.mode === 'video' ? '' : KEYS.filter(k => !SUBJ[k].own).flatMap(k => [...new Set(SUBJ[k].papers.map(p => p.y))].map(y => `<optgroup label="${esc(SUBJ[k].name)}${y ? ` Year ${y}` : ''}, ready-made">${SUBJ[k].papers.filter(p => p.y === y).flatMap(p => p.ids).map(id => opt(id, topicLabel(id), id === M.to)).join('')}</optgroup>`)).join(''));
const where = () => `<div class="mk-to"><label>Put them in<select id="mkDeck">${deckOpts()}</select></label>
    ${M.to === 'new' ? `<label>Name<input id="mkName" maxlength="${MAX_NAME}" value="${esc(M.n)}" placeholder="Name your deck" autocomplete="off"></label>
    ${KEYS.length > 1 ? `<label>Subject<select id="mkSubj">${KEYS.map(k => opt(k, SUBJ[k].name, k === M.k)).join('')}</select></label>` : ''}` : ''}</div>
    ${M.mode === 'notes' && notesy() ? `<label class="mk-keep"><input type="checkbox" id="mkKeep" ${M.keep ? 'checked' : ''}> Keep the notes with the deck</label>` : ''}`;
const count = () => M.cards ? M.cards.filter(c => c.on && c.q.trim() && c.a.trim()).length : 0;
const addText = n => M.to !== 'new' ? (n ? `Add ${plural(n, 'card')} to ${topicLabel(M.to)}` : `Add the notes to ${topicLabel(M.to)}`) : n ? `Save deck · ${plural(n, 'card')}` : 'Save the notes';

/* ---------- drawing it ---------- */
const top = () => {
  const ai = claude(), picsAI = ai && imgMax > 0, vid = M.mode === 'video';
  return `<h2 id="mkTitle" tabindex="-1">${vid ? 'Notes and cards from a video' : 'Make cards from your notes'}</h2>
    ${M.to !== 'new' || M.named && M.n ? `<p class="mk-for">For ${M.to !== 'new' ? '' : 'your new deck, '}<b>${esc(toName())}</b></p>` : ''}
    ${vid ? `<label class="mk-link">YouTube link<input id="mkLink" type="url" inputmode="url" value="${esc(M.link)}" placeholder="https://www.youtube.com/watch?v=…" autocomplete="off" autocapitalize="off" spellcheck="false" ${M.busy ? 'readonly' : ''}></label><p class="note mk-bad" id="mkBad" role="status" hidden>That isn’t a link to a YouTube video. Copy it from Share, or from the address bar.</p>`
      : `<p class="mk-how">${picsAI ? 'Scan a page of your notes, choose a PDF, or paste them. Claude reads them and writes the cards for you to check.'
      : ai ? 'Scan a page of your notes, choose a PDF, or paste them. Photos and PDFs are read on this device; then Claude writes the cards for you to check.'
      : 'Scan a page of your notes, choose a PDF, or paste them. They’re read on this device and never uploaded. Printed or neat notes work best.'}</p>`}`;
};
const go = label => `<div class="row mk-go"><button type="button" id="mkGo">${M.busy ? 'Stop' : M.cards?.length && !M.pics.length ? 'Make them again' : label}</button>${M.mode === 'video' && !claude() && !M.cards ? '<button type="button" class="ghost" id="mkOnly">Just save the notes</button>' : ''}<span class="note" id="mkMsg" role="status">${esc(M.msg)}</span></div>`;
const notesBody = () => `<div class="mk-scan">
      <label class="filebtn">${M.pics.length ? 'Add another photo' : 'Scan photos or choose a PDF'}<input type="file" id="mkPic" accept="image/*,application/pdf,.pdf" multiple ${M.busy ? 'disabled' : ''}></label>
      ${M.pics.length ? `<ul class="mk-pics">${M.pics.map((p, i) => `<li><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" class="mk-rm" data-mkrm="${i}" aria-label="Remove photo ${i + 1}" ${M.busy ? 'disabled' : ''}>×</button></li>`).join('')}</ul>` : ''}
    </div>
    <textarea id="mkText" rows="7" aria-label="Your notes" placeholder="Or paste or type your notes here. A set from Quizlet or Anki, or the link to a friend’s deck, works too.&#10;Osmosis is the movement of water across a partially permeable membrane.&#10;Catalyst – speeds up a reaction without being used up" ${M.busy ? 'readonly' : ''}>${esc(M.text)}</textarea>
    ${go(M.pics.length && !(claude() && imgMax > 0) ? 'Read photos and make cards' : 'Make cards')}`;
/* with Claude: it looks the video up, or follows the transcript. Without: a box to write notes in while you watch */
const videoBody = () => !M.v ? '' : claude() ? `
    ${M.ask ? `<label class="mk-link">What’s the video called?<input id="mkVName" value="${esc(M.title)}" placeholder="Its title on YouTube" autocomplete="off"></label>` : ''}
    <p class="mk-how">${canSearch ? 'Claude can’t watch videos. It looks up what this one covers, then writes notes and cards on that for you to check.' : 'Claude can’t watch videos, but it can write notes and cards from this one’s transcript.'}</p>
    <details class="mk-tr" ${M.text || !canSearch || M.tr ? 'open' : ''}><summary>${canSearch ? 'Want notes that follow the video exactly? Add its transcript' : 'How to copy the transcript'}</summary>
      <ol><li>Open the video on YouTube on a computer.</li><li>Under it, press <b>…more</b>, then <b>Show transcript</b>.</li><li>Select all of the transcript, copy it, and paste it here.</li></ol>
      <textarea id="mkText" rows="6" aria-label="The video’s transcript" placeholder="Paste the transcript here" ${M.busy ? 'readonly' : ''}>${esc(M.text)}</textarea></details>
    ${go('Make notes and cards')}` : `
    <label class="mk-pad">Your notes<textarea id="mkText" rows="11" placeholder="Write while you watch.&#10;Enzyme – a biological catalyst&#10;Active site – where the substrate binds">${esc(M.text)}</textarea></label>
    <p class="note">Lines like “Enzyme – a biological catalyst” become cards. <button type="button" class="ghost x" id="mkTime" ${videoTime() == null ? 'hidden' : ''}>Add the time</button></p>
    ${go('Make cards')}`;
const out = () => {
  if (!M.cards) return '';
  const vid = M.mode === 'video', n = count(), some = M.cards.length, can = n || kept();
  if (!some && !vid) return '<p class="note mk-none">No cards found in that. Notes work best as “term – meaning” lines, or sentences such as “Osmosis is the movement of water…”.</p>';
  return `<div class="panel mk-out">
    ${vid && M.notes ? `<div class="mk-nt"><div class="secthead"><h3>Notes</h3><button type="button" class="ghost x" id="mkNt">${M.edit ? 'Done' : 'Edit'}</button></div>
      ${M.v?.web ? `<p class="note">Written by Claude from what it found about this video, not from watching it. Check them against the video.${M.src.length ? ` Sources: ${M.src.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url.replace(/^https:\/\/(?:www\.)?([^/]+).*/, '$1'))}</a>`).join(', ')}` : ''}</p>` : ''}
      ${M.edit ? `<textarea id="mkNotes" rows="14" maxlength="${MAX_NOTES}" aria-label="Notes">${esc(M.notes)}</textarea>` : `<div class="nt">${notesHtml(M.notes, M.v)}</div>`}</div>` : ''}
    ${some ? `<div class="secthead"><h3 class="mk-n">${plural(some, 'card')} ${M.by === 'claude' ? 'written by Claude' : 'found'}</h3>${some > 1 ? '<button type="button" class="ghost x" id="mkSwap" aria-label="Swap the questions and answers">Swap sides</button>' : ''}</div>
    <p class="note">${M.over ? `That’s ${M.over} cards, so here are the first ${MAX_CARDS}. Add these, then paste the rest. ` : ''}Untick any you don’t want, and fix any words. Short answers are easiest to remember.</p>
    <ol class="mk-list">${M.cards.map((c, i) => `<li class="${c.dup ? 'dup' : ''}"><input type="checkbox" data-mk="${i}" ${c.on ? 'checked' : ''} aria-label="Keep card ${i + 1}">
      <div><textarea class="mk-q" data-mkq="${i}" rows="1" maxlength="${MAX_Q}" aria-label="Card ${i + 1} question">${esc(c.q)}</textarea><textarea class="mk-a" data-mka="${i}" rows="1" maxlength="${MAX_A}" aria-label="Card ${i + 1} answer">${esc(c.a)}</textarea>${c.dup ? '<em>Already in this deck</em>' : ''}</div></li>`).join('')}</ol>`
      : `<h3 class="mk-n">Save your notes</h3><p class="note">${M.only ? 'You can add cards to the deck whenever you like.' : 'There were no cards in those. “Enzyme – a biological catalyst” makes one. Save the notes, and you can add cards to the deck yourself.'}</p>`}
    ${where()}
    <div class="row mk-addbar"><button type="button" id="mkAdd" ${can ? '' : 'disabled'}>${esc(addText(n))}</button></div>
  </div>`;
};
export function renderMaker(force) {
  if (!M) return;
  if (M.to !== 'new' && !topicRef(M.to)) M.to = 'new';
  if (!$('mkDrop')) $('fcMake').innerHTML = `<button type="button" class="ghost x dk-back" id="mkBack"><span aria-hidden="true">←</span> Back</button>
    <div class="panel mk" id="mkDrop"><div id="mkTop"></div><div id="mkVid"></div><div id="mkBody"></div></div><div id="mkOut"></div>`;
  $('mkDrop').classList.toggle('vid', M.mode === 'video' && !!M.v && !claude());
  draw('mkTop', top(), force);
  draw('mkVid', M.mode === 'video' && M.v ? videoBox(plays() ? {id:M.v.id} : M.v) : '');   // the player is left alone once it's playing
  draw('mkBody', M.mode === 'video' ? videoBody() : notesBody(), force);
  draw('mkOut', out(), force);
  requestAnimationFrame(() => document.querySelectorAll('#fcMake .mk-a, #fcMake .mk-q').forEach(fit));
}

function setCards(list, by) {
  const have = new Set(M.to === 'new' ? [] : deck(M.to).cards.map(c => same((c.src || c).q)));
  M.over = list.length > MAX_CARDS ? list.length : 0;
  M.cards = list.slice(0, MAX_CARDS).map(c => { const dup = have.has(same(c.q)); return {q:c.q, a:c.a, w:c.w, on:!dup, dup}; });
  M.by = by;
}
/* the same cards again for another deck, or the other way round, minus the ones you'd unticked */
function resetCards(f) { const off = M.cards.map(c => !c.on && !c.dup); setCards(M.cards.map(f), M.by); M.cards.forEach((c, i) => { if (off[i]) c.on = false; }); }
const say = t => { M.msg = t; const m = $('mkMsg'); if (m) m.textContent = t; };
/* photos and PDFs, chosen, pasted or dropped. A PDF's words go in the box to check; a scanned one becomes photos of its pages */
function addPics(fs) {
  const L = fs.slice(0, Math.max(0, MAX_PICS - M.pics.length)); M.pics.push(...L.map(f => ({f, url:URL.createObjectURL(f)})));
  M.msg = fs.length > L.length ? `Up to ${MAX_PICS} photos at a time.` : '';
}
async function take(files) {
  if (!M || M.busy) return;
  const pdf = files.find(isPdf), pics = files.filter(f => isPic(f) || !f.type && !isPdf(f)), me = M;
  if (!pdf && !pics.length) { say('That isn’t a photo or a PDF. If it opens in Word or PowerPoint, copy the words and paste them in the box.'); return; }
  if (pdf) {
    const {signal} = M.busy = new AbortController(); M.msg = 'Opening the PDF…'; renderMaker(true);
    try {
      const {readPdf, pdfMsg} = await import('../readpdf.js');
      const p = await readPdf(pdf, {signal, max:30, onStep:({i, n}) => { if (M === me && n > 3) say(`Reading page ${i + 1} of ${n}…`); }}).catch(e => { if (M === me) M.msg = signal.aborted ? '' : pdfMsg(e); });
      if (M !== me || !p) return;
      if (p.empty) { addPics(await p.pics(MAX_PICS).catch(() => [])); M.msg = M.pics.length ? 'That PDF is a scan, so its pages are here as photos.' : 'Couldn’t read that PDF. Try a photo or a screenshot of it.'; }
      else { M.text = (M.text.trim() ? M.text.trim() + '\n\n' : '') + p.prose; place(M.text); M.msg = `The words ${p.pages > 30 ? 'from the first 30 pages ' : ''}are in the box. Cut anything you don’t need, then make the cards.`; }
      p.close();
    } catch (e) { if (M === me) M.msg = 'Couldn’t open that PDF. Check your connection, or paste the words instead.'; }
    finally { if (M === me) { M.busy = null; if (pics.length) addPics(pics); renderMaker(true); } }
  } else { addPics(pics); renderMaker(true); }
  if (M === me) $('mkGo')?.focus({preventScroll:true});
}

/* Claude takes about ten pages at a time. The rest stays for the next go */
function part(t) { const i = t.lastIndexOf('\n', NOTES_MAX), at = t.length <= NOTES_MAX ? t.length : i > NOTES_MAX / 2 ? i : NOTES_MAX; return [t.slice(0, at).trim(), t.slice(at).trim()]; }
const show = () => $('mkOut').querySelector('h3')?.scrollIntoView({block:'start', behavior:'smooth'});

async function make() {
  if (M.busy) { M.busy.abort(); return; }
  if (M.mode === 'video') return makeVideo();
  if (!M.text.trim() && !M.pics.length) { say('Scan a photo or paste some notes first.'); $('mkText')?.focus(); return; }
  if (deckIn(M.text)) return fromLink();
  const set = !M.pics.length && setIn(M.text);
  if (set) { place(M.text); setCards(set, 'notes'); M.msg = ''; renderMaker(true); show(); return; }   // already cards: nothing to work out
  const ctl = M.busy = new AbortController(), me = M, picsAI = claude() && imgMax > 0;
  renderMaker(true);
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
    place(M.text);
    let why = '';
    if (claude()) {
      say('Claude is reading your notes. This can take up to a minute.');
      try {
        const [notes, rest] = part(M.text.trim());
        /* what it's about: the topic they go in or look like, or the deck you named. A photo on its own could be about anything */
        const set = M.to !== 'new' ? topicRef(M.to).k : M.filed ? M.k : '', like = M.guess && (!set || topicRef(M.guess).k === set) ? M.guess : '';
        const t = M.to !== 'new' && !topicRef(M.to).own ? M.to : like, k = t ? topicRef(t).k : set || M.k, s = SUBJ[k];
        const about = t ? {subject:s.name, board:s.board, topic:topicLabel(t), spec:deck(t).spec} : M.to !== 'new' || M.named || M.filed ? {subject:s.name, board:s.board, topic:toName() === 'a new deck' ? s.name : toName()} : {subject:KEYS.map(x => SUBJ[x].name + (SUBJ[x].board ? ` (${SUBJ[x].board})` : '')).join(', ')};
        const {title, cards} = await makeCards({...about, notes, images:picsAI ? M.pics.map(p => p.f) : [], signal:ctl.signal});
        if (M !== me) return;
        if (cards.length) {
          if (!t && !M.filed) { const g = guessTopic(cards.map(c => c.q + ' ' + c.a).join('\n')); if (g) M.k = topicRef(g).k; }
          if (!M.named && title) M.n = title;
          setCards(cards, 'claude'); if (picsAI) { dropPics(); M.pics = []; } M.rest = rest; M.msg = rest ? 'These are from the first part of your notes. Add them, and the rest will be here for more.' : ''; return;
        }
        why = 'No cards came back from Claude.';
      } catch (e) { if (e?.code === 'cancelled' || ctl.signal.aborted) { M.msg = ''; return; } why = aiMsg(e); }
      if (!M.text.trim()) { M.msg = why || 'No cards came back. Try a clearer photo.'; return; }
    }
    setCards(notesToCards(M.text), 'notes');
    M.msg = !M.cards.length ? why : why ? why + ' These were made from your notes without Claude.' : read ? 'A photo can misread a word, so check the cards (and your notes in the box).' : '';
  } catch (e) {
    if (M === me) M.msg = e?.code === 'cancelled' || ctl.signal.aborted ? '' : 'Couldn’t read the photo just now. Check your connection (the reader downloads the first time), or paste the text instead.';
  } finally {
    if (M === me) { M.busy = null; renderMaker(true); if (M.cards?.length) show(); }
  }
}

/* a friend's deck, from its link: pasted here because the copy inside Claude, or the app on a phone, can't open one itself */
async function fromLink() {
  const me = M, d = await readDeck(deckIn(M.text)); if (M !== me) return;
  if (!d) { say('That deck link has been cut short. Ask for it again, or for the cards as text.'); return; }
  const k = d.k && KEYS.includes(d.k) ? d.k : KEYS.find(x => norm(SUBJ[x].name) === norm(d.s)); M.text = '';
  if (M.to === 'new' && !M.named) { M.n = d.n; M.named = true; } if (k && !M.filed) { M.k = k; M.filed = true; }
  setCards(d.cards, 'notes'); M.msg = ''; renderMaker(true); show();
}

/* ---------- from a video ---------- */
/* the link box: shows the video as soon as there's a link to one in it */
function linked() {
  const v = videoIn(M.link), had = M.v?.id;
  $('mkBad').hidden = !!v || M.link.trim().length < 12;
  if (v?.id === had) return;
  M.v = v ? {id:v.id} : null; M.cards = null; M.notes = ''; M.src = []; M.ask = false; M.msg = ''; renderMaker();
  if (v) videoInfo(v.id).then(x => { if (x) known(v.id, x); });
}
/* the video's title and channel, once they're known: they name the deck, unless you have */
function known(id, {n, by}) {
  if (M?.v?.id !== id) return;
  if (n) M.v.n = n; if (by) M.v.by = by;
  const c = $('mkVid')?.querySelector('.yt-n span'); if (c && n) { c.innerHTML = `<b>${esc(n)}</b>${by ? ' ' + esc(by) : ''}`; }
  if (n && !M.named) { M.n = shortTitle(n); const b = $('mkName'); if (b && b !== document.activeElement) b.value = M.n; }
}
async function makeVideo() {
  const text = M.text.trim();
  if (!claude()) { if (!text) { say('Write some notes first.'); $('mkText')?.focus(); return; } place(untimed(text), M.v.n); M.only = false; setCards(notesToCards(untimed(text)), 'notes'); renderMaker(true); show(); return; }
  if (!text && !canSearch) { say('Paste the transcript first.'); $('mkText')?.focus(); return; }
  const ctl = M.busy = new AbortController(), me = M, tr = transcript(text);
  M.msg = text ? 'Claude is reading the transcript. This can take a minute or two.' : 'Claude is looking the video up. This can take a minute or two.'; renderMaker(true);
  try {
    const r = await videoNotes({id:M.v.id, name:M.title.trim() || M.v.n || '', subjects:KEYS.map(k => SUBJ[k].name).join(', '), text:tr.text, timed:tr.timed, signal:ctl.signal});
    if (M !== me) return;
    if (!r.found) {
      if (text) M.msg = 'Claude couldn’t find anything to make notes from in that. Check it’s all of the transcript.';
      else { M.msg = M.title.trim() ? 'Claude still couldn’t find out what’s in that video. Its transcript will work: the steps are above.' : 'Claude couldn’t tell which video that is. Add its title above and try again, or paste its transcript.'; M.ask = true; M.tr = !!M.title.trim(); }
      return;
    }
    if (!text) M.v = {id:M.v.id, n:r.title, by:r.by, web:true}; else if (!M.v.n && M.title.trim()) M.v.n = M.title.trim();
    M.notes = r.notes; M.src = r.sources; M.ask = false; M.edit = false; place(untimed(r.notes), text ? M.v.n || r.title : r.title); setCards(r.cards, 'claude');
    M.msg = tr.text.length > TRANSCRIPT_MAX ? 'That’s a long one, so these cover about the first two hours of it.' : '';
  } catch (e) { if (M === me) M.msg = e?.code === 'cancelled' || ctl.signal.aborted ? '' : aiMsg(e); }
  finally { if (M === me) { M.busy = null; renderMaker(true); if (M.cards) show(); else if (M.ask) $('mkVName')?.focus(); } }
}
/* puts the time the video has got to at the start of the line you're on */
function addTime() {
  const s = videoTime(), t = $('mkText'); if (s == null) return;
  const at = t.selectionEnd, from = t.value.lastIndexOf('\n', at - 1) + 1, empty = !t.value.slice(from, at).trim(), x = (empty ? '' : '\n') + `[${hms(s)}] `;
  t.setRangeText(x, at, at, 'end'); M.text = t.value; t.focus();
}

/* returns the deck to show afterwards, or '' */
function save() {
  const list = (M.cards || []).filter(c => c.on && c.q.trim() && c.a.trim()), notes = kept(), vid = M.mode === 'video'; if (!list.length && !notes) return '';
  const made = M.to === 'new', at = made ? newDeck({n:M.n.trim() || `${SUBJ[M.k].name} notes`, k:M.k, notes, v:M.v}) : M.to, d = deckById(at), had = d && {notes:d.notes || '', v:d.v || null};
  if (!made && d && (notes || M.v)) {
    const more = notes && !(d.notes || '').includes(notes) ? (M.v && d.v && d.v.id !== M.v.id ? watch(M.v.id) + '\n' : '') + notes : '';   // a second video's link goes above its notes
    saveDeck(at, {...(more ? {notes:[d.notes, more].filter(Boolean).join('\n\n').slice(0, MAX_NOTES)} : {}), ...(M.v && !d.v ? {v:M.v} : {})});
  }
  const L = addCards(at, list), rest = M.by === 'claude' && M.rest, name = topicLabel(at); dropPics(); M = fresh({to:at});
  if (L.length) emit('card-made', {add:L.length});
  sfx(made ? 'made' : 'tick');
  const undo = () => { if (made) deleteDeck(at); else { L.forEach(c => deleteCard(c.id)); if (had) saveDeck(at, had); } refresh(); };
  notice(!L.length ? `Notes saved in ${name}.` : made ? `${name} is ready, with ${plural(L.length, 'card')}.` : `Added ${plural(L.length, 'card')} to ${name}.`, undo);
  refresh();
  if (rest && !vid) { M.text = rest; M.keep = false; M.msg = 'Here’s the rest of your notes. Make cards from these too, or go back.'; renderMaker(true); $('mkTitle')?.focus(); return ''; }
  return at;
}

/* wired once by the Flashcards tab. back() leaves the maker; done(id, how many cards) shows the deck */
export function initMaker({back, done}) {
  const el = $('fcMake'); takeFiles(() => M?.mode === 'notes' ? $('mkDrop') : null, take);
  onVideo((id, x) => { known(id, x); const b = $('mkTime'); if (b) b.hidden = false; });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !M) return;
    if (b.id === 'mkBack') { M.busy?.abort(); back(); }
    else if (b.id === 'mkGo') make();
    else if (b.id === 'mkOnly') { if (!M.text.trim()) { say('Write some notes first.'); $('mkText').focus(); return; } place(untimed(M.text), M.v?.n); M.cards = []; M.only = true; renderMaker(true); show(); }
    else if (b.id === 'mkTime') addTime();
    else if (b.id === 'mkSwap') { resetCards(c => ({q:c.a, a:c.q})); renderMaker(true); $('mkSwap').focus({preventScroll:true}); }
    else if (b.id === 'mkNt') { M.edit = !M.edit; renderMaker(true); if (M.edit) $('mkNotes').focus(); }
    else if (b.id === 'mkAdd') { const n = count(), t = save(); if (t) done(t, n); }
    else if (b.dataset.mkrm) { const [p] = M.pics.splice(+b.dataset.mkrm, 1); if (p) URL.revokeObjectURL(p.url); renderMaker(true); }
  });
  el.addEventListener('change', e => {
    const t = e.target; if (!M) return;
    if (t.id === 'mkPic') { const fs = [...t.files]; t.value = ''; take(fs); }
    else if (t.id === 'mkDeck') { M.to = t.value; if (M.cards) resetCards(c => ({q:c.q, a:c.a, w:c.w})); renderMaker(true); }
    else if (t.id === 'mkSubj') { M.k = t.value; M.filed = true; }
    else if (t.id === 'mkKeep') M.keep = t.checked;
    else if (t.dataset.mk) { M.cards[+t.dataset.mk].on = t.checked; const n = count(), a = $('mkAdd'); if (a) { a.disabled = !n && !kept(); a.textContent = addText(n); } }
  });
  el.addEventListener('input', e => {
    const t = e.target; if (!M) return;
    if (t.id === 'mkText') M.text = t.value;
    else if (t.id === 'mkLink') { M.link = t.value; linked(); }
    else if (t.id === 'mkVName') M.title = t.value;
    else if (t.id === 'mkNotes') M.notes = t.value;
    else if (t.id === 'mkName') { M.n = t.value; M.named = !!t.value.trim(); }
    else if (t.dataset.mkq) { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n\s*/g, ' '); M.cards[+t.dataset.mkq].q = t.value; fit(t); }
    else if (t.dataset.mka) { M.cards[+t.dataset.mka].a = t.value; fit(t); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'mkLink' || e.target.id === 'mkVName') && M?.v) { e.preventDefault(); if (claude()) make(); else $('mkText')?.focus(); } });
  el.addEventListener('toggle', e => { if (M && e.target.matches('.mk-tr')) M.tr = e.target.open; }, true);
}
