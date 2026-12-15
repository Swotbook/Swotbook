/* Flashcards for Physics: AQA 7408.
   Keys are topic ids. s = what the spec covers; c = [question, answer]; v = one deck per option choice.
   Only ever ADD cards to the end of a list: saved progress is linked to each card's position. */
export default {
 "ph-measurements-and-their-errors":{
  s:"SI units and prefixes, limitations of measurement (random and systematic errors, precision, accuracy), uncertainties and estimation.",c:[
    ["The six SI base units used at A level?","kg, m, s, A, K, mol."],
    ["Random vs systematic error?","Random errors scatter readings unpredictably and are reduced by repeats and averaging. Systematic errors shift all readings the same way, for example a zero error, and need recalibration."],
    ["Precision vs accuracy?","Precise: readings close to each other. Accurate: close to the true value."],
    ["Repeatable vs reproducible?","Repeatable: same results by the same person and method. Reproducible: same results by a different person, method or equipment."],
    ["Combining uncertainties?","Adding or subtracting: add absolute uncertainties. Multiplying or dividing: add percentage uncertainties. Powers: multiply % uncertainty by the power."],
    ["Percentage uncertainty?","(absolute uncertainty ÷ value) × 100%."],
    ["Prefixes p, n, μ, m, k, M, G, T?","10⁻¹², 10⁻⁹, 10⁻⁶, 10⁻³, 10³, 10⁶, 10⁹, 10¹²."],
    ["What is a zero error?","A systematic error where an instrument reads a non-zero value when it should read zero. Correct for it by subtracting it from every reading."],
    ["Uncertainty in a single reading vs a set of repeats?","Single reading: the resolution of the instrument (or half a division). Repeats: half the range."],
    ["Uncertainty in a quantity raised to a power, e.g. r²?","Multiply the percentage uncertainty by the power: the % uncertainty in r² is 2 × the % uncertainty in r."]]},
 "ph-particles-and-radiation":{
  s:"Atomic structure, stable and unstable nuclei, particles and antiparticles, photons, particle interactions, classification of particles, quarks, conservation laws, the photoelectric effect, energy levels and wave–particle duality.",c:[
    ["Specific charge?","Charge ÷ mass (C kg⁻¹)."],
    ["Range of the strong nuclear force?","Attractive up to about 3 fm, repulsive below about 0.5 fm."],
    ["β⁻ decay equation (particles)?","n → p + e⁻ + ν̄ₑ (an electron antineutrino). It is mediated by the W⁻ boson."],
    ["Photon energy?","E = hf = hc/λ."],
    ["Hadrons, baryons, mesons, leptons?","Hadrons feel the strong force. Baryons are 3 quarks (proton uud, neutron udd). Mesons are a quark and an antiquark (pions, kaons). Leptons are fundamental (e, μ, neutrinos)."],
    ["What is conserved in particle interactions?","Always charge, baryon number, and lepton number (electron and muon separately). Strangeness is conserved in strong interactions but can change by ±1 in weak ones."],
    ["Photoelectric equation?","hf = φ + Eₖ(max). Below the threshold frequency f₀ = φ/h, no electrons are emitted, however intense the light."],
    ["de Broglie wavelength?","λ = h/mv. Electron diffraction shows that particles behave as waves."],
    ["What is pair production?","A photon with enough energy becomes a particle–antiparticle pair. Minimum energy = 2 × rest energy of the particle."],
    ["What is the threshold frequency?","The minimum frequency of light that releases photoelectrons. Below it there is no emission however intense the light, because hf₀ = φ."]]},
 "ph-waves":{
  s:"Progressive and stationary waves, longitudinal and transverse waves, polarisation, superposition, interference, diffraction, refraction and total internal reflection.",c:[
    ["Wave equation?","v = fλ."],
    ["What does polarisation show?","That a wave is transverse. Only transverse waves can be polarised."],
    ["How does a stationary wave form?","Two waves of the same frequency travel in opposite directions and superpose, making nodes (no movement) and antinodes (maximum movement)."],
    ["First harmonic on a string?","f = (1/2l)√(T/μ), where μ is the mass per unit length."],
    ["Young's double-slit fringe spacing?","w = λD/s."],
    ["Diffraction grating equation?","d sin θ = nλ."],
    ["Refractive index and Snell's law?","n = c/cₛ. n₁ sin θ₁ = n₂ sin θ₂."],
    ["Critical angle?","sin θc = n₂/n₁ (with n₁ > n₂). Above it, total internal reflection happens, as in optical fibres."],
    ["Modal vs material dispersion in fibres?","Modal: rays take different paths and arrive at different times. Material: different wavelengths travel at different speeds. Both cause pulse broadening."],
    ["Transverse vs longitudinal waves?","Transverse: oscillations perpendicular to the direction of energy transfer (light, waves on a string). Longitudinal: parallel to it, with compressions and rarefactions (sound)."]]},
 "ph-mechanics-and-materials":{
  s:"Scalars and vectors, moments, motion along a straight line, projectiles, Newton's laws, momentum, work, energy and power, and the properties of materials.",c:[
    ["Momentum and force?","p = mv. F = Δ(mv)/Δt. Impulse FΔt is the area under a force–time graph."],
    ["Elastic vs inelastic collision?","Momentum is conserved in both. Kinetic energy is conserved only in elastic collisions."],
    ["Work done and power?","W = Fs cos θ. P = W/t = Fv."],
    ["Efficiency?","Useful output power ÷ input power (× 100%)."],
    ["Hooke's law and elastic strain energy?","F = kΔL. E = ½FΔL, the area under a force–extension graph."],
    ["Stress, strain and Young modulus?","Stress = F/A; strain = ΔL/L; Young modulus E = stress/strain = FL/(AΔL)."],
    ["Elastic vs plastic deformation?","Elastic: returns to its original shape when the load is removed. Plastic: permanently deformed (beyond the elastic limit)."],
    ["Density?","ρ = m/V."],
    ["Moment and the principle of moments?","Moment = force × perpendicular distance. In equilibrium, total clockwise moment = total anticlockwise moment."],
    ["What is terminal velocity?","When drag equals weight, the resultant force is zero, so the object moves at constant velocity."]]},
 "ph-electricity":{
  s:"Current, potential difference, resistance, I–V characteristics, resistivity and superconductivity, circuits, potential dividers, emf and internal resistance.",c:[
    ["Current and potential difference?","I = ΔQ/Δt. V = W/Q."],
    ["I–V graphs for a resistor, filament lamp and diode?","Ohmic resistor: straight line through the origin. Filament lamp: S-curve, as resistance rises with temperature. Diode: conducts in one direction only, above about 0.6 V."],
    ["Resistivity?","ρ = RA/L (Ω m)."],
    ["What is a superconductor?","A material with zero resistivity below its critical temperature."],
    ["Power equations?","P = IV = I²R = V²/R."],
    ["emf and internal resistance?","ε = I(R + r) = V + Ir. Terminal p.d. falls as current rises. On a V–I graph the gradient is −r and the intercept is ε."],
    ["How does an NTC thermistor behave?","Its resistance decreases as temperature increases."],
    ["Resistors in series and in parallel?","Series: R = R₁ + R₂ + … Parallel: 1/R = 1/R₁ + 1/R₂ + …"],
    ["Kirchhoff's laws?","Current in = current out at a junction (charge is conserved). Sum of emfs = sum of pds around a loop (energy is conserved)."],
    ["How does a potential divider work?","V_out = V_in × R₂/(R₁ + R₂). With an LDR or thermistor as one resistor, the output depends on light or temperature."]]},
 "ph-periodic-motion-6-1":{
  s:"Circular motion, simple harmonic motion, mass–spring and pendulum systems, energy in SHM, forced vibrations and resonance.",c:[
    ["Angular speed?","ω = v/r = 2πf."],
    ["Centripetal acceleration and force?","a = v²/r = ω²r. F = mv²/r = mω²r, directed towards the centre."],
    ["Defining equation of SHM?","a = −ω²x: acceleration is proportional to displacement and directed towards equilibrium."],
    ["Maximum speed and acceleration in SHM?","v_max = ωA. a_max = ω²A."],
    ["Period of a mass–spring system and a pendulum?","Mass–spring: T = 2π√(m/k). Pendulum: T = 2π√(l/g), for small angles."],
    ["What is resonance?","When the driving frequency equals the natural frequency, amplitude is at its maximum. Damping lowers and broadens the peak."],
    ["Displacement in SHM?","x = A cos ωt (starting from maximum displacement), where ω = 2πf."],
    ["Energy in SHM?","Total energy is constant. Kinetic energy is greatest at equilibrium; potential energy is greatest at maximum displacement. For a spring, E = ½kA²."],
    ["Light, critical and heavy damping?","Light: amplitude decreases gradually. Critical: returns to equilibrium in the shortest time without oscillating. Heavy: returns slowly without oscillating."],
    ["Effect of damping on resonance?","More damping lowers the peak amplitude and widens the peak. The resonant frequency also shifts slightly lower."]]},
 "ph-thermal-physics-6-2":{
  s:"Thermal energy transfer, specific heat and latent heat, ideal gases, the gas laws, molecular kinetic theory, and the average kinetic energy of molecules.",c:[
    ["Internal energy?","The sum of the random kinetic and potential energies of all the molecules."],
    ["Specific heat and latent heat equations?","Q = mcΔθ. Q = ml (no temperature change during a change of state)."],
    ["Ideal gas equation?","pV = nRT = NkT (T in kelvin)."],
    ["The three gas laws?","Boyle: pV constant at constant T. Charles: V/T constant at constant p. Pressure law: p/T constant at constant V."],
    ["Kinetic theory equation?","pV = ⅓Nm(c_rms)²."],
    ["Mean kinetic energy of a gas molecule?","½m(c_rms)² = (3/2)kT = 3RT/(2Nₐ)."],
    ["Assumptions of kinetic theory?","Many molecules in random motion, negligible volume, elastic collisions, negligible collision time, and no forces between molecules except during collisions."],
    ["What is absolute zero?","0 K (−273 °C): the temperature at which particles have the minimum possible internal energy."],
    ["Boltzmann constant?","k = R/N_A = 1.38 × 10⁻²³ J K⁻¹. For N molecules, pV = NkT."],
    ["What is Brownian motion evidence for?","Smoke particles move randomly because fast-moving air molecules hit them unevenly: evidence that molecules exist."]]},
 "ph-gravitational-fields":{
  s:"Newton's law of gravitation, field strength, gravitational potential, orbits of planets and satellites, and escape velocity.",c:[
    ["Newton's law of gravitation?","F = Gm₁m₂/r²."],
    ["Field strength of a point mass?","g = GM/r²."],
    ["Gravitational potential?","V = −GM/r: the work done per kg to bring a mass from infinity. Work done ΔW = mΔV."],
    ["Link between g and V?","g = −ΔV/Δr: field strength is the negative potential gradient."],
    ["Orbit relationship (Kepler's third law)?","T² ∝ r³, from GMm/r² = mω²r."],
    ["Geostationary orbit?","Period 24 h, directly above the equator, moving in the same direction as Earth rotates."],
    ["Escape velocity?","v = √(2GM/r)."],
    ["Gravitational potential energy of a mass m?","E_p = mV = −GMm/r. Work done moving it = mΔV."],
    ["What are equipotentials?","Surfaces of equal potential. No work is done moving along one, and they are perpendicular to field lines."],
    ["Energy of a satellite in a circular orbit?","KE = GMm/2r, PE = −GMm/r, total = −GMm/2r. A lower orbit means a higher speed."]]},
 "ph-electric-fields":{
  s:"Coulomb's law, electric field strength, uniform fields, electric potential, and comparing gravitational and electric fields.",c:[
    ["Coulomb's law?","F = Q₁Q₂/(4πε₀r²)."],
    ["Electric field strength?","E = F/Q. For a point charge E = Q/(4πε₀r²). In a uniform field E = V/d."],
    ["Electric potential of a point charge?","V = Q/(4πε₀r). Positive for a positive charge."],
    ["Path of a charged particle in a uniform field?","A parabola, like a projectile, because the force is constant."],
    ["Gravity vs electric fields: one key difference?","Gravity is always attractive. Electric forces can attract or repel."],
    ["Field strength between parallel plates?","E = V/d, and the field is uniform."],
    ["Work done moving a charge through a pd?","W = QΔV."],
    ["Field around a point charge?","Radial: outwards from a positive charge, inwards to a negative charge. Equipotentials are concentric spheres."],
    ["Link between E and V?","E = −ΔV/Δr: field strength is the negative of the potential gradient."],
    ["What is ε₀?","The permittivity of free space, 8.85 × 10⁻¹² F m⁻¹. It appears in F = Q₁Q₂/(4πε₀r²)."]]},
 "ph-capacitors":{
  s:"Capacitance, parallel plate capacitors and dielectrics, energy stored, and charging and discharging through a resistor.",c:[
    ["Capacitance?","C = Q/V (farads)."],
    ["Parallel-plate capacitance?","C = Aε₀εᵣ/d."],
    ["Energy stored?","E = ½QV = ½CV² = ½Q²/C, the area under a Q–V graph."],
    ["Discharge equation?","Q = Q₀e^(−t/RC); the same form applies to V and I."],
    ["Time constant?","RC: the time for Q to fall to about 37% of Q₀ when discharging. Time to halve is 0.69RC."],
    ["Charging equation?","Q = Q₀(1 − e^(−t/RC))."],
    ["How does a dielectric increase capacitance?","Its polar molecules align in the field, creating an opposing field. This reduces the p.d. for the same charge, so C rises."],
    ["What does the Q–V graph of a capacitor show?","A straight line through the origin. The area under it is the energy stored, ½QV."],
    ["Half-life of a capacitor discharge?","T½ = 0.69RC (ln 2 × RC)."],
    ["How much charge is left after one time constant?","About 37% (1/e) when discharging. When charging, it reaches about 63%."]]},
 "ph-magnetic-fields":{
  s:"Force on a current and on moving charges, magnetic flux and flux linkage, electromagnetic induction, alternating currents and transformers.",c:[
    ["Force on a current-carrying wire?","F = BIl (wire perpendicular to B). Find the direction with Fleming's left-hand rule."],
    ["Force on a moving charge?","F = BQv. In a uniform field it moves in a circle of radius r = mv/(BQ)."],
    ["Flux and flux linkage?","Φ = BA. Flux linkage = NΦ = BAN cos θ."],
    ["Faraday's and Lenz's laws?","Faraday: induced emf = N ΔΦ/Δt. Lenz: the induced current opposes the change that caused it."],
    ["rms values?","I_rms = I₀/√2 and V_rms = V₀/√2."],
    ["Transformer equation?","Nₛ/Nₚ = Vₛ/Vₚ. Efficiency = IₛVₛ/(IₚVₚ)."],
    ["Why transmit at high voltage?","Lower current for the same power, so less I²R heating loss in the cables."],
    ["Radius of a charged particle's circular path in a magnetic field?","r = mv/(BQ), because BQv = mv²/r."],
    ["Fleming's left-hand rule?","First finger: field. Second finger: current. Thumb: motion (force)."],
    ["emf induced in a rotating coil?","ε = BANω sin ωt."]]},
 "ph-nuclear-physics":{
  s:"Rutherford scattering, α, β and γ radiation, radioactive decay, nuclear instability, nuclear radius, mass and energy, and induced fission.",c:[
    ["What did Rutherford scattering show?","Most α particles pass straight through and a few deflect strongly, so the atom has a tiny, dense, positive nucleus."],
    ["Penetration of α, β and γ?","α: stopped by paper or a few cm of air. β: stopped by a few mm of aluminium. γ: reduced by several cm of lead."],
    ["Inverse square law for γ?","I = k/x²."],
    ["Decay equations?","A = λN. N = N₀e^(−λt). T½ = ln 2/λ."],
    ["Nuclear radius?","R = R₀A^(1/3), so nuclear density is about constant."],
    ["Mass defect and binding energy?","The mass of a nucleus is less than its separate nucleons. The difference × c² is the binding energy. Binding energy per nucleon peaks near iron-56."],
    ["Parts of a thermal reactor?","Moderator: slows neutrons so they cause fission. Control rods: absorb neutrons to control the rate. Coolant: removes heat."],
    ["Fission vs fusion?","Fission splits heavy nuclei. Fusion joins light nuclei. Both release energy because binding energy per nucleon increases."],
    ["Activity and the decay constant?","A = λN. N = N₀e^(−λt). T½ = ln 2/λ."],
    ["What is critical mass?","The minimum mass of fissile material needed for a self-sustaining chain reaction."]]},
 "ph-required-practicals-12":{
  s:"The 12 required practicals, which can be tested in any paper and especially in Paper 3 Section A.",c:[
    ["Required practical 1: what does it investigate?","Stationary waves on a string: how frequency varies with length, tension and mass per unit length."],
    ["Required practical 2: what does it investigate?","Interference: Young's double slits and the diffraction grating."],
    ["Required practical 3: what does it investigate?","Determining g by a free-fall method."],
    ["Required practical 4: what does it investigate?","Young modulus by a simple method (loading a wire)."],
    ["Required practical 5: what does it investigate?","Resistivity of a wire by a graphical method."],
    ["Required practical 6: what does it investigate?","emf and internal resistance of a cell."],
    ["Required practical 7: what does it investigate?","SHM using a mass–spring system and a simple pendulum."],
    ["Required practical 8: what does it investigate?","Boyle's law (constant temperature) and Charles's law (constant pressure)."],
    ["Required practical 9: what does it investigate?","Charging and discharging a capacitor."],
    ["Required practical 10: what does it investigate?","Force on a current-carrying wire and magnetic flux density, using a top-pan balance."],
    ["Required practical 11: what does it investigate?","Induced emf from a search coil and an alternating current: effect of the angle."],
    ["Required practical 12: what does it investigate?","Inverse square law for γ radiation."]]},
 "ph-data-analysis-and-uncertainties":{
  s:"Plotting and interpreting graphs, gradients and intercepts, error bars, uncertainty in a gradient, and log graphs.",c:[
    ["How do you find the uncertainty in a gradient?","Draw the best-fit and worst-fit lines through the error bars. Uncertainty = |best gradient − worst gradient|."],
    ["Linearising y = kxⁿ?","Plot log y against log x: gradient n, intercept log k."],
    ["Linearising an exponential decay?","Plot ln y against t: gradient = −λ (or −1/RC)."],
    ["Good graph practice?","Axes labelled with quantity/unit, points cover over half the grid, sensible scales, and a thin best-fit line."],
    ["How do you reduce random error?","Repeat readings and average, and use equipment with better resolution or a larger range of values."],
    ["What are error bars?","Lines on each point showing its uncertainty. A good line of best fit passes through all of them."],
    ["Percentage difference from an accepted value?","|experimental − accepted| ÷ accepted × 100%."],
    ["What should you do with an anomalous result?","Repeat it if you can. Otherwise leave it out when drawing the line of best fit, and say so."],
    ["How many significant figures in a final answer?","The same as the least precise data you used (usually 2 or 3)."],
    ["How do you show y is directly proportional to x?","Plot y against x: you get a straight line through the origin."]]},
 "ph-option-topic":{s:"Paper 3 Section B tests one option. Choose yours above to see its cards.",v:{
  "Astrophysics":{
   s:"Telescopes, classification of stars by luminosity and temperature, the H–R diagram, cosmology, Doppler shift, Hubble's law and exoplanets.",c:[
     ["Minimum angular resolution of a telescope?","θ ≈ λ/D (radians)."],
     ["Apparent vs absolute magnitude?","Apparent m: brightness seen from Earth. Absolute M: the apparent magnitude it would have at 10 pc. m − M = 5 log(d/10)."],
     ["Wien's law and Stefan's law?","λ_max T = 2.9 × 10⁻³ m K. P = σAT⁴."],
     ["Hubble's law?","v = Hd. The age of the universe is about 1/H."],
     ["Doppler shift for light?","z = Δf/f ≈ v/c (for v ≪ c). A red shift means the source is receding."],
     ["Two ways to detect exoplanets?","The radial velocity method (star's Doppler wobble) and the transit method (dip in brightness)."],
     ["What does the H–R diagram plot?","Absolute magnitude (or luminosity) against temperature, which decreases to the right. Main sequence on the diagonal, giants top right, white dwarfs bottom left."],
     ["Spectral classes of stars?","O B A F G K M, from hottest (blue) to coolest (red)."],
     ["Light year and parsec?","Light year: the distance light travels in a year, 9.46 × 10¹⁵ m. Parsec: the distance at which 1 AU subtends 1 arcsecond, about 3.08 × 10¹⁶ m."],
     ["How are m, M and distance linked?","m − M = 5 log(d/10), with d in parsecs."]]},
  "Turning points in physics":{
   s:"The discovery of the electron, wave–particle duality, and special relativity.",c:[
     ["Specific charge of the electron by thermionic emission?","Fine-beam tube: e/m = 2V/(B²r²)."],
     ["Millikan's oil drop result?","Charge is quantised in multiples of e = 1.6 × 10⁻¹⁹ C."],
     ["Time dilation?","t = t₀/√(1 − v²/c²)."],
     ["Length contraction?","l = l₀√(1 − v²/c²)."],
     ["Michelson–Morley result?","No fringe shift was found, so there was no evidence for the ether."],
     ["What is thermionic emission?","A heated filament releases electrons, which are then accelerated by a pd: ½mv² = eV."],
     ["Newton's vs Huygens's theory of light?","Newton: light is made of corpuscles (particles). Huygens: light is a wave. Young's double-slit experiment later supported the wave theory."],
     ["Einstein's two postulates of special relativity?","The laws of physics are the same in all inertial frames, and the speed of light in free space is the same for every observer."],
     ["Relativistic mass–energy?","E = mc² = m₀c²/√(1 − v²/c²)."],
     ["What did electron diffraction show?","Electrons behave as waves with λ = h/mv, confirming de Broglie's hypothesis."]]},
  "Medical physics":{
   s:"Physics of the eye and ear, biological measurement (ECG), ultrasound and endoscopy, X-ray imaging including CT, and radionuclide imaging and therapy.",c:[
     ["Power of a lens?","P = 1/f, in dioptres (D), with f in metres. Lens equation: 1/f = 1/u + 1/v."],
     ["How are short and long sight corrected?","Short sight (myopia): diverging lens. Long sight (hypermetropia): converging lens."],
     ["What is astigmatism and how is it corrected?","The cornea is unevenly curved, so the eye focuses differently in different planes. It is corrected with a cylindrical lens."],
     ["Intensity level in decibels?","IL = 10 log(I/I₀), where I₀ = 1.0 × 10⁻¹² W m⁻², the threshold of hearing."],
     ["Effective half-life?","1/T_E = 1/T_B + 1/T_P (biological and physical half-lives)."],
     ["Acoustic impedance and reflection?","Z = ρc. Fraction reflected = ((Z₂ − Z₁)/(Z₂ + Z₁))². Gel removes the air gap, which would reflect almost all the ultrasound."],
     ["A-scan vs B-scan?","A-scan: echo amplitude against time, used to measure depths. B-scan: the probe is moved to build up a 2D image."],
     ["How does an endoscope work?","Total internal reflection in optical fibres. A coherent bundle carries the image; a non-coherent bundle carries light in."],
     ["X-ray attenuation?","I = I₀e^(−μx). Half-value thickness = ln 2/μ. Mass attenuation coefficient = μ/ρ."],
     ["Why is technetium-99m a good tracer?","It emits only gamma rays, has a 6-hour half-life, and can be made on site from molybdenum-99."]]},
  "Engineering physics":{
   s:"Rotational dynamics (moment of inertia, torque, angular momentum) and thermodynamics and engines (first law, p–V diagrams, heat engines and heat pumps).",c:[
     ["Moment of inertia?","I = Σmr², in kg m². It is the rotational equivalent of mass."],
     ["Rotational kinetic energy?","E_k = ½Iω²."],
     ["Torque and angular acceleration?","T = Iα, the rotational form of Newton's second law."],
     ["Angular momentum and its conservation?","Angular momentum = Iω. It is constant if no external torque acts, e.g. a skater pulling their arms in spins faster."],
     ["Work and power for rotation?","W = Tθ and P = Tω."],
     ["First law of thermodynamics?","Q = ΔU + W: heat supplied = increase in internal energy + work done by the gas."],
     ["Isothermal vs adiabatic change?","Isothermal: constant temperature, pV = constant. Adiabatic: no heat transfer (Q = 0), pV^γ = constant."],
     ["What does the area inside a p–V loop represent?","The net work done in one cycle."],
     ["Maximum theoretical efficiency of a heat engine?","(T_H − T_C)/T_H, with temperatures in kelvin."],
     ["Coefficient of performance of a heat pump and a refrigerator?","Heat pump: Q_H/W (max T_H/(T_H − T_C)). Refrigerator: Q_C/W (max T_C/(T_H − T_C))."]]},
  "Electronics":{
   s:"Discrete semiconductor devices, analogue and digital signals, LC resonant filters, operational amplifiers, digital logic and data communication.",c:[
     ["How does an N-channel enhancement MOSFET work as a switch?","When the gate–source voltage is above the threshold voltage, current flows from drain to source. The gate draws almost no current."],
     ["What does a Zener diode do?","In reverse bias it conducts at its breakdown voltage, giving a steady reference voltage."],
     ["Analogue vs digital signals?","Analogue: continuously variable. Digital: discrete levels (0 and 1), so less affected by noise."],
     ["Resonant frequency of an LC circuit?","f₀ = 1/(2π√(LC))."],
     ["What is the Q factor?","f₀ ÷ bandwidth. A higher Q gives a sharper, narrower response."],
     ["Gain of an inverting amplifier?","V_out/V_in = −R_f/R_in."],
     ["Gain of a non-inverting amplifier?","V_out/V_in = 1 + R_f/R₁."],
     ["How does an op-amp comparator work?","Open loop: the output saturates positive if V₊ > V₋ and negative if V₊ < V₋."],
     ["Truth table of a NAND gate?","The output is 0 only when all inputs are 1; otherwise it is 1."],
     ["Minimum sampling rate for digitising a signal?","At least twice the highest frequency in the signal."]]}}}
};

/* Edexcel (9PH0) and OCR (H556) topics that cover AQA content but are split differently, by board.
   (Most of their topics point straight at these decks in boards.js.) Each entry lists AQA topic ids,
   or [id, [card numbers], option] to lend only some of a topic's cards. */
export const alias = {
 edexcel:{
  "ph-further-mechanics":[["ph-mechanics-and-materials", [0, 1]], ["ph-periodic-motion-6-1", [0, 1]]],
  "ph-materials":[["ph-mechanics-and-materials", [4, 5, 6, 7, 9]]],
  "ph-space":[["ph-option-topic", [2, 3, 4, 6, 8], "Astrophysics"]]},
 ocr:{
  "ph-materials":[["ph-mechanics-and-materials", [4, 5, 6, 7]]],
  "ph-newton-s-laws-and-momentum":[["ph-mechanics-and-materials", [0, 1, 9]]],
  "ph-astrophysics-and-cosmology":[["ph-option-topic", [2, 3, 4, 6, 7, 8], "Astrophysics"]],
  "ph-medical-imaging":[["ph-option-topic", [5, 6, 8, 9], "Medical physics"]]}
};
