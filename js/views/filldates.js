/* Filling in exam and mock dates from a timetable, on the Exams tab: choose a PDF or a photo of it, or paste it, check what
   Swotbook found, then save. Exam dates go in S.prefs.exams and mocks go in the calendar (js/events.js). Nothing is saved until
   you've seen it, and saving can be undone.
   PDFs are read on this device (js/readpdf.js), and so are photos (js/ocr.js). The copy inside Claude can't load the photo
   reader, so there Claude copies the timetable out. What it all means is worked out in js/examdates.js. */
import { $, esc, uid, T0, parseISO, dayDiff, emit } from '../util.js';
import { SUBJ, KEYS, EXAMS } from '../course.js';
import { S, putMany, putPrefs, refresh } from '../store.js';
import { readTimetable, readPages } from '../examdates.js';
import { layout } from '../layout.js';
import { imgMax, copyTimetable, aiMsg } from '../ai.js';
import { hasPlan, makePlan } from './timetable.js';
import { openCalendar } from './calendar.js';
import { openPicker } from './welcome.js';
import { notice } from '../xp.js';
import { takeFiles, isPdf, isPic } from '../files.js';
import { sfx } from '../sound.js';
import { go } from '../router.js';

/* text: what's in the box · busy: a file being read · read(kind): works out the dates · r: what it found · rows: what you're checking */
let I = null, after = () => {};
const claude = () => document.body.classList.contains('ai');
const year = () => +S.prefs.year || new Date().getFullYear() + 1;
const course = () => Object.fromEntries(KEYS.map(k => [k, S.prefs.course?.[k]]));
const opts = kind => ({exams:EXAMS, course:course(), names:Object.fromEntries(KEYS.filter(k => SUBJ[k].own).map(k => [k, SUBJ[k].name])), year:year(), today:T0(), kind});
const s_ = n => n === 1 ? '' : 's';
const dm = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';

export const filling = () => !!I;
export function openDates() { I ||= {text:'', msg:''}; go('exams'); after(); requestAnimationFrame(() => { $('xiTitle')?.focus({preventScroll:true}); window.scrollTo({top:0}); }); }
function close() { I?.busy?.abort(); I = null; after(); }

/* ---------- what was found, as rows to check ---------- */
const paperName = e => `${SUBJ[e.k].name} ${e.p.split(': ')[0]}`;
const mockTitle = f => f.n || f.part ? `${SUBJ[f.k].name} ${f.n ? 'Paper ' + f.n : `(${f.part})`} mock` : '';
function build(r) {
  if (r.kind === 'exam') return [...r.found, ...r.none.map(id => ({id, d:'', s:'', none:true}))].sort((a, b) => EXAMS.findIndex(e => e.id === a.id) - EXAMS.findIndex(e => e.id === b.id)).map(f => {
    const e = EXAMS.find(e => e.id === f.id), was = S.prefs.exams[f.id] || {};
    return {id:f.id, k:e.k, name:paperName(e), d:f.d, s:f.s, from:f.from, warn:f.none ? 'It’s in there, but it isn’t clear which date goes with it.' : f.warn ? f.warn + '.' : '', had:f.d && was.d && was.d !== f.d ? `You had ${dm(was.d)}.` : '', on:!f.none};
  });
  const used = new Set();
  return r.found.map(f => {
    const title = mockTitle(f), L = S.ev.filter(v => v.t === 'mock' && v.k === f.k && (v.title || '') === title && !used.has(v.id)), was = L.find(v => v.d === f.d) || L.find(v => Math.abs((parseISO(v.d) - parseISO(f.d)) / 864e5) < 45);
    if (was) used.add(was.id);
    const same = was && was.d === f.d && (!f.at || was.at === f.at), gone = f.d < T0();
    return {ev:was?.id, k:f.k, title, name:title ? title.replace(/ mock$/, '') : SUBJ[f.k].name, d:f.d, s:f.s, at:f.at, from:f.from, warn:gone ? 'That date has gone.' : f.warn ? f.warn + '.' : '', had:same ? 'Already in your calendar.' : was && was.d !== f.d ? `You had ${dm(was.d)}.` : '', on:!same && !gone};
  });
}
function show(r) {
  I.r = r; I.msg = ''; I.course = JSON.stringify(course());
  const others = r.other.filter(o => KEYS.includes(o.k) && ![...r.found, ...r.none.map(id => EXAMS.find(e => e.id === id))].some(f => f.k === o.k));
  I.other = others.length ? others : r.wide ? [] : r.other.filter(o => !KEYS.includes(o.k)).slice(0, 2);
  if (r.past) I.msg = r.kind === 'mock' ? `Those mocks have already happened (${dm(r.found[0].d)}${r.found.length > 1 ? ' to ' + dm(r.found[r.found.length - 1].d) : ''}), so there’s nothing to add.` : `That timetable is for summer ${r.year}, which has been and gone. Look for the one for ${year()}.`;
  else if (!r.found.length && !r.none.length) I.msg = I.other.length ? otherText() : I.how === 'photo' ? 'Couldn’t find your exams in that photo. Try again in good light, with the page flat and filling the picture, or paste the words instead.'
    : I.how === 'claude' ? 'Claude couldn’t find your exams in that photo. Try a clearer one, or paste the words instead.' : 'Couldn’t find any of your papers in that. Each one needs its code or name (7402/1, or Biology Paper 1) and its date.';
  I.rows = I.msg ? null : build(r); I.step = I.rows ? 'check' : '';
  draw(); if (I.rows) { const h = $('xiFound'); h.focus({preventScroll:true}); h.closest('.panel').scrollIntoView({block:'start'}); sfx('tick'); }
}
const otherText = () => { const L = I.other, mine = L.filter(o => KEYS.includes(o.k));
  return mine.length ? `It has ${list(mine.map(o => `${o.code} ${o.name}`))} in it, but you’ve picked ${list(mine.map(o => `${SUBJ[o.k].board} ${SUBJ[o.k].name}`))}.` : `It has ${list(L.map(o => `${o.name} (${o.code})`))} in it too, which you haven’t picked.`; };

/* ---------- reading a file ---------- */
const say = t => { if (!I) return; I.msg = t; const m = $('xiMsg'); if (m) m.textContent = t; };
/* a photo as a JPEG Claude can take */
async function jpeg(f) { const b = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); }
async function take(files) {
  if (!I || I.busy) return;
  const fs = [...files], pdf = fs.find(isPdf); let pics = fs.filter(isPic).slice(0, 4);
  if (!pdf && !pics.length) { say('That isn’t a PDF or a photo. If it opens in Word or Excel, copy it and paste it in the box.'); return; }
  const me = I, ctl = me.busy = new AbortController(), {signal} = ctl; me.text = ''; me.read = null; draw();
  const stop = msg => { if (I === me) { me.busy = null; me.msg = msg; draw(); } };
  try {
    if (pdf) {
      say('Opening the PDF…');
      const {readPdf, pdfMsg} = await import('../readpdf.js'); let p;
      try { p = await readPdf(pdf, {signal, onStep:({i, n}) => n > 3 && say(`Reading page ${i + 1} of ${n}…`)}); } catch (e) { return stop(e?.code === 'cancelled' ? '' : pdfMsg(e)); }
      if (I !== me) return;
      if (p.empty) { say('That PDF is a scan. Reading it like a photo…'); pics = await p.pics(claude() ? Math.max(1, imgMax) : 4).catch(() => []); }
      else { me.how = 'pdf'; me.read = kind => readPages([p], opts(kind)); }
      p.close();
    }
    if (!me.read) {
      if (!pics.length) return stop('Couldn’t read that PDF. Take a photo or a screenshot of it instead, or paste the words.');
      if (claude()) {
        if (!imgMax) return stop('Photos can’t be read here. Choose the PDF, or copy and paste the words.');
        say('Claude is copying out your timetable. This can take up to a minute.');
        const text = await copyTimetable({images:await Promise.all(pics.slice(0, imgMax).map(f => jpeg(f).catch(() => f))), signal}); if (I !== me) return;
        me.how = 'claude'; me.read = kind => readTimetable(text, opts(kind));
      } else {
        say('Getting the photo reader ready. The first time takes a little longer.');
        const {readWords} = await import('../ocr.js');
        const got = (await readWords(pics, {signal, onStep:({i, n, p, ready}) => ready && I === me && say(`Reading ${n > 1 ? `photo ${i + 1} of ${n}` : 'your timetable'}… ${Math.round(p * 100)}%`)})).map(layout); if (I !== me) return;
        me.how = 'photo'; me.read = kind => readPages(got, {...opts(kind), photo:true});
      }
    }
    me.busy = null; show(me.read());
  } catch (e) { stop(e?.code === 'cancelled' || signal.aborted ? '' : claude() ? aiMsg(e) : 'Couldn’t read that just now. Check your connection (the reader downloads the first time), or paste the words instead.'); }
}
function paste() {
  I.text = $('xiText').value;
  if (!I.text.trim()) { say('Choose a file, or paste your timetable in the box first.'); $('xiText').focus(); return; }
  const text = I.text; I.how = 'paste'; I.read = kind => readTimetable(text, opts(kind)); show(I.read());
}

/* ---------- the page ---------- */
const count = () => I.rows.filter(x => x.on && x.d).length;
const saveText = () => { const n = count(), mock = I.r.kind === 'mock'; return mock ? `Add ${n} mock${s_(n)}` : `Save ${n} date${s_(n)}`; };
function row(x, i) {
  const mock = I.r.kind === 'mock';
  return `<li class="${x.on ? '' : 'off'}" style="--c:var(--${x.k})"><input type="checkbox" data-xi="${i}" ${x.on ? 'checked' : ''} aria-label="${mock ? 'Add' : 'Save'} ${esc(x.name)}">
    <div class="xi-n"><b>${esc(x.name)}</b>${x.warn ? `<em>${esc(x.warn)}</em>` : ''}${x.had ? `<small>${esc(x.had)}</small>` : ''}${x.from ? `<small class="src">“${esc(x.from)}”</small>` : ''}</div>
    <span class="dpick ${x.d ? '' : 'empty'}" data-ph="Pick a date"><input type="date" data-xid="${i}" value="${esc(x.d)}" aria-label="${esc(x.name)} date"></span>
    ${mock ? `<input type="time" class="xi-t" data-xit="${i}" value="${esc(x.at || '')}" step="300" aria-label="${esc(x.name)} start time">`
      : `<span class="ampm" role="group" aria-label="${esc(x.name)} session">${['AM', 'PM'].map(v => `<button type="button" data-xis="${i}" data-v="${v}" aria-pressed="${x.s === v}">${v}</button>`).join('')}</span>`}</li>`;
}
function check() {
  const {r, rows} = I, mock = r.kind === 'mock', n = r.found.length, miss = mock ? [] : EXAMS.filter(e => !rows.some(x => x.id === e.id)), by = KEYS.map(k => [k, miss.filter(e => e.k === k)]).filter(([, L]) => L.length);
  const notes = [r.kind === 'exam' && r.year !== year() && `These are for summer ${r.year}. When you save, Swotbook will count down to ${r.year} instead of ${year()}.`].filter(Boolean);
  return `<button type="button" class="ghost x dk-back" id="xiAgain"><span aria-hidden="true">←</span> Use a different one</button>
  <div class="panel mk xi">
    <h2 id="xiFound" tabindex="-1">${mock ? `Found ${n} mock${s_(n)}` : n ? `Found ${n} of your ${EXAMS.length} papers` : 'Found your papers, but not their dates'}</h2>
    <p class="mk-how">Check each one against your timetable${I.how === 'photo' || I.how === 'claude' ? ', as photos can be misread' : ''}. ${mock ? 'They go in your calendar when you press Add.' : 'Nothing is saved until you press Save.'}</p>
    ${r.summer ? `<div class="xi-kind"><span id="xiKindL">These are</span><div class="seg" role="group" aria-labelledby="xiKindL"><button type="button" data-xk="exam" aria-pressed="${!mock}">Real exams</button><button type="button" data-xk="mock" aria-pressed="${mock}">Mocks</button></div></div>` : ''}
    ${notes.map(t => `<p class="xi-note">${esc(t)}</p>`).join('')}
    ${I.other.length ? `<p class="xi-note">${esc(otherText())} <button type="button" class="ghost x" data-xsub>Change subjects</button></p>` : ''}
    <ul class="xi-l">${rows.map(row).join('')}</ul>
    ${by.length ? `<p class="note xi-miss">Not in there: ${by.map(([k, L]) => esc(`${SUBJ[k].name} ${list(L.map(e => e.p.split(': ')[0].replace(/ \(.*/, '')))}`)).join('; ')}. You can add ${miss.length === 1 ? 'it' : 'them'} by hand.</p>` : ''}
    <div class="row mk-go"><button type="button" id="xiSave" ${count() ? '' : 'disabled'}>${saveText()}</button><button type="button" class="ghost" id="xiCancel">Cancel</button></div>
  </div>`;
}
function start() {
  const pics = claude() && !imgMax ? '' : ' or photo';
  return `<button type="button" class="ghost x dk-back" id="xiCancel"><span aria-hidden="true">←</span> Back</button>
  <div class="panel mk xi" id="xiDrop">
    <h2 id="xiTitle" tabindex="-1">Fill in your dates from a timetable</h2>
    <p class="mk-how">Use the exam timetable your school gave you, for mocks or the real thing. Swotbook finds your papers in it, then you check the dates before they’re saved. ${claude() ? 'PDFs are read on this device; photos are read by Claude.' : 'It’s read on this device and never uploaded.'}</p>
    <div class="mk-scan"><label class="filebtn">Choose a PDF${pics}<input type="file" id="xiFile" accept="application/pdf,.pdf${pics ? ',image/*' : ''}" multiple ${I.busy ? 'disabled' : ''}></label></div>
    <textarea id="xiText" rows="6" aria-label="Your timetable" placeholder="Or paste it here. For example:&#10;Tue 8 June 2027  9:00  7402/1  Biology Paper 1&#10;Mon 14 June 2027  13:30  7402/2  Biology Paper 2" ${I.busy ? 'readonly' : ''}>${esc(I.text)}</textarea>
    <div class="row mk-go"><button type="button" id="xiGo">${I.busy ? 'Stop' : 'Find my exams'}</button><span class="note" id="xiMsg" role="status">${esc(I.msg)}</span>${!I.busy && I.r && I.other?.length && !I.rows ? '<button type="button" class="ghost x" data-xsub>Change subjects</button>' : ''}</div>
  </div>`;
}
function draw() { if (I) $('exImp').innerHTML = I.step === 'check' ? check() : start(); }
/* drawn with the Exams tab. What you're part way through stays as it is, unless you've changed subjects since */
export function renderDates() {
  $('exImp').hidden = !I; if (!I) { $('exImp').innerHTML = ''; return; }
  if (I.r && I.course !== JSON.stringify(course()) && I.read) show(I.read());
  else if (!$('exImp').firstElementChild) draw();
}

/* ---------- saving ---------- */
function save() {
  const mock = I.r.kind === 'mock', L = I.rows.filter(x => x.on && x.d), n = L.length; if (!n) return;
  const before = {exams:S.prefs.exams, year:S.prefs.year, plan:JSON.stringify(S.prefs.plan || null), ev:S.ev}, plan = hasPlan();
  if (mock) {
    const evs = L.map(x => { const old = S.ev.find(v => v.id === x.ev); return {...(old || {id:uid(), t:'mock', k:x.k, ...(x.title ? {title:x.title} : {})}), d:x.d, ...(x.at ? {at:x.at} : x.s ? {s:x.s} : {})}; });
    S.ev = [...S.ev.filter(v => !evs.some(e => e.id === v.id)), ...evs]; putMany(evs.map(v => ['e-' + v.id, v]));
  } else { S.prefs.exams = {...S.prefs.exams, ...Object.fromEntries(L.map(x => [x.id, {d:x.d, s:x.s}]))}; if (I.r.year !== year()) S.prefs.year = I.r.year; }
  if (plan) makePlan();
  putPrefs(); I = null; after(true); refresh(); sfx('tick');
  const first = L.map(x => x.d).sort()[0]; if (mock) openCalendar(first); else window.scrollTo({top:0});
  notice(`${mock ? `${n} mock${s_(n)} in your calendar.` : `${n} exam date${s_(n)} saved.`}${plan ? ' Your plan now works around them.' : ''}`, () => {
    const ids = new Set(before.ev.map(v => v.id)), pairs = mock ? [...S.ev.filter(v => !ids.has(v.id)).map(v => ['e-' + v.id, null]), ...before.ev.filter(v => L.some(x => x.ev === v.id)).map(v => ['e-' + v.id, v])] : [];
    if (mock) S.ev = before.ev; S.prefs.exams = before.exams; S.prefs.year = before.year; if (plan) S.prefs.plan = JSON.parse(before.plan);
    if (pairs.length) putMany(pairs); putPrefs(); refresh();
  });
  emit('dates-in', {mock, n, plan, all:!mock && EXAMS.every(e => S.prefs.exams[e.id]?.d), days:dayDiff(first)});
}

/* wired once by the Exams tab: changed(saved) draws it again */
export function initDates(changed) {
  after = changed; const el = $('exImp');
  const tidy = () => { const b = $('xiSave'); b.disabled = !count(); b.textContent = saveText(); };
  el.addEventListener('click', e => {
    const p = e.target.closest('.dpick input'); if (p) { try { p.showPicker(); } catch (_) {} return; }
    const b = e.target.closest('button'); if (!b || !I) return;
    if (b.id === 'xiCancel') close();
    else if (b.id === 'xiAgain') { I.step = ''; I.rows = null; I.r = null; I.msg = ''; I.other = []; draw(); $('xiTitle').focus({preventScroll:true}); }
    else if (b.id === 'xiGo') { if (I.busy) { I.busy.abort(); I.busy = null; I.msg = ''; I.read = null; I = {...I}; draw(); } else paste(); }
    else if (b.id === 'xiSave') save();
    else if ('xsub' in b.dataset) openPicker('exams');
    else if (b.dataset.xk) { if (b.dataset.xk !== I.r.kind) { const r = I.read(b.dataset.xk); if (r.found.length || r.none.length) show(r); else notice(b.dataset.xk === 'exam' ? 'Those don’t say which papers they are, so they can only be mocks.' : 'Couldn’t read those as mocks.'); el.querySelector(`[data-xk="${I.r.kind}"]`)?.focus(); } }
    else if (b.dataset.xis) { const x = I.rows[+b.dataset.xis]; x.s = x.s === b.dataset.v ? '' : b.dataset.v; b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === x.s)); }
  });
  el.addEventListener('change', e => {
    const t = e.target; if (!I) return;
    if (t.id === 'xiFile') { take(t.files); t.value = ''; }
    else if (t.dataset.xi) { const x = I.rows[+t.dataset.xi]; x.on = t.checked; t.closest('li').classList.toggle('off', !x.on); tidy(); }
    else if (t.dataset.xid) { const x = I.rows[+t.dataset.xid], li = t.closest('li'); x.d = t.value; x.on = !!x.d; li.querySelector('[data-xi]').checked = x.on; li.classList.toggle('off', !x.on); li.querySelector('.dpick').classList.toggle('empty', !x.d); if (x.d) li.querySelector('em')?.remove(); tidy(); }
    else if (t.dataset.xit) { const x = I.rows[+t.dataset.xit]; x.at = t.value; if (!x.at) x.s = ''; }
  });
  el.addEventListener('input', e => { if (e.target.id === 'xiText') I.text = e.target.value; });
  takeFiles(() => $('xiDrop'), take);
}
