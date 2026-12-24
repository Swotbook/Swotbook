/* Filling in your school timetable: choose a subject, then tap its lessons. It opens from Homework, from the form for adding some,
   from the lessons on Today and from search. The working out (which week it is, your next lesson, days off) is in js/lessons.js.
   lessonRow() is one day's lessons in a line, for Today and the calendar. */
import { $, esc, iso, parseISO, addDays, today, T0 } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, putPrefs, refresh } from '../store.js';
import { lessons, lessonsOn, weekAB, backAt, showDay, span, dayName, PERIODS, FEWEST, MOST } from '../lessons.js';
import { popUp, popDown } from '../router.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], narrow = matchMedia('(max-width: 600px)'), tiny = matchMedia('(max-width: 360px)');
const SHORT = {ge:'Geog', ch:'Chem', ps:'Psych'}, name = k => narrow.matches && SHORT[k] || tiny.matches && {bi:'Bio', ph:'Phys'}[k] || SUBJ[k].name;

/* ---------- a day's lessons ---------- */
/* in order, with the free periods between them, and how much homework is due in each */
export function lessonRow(d) {
  const L = lessonsOn(d); if (!L?.length) return ''; const said = new Set();
  return `<ul class="ls-r">${L.map(x => {
    if (!x.k) return `<li class="free"><b>${span(x)}</b>Free</li>`;
    const n = said.has(x.k) ? 0 : S.hw.filter(h => !h.done && h.due === d && h.subj === x.k).length; said.add(x.k);
    return `<li style="--c:var(--${x.k})"><b>${span(x)}</b><span class="sw"></span>${esc(SUBJ[x.k].name)}${n ? `<em>${n} due</em>` : ''}</li>`;
  }).join('')}</ul>`;
}
export const weekName = d => lessons()?.b ? `Week ${weekAB(d).toUpperCase()}` : '';
/* the next school day, at the top of Coming up on Today */
export function lessonDay() {
  const d = showDay(); if (!d) return ''; const n = dayName(d), w = weekName(d);
  return `<section class="ls-day" aria-labelledby="lsD"><div class="ls-h"><h4 id="lsD">${esc(n[0].toUpperCase() + n.slice(1))}’s lessons${w ? `<span>${w}</span>` : ''}</h4><button type="button" class="lk" data-lessons>Change</button></div>${lessonRow(d)}</section>`;
}

/* ---------- filling it in ---------- */
/* F: n periods a day, a and b the two weeks, two: it takes two weeks to come round, wk the week showing, is: which week the next
   school week is, k the subject you're putting in, had: there's one already, then: what to do once it's saved, new: something's
   been changed. draft: what was in it when it was closed without saving, as that's a lot of tapping to lose */
let dlg = null, F = null, draft = null;
const blank = () => DAYS.map(() => []), copy = g => DAYS.map((_, i) => [...(g?.[i] || [])]);
export function openLessons(o = {}) {
  if (!KEYS.length) return;
  const L = lessons(), was = S.prefs.les;
  F = draft ? {...draft, had:!!L, k:KEYS.includes(o.k || draft.k) ? o.k || draft.k : KEYS[0], then:o.then} : {n:Math.min(MOST, Math.max(FEWEST, was?.n || PERIODS)), a:L ? copy(L.a) : blank(), b:L?.b ? copy(L.b) : null, two:!!was?.b, wk:'a', is:weekAB(backAt()), k:KEYS.includes(o.k) ? o.k : KEYS[0], had:!!L, then:o.then};
  if (F.two && !F.b) F.b = blank(); if (F.two && L && !draft) F.wk = F.is;
  draw(); popUp(dlg); dlg.scrollTop = 0; $('lsT').focus({preventScroll:true});
}
const cell = (d, p) => {
  const k = F[F.wk][d][p], on = !!SUBJ[k];
  return `<button type="button" data-ls="${d}-${p}" aria-pressed="${on}" aria-label="${DAYS[d]}, period ${p + 1}: ${on ? esc(SUBJ[k].name) : 'free'}"${on ? ` style="--c:var(--${k})"` : ''}>${on ? `<span>${esc(name(k))}</span>` : ''}</button>`;
};
const grid = () => `<table class="ls-g"><thead><tr><td></td>${DAYS.map(d => `<th scope="col"><abbr title="${d}">${d.slice(0, 3)}</abbr></th>`).join('')}</tr></thead>
  <tbody>${Array.from({length:F.n}, (_, p) => `<tr><th scope="row"><span class="sr">Period </span>${p + 1}</th>${DAYS.map((_, d) => `<td>${cell(d, p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const seg = (id, on, label) => `<div class="seg" role="group" aria-label="${label}">${['a', 'b'].map(w => `<button type="button" data-${id}="${w}" aria-pressed="${on === w}">Week ${w.toUpperCase()}</button>`).join('')}</div>`;
/* the week you'll next be in school, in words: that's the one you'd know is A or B */
function which() {
  const d = parseISO(backAt()), m = addDays(d, -((d.getDay() + 6) % 7)), t = addDays(today(), -((today().getDay() + 6) % 7)), n = Math.round((m - t) / 6048e5);
  return n === 0 ? 'This week is' : n === 1 ? 'Next week is' : `The week of ${m.toLocaleDateString('en-GB', {day:'numeric', month:'long'})} is`;
}
function draw() {
  dlg.innerHTML = `<form id="lsF" novalidate><div class="sh-top"><div class="sh-head"><h2 id="lsT" tabindex="-1">Your lessons</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>
    <div class="ad-body"><p class="note">${F.new && draft ? '<b>Not saved yet.</b> ' : ''}Choose a subject, then tap its lessons. Tap one again to clear it.</p>
      <div class="nw-pills" role="group" aria-label="Subject">${KEYS.map(k => `<button type="button" data-lk="${esc(k)}" aria-pressed="${F.k === k}" style="--c:var(--${esc(k)})"><span class="sw"></span>${esc(SUBJ[k].name)}</button>`).join('')}</div>
      ${F.two ? seg('lw', F.wk, 'Week') : ''}
      <div id="lsG">${grid()}</div>
      <div class="ls-o"><span id="lsN">Periods in a day</span><span class="ls-n" role="group" aria-labelledby="lsN"><button type="button" class="ghost" data-ln="-1" aria-label="One fewer"${F.n <= FEWEST ? ' disabled' : ''}>−</button><b aria-live="polite">${F.n}</b><button type="button" class="ghost" data-ln="1" aria-label="One more"${F.n >= MOST ? ' disabled' : ''}>+</button></span></div>
      <label class="lchk"><input type="checkbox" id="lsTwo"${F.two ? ' checked' : ''}> It’s a two-week timetable</label>
      ${F.two ? `<div class="ls-o"><span>${esc(which())}</span>${seg('lb', F.is, 'Which week it is')}</div>` : ''}</div>
    <div class="ad-go"><p class="ad-err" id="lsE" role="alert"></p><div class="row"><button type="submit">Save</button>${F.had ? '<button type="button" class="ghost danger" data-lx>Remove</button>' : ''}</div></div></form>`;
}
/* draws it again with the keyboard where it was, and the page where you'd scrolled it to */
function again(sel) { const y = dlg.scrollTop; draw(); dlg.scrollTop = y; dlg.querySelector(sel)?.focus({preventScroll:true}); }
function save() {
  const keep = g => g.map(d => Array.from({length:F.n}, (_, p) => SUBJ[d[p]] ? d[p] : '')), a = keep(F.a), b = F.two ? keep(F.b) : null;
  if (![...a, ...(b || [])].some(d => d.some(Boolean))) { $('lsE').textContent = 'Tap in at least one lesson first.'; return; }
  const at = parseISO(backAt()), then = F.then, had = F.had; F.new = false; draft = null;
  S.prefs.les = {n:F.n, a, ...(b ? {b, w:iso(addDays(at, -((at.getDay() + 6) % 7))), wk:F.is} : {}), made:T0()};
  putPrefs(); shut(); refresh(); sfx('made'); then?.();
  notice(had || then ? 'Saved your lessons.' : 'Saved. Homework will now be due at your next lesson, unless you say.');
}
function remove() {
  const was = S.prefs.les; F.new = false; draft = null; delete S.prefs.les; putPrefs(); shut(); refresh(); sfx('off');
  notice('Lessons removed.', () => { S.prefs.les = was; putPrefs(); refresh(); });
}
const shut = () => popDown(dlg);

export function initLessons() {
  dlg = document.createElement('dialog'); dlg.className = 'sheet add ls'; dlg.setAttribute('aria-labelledby', 'lsT'); document.body.append(dlg);
  document.addEventListener('click', e => { if (e.target.closest?.('[data-lessons]')) openLessons(); });
  dlg.addEventListener('submit', e => { e.preventDefault(); save(); });
  /* closed without saving, however that was: it's still there when you open it again */
  dlg.addEventListener('close', () => { if (!F?.new) return; draft = F; if (!document.querySelector('dialog[open]')) notice('Your lessons aren’t saved yet.', () => openLessons(), 'Carry on'); });
  dlg.addEventListener('change', e => { if (e.target.id !== 'lsTwo') return; F.new = true; F.two = e.target.checked; if (F.two && !F.b) F.b = copy(F.a); F.wk = 'a'; again('#lsTwo'); });   // the second week starts as a copy of the first
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return shut();
    const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if (b.type !== 'submit') $('lsE').textContent = ''; if (D.ls || D.lb || D.ln) F.new = true;
    if (D.x != null) shut();
    else if (D.lk) { F.k = D.lk; dlg.querySelectorAll('[data-lk]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (D.ls) { const [d, p] = D.ls.split('-').map(Number), W = F[F.wk][d]; W[p] = W[p] === F.k ? '' : F.k; const at = b.parentNode; at.innerHTML = cell(d, p); at.firstChild.focus({preventScroll:true}); }
    else if (D.lw) { F.wk = D.lw; again(`[data-lw="${D.lw}"]`); }
    else if (D.lb) { F.is = D.lb; again(`[data-lb="${D.lb}"]`); }
    else if (D.ln) { F.n = Math.min(MOST, Math.max(FEWEST, F.n + +D.ln)); again(`[data-ln="${D.ln}"]:not(:disabled), [data-ln]:not(:disabled)`); }
    else if (D.lx != null) remove();
  });
  /* the arrow keys move around the timetable */
  dlg.addEventListener('keydown', e => {
    const D = e.target.dataset?.ls, m = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key]; if (!D || !m) return;
    const [d, p] = D.split('-').map(Number), to = dlg.querySelector(`[data-ls="${d + m[0]}-${p + m[1]}"]`); if (to) { e.preventDefault(); to.focus(); }
  });
}
