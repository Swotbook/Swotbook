/* Homework tab: add, tick off and delete tasks, grouped by when they're due. */
import { $, esc, fmtDay, dayDiff, uid, iso, addDays, today, T0 } from '../util.js';
import { SUBJ } from '../course.js';
import { S, put, refresh } from '../store.js';
import { fillSubjects, tickDone } from './today.js';
import { initImporter } from './importer.js';
import { xpNow, gain } from '../xp.js';
import { sfx } from '../sound.js';

let filter = 'todo';

function row(h, when, cls) {
  return `<li class="${h.done ? 'done' : ''}" data-id="${esc(h.id)}">
    <input type="checkbox" aria-label="Mark ${esc(h.title)} done" ${h.done ? 'checked' : ''}>
    <span class="t">${esc(h.title)}<small><span class="sw" style="--c:var(--${esc(h.subj)})"></span>${esc(SUBJ[h.subj]?.name || '')}</small></span>
    <span class="due ${cls}">${when}</span>
    <button type="button" class="del" data-del aria-label="Delete ${esc(h.title)}">×</button></li>`;
}
const group = (title, items, cls = '') => items.length ? `<h4 class="grp ${cls}">${title} <span>${items.length}</span></h4><ul class="hwl">${items.join('')}</ul>` : '';

export function renderHw() {
  fillSubjects($('hSubj'));
  if (filter === 'done') {
    const L = S.hw.filter(h => h.done).sort((a, b) => b.due.localeCompare(a.due));
    $('hwList').innerHTML = L.length ? group('Done', L.map(h => row(h, fmtDay(h.due), ''))) : '<p class="empty">Nothing completed yet.</p>';
    return;
  }
  const L = S.hw.filter(h => !h.done).sort((a, b) => a.due.localeCompare(b.due)), late = [], week = [], later = [];
  for (const h of L) {
    const n = dayDiff(h.due);
    if (n < 0) late.push(row(h, `${-n} day${n === -1 ? '' : 's'} late`, 'late'));
    else if (n <= 6) week.push(row(h, n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : 'Due ' + fmtDay(h.due).split(' ')[0], n <= 2 ? 'soon' : ''));
    else later.push(row(h, fmtDay(h.due), ''));
  }
  $('hwList').innerHTML = L.length ? group('Overdue', late, 'late') + group('This week', week) + group('Later', later)
    : '<p class="empty">Nothing to do. Add homework above, or paste a list from your school’s homework app.</p>';
}

/* the add form and the importer open one at a time */
function openDrawer(id) {
  for (const [d, b] of [['fHw', 'hwAddBtn'], ['impBox', 'hwImpBtn']]) {
    const show = d === id && $(d).hidden;
    $(d).hidden = !show; $(b).setAttribute('aria-expanded', show);
  }
  if (!$('fHw').hidden) $('hTitle').focus();
}

export function initHomework() {
  $('hDue').value = iso(addDays(today(), 7));
  $('hwAddBtn').addEventListener('click', () => openDrawer('fHw'));
  $('hwImpBtn').addEventListener('click', () => openDrawer('impBox'));
  document.querySelectorAll('#p-homework [data-close]').forEach(b => b.addEventListener('click', () => openDrawer(null)));
  $('fHw').addEventListener('submit', e => {
    e.preventDefault();
    const h = {id:uid(), subj:$('hSubj').value, title:$('hTitle').value.trim(), due:$('hDue').value, done:false}; if (!h.title) return;
    S.hw.push(h); put('h-' + h.id, h); $('hTitle').value = ''; $('hTitle').focus(); refresh();
  });
  $('hwList').addEventListener('change', e => {
    const li = e.target.closest('li'), h = li && S.hw.find(x => x.id === li.dataset.id); if (!h) return;
    const b = xpNow(); h.done = e.target.checked; if (h.done) sfx('tick'); if (h.done) h.dd = T0(); else delete h.dd;
    put('h-' + h.id, h); gain(b, e.target); if (h.done) tickDone(li, e.target); else refresh();
  });
  $('hwList').addEventListener('click', e => { if (!e.target.closest('[data-del]')) return; const id = e.target.closest('li').dataset.id; S.hw = S.hw.filter(x => x.id !== id); put('h-' + id, null); refresh(); });
  $('hwSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $('hwSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderHw(); });
  initImporter();
}
