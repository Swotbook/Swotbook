/* Quick practice for Physics, laid out like practice-maths.js: {id, n: what it practises, g: R => question}. The numbers are
   new every time. Topics are AQA's; `lent` at the bottom says which kinds each topic has on the other boards.
   o is the option a kind belongs to. d is the data it needs, as the data sheet gives it. Ids are saved with your results, so
   never change one. */
import { X, V, Q, P, C, N, sf, sci, sci4, r4, eng, eng4, dp, up, big, rad, deg, and } from '../gen.js';

const PI = Math.PI, c = 3e8, h = 6.63e-34, e = 1.6e-19, g = 9.81, Me = 9.11e-31, Mp = 1.67e-27, BigG = 6.67e-11, NA = 6.02e23, Rg = 8.31, kB = 1.38e-23, E0 = 8.85e-12, SB = 5.67e-8;
const DATA = {c:'c = 3.00 × 10⁸ m s⁻¹', h:'h = 6.63 × 10⁻³⁴ J s', e:'e = 1.60 × 10⁻¹⁹ C', g:'g = 9.81 m s⁻²', me:'mass of an electron = 9.11 × 10⁻³¹ kg', mp:'mass of a proton = 1.67 × 10⁻²⁷ kg', mn:'mass of a proton or neutron = 1.67 × 10⁻²⁷ kg', G:'G = 6.67 × 10⁻¹¹ N m² kg⁻²', NA:'N_A = 6.02 × 10²³ mol⁻¹', R:'R = 8.31 J mol⁻¹ K⁻¹', k:'k = 1.38 × 10⁻²³ J K⁻¹', E0:'ε₀ = 8.85 × 10⁻¹² F m⁻¹', SB:'σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴', u:'1 u = 931.5 MeV', eV:'1 eV = 1.60 × 10⁻¹⁹ J', H:'H = 65 km s⁻¹ Mpc⁻¹', cw:'specific heat capacity of water = 4200 J kg⁻¹ K⁻¹', wien:'λT = 2.90 × 10⁻³ m K'};
const K = s => s.split(' ').map(k => DATA[k]).join(', ');
const nz = v => v < 0 ? `(${N(v)})` : N(v);
/* a random number to n figures with a power of ten: [3.2e-6, "3.2 × 10⁻⁶"] */
const pow10 = (R, lo, hi, p, dps = 1) => { const m = R.d(lo, hi, dps); return [m * 10 ** p, `${N(m)} × 10${up(p)}`]; };

export default {

/* ================= Measurements ================= */
'ph-measurements-and-their-errors':[
  {id:'p-units', n:'Change the units', g(R) {
    const a = R.i(210, 980), b = R.d(1.1, 9.8), [q, v, u, how] = R.p([
      [`${a} nm in metres`, a * 1e-9, 'm', `nano means × 10⁻⁹, so it’s ${a} × 10⁻⁹ = ${sci(a * 1e-9)} m`],
      [`${N(b)} mm² in m²`, b * 1e-6, 'm²', `1 mm² is (10⁻³)² = 10⁻⁶ m², so it’s ${N(b)} × 10⁻⁶ m²`],
      [`${a} cm³ in m³`, a * 1e-6, 'm³', `1 cm³ is (10⁻²)³ = 10⁻⁶ m³, so it’s ${a} × 10⁻⁶ = ${sci(a * 1e-6)} m³`],
      [`${N(b * 10)} km h⁻¹ in m s⁻¹`, b * 10 / 3.6, 'm s⁻¹', `× 1000 for metres, ÷ 3600 for seconds: ${N(b * 10)} ÷ 3.6 = ${sf(b * 10 / 3.6)} m s⁻¹`],
      [`${N(b)} kWh in joules`, b * 3.6e6, 'J', `1 kWh is 1000 W for 3600 s = 3.6 × 10⁶ J, so it’s ${sci(b * 3.6e6)} J`],
      [`${N(b)} MeV in joules`, b * 1.6e-13, 'J', `1 MeV = 10⁶ × 1.60 × 10⁻¹⁹ J, so it’s ${N(b)} × 1.60 × 10⁻¹³ = ${sci(b * 1.6e-13)} J`],
      [`${N(b)} × 10⁻¹⁹ J in eV`, b / 1.6, 'eV', `Divide by 1.60 × 10⁻¹⁹: ${N(b)} ÷ 1.60 = ${sf(b / 1.6)} eV`],
      [`${N(b)} g cm⁻³ in kg m⁻³`, b * 1000, 'kg m⁻³', `÷ 1000 for kg, and 1 m³ is 10⁶ cm³: ${N(b)} × 10⁶ ÷ 1000 = ${N(b * 1000)} kg m⁻³`],
      [`${a} GPa in Pa`, a * 1e9, 'Pa', `giga means × 10⁹, so it’s ${a} × 10⁹ = ${sci(a * 1e9)} Pa`],
      [`${a} µF in farads`, a * 1e-6, 'F', `micro means × 10⁻⁶, so it’s ${a} × 10⁻⁶ = ${sci(a * 1e-6)} F`],
      [`${N(b)} days in seconds`, b * 86400, 's', `1 day is 24 × 60 × 60 = 86400 s, so it’s ${sci(b * 86400)} s`],
      [`a power of ${a} mW in watts`, a / 1000, 'W', `milli means × 10⁻³, so it’s ${a} ÷ 1000 = ${N(a / 1000)} W`]]);
    return {q:`Write ${q}.`, a:Q(v, '', u), d:/eV/.test(q) ? K('eV') : '', s:['Write down what the prefix or unit means as a power of ten, then multiply. Square it for areas and cube it for volumes.', how]};
  }},
  {id:'p-base', n:'Base units', g(R) {
    const L = R.sh([['force', 'kg m s⁻²', 'F = ma: kg × m s⁻²'], ['energy', 'kg m² s⁻²', 'Work = force × distance: kg m s⁻² × m'], ['power', 'kg m² s⁻³', 'Power = energy ÷ time: kg m² s⁻² ÷ s'], ['pressure', 'kg m⁻¹ s⁻²', 'Pressure = force ÷ area: kg m s⁻² ÷ m²'], ['charge', 'A s', 'Q = It: A × s'], ['potential difference', 'kg m² s⁻³ A⁻¹', 'V = W/Q: kg m² s⁻² ÷ (A s)'], ['resistance', 'kg m² s⁻³ A⁻²', 'R = V/I: kg m² s⁻³ A⁻¹ ÷ A'], ['the stiffness of a spring', 'kg s⁻²', 'k = F/ΔL: kg m s⁻² ÷ m'], ['momentum', 'kg m s⁻¹', 'p = mv: kg × m s⁻¹'], ['specific heat capacity', 'm² s⁻² K⁻¹', 'c = Q/(mΔθ): kg m² s⁻² ÷ (kg K)'], ['the gravitational constant, G', 'kg⁻¹ m³ s⁻²', 'G = Fr²/(m₁m₂): kg m s⁻² × m² ÷ kg²'], ['resistivity', 'kg m³ s⁻³ A⁻²', 'ρ = RA/L: kg m² s⁻³ A⁻² × m² ÷ m'], ['magnetic flux density', 'kg s⁻² A⁻¹', 'B = F/(Il): kg m s⁻² ÷ (A m)'], ['electric field strength', 'kg m s⁻³ A⁻¹', 'E = F/Q: kg m s⁻² ÷ (A s)']]), [w, u, how] = L[0];
    return {q:`What are the base units of ${w}?`, a:P(R, [u, L[1][1], L[2][1], L[3][1]]), s:['Think of an equation it’s in, then swap each quantity for its base units.', how, `= ${u}`]};
  }},
  {id:'p-pct', n:'Percentage uncertainty', g(R) {
    const [w, lo, hi, dps, un, u] = R.p([['the diameter of a wire', .21, .95, 2, .01, 'mm'], ['the length of a pencil', 112, 188, 0, 1, 'mm'], ['a current', .21, .95, 2, .01, 'A'], ['a temperature rise', 11, 48, 0, 1, '°C'], ['a mass', 12.3, 96.5, 1, .1, 'g'], ['a potential difference', 1.1, 5.9, 1, .1, 'V'], ['a time', 2.1, 9.8, 1, .2, 's'], ['the width of a block', 15.2, 48.8, 1, .1, 'mm']]), v = R.d(lo, hi, dps);
    return {q:`A student measures ${w} as ${dp(v, dps)} ${u}, with an uncertainty of ±${N(un)} ${u}. Find the percentage uncertainty.`, a:Q(100 * un / v, '', '%'), s:['Percentage uncertainty = uncertainty ÷ value × 100.', `${N(un)} ÷ ${dp(v, dps)} × 100 = ${sf(100 * un / v, 2)}%`]};
  }},
  {id:'p-mean', n:'Repeat readings', g(R) {
    const b = R.i(110, 480), o = R.till(() => [0, 1, 2, 3, 4].map(() => R.i(-4, 4)), o => o.reduce((a, b) => a + b, 0) % 5 === 0 && (Math.max(...o) - Math.min(...o)) % 2 === 0 && Math.max(...o) - Math.min(...o) > 1), L = o.map(x => (b + x) / 100), m = L.reduce((a, b) => a + b, 0) / 5, r = Math.max(...L) - Math.min(...L);
    return {q:`Five readings of the same time are ${and(L.map(x => dp(x, 2)))} s. Find the mean, and its uncertainty (half the range).`, a:[V(m, 'Mean =', 's', {dp:2}), V(r / 2, '±', 's', {dp:2})], t:[[[null, r], 'That’s the whole range. The uncertainty is half of it.']], s:['Add them up and divide by five. The range is the biggest take away the smallest.', `Mean = ${N(L.reduce((a, b) => a + b, 0))}/5 = ${dp(m, 2)} s`, `Half the range = (${dp(Math.max(...L), 2)} − ${dp(Math.min(...L), 2)})/2 = ${dp(r / 2, 2)} s`]};
  }},
  {id:'p-combine', n:'Combine uncertainties', g(R) {
    const [say, r, u, A, B] = R.p([['Resistance is found from R = V/I.', 'R', 'Ω', ['V', 1], ['I', 1]], ['Kinetic energy is found from E = ½mv².', 'E', 'J', ['m', 1], ['v', 2]], ['Free-fall acceleration is found from g = 4π²L/T².', 'g', 'm s⁻²', ['L', 1], ['T', 2]], ['The density of a cube is found from ρ = m/x³.', 'ρ', 'kg m⁻³', ['m', 1], ['x', 3]], ['The power in a resistor is found from P = I²R.', 'P', 'W', ['R', 1], ['I', 2]], ['The energy stored in a capacitor is found from E = ½CV².', 'E', 'J', ['C', 1], ['V', 2]], ['The speed of a wave is found from v = fλ.', 'v', 'm s⁻¹', ['f', 1], ['λ', 1]]]), p = R.d(.5, 4), q = R.d(.5, 4), T = A[1] * p + B[1] * q, v = r === 'g' ? 9.8 : r === 'ρ' ? R.i(24, 89) * 100 : R.i(12, 95);
    return {q:`${say} The percentage uncertainty in ${A[0]} is ${N(p)}% and in ${B[0]} it’s ${N(q)}%. ${r} works out as ${N(v)} ${u}. Find the percentage uncertainty in ${r}, then its absolute uncertainty.`, a:[Q(T, '', '%'), Q(T * v / 100, '±', u)], t:[...(B[1] > 1 ? [[[p + q, null], `${B[0]} is ${B[1] === 2 ? 'squared' : 'cubed'}, so its percentage uncertainty counts ${B[1] === 2 ? 'twice' : 'three times'}.`]] : []), [[Math.abs(p - q), null], 'Always add percentage uncertainties, even when you’re dividing.']], s:['Add the percentage uncertainties, whether you multiply or divide. A power multiplies the percentage.', `${N(p)} + ${B[1] > 1 ? `${B[1]} × ` : ''}${N(q)} = ${N(T)}%`, `${N(T)}% of ${N(v)} = ${sf(T * v / 100)} ${u}`]};
  }},
],

/* ================= Particles and quantum ================= */
'ph-particles-and-radiation':[
  {id:'p-photon', n:'Photon energy', g(R) {
    const k = R.i(0, 2), l = R.i(220, 720), E = r4(h * c / (l * 1e-9)), W = R.d(.5, 5);
    if (k === 0) return {q:`Find the energy of a photon of wavelength ${l} nm, in joules and in electronvolts.`, d:K('h c eV'), a:[Q(E, 'E =', 'J'), Q(E / e, 'E =', 'eV')], s:['E = hc/λ. Then divide by 1.60 × 10⁻¹⁹ to get eV.', `E = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ (${l} × 10⁻⁹) = ${sci4(E)} J`, `${sci4(E)} ÷ (1.60 × 10⁻¹⁹) = ${sf(E / e)} eV`]};
    if (k === 1) return {q:`A laser gives out ${N(W)} mW of light with a wavelength of ${l} nm. How many photons does it give out each second?`, d:K('h c'), a:Q(W * 1e-3 / E, '', 'photons'), s:['Work out the energy of one photon, then see how many fit into the energy given out each second.', `One photon: hc/λ = ${sci4(E)} J`, `Each second: ${N(W)} × 10⁻³ ÷ (${sci4(E)}) = ${sci(W * 1e-3 / E)}`]};
    const V0 = R.d(1.8, 9.5), E1 = r4(V0 * e), L0 = h * c / E1; return {q:`A photon has an energy of ${N(V0)} eV. Find its wavelength.`, d:K('h c eV'), a:Q(L0, '', 'm'), t:[[Q(h * c / V0), 'Change the energy into joules first.']], s:['Change eV to J first, then rearrange E = hc/λ.', `E = ${N(V0)} × 1.60 × 10⁻¹⁹ = ${sci4(E1)} J`, `λ = hc/E = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ (${sci4(E1)}) = ${sci(L0)} m`]};
  }},
  {id:'p-photoel', n:'The photoelectric effect', g(R) {
    const [metal, w] = R.p([['sodium', 2.3], ['calcium', 2.9], ['zinc', 4.3], ['magnesium', 3.7], ['caesium', 2.1], ['aluminium', 4.1], ['potassium', 2.2]]), f = R.d((w + .8) * e / h / 1e15, 2.6, 2), E = r4(h * f * 1e15), W = r4(w * e), ke = r4(E - W), k = R.i(0, 2);
    if (k === 0) return {q:`The work function of ${metal} is ${N(w)} eV. Find its threshold frequency.`, d:K('h eV'), a:Q(W / h, '', 'Hz'), t:[[Q(w / h), 'Change the work function into joules first.']], s:['At the threshold frequency, a photon has just enough energy to free an electron: hf = φ.', `φ = ${N(w)} × 1.60 × 10⁻¹⁹ = ${sci4(W)} J`, `f = ${sci4(W)} ÷ (6.63 × 10⁻³⁴) = ${sci(W / h)} Hz`]};
    const work = [`Photon energy: hf = 6.63 × 10⁻³⁴ × ${N(f)} × 10¹⁵ = ${sci(E, 4)} J`, `Work function: ${N(w)} × 1.60 × 10⁻¹⁹ = ${sci(W, 4)} J`, `Most kinetic energy = ${sci(E, 4)} − ${sci(W, 4)} = ${sci(ke, 4)} J`];
    if (k === 1) return {q:`Radiation of frequency ${N(f)} × 10¹⁵ Hz shines on ${metal}, which has a work function of ${N(w)} eV. Find the maximum kinetic energy of the electrons that come out.`, d:K('h eV'), a:Q(ke, '', 'J'), t:[[Q(E), 'That’s the photon’s energy. Take away the work function.'], [Q(E + W), 'The electron uses up the work function getting out, so take it away.']], s:['Einstein’s equation: hf = φ + Eₖ. Work in joules.', ...work]};
    return {q:`Radiation of frequency ${N(f)} × 10¹⁵ Hz shines on ${metal}, which has a work function of ${N(w)} eV. Find the stopping potential.`, d:K('h e'), a:Q(ke / e, '', 'V'), t:[[Q(E / e), 'Take away the work function first.']], s:['Find the maximum kinetic energy first. The stopping potential takes all of it away: eV = Eₖ.', ...work, `V = ${sci(ke, 4)} ÷ (1.60 × 10⁻¹⁹) = ${sf(ke / e)} V`]};
  }},
  {id:'p-levels', n:'Energy levels', g(R) {
    const L = [-13.6, -3.4, -1.51, -.85, -.54], [i, j] = R.di(2, 0, 4), dE = L[j] - L[i], J = dE * e, l = h * c / J;
    return {q:`Some of hydrogen’s energy levels are ${and(L.map(x => N(x)))} eV. An electron drops from ${N(L[j])} eV to ${N(L[i])} eV. Find the energy of the photon, and its wavelength.`, d:K('h c eV'), a:[Q(J, 'E =', 'J'), Q(l, 'λ =', 'm')], t:[[[dE, null], 'That’s in eV. Change it into joules.']], s:['The photon carries away the difference between the two levels.', `Difference = ${N(L[j])} − (${N(L[i])}) = ${N(dE)} eV`, `E = ${N(dE)} × 1.60 × 10⁻¹⁹ = ${sci(J)} J`, `λ = hc/E = ${sci(l)} m`]};
  }},
  {id:'p-debroglie', n:'De Broglie wavelength', g(R) {
    const [w, m, ms, key, p] = R.p([['An electron', Me, '9.11 × 10⁻³¹', 'me', 6], ['An electron', Me, '9.11 × 10⁻³¹', 'me', 7], ['A proton', Mp, '1.67 × 10⁻²⁷', 'mp', 5], ['A neutron', Mp, '1.67 × 10⁻²⁷', 'mn', 3]]), [v, vs] = pow10(R, 1.1, 9.5, p === 7 ? 6 : p), mv = r4(m * v), l = h / mv;
    if (R.b()) return {q:`${w} is moving at ${vs} m s⁻¹. Find its de Broglie wavelength.`, d:K('h ' + key), a:Q(l, '', 'm'), s:['λ = h/(mv).', `mv = ${ms} × ${vs} = ${sci4(mv)} kg m s⁻¹`, `λ = 6.63 × 10⁻³⁴ ÷ (${sci4(mv)}) = ${sci(l)} m`]};
    const [L0, ls] = pow10(R, 1.1, 9.5, p > 5 ? -10 : p === 5 ? -13 : -10), v0 = h / (m * L0); return {q:`${w} has a de Broglie wavelength of ${ls} m. Find its speed.`, d:K('h ' + key), a:Q(v0, '', 'm s⁻¹'), s:['Rearrange λ = h/(mv) for v.', `v = h/(mλ) = 6.63 × 10⁻³⁴ ÷ (${ms} × ${ls})`, `= ${eng(v0)} m s⁻¹`]};
  }},
  {id:'p-specific', n:'Specific charge', g(R) {
    if (R.b()) { const [w, A, Z] = R.p([['helium-4', 4, 2], ['lithium-7', 7, 3], ['carbon-12', 12, 6], ['oxygen-16', 16, 8], ['sodium-23', 23, 11], ['aluminium-27', 27, 13], ['chlorine-35', 35, 17], ['iron-56', 56, 26], ['copper-63', 63, 29], ['gold-197', 197, 79], ['uranium-238', 238, 92]]), C0 = r4(Z * e), M0 = r4(A * Mp), v = C0 / M0; return {q:`A nucleus of ${w} has ${Z} protons. Find its specific charge.`, d:K('e mn'), a:Q(v, '', 'C kg⁻¹'), s:['Specific charge = charge ÷ mass. The mass comes from all the nucleons.', `Charge = ${Z} × 1.60 × 10⁻¹⁹ = ${sci4(C0)} C`, `Mass = ${A} × 1.67 × 10⁻²⁷ = ${sci4(M0)} kg`, `${sci4(C0)} ÷ (${sci4(M0)}) = ${sci(v)} C kg⁻¹`]}; }
    const [w, A, Z, n] = R.p([['sodium-23', 23, 11, 1], ['magnesium-24', 24, 12, 2], ['aluminium-27', 27, 13, 3], ['potassium-39', 39, 19, 1], ['calcium-40', 40, 20, 2], ['copper-63', 63, 29, 2], ['lithium-7', 7, 3, 1]]), M0 = r4(A * Mp), v = n * e / M0; return {q:`A ${w} atom loses ${n === 1 ? 'one electron' : n === 2 ? 'two electrons' : 'three electrons'} to make an ion. It has ${Z} protons. Find the specific charge of the ion.`, d:K('e mn'), a:Q(v, '', 'C kg⁻¹'), t:[[Q(Z * e / (A * Mp)), `That’s for the bare nucleus. The ion’s charge is only ${n === 1 ? '1' : n} × e.`]], s:['Specific charge = charge ÷ mass. The charge is what’s left over after losing the electrons.', `Charge = ${n} × 1.60 × 10⁻¹⁹ = ${sci(n * e)} C`, `Mass = ${A} × 1.67 × 10⁻²⁷ = ${sci4(M0)} kg (electrons hardly count)`, `${sci(n * e)} ÷ (${sci4(M0)}) = ${sci(v)} C kg⁻¹`]};
  }},
  {id:'p-annihilate', n:'Pair production and annihilation', g(R) {
    const [w, a, m, un] = R.p([['an electron and a positron', 'Each', .511, 'electron'], ['a muon and an antimuon', 'Each', 105.7, 'muon'], ['a proton and an antiproton', 'Each', 938, 'proton'], ['a pion and its antiparticle', 'Each', 139.6, 'pion']]), J = r4(m * 1e6 * e), J2 = r4(2 * m * 1e6 * e);
    if (R.b()) return {q:`A photon turns into ${w}. ${a} has a rest energy of ${N(m)} MeV. Find the lowest frequency the photon could have.`, d:K('h eV'), a:Q(J2 / h, '', 'Hz'), t:[[Q(J / h), 'It has to make two particles, so it needs twice that energy.']], s:['The photon has to supply the rest energy of both particles.', `E = 2 × ${N(m)} × 10⁶ × 1.60 × 10⁻¹⁹ = ${sci4(J2)} J`, `f = E/h = ${sci4(J2)} ÷ (6.63 × 10⁻³⁴) = ${sci(J2 / h)} Hz`]};
    return {q:`${w[0].toUpperCase() + w.slice(1)} meet, hardly moving, and turn into two identical photons. ${a} has a rest energy of ${N(m)} MeV. Find the wavelength of each photon.`, d:K('h c eV'), a:Q(h * c / J, '', 'm'), t:[[Q(h * c / (2 * J)), 'The energy is shared between two photons.']], s:['The two rest energies are shared between two photons, so each photon gets one particle’s worth.', `E = ${N(m)} × 10⁶ × 1.60 × 10⁻¹⁹ = ${sci4(J)} J`, `λ = hc/E = ${sci(h * c / J)} m`]};
  }},
  {id:'p-quarks', n:'Charge from the quarks', g(R) {
    const Qn = {up:2, down:-1, strange:-1}, k = R.i(0, 2), an = R.b(), L = k === 2 ? [R.p(['up', 'down', 'strange']), 'anti-' + R.p(['up', 'down', 'strange'])] : [0, 1, 2].map(() => (an ? 'anti-' : '') + R.p(['up', 'down', 'strange'])), q = L.map(x => x.startsWith('anti-') ? -Qn[x.slice(5)] : Qn[x]), T = q.reduce((a, b) => a + b, 0) / 3, f = v => v === 2 ? '2/3' : v === -2 ? '−2/3' : v === 1 ? '1/3' : '−1/3';
    return {q:`A particle is made of ${k === 2 ? and(L.map(x => (/^[aeiou]/.test(x) ? 'an ' : 'a ') + x)) + ' quark' : and(L) + ' quarks'}. Find its charge, in units of e.`, a:X(N(T), 'Charge ='), s:['Up is +2/3. Down and strange are −1/3. Antiquarks have the opposite charge.', `${f(q[0])}${q.slice(1).map(v => (v < 0 ? ' − ' : ' + ') + f(Math.abs(v))).join('')} = ${N(T)}`]};
  }},
  {id:'p-laws', n:'Can it happen?', g(R) {
    const O = ['It can happen', 'Charge isn’t conserved', 'Baryon number isn’t conserved', 'Lepton number isn’t conserved'], [q, i, why] = R.p([
      ['n → p + e⁻ + electron antineutrino', 0, 'Charge: 0 = 1 − 1. Baryon number: 1 = 1. Lepton number: 0 = 1 − 1. This is beta-minus decay.'],
      ['p → n + e⁺ + electron neutrino', 0, 'Charge: 1 = 0 + 1. Baryon number: 1 = 1. Lepton number: 0 = −1 + 1. This is beta-plus decay, inside a nucleus.'],
      ['p + e⁻ → n + electron neutrino', 0, 'Charge: 1 − 1 = 0. Baryon number: 1 = 1. Lepton number: 1 = 1. This is electron capture.'],
      ['n → p + e⁻', 3, 'Lepton number is 0 before and 1 after. It needs an electron antineutrino as well.'],
      ['p → n + e⁺', 3, 'Lepton number is 0 before and −1 after. It needs an electron neutrino as well.'],
      ['p + p → p + p + n', 2, 'Baryon number is 2 before and 3 after.'],
      ['p + p → p + n + π⁺', 0, 'Charge: 2 = 1 + 0 + 1. Baryon number: 2 = 2, as a pion has none.'],
      ['p + p → p + p + π⁺', 1, 'Charge is 2 before and 3 after.'],
      ['p + p → p + π⁺', 2, 'Charge is fine, but baryon number is 2 before and 1 after: a pion has none.'],
      ['π⁻ + p → n + π⁰', 0, 'Charge: −1 + 1 = 0. Baryon number: 1 = 1.'],
      ['π⁻ + p → n + π⁺', 1, 'Charge is 0 before and +1 after.'],
      ['p → π⁺ + π⁰', 2, 'Baryon number is 1 before and 0 after.'],
      ['μ⁻ → e⁻ + electron antineutrino + muon neutrino', 0, 'Charge: −1 = −1. Muon lepton number: 1 = 1. Electron lepton number: 0 = 1 − 1.'],
      ['μ⁻ → e⁻ + muon neutrino', 3, 'There’s 1 lepton before and 2 after. It needs an electron antineutrino as well.'],
      ['π⁺ → μ⁺ + muon neutrino', 0, 'Charge: 1 = 1. Lepton number: 0 = −1 + 1.'],
      ['π⁻ → μ⁻ + muon neutrino', 3, 'Lepton number is 0 before and 2 after. It should be a muon antineutrino.']]);
    return {q:`${q}\nCan this happen? If not, what goes wrong?`, a:C(O, i), s:['Add up the charge, the baryon number and the lepton number on each side. Antiparticles count as minus.', why]};
  }},
  {id:'p-strange', n:'Baryon number and strangeness', g(R) {
    const k = R.i(0, 2), an = R.b(), n = () => R.p(['up', 'down', 'strange', 'strange']), L = R.till(() => k === 2 ? [n(), 'anti-' + n()] : [0, 1, 2].map(() => (an ? 'anti-' : '') + n()), L => L.some(x => /strange/.test(x))), B = k === 2 ? 0 : an ? -1 : 1, S0 = L.reduce((a, x) => a + (x === 'strange' ? -1 : x === 'anti-strange' ? 1 : 0), 0);
    return {q:`A particle is made of ${k === 2 ? and(L.map(x => (/^[aeiou]/.test(x) ? 'an ' : 'a ') + x)) + ' quark' : and(L) + ' quarks'}. Find its baryon number and its strangeness.`, a:[X(N(B), 'Baryon number ='), X(N(S0), 'Strangeness =')], t:S0 ? [[[null, -S0], 'A strange quark has strangeness −1, and an anti-strange quark +1.']] : [], s:['Each quark has baryon number 1/3. A strange quark has strangeness −1. Antiquarks are the opposite.', `Baryon number: ${k === 2 ? '1/3 − 1/3 = 0' : an ? '3 × (−1/3) = −1' : '3 × 1/3 = 1'}`, `Strangeness: ${N(S0)}`]};
  }},
],

/* ================= Waves ================= */
'ph-waves':[
  {id:'p-phase', n:'Wavelength and phase difference', g(R) {
    const v = R.i(3, 34) * 10, f = R.i(20, 95) * 10, l = r4(v / f), d = R.till(() => R.d(.05, .9, 2), d => d < l * .9 && d > l * .08), ph = 2 * PI * d / l;
    if (!(d < l)) return this.g(R);
    return {q:`A wave of frequency ${f} Hz travels at ${v} m s⁻¹. Find its wavelength, and the phase difference in radians between two points ${N(d)} m apart along it.`, a:[Q(l, 'λ =', 'm'), Q(ph, 'Phase difference =', 'rad')], t:[[[null, deg(ph)], 'That’s in degrees. The question asks for radians.']], s:['v = fλ. One whole wavelength is 2π radians.', `λ = ${v}/${f} = ${sf(l, 4)} m`, `Phase difference = 2π × ${N(d)} ÷ ${sf(l, 4)} = ${sf(ph)} rad`]};
  }},
  {id:'p-string', n:'Waves on a string', g(R) {
    const l = R.d(.4, 1.2, 2), [m, ms] = pow10(R, 1.1, 9.5, -3), T = R.i(20, 95), w = r4(Math.sqrt(T / m)), n = R.p([1, 1, 2, 3]), f = n > 1 ? r4(w / (2 * l)) : w / (2 * l);
    if (R.b()) return {q:`A string ${N(l)} m long is fixed at both ends. Its mass per unit length is ${ms} kg m⁻¹ and its tension is ${T} N. Find the frequency of its ${['', 'first', 'second', 'third'][n]} harmonic.`, a:Q(n * f, '', 'Hz'), t:n > 1 ? [[Q(f), 'That’s the first harmonic.']] : [], s:['First harmonic: f = (1/2l)√(T/μ). The others are whole-number multiples of it.', `√(${T} ÷ (${ms})) = ${sf(w, 4)} m s⁻¹`, `f = ${sf(w, 4)} ÷ (2 × ${N(l)}) = ${sf(f, n > 1 ? 4 : 3)} Hz`, ...(n > 1 ? [`${n} × ${sf(f, 4)} = ${sf(n * f)} Hz`] : [])]};
    const F = R.i(8, 44) * 10, T0 = (2 * l * F) ** 2 * m; if (T0 > 900 || T0 < 4) return this.g(R); return {q:`A string ${N(l)} m long has a mass per unit length of ${ms} kg m⁻¹. What tension makes its first harmonic ${F} Hz?`, a:Q(T0, '', 'N'), t:[[Q((l * F) ** 2 * m), 'In the first harmonic the string is half a wavelength long.']], s:['Rearrange f = (1/2l)√(T/μ): square both sides.', `T = (2lf)²μ = (2 × ${N(l)} × ${F})² × ${ms}`, `= ${sf(T0)} N`]};
  }},
  {id:'p-slits', n:'Two slits', g(R) {
    const l = R.i(410, 690), s0 = R.d(.2, .9), D = R.d(.8, 3), w = l * 1e-9 * D / (s0 * 1e-3), n = R.p([5, 8, 10]);
    if (R.b()) return {q:`Light of wavelength ${l} nm passes through two slits ${N(s0)} mm apart. Find the spacing of the bright fringes on a screen ${N(D)} m away.`, a:Q(w, '', 'm'), s:['w = λD/s. Put everything in metres first.', `w = ${l} × 10⁻⁹ × ${N(D)} ÷ (${N(s0)} × 10⁻³)`, `= ${sci(w)} m`]};
    const W = +(w * n * 1000).toFixed(1), L0 = W / 1000 / n * s0 * 1e-3 / D; return {q:`Laser light passes through two slits ${N(s0)} mm apart. On a screen ${N(D)} m away, ${n} fringe spacings cover ${N(W)} mm. Find the wavelength of the light.`, a:Q(L0, '', 'm'), t:[[Q(L0 * n), `That distance covers ${n} fringe spacings. Divide by ${n} first.`]], s:['Find one fringe spacing first, then rearrange w = λD/s.', `w = ${N(W)} ÷ ${n} = ${N(W / n)} mm`, `λ = ws/D = ${N(W / n)} × 10⁻³ × ${N(s0)} × 10⁻³ ÷ ${N(D)} = ${sci(L0)} m`]};
  }},
  {id:'p-grating', n:'Diffraction gratings', g(R) {
    const o = R.till(() => { const l = R.i(410, 690), N0 = R.p([100, 200, 250, 300, 400, 500, 600]), n = R.i(1, 3); const d = r4(1e-3 / N0); return {l, N0, n, d, s:r4(n * l * 1e-9 / d)}; }, o => o.s < .92 && o.s > .08), t = deg(Math.asin(o.s)), mx = o.d / (o.l * 1e-9), m = Math.floor(mx); if (mx - m < .03 || mx - m > .97) return this.g(R);
    if (R.b()) return {q:`Light of wavelength ${o.l} nm shines straight at a grating with ${o.N0} lines per mm. Find the angle of the ${['', 'first', 'second', 'third'][o.n]}-order beam, and the highest order there is.`, a:[Q(t, 'Angle =', '°'), X(N(m), 'Highest order =')], t:[[[null, m + 1], 'That one would need sin θ to be more than 1. Round down.']], s:['d sin θ = nλ, where d is the gap between lines. The highest order is when sin θ would be 1.', `d = 10⁻³ ÷ ${o.N0} = ${sci4(o.d)} m`, `sin θ = ${o.n} × ${o.l} × 10⁻⁹ ÷ (${sci4(o.d)}) = ${sf(o.s, 4)}, so θ = ${sf(t)}°`, `d/λ = ${sf(mx)}, so the highest order is ${m}`]};
    const T = +t.toFixed(1), L0 = o.d * Math.sin(rad(T)) / o.n; return {q:`Light shines straight at a grating with ${o.N0} lines per mm. The ${['', 'first', 'second', 'third'][o.n]}-order beam is at ${N(T)}° to the straight-through beam. Find the wavelength.`, a:Q(L0, '', 'm'), t:o.n > 1 ? [[Q(L0 * o.n), `It’s the ${['', '', 'second', 'third'][o.n]} order, so n = ${o.n}.`]] : [], s:['d sin θ = nλ, where d is the gap between lines.', `d = 10⁻³ ÷ ${o.N0} = ${sci4(o.d)} m`, `λ = ${sci4(o.d)} × sin ${N(T)}° ÷ ${o.n} = ${sci(L0)} m`]};
  }},
  {id:'p-refract', n:'Refraction', g(R) {
    const [w, n] = R.p([['glass', R.d(1.48, 1.66, 2)], ['water', 1.33], ['clear plastic', R.d(1.42, 1.58, 2)], ['diamond', 2.42]]), k = R.i(0, 2);
    if (k === 0) { const a = R.i(18, 78), b = deg(Math.asin(Math.sin(rad(a)) / n)); return {q:`Light goes from air into ${w}, which has a refractive index of ${N(n)}. It meets the surface at ${a}° to the normal. Find the angle of refraction.`, a:Q(b, '', '°'), t:[[Q(a / n), 'It’s the sines that are in that ratio, not the angles.']], s:['n₁ sin θ₁ = n₂ sin θ₂, and air has a refractive index of 1.', `sin θ = sin ${a}° ÷ ${N(n)} = ${sf(Math.sin(rad(a)) / n, 4)}`, `θ = ${sf(b)}°`]}; }
    if (k === 1) { const a = R.i(8, Math.floor(deg(Math.asin(1 / n))) - 3), b = deg(Math.asin(Math.sin(rad(a)) * n)); return {q:`Light goes from ${w}, which has a refractive index of ${N(n)}, out into air. It meets the surface at ${a}° to the normal. Find the angle of refraction.`, a:Q(b, '', '°'), t:[[Q(deg(Math.asin(Math.sin(rad(a)) / n))), 'It’s going into air, so it bends away from the normal.']], s:['n₁ sin θ₁ = n₂ sin θ₂, and air has a refractive index of 1.', `sin θ = ${N(n)} × sin ${a}° = ${sf(n * Math.sin(rad(a)), 4)}`, `θ = ${sf(b)}°`]}; }
    return {q:`Find the speed of light in ${w}, which has a refractive index of ${N(n)}.`, d:K('c'), a:Q(c / n, '', 'm s⁻¹'), t:[[Q(c * n), 'Nothing goes faster than light in a vacuum. Divide by n.']], s:['n = c/v, so v = c/n.', `v = 3.00 × 10⁸ ÷ ${N(n)} = ${sci(c / n)} m s⁻¹`]};
  }},
  {id:'p-critical', n:'Critical angle', g(R) {
    const k = R.b(), n1 = k ? R.d(1.48, 1.62, 2) : R.d(1.42, 1.7, 2), n2 = k ? +(n1 - R.d(.02, .12, 2)).toFixed(2) : R.p([1, 1, 1.33]), t = deg(Math.asin(n2 / n1));
    return {q:k ? `The core of an optical fibre has a refractive index of ${N(n1)} and the cladding round it has a refractive index of ${N(n2)}. Find the critical angle where they meet.` : `Find the critical angle for light going from glass of refractive index ${N(n1)} into ${n2 === 1 ? 'air' : 'water of refractive index 1.33'}.`, a:Q(t, '', '°'), s:['At the critical angle the light just skims the surface: sin θ = n₂/n₁, with the bigger one underneath.', `sin θ = ${N(n2)}/${N(n1)} = ${sf(n2 / n1, 4)}`, `θ = ${sf(t)}°`]};
  }},
],

/* ================= Mechanics and materials ================= */
'ph-mechanics-and-materials':[
  {id:'p-suvat', n:'Steady acceleration', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const u = R.i(9, 38), s = R.i(15, 95), a = r4(u * u / (2 * s)); return {q:`A car travelling at ${u} m s⁻¹ brakes steadily and stops in ${s} m. Find its deceleration, and the time it takes to stop.`, a:[Q(a, 'Deceleration =', 'm s⁻²'), Q(u / a, 'Time =', 's')], t:[[[null, s / u], 'It’s slowing down, so its average speed is only half of that.']], s:['Use v² = u² + 2as with v = 0, then v = u + at.', `a = ${u}² ÷ (2 × ${s}) = ${sf(a, 4)} m s⁻²`, `t = ${u} ÷ ${sf(a, 4)} = ${sf(u / a)} s`]}; }
    if (k === 1) { const s = R.d(1.2, 30), v = r4(Math.sqrt(2 * g * s)); return {q:`A stone is dropped from ${N(s)} m above the ground. Find how fast it’s going just before it lands, and the time it takes. Ignore air resistance.`, d:K('g'), a:[Q(v, 'Speed =', 'm s⁻¹'), Q(v / g, 'Time =', 's')], s:['It starts from rest and accelerates at 9.81 m s⁻².', `v = √(2 × 9.81 × ${N(s)}) = ${sf(v, 4)} m s⁻¹`, `t = ${sf(v, 4)} ÷ 9.81 = ${sf(v / g)} s`]}; }
    const u = R.d(4, 28); return {q:`A ball is thrown straight up at ${N(u)} m s⁻¹. Find how high it goes, and how long it takes to come back to where it started. Ignore air resistance.`, d:K('g'), a:[Q(u * u / (2 * g), 'Height =', 'm'), Q(2 * u / g, 'Time =', 's')], t:[[[null, u / g], 'That’s only the time to the top.']], s:['At the top its velocity is zero. Coming down takes as long as going up.', `Height = ${N(u)}² ÷ (2 × 9.81) = ${sf(u * u / (2 * g))} m`, `Time = 2 × ${N(u)} ÷ 9.81 = ${sf(2 * u / g)} s`]};
  }},
  {id:'p-fall', n:'Projectiles', g(R) {
    if (R.b()) { const s = R.d(.7, 24), u = R.d(1.2, 18), t = r4(Math.sqrt(2 * s / g)); return {q:`A ball leaves the edge of a ${s < 2 ? 'table' : 'roof'} ${N(s)} m high, moving horizontally at ${N(u)} m s⁻¹. How long does it take to reach the ground, and how far from the edge does it land?`, d:K('g'), a:[Q(t, 'Time =', 's'), Q(u * t, 'Distance =', 'm')], t:[[[s / u, null], 'The time depends on how far it falls, not on its sideways speed.']], s:['Across and down are separate. It falls just as if it had been dropped.', `t = √(2 × ${N(s)} ÷ 9.81) = ${sf(t, 4)} s`, `Distance = ${N(u)} × ${sf(t, 4)} = ${sf(u * t)} m`]}; }
    const u = R.i(8, 32), a = R.i(22, 68), v = r4(u * Math.sin(rad(a))), T = r4(2 * v / g); return {q:`A ball is kicked from level ground at ${u} m s⁻¹, at ${a}° to the horizontal. Find how high it goes and how far away it lands. Ignore air resistance.`, d:K('g'), a:[Q(v * v / (2 * g), 'Height =', 'm'), Q(u * Math.cos(rad(a)) * T, 'Distance =', 'm')], s:['Split the velocity into parts: up is u sin θ and across is u cos θ.', `Up: ${u} sin ${a}° = ${sf(v, 4)} m s⁻¹, so height = ${sf(v, 4)}² ÷ (2 × 9.81) = ${sf(v * v / (2 * g))} m`, `Time in the air = 2 × ${sf(v, 4)} ÷ 9.81 = ${sf(T, 4)} s`, `Distance = ${u} cos ${a}° × ${sf(T, 4)} = ${sf(u * Math.cos(rad(a)) * T)} m`]};
  }},
  {id:'p-resultant', n:'Two at right angles', g(R) {
    const F = [R.till(() => R.d(2, 28), v => v !== 4), R.d(2, 28)], boat = R.b(), [a, b] = boat ? F.map(v => +(v / 4).toFixed(2)) : F, r = Math.hypot(a, b), t = deg(Math.atan(b / a)), u = boat ? 'm s⁻¹' : 'N';
    return {q:boat ? `A boat heads due north at ${N(a)} m s⁻¹ through the water, and the river flows due east at ${N(b)} m s⁻¹. Find the size of its velocity, and its angle east of north.` : `A ${N(a)} N force acts due north and a ${N(b)} N force acts due east. Find the size of the resultant, and its angle east of north.`, a:[Q(r, 'Size =', u), Q(t, 'Angle =', '°')], t:[[[null, 90 - t], 'That’s the angle from east. Check which way up your tan is.']], s:['Draw them tip to tail: it’s a right-angled triangle.', `√(${N(a)}² + ${N(b)}²) = ${sf(r)} ${u}`, `tan θ = ${N(b)}/${N(a)}, so θ = ${sf(t)}°`]};
  }},
  {id:'p-moment', n:'Moments', g(R) {
    const l = R.d(.6, 3), W = R.i(8, 60), P0 = R.i(12, 95), x = +(l * R.i(3, 9) / 10).toFixed(2), M = r4(W * l / 2 + P0 * x), T = M / l, a = R.b() ? 0 : R.i(25, 60);
    return {q:`A uniform shelf ${N(l)} m long weighs ${W} N. It’s hinged to the wall at one end and held level by a wire ${a ? `fixed to the other end, at ${a}° to the shelf` : 'going straight up from the other end'}. A box weighing ${P0} N stands ${N(x)} m from the hinge. Find the tension in the wire.`, a:Q(a ? T / Math.sin(rad(a)) : T, '', 'N'), t:[[Q(P0 * x / l / (a ? Math.sin(rad(a)) : 1)), 'Don’t forget the shelf’s own weight, which acts at its middle.'], ...(a ? [[Q(T), 'Only the upward part of the tension, T sin θ, has a moment about the hinge.']] : [])], s:['Take moments about the hinge: clockwise = anticlockwise. The shelf’s weight acts at its middle.', `Clockwise: ${W} × ${N(l / 2, 3)} + ${P0} × ${N(x)} = ${sf(M, 4)} N m`, a ? `T sin ${a}° × ${N(l)} = ${sf(M, 4)}, so T = ${sf(T / Math.sin(rad(a)))} N` : `T = ${sf(M, 4)} ÷ ${N(l)} = ${sf(T)} N`]};
  }},
  {id:'p-newton', n:'Resultant force', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const m = R.i(45, 180) * 10, a = R.d(.4, 2.4), w = R.b(), W = r4(m * g), T = w ? W + m * a : W - m * a; return {q:`A lift of mass ${m} kg accelerates ${w ? 'upwards' : 'downwards'} at ${N(a)} m s⁻². Find the tension in its cable.`, d:K('g'), a:Q(T, '', 'N'), t:[[Q(m * (w ? g - a : g + a)), `It’s accelerating ${w ? 'upwards, so the tension is more than the weight' : 'downwards, so the tension is less than the weight'}.`], [Q(m * a), 'That’s the resultant force. The cable has to deal with the weight too.']], s:['Resultant force = ma, and it’s the difference between the tension and the weight.', `Weight = ${m} × 9.81 = ${sf(W, 4)} N, and ma = ${m} × ${N(a)} = ${N(m * a)} N`, `T = ${sf(W, 4)} ${w ? '+' : '−'} ${N(m * a)} = ${sf(T)} N`]}; }
    if (k === 1) { const m = R.i(80, 190) * 10, D = R.i(4, 12) * 100, a = R.d(.8, 3.2), F = Math.round((m * a + D) / 10) * 10; return {q:`A car of mass ${m} kg has a driving force of ${F} N and a total resistive force of ${D} N. Find its acceleration.`, a:Q((F - D) / m, '', 'm s⁻²'), t:[[Q(F / m), 'Take away the resistive force first.']], s:['Find the resultant force, then use F = ma.', `Resultant = ${F} − ${D} = ${F - D} N`, `a = ${F - D}/${m} = ${sf((F - D) / m)} m s⁻²`]}; }
    const m = R.i(20, 95) * 100, a = R.d(2, 18), T = Math.round(m * (g + a) / 1000) * 1000, v = T / m - g; return {q:`A rocket of mass ${big(m)} kg takes off straight up with a thrust of ${big(T)} N. Find its acceleration.`, d:K('g'), a:Q(v, '', 'm s⁻²'), t:[[Q(T / m), 'The thrust has to beat the weight first.']], s:['The resultant force is the thrust take away the weight.', `Weight = ${m} × 9.81 = ${sf(m * g, 5)} N`, `a = (${T} − ${sf(m * g, 5)}) ÷ ${m} = ${sf(v)} m s⁻²`]};
  }},
  {id:'p-momentum', n:'Collisions', g(R) {
    if (R.i(0, 2)) { const a = R.d(.4, 3), b = R.till(() => R.d(.4, 3), v => v !== a), u = R.d(1.2, 6), v = r4(a * u / (a + b)), K1 = r4(a * u * u / 2), K2 = r4((a + b) * v * v / 2); return {q:`A trolley of mass ${N(a)} kg moving at ${N(u)} m s⁻¹ hits a trolley of mass ${N(b)} kg that isn’t moving. They stick together. Find their speed afterwards, and the kinetic energy lost.`, a:[Q(v, 'Speed =', 'm s⁻¹'), Q(K1 - K2, 'Energy lost =', 'J')], s:['Momentum before = momentum after. Kinetic energy isn’t conserved, so work it out before and after.', `${N(a)} × ${N(u)} = ${N(a + b)} × v, so v = ${sf(v, 4)} m s⁻¹`, `Before: ½ × ${N(a)} × ${N(u)}² = ${sf(K1, 4)} J`, `After: ½ × ${N(a + b)} × ${sf(v, 4)}² = ${sf(K2, 4)} J`, `Lost: ${sf(K1, 4)} − ${sf(K2, 4)} = ${sf(K1 - K2)} J`]}; }
    const M = R.d(1.5, 6), m = R.i(5, 40), v = R.i(18, 72) * 10, r = m / 1000 * v / M; return {q:`A ${N(M)} kg gun, not moving, fires a ${m} g bullet at ${v} m s⁻¹. Find the gun’s recoil speed.`, a:Q(r, '', 'm s⁻¹'), t:[[Q(r * 1000), 'Change the bullet’s mass into kilograms.']], s:['The total momentum was zero, so afterwards the gun and the bullet have equal and opposite momentum.', `Bullet: ${N(m / 1000)} × ${v} = ${N(m / 1000 * v)} kg m s⁻¹`, `Gun: ${N(m / 1000 * v)} ÷ ${N(M)} = ${sf(r)} m s⁻¹`]};
  }},
  {id:'p-impulse', n:'Impulse', g(R) {
    const m = R.d(.05, .6, 2), u = R.i(6, 32), v = R.i(4, u - 1), t = R.i(4, 60), p = m * (u + v);
    return {q:`A ball of mass ${N(m)} kg hits a wall at ${u} m s⁻¹ and bounces straight back at ${v} m s⁻¹. It touches the wall for ${t} ms. Find its change of momentum, and the average force on it.`, a:[Q(p, 'Change =', 'kg m s⁻¹'), Q(p / (t / 1000), 'Force =', 'N')], t:[[[m * (u - v), null], 'It changes direction, so one of the velocities is negative. The change is bigger than that.']], s:['Momentum has a direction. Coming back is negative, so the two sizes add up.', `Change = ${N(m)} × (${u} + ${v}) = ${N(p)} kg m s⁻¹`, `F = ${N(p)} ÷ ${N(t / 1000)} = ${sf(p / (t / 1000))} N`]};
  }},
  {id:'p-work', n:'Work and power', g(R) {
    if (R.b()) { const v = R.i(12, 34), F = R.i(25, 98) * 10; return {q:`A car travels at a steady ${v} m s⁻¹ against a total resistive force of ${F} N. Find the useful power of its engine.`, a:Q(F * v, '', 'W'), s:['At a steady speed the driving force equals the resistive force. Then P = Fv.', `P = ${F} × ${v} = ${sci(F * v)} W`]}; }
    const m = R.i(18, 90), s = R.d(3, 24), t = R.i(6, 25), W = r4(m * g * s), P0 = r4(W / t), In = Math.round(P0 / (R.i(45, 85) / 100)); return {q:`A motor lifts a ${m} kg load through ${N(s)} m in ${t} s. Its input power is ${In} W. Find its useful output power, and its efficiency.`, d:K('g'), a:[Q(P0, 'Output =', 'W'), Q(100 * P0 / In, 'Efficiency =', '%')], s:['The useful work is mgh. Power is work ÷ time, and efficiency is useful ÷ total.', `Work = ${m} × 9.81 × ${N(s)} = ${sf(W, 4)} J`, `Output = ${sf(W, 4)} ÷ ${t} = ${sf(P0, 4)} W`, `Efficiency = ${sf(P0, 4)} ÷ ${In} × 100 = ${sf(100 * P0 / In)}%`]};
  }},
  {id:'p-energy', n:'Energy lost to friction', g(R) {
    const m = R.i(18, 85), H = R.d(1.8, 9), v0 = Math.sqrt(2 * g * H), v = +(v0 * R.i(50, 85) / 100).toFixed(1), l = +(H * R.i(15, 30) / 10).toFixed(1), E1 = r4(m * g * H), E2 = r4(m * v * v / 2), E = r4(E1 - E2);
    return {q:`Someone of mass ${m} kg slides from rest down a slope ${N(l)} m long and ${N(H)} m high. They reach the bottom at ${N(v)} m s⁻¹. Find the energy transferred by friction, and the average frictional force.`, d:K('g'), a:[Q(E, 'Energy =', 'J'), Q(E / l, 'Force =', 'N')], t:[[[null, E / H], 'Friction acts all the way along the slope, not just the height.']], s:['Energy lost = potential energy at the top − kinetic energy at the bottom.', `mgh = ${m} × 9.81 × ${N(H)} = ${sf(E1, 4)} J and ½mv² = ½ × ${m} × ${N(v)}² = ${sf(E2, 4)} J`, `Friction transfers ${sf(E1, 4)} − ${sf(E2, 4)} = ${sf(E, 4)} J`, `Force = ${sf(E, 4)} ÷ ${N(l)} = ${sf(E / l)} N`]};
  }},
  {id:'p-spring', n:'Springs', g(R) {
    const k = R.i(12, 95), F = R.d(1.5, 18), n = R.i(0, 2), kk = n === 0 ? k : n === 1 ? k / 2 : 2 * k, x = r4(F / kk);
    return {q:n === 0 ? `A spring has a stiffness of ${k} N m⁻¹. Find its extension with a load of ${N(F)} N, and the energy stored in it.` : `Two identical springs, each of stiffness ${k} N m⁻¹, are joined ${n === 1 ? 'end to end' : 'side by side'} and hold a load of ${N(F)} N. Find the total extension, and the total energy stored.`, a:[Q(x, 'Extension =', 'm'), Q(F * x / 2, 'Energy =', 'J')], t:[[[null, F * x], 'The energy is half of force × extension, the area of the triangle under the graph.'], ...(n ? [[[n === 1 ? F / (2 * k) : 2 * F / k, null], n === 1 ? 'End to end, each spring carries the whole load, so the extensions add up.' : 'Side by side, they share the load, so they stretch less.']] : [])], s:[n === 0 ? 'F = kΔL, and energy = ½FΔL.' : n === 1 ? 'End to end, each one stretches as if it held the whole load. That’s half the stiffness.' : 'Side by side, they share the load. That’s twice the stiffness.', `ΔL = ${N(F)} ÷ ${N(kk)} = ${sf(x, 4)} m`, `Energy = ½ × ${N(F)} × ${sf(x, 4)} = ${sf(F * x / 2)} J`]};
  }},
  {id:'p-young', n:'The Young modulus', g(R) {
    const [w, Y, ys] = R.p([['steel', 2e11, '2.0 × 10¹¹'], ['copper', 1.2e11, '1.2 × 10¹¹'], ['brass', 1e11, '1.0 × 10¹¹'], ['aluminium', 7e10, '7.0 × 10¹⁰']]), l = R.d(1.2, 3.5), D = R.d(.25, .95, 2), A = r4(PI * (D / 2000) ** 2), F = R.till(() => R.i(10, 160), F => F / A < 2.5e8 && F * l / (A * Y) > 3e-4), x = F * l / (A * Y);
    if (R.b()) return {q:`A ${w} wire is ${N(l)} m long and ${N(D)} mm in diameter. Its Young modulus is ${ys} Pa. Find its extension when the tension is ${F} N.`, a:Q(x, '', 'm'), t:[[Q(x / 4), 'The area uses the radius, which is half the diameter.']], s:['Find the area of the wire first, then rearrange E = FL/(AΔL).', `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${sci4(A)} m²`, `ΔL = FL/(AE) = ${F} × ${N(l)} ÷ (${sci4(A)} × ${ys})`, `= ${sci(x)} m`]};
    const X0 = +(x * 1000).toFixed(2), Y0 = F * l / (A * X0 / 1000); return {q:`A wire is ${N(l)} m long and ${N(D)} mm in diameter. It stretches by ${N(X0)} mm when the tension is ${F} N. Find the Young modulus of the metal.`, a:Q(Y0, '', 'Pa'), t:[[Q(Y0 / 4), 'The area uses the radius, which is half the diameter.']], s:['Young modulus = stress ÷ strain = FL/(AΔL).', `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${sci4(A)} m²`, `E = ${F} × ${N(l)} ÷ (${sci4(A)} × ${N(X0)} × 10⁻³)`, `= ${sci(Y0)} Pa`]};
  }},
],

/* ================= Electricity ================= */
'ph-electricity':[
  {id:'p-charge', n:'Charge, energy and electrons', g(R) {
    const k = R.i(0, 2), I = R.d(.12, 2.8, 2), t = R.i(2, 25);
    if (k === 0) return {q:`A current of ${N(I)} A flows for ${t} minutes. Find the charge that flows, and the number of electrons.`, d:K('e'), a:[Q(I * t * 60, 'Charge =', 'C'), Q(I * t * 60 / e, 'Electrons =')], t:[[[I * t, null], 'Change the time into seconds.']], s:['Q = It, with the time in seconds. Each electron carries 1.60 × 10⁻¹⁹ C.', `Q = ${N(I)} × ${t * 60} = ${N(I * t * 60)} C`, `${N(I * t * 60)} ÷ (1.60 × 10⁻¹⁹) = ${sci(I * t * 60 / e)} electrons`]};
    const E0_ = R.p([1.5, 3, 5, 6, 9, 12, 230]);
    if (k === 1) return {q:`A ${N(E0_)} V supply gives a current of ${N(I)} A for ${t} minutes. Find the energy it transfers.`, a:Q(E0_ * I * t * 60, '', 'J'), t:[[Q(E0_ * I * t), 'Change the time into seconds.']], s:['E = VIt, with the time in seconds.', `E = ${N(E0_)} × ${N(I)} × ${t * 60} = ${eng(E0_ * I * t * 60)} J`]};
    const q = R.i(12, 95), W = R.i(40, 990); return {q:`${W} J of energy is transferred when ${q} C of charge flows through a lamp in ${t} s. Find the potential difference across the lamp, and the current.`, a:[Q(W / q, 'V =', 'V'), Q(q / t, 'I =', 'A')], s:['A volt is a joule for every coulomb. An amp is a coulomb every second.', `V = W/Q = ${W}/${q} = ${sf(W / q)} V`, `I = Q/t = ${q}/${t} = ${sf(q / t)} A`]};
  }},
  {id:'p-resist', n:'Resistivity', g(R) {
    const [w, r, rs] = R.p([['constantan', 4.9e-7, '4.9 × 10⁻⁷'], ['nichrome', 1.1e-6, '1.1 × 10⁻⁶'], ['copper', 1.7e-8, '1.7 × 10⁻⁸'], ['tungsten', 5.6e-8, '5.6 × 10⁻⁸']]), D = R.d(.15, .85, 2), l = R.d(.4, 4.5), A = r4(PI * (D / 2000) ** 2), Rr = r * l / A, k = R.i(0, 2);
    const As = sci(A, 4), area = `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${As} m²`, slip = 'The area uses the radius, which is half the diameter.';
    if (k === 0) return {q:`Find the resistance of ${N(l)} m of ${w} wire of diameter ${N(D)} mm. The resistivity of ${w} is ${rs} Ω m.`, a:Q(Rr, '', 'Ω'), t:[[Q(Rr / 4), slip]], s:['R = ρL/A. Find the area first, from the radius.', area, `R = ${rs} × ${N(l)} ÷ (${As}) = ${sf(Rr)} Ω`]};
    if (k === 1) { const R0 = R.i(2, 48); return {q:`What length of ${w} wire of diameter ${N(D)} mm has a resistance of ${R0} Ω? The resistivity of ${w} is ${rs} Ω m.`, a:Q(R0 * A / r, '', 'm'), t:[[Q(R0 * A * 4 / r), slip]], s:['Rearrange R = ρL/A for the length.', area, `L = RA/ρ = ${R0} × ${As} ÷ (${rs}) = ${sf(R0 * A / r)} m`]}; }
    const R1 = +Rr.toPrecision(3); return {q:`${N(l)} m of wire of diameter ${N(D)} mm has a resistance of ${N(R1)} Ω. Find the resistivity of the metal.`, a:Q(R1 * A / l, '', 'Ω m'), t:[[Q(R1 * A * 4 / l), slip]], s:['Rearrange R = ρL/A for the resistivity.', area, `ρ = RA/L = ${N(R1)} × ${As} ÷ ${N(l)} = ${sci(R1 * A / l)} Ω m`]};
  }},
  {id:'p-network', n:'Series and parallel', g(R) {
    const [a, b] = R.p([[6, 12], [6, 3], [10, 15], [20, 30], [12, 24], [4, 12], [40, 60], [20, 5], [12, 4], [30, 60], [8, 24], [18, 9]]), s0 = R.i(2, 20), E = R.p([6, 9, 12, 4.5, 24]), p = a * b / (a + b), T = p + s0, I = r4(E / T);
    return {q:`A ${a} Ω resistor and a ${b} Ω resistor are in parallel. This pair is in series with a ${s0} Ω resistor and a ${N(E)} V battery with no internal resistance. Find the total resistance, the current from the battery, and the potential difference across the pair.`, a:[Q(T, 'R =', 'Ω'), Q(I, 'I =', 'A'), Q(I * p, 'V =', 'V')], t:[[[a + b + s0, null, null], 'Two of them are in parallel, so together they’re less than either one.'], [[1 / a + 1 / b + s0, null, null], 'That’s 1/R for the pair. Turn it the other way up before you add.']], s:['Do the pair in parallel first, then add the one in series.', `Pair: 1/(1/${a} + 1/${b}) = ${N(p)} Ω`, `Total = ${N(p)} + ${s0} = ${N(T)} Ω`, `I = ${N(E)}/${N(T)} = ${sf(I, 4)} A`, `Across the pair: ${sf(I, 4)} × ${N(p)} = ${sf(I * p)} V`]};
  }},
  {id:'p-divider', n:'Potential dividers', g(R) {
    const a = R.d(1.2, 9.8), b = R.d(.4, 9.8), E = R.p([5, 6, 9, 12]), on = R.b(), o = on ? b : a, v = E * o / (a + b), falls = R.b(), [w, less, more] = R.p([['a thermistor', 'warmer', 'colder'], ['a light-dependent resistor', 'brighter', 'darker']]), it = w.slice(2);
    /* on: the output is across the thermistor or LDR, and not the ordinary resistor. falls: its resistance does */
    if (R.b()) return {q:`A ${N(a)} kΩ resistor and ${w} are in series across a ${E} V supply. The ${it} has a resistance of ${N(b)} kΩ. The output is taken across the ${on ? it : 'resistor'}. Find the output, and say what happens to it when it gets ${falls ? less : more}.`, a:[Q(v, 'Output =', 'V'), C(['It goes up', 'It goes down', 'It stays the same'], on === falls ? 1 : 0)], t:[[[E - v, null], `That’s the potential difference across the ${on ? 'resistor' : it}.`]], s:['The supply is shared in the ratio of the resistances.', `Output = ${E} × ${N(o)}/(${N(a)} + ${N(b)}) = ${sf(v)} V`, `When it gets ${falls ? less : more}, the ${it}’s resistance ${falls ? 'falls' : 'rises'}, so it takes a ${falls ? 'smaller' : 'bigger'} share${on ? '' : ` and the resistor takes a ${falls ? 'bigger' : 'smaller'} one`}.`]};
    const V0 = R.till(() => +(E * R.i(15, 85) / 100).toFixed(1), v => v !== E - 1), Rb = a * V0 / (E - V0); return {q:`A ${N(a)} kΩ resistor and a resistor X are in series across a ${E} V supply. The potential difference across X is ${N(V0)} V. Find the resistance of X in kΩ.`, a:Q(Rb, '', 'kΩ'), t:[[Q(a * (E - V0) / V0), 'It’s the other way up: the bigger resistor has the bigger potential difference.']], s:['The current is the same in both, so the potential differences are in the same ratio as the resistances.', `Across the ${N(a)} kΩ: ${E} − ${N(V0)} = ${N(E - V0)} V`, `X = ${N(a)} × ${N(V0)}/${N(E - V0)} = ${sf(Rb)} kΩ`]};
  }},
  {id:'p-emf', n:'Internal resistance', g(R) {
    const E = R.p([1.5, 3, 4.5, 6, 9, 12]), r = R.d(.3, 2.4), Rr = R.d(2, 24), I = r4(E / (Rr + r));
    if (R.b()) return {q:`A battery has an e.m.f. of ${N(E)} V and an internal resistance of ${N(r)} Ω. It’s connected to a ${N(Rr)} Ω resistor. Find the current, and the terminal potential difference.`, a:[Q(I, 'I =', 'A'), Q(I * Rr, 'V =', 'V')], t:[[[E / Rr, null], 'The internal resistance is in series, so add it on.'], [[null, I * r], 'That’s the lost volts. Take it away from the e.m.f.']], s:['The internal resistance is in series with everything else: ε = I(R + r).', `I = ${N(E)}/(${N(Rr)} + ${N(r)}) = ${sf(I, 4)} A`, `V = IR = ${sf(I, 4)} × ${N(Rr)} = ${sf(I * Rr)} V`]};
    const i1 = R.d(.2, .8), i2 = +(i1 + R.d(.3, 1.2)).toFixed(1), V1 = +(E - i1 * r).toFixed(2), V2 = +(E - i2 * r).toFixed(2); if (V2 <= .2) return this.g(R); return {q:`When a battery supplies ${N(i1)} A, its terminal potential difference is ${N(V1)} V. When it supplies ${N(i2)} A, it’s ${N(V2)} V. Find its internal resistance and its e.m.f.`, a:[Q(r, 'r =', 'Ω'), Q(E, 'ε =', 'V')], s:['V = ε − Ir. The extra current makes the extra lost volts.', `r = (${N(V1)} − ${N(V2)}) ÷ (${N(i2)} − ${N(i1)}) = ${N(r)} Ω`, `ε = ${N(V1)} + ${N(i1)} × ${N(r)} = ${N(E)} V`]};
  }},
  {id:'p-power', n:'Electrical power', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const P0 = R.i(4, 30) * 100, I = r4(P0 / 230); return {q:`A heater is marked “230 V, ${P0} W”. Find the current it takes, and its resistance.`, a:[Q(I, 'I =', 'A'), Q(230 / I, 'R =', 'Ω')], s:['P = VI, then R = V/I.', `I = ${P0}/230 = ${sf(I, 4)} A`, `R = 230 ÷ ${sf(I, 4)} = ${sf(230 / I)} Ω`]}; }
    if (k === 1) { const P0 = R.p([.25, .5, 1, 2, 5]), r = R.i(12, 95) * 10, I2 = r4(P0 / r), I = Math.sqrt(I2); return {q:`A ${r} Ω resistor can safely give out ${N(P0)} W. Find the biggest current it can carry.`, a:Q(I, '', 'A'), t:[[Q(P0 / r), 'That’s I². Take the square root.']], s:['P = I²R, so rearrange for I.', `I² = ${N(P0)}/${r} = ${sci4(I2)}`, `I = √(${sci4(I2)}) = ${sf(I)} A`]}; }
    const P0 = R.i(12, 90) * 1e4, V0 = R.p([1.1e4, 3.3e4, 1.32e5]), r = R.d(.5, 6), I = r4(P0 / V0); return {q:`${sci(P0, 2)} W of power is sent along a cable of resistance ${N(r)} Ω at ${big(V0)} V. Find the current, and the power wasted in the cable.`, a:[Q(I, 'I =', 'A'), Q(I * I * r, 'Wasted =', 'W')], t:[[[null, V0 * V0 / r], `The ${big(V0)} V isn’t all across the cable. Use P = I²R.`]], s:['Find the current from P = VI, then the power wasted from I²R.', `I = ${P0} ÷ ${V0} = ${sf(I, 4)} A`, `Wasted = ${sf(I, 4)}² × ${N(r)} = ${sf(I * I * r)} W`]};
  }},
],

/* ================= Circular motion and oscillations ================= */
'ph-periodic-motion-6-1':[
  {id:'p-circ', n:'Circular motion', g(R) {
    const m = R.d(.05, .9, 2), r = R.d(.2, 1.4), f = R.d(.6, 3), w = r4(2 * PI * f);
    if (R.b()) return {q:`A ${N(m)} kg ball on a string moves in a horizontal circle of radius ${N(r)} m, going round ${N(f)} times a second. Find its angular speed, and the force that keeps it in the circle.`, a:[Q(w, 'ω =', 'rad s⁻¹'), Q(m * w * w * r, 'F =', 'N')], t:[[[f, null], 'One turn is 2π radians.']], s:['ω = 2πf, then F = mω²r.', `ω = 2π × ${N(f)} = ${sf(w, 4)} rad s⁻¹`, `F = ${N(m)} × ${sf(w, 4)}² × ${N(r)} = ${sf(m * w * w * r)} N`]};
    const M = R.i(9, 18) * 100, v = R.i(9, 28), r0 = R.i(25, 95), a = r4(v * v / r0); return {q:`A car of mass ${M} kg goes round a bend of radius ${r0} m at a steady ${v} m s⁻¹. Find its acceleration, and the friction force needed.`, a:[Q(a, 'a =', 'm s⁻²'), Q(M * a, 'F =', 'N')], s:['It’s accelerating towards the centre: a = v²/r. Friction provides the force.', `a = ${v}²/${r0} = ${sf(a, 4)} m s⁻²`, `F = ${M} × ${sf(a, 4)} = ${sf(M * a)} N`]};
  }},
  {id:'p-loop', n:'Over a hump, round a loop', g(R) {
    if (R.b()) { const m = R.i(8, 16) * 100, r = R.i(18, 60), v = R.i(6, Math.floor(Math.sqrt(g * r)) - 2), F1 = r4(m * v * v / r), F = m * g - F1; return {q:`A car of mass ${m} kg drives over a hump-backed bridge of radius ${r} m at ${v} m s⁻¹. Find the force from the road on the car at the top.`, d:K('g'), a:Q(F, '', 'N'), t:[[Q(m * (g + v * v / r)), 'At the top the centre of the circle is below the car, so the weight is bigger than the force from the road.'], [Q(m * v * v / r), 'That’s the resultant force. It’s the weight take away the force from the road.']], s:['At the top, the resultant force points down, towards the centre: mg − N = mv²/r.', `mg = ${m} × 9.81 = ${N(m * g)} N`, `mv²/r = ${m} × ${v}² ÷ ${r} = ${sf(F1, 4)} N`, `N = ${N(m * g)} − ${sf(F1, 4)} = ${sf(F)} N`]}; }
    const r = R.d(1.5, 14), v = Math.sqrt(g * r); return {q:`A rollercoaster goes round the inside of a vertical loop of radius ${N(r)} m. Find the slowest it can be going at the top without falling off the track.`, d:K('g'), a:Q(v, '', 'm s⁻¹'), t:[[Q(g * r), 'That’s v². Take the square root.']], s:['At the slowest speed, the weight alone provides the force towards the centre: mg = mv²/r.', 'The mass cancels, so v² = gr.', `v = √(9.81 × ${N(r)}) = ${sf(v)} m s⁻¹`]};
  }},
  {id:'p-pend', n:'Pendulums', g(R) {
    const k = R.i(0, 2), l = R.d(.25, 2.4, 2), T = 2 * PI * Math.sqrt(l / g);
    if (k === 0) return {q:`Find the period of a simple pendulum ${N(l)} m long.`, d:K('g'), a:Q(T, '', 's'), s:['T = 2π√(l/g), for small swings.', `T = 2π × √(${N(l)} ÷ 9.81) = ${sf(T)} s`]};
    if (k === 1) { const t = R.d(.8, 3.2), L = g * (t / (2 * PI)) ** 2; return {q:`How long is a simple pendulum with a period of ${N(t)} s?`, d:K('g'), a:Q(L, '', 'm'), s:['Rearrange T = 2π√(l/g): divide by 2π, square, then multiply by g.', `l = 9.81 × (${N(t)} ÷ 2π)²`.replace('÷ 2π', '÷ (2π)'), `= ${sf(L)} m`]}; }
    const [w, gg] = R.p([['the Moon', 1.62], ['Mars', 3.71], ['Venus', 8.87], ['Titan', 1.35]]), n = R.p([10, 20]), t = +(n * 2 * PI * Math.sqrt(l / gg)).toFixed(1), G0 = l * (2 * PI * n / t) ** 2; return {q:`On ${w}, a pendulum ${N(l)} m long takes ${N(t)} s for ${n} swings there and back. Find the gravitational field strength there.`, a:Q(G0, '', 'N kg⁻¹'), t:[[Q(l * (2 * PI / t) ** 2), `That time is for ${n} swings. Divide by ${n} first.`]], s:['Find the period first, then rearrange T = 2π√(l/g).', `T = ${N(t)}/${n} = ${N(t / n)} s`, `g = 4π²l/T² = 4π² × ${N(l)} ÷ ${N(t / n)}² = ${sf(G0)} N kg⁻¹`]};
  }},
  {id:'p-mass', n:'Mass on a spring', g(R) {
    const m = R.d(.1, .95, 2), k = R.i(8, 65), T = r4(2 * PI * Math.sqrt(m / k));
    if (R.b()) return {q:`A ${N(m)} kg mass bounces on a spring of stiffness ${k} N m⁻¹. Find its period and its frequency.`, a:[Q(T, 'T =', 's'), Q(1 / T, 'f =', 'Hz')], t:[[[2 * PI * Math.sqrt(k / m), null], 'It’s m/k in the square root, not k/m.']], s:['T = 2π√(m/k), and f = 1/T.', `T = 2π × √(${N(m)} ÷ ${k}) = ${sf(T, 4)} s`, `f = 1/${sf(T, 4)} = ${sf(1 / T)} Hz`]};
    const n = R.p([10, 20]), t = +(n * T).toFixed(1), k0 = m * (2 * PI * n / t) ** 2; return {q:`A ${N(m)} kg mass on a spring does ${n} complete bounces in ${N(t)} s. Find the stiffness of the spring.`, a:Q(k0, '', 'N m⁻¹'), t:[[Q(m * (2 * PI / t) ** 2), `That time is for ${n} bounces. Divide by ${n} first.`]], s:['Find the period first, then rearrange T = 2π√(m/k).', `T = ${N(t)}/${n} = ${N(t / n)} s`, `k = 4π²m/T² = 4π² × ${N(m)} ÷ ${N(t / n)}² = ${sf(k0)} N m⁻¹`]};
  }},
  {id:'p-shm', n:'Simple harmonic motion', g(R) {
    const A = R.i(12, 95) / 1000, f = R.d(.4, 6), w = r4(2 * PI * f), k = R.i(0, 2), Am = `${N(A * 1000)} mm`;
    if (k === 0) return {q:`An object moves with simple harmonic motion of amplitude ${Am} and frequency ${N(f)} Hz. Find its greatest speed and its greatest acceleration.`, a:[Q(w * A, 'Speed =', 'm s⁻¹'), Q(w * w * A, 'Acceleration =', 'm s⁻²')], t:[[[f * A, null], 'Use ω = 2πf, not f.']], s:['Greatest speed = ωA in the middle. Greatest acceleration = ω²A at the ends.', `ω = 2π × ${N(f)} = ${sf(w, 4)} rad s⁻¹`, `Speed = ${sf(w, 4)} × ${N(A)} = ${sf(w * A)} m s⁻¹`, `Acceleration = ${sf(w, 4)}² × ${N(A)} = ${sf(w * w * A)} m s⁻²`]};
    if (k === 1) { const x = R.i(2, Math.floor(A * 1000 * .85)) / 1000, v = w * Math.sqrt(A * A - x * x); return {q:`An object moves with simple harmonic motion of amplitude ${Am} and frequency ${N(f)} Hz. Find its speed when it’s ${N(x * 1000)} mm from the middle.`, a:Q(v, '', 'm s⁻¹'), t:[[Q(w * x), 'That isn’t how speed changes. Use v = ω√(A² − x²).'], [Q(w * A), 'That’s its speed in the middle.']], s:['v = ω√(A² − x²).', `ω = 2π × ${N(f)} = ${sf(w, 4)} rad s⁻¹`, `v = ${sf(w, 4)} × √(${N(A)}² − ${N(x)}²) = ${sf(v)} m s⁻¹`]}; }
    const t = R.till(() => R.d(.02, .9 / f, 2), t => t > .015 && Math.abs(Math.cos(w * t)) > .15), a = r4(2 * PI * f * t), cs = r4(Math.cos(a)), x = A * cs; return {q:`An object is let go from ${Am} to one side and moves with simple harmonic motion of frequency ${N(f)} Hz. Find its displacement ${N(t)} s later.`, a:Q(x, '', 'm'), t:[[Q(A * Math.cos(rad(a))), 'Put your calculator in radians.'], [Q(-x), 'Check the sign: use cos, as it starts at its furthest point.']], s:['It starts at its furthest point, so x = A cos(ωt), with the calculator in radians.', `ωt = 2π × ${N(f)} × ${N(t)} = ${sf(a, 4)} rad`, `x = ${N(A)} × ${x < 0 ? `(${sf(cs, 4)})` : sf(cs, 4)} = ${eng(x)} m`]};
  }},
],

/* ================= Thermal physics ================= */
'ph-thermal-physics-6-2':[
  {id:'p-heat', n:'Specific heat capacity', g(R) {
    const k = R.i(0, 2);
    if (k === 0) { const P0 = R.i(4, 30) * 100, m = R.d(.3, 2.8), t = R.i(1, 5), T = P0 * t * 60 / (m * 4200); if (T > 78) return this.g(R); return {q:`A ${P0} W kettle heats ${N(m)} kg of water for ${t} minute${t > 1 ? 's' : ''}. Find the temperature rise, if no energy is lost.`, d:K('cw'), a:Q(T, '', '°C'), t:[[Q(T / 60), 'Change the time into seconds.']], s:['Energy = power × time, and energy = mcΔθ.', `E = ${P0} × ${t * 60} = ${N(P0 * t * 60)} J`, `Δθ = ${N(P0 * t * 60)} ÷ (${N(m)} × 4200) = ${sf(T)} °C`]}; }
    if (k === 1) { const [w, c0] = R.p([['aluminium', 900], ['copper', 385], ['iron', 450], ['brass', 380]]), m = R.p([.5, 1, 1.5]), P0 = R.i(24, 50), t = R.i(4, 10), T = +(P0 * t * 60 * .96 / (m * c0)).toFixed(1), v = P0 * t * 60 / (m * T); return {q:`A ${P0} W heater warms a ${N(m)} kg block of metal by ${N(T)} °C in ${t} minutes. Find the metal’s specific heat capacity, assuming no energy is lost.`, a:Q(v, '', 'J kg⁻¹ K⁻¹'), t:[[Q(v / 60), 'Change the time into seconds.']], s:['Energy = power × time, and energy = mcΔθ.', `E = ${P0} × ${t * 60} = ${N(P0 * t * 60)} J`, `c = ${N(P0 * t * 60)} ÷ (${N(m)} × ${N(T)}) = ${sf(v)} J kg⁻¹ K⁻¹`]}; }
    const [w, c0] = R.p([['copper', 385], ['iron', 450], ['aluminium', 900]]), m = R.i(5, 40) / 100, T1 = R.i(9, 25) * 10, M = R.i(15, 60) / 100, T2 = R.i(12, 22), T = (m * c0 * T1 + M * 4200 * T2) / (m * c0 + M * 4200); return {q:`A ${N(m)} kg piece of ${w} at ${T1} °C is dropped into ${N(M)} kg of water at ${T2} °C. Find the temperature they both reach, if no energy is lost. The specific heat capacity of ${w} is ${c0} J kg⁻¹ K⁻¹.`, d:K('cw'), a:Q(T, '', '°C'), t:[[Q((T1 + T2) / 2), 'It isn’t halfway: water takes much more energy to warm up.']], s:['Energy lost by the metal = energy gained by the water.', `${N(m)} × ${c0} × (${T1} − θ) = ${N(M)} × 4200 × (θ − ${T2})`, `${N(m * c0 * T1)} + ${N(M * 4200 * T2)} = ${N(m * c0 + M * 4200)}θ`, `θ = ${sf(T)} °C`]};
  }},
  {id:'p-latent', n:'Latent heat', g(R) {
    const m = R.i(8, 90) / 100, T = R.i(8, 60), Lf = 3.34e5, Lv = 2.26e6;
    if (R.b()) { const E1 = r4(m * Lf), E2 = r4(m * 4200 * T), E = E1 + E2; return {q:`How much energy does it take to turn ${N(m)} kg of ice at 0 °C into water at ${T} °C? The specific latent heat of fusion of ice is 3.34 × 10⁵ J kg⁻¹.`, d:K('cw'), a:Q(E, '', 'J'), t:[[Q(m * Lf), 'That only melts it. It has to be warmed up as well.'], [Q(m * 4200 * T), 'That only warms the water. The ice has to melt first.']], s:['Two steps: melt it (E = mL), then warm the water (E = mcΔθ).', `Melt: ${N(m)} × 3.34 × 10⁵ = ${sci4(E1)} J`, `Warm: ${N(m)} × 4200 × ${T} = ${sci4(E2)} J`, `Total = ${sci4(E1)} + ${sci4(E2)} = ${sci(E)} J`]}; }
    const P0 = R.i(8, 30) * 100, E = r4(m * Lv), t = E / P0; return {q:`Water is already boiling in a ${P0} W kettle. How long does it take to boil away ${N(m)} kg of it? The specific latent heat of vaporisation of water is 2.26 × 10⁶ J kg⁻¹.`, a:Q(t, '', 's'), s:['The temperature stays the same while it boils, so all the energy goes into E = mL.', `E = ${N(m)} × 2.26 × 10⁶ = ${sci4(E)} J`, `t = E/P = ${sci4(E)} ÷ ${P0} = ${sf(t)} s`]};
  }},
  {id:'p-gaslaw', n:'Gas laws', g(R) {
    const T1 = R.i(8, 30), T2 = R.i(45, 190), p1 = R.d(1, 3.2), V1 = R.i(20, 95), V2 = R.till(() => R.i(12, 95), v => v !== V1), K1 = T1 + 273, K2 = T2 + 273;
    if (R.b()) { const p2 = p1 * V1 * K2 / (K1 * V2); return {q:`Some gas has a volume of ${V1} cm³ at ${T1} °C and a pressure of ${N(p1)} × 10⁵ Pa. It’s changed to ${V2} cm³ at ${T2} °C. Find its new pressure.`, a:Q(p2 * 1e5, '', 'Pa'), t:[[Q(p1 * V1 * T2 / (T1 * V2) * 1e5), 'Change the temperatures into kelvin: add 273.']], s:['pV/T stays the same, with the temperature in kelvin.', `T₁ = ${T1} + 273 = ${K1} K and T₂ = ${T2} + 273 = ${K2} K`, `p₂ = ${N(p1)} × 10⁵ × ${V1}/${V2} × ${K2}/${K1} = ${sci(p2 * 1e5)} Pa`]}; }
    const p2 = p1 * K2 / K1; return {q:`A sealed tin of air at ${T1} °C has a pressure of ${N(p1)} × 10⁵ Pa. It’s heated to ${T2} °C. Find the new pressure.`, a:Q(p2 * 1e5, '', 'Pa'), t:[[Q(p1 * T2 / T1 * 1e5), 'Change the temperatures into kelvin: add 273.']], s:['The volume doesn’t change, so p/T stays the same, with T in kelvin.', `T₁ = ${K1} K and T₂ = ${K2} K`, `p₂ = ${N(p1)} × 10⁵ × ${K2}/${K1} = ${sci(p2 * 1e5)} Pa`]};
  }},
  {id:'p-pvnrt', n:'pV = nRT', g(R) {
    const [p, ps] = pow10(R, 1, 6, 5), V0 = R.i(12, 95), t = R.i(12, 40), T = t + 273, n = r4(p * V0 * 1e-4 / (Rg * T)), [w, M] = R.p([['helium', 4], ['nitrogen', 28], ['oxygen', 32], ['carbon dioxide', 44], ['argon', 40]]);
    return {q:`A cylinder holds ${N(V0 / 10)} × 10⁻³ m³ of ${w} at ${ps} Pa and ${t} °C. Find the number of moles, and the mass of the gas. Its molar mass is ${M} g mol⁻¹.`, d:K('R'), a:[Q(n, 'n =', 'mol'), Q(n * M / 1000, 'Mass =', 'kg')], t:[[[p * V0 * 1e-4 / (Rg * t), null], 'Change the temperature into kelvin: add 273.'], [[null, n * M], 'That’s in grams. Divide by 1000 for kilograms.']], s:['n = pV/(RT), with the temperature in kelvin.', `T = ${t} + 273 = ${T} K`, `n = ${ps} × ${N(V0 / 10)} × 10⁻³ ÷ (8.31 × ${T}) = ${sf(n, 4)} mol`, `Mass = ${sf(n, 4)} × ${N(M / 1000)} = ${eng(n * M / 1000)} kg`]};
  }},
  {id:'p-pvnkt', n:'Counting molecules', g(R) {
    const [p, ps] = pow10(R, 1, 6, 5), V0 = R.i(12, 95), t = R.i(12, 60), T = t + 273, n = p * V0 * 1e-4 / (kB * T);
    return {q:`A flask holds ${N(V0 / 10)} × 10⁻³ m³ of gas at ${ps} Pa and ${t} °C. How many molecules are in it?`, d:K('k'), a:Q(n, '', 'molecules'), t:[[Q(p * V0 * 1e-4 / (kB * t)), 'Change the temperature into kelvin: add 273.']], s:['pV = NkT, with the temperature in kelvin.', `T = ${t} + 273 = ${T} K`, `N = ${ps} × ${N(V0 / 10)} × 10⁻³ ÷ (1.38 × 10⁻²³ × ${T})`, `= ${sci(n)}`]};
  }},
  {id:'p-rms', n:'How fast molecules move', g(R) {
    const [w, m, ms] = R.p([['helium', 6.64e-27, '6.64 × 10⁻²⁷'], ['neon', 3.35e-26, '3.35 × 10⁻²⁶'], ['nitrogen', 4.65e-26, '4.65 × 10⁻²⁶'], ['oxygen', 5.31e-26, '5.31 × 10⁻²⁶'], ['argon', 6.63e-26, '6.63 × 10⁻²⁶'], ['carbon dioxide', 7.31e-26, '7.31 × 10⁻²⁶']]), t = R.i(-40, 220), T = t + 273, E = r4(1.5 * kB * T), v2 = r4(2 * E / m), v = Math.sqrt(v2); if (!t) return this.g(R);
    return {q:`Find the mean kinetic energy of a molecule of ${w} at ${N(t)} °C, and the r.m.s. speed of the molecules. Each has a mass of ${ms} kg.`, d:K('k'), a:[Q(E, 'Energy =', 'J'), Q(v, 'Speed =', 'm s⁻¹')], t:[...(t > 0 ? [[[1.5 * kB * t, null], 'Change the temperature into kelvin: add 273.']] : []), [[null, v * v], 'That’s the mean square speed. Take the square root.']], s:['½m⟨c²⟩ = (3/2)kT, with the temperature in kelvin.', `T = ${N(t)} + 273 = ${T} K, so energy = 1.5 × 1.38 × 10⁻²³ × ${T} = ${sci4(E)} J`, `⟨c²⟩ = 2 × ${sci4(E)} ÷ (${ms}) = ${sci4(v2)} m² s⁻²`, `r.m.s. speed = √(${sci4(v2)}) = ${sf(v)} m s⁻¹`]};
  }},
],

/* ================= Gravity ================= */
'ph-gravitational-fields':[
  {id:'p-gforce', n:'Newton’s law of gravitation', g(R) {
    const m = R.i(12, 95) * 10, H = R.i(3, 95) * 1e5, r = 6.37e6 + H, F = BigG * 5.97e24 * m / (r * r);
    return {q:`A satellite of mass ${m} kg is ${sci(H, 2)} m above the Earth’s surface. Find the gravitational force on it. The Earth has a mass of 5.97 × 10²⁴ kg and a radius of 6.37 × 10⁶ m.`, d:K('G'), a:Q(F, '', 'N'), t:[[Q(BigG * 5.97e24 * m / (H * H)), 'Measure from the centre of the Earth: add its radius.'], [Q(BigG * 5.97e24 * m / r), 'Square the distance.']], s:['F = GMm/r², where r is measured from the centre of the Earth.', `r = 6.37 × 10⁶ + ${sci(H, 2)} = ${sci(r, 4)} m`, `F = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ × ${m} ÷ (${sci(r, 4)})² = ${sf(F)} N`]};
  }},
  {id:'p-gfield', n:'Gravitational field strength', g(R) {
    const [w, M, Ms, r, rs] = R.p([['the Moon', 7.35e22, '7.35 × 10²²', 1.74e6, '1.74 × 10⁶'], ['Mars', 6.42e23, '6.42 × 10²³', 3.39e6, '3.39 × 10⁶'], ['Venus', 4.87e24, '4.87 × 10²⁴', 6.05e6, '6.05 × 10⁶'], ['Mercury', 3.3e23, '3.30 × 10²³', 2.44e6, '2.44 × 10⁶'], ['Jupiter', 1.9e27, '1.90 × 10²⁷', 6.99e7, '6.99 × 10⁷'], ['the Earth', 5.97e24, '5.97 × 10²⁴', 6.37e6, '6.37 × 10⁶']]), v = BigG * M / (r * r), n = R.i(2, 5);
    if (R.b()) return {q:`${w[0].toUpperCase() + w.slice(1)} has a mass of ${Ms} kg and a radius of ${rs} m. Find the gravitational field strength at its surface.`, d:K('G'), a:Q(v, '', 'N kg⁻¹'), t:[[Q(BigG * M / r), 'Square the radius.']], s:['g = GM/r².', `g = 6.67 × 10⁻¹¹ × ${Ms} ÷ (${rs})²`, `= ${sf(v)} N kg⁻¹`]};
    const g0 = +v.toPrecision(3); return {q:`The gravitational field strength at the surface of ${w} is ${sf(g0)} N kg⁻¹. Find it at a height above the surface of ${n - 1 === 1 ? 'one radius' : `${n - 1} times the radius`} of ${w}.`, a:Q(g0 / (n * n), '', 'N kg⁻¹'), t:[[Q(g0 / ((n - 1) ** 2)), 'Measure from the centre, so add on the radius.'], [Q(g0 / n), 'It’s an inverse square law.']].slice(n === 2 ? 1 : 0), s:['Field strength follows an inverse square law, measured from the centre.', `From the centre, that’s ${n} radii`, `g = ${sf(g0)} ÷ ${n}² = ${sf(g0 / (n * n))} N kg⁻¹`]};
  }},
  {id:'p-gpot', n:'Gravitational potential', g(R) {
    const M = 5.97e24, r0 = 6.37e6, m = R.i(12, 95) * 10, H = R.i(4, 95) * 1e5, r = r0 + H, V0 = r4(BigG * M / r0), V1 = r4(BigG * M / r), up1 = r4(V0 - V1), W = m * up1;
    return {q:`Find the gravitational potential ${sci(H, 2)} m above the Earth’s surface, and the energy needed to lift a ${m} kg satellite to there from the surface. The Earth has a mass of 5.97 × 10²⁴ kg and a radius of 6.37 × 10⁶ m.`, d:K('G'), a:[Q(-V1, 'V =', 'J kg⁻¹'), Q(W, 'Energy =', 'J')], t:[[[V1, null], 'Gravitational potential is negative: it’s zero at infinity and you have to do work to get there.'], [[null, m * g * H], 'g gets weaker as you go up, so mgh gives too much. Use the change in potential.']], s:['V = −GM/r, measured from the centre. Energy = mass × change in potential.', `r = 6.37 × 10⁶ + ${sci(H, 2)} = ${sci(r, 4)} m`, `There: V = ${sci4(-V1)} J kg⁻¹. At the surface: V = ${sci4(-V0)} J kg⁻¹`, `It goes up by ${sci4(up1)} J kg⁻¹, so energy = ${m} × ${sci4(up1)} = ${sci(W)} J`]};
  }},
  {id:'p-orbit', n:'Orbits', g(R) {
    const M = 5.97e24, H = R.i(3, 200) * 1e5, Hs = sci(H, H < 1e7 ? 2 : 3), r = 6.37e6 + H, v2 = r4(BigG * M / r), v = r4(Math.sqrt(v2)), T = 2 * PI * r / v;
    if (R.b()) return {q:`A satellite orbits the Earth ${Hs} m above its surface. Find its speed, and its period. The Earth has a mass of 5.97 × 10²⁴ kg and a radius of 6.37 × 10⁶ m.`, d:K('G'), a:[Q(v, 'Speed =', 'm s⁻¹'), Q(T, 'Period =', 's')], t:[[[Math.sqrt(BigG * M / H), null], 'Measure from the centre of the Earth: add its radius.']], s:['Gravity provides the centripetal force: GMm/r² = mv²/r, so v² = GM/r.', `r = 6.37 × 10⁶ + ${Hs} = ${sci4(r)} m`, `v² = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ ÷ (${sci4(r)}) = ${sci4(v2)}`, `v = √(${sci4(v2)}) = ${sf(v, 4)} m s⁻¹`, `T = 2πr/v = 2π × ${sci4(r)} ÷ ${sf(v, 4)} = ${eng(T)} s`]};
    const [w, r1, rs, d, t] = R.p([['Io orbits Jupiter', 4.22e8, '4.22 × 10⁸', 'Jupiter', 1.77], ['Europa orbits Jupiter', 6.71e8, '6.71 × 10⁸', 'Jupiter', 3.55], ['Titan orbits Saturn', 1.22e9, '1.22 × 10⁹', 'Saturn', 15.9], ['The Moon orbits the Earth', 3.84e8, '3.84 × 10⁸', 'the Earth', 27.3], ['Triton orbits Neptune', 3.55e8, '3.55 × 10⁸', 'Neptune', 5.88], ['Phobos orbits Mars', 9.38e6, '9.38 × 10⁶', 'Mars', .319], ['Callisto orbits Jupiter', 1.88e9, '1.88 × 10⁹', 'Jupiter', 16.7]]), T0 = r4(t * 86400), M0 = 4 * PI * PI * r1 ** 3 / (BigG * T0 ** 2); return {q:`${w} once every ${N(t)} days, at a distance of ${rs} m from its centre. Find the mass of ${d}.`, d:K('G'), a:Q(M0, '', 'kg'), s:['Gravity provides the centripetal force, which leads to T² = 4π²r³/(GM).', `T = ${N(t)} × 86400 = ${sci4(T0)} s`, `M = 4π²r³/(GT²) = 4π² × (${rs})³ ÷ (6.67 × 10⁻¹¹ × (${sci4(T0)})²)`, `= ${sci(M0)} kg`]};
  }},
  {id:'p-escape', n:'Escape velocity', g(R) {
    const [w, M, Ms, r, rs] = R.p([['the Moon', 7.35e22, '7.35 × 10²²', 1.74e6, '1.74 × 10⁶'], ['Mars', 6.42e23, '6.42 × 10²³', 3.39e6, '3.39 × 10⁶'], ['Venus', 4.87e24, '4.87 × 10²⁴', 6.05e6, '6.05 × 10⁶'], ['Mercury', 3.3e23, '3.30 × 10²³', 2.44e6, '2.44 × 10⁶'], ['Jupiter', 1.9e27, '1.90 × 10²⁷', 6.99e7, '6.99 × 10⁷'], ['the Earth', 5.97e24, '5.97 × 10²⁴', 6.37e6, '6.37 × 10⁶'], ['Pluto', 1.3e22, '1.30 × 10²²', 1.19e6, '1.19 × 10⁶'], ['the Sun', 1.99e30, '1.99 × 10³⁰', 6.96e8, '6.96 × 10⁸'], ['Uranus', 8.68e25, '8.68 × 10²⁵', 2.54e7, '2.54 × 10⁷'], ['Neptune', 1.02e26, '1.02 × 10²⁶', 2.46e7, '2.46 × 10⁷'], ['Ceres', 9.4e20, '9.40 × 10²⁰', 4.7e5, '4.70 × 10⁵'], ['Saturn', 5.68e26, '5.68 × 10²⁶', 5.82e7, '5.82 × 10⁷']]), v2 = r4(2 * BigG * M / r), v = Math.sqrt(v2);
    return {q:`${w[0].toUpperCase() + w.slice(1)} has a mass of ${Ms} kg and a radius of ${rs} m. Find the escape velocity from its surface.`, d:K('G'), a:Q(v, '', 'm s⁻¹'), t:[[Q(v / Math.SQRT2), 'That’s the speed for an orbit just above the surface. Don’t forget the 2.'], [Q(v * v), 'That’s v². Take the square root.']], s:['It needs enough kinetic energy to climb out: ½mv² = GMm/r. The mass cancels.', `v² = 2GM/r = 2 × 6.67 × 10⁻¹¹ × ${Ms} ÷ (${rs}) = ${sci4(v2)}`, `v = √(${sci4(v2)}) = ${eng(v)} m s⁻¹`]};
  }},
],

/* ================= Electric fields ================= */
'ph-electric-fields':[
  {id:'p-coulomb', n:'Coulomb’s law', g(R) {
    const a = R.d(1.2, 9.5), b = R.d(1.2, 9.5), r = R.i(2, 48) / 100, qq = r4(a * b * 1e-18), F = qq / (4 * PI * E0 * r * r);
    return {q:`Two small charged spheres have charges of ${N(a)} nC and ${N(b)} nC. Their centres are ${N(r)} m apart. Find the force between them.`, d:K('E0'), a:Q(F, '', 'N'), t:[[Q(F * r), 'Square the distance.']], s:['F = Q₁Q₂/(4πε₀r²).', `Q₁Q₂ = ${N(a)} × 10⁻⁹ × ${N(b)} × 10⁻⁹ = ${sci4(qq)} C²`, `F = ${sci4(qq)} ÷ (4π × 8.85 × 10⁻¹² × ${N(r)}²) = ${sci(F)} N`]};
  }},
  {id:'p-plates', n:'Between parallel plates', g(R) {
    const V0 = R.i(6, 95) * 50, d = R.i(5, 60), E = r4(V0 / (d / 1000)), F = r4(E * e);
    if (R.b()) return {q:`Two parallel plates ${d} mm apart have a potential difference of ${big(V0)} V. Find the electric field strength between them, and the force on an electron there.`, d:K('e'), a:[Q(E, 'E =', 'V m⁻¹'), Q(E * e, 'F =', 'N')], t:[[[V0 / d, null], 'Change the distance into metres.'], [[V0 * d / 1000, null], 'Divide by the distance: E = V/d.']], s:['The field is uniform, so E = V/d. Then F = EQ.', `E = ${V0} ÷ ${N(d / 1000)} = ${sci4(E)} V m⁻¹`, `F = ${sci4(E)} × 1.60 × 10⁻¹⁹ = ${sci(E * e)} N`]};
    return {q:`Two parallel plates ${d} mm apart have a potential difference of ${big(V0)} V. Find the acceleration of an electron between them.`, d:K('e me'), a:Q(F / Me, '', 'm s⁻²'), s:['E = V/d, then F = EQ, then a = F/m.', `E = ${V0} ÷ ${N(d / 1000)} = ${sci4(E)} V m⁻¹`, `F = ${sci4(E)} × 1.60 × 10⁻¹⁹ = ${sci4(F)} N`, `a = ${sci4(F)} ÷ (9.11 × 10⁻³¹) = ${sci(F / Me)} m s⁻²`]};
  }},
  {id:'p-efield', n:'Field and potential round a charge', g(R) {
    const q = R.d(1.2, 9.5), ng = R.b(), r = R.i(5, 90) / 100, k = r4(q * 1e-9 / (4 * PI * E0)), sg = ng ? -1 : 1;
    return {q:`Find the size of the electric field strength ${N(r)} m from a point charge of ${ng ? '−' : '+'}${N(q)} nC, and the electric potential there.`, d:K('E0'), a:[Q(k / (r * r), 'E =', 'V m⁻¹'), Q(sg * k / r, 'V =', 'V')], t:[[[k / r, sg * k / (r * r)], 'Field strength has r², and potential has r.'], ...(ng ? [[[null, k / r], 'The potential near a negative charge is negative.']] : [])], s:['E = Q/(4πε₀r²) and V = Q/(4πε₀r).', `Q/(4πε₀) = ${N(q)} × 10⁻⁹ ÷ (4π × 8.85 × 10⁻¹²) = ${sf(k, 4)} V m`, `E = ${sf(k, 4)} ÷ ${N(r)}² = ${eng(k / (r * r))} V m⁻¹`, `V = ${ng ? '−' : ''}${sf(k, 4)} ÷ ${N(r)} = ${eng(sg * k / r)} V`]};
  }},
  {id:'p-drop', n:'A charged drop held still', g(R) {
    const n = R.i(1, 8), d = R.i(4, 16), V0 = R.i(12, 90) * 10, m = n * e * V0 / (d / 1000) / g, ms = sci(m), M = +m.toPrecision(3), q = r4(M * g * d / 1000 / V0);
    return {q:`A charged oil drop of mass ${ms} kg is held still between horizontal plates ${d} mm apart, with ${V0} V across them. Find its charge, and how many electrons’ worth that is.`, d:K('g e'), a:[Q(q, 'Charge =', 'C'), X(N(n), 'Electrons =')], s:['The electric force up balances the weight: QV/d = mg.', `Q = mgd/V = ${ms} × 9.81 × ${N(d / 1000)} ÷ ${V0} = ${sci(q, 4)} C`, `${sci(q, 4)} ÷ (1.60 × 10⁻¹⁹) = ${dp(q / e, 2)}, so it’s ${n}`]};
  }},
  {id:'p-accel', n:'Accelerating a particle', g(R) {
    const [w, m, ms, key, V0] = R.p([['An electron', Me, '9.11 × 10⁻³¹', 'me', R.i(4, 48) * 50], ['A proton', Mp, '1.67 × 10⁻²⁷', 'mp', R.i(4, 95) * 100]]), v2 = r4(2 * e * V0 / m), v = Math.sqrt(v2);
    return {q:`${w}, starting from rest, is accelerated through a potential difference of ${big(V0)} V. Find the kinetic energy it gains, and its speed.`, d:K('e ' + key), a:[Q(e * V0, 'Energy =', 'J'), Q(v, 'Speed =', 'm s⁻¹')], t:[[[V0, null], 'That’s in eV. Change it into joules.'], [[null, v * v], 'That’s v². Take the square root.']], s:['Energy gained = QV, and it all becomes ½mv².', `QV = 1.60 × 10⁻¹⁹ × ${V0} = ${sci4(e * V0)} J`, `v² = 2 × ${sci4(e * V0)} ÷ (${ms}) = ${sci4(v2)}`, `v = √(${sci4(v2)}) = ${sci(v)} m s⁻¹`]};
  }},
],

/* ================= Capacitors ================= */
'ph-capacitors':[
  {id:'p-cap', n:'Charge and energy', g(R) {
    const [C0, u, p] = R.p([[R.i(10, 95) * 10, 'µF', -6], [R.d(1.2, 9.5), 'mF', -3], [R.i(10, 99), 'µF', -6]]), V0 = R.d(3, 48), F = C0 * 10 ** p, q = F * V0;
    return {q:`A ${N(C0)} ${u} capacitor is charged to ${N(V0)} V. Find the charge on it, and the energy it stores.`, a:[Q(q, 'Q =', 'C'), Q(q * V0 / 2, 'E =', 'J')], t:[[[null, q * V0], 'The energy is half of QV: the area under the graph is a triangle.']], s:['Q = CV, and E = ½CV².', `Q = ${N(C0)} × 10${up(p)} × ${N(V0)} = ${eng(q)} C`, `E = ½ × ${N(C0)} × 10${up(p)} × ${N(V0)}² = ${eng(q * V0 / 2)} J`]};
  }},
  {id:'p-rc', n:'Discharging and charging', g(R) {
    const r = R.i(12, 95) * 10, C0 = R.i(10, 95) * 10, T = r * C0 / 1000, V0 = R.p([5, 6, 9, 12]), t = Math.max(1, Math.round(T * R.i(3, 22) / 10)), f = Math.exp(-t / T), ch = R.i(0, 2) === 0, v = ch ? V0 * (1 - f) : V0 * f;
    return {q:ch ? `An empty ${C0} µF capacitor is charged through a ${r} kΩ resistor by a ${V0} V supply. Find the time constant, and the potential difference across the capacitor after ${t} s.` : `A ${C0} µF capacitor is charged to ${V0} V, then discharged through a ${r} kΩ resistor. Find the time constant, and the potential difference after ${t} s.`, a:[Q(T, 'RC =', 's'), Q(v, 'V =', 'V')], t:[[[null, V0 - v], ch ? 'That’s for a capacitor discharging. This one’s charging up.' : 'That’s for a capacitor charging up. This one’s discharging.']], s:[ch ? 'Time constant = RC. Charging: V = V₀(1 − e^(−t/RC)).' : 'Time constant = RC. Discharging: V = V₀e^(−t/RC).', `RC = ${r} × 10³ × ${C0} × 10⁻⁶ = ${N(T)} s`, ch ? `V = ${V0} × (1 − e^(−${t}/${N(T)})) = ${sf(v)} V` : `V = ${V0} × e^(−${t}/${N(T)}) = ${sf(v)} V`]};
  }},
  {id:'p-rctime', n:'How long it takes', g(R) {
    const r = R.i(12, 95) * 10, C0 = R.i(10, 95) * 10, T = r * C0 / 1000, V0 = R.p([5, 6, 9, 12]), k = R.i(0, 2), v = R.till(() => R.d(.8, V0 * .7), v => v !== 1), t = T * Math.log(V0 / v);
    if (k) return {q:`A ${C0} µF capacitor charged to ${V0} V is discharged through a ${r} kΩ resistor. How long does it take to fall to ${N(v)} V?`, a:Q(t, '', 's'), t:[[Q(T * Math.log10(V0 / v)), 'Use ln, not log₁₀.']], s:['Rearrange V = V₀e^(−t/RC) with logs: t = RC ln(V₀/V).', `RC = ${r} × 10³ × ${C0} × 10⁻⁶ = ${N(T)} s`, `t = ${N(T)} × ln(${V0}/${N(v)}) = ${sf(t)} s`]};
    const h0 = R.i(8, 90), R0 = R.i(12, 95) * 10, T0 = r4(h0 / Math.LN2), Cx = T0 / (R0 * 1e3); return {q:`A capacitor discharges through a ${R0} kΩ resistor. The potential difference across it halves every ${h0} s. Find its capacitance.`, a:Q(Cx, '', 'F'), t:[[Q(h0 / (R0 * 1e3)), 'The time to halve isn’t the time constant. It’s 0.69RC.']], s:['The time to halve is RC ln 2, or 0.69RC.', `RC = ${h0} ÷ ln 2 = ${sf(T0, 4)} s`, `C = ${sf(T0, 4)} ÷ (${R0} × 10³) = ${sci(Cx)} F`]};
  }},
  {id:'p-plate', n:'Parallel plate capacitors', g(R) {
    const a = R.i(8, 30), d = R.d(.4, 4), er = R.p([1, 2.3, 3.5, 5.4, 6]), C0 = (a / 100) ** 2 * E0 * er / (d / 1000);
    return {q:`Two square metal plates with sides of ${a} cm are ${N(d)} mm apart, with ${er === 1 ? 'air' : `a material of relative permittivity ${er}`} between them. Find the capacitance.`, d:K('E0'), a:Q(C0, '', 'F'), t:er === 1 ? [] : [[Q(C0 / er), 'Multiply by the relative permittivity.']], s:['C = Aε₀εᵣ/d. For air, εᵣ is 1.', `A = ${N(a / 100)}² = ${N((a / 100) ** 2)} m²`, `C = ${N((a / 100) ** 2)} × 8.85 × 10⁻¹²${er === 1 ? '' : ` × ${er}`} ÷ (${N(d)} × 10⁻³) = ${sci(C0)} F`]};
  }},
],

/* ================= Magnetic fields ================= */
'ph-magnetic-fields':[
  {id:'p-bil', n:'Force on a wire', g(R) {
    const B = R.i(12, 480) / 1000, I = R.d(.8, 9.5), l = R.i(3, 40) / 100;
    if (R.b()) return {q:`A wire ${N(l * 100)} cm long carries ${N(I)} A at right angles to a magnetic field of ${N(B)} T. Find the force on it.`, a:Q(B * I * l, '', 'N'), t:[[Q(B * I * l * 100), 'Change the length into metres.']], s:['F = BIl, when the wire is at right angles to the field.', `F = ${N(B)} × ${N(I)} × ${N(l)} = ${eng(B * I * l)} N`]};
    const m = R.d(.8, 9.5, 2), F0 = r4(m * 1e-3 * g), B0 = F0 / (I * l); return {q:`A magnet sits on a balance, and a wire is held between its poles with ${N(l * 100)} cm of it in the field. A current of ${N(I)} A changes the reading by ${N(m)} g. Find the magnetic flux density.`, d:K('g'), a:Q(B0, '', 'T'), t:[[Q(m * g / (I * l)), 'Change grams into kilograms.'], [Q(m * 1e-3 / (I * l)), 'Turn the mass into a force: multiply by g.']], s:['The change in reading, times g, is the force on the wire: F = BIl.', `F = ${N(m)} × 10⁻³ × 9.81 = ${sci4(F0)} N`, `B = F/(Il) = ${sci4(F0)} ÷ (${N(I)} × ${N(l)}) = ${eng(B0)} T`]};
  }},
  {id:'p-bqv', n:'Particles in a magnetic field', g(R) {
    const [w, m, ms, key, p] = R.p([['An electron', Me, '9.11 × 10⁻³¹', 'me', 7], ['A proton', Mp, '1.67 × 10⁻²⁷', 'mp', 6]]), [v, vs] = pow10(R, 1.1, 9.5, p === 7 ? 6 : 5), B = p === 7 ? R.i(12, 95) / 10000 : R.i(12, 95) / 100, r = m * v / (B * e);
    return {q:`${w} moves at ${vs} m s⁻¹ at right angles to a magnetic field of ${eng(B, 2)} T. Find the force on it, and the radius of its circular path.`, d:K('e ' + key), a:[Q(B * e * v, 'F =', 'N'), Q(r, 'r =', 'm')], s:['F = BQv, and it provides the centripetal force: BQv = mv²/r, so r = mv/(BQ).', `F = ${N(B)} × 1.60 × 10⁻¹⁹ × ${vs} = ${sci(B * e * v)} N`, `r = ${ms} × ${vs} ÷ (${N(B)} × 1.60 × 10⁻¹⁹) = ${eng(r)} m`]};
  }},
  {id:'p-flux', n:'Flux linkage and induced e.m.f.', g(R) {
    const n = R.i(4, 60) * 10, A = R.i(4, 60), B = R.i(12, 480) / 1000, t = R.i(5, 95) / 1000, L = r4(B * A * 1e-4 * n);
    return {q:`A coil of ${n} turns with an area of ${A} cm² is at right angles to a magnetic field of ${N(B)} T. The field falls steadily to zero in ${N(t)} s. Find the flux linkage at the start, and the size of the e.m.f.`, a:[Q(L, 'Flux linkage =', 'Wb turns'), Q(L / t, 'e.m.f. =', 'V')], t:[[[L / n, null], 'That’s the flux through one turn. Multiply by the number of turns.'], [[L * 1e4, null], '1 cm² is 10⁻⁴ m².']], s:['Flux linkage = BAN. The e.m.f. is how fast it changes.', `BAN = ${N(B)} × ${A} × 10⁻⁴ × ${n} = ${eng4(L)} Wb turns`, `e.m.f. = ${eng4(L)} ÷ ${N(t)} = ${eng(L / t)} V`]};
  }},
  {id:'p-blv', n:'A moving wire', g(R) {
    const [q, B, l, v, Bs] = R.p([() => { const l = R.i(18, 65), v = R.i(120, 260), B = R.d(2.5, 6); return [`A plane with wings ${l} m from tip to tip flies level at ${v} m s⁻¹. The vertical part of the Earth’s magnetic field is ${N(B)} × 10⁻⁵ T.`, B * 1e-5, l, v, `${N(B)} × 10⁻⁵`]; }, () => { const l = R.i(8, 60) / 100, v = R.d(.4, 6), B = R.i(12, 480) / 1000; return [`A metal rod ${N(l)} m long moves at ${N(v)} m s⁻¹ at right angles to a magnetic field of ${N(B)} T.`, B, l, v, N(B)]; }])();
    return {q:`${q} Find the e.m.f. between its ends.`.replace('its ends', /plane/.test(q) ? 'the wing tips' : 'its ends'), a:Q(B * l * v, '', 'V'), s:['It cuts through an area of l × v every second, so the e.m.f. is Blv.', `e.m.f. = ${Bs} × ${N(l)} × ${N(v)} = ${eng(B * l * v)} V`]};
  }},
  {id:'p-coil', n:'A rotating coil', g(R) {
    const n = R.i(4, 40) * 10, A = R.i(8, 90), B = R.i(12, 480) / 1000, f = R.p([10, 15, 20, 25, 30, 50]), w = r4(2 * PI * f), v = B * A * 1e-4 * n * w;
    return {q:`A coil of ${n} turns with an area of ${A} cm² spins ${f} times a second in a magnetic field of ${N(B)} T. Find the peak e.m.f.`, a:Q(v, '', 'V'), t:[[Q(v / (2 * PI)), 'Use ω = 2πf, not f.']], s:['ε = BANω sin ωt, so the peak is BANω.', `ω = 2π × ${f} = ${sf(w, 4)} rad s⁻¹`, `BANω = ${N(B)} × ${A} × 10⁻⁴ × ${n} × ${sf(w, 4)} = ${sf(v)} V`]};
  }},
  {id:'p-rmsv', n:'Peak and r.m.s.', g(R) {
    const V0 = R.p([12, 17, 24, 34, 48, 170, 325, 6, 9, 15, 20]), r = R.i(4, 95), rm = r4(V0 / Math.SQRT2);
    return {q:`A sinusoidal alternating supply with a peak voltage of ${V0} V is connected to a ${r} Ω resistor. Find the r.m.s. voltage, and the mean power in the resistor.`, a:[Q(rm, 'V =', 'V'), Q(rm * rm / r, 'P =', 'W')], t:[[[null, V0 * V0 / r], 'That’s the peak power. Use the r.m.s. voltage for the mean.'], [[V0 * Math.SQRT2, null], 'The r.m.s. value is smaller than the peak: divide by √2.']], s:['r.m.s. = peak ÷ √2. The mean power is V²/R, using the r.m.s. voltage.', `${V0}/√2 = ${sf(rm, 4)} V`, `P = ${sf(rm, 4)}² ÷ ${r} = ${sf(rm * rm / r)} W`]};
  }},
  {id:'p-trans', n:'Transformers', g(R) {
    const Vp = R.p([230, 230, 11000, 400]), np = R.i(8, 60) * 50, Vs = R.p([5, 9, 12, 20, 24]), ns = np * Vs / Vp, Is = R.d(.6, 6), ef = R.i(85, 99); if (Math.abs(ns - Math.round(ns)) > .02 * ns || ns < 4) { const Pin = r4(Vs * Is / (ef / 100)); return R.b() ? this.g(R) : {q:`A transformer has ${np} turns on its primary coil, which is connected to a ${big(Vp)} V supply. Its secondary coil gives ${Vs} V and a current of ${N(Is)} A, and it’s ${ef}% efficient. Find the current in the primary coil.`, a:Q(Pin / Vp, '', 'A'), t:[[Q(Vs * Is / Vp), 'That’s if it were 100% efficient. More power has to go in than comes out.'], [Q(Vs * Is * ef / 100 / Vp), 'More power goes in than comes out, so divide by the efficiency.']], s:['Efficiency = power out ÷ power in.', `Power out = ${Vs} × ${N(Is)} = ${N(Vs * Is)} W`, `Power in = ${N(Vs * Is)} ÷ ${N(ef / 100)} = ${sf(Pin, 4)} W`, `Current = ${sf(Pin, 4)} ÷ ${Vp} = ${eng(Pin / Vp)} A`]}; }
    return {q:`A transformer changes ${big(Vp)} V to ${Vs} V. Its primary coil has ${np} turns. How many turns does its secondary coil have, to the nearest whole number?`, a:V(ns, '', '', {dp:0}), t:[[Q(np * Vp / Vs), 'It’s stepping the voltage down, so there are fewer turns on the secondary.']], s:['The turns are in the same ratio as the voltages: Nₛ/Nₚ = Vₛ/Vₚ.', `Nₛ = ${np} × ${Vs}/${Vp} = ${N(ns, 1)}${Math.abs(ns - Math.round(ns)) < .05 ? ' turns' : `, so about ${dp(ns, 0)} turns`}`]};
  }},
],

/* ================= Nuclear physics ================= */
'ph-nuclear-physics':[
  {id:'p-chain', n:'Balance a decay', g(R) {
    const [w, A, Z] = R.p([['Uranium-238', 238, 92], ['Thorium-232', 232, 90], ['Radium-226', 226, 88], ['Plutonium-239', 239, 94], ['Uranium-235', 235, 92], ['Radon-222', 222, 86], ['Polonium-218', 218, 84]]), a = R.i(1, 4), b = R.i(1, 3), n = ['', 'one', 'two', 'three', 'four'];
    return {q:`${w} (proton number ${Z}) gives out ${n[a]} alpha particle${a > 1 ? 's' : ''} and ${n[b]} beta-minus particle${b > 1 ? 's' : ''} as it decays. Find the nucleon number and the proton number of the nucleus that’s left.`, a:[X(N(A - 4 * a), 'Nucleon number ='), X(N(Z - 2 * a + b), 'Proton number =')], t:[[[null, Z - 2 * a - b], 'Beta-minus turns a neutron into a proton, so the proton number goes up.']], s:['An alpha takes away 4 nucleons, 2 of them protons. A beta-minus turns a neutron into a proton.', `Nucleons: ${A} − ${a === 1 ? '4' : `${a} × 4`} = ${A - 4 * a}`, `Protons: ${Z} − ${a === 1 ? '2' : `${a} × 2`} + ${b} = ${Z - 2 * a + b}`]};
  }},
  {id:'p-activity', n:'Activity and the decay constant', g(R) {
    const [w, t, u, s0] = R.p([['iodine-131', 8, 'days', 86400], ['technetium-99m', 6, 'hours', 3600], ['cobalt-60', 5.3, 'years', 3.16e7], ['caesium-137', 30, 'years', 3.16e7], ['sodium-24', 15, 'hours', 3600], ['radon-222', 3.8, 'days', 86400], ['phosphorus-32', 14.3, 'days', 86400], ['fluorine-18', 110, 'minutes', 60]]), [n, ns] = pow10(R, 1.1, 9.5, R.i(12, 16)), hs = r4(t * s0), l = r4(Math.LN2 / hs);
    return {q:`A sample has ${ns} atoms of ${w}, which has a half-life of ${N(t)} ${u}. Find its decay constant, and its activity.`, d:u === 'years' ? '1 year = 3.16 × 10⁷ s' : '', a:[Q(l, 'λ =', 's⁻¹'), Q(l * n, 'A =', 'Bq')], t:[[[Math.LN2 / t, null], 'Change the half-life into seconds.'], [[1 / (t * s0), null], 'λ = ln 2 ÷ half-life.']], s:['λ = ln 2 ÷ half-life (in seconds), and A = λN.', `Half-life = ${sci4(hs)} s, so λ = ln 2 ÷ (${sci4(hs)}) = ${sci4(l)} s⁻¹`, `A = ${sci4(l)} × ${ns} = ${sci(l * n)} Bq`]};
  }},
  {id:'p-decay', n:'What’s left after a while', g(R) {
    const h0 = R.d(2, 28), u = R.p(['hours', 'days', 'minutes']), A = R.i(12, 95) * 10, t = Math.max(2, Math.round(h0 * R.i(4, 38) / 10)), l = r4(Math.LN2 / h0), v = A * Math.exp(-l * t);
    return {q:`A source has an activity of ${A} Bq and a half-life of ${N(h0)} ${u}. Find its activity ${t} ${u} later.`, a:Q(v, '', 'Bq'), t:[[Q(A - v), 'That’s how much it’s fallen by.'], [Q(A * Math.exp(-t / h0)), 'The half-life isn’t 1/λ. λ = ln 2 ÷ half-life.']], s:['A = A₀e^(−λt), with λ = ln 2 ÷ half-life. Or multiply by ½ once for every half-life.', `λ = ln 2 ÷ ${N(h0)} = ${sf(l, 4)} per ${u.slice(0, -1)}`, `A = ${A} × e^(−${sf(l, 4)} × ${t}) = ${sf(v)} Bq`]};
  }},
  {id:'p-age', n:'How old is it?', g(R) {
    const p = R.i(12, 92), l = r4(Math.LN2 / 5730), t = Math.log(100 / p) / l;
    if (R.b()) return {q:`The activity of the carbon-14 in some old wood is ${p}% of that in living wood. Carbon-14 has a half-life of 5730 years. How old is the wood?`, a:Q(t, '', 'years'), t:[[Q(5730 * (100 - p) / 50), 'It doesn’t fall in a straight line. Use logs.'], [Q(5730 * Math.log(100 / (100 - p)) / Math.LN2), `It’s fallen to ${p}%, not by ${p}%.`]], s:['Rearrange A = A₀e^(−λt) with logs: t = ln(A₀/A) ÷ λ.', `λ = ln 2 ÷ 5730 = ${sci4(l)} per year`, `t = ln(100/${p}) ÷ (${sci4(l)}) = ${sf(t)} years`]};
    const h0 = R.d(1.5, 28), A = R.i(30, 95) * 10, B = Math.round(A * R.i(12, 80) / 100), l0 = r4(Math.LN2 / h0), T = Math.log(A / B) / l0; return {q:`A source has a half-life of ${N(h0)} days. How long does its activity take to fall from ${A} Bq to ${B} Bq?`, a:Q(T, '', 'days'), t:[[Q(h0 * A / B / 2), 'It doesn’t fall in a straight line. Use logs.']], s:['Rearrange A = A₀e^(−λt) with logs: t = ln(A₀/A) ÷ λ.', `λ = ln 2 ÷ ${N(h0)} = ${sf(l0, 4)} per day`, `t = ln(${A}/${B}) ÷ ${sf(l0, 4)} = ${sf(T)} days`]};
  }},
  {id:'p-radius', n:'Size of a nucleus', g(R) {
    const [w, A] = R.p([['carbon-12', 12], ['oxygen-16', 16], ['aluminium-27', 27], ['iron-56', 56], ['copper-63', 63], ['silver-107', 107], ['gold-197', 197], ['lead-208', 208], ['uranium-238', 238], ['calcium-40', 40], ['helium-4', 4], ['tin-120', 120]]), r0 = R.p([1.2, 1.25, 1.05]), v = r0 * Math.cbrt(A);
    return {q:`Find the radius of a nucleus of ${w}, using r₀ = ${N(r0)} × 10⁻¹⁵ m.`, a:Q(v * 1e-15, '', 'm'), t:[[Q(r0 * Math.sqrt(A) * 1e-15), 'It’s the cube root of the nucleon number.'], [Q(r0 * A * 1e-15), 'It’s the cube root of the nucleon number.']], s:['R = r₀A^(1/3), as the volume goes up with the number of nucleons.', `R = ${N(r0)} × 10⁻¹⁵ × ∛${A} = ${sci(v * 1e-15)} m`]};
  }},
  {id:'p-binding', n:'Binding energy', g(R) {
    const [w, A, Z, M] = R.p([['helium-4', 4, 2, 4.00151], ['lithium-7', 7, 3, 7.01436], ['beryllium-9', 9, 4, 9.00999], ['carbon-12', 12, 6, 11.99671], ['nitrogen-14', 14, 7, 13.99923], ['oxygen-16', 16, 8, 15.99053], ['aluminium-27', 27, 13, 26.97441], ['calcium-40', 40, 20, 39.95162], ['iron-56', 56, 26, 55.92068], ['uranium-235', 235, 92, 234.99346], ['hydrogen-3', 3, 1, 3.0155], ['helium-3', 3, 2, 3.01493]]), n = A - Z, T = Z * 1.00728 + n * 1.00867, dm = T - M, E = dm * 931.5;
    return {q:`The mass of a ${w} nucleus is ${N(M)} u. It has ${Z} proton${Z > 1 ? 's' : ''} (1.00728 u each) and ${n} neutron${n > 1 ? 's' : ''} (1.00867 u each). Find its mass defect, and its binding energy per nucleon.`, d:K('u'), a:[Q(dm, 'Mass defect =', 'u'), Q(E / A, 'Per nucleon =', 'MeV')], t:[[[null, E], `That’s the binding energy of the whole nucleus. Divide by its ${A} nucleons.`]], s:['Add up the separate nucleons and take away the mass of the nucleus. Then 1 u is 931.5 MeV.', `${Z} × 1.00728 + ${n} × 1.00867 = ${N(T, 5)} u`, `Mass defect = ${N(T, 5)} − ${N(M)} = ${N(dm, 5)} u`, `Binding energy = ${N(dm, 5)} × 931.5 = ${sf(E, 4)} MeV`, `÷ ${A} = ${sf(E / A)} MeV per nucleon`]};
  }},
  {id:'p-qvalue', n:'Energy from fusion and fission', g(R) {
    const [q, L0, L1] = R.p([
      ['A hydrogen-2 nucleus fuses with a hydrogen-3 nucleus to make a helium-4 nucleus and a neutron.', [['hydrogen-2', 2.01355], ['hydrogen-3', 3.0155]], [['helium-4', 4.00151], ['neutron', 1.00867]]],
      ['Two hydrogen-2 nuclei fuse to make a helium-3 nucleus and a neutron.', [['hydrogen-2', 2.01355, 2]], [['helium-3', 3.01493], ['neutron', 1.00867]]],
      ['Two hydrogen-2 nuclei fuse to make a hydrogen-3 nucleus and a proton.', [['hydrogen-2', 2.01355, 2]], [['hydrogen-3', 3.0155], ['proton', 1.00728]]],
      ['A hydrogen-2 nucleus fuses with a helium-3 nucleus to make a helium-4 nucleus and a proton.', [['hydrogen-2', 2.01355], ['helium-3', 3.01493]], [['helium-4', 4.00151], ['proton', 1.00728]]],
      ['A polonium-210 nucleus decays into lead-206 by giving out an alpha particle.', [['polonium-210', 209.93679]], [['lead-206', 205.92949], ['alpha particle', 4.00151]]],
      ['A radium-226 nucleus decays into radon-222 by giving out an alpha particle.', [['radium-226', 225.97713]], [['radon-222', 221.9704], ['alpha particle', 4.00151]]],
      ['A uranium-238 nucleus decays into thorium-234 by giving out an alpha particle.', [['uranium-238', 238.00032]], [['thorium-234', 233.99423], ['alpha particle', 4.00151]]],
      ['A uranium-235 nucleus takes in a neutron and splits into barium-141, krypton-92 and three neutrons.', [['uranium-235', 234.99346], ['neutron', 1.00867]], [['barium-141', 140.88369], ['krypton-92', 91.90641], ['neutron', 1.00867, 3]]]]), add = L => L.reduce((a, [, m, n = 1]) => a + m * n, 0), a = add(L0), b = add(L1), dm = a - b, inJ = R.b(), E = inJ ? r4(dm * 931.5) : dm * 931.5, all = new Map([...L0, ...L1].map(x => [x[0], x[1]])), w = L => L.map(([, m, n]) => (n ? `${n} × ` : '') + N(m, 5)).join(' + ');
    return {q:`${q} Find the energy given out, in ${inJ ? 'joules' : 'MeV'}.`, tb:[['Particle', 'Mass / u'], ...[...all].map(([k, m]) => [k, N(m, 5)])], d:K('u') + (inJ ? ', ' + K('eV') : ''), a:Q(inJ ? E * 1.6e-13 : E, '', inJ ? 'J' : 'MeV'), s:['The mass goes down, and the missing mass turns up as energy: 1 u is 931.5 MeV.', `Before: ${w(L0)}${L0.length > 1 || L0[0][2] ? ` = ${N(a, 5)}` : ''} u`, `After: ${w(L1)} = ${N(b, 5)} u`, `Lost: ${N(dm, 5)} u, so E = ${N(dm, 5)} × 931.5 = ${sf(E, inJ ? 4 : 3)} MeV`, ...(inJ ? [`= ${sf(E, 4)} × 10⁶ × 1.60 × 10⁻¹⁹ = ${sci(E * 1.6e-13)} J`] : [])]};
  }},
  {id:'p-gamma', n:'Inverse square law for gamma', g(R) {
    const a = R.i(10, 30), b = a + R.i(8, 60), bg = R.i(15, 40), c1 = R.i(20, 95) * 10 + bg, v = (c1 - bg) * (a / b) ** 2 + bg;
    return {q:`A detector ${a} cm from a gamma source counts ${c1} a minute. The background count is ${bg} a minute. How many will it count each minute at ${b} cm?`, a:Q(v, '', ''), t:[[Q(c1 * (a / b) ** 2), 'Take off the background first, then add it back on at the end.'], [Q((c1 - bg) * (a / b) ** 2), 'The detector still picks up the background, so add it back on.'], [Q((c1 - bg) * a / b + bg), 'It’s an inverse square law: square the ratio of the distances.']], s:['Take off the background, use the inverse square law, then add the background back on.', `From the source: ${c1} − ${bg} = ${c1 - bg} a minute`, `${c1 - bg} × (${a}/${b})² = ${sf((c1 - bg) * (a / b) ** 2)}`, `With the background: ${sf(v)} a minute`]};
  }},
],

/* ================= Practicals and data ================= */
'ph-required-practicals-12':[
  {id:'p-gradient', n:'Get it from the gradient', g(R) {
    const v = R.p([
      () => { const m = R.d(3.85, 4.2, 2); return [`The period T of a pendulum is measured for different lengths l. A graph of T² (up) against l (across) is a straight line with a gradient of ${N(m)} s² m⁻¹. Find g.`, 4 * PI * PI / m, 'm s⁻²', 'T² = (4π²/g)l, so the gradient is 4π²/g.', `g = 4π² ÷ ${N(m)} = ${sf(4 * PI * PI / m)} m s⁻²`]; },
      () => { const m = R.d(17.8, 20.4); return [`A ball is dropped from different heights h and its speed v is measured at the bottom. A graph of v² (up) against h (across) has a gradient of ${N(m)} m s⁻². Find g.`, m / 2, 'm s⁻²', 'v² = 2gh, so the gradient is 2g.', `g = ${N(m)} ÷ 2 = ${sf(m / 2)} m s⁻²`]; },
      () => { const m = R.d(.4, 3.2, 2); return [`A graph of terminal potential difference (up) against current (across) for a battery has a gradient of −${N(m)} V A⁻¹. Find the internal resistance of the battery.`, m, 'Ω', 'V = ε − Ir, so the gradient is −r.', `r = ${N(m)} Ω`]; },
      () => { const r = R.i(12, 95) * 10, m = R.i(12, 95) / 1000, T = r4(1 / m), C0 = T / (r * 1e3); return [`A capacitor discharges through a ${r} kΩ resistor. A graph of ln V (up) against time (across) has a gradient of −${N(m)} s⁻¹. Find the capacitance.`, C0, 'F', 'ln V = ln V₀ − t/RC, so the gradient is −1/RC.', `RC = 1 ÷ ${N(m)} = ${sf(T, 4)} s`, `C = ${sf(T, 4)} ÷ (${r} × 10³) = ${sci(C0)} F`]; },
      () => { const l = R.d(1.5, 3), D = R.d(.3, .9, 2), A = r4(PI * (D / 2000) ** 2), Y = R.p([2e11, 1.2e11, 1e11, 7e10]), m = +(Y * A / l).toPrecision(3), E = m * l / A; return [`A wire ${N(l)} m long and ${N(D)} mm in diameter is stretched. A graph of force (up) against extension (across) has a gradient of ${sci(m)} N m⁻¹. Find the Young modulus of the metal.`, E, 'Pa', 'E = FL/(AΔL), so E is the gradient × L/A.', `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${sci4(A)} m²`, `E = ${sci(m)} × ${N(l)} ÷ (${sci4(A)}) = ${sci(E)} Pa`]; },
      () => { const D = R.d(.2, .8, 2), A = r4(PI * (D / 2000) ** 2), m = +(R.p([4.9e-7, 1.1e-6, 4.4e-7]) / A).toPrecision(3), r = m * A; return [`A graph of resistance (up) against length (across) for a wire ${N(D)} mm in diameter has a gradient of ${N(m)} Ω m⁻¹. Find the resistivity of the metal.`, r, 'Ω m', 'R = ρL/A, so the gradient is ρ/A.', `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${sci4(A)} m²`, `ρ = ${N(m)} × ${sci4(A)} = ${sci(r)} Ω m`]; },
      () => { const s0 = R.d(.2, .8), l = R.i(420, 680), m = +(l * 1e-9 / (s0 * 1e-3)).toPrecision(3), L0 = m * s0 * 1e-3; return [`Laser light passes through two slits ${N(s0)} mm apart. A graph of fringe spacing w (up) against the distance D to the screen (across) has a gradient of ${sci(m)}. Find the wavelength of the light.`, L0, 'm', 'w = (λ/s)D, so the gradient is λ/s.', `λ = ${sci(m)} × ${N(s0)} × 10⁻³ = ${sci(L0)} m`]; },
      () => { const m = R.d(.4, 2.6, 2); return [`Different masses m bounce on a spring. A graph of T² (up) against m (across) has a gradient of ${N(m)} s² kg⁻¹. Find the stiffness of the spring.`, 4 * PI * PI / m, 'N m⁻¹', 'T² = (4π²/k)m, so the gradient is 4π²/k.', `k = 4π² ÷ ${N(m)} = ${sf(4 * PI * PI / m)} N m⁻¹`]; },
      () => { const m = R.d(3.85, 4.4, 2); return [`Different frequencies f of light shine on a metal. A graph of stopping potential (up) against f (across) has a gradient of ${N(m)} × 10⁻¹⁵ V s. Use it to find a value for the Planck constant.`, m * 1e-15 * e, 'J s', 'eV = hf − φ, so the gradient is h/e.', `h = ${N(m)} × 10⁻¹⁵ × 1.60 × 10⁻¹⁹ = ${sci(m * 1e-15 * e)} J s`]; },
      () => { const l = R.i(3, 9) / 100, m = R.i(8, 45) / 1000; return [`A wire has ${N(l * 100)} cm of its length in a magnetic field, at right angles to it. A graph of the force on it (up) against the current (across) has a gradient of ${N(m)} N A⁻¹. Find the magnetic flux density.`, m / l, 'T', 'F = BIl, so the gradient is Bl.', `B = ${N(m)} ÷ ${N(l)} = ${sf(m / l)} T`]; },
      () => { const V0 = R.i(12, 60) / 10, T = R.i(290, 340), n = R.d(.1, .6, 2), m = Math.round(n * Rg / (V0 * 1e-3)); return [`Some gas is sealed in ${N(V0)} × 10⁻³ m³. A graph of its pressure (up) against its temperature in kelvin (across) has a gradient of ${m} Pa K⁻¹. Find the number of moles of gas.`, m * V0 * 1e-3 / Rg, 'mol', 'pV = nRT, so the gradient is nR/V.', `n = ${m} × ${N(V0)} × 10⁻³ ÷ 8.31 = ${sf(m * V0 * 1e-3 / Rg)} mol`]; },
      () => { const T = R.i(20, 80), m = R.i(40, 140); return [`A string is under a tension of ${T} N. A graph of its first harmonic frequency f (up) against 1/l (across) has a gradient of ${m} m s⁻¹. Find the mass per unit length of the string.`, T / (4 * m * m), 'kg m⁻¹', 'f = (1/2l)√(T/μ), so the gradient is ½√(T/μ).', `√(T/μ) = 2 × ${m} = ${2 * m} m s⁻¹`, `μ = ${T} ÷ ${2 * m}² = ${sci(T / (4 * m * m))} kg m⁻¹`]; },
    ])();
    return {q:v[0], d:/Planck/.test(v[0]) ? K('e') : /pressure/.test(v[0]) ? K('R') : '', a:Q(v[1], '', v[2]), s:['Write the equation in the form y = mx + c, and see what stands where m does.', ...v.slice(3)]};
  }},
],
'ph-data-analysis-and-uncertainties':[
  {id:'p-line', n:'Gradient and its uncertainty', g(R) {
    const x1 = R.i(1, 8) / 10, x2 = +(x1 + R.i(6, 24) / 10).toFixed(1), m = R.d(1.2, 9), k = R.d(.2, 3), y1 = +(m * x1 + k).toFixed(2), y2 = +(m * x2 + k).toFixed(2), G0 = (y2 - y1) / (x2 - x1), W = +(G0 * (1 + R.p([-1, 1]) * R.i(4, 14) / 100)).toFixed(2), pc = Math.abs(W - G0) / G0 * 100;
    return {q:`A line of best fit goes through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)}). The ${W > G0 ? 'steepest' : 'shallowest'} line that still fits the error bars has a gradient of ${N(W)}. Find the gradient of the best line, and the percentage uncertainty in it.`, a:[Q(G0, 'Gradient ='), Q(pc, 'Uncertainty =', '%')], t:[[[1 / G0, null], 'It’s the change in y over the change in x, not the other way up.']], s:['Gradient = change in y ÷ change in x. Its uncertainty is the difference between the best line and the worst one.', `(${N(y2)} − ${N(y1)}) ÷ (${N(x2)} − ${N(x1)}) = ${sf(G0, 4)}`, `Difference = ${sf(Math.abs(W - G0), 3)}`, `${sf(Math.abs(W - G0), 3)} ÷ ${sf(G0, 4)} × 100 = ${sf(pc, 2)}%`]};
  }},
  {id:'p-loglog', n:'Straight lines from logs', g(R) {
    if (R.b()) { const n = R.p([.5, 1.5, 2, 3, -1, -2, 2.5]), ci = R.d(.2, 1.9, 2), k = 10 ** ci; return {q:`Two quantities follow y = kxⁿ. A graph of log₁₀ y (up) against log₁₀ x (across) is a straight line with a gradient of ${N(n)}, and it crosses the y-axis at ${N(ci)}. Find n and k.`, a:[X(N(n), 'n ='), Q(k, 'k =')], t:[[[null, ci], 'That’s log k. Undo the log.'], [[null, Math.exp(ci)], 'These are logs to base 10, so use 10 to the power.']], s:['Take logs: log y = n log x + log k. That’s a straight line.', `The gradient is n = ${N(n)}`, `log k = ${N(ci)}, so k = 10^(${N(ci)}) = ${sf(k)}`]}; }
    const m = R.i(8, 95) / 1000, ci = R.d(2.2, 7, 2); return {q:`The activity A of a source, in Bq, follows A = A₀e^(−λt). A graph of ln A (up) against t in hours (across) has a gradient of −${N(m)} per hour, and crosses the y-axis at ${N(ci)}. Find the starting activity, and the half-life.`, a:[Q(Math.exp(ci), 'A₀ =', 'Bq'), Q(Math.LN2 / m, 'Half-life =', 'hours')], t:[[[null, 1 / m], 'The half-life is ln 2 ÷ λ.']], s:['Take logs: ln A = ln A₀ − λt. The gradient is −λ.', `ln A₀ = ${N(ci)}, so A₀ = e^(${N(ci)}) = ${sf(Math.exp(ci))} Bq`, `Half-life = ln 2 ÷ ${N(m)} = ${sf(Math.LN2 / m)} hours`]};
  }},
],

/* ================= Options (AQA) ================= */
'ph-option-topic':[
  {id:'p-magnitude', o:'Astrophysics', n:'Magnitudes and distance', g(R) {
    const M = R.d(-6, 6), d = R.i(12, 950), m = +(M + 5 * Math.log10(d / 10)).toFixed(1), D = 10 * 10 ** ((m - M) / 5);
    if (R.b()) return {q:`A star has an apparent magnitude of ${N(m)} and an absolute magnitude of ${N(M)}. Find its distance in parsecs.`, a:Q(D, '', 'pc'), t:[[Q(10 * Math.exp((m - M) / 5)), 'It’s log to base 10, so use 10 to the power.']], s:['m − M = 5 log(d/10), with d in parsecs.', `log(d/10) = (${N(m)} − ${nz(M)})/5 = ${N((m - M) / 5)}`, `d = 10 × 10^(${N((m - M) / 5)}) = ${sf(D)} pc`]};
    const lg = r4(5 * Math.log10(d / 10)), v = m - lg; return {q:`A star ${d} pc away has an apparent magnitude of ${N(m)}. Find its absolute magnitude.`, a:V(v, 'M =', '', {dp:2}), t:[[V(m + lg, '', '', {dp:2}), 'Check the sign: it would look brighter from 10 pc, so its magnitude goes down.']], s:['m − M = 5 log(d/10), with d in parsecs.', `5 log(${d}/10) = ${N(lg)}`, `M = ${N(m)} − ${N(lg)} = ${dp(v, 2)}`]};
  }},
  {id:'p-wien', o:'Astrophysics', n:'Wien’s law', g(R) {
    const l = R.i(140, 960), T = 2.9e-3 / (l * 1e-9), t = R.i(28, 220) * 100;
    if (R.b()) return {q:`The light from a star is brightest at a wavelength of ${l} nm. Find the temperature of its surface.`, d:K('wien'), a:Q(T, '', 'K'), s:['Wien’s law: λT = 2.90 × 10⁻³ m K, for the brightest wavelength.', `T = 2.90 × 10⁻³ ÷ (${l} × 10⁻⁹) = ${eng(T)} K`]};
    return {q:`A star’s surface is at ${big(t)} K. At which wavelength is its light brightest?`, d:K('wien'), a:Q(2.9e-3 / t, '', 'm'), s:['Wien’s law: λT = 2.90 × 10⁻³ m K, for the brightest wavelength.', `λ = 2.90 × 10⁻³ ÷ ${t} = ${sci(2.9e-3 / t)} m`]};
  }},
  {id:'p-stefan', o:'Astrophysics', n:'Stefan’s law', g(R) {
    const [r, rs] = pow10(R, 1.1, 9.5, R.i(8, 10)), t = R.i(28, 95) * 100, S = r4(4 * PI * r * r), L0 = SB * S * t ** 4;
    if (R.b()) return {q:`A star has a radius of ${rs} m and a surface temperature of ${big(t)} K. Find its power output.`, d:K('SB'), a:Q(L0, '', 'W'), t:[[Q(L0 / 4), 'The surface area of a sphere is 4πr².']], s:['P = σAT⁴, and the area of a sphere is 4πr².', `A = 4π × (${rs})² = ${sci4(S)} m²`, `P = 5.67 × 10⁻⁸ × ${sci4(S)} × ${t}⁴ = ${sci(L0)} W`]};
    const [Lm, ls] = pow10(R, 1.1, 9.5, R.i(26, 29)), S0 = r4(Lm / (SB * t ** 4)), r0 = Math.sqrt(S0 / (4 * PI)); return {q:`A star gives out ${ls} W and has a surface temperature of ${big(t)} K. Find its radius.`, d:K('SB'), a:Q(r0, '', 'm'), t:[[Q(r0 * 2), 'The surface area of a sphere is 4πr².']], s:['Find the surface area from P = σAT⁴, then the radius from A = 4πr².', `A = ${ls} ÷ (5.67 × 10⁻⁸ × ${t}⁴) = ${sci4(S0)} m²`, `r = √(A/4π) = ${sci(r0)} m`]};
  }},
  {id:'p-starflux', o:'Astrophysics', n:'Brightness and distance', g(R) {
    const [P0, ps] = pow10(R, 1.1, 9.5, R.i(25, 30)), [d, ds] = pow10(R, 1.1, 9.5, R.i(16, 18)), S = r4(4 * PI * d * d), I = P0 / S;
    return {q:`A star gives out ${ps} W. Find the intensity of its light at the Earth, ${ds} m away.`, a:Q(I, '', 'W m⁻²'), t:[[Q(I * 4), 'The light spreads over a sphere, which has an area of 4πd².']], s:['The light spreads out over a sphere: I = P/(4πd²).', `4πd² = 4π × (${ds})² = ${sci4(S)} m²`, `I = ${ps} ÷ (${sci4(S)}) = ${sci(I)} W m⁻²`]};
  }},
  {id:'p-parallax', o:'Astrophysics', n:'Parsecs and light years', g(R) {
    const p = R.i(4, 760) / 1000, d = r4(1 / p);
    return {q:`A star has a parallax angle of ${N(p)} arc seconds. Find its distance in parsecs, and in light years. 1 pc = 3.26 light years.`, a:[Q(d, '', 'pc'), Q(d * 3.26, '', 'light years')], t:[[[null, d / 3.26], 'A parsec is longer than a light year, so there are more light years.']], s:['A star with a parallax of 1 arc second is 1 parsec away: d = 1/p.', `d = 1/${N(p)} = ${sf(d, 4)} pc`, `${sf(d, 4)} × 3.26 = ${sf(d * 3.26)} light years`]};
  }},
  {id:'p-hubble', o:'Astrophysics', n:'Red shift and Hubble’s law', g(R) {
    const l = R.p([656.3, 486.1, 434.0, 393.4, 589.0]), z = R.i(4, 70) / 1000, l2 = +(l * (1 + z)).toFixed(1), z0 = r4((l2 - l) / l), v = r4(z0 * c), H = 65;
    return {q:`A line in a galaxy’s light has a wavelength of ${N(l2)} nm. In the lab the same line is at ${dp(l, 1)} nm. Find how fast the galaxy is moving away, and its distance in megaparsecs.`, d:K('c H'), a:[Q(v, 'Speed =', 'm s⁻¹'), Q(v / 1000 / H, 'Distance =', 'Mpc')], t:[[[(l2 - l) / l2 * c, null], 'Divide by the wavelength in the lab, not the one in the galaxy’s light.'], [[null, v / H], 'H is in km s⁻¹ Mpc⁻¹, so change the speed into km s⁻¹.']], s:['Δλ/λ = v/c, then v = Hd.', `Δλ/λ = ${N(l2 - l, 1)}/${dp(l, 1)} = ${sf(z0, 4)}`, `v = ${sf(z0, 4)} × 3.00 × 10⁸ = ${sci4(v)} m s⁻¹`, `d = ${sf(v / 1000, 4)} ÷ 65 = ${sf(v / 1000 / H)} Mpc`]};
  }},
  {id:'p-scope', o:'Astrophysics', n:'Telescopes', g(R) {
    if (R.b()) { const fe = R.i(8, 40), M = R.i(12, 90), fo = fe * M / 1000; return {q:`A refracting telescope in normal adjustment has an objective lens of focal length ${N(fo)} m and an eyepiece of focal length ${fe} mm. Find its angular magnification, and the distance between the lenses.`, a:[Q(M, 'Magnification ='), Q(fo + fe / 1000, 'Distance =', 'm')], t:[[[1 / M, null], 'It’s the objective over the eyepiece.']], s:['M = f₀/fₑ, and in normal adjustment the lenses are f₀ + fₑ apart.', `M = ${N(fo)} ÷ ${N(fe / 1000)} = ${N(M)}`, `${N(fo)} + ${N(fe / 1000)} = ${N(fo + fe / 1000)} m`]}; }
    const l = R.i(410, 690), D = R.d(.1, 8), t = l * 1e-9 / D; return {q:`A telescope has an aperture ${N(D)} m across and is used with light of wavelength ${l} nm. Find the smallest angle it can resolve.`, a:Q(t, '', 'rad'), s:['Rayleigh criterion: θ ≈ λ/D.', `θ = ${l} × 10⁻⁹ ÷ ${N(D)} = ${sci(t)} rad`]};
  }},
  {id:'p-emratio', o:'Turning points in physics', n:'Specific charge of the electron', g(R) {
    const V0 = R.i(8, 60) * 50, B = R.i(8, 60) / 10000, r = Math.sqrt(2 * V0 * Me / e) / B, r3 = +r.toPrecision(3), v = 2 * V0 / (B * B * r3 * r3); if (r > .4 || r < .02) return this.g(R);
    return {q:`Electrons accelerated through ${big(V0)} V move in a circle of radius ${N(r3)} m in a magnetic field of ${N(B)} T. Use this to find the specific charge of the electron.`, a:Q(v, '', 'C kg⁻¹'), s:['½mv² = eV and BQv = mv²/r together give e/m = 2V/(B²r²).', `e/m = 2 × ${V0} ÷ (${N(B)}² × ${N(r3)}²)`, `= ${sci(v)} C kg⁻¹`]};
  }},
  {id:'p-micro', o:'Turning points in physics', n:'Electron wavelengths', g(R) {
    const V0 = R.i(8, 95) * 50, p2 = r4(2 * Me * e * V0), p = r4(Math.sqrt(p2)), l = h / p;
    return {q:`Electrons in a microscope are accelerated through ${big(V0)} V. Find their de Broglie wavelength.`, d:K('h e me'), a:Q(l, '', 'm'), s:['Their momentum p comes from ½mv² = eV, which gives p² = 2 × m × eV. Then λ = h/p.', `p² = 2 × 9.11 × 10⁻³¹ × 1.60 × 10⁻¹⁹ × ${V0} = ${sci4(p2)}`, `p = √(${sci4(p2)}) = ${sci4(p)} kg m s⁻¹`, `λ = 6.63 × 10⁻³⁴ ÷ (${sci4(p)}) = ${sci(l)} m`]};
  }},
  {id:'p-dilate', o:'Turning points in physics', n:'Time and length at high speed', g(R) {
    const b = R.p([.6, .7, .75, .8, .85, .9, .95, .98, .99, .995]), k = r4(Math.sqrt(1 - b * b));
    if (R.b()) { const t0 = R.p([2.2, 1.5, 3, 5, 26]), u = t0 === 26 ? 'ns' : 'µs'; return {q:`A particle that lasts ${N(t0)} ${u} when it’s still moves past you at ${N(b)}c. How long does it last, by your clock?`, a:Q(t0 / k, '', u), t:[[Q(t0 * k), 'Moving clocks run slow, so by your clock it lasts longer.']], s:['Time dilation: t = t₀/√(1 − v²/c²).', `√(1 − ${N(b)}²) = ${sf(k, 4)}`, `t = ${N(t0)} ÷ ${sf(k, 4)} = ${sf(t0 / k)} ${u}`]}; }
    const L0 = R.i(12, 95); return {q:`A spacecraft ${L0} m long at rest flies past you at ${N(b)}c. How long is it when you measure it?`, a:Q(L0 * k, '', 'm'), t:[[Q(L0 / k), 'Moving things look shorter, not longer.']], s:['Length contraction: l = l₀√(1 − v²/c²).', `√(1 − ${N(b)}²) = ${sf(k, 4)}`, `l = ${L0} × ${sf(k, 4)} = ${sf(L0 * k)} m`]};
  }},
  {id:'p-relmass', o:'Turning points in physics', n:'Energy at high speed', g(R) {
    const [w, E0_] = R.p([['An electron', .511], ['A proton', 938]]), b = R.p([.6, .7, .8, .9, .95, .98, .99]), k = r4(Math.sqrt(1 - b * b)), E = r4(E0_ / k);
    return {q:`${w} has a rest energy of ${N(E0_)} MeV. Find its total energy at ${N(b)}c, and its kinetic energy, in MeV.`, a:[Q(E, 'Total =', 'MeV'), Q(E - E0_, 'Kinetic =', 'MeV')], t:[[[null, E0_ * b * b / 2], '½mv² doesn’t work at this speed. Take the rest energy from the total.']], s:['Total energy = rest energy ÷ √(1 − v²/c²). The kinetic energy is what’s extra.', `√(1 − ${N(b)}²) = ${sf(k, 4)}`, `Total = ${N(E0_)} ÷ ${sf(k, 4)} = ${sf(E, 4)} MeV`, `Kinetic = ${sf(E, 4)} − ${N(E0_)} = ${sf(E - E0_)} MeV`]};
  }},
  {id:'p-lens', o:'Medical physics', n:'Lenses', g(R) {
    const f = R.i(5, 40), u = R.till(() => R.i(8, 160), u => u > f * 1.2), v = 1 / (1 / f - 1 / u);
    return {q:`A converging lens has a focal length of ${f} cm. An object is ${u} cm from it. Find the power of the lens, and how far from the lens the image is.`, a:[Q(100 / f, 'Power =', 'D'), Q(v, 'Image at', 'cm')], t:[[[1 / f, null], 'Power is 1 over the focal length in metres.'], [[null, 1 / v], 'That’s 1/v. Turn it the other way up.']], s:['Power = 1/f, with f in metres. Then 1/f = 1/u + 1/v.', `Power = 1 ÷ ${N(f / 100)} = ${sf(100 / f)} D`, `1/v = 1/${f} − 1/${u} = ${sf(1 / v, 4)}`, `v = ${sf(v)} cm`]};
  }},
  {id:'p-xray', o:'Medical physics', n:'X-rays getting weaker', g(R) {
    const m = R.d(.15, 1.2, 2), x = R.d(.5, 6), f = Math.exp(-m * x);
    if (R.b()) return {q:`X-rays pass through ${N(x)} cm of tissue with a linear attenuation coefficient of ${N(m)} cm⁻¹. What percentage of the intensity gets through?`, a:Q(100 * f, '', '%'), t:[[Q(100 - 100 * f), 'That’s the percentage that’s stopped.']], s:['I = I₀e^(−μx). The units of μ and x match, so they cancel.', `μx = ${N(m)} × ${N(x)} = ${N(m * x)}`, `e^(−${N(m * x)}) = ${sf(f)}, which is ${sf(100 * f)}%`]};
    const p = R.i(5, 60), X0 = Math.log(100 / p) / m; return {q:`Lead glass has a linear attenuation coefficient of ${N(m)} cm⁻¹ for some X-rays. Find its half-value thickness, and the thickness that lets only ${p}% through.`, a:[Q(Math.LN2 / m, 'Half-value =', 'cm'), Q(X0, 'Thickness =', 'cm')], s:['I = I₀e^(−μx). The half-value thickness is where I has halved: ln 2 ÷ μ.', `ln 2 ÷ ${N(m)} = ${sf(Math.LN2 / m)} cm`, `ln(100/${p}) ÷ ${N(m)} = ${sf(X0)} cm`]};
  }},
  {id:'p-ultra', o:'Medical physics', n:'Ultrasound reflections', g(R) {
    const L = R.sh([['fat', 950, 1450], ['muscle', 1070, 1580], ['bone', 1900, 4080], ['blood', 1060, 1570], ['air', 1.2, 340], ['water', 1000, 1480]]), [a, b] = [L[0], L[1]], Z = x => x[1] * x[2], r = ((Z(b) - Z(a)) / (Z(b) + Z(a))) ** 2; if (r < 5e-4) return this.g(R);
    return {q:`Ultrasound goes from ${a[0]} into ${b[0]}. Find the acoustic impedance of ${a[0]}, and the percentage of the intensity that’s reflected.`, tb:[['', 'Density / kg m⁻³', 'Speed of sound / m s⁻¹'], ...[a, b].map(x => [x[0][0].toUpperCase() + x[0].slice(1), N(x[1]), N(x[2])])], a:[Q(Z(a), 'Z =', 'kg m⁻² s⁻¹'), Q(100 * r, 'Reflected =', '%')], t:r < .97 ? [[[null, 100 * Math.sqrt(r)], 'Square the fraction.']] : [] /* nearly all of it comes back from air, squared or not */, s:['Z = ρc. The fraction reflected is ((Z₂ − Z₁)/(Z₂ + Z₁))².', `${a[0][0].toUpperCase() + a[0].slice(1)}: Z = ${N(a[1])} × ${a[2]} = ${eng(Z(a), 4)}`, `${b[0][0].toUpperCase() + b[0].slice(1)}: Z = ${N(b[1])} × ${b[2]} = ${eng(Z(b), 4)}`, `Fraction = ${eng(r)}, which is ${eng(100 * r)}%`]};
  }},
  {id:'p-effective', o:'Medical physics', n:'Effective half-life', g(R) {
    const a = R.d(2, 60), b = R.d(2, 60), T = a * b / (a + b); if (Math.abs(a - b) < 1) return this.g(R);
    return {q:`A tracer has a physical half-life of ${N(a)} hours and a biological half-life of ${N(b)} hours. Find its effective half-life.`, a:Q(T, '', 'hours'), t:[[Q(1 / T), 'That’s 1 over the answer. Turn it the other way up.'], [Q((a + b) / 2), 'It isn’t the average. Both take it away at once, so it’s shorter than either.']], s:['It’s decaying and being removed at the same time: 1/T = 1/(physical) + 1/(biological).', `1/T = 1/${N(a)} + 1/${N(b)} = ${sf(1 / T, 4)}`, `T = ${sf(T)} hours`]};
  }},
  {id:'p-loud', o:'Medical physics', n:'Decibels', g(R) {
    const [I, is] = pow10(R, 1.1, 9.5, R.i(-9, -3)), dB = 10 * Math.log10(I / 1e-12), L0 = R.i(25, 108), k = 10 ** (L0 / 10 - 12);
    if (R.b()) return {q:`A sound has an intensity of ${is} W m⁻². Find its intensity level in decibels. The threshold of hearing is 1.0 × 10⁻¹² W m⁻².`, a:Q(dB, '', 'dB'), t:[[Q(dB / 10), 'Multiply the log by 10 for decibels.']], s:['Intensity level = 10 log(I/I₀).', `I/I₀ = ${is} ÷ (1.0 × 10⁻¹²) = ${sci(I / 1e-12)}`, `10 × log(${sci(I / 1e-12)}) = ${sf(dB)} dB`]};
    return {q:`A sound has an intensity level of ${L0} dB. Find its intensity. The threshold of hearing is 1.0 × 10⁻¹² W m⁻².`, a:Q(k, '', 'W m⁻²'), s:['Rearrange 10 log(I/I₀): divide by 10, then undo the log.', `I/I₀ = 10^(${N(L0 / 10)}) = ${sci(10 ** (L0 / 10))}`, `I = ${sci(10 ** (L0 / 10))} × 1.0 × 10⁻¹² = ${sci(k)} W m⁻²`]};
  }},
  {id:'p-spin', o:'Engineering physics', n:'Rotational kinetic energy', g(R) {
    const I = R.d(.02, 1.9, 2), n = R.i(12, 60) * 50, w = r4(n * 2 * PI / 60), E = I * w * w / 2;
    return {q:`A flywheel with a moment of inertia of ${N(I)} kg m² spins at ${big(n)} revolutions per minute. Find its angular speed, and its kinetic energy.`, a:[Q(w, 'ω =', 'rad s⁻¹'), Q(E, 'Energy =', 'J')], t:[[[n / 60, null], 'That’s turns per second. Multiply by 2π.']], s:['Change to rad s⁻¹ first, then E = ½Iω².', `ω = ${n} × 2π ÷ 60 = ${sf(w, 4)} rad s⁻¹`, `E = ½ × ${N(I)} × ${sf(w, 4)}² = ${eng(E)} J`]};
  }},
  {id:'p-torque', o:'Engineering physics', n:'Torque', g(R) {
    const I = R.d(.05, 2.4, 2), w = R.i(20, 190), t = R.i(4, 60), a = r4(w / t), T = I * a;
    return {q:`A motor takes a wheel from rest to ${w} rad s⁻¹ in ${t} s. The wheel’s moment of inertia is ${N(I)} kg m². Find the torque, and the angle it turns through.`, a:[Q(T, 'Torque =', 'N m'), Q(w * t / 2, 'Angle =', 'rad')], t:[[[null, w * t], 'It’s speeding up from rest, so its average speed is half of that.']], s:['Angular acceleration is change in ω ÷ time, then T = Iα. The angle is the average ω × time.', `α = ${w}/${t} = ${sf(a, 4)} rad s⁻²`, `T = ${N(I)} × ${sf(a, 4)} = ${sf(T)} N m`, `Angle = ½ × ${w} × ${t} = ${N(w * t / 2)} rad`]};
  }},
  {id:'p-angmom', o:'Engineering physics', n:'Angular momentum', g(R) {
    const a = R.d(2, 6), b = R.d(.6, 1.8), w = R.d(1.2, 6), v = a * w / b;
    return {q:`A skater spins at ${N(w)} rad s⁻¹ with their arms out, when their moment of inertia is ${N(a)} kg m². They pull their arms in and it falls to ${N(b)} kg m². Find their new angular speed.`, a:Q(v, '', 'rad s⁻¹'), t:[[Q(w * b / a), 'They speed up when they pull their arms in.']], s:['No torque acts on them, so angular momentum Iω stays the same.', `${N(a)} × ${N(w)} = ${N(b)} × ω`, `ω = ${sf(v)} rad s⁻¹`]};
  }},
  {id:'p-gaswork', o:'Engineering physics', n:'The first law', g(R) {
    const [p, ps] = pow10(R, 1, 4.5, 5), v1 = R.d(1, 5), v2 = +(v1 + R.d(.6, 5)).toFixed(1), W = p * (v2 - v1) * 1e-3, U = R.i(3, 24) * 50;
    return {q:`A gas expands from ${N(v1)} × 10⁻³ m³ to ${N(v2)} × 10⁻³ m³ at a constant pressure of ${ps} Pa. Its internal energy goes up by ${U} J. Find the work done by the gas, and the energy supplied to it by heating.`, a:[Q(W, 'Work =', 'J'), Q(U + W, 'Heating =', 'J')], t:[[[null, U - W], 'The energy supplied has to do the work and raise the internal energy as well.']], s:['W = pΔV at constant pressure. Then Q = ΔU + W.', `W = ${ps} × ${N(v2 - v1)} × 10⁻³ = ${sf(W, 4)} J`, `Q = ${U} + ${sf(W, 4)} = ${sf(U + W)} J`]};
  }},
  {id:'p-engine', o:'Engineering physics', n:'Engine efficiency', g(R) {
    const Th = R.i(60, 190) * 10, Tc = R.i(29, 45) * 10, mx = (Th - Tc) / Th, Qh = R.i(12, 95) * 10, ef = R.i(25, Math.floor(mx * 100) - 8) / 100, W = Math.round(Qh * ef);
    return {q:`An engine takes in ${Qh} kW from a source at ${Th} K and gives out heat at ${Tc} K. Its useful output is ${W} kW. Find its actual efficiency, and the greatest efficiency possible, as percentages.`, a:[Q(100 * W / Qh, 'Actual =', '%'), Q(100 * mx, 'Greatest =', '%')], t:[[[null, 100 * (Th - Tc) / Tc], 'Divide by the hot temperature.']], s:['Actual = work out ÷ heat in. The greatest possible is (T_H − T_C)/T_H, in kelvin.', `Actual = ${W}/${Qh} × 100 = ${sf(100 * W / Qh)}%`, `Greatest = (${Th} − ${Tc})/${Th} × 100 = ${sf(100 * mx)}%`]};
  }},
  {id:'p-opamp', o:'Electronics', n:'Op-amp gain', g(R) {
    const a = R.d(1.1, 9.5), b = R.i(12, 220), iv = R.b(), k = r4(iv ? -b / a : 1 + b / a), v = +(R.i(4, 11) / Math.abs(k)).toPrecision(2);
    return {q:iv ? `An inverting amplifier has an input resistor of ${N(a)} kΩ and a feedback resistor of ${b} kΩ. Find its gain, and its output for an input of ${N(v * 1000)} mV.` : `A non-inverting amplifier has a feedback resistor of ${b} kΩ and a ${N(a)} kΩ resistor to 0 V. Find its gain, and its output for an input of ${N(v * 1000)} mV.`, a:[Q(k, 'Gain ='), Q(k * v, 'Output =', 'V')], t:iv ? [[[b / a, null], 'It’s inverting, so the gain is negative.']] : [[[b / a, null], 'For a non-inverting amplifier it’s 1 + R_f/R₁.']], s:[iv ? 'Inverting: gain = −R_f/R_in.' : 'Non-inverting: gain = 1 + R_f/R₁.', iv ? `Gain = −${b}/${N(a)} = ${sf(k, 4)}` : `Gain = 1 + ${b}/${N(a)} = ${sf(k, 4)}`, `Output = ${iv ? `(${sf(k, 4)})` : sf(k, 4)} × ${N(v)} = ${sf(k * v)} V`]};
  }},
  {id:'p-lc', o:'Electronics', n:'Resonance and Q factor', g(R) {
    const L0 = R.i(12, 950), C0 = R.i(12, 950), lc = r4(L0 * C0 * 1e-18), f = 1 / (2 * PI * Math.sqrt(lc)), fk = Math.round(f / 1000), bw = R.i(4, 40);
    if (R.b()) return {q:`A ${L0} µH inductor and a ${C0} pF capacitor make a tuned circuit. Find its resonant frequency.`, a:Q(f, '', 'Hz'), t:[[Q(f * 2 * PI), 'That’s ω. Divide by 2π.']], s:['f₀ = 1/(2π√(LC)).', `LC = ${L0} × 10⁻⁶ × ${C0} × 10⁻¹² = ${sci4(lc)}`, `f₀ = 1 ÷ (2π × √(${sci4(lc)})) = ${sci(f)} Hz`]};
    return {q:`A tuned circuit has a resonant frequency of ${big(fk)} kHz and a bandwidth of ${bw} kHz. Find its Q factor.`, a:Q(fk / bw, '', ''), s:['Q = resonant frequency ÷ bandwidth. A higher Q means a sharper peak.', `${fk}/${bw} = ${sf(fk / bw)}`]};
  }},
  {id:'p-sample', o:'Electronics', n:'Sampling a signal', g(R) {
    const n = R.p([4, 6, 8, 10, 12, 16]), f = R.i(3, 22), r = 2 * f * 1000 * n;
    return {q:`Sound with frequencies up to ${f} kHz is sampled at the lowest rate that works, using ${n} bits each time. How many levels can each sample have, and what’s the bit rate?`, a:[X(N(2 ** n), 'Levels ='), Q(r, 'Bit rate =', 'bits s⁻¹')], t:[[[null, r / 2], 'It has to be sampled at twice the highest frequency.']], s:['n bits give 2ⁿ levels. The sampling rate must be at least twice the highest frequency.', `2${up(n)} = ${2 ** n} levels`, `Sampling rate = 2 × ${f} = ${2 * f} kHz`, `Bit rate = ${2 * f * 1000} × ${n} = ${sci(r)} bits per second`]};
  }},
],

/* ================= Only on some boards ================= */
extra:[
  {id:'p-drift', n:'Drift velocity', g(R) {
    const I = R.d(.4, 9, 1), D = R.d(.4, 2.4), A = r4(PI * (D / 2000) ** 2), [w, n, ns] = R.p([['Copper', 8.5e28, '8.5 × 10²⁸'], ['Aluminium', 1.8e29, '1.8 × 10²⁹'], ['Silver', 5.9e28, '5.9 × 10²⁸']]), v = I / (n * A * e);
    return {q:`A wire ${N(D)} mm in diameter carries ${N(I)} A. ${w} has ${ns} free electrons per m³. Find the drift velocity of the electrons in ${w[0] === 'A' ? 'an' : 'a'} ${w.toLowerCase()} wire like this.`, d:K('e'), a:Q(v, '', 'm s⁻¹'), t:[[Q(v / 4), 'The area uses the radius, which is half the diameter.']], s:['I = nAve, so v = I/(nAe).', `A = π × (${N(D / 2, 3)} × 10⁻³)² = ${sci4(A)} m²`, `v = ${N(I)} ÷ (${ns} × ${sci4(A)} × 1.60 × 10⁻¹⁹) = ${sci(v)} m s⁻¹`]};
  }},
  {id:'p-stokes', n:'Falling through a liquid', g(R) {
    const [w, rl, eta] = R.p([['oil', 920, .08], ['glycerol', 1260, .95], ['engine oil', 880, .2]]), [b, rs] = R.p([['steel', 7800], ['glass', 2500], ['aluminium', 2700]]), r = R.d(.3, 1.6), v = 2 * (r / 1000) ** 2 * (rs - rl) * g / (9 * eta); if (v > .9) return this.g(R);
    return {q:`A ${b} ball of radius ${N(r)} mm falls through ${w} at its terminal velocity. The ball has a density of ${rs} kg m⁻³. The ${w} has a density of ${rl} kg m⁻³ and a viscosity of ${N(eta)} Pa s. Find the terminal velocity.`, d:K('g'), a:Q(v, '', 'm s⁻¹'), t:[[Q(2 * (r / 1000) ** 2 * rs * g / (9 * eta)), 'Don’t forget the upthrust from the liquid.']], s:['At terminal velocity, weight = upthrust + drag, and drag = 6πηrv.', '(4/3)πr³ρ_ball g = (4/3)πr³ρ_liquid g + 6πηrv', `v = 2r²g(ρ_ball − ρ_liquid)/(9η) = 2 × (${N(r)} × 10⁻³)² × 9.81 × ${rs - rl} ÷ (9 × ${N(eta)})`, `= ${eng(v)} m s⁻¹`]};
  }},
  {id:'p-doppler', n:'Doppler ultrasound', g(R) {
    const f = R.d(2, 9), v = R.i(8, 95) / 100, t = R.p([0, 30, 45, 60, 20]), cs = R.p([1540, 1570]), df = 2 * f * 1e6 * v * Math.cos(rad(t)) / cs;
    return {q:`Ultrasound of frequency ${N(f)} MHz is sent into a blood vessel at ${t}° to it, and the blood is moving at ${N(v)} m s⁻¹. Ultrasound travels at ${cs} m s⁻¹ in blood. Find the change in frequency.`, a:Q(df, '', 'Hz'), t:[[Q(df / 2), 'The blood moves and reflects, so the shift happens twice.'], ...(t ? [[Q(df / Math.cos(rad(t))), 'Only the part of the velocity along the beam counts: use cos θ.']] : [])], s:['Δf = 2fv cos θ/c.', `Δf = 2 × ${N(f)} × 10⁶ × ${N(v)} × cos ${t}° ÷ ${cs}`, `= ${sf(df)} Hz`]};
  }},
],
};

/* Which kinds each topic has on the other boards. AQA uses the lists above as they are */
const meas = 'p-units p-base p-pct p-mean p-combine', forces = 'p-suvat p-fall p-resultant p-moment p-newton', heat = 'p-heat p-latent p-gaslaw', grav = 'p-gforce p-gfield p-gpot p-orbit', stars = 'p-parallax p-starflux p-wien p-stefan p-hubble', data = 'p-line p-loglog p-combine p-pct';
export const lent = {
  edexcel:{
    'ph-measurements-and-their-errors':meas,
    'ph-mechanics-and-materials':`${forces} p-momentum p-work p-energy`,
    'ph-electricity':'p-charge p-resist p-drift p-network p-divider p-emf p-power',
    'ph-further-mechanics':'p-impulse p-momentum p-circ p-loop',
    'ph-electric-fields':'p-coulomb p-plates p-efield p-drop p-accel p-cap p-rc p-rctime p-bil p-bqv p-flux p-blv p-rmsv',
    'ph-particles-and-radiation':'p-quarks p-laws p-annihilate p-accel p-bqv',
    'ph-materials':'p-spring p-young p-stokes',
    'ph-waves':'p-phase p-string p-refract p-critical p-lens p-grating p-photon p-photoel p-levels p-debroglie',
    'ph-thermal-physics-6-2':`${heat} p-pvnkt p-rms`,
    'ph-space':stars,
    'ph-nuclear-physics':'p-chain p-activity p-decay p-age p-binding p-qvalue',
    'ph-gravitational-fields':grav,
    'ph-periodic-motion-6-1':'p-pend p-mass p-shm',
    'ph-core-practicals':'p-gradient',
    'ph-data-analysis-and-uncertainties':data},
  ocr:{
    'ph-measurements-and-their-errors':`${meas} p-resultant`,
    'ph-mechanics-and-materials':`${forces} p-work p-energy`,
    'ph-materials':'p-spring p-young',
    'ph-newton-s-laws-and-momentum':'p-momentum p-impulse',
    'ph-thermal-physics-6-2':`${heat} p-pvnrt p-pvnkt p-rms`,
    'ph-periodic-motion-6-1':'p-circ p-loop p-pend p-mass p-shm',
    'ph-gravitational-fields':`${grav} p-escape`,
    'ph-astrophysics-and-cosmology':`p-levels p-grating ${stars}`,
    'ph-electricity':'p-charge p-drift p-resist p-network p-divider p-emf p-power',
    'ph-waves':'p-phase p-slits p-refract p-critical',
    'ph-particles-and-radiation':'p-photon p-photoel p-debroglie',
    'ph-capacitors':'p-cap p-rc p-rctime',
    'ph-electric-fields':'p-coulomb p-plates p-efield p-drop p-accel p-plate',
    'ph-magnetic-fields':'p-bil p-bqv p-flux p-blv p-trans',
    'ph-nuclear-physics':'p-radius p-quarks p-chain p-activity p-decay p-age p-binding p-qvalue p-annihilate',
    'ph-medical-imaging':'p-xray p-ultra p-doppler',
    'ph-practical-skills-pag':'p-gradient',
    'ph-data-analysis-and-uncertainties':data},
};
