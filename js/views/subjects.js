/* Subjects tab: topic list, topic detail, confidence, blurting, exam questions and your own cards. */
import { $, esc, uid, T0, fmtDay } from '../util.js';
import { SUBJ, KEYS, SPECS, PMT, PAST, CONF, HOME, BASE, topicRef } from '../course.js';
import { S, put, putMany, putConf, putSrs, putPrefs, refresh, label, topicLabel } from '../store.js';
import { deck, learned, isDue, isNew, queueSize, short } from '../srs.js';
import { startSession, deckSteps } from './study.js';
import { startQuiz, quizCards, startCheck, checkTopics } from './quiz.js';
import { startFocus, focusOn, focusMins } from './focus.js';
import { openQuestion } from './exam.js';
import { hasBank, bankReady, loadBank, questionsFor, bestOf, yours, parseScheme } from '../questions.js';
import { parseCards, norm, MAX_Q, MAX_A } from '../parsecards.js';
import { toast, notice } from '../xp.js';
import { makeCards, aiMsg, imgMax, imgTypes } from '../ai.js';

let lSubj = '', lTopic = '', blurt = null;
/* after the subjects change: start on the first topic of the first subject */
export function resetSubjects() { if (KEYS.includes(lSubj) && topicRef(lTopic)) return; lSubj = KEYS[0] || ''; lTopic = lSubj ? SUBJ[lSubj].papers[0].ids[0] : ''; blurt = null; }
const meter = c => '<span class="mfill">' + [3, 2, 1].map(r => `<i style="width:${c[r] / c.reduce((a, b) => a + b, 0) * 100}%;background:var(--${['', 'red', 'amb', 'grn'][r]})"></i>`).join('') + '</span>';
/* "2 green, 1 red, 17 to rate" */
export const confText = c => !c[1] && !c[2] && !c[3] ? `${c[0]} topics to rate` : [c[3] && `${c[3]} green`, c[2] && `${c[2]} amber`, c[1] && `${c[1]} red`, c[0] && `${c[0]} to rate`].filter(Boolean).join(', ');
export const confCounts = ids => { const c = [0, 0, 0, 0]; ids.forEach(id => c[S.conf[id] || 0]++); return c; };
export { meter };

let aboutOpen = false;   // the fold with the exam's details and links
/* the focus timer button on a topic; hidden while a timer is running */
const focusBtn = () => focusOn() ? '' : `<button type="button" class="ghost x" id="tFocus">Focus for ${focusMins()} min</button>`;

export function renderSubjects() {
  resetSubjects(); if (!lSubj) return;
  if ($('tFocusSlot')) $('tFocusSlot').innerHTML = focusBtn();
  $('lTabs').innerHTML = KEYS.map(k => `<button type="button" data-l="${k}" aria-pressed="${k === lSubj}">${SUBJ[k].name}</button>`).join('');
  $('p-subjects').style.setProperty('--c', `var(--${lSubj})`);
  const S1 = SUBJ[lSubj], SP = SPECS[lSubj] || {}, ids = S1.papers.flatMap(p => p.ids), c = confCounts(ids);
  const q = queueSize(lSubj), n = q.due + q.nw;
  $('subbar').innerHTML = `<div><h3>${S1.name} <span style="font:400 14px Inter,sans-serif;color:var(--mut)">${S1.board}</span></h3>
    <div class="meter" aria-hidden="true">${meter(c)}</div>
    <div class="mstat">${confText(c)}</div></div>
    <div class="row"><button type="button" id="subStudy" ${n ? '' : 'disabled'}>${n ? `Review ${S1.name} · ${n}` : `${S1.name} caught up`}</button>${quizCards(lSubj) >= 4 ? '<button type="button" class="ghost" id="subQuiz">Quiz</button>' : ''}</div>
    <details class="sb-more" ${aboutOpen ? 'open' : ''}><summary>About the exam, past papers and more</summary>${SP.sum ? `<p>${esc(SP.sum)}</p>` : ''}<div class="row">${checkTopics(lSubj).length >= 3 ? '<button type="button" class="ghost" id="subCheck">Find weak spots</button>' : ''}<span class="links">${PMT[lSubj] ? `<a class="pill" href="${PMT[lSubj]}" target="_blank" rel="noopener">Questions ↗</a>` : ''}<a class="pill" href="${PAST[lSubj]}" target="_blank" rel="noopener">Past papers ↗</a>${SP.url ? `<a class="pill" href="${SP.url}" target="_blank" rel="noopener">Spec ↗</a>` : ''}</span></div></details>`;
  $('lList').innerHTML = S1.papers.map(p => `<h4>${esc(p.p)}</h4>` + p.ids.map((id, i) => {
    const cs = deck(id).cards, ln = cs.filter(learned).length, du = cs.filter(isDue).length, r = S.conf[id] || 0;
    return `<button type="button" data-lt="${id}" aria-current="${id === lTopic}"><span class="dot ${CONF[r][1]}" title="${r ? CONF[r][0] : 'Not rated'}"></span><span>${esc(label(lSubj, p.t[i]))}<span class="sr">, ${r ? CONF[r][0].toLowerCase() : 'not rated'}</span></span><em>${du ? `<span class="ag">${du} due</span> · ` : ''}${cs.length ? ln + '/' + cs.length : ''}</em><span class="mini"><i style="width:${cs.length ? ln / cs.length * 100 : 0}%"></i></span></button>`;
  }).join('')).join('');
  $('lSel').innerHTML = S1.papers.map(p => `<optgroup label="${esc(p.p)}">${p.ids.map((id, i) => `<option value="${id}" ${id === lTopic ? 'selected' : ''}>${esc(label(lSubj, p.t[i]))}</option>`).join('')}</optgroup>`).join('');
  if (!$('lDetail').contains(document.activeElement) || !$('lDetail').innerHTML) renderDetail();
}

function blurtPanel(cs) {
  if (!blurt || blurt.topic !== lTopic) return '';
  if (blurt.stage === 'write') return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">Write everything you remember</h4><p class="note" style="margin:0 0 10px">No notes. Definitions, equations, examples, case study facts.</p><textarea id="bText" placeholder="Start typing…">${esc(blurt.text)}</textarea><div class="row" style="margin-top:10px"><button type="button" id="bCheck">Check against key points</button><button type="button" class="ghost" id="bCancel">Cancel</button></div></div>`;
  if (blurt.stage === 'check') return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">Tick each point you got</h4><p class="yours">${esc(blurt.text) || '(nothing written)'}</p><ul class="clist chk">${cs.map((c, i) => `<li><label><input type="checkbox" data-bi="${i}"><span><b>${esc(c.q)}</b><br>${esc(short(c))}</span></label></li>`).join('')}</ul><div class="row" style="margin-top:12px"><button type="button" id="bDone">Finish</button></div></div>`;
  return `<div class="panel blurt" style="margin-top:14px"><h4 style="color:var(--ink)">You recalled ${blurt.got} of ${blurt.of}</h4><p class="note" style="margin:0">${blurt.of - blurt.got ? `The ${blurt.of - blurt.got} you missed are now in today's review.` : 'Everything. Those cards stay on their schedule.'}</p><div class="row" style="margin-top:12px"><button type="button" class="ghost x" id="bCancel">Close</button></div></div>`;
}

/* exam questions for the open topic: built-in ones plus any you added from real papers */
function examBlock() {
  const k = lSubj;
  if (!bankReady(k)) { const t = lTopic; loadBank(k).then(() => { if (lTopic === t) renderDetail(); }); return '<div class="block"><h4>Exam questions</h4><p class="note">Loading questions…</p></div>'; }
  const qs = questionsFor(lTopic);
  const rows = qs.map((q, i) => { const b = bestOf(q.id), first = q.q.split('\n')[0]; return `<li><div><b>Q${i + 1}</b> · ${q.m} mark${q.m === 1 ? '' : 's'}${yours(q) ? '' : ' · ' + esc(q.v)}${q.mine ? ' · added by you' : ''}<span>${esc(first.length > 140 ? first.slice(0, 137) + '…' : first)}</span></div><em>${b ? `best ${b.s}/${b.m}` : ''}</em><button type="button" data-xq="${esc(q.id)}">Start</button>${q.mine ? `<button type="button" class="ghost x" data-qdel="${esc(q.mine)}" aria-label="Delete this question">Delete</button>` : ''}</li>`; }).join('');
  return `<div class="block"><h4>Exam questions</h4>
    ${qs.length ? `<ol class="xlist">${rows}</ol>` : `<p style="margin:0 0 12px">${hasBank(k) ? 'No built-in exam questions for this topic yet.' : 'No built-in exam questions for this subject yet.'} Add one from a real past paper below, with its mark scheme.</p>`}
    <p class="note">Timed at about the pace of the real papers. You mark each answer against its mark scheme. For full papers: <a href="${esc(PAST[k] || SPECS[k]?.url || '')}" target="_blank" rel="noopener">${esc(SUBJ[k].board)} past papers and mark schemes ↗</a></p>
    <details class="addq"><summary>Add a question from a past paper</summary>
      <form id="fQ">
        <label class="full">Question<textarea id="qQ" required rows="4" placeholder="Copy the question from the paper"></textarea></label>
        <label>Marks<input id="qM" type="number" min="1" max="40" required inputmode="numeric" placeholder="e.g. 4"></label>
        <label class="w2">Where it’s from (optional)<input id="qSrc" placeholder="e.g. June 2023 Paper 1 Q5"></label>
        <label class="full">Mark scheme, one point per line<textarea id="qMS" required rows="5" placeholder="M1 Uses the chain rule&#10;A1 dy/dx = 6(2x + 1)^2&#10;Energy is transferred to the surroundings (1)"></textarea></label>
        <p class="note full" style="margin:0">Start a line with M1, A1 or B1, or end it with (1) or (2), to set its marks. Lines with neither are worth 1 mark. Saved on this device only.</p>
        <button type="submit">Add question</button>
      </form></details></div>`;
}

/* importing a pasted set of cards into the open topic; lastImp lets the last import be undone */
const IMP_MAX = 200;
let imp = {text:'', swap:false, off:new Set(), open:false, pics:[], msg:'', ai:''}, impTimer = 0, lastImp = null, aiRun = null;
const blank = () => ({text:'', swap:false, off:new Set(), open:true, pics:[], msg:'', ai:''});
function impParse() {
  const {cards, sep} = parseCards(imp.text), seen = new Set(deck(lTopic).cards.map(c => norm(c.q)));
  const list = cards.slice(0, IMP_MAX).map(c => {
    const q = (imp.swap ? c.a : c.q).slice(0, MAX_Q), a = (imp.swap ? c.q : c.a).slice(0, MAX_A), k = norm(q), dup = seen.has(k);
    seen.add(k); return {q, a, dup};
  });
  return {total:cards.length, sep, list};
}
function ciPreview() {
  if (!imp.text.trim()) return lastImp?.topic === lTopic ? `<p class="ci-done">Added ${lastImp.ids.length} card${lastImp.ids.length === 1 ? '' : 's'}. They come up as new cards when you study this topic. <button type="button" class="ghost x" id="ciUndo">Undo</button></p>` : '';
  const {total, sep, list} = impParse();
  if (!total) return '<p class="note">No cards found yet. Put a tab, a dash, a colon or an equals sign between each question and its answer, one card per line.</p>';
  const n = list.filter((c, i) => !c.dup && !imp.off.has(i)).length, dups = list.filter(c => c.dup).length;
  return `<div class="ci-sum"><p><b>${total} card${total === 1 ? '' : 's'} ${imp.ai === imp.text ? 'made by Claude' : 'found'}</b>${imp.ai === imp.text ? '. Check them before you add them' : `, split at ${esc(sep)}`}.${total > IMP_MAX ? ` Only the first ${IMP_MAX} are added at a time.` : ''}${dups ? ` ${dups} ${dups === 1 ? 'is' : 'are'} already in this topic.` : ''}</p>
      <label class="ci-swap"><input type="checkbox" id="ciSwap" ${imp.swap ? 'checked' : ''}> Swap questions and answers</label></div>
    <ol class="ci-list">${list.map((c, i) => `<li${c.dup ? ' class="dup"' : ''}><label><input type="checkbox" data-imp="${i}" ${c.dup ? 'disabled' : imp.off.has(i) ? '' : 'checked'}><span><b>${esc(c.q)}</b><span>${esc(c.a)}</span>${c.dup ? '<em>Already in this topic</em>' : ''}</span></label></li>`).join('')}</ol>
    <button type="button" id="ciAdd" ${n ? '' : 'disabled'}>Add ${n} card${n === 1 ? '' : 's'}</button>`;
}

export function renderDetail() {
  if (!lTopic || !topicRef(lTopic)) return;
  const d = deck(lTopic), cs = d.cards, ln = cs.filter(learned).length, du = cs.filter(isDue).length, nw = cs.filter(isNew).length, r = S.conf[lTopic] || 0;
  $('lDetail').innerHTML = `<header class="dhead"><div><h3>${esc(label(lSubj, d.r.t))}</h3><p class="meta">${esc(d.r.paper)} · ${esc(d.r.pd)}</p></div><span id="tFocusSlot">${focusBtn()}</span></header>
  <div class="block"><h4>What the spec covers</h4><p class="spec">${esc(d.spec) || `See the topic in your <a href="${esc(SPECS[lSubj]?.url || '')}" target="_blank" rel="noopener">${esc(SUBJ[lSubj].board)} specification</a>.`}</p>
    ${d.choices ? `<div class="opt">Your option<select data-choice="${esc(lSubj + '-' + d.r.t)}">${d.variant ? '' : '<option value="">Choose…</option>'}${d.choices.map(o => `<option ${o === d.variant ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>` : ''}</div>
  <div class="block"><h4>How confident are you?</h4><div class="conf" role="group" aria-label="Confidence">${CONF.map(([l, c], i) => `<button type="button" data-cf="${i}" aria-pressed="${i === r}">${i ? `<span class="dot ${c}"></span>` : ''}${l}</button>`).join('')}</div></div>
  <div class="block"><h4>Flashcards</h4><p style="margin:0 0 12px">${cs.length ? `${ln} of ${cs.length} learned · ${du} due · ${nw} new` : d.choices && !d.variant ? 'Choose your option above to see its cards, or add your own below.' : 'No built-in cards for this topic yet. Add your own below, then study and blurt them.'}</p>
    ${!HOME[lSubj] && BASE[lSubj] && cs.some(c => !c.mine) ? `<p class="note" style="margin:-6px 0 12px">These cards come from our ${esc(BASE[lSubj])} ${esc(SUBJ[lSubj].name)} deck, matched to this topic. Check your spec for anything they don't cover.</p>` : ''}
    ${cs.length ? `<div class="row">${deckSteps(lTopic, 'subjects').map(([l], i) => `<button type="button" id="${i ? 'tNew' : 'tStudy'}" data-step="${i}"${i ? ' class="ghost"' : ''}>${esc(l)}</button>`).join('')}${cs.length >= 3 ? '<button type="button" class="ghost" id="tQuizT">Quiz</button>' : ''}<button type="button" class="ghost" id="tBlurt">Blurt it</button></div>` : ''}${blurtPanel(cs)}</div>
  ${examBlock()}
  <div class="block"><details><summary>All ${cs.length} cards</summary><ul class="clist">${cs.map(c => { const s = S.srs[c.id]; return `<li><b>${esc(c.q)}</b><br><span>${esc(short(c))}</span><em>${s ? (s.d <= T0() ? 'due now' : 'next ' + fmtDay(s.d)) : 'new'}${c.mine ? ` · <button type="button" class="ghost x" data-cdel="${esc(c.mine)}">Delete</button>` : ''}</em></li>`; }).join('')}</ul></details>
  <details><summary>Add your own card</summary><form id="fCard"><label class="w2">Question<input id="cQ" required placeholder="A question you want to be tested on"></label><label class="w2">Answer<input id="cA" required></label><button type="submit">Add card</button></form></details>
  <details id="ciBox"${imp.open ? ' open' : ''}><summary>Import a set of cards</summary>
    <p class="note" style="margin:0 0 10px">Paste from Quizlet, Anki, a spreadsheet or your notes: one card per line, with the question and answer split by a tab, a dash, a colon or an equals sign. Q: and A: lines work too.</p>
    <p class="note ai-only" style="margin:0 0 10px">Or paste your notes${imgMax ? ', or add photos of them,' : ''} and press Make cards with Claude.</p>
    <textarea id="ciText" rows="6" aria-label="Cards or notes to import" placeholder="Osmosis – movement of water to a lower water potential&#10;Q: What is a buffer?&#10;A: A solution that resists changes in pH">${esc(imp.text)}</textarea>
    <div class="row ci-ai ai-only"><button type="button" class="ghost" id="ciAI">${aiRun ? 'Stop' : 'Make cards with Claude'}</button>${imgMax ? `<label class="filebtn ai-img-only">${imp.pics.length ? `${imp.pics.length} photo${imp.pics.length === 1 ? '' : 's'}` : 'Add photos'}<input type="file" id="ciPic" accept="${imgTypes.join(',')}" multiple></label>` : ''}<span class="note" id="ciMsg" role="status">${esc(imp.msg)}</span></div>
    <div id="ciPrev" aria-live="polite">${ciPreview()}</div>
  </details></div>`;
}

/* Claude turns the notes in the box (and any photos) into cards, which replace the notes in the preview */
async function aiCards() {
  if (aiRun) { aiRun.abort(); return; }
  const notes = imp.text.trim(), pics = imp.pics, topic = lTopic, d = deck(topic);
  if (!notes && !pics.length) { imp.msg = 'Paste some notes first.'; $('ciMsg').textContent = imp.msg; return; }
  aiRun = new AbortController(); imp.msg = 'Claude is reading your notes. This can take up to a minute.'; renderDetail();
  try {
    const cards = await makeCards({subject:SUBJ[lSubj].name, board:SUBJ[lSubj].board, topic:topicLabel(topic), spec:d.spec, notes, images:pics, signal:aiRun.signal});
    if (lTopic !== topic) return;
    if (!cards.length) imp.msg = 'No cards came back. Try more notes, or a clearer photo.';
    else { imp.text = imp.ai = cards.map(c => c.q.replace(/\t/g, ' ') + '\t' + c.a.replace(/\t/g, ' ')).join('\n'); imp.pics = []; imp.off = new Set(); imp.msg = ''; lastImp = null; }
  } catch (e) { imp.msg = aiMsg(e); }
  finally { aiRun = null; if (lTopic === topic) renderDetail(); }
}

export function openTopic(id) { lTopic = id; lSubj = topicRef(id).k; blurt = null; renderSubjects(); renderDetail(); }
/* from Flashcards and Questions: the topic opens with the importer (or the add-a-question form) open */
export const currentTopic = () => lTopic;
export function openImport(id) { if (!imp.text) imp = blank(); else imp.open = true; openTopic(id); }
const redraw = () => { refresh(); renderDetail(); };

export function initSubjects() {
  $('lTabs').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) openTopic(SUBJ[b.dataset.l].papers[0].ids[0]); });
  $('lList').addEventListener('click', e => { const b = e.target.closest('[data-lt]'); if (b) openTopic(b.dataset.lt); });
  $('lSel').addEventListener('change', e => openTopic(e.target.value));
  $('subbar').addEventListener('toggle', e => { if (e.target.matches('.sb-more')) aboutOpen = e.target.open; }, true);
  $('subbar').addEventListener('click', e => { if (e.target.id === 'subStudy') startSession(lSubj, 'subjects'); else if (e.target.id === 'subQuiz') startQuiz(lSubj, 'subjects'); else if (e.target.id === 'subCheck') startCheck(lSubj, 'subjects'); });
  const D = $('lDetail');
  D.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'ciPic') { imp.pics = [...t.files].slice(0, imgMax || 1); imp.msg = imp.pics.length ? 'Press Make cards with Claude when you’re ready.' : ''; renderDetail(); $('ciAI')?.focus(); return; }
    if (t.id === 'ciSwap') { imp.swap = t.checked; $('ciPrev').innerHTML = ciPreview(); return; }
    if (t.dataset.imp) {
      t.checked ? imp.off.delete(+t.dataset.imp) : imp.off.add(+t.dataset.imp);
      const n = $('ciPrev').querySelectorAll('input[data-imp]:checked:not(:disabled)').length, b = $('ciAdd');
      b.textContent = `Add ${n} card${n === 1 ? '' : 's'}`; b.disabled = !n; return;
    }
    const s = t.closest('[data-choice]'); if (!s) return; S.prefs.choice = {...S.prefs.choice, [s.dataset.choice]:s.value}; putPrefs(); redraw();
  });
  D.addEventListener('toggle', e => { if (e.target.id === 'ciBox') imp.open = e.target.open; }, true);
  D.addEventListener('input', e => {
    if (e.target.id === 'bText' && blurt) blurt.text = e.target.value;
    if (e.target.id === 'ciText') {
      imp.text = e.target.value; imp.off = new Set(); lastImp = null; clearTimeout(impTimer);
      impTimer = setTimeout(() => { const P = $('ciPrev'); if (P) P.innerHTML = ciPreview(); }, 200);
    }
  });
  D.addEventListener('click', e => {
    const t = e.target, id = t.id, cf = t.closest('[data-cf]');
    if (cf) { const v = +cf.dataset.cf; S.conf = {...S.conf, [lTopic]:v}; if (!v) delete S.conf[lTopic]; putConf(); redraw(); }
    else if (t.dataset.step) deckSteps(lTopic, 'subjects')[+t.dataset.step]?.[1]();
    else if (id === 'tQuizT') startQuiz('t:' + lTopic, 'subjects');
    else if (id === 'tFocus') startFocus(lSubj, lTopic);
    else if (id === 'ciAdd') {
      const add = impParse().list.filter((c, i) => !c.dup && !imp.off.has(i)).map(c => ({id:uid(), topic:lTopic, q:c.q, a:c.a}));
      if (!add.length) return;
      S.my.push(...add); putMany(add.map(c => ['c-' + c.id, c]));
      imp = blank(); lastImp = {topic:lTopic, ids:add.map(c => c.id)};
      redraw(); toast(`Added ${add.length} card${add.length === 1 ? '' : 's'} to ${topicLabel(lTopic)}`, 'cards');
    }
    else if (id === 'ciAI') aiCards();
    else if (id === 'ciUndo' && lastImp) {
      const gone = new Set(lastImp.ids); lastImp = null;
      S.my = S.my.filter(c => !gone.has(c.id)); putMany([...gone].map(c => ['c-' + c, null])); redraw();
    }
    else if (id === 'tBlurt') { blurt = {topic:lTopic, stage:'write', text:''}; renderDetail(); $('bText')?.focus(); }
    else if (id === 'bCheck') { blurt.stage = 'check'; renderDetail(); }
    else if (id === 'bCancel') { blurt = null; renderDetail(); }
    else if (id === 'bDone') {
      const cs = deck(lTopic).cards, m = {...S.srs}; let got = 0;
      document.querySelectorAll('[data-bi]').forEach(x => { const c = cs[+x.dataset.bi]; if (x.checked) got++; else m[c.id] = {i:0, e:2.5, r:0, l:0, ...(m[c.id] || {}), i:0, d:T0()}; });
      S.srs = m; putSrs(); blurt = {...blurt, stage:'done', got, of:cs.length}; redraw();
    }
    else if (t.dataset.xq) openQuestion(t.dataset.xq, 'subjects');
    else if (t.dataset.qdel) {
      const qid = t.dataset.qdel, i = S.myq.findIndex(x => x.id === qid), q = S.myq[i], marks = S.exq.filter(a => a.q === 'u:' + qid); if (!q) return;
      S.myq = S.myq.filter(x => x !== q); S.exq = S.exq.filter(a => a.q !== 'u:' + qid); putMany([['q-' + qid, null], ...marks.map(a => ['x-' + a.id, null])]); redraw();
      notice(marks.length ? 'Question and its marks deleted.' : 'Question deleted.', () => { S.myq.splice(i, 0, q); S.exq.push(...marks); putMany([['q-' + qid, q], ...marks.map(a => ['x-' + a.id, a])]); redraw(); });
    }
    else if (t.dataset.cdel) {
      const cid = t.dataset.cdel, i = S.my.findIndex(x => x.id === cid), c = S.my[i]; if (!c) return;
      S.my = S.my.filter(x => x !== c); put('c-' + cid, null); redraw(); notice('Card deleted.', () => { S.my.splice(i, 0, c); put('c-' + cid, c); redraw(); });
    }
  });
  D.addEventListener('submit', e => {
    if (e.target.id === 'fQ') {
      e.preventDefault();
      const ms = parseScheme($('qMS').value), m = Math.round(+$('qM').value);
      const q = {id:uid(), topic:lTopic, q:$('qQ').value.trim().slice(0, 3000), m, ms, src:$('qSrc').value.trim().slice(0, 80)};
      if (!q.q || !ms.length || !(m >= 1)) return;
      S.myq.push(q); put('q-' + q.id, q); redraw(); return;
    }
    if (e.target.id !== 'fCard') return; e.preventDefault();
    const c = {id:uid(), topic:lTopic, q:$('cQ').value.trim().slice(0, 500), a:$('cA').value.trim().slice(0, 1000)}; if (!c.q || !c.a) return;
    S.my.push(c); put('c-' + c.id, c); redraw();
  });
}
