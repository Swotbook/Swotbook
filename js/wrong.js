/* Believable wrong answers for multiple-choice questions: quizzes, the weak-spot check and Learn.
   Every built-in fact card has three of its own, made from the slips students really make. They live in
   js/data/wrong-<subject>.js, in the same order as the cards, and load the first time a round needs them.
   Practice questions carry theirs with them (w). For your own cards, or if a file can't load, the quiz
   uses other cards' answers instead. */
const FILES = {ph:() => import('./data/wrong-physics.js'), ge:() => import('./data/wrong-geography.js'), ch:() => import('./data/wrong-chemistry.js'),
  bi:() => import('./data/wrong-biology.js'), ps:() => import('./data/wrong-psychology.js')};
const W = {}, waiting = {};
/* gets the files for these subjects, however long that takes */
export const allWrong = ks => Promise.all(ks.filter(k => FILES[k] && !W[k]).map(k => waiting[k] ||= FILES[k]().then(m => { W[k] = m.default; }).catch(() => { delete waiting[k]; })));
/* the same, but it never waits longer than a second and a half: a round can start without them */
export const loadWrong = ks => ks.some(k => FILES[k] && !W[k]) ? Promise.race([allWrong(ks), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
/* a card's three wrong answers, or null. Its id says where they are: 'b:<topic>:<n>', or 'b:<topic>:<option>:<n>' */
export function wrongFor(c) {
  if (c.w) return c.w;
  const m = /^b:([^:]+)(:[^:]+)?:(\d+)$/.exec(c.id);
  return m && W[m[1].slice(0, 2)]?.[m[1] + (m[2] || '')]?.[+m[3]] || null;
}
