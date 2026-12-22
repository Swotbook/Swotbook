/* First visit: the intro page (what Swotbook is, how it works, questions people ask), then pick your
   subjects, exam boards and exam year, and any options your school chose. The same picker opens from Settings.
   Everything the intro says is true of this site: no reviews, user numbers or board logos, and the
   card and question counts are rounded down from the built-in decks (decks only ever grow). */
import { $, esc } from '../util.js';
import { CATALOGUE, SUBJECT_ORDER } from '../boards.js';
import { S, putPrefs } from '../store.js';
import { optionTopics } from '../srs.js';
import { go } from '../router.js';
import { applyCourse } from '../setup.js';
import { reduced } from '../motion.js';
import { configured, cloud, onCloud } from '../sync/cloud.js';
import { FEEDBACK_URL } from '../config.js';
import { mountPips } from '../pip.js';
import { unset, optionMenu } from './options.js';

let step = 'intro', draft = {}, year = 0, editing = false, back = 'prefs';

/* exams are in May and June: from September onwards the next sitting is next summer */
const years = () => { const d = new Date(), y = d.getFullYear() + (d.getMonth() >= 7 ? 1 : 0); return [y, y + 1, y + 2]; };
const short = l => l.replace(/ \(.*\)$/, '');
const CARDS = '1,500', QS = '400';   // 1,547 cards and 412 questions when this was written
const inClaude = () => !!window.claude;

/* line icons, drawn like the ones in the app's menu */
const I = {
  cards:'<rect x="3" y="7.5" width="13.5" height="13" rx="2"/><path d="M7.5 7.5V5.5a2 2 0 0 1 2-2H19a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-2.5"/>',
  exam:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  spec:'<path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5zm0 0A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  quiz:'<path d="M13.5 2 4.5 13.5h6.2L9.6 22l9.4-12.2h-6.4z"/>',
  today:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  scan:'<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.5-2h4.8l1.5 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.4"/>',
  check:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  sync:'<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
};
const ico = (k, cls = 'lp-ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* the picture next to the headline: the app itself, drawn in HTML, with Pip cheering an answer */
const SHOT = () => `<div class="lp-shot" aria-hidden="true">
  <div class="lpa">
    <div class="lpa-bar"><i></i><i></i><i></i></div>
    <div class="lpa-app">
      <div class="lpa-side"><b class="lpa-brand"><img src="img/logo.png" alt="" width="18" height="18">Swotbook</b>
        ${[['today', 'Today'], ['cards', 'Flashcards'], ['exam', 'Questions'], ['spec', 'Subjects'], ['plan', 'Calendar']].map(([k, t], i) => `<span${i ? '' : ' class="on"'}>${ico(k, '')}${t}</span>`).join('')}
        <span class="lpa-streak"><b>6</b> day streak</span></div>
      <div class="lpa-main">
        <p class="lpa-eye">Good evening</p>
        <p class="lpa-h">Today</p>
        <div class="lpa-tiles"><div><b>24</b><span>cards to review</span></div><div><b>42</b><span>days to Chemistry Paper 1</span></div><div class="lpa-goal"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="on" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="70 100"/></svg><span>Daily goal</span></div></div>
        <div class="lpa-q"><span class="lpa-chip"><i style="--c:var(--ma)"></i>Maths · Differentiation</span>
          <p>What is the derivative of sin 3x?</p>
          <div class="lpa-opts"><span>−cos 3x</span><span class="ok">3 cos 3x ${ico('check', '')}</span><span>cos 3x</span></div></div>
      </div>
    </div>
  </div>
  <div class="lpa-pip"><span class="lpa-say">Nice! 3 in a row</span><span class="pip-slot" data-pip="happy" data-fidgets="hop,glance,blink"></span></div>
</div>`;

const FEATS = [
  ['cards', 'Flashcards that time themselves', `A deck for every topic, each card coming back just before you’d forget it. Over ${CARDS} are already written for your specs, or scan your notes to make your own.`],
  ['exam', 'Exam-style questions', `Over ${QS} timed questions in the style of the papers, with mark schemes, so you learn where the marks go. For all six subjects.`],
  ['spec', 'Every topic on your spec', 'Rate each topic red, amber or green. Swotbook suggests what to revise next, starting with your weakest.'],
  ['plan', 'A calendar that plans itself', 'Say when you’re free and it plans your revision around your exams, mocks and busy days, weakest topics first.'],
  ['quiz', 'Quick quizzes and streaks', 'Ten-question rounds, XP, levels and a daily goal make a little revision every day easy to keep up.'],
  ['scan', 'Your own decks in seconds', 'Type cards, paste them in, or take a photo of your notes. They mix in with everything else you’re learning.'],
];
const FAQ = () => {
  const subj = SUBJECT_ORDER.map(k => `<li><b>${esc(CATALOGUE[k].name)}</b>: ${Object.values(CATALOGUE[k].boards).map(B => esc(B.label)).join(', ')}</li>`).join('');
  return [
    ['Is Swotbook free?', '<p>Yes. Every feature is free, with no adverts.</p>'],
    ['Do I need an account?', inClaude() ? '<p>No. This copy saves your progress to your Claude account automatically.</p>'
      : configured ? '<p>No. Without one, your progress saves in this browser on this device. A free account backs it up and lets you carry on from your phone, laptop or a school computer.</p>'
      : '<p>No. Your progress saves in this browser on this device, and you can copy a backup from Settings at any time.</p>'],
    ['Which subjects and exam boards does it cover?', `<ul>${subj}</ul><p>Each course follows that board’s specification, topic by topic.</p>`],
    ['Are the exam questions from real past papers?', '<p>No. They’re written in the style of the papers, with mark schemes in the same style. Each subject also links to your board’s past papers.</p>'],
    ...(inClaude() ? [] : [['Does it work offline?', '<p>Yes. Once it has loaded, it keeps working without the internet. You can also add it to your phone’s home screen like an app.</p>']]),
    ['Is Swotbook made by an exam board?', '<p>No. Swotbook is independent and isn’t affiliated with or endorsed by AQA, Pearson Edexcel or OCR. Board names are only used to show which specification a course follows.</p>'],
  ].map(([q, a]) => `<details><summary>${q}</summary><div class="lp-a">${a}</div></details>`).join('');
};

/* Sign in (or Account, once signed in) and Get started, top right */
const acts = () => (configured && !editing ? `<button type="button" class="ghost" data-acc="${cloud.email ? 'account' : 'signin'}">${cloud.email ? 'Account' : 'Sign in'}</button>` : '')
  + (step === 'intro' ? '<button type="button" data-start>Get started</button>' : '');
function top() {
  const intro = step === 'intro';
  return `<header class="lp-top"><div class="lp-in">
    <a class="lp-brand" href="#" data-jump="top"><img src="img/logo.png" alt="" width="30" height="30"><span>Swotbook</span></a>
    ${intro ? '<nav class="lp-links" aria-label="On this page"><a href="#lp-features" data-jump="lp-features">Features</a><a href="#lp-how" data-jump="lp-how">How it works</a><a href="#lp-faq" data-jump="lp-faq">FAQ</a></nav>' : ''}
    <div class="lp-acts">${acts()}</div>
  </div></header>`;
}

function intro() {
  const boards = [...new Set(SUBJECT_ORDER.flatMap(k => Object.values(CATALOGUE[k].boards).map(B => B.label.split(' ')[0])))].sort();
  return `${top()}<div class="lp">
  <section class="lp-hero"><div class="lp-in">
    <div class="lp-copy">
      <p class="lp-eye">Free A level revision</p>
      <h1 tabindex="-1">Revise for your A levels, one topic at a time.</h1>
      <p class="lp-lede">Flashcards that come back just before you’d forget them, exam-style questions with mark schemes, and a revision calendar that plans itself. All built around your exam board’s specification.</p>
      <div class="lp-btns"><button type="button" class="big-btn" id="wStart" data-start>Get started, it’s free</button><a class="lp-more" href="#lp-how" data-jump="lp-how">See how it works</a></div>
      <ul class="lp-ticks">${['No adverts', inClaude() ? 'Saves to your Claude account' : configured ? 'No account needed' : 'No sign-up', inClaude() ? 'Every feature included' : 'Works offline'].map(t => `<li>${ico('check', '')}${t}</li>`).join('')}</ul>
    </div>
    ${SHOT()}
  </div></section>

  <section class="lp-strip" aria-label="What’s included"><div class="lp-in">
    <dl class="lp-nums"><div><dt>Flashcards ready to go</dt><dd>${CARDS}+</dd></div><div><dt>Exam-style questions</dt><dd>${QS}+</dd></div><div><dt>Subjects</dt><dd>${SUBJECT_ORDER.length}</dd></div><div><dt>Exam boards</dt><dd>${boards.length}</dd></div></dl>
    <p class="lp-subj">${SUBJECT_ORDER.map(k => `<span><i style="--c:var(--${k})"></i>${esc(CATALOGUE[k].name)}</span>`).join('')}<span class="lp-boards">${boards.map(esc).join(' · ')} specifications</span></p>
  </div></section>

  <section class="lp-sec" id="lp-features"><div class="lp-in">
    <p class="lp-eye">Features</p>
    <h2>Everything you need to revise, in one place</h2>
    <div class="lp-grid">${FEATS.map(([k, t, d]) => `<div class="lp-feat"><span class="lp-fi">${ico(k)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>

  <section class="lp-sec lp-bud" id="lp-buddy"><div class="lp-in"><div class="lp-pets">
    <div class="lp-pets-t"><p class="lp-eye">Your study buddy</p><h2>Someone in your corner</h2>
      <p>Pick Pip the sprout, Biscuit the cat or Fig the dragon. Your buddy cheers your right answers, grows up as you revise and wins outfits when you level up.</p></div>
    <div class="lp-pets-r">${[['pip', 'Pip', 4, '', 'wave,glance,hop'], ['cat', 'Biscuit', 3, '', 'tilt,glance,shake,yawn'], ['dragon', 'Fig', 3, 'phones', 'glance,hop,tilt']].map(([k, n, st, w, f]) => `<button type="button" class="lp-pet" data-lpet aria-label="${n}: say hello"><span class="pip-slot" data-pip="${k === 'cat' ? 'idle' : 'smile'}" data-pet="${k}" data-stage="${st}"${w ? ` data-wear="${w}"` : ''} data-fidgets="${f}"></span><b>${n}</b></button>`).join('')}</div>
  </div></div></section>

  <section class="lp-sec lp-how" id="lp-how"><div class="lp-in">
    <p class="lp-eye">How it works</p>
    <h2>Up and running in a minute</h2>
    <ol class="lp-steps">
      <li><h3>Pick your subjects</h3><p>Choose each subject’s exam board and the year you sit your exams. Swotbook loads that specification’s topics, papers and flashcards.</p></li>
      <li><h3>See where you stand</h3><p>Rate your topics, or take a two-minute check quiz that rates them for you.</p></li>
      <li><h3>Revise a little every day</h3><p>Today shows what’s due and suggests what to do next. Ten minutes still counts.</p></li>
    </ol>
  </div></section>

  ${configured || inClaude() ? `<section class="lp-sec lp-sync"><div class="lp-in"><div class="lp-card">
    <span class="lp-fi">${ico('sync')}</span>
    <div><h2>Your progress, on every device</h2>
    <p>${inClaude() ? 'This copy saves your progress to your Claude account, so it’s there whenever you open it.' : 'Create a free account to back up your progress and carry on from your phone, laptop or a school computer. Or don’t: Swotbook works without one.'}</p></div>
    ${inClaude() ? '' : '<div class="lp-btns"><button type="button" data-acc="signup">Create a free account</button><button type="button" class="ghost" data-acc="signin">Sign in</button></div>'}
  </div></div></section>` : ''}

  <section class="lp-sec" id="lp-faq"><div class="lp-in lp-faq">
    <div><p class="lp-eye">Questions</p><h2>Things people ask</h2></div>
    <div class="lp-qs">${FAQ()}</div>
  </div></section>

  <section class="lp-end"><div class="lp-in">
    <h2>Your next exam is closer than it looks.</h2>
    <p>Pick your subjects and start your first review in under a minute.</p>
    <button type="button" class="big-btn" data-start>Get started, it’s free</button>
  </div></section>

  <footer class="lp-foot"><div class="lp-in">
    <span class="lp-brand"><img src="img/logo.png" alt="" width="24" height="24"><span>Swotbook</span></span>
    <p>Free A level revision. Not affiliated with any exam board.</p>
    <nav aria-label="Footer"><a href="#lp-features" data-jump="lp-features">Features</a><a href="#lp-faq" data-jump="lp-faq">FAQ</a><a href="${esc(FEEDBACK_URL)}" target="_blank" rel="noopener">Suggest a feature</a></nav>
  </div></footer>
  </div>`;
}

export function openPicker(to) {
  editing = !!S.prefs.course; step = 'pick'; back = typeof to === 'string' ? to : 'prefs';
  draft = {...(S.prefs.course || {})}; year = +S.prefs.year || 0;
  renderWelcome(); go('welcome');
  $('wlc').querySelector('h2')?.focus();
}

/* the options step on its own. to: the tab to go back to */
export function openOptions(to) {
  editing = true; step = 'opts'; back = to || 'prefs';
  renderWelcome(); go('welcome'); $('wlc').querySelector('h2')?.focus();
}
/* which subjects have topics with a choice of options, so the button can say there's another step */
const OPTS = {ph:['aqa'], ge:['aqa', 'edexcel', 'ocr'], ps:['aqa', 'edexcel', 'ocr']};
const more = () => !editing && Object.entries(draft).some(([k, b]) => OPTS[k]?.includes(b));
function options() {
  const L = optionTopics();
  return `<h2 tabindex="-1">Your options</h2>
    <p class="note" style="margin:0 0 14px">Schools choose one of several options for ${L.length === 1 ? 'this topic' : 'these topics'}. Pick yours, so your flashcards, questions and mini mocks match what you’re taught. Not sure yet? Leave it and set it later in Settings.</p>
    <div class="subjects">${[...new Set(L.map(o => o.k))].map(k => `<div class="srow on optr" style="--c:var(--${k})"><span class="sname"><span class="sw"></span>${esc(CATALOGUE[k].name)}</span>
      ${L.filter(o => o.k === k).map(o => `<label class="ms-opt"><span>${esc(o.t)}</span>${optionMenu(o)}</label>`).join('')}</div>`).join('')}</div>
    <div class="row" style="margin-top:22px"><button type="button" id="wOpt">${editing ? 'Done' : 'Start revising'}</button></div>`;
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
  if (step === 'intro') { W.innerHTML = intro(); mountPips(W); return; }
  if (step === 'opts') { W.innerHTML = `${top()}<div class="lp-in"><div class="picker">${options()}</div></div>`; return; }
  const n = Object.keys(draft).length, w = warnings();
  W.innerHTML = `${top()}<div class="lp-in"><div class="picker">
    ${editing ? '' : '<button type="button" class="lp-back" id="wBack">Back</button>'}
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
    <div class="row" style="margin-top:22px"><button type="button" id="wGo" ${n && year ? '' : 'disabled'}>${editing ? 'Save' : more() ? 'Next' : 'Start revising'}</button>${editing ? '<button type="button" class="ghost" id="wCancel">Cancel</button>' : ''}
      <span class="note" style="margin:0">${n ? `${n} subject${n === 1 ? '' : 's'}` : 'Pick at least one subject'}${n && !year ? ' · pick your exam year' : ''}</span></div>
    ${editing ? '<p class="note">Removing a subject hides it but keeps its progress, so you can add it back.</p>' : `<p class="privacy">${configured ? 'Your progress saves on this device. Sign in to back it up and use it on your other devices.' : 'Your progress is saved on this device only. Nothing is uploaded.'}</p>`}</div></div>`;
}

export function initWelcome() {
  onCloud(() => { const a = $('wlc').querySelector('.lp-acts'); if (a) a.innerHTML = acts(); });
  $('wlc').addEventListener('click', async e => {
    const j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); const to = j.dataset.jump === 'top' ? null : $(j.dataset.jump); if (to) to.scrollIntoView({behavior:reduced() ? 'auto' : 'smooth'}); else window.scrollTo({top:0, behavior:reduced() ? 'auto' : 'smooth'}); return; }
    const t = e.target.closest('button'); if (!t) return;
    /* the buddies on the intro page: tap one and it shows off */
    if (t.dataset.lpet != null) { const r = t.querySelector('.pip-slot')?._rig, a = [['jump', 'sparkle'], ['wave'], ['flip', 'sparkle'], ['giggle', 'heart']], n = t._n = (t._n ?? Math.floor(Math.random() * 4)) + 1; if (r) { r.feel(n % 4 === 1 ? 'hi' : 'cheer', 1700); a[n % 4].forEach(x => r.do(x)); } return; }
    if (t.dataset.start != null) { step = 'pick'; renderWelcome(); window.scrollTo({top:0}); $('wlc').querySelector('h2').focus(); return; }
    if (t.id === 'wBack') { step = 'intro'; renderWelcome(); window.scrollTo({top:0}); $('wlc').querySelector('h1').focus(); return; }
    if (t.dataset.b) { const {k, b} = t.dataset; if (draft[k] === b) delete draft[k]; else draft[k] = b; renderWelcome(); keepFocus(`[data-k="${k}"][data-b="${b}"]`); return; }
    if (t.dataset.y) { year = +t.dataset.y; renderWelcome(); keepFocus(`[data-y="${year}"]`); return; }
    if (t.id === 'wCancel') { go(back); return; }
    if (t.id === 'wGo' && Object.keys(draft).length && year) {
      const was = S.prefs.course || {};
      S.prefs.course = {...draft}; S.prefs.year = year; putPrefs();
      await applyCourse();
      /* options are asked for only after picking a new subject or exam board */
      if (unset().some(o => was[o.k] !== draft[o.k])) { step = 'opts'; renderWelcome(); window.scrollTo({top:0}); $('wlc').querySelector('h2').focus(); return; }
      go(editing ? back : 'today');
    }
    if (t.id === 'wOpt') { if (unset().length) { S.prefs.opts = 'later'; putPrefs(); } go(editing ? back : 'today'); }
  });
}
const keepFocus = sel => $('wlc').querySelector(sel)?.focus();
