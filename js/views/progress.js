/* Progress tab: headline stats, confidence by subject, sessions and marked papers. */
import { $, esc, fmtDay, hrs } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { allCards, learned, streak, week7 } from '../srs.js';
import { weekSums, weekTarget } from '../derive.js';
import { ring } from '../motion.js';
import { confCounts, meter } from './subjects.js';

export function renderProgress() {
  const w = weekSums(), wk = week7(), all = allCards(), ln = all.filter(learned).length, pp = S.sess.filter(s => s.outOf);
  const avg = pp.length ? Math.round(pp.slice(-5).reduce((a, s) => a + s.score / s.outOf, 0) / Math.min(5, pp.length) * 100) : null;
  const tg = weekTarget();
  $('stats').innerHTML = `<div class="panel ringstat">${ring(tg ? w.all / 60 / tg * 100 : 0, tg && w.all / 60 >= tg ? 'met' : '')}<div><div class="big" data-count="pWeek">${hrs(w.all)}</div><small>revised in the last 7 days${tg ? ` of ${tg}h` : ''}</small></div></div>`
    + [[streak(), 'day flashcard streak', 'pStreak'], [`${ln}/${all.length}`, 'flashcards learned', 'pLearn'], [wk.n ? Math.round(wk.ok / wk.n * 100) + '%' : '–', `cards remembered this week${avg !== null ? ` · last papers avg ${avg}%` : ''}`, 'pOk']]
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
  const rs = [...S.sess].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  $('sessRows').innerHTML = rs.length ? rs.map(s => `<tr data-id="${esc(s.id)}"><td data-l="Date">${fmtDay(s.date)}</td><td data-l="Subject"><span><span class="sw" style="--c:var(--${esc(s.subj)})"></span>${esc(SUBJ[s.subj]?.name || '')}</span></td><td data-l="Topic">${esc(topicLabel(s.topic))}</td><td data-l="Type">${esc(s.kind)}</td><td class="n" data-l="Mins">${+s.mins || 0}</td><td><button class="ghost x" data-sdel type="button">Delete</button></td></tr>`).join('') : `<tr><td colspan="6" class="empty">No sessions yet. Log one on Today.</td></tr>`;
  $('ppRows').innerHTML = pp.length ? [...pp].sort((a, b) => b.date.localeCompare(a.date)).map(s => `<tr><td data-l="Date">${fmtDay(s.date)}</td><td data-l="Subject"><span><span class="sw" style="--c:var(--${esc(s.subj)})"></span>${esc(SUBJ[s.subj]?.name || '')}</span></td><td data-l="Paper">${esc(topicLabel(s.topic))}</td><td class="n" data-l="Score">${+s.score}/${+s.outOf}</td><td class="n" data-l="%"><b>${Math.round(s.score / s.outOf * 100)}%</b></td></tr>`).join('') : `<tr><td colspan="5" class="empty">No marked papers yet.</td></tr>`;
}
export function initProgress() {
  $('sessRows').addEventListener('click', e => { if (!e.target.closest('[data-sdel]')) return; const id = e.target.closest('tr').dataset.id; S.sess = S.sess.filter(x => x.id !== id); put('s-' + id, null); refresh(); });
}
