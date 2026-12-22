/* Loads the course you chose (subjects, boards, flashcards) and redraws everything. */
import { setCourse, topicRef, yearNow } from './course.js';
import { LEGACY } from './boards.js';
import { S, putMany, putConf, putPrefs, adoptLegacy, refresh } from './store.js';
import { newDeck } from './decks.js';
import { topicOf } from './questions.js';
import { resetSubjects } from './views/subjects.js';
import { openReady } from './views/flashcards.js';
import { notice } from './xp.js';

export async function applyCourse() {
  adoptLegacy(LEGACY);
  await setCourse(S.prefs.course || {});
  if (S.prefs.course?.ma && S.prefs.split !== 'ma') splitMaths();
  resetSubjects();
  refresh();
}

/* Maths used to have 21 big topics, and now it has 48, split into two years. The ones it started with kept their ids, so
   the first time (S.prefs.split) what you'd saved about each is copied to the topics that came out of it: how you'd rated
   it, or that you hadn't learned it yet. Year 2 topics only get it if you're in Year 2. */
const CAME_FROM = {
  'algebra-and-functions':['indices-and-surds', 'equations-and-inequalities', 'graphs-and-transformations', 'polynomials-and-factor-theorem', 'partial-fractions', 'functions-and-modulus'],
  'coordinate-geometry':['circles', 'parametric-equations'], 'sequences-and-series':['binomial-expansion', 'binomial-expansion-any-power'],
  'trigonometry':['sine-and-cosine-rules', 'radians', 'sec-cosec-and-cot', 'compound-and-double-angles'], 'proof':['proof-by-contradiction'],
  'differentiation':['further-differentiation'], 'integration':['further-integration', 'differential-equations'], 'vectors':['vectors-in-3d'],
  'data-presentation-and-interpretation':['charts-and-outliers', 'correlation-and-regression'], 'probability':['conditional-probability'],
  'statistical-distributions':['normal-distribution'], 'hypothesis-testing':['further-hypothesis-testing'],
  'kinematics':['variable-acceleration', 'projectiles', 'motion-with-vectors'], 'forces-and-newton-s-laws':['friction-and-slopes'], 'moments':['equilibrium-and-ladders']
};
const GONE = 'ma-paper-2-mixed-pure-practice';   // not a topic any more: its cards are in the topics they belong to
function splitMaths() {
  const conf = {...S.conf}, later = {...S.prefs.later}, docs = [], early = id => topicRef(id)?.y === 2 && yearNow() === 1;
  for (const [was, now] of Object.entries(CAME_FROM)) for (const id of now.map(x => 'ma-' + x)) {
    if (early(id) || conf[id]) continue;
    if (conf['ma-' + was]) conf[id] = conf['ma-' + was]; else if (later['ma-' + was]) later[id] = later['ma-' + was];
  }
  /* cards and questions of your own that you'd added to the mixed topic go in a deck of yours */
  const cs = S.my.filter(c => c.topic === GONE), qs = S.myq.filter(q => q.topic === GONE);
  if (cs.length || qs.length) {
    const id = newDeck({n:'Mixed pure practice', k:'ma'}); if (conf[GONE]) conf[id] = conf[GONE];
    S.my = S.my.map(c => c.topic === GONE ? {...c, topic:id} : c); S.myq = S.myq.map(q => q.topic === GONE ? {...q, topic:id} : q);
    docs.push(...S.my.filter(c => c.topic === id).map(c => ['c-' + c.id, c]), ...S.myq.filter(q => q.topic === id).map(q => ['q-' + q.id, q]));
  }
  delete conf[GONE]; delete later[GONE];
  /* the exam questions you've answered, on their own or in a mini mock, are listed under their new topics */
  const at = (q, t) => { const n = q && topicOf(q); return n && topicRef(n) ? n : t; };
  S.exq = S.exq.map(a => { const t = a.k === 'ma' ? at(a.q, a.topic) : a.topic; if (t === a.topic) return a; const n = {...a, topic:t}; docs.push(['x-' + n.id, n]); return n; });
  S.qz = S.qz.map(z => { if (z.g !== 'mock' || z.k !== 'ma' || !z.q?.some(([q, t]) => at(q, t) !== t)) return z; const n = {...z, q:z.q.map(([q, t, ...r]) => [q, at(q, t), ...r])}; docs.push(['z-' + n.id, n]); return n; });
  const p = S.prefs.plan; if (p?.days?.some(x => x.b?.some(b => b.t === GONE))) S.prefs.plan = {...p, days:p.days.map(x => x.b ? {...x, b:x.b.filter(b => b.t !== GONE)} : x)};
  const had = Object.keys(S.conf).some(id => id.startsWith('ma-')) || Object.keys(S.srs).some(id => id.startsWith('p:ma-')) || docs.length;
  if (JSON.stringify(conf) !== JSON.stringify(S.conf)) { S.conf = conf; putConf(); }
  if (Object.keys(later).length) S.prefs.later = later;
  S.prefs.split = 'ma'; if (docs.length) putMany(docs); putPrefs();
  if (had) setTimeout(() => notice('Maths is now split into Year 1 and Year 2, with a deck for each topic.', () => openReady('ma'), 'See it'), 1500);
}
