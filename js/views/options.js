/* Your options: some topics are a choice your school makes, such as coasts or glaciers, or Astrophysics or Electronics.
   This is the menu that sets one, wherever it's shown: when you pick your subjects, in Settings and before a mini mock.
   Until you choose, an option topic has no flashcards and its questions stay out of mocks and Today's plan. */
import { esc } from '../util.js';
import { S, putPrefs, refresh } from '../store.js';
import { optionTopics } from '../srs.js';

/* the options you haven't chosen yet, in all your subjects or in one */
export const unset = k => optionTopics().filter(o => !o.v && (!k || o.k === k));
/* o: a topic from optionTopics() */
export const optionMenu = o => `<select data-opt="${esc(o.key)}" aria-label="${esc(o.t)}">${o.v ? '' : '<option value="">Choose…</option>'}${o.choices.map(c => `<option${c === o.v ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>`;

export function initOptions() {
  document.addEventListener('change', e => {
    const t = e.target.closest('[data-opt]'); if (!t || !t.value) return;
    const box = t.closest('.pane'), key = t.dataset.opt;
    S.prefs.choice = {...S.prefs.choice, [key]:t.value}; putPrefs(); refresh();
    if (!t.isConnected) box?.querySelector(`[data-opt="${CSS.escape(key)}"]`)?.focus({preventScroll:true});   // redrawn: stay on the same menu
  }, true);   // before a page's own listener, so what it draws has the new choice
}
