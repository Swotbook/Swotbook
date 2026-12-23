/* Cloud sync, part 2: Supabase sign-in, upload and download.
   This browser's storage stays the main copy, so the page works offline; changes queue here and
   upload when there's a connection. Only the public anon key is used: Row Level Security on the
   'items' table means each account can only read and write its own rows. */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';
import { onSave, saveLocal, refresh, catchUp } from '../store.js';
import { read, write, drop, wipe, changedHands } from '../local.js';
import { st, track, pending, markPushed, stampLegacy, switchUser, swap, owed, paid, applyRemote, pendingCount, pulled } from './items.js';

/* the Supabase library, version 2.120.0, kept with the site's own files and checked against its fingerprint. It's only loaded
   when there's someone to sign in */
const LIB = 'js/lib/supabase.js', LIB_SRI = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';

/* the copy inside Claude saves to the Claude account instead */
export const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY) && !window.claude;

/* Where the sign-in is kept: this browser or, when it won't save anything, this page's memory until it closes. Once you've
   signed out nothing puts it back, however a request that was still on its way turns out */
const AUTH = 'alevel-auth', mem = {}; let out = false;
const vault = {
  getItem:k => out ? null : read(k) ?? mem[k] ?? null,
  setItem:(k, v) => { if (!out && !write(k, v)) mem[k] = v; },
  removeItem:k => { delete mem[k]; drop(k); },
};
/* signed in on this browser, even while there's no internet to check it with */
export const keptIn = () => !!vault.getItem(AUTH);
const keptMail = () => { try { return JSON.parse(vault.getItem(AUTH)).user.email || ''; } catch (e) { return ''; } };

let sb = null, user = null, busy = false, again = false, soon = null, leaving = false, renewed = false;
/* state: off | loading | signed-out | syncing | synced | offline | error
   lost: the account signed out by itself · link: how a sign-in link went, 'in', 'old' or 'elsewhere' · big: how many things the
   database wouldn't take */
export const cloud = {state:configured ? 'loading' : 'off', email:'', error:'', lastSync:null, lost:false, link:'', big:0};
const listeners = [];
export const onCloud = f => listeners.push(f);
function set(state, error = '') { cloud.state = state; cloud.error = error; listeners.forEach(f => f()); }

const isNetwork = e => !navigator.onLine || /fetch|network|load failed|timed? ?out/i.test(e?.message || String(e));
function loadLib() {
  return new Promise((ok, no) => {
    if (window.supabase?.createClient) return ok();
    const s = document.createElement('script');
    s.src = LIB; s.integrity = LIB_SRI; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { s.remove(); no(new Error('network')); };
    document.head.appendChild(s);
  });
}

/* A sign-in link brings you back with a code in the address. It only works in the browser that asked for it (PKCE), so nobody can
   send you a link that quietly signs you in to their account. Read before anything else changes the address */
const came = new URLSearchParams(location.search), after = new URLSearchParams(location.hash.slice(1));
const code = came.get('code'), failed = came.get('error_code') || came.get('error') || after.get('error_code') || after.get('error') || (after.get('access_token') ? 'old' : '');
/* takes the code, or what went wrong, out of the address */
const tidy = () => { try { const u = new URL(location.href); for (const k of ['code', 'sb_flow_id', 'error', 'error_code', 'error_description']) u.searchParams.delete(k); if (after.get('error') || after.get('access_token')) u.hash = ''; if (u.href !== location.href) history.replaceState(history.state, '', u.href); } catch (e) {} };

function setUser(u) {
  if (changedHands()) { location.reload(); return; }   // another tab has cleared this browser, or signed someone else in
  if ((u?.id || null) === (user?.id || null)) return;
  if (!u) { const was = user; user = null; cloud.email = ''; cloud.lost = !!was && !leaving; set('signed-out'); return; }   // signed out here, or by the account itself
  if (!switchUser(u.id)) { swap(u.id); location.reload(); return; }   // someone else's progress is here: start again with theirs
  user = u; cloud.email = u.email || ''; cloud.lost = false; sync();
}

export async function startCloud() {
  if (!configured) return;
  /* keep track of changes from the start, even before signing in or while offline */
  track();
  onSave(() => { if (track()) syncSoon(); });
  window.addEventListener('online', () => { if (user) sync(); else if (keptIn()) connect(); });
  window.addEventListener('offline', () => { if (user) set('offline'); });
  /* signed in or out in another tab */
  window.addEventListener('storage', e => { if (e.key !== AUTH) return; if (e.newValue && !user) connect(); else if (!e.newValue && user) { leaving = true; setUser(null); leaving = false; } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 30000);
  if (failed) { cloud.link = 'old'; tidy(); }
  if (!code && !keptIn()) { set('signed-out'); return; }
  cloud.email = keptMail(); set('loading');
  await connect();
  if (code) { if (user) cloud.link = 'in'; else if (cloud.state !== 'offline') cloud.link = 'elsewhere'; tidy(); set(cloud.state, cloud.error); }
}
async function connect() {
  out = false; const was = keptIn();
  try { await loadLib(); }
  catch (e) { set('offline'); return; }       // no internet yet: try again when it's back
  if (!sb) {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'pkce', storageKey:AUTH, storage:vault}
    });
    /* never wait on Supabase inside this callback (it can lock up), so hand off */
    sb.auth.onAuthStateChange((_e, session) => setTimeout(() => { if (!out) setUser(session?.user || null); }, 0));
  }
  try { const {data} = await sb.auth.getSession(); setUser(data.session?.user || null); if (!data.session) { cloud.email = keptMail(); cloud.lost = was && !keptIn(); set(keptIn() ? 'offline' : 'signed-out'); } }   // still kept here: it only couldn't be checked
  catch (e) { set(isNetwork(e) ? 'offline' : 'error', e.message); }
}

function syncSoon() { clearTimeout(soon); soon = setTimeout(sync, 1500); }

/* sends rows, 200 at a time. If the database won't take one of them (it's too big, say), the rest still go */
async function push(rows, sent) {
  for (let i = 0; i < rows.length; i += 200) await some(rows.slice(i, i + 200), sent);
}
async function some(rows, sent) {
  const {data, error} = await sb.from('items').upsert(rows.map(({_t, ...r}) => ({...r, user_id:user.id})), {onConflict:'user_id,key'}).select('server_at');
  if (!error) return sent(rows, data || []);
  if (!/^(23|22|54|P0)/.test(error.code || '')) throw error;   // no connection, or not signed in: nothing would go
  if (rows.length === 1) { cloud.big++; return; }
  const half = rows.length >> 1; await some(rows.slice(0, half), sent); await some(rows.slice(half), sent);
}

/* download what changed, merge, then upload what's waiting */
export async function sync() {
  if (!sb || !user) return;
  if (busy) { again = true; return; }
  if (!navigator.onLine) { set('offline'); return; }
  if (changedHands()) return location.reload();
  busy = true; set('syncing'); const me = user.id;
  try {
    /* anything this account did here before someone else signed in, and never had the chance to upload */
    const mine = owed(me); if (mine.length) { await push(mine, () => {}); paid(me); }
    track();
    const first = !st.lastPull;
    /* a minute of overlap so a change saved at the same moment isn't missed. Each page starts where the last one ended, by time
       rather than by counting, or something another device changes in between would push one out of sight */
    let newest = st.lastPull, from = first ? '1970-01-01T00:00:00Z' : new Date(Date.parse(st.lastPull) - 60000).toISOString(); const got = new Map();
    for (;;) {
      const {data, error} = await sb.from('items').select('key,value,deleted,updated_at,server_at').gte('server_at', from).order('server_at').order('key').limit(1000);
      if (error) throw error;
      const had = got.size; data.forEach(r => got.set(r.key, r));
      if (data.length < 1000 || got.size === had) break;
      from = data[data.length - 1].server_at;
    }
    const rows = [...got.values()];
    if (user?.id !== me) return;   // signed out while that was on its way
    const later = (a, b) => !a || Date.parse(b) > Date.parse(a) ? b : a;
    rows.forEach(r => { newest = later(newest, r.server_at); });
    /* what came down is saved straight away, before anything else can go wrong: this browser has just noted that it has it */
    const theirs = catchUp(), ours = applyRemote(rows); if (first) stampLegacy();
    if (theirs || ours) { saveLocal(); setTimeout(refresh); }
    cloud.big = 0;
    await push(pending(), (sent, data) => { markPushed(sent); data.forEach(r => { newest = later(newest, r.server_at); }); });
    if (user?.id !== me) return;
    pulled(newest || new Date().toISOString());
    cloud.lastSync = new Date(); renewed = false; set('synced');
  } catch (e) {
    /* the sign-in has run out but this device didn't think so, because its clock is wrong: renew it and try again, once */
    if (/jwt/i.test(e.message || '') && !renewed) { renewed = true; again = !(await sb.auth.refreshSession().catch(error => ({error}))).error; if (again) return; }
    if (user?.id === me) set(isNetwork(e) ? 'offline' : 'error', e.code === '53400' ? 'your account is full, so new changes are only saved on this device.' : e.message || String(e));   // the limit in supabase/schema.sql
  } finally {
    busy = false;
    if (again) { again = false; sync(); }
  }
}

async function ready() {
  out = false; cloud.link = '';
  if (!sb) await connect();
  if (!sb) throw new Error('No internet connection');
}
const back = () => location.origin + location.pathname;
/* a sign-in link by email: no password needed (also the way back in if you forget your password) */
export async function signIn(email) {
  await ready();
  const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo:back(), shouldCreateUser:true}});
  if (error) throw error;
}
export async function signInPassword(email, password) {
  await ready();
  const {error} = await sb.auth.signInWithPassword({email, password});
  if (error) throw error;
}
/* returns {confirm:true} when the project asks new accounts to confirm their email first */
export async function signUp(email, password) {
  await ready();
  const {data, error} = await sb.auth.signUp({email, password, options:{emailRedirectTo:back()}});
  if (error) throw error;
  return {confirm:!data.session};
}
export async function setPassword(password) {
  if (!sb || !user) throw new Error('network');
  const {error} = await sb.auth.updateUser({password});
  if (error) throw error;
  sb.auth.signOut({scope:'others'}).catch(() => {});   // anyone who had the old one is signed out
}
/* Signs out on this browser. everywhere: on all your devices, which needs the internet. clear: and removes your progress from this
   browser, for a computer that other people use (it stays in your account) */
export async function signOut({everywhere, clear} = {}) {
  leaving = true;
  try {
    if (everywhere) { const {error} = sb ? await sb.auth.signOut({scope:'global'}) : {error:new Error('network')}; if (error) throw error; }
    else if (sb) await Promise.race([sb.auth.signOut({scope:'local'}).catch(() => {}), new Promise(ok => setTimeout(ok, 4000))]);
    out = true; vault.removeItem(AUTH); vault.removeItem(AUTH + '-code-verifier'); setUser(null);
    if (clear) { wipe('swotbook-aside'); try { sessionStorage.clear(); } catch (e) {} location.replace(back()); }   // spares what someone else here is still waiting to upload
  } finally { leaving = false; }
}
/* uploads what's waiting, before this browser is cleared. How many changes couldn't go */
export async function flush() { await sync(); for (let i = 0; busy && i < 40; i++) await new Promise(ok => setTimeout(ok, 250)); return pendingCount(); }
export { pendingCount };
