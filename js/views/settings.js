/* Settings tab: daily XP goal, weekly target, new cards per day and focus timer length (sliders), backup and restore. */
import { $, esc } from '../util.js';
import { S, putPrefs, refresh, restore, setStatus } from '../store.js';
import { SUBJ, KEYS } from '../course.js';
import { FEEDBACK_URL } from '../config.js';
import { openPicker } from './welcome.js';
import { optionTopics, newADay, dayCards, cardMins } from '../srs.js';
import { optionMenu } from './options.js';
import { yearMenu } from './years.js';
import { weekTarget, pace } from '../derive.js';
import { focusMins } from './focus.js';
import { goal, notice } from '../xp.js';
import { sfx } from '../sound.js';

const NP = [5, 10, 15, 20, 30], FM = [15, 20, 25, 30, 45, 60], GL = [50, 100, 150, 200, 300];
const nearest = (v, L = NP) => L.reduce((b, x, i) => Math.abs(x - v) < Math.abs(L[b] - v) ? i : b, 0);
/* the filled part of the track */
const fill = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');

function showTarget(h) { $('tgOut').textContent = h ? h + 'h' : 'No target'; $('setTarget').setAttribute('aria-valuetext', h ? h + ' hours a week' : 'no target'); fill($('setTarget')); }
/* when you'd get to the last one, whether that's in time for your exams, and how long a day's flashcards take at that pace */
const cost = n => cardMins(dayCards(n) - n, n);
function paceNote(n) {
  const p = pace(n); if (!p) return '';
  if (p.left <= n) return p.left === 1 ? 'You have one card left to meet.' : `You have ${p.left} cards left to meet.`;
  if (!p.late) return `At ${n} a day you’ll have met every card by ${p.day}${p.weeks && p.weeks < 30 ? `, ${p.weeks}\u00a0weeks before your first exam` : ''}. That’s up to ${cost(n)}\u00a0min of flashcards a day.`;
  const more = NP.find(x => x > n && !pace(x).late);
  return more ? `That’s not quite enough to meet every card in time for your first exam. ${more} a day would be, at up to ${cost(more)}\u00a0min a day.` : 'There isn’t time to meet every card before your first exam, so rate your topics: cards on red ones come first.';
}
function showNew(n) { $('npOut').textContent = n + ' a day'; $('newPer').setAttribute('aria-valuetext', n + ' new cards a day'); fill($('newPer'));
  $('npNote').textContent = paceNote(n); $('npNote').hidden = !$('npNote').textContent;
  document.querySelectorAll('[data-np]').forEach(b => b.classList.toggle('on', NP[+b.dataset.np] === n)); }
function showFocus(n) { $('fmOut').textContent = n + ' min'; $('focusLen').setAttribute('aria-valuetext', n + ' minutes'); fill($('focusLen'));
  document.querySelectorAll('[data-fm]').forEach(b => b.classList.toggle('on', FM[+b.dataset.fm] === n)); }
const setFocus = i => { S.prefs.focusMins = FM[i]; putPrefs(); refresh(); };
/* about 4 XP a minute (the focus timer's rate) */
function showGoal(n) { $('goalOut').textContent = n + ' XP'; $('goalSet').setAttribute('aria-valuetext', n + ' XP a day'); fill($('goalSet'));
  $('goalNote').textContent = `About ${Math.round(n / 20) * 5} minutes of revision a day.`;
  document.querySelectorAll('[data-gl]').forEach(b => b.classList.toggle('on', GL[+b.dataset.gl] === n)); }
const setGoal = i => { S.prefs.goal = GL[i]; putPrefs(); refresh(); };

export function renderPrefs() {
  const opts = optionTopics();
  $('mySubj').innerHTML = KEYS.map(k => `<li style="--c:var(--${k})"><span class="sw"></span><b>${esc(SUBJ[k].name)}</b> <span>${esc(SUBJ[k].board || 'Your own decks')}</span>${yearMenu(k)}${opts.filter(o => o.k === k).map(o => `<label class="ms-opt"><span>${esc(o.t)}</span>${optionMenu(o)}</label>`).join('')}</li>`).join('') + `<li><span class="sw" style="--c:var(--mut)"></span><b>Exams</b> <span>summer ${+S.prefs.year || ''}</span></li>`;
  if (document.activeElement !== $('setTarget')) { const t = weekTarget(); $('setTarget').value = Math.min(30, t); showTarget(t); }
  if (document.activeElement !== $('newPer')) { const n = newADay(); $('newPer').value = nearest(n); showNew(n); }
  $('newMeet').checked = S.prefs.meet !== 'off';
  if (document.activeElement !== $('focusLen')) { const i = nearest(focusMins(), FM); $('focusLen').value = i; showFocus(FM[i]); }
  if (document.activeElement !== $('goalSet')) { const i = nearest(goal(), GL); $('goalSet').value = i; showGoal(GL[i]); }
}
export function initSettings() {
  $('setTarget').addEventListener('input', e => showTarget(+e.target.value));
  $('setTarget').addEventListener('change', e => { S.prefs.target = Math.max(0, Math.min(30, +e.target.value)); putPrefs(); refresh(); });
  if (apple() && navigator.maxTouchPoints) $('lSound').parentNode.append('. Can’t hear them? Turn silent mode off');
  $('newMeet').addEventListener('change', e => { S.prefs.meet = e.target.checked ? 'on' : 'off'; putPrefs(); });
  $('newPer').addEventListener('input', e => showNew(NP[+e.target.value]));
  $('newPer').addEventListener('change', e => { S.prefs.newPerDay = NP[+e.target.value]; putPrefs(); refresh(); });
  $('goalSet').addEventListener('input', e => showGoal(GL[+e.target.value]));
  $('goalSet').addEventListener('change', e => setGoal(+e.target.value));
  $('goalTicks').addEventListener('click', e => { const b = e.target.closest('[data-gl]'); if (!b) return; $('goalSet').value = b.dataset.gl; showGoal(GL[+b.dataset.gl]); setGoal(+b.dataset.gl); });
  $('focusLen').addEventListener('input', e => showFocus(FM[+e.target.value]));
  $('focusLen').addEventListener('change', e => setFocus(+e.target.value));
  $('fmTicks').addEventListener('click', e => { const b = e.target.closest('[data-fm]'); if (!b) return; $('focusLen').value = b.dataset.fm; showFocus(FM[+b.dataset.fm]); setFocus(+b.dataset.fm); });
  $('npTicks').addEventListener('click', e => {
    const b = e.target.closest('[data-np]'); if (!b) return;
    $('newPer').value = b.dataset.np; showNew(NP[+b.dataset.np]); S.prefs.newPerDay = NP[+b.dataset.np]; putPrefs(); refresh();
  });
  $('bkCopy').addEventListener('click', async () => {
    const t = JSON.stringify(S); $('bkText').value = t;
    try { await navigator.clipboard.writeText(t); $('bkMsg').textContent = 'Copied. Paste it somewhere safe, like a note or an email to yourself.'; } catch (e) { $('bkText').select(); $('bkMsg').textContent = 'It’s in the box. Copy it from there.'; }
  });
  $('subChange').addEventListener('click', openPicker);
  $('installBtn').addEventListener('click', async () => { const e = installEv; if (!e) return; installEv = null; e.prompt(); try { await e.userChoice; } catch (_) {} renderInstall(); });
  renderInstall();
  document.querySelectorAll('[data-feedback]').forEach(a => { a.href = FEEDBACK_URL; });
  document.addEventListener('click', e => { const b = e.target.closest('[data-share]'); if (b) share(b); });
  $('bkLoad').addEventListener('click', () => {
    let o = null; try { o = JSON.parse($('bkText').value); } catch (e) {}
    if (!Array.isArray(o?.hw) || !Array.isArray(o?.sess)) { $('bkMsg').textContent = $('bkText').value.trim() ? 'That isn’t a Swotbook backup, or part of it is missing. Copy all of it and try again.' : 'Paste a backup into the box first.'; return; }
    const undo = restore(o); $('bkText').value = ''; $('bkMsg').textContent = ''; notice('Backup restored.', undo);
  });
}

/* Get the app: Chrome, Edge and Android offer an Install button; on iPhone and iPad it's Safari's Share menu.
   Hidden in the Claude copy and once it's already installed. */
let installEv = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const apple = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function renderInstall() {
  const can = !window.claude && !installed() && (installEv || apple());
  $('installSec').hidden = !can; if (!can) return;
  $('installBtn').hidden = !installEv;
  $('installNote').textContent = installEv ? 'Put Swotbook on your home screen or desktop. It opens in its own window, like an app, and works with no internet.'
    : 'Put Swotbook on your home screen: in Safari, tap the Share button, then Add to Home Screen. It opens full screen, like an app, and works with no internet.';
}
addEventListener('beforeinstallprompt', e => { installEv = e; renderInstall(); });
addEventListener('appinstalled', () => { installEv = null; renderInstall(); setStatus('Swotbook is installed. Open it from your home screen.'); });

/* Share with a friend: the phone's share sheet where there is one, otherwise copy the link */
const SHARE = {title:'Swotbook', text:'Swotbook, a free A level revision planner: flashcards, red/amber/green topic tracking and exam countdowns for AQA, Edexcel and OCR. No sign-up.'};
async function share(btn) {
  const url = location.origin + location.pathname;
  if (navigator.share) { try { await navigator.share({...SHARE, url}); sfx('sent'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(url); btn.textContent = 'Link copied'; sfx('tick'); }
  catch (e) { window.prompt('Copy this link to share it:', url); return; }
  setTimeout(() => { btn.textContent = was; }, 2000);
}
