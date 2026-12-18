/* Accounts: sign in, create a free account, or get a sign-in link by email, so your progress backs up and
   follows you to your other devices. It only appears when cloud sync is set up in js/config.js; the copy
   inside Claude saves to the Claude account instead.
   - Passwords go straight to Supabase over HTTPS. This site never stores or sees them afterwards.
   - Any [data-acc] button opens it: data-acc="signin", "signup" or "magic" ("account" when signed in).
   - When an account that already has subjects signs in on the intro page, those subjects load and Today opens. */
import { $, esc } from '../util.js';
import { S } from '../store.js';
import { go } from '../router.js';
import { applyCourse } from '../setup.js';
import { cloud, onCloud, configured, signIn, signInPassword, signUp, setPassword, signOut, sync } from '../sync/cloud.js';

let dlg = null, mode = 'signin', email = '', msg = '', bad = false, sentTo = '', busy = false;
let had = 'null';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const USER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
const MIN = 8;

/* what Supabase says, in plain words */
function why(e, f) {
  const m = e?.message || String(e);
  /* Supabase's own email service only writes to the site owner's address, until the site has its own (supabase/SETUP.md) */
  if (/not authori[sz]ed|error sending|unable to send/i.test(m)) return f === 'signup'
    ? 'This site can’t send the email that confirms a new account to that address yet. (If you run this site: turn off Confirm email in Supabase, as supabase/SETUP.md explains.)'
    : 'This site can’t send emails to that address yet. Sign in with your email and password instead.';
  if (/invalid login credentials/i.test(m)) return 'That email and password don’t match. Check them, or get a sign-in link by email instead.';
  if (/email not confirmed/i.test(m)) return 'Confirm your email first: open the link we sent when you created your account.';
  if (/already registered|already been registered|already exists/i.test(m)) return 'There’s already an account with that email. Sign in instead.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Too many tries for now. Wait a minute, then try again.';
  if (/password/i.test(m) && /least|short|weak|characters/i.test(m)) return `Choose a longer password: at least ${MIN} characters.`;
  if (/same.*password|different from the old/i.test(m)) return 'That’s your current password. Choose a new one.';
  if (/internet|network|fetch|load failed|offline/i.test(m) || !navigator.onLine) return 'You’re offline. Signing in needs an internet connection.';
  return m;
}
const time = d => d.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
export function syncStatus() {
  return {loading:'Connecting…', syncing:'Syncing…', synced:cloud.lastSync ? `Synced at ${time(cloud.lastSync)}` : 'Synced',
    offline:'Offline. Changes are saved here and upload when you’re back online.', error:'Couldn’t sync: ' + esc(cloud.error)}[cloud.state] || '';
}

const head = t => `<div class="sh-top"><div class="sh-head"><h2 id="acctTitle" tabindex="-1">${t}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div></div>`;
const mail = () => `<label class="full">Email<input id="aEmail" type="email" autocomplete="email" inputmode="email" spellcheck="false" required value="${esc(email)}"></label>`;
const pass = (id, lab, ac) => `<label class="full">${lab}<span class="acct-pw"><input id="${id}" type="password" autocomplete="${ac}" ${ac === 'new-password' ? `minlength="${MIN}"` : ''} required><button type="button" class="acct-eye" data-eye aria-pressed="false">Show</button></span></label>`;
const note = () => msg ? `<p class="acct-msg${bad ? ' bad' : ''}" role="${bad ? 'alert' : 'status'}">${msg}</p>` : '';
const link = (m, t) => `<button type="button" class="acct-link" data-m="${m}">${t}</button>`;

function body() {
  if (mode === 'signup') return `${head('Create your free account')}
    <p class="acct-lede">Your progress backs up as you go, and you can carry on from your phone, laptop or a school computer.</p>
    <form class="acct-form" data-f="signup">${mail()}${pass('aPass', 'Password', 'new-password')}<p class="acct-hint">At least ${MIN} characters.</p>
      <button type="submit" class="acct-go">Create account</button></form>${note()}
    <p class="acct-fine">Your email and your revision progress are stored with Supabase, the database this site uses, so they can sync. Progress already on this device is added to your account.</p>
    <p class="acct-alt">Already have an account? ${link('signin', 'Sign in')}</p>`;
  if (mode === 'magic') return `${head('Get a sign-in link')}
    <p class="acct-lede">We’ll email you a link that signs you in, with no password needed. Open it on this device. Once you’re in, you can set a new password.</p>
    <form class="acct-form" data-f="magic">${mail()}<button type="submit" class="acct-go">Email me a link</button></form>${note()}
    <p class="acct-alt">${link('signin', 'Back to sign in')}</p>`;
  if (mode === 'sent') return `${head('Check your email')}
    <p class="acct-lede">We sent a link to <b>${esc(sentTo)}</b>. Open it on this device to finish signing in.</p>
    <p class="acct-fine">It can take a minute to arrive. If it doesn’t, check your spam folder, or ${link('magic', 'send another link')}.</p>
    <div class="row acct-row"><button type="button" data-x>Done</button></div>`;
  if (mode === 'account') return `${head('Your account')}
    <div class="acct-who"><span class="acct-av">${USER}</span><div><b>${esc(cloud.email || '…')}</b><span class="acct-status" role="status">${syncStatus()}</span></div></div>${note()}
    <div class="row acct-row"><button type="button" class="ghost" data-do="sync">Sync now</button><button type="button" class="ghost" data-do="out">Sign out</button></div>
    <h3>Change password</h3>
    <form class="acct-form" data-f="pass">${pass('aNew', 'New password', 'new-password')}<button type="submit" class="ghost">Save password</button></form>
    <p class="acct-fine">Signing out keeps your progress on this device. Sign in again any time to sync it.</p>`;
  return `${head('Sign in')}
    <p class="acct-lede">Back up your progress and pick up where you left off on any device.</p>
    <form class="acct-form" data-f="signin">${mail()}${pass('aPass', 'Password', 'current-password')}
      <button type="submit" class="acct-go">Sign in</button></form>${note()}
    <p class="acct-alt">${link('magic', 'Forgot your password? Get a sign-in link')}</p>
    <p class="acct-alt">New to Swotbook? ${link('signup', 'Create a free account')}</p>`;
}
function render() { if (dlg) dlg.innerHTML = body(); }
/* the first empty box; once signed in (or waiting for an email), the heading, so a phone doesn't open its keyboard on Change password */
function focusFirst() {
  if (mode === 'account' || mode === 'sent') return dlg.querySelector('#acctTitle')?.focus({preventScroll:true});
  (dlg.querySelector('form input:not([value]), form input[value=""]') || dlg.querySelector('form input') || dlg.querySelector('.acct-go, .acct-row button'))?.focus();
}

export function openAccount(m = 'signin') {
  if (!configured || !dlg) return;
  mode = cloud.email ? 'account' : ['signup', 'magic'].includes(m) ? m : 'signin';
  msg = ''; bad = false; render();
  if (!dlg.open) dlg.showModal();
  focusFirst();
}

/* the sidebar button: Sign in, or Account once you're signed in */
function renderBtn() {
  const b = $('acctBtn'); if (!b) return;
  b.hidden = !configured;
  b.querySelector('.lbl').textContent = cloud.email ? 'Account' : 'Sign in';
  b.title = cloud.email ? 'Signed in as ' + cloud.email : 'Sign in to back up your progress';
  b.setAttribute('aria-label', b.title);
  b.dataset.acc = cloud.email ? 'account' : 'signin';
}

async function submit(e) {
  e.preventDefault(); if (busy) return;
  const f = e.target.dataset.f, btn = e.target.querySelector('[type=submit]');
  const em = $('aEmail')?.value.trim() || '', pw = $('aPass')?.value || '';
  if (em) email = em;
  busy = true; btn.disabled = true; btn.textContent = {signin:'Signing in…', signup:'Creating your account…', magic:'Sending…', pass:'Saving…'}[f];
  msg = ''; bad = false;
  try {
    if (f === 'signin') { await signInPassword(em, pw); await settle(); mode = 'account'; msg = 'You’re signed in. Your progress on this device is being added to your account.'; }
    else if (f === 'signup') {
      if (pw.length < MIN) throw new Error('password too short');
      const r = await signUp(em, pw);
      if (r.confirm) { sentTo = em; mode = 'sent'; } else { await settle(); mode = 'account'; msg = 'Account created. Your progress is backing up now.'; }
    } else if (f === 'magic') { await signIn(em); sentTo = em; mode = 'sent'; }
    else if (f === 'pass') {
      const np = $('aNew').value; if (np.length < MIN) throw new Error('password too short');
      await setPassword(np); msg = 'Password changed.';
    }
  } catch (err) { msg = esc(why(err, f)); bad = true; }
  busy = false; render(); focusFirst();
}
/* sign-in is reported a moment later (cloud.js hands it off), so wait for it before drawing the account */
const settle = () => new Promise(ok => setTimeout(ok, 30));

/* the account's subjects arrived on a device that had none: load them */
async function courseArrived() {
  if (cloud.state !== 'synced') return;
  const now = JSON.stringify(S.prefs.course || null);
  if (now === had) return;
  had = now;
  await applyCourse();
  if (S.prefs.course && !$('p-welcome').hidden) go('today');
}

export function initAccount() {
  if (!configured) { renderBtn(); return; }
  had = JSON.stringify(S.prefs.course || null);
  dlg = document.createElement('dialog'); dlg.className = 'sheet acct'; dlg.id = 'acctSheet'; dlg.setAttribute('aria-labelledby', 'acctTitle');
  document.body.append(dlg);
  dlg.addEventListener('submit', submit);
  dlg.addEventListener('click', async e => {
    if (e.target === dlg) {   // a tap on the dimmed backdrop closes it
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
      return;
    }
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) dlg.close();
    else if (b.hasAttribute('data-eye')) {
      const i = b.previousElementSibling, show = i.type === 'password';
      i.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-pressed', show);
    } else if (b.dataset.m) { const em = $('aEmail')?.value.trim(); if (em) email = em; mode = b.dataset.m; msg = ''; bad = false; render(); focusFirst(); }
    else if (b.dataset.do === 'sync') sync();
    else if (b.dataset.do === 'out') { await signOut(); mode = 'signin'; msg = 'Signed out. Your progress is still on this device.'; bad = false; render(); }
  });
  /* any [data-acc] button on the page opens it */
  document.addEventListener('click', e => { const b = e.target.closest('[data-acc]'); if (b && !dlg.contains(b)) openAccount(b.dataset.acc); });
  onCloud(() => {
    renderBtn(); courseArrived();
    if (!dlg.open || busy) return;
    if (cloud.email && !['account', 'sent'].includes(mode)) { mode = 'account'; render(); }
    else if (!cloud.email && mode === 'account') { mode = 'signin'; render(); }
    else { const s = dlg.querySelector('.acct-status'); if (s) s.innerHTML = syncStatus(); }
  });
  renderBtn();
}
