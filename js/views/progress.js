/* Progress tab: headline stats, confidence by subject, sessions and marked papers. */
import { $, esc, fmtDay, hrs, iso, addDays, today, T0 } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { allCards, learned, week7 } from '../srs.js';
import { weekSums, weekTarget } from '../derive.js';
import { ring } from '../motion.js';
import { confCounts, meter } from './subjects.js';
import { summary, goal, badges, sticker, icon, RULES, fmt } from '../xp.js';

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
    <details class="hm-list"><summary>Day by day</summary>${rows.length ? `<table class="stack"><thead><tr><th>Day</th><th class="n">XP</th><th>Goal</th></tr></thead><tbody>${rows.reverse().map(([k, x, l]) => `<tr><td data-l="Day">${fmtDay(k)}</td><td class="n" data-l="XP">${l === 'r' ? '–' : fmt(x)}</td><td data-l="Goal">${l === 'r' ? 'Rest day' : x >= g ? 'Done' : Math.round(x / g * 100) + '%'}</td></tr>`).join('')}</tbody></table>` : '<p class="note">Nothing in these weeks yet.</p>'}</details>`;
}
function renderLevel(s) {
  const st = s.st, into = s.total - s.from, span = s.to - s.from;
  $('lvlBox').innerHTML = `<div class="lv"><div class="lv-disc" aria-hidden="true"><span>Level</span><b>${s.lv}</b></div>
    <div class="lv-main"><h3 class="sr">Level ${s.lv}</h3>
      <p class="lv-xp"><b data-count="pTotal">${fmt(s.total)} XP</b> <span>${fmt(s.to - s.total)} XP to level ${s.lv + 1}</span></p>
      <div class="lv-bar" role="progressbar" aria-label="Progress to level ${s.lv + 1}" aria-valuemin="0" aria-valuemax="${span}" aria-valuenow="${into}"><i style="--k:${(into / span).toFixed(4)}"></i></div>
      <ul class="lv-facts"><li class="${st.on ? 'lit' : ''}">${icon('streak')}<span><b>${plural(st.n, 'day')}</b> streak${st.n ? st.on ? ', safe today' : ', revise today to keep it' : ''}</span></li>
        <li>${icon('level')}<span>Best streak <b>${plural(st.best, 'day')}</b></span></li>
        <li>${icon('rest')}<span><b>${st.bank}</b> rest day${st.bank === 1 ? '' : 's'} saved</span></li></ul>
    </div></div>
    ${calendar(s)}
    <details class="how"><summary>How XP works</summary><table class="rules"><tbody>${RULES.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
      <p class="note">Your streak grows each day you earn any XP. Every 7 days in a row earns a rest day (you can keep 2): if you miss a day, one is used and your streak carries on. Your daily goal is set in Settings.</p></details>`;
}
let allBadges = false, allSess = false;
function renderBadges(s) {
  const L = badges(s), n = L.filter(b => b.got).length;
  $('bdgCount').textContent = `${n} of ${L.length}`;
  /* the ones you've earned and the three you're closest to; the rest on request */
  const near = L.filter(b => !b.got).sort((a, b) => b.v / b.target - a.v / a.target).slice(0, 3), show = allBadges ? L : [...L.filter(b => b.got), ...near];
  $('bdgAll').hidden = L.length === show.length && !allBadges; $('bdgAll').textContent = allBadges ? 'Show fewer' : `Show all ${L.length}`; $('bdgAll').setAttribute('aria-expanded', allBadges);
  $('badges').innerHTML = show.map(b => `<li class="bdg${b.got ? ' got' : ''}">${sticker(b)}<b>${esc(b.name)}</b><small>${esc(b.what)}</small>${b.got ? '<span class="sr">Earned.</span>'
    : b.target > 1 ? `<span class="bprog" aria-hidden="true"><i style="--k:${(b.v / b.target).toFixed(3)}"></i></span><small class="bnum">${b.show(b.v)} of ${b.show(b.target)}</small>` : '<small class="bnum">Not yet</small>'}</li>`).join('');
}

export function renderProgress() {
  const w = weekSums(), wk = week7(), all = allCards(), ln = all.filter(learned).length, pp = S.sess.filter(s => s.outOf), xs = summary();
  renderLevel(xs); renderBadges(xs);
  const wkXP = [...Array(7)].reduce((a, _, i) => a + (xs.m[iso(addDays(today(), -i))] || 0), 0);
  const avg = pp.length ? Math.round(pp.slice(-5).reduce((a, s) => a + s.score / s.outOf, 0) / Math.min(5, pp.length) * 100) : null;
  const tg = weekTarget();
  $('stats').innerHTML = `<div class="panel ringstat">${ring(tg ? w.all / 60 / tg * 100 : 0, tg && w.all / 60 >= tg ? 'met' : '')}<div><div class="big" data-count="pWeek">${hrs(w.all)}</div><small>revised in the last 7 days${tg ? ` of ${tg}h` : ''}</small></div></div>`
    + [[fmt(wkXP), 'XP in the last 7 days', 'pXP'], [`${ln}/${all.length}`, 'flashcards learned', 'pLearn'], [wk.n ? Math.round(wk.ok / wk.n * 100) + '%' : '–', `cards remembered this week${avg !== null ? ` · last papers avg ${avg}%` : ''}`, 'pOk']]
    .map(([b, s, k]) => `<div class="panel"><div class="big" data-count="${k}">${b}</div><small>${s}</small></div>`).join('');
  $('confAll').innerHTML = KEYS.map(k => {
    const c = confCounts(SUBJ[k].papers.flatMap(p => p.ids));
    return `<div class="confrow"><b><span class="sw" style="--c:var(--${k})"></span>${SUBJ[k].name}</b><div class="meter">${meter(c)}</div><span>${c[3]} green · ${c[2]} amber · ${c[1]} red · ${c[0]} not rated</span></div>`;
  }).join('') + '<p class="note">Rate topics in Subjects. Red and amber topics get their flashcards first.</p>';
  /* exam questions: each question's latest mark counts, so redoing one shows improvement */
  $('xqAll').innerHTML = KEYS.some(k => S.exq.some(a => a.k === k)) ? KEYS.map(k => {
    const latest = Object.values(S.exq.filter(a => a.k === k).reduce((o, a) => { if (!o[a.q] || a.at > o[a.q].at) o[a.q] = a; return o; }, {}));
    if (!latest.length) return `<div class="confrow"><b><span class="sw" style="--c:var(--${k})"></span>${SUBJ[k].name}</b><div class="meter"></div><span>none tried yet</span></div>`;
    const pct = Math.round(latest.reduce((a, x) => a + x.s / x.m, 0) / latest.length * 100), inTime = latest.filter(x => x.lim && !x.o).length, timed = latest.filter(x => x.lim).length;
    return `<div class="confrow"><b><span class="sw" style="--c:var(--${k})"></span>${SUBJ[k].name}</b><div class="meter"><i style="width:${pct}%;background:var(--${k})"></i></div><span>${latest.length} question${latest.length === 1 ? '' : 's'} · ${pct}% average${timed ? ` · ${inTime} of ${timed} in time` : ''}</span></div>`;
  }).join('') + '<p class="note">Each question’s latest mark counts. Find the questions under each topic in Subjects.</p>' : '<p class="empty" style="padding:0">No exam questions tried yet. Open a topic in Subjects and press Start under Exam questions.</p>';
  const rs = [...S.sess].sort((a, b) => b.date.localeCompare(a.date)).slice(0, allSess ? 40 : 5);
  $('sessAll').hidden = S.sess.length <= 5; $('sessAll').textContent = allSess ? 'Show fewer' : 'Show more';
  $('xqSec').hidden = !S.exq.length; $('ppSec').hidden = !pp.length;
  $('sessRows').innerHTML = rs.length ? rs.map(s => `<tr data-id="${esc(s.id)}"><td data-l="Date">${fmtDay(s.date)}</td><td data-l="Subject"><span><span class="sw" style="--c:var(--${esc(s.subj)})"></span>${esc(SUBJ[s.subj]?.name || '')}</span></td><td data-l="Topic">${esc(topicLabel(s.topic))}</td><td data-l="Type">${esc(s.kind)}</td><td class="n" data-l="Mins">${+s.mins || 0}</td><td><button class="ghost x" data-sdel type="button">Delete</button></td></tr>`).join('') : `<tr><td colspan="6" class="empty">No sessions yet. Log one on Today.</td></tr>`;
  $('ppRows').innerHTML = pp.length ? [...pp].sort((a, b) => b.date.localeCompare(a.date)).map(s => `<tr><td data-l="Date">${fmtDay(s.date)}</td><td data-l="Subject"><span><span class="sw" style="--c:var(--${esc(s.subj)})"></span>${esc(SUBJ[s.subj]?.name || '')}</span></td><td data-l="Paper">${esc(topicLabel(s.topic))}</td><td class="n" data-l="Score">${+s.score}/${+s.outOf}</td><td class="n" data-l="%"><b>${Math.round(s.score / s.outOf * 100)}%</b></td></tr>`).join('') : `<tr><td colspan="5" class="empty">No marked papers yet.</td></tr>`;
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
  $('sessRows').addEventListener('click', e => { if (!e.target.closest('[data-sdel]')) return; const id = e.target.closest('tr').dataset.id; S.sess = S.sess.filter(x => x.id !== id); put('s-' + id, null); refresh(); });
}
