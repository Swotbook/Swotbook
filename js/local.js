/* What this browser keeps. Every read and write goes through here, so one that won't save (private windows and some school
   computers won't) or has no room left never stops the page working: read() gives null and write() gives false.
   The names of the keys never change, or people would lose what's saved under them. */
let off = false;   // after signing out and clearing this computer, nothing more is written before the page reloads
export const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
export const write = (k, v) => { if (off) return false; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
export const drop = k => { try { localStorage.removeItem(k); } catch (e) {} };
/* the same for anything that isn't just text */
export const load = k => parse(read(k));
export const keep = (k, v) => write(k, JSON.stringify(v));
/* something small that every open tab uses, like the timer or answers you've started: get() reads it again if another tab has
   changed it since, and set(null) removes it. When nothing can be saved it still works, in this tab only */
export function common(k) {
  let raw = read(k), v = parse(raw);
  return {
    get() { const r = read(k); if (r !== raw && !off) { raw = r; v = parse(r); } return v; },
    set(x) { v = x; if (x == null) { drop(k); raw = read(k); return; } const t = JSON.stringify(x); if (write(k, t)) raw = t; },
  };
}
const parse = t => { try { return JSON.parse(t); } catch (e) { return null; } };

/* Set each time this browser is cleared or changes hands, so that any other tab still showing the last person's progress
   starts again instead of saving it back */
const CLEARED = 'swotbook-cleared', then = read(CLEARED);
export const changedHands = () => !off && read(CLEARED) !== then;
/* removes everything Swotbook keeps here, except what's named. Nothing more can be written until the page is loaded again */
export function wipe(...spare) {
  try { for (const k of Object.keys(localStorage)) if (/^(?:alevel|swotbook)-/.test(k) && !spare.includes(k)) localStorage.removeItem(k); localStorage.setItem(CLEARED, String(Date.now())); } catch (e) {}
  off = true;
}
/* one last write after wipe(): the next person's own progress */
export const handOver = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
export const stopSaving = () => { off = true; };
