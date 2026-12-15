/* Course structure: subjects, papers, topics and exam papers. */
import { slug } from './util.js';
import maths from './data/cards-maths.js';
import physics from './data/cards-physics.js';
import geography from './data/cards-geography.js';
import specs from './data/specs.js';

export const SUBJ = {
  ma:{name:'Maths', board:'Edexcel 9MA0', papers:[
    {p:'Paper 1 · Pure 1', d:'2h · 100 marks', t:['Proof','Algebra and functions','Coordinate geometry','Sequences and series','Trigonometry','Exponentials and logarithms','Differentiation','Integration','Numerical methods','Vectors']},
    {p:'Paper 2 · Pure 2', d:'2h · 100 marks', t:['Paper 2 mixed pure practice']},
    {p:'Paper 3 · Statistics', d:'half of 2h · 50 marks', t:['Statistical sampling','Data presentation and interpretation','Probability','Statistical distributions','Hypothesis testing']},
    {p:'Paper 3 · Mechanics', d:'half of 2h · 50 marks', t:['Quantities and units','Kinematics','Forces and Newton’s laws','Moments']}]},
  ph:{name:'Physics', board:'AQA 7408', papers:[
    {p:'Paper 1', d:'2h · 85 marks · sections 1–5, 6.1', t:['Measurements and their errors','Particles and radiation','Waves','Mechanics and materials','Electricity','Periodic motion (6.1)']},
    {p:'Paper 2', d:'2h · 85 marks · sections 6.2–8', t:['Thermal physics (6.2)','Gravitational fields','Electric fields','Capacitors','Magnetic fields','Nuclear physics']},
    {p:'Paper 3', d:'2h · 80 marks · practicals + option', t:['Required practicals (12)','Data analysis and uncertainties','Option topic']}]},
  ge:{name:'Geography', board:'Edexcel 9GE0', papers:[
    {p:'Paper 1', d:'2h 15m · 105 marks · 30%', t:['Tectonic processes and hazards','Landscape systems','The water cycle and water insecurity','The carbon cycle and energy security']},
    {p:'Paper 2', d:'2h 15m · 105 marks · 30%', t:['Globalisation','Shaping places','Superpowers','Global development and connections']},
    {p:'Paper 3', d:'2h 15m · 70 marks · 20%', t:['Synoptic investigation skills']},
    {p:'Coursework (NEA)', d:'3,000–4,000 words · 20%', t:['NEA: question and plan','NEA: fieldwork and data','NEA: write-up']}]}
};
export const KEYS = Object.keys(SUBJ);
for (const k of KEYS) for (const p of SUBJ[k].papers) p.ids = p.t.map(t => k + '-' + slug(t));
export const ALL_TOPICS = KEYS.flatMap(k => SUBJ[k].papers.flatMap(p => p.ids));

export const EXAMS = [
  {id:'ma-1', k:'ma', p:'Paper 1: Pure Mathematics 1', len:'2h'},
  {id:'ma-2', k:'ma', p:'Paper 2: Pure Mathematics 2', len:'2h'},
  {id:'ma-3', k:'ma', p:'Paper 3: Statistics and Mechanics', len:'2h'},
  {id:'ph-1', k:'ph', p:'Paper 1', len:'2h'},
  {id:'ph-2', k:'ph', p:'Paper 2', len:'2h'},
  {id:'ph-3', k:'ph', p:'Paper 3 (3A and 3B)', len:'2h'},
  {id:'ge-1', k:'ge', p:'Paper 1', len:'2h 15m'},
  {id:'ge-2', k:'ge', p:'Paper 2', len:'2h 15m'},
  {id:'ge-3', k:'ge', p:'Paper 3: Synoptic', len:'2h 15m'}];

export const LEARN = {...maths, ...physics, ...geography};
export const SPECS = specs;
export const PMT = {ma:'https://www.physicsandmathstutor.com/maths-revision/a-level-edexcel/', ph:'https://www.physicsandmathstutor.com/physics-revision/a-level-aqa/', ge:'https://www.physicsandmathstutor.com/geography-revision/a-level-edexcel/'};
export const PAST = {ma:'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html', ph:'https://www.aqa.org.uk/find-past-papers-and-mark-schemes', ge:'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html'};
export const CONF = [['Not started',''],['Red','r1'],['Amber','r2'],['Green','r3']];

export function topicRef(id) {
  for (const k of KEYS) for (const p of SUBJ[k].papers) { const i = p.ids.indexOf(id); if (i >= 0) return {k, t:p.t[i], paper:p.p, pd:p.d}; }
  return null;
}
