/* A deck a friend has sent you. Opening its link shows what's in it, and one button adds it to your decks. If you're new here,
   it waits while you pick your subjects and goes in at the end. js/share.js reads the link. */
import { $, esc } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { CATALOGUE } from '../boards.js';
import { S, refresh } from '../store.js';
import { deckIn, readDeck } from '../share.js';
import { newDeck, addCards, deleteDeck, addSubject } from '../decks.js';
import { norm } from '../parsecards.js';
import { notice } from '../xp.js';
import { show, lines } from '../maths.js';
import { popUp, popDown, readdress } from '../router.js';
import { openCards } from './flashcards.js';
import { openPicker } from './welcome.js';

/* D: the deck in the link · waiting: you've said yes, and are picking your subjects first */
let dlg = null, D = null, waiting = false;
const SEE = 4, X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const plural = (n, w) => `${n.toLocaleString('en-GB')} ${w}${n === 1 ? '' : 's'}`;
const subject = () => D.k ? CATALOGUE[D.k].name : D.s;
/* the subject of yours it belongs in, or '' */
const place = () => D.k && KEYS.includes(D.k) ? D.k : KEYS.find(k => norm(SUBJ[k].name) === norm(subject())) || '';
/* you have it already: a deck with the same name and all the same questions */
const have = () => { const qs = D.cards.map(c => norm(c.q)); return S.decks.find(d => { if (norm(d.n) !== norm(D.n)) return false; const mine = new Set(S.my.filter(c => c.topic === d.id).map(c => norm(c.q))); return qs.every(q => mine.has(q)); }); };
/* takes the deck out of the page's address, so going back or reloading doesn't ask again. The pop-up's own step has the
   same address, so that goes first */
const clear = () => { if (deckIn(location.hash)) { popDown(dlg); readdress('#' + (document.body.dataset.tab === 'welcome' ? 'today' : document.body.dataset.tab)); } };

const top = t => `<div class="sh-top"><div class="sh-head"><h2 id="shTitle" tabindex="-1">${t}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>`;
function body() {
  if (!D) return `${top('That link didn’t work')}<p class="shd-p">Part of it may have been cut off on the way. Ask for the link again, or ask your friend to copy the cards as text instead.</p><div class="row"><button type="button" data-x>OK</button></div>`;
  const s = subject(), at = place(), got = have(), more = D.cards.length - SEE, fresh = !S.prefs.course;
  return `${top('A friend sent you a deck')}
    <div class="shd-n"${at || D.k ? ` style="--c:var(--${esc(at || D.k)})"` : ''}><b>${esc(D.n)}</b><span>${s ? '<i class="sw"></i>' + esc(s) + ' · ' : ''}${plural(D.cards.length, 'card')}</span></div>
    <ul class="shd-l">${D.cards.slice(0, SEE).map(c => `<li><b>${show(c.q, D.k)}</b><span>${lines(c.a, D.k)}</span></li>`).join('')}</ul>
    ${more > 0 ? `<p class="note">and ${plural(more, 'more card')}</p>` : ''}
    ${got ? `<p class="shd-p">You’ve already got this one.</p><div class="row"><button type="button" id="shOpen" data-id="${esc(got.id)}">Open it</button></div>`
    : fresh ? '<p class="shd-p">Swotbook is a free A level revision app. Pick your subjects, which takes a minute, and this deck goes in with your own.</p><div class="row"><button type="button" id="shStart">Get started</button><button type="button" class="ghost" data-x>Not now</button></div>'
    : `<div class="shd-to">${at && KEYS.length === 1 ? '' : `<label>Subject<select id="shK">${KEYS.map(k => `<option value="${esc(k)}" ${k === at ? 'selected' : ''}>${esc(SUBJ[k].name)}</option>`).join('')}${at || !s ? '' : `<option value="+" selected>${esc(s)} (a new subject)</option>`}</select></label>`}</div>
      <div class="row"><button type="button" id="shAdd">Add to my decks</button><button type="button" class="ghost" data-x>No thanks</button></div>`}`;
}
function open() { dlg.innerHTML = body(); popUp(dlg); dlg.scrollTop = 0; $('shTitle').focus({preventScroll:true}); }
/* puts it in your decks and opens it. k: one of your subjects, or '+' for the one it came with */
async function add(k) {
  const d = D, key = k === '+' ? await addSubject(subject(), true) : k, id = newDeck({n:d.n, k:key}); addCards(id, d.cards);
  D = null; waiting = false; popDown(dlg); clear(); refresh(); openCards(id);
  notice(`${d.n} is in your decks.`, () => { deleteDeck(id); refresh(); openCards(); });
}
/* called when setup finishes: true if there was a deck to put in, so it's what you see first */
export function arrive() { if (!waiting || !D) return false; add(place() || (subject() ? '+' : KEYS[0])); return true; }
/* the name of the deck that's waiting for you to pick your subjects */
export const coming = () => waiting && D ? D.n : '';

async function look() {
  const code = deckIn(location.hash); if (!code) return;
  D = await readDeck(code); waiting = false; open();
}
export function initShared() {
  dlg = document.createElement('dialog'); dlg.className = 'sheet shd'; dlg.setAttribute('aria-labelledby', 'shTitle'); document.body.append(dlg);
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target === dlg || b?.dataset.x != null) popDown(dlg);
    else if (b?.id === 'shAdd') { b.disabled = true; add($('shK')?.value || KEYS[0]); }
    else if (b?.id === 'shOpen') { D = null; popDown(dlg); clear(); openCards(b.dataset.id); }
    else if (b?.id === 'shStart') { waiting = true; popDown(dlg); openPicker(); }
  });
  dlg.addEventListener('close', () => { if (!waiting) { D = null; clear(); } });
  addEventListener('hashchange', look); look();
}
