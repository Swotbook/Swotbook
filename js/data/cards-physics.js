/* Flashcards for Physics: AQA 7408.
   Keys are topic ids. s = what the spec covers; c = [question, answer]; v = one deck per option choice.
   Only ever ADD cards to the end of a list: saved progress is linked to each card's position. */
export default {
 "ph-measurements-and-their-errors":{
  s:"SI units and prefixes, limitations of measurement (random and systematic errors, precision, accuracy), uncertainties and estimation.",c:[
    ["The six SI base units used at A level?","kg, m, s, A, K, mol."],
    ["Random vs systematic error?","Random: scatter → repeat and average. Systematic: all shifted → recalibrate."],
    ["Precision vs accuracy?","Precise: close together. Accurate: close to the truth."],
    ["Repeatable vs reproducible?","Repeatable: same person. Reproducible: different person or kit."],
    ["Combining uncertainties?","± add absolutes · × ÷ add percentages · powers × the power."],
    ["Percentage uncertainty?","Uncertainty ÷ value × 100%."],
    ["Prefixes p, n, μ, m, k, M, G, T?","10⁻¹², 10⁻⁹, 10⁻⁶, 10⁻³, 10³, 10⁶, 10⁹, 10¹²."],
    ["What is a zero error?","Reads non-zero at zero: subtract it from every reading."],
    ["Uncertainty in a single reading vs a set of repeats?","Single: the resolution. Repeats: half the range."],
    ["Uncertainty in a quantity raised to a power, e.g. r²?","× the power: %(r²) = 2 × %(r)."]]},
 "ph-particles-and-radiation":{
  s:"Atomic structure, stable and unstable nuclei, particles and antiparticles, photons, particle interactions, classification of particles, quarks, conservation laws, the photoelectric effect, energy levels and wave–particle duality.",c:[
    ["Specific charge?","Charge ÷ mass (C kg⁻¹)."],
    ["Range of the strong nuclear force?","Attracts to ~3 fm; repels below ~0.5 fm."],
    ["β⁻ decay equation (particles)?","n → p + e⁻ + ν̄ₑ (via W⁻)."],
    ["Photon energy?","E = hf = hc/λ."],
    ["Hadrons, baryons, mesons, leptons?","Baryons qqq · mesons qq̄ (hadrons: strong force) · leptons: fundamental."],
    ["What is conserved in particle interactions?","Charge, baryon number, lepton number (strangeness: strong only)."],
    ["Photoelectric equation?","hf = φ + Eₖ(max)."],
    ["de Broglie wavelength?","λ = h/mv."],
    ["What is pair production?","A photon → particle + antiparticle; needs ≥ 2 × rest energy."],
    ["What is the threshold frequency?","Lowest frequency that frees electrons: f₀ = φ/h."],
    ["Baryon examples: quarks in a proton and a neutron?","Proton uud · neutron udd."],
    ["Strangeness in weak interactions?","Can change by ±1."],
    ["What does electron diffraction show?","Particles behave as waves."]]},
 "ph-waves":{
  s:"Progressive and stationary waves, longitudinal and transverse waves, polarisation, superposition, interference, diffraction, refraction and total internal reflection.",c:[
    ["Wave equation?","v = fλ."],
    ["What does polarisation show?","The wave is transverse."],
    ["How does a stationary wave form?","Two equal waves travel opposite ways → nodes and antinodes."],
    ["First harmonic on a string?","f = (1/2l)√(T/μ)."],
    ["Young's double-slit fringe spacing?","w = λD/s."],
    ["Diffraction grating equation?","d sin θ = nλ."],
    ["Refractive index and Snell's law?","n = c/cₛ · n₁ sin θ₁ = n₂ sin θ₂."],
    ["Critical angle?","sin θc = n₂/n₁; beyond it → total internal reflection."],
    ["Modal vs material dispersion in fibres?","Modal: different paths. Material: different wavelengths. Both → pulse broadening."],
    ["Transverse vs longitudinal waves?","Transverse: ⊥ to travel (light). Longitudinal: ∥, compressions (sound)."],
    ["Where are critical angles used?","Optical fibres."]]},
 "ph-mechanics-and-materials":{
  s:"Scalars and vectors, moments, motion along a straight line, projectiles, Newton's laws, momentum, work, energy and power, and the properties of materials.",c:[
    ["Momentum and force?","p = mv · F = Δp/Δt · impulse = area under F–t."],
    ["Elastic vs inelastic collision?","Momentum always; kinetic energy only if elastic."],
    ["Work done and power?","W = Fs cos θ · P = Fv."],
    ["Efficiency?","Useful out ÷ total in."],
    ["Hooke's law and elastic strain energy?","F = kΔL · E = ½FΔL."],
    ["Stress, strain and Young modulus?","Stress F/A · strain ΔL/L · E = stress/strain."],
    ["Elastic vs plastic deformation?","Elastic springs back; plastic stays bent."],
    ["Density?","ρ = m/V."],
    ["Moment and the principle of moments?","F × ⊥ distance; clockwise = anticlockwise in equilibrium."],
    ["What is terminal velocity?","Drag = weight → no resultant force → constant speed."]]},
 "ph-electricity":{
  s:"Current, potential difference, resistance, I–V characteristics, resistivity and superconductivity, circuits, potential dividers, emf and internal resistance.",c:[
    ["Current and potential difference?","I = ΔQ/Δt · V = W/Q."],
    ["I–V graphs for a resistor, filament lamp and diode?","Resistor: straight · lamp: S-curve · diode: one way, above ~0.6 V."],
    ["Resistivity?","ρ = RA/L (Ω m)."],
    ["What is a superconductor?","Zero resistivity below its critical temperature."],
    ["Power equations?","P = IV = I²R = V²/R."],
    ["emf and internal resistance?","ε = V + Ir (V–I graph: gradient −r, intercept ε)."],
    ["How does an NTC thermistor behave?","Hotter → lower resistance."],
    ["Resistors in series and in parallel?","Series: add. Parallel: add the 1/R's."],
    ["Kirchhoff's laws?","Junction: in = out (charge). Loop: Σε = ΣIR (energy)."],
    ["How does a potential divider work?","V_out = V_in × R₂/(R₁ + R₂)."]]},
 "ph-periodic-motion-6-1":{
  s:"Circular motion, simple harmonic motion, mass–spring and pendulum systems, energy in SHM, forced vibrations and resonance.",c:[
    ["Angular speed?","ω = v/r = 2πf."],
    ["Centripetal acceleration and force?","a = v²/r = ω²r, towards the centre."],
    ["Defining equation of SHM?","a = −ω²x."],
    ["Maximum speed and acceleration in SHM?","v_max = ωA · a_max = ω²A."],
    ["Period of a mass–spring system and a pendulum?","Spring T = 2π√(m/k) · pendulum T = 2π√(l/g)."],
    ["What is resonance?","Driving f = natural f → maximum amplitude."],
    ["Displacement in SHM?","x = A cos ωt."],
    ["Energy in SHM?","Total constant: KE max at the centre, PE max at the ends."],
    ["Light, critical and heavy damping?","Light: dies away slowly. Critical: fastest, no overshoot. Heavy: slow, no overshoot."],
    ["Effect of damping on resonance?","Lower, wider peak, shifted slightly lower."]]},
 "ph-thermal-physics-6-2":{
  s:"Thermal energy transfer, specific heat and latent heat, ideal gases, the gas laws, molecular kinetic theory, and the average kinetic energy of molecules.",c:[
    ["Internal energy?","Sum of random KE + PE of all molecules."],
    ["Specific heat and latent heat equations?","Q = mcΔθ · Q = ml."],
    ["Ideal gas equation?","pV = nRT = NkT (T in K)."],
    ["The three gas laws?","Boyle pV · Charles V/T · pressure law p/T: each constant."],
    ["Kinetic theory equation?","pV = ⅓Nm(c_rms)²."],
    ["Mean kinetic energy of a gas molecule?","½m(c_rms)² = (3/2)kT."],
    ["Assumptions of kinetic theory?","Random motion, tiny volume, elastic hits, no forces between."],
    ["What is absolute zero?","0 K (−273 °C): minimum internal energy."],
    ["Boltzmann constant?","k = R/N_A = 1.38 × 10⁻²³ J K⁻¹."],
    ["What is Brownian motion evidence for?","That molecules exist (smoke jostled by air)."]]},
 "ph-gravitational-fields":{
  s:"Newton's law of gravitation, field strength, gravitational potential, orbits of planets and satellites, and escape velocity.",c:[
    ["Newton's law of gravitation?","F = Gm₁m₂/r²."],
    ["Field strength of a point mass?","g = GM/r²."],
    ["Gravitational potential?","V = −GM/r: work per kg from infinity."],
    ["Link between g and V?","g = −ΔV/Δr."],
    ["Orbit relationship (Kepler's third law)?","T² ∝ r³."],
    ["Geostationary orbit?","24 h, over the equator, turning with Earth."],
    ["Escape velocity?","v = √(2GM/r)."],
    ["Gravitational potential energy of a mass m?","E_p = −GMm/r."],
    ["What are equipotentials?","Equal potential: no work along them; ⊥ to field lines."],
    ["Energy of a satellite in a circular orbit?","Total = −GMm/2r: lower orbit → faster."]]},
 "ph-electric-fields":{
  s:"Coulomb's law, electric field strength, uniform fields, electric potential, and comparing gravitational and electric fields.",c:[
    ["Coulomb's law?","F = Q₁Q₂/(4πε₀r²)."],
    ["Electric field strength?","E = F/Q."],
    ["Electric potential of a point charge?","V = Q/(4πε₀r)."],
    ["Path of a charged particle in a uniform field?","A parabola."],
    ["Gravity vs electric fields: one key difference?","Gravity only attracts; electric forces attract or repel."],
    ["Field strength between parallel plates?","E = V/d (uniform)."],
    ["Work done moving a charge through a pd?","W = QΔV."],
    ["Field around a point charge?","Radial; equipotentials are concentric spheres."],
    ["Link between E and V?","E = −ΔV/Δr."],
    ["What is ε₀?","Permittivity of free space: 8.85 × 10⁻¹² F m⁻¹."],
    ["Electric field strength of a point charge?","E = Q/(4πε₀r²)."]]},
 "ph-capacitors":{
  s:"Capacitance, parallel plate capacitors and dielectrics, energy stored, and charging and discharging through a resistor.",c:[
    ["Capacitance?","C = Q/V (farads)."],
    ["Parallel-plate capacitance?","C = Aε₀εᵣ/d."],
    ["Energy stored?","E = ½QV = ½CV²."],
    ["Discharge equation?","Q = Q₀e^(−t/RC)."],
    ["Time constant?","RC: time to fall to 37%."],
    ["Charging equation?","Q = Q₀(1 − e^(−t/RC))."],
    ["How does a dielectric increase capacitance?","Molecules align and oppose the field → lower V → higher C."],
    ["What does the Q–V graph of a capacitor show?","Straight through the origin; area = energy."],
    ["Half-life of a capacitor discharge?","T½ = 0.69RC."],
    ["How much charge is left after one time constant?","37% left discharging; 63% reached charging."],
    ["Energy stored, in terms of Q and C?","E = ½Q²/C."]]},
 "ph-magnetic-fields":{
  s:"Force on a current and on moving charges, magnetic flux and flux linkage, electromagnetic induction, alternating currents and transformers.",c:[
    ["Force on a current-carrying wire?","F = BIl (left-hand rule)."],
    ["Force on a moving charge?","F = BQv."],
    ["Flux and flux linkage?","Φ = BA · flux linkage = NΦ."],
    ["Faraday's and Lenz's laws?","ε = NΔΦ/Δt; the current opposes the change."],
    ["rms values?","Peak ÷ √2."],
    ["Transformer equation?","Nₛ/Nₚ = Vₛ/Vₚ."],
    ["Why transmit at high voltage?","Lower current → less I²R loss."],
    ["Radius of a charged particle's circular path in a magnetic field?","r = mv/(BQ)."],
    ["Fleming's left-hand rule?","FBI: thumb Force · first finger B (field) · second finger I (current)."],
    ["emf induced in a rotating coil?","ε = BANω sin ωt."],
    ["Charged particle in a uniform magnetic field: what path?","A circle."],
    ["Transformer efficiency?","IₛVₛ ÷ IₚVₚ."]]},
 "ph-nuclear-physics":{
  s:"Rutherford scattering, α, β and γ radiation, radioactive decay, nuclear instability, nuclear radius, mass and energy, and induced fission.",c:[
    ["What did Rutherford scattering show?","A tiny, dense, positive nucleus."],
    ["Penetration of α, β and γ?","α: paper · β: few mm aluminium · γ: cm of lead."],
    ["Inverse square law for γ?","I = k/x²."],
    ["Decay equations?","N = N₀e^(−λt) · T½ = ln 2/λ."],
    ["Nuclear radius?","R = R₀A^(1/3) → constant density."],
    ["Mass defect and binding energy?","Missing mass × c² = binding energy; peaks at iron-56."],
    ["Parts of a thermal reactor?","Moderator slows · control rods absorb · coolant removes heat."],
    ["Fission vs fusion?","Fission splits heavy; fusion joins light: both raise BE per nucleon."],
    ["Activity and the decay constant?","A = λN."],
    ["What is critical mass?","Smallest mass for a self-sustaining chain reaction."]]},
 "ph-required-practicals-12":{
  s:"The 12 required practicals, which can be tested in any paper and especially in Paper 3 Section A.",c:[
    ["Required practical 1: what does it investigate?","Stationary waves on a string."],
    ["Required practical 2: what does it investigate?","Interference: double slits and grating."],
    ["Required practical 3: what does it investigate?","g by free fall."],
    ["Required practical 4: what does it investigate?","Young modulus of a wire."],
    ["Required practical 5: what does it investigate?","Resistivity of a wire."],
    ["Required practical 6: what does it investigate?","emf and internal resistance."],
    ["Required practical 7: what does it investigate?","SHM: spring and pendulum."],
    ["Required practical 8: what does it investigate?","Boyle's and Charles's laws."],
    ["Required practical 9: what does it investigate?","Charging and discharging a capacitor."],
    ["Required practical 10: what does it investigate?","Force on a wire: B with a top-pan balance."],
    ["Required practical 11: what does it investigate?","Search coil emf vs angle."],
    ["Required practical 12: what does it investigate?","Inverse square law for γ."]]},
 "ph-data-analysis-and-uncertainties":{
  s:"Plotting and interpreting graphs, gradients and intercepts, error bars, uncertainty in a gradient, and log graphs.",c:[
    ["How do you find the uncertainty in a gradient?","|best gradient − worst gradient|."],
    ["Linearising y = kxⁿ?","log y vs log x: gradient n."],
    ["Linearising an exponential decay?","ln y vs t: gradient −λ."],
    ["Good graph practice?","Labelled axes, over half the grid, thin best-fit line."],
    ["How do you reduce random error?","Repeat, average, better resolution, wider range."],
    ["What are error bars?","Each point's uncertainty; the best-fit line hits them all."],
    ["Percentage difference from an accepted value?","|exp − accepted| ÷ accepted × 100%."],
    ["What should you do with an anomalous result?","Repeat it, or leave it out of the line and say so."],
    ["How many significant figures in a final answer?","Match the least precise data (2–3 s.f.)."],
    ["How do you show y is directly proportional to x?","Straight line through the origin."]]},
 "ph-option-topic":{s:"Paper 3 Section B tests one option. Choose yours above to see its cards.",v:{
  "Astrophysics":{
   s:"Telescopes, classification of stars by luminosity and temperature, the H–R diagram, cosmology, Doppler shift, Hubble's law and exoplanets.",c:[
     ["Minimum angular resolution of a telescope?","θ ≈ λ/D."],
     ["Apparent vs absolute magnitude?","Apparent: as seen. Absolute: as seen from 10 pc."],
     ["Wien's law and Stefan's law?","λ_max T = 2.9 × 10⁻³ m K · P = σAT⁴."],
     ["Hubble's law?","v = Hd; age ≈ 1/H."],
     ["Doppler shift for light?","z = Δf/f ≈ v/c."],
     ["Two ways to detect exoplanets?","Radial velocity (wobble) and transit (dip)."],
     ["What does the H–R diagram plot?","Luminosity vs temperature (hot on the left)."],
     ["Spectral classes of stars?","OBAFGKM, hottest → coolest."],
     ["Light year and parsec?","ly 9.46 × 10¹⁵ m · pc 3.08 × 10¹⁶ m."],
     ["How are m, M and distance linked?","m − M = 5 log(d/10)."],
     ["H–R diagram: where are giants and white dwarfs?","Giants top right; white dwarfs bottom left."]]},
  "Turning points in physics":{
   s:"The discovery of the electron, wave–particle duality, and special relativity.",c:[
     ["Specific charge of the electron by thermionic emission?","e/m = 2V/(B²r²)."],
     ["Millikan's oil drop result?","Charge comes in multiples of e = 1.6 × 10⁻¹⁹ C."],
     ["Time dilation?","t = t₀/√(1 − v²/c²)."],
     ["Length contraction?","l = l₀√(1 − v²/c²)."],
     ["Michelson–Morley result?","No fringe shift: no ether."],
     ["What is thermionic emission?","Hot filament releases electrons: ½mv² = eV."],
     ["Newton's vs Huygens's theory of light?","Newton: particles. Huygens: waves (Young backed waves)."],
     ["Einstein's two postulates of special relativity?","Same laws in all inertial frames; c same for everyone."],
     ["Relativistic mass–energy?","E = mc²."],
     ["What did electron diffraction show?","Electrons are waves: λ = h/mv."]]},
  "Medical physics":{
   s:"Physics of the eye and ear, biological measurement (ECG), ultrasound and endoscopy, X-ray imaging including CT, and radionuclide imaging and therapy.",c:[
     ["Power of a lens?","P = 1/f (dioptres)."],
     ["How are short and long sight corrected?","Short sight: diverging. Long sight: converging."],
     ["What is astigmatism and how is it corrected?","Unevenly curved cornea → cylindrical lens."],
     ["Intensity level in decibels?","IL = 10 log(I/I₀)."],
     ["Effective half-life?","1/T_E = 1/T_B + 1/T_P."],
     ["Acoustic impedance and reflection?","Z = ρc; gel removes the air gap."],
     ["A-scan vs B-scan?","A: depth from echo times. B: 2D image."],
     ["How does an endoscope work?","Total internal reflection in fibre bundles."],
     ["X-ray attenuation?","I = I₀e^(−μx)."],
     ["Why is technetium-99m a good tracer?","Gamma only, 6 h half-life, made on site."],
     ["Lens equation?","1/f = 1/u + 1/v."],
     ["Half-value thickness?","ln 2/μ."]]},
  "Engineering physics":{
   s:"Rotational dynamics (moment of inertia, torque, angular momentum) and thermodynamics and engines (first law, p–V diagrams, heat engines and heat pumps).",c:[
     ["Moment of inertia?","I = Σmr²: rotational mass."],
     ["Rotational kinetic energy?","E_k = ½Iω²."],
     ["Torque and angular acceleration?","T = Iα."],
     ["Angular momentum and its conservation?","L = Iω; constant without external torque."],
     ["Work and power for rotation?","W = Tθ · P = Tω."],
     ["First law of thermodynamics?","Q = ΔU + W."],
     ["Isothermal vs adiabatic change?","Isothermal: pV constant. Adiabatic: Q = 0, pV^γ constant."],
     ["What does the area inside a p–V loop represent?","Net work per cycle."],
     ["Maximum theoretical efficiency of a heat engine?","(T_H − T_C)/T_H."],
     ["Coefficient of performance of a heat pump and a refrigerator?","Heat pump Q_H/W · fridge Q_C/W."],
     ["Heat pump's maximum coefficient of performance?","T_H/(T_H − T_C)."]]},
  "Electronics":{
   s:"Discrete semiconductor devices, analogue and digital signals, LC resonant filters, operational amplifiers, digital logic and data communication.",c:[
     ["How does an N-channel enhancement MOSFET work as a switch?","V_GS above threshold → drain–source current."],
     ["What does a Zener diode do?","Conducts in reverse at breakdown → steady reference voltage."],
     ["Analogue vs digital signals?","Analogue: continuous. Digital: 0 and 1, resists noise."],
     ["Resonant frequency of an LC circuit?","f₀ = 1/(2π√(LC))."],
     ["What is the Q factor?","f₀ ÷ bandwidth: higher Q, sharper peak."],
     ["Gain of an inverting amplifier?","−R_f/R_in."],
     ["Gain of a non-inverting amplifier?","1 + R_f/R₁."],
     ["How does an op-amp comparator work?","V₊ > V₋ → +sat; V₊ < V₋ → −sat."],
     ["Truth table of a NAND gate?","0 only when all inputs are 1."],
     ["Minimum sampling rate for digitising a signal?","Twice the highest frequency."]]}}}
};

/* Edexcel (9PH0) and OCR (H556) topics that cover AQA content but are split differently, by board.
   (Most of their topics point straight at these decks in boards.js.) Each entry lists AQA topic ids,
   or [id, [card numbers], option] to lend only some of a topic's cards. */
export const alias = {
 edexcel:{
  "ph-further-mechanics":[["ph-mechanics-and-materials", [0, 1]], ["ph-periodic-motion-6-1", [0, 1]]],
  "ph-materials":[["ph-mechanics-and-materials", [4, 5, 6, 7, 9]]],
  "ph-space":[["ph-option-topic", [2, 3, 4, 6, 8], "Astrophysics"]],
  "ph-electric-fields":["ph-electric-fields", ["ph-capacitors", [0, 2, 3, 4, 5, 7, 9, 10]], ["ph-magnetic-fields", [0, 1, 2, 3, 4, 7, 8, 10]]],
  "ph-waves":["ph-waves", ["ph-particles-and-radiation", [3, 6, 7, 9, 12]]],
  "ph-particles-and-radiation":[["ph-particles-and-radiation", [4, 5, 8, 10]], ["ph-nuclear-physics", [0]]],
  "ph-nuclear-physics":[["ph-nuclear-physics", [1, 2, 3, 5, 7, 8]], ["ph-particles-and-radiation", [2]]]},
 ocr:{
  "ph-materials":[["ph-mechanics-and-materials", [4, 5, 6, 7]]],
  "ph-newton-s-laws-and-momentum":[["ph-mechanics-and-materials", [0, 1, 9]]],
  "ph-astrophysics-and-cosmology":[["ph-option-topic", [2, 3, 4, 6, 7, 8], "Astrophysics"]],
  "ph-medical-imaging":[["ph-option-topic", [5, 6, 8, 9], "Medical physics"]],
  "ph-particles-and-radiation":[["ph-particles-and-radiation", [3, 6, 7, 9, 12]]],
  "ph-nuclear-physics":["ph-nuclear-physics", ["ph-particles-and-radiation", [1, 2, 4, 5, 8, 10]]]}
};
