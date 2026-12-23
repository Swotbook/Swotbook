/* Exams tab: your mocks, a timeline of dated papers, a short list of papers still missing a date, and a date editor. Dates can
   also be filled in from a timetable (js/views/filldates.js). */
import { $, esc, parseISO, dayDiff, T0 } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, putPrefs, refresh } from '../store.js';
import { applyCourse } from '../setup.js';
import { examList, nextExam } from '../derive.js';
import { evName, evEnd } from '../events.js';
import { openCalendar } from './calendar.js';
import { filling, openDates, renderDates, initDates } from './filldates.js';

let exEdit = null;
const yr = () => +S.prefs.year || new Date().getFullYear() + 1;
const parts = e => { const [a, b] = e.p.split(': '); return {name:`${SUBJ[e.k].name} ${a}`, paper:a, sub:b || ''}; };

const when = d => { const x = parseISO(d); return `<span class="d">${x.getDate()}<small>${x.toLocaleDateString('en-GB', {month:'short'})}</small></span>`; };
const wd = d => parseISO(d).toLocaleDateString('en-GB', {weekday:'short'});
const away = n => n < 0 ? 'Done' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `in ${n} days`;

function editor(L) {
  return KEYS.map(k => { const own = SUBJ[k].own, n = own ? L.filter(e => e.k === k).length : 0; return `<li class="exg"><h4><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}</h4>` + L.filter(e => e.k === k).sort((a, b) => own ? a.id.localeCompare(b.id) : 0).map(e => {
    const n = parts(e);
    return `<div class="exe"><span class="lab">${esc(n.paper)}${n.sub ? `<small>${esc(n.sub)}</small>` : ''}</span>
      <span class="dpick ${e.d ? '' : 'empty'}" data-ph="Pick a date"><input type="date" data-exd="${e.id}" value="${esc(e.d || '')}" min="${yr() - 1}-09-01" max="${yr()}-07-31" aria-label="${esc(n.name)} date"></span>
      <span class="ampm" role="group" aria-label="${esc(n.name)} session">${['AM', 'PM'].map(v => `<button type="button" data-exs="${e.id}" data-v="${v}" aria-pressed="${e.s === v}">${v}</button>`).join('')}</span></div>`;
  }).join('') + (own ? `<p class="exe-n">${n < 6 ? `<button type="button" class="ghost x" data-exn="${k}" data-n="${n + 1}">Add a paper</button>` : ''}${n ? `<button type="button" class="ghost x" data-exn="${k}" data-n="${n - 1}">Take off Paper ${n}</button>` : ''}</p>` : '') + '</li>'; }).join('');
}

export function renderExams() {
  const L = examList(), dated = L.filter(e => e.d), set = dated.length, editing = exEdit ?? set === 0, nx = nextExam(), todo = L.length - set;
  $('exMain').hidden = filling(); renderDates();
  /* mocks still to come, from your calendar */
  const M = editing ? [] : S.ev.filter(v => v.t === 'mock' && evEnd(v) >= T0()).sort((a, b) => a.d.localeCompare(b.d) || (a.at || a.s || '').localeCompare(b.at || b.s || ''));
  $('exTitle').textContent = M.length ? 'Exams' : `Exams, summer ${yr()}`;
  $('exMocks').innerHTML = M.length ? `<h3 class="ex-h">Mocks</h3><ol class="exl">${M.map(v => `<li style="--c:var(--${SUBJ[v.k] ? v.k : 'acc'})">${when(v.d)}
      <span class="p"><span class="sw"></span><button type="button" class="ex-m" data-exm="${esc(v.d)}">${esc(evName(v).replace(/ mock$/i, ''))}</button><small>${[wd(v.d), v.at || v.s].filter(Boolean).map(esc).join(' · ')}</small></span>
      <span class="left">${away(dayDiff(v.d))}</span></li>`).join('')}</ol><h3 class="ex-h">Summer ${yr()}</h3>` : '';
  $('exTip').hidden = !editing; $('exMore').hidden = true;
  $('exEdit').textContent = editing ? 'Done' : 'Edit dates'; $('exEdit').hidden = set === 0 && exEdit === null;
  $('exList').className = editing ? 'exedit' : 'exl';
  if (editing) {
    $('exList').innerHTML = editor(L); $('exMissing').innerHTML = '';
    $('exNote').textContent = 'Or pick them yourself. They save as you go.'; $('exList').before($('exNote'));
    return;
  }
  $('exList').innerHTML = dated.map(e => {
    const n = dayDiff(e.d), p = parts(e);
    return `<li class="${n < 0 ? 'past' : ''} ${nx && nx.id === e.id ? 'next' : ''}" style="--c:var(--${e.k})">
      ${when(e.d)}
      <span class="p"><span class="sw"></span>${esc(p.name)}<small>${[wd(e.d), e.s, p.sub, e.len].filter(Boolean).map(esc).join(' · ')}</small></span>
      <span class="left">${away(n)}</span></li>`;
  }).join('');
  const miss = KEYS.map(k => [k, L.filter(e => e.k === k && !e.d)]).filter(([, m]) => m.length);
  $('exMissing').innerHTML = miss.length ? `<div class="panel missing"><div><b>${todo} paper${todo === 1 ? "" : "s"} still need${todo === 1 ? "s" : ""} a date</b>
    <p>${miss.map(([k, m]) => `<span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}: ${m.map(e => esc(parts(e).paper)).join(', ')}</span>`).join('')}</p></div>
    <div class="row"><button type="button" class="x" id="exUse3">Use my timetable</button><button type="button" class="ghost x" id="exAdd">Add them by hand</button></div></div>` : '';
  $('exMore').hidden = !!miss.length;   // the box above offers it already
  $('exNote').textContent = ''; $('exMissing').after($('exNote'));
}
export function initExams() {
  initDates(saved => { if (saved) exEdit = null; renderExams(); });   // once they're saved, show the list
  $('exUse').addEventListener('click', openDates); $('exUse2').addEventListener('click', openDates);
  $('exMocks').addEventListener('click', e => { const b = e.target.closest('[data-exm]'); if (b) openCalendar(b.dataset.exm); });
  const toggle = () => { const set = examList().filter(e => e.d).length; exEdit = !(exEdit ?? set === 0); renderExams(); };
  $('exEdit').addEventListener('click', toggle);
  $('exMissing').addEventListener('click', e => { if (e.target.id === 'exAdd') { exEdit = true; renderExams(); } else if (e.target.id === 'exUse3') openDates(); });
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
    /* how many papers a subject of your own has */
    const p = e.target.closest('[data-exn]'); if (p) { const k = p.dataset.exn, n = +p.dataset.n, c = S.prefs.course; if (exEdit === null) exEdit = true; S.prefs.course = {...c, [k]:{...c[k], ex:n}}; putPrefs(); applyCourse().then(() => $('exList').querySelector(`[data-exn="${k}"]`)?.focus({preventScroll:true})); return; }
    const b = e.target.closest('[data-exs]'); if (!b) return;
    const id = b.dataset.exs, cur = S.prefs.exams[id]?.s;
    save(id, 's', cur === b.dataset.v ? '' : b.dataset.v, `[data-exs="${id}"][data-v="${b.dataset.v}"]`);   // tap again to clear
  });
}
