/* Cloud sync, part 2: Supabase sign-in, upload and download.
   This browser's storage stays the main copy, so the page works offline; changes queue here and
   upload when there's a connection. Only the public anon key is used: Row Level Security on the
   'items' table means each account can only read and write its own rows. */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';
import { onSave, saveLocal, refresh } from '../store.js';
import { st, track, baseline, pending, markPushed, stampLegacy, switchUser, applyRemote, pendingCount } from './items.js';

/* the Supabase library, pinned to one version and checked against its hash */
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
const LIB_SRI = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';

/* the copy inside Claude saves to the Claude account instead */
export const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY) && !window.claude;

let sb = null, user = null, busy = false, again = false, soon = null;
/* state: off | loading | signed-out | syncing | synced | offline | error */
export const cloud = {state:configured ? 'loading' : 'off', email:'', error:'', lastSync:null};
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

function setUser(u) {
  if ((u?.id || null) === (user?.id || null)) return;
  user = u; cloud.email = u?.email || '';
  if (!u) { set('signed-out'); return; }
  switchUser(u.id); sync();
}

export async function startCloud() {
  if (!configured) return;
  /* keep track of changes from the start, even before signing in or while offline */
  baseline(); track();
  onSave(() => { if (track()) syncSoon(); });
  window.addEventListener('online', () => { if (!sb) connect(); else sync(); });
  window.addEventListener('offline', () => { if (user) set('offline'); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 30000);
  await connect();
}
async function connect() {
  try { await loadLib(); }
  catch (e) { set('offline'); return; }       // no internet yet: try again when it's back
  if (sb) return;
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'implicit', storageKey:'alevel-auth'}
  });
  /* never wait on Supabase inside this callback (it can lock up), so hand off */
  sb.auth.onAuthStateChange((_e, session) => setTimeout(() => setUser(session?.user || null), 0));
  try { const {data} = await sb.auth.getSession(); setUser(data.session?.user || null); if (!data.session) set('signed-out'); }
  catch (e) { set(isNetwork(e) ? 'offline' : 'error', e.message); }
}

function syncSoon() { clearTimeout(soon); soon = setTimeout(sync, 1500); }

/* download what changed, merge, then upload what's waiting */
export async function sync() {
  if (!sb || !user) return;
  if (busy) { again = true; return; }
  if (!navigator.onLine) { set('offline'); return; }
  busy = true; set('syncing');
  try {
    track();
    const first = !st.lastPull;
    /* a minute of overlap so a change saved at the same moment isn't missed */
    const since = first ? '1970-01-01T00:00:00Z' : new Date(Date.parse(st.lastPull) - 60000).toISOString();
    let newest = st.lastPull, rows = [];
    for (let from = 0; ; from += 1000) {
      const {data, error} = await sb.from('items').select('key,value,deleted,updated_at,server_at')
        .gt('server_at', since).order('server_at').order('key').range(from, from + 999);
      if (error) throw error;
      rows = rows.concat(data);
      if (data.length < 1000) break;
    }
    const later = (a, b) => !a || Date.parse(b) > Date.parse(a) ? b : a;
    rows.forEach(r => { newest = later(newest, r.server_at); });
    const changed = applyRemote(rows);
    if (first) stampLegacy();
    const out = pending();
    for (let i = 0; i < out.length; i += 200) {
      const chunk = out.slice(i, i + 200);
      const {data, error} = await sb.from('items')
        .upsert(chunk.map(({_t, ...r}) => ({...r, user_id:user.id})), {onConflict:'user_id,key'}).select('server_at');
      if (error) throw error;
      markPushed(chunk);
      (data || []).forEach(r => { newest = later(newest, r.server_at); });
    }
    st.lastPull = newest || new Date().toISOString();
    if (changed) { saveLocal(); refresh(); }
    cloud.lastSync = new Date(); set('synced');
  } catch (e) {
    set(isNetwork(e) ? 'offline' : 'error', e.message || String(e));
  } finally {
    busy = false;
    if (again) { again = false; sync(); }
  }
}

async function ready() {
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
  if (!sb || !user) throw new Error('Sign in first');
  const {error} = await sb.auth.updateUser({password});
  if (error) throw error;
}
export async function signOut() {
  if (!sb) return;
  await sb.auth.signOut({scope:'local'});
  setUser(null);
}
export { pendingCount };
