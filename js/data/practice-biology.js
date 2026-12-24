/* Quick practice for Biology: the maths that comes up in the papers. Laid out like practice-maths.js: {id, n: what it
   practises, g: (R, board) => question}, with new numbers every time. Topics are AQA's; `lent` at the bottom says which kinds
   each topic has on the other boards. Ids are saved with your results, so never change one. */
import { X, V, Q, P, C, N, big, sf, sci, eng, dp, up, and } from '../gen.js';

const pi = Math.PI, sq = x => x * x, cap = s => s[0].toUpperCase() + s.slice(1), sum = L => L.reduce((a, b) => a + b, 0);
const n2 = v => sf(v, 4);

export default {

/* ================= Cells ================= */
'bi-cell-structure':[
  {id:'b-mag', n:'Magnification', g(R) {
    const [w, lo, hi, L] = R.p([['mitochondrion', 1.5, 8, [5000, 8000, 10000, 12000, 15000]], ['chloroplast', 4, 9, [4000, 5000, 8000, 10000]], ['nucleus', 5, 11, [2500, 4000, 5000, 8000]], ['red blood cell', 7, 8.4, [2000, 5000, 8000]], ['bacterium', 1, 4.5, [10000, 15000, 20000]], ['palisade cell', 50, 90, [400, 600, 1000]], ['cheek cell', 45, 75, [400, 600, 1000]], ['virus', .08, .2, [150000, 200000, 250000, 400000]]]), M = R.p(L), I = Math.round((lo + (hi - lo) * R.i(0, 100) / 100) * M / 1000), a = I * 1000 / M, k = R.i(0, 2);
    if (k === 0) return {q:`An image of a ${w} is ${I} mm long, at a magnification of ×${big(M)}. Find its actual length in micrometres.`, a:Q(a, '', 'µm'), t:[[Q(I / M), 'That’s in millimetres. Multiply by 1000 to get micrometres.'], [Q(I * M), 'Actual size = image size ÷ magnification.']], s:['Actual size = image size ÷ magnification. Put the image size in µm first.', `${I} mm = ${big(I * 1000)} µm`, `${big(I * 1000)} ÷ ${big(M)} = ${eng(a)} µm`]};
    if (k === 1) { const a0 = +a.toPrecision(2), v = I * 1000 / a0; return {q:`A ${w} is ${N(a0)} µm long. In an image of it, it’s ${I} mm long. Find the magnification of the image.`, a:Q(v, '×'), t:[[Q(I / a0), 'Put both lengths in the same unit first.']], s:['Magnification = image size ÷ actual size, with both in the same unit.', `${I} mm = ${big(I * 1000)} µm`, `${big(I * 1000)} ÷ ${N(a0)} = ×${big(+v.toPrecision(3))}`]}; }
    const bar = R.i(12, 30), st = R.p(a < .5 ? [.05, .1] : a < 3 ? [.5, 1] : a < 20 ? [2, 5] : [20, 25]), I2 = Math.round(a / st * bar); if (I2 < 8 || I2 > 160) return this.g(R); const v = I2 / bar * st; return {q:`A scale bar ${bar} mm long stands for ${N(st)} µm. In the same image a ${w} is ${I2} mm long. Find its actual length.`, a:Q(v, '', 'µm'), t:[[Q(bar / I2 * st), 'It’s the other way up: how many scale bars long is it?']], s:['See how many scale bars long it is, then multiply by what one stands for.', `${I2} ÷ ${bar} = ${n2(I2 / bar)} scale bars`, `${n2(I2 / bar)} × ${N(st)} = ${eng(v)} µm`]};
  }},
  {id:'b-eye', n:'Eyepiece graticules', g(R) {
    const e = R.p([20, 25, 40, 50, 80]), s = R.i(3, 24), c = R.i(6, 70), one = s * 10 / e, v = c * one; if (one > 12 || one < .8) return this.g(R);
    return {q:`Each division on a stage micrometer is 10 µm. Under a microscope, ${e} eyepiece divisions line up with ${s} stage divisions. A cell is ${c} eyepiece divisions long. Find its length.`, a:Q(v, '', 'µm'), t:[[Q(c * e / (s * 10)), 'It’s micrometres per eyepiece division, not the other way up.'], [Q(c * 10), 'Work out what one eyepiece division is worth first.']], s:['Calibrate first: find what one eyepiece division is worth.', `${s} × 10 = ${s * 10} µm, so one eyepiece division = ${s * 10} ÷ ${e} = ${n2(one)} µm`, `${c} × ${n2(one)} = ${sf(v)} µm`]};
  }},
  {id:'b-mitosis', n:'Mitotic index', g(R) {
    const T = R.i(120, 420), m = R.i(9, Math.floor(T / 6));
    if (R.b()) { const st = R.sh(['prophase', 'metaphase', 'anaphase', 'telophase']), parts = [R.i(6, 30), R.i(3, 12), R.i(2, 8), R.i(2, 9)], o = ['prophase', 'metaphase', 'anaphase', 'telophase'], M = sum(parts), I = R.i(120, 380), all = M + I, v = 100 * M / all; return {q:`These are the cells seen in a root tip squash. Find the mitotic index, as a percentage.`, tb:[['Stage', 'Cells'], ['Interphase', String(I)], ...o.map((x, i) => [cap(x), String(parts[i])])], a:Q(v, '', '%'), t:[[Q(100 * M / I), 'Divide by all the cells, not just the ones in interphase.'], [Q(100 * I / all), 'That’s the cells that aren’t dividing.']], s:['Mitotic index = cells in mitosis ÷ all the cells × 100. Interphase isn’t part of mitosis.', `In mitosis: ${parts.join(' + ')} = ${M}. Altogether: ${all}`, `${M} ÷ ${all} × 100 = ${sf(v)}%`]}; }
    const h = R.i(12, 26), w = R.p(['prophase', 'metaphase', 'anaphase', 'mitosis']), v = m / T * h * 60; return {q:`In a tissue with a cell cycle of ${h} hours, ${m} out of ${T} cells are in ${w}. About how many minutes does ${w} last?`, a:Q(v, '', 'minutes'), t:[[Q(v / 60), 'That’s in hours. Multiply by 60.']], s:['The share of cells in a stage is the share of the cycle it takes up.', `Cycle = ${h} × 60 = ${h * 60} minutes`, `${m}/${T} × ${h * 60} = ${sf(v)} minutes`]};
  }},
],
'bi-transport-across-cell-membranes':[
  {id:'b-mass', n:'Percentage change in mass', g(R) {
    const a = R.i(150, 420) / 100, ch = R.s() * R.i(3, 24) / 100, b = +(a * (1 + ch)).toFixed(2), v = 100 * (b - a) / a, w = R.p(['potato', 'carrot', 'beetroot', 'swede']);
    return {q:`A cylinder of ${w} has a mass of ${dp(a, 2)} g. After an hour in a sucrose solution its mass is ${dp(b, 2)} g. Find the percentage change in mass.`, a:Q(v, '', '%'), t:[[Q(100 * (b - a) / b), 'Divide by the mass at the start.'], [Q(-v), v < 0 ? 'It’s lost mass, so the change is negative.' : 'It’s gained mass, so the change is positive.']], s:['Percentage change = change ÷ starting value × 100.', `Change = ${dp(b, 2)} − ${dp(a, 2)} = ${dp(b - a, 2)} g`, `${dp(b - a, 2)} ÷ ${dp(a, 2)} × 100 = ${sf(v)}%`]};
  }},
  {id:'b-dilute', n:'Making a dilution', g(R) {
    const S = R.p([1, 1, 2, .5]), T = R.p([10, 20, 25, 50, 100]), c = R.p([.1, .2, .25, .3, .35, .4, .6, .7, .8, .15].filter(x => x < S)), v = c * T / S, w = R.p(['sucrose', 'glucose', 'sodium chloride']);
    return {q:`You have ${dp(S, 1)} mol dm⁻³ ${w} solution and distilled water. What volumes of each make ${T} cm³ of ${N(c)} mol dm⁻³ ${w} solution?`, a:[X(N(v), 'Solution', {u:'cm³'}), X(N(T - v), 'Water', {u:'cm³'})], t:[[[T - v, v], 'You’ve got them the other way round.']], s:['The amount of solute stays the same: C₁V₁ = C₂V₂.', `V₁ = ${N(c)} × ${T} ÷ ${N(S)} = ${N(v)} cm³ of the ${w} solution`, `Water: ${T} − ${N(v)} = ${N(T - v)} cm³`]};
  }},
],

/* ================= Exchange and transport ================= */
'bi-gas-exchange':[
  {id:'b-sav', n:'Surface area to volume', g(R) {
    const k = R.i(0, 2); let q, A, V0, s;
    if (k === 0) { const a = R.d(.5, 8); A = 6 * a * a; V0 = a ** 3; q = `a cube-shaped cell with sides of ${N(a)} µm`; s = [`Surface area = 6 × ${N(a)}² = ${n2(A)} µm²`, `Volume = ${N(a)}³ = ${n2(V0)} µm³`]; }
    if (k === 1) { const r = R.d(.5, 9); A = 4 * pi * r * r; V0 = 4 / 3 * pi * r ** 3; q = `a round cell with a radius of ${N(r)} µm. For a sphere, A = 4πr² and V = (4/3)πr³`; s = [`Surface area = 4π × ${N(r)}² = ${n2(A)} µm²`, `Volume = (4/3)π × ${N(r)}³ = ${n2(V0)} µm³`]; }
    if (k === 2) { const r = R.d(.4, 3), l = R.d(4, 14); A = 2 * pi * r * r + 2 * pi * r * l; V0 = pi * r * r * l; q = `a rod-shaped cell that’s a cylinder of radius ${N(r)} µm and length ${N(l)} µm. For a cylinder, A = 2πr² + 2πrl and V = πr²l`; s = [`Surface area = 2π × ${N(r)}² + 2π × ${N(r)} × ${N(l)} = ${n2(A)} µm²`, `Volume = π × ${N(r)}² × ${N(l)} = ${n2(V0)} µm³`]; }
    const v = A / V0; return {q:`Find the surface area to volume ratio of ${q}. Give it as a number to 1.`, a:Q(v, '', ': 1'), t:[[Q(V0 / A), 'It’s surface area ÷ volume, not the other way up.']], s:['Find the surface area and the volume, then divide.', ...s, `${n2(A)} ÷ ${n2(V0)} = ${sf(v)}, so it’s ${sf(v)} : 1`]};
  }},
  {id:'b-lungs', n:'Pulmonary ventilation', g(R) {
    const t = R.i(40, 95) / 100, b = R.i(11, 24), k = R.i(0, 2), pv = t * b;
    if (k === 0) return {q:`Someone breathes ${b} times a minute, with a tidal volume of ${N(t)} dm³. Find their pulmonary ventilation rate.`, a:Q(pv, '', 'dm³ min⁻¹'), s:['Pulmonary ventilation rate = tidal volume × breathing rate.', `${N(t)} × ${b} = ${sf(pv)} dm³ min⁻¹`]};
    if (k === 1) { const p0 = +pv.toFixed(1); return {q:`Someone’s pulmonary ventilation rate is ${N(p0)} dm³ min⁻¹, and they breathe ${b} times a minute. Find their tidal volume in cm³.`, a:Q(p0 / b * 1000, '', 'cm³'), t:[[Q(p0 / b), 'That’s in dm³. Multiply by 1000.']], s:['Rearrange: tidal volume = ventilation rate ÷ breathing rate.', `${N(p0)} ÷ ${b} = ${n2(p0 / b)} dm³`, `= ${sf(p0 / b * 1000)} cm³`]}; }
    const p = R.i(8, 16), tr = R.d(28, 60) / 10, n0 = R.i(4, 9), v = 60 / tr; return {q:`On a spirometer trace, ${n0} breaths take ${N(+(tr * n0).toFixed(1))} s, and each one moves ${N(t)} dm³ of air. Find the pulmonary ventilation rate.`, a:Q(60 * n0 / +(tr * n0).toFixed(1) * t, '', 'dm³ min⁻¹'), t:[[Q(n0 / +(tr * n0).toFixed(1) * t), 'That’s per second. Multiply by 60.']], s:['Find the breathing rate in breaths per minute, then multiply by the tidal volume.', `${n0} ÷ ${N(+(tr * n0).toFixed(1))} × 60 = ${n2(60 * n0 / +(tr * n0).toFixed(1))} breaths a minute`, `${n2(60 * n0 / +(tr * n0).toFixed(1))} × ${N(t)} = ${sf(60 * n0 / +(tr * n0).toFixed(1) * t)} dm³ min⁻¹`]};
  }},
],
'bi-mass-transport':[
  {id:'b-cardiac', n:'Cardiac output', g(R) {
    const s = R.i(52, 118), h = R.i(54, 175), k = R.i(0, 3), co = s * h / 1000;
    if (k === 0) return {q:`Someone’s heart rate is ${h} beats per minute and their stroke volume is ${s} cm³. Find their cardiac output in dm³ min⁻¹.`, a:Q(co, '', 'dm³ min⁻¹'), t:[[Q(co * 1000), 'That’s in cm³ min⁻¹. Divide by 1000.']], s:['Cardiac output = stroke volume × heart rate.', `${s} × ${h} = ${big(s * h)} cm³ min⁻¹`, `÷ 1000 = ${sf(co)} dm³ min⁻¹`]};
    const c0 = +co.toPrecision(2); if (k === 1) return {q:`Someone’s cardiac output is ${N(c0)} dm³ min⁻¹ and their heart rate is ${h} beats per minute. Find their stroke volume in cm³.`, a:Q(c0 * 1000 / h, '', 'cm³'), t:[[Q(c0 / h), 'That’s in dm³. Multiply by 1000.']], s:['Rearrange: stroke volume = cardiac output ÷ heart rate.', `${N(c0)} dm³ = ${big(c0 * 1000)} cm³`, `${big(c0 * 1000)} ÷ ${h} = ${sf(c0 * 1000 / h)} cm³`]};
    if (k === 2) { const t = R.i(36, 110) / 100; return {q:`On an ECG, there’s ${N(t)} s between one R peak and the next. Find the heart rate.`, a:Q(60 / t, '', 'beats min⁻¹'), t:[[Q(1 / t), 'That’s beats per second. Multiply by 60.']], s:['The time from peak to peak is one heartbeat. See how many fit in 60 s.', `60 ÷ ${N(t)} = ${sf(60 / t)} beats per minute`]}; }
    const h2 = h + R.i(20, 60), s2 = s + R.i(10, 45), a = s * h / 1000, b = s2 * h2 / 1000, v = 100 * (b - a) / a; return {q:`Exercise takes someone’s heart rate from ${h} to ${h2} beats per minute, and their stroke volume from ${s} to ${s2} cm³. Find the percentage increase in their cardiac output.`, a:Q(v, '', '%'), t:[[Q(100 * (b - a) / b), 'Divide by the cardiac output at the start.'], [Q(100 * b / a), 'That’s the new one as a percentage of the old one. Take off 100.']], s:['Find both cardiac outputs, then change ÷ starting value × 100.', `Before: ${s} × ${h} = ${big(s * h)} cm³ min⁻¹. After: ${s2} × ${h2} = ${big(s2 * h2)} cm³ min⁻¹`, `(${s2 * h2} − ${s * h}) ÷ ${s * h} × 100 = ${sf(v)}%`]};
  }},
  {id:'b-oxygen', n:'Oxygen carried by haemoglobin', g(R) {
    const hb = R.i(118, 172), a = R.i(94, 99), b = R.i(18, 74), v = hb * 1.34 * (a - b) / 100;
    return {q:`Blood has ${hb} g of haemoglobin in each dm³, and 1 g can carry 1.34 cm³ of oxygen. It’s ${a}% saturated when it leaves the lungs and ${b}% when it leaves a muscle. How much oxygen does each dm³ of blood give to the muscle?`, a:Q(v, '', 'cm³'), t:[[Q(hb * 1.34 * b / 100), 'That’s what’s left in the blood afterwards.'], [Q(hb * 1.34 * a / 100), 'That’s what it carries when it leaves the lungs. Some of it stays on.']], s:['Find the most it can carry, then take the percentage that comes off.', `${hb} × 1.34 = ${n2(hb * 1.34)} cm³ when it’s full`, `${a} − ${b} = ${a - b}% comes off`, `${n2(hb * 1.34)} × ${N((a - b) / 100)} = ${sf(v)} cm³`]};
  }},
  {id:'b-potometer', n:'Potometers', g(R) {
    const r = R.p([.25, .4, .5, .6, .8]), d = R.i(18, 96), t = R.p([2, 3, 4, 5, 8, 10, 15]), v = pi * r * r * d / t, dia = R.b();
    return {q:`The bubble in a potometer moves ${d} mm along a capillary tube in ${t} minutes. The tube has ${dia ? `an internal diameter of ${N(2 * r)}` : `a radius of ${N(r)}`} mm. Find the rate of water uptake.`, a:Q(v, '', 'mm³ min⁻¹'), t:dia ? [[Q(4 * v), 'That’s the diameter. Halve it for the radius.']] : [], s:['The water taken up is a cylinder: volume = πr² × the distance moved. Then divide by the time.', `Volume = π × ${N(r)}² × ${d} = ${n2(pi * r * r * d)} mm³`, `${n2(pi * r * r * d)} ÷ ${t} = ${sf(v)} mm³ min⁻¹`]};
  }},
],

/* ================= Molecules and enzymes ================= */
'bi-biological-molecules':[
  {id:'b-rate', n:'Rate of reaction', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const v = R.i(80, 460) / 10, t = R.p([20, 30, 40, 45, 60, 90, 120]); return {q:`Catalase makes ${N(v)} cm³ of oxygen in the first ${t} s of a reaction. Find the initial rate in cm³ min⁻¹.`, a:Q(v / t * 60, '', 'cm³ min⁻¹'), t:t === 60 ? [] : [[Q(v / t), 'That’s per second. Multiply by 60.']], s:['Rate = amount made ÷ time. Watch the units.', `${N(v)} ÷ ${t} = ${n2(v / t)} cm³ s⁻¹`, `× 60 = ${sf(v / t * 60)} cm³ min⁻¹`]}; }
    if (k === 1) { const t1 = R.i(2, 10) * 5, t2 = t1 + R.i(3, 12) * 5, y1 = R.i(5, 40) / 10, y2 = +(y1 + R.i(15, 90) / 10).toFixed(1), v = (y2 - y1) / (t2 - t1); return {q:`A tangent to a graph of product made (in µmol) against time goes through (${t1} s, ${N(y1)}) and (${t2} s, ${N(y2)}). Find the rate at that point.`, a:Q(v, '', 'µmol s⁻¹'), t:[[Q(1 / v), 'It’s change in y ÷ change in x.']], s:['The rate is the gradient of the tangent.', `(${N(y2)} − ${N(y1)}) ÷ (${t2} − ${t1})`, `= ${eng(v)} µmol s⁻¹`]}; }
    const t = R.i(24, 480); return {q:`Amylase takes ${t} s to break down all the starch in a tube. Find the rate of reaction as 1/time.`, a:Q(1 / t, '', 's⁻¹'), s:['When you time how long something takes, 1/time is a measure of the rate: quicker means a bigger number.', `1 ÷ ${t} = ${eng(1 / t)} s⁻¹`]};
  }},
  {id:'b-calib', n:'Calibration curves', g(R) {
    const m = R.i(20, 90) / 100, c = R.i(2, 12) / 100, x = R.i(15, 95) / 100, y = +(m * x + c).toFixed(3); if (y > 1.2) return this.g(R); const v = (y - c) / m;
    return {q:`On a calibration graph for glucose, absorbance = ${N(m)} × concentration (in mmol dm⁻³) + ${N(c)}. A sample has an absorbance of ${N(y)}. Find its glucose concentration.`, a:Q(v, '', 'mmol dm⁻³'), t:[[Q(y / m), 'Take off the intercept first.']], s:['Use the line backwards: from absorbance to concentration.', `${N(y)} = ${N(m)}c + ${N(c)}`, `c = (${N(y)} − ${N(c)}) ÷ ${N(m)} = ${sf(v)} mmol dm⁻³`]};
  }},
],

/* ================= Genetics ================= */
'bi-dna-genes-and-protein-synthesis':[
  {id:'b-bases', n:'Counting bases', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const p = R.i(140, 360) / 10, [a, b] = R.p([['adenine', 'cytosine'], ['adenine', 'guanine'], ['thymine', 'guanine'], ['thymine', 'cytosine'], ['guanine', 'adenine'], ['guanine', 'thymine'], ['cytosine', 'adenine'], ['cytosine', 'thymine']]), v = 50 - p; return {q:`${N(p)}% of the bases in a piece of double-stranded DNA are ${a}. What percentage are ${b}?`, a:X(N(v), '', {u:'%'}), t:[[X(N(p)), `${cap(a)} doesn’t pair with ${b}.`], [X(N(100 - 2 * p)), 'That’s both of the other two bases together. Halve it.']], s:['A pairs with T, and C pairs with G. So the two in a pair are equal, and all four add up to 100%.', `The ${/^[at]/.test(a) ? 'A–T' : 'C–G'} pair: 2 × ${N(p)} = ${N(2 * p)}%`, `The rest is ${N(100 - 2 * p)}%, shared equally: ${N(v)}% each`]}; }
    if (k === 1) { const n = R.i(120, 780), e = R.i(0, 1), it = e ? R.i(40, 400) * 3 + R.i(0, 2) : 0; return {q:e ? `A gene’s pre-mRNA is ${big(3 * n + it)} bases long, and ${big(it)} of those are introns. All the exons are translated, and the last codon is a stop codon. How many amino acids are in the polypeptide?` : `The coding part of an mRNA is ${big(3 * n)} bases long, including the stop codon. How many amino acids are in the polypeptide?`, a:X(String(n - 1)), t:[[X(String(n)), 'A stop codon doesn’t code for an amino acid. Take one off.'], ...(e ? [[X(String(Math.floor((3 * n + it) / 3) - 1)), 'Introns are spliced out before translation. Take them off first.']] : [[X(String(3 * n - 1)), 'It takes three bases to code for each amino acid.']])], s:['Three bases make a codon, and each codon codes for one amino acid, apart from the stop codon.', ...(e ? [`Exons: ${big(3 * n + it)} − ${big(it)} = ${big(3 * n)} bases`] : []), `${big(3 * n)} ÷ 3 = ${n} codons`, `One is the stop codon, so ${n - 1} amino acids`]}; }
    const b = R.d(1.2, 9.8) * 10 ** R.i(5, 7), L = b * .34e-6; return {q:`A piece of DNA has ${sci(b, 2)} base pairs. They’re 0.34 nm apart. Find its length in millimetres.`, a:Q(L, '', 'mm'), t:[[Q(L * 1e6), 'That’s in nanometres. 1 mm is 10⁶ nm.'], [Q(L * 1e3), 'That’s in micrometres. Divide by 1000.']], s:['Length = number of base pairs × the gap, then change the unit.', `${sci(b, 2)} × 0.34 = ${sci(b * .34)} nm`, `÷ 10⁶ = ${eng(L)} mm`]};
  }},
  {id:'b-mrna', n:'Transcribe it', g(R) {
    const D = {A:'U', T:'A', C:'G', G:'C'}, d = Array.from({length:9}, () => R.p(['A', 'T', 'C', 'G'])), cut = L => [0, 3, 6].map(i => L.slice(i, i + 3).join('')).join(' ');
    if (new Set(d).size < 4 || d.filter(x => x === 'A').length < 2 || d.filter(x => x === 'T').length < 2) return this.g(R);
    const m = d.map(x => D[x]), flip = {A:'T', T:'A', C:'G', G:'C'}, own = d.map(x => x === 'T' ? 'U' : x);
    if (R.b()) return {q:`The template strand of a piece of DNA is ${cut(d)}. What’s the mRNA made from it?`, a:P(R, [cut(m), cut(d.map(x => flip[x])), cut(own), cut(d)]), s:['Each base on the template pairs with its partner, but RNA has U instead of T.', 'A → U, T → A, C → G, G → C', cut(m)]};
    return {q:`Part of an mRNA is ${cut(m)}. What are the anticodons on the tRNA that bind to it?`, a:P(R, [cut(own), cut(m), cut(d), cut(own.map(x => x === 'U' ? 'A' : x === 'A' ? 'U' : x))]), s:['An anticodon pairs with its codon: A with U, and C with G. It’s RNA, so there’s no T.', `${cut(m)} pairs with ${cut(own)}`]};
  }},
],
'bi-genetic-diversity-and-adaptation':[
  {id:'b-meiosis', n:'Combinations of chromosomes', g(R) {
    const n = R.i(3, 24), w = R.b(), v = w ? 2 ** n : 4 ** n; return {q:`An organism has a diploid number of ${2 * n}. ${w ? 'How many different combinations of chromosomes can its gametes have from independent segregation?' : 'How many different combinations of chromosomes can the offspring of two of them have, from independent segregation and random fertilisation?'}`, a:Q(v), t:[[Q(w ? 2 ** (2 * n) : 2 ** n), w ? 'Use the number of pairs, not the diploid number.' : 'That’s for one gamete. There are two of them.'], [Q(2 * n), 'It’s 2 to the power of n, not 2 × n.']].filter(([x]) => Math.abs(x.v - v) > .02 * v), s:[`Each pair can line up 2 ways, so there are 2ⁿ combinations, where n is the number of pairs.${w ? '' : ' Fertilisation puts two gametes together: (2ⁿ)².'}`, `n = ${2 * n} ÷ 2 = ${n}`, w ? `2${up(n)} = ${v < 1e6 ? big(v) : sci(v)}` : `(2${up(n)})² = ${v < 1e6 ? big(v) : sci(v)}`]};
  }},
],
'bi-inheritance':[
  {id:'b-cross', n:'Genetic crosses', g(R) {
    const G = [['A', 'purple', 'white', 'flowers'], ['B', 'tall', 'short', 'stems'], ['D', 'round', 'wrinkled', 'seeds'], ['E', 'yellow', 'green', 'pods']], pr = (a, b) => { let r = 0; for (const x of a) for (const y of b) if (x === x.toLowerCase() && y === y.toLowerCase()) r++; return r; }, k = R.i(0, 3);
    if (k < 2) { const [g1, g2] = R.sh(G), pick = g => R.p([[g[0] + g[0].toLowerCase(), g[0] + g[0].toLowerCase()], [g[0] + g[0].toLowerCase(), g[0].toLowerCase().repeat(2)], [g[0] + g[0].toLowerCase(), g[0] + g[0].toLowerCase()]]), p1 = pick(g1), p2 = pick(g2), r1 = pr(...p1), r2 = pr(...p2), w1 = R.b(), w2 = R.b(), f1 = w1 ? r1 : 4 - r1, f2 = w2 ? r2 : 4 - r2, v = f1 * f2, t = (g, w) => w ? g[2] : g[1], fr_ = n => n === 2 ? '1/2' : `${n}/4`;
      return {q:`In a plant, ${g1[1]} ${g1[3]} (${g1[0]}) are dominant to ${g1[2]} (${g1[0].toLowerCase()}), and ${g2[1]} ${g2[3]} (${g2[0]}) are dominant to ${g2[2]} (${g2[0].toLowerCase()}). The genes aren’t linked. ${p1[0]}${p2[0]} is crossed with ${p1[1]}${p2[1]}. What fraction of the offspring should have ${t(g1, w1)} ${g1[3]} and ${t(g2, w2)} ${g2[3]}?`, a:X(`${v}/16`), s:['The genes aren’t linked, so take them one at a time, then multiply.', `${p1.join(' × ')}: ${fr_(f1)} have ${t(g1, w1)} ${g1[3]}`, `${p2.join(' × ')}: ${fr_(f2)} have ${t(g2, w2)} ${g2[3]}`, `${fr_(f1)} × ${fr_(f2)} = ${v}/16${v % 2 ? '' : ` = ${v / 2 % 2 ? `${v / 2}/8` : v / 4 % 2 ? `${v / 4}/4` : '1/2'}`}`]}; }
    if (k === 2) { const [q, v, s] = R.p([['A woman who carries haemophilia has a child with a man who doesn’t have it. It’s X-linked and recessive. What’s the probability that the child is a boy with haemophilia?', '1/4', ['XᴴXʰ × XᴴY', 'The children can be XᴴXᴴ, XᴴXʰ, XᴴY or XʰY', 'One in four is XʰY']], ['A woman who carries haemophilia has a son with a man who doesn’t have it. It’s X-linked and recessive. What’s the probability that the son has haemophilia?', '1/2', ['XᴴXʰ × XᴴY', 'A son gets his Y from his father, and one of his mother’s two X chromosomes', 'Half of the sons are XʰY']], ['A man with red-green colour blindness has a daughter with a woman who doesn’t carry it. It’s X-linked and recessive. What’s the probability that the daughter is a carrier?', '1', ['XᴮXᴮ × XᵇY', 'A daughter always gets her father’s X chromosome, and here that’s Xᵇ', 'Every daughter is XᴮXᵇ, a carrier']], ['A man with red-green colour blindness has a son with a woman who doesn’t carry it. It’s X-linked and recessive. What’s the probability that the son is colour-blind?', '0', ['XᴮXᴮ × XᵇY', 'A son gets his father’s Y chromosome, not his X', 'Every son is XᴮY, so none of them are']], ['A man with haemophilia has a child with a woman who carries it. It’s X-linked and recessive. What’s the probability that the child has haemophilia?', '1/2', ['XᴴXʰ × XʰY', 'The children can be XᴴXʰ, XʰXʰ, XᴴY or XʰY', 'Two of the four have it: XʰXʰ and XʰY']], ['Two parents who both carry cystic fibrosis have a child. It’s recessive, and not sex-linked. What’s the probability that the child is a carrier?', '1/2', ['Ff × Ff', 'The children can be FF, Ff, Ff or ff', 'Two of the four are Ff']], ['Two parents who both carry cystic fibrosis have a child who doesn’t have it. It’s recessive, and not sex-linked. What’s the probability that the child is a carrier?', '2/3', ['Ff × Ff gives FF, Ff, Ff or ff', 'The child doesn’t have it, so ff is ruled out', 'Two of the three that are left are Ff']], ['Huntington’s disease is caused by a dominant allele. One parent is heterozygous for it and the other doesn’t have it. What’s the probability that their child has the allele?', '1/2', ['Hh × hh', 'The children can be Hh or hh', 'Half of them are Hh']], ['Two parents who both carry cystic fibrosis have two children. It’s recessive, and not sex-linked. What’s the probability that both have it?', '1/16', ['Ff × Ff: each child has a 1/4 chance of being ff', 'The two are independent, so multiply', '1/4 × 1/4 = 1/16']], ['Two parents who both carry cystic fibrosis have a child. It’s recessive, and not sex-linked. What’s the probability that it’s a girl with cystic fibrosis?', '1/8', ['Ff × Ff: 1/4 are ff', 'Half of the children are girls', '1/4 × 1/2 = 1/8']]]); return {q, a:X(v), s:['Write down the parents’ genotypes, then all the children they could have.', ...s]}; }
    const AB = {A:['Iᴬ', 'Iᴬ'], O:['Iᴼ', 'Iᴼ']}, P0 = [['Iᴬ', 'Iᴼ'], ['Iᴮ', 'Iᴼ'], ['Iᴬ', 'Iᴮ'], ['Iᴼ', 'Iᴼ']], a = R.p(P0), b = R.p(P0), grp = (x, y) => { const s = [x, y].filter(z => z !== 'Iᴼ'); return !s.length ? 'O' : s.includes('Iᴬ') && s.includes('Iᴮ') ? 'AB' : s.includes('Iᴬ') ? 'A' : 'B'; }, all = a.flatMap(x => b.map(y => grp(x, y))), g = R.p([...new Set(all)]), v = all.filter(x => x === g).length; if (v === 4) return this.g(R);
    return {q:`The alleles for blood group A (Iᴬ) and B (Iᴮ) are codominant, and both are dominant to Iᴼ. One parent is ${a.join('')} and the other is ${b.join('')}. What’s the probability that their child has blood group ${g}?`, a:X(`${v}/4`), s:['Pair each allele from one parent with each from the other.', `The children: ${all.join(', ')}`, `${['', 'One', 'Two', 'Three'][v]} of the four ${v > 1 ? 'are' : 'is'} group ${g}: ${v === 2 ? '1/2' : `${v}/4`}`]};
  }},
  {id:'b-chi', n:'Chi-squared', g(R, _, want = R.b()) {
    const [q, r, w, df, cv] = R.p([['Two plants that are heterozygous for two unlinked genes are crossed. The offspring should be in the ratio 9 : 3 : 3 : 1.', [9, 3, 3, 1], ['Purple, long', 'Purple, round', 'Red, long', 'Red, round'], 3, 7.82], ['Two heterozygous plants are crossed. The offspring should be in the ratio 3 : 1.', [3, 1], ['Tall', 'Short'], 1, 3.84], ['A test cross with two unlinked genes should give the ratio 1 : 1 : 1 : 1.', [1, 1, 1, 1], ['Grey, long wings', 'Grey, short wings', 'Black, long wings', 'Black, short wings'], 3, 7.82], ['Two pink flowers are crossed. The alleles are codominant, so the offspring should be in the ratio 1 : 2 : 1.', [1, 2, 1], ['Red', 'Pink', 'White'], 2, 5.99]]), T = sum(r), u = R.i(6, 14) * Math.max(1, Math.round(8 / Math.max(...r))), E = r.map(x => x * u), wide = R.p(want ? [1.4, 1.9, 2.4] : [.35, .5, 1, 1.4]);
    const d = E.map(e => Math.round(R.s() * R.i(0, 100) / 100 * wide * Math.sqrt(e) * 1.5)); d[0] -= sum(d); const O = E.map((e, i) => e + d[i]), x2 = sum(O.map((o, i) => sq(o - E[i]) / E[i])), yes = x2 > cv; if (yes !== want || O.some(o => o < 2) || x2 < .15 || Math.abs(x2 - cv) < .4 || x2 > 30) return this.g(R, _, want);
    return {q:`${q} Find χ², and say whether the difference is significant. The critical value at p = 0.05 is ${dp(cv, 2)}.`, tb:[['', 'Observed'], ...w.map((x, i) => [x, String(O[i])])], a:[Q(x2, 'χ² ='), C(['Significant', 'Not significant'], yes ? 0 : 1)], t:[[[sum(O.map((o, i) => sq(o - E[i]) / o)), null], 'Divide by the expected numbers, not the observed ones.']].filter(([v]) => Math.abs(v[0] - x2) > .02 * x2), s:['Work out the expected numbers from the ratio. Then χ² = Σ(O − E)²/E.', `Total ${sum(O)}, so the expected numbers are ${and(E.map(String))}`, `${O.map((o, i) => `${sq(o - E[i])}/${E[i]}`).join(' + ')} = ${sf(x2)}`, yes ? `${sf(x2)} is bigger than ${dp(cv, 2)}, so it’s significant: there’s less than a 5% chance it’s down to chance. Reject the null hypothesis` : `${sf(x2)} is smaller than ${dp(cv, 2)}, so it isn’t significant: it could easily be down to chance. Accept the null hypothesis`]};
  }},
],
'bi-populations-evolution-and-speciation':[
  {id:'b-hardy', n:'Hardy–Weinberg', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const x = R.p([400, 900, 1600, 2500, 3300, 4000, 10000, 8000, 625, 1200]), q = Math.sqrt(1 / x), p = 1 - q, v = 200 * p * q; return {q:`A recessive condition affects 1 in ${big(x)} people. Use the Hardy–Weinberg equation to find the percentage of people who carry it.`, a:Q(v, '', '%'), t:[[Q(100 * p * q), 'It’s 2pq, not pq.'], [Q(100 * q), 'That’s how common the allele is. Carriers are 2pq.']], s:['People with it are q². Find q, then p, then carriers are 2pq.', `q² = 1/${x}, so q = ${n2(q)}`, `p = 1 − ${n2(q)} = ${n2(p)}`, `2pq = 2 × ${n2(p)} × ${n2(q)} = ${n2(2 * p * q)}, which is ${sf(v)}%`]}; }
    const T = R.i(150, 900), rec = R.i(Math.ceil(T * .02), Math.floor(T * .4)), [w, b] = R.p([['moths', ['dark', 'pale']], ['snails', ['banded', 'plain']], ['mice', ['brown', 'white']], ['beetles', ['black', 'red']]]), q = Math.sqrt(rec / T), p = 1 - q;
    if (k === 1) { const v = 2 * p * q * T; return {q:`In a population of ${T} ${w}, ${rec} are ${b[1]}, which is the recessive phenotype. About how many are heterozygous?`, a:Q(v), t:[[Q(p * p * T), 'Those are the homozygous dominant ones. Heterozygotes are 2pq.'], [Q(T - rec), 'Those are all the ones with a dominant allele. Some are homozygous.']], s:['The recessive ones are q². Find q, then p. Then heterozygotes are 2pq.', `q² = ${rec}/${T}, so q = ${n2(q)}, and p = ${n2(p)}`, `2pq = 2 × ${n2(p)} × ${n2(q)} = ${n2(2 * p * q)}`, `${n2(2 * p * q)} × ${T} = ${sf(v)}`]}; }
    return {q:`In a population of ${T} ${w}, ${T - rec} are ${b[0]}, which is the dominant phenotype. The rest are ${b[1]}. Find the frequency of the dominant allele.`, a:Q(p, 'p ='), t:[[Q(Math.sqrt((T - rec) / T)), 'The dominant phenotype is p² + 2pq, so you can’t just take its square root. Start from the recessive ones.'], [Q(q), 'That’s q, the recessive allele. p + q = 1.']], s:['Start from the recessive phenotype, as that’s q² on its own.', `Recessive: ${T} − ${T - rec} = ${rec}`, `q = √(${rec}/${T}) = ${n2(q)}`, `p = 1 − ${n2(q)} = ${sf(p)}`]};
  }},
],

/* ================= Diversity and ecosystems ================= */
'bi-biodiversity-and-classification':[
  {id:'b-simpson', n:'Index of diversity', g(R, bd) {
    const pool = R.p([['Buttercup', 'Clover', 'Daisy', 'Dandelion', 'Plantain'], ['Woodlouse', 'Ground beetle', 'Spider', 'Earthworm', 'Centipede'], ['Mayfly nymph', 'Freshwater shrimp', 'Water beetle', 'Leech', 'Caddis larva']]), sp = R.sh(pool).slice(0, R.i(4, 5)), n = sp.map(() => R.i(2, 32)), T = sum(n), tb = [['Species', 'Number'], ...sp.map((x, i) => [x, String(n[i])])];
    if (bd === 'ocr') { const S = sum(n.map(x => sq(x / T))), v = 1 - S; return {q:`Find Simpson’s Index of Diversity for this habitat, D = 1 − Σ(n/N)².`, tb, a:Q(v, 'D ='), t:[[Q(S), 'Take it away from 1.']], s:['Find the total N, then (n/N)² for each species. Add them up and take the total from 1.', `N = ${n.join(' + ')} = ${T}`, `Σ(n/N)² = (${n.map(x => x + '²').join(' + ')}) ÷ ${T}² = ${n2(S)}`, `D = 1 − ${n2(S)} = ${sf(v)}`]}; }
    const S = sum(n.map(x => x * (x - 1))), v = T * (T - 1) / S; return {q:`Find the index of diversity for this habitat, d = N(N − 1)/Σn(n − 1).`, tb, a:Q(v, 'd ='), t:[[Q(T * T / sum(n.map(sq))), 'It’s N × (N − 1), and n × (n − 1), not squares.'], [Q(1 / v), 'The total goes on the top.']], s:['Find the total N, then n(n − 1) for each species, and add those up.', `N = ${n.join(' + ')} = ${T}, so N(N − 1) = ${T} × ${T - 1} = ${big(T * (T - 1))}`, `Σn(n − 1) = ${n.map(x => x * (x - 1)).join(' + ')} = ${big(S)}`, `d = ${T * (T - 1)} ÷ ${S} = ${sf(v)}`]};
  }},
],
'bi-populations-in-ecosystems':[
  {id:'b-lincoln', n:'Mark, release, recapture', g(R) {
    const [w, a, b] = R.p([['woodlice', 28, 95], ['snails', 24, 80], ['ground beetles', 20, 75], ['mice', 15, 60], ['grasshoppers', 25, 90]]), m1 = R.i(a, b), n2_ = R.i(a, b), m = R.i(Math.max(4, Math.ceil(n2_ * .12)), Math.floor(Math.min(m1, n2_) * .6)), v = m1 * n2_ / m; return {q:`${m1} ${w} are caught, marked and let go. A few days later ${n2_} are caught in the same place, and ${m} of them are marked. Estimate the size of the population, to the nearest whole number.`, a:V(v, '', '', {dp:0}), t:[[V(m1 * m / n2_, '', '', {dp:0}), 'The marked ones in the second catch go on the bottom.'], [V(m1 + n2_ - m, '', '', {dp:0}), 'That’s just how many different ones you’ve caught. Most haven’t been.']], s:['The share marked in the second catch should match the share marked in the whole population.', `Population = first catch × second catch ÷ marked ones in the second`, `${m1} × ${n2_} ÷ ${m} = ${v % 1 ? `${dp(v, 2)}, so about ${dp(v, 0)}` : N(v)}`]};
  }},
  {id:'b-quadrat', n:'Estimating from quadrats', g(R) {
    const [q, a] = R.p([['0.5 m × 0.5 m', .25], ['1 m × 1 m', 1], ['0.5 m × 0.5 m', .25], ['2 m × 2 m', 4]]), k = R.p([10, 12, 15, 20, 25]), t = R.i(18, 190), L = R.i(12, 90), W = R.i(10, 60), v = t / (k * a) * L * W, w = R.p(['dandelions', 'buttercups', 'thistles', 'plantains', 'daisies']); if (k * a > .3 * L * W) return this.g(R);
    return {q:`${k} random quadrats, each ${q}, have ${t} ${w} in them altogether. The field is ${L} m by ${W} m. Estimate how many ${w} there are in the field.`, a:Q(v), t:a !== 1 ? [[Q(t / k * L * W), `Each quadrat is ${N(a)} m², not 1 m².`]] : [], s:['Find how many there are in each square metre, then multiply by the area of the field.', `Area sampled = ${k} × ${N(a)} = ${N(k * a)} m², so ${t} ÷ ${N(k * a)} = ${n2(t / (k * a))} per m²`, `Field = ${L} × ${W} = ${big(L * W)} m²`, `${n2(t / (k * a))} × ${L * W} = ${v < 1e5 ? big(+v.toPrecision(3)) : sci(v)}`]};
  }},
],
'bi-energy-and-ecosystems':[
  {id:'b-npp', n:'Productivity', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const G = R.i(82, 400) * 100, r = R.i(42, 72) / 100, Re = Math.round(G * r / 100) * 100; return {q:`A field of grass has a gross primary production of ${big(G)} kJ m⁻² year⁻¹, and loses ${big(Re)} kJ m⁻² year⁻¹ in respiration. Find its net primary production.`, a:X(String(G - Re), '', {u:'kJ m⁻² year⁻¹', s:big(G - Re)}), t:[[X(String(G + Re)), 'Respiration is energy lost, so take it off.']], s:['NPP = GPP − R.', `${big(G)} − ${big(Re)} = ${big(G - Re)} kJ m⁻² year⁻¹`]}; }
    if (k === 1) { const I = R.i(120, 480) * 10, F = Math.round(I * R.i(28, 62) / 1000) * 10, Re = Math.round(I * R.i(20, 32) / 1000) * 10, v = I - F - Re; if (v < .05 * I) return this.g(R); const w = R.p(['bullock', 'sheep', 'rabbit', 'pig']); return {q:`A ${w} takes in ${big(I)} kJ of energy in its food. It loses ${big(F)} kJ in faeces and urine, and ${big(Re)} kJ in respiration. Find its net production, and the percentage of the energy in its food that this is.`, a:[X(String(v), 'N =', {u:'kJ', s:big(v)}), Q(100 * v / I, '', '%')], t:[[[I - F, null], 'Take off the respiration too.']], s:['N = I − (F + R).', `N = ${big(I)} − (${big(F)} + ${big(Re)}) = ${big(v)} kJ`, `${v} ÷ ${I} × 100 = ${sf(100 * v / I)}%`]}; }
    const a = R.i(110, 900) * 100, b = Math.round(a * R.i(4, 18) / 1000) * 10, [x, y] = R.p([['the grass', 'the rabbits that eat it'], ['the phytoplankton', 'the krill that eat them'], ['the oak leaves', 'the caterpillars that eat them'], ['the caterpillars', 'the blue tits that eat them']]), v = 100 * b / a; return {q:`The net production of ${x} in a habitat is ${big(a)} kJ m⁻² year⁻¹. For ${y}, it’s ${big(b)} kJ m⁻² year⁻¹. Find the efficiency of the energy transfer between them.`, a:Q(v, '', '%'), t:[[Q(100 - v), 'That’s how much is lost.'], [Q(100 * a / b), 'The energy passed on goes on the top.']], s:['Efficiency = energy in the next level ÷ energy in the level before × 100.', `${big(b)} ÷ ${big(a)} × 100 = ${sf(v)}%`]};
  }},
],
'bi-photosynthesis':[
  {id:'b-light', n:'Light and distance', g(R) {
    const a = R.p([5, 8, 10, 12, 15, 20]), b = R.p([16, 18, 20, 24, 25, 30, 40, 50, 60].filter(x => x > a)), v = sq(a / b);
    if (R.b()) return {q:`A lamp is moved from ${a} cm to ${b} cm away from some pondweed. What fraction of the light intensity does the pondweed get now? Give it as a decimal.`, a:Q(v), t:[[Q(a / b), 'Light spreads out in two directions, so square it.'], [Q(1 / v), 'It’s further away, so there’s less light.']], s:['Light intensity is proportional to 1/d² (the inverse square law).', `(${a}/${b})² = ${sf(v)}`]};
    const n0 = R.i(24, 88), t = R.p([2, 3, 4, 5]), d = R.p([.5, .8, 1, 1.2]), v2 = pi * sq(d / 2) * n0 / t; return {q:`In ${t} minutes, pondweed gives off enough oxygen to move a bubble ${n0} mm along a capillary tube with an internal diameter of ${N(d)} mm. Find the rate of oxygen production.`, a:Q(v2, '', 'mm³ min⁻¹'), t:[[Q(4 * v2), 'That’s the diameter. Halve it for the radius.']], s:['Volume = πr² × the distance moved. Then divide by the time.', `Volume = π × ${N(d / 2)}² × ${n0} = ${n2(pi * sq(d / 2) * n0)} mm³`, `÷ ${t} = ${sf(v2)} mm³ min⁻¹`]};
  }},
  {id:'b-rf', n:'Rf values of pigments', g(R) {
    const s = R.i(62, 145) / 10, L = R.sh([['Carotene', .95], ['Phaeophytin', .83], ['Xanthophyll', .71], ['Chlorophyll a', .59], ['Chlorophyll b', .42]]).slice(0, 4), i = R.i(0, 3), d = Math.round(L[i][1] * s * 10) / 10, r = d / s; if (L.some((x, j) => j !== i && Math.abs(x[1] - r) < .04)) return this.g(R);
    return {q:`On a chromatogram of leaf pigments, the solvent has moved ${dp(s, 1)} cm and a spot has moved ${dp(d, 1)} cm. Find its Rf value, and say which pigment it is.`, tb:[['', 'Rf in this solvent'], ...L.map(([a, b]) => [a, dp(b, 2)])], a:[Q(r, 'Rf ='), C(L.map(x => x[0]), i)], t:[[[s / d, null], 'It’s the spot over the solvent, so it can’t be more than 1.']], s:['Rf = distance moved by the spot ÷ distance moved by the solvent. Then find the closest one in the table.', `${dp(d, 1)} ÷ ${dp(s, 1)} = ${sf(r)}`, `That’s closest to ${L[i][0].toLowerCase()}, ${dp(L[i][1], 2)}`]};
  }},
],
'bi-respiration':[
  {id:'b-respiro', n:'Respirometers', g(R) {
    const r = R.p([.25, .4, .5, .75, 1]), d = R.i(12, 88), t = R.p([5, 10, 15, 20, 30]), m = R.i(12, 90) / 10, v = pi * r * r * d / t / m, w = R.p(['germinating peas', 'woodlice', 'maggots', 'germinating wheat']);
    return {q:`${N(m)} g of ${w} is in a respirometer with a chemical that absorbs carbon dioxide. In ${t} minutes the liquid moves ${d} mm along a tube with a radius of ${N(r)} mm. Find the rate of oxygen uptake per gram.`, a:Q(v, '', 'mm³ min⁻¹ g⁻¹'), t:[[Q(v * m), 'That’s for all of them. Divide by the mass.']], s:['Find the volume of oxygen used, πr² × distance, then divide by the time and by the mass.', `Volume = π × ${N(r)}² × ${d} = ${n2(pi * r * r * d)} mm³`, `÷ ${t} = ${n2(pi * r * r * d / t)} mm³ min⁻¹`, `÷ ${N(m)} = ${eng(v)} mm³ min⁻¹ g⁻¹`]};
  }},
],

/* ================= Responses ================= */
'bi-nervous-coordination-and-muscles':[
  {id:'b-nerve', n:'Speed of an impulse', g(R) {
    const d = R.i(12, 110) / 100, v0 = R.i(8, 118), t = +(d / v0 * 1000).toPrecision(2), v = d / t * 1000;
    if (R.b()) return {q:`An impulse travels ${N(d)} m along a neurone in ${N(t)} ms. Find its speed.`, a:Q(v, '', 'm s⁻¹'), t:[[Q(d / t), 'Change milliseconds into seconds: divide by 1000.']], s:['Speed = distance ÷ time, with the time in seconds.', `${N(t)} ms = ${eng(t / 1000, 2)} s`, `${N(d)} ÷ ${eng(t / 1000, 2)} = ${sf(v)} m s⁻¹`]};
    const v1 = R.i(20, 110), n = R.i(1, 3), syn = .5, d2 = R.i(60, 170) / 100, T = d2 / v1 * 1000 + n * syn; return {q:`A reflex arc is ${N(d2)} m long, and impulses travel along it at ${v1} m s⁻¹. It has ${n} synapse${n > 1 ? 's' : ''}, and each adds a delay of 0.5 ms. Find the time the whole reflex takes, in milliseconds.`, a:Q(T, '', 'ms'), t:[[Q(d2 / v1 * 1000), `Add on the delay at the synapse${n > 1 ? 's' : ''}.`], [Q(d2 / v1 + n * syn), 'The time along the neurones is in seconds. Change it into milliseconds first.']], s:['Time = distance ÷ speed, then add the delays.', `${N(d2)} ÷ ${v1} = ${n2(d2 / v1)} s = ${n2(d2 / v1 * 1000)} ms`, `${n2(d2 / v1 * 1000)} + ${n > 1 ? `${n} × 0.5` : '0.5'} = ${sf(T)} ms`]};
  }},
  {id:'b-sarco', n:'Muscles contracting', g(R) {
    const a = R.i(24, 32) / 10, b = +(a - R.i(4, 9) / 10).toFixed(1), A = 1.6, v = 100 * (a - b) / a; if (b <= A) return this.g(R);
    return {q:`A sarcomere is ${dp(a, 1)} µm long when the muscle is relaxed, and ${dp(b, 1)} µm when it contracts. Its A band is ${dp(A, 1)} µm. Find the percentage it shortens by, and the length of the A band when it’s contracted.`, a:[Q(v, 'Shortens by', '%'), X(N(A), 'A band', {u:'µm'})], t:[[[null, +(A - (a - b)).toFixed(1)], 'The filaments slide past each other. They don’t get shorter, so the A band stays the same.'], [[100 * (a - b) / b, null], 'Divide by the length at the start.']], s:['Percentage change = change ÷ starting length × 100. Then think about which bands change.', `(${dp(a, 1)} − ${dp(b, 1)}) ÷ ${dp(a, 1)} × 100 = ${sf(v)}%`, `The A band is the length of the myosin filaments. They slide but don’t shorten, so it’s still ${dp(A, 1)} µm`]};
  }},
],
'bi-homeostasis':[
  {id:'b-kidney', n:'Kidneys', g(R) {
    const g0 = R.i(96, 135), u = R.i(6, 28) / 10, v = 100 * (g0 - u) / g0;
    if (R.b()) return {q:`The kidneys filter ${g0} cm³ of fluid out of the blood each minute, and make ${N(u)} cm³ of urine a minute. What percentage of the filtrate is reabsorbed?`, a:V(v, '', '%'), t:[[V(100 * u / g0), 'That’s what isn’t reabsorbed.']], s:['Reabsorbed = filtered − urine. Then find it as a percentage of what was filtered.', `${g0} − ${N(u)} = ${N(g0 - u)} cm³ a minute`, `${N(g0 - u)} ÷ ${g0} × 100 = ${sf(v)}%`]};
    const d = g0 * 60 * 24 / 1000; return {q:`The kidneys filter ${g0} cm³ of fluid out of the blood each minute. How many dm³ is that in a day?`, a:Q(d, '', 'dm³'), t:[[Q(d * 1000), 'That’s in cm³. Divide by 1000.'], [Q(d / 24), 'That’s in an hour. There are 24 in a day.']], s:['Multiply up to a day, then change cm³ into dm³.', `${g0} × 60 × 24 = ${big(g0 * 1440)} cm³`, `÷ 1000 = ${sf(d)} dm³`]};
  }},
],
'bi-gene-technologies':[
  {id:'b-pcr', n:'PCR', g(R) {
    const c = R.p([1, 1, 2, 5, 10, 20, 50]), n = R.i(12, 35), v = c * 2 ** n;
    if (R.b()) return {q:`A sample has ${c === 1 ? 'one molecule' : `${c} molecules`} of a piece of DNA. How many are there after ${n} cycles of PCR?`, a:Q(v), t:[[Q(c * 2 * n), 'It doubles every cycle, so it’s 2 to the power of the number of cycles.']], s:['Each cycle doubles the DNA, so multiply by 2ⁿ.', `${c > 1 ? c + ' × ' : ''}2${up(n)} = ${v < 1e6 ? big(v) : sci(v)}`]};
    const T = R.p([1e6, 1e7, 1e8, 1e9, 5e6, 5e7]), k = Math.ceil(Math.log2(T / c)), min = R.p([2, 3, 4, 5]); return {q:`PCR starts with ${c === 1 ? 'one molecule' : `${c} molecules`} of DNA. What’s the smallest number of cycles that makes at least ${sci(T, 1).replace(/^1 × /, '')}, and how long do they take at ${min} minutes each?`, a:[X(String(k), 'Cycles'), X(String(k * min), 'Time', {u:'minutes'})], s:[`It doubles every cycle, so you need ${c > 1 ? c + ' × ' : ''}2ⁿ ≥ ${sci(T, 1).replace(/^1 × /, '')}. Use logs, or try numbers.`, `n ≥ log(${sci(T / c, T / c / 10 ** Math.floor(Math.log10(T / c)) % 1 ? 2 : 1).replace(/^1 × /, '')}) ÷ log 2 = ${n2(Math.log2(T / c))}, so ${k} cycles`, `${k} × ${min} = ${k * min} minutes`]};
  }},
],

/* ================= Practical skills and statistics ================= */
'bi-required-practicals-12':[
  {id:'b-serial', n:'Counting bacteria', g(R) {
    const k = R.i(3, 7), col = R.i(28, 290), v0 = R.p([.1, .1, .2, .5, 1]), v = col / v0 * 10 ** k;
    return {q:`${N(v0)} cm³ of a 10${up(-k)} dilution of a bacterial culture is spread on an agar plate, and ${col} colonies grow. Find the number of bacteria per cm³ in the undiluted culture.`, a:Q(v, '', 'per cm³'), t:v0 !== 1 ? [[Q(col * 10 ** k), `Only ${N(v0)} cm³ was spread on the plate, so divide by that.`]] : [[Q(col / 10 ** k), 'The undiluted culture has more, so multiply.']], s:['Each colony grew from one bacterium. Find how many are in 1 cm³ of the dilution, then undo the dilution.', ...(v0 !== 1 ? [`${col} ÷ ${N(v0)} = ${big(col / v0)} in each cm³ of the dilution`] : []), `${big(col / v0)} × 10${up(k)} = ${sci(v)} per cm³`]};
  }},
  {id:'b-sd', n:'Mean and standard deviation', g(R) {
    const n = R.i(5, 6), c = R.i(80, 420) / 10, L = Array.from({length:n}, () => +(c + R.i(-38, 38) / 10).toFixed(1)), m = sum(L) / n, S = sum(L.map(x => sq(x - m))), v = Math.sqrt(S / (n - 1)), w = R.p(['leaf lengths in mm', 'heart rates taken every 10 s, in beats', 'shell widths in mm', 'root lengths in mm']).replace(/^heart.*$/, 'reaction times in ms'); if (v < .5) return this.g(R);
    return {q:`These are ${w}:\n${L.map(x => dp(x, 1)).join(', ')}\nFind the mean and the standard deviation, s = √(Σ(x − x̄)²/(n − 1)).`, a:[Q(m, 'Mean ='), Q(v, 's =')], t:[[[null, Math.sqrt(S / n)], 'Divide by n − 1, not n. On a calculator it’s the s button, not σ.']], s:['Find the mean, then how far each value is from it, squared. (Your calculator can do it: look for s, not σ.)', `Mean = ${n2(m)}`, `Σ(x − x̄)² = ${n2(S)}`, `s = √(${n2(S)} ÷ ${n - 1}) = ${sf(v)}`]};
  }},
  {id:'b-ttest', n:'The t-test', g(R, _, want = R.b()) {   // want: whether it should be significant, so it's as often one as the other
    const [n, cv] = R.p([[10, 2.1], [11, 2.09], [12, 2.07], [15, 2.05], [20, 2.02], [25, 2.01], [30, 2]]), m1 = R.i(120, 480) / 10, s1 = R.i(15, 60) / 10, s2 = R.i(15, 60) / 10, se = Math.sqrt((s1 * s1 + s2 * s2) / n), m2 = +(m1 + R.s() * se * R.i(5, 55) / 10).toFixed(1), t = Math.abs(m1 - m2) / se, yes = t > cv, w = R.p(['the leaves of plants grown in the sun and in the shade', 'the shells of snails from two beaches', 'the wings of birds on two islands', 'the roots of seedlings with and without nitrate']); if (yes !== want || Math.abs(t - cv) < .12 || m1 === m2) return this.g(R, _, want);
    return {q:`This is about the lengths of ${w}. Find t = |x̄₁ − x̄₂|/√(s₁²/n₁ + s₂²/n₂), and say whether the means are significantly different. The critical value at p = 0.05 is ${dp(cv, 2)}.`, tb:[['', 'Mean / mm', 's / mm', 'n'], ['Group 1', dp(m1, 1), dp(s1, 1), String(n)], ['Group 2', dp(m2, 1), dp(s2, 1), String(n)]], a:[Q(t, 't ='), C(['Significant', 'Not significant'], yes ? 0 : 1)], t:[[[Math.abs(m1 - m2) / Math.sqrt((s1 + s2) / n), null], 'Square the standard deviations.']], s:['Put the numbers in, one part at a time. If t is bigger than the critical value, the means are significantly different.', `Difference = ${dp(Math.abs(m1 - m2), 1)}`, `√(${dp(s1, 1)}²/${n} + ${dp(s2, 1)}²/${n}) = ${n2(se)}`, `t = ${dp(Math.abs(m1 - m2), 1)} ÷ ${n2(se)} = ${sf(t)}, which is ${yes ? 'bigger' : 'smaller'} than ${dp(cv, 2)}`, yes ? 'So it’s significant: there’s less than a 5% chance the difference is down to chance' : 'So it isn’t significant: the difference could easily be down to chance']};
  }},
  {id:'b-spear', n:'Spearman’s rank', g(R, _, want = R.b()) {
    const n = R.i(7, 9), cv = {7:.786, 8:.738, 9:.7}[n], a = R.sh(Array.from({length:n}, (_, i) => i + 1)), b = want ? [...a] : R.sh(a), sw = want ? R.i(1, 7) : 0; for (let i = 0; i < sw; i++) { const x = R.i(0, n - 1), y = b.findIndex(v => v === b[x] + 1); if (y >= 0) [b[x], b[y]] = [b[y], b[x]]; } if (R.i(0, 3) === 0) b.forEach((v, i) => { b[i] = n + 1 - v; });
    const S = sum(a.map((x, i) => sq(x - b[i]))), v = 1 - 6 * S / (n * (n * n - 1)), yes = Math.abs(v) > cv; if (!S || yes !== want || Math.abs(Math.abs(v) - cv) < .02 || Math.abs(v) < .02) return this.g(R, _, want); const [x, y] = R.p([['Light', 'Plant cover'], ['Soil moisture', 'Number of worms'], ['Height up the shore', 'Number of limpets']]);
    return {q:`These are the ranks for ${n} sites. Find Spearman’s rank correlation coefficient, rₛ = 1 − 6Σd²/(n(n² − 1)), and say whether the correlation is significant. The critical value at p = 0.05 is ${dp(cv, 3)}.`, tb:[['Site', x, y], ...a.map((v, i) => [String(i + 1), String(v), String(b[i])])], a:[Q(v, 'rₛ ='), C(['Significant', 'Not significant'], yes ? 0 : 1)], t:[[[6 * S / (n * (n * n - 1)), null], 'Take it away from 1.']], s:['d is the difference between the two ranks at each site. Square them, add them up, and put the total in.', `Σd² = ${a.map((v, i) => sq(v - b[i])).join(' + ')} = ${S}`, `rₛ = 1 − 6 × ${S}/(${n} × ${n * n - 1}) = ${sf(v)}`, `${sf(Math.abs(v))} is ${yes ? 'bigger' : 'smaller'} than ${dp(cv, 3)}${v < 0 ? ' (ignore the sign)' : ''}, so ${yes ? `it’s a significant ${v > 0 ? 'positive' : 'negative'} correlation` : 'it isn’t significant'}`]};
  }},
  {id:'b-percent', n:'Percentage change', g(R) {
    const [w, a, b, u] = R.p([['The number of people with malaria in a region goes', R.i(120, 900) * 10, R.i(120, 900) * 10, ''], ['The population of a species of finch goes', R.i(80, 900), R.i(80, 900), ''], ['The mean mass of a wheat crop goes', R.i(45, 95) / 10, R.i(45, 95) / 10, ' tonnes per hectare'], ['Someone’s blood glucose goes', R.i(38, 70) / 10, R.i(52, 110) / 10, ' mmol dm⁻³'], ['The concentration of carbon dioxide in a greenhouse goes', R.i(380, 460), R.i(500, 1100), ' ppm']]), v = 100 * (b - a) / a; if (Math.abs(v) < 4) return this.g(R);
    return {q:`${w} from ${big(a)} to ${big(b)}${u}. Find the percentage change.`, a:Q(v, '', '%'), t:[[Q(100 * (b - a) / b), 'Divide by the value at the start.'], [Q(-v), v < 0 ? 'It’s gone down, so the change is negative.' : 'It’s gone up, so the change is positive.']], s:['Percentage change = change ÷ starting value × 100.', `Change = ${big(b)} − ${big(a)} = ${big(+(b - a).toFixed(1))}`, `${N(+(b - a).toFixed(1))} ÷ ${N(a)} × 100 = ${sf(v)}%`]};
  }},
],

/* ================= On some boards only, or shared by several topics ================= */
extra:[
  {id:'b-q10', n:'Temperature coefficient', g(R) {
    const a = R.i(12, 80) / 10, q = R.i(14, 31) / 10, b = +(a * q).toFixed(1), T = R.p([10, 15, 20, 25, 30]), v = b / a;
    if (R.b()) return {q:`An enzyme’s rate of reaction is ${N(a)} µmol min⁻¹ at ${T} °C and ${N(b)} µmol min⁻¹ at ${T + 10} °C. Find its Q₁₀.`, a:Q(v, 'Q₁₀ ='), t:[[Q(a / b), 'The higher temperature goes on the top.']], s:['Q₁₀ = rate at (T + 10) ÷ rate at T.', `${N(b)} ÷ ${N(a)} = ${sf(v)}`]};
    return {q:`An enzyme has a Q₁₀ of ${N(q)}. Its rate of reaction is ${N(a)} µmol min⁻¹ at ${T} °C. Find its rate at ${T + 20} °C, if it isn’t denatured.`, a:Q(a * q * q, '', 'µmol min⁻¹'), t:[[Q(a * q), 'That’s at 10 °C warmer. It’s 20 °C warmer.'], [Q(a * q * 2), 'Multiply by Q₁₀ once for each 10 °C.']], s:['The rate multiplies by Q₁₀ for every 10 °C.', `20 °C is two lots of 10 °C: ${N(a)} × ${N(q)}²`, `= ${sf(a * q * q)} µmol min⁻¹`]};
  }},
  {id:'b-rq', n:'Respiratory quotient', g(R) {
    if (R.b()) { const [w, f, o, c, q] = R.p([['Glucose', 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', 6, 6], ['Stearic acid', 'C₁₈H₃₆O₂ + 26O₂ → 18CO₂ + 18H₂O', 26, 18], ['Palmitic acid', 'C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O', 23, 16], ['Oleic acid', '2C₁₈H₃₄O₂ + 51O₂ → 36CO₂ + 34H₂O', 51, 36], ['Linoleic acid', 'C₁₈H₃₂O₂ + 25O₂ → 18CO₂ + 16H₂O', 25, 18], ['Myristic acid', 'C₁₄H₂₈O₂ + 20O₂ → 14CO₂ + 14H₂O', 20, 14]]); return {q:`${f}\n${w} is respired. Find its respiratory quotient.`, a:Q(c / o, 'RQ ='), t:c !== o ? [[Q(o / c), 'Carbon dioxide goes on the top.']] : [], s:['RQ = carbon dioxide given out ÷ oxygen taken in.', `${c} ÷ ${o} = ${sf(c / o)}${c === o ? '. Carbohydrates give 1' : '. Fats give about 0.7'}`]}; }
    const o = R.i(120, 640) / 10, q = R.i(70, 100) / 100, c = +(o * q).toFixed(1), v = c / o; return {q:`Some germinating seeds take in ${N(o)} cm³ of oxygen and give out ${N(c)} cm³ of carbon dioxide in an hour. Find their respiratory quotient.`, a:Q(v, 'RQ ='), t:[[Q(o / c), 'Carbon dioxide goes on the top.']], s:['RQ = carbon dioxide given out ÷ oxygen taken in.', `${N(c)} ÷ ${N(o)} = ${sf(v)}`]};
  }},
  {id:'b-growth', n:'Bacteria doubling', g(R) {
    const N0 = R.i(12, 95) * 10 ** R.i(1, 3), g = R.p([15, 20, 30, 40, 60]), n = R.i(3, 14), t = n * g, v = N0 * 2 ** n, H = Math.floor(t / 60), M = t % 60, tm = and([H && `${H} hour${H > 1 ? 's' : ''}`, M && `${M} minutes`].filter(Boolean));
    if (R.b()) return {q:`A culture has ${big(N0)} bacteria, and the number doubles every ${g} minutes. How many are there after ${tm}?`, a:Q(v), t:[[Q(N0 * 2 * n), 'It doubles each time, so multiply by 2 to the power of the number of divisions.']], s:['Find how many times they divide, n, then multiply by 2ⁿ.', `${t} ÷ ${g} = ${n} divisions`, `${big(N0)} × 2${up(n)} = ${sci(v)}`]};
    const N1 = +(N0 * 2 ** n * R.i(80, 120) / 100).toPrecision(2), k = Math.log10(N1 / N0) / Math.log10(2), v2 = t / k; return {q:`In ${tm}, a culture grows from ${sci(N0, 2)} to ${sci(N1, 2)} bacteria. Find the mean time it takes to double, in minutes.`, a:Q(t / (Math.log2(N1 / N0)), '', 'minutes'), s:['Find the number of divisions from n = log(end ÷ start) ÷ log 2. Then divide the time by it.', `n = log(${sf(N1 / N0, 4)}) ÷ log 2 = ${n2(k)}`, `${t} ÷ ${n2(k)} = ${sf(v2)} minutes`]};
  }},
  {id:'b-growthk', n:'Growth rate constant', g(R) {
    const a = +(R.i(11, 95) / 10 * 10 ** R.i(3, 5)).toPrecision(2), t = R.i(2, 9), b = +(a * 2 ** (t * R.i(8, 26) / 10)).toPrecision(2), v = (Math.log10(b) - Math.log10(a)) / (.301 * t);
    return {q:`A culture grows from ${sci(a, 2)} to ${sci(b, 2)} cells per cm³ in ${t} hours. Find its exponential growth rate constant, k = (log₁₀Nₜ − log₁₀N₀)/(0.301 × t).`, a:Q(v, 'k =', 'h⁻¹'), t:[[Q(Math.log(b / a) / (.301 * t)), 'Use log to base 10, not ln.']], s:['Put the numbers in. k is how many times the culture doubles in an hour.', `log₁₀(${sci(b, 2)}) = ${n2(Math.log10(b))} and log₁₀(${sci(a, 2)}) = ${n2(Math.log10(a))}`, `(${n2(Math.log10(b))} − ${n2(Math.log10(a))}) ÷ (0.301 × ${t}) = ${sf(v)} h⁻¹`]};
  }},
  {id:'b-psi', n:'Water potential', g(R) {
    const p = R.i(2, 14) * 50, o = -R.i(Math.ceil(p / 50) + 1, 30) * 50, w = p + o; const k = R.i(0, 2), T = ['water potential', 'pressure potential (turgor pressure)', 'solute (osmotic) potential'], L = [w, p, o], S = x => x > 0 ? '+' + N(x) : N(x), oth = [0, 1, 2].filter(i => i !== k); if (w === 0 || Math.abs(L[k]) === Math.abs(L[oth[0]])) return this.g(R);
    return {q:`A plant cell has a ${T[oth[0]]} of ${S(L[oth[0]])} kPa and a ${T[oth[1]]} of ${S(L[oth[1]])} kPa. Find its ${T[k]}.`, a:X(N(L[k]), '', {u:'kPa', s:S(L[k])}), t:[[X(N(-L[k])), 'Check the sign.']], s:['Water potential = pressure potential + solute potential. The solute potential is always negative.', k === 0 ? `${S(p)} + (${N(o)}) = ${S(w)} kPa` : k === 1 ? `Pressure potential = ${N(w)} − (${N(o)}) = ${S(p)} kPa` : `Solute potential = ${N(w)} − ${p} = ${N(o)} kPa`]};
  }},
  {id:'b-bmi', n:'BMI and waist-to-hip ratio', g(R) {
    if (R.b()) { const h = R.i(152, 194) / 100, m = R.i(48, 112), v = m / h / h, C_ = ['Underweight', 'Healthy weight', 'Overweight', 'Obese'], i = v < 18.5 ? 0 : v < 25 ? 1 : v < 30 ? 2 : 3; if ([18.5, 25, 30].some(x => Math.abs(v - x) < .4)) return this.g(R); return {q:`Someone has a mass of ${m} kg and is ${dp(h, 2)} m tall. Find their BMI, and the category it falls in.`, tb:[['BMI', 'Category'], ['Below 18.5', C_[0]], ['18.5 to 24.9', C_[1]], ['25 to 29.9', C_[2]], ['30 and over', C_[3]]], a:[Q(v, 'BMI =', 'kg m⁻²'), C(C_, i)], t:[[[m / h, null], 'Square the height.']], s:['BMI = mass in kg ÷ (height in m)².', `${m} ÷ ${dp(h, 2)}² = ${sf(v)} kg m⁻²`, `That’s in the “${C_[i].toLowerCase()}” range`]}; }
    const w = R.i(66, 112), p = R.i(86, 118); return {q:`Someone’s waist measures ${w} cm and their hips measure ${p} cm. Find their waist-to-hip ratio.`, a:Q(w / p), t:[[Q(p / w), 'It’s waist ÷ hips.']], s:['Waist-to-hip ratio = waist ÷ hips.', `${w} ÷ ${p} = ${sf(w / p)}`]};
  }},
],
};

/* the topics on AQA that use a kind from somewhere else as well as their own */
export const also = {
  'bi-digestion-and-absorption':'b-sav',
  'bi-genetic-diversity-and-adaptation':'b-sd b-ttest',
  'bi-biodiversity-and-classification':'b-ttest b-spear',
  'bi-populations-in-ecosystems':'b-spear b-ttest b-growth',
  'bi-cell-structure':'b-percent',
  'bi-photosynthesis':'b-percent',
  'bi-homeostasis':'b-calib b-dilute',
  'bi-required-practicals-12':'b-eye b-dilute b-mass b-calib b-rate b-potometer',
};
/* which kinds each topic has on the other boards */
export const lent = {
  'edexcel-a':{
    'bi-lifestyle-health-and-risk':'b-bmi b-cardiac b-percent',
    'bi-genes-and-health':'b-sav b-rate b-bases b-mrna b-cross',
    'bi-voice-of-the-genome':'b-mag b-eye b-mitosis b-meiosis',
    'bi-biodiversity-and-natural-resources':'b-simpson b-hardy b-serial',
    'bi-on-the-wild-side':'b-npp b-light b-rf b-percent b-spear',
    'bi-immunity-infection-and-forensics':'b-pcr b-growth b-serial',
    'bi-run-for-your-life':'b-cardiac b-lungs b-respiro b-rq b-sarco',
    'bi-grey-matter':'b-nerve b-ttest',
    'bi-core-practicals':'b-dilute b-calib b-mitosis b-sd b-ttest b-spear b-respiro'},
  'edexcel-b':{
    'bi-biological-molecules':'b-rate b-q10 b-bases b-mrna b-calib',
    'bi-cells-viruses-and-reproduction-of-living-things':'b-mag b-eye b-mitosis b-meiosis',
    'bi-classification-and-biodiversity':'b-simpson b-spear b-ttest',
    'bi-exchange-and-transport':'b-sav b-psi b-mass b-dilute b-cardiac b-oxygen b-potometer',
    'bi-energy-for-biological-processes':'b-respiro b-rq b-light b-rf',
    'bi-microbiology-and-pathogens':'b-serial b-growth b-growthk',
    'bi-modern-genetics':'b-pcr',
    'bi-origins-of-genetic-variation':'b-cross b-chi b-hardy',
    'bi-control-systems':'b-nerve b-kidney',
    'bi-ecosystems':'b-npp b-quadrat b-lincoln b-spear',
    'bi-core-practicals-16':'b-dilute b-calib b-serial b-sd b-ttest b-potometer'},
  ocr:{
    'bi-cell-structure':'b-mag b-eye b-percent',
    'bi-biological-molecules':'b-calib b-rf',
    'bi-nucleotides-and-nucleic-acids':'b-bases b-mrna',
    'bi-enzymes':'b-rate b-q10',
    'bi-biological-membranes':'b-mass b-dilute',
    'bi-cell-division-diversity-and-organisation':'b-mitosis b-meiosis',
    'bi-exchange-surfaces':'b-sav b-lungs',
    'bi-transport-in-animals':'b-cardiac b-oxygen',
    'bi-transport-in-plants':'b-potometer',
    'bi-communication-and-homeostasis':'b-percent',
    'bi-excretion':'b-kidney',
    'bi-neuronal-communication':'b-nerve',
    'bi-plant-and-animal-responses':'b-sarco',
    'bi-photosynthesis':'b-light b-rf',
    'bi-respiration':'b-respiro b-rq',
    'bi-biodiversity':'b-simpson b-quadrat',
    'bi-classification-and-evolution':'b-sd b-ttest b-spear',
    'bi-patterns-of-inheritance':'b-cross b-chi b-hardy',
    'bi-manipulating-genomes':'b-pcr',
    'bi-cloning-and-biotechnology':'b-growth b-serial',
    'bi-ecosystems':'b-npp',
    'bi-populations-and-sustainability':'b-lincoln b-quadrat',
    'bi-practical-skills-pag':'b-dilute b-calib b-sd b-ttest b-spear b-serial'},
};
