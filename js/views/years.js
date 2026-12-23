/* The Year 1 / Year 2 switch, for a subject whose topics are split by year (Maths). Flashcards and Subjects share it, so
   they show the same year, starting with the one you're in. While you're in Year 1 the Year 2 topics wait (nextYear in
   js/course.js): their side of the switch says so, and lets you start on them early. */
import { esc } from '../util.js';
import { SUBJ, splitByYear, yearNow, schoolYear, topicRef } from '../course.js';
import { S, putPrefs, refresh } from '../store.js';
import { notice } from '../xp.js';

let yr = 0;   // the year you've switched to, or 0 for the one you're in
export const yearShown = () => yr || yearNow();
/* show the year a topic is in */
export const showYearOf = id => { yr = topicRef(id)?.y || yr; };
/* the groups to list under the switch: one year's, and any decks of your own */
export const ofYear = groups => groups.filter(g => !g.y || g.y === yearShown());
/* a group's name under the switch, where the year goes without saying: Pure, not Year 1 · Pure */
export const groupName = g => g.s || g.p;

export const yearSwitch = k => !splitByYear(k) ? '' : `<div class="seg yr" role="group" aria-label="Year">${[1, 2].map(y => `<button type="button" data-yr="${y}" aria-pressed="${y === yearShown()}">Year ${y}</button>`).join('')}</div>`;
export const yearWaits = k => !splitByYear(k) || yearNow() === 2 || yearShown() === 1 ? ''
  : `<div class="yr-wait"><p>These wait until you start Year 2, so they’re not in your daily review or your plan. You can still open any of them.</p><button type="button" class="ghost x" data-yradd>Add them now</button></div>`;

/* which years you're learning, as a menu for Settings */
export const yearMenu = k => !splitByYear(k) ? '' : `<label class="ms-opt"><span>Topics in your reviews and plan</span><select data-yrset aria-label="${esc(SUBJ[k].name)} topics in your reviews and plan"><option value="1">Year 1</option><option value="2" ${yearNow() === 2 ? 'selected' : ''}>Year 1 and Year 2</option></select></label>`;
function setYears(both) { S.prefs.y2 = both ? 'on' : 'off-' + schoolYear(); putPrefs(); refresh(); }

export function initYears() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-yr]'), box = b?.closest('.pane');
    if (b) { yr = +b.dataset.yr; refresh(); if (!b.isConnected) box?.querySelector(`[data-yr="${yr}"]`)?.focus({preventScroll:true}); }
    else if (e.target.closest('[data-yradd]')) { yr = 2; setYears(true); notice('Year 2 topics are in your reviews and plan now.', () => setYears(false)); }
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-yrset]')) { yr = 0; setYears(e.target.value === '2'); document.querySelector('#p-prefs [data-yrset]')?.focus({preventScroll:true}); } });
}
