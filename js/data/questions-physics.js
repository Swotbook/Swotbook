/* Exam-style questions for A level Physics, written for this site in the style of the papers and their
   mark schemes (they are not copied from real papers). Each "1" is one marking point. Longer answers are
   marked by level: the points marked • are what a good answer is likely to include.
   The third item in a point spots it in a typed answer: patterns are checked against the answer in lower
   case with the spaces taken out, and 10⁻¹⁹ typed as 10^-19.
   Keys are topic ids. Only ever ADD questions to the end of a list: saved marks follow each position. */
const L6 = [
 ["Level 3", 5, 6, "A full, logical answer that covers the main points with correct physics and key terms. No important gaps."],
 ["Level 2", 3, 4, "Covers several of the main points with mostly correct physics, but has gaps or some unclear reasoning."],
 ["Level 1", 1, 2, "A few relevant points, with little explanation or linking between them."]];

export default {
 "ph-measurements-and-their-errors":[
  {m:2, q:"Express the ohm in SI base units.", ms:[
    ["1", "Uses R = V/I with V = W/Q (or P = I²R)", /v\/i|w\/q|i\^?2r/],
    ["1", "kg m² s⁻³ A⁻²", /kgm\^?2s\^-3a\^-2/]],
   model:"R = V/I and V = W/Q, so 1 Ω = 1 J ÷ (1 C × 1 A) = 1 J ÷ (1 A s × 1 A).\n1 J = 1 kg m² s⁻², so 1 Ω = 1 kg m² s⁻² ÷ (1 A² s) = 1 kg m² s⁻³ A⁻².",
   tip:"Start from equations you know and replace each quantity with its base units. A coulomb is an A s and a joule is a kg m² s⁻²."},
  {m:4, q:"Explain the difference between random errors and systematic errors. For each, give one way to reduce its effect on a result.", ms:[
    ["1", "Random errors make repeated readings scatter unpredictably either side of the true value", /scatter|unpredictabl|spread|either side/],
    ["1", "Reduce their effect by repeating readings and taking a mean (or by plotting a graph with a line of best fit)", /repeat|mean|average/],
    ["1", "Systematic errors make every reading differ from the true value by the same amount or in the same direction (e.g. a zero error)", /same amount|same direction|zero error|offset/],
    ["1", "Reduce them by calibrating the instrument, or by checking for a zero error and correcting for it (repeating does not help)", /calibrat|correct/]],
   model:"Random errors make readings spread unpredictably either side of the true value. Their effect is reduced by repeating readings and taking a mean.\nSystematic errors make every reading differ from the true value by the same amount or in the same direction, for example a zero error on a micrometer. They are reduced by calibrating the instrument, or by checking for the zero error and correcting every reading. Repeating readings does not reduce a systematic error.",
   tip:"Say that repeating readings does not remove a systematic error. Examiners look for that distinction."},
  {m:3, q:"The diameter of a wire is measured as 0.38 ± 0.01 mm.\nCalculate the percentage uncertainty in (a) the diameter, (b) the cross-sectional area of the wire.", ms:[
    ["1", "(a) 0.01 ÷ 0.38 × 100 = 2.6%", /2\.6/],
    ["1", "(b) Area depends on d², so the percentage uncertainty doubles", /doubl|2\*2\.6|d\^?2|squared/],
    ["1", "(b) 5.3% (allow 5.2%)", /5\.2|5\.3/]],
   model:"(a) 0.01 ÷ 0.38 × 100 = 2.6%\n(b) A = πd²/4, so the percentage uncertainty in A is 2 × 2.6% = 5.3%",
   tip:"When a quantity is raised to a power, multiply its percentage uncertainty by that power. π and 4 carry no uncertainty."}],

 "ph-particles-and-radiation":[
  {m:3, q:"Calculate the energy of a photon of wavelength 450 nm. Give your answer in joules and in electronvolts.", d:"h = 6.63 × 10⁻³⁴ J s    c = 3.00 × 10⁸ m s⁻¹    e = 1.60 × 10⁻¹⁹ C", ms:[
    ["1", "Uses E = hc/λ with λ = 450 × 10⁻⁹ m", /hc\/lambda|450\*?10\^-9|4\.5\*?10\^-7|450e-9|4\.5e-7/],
    ["1", "E = 4.42 × 10⁻¹⁹ J", /4\.42/],
    ["1", "Divides by 1.60 × 10⁻¹⁹: E = 2.76 eV", /2\.76/]],
   model:"E = hc/λ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) ÷ (450 × 10⁻⁹) = 4.42 × 10⁻¹⁹ J\nIn electronvolts: 4.42 × 10⁻¹⁹ ÷ 1.60 × 10⁻¹⁹ = 2.76 eV",
   tip:"Convert nm to m (× 10⁻⁹) before you substitute. Forgetting to is the most common slip."},
  {m:4, q:"Light of frequency 1.2 × 10¹⁵ Hz falls on a metal surface with a work function of 2.3 eV.\nCalculate the maximum kinetic energy of the photoelectrons, in joules.", d:"h = 6.63 × 10⁻³⁴ J s    e = 1.60 × 10⁻¹⁹ C", ms:[
    ["1", "Photon energy hf = 6.63 × 10⁻³⁴ × 1.2 × 10¹⁵ = 7.96 × 10⁻¹⁹ J", /7\.9[56]/],
    ["1", "Work function in joules: 2.3 × 1.60 × 10⁻¹⁹ = 3.68 × 10⁻¹⁹ J", /3\.68/],
    ["1", "Uses Ek(max) = hf − φ", /hf-|=hf/],
    ["1", "4.3 × 10⁻¹⁹ J (4.28 × 10⁻¹⁹ J)", /4\.2[78]|4\.3[*x]?(10|e)/]],
   model:"hf = 6.63 × 10⁻³⁴ × 1.2 × 10¹⁵ = 7.96 × 10⁻¹⁹ J\nφ = 2.3 × 1.60 × 10⁻¹⁹ = 3.68 × 10⁻¹⁹ J\nEk(max) = hf − φ = 7.96 × 10⁻¹⁹ − 3.68 × 10⁻¹⁹ = 4.28 × 10⁻¹⁹ J",
   tip:"Put both energies in the same unit before you subtract."},
  {m:6, q:"Explain how the photoelectric effect gives evidence that light behaves as particles, and why a wave model of light cannot explain it.", lv:L6, ms:[
    ["•", "Electrons are emitted only if the light is above a threshold frequency, however intense it is", /threshold/],
    ["•", "Light is made of photons, each with energy E = hf", /photon/],
    ["•", "Each photon gives all its energy to one electron", /one electron|single electron|one photon/],
    ["•", "An electron escapes only if hf is at least the work function φ; Ek(max) = hf − φ", /work function|hf-/],
    ["•", "More intense light means more photons per second, so more electrons per second, but not a higher Ek(max)", /intens|bright/],
    ["•", "Emission is instant: there is no delay", /instant|no delay|immediate/],
    ["•", "Wave model: energy would build up over time, so any frequency should work, and brighter light should give faster electrons", /wave model|wave theory|build up|over time|any frequency/]],
   model:"Light is made of photons, each carrying energy E = hf. Each photon gives all of its energy to a single electron. The electron escapes only if this energy is at least the work function φ, so there is a threshold frequency below which no electrons are emitted, however intense the light. Any energy left over becomes kinetic energy: Ek(max) = hf − φ, which depends on frequency, not intensity.\nMore intense light means more photons per second, so more electrons are emitted per second, but their maximum kinetic energy is unchanged. Emission is instant.\nIn a wave model, energy would arrive continuously and could build up over time, so any frequency would eventually release electrons, and brighter light would give faster electrons. Neither happens, so light must behave as particles here.",
   tip:"Link each observation to its explanation. A list of facts with no “so” or “because” stays in Level 1 or 2."},
  {m:3, q:"State the quark composition of a proton and of a neutron, and show that each has the correct charge.", ms:[
    ["1", "Proton: uud", /uud/],
    ["1", "Neutron: udd", /udd/],
    ["1", "Charges: +2/3 + 2/3 − 1/3 = +1 and +2/3 − 1/3 − 1/3 = 0", /2\/3\+2\/3-1\/3|2\/3-1\/3-1\/3/]],
   model:"Proton = uud: +2/3 + 2/3 − 1/3 = +1\nNeutron = udd: +2/3 − 1/3 − 1/3 = 0\n(An up quark has charge +2/3 e and a down quark −1/3 e.)",
   tip:"Learn the quark charges: up +2/3, down −1/3, strange −1/3."}],

 "ph-waves":[
  {m:3, q:"Light of wavelength 589 nm is shone normally onto a diffraction grating with 600 lines per mm.\nCalculate the angle of the first-order maximum.", ms:[
    ["1", "Grating spacing d = 1 ÷ (600 × 10³) = 1.67 × 10⁻⁶ m", /1\.67|1\/600000|1\/\(600\*10\^3\)|1\/6\*?10\^5/],
    ["1", "Uses d sin θ = nλ with n = 1", /dsin|nlambda/],
    ["1", "θ = 20.7°", /20\.7/]],
   model:"d = 1 ÷ (600 × 10³) = 1.67 × 10⁻⁶ m\nd sin θ = nλ, so sin θ = (1 × 589 × 10⁻⁹) ÷ (1.67 × 10⁻⁶) = 0.353\nθ = 20.7°",
   tip:"Lines per mm must become lines per metre (× 1000) before you find d."},
  {m:2, q:"Calculate the critical angle for light travelling from glass of refractive index 1.52 into air.", ms:[
    ["1", "Uses sin c = 1/n", /sin\(?c\)?=1\/n|1\/1\.52|0\.65/],
    ["1", "41.1°", /41\.1|\b41 ?deg/]],
   model:"sin c = 1/n = 1 ÷ 1.52 = 0.658\nc = 41.1°",
   tip:"Light only reflects totally when it travels from the denser material towards the less dense one."},
  {m:3, q:"A string 0.80 m long is fixed at both ends. The tension is 60 N and the mass per unit length is 1.5 × 10⁻³ kg m⁻¹.\nCalculate the frequency of the first harmonic.", ms:[
    ["1", "Uses f = (1/2L)√(T/μ), or v = √(T/μ) and f = v/λ with λ = 2L", /sqrt|2l|1\.6/],
    ["1", "Wave speed √(60 ÷ 1.5 × 10⁻³) = 200 m s⁻¹", /\b200\b/],
    ["1", "f = 125 Hz", /\b125\b/]],
   model:"v = √(T/μ) = √(60 ÷ 1.5 × 10⁻³) = 200 m s⁻¹\nFor the first harmonic λ = 2L = 1.60 m, so f = v/λ = 200 ÷ 1.60 = 125 Hz",
   tip:"For the first harmonic the string is half a wavelength long: λ = 2L."},
  {m:6, q:"Describe how a stationary wave forms on a string fixed at both ends. Explain why nodes and antinodes form where they do.", lv:L6, ms:[
    ["•", "A wave travels along the string and reflects at the fixed end", /reflect/],
    ["•", "The two waves have the same frequency (and wavelength) and travel in opposite directions", /opposite direction/],
    ["•", "The waves superpose (interfere)", /superpos|interfer/],
    ["•", "Nodes: the waves are always in antiphase and cancel, so the amplitude is zero", /node.{0,60}(cancel|antiphase|zero|destructive)|(cancel|antiphase|destructive).{0,60}node/],
    ["•", "Antinodes: the waves are in phase and reinforce, so the amplitude is a maximum", /antinode/],
    ["•", "The fixed ends must be nodes, so only certain wavelengths fit, e.g. λ = 2L for the first harmonic", /ends.{0,30}node|lambda=2l/],
    ["•", "A stationary wave transfers no energy along the string", /energy/]],
   model:"A wave travels along the string, reflects at the fixed end and travels back. The two waves have the same frequency and wavelength and travel in opposite directions, so they superpose.\nAt some points the waves are always in antiphase and cancel: these are nodes, where the amplitude is zero. Halfway between them the waves are in phase and reinforce: these are antinodes, where the amplitude is a maximum.\nThe fixed ends cannot move, so they must be nodes. Only wavelengths that fit this condition form a stationary wave: for the first harmonic λ = 2L. Unlike a progressive wave, a stationary wave transfers no energy along the string.",
   tip:"Use the words superpose, in phase and antiphase. Without them it is hard to reach Level 3."}],

 "ph-mechanics-and-materials":[
  {m:3, q:"A ball is kicked from the ground at 18 m s⁻¹ at 35° above the horizontal. Ignore air resistance and take g = 9.81 m s⁻².\nCalculate the maximum height the ball reaches.", ms:[
    ["1", "Vertical component of velocity = 18 sin 35° = 10.3 m s⁻¹", /10\.3|18sin|sin\(?35/],
    ["1", "Uses v² = u² + 2as with v = 0 at the top", /v\^?2=u\^?2\+2as|0=10\.3|\/19\.6|\/\(2\*9\.81\)/],
    ["1", "5.4 m", /5\.4/]],
   model:"Vertically: u = 18 sin 35° = 10.3 m s⁻¹, v = 0 at the top, a = −9.81 m s⁻²\nv² = u² + 2as: 0 = 10.3² − 2 × 9.81 × s\ns = 10.3² ÷ 19.62 = 5.4 m",
   tip:"Only the vertical component matters for the height. When the angle is above the horizontal, the vertical component uses sin."},
  {m:4, q:"A car of mass 1200 kg travelling at 15 m s⁻¹ collides with a stationary car of mass 800 kg. The cars stick together.\n(a) Calculate their speed just after the collision.\n(b) Show that the collision is inelastic.", ms:[
    ["1", "(a) Conservation of momentum: 1200 × 15 = 2000v", /18,?000|1200\*15|2000v/],
    ["1", "(a) v = 9.0 m s⁻¹", /v=9(\.0)?\b|\b9(\.0)? ?m/],
    ["1", "(b) Kinetic energy before = ½ × 1200 × 15² = 1.35 × 10⁵ J", /135,?000|1\.35\*?10\^5|135 ?kj/],
    ["1", "(b) Kinetic energy after = ½ × 2000 × 9.0² = 8.1 × 10⁴ J, which is less, so kinetic energy is not conserved: inelastic", /81,?000|8\.1\*?10\^4|81 ?kj/]],
   model:"(a) Momentum before = momentum after: 1200 × 15 = (1200 + 800)v, so v = 18 000 ÷ 2000 = 9.0 m s⁻¹\n(b) KE before = ½ × 1200 × 15² = 135 000 J\nKE after = ½ × 2000 × 9.0² = 81 000 J\nKinetic energy falls (54 kJ is transferred to heat and sound), so the collision is inelastic.",
   tip:"Momentum is conserved in every collision. Kinetic energy is conserved only in an elastic one, so compare kinetic energies to decide."},
  {m:3, q:"A wire 2.00 m long with cross-sectional area 1.0 × 10⁻⁶ m² extends by 1.0 mm when a load of 100 N hangs from it.\nCalculate the Young modulus of the wire.", ms:[
    ["1", "Uses E = stress ÷ strain = FL/(AΔL)", /fl\/|stress\/strain|\(f\/a\)\//],
    ["1", "Converts the extension to metres: 1.0 × 10⁻³ m", /10\^-3|0\.001/],
    ["1", "2.0 × 10¹¹ Pa", /2(\.0)?[*x]?(10\^|e)\(?11/]],
   model:"Stress = F/A = 100 ÷ 1.0 × 10⁻⁶ = 1.0 × 10⁸ Pa\nStrain = ΔL/L = 1.0 × 10⁻³ ÷ 2.00 = 5.0 × 10⁻⁴\nE = stress/strain = 1.0 × 10⁸ ÷ 5.0 × 10⁻⁴ = 2.0 × 10¹¹ Pa",
   tip:"Convert mm to m. Strain has no unit, and the Young modulus is in Pa."},
  {m:3, q:"A skydiver jumps from a plane. Explain why they reach a terminal velocity.", ms:[
    ["1", "Their weight stays the same, but air resistance (drag) increases as their speed increases", /drag|air resistance/],
    ["1", "So the resultant force decreases, and so does the acceleration", /resultant|net force|acceleration/],
    ["1", "When drag equals weight the resultant force is zero, so the velocity is constant", /equal|balance/]],
   model:"At first the only force is weight, so the skydiver accelerates at g. As their speed increases, air resistance increases, so the resultant force (weight − drag) and the acceleration decrease. Eventually drag equals weight, the resultant force is zero and the skydiver moves at a constant (terminal) velocity.",
   tip:"Mention the resultant force: that is the link between the forces and the change in acceleration."}],

 "ph-electricity":[
  {m:3, q:"A wire of length 1.00 m and diameter 0.30 mm has a resistance of 5.25 Ω.\nCalculate the resistivity of the metal.", ms:[
    ["1", "Cross-sectional area A = π(0.15 × 10⁻³)² = 7.07 × 10⁻⁸ m²", /7\.07/],
    ["1", "Uses ρ = RA/L", /ra\/l/],
    ["1", "3.7 × 10⁻⁷ Ω m", /3\.7/]],
   model:"A = πr² = π × (0.15 × 10⁻³)² = 7.07 × 10⁻⁸ m²\nρ = RA/L = 5.25 × 7.07 × 10⁻⁸ ÷ 1.00 = 3.7 × 10⁻⁷ Ω m",
   tip:"Use the radius, not the diameter, in πr², and convert mm to m first."},
  {m:4, q:"A 10 kΩ resistor and a 20 kΩ resistor are in series with a 12 V supply of negligible internal resistance.\n(a) Calculate the potential difference across the 20 kΩ resistor.\n(b) A voltmeter of resistance 20 kΩ is connected across the 20 kΩ resistor. Calculate its reading and explain why it is lower than your answer to (a).", ms:[
    ["1", "(a) 12 × 20/30 = 8.0 V", /\b8(\.0)? ?v\b|=8(\.0)?\b/],
    ["1", "(b) 20 kΩ in parallel with 20 kΩ gives 10 kΩ", /10 ?k|parallel/],
    ["1", "(b) 12 × 10/20 = 6.0 V", /\b6(\.0)? ?v\b|=6(\.0)?\b/],
    ["1", "(b) The voltmeter draws current, so it lowers the resistance of that part of the circuit, which then gets a smaller share of the pd", /current|share|lower/]],
   model:"(a) V = 12 × 20/(10 + 20) = 8.0 V\n(b) 20 kΩ in parallel with 20 kΩ = 10 kΩ, so V = 12 × 10/(10 + 10) = 6.0 V\nThe voltmeter draws current, which lowers the resistance of that section. That section then takes a smaller share of the supply pd. An ideal voltmeter would have infinite resistance.",
   tip:"A real voltmeter forms a parallel combination with whatever it is measuring."},
  {m:3, q:"A cell of emf 1.50 V delivers a current of 0.30 A. The potential difference across its terminals is 1.35 V.\nCalculate the internal resistance of the cell.", ms:[
    ["1", "Lost volts = 1.50 − 1.35 = 0.15 V", /0\.15/],
    ["1", "Uses ε = V + Ir (r = lost volts ÷ I)", /v\+ir|=ir|0\.15\/0\.3/],
    ["1", "r = 0.50 Ω", /0\.5(0)? ?ohm|r=0\.5/]],
   model:"Lost volts = ε − V = 1.50 − 1.35 = 0.15 V\nr = 0.15 ÷ 0.30 = 0.50 Ω",
   tip:"The emf is the total energy per coulomb; the “lost volts” are what is used up inside the cell."}],

 "ph-periodic-motion-6-1":[
  {m:3, q:"A 0.20 kg mass on a string moves in a horizontal circle of radius 0.50 m at 3.0 revolutions per second.\nCalculate the tension in the string. Ignore the effect of gravity.", ms:[
    ["1", "ω = 2πf = 2π × 3.0 = 18.8 rad s⁻¹", /18\.8|6pi|2pi\*?3/],
    ["1", "Uses F = mω²r (or mv²/r with v = 9.42 m s⁻¹)", /mω\^?2r|mw\^?2r|mv\^?2\/r|9\.42/],
    ["1", "35.5 N", /35\.5|\b36 ?n\b/]],
   model:"ω = 2πf = 2π × 3.0 = 18.8 rad s⁻¹\nF = mω²r = 0.20 × 18.8² × 0.50 = 35.5 N",
   tip:"Revolutions per second is a frequency: turn it into ω before you use mω²r."},
  {m:3, q:"An object moves with simple harmonic motion of amplitude 0.040 m and period 0.80 s.\nCalculate its maximum speed and its maximum acceleration.", ms:[
    ["1", "ω = 2π/T = 7.85 rad s⁻¹", /7\.85|2pi\/0\.8/],
    ["1", "Maximum speed = ωA = 0.31 m s⁻¹", /0\.31/],
    ["1", "Maximum acceleration = ω²A = 2.5 m s⁻²", /2\.4[67]|\b2\.5\b/]],
   model:"ω = 2π/T = 2π ÷ 0.80 = 7.85 rad s⁻¹\nv(max) = ωA = 7.85 × 0.040 = 0.31 m s⁻¹\na(max) = ω²A = 7.85² × 0.040 = 2.5 m s⁻²",
   tip:"Maximum speed is at the centre of the motion; maximum acceleration is at the ends."},
  {m:4, q:"Explain what is meant by resonance, and describe the effect of increasing the damping on a system at resonance.", ms:[
    ["1", "Resonance happens when the driving frequency equals the natural frequency of the system", /natural frequency/],
    ["1", "The amplitude of the oscillations is then a maximum", /amplitude/],
    ["1", "Energy is transferred from the driver to the system most efficiently", /energy/],
    ["1", "More damping lowers the peak amplitude and broadens the resonance peak (which moves to a slightly lower frequency)", /lower|smaller|reduc|broad|flatter/]],
   model:"Resonance is when a system is driven at its natural frequency. Energy is then transferred from the driver most efficiently, so the amplitude of the oscillations is a maximum.\nIncreasing the damping reduces the maximum amplitude and makes the resonance peak broader; the peak also moves to a slightly lower frequency.",
   tip:"Say “driving frequency equals natural frequency”. “Vibrates a lot” earns nothing."}],

 "ph-thermal-physics-6-2":[
  {m:3, q:"Calculate the energy needed to turn 0.50 kg of ice at 0 °C into water at 20 °C.", d:"Specific latent heat of fusion of ice = 3.34 × 10⁵ J kg⁻¹    Specific heat capacity of water = 4200 J kg⁻¹ K⁻¹", ms:[
    ["1", "Melting: mL = 0.50 × 3.34 × 10⁵ = 1.67 × 10⁵ J", /1\.67|167,?000/],
    ["1", "Warming: mcΔθ = 0.50 × 4200 × 20 = 4.2 × 10⁴ J", /42,?000|4\.2\*?10\^4/],
    ["1", "Total = 2.1 × 10⁵ J (2.09 × 10⁵ J)", /2\.09|209,?000|2\.1\*?10\^5/]],
   model:"Melting: Q = mL = 0.50 × 3.34 × 10⁵ = 1.67 × 10⁵ J\nWarming: Q = mcΔθ = 0.50 × 4200 × 20 = 4.2 × 10⁴ J\nTotal = 1.67 × 10⁵ + 0.42 × 10⁵ = 2.09 × 10⁵ J",
   tip:"Deal with each stage separately: a change of state happens at constant temperature."},
  {m:3, q:"A gas cylinder of volume 0.030 m³ holds gas at a pressure of 1.0 × 10⁶ Pa and a temperature of 290 K.\n(a) Calculate the number of moles of gas.\n(b) The gas is heated to 400 K at constant volume. Calculate the new pressure.", d:"R = 8.31 J mol⁻¹ K⁻¹", ms:[
    ["1", "(a) Uses pV = nRT", /pv\/rt|pv=nrt/],
    ["1", "(a) n = 12 mol (12.4)", /12\.4|12\.5|\b12 ?mol/],
    ["1", "(b) p/T is constant: 1.0 × 10⁶ × 400/290 = 1.4 × 10⁶ Pa", /1\.38|1\.4\*?10/]],
   model:"(a) n = pV/RT = (1.0 × 10⁶ × 0.030) ÷ (8.31 × 290) = 12.4 mol\n(b) At constant volume p/T is constant: p = 1.0 × 10⁶ × 400/290 = 1.4 × 10⁶ Pa",
   tip:"Gas law temperatures must be in kelvin."},
  {m:4, q:"State four assumptions of the kinetic theory model of an ideal gas.", ms:[
    ["1", "A large number of molecules move randomly", /random/],
    ["1", "The volume of the molecules is negligible compared with the volume of the gas", /volume/],
    ["1", "Collisions between molecules, and with the walls, are elastic", /elastic/],
    ["1", "There are no forces between the molecules except during collisions", /force/],
    ["1", "Collisions last a negligible time compared with the time between collisions", /time/]],
   model:"The gas has a large number of molecules moving randomly.\nThe volume of the molecules is negligible compared with the volume of the container.\nAll collisions are elastic.\nThere are no forces between molecules except during collisions.\nThe time spent colliding is negligible compared with the time between collisions.",
   tip:"Learn them as a list. The exam asks for a fixed number, so give exactly that many."},
  {m:2, q:"Calculate the mean kinetic energy of a molecule of an ideal gas at 300 K.", d:"Boltzmann constant k = 1.38 × 10⁻²³ J K⁻¹", ms:[
    ["1", "Uses mean kinetic energy = (3/2)kT", /3\/2\)?kt|1\.5kt|3kt\/2|1\.5\*1\.38|3\/2\*1\.38/],
    ["1", "6.2 × 10⁻²¹ J", /6\.2/]],
   model:"Mean kinetic energy = (3/2)kT = 1.5 × 1.38 × 10⁻²³ × 300 = 6.2 × 10⁻²¹ J",
   tip:"Use k (per molecule), not R (per mole), for a single molecule."}],

 "ph-gravitational-fields":[
  {m:4, q:"A satellite orbits the Earth at a radius of 4.2 × 10⁷ m.\nShow that its orbital period is about 24 hours.", d:"G = 6.67 × 10⁻¹¹ N m² kg⁻²    Mass of the Earth = 6.0 × 10²⁴ kg", ms:[
    ["1", "Equates gravitational and centripetal force: GMm/r² = mω²r (or mv²/r)", /gmm\/r\^?2|gm\/r\^?2|mω|mw\^?2r|mv\^?2\/r/],
    ["1", "T = 2π√(r³/GM), or T² = 4π²r³/GM", /4pi\^?2r\^?3|2pisqrt|r\^?3\/gm/],
    ["1", "T = 8.5 × 10⁴ s", /8\.5|85,?[45]\d\d/],
    ["1", "8.5 × 10⁴ ÷ 3600 = 23.7 hours, about 24 hours", /23\.7|23\.8/]],
   model:"GMm/r² = mω²r, with ω = 2π/T, gives T² = 4π²r³/GM\nT = 2π√((4.2 × 10⁷)³ ÷ (6.67 × 10⁻¹¹ × 6.0 × 10²⁴)) = 8.55 × 10⁴ s\n8.55 × 10⁴ ÷ 3600 = 23.7 hours, which is about 24 hours.",
   tip:"In a “show that”, give your answer to one more significant figure than the value you are showing."},
  {m:3, q:"Calculate the increase in gravitational potential energy when a satellite of mass 500 kg is moved from the Earth's surface (radius 6.4 × 10⁶ m) to an orbit of radius 1.28 × 10⁷ m.", d:"G = 6.67 × 10⁻¹¹ N m² kg⁻²    Mass of the Earth = 6.0 × 10²⁴ kg", ms:[
    ["1", "Uses ΔEp = GMm(1/r₁ − 1/r₂), or m × the change in potential", /gmm|1\/r1-1\/r2|potential/],
    ["1", "Correct substitution", /6\.67|6\.4\*?10\^6/],
    ["1", "1.6 × 10¹⁰ J", /1\.56|1\.6[*x]?(10\^|e)\(?10/]],
   model:"ΔEp = GMm(1/r₁ − 1/r₂) = 6.67 × 10⁻¹¹ × 6.0 × 10²⁴ × 500 × (1/6.4 × 10⁶ − 1/1.28 × 10⁷) = 1.6 × 10¹⁰ J",
   tip:"mgh only works near the surface, where g is constant. Over large distances use the potential."},
  {m:3, q:"State three features of a geostationary orbit.", ms:[
    ["1", "A period of 24 hours, the same as the Earth's rotation", /24/],
    ["1", "Directly above the equator", /equator/],
    ["1", "Moves in the same direction as the Earth rotates (west to east), so it stays above the same point", /same direction|west to east|same point|same place|same position/]],
   model:"It has a period of 24 hours. It is directly above the equator. It moves west to east, in the same direction as the Earth's rotation, so it stays above the same point on the surface.",
   tip:"“Stays in the same place” needs explaining: same period, same direction, above the equator."}],

 "ph-electric-fields":[
  {m:3, q:"Two point charges of +4.0 nC and +6.0 nC are 3.0 cm apart.\nCalculate the force between them.", d:"1/(4πε₀) = 8.99 × 10⁹ N m² C⁻²", ms:[
    ["1", "Uses F = Q₁Q₂/(4πε₀r²)", /q1q2|kqq|qq\/|4pi/],
    ["1", "Converts the units: 4.0 × 10⁻⁹ C, 6.0 × 10⁻⁹ C, 0.030 m", /10\^-9|e-9|0\.03/],
    ["1", "2.4 × 10⁻⁴ N (repulsive)", /2\.4/]],
   model:"F = Q₁Q₂/(4πε₀r²) = 8.99 × 10⁹ × 4.0 × 10⁻⁹ × 6.0 × 10⁻⁹ ÷ 0.030² = 2.4 × 10⁻⁴ N, repulsive",
   tip:"nC means × 10⁻⁹ C, and the distance must be in metres."},
  {m:3, q:"An electron is accelerated from rest through a potential difference of 500 V.\nCalculate its final speed.", d:"e = 1.60 × 10⁻¹⁹ C    Mass of an electron = 9.11 × 10⁻³¹ kg", ms:[
    ["1", "Uses eV = ½mv²", /ev=1\/2mv|qv=1\/2mv|1\/2mv\^?2=|0\.5mv/],
    ["1", "v = √(2eV/m) with correct substitution", /sqrt|2\*1\.6/],
    ["1", "1.3 × 10⁷ m s⁻¹", /1\.3\d?[*x]?(10\^|e)\(?7/]],
   model:"eV = ½mv²\nv = √(2eV/m) = √(2 × 1.60 × 10⁻¹⁹ × 500 ÷ 9.11 × 10⁻³¹) = 1.3 × 10⁷ m s⁻¹",
   tip:"The work done on the charge (eV) becomes its kinetic energy."},
  {m:3, q:"Two parallel plates 3.0 cm apart have a potential difference of 1500 V between them.\nCalculate the electric field strength between the plates and the force on an electron between them.", d:"e = 1.60 × 10⁻¹⁹ C", ms:[
    ["1", "E = V/d = 1500 ÷ 0.030", /v\/d|1500\/0\.03/],
    ["1", "E = 5.0 × 10⁴ V m⁻¹", /5(\.0)?[*x]?(10\^|e)\(?4|50,?000/],
    ["1", "F = eE = 8.0 × 10⁻¹⁵ N", /8(\.0)?[*x]?(10\^|e)\(?-15/]],
   model:"E = V/d = 1500 ÷ 0.030 = 5.0 × 10⁴ V m⁻¹\nF = eE = 1.60 × 10⁻¹⁹ × 5.0 × 10⁴ = 8.0 × 10⁻¹⁵ N",
   tip:"Between parallel plates the field is uniform, so E = V/d anywhere between them."},
  {m:4, q:"Compare gravitational fields and electric fields. Give two similarities and two differences.", ms:[
    ["1", "Similarity: for point masses or charges, both forces follow an inverse-square law", /inverse.?square|1\/r\^?2/],
    ["1", "Similarity: field strength is force per unit mass or per unit charge; both have potentials, equipotentials and radial fields around points", /per unit|potential|radial/],
    ["1", "Difference: gravitational forces only attract; electric forces can attract or repel", /repel/],
    ["1", "Difference: gravity acts on mass and electric forces on charge, or gravity is much weaker", /weaker|stronger|on mass|on charge/]],
   model:"Similarities: both forces follow an inverse-square law between point objects (F = GMm/r² and F = kQq/r²). Both fields are described by field strength (force per unit mass or per unit charge) and by potential.\nDifferences: gravity only attracts, but electric forces attract or repel. Gravity acts on mass and electric forces act on charge, and gravity is far weaker.",
   tip:"Make each comparison explicit (“both…”, “whereas…”). Two separate descriptions are not a comparison."}],

 "ph-capacitors":[
  {m:4, q:"A 470 μF capacitor is charged to 12 V and then discharged through a 22 kΩ resistor.\nCalculate the potential difference across the capacitor 18 s after the discharge starts.", ms:[
    ["1", "Time constant RC = 470 × 10⁻⁶ × 22 × 10³ = 10.3 s", /10\.3/],
    ["1", "Uses V = V₀e^(−t/RC)", /e\^\(?-|v0e|exp\(/],
    ["1", "Substitutes: V = 12e^(−18/10.3)", /12e\^|12\*e\^|-18\/10\.3|-1\.74/],
    ["1", "2.1 V", /2\.1/]],
   model:"RC = 470 × 10⁻⁶ × 22 × 10³ = 10.3 s\nV = V₀e^(−t/RC) = 12 × e^(−18/10.3) = 2.1 V",
   tip:"Check your answer is sensible: after one time constant (10.3 s) the pd has fallen to 37% of 12 V, about 4.4 V, so at 18 s it must be lower still."},
  {m:2, q:"Calculate the energy stored in a 2200 μF capacitor charged to 12 V.", ms:[
    ["1", "Uses E = ½CV²", /1\/2cv\^?2|0\.5cv\^?2|cv\^?2\/2|1\/2\*2200/],
    ["1", "0.16 J", /0\.158|0\.16/]],
   model:"E = ½CV² = 0.5 × 2200 × 10⁻⁶ × 12² = 0.16 J",
   tip:"μF means × 10⁻⁶ F."},
  {m:3, q:"State what is meant by the time constant of a capacitor–resistor circuit. Explain how increasing the resistance changes the discharge of the capacitor.", ms:[
    ["1", "Time constant = RC", /\brc\b|=rc/],
    ["1", "The time taken for the charge (or current or pd) to fall to 1/e, about 37%, of its starting value", /1\/e|37|0\.37/],
    ["1", "Larger R means a smaller current, so the capacitor discharges more slowly", /slow|longer|smaller current|less current/]],
   model:"The time constant RC is the time taken for the charge, current or pd to fall to 1/e (about 37%) of its starting value.\nA larger resistance means a smaller current at any pd, so charge flows off the plates more slowly and the discharge takes longer.",
   tip:"Quote 37% (1/e) for discharge and 63% for charging."}],

 "ph-magnetic-fields":[
  {m:2, q:"A straight wire 0.20 m long carries a current of 1.5 A at right angles to a uniform magnetic field of flux density 0.35 T.\nCalculate the force on the wire.", ms:[
    ["1", "Uses F = BIL", /bil/],
    ["1", "0.105 N (0.11 N)", /0\.105|0\.11/]],
   model:"F = BIL = 0.35 × 1.5 × 0.20 = 0.105 N",
   tip:"F = BIL only for a wire at right angles to the field; at an angle θ use BIL sin θ."},
  {m:3, q:"A proton moves at 5.0 × 10⁶ m s⁻¹ at right angles to a uniform magnetic field of flux density 1.0 T.\nCalculate the radius of its circular path.", d:"Mass of a proton = 1.67 × 10⁻²⁷ kg    e = 1.60 × 10⁻¹⁹ C", ms:[
    ["1", "Equates BQv = mv²/r", /bqv|qvb|bev|evb/],
    ["1", "r = mv/BQ with correct substitution", /mv\/bq|mv\/qb|mv\/be|mv\/eb/],
    ["1", "0.052 m (5.2 cm)", /0\.052|5\.2 ?cm/]],
   model:"BQv = mv²/r, so r = mv/BQ = (1.67 × 10⁻²⁷ × 5.0 × 10⁶) ÷ (1.0 × 1.60 × 10⁻¹⁹) = 0.052 m",
   tip:"The magnetic force provides the centripetal force: set them equal."},
  {m:3, q:"A coil of 200 turns and area 4.0 × 10⁻³ m² is at right angles to a magnetic field. The flux density rises steadily from 0 to 0.30 T in 0.10 s.\nCalculate the average emf induced in the coil.", ms:[
    ["1", "Uses Faraday's law: ε = NΔΦ/Δt", /faraday|nδ|n\*δ|nba|rate of change/],
    ["1", "Change in flux ΔΦ = 0.30 × 4.0 × 10⁻³ = 1.2 × 10⁻³ Wb", /1\.2\*?10\^-3|0\.0012/],
    ["1", "2.4 V", /2\.4/]],
   model:"ΔΦ = ΔB × A = 0.30 × 4.0 × 10⁻³ = 1.2 × 10⁻³ Wb\nε = NΔΦ/Δt = 200 × 1.2 × 10⁻³ ÷ 0.10 = 2.4 V",
   tip:"Flux linkage is NΦ: don't forget the number of turns."},
  {m:6, q:"Explain how a step-down transformer works, and why its core is made of thin, insulated laminations of soft iron.", lv:L6, ms:[
    ["•", "An alternating current in the primary coil produces a changing (alternating) magnetic flux", /alternating|changing.{0,20}(flux|field)/],
    ["•", "The iron core links the flux to the secondary coil", /core/],
    ["•", "The changing flux linkage induces an emf in the secondary coil (Faraday's law)", /induc/],
    ["•", "Step-down: fewer turns on the secondary, and Vs/Vp = Ns/Np", /turns|ns\/np|vs\/vp/],
    ["•", "The changing flux also induces eddy currents in the core, which waste energy as heat", /eddy/],
    ["•", "Laminations, insulated from each other, reduce the eddy currents", /laminat/],
    ["•", "Soft iron is easily magnetised and demagnetised, which reduces hysteresis losses", /soft iron|hysteresis|demagnet/]],
   model:"An alternating current in the primary coil sets up an alternating magnetic flux in the iron core. The core links this flux to the secondary coil, so the flux linkage of the secondary keeps changing, and by Faraday's law an alternating emf is induced in it. A step-down transformer has fewer turns on the secondary than on the primary; since Vs/Vp = Ns/Np, the output voltage is lower.\nThe changing flux also induces eddy currents in the core, which heat it and waste energy. Thin laminations, insulated from each other, break up the paths of the eddy currents and reduce this loss. Soft iron is used because it is easily magnetised and demagnetised, which reduces hysteresis losses.",
   tip:"Explain why the flux must keep changing: a transformer does not work on direct current."}],

 "ph-nuclear-physics":[
  {m:3, q:"A radioactive isotope has a half-life of 6.0 hours.\nCalculate its decay constant in s⁻¹.", ms:[
    ["1", "Uses λ = ln 2 / t½", /ln\(?2|0\.693/],
    ["1", "Converts the half-life to seconds: 6.0 × 3600 = 21 600 s", /21,?600|6\*3600/],
    ["1", "3.2 × 10⁻⁵ s⁻¹", /3\.2\d?[*x]?(10\^|e)\(?-5/]],
   model:"t½ = 6.0 × 3600 = 21 600 s\nλ = ln 2 ÷ t½ = 0.693 ÷ 21 600 = 3.2 × 10⁻⁵ s⁻¹",
   tip:"The unit the question asks for decides the time unit you use: here, seconds."},
  {m:3, q:"The mass defect of a helium-4 nucleus is 0.0304 u.\nCalculate its binding energy in MeV, and its binding energy per nucleon.", d:"1 u is equivalent to 931.5 MeV", ms:[
    ["1", "Multiplies the mass defect by 931.5", /0\.0304\*931\.5|931\.5\*0\.0304/],
    ["1", "28.3 MeV", /28\.3/],
    ["1", "28.3 ÷ 4 = 7.1 MeV per nucleon", /7\.08|7\.1/]],
   model:"Binding energy = 0.0304 × 931.5 = 28.3 MeV\nPer nucleon: 28.3 ÷ 4 = 7.1 MeV",
   tip:"Helium-4 has 4 nucleons (2 protons and 2 neutrons)."},
  {m:2, q:"A sample has an activity of 40 000 Bq. Its half-life is 8.0 hours.\nCalculate its activity after 24 hours.", ms:[
    ["1", "24 hours is 3 half-lives (or uses A = A₀e^(−λt))", /3 half|three half|1\/8|\(1\/2\)\^3|0\.5\^3|e\^/],
    ["1", "5000 Bq", /5,?000/]],
   model:"24 ÷ 8.0 = 3 half-lives\nA = 40 000 × (½)³ = 5000 Bq",
   tip:"When the time is a whole number of half-lives, halving is quicker than using the exponential."},
  {m:6, q:"Describe the results of Rutherford's alpha-particle scattering experiment and explain what each result shows about the structure of the atom.", lv:L6, ms:[
    ["•", "Alpha particles were fired at a very thin gold foil, in a vacuum", /gold|foil|vacuum/],
    ["•", "Most passed straight through, so the atom is mostly empty space", /empty space|straight through/],
    ["•", "Some were deflected through small angles", /deflect/],
    ["•", "A very small number were deflected by more than 90°", /90|bounc|back|large angle/],
    ["•", "So the nucleus is positively charged, since it repels the positive alpha particles", /positive|repel/],
    ["•", "The nucleus is very small compared with the atom and contains most of its mass", /small|mass|dense|concentrat/]],
   model:"Alpha particles were fired at a very thin gold foil in a vacuum, and a detector counted them at different angles.\nMost passed straight through, so most of the atom is empty space.\nSome were deflected through small angles, and a very small number were deflected by more than 90°. So there must be a tiny, concentrated region of positive charge that repels the positive alpha particles: the nucleus.\nBecause so few were turned back, the nucleus must be very small compared with the atom, and because it can turn back a fast alpha particle it must contain most of the atom's mass.",
   tip:"Pair every observation with what it shows. That pairing is what moves an answer up to Level 3."}],

 "ph-required-practicals-12":[
  {m:6, q:"Describe how to measure the resistivity of the metal in a wire. Include how you would process your results.", lv:L6, ms:[
    ["•", "Measure the diameter with a micrometer at several points along the wire, and take a mean", /micrometer/],
    ["•", "Calculate the cross-sectional area A = πd²/4", /area|pid\^?2|pir\^?2/],
    ["•", "Ammeter in series and voltmeter in parallel with the wire (or an ohmmeter)", /ammeter|voltmeter|ohmmeter/],
    ["•", "Find R = V/I for several lengths L, measured with a metre rule between the contacts", /length|metre rule|meter rule/],
    ["•", "Plot R against L: a straight line through the origin with gradient ρ/A", /gradient|graph|plot/],
    ["•", "ρ = gradient × A", /gradient\*a|gradientxa|gradient times/],
    ["•", "Keep the current small, or switch off between readings, so the wire doesn't heat up", /heat|temperature|small current|switch off/]],
   model:"Measure the diameter of the wire with a micrometer at several places along it, take a mean, and calculate A = πd²/4.\nTape the wire along a metre rule. Connect it in a circuit with an ammeter in series and a voltmeter across the wire, using a crocodile clip as a sliding contact.\nFor lengths from about 10 cm to 90 cm, record V and I and calculate R = V/I. Repeat each reading and take means.\nKeep the current small and switch off between readings so the wire does not heat up, because resistance rises with temperature.\nPlot R against L. Since R = ρL/A, the graph is a straight line through the origin with gradient ρ/A, so ρ = gradient × A.",
   tip:"Say which instrument measures each quantity, and how the graph gives the answer. Those two things separate Level 2 from Level 3."},
  {m:4, q:"A student measures the length of a pendulum as L = 0.800 ± 0.002 m and its period as T = 1.80 ± 0.02 s.\nCalculate g from g = 4π²L/T², and the absolute uncertainty in g.", ms:[
    ["1", "g = 4π² × 0.800 ÷ 1.80² = 9.75 m s⁻²", /9\.7[45]/],
    ["1", "Percentage uncertainties: L 0.25%, T 1.1%", /0\.25|1\.1/],
    ["1", "Uncertainty in g = 0.25 + 2 × 1.1 = 2.5%", /2\.4|2\.5/],
    ["1", "Absolute uncertainty ±0.24 m s⁻² (allow ±0.2)", /0\.24|\b0\.2\b/]],
   model:"g = 4π² × 0.800 ÷ 1.80² = 9.75 m s⁻²\nL: 0.002 ÷ 0.800 = 0.25%. T: 0.02 ÷ 1.80 = 1.1%, and T is squared, so 2.2%.\nTotal = 0.25 + 2.2 = 2.5%\nAbsolute uncertainty = 2.5% of 9.75 = ±0.24 m s⁻², so g = 9.75 ± 0.24 m s⁻²",
   tip:"Add percentage uncertainties when quantities are multiplied or divided, and multiply by the power for a squared quantity."},
  {m:3, q:"In an experiment to show that gamma radiation obeys an inverse-square law, a student measures the count rate at different distances from the source.\nExplain why the background count must be measured, and why the true distance from the source is uncertain.", ms:[
    ["1", "There is background radiation all the time (from rocks, cosmic rays and so on)", /background/],
    ["1", "It must be subtracted from each reading, leaving the count rate from the source alone", /subtract/],
    ["1", "The source sits inside its holder, so its exact position is unknown: the true distance is d plus a correction, found from a graph", /holder|inside|correction|offset/]],
   model:"Background radiation is always present, so the background count rate is measured without the source and subtracted from every reading, leaving the count rate due to the source.\nThe radioactive material sits somewhere inside its holder, so the measured distance is not the true distance. The true distance is d + c, where c can be found from a graph.",
   tip:"A practical question is about this experiment: name the sources of error in it, not generic ones."}],

 "ph-data-analysis-and-uncertainties":[
  {m:3, q:"For a radioactive source, a graph of ln(count rate) against time is a straight line with gradient −0.023 s⁻¹.\nCalculate the half-life of the source.", ms:[
    ["1", "Decay constant λ = −gradient = 0.023 s⁻¹", /0\.023/],
    ["1", "Uses t½ = ln 2 / λ", /ln\(?2|0\.693/],
    ["1", "30 s", /\b30(\.1)? ?s\b|=30(\.1)?\b/]],
   model:"ln A = ln A₀ − λt, so the gradient is −λ and λ = 0.023 s⁻¹\nt½ = ln 2 ÷ λ = 0.693 ÷ 0.023 = 30 s",
   tip:"Write the equation in the form y = mx + c first, so you can see what the gradient means."},
  {m:3, q:"For a simple pendulum T = 2π√(L/g).\nExplain how a graph of T² against L could be used to find g.", ms:[
    ["1", "Squaring gives T² = (4π²/g)L", /4pi\^?2\/g/],
    ["1", "So the graph is a straight line through the origin with gradient 4π²/g", /straight line|origin/],
    ["1", "g = 4π² ÷ gradient", /4pi\^?2\/gradient|4pi\^?2\/m\b|4pi\^?2\/\(?the gradient/]],
   model:"Squaring: T² = (4π²/g) × L. This has the form y = mx, so a graph of T² against L is a straight line through the origin with gradient 4π²/g. Measure the gradient and calculate g = 4π² ÷ gradient.",
   tip:"Linearising (making a graph a straight line) is a favourite Paper 3 skill."},
  {m:2, q:"A student times a trolley four times: 2.31 s, 2.35 s, 2.28 s and 2.34 s.\nGive the mean time and its absolute uncertainty.", ms:[
    ["1", "Mean = 2.32 s", /2\.32/],
    ["1", "Uncertainty = half the range = ±0.04 s (0.035 s)", /0\.035|0\.04/]],
   model:"Mean = (2.31 + 2.35 + 2.28 + 2.34) ÷ 4 = 2.32 s\nUncertainty = half the range = (2.35 − 2.28) ÷ 2 = ±0.04 s",
   tip:"Give the uncertainty to the same number of decimal places as the mean."}]
};
