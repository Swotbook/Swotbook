/* Settings > Account and sync, and the small sync status label in the sidebar. Signing in happens in the
   account sheet (account.js). */
import { $, esc } from '../util.js';
import { cloud, onCloud, configured, sync, pendingCount } from '../sync/cloud.js';
import { syncStatus } from './account.js';

const LABEL = {loading:'Connecting…', syncing:'Syncing…', synced:'Synced', offline:'Offline', error:'Sync error'};

function renderPill() {
  const p = $('syncPill'), show = configured && LABEL[cloud.state] && !(cloud.state === 'loading');
  /* only on a device that's signed in (offline, Supabase can't say who you are yet, but the saved sign-in is still here) */
  const mine = cloud.email || localStorage.getItem('alevel-auth');
  p.hidden = !show || cloud.state === 'signed-out' || !mine;
  if (p.hidden) return;
  p.dataset.state = cloud.state;
  const waiting = pendingCount();
  p.querySelector('span').textContent = LABEL[cloud.state] + (cloud.state === 'offline' && waiting ? ` · ${waiting} to upload` : '');
  p.title = cloud.state === 'offline' ? 'Changes are saved on this device and will upload when you’re back online.' : cloud.state === 'error' ? cloud.error : 'Open sync settings';
}

function renderBox() {
  const B = $('cloudBox');
  /* shown when accounts are set up in js/config.js, or in the Claude copy */
  $('syncSec').hidden = !(configured || window.claude);
  if (window.claude) document.querySelectorAll('.privacy').forEach(p => { p.textContent = 'This copy saves your progress to your Claude account.'; });
  if (window.claude) { B.innerHTML = '<p class="note" style="margin:0">This copy saves to your Claude account automatically.</p>'; return; }
  const foot = document.querySelector('.foot .privacy');
  if (foot && configured) foot.textContent = cloud.email ? 'Your progress is saved on this device and backed up to your account.' : 'Your progress is saved on this device. Sign in to back it up and use it on your other devices.';
  if (!configured) { B.innerHTML = '<p class="note" style="margin:0">Cloud sync isn’t set up yet. Follow <b>supabase/SETUP.md</b> in the repo, then add your Supabase details to <b>js/config.js</b>.</p>'; return; }
  if (cloud.email) {
    B.innerHTML = `<p style="margin:0">Signed in as <b>${esc(cloud.email)}</b></p>
      <p class="note">${syncStatus()}</p>
      <div class="row" style="margin-top:12px"><button type="button" class="ghost" id="cSync">Sync now</button><button type="button" class="ghost" data-acc="account">Account and password</button></div>`;
    return;
  }
  if (cloud.state === 'loading') { B.innerHTML = '<p class="note" style="margin:0">Connecting…</p>'; return; }
  B.innerHTML = `<p style="margin:0 0 4px"><b>Back up your progress</b> and use Swotbook on your phone, laptop or a school computer, with a free account.</p>
    <p class="note" style="margin:0 0 12px">Without one, your progress stays in this browser on this device.</p>
    <div class="row"><button type="button" data-acc="signup">Create a free account</button><button type="button" class="ghost" data-acc="signin">Sign in</button></div>
    ${cloud.state === 'offline' ? '<p class="note">You’re offline. Signing in needs an internet connection.</p>' : ''}`;
}
export function renderCloud() { renderPill(); renderBox(); }

export function initCloud() {
  onCloud(renderCloud);
  $('cloudBox').addEventListener('click', e => { if (e.target.id === 'cSync') sync(); });
  renderCloud();
}
