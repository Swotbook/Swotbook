/* Homework tab: what's due, in order, to tick off. Tap one to change or delete it (js/views/add.js). */
import { $, esc, fmtDay, dayDiff, T0 } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh } from '../store.js';
import { tickDone } from './today.js';
import { openAdd } from './add.js';
import { initImporter } from './importer.js';
import { lessons, periodsOf } from '../lessons.js';
import { xpNow, gain } from '../xp.js';
import { sfx } from '../sound.js';

let filter = 'todo';

function row(h, when, cls) {
  return `<li class="${h.done ? 'done' : ''}" data-id="${esc(h.id)}">
    <input type="checkbox" aria-label="Mark ${esc(h.title)} done" ${h.done ? 'checked' : ''}>
    <button type="button" class="hw-t"><span class="t">${esc(h.title)}<small><span class="sw" style="--c:var(--${esc(h.subj)})"></span>${esc(SUBJ[h.subj]?.name || '')}</small></span><span class="due ${cls}">${when}</span></button></li>`;
}
const group = (title, items, cls = '') => items.length ? `<h4 class="grp ${cls}">${title} <span>${items.length}</span></h4><ul class="hwl">${items.join('')}</ul>` : '';

/* ", P3": the lesson it's for, once you've put your lessons in */
const when = h => { const p = periodsOf(h.due, h.subj); return p ? ', ' + p.split(' and ')[0] : ''; };
export function renderHw() {
  $('hwLes').innerHTML = KEYS.length ? lessons() ? '<button type="button" class="lk" data-lessons>Your lessons</button>' : '<b>When’s your next lesson?</b> Put your school timetable in once, and homework fills in the day itself. <button type="button" class="lk" data-lessons>Add your lessons</button>' : '';
  if (filter === 'done') {
    const L = S.hw.filter(h => h.done).sort((a, b) => b.due.localeCompare(a.due));
    $('hwList').innerHTML = L.length ? group('Done', L.map(h => row(h, fmtDay(h.due), ''))) : '<p class="empty">Nothing completed yet.</p>';
    return;
  }
  const L = S.hw.filter(h => !h.done).sort((a, b) => a.due.localeCompare(b.due)), late = [], week = [], later = [];
  for (const h of L) {
    const n = dayDiff(h.due);
    if (n < 0) late.push(row(h, `${-n} day${n === -1 ? '' : 's'} late`, 'late'));
    else if (n <= 6) week.push(row(h, (n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : 'Due ' + fmtDay(h.due).split(' ')[0]) + when(h), n <= 2 ? 'soon' : ''));
    else later.push(row(h, fmtDay(h.due), ''));
  }
  $('hwList').innerHTML = L.length ? group('Overdue', late, 'late') + group('This week', week) + group('Later', later)
    : '<p class="empty">Nothing to do. Add homework above, or paste a list from your school’s homework app.</p>';
}

const paste = open => { $('impBox').hidden = !open; $('hwImpBtn').setAttribute('aria-expanded', open); };

export function initHomework() {
  $('hwAddBtn').addEventListener('click', () => { paste(false); openAdd({t:'hw'}); });
  $('hwImpBtn').addEventListener('click', () => paste($('impBox').hidden));
  $('impClose').addEventListener('click', () => { paste(false); $('hwImpBtn').focus(); });
  $('hwList').addEventListener('change', e => {
    const li = e.target.closest('li'), h = li && S.hw.find(x => x.id === li.dataset.id); if (!h) return;
    const b = xpNow(); h.done = e.target.checked; if (h.done) sfx('tick'); if (h.done) h.dd = T0(); else delete h.dd;
    put('h-' + h.id, h); gain(b, e.target); if (h.done) tickDone(li, e.target); else refresh();
  });
  $('hwList').addEventListener('click', e => { const b = e.target.closest('.hw-t'); if (b) openAdd({id:b.closest('li').dataset.id}); });
  $('hwSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $('hwSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderHw(); });
  initImporter();
}
