/* Settings > Sync across devices, and the small sync status label in the header. */
import { $, esc } from '../util.js';
import { cloud, onCloud, configured, signIn, signOut, sync, pendingCount } from '../sync/cloud.js';

const LABEL = {loading:'Connecting…', syncing:'Syncing…', synced:'Synced', offline:'Offline', error:'Sync error'};
let sent = '', msg = '';

function renderPill() {
  const p = $('syncPill'), show = configured && LABEL[cloud.state] && !(cloud.state === 'loading');
  p.hidden = !show || cloud.state === 'signed-out';
  if (p.hidden) return;
  p.dataset.state = cloud.state;
  const waiting = pendingCount();
  p.querySelector('span').textContent = LABEL[cloud.state] + (cloud.state === 'offline' && waiting ? ` · ${waiting} to upload` : '');
  p.title = cloud.state === 'offline' ? 'Changes are saved on this device and will upload when you’re back online.' : cloud.state === 'error' ? cloud.error : 'Open sync settings';
}

function renderBox() {
  const B = $('cloudBox');
  /* the public site has no accounts: the section only shows when sync is set up (or in the Claude copy) */
  $('syncSec').hidden = !(configured || window.claude);
  if (window.claude) document.querySelectorAll('.privacy').forEach(p => { p.textContent = 'This copy saves your progress to your Claude account.'; });
  if (B.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;   // don't wipe what you're typing
  if (window.claude) { B.innerHTML = '<p class="note" style="margin:0">This copy saves to your Claude account automatically.</p>'; return; }
  if (!configured) { B.innerHTML = '<p class="note" style="margin:0">Cloud sync isn’t set up yet. Follow <b>supabase/SETUP.md</b> in the repo, then add your Supabase details to <b>js/config.js</b>.</p>'; return; }
  const s = cloud.state;
  if (cloud.email) {
    const when = cloud.lastSync ? cloud.lastSync.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'}) : '';
    B.innerHTML = `<p style="margin:0">Signed in as <b>${esc(cloud.email)}</b></p>
      <p class="note">${s === 'offline' ? 'Offline. Changes are saved here and will upload when you’re back online.' : s === 'error' ? 'Couldn’t sync: ' + esc(cloud.error) : s === 'syncing' ? 'Syncing…' : when ? 'Last synced at ' + when + '.' : ''}</p>
      <div class="row" style="margin-top:12px"><button type="button" class="ghost" id="cSync">Sync now</button><button type="button" class="ghost" id="cOut">Sign out</button></div>`;
    return;
  }
  if (s === 'loading') { B.innerHTML = '<p class="note" style="margin:0">Connecting…</p>'; return; }
  B.innerHTML = `<p style="margin:0 0 4px"><b>Sign in to sync</b> your progress between your devices.</p>
    <p class="note" style="margin:0 0 12px">We’ll email you a sign-in link, no password. Open it on this device.</p>
    <form id="cForm" class="row"><label class="w2">Email<input id="cEmail" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com" value="${esc(sent)}"></label><button type="submit">Send sign-in link</button></form>
    ${msg ? `<p class="note" role="status">${msg}</p>` : s === 'offline' ? '<p class="note">You’re offline. Sign-in needs an internet connection.</p>' : ''}`;
}
export function renderCloud() { renderPill(); renderBox(); }

export function initCloud() {
  onCloud(renderCloud);
  $('cloudBox').addEventListener('submit', async e => {
    if (e.target.id !== 'cForm') return; e.preventDefault();
    const email = $('cEmail').value.trim(), btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Sending…';
    try { await signIn(email); sent = email; msg = `Link sent to <b>${esc(email)}</b>. Open the email on this device and tap the link. It can take a minute to arrive.`; }
    catch (err) { msg = 'Couldn’t send the link: ' + esc(err.message || err) + (/rate/i.test(err.message || '') ? ' Supabase only sends a few emails an hour; try again later.' : ''); }
    document.activeElement?.blur(); renderBox();
  });
  $('cloudBox').addEventListener('click', async e => {
    if (e.target.id === 'cSync') sync();
    if (e.target.id === 'cOut') { msg = ''; await signOut(); renderCloud(); }
  });
  renderCloud();
}
