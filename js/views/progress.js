/* Progress tab: your level and the last 15 weeks, hours week by week, the flashcards coming back, each subject side by
   side, badges, and the sessions and past papers you've logged. */
import { $, esc, fmtDay, hrs, iso, parseISO, addDays, today, T0 } from '../util.js';
import { SUBJ, KEYS, myTopics } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { allCards, learned, isDue, week7, forNow, newADay } from '../srs.js';
import { weekOf, weekTarget, pace } from '../derive.js';
import { go } from '../router.js';
import { confCounts, confText, meter, openSubject } from './subjects.js';
import { pastRow, openResult } from './mock.js';
import { openPapers } from './questionbank.js';
import { paperName, kindOf } from '../papers.js';
import { summary, goal, badges, sticker, icon, RULES, fmt, notice } from '../xp.js';
import { sfx } from '../sound.js';

/* ---------- level, streak and the last 15 weeks ---------- */
const W = 15;
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? '' : 's'}`;
function calendar(s) {
  const t = today(), g = goal(), rest = new Set(s.st.rest), start = addDays(t, -((t.getDay() + 6) % 7) - (W - 1) * 7);
  const mons = [...Array(W)].map((_, w) => addDays(start, w * 7)), labels = [];
  mons.forEach((d, w) => {
    const change = w === 0 || d.getMonth() !== mons[w - 1].getMonth(), next = mons.findIndex((x, j) => j > w && x.getMonth() !== d.getMonth());
    if (change && (w > 0 || next < 0 || next >= 3) && (!labels.length || w - labels.at(-1)[0] >= 3)) labels.push([w, d.toLocaleDateString('en-GB', {month:'short'})]);
  });
  let cells = '', active = 0, met = 0; const rows = [];
  mons.forEach(mon => { for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i), k = iso(d), x = s.m[k] || 0;
    if (d > t) { cells += '<i class="fut"></i>'; continue; }
    const l = x > 0 ? (x >= g ? 3 : x >= g / 2 ? 2 : 1) : rest.has(k) ? 'r' : 0;
    if (x > 0) active++; if (x >= g) met++;
    if (x > 0 || l === 'r') rows.push([k, x, l]);
    cells += `<i data-l="${l}" data-d="${k}" data-x="${x}"${k === T0() ? ' class="now"' : ''}></i>`;
  } });
  const key = [[0, 'none'], [1, 'some'], [2, 'half your goal'], [3, 'goal done']];
  return `<div class="heat"><span></span><div class="hm-mo" aria-hidden="true">${labels.map(([w, m]) => `<span style="grid-column:${w + 1}/span 3">${m}</span>`).join('')}</div>
    <div class="hm-dl" aria-hidden="true"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span></span></div>
    <div class="hm-grid" role="img" aria-label="Your last ${W} weeks: XP on ${active} day${active === 1 ? '' : 's'}, daily goal done on ${met}. Day by day is listed below.">${cells}</div>
    <span></span><div class="hm-key" aria-hidden="true">${key.map(([l, t]) => `<span><i data-l="${l}"></i>${t}</span>`).join('')}<span><i data-l="r"></i>rest day</span></div>
    <div class="hm-tip" hidden></div></div>
    ${rows.length ? `<details class="hm-list"><summary>Day by day</summary><table class="stack"><thead><tr><th>Day</th><th class="n">XP</th><th>Goal</th></tr></thead><tbody>${rows.reverse().map(([k, x, l]) => `<tr><td data-l="Day">${fmtDay(k)}</td><td class="n" data-l="XP">${l === 'r' ? '–' : fmt(x)}</td><td data-l="Goal">${l === 'r' ? 'Rest day' : x >= g ? 'Done' : Math.round(x / g * 100) + '%'}</td></tr>`).join('')}</tbody></table></details>` : ''}`;
}
function renderLevel(s) {
  const st = s.st, into = s.total - s.from, span = s.to - s.from;
  $('lvlBox').innerHTML = `<div class="lv"><div class="lv-disc" aria-hidden="true"><span>Level</span><b>${s.lv}</b></div>
    <div class="lv-main"><h3 class="sr">Level ${s.lv}</h3>
      <p class="lv-xp"><b data-count="pTotal">${fmt(s.total)} XP</b> <span>${fmt(s.to - s.total)} XP to level ${s.lv + 1}</span></p>
      <div class="lv-bar" role="progressbar" aria-label="Progress to level ${s.lv + 1}" aria-valuemin="0" aria-valuemax="${span}" aria-valuenow="${into}"><i style="--k:${(into / span).toFixed(4)}"></i></div>
      <ul class="lv-facts"><li class="${st.on ? 'lit' : ''}">${icon('streak')}<span>${st.n ? `<b>${plural(st.n, 'day')}</b> streak${st.on ? ', safe today' : ', revise today to keep it'}` : 'Start a streak today'}</span></li>
        ${st.best > st.n ? `<li class="best">${icon('level')}<span>Best streak <b>${plural(st.best, 'day')}</b></span></li>` : ''}
        ${st.bank ? `<li class="rest">${icon('rest')}<span><b>${st.bank}</b> rest day${st.bank === 1 ? '' : 's'} saved</span></li>` : ''}</ul>
    </div></div>
    ${calendar(s)}
    <details class="how"><summary>How XP works</summary><table class="rules"><tbody>${RULES.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
      <p class="note">Your streak grows each day you earn any XP. Every 7 days in a row earns a rest day (you can keep 2): if you miss a day, one is used and your streak carries on. Your daily goal is set in Settings.</p></details>`;
}
let allBadges = false, allSess = false;
function renderBadges(s) {
  const L = badges(s), n = L.filter(b => b.got).length;
  $('bdgCount').textContent = `${n} of ${L.length}`;
  /* the ones you've earned and the few you're closest to, each of a different kind; the rest on request */
  const kinds = new Set, near = L.filter(b => !b.got).sort((a, b) => b.v / b.target - a.v / a.target || a.target - b.target).filter(b => !kinds.has(b.kind) && kinds.add(b.kind)).slice(0, 3 + (n + 1) % 2), show = allBadges ? L : [...L.filter(b => b.got), ...near];
  $('bdgAll').hidden = L.length === show.length && !allBadges; $('bdgAll').textContent = allBadges ? 'Show fewer' : `Show all ${L.length}`; $('bdgAll').setAttribute('aria-expanded', allBadges);
  $('badges').innerHTML = show.map(b => `<li class="bdg${b.got ? ' got' : ''}">${sticker(b)}<b>${esc(b.name)}</b><small>${esc(b.what)}</small>${b.got ? '<span class="sr">Earned.</span>'
    : b.target > 1 ? `<span class="bprog" aria-hidden="true"><i style="--k:${(b.v / b.target).toFixed(3)}"></i></span><small class="bnum">${b.show(b.v)} of ${b.show(b.target)}</small>` : '<small class="bnum">Not yet</small>'}</li>`).join('');
}

/* ---------- hours, one week at a time ---------- */
let back = 0;   // weeks ago
const dm = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
const timed = () => S.sess.some(s => +s.mins > 0);
function renderWeek() {
  document.querySelector('.pg-wk').classList.toggle('none', !timed());
  const w = weekOf(back), tot = w.per.map(o => KEYS.reduce((n, k) => n + o[k], 0)), max = Math.max(60, ...tot), tg = weekTarget();
  $('weekTitle').textContent = back === 0 ? 'This week' : back === 1 ? 'Last week' : `${dm(w.days[0])} to ${dm(w.days[6])}`;
  $('weekSub').textContent = w.all ? `${hrs(w.all)} revised${tg ? ` of your ${tg}h target` : ''}` : timed() ? back ? 'Nothing logged' : 'Nothing logged yet' : 'The time you spend revising adds itself here, subject by subject.';
  $('week').innerHTML = w.per.map((o, i) => `<div class="day" data-i="${i}">${KEYS.map(k => o[k] ? `<i style="--c:var(--${k});height:${o[k] / max * 86}%"></i>` : '').join('')}${tot[i] ? `<b style="bottom:${tot[i] / max * 86}%">${hrs(tot[i])}</b>` : ''}</div>`).join('') + '<div class="hm-tip" hidden></div>';
  $('week').setAttribute('role', 'img'); $('week').setAttribute('aria-label', `Hours each day: ${w.days.map((d, i) => `${fmtDay(d)} ${hrs(tot[i])}`).join(', ')}`);
  $('daylab').innerHTML = w.days.map(d => `<span class="${d === T0() ? 'today' : ''}">${parseISO(d).toLocaleDateString('en-GB', {weekday:'short'})}</span>`).join('');
  $('legend').innerHTML = KEYS.filter(k => w.sum[k]).map(k => `<span style="--c:var(--${k})">${esc(SUBJ[k].name)} <b>${hrs(w.sum[k])}</b></span>`).join('');
  const first = S.sess.reduce((a, s) => s.date < a ? s.date : a, T0());
  document.querySelector('[data-wk="1"]').disabled = w.days[0] <= first; document.querySelector('[data-wk="-1"]').disabled = !back;
}
/* ---------- the flashcards that come back over the next seven days ---------- */
function renderComing() {
  const cs = allCards(), days = [...Array(7)].map((_, i) => iso(addDays(today(), i))), n = days.map((d, i) => i ? cs.filter(c => S.srs[c.id]?.d === d).length : cs.filter(isDue).length);
  const max = Math.max(4, ...n), all = n.reduce((a, b) => a + b, 0), wk = week7();
  $('fcWeek').parentNode.classList.toggle('none', !all);
  $('fcSub').textContent = all ? `${all} in the next 7 days` : Object.keys(S.srs).length ? 'None in the next 7 days.' : 'Learn some flashcards and this shows how many come back each day.';
  $('fcWeek').innerHTML = n.map(x => `<div class="day">${x ? `<i style="height:${Math.max(3, x / max * 86)}%"></i><b style="bottom:${Math.max(3, x / max * 86)}%">${x}</b>` : ''}</div>`).join('');
  $('fcWeek').setAttribute('role', 'img'); $('fcWeek').setAttribute('aria-label', `Flashcards due: ${days.map((d, i) => `${i ? fmtDay(d) : 'today'} ${n[i]}`).join(', ')}`);
  $('fcLab').innerHTML = days.map((d, i) => `<span class="${i ? '' : 'today'}">${i ? parseISO(d).toLocaleDateString('en-GB', {weekday:'short'}) : 'Today'}</span>`).join('');
  const per = newADay(), p = pace(per);
  $('fcNote').textContent = [wk.n ? `You remembered ${Math.round(wk.ok / wk.n * 100)}% in the last 7 days.` : '', !p ? '' : p.left <= per ? `You have ${p.left === 1 ? 'one new card' : `${p.left} new cards`} left to meet as well.` : `New cards come on top. ${p.late ? `${per} a day isn’t enough to meet them all before your first exam: you can change that in Settings.` : `At ${per} a day you’ll have met them all by ${p.day}.`}`].filter(Boolean).join(' ');
}
/* ---------- each subject on one line ---------- */
function renderSubj() {
  const w = weekOf(), bar = (v, c) => `<div class="meter" aria-hidden="true"><span class="mfill"><i style="width:${v}%;background:${c}"></i></span></div>`;
  const rest = [];
  $('subjAll').innerHTML = KEYS.map(k => {
    const c = confCounts(myTopics(k)), cs = allCards(k).filter(forNow), ln = cs.filter(learned).length;
    /* exam questions: each question's latest mark counts, so redoing one shows improvement */
    const X = Object.values(S.exq.filter(a => a.k === k).reduce((o, a) => { if (!o[a.q] || a.at > o[a.q].at) o[a.q] = a; return o; }, {})), pct = X.length ? Math.round(X.reduce((a, x) => a + x.s / x.m, 0) / X.length * 100) : 0;
    const rated = c[1] + c[2] + c[3], met = cs.some(x => S.srs[x.id]), none = l => `<td data-l="${l}" class="none"><small>None yet</small></td>`;
    const last = S.sess.reduce((a, s) => s.subj === k && s.date > a ? s.date : a, '');
    if (!rated && !met && !X.length && !last) { rest.push(k); return ''; }
    return `<tr><th scope="row"><button type="button" class="pg-s" data-sub="${k}"><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)}</button></th>
      ${rated ? `<td data-l="Topics"><div class="meter" aria-hidden="true">${meter(c)}</div><small>${confText(c).replace(/ topics?/, '')}</small></td>` : none('Topics')}
      ${met ? `<td data-l="Flashcards">${bar(ln / cs.length * 100, `var(--${k})`)}<small>${ln} of ${cs.length} learned</small></td>` : none('Flashcards')}
      ${X.length ? `<td data-l="Questions">${bar(pct, `var(--${k})`)}<small>${pct}% on ${X.length}</small></td>` : none('Questions')}
      <td data-l="This week" class="n${w.sum[k] ? '' : last ? ' old' : ' none'}">${w.sum[k] ? `${hrs(w.sum[k])}<span class="wk"> this week</span>` : `<span class="wk">Last on ${fmtDay(last)}</span><span class="dash">–</span>`}</td></tr>`;
  }).join('');
  $('pgBy').hidden = rest.length === KEYS.length;
  $('subjRest').hidden = !rest.length; $('subjRest').innerHTML = rest.length ? 'Not started yet: ' + rest.map(k => `<button type="button" class="lk" data-sub="${k}">${esc(SUBJ[k].name)}</button>`).join(', ') : '';
}

export function renderProgress() {
  if (!KEYS.length) return;
  const xs = summary(), pp = S.sess.filter(s => s.outOf);
  renderLevel(xs); renderBadges(xs); renderWeek(); renderComing(); renderSubj();
  const all = S.sess.filter(s => +s.mins || s.outOf), rs = [...all].sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0)).slice(0, allSess ? 40 : 5), sw = s => `<span class="sw" style="--c:var(--${esc(s.subj)})"></span>`;
  /* a past paper goes by its own name, and opens it */
  const row = (s, big, paper) => {
    const nm = paperName(s), sub = SUBJ[s.subj]?.name || '', t = `<span class="t"><b>${esc(nm || topicLabel(s.topic) || sub)}</b><small>${[nm && sub, fmtDay(s.date), !(paper && nm) && kindOf(s)].filter(Boolean).map(esc).join(' · ')}</small></span><em>${big}</em>`;
    return `<li data-id="${esc(s.id)}">${s.pp && SUBJ[s.subj] ? `<button type="button" class="mm-row" data-paper>${sw(s)}${t}</button>` : sw(s) + t}<button type="button" class="hicon pg-x" data-sdel aria-label="Delete this session"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></li>`;
  };
  $('sessAll').hidden = all.length <= 5; $('sessAll').textContent = allSess ? 'Show fewer' : 'Show more';
  /* full papers you've logged, and mini mocks, newest first */
  const ps = [...pp.map(s => [s.date, s.at || 0, row(s, `${+s.score}/${+s.outOf} <b>${Math.round(s.score / s.outOf * 100)}%</b>`, true)]), ...S.qz.filter(z => z.g === 'mock' && SUBJ[z.k]).map(z => [z.d, z.at, pastRow(z)])].sort((a, b) => b[0].localeCompare(a[0]) || b[1] - a[1]);
  $('ppSec').hidden = !ps.length;
  /* nothing done yet: one line about what will be here, instead of a page of empty boxes */
  const cards = Object.keys(S.srs).length > 0, blank = !timed() && !cards && $('pgBy').hidden && !ps.length && !rs.length;
  $('pgNew').hidden = !blank; $('pgCharts').hidden = !timed() && !cards; document.querySelector('.pg-hist').hidden = !rs.length && !ps.length;
  $('sessRows').innerHTML = rs.map(s => row(s, +s.mins || !(s.outOf > 0) ? `${+s.mins || 0} min` : '')).join('') || '<li class="empty">Nothing yet. What you do in Swotbook adds itself here, and you can log anything else on Today.</li>';
  $('ppRows').innerHTML = ps.slice(0, 20).map(x => x[2]).join('');
}
export function initProgress() {
  /* the calendar: the day and its XP under the pointer */
  const box = $('lvlBox');
  box.addEventListener('pointerover', e => {
    const c = e.target.closest('.hm-grid i[data-d]'), tip = box.querySelector('.hm-tip'); if (!tip) return;
    if (!c) { tip.hidden = true; return; }
    const x = +c.dataset.x, g = goal(), r = c.getBoundingClientRect(), h = c.closest('.heat').getBoundingClientRect();
    tip.innerHTML = '<b></b><span></span>';
    tip.firstChild.textContent = c.dataset.l === 'r' ? 'Rest day' : x ? `${fmt(x)} XP` : 'No XP';
    tip.lastChild.textContent = fmtDay(c.dataset.d) + (x ? x >= g ? ' · goal done' : ` · ${Math.round(x / g * 100)}% of goal` : '');
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(h.width - tip.offsetWidth, r.left - h.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = r.top - h.top - tip.offsetHeight - 6 + 'px';
  });
  box.addEventListener('pointerleave', () => { const tip = box.querySelector('.hm-tip'); if (tip) tip.hidden = true; });
  $('bdgAll').addEventListener('click', () => { allBadges = !allBadges; renderProgress(); });
  $('sessAll').addEventListener('click', () => { allSess = !allSess; renderProgress(); });
  document.querySelector('.pg-hist').addEventListener('click', e => {
    const mz = e.target.closest('[data-mz]'); if (mz) return openResult(mz.dataset.mz, 'progress');
    const id = e.target.closest('li')?.dataset.id, s = S.sess.find(x => x.id === id); if (!s) return;
    if (e.target.closest('[data-paper]')) return openPapers({k:s.subj, ...(s.pp.e ? s.pp : {id:s.id})});
    if (!e.target.closest('[data-sdel]')) return;
    S.sess = S.sess.filter(x => x.id !== id); put('s-' + id, null); refresh(); sfx('off');
    notice(paperName(s) ? `Deleted ${paperName(s)}.` : `Deleted ${+s.mins || 0} min of ${SUBJ[s.subj]?.name || 'revision'}.`, () => { S.sess.push(s); put('s-' + id, s); refresh(); });
  });
  $('pgGo').addEventListener('click', () => go('today'));
  $('pgBy').addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (b) { openSubject(b.dataset.sub); go('subjects'); } });
  /* earlier and later weeks, and what's in the day under the pointer */
  document.querySelector('.pg-wk').addEventListener('click', e => { const b = e.target.closest('[data-wk]'); if (b) { back = Math.max(0, back + +b.dataset.wk); renderWeek(); } });
  $('week').addEventListener('pointerover', e => {
    const c = e.target.closest('.day'), tip = $('week').querySelector('.hm-tip'); if (!tip) return;
    const w = weekOf(back), o = c && w.per[+c.dataset.i], on = o ? KEYS.filter(k => o[k]) : [];
    tip.hidden = !on.length; if (tip.hidden) return;
    tip.innerHTML = `<b>${fmtDay(w.days[+c.dataset.i])}</b>${on.map(k => `<span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k].name)} ${o[k]} min</span>`).join('')}`;
    tip.style.left = Math.max(0, Math.min($('week').clientWidth - tip.offsetWidth, c.offsetLeft + c.offsetWidth / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = '0px';
  });
  $('week').addEventListener('pointerleave', () => { const tip = $('week').querySelector('.hm-tip'); if (tip) tip.hidden = true; });
}
