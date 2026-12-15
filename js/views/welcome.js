/* First visit: a short welcome, then pick your subjects, exam boards and exam year.
   The same picker opens from Settings to change them later. */
import { $, esc } from '../util.js';
import { CATALOGUE, SUBJECT_ORDER } from '../boards.js';
import { S, putPrefs } from '../store.js';
import { go } from '../router.js';
import { applyCourse } from '../setup.js';

let step = 'intro', draft = {}, year = 0, editing = false;

/* exams are in May and June: from September onwards the next sitting is next summer */
const years = () => { const d = new Date(), y = d.getFullYear() + (d.getMonth() >= 7 ? 1 : 0); return [y, y + 1, y + 2]; };
const short = l => l.replace(/ \(.*\)$/, '');

/* the welcome picture: the app's own pieces, a flashcard stack, a topic list and an exam countdown */
const ART = `<div class="art" aria-hidden="true">
  <div class="fc back2"></div><div class="fc back1"></div>
  <div class="fc front"><span class="fchip"><i style="--c:var(--ma)"></i>Maths · Differentiation</span><p>What is the derivative of sin x?</p><span class="fhint">Show answer</span></div>
  <div class="tl dk"><b>Psychology</b>${[['Social influence', 'r3'], ['Memory', 'r2'], ['Attachment', 'r1'], ['Clinical psychology', 'r2']].map(([t, r]) => `<span><i class="dot ${r}"></i>${t}</span>`).join('')}</div>
  <div class="tix"><b>42</b><span>days to go<small>Chemistry Paper 1</small></span></div>
  <div class="bars">${['ma', 'ph', 'ch', 'bi', 'ps'].map((k, i) => `<i style="--c:var(--${k});height:${[38, 64, 50, 84, 58][i]}%"></i>`).join('')}</div>
</div>`;

export function openPicker() {
  editing = !!S.prefs.course; step = 'pick';
  draft = {...(S.prefs.course || {})}; year = +S.prefs.year || 0;
  renderWelcome(); go('welcome');
  $('wlc').querySelector('h2')?.focus();
}

function warnings() {
  const out = [];
  for (const [k, b] of Object.entries(draft)) {
    const B = CATALOGUE[k]?.boards[b];
    if (B?.last && year > B.last) out.push(`${CATALOGUE[k].name} ${B.label} ${B.code} is examined for the last time in ${B.last}. Check with your teacher which specification you’re on.`);
  }
  return out;
}

export function renderWelcome() {
  const W = $('wlc');
  if (step === 'intro') {
    W.innerHTML = `<div class="hello"><div class="hello-text">
      <h2 tabindex="-1">Revise for your A&nbsp;levels, one topic at a time</h2>
      <ul class="three">
        <li><b>Flashcards</b> that come back just before you’d forget them.</li>
        <li><b>Every topic on your spec</b>, rated red, amber or green, so you know what to revise next.</li>
        <li><b>Timed exam questions</b> you mark against a mark scheme, so you learn where the marks go.</li>
        <li><b>Homework, a focus timer</b> and a countdown to each exam, in one place.</li>
      </ul>
      <button type="button" class="big-btn" id="wStart">Get started</button>
      <p class="privacy">Free, with no sign-up. Your progress is saved on this device only.</p></div>${ART}</div>`;
    return;
  }
  const n = Object.keys(draft).length, w = warnings();
  W.innerHTML = `<div class="picker">
    <h2 tabindex="-1">${editing ? 'Your subjects' : 'Pick your subjects'}</h2>
    <p class="note" style="margin:0 0 14px">Tap the exam board for each subject you take. Not sure which board? It’s on your specification, or ask your teacher.</p>
    <div class="subjects">${SUBJECT_ORDER.map(k => {
      const C = CATALOGUE[k], on = draft[k];
      return `<div class="srow${on ? ' on' : ''}" style="--c:var(--${k})"><span class="sname"><span class="sw"></span>${C.name}</span>
        <span class="seg" role="group" aria-label="${C.name} exam board">${Object.entries(C.boards).map(([b, B]) =>
          `<button type="button" data-k="${k}" data-b="${b}" aria-pressed="${on === b}" title="${esc(B.label + ' ' + B.code)}">${esc(short(B.label))}</button>`).join('')}</span></div>`;
    }).join('')}</div>
    <h3 class="yh">When do you sit your exams? <span class="note">(summer)</span></h3>
    <div class="seg years" role="group" aria-label="Exam year">${years().map(y => `<button type="button" data-y="${y}" aria-pressed="${year === y}">${y}</button>`).join('')}</div>
    ${w.length ? `<p class="warn" role="status">${w.map(esc).join('<br>')}</p>` : ''}
    <div class="row" style="margin-top:22px"><button type="button" id="wGo" ${n && year ? '' : 'disabled'}>${editing ? 'Save' : 'Start revising'}</button>${editing ? '<button type="button" class="ghost" id="wCancel">Cancel</button>' : ''}
      <span class="note" style="margin:0">${n ? `${n} subject${n === 1 ? '' : 's'}` : 'Pick at least one subject'}${n && !year ? ' · pick your exam year' : ''}</span></div>
    ${editing ? '<p class="note">Removing a subject hides it but keeps its progress, so you can add it back.</p>' : '<p class="privacy">Your progress is saved on this device only. Nothing is uploaded.</p>'}</div>`;
}

export function initWelcome() {
  $('wlc').addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'wStart') { step = 'pick'; renderWelcome(); $('wlc').querySelector('h2').focus(); return; }
    if (t.dataset.b) { const {k, b} = t.dataset; if (draft[k] === b) delete draft[k]; else draft[k] = b; renderWelcome(); keepFocus(`[data-k="${k}"][data-b="${b}"]`); return; }
    if (t.dataset.y) { year = +t.dataset.y; renderWelcome(); keepFocus(`[data-y="${year}"]`); return; }
    if (t.id === 'wCancel') { go('prefs'); return; }
    if (t.id === 'wGo' && Object.keys(draft).length && year) {
      S.prefs.course = {...draft}; S.prefs.year = year; putPrefs();
      await applyCourse();
      go(editing ? 'prefs' : 'today');
    }
  });
}
const keepFocus = sel => $('wlc').querySelector(sel)?.focus();
