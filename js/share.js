/* Sending things to a friend: a deck you made, or a quiz round for them to beat.
   - A link. The cards travel inside the link itself, squeezed small, after the #. Browsers never send that part to a server,
     so nothing is uploaded, and only someone who has the link can read it. js/views/shared.js shows the deck in a link and
     adds it to your own.
   - As text: a line for each card with a tab between its question and answer, the way Quizlet and Anki do it.
   - A challenge's link works the same way: js/views/beat.js sends and opens them.
   Your scores, notes and anything else stay out of a deck's. What's in a link was written by someone else, so readDeck takes only
   words from it, cut to the usual lengths, and they're escaped wherever they're drawn, like everything you type. */
import { SUBJ, cardById } from './course.js';
import { S } from './store.js';
import { CATALOGUE } from './boards.js';
import { deckById, MAX_NAME } from './decks.js';
import { MAX_Q, MAX_A } from './parsecards.js';
import { allWrong, wrongFor } from './wrong.js';
import { sfx } from './sound.js';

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
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
/* {n: its name, k: a subject Swotbook knows, or s: the name of another, cards}, or null if the link was cut short or isn't one */
export async function readDeck(code) {
  try {
    const [v, n, k, s, list] = JSON.parse(await unpack(code)); if (v !== 1 || !Array.isArray(list)) return null;
    const cards = list.slice(0, MAX_CARDS).filter(Array.isArray).map(([q, a, ...w]) => { w = w.slice(0, 3).map(x => str(x, MAX_A)).filter(Boolean); return {q:str(q, MAX_Q).replace(/\s*\n\s*/g, ' '), a:str(a, MAX_A), ...(w.length === 3 ? {w} : {})}; }).filter(c => c.q && c.a);
    return cards.length ? {n:str(n, MAX_NAME).replace(/\s+/g, ' ') || 'Shared deck', k:Object.hasOwn(CATALOGUE, k) ? k : '', s:str(s, 40).replace(/\s+/g, ' '), cards} : null;
  } catch (_) { return null; }
}

/* ---------- a challenge's link ---------- */
/* The questions of a quiz round and how you did. The built-in cards go as their ids, so the link is short enough for any
   message. Cards you made travel inside it, with the options they had.
   [version, its id, 1 if it's a score sent back, what it's on, subject's key, marks: '1101…', built-in: [[start of some ids, place, place…]…],
   your own: [[subject's key, question, answer, wrong answers…]…]]. The marks are in the order of the questions after that */
/* list: the round's [{c, opts, right, ok}] */
export function forLink(list) {
  const by = new Map(), own = [], got = it => it.ok ? '1' : '0';
  for (const it of list) {
    const m = /^([bp]:.+):(\d+)$/.exec(it.c.id);
    if (m) { if (!by.has(m[1])) by.set(m[1], []); by.get(m[1]).push([+m[2], got(it)]); }
    else own.push([[CATALOGUE[it.c.k] ? it.c.k : '', it.c.q, it.opts[it.right], ...it.opts.filter((_, j) => j !== it.right)], got(it)]);
  }
  return {refs:[...by].map(([p, L]) => [p, ...L.map(x => x[0])]), own:own.map(x => x[0]), marks:[...[...by.values()].flat(), ...own].map(x => x[1]).join('')};
}
export const beatLink = async B => `${location.origin}${location.pathname}#beat=` + await pack(JSON.stringify([1, B.id, B.back ? 1 : 0, B.t, B.k, B.marks, B.refs, B.own]));
export const beatIn = text => /#beat=([zp][\w-]{8,})/.exec(text || '')?.[1] || '';
/* {id, back, t, k, marks, refs, own}, or null if the link was cut short or isn't one */
export async function readBeat(code) {
  try {
    const [v, id, back, t, k, marks, refs, own] = JSON.parse(await unpack(code)), subj = k => Object.hasOwn(CATALOGUE, k) ? k : '';
    if (v !== 1 || !/^[a-z0-9]{4,24}$/.test(id) || !/^[01]{3,20}$/.test(marks) || !Array.isArray(refs) || !Array.isArray(own)) return null;
    const R = refs.filter(Array.isArray).map(([p, ...n]) => [str(p, 120), ...n.filter(i => Number.isInteger(i) && i >= 0)]);
    const O = own.filter(Array.isArray).map(([k, q, a, ...w]) => [subj(k), str(q, MAX_Q).replace(/\s*\n\s*/g, ' '), str(a, MAX_A), ...w.slice(0, 3).map(x => str(x, MAX_A))]);
    if (R.reduce((n, x) => n + x.length - 1, O.length) !== marks.length) return null;
    return {id:String(id), back:!!back, t:str(t, MAX_NAME).replace(/\s+/g, ' '), k:subj(k), marks:String(marks), refs:R, own:O};
  } catch (_) { return null; }
}
/* its questions: [{c: the card, w: its wrong answers, at: its place in the marks}], or null if they didn't load */
export async function beatCards(B) {
  try {
    const got = await Promise.all(B.refs.flatMap(([p, ...n]) => n.map(i => cardById(p + ':' + i))));
    await allWrong([...new Set(got.filter(Boolean).map(c => c.k))]);
    const L = [...got.map(c => c && {c, w:wrongFor(c)}), ...B.own.map(([k, q, a, ...w]) => ({c:{id:'', k, q, a}, w:w.filter(Boolean)}))].map((x, at) => x && {...x, at}).filter(x => x?.c.q && x.c.a && x.w?.length);
    return L.length >= 3 ? L : null;
  } catch (_) { return null; }
}

/* ---------- sending it ---------- */
/* A phone has a sheet for that. Anywhere else it's copied, or put in a box to copy by hand if the browser won't let us.
   said: where to say so · t: what to copy, if it isn't the words and the link. Gives 'sent', 'copied', or '' if you changed your mind */
export const phone = () => !!navigator.share && matchMedia('(pointer:coarse)').matches;
export async function copy(t, said, done) {
  try { await navigator.clipboard.writeText(t); said.textContent = done; sfx('tick'); }
  catch (_) { said.innerHTML = '<label>Copy it from here<textarea rows="3" readonly></textarea></label>'; const b = said.querySelector('textarea'); b.value = t; b.focus(); b.select(); }
}
export async function send(o, said, done, t = `${o.text} ${o.url}`) {
  if (phone()) { try { await navigator.share(o); sfx('sent'); return 'sent'; } catch (e) { if (e?.name === 'AbortError') return ''; } }
  await copy(t, said, done); return 'copied';
}
