/* Sharing a deck you made.
   - A link. The cards travel inside the link itself, squeezed small, after the #. Browsers never send that part to a server,
     so nothing is uploaded, and only someone who has the link can read it. js/views/shared.js shows the deck in a link and
     adds it to your own.
   - As text: a line for each card with a tab between its question and answer, the way Quizlet and Anki do it.
   Your scores, notes and anything else stay out of both. What's in a link was written by someone else, so readDeck takes only
   words from it, cut to the usual lengths, and they're escaped wherever they're drawn, like everything you type. */
import { SUBJ } from './course.js';
import { S } from './store.js';
import { CATALOGUE } from './boards.js';
import { deckById, MAX_NAME } from './decks.js';
import { MAX_Q, MAX_A } from './parsecards.js';

const MAX_CARDS = 1000, MAX_BYTES = 3e6;
const cardsOf = id => S.my.filter(c => c.topic === id);
const flat = s => s.replace(/\t/g, ' ').replace(/([.;:,!?])?\s*\n\s*/g, (m, p) => (p || ';') + ' ').trim();
export const deckText = id => cardsOf(id).map(c => flat(c.q) + '\t' + flat(c.a)).join('\n');

/* ---------- squeezing words into a link, and back ---------- */
const to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const from64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
/* reads a stream to the end, unless it turns out to be far bigger than any deck */
async function all(stream) {
  const r = stream.getReader(), parts = []; let n = 0;
  for (;;) { const {done, value} = await r.read(); if (done) break; if ((n += value.length) > MAX_BYTES) { r.cancel().catch(() => {}); throw new Error('too big'); } parts.push(value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
/* the first letter says whether it's squeezed: older browsers can't */
async function pack(text) {
  const u = new TextEncoder().encode(text);
  return window.CompressionStream ? 'z' + to64(await all(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate')))) : 'p' + to64(u);
}
async function unpack(code) {
  const u = from64(code.slice(1));
  return new TextDecoder().decode(code[0] === 'z' ? await all(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))) : u);
}

/* ---------- a deck's link ---------- */
/* [version, name, subject's key, or the name of a subject of your own, cards: [question, answer, and any wrong answers for quizzes]] */
export async function deckLink(id) {
  const d = deckById(id), made = !!CATALOGUE[d.k];
  return `${location.origin}${location.pathname}#deck=` + await pack(JSON.stringify([1, d.n, made ? d.k : '', made || d.k === 'own' ? '' : SUBJ[d.k]?.name || '', cardsOf(id).map(c => [c.q, c.a, ...(c.w || [])])]));
}
/* the deck part of a link, from an address or anything pasted, or '' */
export const deckIn = text => /#deck=([zp][\w-]{8,})/.exec(text || '')?.[1] || '';
/* {n: its name, k: a subject Swotbook knows, or s: the name of another, cards}, or null if the link was cut short or isn't one */
export async function readDeck(code) {
  const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
  try {
    const [v, n, k, s, list] = JSON.parse(await unpack(code)); if (v !== 1 || !Array.isArray(list)) return null;
    const cards = list.slice(0, MAX_CARDS).filter(Array.isArray).map(([q, a, ...w]) => { w = w.slice(0, 3).map(x => str(x, MAX_A)).filter(Boolean); return {q:str(q, MAX_Q).replace(/\s*\n\s*/g, ' '), a:str(a, MAX_A), ...(w.length === 3 ? {w} : {})}; }).filter(c => c.q && c.a);
    return cards.length ? {n:str(n, MAX_NAME).replace(/\s+/g, ' ') || 'Shared deck', k:Object.hasOwn(CATALOGUE, k) ? k : '', s:str(s, 40).replace(/\s+/g, ' '), cards} : null;
  } catch (_) { return null; }
}
