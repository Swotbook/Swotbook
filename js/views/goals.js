/* Your goals: the grade you're aiming for in each subject and the one you're getting now, at the top of Goals and exams. The sums
   are in js/journey.js. Before there are any, one button asks for them all in two short steps. After that, tapping a subject
   opens its page of grades: change the goal, add a new grade, or look back at where each one came from.
   Also here: the line about this week's topics on Today, the offer to mark a topic green after a good round on it, and what's
   said when a topic turns green or a grade goes up. */
import { $, esc, T0, emit } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, putPrefs, refresh, topicLabel } from '../store.js';
import { SCALE, rank, aimOf, setAim, hasAim, why, setWhy, gradesOf, nowOf, setGrade, toGo, isGreen, rate, thisWeek, hasPapers } from '../journey.js';
import { paperName, pct, dayOf } from '../papers.js';
import { allOver } from '../prep.js';
import { celebrate, notice } from '../xp.js';
import { confetti } from '../motion.js';
import { go, popUp, popDown } from '../router.js';
import { sfx } from '../sound.js';
import { openPapers } from './questionbank.js';
import { openPrep } from './prep.js';

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5c4-2.5 7 2.5 12 0v9c-5 2.5-8-2.5-12 0"/></svg>';
const AIMS = ['A*', 'A', 'B', 'C', 'D', 'E'], GOT = [...AIMS, 'U'];
const touch = matchMedia('(pointer: coarse)');
export const grades = n => `${n === 1 ? 'One' : n} grade${n === 1 ? '' : 's'}`;

/* where each exam board keeps its grade boundaries: they're different every year, so they're looked up, not kept here */
const BOUNDS = {edexcel:['Edexcel', 'https://qualifications.pearson.com/grade-boundaries'], aqa:['AQA', 'https://www.aqa.org.uk/exams-administration/results-days/grade-boundaries'], ocr:['OCR', 'https://www.ocr.org.uk/grade-boundaries']};
export function boundsLink(k, cls = 'lk') { const b = hasPapers(k) && BOUNDS[String(S.prefs.course?.[k] || '').split('-')[0]]; return b ? `<a class="${cls}" href="${b[1]}" target="_blank" rel="noopener">${b[0]} grade boundaries ↗</a>` : ''; }

/* ---------- the panel ---------- */
/* the grades from E to A* as a line: where you started, where you are now, and the one you're aiming for */
function ladder(k) {
  const L = gradesOf(k), now = L.at(-1)?.g || '', aim = aimOf(k), G = L.some(x => x.g === 'U') ? SCALE : SCALE.slice(1), at = g => G.indexOf(g) / (G.length - 1) * 100;
  const low = now ? L.reduce((a, x) => rank(x.g) < rank(a) ? x.g : a, now) : '', a = now ? at(now) : 0, b = aim ? at(aim) : 0, bar = (c, x, y) => y > x ? `<i class="${c}" style="left:${x}%;width:${y - x}%"></i>` : '';
  return `<span class="gl-s" aria-hidden="true">${now ? bar('gl-w', at(low), a) + (aim ? bar('gl-g', a, b) : '') : ''}${G.map(g => `<i class="gl-t" style="left:${at(g)}%">${g}</i>`).join('')}${aim && aim !== now ? `<b class="gl-a" style="left:${b}%">${aim}</b>` : ''}${now ? `<b class="gl-o${aim && a >= b ? ' ok' : ''}" style="left:${a}%">${now}</b>` : ''}</span>`;
}
function state(k) {
  const n = nowOf(k), a = aimOf(k), left = toGo(k);
  return !a ? '<span class="lk">Set a goal</span>' : !n ? '<span class="lk">Add your grade</span>' : left ? allOver() ? '' : `${grades(left)} to go` : rank(n.g) > rank(a) ? 'Past your goal' : 'You’re there';
}
const said = k => { const n = nowOf(k), a = aimOf(k); return [n && `${n.g} now`, a && `aiming for ${a}`].filter(Boolean).join(', '); };
export function goalsPanel() {
  if (!KEYS.length) return '';
  if (!hasAim()) return `<div class="panel ex-tip gl-new"><div><b>What grades do you want?</b><p>Say what you’re aiming for and what you’re getting now. You’ll see how far there is to go, and what each week needs to get you there.</p></div><button type="button" data-goals>Set your goals</button></div>`;
  return `<section class="panel gl" aria-labelledby="glH"><div class="td-h"><div><h3 id="glH">Your goals</h3>${why() ? `<p class="note">${esc(why())}</p>` : ''}</div><button type="button" class="ghost x" data-goals>Change</button></div>
    <ul>${KEYS.map(k => `<li style="--c:var(--${k})"><button type="button" class="gl-r" data-glk="${k}"><span class="gl-n"><span class="sw"></span>${esc(SUBJ[k].name)}</span><span class="sr">${said(k) || 'No goal yet'}.</span><span class="gl-m">${state(k)}</span>${ladder(k)}</button></li>`).join('')}</ul></section>`;
}

/* ---------- on Today ---------- */
/* one line in This week: how many of this week's topics have turned green, or where to set your goals */
export function goalRow() {
  if (!KEYS.length) return '';
  if (!hasAim()) return S.prefs.aims === 'no' ? '' : `<div class="td-gl"><button type="button" class="dkrow" data-goals>${FLAG}<span class="dk-t">Set your goal grades</span>${CHEV}</button><button type="button" class="hicon" data-goalsno aria-label="Don’t ask again">${X}</button></div>`;
  const w = thisWeek(); if (!w || !w.n) return '';
  const all = w.got >= w.n, what = w.kind === 'papers' ? `past paper${w.n === 1 ? '' : 's'} done` : `topic${w.n === 1 ? '' : 's'} turned green`;
  return `<div class="td-gl"><button type="button" class="dkrow" data-go="exams"><span class="dk-ring" style="--c:var(--tint);--p:${Math.round(Math.min(1, w.got / w.n) * 100)}" aria-hidden="true"></span><span class="dk-t">${all ? `All ${w.n > 1 ? w.n + ' ' : ''}` : `${w.got} of ${w.n} `}${what}</span>${CHEV}</button></div>`;
}

/* ---------- setting them all ---------- */
let dlg = null, F = null;
/* F: all: every subject, a step at a time {i: 0 what you're aiming for, 1 what you're getting, aim, now, why, first, got: they're
   your results} · or k: one
   subject's grades, had: the grade it had when you opened it, was: the last one from before today, off: [day, grade] you've just
   deleted */
const pills = (k, L, on) => `<div class="gl-p">${L.map(g => `<button type="button" data-gk="${k}" data-g="${g}" aria-pressed="${on === g}">${g}</button>`).join('')}</div>`;
const src = x => x.s ? x.s.ev ? x.s.pp?.n || 'Class test' : paperName(x.s) || 'Past paper' : '';
function form() {
  const i = F.i;
  return `<form id="glF" novalidate><div class="sh-top"><div class="sh-head"><h2 id="glT" tabindex="-1">${F.got ? 'What did you get?' : i ? 'What are you getting now?' : 'What are you aiming for?'}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>
    <div class="ad-body"><p class="note">${F.got ? 'Your A level results.' : i ? 'Your last mock, test or predicted grade. Leave any you’re not sure of.' : 'The grade you want in each subject. You can change them whenever you like.'}</p>
      ${KEYS.map(k => { const from = i && !F.got && nowOf(k)?.s; return `<div class="gl-q" role="group" aria-labelledby="gq-${k}" style="--c:var(--${k})"><span class="ad-l" id="gq-${k}"><span class="sw"></span>${esc(SUBJ[k].name)}${from ? `<em>${esc(src(nowOf(k)))}</em>` : ''}</span>${pills(k, i ? GOT : AIMS, (i ? F.now : F.aim)[k])}</div>`; }).join('')}
      ${i ? '' : `<label class="ad-what">What are they for? (optional)<input id="glW" maxlength="60" autocomplete="off" enterkeyhint="next" placeholder="e.g. Engineering at Leeds" value="${esc(F.why)}"></label>`}</div>
    <div class="ad-go"><p class="ad-err" id="glE" role="alert"></p><div class="row"><button type="submit">${i ? 'Done' : 'Next'}</button>${i && !F.got ? '<button type="button" class="ghost" data-glb>Back</button>' : ''}</div></div></form>`;
}
/* one subject: its goal, its latest grade, and the ones before */
function subject() {
  const k = F.k, L = gradesOf(k), n = L.at(-1), typed = n && !n.s && n.d === T0();
  return `<div class="sh-top"><div class="sh-head"><h2 id="glT" tabindex="-1">${esc(SUBJ[k].name)}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>
    <div class="ad-body" style="--c:var(--${k})">
      <div class="gl-q" role="group" aria-labelledby="gqA"><span class="ad-l" id="gqA">Aiming for</span>${pills('aim', AIMS, aimOf(k))}</div>
      <div class="gl-q" role="group" aria-labelledby="gqN"><span class="ad-l" id="gqN">Getting now${n ? `<em>${n.s ? `${esc(src(n))}, ` : ''}${n.d === T0() ? 'today' : dayOf(n.d)}</em>` : ''}</span>${pills('now', GOT, n?.g)}</div>
      ${F.off ? `<p class="note gl-off" role="status">${F.off[1]} from ${dayOf(F.off[0])} deleted. <button type="button" class="lk" data-gu>Undo</button></p>` : ''}
      ${L.length ? `<div class="gl-h"><span class="ad-l">Your grades</span><ul class="dk-list qb-rows">${[...L].reverse().map((x, i) => {
        const t = x.s ? src(x) : 'Added by you', sub = [dayOf(x.d), x.s && pct(x.s) + '%'].filter(Boolean).join(' · ');
        return x.s ? `<li><button type="button" class="dkrow" data-gs="${esc(x.s.id)}"><b class="gl-b">${x.g}</b><span class="dk-t">${esc(t)}<em>${sub}</em></span>${CHEV}</button></li>`
          : `<li><div class="dkrow"><b class="gl-b">${x.g}</b><span class="dk-t">${t}<em>${sub}</em></span><button type="button" class="hicon" data-gx="${x.d}" aria-label="Delete this ${x.g}">${X}</button></div></li>`; }).join('')}</ul></div>` : ''}
      ${typed || !L.length ? '' : `<p class="note">Got a new grade? Tap it above and it’s added with today’s date.</p>`}
      ${boundsLink(k) ? `<p class="note">Know your mark but not the grade? Look up ${boundsLink(k)}</p>` : ''}</div>`;
}
const draw = () => { dlg.innerHTML = F.all ? form() : subject(); };
function open() {
  dlg.setAttribute('aria-labelledby', 'glT'); draw(); popUp(dlg); dlg.scrollTop = 0; sfx('sheet');
  $('glT').focus({preventScroll:true});
}
export function openGoals(i = 0, got = false) {
  if (!KEYS.length) return; const had = f => Object.fromEntries(KEYS.map(k => [k, f(k)]).filter(x => x[1]));
  F = {all:true, i, got, aim:had(aimOf), now:got ? {} : had(k => nowOf(k)?.g), why:why(), first:!hasAim()}; open();
}
export function openGoal(k) { if (!SUBJ[k]) return; F = {k, had:nowOf(k)?.g, was:gradesOf(k).filter(x => x.s || x.d !== T0()).at(-1)?.g, off:null}; open(); }
const close = () => popDown(dlg);
/* however it was closed: if the grade you've added is better than the last one, that's worth a cheer. Putting right one you typed
   earlier today isn't */
function closed() { const {k, had, was} = F || {}; F = null; if (k && nowOf(k)?.g !== had) celebrate(graded(k, was, document.querySelector(`[data-glk="${k}"] .gl-o`))); }

function next() {
  if (!F.i) {
    if (!Object.keys(F.aim).length) { $('glE').textContent = 'Choose a grade for one of them, at least.'; dlg.querySelector('[data-g]').focus({preventScroll:true}); return; }
    F.i = 1; draw(); dlg.scrollTop = 0; $('glT').focus({preventScroll:true}); sfx('tap'); return;
  }
  const up = [];
  for (const k of KEYS) { if ((F.aim[k] || '') !== aimOf(k)) setAim(k, F.aim[k]); const n = nowOf(k), g = F.now[k]; if (g && (F.got || g !== n?.g)) setGrade(k, g); else if (!g && n && !n.s && n.d === T0()) setGrade(k, ''); if (F.got) up.push(...graded(k, n?.g)); }
  if (F.why.trim() !== why()) setWhy(F.why);
  const {first} = F; F = null; close(); refresh(); if (up.length) celebrate(up); else sfx('goal'); if (document.body.dataset.tab !== 'exams') go('exams'); scrollTo({top:0, behavior:'instant'});
  if (first) { const at = $('exGoals').querySelector('.gl-a,.gl-o'); if (at) confetti(at, 24); emit('goals-set'); }
}

/* ---------- saying so ---------- */
/* a topic you've just rated green: how this week's going, if you've set your goals */
export function greened(id, at) {
  const w = hasAim() && thisWeek(); sfx('right'); if (!w || w.kind !== 'topics') return;
  if (w.got === w.n) { celebrate([['topics', `That’s this week’s goal: ${w.n === 1 ? 'one topic' : w.n + ' topics'} turned green.`]]); if (at) confetti(at, 24); }
  else if (w.got < w.n) notice(`${topicLabel(id)} is green. That’s ${w.got} of this week’s ${w.n}.`);
}
/* a grade has been added: was is the one you had before it. What to celebrate, if it's gone up (for celebrate() in js/xp.js) */
export function graded(k, was, at) {
  const n = nowOf(k)?.g, a = aimOf(k); if (!was || !n || rank(n) <= rank(was)) return [];
  const hit = a && rank(n) >= rank(a) && rank(was) < rank(a), left = toGo(k), name = SUBJ[k].name;
  if (at) confetti(at, hit ? 40 : 20);
  return [hit ? ['level', `You’ve got the grade you were aiming for in ${name}: ${/^[AEU]/.test(n) ? 'an' : 'a'} ${n}!`] : ['goal', `Up from ${was} to ${n} in ${name}.${left ? ` ${grades(left)} to go.` : ''}`]];
}
/* after a good round on one topic: is it green now? */
export const greenAsk = (id, good) => good && topicRef(id) && !isGreen(id) ? `<p class="gr-ask"><span>Happy with ${esc(topicLabel(id))} now?</span><button type="button" class="ghost x" data-green="${esc(id)}"><span class="dot r3"></span>Mark it green</button></p>` : '';

export function initGoals() {
  dlg = document.createElement('dialog'); dlg.className = 'sheet add gls'; document.body.append(dlg);
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-x]')) return close();
    const b = e.target.closest('button'), D = b?.dataset; if (!b || !F) return;
    if (D.gk) {
      const press = () => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b && x.getAttribute('aria-pressed') !== 'true')); };
      if (F.all) { press(); const o = F.i ? F.now : F.aim, on = b.getAttribute('aria-pressed') === 'true'; if (on) o[D.gk] = D.g; else delete o[D.gk]; $('glE').textContent = ''; sfx('tap'); return; }
      const k = F.k, was = nowOf(k); F.off = null; sfx('tap');
      if (D.gk === 'aim') setAim(k, aimOf(k) === D.g ? '' : D.g); else setGrade(k, was && !was.s && was.d === T0() && was.g === D.g ? '' : D.g);
      again(`[data-gk="${D.gk}"][data-g="${D.g}"]`);
    }
    else if (D.glb != null) { F.i = 0; draw(); dlg.scrollTop = 0; $('glT').focus({preventScroll:true}); }
    else if (D.gx) { F.off = [D.gx, S.prefs.grades?.[F.k]?.find(x => x[0] === D.gx)?.[1]]; setGrade(F.k, '', D.gx); sfx('off'); again('[data-gu]'); }
    else if (D.gu != null) { const [d, g] = F.off; F.off = null; setGrade(F.k, g, d); again(`[data-gx="${d}"]`); }
    else if (D.gs) { const s = S.sess.find(x => x.id === D.gs); if (!s) return; close(); if (s.ev && openPrep(s.ev, 'exams')) return; openPapers({k:s.subj, ...(s.pp?.e ? {e:s.pp.e, y:s.pp.y} : {id:s.id})}); }
  });
  const again = to => { const y = dlg.scrollTop; refresh(); draw(); dlg.scrollTop = y; dlg.querySelector(to)?.focus({preventScroll:true}); };
  dlg.addEventListener('close', closed);
  dlg.addEventListener('input', e => { if (e.target.id === 'glW' && F) F.why = e.target.value; });
  dlg.addEventListener('submit', e => { e.preventDefault(); if (F?.all) next(); });
  /* the buttons that open it, wherever they are */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-goals],[data-goalsno],[data-glk],[data-green]'), D = b?.dataset; if (!b) return;
    if (D.goals != null) openGoals(D.goals === 'got' ? 1 : 0, D.goals === 'got'); else if (D.glk) openGoal(D.glk);
    else if (D.goalsno != null) { S.prefs.aims = 'no'; putPrefs(); refresh(); notice('OK. You can set them any time in Goals and exams.', () => { delete S.prefs.aims; putPrefs(); refresh(); }); }
    else if (D.green) { const p = b.closest('.gr-ask'), id = D.green; rate({[id]:3}); refresh(); if (p) p.innerHTML = `<span class="dot r3"></span>${esc(topicLabel(id))} is green.`; greened(id, p); }
  });
}
