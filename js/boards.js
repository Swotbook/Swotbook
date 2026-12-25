/* Every subject and exam board a student can pick.
   Topic lists follow each board's specification. A topic is a name, or [name, id] where id points at a
   built-in flashcard deck written for another board that covers the same content (A level Maths content
   is the same on every board; most Physics content is shared too). Where topics are split differently,
   the deck files' `alias` lends cards to other boards' topics instead.
   Boards marked home:true are the ones the built-in decks were written for, so their "what the spec covers"
   text is shown. Paper details: check them against your board's specification.
   exams is each written paper: [name, how long it is, its marks, and, if its length has changed, [the first summer of the new
   length, the old one]]. from is the first summer this A level was examined, so the oldest past papers there are.
   just is for the topics in a group that aren't on the same papers as the rest of it: {topic: [the papers it's on]}. */

const PMT = 'https://www.physicsandmathstutor.com/';
const PAST = {
  aqa:'https://www.aqa.org.uk/find-past-papers-and-mark-schemes',
  edexcel:'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html',
  ocr:'https://www.ocr.org.uk/qualifications/past-paper-finder/'
};
const PEARSON = 'https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/';
const AQA = 'https://www.aqa.org.uk/subjects/';
const OCR = 'https://www.ocr.org.uk/qualifications/as-and-a-level/';

/* A level Maths. Every board teaches the same content, so they share one list of topics, split into the two years: Year 1
   is what's in the AS level, Year 2 is the rest. Some topics keep an id from when there were fewer, bigger ones, so
   what's saved about them still fits. js/data/cards-maths.js says which cards each topic has. */
const MATHS = [
  [1, 'Pure', ['Proof', 'Indices and surds', ['Quadratics', 'ma-algebra-and-functions'], 'Equations and inequalities', 'Graphs and transformations', ['Straight lines', 'ma-coordinate-geometry'], 'Circles', 'Polynomials and factor theorem', 'Binomial expansion', 'Sine and cosine rules', ['Trig identities and equations', 'ma-trigonometry'], 'Vectors', 'Differentiation', 'Integration', 'Exponentials and logarithms']],
  [1, 'Statistics', [['Sampling', 'ma-statistical-sampling'], ['Averages and spread', 'ma-data-presentation-and-interpretation'], 'Charts and outliers', 'Correlation and regression', 'Probability', ['Binomial distribution', 'ma-statistical-distributions'], 'Hypothesis testing']],
  [1, 'Mechanics', [['Modelling and units', 'ma-quantities-and-units'], ['Constant acceleration', 'ma-kinematics'], ['Forces and motion', 'ma-forces-and-newton-s-laws'], 'Variable acceleration']],
  [2, 'Pure', ['Proof by contradiction', 'Partial fractions', 'Functions and modulus', 'Sequences and series', 'Binomial expansion, any power', 'Radians', 'Sec, cosec and cot', 'Compound and double angles', 'Parametric equations', 'Further differentiation', 'Further integration', 'Differential equations', 'Numerical methods', 'Vectors in 3D']],
  [2, 'Statistics', ['Conditional probability', 'Normal distribution', 'Further hypothesis testing']],
  [2, 'Mechanics', ['Moments', 'Friction and slopes', 'Projectiles', 'Equilibrium and ladders', 'Motion with vectors']]];
/* [1, 2] as you'd say it */
export const papersIn = L => L.length > 2 ? 'All three papers' : L.length > 1 ? `Papers ${L.join(' and ')}` : `Paper ${L[0]}`;
/* on = the exam papers each part comes up on. A group has its year (y) and its part (s) as well as a name */
const maths = (on, just) => MATHS.map(([y, s, t]) => ({p:`Year ${y} · ${s}`, d:papersIn(on[s]), y, s, on:on[s], just, t}));
const NEA = ['NEA: question and plan', 'NEA: fieldwork and data', 'NEA: write-up'];
const NEA_D = 'Independent investigation · 3,000–4,000 words · 20%';

export const CATALOGUE = {
  ma:{name:'Maths', from:2018, boards:{
    edexcel:{label:'Edexcel', code:'9MA0', home:true, legacy:true,
      spec:PEARSON + 'mathematics-2017.html', past:PAST.edexcel, pmt:PMT + 'maths-revision/a-level-edexcel/',
      sum:'Three 2-hour papers, each 100 marks and one third of the A level. Papers 1 and 2 are pure maths; Paper 3 is statistics (Section A) and mechanics (Section B). A calculator is allowed in all papers.',
      groups:maths({Pure:[1, 2], Statistics:[3], Mechanics:[3]}),
      exams:[['Paper 1: Pure Mathematics 1', '2h', 100], ['Paper 2: Pure Mathematics 2', '2h', 100], ['Paper 3: Statistics and Mechanics', '2h', 100]]},
    aqa:{label:'AQA', code:'7357',
      spec:AQA + 'mathematics/a-level/mathematics-7357', past:PAST.aqa, pmt:PMT + 'maths-revision/',
      sum:'Three 2-hour papers, each 100 marks and one third of the A level. Any pure content except vectors can come up on any paper. Paper 2 adds vectors and mechanics, and Paper 3 adds statistics.',
      groups:maths({Pure:[1, 2, 3], Mechanics:[2], Statistics:[3]}, {Vectors:[2], 'Vectors in 3D':[2]}),
      exams:[['Paper 1: Pure', '2h', 100], ['Paper 2: Pure and Mechanics', '2h', 100], ['Paper 3: Pure and Statistics', '2h', 100]]},
    ocr:{label:'OCR A', code:'H240',
      spec:OCR + 'mathematics-a-h230-h240-from-2017/', past:PAST.ocr, pmt:PMT + 'maths-revision/',
      sum:'Three 2-hour papers, each 100 marks. Paper 1 is pure maths; Paper 2 is pure and statistics; Paper 3 is pure and mechanics.',
      groups:maths({Pure:[1, 2, 3], Statistics:[2], Mechanics:[3]}),
      exams:[['Paper 1: Pure Mathematics', '2h', 100], ['Paper 2: Pure Mathematics and Statistics', '2h', 100], ['Paper 3: Pure Mathematics and Mechanics', '2h', 100]]}
  }},

  ph:{name:'Physics', from:2017, boards:{
    aqa:{label:'AQA', code:'7408', home:true, legacy:true,
      spec:AQA + 'physics/a-level/physics-7408', past:PAST.aqa, pmt:PMT + 'physics-revision/a-level-aqa/',
      sum:'Three 2-hour papers. Paper 1 (85 marks, 34%): sections 1–5 and 6.1. Paper 2 (85 marks, 34%): sections 6.2–8, with assumed knowledge from 1–6.1. Paper 3 (80 marks, 32%): practical skills and data analysis plus your option. The practical endorsement is reported separately.',
      groups:[
        {p:'Paper 1', d:'2h · 85 marks · sections 1–5, 6.1', t:['Measurements and their errors', 'Particles and radiation', 'Waves', 'Mechanics and materials', 'Electricity', 'Periodic motion (6.1)']},
        {p:'Paper 2', d:'2h · 85 marks · sections 6.2–8', t:['Thermal physics (6.2)', 'Gravitational fields', 'Electric fields', 'Capacitors', 'Magnetic fields', 'Nuclear physics']},
        {p:'Paper 3', d:'2h · 80 marks · practicals + option', t:['Required practicals (12)', 'Data analysis and uncertainties', 'Option topic']}],
      exams:[['Paper 1', '2h', 85], ['Paper 2', '2h', 85], ['Paper 3 (3A and 3B)', '2h', 80]]},
    edexcel:{label:'Edexcel', code:'9PH0',
      spec:PEARSON + 'physics-2015.html', past:PAST.edexcel, pmt:PMT + 'physics-revision/a-level-edexcel/',
      groups:[
        {p:'Paper 1 · Advanced Physics I', d:'1h 45m · 90 marks', t:[['Mechanics', 'ph-mechanics-and-materials'], ['Electric circuits', 'ph-electricity'], 'Further mechanics', ['Electric and magnetic fields', 'ph-electric-fields'], ['Nuclear and particle physics', 'ph-particles-and-radiation']]},
        {p:'Paper 2 · Advanced Physics II', d:'1h 45m · 90 marks', t:['Materials', ['Waves and the particle nature of light', 'ph-waves'], ['Thermodynamics', 'ph-thermal-physics-6-2'], 'Space', ['Nuclear radiation', 'ph-nuclear-physics'], ['Gravitational fields', 'ph-gravitational-fields'], ['Oscillations', 'ph-periodic-motion-6-1']]},
        {p:'Paper 3 · General and practical principles', d:'2h 30m · 120 marks · all topics', t:[['Working as a physicist', 'ph-measurements-and-their-errors'], 'Core practicals', ['Data analysis and uncertainties', 'ph-data-analysis-and-uncertainties']]}],
      exams:[['Paper 1: Advanced Physics I', '1h 45m', 90], ['Paper 2: Advanced Physics II', '1h 45m', 90], ['Paper 3: General and Practical Principles in Physics', '2h 30m', 120]]},
    ocr:{label:'OCR A', code:'H556',
      spec:OCR + 'physics-a-h156-h556-from-2015/', past:PAST.ocr, pmt:PMT + 'physics-revision/a-level-ocr-a/',
      groups:[
        {p:'Paper 1 · Modelling physics', d:'2h 15m · 100 marks · modules 1, 2, 3 and 5', t:[['Foundations of physics', 'ph-measurements-and-their-errors'], ['Motion, forces, work and energy', 'ph-mechanics-and-materials'], 'Materials', 'Newton’s laws and momentum', ['Thermal physics', 'ph-thermal-physics-6-2'], ['Circular motion and oscillations', 'ph-periodic-motion-6-1'], ['Gravitational fields', 'ph-gravitational-fields'], 'Astrophysics and cosmology']},
        {p:'Paper 2 · Exploring physics', d:'2h 15m · 100 marks · modules 1, 2, 4 and 6', t:[['Charge, current and circuits', 'ph-electricity'], ['Waves', 'ph-waves'], ['Quantum physics', 'ph-particles-and-radiation'], ['Capacitors', 'ph-capacitors'], ['Electric fields', 'ph-electric-fields'], ['Electromagnetism', 'ph-magnetic-fields'], ['Nuclear and particle physics', 'ph-nuclear-physics'], 'Medical imaging']},
        {p:'Paper 3 · Unified physics', d:'1h 30m · 70 marks · all modules', t:['Practical skills (PAG)', ['Data analysis and uncertainties', 'ph-data-analysis-and-uncertainties']]}],
      exams:[['Paper 1: Modelling Physics', '2h 15m', 100], ['Paper 2: Exploring Physics', '2h 15m', 100], ['Paper 3: Unified Physics', '1h 30m', 70]]}
  }},

  ch:{name:'Chemistry', from:2017, boards:{
    aqa:{label:'AQA', code:'7405', home:true,
      spec:AQA + 'chemistry/a-level/chemistry-7405', past:PAST.aqa, pmt:PMT + 'chemistry-revision/a-level-aqa/',
      groups:[
        {p:'Physical chemistry', d:'Papers 1 and 2', just:{'Atomic structure':[1], Kinetics:[2], 'Oxidation, reduction and redox equations':[1], Thermodynamics:[1], 'Rate equations':[2], 'Equilibrium constant Kp':[1], 'Electrode potentials and cells':[1], 'Acids and bases':[1]},
          t:['Atomic structure', 'Amount of substance', 'Bonding', 'Energetics', 'Kinetics', 'Chemical equilibria, Le Chatelier and Kc', 'Oxidation, reduction and redox equations', 'Thermodynamics', 'Rate equations', 'Equilibrium constant Kp', 'Electrode potentials and cells', 'Acids and bases']},
        {p:'Inorganic chemistry', d:'Paper 1', t:['Periodicity', 'Group 2, the alkaline earth metals', 'Group 7, the halogens', 'Period 3 elements and their oxides', 'Transition metals', 'Reactions of ions in aqueous solution']},
        {p:'Organic chemistry', d:'Paper 2', t:['Introduction to organic chemistry', 'Alkanes', 'Halogenoalkanes', 'Alkenes', 'Alcohols', 'Organic analysis', 'Optical isomerism', 'Aldehydes and ketones', 'Carboxylic acids and derivatives', 'Aromatic chemistry', 'Amines', 'Polymers', 'Amino acids, proteins and DNA', 'Organic synthesis', 'NMR spectroscopy', 'Chromatography']},
        {p:'Paper 3', d:'Practical skills and any topic', t:['Required practicals (12)']}],
      exams:[['Paper 1: Inorganic and Physical Chemistry', '2h', 105], ['Paper 2: Organic and Physical Chemistry', '2h', 105], ['Paper 3: Practical Skills and Synoptic', '2h', 90]]},
    edexcel:{label:'Edexcel', code:'9CH0',
      spec:PEARSON + 'chemistry-2015.html', past:PAST.edexcel, pmt:PMT + 'chemistry-revision/a-level-edexcel/',
      groups:[
        {p:'Physical chemistry', d:'Papers 1 and 2', just:{'Energetics I':[1], 'Kinetics I':[2], 'Equilibrium I':[1], 'Equilibrium II':[1], 'Acid-base equilibria':[1], 'Energetics II':[1], 'Redox II':[1], 'Kinetics II':[2]},
          t:['Formulae, equations and amounts of substance', 'Energetics I', 'Kinetics I', 'Equilibrium I', 'Equilibrium II', 'Acid-base equilibria', 'Energetics II', 'Redox II', 'Kinetics II']},
        {p:'Inorganic chemistry', d:'Paper 1', just:{'Bonding and structure':[1, 2], 'Redox I':[1, 2]}, t:['Atomic structure and the periodic table', 'Bonding and structure', 'Redox I', 'Inorganic chemistry and the periodic table', 'Transition metals']},
        {p:'Organic chemistry and analysis', d:'Paper 2', t:['Organic chemistry I', 'Modern analytical techniques I', 'Organic chemistry II', 'Organic chemistry III', 'Modern analytical techniques II']},
        {p:'Paper 3', d:'Practical skills and any topic', t:['Core practicals (16)']}],
      exams:[['Paper 1: Advanced Inorganic and Physical Chemistry', '1h 45m', 90], ['Paper 2: Advanced Organic and Physical Chemistry', '1h 45m', 90], ['Paper 3: General and Practical Principles in Chemistry', '2h 30m', 120]]},
    ocr:{label:'OCR A', code:'H432',
      spec:OCR + 'chemistry-a-h032-h432-from-2015/', past:PAST.ocr, pmt:PMT + 'chemistry-revision/a-level-ocr-a/',
      groups:[
        {p:'Module 2 · Foundations in chemistry', d:'Papers 1 and 2', t:['Atoms, ions and compounds', 'Amount of substance', 'Acids and redox', 'Electrons and bonding', 'Shapes of molecules and intermolecular forces']},
        {p:'Module 3 · Periodic table and energy', d:'Paper 1', t:['Periodicity', 'Group 2 and the halogens', 'Qualitative analysis', 'Enthalpy changes', 'Reaction rates and equilibrium']},
        {p:'Module 5 · Physical chemistry and transition elements', d:'Paper 1', t:['Rates, orders and rate equations', 'Equilibrium constants Kc and Kp', 'Acids, bases and pH', 'Buffers and neutralisation', 'Lattice enthalpy', 'Enthalpy and entropy', 'Redox and electrode potentials', 'Transition elements']},
        {p:'Module 4 · Core organic chemistry', d:'Paper 2', t:['Basic concepts of organic chemistry', 'Alkanes', 'Alkenes', 'Alcohols', 'Haloalkanes', 'Organic synthesis', 'Infrared spectroscopy and mass spectrometry']},
        {p:'Module 6 · Organic chemistry and analysis', d:'Paper 2', t:['Aromatic compounds', 'Carbonyl compounds', 'Carboxylic acids and esters', 'Amines, amino acids and polymers', 'Carbon–carbon bonds and multi-step synthesis', 'Chromatography and NMR spectroscopy']},
        {p:'Paper 3 · Unified chemistry', d:'All modules', t:['Practical skills (PAG)']}],
      exams:[['Paper 1: Periodic Table, Elements and Physical Chemistry', '2h 15m', 100], ['Paper 2: Synthesis and Analytical Techniques', '2h 15m', 100], ['Paper 3: Unified Chemistry', '1h 30m', 70]]}
  }},

  bi:{name:'Biology', from:2017, boards:{
    aqa:{label:'AQA', code:'7402', home:true,
      spec:AQA + 'biology/a-level/biology-7402', past:PAST.aqa, pmt:PMT + 'biology-revision/a-level-aqa/',
      groups:[
        {p:'Paper 1 · Topics 1–4', d:'2h', t:['Biological molecules', 'Cell structure', 'Transport across cell membranes', 'Cell recognition and the immune system', 'Gas exchange', 'Digestion and absorption', 'Mass transport', 'DNA, genes and protein synthesis', 'Genetic diversity and adaptation', 'Biodiversity and classification']},
        {p:'Paper 2 · Topics 5–8', d:'2h', t:['Photosynthesis', 'Respiration', 'Energy and ecosystems', 'Nutrient cycles', 'Stimuli and responses', 'Nervous coordination and muscles', 'Homeostasis', 'Inheritance', 'Populations, evolution and speciation', 'Populations in ecosystems', 'Mutations and gene expression', 'Gene technologies']},
        {p:'Paper 3 · All topics', d:'2h · includes an essay', t:['Required practicals (12)', 'Essay writing']}],
      exams:[['Paper 1', '2h', 91], ['Paper 2', '2h', 91], ['Paper 3', '2h', 78]]},
    'edexcel-a':{label:'Edexcel A (SNAB)', code:'9BN0',
      spec:PEARSON + 'biology-a-2015.html', past:PAST.edexcel, pmt:PMT + 'biology-revision/a-level-edexcel-a/',
      groups:[
        {p:'Topics 1–4', d:'Papers 1 and 2', t:['Lifestyle, health and risk', 'Genes and health', 'Voice of the genome', 'Biodiversity and natural resources']},
        {p:'Paper 1 · Topics 5–6', d:'The natural environment and species survival', t:['On the wild side', 'Immunity, infection and forensics']},
        {p:'Paper 2 · Topics 7–8', d:'Energy, exercise and co-ordination', t:['Run for your life', 'Grey matter']},
        {p:'Paper 3', d:'All topics, with a pre-release scientific article', t:['Core practicals', 'Scientific article']}],
      exams:[['Paper 1: The Natural Environment and Species Survival', '2h', 100], ['Paper 2: Energy, Exercise and Co-ordination', '2h', 100], ['Paper 3: General and Practical Applications in Biology', '2h', 100]]},
    'edexcel-b':{label:'Edexcel B', code:'9BI0',
      spec:PEARSON + 'biology-b-2015.html', past:PAST.edexcel, pmt:PMT + 'biology-revision/a-level-edexcel-b/',
      groups:[
        {p:'Topics 1–4', d:'Papers 1 and 2', t:['Biological molecules', 'Cells, viruses and reproduction of living things', 'Classification and biodiversity', 'Exchange and transport']},
        {p:'Paper 1 · Topics 5–7', d:'90 marks · 30%', t:['Energy for biological processes', 'Microbiology and pathogens', 'Modern genetics']},
        {p:'Paper 2 · Topics 8–10', d:'90 marks · 30%', t:['Origins of genetic variation', 'Control systems', 'Ecosystems']},
        {p:'Paper 3', d:'120 marks · 40% · all topics', t:['Core practicals (16)']}],
      exams:[['Paper 1: Advanced Biochemistry, Microbiology and Genetics', '1h 45m', 90], ['Paper 2: Advanced Physiology, Evolution and Ecology', '1h 45m', 90], ['Paper 3: General and Practical Principles in Biology', '2h 30m', 120]]},
    ocr:{label:'OCR A', code:'H420',
      spec:OCR + 'biology-a-h020-h420-from-2015/', past:PAST.ocr, pmt:PMT + 'biology-revision/a-level-ocr-a/',
      groups:[
        {p:'Module 2 · Foundations in biology', d:'Papers 1 and 2', t:['Cell structure', 'Biological molecules', 'Nucleotides and nucleic acids', 'Enzymes', 'Biological membranes', 'Cell division, diversity and organisation']},
        {p:'Module 3 · Exchange and transport', d:'Paper 1', t:['Exchange surfaces', 'Transport in animals', 'Transport in plants']},
        {p:'Module 5 · Communication, homeostasis and energy', d:'Paper 1', t:['Communication and homeostasis', 'Excretion', 'Neuronal communication', 'Hormonal communication', 'Plant and animal responses', 'Photosynthesis', 'Respiration']},
        {p:'Module 4 · Biodiversity, evolution and disease', d:'Paper 2', t:['Communicable diseases and the immune system', 'Biodiversity', 'Classification and evolution']},
        {p:'Module 6 · Genetics, evolution and ecosystems', d:'Paper 2', t:['Cellular control', 'Patterns of inheritance', 'Manipulating genomes', 'Cloning and biotechnology', 'Ecosystems', 'Populations and sustainability']},
        {p:'Paper 3 · Unified biology', d:'All modules', t:['Practical skills (PAG)']}],
      exams:[['Paper 1: Biological Processes', '2h 15m', 100], ['Paper 2: Biological Diversity', '2h 15m', 100], ['Paper 3: Unified Biology', '1h 30m', 70]]}
  }},

  ge:{name:'Geography', from:2018, boards:{
    edexcel:{label:'Edexcel', code:'9GE0', home:true, legacy:true,
      spec:PEARSON + 'geography-2016.html', past:PAST.edexcel, pmt:PMT + 'geography-revision/a-level-edexcel/',
      sum:'Paper 1 (2h 15m, 30%): physical topics. Paper 2 (2h 15m, 30%): human topics. Paper 3 (2h 15m, 20%): synoptic investigation from a resource booklet. NEA (20%): independent investigation of 3,000–4,000 words.',
      groups:[
        {p:'Paper 1', d:'2h 15m · 105 marks · 30%', t:['Tectonic processes and hazards', 'Landscape systems', 'The water cycle and water insecurity', 'The carbon cycle and energy security']},
        {p:'Paper 2', d:'2h 15m · 105 marks · 30%', t:['Globalisation', 'Shaping places', 'Superpowers', 'Global development and connections']},
        {p:'Paper 3', d:'2h 15m · 70 marks · 20%', t:['Synoptic investigation skills']},
        {p:'Coursework (NEA)', d:'3,000–4,000 words · 20%', t:NEA}],
      exams:[['Paper 1', '2h 15m', 105], ['Paper 2', '2h 15m', 105], ['Paper 3: Synoptic', '2h 15m', 70]]},
    aqa:{label:'AQA', code:'7037',
      spec:AQA + 'geography/a-level/geography-7037', past:PAST.aqa, pmt:PMT + 'geography-revision/a-level-aqa/',
      sum:'Paper 1, Physical geography (2h 30m, 120 marks, 40%). Paper 2, Human geography (2h 30m, 120 marks, 40%). NEA (20%): fieldwork investigation of 3,000–4,000 words.',
      groups:[
        {p:'Paper 1 · Physical geography', d:'2h 30m · 120 marks · 40%', t:['Water and carbon cycles', 'Your landscape option: coasts, glaciers or hot deserts', 'Hazards or ecosystems under stress']},
        {p:'Paper 2 · Human geography', d:'2h 30m · 120 marks · 40%', t:['Global systems and global governance', 'Changing places', 'Your option: urban, population or resource security']},
        {p:'Skills', d:'Both papers', t:['Geographical skills']},
        {p:'Coursework (NEA)', d:NEA_D, t:NEA}],
      exams:[['Paper 1: Physical Geography', '2h 30m', 120], ['Paper 2: Human Geography', '2h 30m', 120]]},
    ocr:{label:'OCR', code:'H481',
      spec:OCR + 'geography-h081-h481-from-2016/', past:PAST.ocr, pmt:PMT + 'geography-revision/a-level-ocr/',
      groups:[
        {p:'Paper 1 · Physical systems', d:'1h 30m · 22%', t:['Landscape systems: coastal, glaciated or dryland', 'Earth’s life support systems']},
        {p:'Paper 2 · Human interactions', d:'1h 30m · 22%', t:['Changing spaces; making places', 'Global connections: trade or migration', 'Global connections: human rights or power and borders']},
        {p:'Paper 3 · Geographical debates', d:'2h 30m · 36%', t:['First debate option', 'Second debate option']},
        {p:'Coursework (NEA)', d:NEA_D, t:NEA}],
      exams:[['Paper 1: Physical Systems', '1h 30m', 66], ['Paper 2: Human Interactions', '1h 30m', 66], ['Paper 3: Geographical Debates', '2h 30m', 108]]}
  }},

  ps:{name:'Psychology', from:2017, boards:{
    aqa:{label:'AQA', code:'7182', home:true,
      spec:AQA + 'psychology/a-level/psychology-7182', past:PAST.aqa, pmt:PMT + 'psychology-revision/a-level-aqa/',
      sum:'Three 2-hour papers, each 96 marks and one third of the A level. The specification was updated for teaching from September 2025: Paper 1 now includes clinical psychology.',
      groups:[
        {p:'Paper 1 · Introductory topics', d:'2h · 96 marks', t:['Social influence', 'Memory', 'Attachment', 'Clinical psychology']},
        {p:'Paper 2 · Psychology in context', d:'2h · 96 marks', t:['Approaches in psychology', 'Biopsychology', 'Research methods']},
        {p:'Paper 3 · Issues and options', d:'2h · 96 marks', t:['Issues and debates', 'Option 1: relationships, gender, or cognition and development', 'Option 2: schizophrenia, eating behaviour, or stress', 'Option 3: aggression, forensic psychology, or addiction']}],
      exams:[['Paper 1: Introductory Topics in Psychology', '2h', 96], ['Paper 2: Psychology in Context', '2h', 96], ['Paper 3: Issues and Options in Psychology', '2h', 96]]},
    edexcel:{label:'Edexcel', code:'9PS0',
      spec:PEARSON + 'psychology-2015.html', past:PAST.edexcel, pmt:PMT + 'psychology-revision/a-level-edexcel/',
      groups:[
        {p:'Paper 1 · Foundations in psychology', d:'2h 15m · 90 marks', t:['Social psychology', 'Cognitive psychology', 'Biological psychology', 'Learning theories']},
        {p:'Paper 2 · Applications of psychology', d:'2h 15m · 90 marks', t:['Clinical psychology', 'Your option: criminological, child or health psychology']},
        {p:'Paper 3 · Psychological skills', d:'2h · 80 marks', t:['Research methods', 'Review of studies', 'Issues and debates']}],
      exams:[['Paper 1: Foundations in Psychology', '2h 15m', 90, [2026, '2h']], ['Paper 2: Applications of Psychology', '2h 15m', 90, [2026, '2h']], ['Paper 3: Psychological Skills', '2h', 80]]},
    ocr:{label:'OCR', code:'H567', last:2028,
      spec:OCR + 'psychology-h167-h567-from-2015/', past:PAST.ocr, pmt:PMT + 'psychology-revision/a-level-ocr/',
      sum:'Research methods (90 marks, 30%), Psychological themes through core studies (105 marks, 35%) and Applied psychology (105 marks, 35%). H567 is assessed for the last time in summer 2028; OCR’s new A level (H569) is first examined in 2029.',
      groups:[
        {p:'Paper 1 · Research methods', d:'90 marks · 30%', t:['Research methods']},
        {p:'Paper 2 · Core studies', d:'105 marks · 35%', t:['Social area', 'Cognitive area', 'Developmental area', 'Biological area', 'Individual differences area', 'Perspectives, issues and debates']},
        {p:'Paper 3 · Applied psychology', d:'105 marks · 35%', t:['Issues in mental health', 'First option: child, criminal, environmental or sport psychology', 'Second option']}],
      exams:[['Paper 1: Research Methods', '2h', 90], ['Paper 2: Psychological Themes through Core Studies', '2h', 105], ['Paper 3: Applied Psychology', '2h', 105]]}
  }}
};

/* the order subjects are offered in, and their colours (CSS variables of the same name) */
export const SUBJECT_ORDER = ['ma', 'ph', 'ch', 'bi', 'ge', 'ps'];
/* the three subjects and boards this site started with: data saved before subjects could be chosen belongs to these */
export const LEGACY = {ma:'edexcel', ph:'aqa', ge:'edexcel'};
