/* The one form for adding something to do or a date, and for changing or deleting it later: homework, a class test, a mock, a
   deadline, a busy day, a holiday or anything else. It opens over whatever you're looking at: from Today, Homework, the Calendar,
   Exams, a test's own page or search. Homework is kept in S.hw and the rest in S.ev (js/events.js).
   A date is a tap on one of the next 14 days, or any other day. Once you've put your lessons in (js/views/lessons.js), the days you
   have the subject are marked, and homework is due at the next one until you say otherwise.
   A class test or a mock can say which topics it's on, and js/views/prep.js gets you ready for them. */
import { $, esc, uid, iso, parseISO, addDays, today, T0, dayDiff, emit } from '../util.js';
import { SUBJ, KEYS, topicRef, topicIds, topicGroups, nextYear } from '../course.js';
import { S, put, putPrefs, refresh, topicLabel } from '../store.js';
import { EV, evName, evEnd } from '../events.js';
import { isTest, WEEK } from '../prep.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';
import { popUp, popDown } from '../router.js';
import { planDays, hasPlan, makePlan } from './timetable.js';
import { openDates } from './filldates.js';
import { openPrep } from './prep.js';
import { openLessons } from './lessons.js';
import { lessons, nextLesson, hasLesson, periodsOf } from '../lessons.js';
import { read, write } from '../local.js';

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', LAST = 'swotbook-subj', LATELY = 5, AHEAD = 14;
/* what each kind asks for, in order: k a subject (k! can't do without one), l its words, w a day, s a first and last day,
   a a time, r every week, tp topics */
const KIND = {
  hw:{n:'Homework', l:'What do you have to do?', ph:'e.g. Worksheet 5, questions 1 to 10', need:'Say what it is first.', f:['k!', 'l', 'w'], add:'Add homework', edit:'Change homework', when:'Due'},
  test:{n:'Class test', l:'Name (optional)', f:['k!', 'w', 'tp', 'l'], add:'Add a class test', edit:'Change this test', when:'When is it?'},
  mock:{n:'Mock exam', l:'Name (optional)', f:['k', 'w', 'a', 'tp', 'l'], add:'Add a mock', edit:'Change this mock', when:'When is it?'},
  due:{n:'Deadline', l:'What’s due?', f:['k', 'l', 'w', 'a'], add:'Add a deadline', edit:'Change this deadline', when:'Due'},
  busy:{n:'Busy', l:'What’s on? (optional)', f:['l', 's', 'r'], add:'Add a busy day', edit:'Change this'},
  hol:{n:'School holiday', l:'Name (optional)', f:['l', 's'], add:'Add a holiday', edit:'Change this holiday'},
  other:{n:'Other', l:'What is it?', f:['l', 'k', 's', 'a', 'r'], add:'Add to your calendar', edit:'Change this'},
};
const MAIN = ['hw', 'test', 'mock'];
const has = f => KIND[F.t].f.some(x => x === f || x === f + '!');
const inWords = d => { const n = dayDiff(d), x = parseISO(d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'on ' + x.toLocaleDateString('en-GB', n > 1 && n < 7 ? {weekday:'long'} : {weekday:'short', day:'numeric', month:'short'}); };
/* on a phone, putting the cursor in a box brings the keyboard up over the form */
const touch = matchMedia('(pointer: coarse)');

/* F: what's in the form. id: the thing being changed, or '' · t: its kind · kinds: the kinds it can be (none when you've come to
   add homework, say), some: with the rest under More · title, k, d, e, at, rep, tp as they're kept · auto: the day was filled in
   for you · pick: the calendar is showing, for a day that isn't one of the next 14 */
let dlg = null, F = null; const told = [];
/* f(the day): something has been added or changed */
export const onAdd = f => told.push(f);

/* the subject you'd most likely mean: the last one you used here */
const guess = () => { const k = read(LAST); return KEYS.includes(k) ? k : KEYS.length === 1 ? KEYS[0] : ''; };
const strip = () => Array.from({length:AHEAD}, (_, i) => iso(addDays(today(), i + 1)));
/* when homework is due if you don't say: your next lesson, or in a week */
const soon = () => nextLesson(F.k) || iso(addDays(today(), 7));

/* o: {t: the kind, kinds: 'some' or 'all' to be able to change it, k, d, tp, id: to change one you have, at: 'tp' to start at its topics} */
export function openAdd(o = {}) {
  if (!KEYS.length) return;
  const h = o.id && S.hw.find(x => x.id === o.id), v = !h && o.id && S.ev.find(x => x.id === o.id && KIND[x.t]), was = h || v; if (o.id && !was) return;
  const t = h ? 'hw' : v ? v.t : KIND[o.t] ? o.t : 'hw', k = h ? h.subj : v ? v.k || '' : o.k || guess(), d = h ? h.due : v ? v.d : o.d || '';
  F = {id:was?.id || '', t, kinds:h ? [] : v ? isTest(v) ? ['test', 'mock'] : ['due', 'busy', 'hol', 'other'] : o.kinds === 'all' ? Object.keys(KIND) : o.kinds ? MAIN : [], some:!was && o.kinds === 'some', from:o.kinds || '',
    title:was?.title || '', k:SUBJ[k] ? k : '', d, e:v?.e || '', at:v?.at || '', rep:!!v?.rep, tp:new Set((v?.tp || o.tp || []).filter(topicRef)), auto:false, pick:false};
  if (t === 'hw' && !d) { F.d = soon(); F.auto = true; }
  F.pick = !!F.e || !!F.d && !strip().includes(F.d);
  draw(); popUp(dlg); dlg.scrollTop = 0;
  if (o.at === 'tp') { const g = dlg.querySelector('.ad-tp'); g?.scrollIntoView({block:'start'}); g?.querySelector('summary,button')?.focus({preventScroll:true}); }
  else (t === 'hw' && !F.id && !touch.matches ? $('adTitle') : $('adT')).focus({preventScroll:true});
}

/* ---------- drawing it ---------- */
const pill = (name, v, on, label, k) => `<button type="button" data-${name}="${esc(v)}" aria-pressed="${on}"${k ? ` style="--c:var(--${esc(k)})"` : ''}>${k ? '<span class="sw"></span>' : ''}${esc(label)}</button>`;
const field = (id, label, html, cls = '', k = '') => `<div class="ad-f ${cls}" role="group" aria-labelledby="${id}"${k ? ` style="--c:var(--${esc(k)})"` : ''}><span class="ad-l" id="${id}">${label}</span>${html}</div>`;
const dateBoxes = () => `<div class="ad-two"><label>${F.t === 'mock' ? 'First day' : 'Date'}<input type="date" id="adD" value="${esc(F.d)}"></label>${F.t === 'mock' ? `<label>Last day (optional)<input type="date" id="adE" value="${esc(F.e)}"></label>` : ''}</div>`;
const pickBtn = () => `<button type="button" class="lk" id="adPick">${F.t === 'mock' ? 'Another day, or more than one' : 'Another day'}</button>`;
/* the days you have this subject at school, for homework and tests */
const inClass = d => ['hw', 'test'].includes(F.t) && F.k && hasLesson(d, F.k);
const dayLabel = d => parseISO(d).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'}) + (inClass(d) ? `, ${SUBJ[F.k].name} ${periodsOf(d, F.k)}` : '');
const dotKey = () => strip().some(inClass) ? `<span class="sw"></span>${esc(SUBJ[F.k].name)} lessons` : '';
const askLessons = () => F.t === 'hw' && !lessons() ? '<button type="button" class="lk" id="adLes">Use my school timetable</button>' : '';
const PART = {
  k:() => field('adKL', 'Subject' + (KIND[F.t].f.includes('k!') ? '' : ' (optional)'), `<div class="nw-pills">${KEYS.map(k => pill('adk', k, F.k === k, SUBJ[k].name, k)).join('')}</div>`),
  l:() => `<label class="ad-what">${KIND[F.t].l}<input id="adTitle" maxlength="${F.t === 'hw' ? 200 : 80}" autocomplete="off" enterkeyhint="done" placeholder="${esc(KIND[F.t].ph || EV[F.t].ph)}" value="${esc(F.title)}"></label>`,
  w:() => {
    const S14 = strip();
    return field('adWL', `${KIND[F.t].when}<em id="adDot">${dotKey()}</em>`, `<div class="ad-days"><span class="ad-dow" aria-hidden="true">${S14.slice(0, 7).map(d => `<i>${parseISO(d).toLocaleDateString('en-GB', {weekday:'short'})}</i>`).join('')}</span>
      ${S14.map(d => { const x = parseISO(d); return `<button type="button" data-add="${d}" class="${inClass(d) ? 'in' : ''}" aria-pressed="${F.d === d && !F.e}" aria-label="${esc(dayLabel(d))}">${x.getDate()}</button>`; }).join('')}</div>
      <div id="adW">${F.pick ? dateBoxes() : pickBtn()}${askLessons()}</div>`, 'ad-w', F.k);
  },
  s:() => `<div class="ad-two"><label>${F.t === 'other' ? 'Date' : 'From'}<input type="date" id="adD" value="${esc(F.d)}"></label><label>Until (optional)<input type="date" id="adE" value="${esc(F.e)}"></label></div>`,
  a:() => `<label class="ad-at">Time (optional)<input type="time" id="adAt" step="300" value="${esc(F.at)}"></label>`,
  r:() => `<div class="ad-rep"><label class="lchk"><input type="checkbox" id="adRep"${F.rep ? ' checked' : ''}> Every week</label><p class="note" id="adRepN"></p></div>`,
  tp:() => `<div id="adTp">${topics()}</div>`,
};
/* which topics it's on: what you've been working on lately, then the whole subject in its groups */
function lately() {
  const L = [], from = iso(addDays(today(), -21));
  for (const [, id] of [...S.sess.filter(s => s.date >= from).map(s => [s.date, s.topic]), ...S.exq.filter(a => a.d >= from).map(a => [a.d, a.topic])].sort((a, b) => b[0].localeCompare(a[0]))) if (topicRef(id)?.k === F.k && !L.includes(id)) L.push(id);
  return L.slice(0, LATELY);
}
/* a subject's topics as buttons (data-adt), folded into their groups: also used to say which ones went badly in a test (prep.js) */
export function topicBoxes(k, on, rec = []) {
  const G = topicGroups(k).filter(g => g.ids.length), wait = g => g.ids.every(nextYear), L = [...G.filter(g => !wait(g)), ...G.filter(wait)];   // next year's go last
  const box = (t, ids, open) => { const n = ids.filter(x => on.has(x)).length; return `<details class="ad-g" style="--c:var(--${k})"${open ? ' open' : ''}><summary>${esc(t)}<em>${n ? n + ' chosen' : ''}</em></summary><div class="nw-pills">${ids.map(x => pill('adt', x, on.has(x), topicLabel(x))).join('')}</div></details>`; };
  return (rec.length ? box('What you’ve done lately', rec, true) : '') + L.map(g => box(g.p, g.ids, L.length === 1 || g.ids.some(x => on.has(x) && !rec.includes(x)))).join('');
}
/* shows what's chosen without drawing them again */
export function pressTopics(el, on) {
  press(el, '[data-adt]', D => on.has(D.adt));
  el.querySelectorAll('.ad-g').forEach(g => { const n = g.querySelectorAll('[aria-pressed=true]').length; g.querySelector('summary em').textContent = n ? n + ' chosen' : ''; });
}
function topics() {
  if (!SUBJ[F.k]) return '';
  const name = `What’s it on?${F.t === 'mock' ? ' (optional)' : ''}`, any = topicGroups(F.k).some(g => g.ids.length);
  return field('adPL', name, any ? `<p class="note">${F.t === 'mock' ? 'Leave it if it’s on everything so far.' : 'Your plan, flashcards and questions get you ready for these. Not sure yet? Add them later.'}</p>${topicBoxes(F.k, F.tp, lately())}`
    : `<p class="note">Once you’ve made a deck for ${esc(SUBJ[F.k].name)}, you can choose it here.</p>`, 'ad-tp');
}
function draw() {
  const K = KIND[F.t], many = F.kinds.length > 1;
  dlg.innerHTML = `<form id="adF" novalidate><div class="sh-top"><div class="sh-head"><h2 id="adT" tabindex="-1">${F.id ? K.edit : many ? 'Add something' : K.add}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>
    ${many ? `<div class="nw-pills ad-kinds" role="group" aria-label="What is it?">${F.kinds.map(t => pill('ad', t, t === F.t, KIND[t].n)).join('')}${F.some ? '<button type="button" data-admore>More…</button>' : ''}</div>` : ''}
    <div class="ad-body">${K.f.map(x => PART[x.replace('!', '')]()).join('')}
    ${F.t !== 'hw' && F.t !== 'test' && EV[F.t].hint ? `<p class="note">${esc(EV[F.t].hint)}</p>` : ''}
    ${F.t === 'mock' && !F.id ? '<p class="note">Got a mock timetable? <button type="button" class="lk" id="adImp">Add them all at once</button></p>' : ''}</div>
    <div class="ad-go"><p class="ad-err" id="adErr" role="alert"></p><div class="row"><button type="submit" id="adSave">${F.id ? 'Save' : 'Add'}</button>${F.id ? '<button type="button" class="ghost danger" id="adDel">Delete</button>' : ''}</div></div></form>`;
  repeat();
}
function repeat() {
  const n = $('adRepN'); if (!n) return;
  n.textContent = F.rep ? `Every ${parseISO(F.d || T0()).toLocaleDateString('en-GB', {weekday:'long'})}. Set Until to stop it, or leave it empty to keep it going.` : 'Leave Until empty for one day.';
}
/* what's chosen, shown without drawing the form again, so what you're typing and where you've scrolled to stay put */
const press = (el, sel, on) => el.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', on(b.dataset)));
const pressDay = () => press(dlg, '[data-add]', D => D.add === F.d && !F.e);
/* a different subject, or new lessons: its days are marked, and a day filled in for you moves to its next lesson */
function newDays() {
  const el = dlg.querySelector('.ad-w'); if (!el) return;
  if (F.t === 'hw' && F.auto) { F.d = soon(); F.pick = !strip().includes(F.d); }
  el.style.setProperty('--c', F.k ? `var(--${F.k})` : ''); $('adDot').innerHTML = dotKey(); $('adW').innerHTML = (F.pick ? dateBoxes() : pickBtn()) + askLessons();
  el.querySelectorAll('[data-add]').forEach(b => { b.classList.toggle('in', !!inClass(b.dataset.add)); b.setAttribute('aria-label', dayLabel(b.dataset.add)); });
  pressDay();
}

/* ---------- saving ---------- */
/* busy days, holidays, mocks and tests change the plan: make it again if they touch it. What's left of today changes too when a
   test or a mock is tomorrow */
export function replan(...vs) {
  const days = Object.keys(planDays()).filter(d => d >= T0()).sort(), end = days.at(-1);
  const touches = v => v && evEnd(v) >= T0() && (['busy', 'hol', 'mock'].includes(v.t) ? v.d <= end : v.t === 'test' && v.tp?.length > 0 && v.d <= iso(addDays(parseISO(end), WEEK)));
  if (!hasPlan() || !vs.some(touches)) return '';
  makePlan(!vs.some(v => v && isTest(v) && v.k && dayDiff(v.d) === 1)); return ' Your plan now works around it.';
}
const DATE = /^\d{4}-\d\d-\d\d$/;
function fail(text, el) { $('adErr').textContent = text; el?.scrollIntoView({block:'nearest'}); el?.focus({preventScroll:true}); }
function save() {
  const K = KIND[F.t], title = F.title.trim().slice(0, F.t === 'hw' ? 200 : 80); let {d, e} = F;
  if (K.f.includes('k!') && !SUBJ[F.k]) return fail('Choose its subject.', dlg.querySelector('[data-adk]'));
  if (K.need && !title) return fail(K.need, $('adTitle'));
  if (!DATE.test(d)) return fail('Choose the day.', $('adD') || dlg.querySelector('[data-add]'));
  if (has('k') && F.k) write(LAST, F.k);
  if (F.t === 'hw') {
    const was = F.id && S.hw.find(x => x.id === F.id), h = {...(was || {id:uid(), done:false}), subj:F.k, title, due:d}, from = F.from;
    S.hw = was ? S.hw.map(x => x === was ? h : x) : [...S.hw, h]; put('h-' + h.id, h); shut(); refresh(); sfx('tick'); told.forEach(f => f(d));
    if (was) notice('Saved.'); else notice(`Added. It’s due ${inWords(d)}.`, () => openAdd({t:'hw', kinds:from}), 'Add another');
    return;
  }
  if ((has('s') || F.t === 'mock') && DATE.test(e) && e < d) [d, e] = [e, d];
  const was = F.id && S.ev.find(x => x.id === F.id), tp = has('tp') && SUBJ[F.k] ? [...F.tp].filter(t => topicRef(t)?.k === F.k) : [], over = (has('s') || F.t === 'mock' && F.pick) && DATE.test(e) && e > d;
  const v = {id:was?.id || uid(), t:F.t, d, ...(over ? {e} : {}), ...(has('k') && SUBJ[F.k] ? {k:F.k} : {}), ...(has('a') && /^\d\d:\d\d$/.test(F.at) ? {at:F.at} : was?.s && was.d === d ? {s:was.s} : {}),
    ...(title ? {title} : {}), ...(has('r') && F.rep ? {rep:'w'} : {}), ...(tp.length ? {tp} : {}), ...(was?.ask && was.d === d && isTest({t:F.t}) ? {ask:was.ask} : {})};
  S.ev = was ? S.ev.map(x => x === was ? v : x) : [...S.ev, v]; put('e-' + v.id, v);
  const msg = replan(v, was), test = isTest(v) && !!v.k, gone = evEnd(v) < T0(); shut(); refresh(); sfx('tick'); told.forEach(f => f(d));
  /* a test's own page is the next thing you'd want: to choose its topics, get ready for it, or say how it went */
  const next = !test || was ? null : gone ? ['Add your mark', () => openPrep(v.id)] : tp.length || v.t === 'mock' || !topicIds(v.k).length ? ['Get ready', () => openPrep(v.id)] : ['Choose its topics', () => openAdd({id:v.id, at:'tp'})];
  notice(`${was ? 'Saved' : 'Added'} ${evName(v)}.${msg}`, next?.[1], next?.[0]);
  if (!was && isTest(v) && !gone) emit('ev-add', {t:v.t, name:evName(v), n:dayDiff(v.d), k:v.k, tp:tp.length, plan:!!msg});
}
/* deleting can be undone, plan and all */
export function remove(id) {
  const h = S.hw.find(x => x.id === id);
  if (h) {
    const i = S.hw.indexOf(h); S.hw = S.hw.filter(x => x !== h); put('h-' + id, null); refresh(); sfx('off'); told.forEach(f => f(h.due));
    notice('Homework deleted.', () => { S.hw = [...S.hw.slice(0, i), h, ...S.hw.slice(i)]; put('h-' + id, h); refresh(); }); return;
  }
  const v = S.ev.find(x => x.id === id); if (!v) return;
  const plan = JSON.stringify(S.prefs.plan || null); S.ev = S.ev.filter(x => x !== v); put('e-' + id, null);
  const msg = replan(v); refresh(); sfx('off'); told.forEach(f => f(v.d));
  notice(`Deleted ${evName(v)}.${msg}`, () => { S.ev = [...S.ev, v]; put('e-' + id, v); if (msg) { S.prefs.plan = JSON.parse(plan); putPrefs(); } refresh(); });
}
const shut = () => { popDown(dlg); };

export function initAdd() {
  dlg = document.createElement('dialog'); dlg.className = 'sheet add'; dlg.id = 'addSheet'; dlg.setAttribute('aria-labelledby', 'adT'); document.body.append(dlg);
  dlg.addEventListener('submit', e => { e.preventDefault(); save(); });
  dlg.addEventListener('input', e => {
    const i = e.target; $('adErr').textContent = '';
    if (i.id === 'adTitle') F.title = i.value; else if (i.id === 'adE') { F.e = i.value; pressDay(); } else if (i.id === 'adAt') F.at = i.value; else if (i.id === 'adRep') { F.rep = i.checked; repeat(); }
    else if (i.id === 'adD') { F.d = i.value; F.auto = false; pressDay(); repeat(); }
  });
  /* Enter on a phone puts the keyboard away, so you can see the rest of the form */
  dlg.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'adTitle' && touch.matches) { e.preventDefault(); e.target.blur(); } });
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return shut();
    const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if (b.type !== 'submit') $('adErr').textContent = '';
    if (D.x != null) shut();
    else if (D.ad) {
      F.t = D.ad; if (F.auto && F.t !== 'hw') { F.d = ''; F.auto = false; } if (F.t === 'hw' && !F.d) { F.d = soon(); F.auto = true; }
      F.pick = F.t === 'mock' && !!F.e || !!F.d && !strip().includes(F.d); draw(); dlg.querySelector(`[data-ad="${F.t}"]`)?.focus({preventScroll:true});
    }
    else if (D.admore != null) { F.kinds = Object.keys(KIND); F.some = false; draw(); dlg.querySelector('[data-ad="due"]')?.focus({preventScroll:true}); }
    else if (D.adk != null) { F.k = F.k === D.adk && !KIND[F.t].f.includes('k!') ? '' : D.adk; press(dlg, '[data-adk]', x => x.adk === F.k); newDays(); if (has('tp')) $('adTp').innerHTML = topics(); }
    else if (D.add) { F.d = D.add; F.e = ''; F.auto = false; if (F.pick) { F.pick = false; $('adW').innerHTML = pickBtn() + askLessons(); } pressDay(); }
    else if (b.id === 'adLes') openLessons({k:F.k, then:() => { if (dlg.open) { newDays(); (dlg.querySelector('[data-add][aria-pressed=true]') || $('adT')).focus({preventScroll:true}); } }});
    else if (b.id === 'adPick') { F.pick = true; $('adW').innerHTML = dateBoxes() + askLessons(); const i = $('adD'); i.focus(); if (F.t !== 'mock') try { i.showPicker(); } catch (_) {} }
    else if (D.adt) { if (F.tp.has(D.adt)) F.tp.delete(D.adt); else F.tp.add(D.adt); pressTopics(dlg, F.tp); }
    else if (b.id === 'adDel') { const id = F.id; shut(); remove(id); }
    else if (b.id === 'adImp') { shut(); openDates(); }
  });
}
