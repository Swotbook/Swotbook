/* Settings tab: weekly target and new cards per day (sliders), backup and restore. */
import { $ } from '../util.js';
import { S, put, putAll, putPrefs, refresh, replaceS, setStatus } from '../store.js';
import { weekTarget } from '../derive.js';

const NP = [5, 10, 15, 20, 30];
const nearest = v => NP.reduce((b, x, i) => Math.abs(x - v) < Math.abs(NP[b] - v) ? i : b, 0);
/* the filled part of the track */
const fill = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');

function showTarget(h) { $('tgOut').textContent = h ? h + 'h' : 'No target'; $('setTarget').setAttribute('aria-valuetext', h ? h + ' hours a week' : 'no target'); fill($('setTarget')); }
function showNew(n) { $('npOut').textContent = n + ' a day'; $('newPer').setAttribute('aria-valuetext', n + ' new cards a day'); fill($('newPer'));
  document.querySelectorAll('[data-np]').forEach(b => b.classList.toggle('on', NP[+b.dataset.np] === n)); }

export function renderPrefs() {
  if (document.activeElement !== $('setTarget')) { const t = weekTarget(); $('setTarget').value = Math.min(30, t); showTarget(t); }
  if (document.activeElement !== $('newPer')) { const n = +S.prefs.newPerDay || 15; $('newPer').value = nearest(n); showNew(n); }
}
export function initSettings() {
  $('setTarget').addEventListener('input', e => showTarget(+e.target.value));
  $('setTarget').addEventListener('change', e => { S.prefs.target = Math.max(0, Math.min(30, +e.target.value)); putPrefs(); refresh(); });
  $('newPer').addEventListener('input', e => showNew(NP[+e.target.value]));
  $('newPer').addEventListener('change', e => { S.prefs.newPerDay = NP[+e.target.value]; putPrefs(); refresh(); });
  document.querySelector('.ticks.snap').addEventListener('click', e => {
    const b = e.target.closest('[data-np]'); if (!b) return;
    $('newPer').value = b.dataset.np; showNew(NP[+b.dataset.np]); S.prefs.newPerDay = NP[+b.dataset.np]; putPrefs(); refresh();
  });
  $('bkCopy').addEventListener('click', async () => {
    const t = JSON.stringify(S); $('bkText').value = t;
    try { await navigator.clipboard.writeText(t); setStatus('Backup copied.'); } catch (e) { $('bkText').select(); setStatus('Backup is in the box; copy it from there.'); }
  });
  $('bkLoad').addEventListener('click', () => {
    try {
      const o = JSON.parse($('bkText').value); if (!Array.isArray(o.hw) || !Array.isArray(o.sess)) throw 0;
      S.hw.forEach(h => put('h-' + h.id, null)); S.sess.forEach(s => put('s-' + s.id, null)); S.my.forEach(c => put('c-' + c.id, null));
      replaceS(o); putAll(); refresh(); setStatus('Backup restored.');
    } catch (e) { setStatus('That doesn’t look like a backup from this page.'); }
  });
}
