/* Match: five questions and their five answers, all mixed up. Tap one, then its partner, against the clock.
   A wrong pair adds 2 seconds. It's for fun and for warming up: it doesn't change when your flashcards come back.
   The best time for each set of decks is kept on this device. */
import { $, emit, esc, uid, T0 } from '../util.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { poolFor, scIds, short, shuffle } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { reduced, confetti } from '../motion.js';
import { xpNow, gain, matchLeft } from '../xp.js';
import { sfx } from '../sound.js';
import { show, lines } from '../maths.js';

const N = 5, SLIP = 2000, BK = 'swotbook-match';
const norm = s => String(s).trim().toLowerCase().replace(/[.\s]+$/, '');
/* cards that fit on a tile, with no two questions or answers the same */
function fits(sc) {
  const q = new Set(), a = new Set();
  return shuffle([...poolFor(sc)]).filter(c => {
    const x = norm(c.q), y = norm(short(c));
    if (!x || !y || c.q.length > 95 || short(c).length > 80 || q.has(x) || a.has(y)) return false;
    q.add(x); a.add(y); return true;
  });
}
export const canMatch = sc => fits(sc).length >= N;

const bests = () => { try { return JSON.parse(localStorage.getItem(BK)) || {}; } catch (e) { return {}; } };
const secs = ms => (ms / 1000).toFixed(1) + 's';

/* M: the round. pairs: the cards · as: the order of the answers · sel: the tile picked, [side, i] · miss: cards you slipped on */
let M = null, tick = 0;
export function startMatch(sc, from) {
  const pairs = fits(sc).slice(0, N); if (pairs.length < N) return;
  M = {sc, from:from || 'cards', pairs, as:shuffle(pairs.map((_, i) => i)), sel:null, got:new Set(), miss:new Set(), slips:0, t0:performance.now(), ms:0};
  go('match'); render(); clearInterval(tick); tick = setInterval(clock, 100);
}
const now = () => performance.now() - M.t0 + M.slips * SLIP;
function clock() { if (!M || M.ms) return clearInterval(tick); const el = $('mtTime'); if (el) el.textContent = secs(now()); }

const title = () => { const ids = scIds(M.sc); return ids ? topicLabel(ids[0]) + (ids.length > 1 ? ` and ${ids.length - 1} more` : '') : 'All your cards'; };
function render() {
  const tile = (side, i, t, k) => `<button type="button" class="mt-t" data-s="${side}" data-i="${i}"><span class="sr">${side === 'q' ? 'Question' : 'Answer'}: </span><span>${show(t, k)}</span></button>`;
  $('mtBox').innerHTML = `<div class="sbar"><button type="button" class="ghost x" id="mtEnd">End</button><b class="mt-name">${esc(title())}</b><span class="mt-time" id="mtTime" aria-hidden="true">0.0s</span></div>
    <p class="note mt-tip">Tap a question, then its answer.</p>
    <div class="mt-grid">${M.pairs.map((c, i) => tile('q', i, c.q, c.k) + tile('a', M.as[i], short(M.pairs[M.as[i]]), M.pairs[M.as[i]].k)).join('')}</div>
    <p class="sr" id="mtSay" role="status"></p>`;
}
const tileOf = (s, i) => $('mtBox').querySelector(`.mt-t[data-s="${s}"][data-i="${i}"]`);
const say = t => { const el = $('mtSay'); if (el) el.textContent = t; };
function choose(b) {
  if (!M || M.ms) return;
  const s = b.dataset.s, i = +b.dataset.i;
  if (M.got.has(i)) return;
  if (!M.sel || M.sel[0] === s) {   // the first tile, or a change of mind
    if (M.sel) tileOf(...M.sel).classList.remove('on');
    const same = M.sel && M.sel[1] === i; M.sel = same ? null : [s, i]; b.classList.toggle('on', !same); return;
  }
  const o = tileOf(...M.sel), j = M.sel[1]; M.sel = null; o.classList.remove('on');
  if (i === j) {
    M.got.add(i); [b, o].forEach(t => { t.classList.add('ok'); t.disabled = true; });
    if (M.got.size < N) { sfx('right'); say(`Right. ${N - M.got.size} to go.`); } else finish();
  } else {
    M.slips++; M.miss.add(i).add(j); sfx('wrong'); say('Not a pair. 2 seconds added.');
    [b, o].forEach(t => { t.classList.remove('no'); void t.offsetWidth; t.classList.add('no'); setTimeout(() => t.classList.remove('no'), 450); });
    clock();
  }
}
function finish() {
  M.ms = now(); clearInterval(tick);
  const all = bests(), old = all[M.sc], best = !old || M.ms < old, ok = N - M.miss.size;
  if (best) { all[M.sc] = Math.round(M.ms); try { localStorage.setItem(BK, JSON.stringify(all)); } catch (e) {} }
  const x = Math.min(ok, matchLeft()), b = xpNow(), z = {id:uid(), d:T0(), at:Date.now(), sc:M.sc, g:'match', n:N, ok, best:0, x, fin:false};
  S.qz.push(z); put('z-' + z.id, z);
  const weak = [...M.miss].map(i => M.pairs[i]);
  setTimeout(() => {
    if (!M?.ms) return;
    $('mtBox').innerHTML = `<div class="qcard mt-end"><p class="note">${best && old ? 'New best time' : best ? 'Your first time on this one' : `Best ${secs(old)}`}</p>
      <h2 id="mtDone" tabindex="-1">${secs(M.ms)}</h2><p class="note">${M.slips ? `${M.slips} ${M.slips === 1 ? 'slip' : 'slips'}, ${M.slips * 2} seconds added.` : 'No slips.'}${x ? ` +${x} XP` : ''}</p>
      ${weak.length ? `<h3>Worth another look</h3><ul class="mt-weak">${weak.map(c => `<li><b>${show(c.q, c.k)}</b><span>${lines(short(c), c.k)}</span></li>`).join('')}</ul>` : ''}
      <div class="row"><button type="button" id="mtAgain">Play again</button><button type="button" class="ghost" id="mtBack">Done</button></div></div>`;
    $('mtDone').focus({preventScroll:true}); if (best) { confetti($('mtDone'), 22); sfx('level'); } else sfx('land');
    gain(b, $('mtDone')); refresh(); emit('match-done', {best:best && !!old, slips:M.slips});
  }, reduced() ? 0 : 420);
}
const leave = () => { const f = M?.from || 'cards'; M = null; clearInterval(tick); go(f); };

export function initMatch() {
  setGuard(t => { if (t === 'match' && !M) return 'cards'; if (t !== 'match') { M = null; clearInterval(tick); } return t; });
  setNavFor(t => t === 'match' ? M?.from || 'cards' : t);
  $('mtBox').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('mt-t')) choose(b);
    else if (b.id === 'mtAgain') startMatch(M.sc, M.from);
    else if (b.id === 'mtEnd' || b.id === 'mtBack') leave();
  });
}
