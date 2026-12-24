/* Challenges. After a quiz, its questions and your score go to a friend as a link, and they try to beat it. They don't need an
   account, or to have chosen their subjects: it's a round to play and nothing else. What they send back is the same link with
   their score in place of yours. So nothing is kept anywhere but in the links and, on each device, the scores its owner got
   (swotbook-beat), which is how it knows a friend's answer from a new challenge, in a group chat as well.
   js/share.js makes and reads the links, and js/views/quiz.js plays the round. Marks are written '1101…': one for each question,
   in the order they have in the link. */
import { $, esc, uid } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { CATALOGUE } from '../boards.js';
import { S, topicLabel } from '../store.js';
import { short } from '../srs.js';
import { beatIn, readBeat, beatCards, beatLink, forLink, send } from '../share.js';
import { load, keep } from '../local.js';
import { popUp, popDown, dealtWith } from '../router.js';
import { show, lines } from '../maths.js';
import { startBeat, startQuiz, quizCards } from './quiz.js';

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const YES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>', NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
export const right = m => [...m].filter(x => x === '1').length;
const result = (me, them) => me > them ? `You win, ${me} to ${them}` : me < them ? `They win, ${them} to ${me}` : `It’s a draw, ${me} each`;

/* ---------- the scores you got, on this device ---------- */
const BK = 'swotbook-beat', MOST = 40;
const saved = () => { const o = load(BK); return o && typeof o === 'object' ? o : {}; };
/* x: {m: your marks, own: 1 if you sent it, sc: what the round was on} */
function remember(id, x) { keep(BK, Object.fromEntries(Object.entries({...saved(), [id]:{...x, at:Date.now()}}).sort((a, b) => (+b[1]?.at || 0) - (+a[1]?.at || 0)).slice(0, MOST))); }
function known(B) { const o = saved(), r = Object.hasOwn(o, B.id) ? o[B.id] : null; return r && typeof r.m === 'string' && r.m.length === B.marks.length ? r : null; }

/* ---------- on the finish screen of a quiz ---------- */
/* L: its link, once that's made: {q: the round, url, text, id, m, own}. It has to be ready before you tap, or a phone won't let us open its share sheet */
let L = null;
export const canSend = Q => !window.claude && !Q.check && Q.list.length >= 4;
const button = (id, t, cls = '') => `<button type="button" id="${id}"${cls && ` class="${cls}"`} ${L?.url ? '' : 'disabled'}>${t}</button>`;
export const beatButton = () => button('qzBeat', 'Challenge a friend', 'ghost');
/* what the round was on: its topic, or its subject, or '' for a mix. Everything in it says the same if it's only on one thing */
const one = (list, f) => { const s = new Set(list.map(f)); return s.size === 1 ? [...s][0] || '' : ''; };
const about = list => { const t = one(list, x => x.c.topic), k = one(list, x => x.c.k); return {k:CATALOGUE[k] ? k : '', t:t ? topicLabel(t) : SUBJ[k]?.name || ''}; };
/* called as the finish screen is drawn */
export async function readyLink(Q) {
  const B = Q.beat, me = L = {q:Q}, n = B ? B.marks.length : Q.list.length, got = B ? right(Q.marks) : Q.ok;
  if (B) { const them = right(B.marks); me.m = Q.marks; me.id = B.id; me.sc = Q.sc; me.text = got > them ? `I got ${got} out of ${n} and you got ${them}. Rematch?` : got < them ? `You win: you got ${them} out of ${n} and I got ${got}. Rematch?` : `It’s a draw: we both got ${got} out of ${n}. Rematch?`; remember(B.id, {m:me.m, sc:Q.sc}); }
  else { const a = about(Q.list), x = forLink(Q.list); Object.assign(me, {id:uid(), m:x.marks, own:1, sc:Q.sc, about:a, x, text:`I got ${got} out of ${n}${a.t ? ` on ${a.t}` : ' in this quiz'}. Can you beat it?`}); }
  const url = await beatLink(B ? {...B, back:1, marks:me.m} : {id:me.id, back:0, ...me.about, ...me.x}).catch(() => ''); if (L !== me) return;
  me.url = url; const b = $('qzBeat'); if (b) b.disabled = !url;
}
export async function sendBeat() {
  const me = L, said = $('qzSaid'); if (!me?.url) return;
  if (me.own) remember(me.id, {m:me.m, own:1, sc:me.sc});
  const sent = await send({title:'Swotbook', text:me.text, url:me.url}, said, 'Copied. Paste it in a message to your friend.');
  if (sent === 'sent') said.textContent = me.own ? 'They get the same questions. When they’ve had a go, they can send you their score.' : '';
}

/* how you both did, question by question. The answer's there for any you got wrong */
const tick = v => v === '1' ? `<span class="y">${YES}<span class="sr">right</span></span>` : `<span class="n">${NO}<span class="sr">wrong</span></span>`;
const table = (list, me, them) => `<table class="bt"><thead><tr><th scope="col">Question</th><th scope="col">You</th><th scope="col">Them</th></tr></thead><tbody>${list.map(x =>
  `<tr><td>${show(x.c.q, x.c.k)}${me[x.at] === '1' ? '' : `<span class="bt-a">${lines(short(x.c), x.c.k)}</span>`}</td><td>${tick(me[x.at])}</td><td>${tick(them[x.at])}</td></tr>`).join('')}</tbody></table>`;
/* the finish screen of a friend's challenge */
export function beatEnd(Q, xp) {
  const m = Q.beat.marks;
  return `<p class="qzeye">${esc(Q.beat.t || 'Challenge done')}</p><h2 id="qzScore" tabindex="-1">${result(right(Q.marks), right(m))}</h2><p class="meta">Out of ${m.length}${xp ? ` · +${xp} XP` : ''}</p>
      <div class="row">${window.claude ? '' : button('qzBeat', 'Send your score back')}${again(Q.sc) ? '<button type="button" class="ghost" id="qzAgain">Rematch</button>' : ''}<button type="button" class="ghost" id="qzDone">Done</button></div><p class="note" id="qzSaid" role="status"></p>
      ${table(Q.beat.list, Q.marks, m)}
      ${Q.guest ? '<div class="block bt-new"><h4>Got exams coming up?</h4><p class="note">Swotbook is a free A level revision app: flashcards, quizzes, exam questions and a plan that runs up to your exams.</p><button type="button" id="qzJoin">Get started</button></div>' : ''}`;
}
/* a round on the same thing with new questions: only if it's something you study */
const again = sc => !!S.prefs.course && !!sc && KEYS.length > 0 && quizCards(sc) >= 4;

/* ---------- opening a link ---------- */
/* B: the challenge in it · cards: its questions, on their way */
let dlg = null, B = null, cards = null;
const clear = () => { if (beatIn(location.hash)) dealtWith(dlg); };
const top = t => `<div class="sh-top"><div class="sh-head"><h2 id="btTitle" tabindex="-1">${t}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>`;
const what = () => { const s = B.k ? CATALOGUE[B.k].name : ''; return `<div class="shd-n"${B.k ? ` style="--c:var(--${B.k})"` : ''}><b>${esc(B.t || s || 'A mix of questions')}</b><span>${s && B.t !== s ? `<i class="sw"></i>${s} · ` : ''}${B.marks.length} questions</span></div>`; };
const OK = '<button type="button" class="ghost" data-x>OK</button>';
function body() {
  if (!B) return `${top('That link didn’t work')}<p class="shd-p">Part of it may have been cut off on the way. Ask your friend to send it again.</p><div class="row"><button type="button" data-x>OK</button></div>`;
  const r = known(B), them = right(B.marks), n = B.marks.length;
  if (!r) return `${top('A friend challenged you')}${what()}<p class="shd-p bt-c">They got <b>${them} out of ${n}</b>. ${them === n ? 'Can you match it?' : 'Can you beat it?'}</p>
    ${S.prefs.course ? '' : '<p class="note">It takes a couple of minutes, and there’s nothing to sign up for.</p>'}
    <div class="row"><button type="button" id="btGo">Start</button><button type="button" class="ghost" data-x>Not now</button></div><p class="note" id="btSaid" role="status"></p>`;
  if (r.own && !B.back) return `${top('This one’s yours')}${what()}<p class="shd-p">You got ${right(r.m)} out of ${n}. Send the link to a friend and they get the same questions.</p><div class="row">${OK}</div>`;
  return `${top(result(right(r.m), them))}${what()}<div class="row">${again(r.sc) ? '<button type="button" id="btAgain">Rematch</button>' : ''}${OK}</div><div id="btTab"></div>`;
}
function open() {
  dlg.innerHTML = body(); popUp(dlg); dlg.scrollTop = 0; $('btTitle').focus({preventScroll:true});
  const me = B, r = B && known(B); if (r && $('btTab')) cards.then(list => { if (B === me && list && $('btTab')) $('btTab').innerHTML = table(list, r.m, B.marks); });
}
async function start(btn) {
  btn.disabled = true; const me = B, list = await cards; if (B !== me || !dlg.open) return;
  if (!list) { btn.disabled = false; $('btSaid').textContent = 'The questions didn’t load. Check your connection, then try again.'; cards = beatCards(B); return; }
  B = null; popDown(dlg); clear(); startBeat({...me, list});
}
async function look() {
  const code = beatIn(location.hash); if (!code) return;
  B = await readBeat(code); cards = B && beatCards(B); open();
}
export function initBeat() {
  dlg = document.createElement('dialog'); dlg.className = 'sheet shd'; dlg.setAttribute('aria-labelledby', 'btTitle'); document.body.append(dlg);
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target === dlg || b?.dataset.x != null) popDown(dlg);
    else if (b?.id === 'btGo') start(b);
    else if (b?.id === 'btAgain') { const sc = known(B)?.sc; B = null; popDown(dlg); clear(); startQuiz(sc, 'today'); }
  });
  dlg.addEventListener('close', () => { B = null; clear(); });
  addEventListener('hashchange', look); look();
}
