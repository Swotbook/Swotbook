/* Exams tab: a timeline of dated papers, a short list of papers still missing a date, and a date editor. */
import { $, esc, parseISO, dayDiff } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, putPrefs, refresh } from '../store.js';
import { examList, nextExam } from '../derive.js';

let exEdit = null;
const yr = () => +S.prefs.year || new Date().getFullYear() + 1;
const parts = e => { const [a, b] = e.p.split(': '); return {name:`${SUBJ[e.k].name} ${a}`, paper:a, sub:b || ''}; };

function editor(L) {
  return KEYS.map(k => `<li class="exg"><h4><span class="sw" style="--c:var(--${k})"></span>${SUBJ[k].name}</h4>` + L.filter(e => e.k === k).map(e => {
    const n = parts(e);
    return `<div class="exe"><span class="lab">${esc(n.paper)}${n.sub ? `<small>${esc(n.sub)}</small>` : ''}</span>
      <span class="dpick ${e.d ? '' : 'empty'}" data-ph="Pick a date"><input type="date" data-exd="${e.id}" value="${esc(e.d || '')}" min="${yr() - 1}-09-01" max="${yr()}-07-31" aria-label="${esc(n.name)} date"></span>
      <span class="ampm" role="group" aria-label="${esc(n.name)} session">${['AM', 'PM'].map(v => `<button type="button" data-exs="${e.id}" data-v="${v}" aria-pressed="${e.s === v}">${v}</button>`).join('')}</span></div>`;
  }).join('') + '</li>').join('');
}

export function renderExams() {
  const L = examList(), dated = L.filter(e => e.d), set = dated.length, editing = exEdit ?? set === 0, nx = nextExam(), todo = L.length - set;
  $('exTitle').textContent = `Exams, summer ${yr()}`;
  $('exEdit').textContent = editing ? 'Done' : 'Edit dates'; $('exEdit').hidden = set === 0 && exEdit === null;
  $('exList').className = editing ? 'exedit' : 'exl';
  if (editing) {
    $('exList').innerHTML = editor(L); $('exMissing').innerHTML = '';
    $('exNote').textContent = 'Copy the dates from your board’s or school’s exam timetable. They save as you type.';
    return;
  }
  $('exList').innerHTML = dated.map(e => {
    const n = dayDiff(e.d), dt = parseISO(e.d), p = parts(e);
    const left = n < 0 ? 'Done' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `in ${n} days`;
    return `<li class="${n < 0 ? 'past' : ''} ${nx && nx.id === e.id ? 'next' : ''}" style="--c:var(--${e.k})">
      <span class="d">${dt.getDate()}<small>${dt.toLocaleDateString('en-GB', {month:'short'})}</small></span>
      <span class="p">${esc(p.name)}<small>${[dt.toLocaleDateString('en-GB', {weekday:'short'}), e.s, p.sub, e.len].filter(Boolean).map(esc).join(' · ')}</small></span>
      <span class="left">${left}</span></li>`;
  }).join('');
  const miss = KEYS.map(k => [k, L.filter(e => e.k === k && !e.d)]).filter(([, m]) => m.length);
  $('exMissing').innerHTML = miss.length ? `<div class="panel missing"><div><b>${todo} paper${todo === 1 ? "" : "s"} still need${todo === 1 ? "s" : ""} a date</b>
    <p>${miss.map(([k, m]) => `<span><span class="sw" style="--c:var(--${k})"></span>${SUBJ[k].name}: ${m.map(e => esc(parts(e).paper)).join(', ')}</span>`).join('')}</p></div>
    <button type="button" class="ghost x" id="exAdd">Add dates</button></div>` : '';
  $('exNote').textContent = '';
}
export function initExams() {
  const toggle = () => { const set = examList().filter(e => e.d).length; exEdit = !(exEdit ?? set === 0); renderExams(); };
  $('exEdit').addEventListener('click', toggle);
  $('exMissing').addEventListener('click', e => { if (e.target.id === 'exAdd') { exEdit = true; renderExams(); } });
  const save = (id, k, v, focus) => {
    if (exEdit === null) exEdit = true;
    const cur = {...(S.prefs.exams[id] || {})}; cur[k] = v;
    S.prefs.exams = {...S.prefs.exams, [id]:cur}; putPrefs(); refresh();
    document.querySelector(focus)?.focus();
  };
  $('exList').addEventListener('change', e => { const id = e.target.dataset.exd; if (id) save(id, 'd', e.target.value, `[data-exd="${id}"]`); });
  $('exList').addEventListener('input', e => { const w = e.target.closest('.dpick'); if (w) w.classList.toggle('empty', !e.target.value); });
  $('exList').addEventListener('click', e => {
    const d = e.target.closest('[data-exd]'); if (d) { try { d.showPicker(); } catch (_) {} return; }
    const b = e.target.closest('[data-exs]'); if (!b) return;
    const id = b.dataset.exs, cur = S.prefs.exams[id]?.s;
    save(id, 's', cur === b.dataset.v ? '' : b.dataset.v, `[data-exs="${id}"][data-v="${b.dataset.v}"]`);   // tap again to clear
  });
}
