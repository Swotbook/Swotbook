/* The formula sheet: a subject's formulae in a pop-up over whatever you're doing, with this topic's at the top and the rest folded
   away underneath. It marks the ones your exam booklet gives you, so you know which to learn, and makes flashcards of those.
   In a mini mock it's only the ones you'd be given. js/data/formulae.js has the formulae; this file knows which a topic uses. */
import { $, esc } from '../util.js';
import { SUBJ, KEYS, HOME, topicRef, topicGroups, notYet } from '../course.js';
import { S, refresh } from '../store.js';
import { newDeck, addCards } from '../decks.js';
import { norm } from '../parsecards.js';
import { show } from '../maths.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';
import { popUp, popDown } from '../router.js';
import { openCards } from './flashcards.js';

/* which groups of formulae each topic uses, on each board. In Maths every topic has its own group */
const lab = 'errors graphs', lab2 = {'data-analysis-and-uncertainties':lab};
const MAP = {
  ph:{
    aqa:{...lab2, 'measurements-and-their-errors':'errors', 'particles-and-radiation':'quantum particles', waves:'waves refraction', 'mechanics-and-materials':'motion forces energy materials', electricity:'circuits', 'periodic-motion-6-1':'circular shm', 'thermal-physics-6-2':'heat gases', 'gravitational-fields':'gravity', 'electric-fields':'electric', capacitors:'caps', 'magnetic-fields':'magnetic', 'nuclear-physics':'nuclear', 'required-practicals-12':lab, 'option-topic':'astro medical engineering turning electronics'},
    edexcel:{...lab2, 'measurements-and-their-errors':'errors', 'mechanics-and-materials':'motion forces energy', electricity:'circuits', 'further-mechanics':'forces circular', 'electric-fields':'electric caps magnetic', 'particles-and-radiation':'particles magnetic', materials:'materials', waves:'waves refraction lenses quantum', 'thermal-physics-6-2':'heat gases', space:'stars', 'nuclear-physics':'nuclear', 'gravitational-fields':'gravity', 'periodic-motion-6-1':'shm', 'core-practicals':lab},
    ocr:{...lab2, 'measurements-and-their-errors':'errors', 'mechanics-and-materials':'motion forces energy', materials:'materials', 'newton-s-laws-and-momentum':'forces', 'thermal-physics-6-2':'heat gases', 'periodic-motion-6-1':'circular shm', 'gravitational-fields':'gravity', 'astrophysics-and-cosmology':'stars quantum', electricity:'circuits', waves:'waves refraction', 'particles-and-radiation':'quantum', capacitors:'caps', 'electric-fields':'electric', 'magnetic-fields':'magnetic', 'nuclear-physics':'nuclear particles', 'medical-imaging':'imaging', 'practical-skills-pag':lab}},
  ch:{
    aqa:{'atomic-structure':'atoms', 'amount-of-substance':'moles', energetics:'energetics', kinetics:'kinetics', 'chemical-equilibria-le-chatelier-and-kc':'equilibrium', thermodynamics:'thermo', 'rate-equations':'rates', 'equilibrium-constant-kp':'equilibrium', 'electrode-potentials-and-cells':'cells', 'acids-and-bases':'acids', 'group-7-the-halogens':'moles', 'transition-metals':'colour moles', alkanes:'moles', alcohols:'moles', 'carboxylic-acids-and-derivatives':'moles', 'aromatic-chemistry':'moles', 'organic-analysis':'moles', 'organic-synthesis':'moles', 'amino-acids-proteins-and-dna':'analysis', chromatography:'analysis', 'required-practicals-12':'uncert moles energetics rates analysis'},
    edexcel:{'atomic-structure-and-the-periodic-table':'atoms', 'inorganic-chemistry-and-the-periodic-table':'moles', 'formulae-equations-and-amounts-of-substance':'moles', 'energetics-i':'energetics', 'kinetics-i':'kinetics', 'equilibrium-i':'equilibrium', 'equilibrium-ii':'equilibrium', 'acid-base-equilibria':'acids', 'energetics-ii':'thermo', 'redox-ii':'cells moles', 'kinetics-ii':'rates', 'organic-chemistry-i':'moles', 'organic-chemistry-ii':'moles', 'organic-chemistry-iii':'moles', 'modern-analytical-techniques-ii':'analysis', 'core-practicals-16':'uncert moles energetics'},
    ocr:{'atoms-ions-and-compounds':'atoms', 'amount-of-substance':'moles', 'acids-and-redox':'moles', 'group-2-and-the-halogens':'moles', 'qualitative-analysis':'moles', 'enthalpy-changes':'energetics', 'reaction-rates-and-equilibrium':'kinetics equilibrium', 'rates-orders-and-rate-equations':'rates', 'equilibrium-constants-kc-and-kp':'equilibrium', 'acids-bases-and-ph':'acids', 'buffers-and-neutralisation':'acids', 'lattice-enthalpy':'thermo', 'enthalpy-and-entropy':'thermo', 'redox-and-electrode-potentials':'cells moles', alkanes:'moles', alcohols:'moles', haloalkanes:'moles', 'organic-synthesis':'moles', 'aromatic-compounds':'moles', 'carboxylic-acids-and-esters':'moles', 'chromatography-and-nmr-spectroscopy':'analysis', 'practical-skills-pag':'uncert moles energetics'}},
  bi:{
    aqa:{'biological-molecules':'rate', 'cell-structure':'cells rate', 'transport-across-cell-membranes':'exchange rate', 'gas-exchange':'exchange', 'digestion-and-absorption':'exchange rate', 'mass-transport':'heart rate', 'genetic-diversity-and-adaptation':'genes stats', 'biodiversity-and-classification':'diversity stats', photosynthesis:'respiration rate', respiration:'respiration rate', 'energy-and-ecosystems':'energy', 'nervous-coordination-and-muscles':'nerves', homeostasis:'nerves rate', inheritance:'genes stats', 'populations-evolution-and-speciation':'genes stats', 'populations-in-ecosystems':'populations stats', 'gene-technologies':'genes', 'required-practicals-12':'cells rate bacteria stats'},
    'edexcel-a':{'lifestyle-health-and-risk':'heart rate', 'genes-and-health':'exchange rate genes', 'voice-of-the-genome':'cells genes', 'biodiversity-and-natural-resources':'diversity genes bacteria', 'on-the-wild-side':'energy respiration stats populations', 'immunity-infection-and-forensics':'genes bacteria', 'run-for-your-life':'heart exchange respiration', 'grey-matter':'nerves stats', 'core-practicals':'rate cells stats'},
    'edexcel-b':{'biological-molecules':'rate', 'cells-viruses-and-reproduction-of-living-things':'cells genes', 'classification-and-biodiversity':'diversity stats', 'exchange-and-transport':'exchange heart rate', 'energy-for-biological-processes':'respiration rate', 'microbiology-and-pathogens':'bacteria', 'modern-genetics':'genes', 'origins-of-genetic-variation':'genes stats', 'control-systems':'nerves', ecosystems:'energy populations stats', 'core-practicals-16':'rate bacteria stats'},
    ocr:{'cell-structure':'cells rate', 'biological-molecules':'respiration rate', enzymes:'rate', 'biological-membranes':'rate', 'cell-division-diversity-and-organisation':'cells genes', 'exchange-surfaces':'exchange', 'transport-in-animals':'heart', 'transport-in-plants':'rate', 'communication-and-homeostasis':'rate', excretion:'nerves', 'neuronal-communication':'nerves', photosynthesis:'respiration rate', respiration:'respiration rate', biodiversity:'diversity populations', 'classification-and-evolution':'stats', 'patterns-of-inheritance':'genes stats', 'manipulating-genomes':'genes', 'cloning-and-biotechnology':'bacteria', ecosystems:'energy', 'populations-and-sustainability':'populations', 'practical-skills-pag':'rate bacteria stats'}},
};
const LETTER = {edexcel:'e', aqa:'a', ocr:'o', 'edexcel-a':'x', 'edexcel-b':'y'};
/* whose exam booklets are marked. Elsewhere there's a line telling you to check */
const MARKED = {ma:['edexcel', 'aqa', 'ocr'], ph:['aqa'], ch:['aqa']};
const board = k => S.prefs.course?.[k] || '', map = k => MAP[k]?.[board(k)] || {}, marked = k => !!MARKED[k]?.includes(board(k));
const has = k => KEYS.includes(k) && !!LETTER[board(k)] && (k === 'ma' || !!MAP[k]);
/* is there a sheet for this subject, or this topic? Known without loading anything */
export const hasFormulae = k => has(k);
export function topicFormulae(id) { const r = topicRef(id); return !!r && !r.own && has(r.k) && (r.k === 'ma' || r.k === 'ph' || !!map(r.k)[id.slice(3)]); }
/* the link that opens it, for a topic (its id). For a subject (its key), in a mini mock, it's only what the exam gives you:
   Chemistry's data sheet has no formulae on it, and only the boards marked here are certain */
export const formulaeLink = (id, only) => (only ? marked(id) && has(id) && id !== 'ch' : topicFormulae(id)) ? `<button type="button" class="lk" data-fml="${esc(id)}"${only ? ' data-only' : ''}>Formulae</button>` : '';

let F = null, loading = null;
export const formulaeReady = () => !!F;
export const loadFormulae = () => loading ||= import('../data/formulae.js').then(m => { F = m.default; }).catch(() => { loading = null; });

/* a subject's groups on your board, in order: [{id, t: its name, p: the part of the course it's in (Maths), x, w, r: its rows}] */
function groups(k) {
  const l = LETTER[board(k)], rows = g => g.r.filter(r => !r[4]?.b || r[4].b.includes(l)), G = F[k];
  if (k === 'ma') return topicGroups(k).flatMap(p => p.own ? [] : p.ids.map(id => ({id:id.slice(3), topic:id, p:p.p, t:topicRef(id).t, g:G[id.slice(3)]}))).filter(x => x.g).map(({g, ...x}) => ({...x, w:g.w, r:rows(g)}));
  const on = new Set(Object.values(map(k)).join(' ').split(' ')), opt = HOME[k] ? S.prefs.choice?.[k + '-Option topic'] : '';
  return Object.entries(G).filter(([id, g]) => (on.has(id) || g.x) && (!g.o || g.o === opt)).map(([id, g]) => ({id, t:g.t, w:g.w, x:g.x, r:rows(g)})).filter(g => g.r.length);
}
const given = (k, r) => marked(k) && (r[2] || '').includes(LETTER[board(k)]);

/* ---------- finding one ---------- */
const GREEK = {θ:'theta', λ:'lambda', μ:'mu', ω:'omega', π:'pi', σ:'sigma', ρ:'rho', φ:'phi', ε:'epsilon', Δ:'delta', δ:'delta', α:'alpha', β:'beta', Σ:'sum', Φ:'flux', Ω:'ohm', χ:'chi', η:'eta', Ψ:'psi'};
const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[α-ωΑ-Ω]/g, c => ` ${GREEK[c] || c} `).replace(/[−–]/g, '-').replace(/[⁄÷]/g, '/').replace(/[_^]/g, '').replace(/[’‘]/g, '\'').toLowerCase();
const words = q => plain(q).split(/\s+/).filter(Boolean);
/* the rows that match, group by group. A word that's in the group's own name finds all of it, with any that match by themselves first */
function search(k, q, just = () => true) {
  const W = words(q); if (!W.length) return [];
  const own = r => plain(`${r[0]} ${r[1]} ${r[3] || ''}`) + ' ' + plain(r[0]).replace(/\s/g, '') + ' ' + plain(r[1]).replace(/\s/g, ''), is = t => W.every(w => t.includes(w));
  return groups(k).map(g => { const G = plain(`${g.t} ${g.w || ''}`), L = g.r.filter(just); return {...g, r:is(G) ? [...L.filter(r => is(own(r))), ...L.filter(r => !is(own(r)))] : L.filter(r => is(G + ' ' + own(r)))}; }).filter(g => g.r.length);
}
/* for the search at the top of the app: a whole subject, then formulae by name, then groups of them: [{k, n: how many, id and t: the group, r: the one formula}] */
export function findFormulae(is) {
  if (!F) return []; const A = [], R = [], G = [];
  for (const k of KEYS.filter(has)) if (is(plain(SUBJ[k].name + ' formulae'))) A.push({k, n:groups(k).reduce((n, g) => n + g.r.length, 0)}); else for (const g of groups(k)) {
    const o = {k, id:g.id, t:g.t, n:g.r.length}, L = g.r.filter(r => is(plain(r[0]) + ' ' + plain(SUBJ[k].name)));
    if (L.length) R.push(...L.map(r => ({...o, r}))); else if (is(plain(`${g.t} ${g.w || ''} ${SUBJ[k].name} formulae`))) G.push(o);
  }
  return [...A, ...R, ...G];
}
/* a formula as it goes on a page */
export const formula = (k, r) => put(r[1], r, k);

/* ---------- the pop-up ---------- */
/* k: the subject · top: the groups at the top · only: just the ones you're given (a mini mock) · all: opened on its own, so it can change subject */
let dlg = null, k = '', top = [], only = false, all = false;
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', touch = matchMedia('(pointer: coarse)');
const mine = r => !only || given(k, r);
const put = (s, r, j = k) => show(s, j === 'bi' ? 'ch' : j, r[4]?.v);      // biology's are set like chemistry's, with upright letters
const row = r => `<li><span class="fm-n">${put(r[0], r)}</span><span class="fm-m">${put(r[1], r)}</span>${!only && given(k, r) ? '<em>Given</em>' : ''}${r[3] ? `<span class="fm-w">${put(r[3], r)}</span>` : ''}</li>`;
const list = L => `<ul class="fm-l">${L.map(row).join('')}</ul>`;
/* one deck of formulae for each subject. The cards to make are the ones you aren't given: of the groups at the top, or of every topic you've got to */
const deckName = () => `${SUBJ[k].name} formulae`, theDeck = () => S.decks.find(d => d.k === k && d.f);
const toLearn = part => groups(k).filter(g => part ? top.includes(g.id) : !g.x && !(g.topic && notYet(g.topic))).flatMap(g => g.r.filter(r => !given(k, r)));
const toMake = part => { const d = theDeck(), have = new Set(d ? S.my.filter(c => c.topic === d.id).map(c => norm(c.q)) : []); return toLearn(part).filter(r => !have.has(norm(r[0]))); };
const note = () => only ? 'These are the ones you’d be given. You have to know the rest.'
  : k === 'bi' ? 'Some questions give you the formula. Learn these, so you’re not relying on it.'
  : k === 'ch' && marked(k) ? 'Your data sheet has no formulae on it, so learn these. <em>Given</em> means it’s in the question when you need it.'
  : marked(k) ? '<em>Given</em> means it’s in your exam booklet. Learn the rest.' : 'Check your exam booklet to see which of these you’re given, and learn the rest.';
/* under the groups at the top ('top') and at the end of the sheet ('all') */
function cardsLine(part, made) {
  const d = theDeck(), L = only ? [] : toMake(part === 'top'), n = L.length, some = groups(k).some(g => (part !== 'top' || top.includes(g.id)) && g.r.some(r => given(k, r)));
  if (only || !n && !d) return '';
  return `<p class="fm-c${part === 'top' ? ' up' : ''}" data-part="${part}">${made ? `${made === 1 ? '1 card' : made + ' cards'} made. ` : ''}${n ? `<button type="button" class="lk" data-make>Make flashcards of ${some || part === 'all' ? `the ${d ? 'other ' : ''}${n} to learn` : n > 1 ? `these ${n}` : 'this'}</button>` : `<button type="button" class="lk" data-deck="${esc(d.id)}">Open your ${esc(d.n)} deck</button>`}</p>`;
}
function body(q = '') {
  const G = groups(k).map(g => ({...g, r:g.r.filter(mine)})).filter(g => g.r.length);
  if (words(q).length) { const L = search(k, q, mine); return L.length ? L.map(g => `<section><h3>${esc(g.t)}</h3>${list(g.r)}</section>`).join('') : `<p class="empty">Nothing matches “${esc(q.trim())}”.</p>`; }
  const up = top.map(id => G.find(g => g.id === id)).filter(Boolean), rest = G.filter(g => !up.includes(g)); let part = '';
  return `<p class="fm-note">${note()}</p>${up.map(g => `<section><h3>${esc(g.t)}</h3>${list(g.r)}</section>`).join('')}${up.length ? cardsLine('top') : ''}
    ${rest.map((g, i) => `${g.p ? g.p !== part ? `<h3 class="fm-p">${esc(part = g.p)}</h3>` : '' : up.length && !i ? '<h3 class="fm-p">Other formulae</h3>' : ''}<details><summary><span>${esc(g.t)}</span><em>${g.r.length}</em></summary>${list(g.r)}</details>`).join('')}${cardsLine('all')}`;
}
function draw() {
  const L = all ? KEYS.filter(has) : [];
  dlg.innerHTML = `<div class="sh-top"><div class="sh-head"><h2 id="fmTitle" tabindex="-1">${only ? 'Your exam booklet' : `${esc(SUBJ[k].name)} formulae`}</h2><button type="button" class="hicon" data-x aria-label="Close">${X}</button></div>
      ${L.length > 1 ? `<div class="seg" role="group" aria-label="Subject">${L.map(x => `<button type="button" data-fk="${x}" aria-pressed="${x === k}">${esc(SUBJ[x].name)}</button>`).join('')}</div>` : ''}
      <input type="search" id="fmFind" placeholder="Find a formula" aria-label="Find a formula" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div>
    <div id="fmList">${body()}</div>`;
}
/* o: {id: a topic, or k: a subject and maybe g: a group · only} */
export async function openFormulae(o = {}) {
  const r = o.id && topicRef(o.id), s = r ? r.k : o.k || KEYS.find(has); if (!has(s) || dlg.open) return;
  await loadFormulae(); if (!F) { notice('The formulae didn’t load. Check your internet and try again.'); return; } if (dlg.open) return;
  k = s; only = !!o.only; all = !r && !only; top = o.g ? [o.g] : r ? k === 'ma' ? [o.id.slice(3)] : (map(k)[o.id.slice(3)] || '').split(' ') : [];
  dlg.style.setProperty('--c', `var(--${k})`); draw(); popUp(dlg); dlg.scrollTop = 0; sfx('sheet');
  (touch.matches ? $('fmTitle') : $('fmFind')).focus({preventScroll:true});
}
export function initFormulae() {
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-fml]'); if (b) openFormulae(b.dataset.only != null || SUBJ[b.dataset.fml] ? {k:b.dataset.fml, only:b.dataset.only != null} : {id:b.dataset.fml}); });
  document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-fml]')) e.preventDefault(); });   // the cursor stays in your answer, so it's still there when the sheet closes
  dlg = document.createElement('dialog'); dlg.className = 'sheet fm'; dlg.setAttribute('aria-labelledby', 'fmTitle'); document.body.append(dlg);
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (e.target === dlg || b?.dataset.x != null) popDown(dlg); if (!b) return;
    if (b.dataset.fk) { k = b.dataset.fk; top = []; dlg.style.setProperty('--c', `var(--${k})`); draw(); dlg.scrollTop = 0; dlg.querySelector(`[data-fk="${k}"]`).focus({preventScroll:true}); }
    else if (b.dataset.make != null) {
      const part = b.parentElement.dataset.part, L = toMake(part === 'top'), n = addCards(theDeck()?.id || newDeck({n:deckName(), k, f:true}), L.map(r => ({q:r[0], a:r[1] + (r[3] ? '\n' + r[3] : '')}))).length;
      refresh(); for (const p of dlg.querySelectorAll('.fm-c')) p.outerHTML = cardsLine(p.dataset.part, p.dataset.part === part && n);
      dlg.querySelector(`[data-part=${part}] button`).focus({preventScroll:true}); sfx('goal');
    }
    else if (b.dataset.deck) { popDown(dlg); openCards(b.dataset.deck); }
  });
  dlg.addEventListener('input', e => { if (e.target.id === 'fmFind') { $('fmList').innerHTML = body(e.target.value); dlg.scrollTop = 0; } });
}
