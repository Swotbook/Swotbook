/* Exam-style questions for A level Chemistry (AQA topics), written for this site in the style of the
   papers and their mark schemes (they are not copied from real papers). Each "1" is one marking point.
   Longer answers are marked by level: the points marked • are what a good answer is likely to include.
   The third item in a point spots it in a typed answer: patterns are checked against the answer in lower
   case, with and without spaces, subscripts typed as plain digits and Fe²⁺ as fe^2+.
   Keys are topic ids. Only ever ADD questions to the end of a list: saved marks follow each position. */
const L6 = [
 ["Level 3", 5, 6, "A full, logical answer that covers the main points with correct chemistry, equations and key terms. No important gaps."],
 ["Level 2", 3, 4, "Covers several of the main points with mostly correct chemistry, but has gaps or some unclear reasoning."],
 ["Level 1", 1, 2, "A few relevant points, with little explanation or linking between them."]];

export default {
 "ch-atomic-structure":[
  {m:3, q:"Explain why the first ionisation energy of aluminium is lower than that of magnesium.", ms:[
    ["1", "Aluminium's outer electron is in a 3p sub-shell; magnesium's is in 3s", /3p/],
    ["1", "The 3p sub-shell is higher in energy (slightly further from the nucleus)", /higher (in )?energy|further|farther/],
    ["1", "It is also shielded by the 3s electrons, so less energy is needed to remove it", /shield/]],
   model:"Aluminium's outer electron is in the 3p sub-shell, but magnesium's is in 3s. The 3p sub-shell is higher in energy and slightly further from the nucleus, and the 3p electron is partly shielded by the 3s electrons. So less energy is needed to remove it, even though aluminium has one more proton.",
   tip:"Name the sub-shells. 'It has more electrons' earns nothing."},
  {m:3, q:"A sample of chlorine contains 75.8% ³⁵Cl and 24.2% ³⁷Cl.\nCalculate the relative atomic mass of chlorine. Give your answer to one decimal place.", ms:[
    ["1", "Multiplies each m/z by its abundance: 35 × 75.8 and 37 × 24.2", /35\*75\.8|2653/],
    ["1", "Divides the total by 100", /\/100|3548/],
    ["1", "35.5", /35\.5/]],
   model:"Ar = (35 × 75.8 + 37 × 24.2) ÷ 100 = (2653 + 895.4) ÷ 100 = 35.48 = 35.5",
   tip:"Divide by the total abundance. Here that's 100, but on a mass spectrum it might not be."},
  {m:4, q:"Describe the four stages in a time of flight (TOF) mass spectrometer that uses electrospray ionisation.", ms:[
    ["1", "Ionisation: the sample, dissolved in a volatile solvent, is sprayed from a needle at high voltage; each molecule gains a proton (H⁺)", /proton|h\^?\+|high voltage|needle/],
    ["1", "Acceleration: an electric field gives all the ions the same kinetic energy", /same (kinetic )?energy|electric field|accelerat/],
    ["1", "Ion drift: lighter ions travel faster, so reach the detector first", /lighter|faster|drift/],
    ["1", "Detection: ions gain an electron at the detector, making a current proportional to their abundance", /detect|current|abundance/]],
   model:"Ionisation: the sample is dissolved in a volatile solvent and forced through a fine needle at high voltage. Each molecule gains a proton: M + H⁺ → MH⁺.\nAcceleration: an electric field gives all the ions the same kinetic energy.\nIon drift: lighter ions travel faster, so they cross the flight tube in less time.\nDetection: each ion gains an electron at the detector, which makes a current. The size of the current is proportional to the abundance.",
   tip:"Learn the four stage names in order. Each one is usually worth a mark."}],

 "ch-amount-of-substance":[
  {m:3, q:"2.50 g of calcium carbonate reacts with excess hydrochloric acid.\nCalculate the volume of carbon dioxide made at 298 K and 100 kPa. Give your answer in cm³.", d:"Mr of CaCO₃ = 100.1    R = 8.31 J K⁻¹ mol⁻¹", ms:[
    ["1", "n(CO₂) = n(CaCO₃) = 2.50 ÷ 100.1 = 0.0250 mol", /0\.025/],
    ["1", "Uses V = nRT/p with p = 100 000 Pa", /nrt\/p|100000|1\*?10\^5/],
    ["1", "619 cm³ (6.19 × 10⁻⁴ m³)", /619|6\.19/]],
   model:"n(CaCO₃) = 2.50 ÷ 100.1 = 0.0250 mol, and 1 mol of CaCO₃ makes 1 mol of CO₂.\nV = nRT ÷ p = 0.0250 × 8.31 × 298 ÷ 100 000 = 6.19 × 10⁻⁴ m³ = 619 cm³",
   tip:"Put pressure in Pa and you get m³. Multiply by 10⁶ for cm³."},
  {m:3, q:"A compound contains 40.0% carbon, 6.7% hydrogen and 53.3% oxygen by mass. Its Mr is 180.\nFind its empirical and molecular formulae.", ms:[
    ["1", "Divides by Ar: C 3.33, H 6.7, O 3.33", /3\.33/],
    ["1", "Empirical formula CH₂O", /ch2o/],
    ["1", "Molecular formula C₆H₁₂O₆ (180 ÷ 30 = 6)", /c6h12o6/]],
   model:"C: 40.0 ÷ 12.0 = 3.33    H: 6.7 ÷ 1.0 = 6.7    O: 53.3 ÷ 16.0 = 3.33\nDivide by the smallest (3.33): 1 : 2 : 1, so the empirical formula is CH₂O (Mr 30).\n180 ÷ 30 = 6, so the molecular formula is C₆H₁₂O₆.",
   tip:"Divide by the smallest number, not by the biggest."},
  {m:3, q:"2.50 g of hydrated copper(II) sulfate, CuSO₄·xH₂O, is heated to constant mass. 1.60 g of anhydrous CuSO₄ remains.\nFind x.", d:"Mr: CuSO₄ = 159.6    H₂O = 18.0", ms:[
    ["1", "Water lost = 0.90 g = 0.0500 mol", /0\.9|0\.05/],
    ["1", "CuSO₄ = 1.60 ÷ 159.6 = 0.0100 mol", /0\.01\b|0\.0100|0\.01003/],
    ["1", "x = 5", /x=5|\bx is 5|= ?5\b/]],
   model:"Water lost = 2.50 − 1.60 = 0.90 g, so n(H₂O) = 0.90 ÷ 18.0 = 0.0500 mol\nn(CuSO₄) = 1.60 ÷ 159.6 = 0.0100 mol\nRatio 0.0500 : 0.0100 = 5 : 1, so x = 5",
   tip:"Heating to constant mass shows all the water has gone. Say so if the question asks how you'd know."}],

 "ch-bonding":[
  {m:3, q:"Explain why water (Mr 18) has a much higher boiling point than hydrogen sulfide (Mr 34).", ms:[
    ["1", "Water molecules form hydrogen bonds with each other (H bonded to very electronegative O, with lone pairs)", /hydrogen bond/],
    ["1", "H₂S has only weaker permanent dipole–dipole and van der Waals forces (S is less electronegative)", /dipole|van der waals|vdw|less electronegative/],
    ["1", "Hydrogen bonds are stronger, so more energy is needed to separate the molecules", /more energy|stronger/]],
   model:"In water, H is bonded to oxygen, which is very electronegative and has lone pairs, so hydrogen bonds form between molecules. Sulfur is less electronegative, so H₂S has only permanent dipole–dipole forces and van der Waals forces. Hydrogen bonds are much stronger, so more energy is needed to separate water molecules, even though H₂S has more electrons.",
   tip:"Say which forces are broken on boiling: the forces between molecules, not the covalent bonds."},
  {m:3, q:"State the shape of an ammonia molecule and its bond angle. Explain the angle.", ms:[
    ["1", "Pyramidal (trigonal pyramidal)", /pyramid/],
    ["1", "107°", /107/],
    ["1", "Three bonding pairs and one lone pair; the lone pair repels more than the bonding pairs, squeezing the angle below 109.5°", /lone pair/]],
   model:"Pyramidal, with a bond angle of 107°. Nitrogen has three bonding pairs and one lone pair. The lone pair repels more strongly than the bonding pairs, so it pushes the bonds closer together than the tetrahedral 109.5°.",
   tip:"Count the electron pairs first, then take off 2.5° for each lone pair."},
  {m:4, q:"Diamond and graphite are both forms of carbon.\nExplain why both have very high melting points, but only graphite conducts electricity.", ms:[
    ["1", "Both are macromolecular (giant covalent) structures", /macromolec|giant covalent/],
    ["1", "Many strong covalent bonds must be broken to melt them", /strong covalent|covalent bonds/],
    ["1", "In graphite each carbon bonds to three others, leaving one delocalised electron per carbon", /delocalised|delocalized|three/],
    ["1", "These electrons can move along the layers and carry charge; diamond has no free electrons (each C bonds to four)", /move|carry charge|four|no free/]],
   model:"Both are macromolecular: melting means breaking many strong covalent bonds, which needs a lot of energy.\nIn graphite each carbon is bonded to three others, so one electron per carbon is delocalised. These electrons can move along the layers and carry charge. In diamond each carbon uses all four outer electrons in covalent bonds, so there are no free electrons.",
   tip:"'Free electrons' alone may not do: say they are delocalised and move along the layers."}],

 "ch-energetics":[
  {m:5, q:"Burning 0.46 g of ethanol (Mr 46.0) heats 50.0 g of water by 23.5 °C.\n(a) Calculate the enthalpy of combustion of ethanol from these results.\n(b) The data book value is −1367 kJ mol⁻¹. Give two reasons why the experimental value is less exothermic.", d:"c = 4.18 J g⁻¹ K⁻¹", ms:[
    ["1", "q = mcΔT = 50.0 × 4.18 × 23.5 = 4910 J", /4911|4910|4\.91/],
    ["1", "n(ethanol) = 0.46 ÷ 46.0 = 0.0100 mol", /0\.01\b|0\.0100/],
    ["1", "ΔH = −491 kJ mol⁻¹ (sign needed)", /-491/],
    ["1", "Heat is lost to the surroundings (or to the calorimeter)", /heat (is )?lost|surroundings/],
    ["1", "Incomplete combustion, or ethanol evaporating from the wick", /incomplete|evaporat/]],
   model:"(a) q = 50.0 × 4.18 × 23.5 = 4910 J = 4.91 kJ\nn = 0.46 ÷ 46.0 = 0.0100 mol\nΔH = −4.91 ÷ 0.0100 = −491 kJ mol⁻¹\n(b) Heat is lost to the surroundings rather than to the water, and combustion is incomplete (some soot and CO form). Some ethanol may also evaporate.",
   tip:"Use the mass of the water in q = mcΔT, not the mass of fuel, and remember the minus sign."},
  {m:3, q:"Use the mean bond enthalpies to calculate ΔH for CH₄ + 2O₂ → CO₂ + 2H₂O (all gases).", d:"Mean bond enthalpies / kJ mol⁻¹:\nC–H 413    O=O 498    C=O 805    O–H 464", ms:[
    ["1", "Bonds broken: 4 × 413 + 2 × 498 = 2648", /2648/],
    ["1", "Bonds made: 2 × 805 + 4 × 464 = 3466", /3466/],
    ["1", "ΔH = 2648 − 3466 = −818 kJ mol⁻¹", /-818/]],
   model:"Bonds broken: 4 C–H + 2 O=O = 4 × 413 + 2 × 498 = 2648 kJ\nBonds made: 2 C=O + 4 O–H = 2 × 805 + 4 × 464 = 3466 kJ\nΔH = broken − made = 2648 − 3466 = −818 kJ mol⁻¹",
   tip:"Draw the molecules to count every bond. CO₂ has two C=O bonds and each water has two O–H."},
  {m:2, q:"Explain why an enthalpy change calculated from mean bond enthalpies differs from one found using enthalpies of formation.", ms:[
    ["1", "Mean bond enthalpies are averages over many different compounds", /average|(many|different|range of|variety of)[^.]{0,20}(compounds|molecules)/],
    ["1", "The actual bond enthalpy in a particular molecule differs from the mean (and they apply to gases only)", /particular|specific|\bgas(es|eous)?\b|exact|actual|\breal\b/]],
   model:"Mean bond enthalpies are averages taken over many different compounds, so the real strength of a bond in a particular molecule is a little different. They also apply only to gases.",
   tip:"Two-word answer worth knowing: 'they're averages'. Then say what they average over."}],

 "ch-kinetics":[
  {m:4, q:"Use the Maxwell–Boltzmann distribution to explain why a small rise in temperature causes a large increase in the rate of a reaction.", ms:[
    ["1", "At a higher temperature the peak moves to the right and is lower (the area stays the same)", /right|lower|peak/],
    ["1", "Many more molecules have energy at least equal to the activation energy", /activation energy|e ?>=? ?ea|above ea|exceed/],
    ["1", "So there are many more successful collisions per second", /successful collision|collisions per/],
    ["1", "The area under the curve beyond Ea increases by a large factor even for a small temperature change", /area/]],
   model:"At a higher temperature the distribution flattens and its peak moves to the right, with the same total area. The area under the curve above the activation energy grows a lot, so many more molecules have energy equal to or greater than Ea. There are many more successful collisions per second, so the rate rises sharply.",
   tip:"Mention Ea every time. A higher temperature also means more frequent collisions, but that's the minor effect."},
  {m:3, q:"Explain how a catalyst increases the rate of a reaction.", ms:[
    ["1", "It provides an alternative reaction route", /alternative/],
    ["1", "with a lower activation energy", /lower activation|lower ea|lowers? the activation/],
    ["1", "so more molecules have energy ≥ Ea and there are more successful collisions per second", /successful|more molecules|more particles/]],
   model:"A catalyst provides an alternative reaction route with a lower activation energy. More molecules then have energy greater than or equal to Ea, so there are more successful collisions per second. The catalyst is not used up.",
   tip:"It doesn't give the molecules more energy: it lowers the bar they need to clear."}],

 "ch-chemical-equilibria-le-chatelier-and-kc":[
  {m:4, q:"Ethanol is made industrially by C₂H₄(g) + H₂O(g) ⇌ C₂H₅OH(g)    ΔH = −45 kJ mol⁻¹\nExplain the effect of increasing the pressure on the yield, and why a temperature of 300 °C is used rather than a lower one.", ms:[
    ["1", "Fewer moles of gas on the right (2 → 1)", /fewer|2 ?(mol|moles).{0,40}\b1\b|2 ?(→|->|to) ?1/],
    ["1", "Higher pressure shifts the equilibrium to the right, increasing the yield", /right|(yield|ethanol|product)[^.]{0,25}(increas|higher|more|goes up)|(increas|higher|more|bigger|greater)[^.]{0,12}(yield|ethanol|product)/],
    ["1", "The forward reaction is exothermic, so a lower temperature would give a higher yield", /exothermic|lower temperature/],
    ["1", "But the rate would be too slow; 300 °C is a compromise between yield and rate", /rate|slow|compromise/]],
   model:"There are 2 moles of gas on the left and 1 on the right. Increasing the pressure shifts the equilibrium to the side with fewer gas moles, to the right, so the yield increases.\nThe forward reaction is exothermic, so a lower temperature would increase the yield, but the rate would be too slow. 300 °C is a compromise between a reasonable yield and a reasonable rate.",
   tip:"For any 'why these conditions' question, weigh yield against rate and cost."},
  {m:4, q:"1.00 mol of H₂ and 1.00 mol of I₂ are sealed in a flask and heated. At equilibrium the flask contains 1.56 mol of HI.\nH₂(g) + I₂(g) ⇌ 2HI(g)\nCalculate Kc.", ms:[
    ["1", "H₂ and I₂ at equilibrium: 1.00 − 0.78 = 0.22 mol each", /0\.22/],
    ["1", "Kc = [HI]² ÷ ([H₂][I₂])", /hi\]\^?2|\[hi\]\^2/],
    ["1", "Kc = 50 (50.3)", /50\.3|\b50\b/],
    ["1", "No units (the volume cancels)", /no units|units cancel|cancel/]],
   model:"2 mol of HI forms from 1 mol of H₂, so 0.78 mol of H₂ and of I₂ reacted.\nAt equilibrium: H₂ = I₂ = 1.00 − 0.78 = 0.22 mol, HI = 1.56 mol\nKc = [HI]² ÷ ([H₂][I₂]) = 1.56² ÷ (0.22 × 0.22) = 50.3\nThere are no units, because the volume cancels.",
   tip:"Use the equation's ratio to find how much of each reactant was used up."}],

 "ch-oxidation-reduction-and-redox-equations":[
  {m:3, q:"Write a half-equation for the reduction of dichromate(VI) ions to chromium(III) ions in acid. State the change in the oxidation state of chromium.", ms:[
    ["1", "Cr₂O₇²⁻ + 14H⁺ → 2Cr³⁺ + 7H₂O (species balanced)", /cr2o7.*14h|14h.*cr2o7/],
    ["1", "6e⁻ on the left", /6e/],
    ["1", "Chromium goes from +6 to +3", /\+6.*\+3|6 to 3/]],
   model:"Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O\nEach chromium goes from +6 to +3.",
   tip:"Balance O with water, then H with H⁺, then charge with electrons."},
  {m:2, q:"Combine these half-equations into an overall equation.\nMnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O\nFe²⁺ → Fe³⁺ + e⁻", ms:[
    ["1", "Multiplies the iron half-equation by 5", /5fe/],
    ["1", "MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺", /mno4.*5fe\^?2\+.*mn\^?2\+.*5fe\^?3\+|mno4.*mn\^?2\+.*5fe\^?3\+/]],
   model:"Multiply the iron half-equation by 5 so the electrons match, then add:\nMnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺",
   tip:"The electrons must cancel completely: none should appear in the overall equation."}],

 "ch-thermodynamics":[
  {m:3, q:"Use the data to calculate the enthalpy of lattice formation of sodium chloride.", d:"Enthalpy changes / kJ mol⁻¹:\nΔfH NaCl −411    ΔatH Na +107    1st IE Na +496    ΔatH Cl +122    1st EA Cl −349", ms:[
    ["1", "Sum of the steps from the elements to the gaseous ions: 107 + 496 + 122 − 349 = +376", /376/],
    ["1", "Lattice formation = ΔfH − (sum of steps)", /-411-|411\+376|-411 ?- ?376/],
    ["1", "−787 kJ mol⁻¹", /-787/]],
   model:"Na(s) + ½Cl₂(g) → Na⁺(g) + Cl⁻(g): 107 + 496 + 122 + (−349) = +376 kJ mol⁻¹\nBy Hess's law: ΔfH = 376 + lattice formation, so lattice formation = −411 − 376 = −787 kJ mol⁻¹",
   tip:"Write the cycle as 'route 1 = route 2' before you put numbers in. It stops sign errors."},
  {m:3, q:"For CaCO₃(s) → CaO(s) + CO₂(g), ΔH = +178 kJ mol⁻¹ and ΔS = +161 J K⁻¹ mol⁻¹.\nCalculate the lowest temperature at which the reaction is feasible.", ms:[
    ["1", "Feasible when ΔG = ΔH − TΔS ≤ 0, so T = ΔH ÷ ΔS", /δh\/δs|dh\/ds|h\/s|δg ?= ?0|t ?= ?δh/],
    ["1", "Units matched: 178 000 J or 0.161 kJ", /178000|0\.161/],
    ["1", "1106 K (allow 1110 K)", /110[56]|1110/]],
   model:"The reaction becomes feasible when ΔG = ΔH − TΔS = 0, so T = ΔH ÷ ΔS.\nT = 178 000 ÷ 161 = 1106 K",
   tip:"ΔS is usually in J but ΔH in kJ. Convert one of them first."},
  {m:2, q:"The reaction between hydrogen and oxygen is feasible at room temperature, but a mixture of the gases does not react. Explain why.", ms:[
    ["1", "The activation energy is high", /activation energy|high ea/],
    ["1", "So the rate is extremely slow: ΔG says nothing about rate (kinetics)", /rate|slow|kinetic/]],
   model:"ΔG shows the reaction is thermodynamically feasible, but the activation energy is high, so at room temperature the rate is too slow to notice. Feasibility says nothing about how fast a reaction goes.",
   tip:"Feasible means 'can happen', not 'will happen quickly'."}],

 "ch-rate-equations":[
  {m:4, q:"For the reaction A + B → C, find the order with respect to each reactant, the rate constant and its units.", d:"Exp 1: [A] 0.10, [B] 0.10, rate 2.0 × 10⁻⁴\nExp 2: [A] 0.20, [B] 0.10, rate 8.0 × 10⁻⁴\nExp 3: [A] 0.10, [B] 0.20, rate 4.0 × 10⁻⁴\n(concentrations in mol dm⁻³, rates in mol dm⁻³ s⁻¹)", ms:[
    ["1", "Second order in A: doubling [A] multiplies the rate by 4", /second order (in|with respect to|wrt) a|a.{0,20}second order|\[a\]\^2/],
    ["1", "First order in B: doubling [B] doubles the rate", /first order (in|with respect to|wrt) b|b.{0,20}first order/],
    ["1", "k = 2.0 × 10⁻⁴ ÷ (0.10² × 0.10) = 0.20", /(=|k is|constant is) ?0?\.2(0|\b)/],
    ["1", "mol⁻² dm⁶ s⁻¹", /mol\^-2dm\^6s\^-1|dm\^6mol\^-2s\^-1/]],
   model:"Exp 1 → 2: [A] doubles and the rate × 4, so second order in A.\nExp 1 → 3: [B] doubles and the rate × 2, so first order in B.\nrate = k[A]²[B]\nk = 2.0 × 10⁻⁴ ÷ (0.10² × 0.10) = 0.20 mol⁻² dm⁶ s⁻¹",
   tip:"Units: rearrange for k and cancel mol dm⁻³ from the top and bottom."},
  {m:2, q:"Explain why the rate equation of a reaction cannot be written from its balanced equation.", ms:[
    ["1", "Orders can only be found by experiment", /experiment/],
    ["1", "The rate equation depends on the rate-determining (slowest) step, not the overall equation", /rate.determining|slowest/]],
   model:"Orders can only be found by experiment. The rate depends on the mechanism: only species involved in the rate-determining step (the slowest step) or before it appear in the rate equation, and the overall equation doesn't show the steps.",
   tip:"Link rate equation ↔ rate-determining step in both directions: examiners ask it both ways."}],

 "ch-equilibrium-constant-kp":[
  {m:4, q:"N₂O₄(g) ⇌ 2NO₂(g)\nAt equilibrium the total pressure is 200 kPa and the mole fraction of NO₂ is 0.40. Calculate Kp and give its units.", ms:[
    ["1", "p(NO₂) = 0.40 × 200 = 80 kPa and p(N₂O₄) = 0.60 × 200 = 120 kPa", /80/],
    ["1", "Kp = p(NO₂)² ÷ p(N₂O₄)", /no2\)?\^2\/p?\(?n2o4|p\(no2\)\^2/],
    ["1", "53.3", /53\.3/],
    ["1", "kPa", /53(\.\d+)? ?kpa|units?[^.]{0,20}kpa|kpa\^2\/kpa/]],
   model:"p(NO₂) = 0.40 × 200 = 80 kPa; p(N₂O₄) = 0.60 × 200 = 120 kPa\nKp = p(NO₂)² ÷ p(N₂O₄) = 80² ÷ 120 = 53.3 kPa",
   tip:"Mole fractions add up to 1, so the other gas's fraction is 1 − 0.40."}],

 "ch-electrode-potentials-and-cells":[
  {m:3, q:"A cell is made from a Zn²⁺/Zn electrode (E° = −0.76 V) and a Cu²⁺/Cu electrode (E° = +0.34 V).\nGive the conventional cell representation, the emf and the overall reaction.", ms:[
    ["1", "Zn | Zn²⁺ || Cu²⁺ | Cu", /zn\|zn\^?2\+\|\|cu\^?2\+\|cu/],
    ["1", "emf = 0.34 − (−0.76) = 1.10 V", /1\.1/],
    ["1", "Zn + Cu²⁺ → Zn²⁺ + Cu", /zn\+cu\^?2\+(→|->)zn\^?2\+\+cu/]],
   model:"Zn | Zn²⁺ || Cu²⁺ | Cu\nemf = E(right) − E(left) = 0.34 − (−0.76) = 1.10 V\nZn + Cu²⁺ → Zn²⁺ + Cu",
   tip:"The more negative electrode goes on the left: it's where oxidation happens."},
  {m:4, q:"A hydrogen–oxygen fuel cell works in alkaline conditions.\nWrite the half-equation at each electrode, and give one advantage and one disadvantage of these cells.", ms:[
    ["1", "Negative electrode: H₂ + 2OH⁻ → 2H₂O + 2e⁻", /h2\+2oh/],
    ["1", "Positive electrode: O₂ + 2H₂O + 4e⁻ → 4OH⁻", /o2\+2h2o\+4e/],
    ["1", "Advantage: only water is made (no CO₂ at the point of use), and they're efficient", /water|efficien|no co2/],
    ["1", "Disadvantage: hydrogen is flammable and hard to store, and is often made using fossil fuels", /flammable|stor|fossil|explos/]],
   model:"Negative electrode: H₂ + 2OH⁻ → 2H₂O + 2e⁻\nPositive electrode: O₂ + 2H₂O + 4e⁻ → 4OH⁻\nOverall: 2H₂ + O₂ → 2H₂O\nAdvantage: the only product is water, and they convert energy efficiently.\nDisadvantage: hydrogen is flammable and hard to store, and it is often made from fossil fuels, which releases CO₂.",
   tip:"In alkali the electrode equations use OH⁻, not H⁺."}],

 "ch-acids-and-bases":[
  {m:3, q:"Calculate the pH of 0.10 mol dm⁻³ ethanoic acid. Ka = 1.74 × 10⁻⁵ mol dm⁻³.", ms:[
    ["1", "Ka = [H⁺]² ÷ [HA]", /\[h\^?\+\]\^2|h\+\]\^?2/],
    ["1", "[H⁺] = √(1.74 × 10⁻⁶) = 1.32 × 10⁻³ mol dm⁻³", /1\.32/],
    ["1", "pH = 2.88", /2\.88/]],
   model:"Ka = [H⁺]² ÷ [HA], assuming [H⁺] = [A⁻] and very little acid dissociates.\n[H⁺] = √(1.74 × 10⁻⁵ × 0.10) = 1.32 × 10⁻³ mol dm⁻³\npH = −log(1.32 × 10⁻³) = 2.88",
   tip:"Give pH to 2 decimal places."},
  {m:3, q:"Explain how a mixture of ethanoic acid and sodium ethanoate acts as a buffer.", ms:[
    ["1", "There are large amounts of both CH₃COOH and CH₃COO⁻", /large|reservoir|both/],
    ["1", "Added H⁺ reacts with CH₃COO⁻ to form CH₃COOH", /h\^?\+ (reacts|combines)|ch3coo\^?-? ?\+ ?h|with (the )?ch3coo|ethanoate ions?/],
    ["1", "Added OH⁻ reacts with CH₃COOH (forming water), so [H⁺] stays almost the same", /oh\^?-|alkali|hydroxide/]],
   model:"The mixture contains large amounts of both CH₃COOH and CH₃COO⁻.\nIf acid is added, the H⁺ reacts with CH₃COO⁻ to form CH₃COOH.\nIf alkali is added, the OH⁻ reacts with CH₃COOH to form CH₃COO⁻ and water.\nThe ratio [CH₃COOH] : [CH₃COO⁻] hardly changes, so [H⁺] and the pH stay almost constant.",
   tip:"Write an equation for each case: acid added, then alkali added."},
  {m:3, q:"A buffer contains 0.10 mol of ethanoic acid and 0.050 mol of sodium ethanoate in 500 cm³. Calculate its pH. Ka = 1.74 × 10⁻⁵ mol dm⁻³.", ms:[
    ["1", "[H⁺] = Ka × [HA] ÷ [A⁻]", /ka\*?\[?ha|ka\[ha\]/],
    ["1", "[H⁺] = 1.74 × 10⁻⁵ × 2 = 3.48 × 10⁻⁵", /3\.48/],
    ["1", "pH = 4.46", /4\.46/]],
   model:"[H⁺] = Ka × [HA] ÷ [A⁻] = 1.74 × 10⁻⁵ × (0.10 ÷ 0.050) = 3.48 × 10⁻⁵ mol dm⁻³\npH = −log(3.48 × 10⁻⁵) = 4.46",
   tip:"Both are in the same volume, so you can use the mole ratio directly."}],

 "ch-periodicity":[
  {m:3, q:"Explain why the melting point increases from sodium to aluminium.", ms:[
    ["1", "All three have metallic bonding", /metallic/],
    ["1", "The charge on the ion increases (Na⁺, Mg²⁺, Al³⁺) and the ions get smaller", /charge|smaller/],
    ["1", "More delocalised electrons, so a stronger attraction between ions and electrons", /delocalised|delocalized|stronger attraction/]],
   model:"Na, Mg and Al are metallic. Across the period the ions have a greater charge (1+, 2+, 3+) and are smaller, and each atom gives more delocalised electrons. So the attraction between the positive ions and the delocalised electrons gets stronger, and more energy is needed to melt the metal.",
   tip:"Say what's attracting what: positive ions and delocalised electrons."},
  {m:2, q:"Explain why silicon has the highest melting point in Period 3.", ms:[
    ["1", "Macromolecular (giant covalent) structure", /macromolec|giant covalent/],
    ["1", "Many strong covalent bonds must be broken", /strong covalent|covalent bonds/]],
   model:"Silicon is macromolecular, so many strong covalent bonds must be broken to melt it.",
   tip:"'Strong bonds' without 'covalent' loses the mark."}],

 "ch-group-2-the-alkaline-earth-metals":[
  {m:3, q:"Describe a test for sulfate ions, and explain why the solution is acidified first.", ms:[
    ["1", "Add acidified barium chloride (or barium nitrate)", /barium/],
    ["1", "A white precipitate (of BaSO₄) shows sulfate", /white precipitate/],
    ["1", "The acid removes carbonate ions, which would also give a white precipitate", /carbonate/]],
   model:"Add dilute hydrochloric acid, then barium chloride solution. A white precipitate of barium sulfate shows sulfate ions: Ba²⁺ + SO₄²⁻ → BaSO₄.\nThe acid is added first to remove carbonate ions, which would also give a white precipitate (BaCO₃).",
   tip:"Use HCl with BaCl₂, not H₂SO₄: that would add sulfate ions itself."},
  {m:3, q:"Give the trends in solubility of the Group 2 hydroxides and sulfates, and one use of a Group 2 compound that depends on its solubility.", ms:[
    ["1", "Hydroxides get more soluble down the group", /hydroxides?.{0,40}more soluble/],
    ["1", "Sulfates get less soluble down the group", /sulfates?.{0,40}less soluble/],
    ["1", "e.g. BaSO₄ is insoluble so it's safe in barium meals for X-rays; Mg(OH)₂ (sparingly soluble) as an antacid", /barium meal|x.?ray|antacid|baso4/]],
   model:"Hydroxides get more soluble down the group. Sulfates get less soluble down the group.\nBarium sulfate is so insoluble that it isn't absorbed, so it's safe to swallow as a barium meal for X-rays, even though Ba²⁺ ions are toxic.",
   tip:"Hydroxides up, sulfates down: they go opposite ways."}],

 "ch-group-7-the-halogens":[
  {m:4, q:"Chlorine water is added to potassium bromide solution and to potassium iodide solution.\nDescribe what you'd see, give ionic equations and explain the pattern.", ms:[
    ["1", "Bromide: orange/yellow solution; Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂", /cl2\+2br|orange|yellow/],
    ["1", "Iodide: brown solution; Cl₂ + 2I⁻ → 2Cl⁻ + I₂", /cl2\+2i|brown/],
    ["1", "Chlorine is the strongest oxidising agent of the three", /oxidising|oxidizing|more reactive/],
    ["1", "Down the group atoms are bigger and more shielded, so they attract an extra electron less strongly", /shield|bigger|larger|further/]],
   model:"With bromide the solution turns orange: Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂\nWith iodide it turns brown: Cl₂ + 2I⁻ → 2Cl⁻ + I₂\nChlorine is a stronger oxidising agent than bromine or iodine, so it displaces them. Oxidising power falls down the group because the atoms are bigger and their outer shell is more shielded, so they gain an electron less easily.",
   tip:"Colours of aqueous halogens: Cl₂ pale green, Br₂ orange, I₂ brown."},
  {m:4, q:"Describe how silver nitrate solution and ammonia can be used to tell chloride, bromide and iodide ions apart. Explain why nitric acid is added first.", ms:[
    ["1", "Nitric acid removes carbonate (and hydroxide) ions, which would also give precipitates", /carbonate|hydroxide/],
    ["1", "Chloride: white precipitate, dissolves in dilute ammonia", /white/],
    ["1", "Bromide: cream precipitate, dissolves in concentrated ammonia", /cream/],
    ["1", "Iodide: yellow precipitate, insoluble in ammonia", /yellow/]],
   model:"Add dilute nitric acid, then silver nitrate. The acid removes carbonate and hydroxide ions, which would otherwise form precipitates too.\nChloride: white AgCl, which dissolves in dilute ammonia.\nBromide: cream AgBr, which dissolves only in concentrated ammonia.\nIodide: yellow AgI, which doesn't dissolve in ammonia.",
   tip:"The colours are hard to tell apart: the ammonia test is what clinches it."}],

 "ch-period-3-elements-and-their-oxides":[
  {m:4, q:"Write equations for the reactions of sodium oxide and sulfur dioxide with water, and give the approximate pH of each solution.", ms:[
    ["1", "Na₂O + H₂O → 2NaOH", /na2o\+h2o(→|->)2naoh/],
    ["1", "pH 13–14", /ph (of |about |around |≈ ?)?1[34]\b|ph ?13-14/],
    ["1", "SO₂ + H₂O → H₂SO₃", /so2\+h2o(→|->)h2so3/],
    ["1", "pH 2–3", /ph (of |about |around |≈ ?)?[23]\b|ph ?2-3/]],
   model:"Na₂O + H₂O → 2NaOH, giving a strongly alkaline solution, pH about 14.\nSO₂ + H₂O → H₂SO₃, giving an acidic solution, pH about 3.",
   tip:"Metal oxides on the left of the period are basic; non-metal oxides on the right are acidic."},
  {m:3, q:"Explain why magnesium oxide has a higher melting point than sodium oxide, and why phosphorus(V) oxide has a much lower one.", ms:[
    ["1", "MgO and Na₂O are giant ionic lattices", /ionic/],
    ["1", "Mg²⁺ has a bigger charge (and is smaller) than Na⁺, so it attracts O²⁻ more strongly", /charge|smaller/],
    ["1", "P₄O₁₀ is simple molecular: only weak forces between molecules are broken", /molecular|intermolecular|van der waals/]],
   model:"MgO and Na₂O are both giant ionic lattices. Mg²⁺ has a 2+ charge and is smaller than Na⁺, so the attraction between Mg²⁺ and O²⁻ ions is stronger.\nP₄O₁₀ is simple molecular, so melting only overcomes the weak forces between molecules (van der Waals and dipole–dipole).",
   tip:"Name the structure before you explain the melting point."}],

 "ch-transition-metals":[
  {m:3, q:"Explain why [Cu(H₂O)₆]²⁺ ions are coloured.", ms:[
    ["1", "The ligands split the d orbitals into two energy levels", /split|d orbital/],
    ["1", "An electron absorbs visible light and is promoted to the higher level (ΔE = hf)", /absorb|promot|hf/],
    ["1", "The colour seen is the light that is transmitted (the remaining frequencies)", /transmit|reflect|complementary|remaining/]],
   model:"The water ligands split the copper ion's d orbitals into two levels. An electron absorbs light of the frequency that matches the gap, ΔE = hf, and is promoted. The rest of the visible light is transmitted, and that is the colour we see (blue).",
   tip:"Use 'absorbs' and 'transmits'. Saying the ion 'gives off' colour loses marks."},
  {m:4, q:"25.0 cm³ of a solution of Fe²⁺ ions reacts with 22.40 cm³ of 0.0200 mol dm⁻³ acidified potassium manganate(VII).\nCalculate the concentration of Fe²⁺, and state the colour change at the end point.", ms:[
    ["1", "n(MnO₄⁻) = 0.0200 × 0.02240 = 4.48 × 10⁻⁴ mol", /4\.48/],
    ["1", "n(Fe²⁺) = 5 × 4.48 × 10⁻⁴ = 2.24 × 10⁻³ mol", /2\.24/],
    ["1", "[Fe²⁺] = 0.0896 mol dm⁻³", /0\.0896|0\.090/],
    ["1", "End point: the first permanent pale pink", /pink/]],
   model:"n(MnO₄⁻) = 0.0200 × 22.40 ÷ 1000 = 4.48 × 10⁻⁴ mol\nMnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺, so n(Fe²⁺) = 5 × 4.48 × 10⁻⁴ = 2.24 × 10⁻³ mol\n[Fe²⁺] = 2.24 × 10⁻³ ÷ 0.0250 = 0.0896 mol dm⁻³\nThe end point is the first permanent pale pink colour: excess MnO₄⁻.",
   tip:"Manganate(VII) is its own indicator: no indicator is added."},
  {m:3, q:"Explain why the reaction [Cu(H₂O)₆]²⁺ + EDTA⁴⁻ → [CuEDTA]²⁻ + 6H₂O is so favourable.", ms:[
    ["1", "The number of particles increases from 2 to 7", /2 ?(→|->|to) ?7|seven|7 particles/],
    ["1", "So entropy increases (ΔS is positive)", /entropy|δs/],
    ["1", "The enthalpy change is small (similar bonds broken and made), so ΔG is negative", /δg|negative|enthalpy/]],
   model:"Two particles on the left become seven on the right, so entropy increases. Similar Cu–O and Cu–N bonds are broken and made, so ΔH is close to zero. With ΔS positive, ΔG = ΔH − TΔS is negative. This is the chelate effect.",
   tip:"Count particles on both sides: that's the whole argument."}],

 "ch-reactions-of-ions-in-aqueous-solution":[
  {m:4, q:"Sodium hydroxide solution is added dropwise and then in excess to solutions of Cu²⁺ ions and of Al³⁺ ions.\nDescribe what you'd see in each case.", ms:[
    ["1", "Cu²⁺: blue precipitate", /blue precipitate/],
    ["1", "Cu²⁺: no change in excess", /no (further )?change|insoluble in excess|does not dissolve/],
    ["1", "Al³⁺: white precipitate", /white precipitate/],
    ["1", "Al³⁺: dissolves in excess to a colourless solution", /dissolves|colourless/]],
   model:"Cu²⁺: a blue precipitate of Cu(H₂O)₄(OH)₂ forms, with no further change in excess.\nAl³⁺: a white precipitate of Al(H₂O)₃(OH)₃ forms, which dissolves in excess NaOH to give a colourless solution of [Al(OH)₄]⁻ (it's amphoteric).",
   tip:"Learn the colours as a table: it's quick marks."},
  {m:3, q:"Explain why a solution of [Fe(H₂O)₆]³⁺ is more acidic than a solution of [Fe(H₂O)₆]²⁺.", ms:[
    ["1", "Fe³⁺ has a higher charge density (bigger charge, smaller ion)", /charge density|higher charge|smaller/],
    ["1", "It polarises the water ligands more, weakening their O–H bonds", /polaris|polariz|weaken/],
    ["1", "So H⁺ ions are released more easily", /releas|h\^?\+/]],
   model:"Fe³⁺ is smaller and more highly charged than Fe²⁺, so it has a higher charge density. It attracts electrons from the water ligands more strongly, which polarises and weakens their O–H bonds. H⁺ ions are released more easily, so the solution is more acidic.",
   tip:"Use 'charge density' and 'polarises'. Those are the marking words."}],

 "ch-introduction-to-organic-chemistry":[
  {m:3, q:"Explain why but-2-ene has E/Z isomers but but-1-ene does not.", ms:[
    ["1", "There is restricted rotation about the C=C bond", /restricted rotation|no rotation|can'?t rotate|cannot rotate/],
    ["1", "In but-2-ene each carbon of the C=C has two different groups (CH₃ and H)", /two different|different groups/],
    ["1", "In but-1-ene one carbon of the C=C carries two H atoms", /two h|two hydrogen|same group/]],
   model:"The C=C bond can't rotate. In but-2-ene each carbon of the double bond has two different groups attached (CH₃ and H), so there are two arrangements: E and Z. In but-1-ene one carbon of the double bond has two hydrogens, so swapping them gives the same molecule.",
   tip:"Both conditions are needed: no rotation, and two different groups on each carbon."}],

 "ch-alkanes":[
  {m:4, q:"Methane reacts with chlorine in UV light. Give the mechanism, naming each stage.", ms:[
    ["1", "Initiation: Cl₂ → 2Cl• (UV)", /cl2(→|->)2cl/],
    ["1", "Propagation: CH₄ + Cl• → •CH₃ + HCl", /ch4\+cl.{0,4}(→|->).{0,4}ch3.{0,4}\+hcl/],
    ["1", "Propagation: •CH₃ + Cl₂ → CH₃Cl + Cl•", /ch3.{0,2}\+cl2(→|->)ch3cl/],
    ["1", "Termination: e.g. •CH₃ + Cl• → CH₃Cl, or 2•CH₃ → C₂H₆", /termination/]],
   model:"Free-radical substitution.\nInitiation: Cl₂ → 2Cl• (UV light)\nPropagation: CH₄ + Cl• → •CH₃ + HCl, then •CH₃ + Cl₂ → CH₃Cl + Cl•\nTermination: •CH₃ + Cl• → CH₃Cl, or 2•CH₃ → C₂H₆, or 2Cl• → Cl₂",
   tip:"In propagation a radical is used and a radical is made: check each step does both."},
  {m:3, q:"Explain, with equations, how chlorine atoms from CFCs destroy ozone.", ms:[
    ["1", "Cl• + O₃ → ClO• + O₂", /cl.{0,2}\+o3/],
    ["1", "ClO• + O₃ → 2O₂ + Cl•", /clo.{0,2}\+o3/],
    ["1", "Cl• is regenerated, so it acts as a catalyst: one Cl destroys many ozone molecules", /regenerat|catalys|many/]],
   model:"UV light breaks the C–Cl bond in a CFC, releasing Cl•.\nCl• + O₃ → ClO• + O₂\nClO• + O₃ → 2O₂ + Cl•\nThe chlorine radical is regenerated, so it acts as a catalyst: one radical can destroy thousands of ozone molecules.",
   tip:"Add the two equations: overall 2O₃ → 3O₂, with Cl• cancelling."}],

 "ch-halogenoalkanes":[
  {m:4, q:"Bromoethane reacts with warm aqueous sodium hydroxide. Name the mechanism and describe it.", ms:[
    ["1", "Nucleophilic substitution", /nucleophilic substitution/],
    ["1", "The OH⁻ lone pair attacks the δ+ carbon", /lone pair|attacks|δ\+|delta/],
    ["1", "The C–Br bond breaks heterolytically and Br⁻ leaves", /heterolytic|br\^?-|bromide/],
    ["1", "Product: ethanol", /ethanol/]],
   model:"Nucleophilic substitution. The C–Br bond is polar, so the carbon is δ+. A lone pair on OH⁻ attacks this carbon, and the C–Br bond breaks heterolytically, with both electrons going to bromine. Ethanol and a bromide ion form.",
   tip:"In the mechanism, start the arrow at the lone pair and end it at the carbon."},
  {m:3, q:"2-bromo-2-methylpropane is heated with potassium hydroxide dissolved in ethanol. Name the type of reaction, give the role of the hydroxide ion and name the organic product.", ms:[
    ["1", "Elimination", /elimination/],
    ["1", "OH⁻ acts as a base, removing H⁺ from a carbon next to the C–Br", /base/],
    ["1", "2-methylpropene", /2-?methylpropene|methylpropene/]],
   model:"Elimination. The hydroxide ion acts as a base: it removes an H⁺ from a carbon next to the C–Br carbon, a C=C forms and Br⁻ leaves. The product is 2-methylpropene.",
   tip:"Same reagents, different conditions: water → substitution; ethanol, hot → elimination."},
  {m:2, q:"Explain why iodoalkanes are hydrolysed faster than chloroalkanes.", ms:[
    ["1", "The C–I bond is the weakest (lowest bond enthalpy)", /weak|bond enthalpy/],
    ["1", "Bond enthalpy matters more than polarity: C–Cl is more polar but hydrolyses slowest", /polar/]],
   model:"The C–I bond has the lowest bond enthalpy, so it breaks most easily. Bond strength matters more than polarity here: C–Cl is the most polar bond but reacts slowest.",
   tip:"A favourite trap: the answer is bond enthalpy, not polarity."}],

 "ch-alkenes":[
  {m:5, q:"Propene reacts with hydrogen bromide. Name the mechanism, describe it, and explain why 2-bromopropane is the main product.", ms:[
    ["1", "Electrophilic addition", /electrophilic addition/],
    ["1", "The C=C electrons attack the δ+ H of H–Br; H–Br breaks heterolytically", /δ\+|delta|heterolytic|attack/],
    ["1", "A carbocation forms", /carbocation/],
    ["1", "Br⁻ attacks the carbocation", /\bbr\^?-|bromide ion/],
    ["1", "The secondary carbocation is more stable than the primary, because more alkyl groups push electrons onto it", /secondary.{0,40}stable|more stable|alkyl groups/]],
   model:"Electrophilic addition. The electron-rich C=C attacks the δ+ hydrogen of H–Br, and the H–Br bond breaks heterolytically. A carbocation forms, and Br⁻ attacks it.\nIf H adds to the end carbon, a secondary carbocation forms; this is more stable than the primary one because two alkyl groups push electron density onto the positive carbon. So 2-bromopropane is the major product.",
   tip:"Major product → more stable carbocation → more alkyl groups. Keep that chain."},
  {m:2, q:"Describe a test to show that a compound contains a C=C bond.", ms:[
    ["1", "Shake with bromine water", /bromine water/],
    ["1", "Orange to colourless", /colourless|decolouri/]],
   model:"Shake with bromine water. It turns from orange to colourless if a C=C is present.",
   tip:"Say 'colourless', not 'clear': clear means see-through, which it was already."}],

 "ch-alcohols":[
  {m:4, q:"Describe how propan-1-ol can be oxidised to propanal, and how it can be oxidised to propanoic acid. Give the colour change.", ms:[
    ["1", "Acidified potassium dichromate(VI)", /dichromate|cr2o7/],
    ["1", "Propanal: distil it off as it forms, so it isn't oxidised further", /distil/],
    ["1", "Propanoic acid: heat under reflux with excess oxidising agent", /reflux/],
    ["1", "Orange to green", /orange.{0,20}green/]],
   model:"Warm with acidified potassium dichromate(VI). The colour changes from orange to green.\nFor propanal, use limited oxidising agent and distil the aldehyde off as soon as it forms, so it isn't oxidised further.\nFor propanoic acid, use excess oxidising agent and heat under reflux, so the aldehyde is oxidised all the way.",
   tip:"Distil for the aldehyde, reflux for the acid."},
  {m:4, q:"Compare making ethanol by fermentation with making it by the hydration of ethene.", ms:[
    ["1", "Fermentation: C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂, yeast, about 35 °C, no air", /yeast|c6h12o6/],
    ["1", "Fermentation: renewable sugar, but slow, batch process and impure product", /renewable|slow|batch|impure/],
    ["1", "Hydration: steam, H₃PO₄ catalyst, 300 °C, 6–7 MPa", /steam|h3po4|phosphoric/],
    ["1", "Hydration: fast, continuous, pure, but uses non-renewable crude oil", /continuous|fast|crude oil|non.?renewable|pure/]],
   model:"Fermentation: C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂, using yeast at about 35 °C with no air. It uses renewable sugar, but it's slow, a batch process, and the ethanol must be distilled from a dilute, impure mixture.\nHydration: C₂H₄ + H₂O → C₂H₅OH, with steam and a phosphoric acid catalyst at 300 °C and 6–7 MPa. It's fast, continuous and gives pure ethanol, but ethene comes from crude oil, which is non-renewable.",
   tip:"A comparison needs both sides of each point: rate, purity, raw material, process."},
  {m:2, q:"Explain why bioethanol is not completely carbon neutral.", ms:[
    ["1", "Growing and processing the crop uses energy from fossil fuels (machinery, fertiliser, transport, distillation)", /fossil|machinery|fertili|transport|distil/],
    ["1", "This releases CO₂ that isn't taken in by the plants", /co2|carbon dioxide/]],
   model:"The CO₂ from fermentation and burning is balanced by the CO₂ the plants absorbed, but farm machinery, fertiliser production, transport and distillation use fossil fuels. These release extra CO₂ that the crop didn't absorb.",
   tip:"Show the balance (absorbed vs released) and then what breaks it."}],

 "ch-organic-analysis":[
  {m:3, q:"Describe a chemical test to tell propanal from propanone.", ms:[
    ["1", "Warm with Tollens' reagent (or Fehling's solution)", /tollens|fehling/],
    ["1", "Propanal: silver mirror (or brick-red precipitate)", /silver mirror|brick.?red|red precipitate/],
    ["1", "Propanone: no change", /no change|no reaction|stays blue|nothing/]],
   model:"Warm each with Tollens' reagent. Propanal gives a silver mirror; propanone shows no change.\n(Or warm with Fehling's solution: propanal gives a brick-red precipitate; propanone stays blue.)",
   tip:"Aldehydes are oxidised; ketones aren't. Both tests rely on that."},
  {m:3, q:"A compound C₃H₆O₂ has a very broad infrared absorption from 2500 to 3000 cm⁻¹ and a sharp one at 1710 cm⁻¹.\nIdentify the bonds and the compound.", ms:[
    ["1", "Broad 2500–3000 cm⁻¹: O–H in a carboxylic acid", /o-h|(co)?oh/],
    ["1", "1710 cm⁻¹: C=O", /c=o/],
    ["1", "Propanoic acid", /propanoic acid/]],
   model:"The broad absorption at 2500–3000 cm⁻¹ is the O–H of a carboxylic acid, and the absorption at 1710 cm⁻¹ is C=O. The compound is propanoic acid, CH₃CH₂COOH.",
   tip:"Check the formula fits your answer: count the carbons."}],

 "ch-optical-isomerism":[
  {m:3, q:"Ethanal reacts with KCN followed by dilute acid. Explain why the product, 2-hydroxypropanenitrile, is not optically active.", ms:[
    ["1", "The C=O group is planar (trigonal planar)", /planar/],
    ["1", "CN⁻ attacks from either side with equal probability", /either side|both sides|above (and|or) below/],
    ["1", "A racemic mixture forms: equal amounts of the two enantiomers, whose effects on plane-polarised light cancel", /racemic|equal amounts|50/]],
   model:"The carbonyl group is planar, so the CN⁻ ion is equally likely to attack from above or below the plane. Equal amounts of the two enantiomers form: a racemic mixture. Their rotations of plane-polarised light cancel out, so the product is not optically active.",
   tip:"Three links: planar → either side equally → racemic."}],

 "ch-aldehydes-and-ketones":[
  {m:4, q:"Propanone is reduced by NaBH₄. Name the mechanism, describe it and name the product.", ms:[
    ["1", "Nucleophilic addition", /nucleophilic addition/],
    ["1", "The hydride ion (H⁻) attacks the δ+ carbon of C=O", /hydride|h\^?-/],
    ["1", "The C=O π bond breaks, giving O⁻, which takes H⁺ from water", /o\^?-.{0,40}(h\^?\+|water)|protonat/],
    ["1", "Propan-2-ol", /propan-?2-?ol/]],
   model:"Nucleophilic addition. The C=O bond is polar, so the carbon is δ+. A hydride ion (H⁻) from NaBH₄ attacks the carbon, and the π bond breaks, putting a negative charge on oxygen. The O⁻ takes an H⁺ from water. The product is propan-2-ol, a secondary alcohol.",
   tip:"Ketones reduce to secondary alcohols; aldehydes to primary."}],

 "ch-carboxylic-acids-and-derivatives":[
  {m:4, q:"Ethanoyl chloride reacts with methylamine. Name the mechanism, describe it and name the organic product.", ms:[
    ["1", "Nucleophilic addition–elimination", /addition.?elimination/],
    ["1", "The lone pair on N attacks the δ+ carbon of C=O", /lone pair|attacks/],
    ["1", "C=O reforms and Cl⁻ leaves; H⁺ is lost from N", /reform|cl\^?- (is )?(eliminated|leaves|lost)|chloride (ion )?(is )?(eliminated|leaves|lost)/],
    ["1", "N-methylethanamide", /n-?methylethanamide/]],
   model:"Nucleophilic addition–elimination. The lone pair on the nitrogen of methylamine attacks the δ+ carbonyl carbon, and the C=O π bond breaks. The C=O then reforms, and Cl⁻ is eliminated. An H⁺ is lost from the nitrogen. The product is N-methylethanamide, CH₃CONHCH₃, plus HCl, which reacts with more methylamine to form a salt.",
   tip:"Five arrows: the lone pair attacks, C=O breaks, C=O reforms, Cl⁻ leaves, N–H breaks."},
  {m:2, q:"Aspirin is made industrially using ethanoic anhydride rather than ethanoyl chloride. Give two reasons.", ms:[
    ["1", "Ethanoic anhydride is cheaper", /cheap/],
    ["1", "It's safer: less corrosive, reacts less violently, and doesn't produce corrosive HCl gas", /safe|corrosive|violent|hcl|controll/]],
   model:"Ethanoic anhydride is cheaper, and it's safer to use: it is less corrosive, reacts less vigorously, and doesn't release corrosive HCl gas.",
   tip:"'Cheaper and safer' are the two anchors. Then say why it's safer."}],

 "ch-aromatic-chemistry":[
  {m:4, q:"Use enthalpy data to explain why benzene is more stable than the hypothetical cyclohexa-1,3,5-triene.", d:"ΔH hydrogenation of cyclohexene = −120 kJ mol⁻¹    ΔH hydrogenation of benzene = −208 kJ mol⁻¹", ms:[
    ["1", "Expected for three C=C: 3 × −120 = −360 kJ mol⁻¹", /-360|360/],
    ["1", "Benzene is 152 kJ mol⁻¹ less exothermic, so more stable", /152/],
    ["1", "Its π electrons are delocalised around the ring", /delocalised|delocalized/],
    ["1", "All the C–C bonds are the same length (between single and double)", /same length|equal length/]],
   model:"Three separate C=C bonds would give 3 × −120 = −360 kJ mol⁻¹, but benzene gives only −208 kJ mol⁻¹. So benzene is 152 kJ mol⁻¹ more stable than expected. This is because its π electrons are delocalised around the ring. X-ray data also show that all the C–C bonds are the same length, between a single and a double bond.",
   tip:"Always quote the difference: 360 − 208 = 152."},
  {m:5, q:"Benzene is nitrated using a mixture of concentrated nitric and sulfuric acids.\nWrite an equation for the formation of the electrophile, and describe the mechanism.", ms:[
    ["1", "HNO₃ + 2H₂SO₄ → NO₂⁺ + H₃O⁺ + 2HSO₄⁻", /hno3\+2h2so4|no2\^?\+/],
    ["1", "Electrophilic substitution", /electrophilic substitution/],
    ["1", "Electrons from the delocalised ring attack NO₂⁺", /ring|delocalised|delocalized/],
    ["1", "An intermediate forms in which the delocalisation is partly broken (positive charge)", /intermediate|broken/],
    ["1", "The C–H bond breaks and H⁺ is lost, restoring the delocalised ring", /h\^?\+ (is )?lost|loses|restor/]],
   model:"HNO₃ + 2H₂SO₄ → NO₂⁺ + H₃O⁺ + 2HSO₄⁻\nElectrophilic substitution. Electrons from the delocalised ring attack the NO₂⁺ ion. An intermediate forms in which the delocalisation is partly broken and the ring carries a positive charge. The C–H bond then breaks, H⁺ is lost and the delocalised ring is restored. The temperature is kept below 55 °C to stop further nitration.",
   tip:"Substitution, not addition: adding would destroy the stable ring."}],

 "ch-amines":[
  {m:3, q:"Put ethylamine, ammonia and phenylamine in order of base strength, strongest first, and explain the order.", ms:[
    ["1", "Ethylamine > ammonia > phenylamine", /ethylamine ?(>|then|,? ?followed by)[^.]{0,30}ammonia|ammonia ?(>|then)[^.]{0,20}phenylamine|ethylamine,? ?ammonia,? ?phenylamine|phenylamine[^.]{0,20}(weakest|least basic)|ethylamine[^.]{0,20}(strongest|most basic)/],
    ["1", "The ethyl group pushes electrons onto N, so its lone pair is more available to accept H⁺", /push|inductive|donat/],
    ["1", "In phenylamine the N lone pair is delocalised into the ring, so it's less available", /delocalised|delocalized|ring/]],
   model:"Ethylamine > ammonia > phenylamine.\nThe ethyl group pushes electron density onto the nitrogen, making its lone pair more available to accept a proton.\nIn phenylamine the lone pair is partly delocalised into the benzene ring, so it's less available.",
   tip:"Strength as a base = how available the N lone pair is. Explain everything through that."},
  {m:2, q:"Explain why excess ammonia is used to make a primary amine from a halogenoalkane.", ms:[
    ["1", "The primary amine made is itself a nucleophile, so it can react with more halogenoalkane", /nucleophile|further|secondary|tertiary/],
    ["1", "Excess ammonia makes it more likely the halogenoalkane meets ammonia instead", /more likely|(more|lots of|plenty of)[^.]{0,20}ammonia|meets? ammonia|collid/]],
   model:"The primary amine has a lone pair, so it's a nucleophile too and can react with more halogenoalkane to give secondary and tertiary amines and a quaternary salt. With ammonia in excess, the halogenoalkane is more likely to react with ammonia.",
   tip:"Further substitution is the problem; excess is the fix."}],

 "ch-polymers":[
  {m:3, q:"Name the monomers used to make nylon-6,6 and the type of polymerisation, and say what small molecule is lost.", ms:[
    ["1", "Hexanedioic acid (or hexanedioyl dichloride)", /hexanedio/],
    ["1", "Hexane-1,6-diamine", /hexane-?1,?6-?diamine|diaminohexane/],
    ["1", "Condensation polymerisation, losing water (or HCl)", /condensation/]],
   model:"Hexanedioic acid and hexane-1,6-diamine join by condensation polymerisation, forming amide links and losing a water molecule each time. (With hexanedioyl dichloride, HCl is lost.)",
   tip:"Condensation = a small molecule lost at every link."},
  {m:3, q:"Explain why polyesters are biodegradable but poly(alkenes) are not.", ms:[
    ["1", "Polyesters contain polar ester links, with a δ+ carbon", /polar|δ\+|delta/],
    ["1", "These can be attacked by nucleophiles and hydrolysed", /nucleophile|hydrolys/],
    ["1", "Poly(alkenes) have only non-polar C–C and C–H bonds, which are unreactive", /non.?polar|unreactive|inert/]],
   model:"The ester links in a polyester are polar: the carbon is δ+, so nucleophiles (water, enzymes) can attack and hydrolyse them. Poly(alkenes) contain only strong, non-polar C–C and C–H bonds, so they're unreactive and don't break down.",
   tip:"Polarity is the key word on both sides of the comparison."}],

 "ch-amino-acids-proteins-and-dna":[
  {m:3, q:"Explain how cisplatin stops cancer cells from dividing, and why it must be given carefully.", ms:[
    ["1", "A nitrogen atom on guanine in DNA replaces a chloride ligand (bonding to Pt)", /guanine|nitrogen/],
    ["1", "This distorts the DNA and stops it replicating, so the cell can't divide", /replicat|distort|copied|copying/],
    ["1", "It also harms healthy cells (e.g. hair loss, kidney damage), so it's given in small doses", /healthy|side effect|hair|kidney|small dose/]],
   model:"Cisplatin's chloride ligands are replaced by nitrogen atoms on guanine bases in DNA, so the platinum binds to the DNA. This distorts the DNA and stops it replicating, so cancer cells can't divide.\nIt also affects healthy cells that divide quickly, causing side effects such as hair loss and kidney damage, so it's given in small, controlled doses.",
   tip:"Name the base (guanine) and the atom that bonds (nitrogen)."},
  {m:4, q:"Describe how thin-layer chromatography could identify the amino acids in a small protein.", ms:[
    ["1", "Hydrolyse the protein: heat with 6 mol dm⁻³ HCl", /hydrolys|hcl/],
    ["1", "Spot it on a TLC plate with known amino acids alongside, and let a solvent rise up the plate", /spot|solvent/],
    ["1", "Locate the spots with ninhydrin (or UV light)", /ninhydrin|uv/],
    ["1", "Compare Rf values with the known amino acids", /rf/]],
   model:"Hydrolyse the protein by heating it with 6 mol dm⁻³ hydrochloric acid for several hours. Spot the mixture on a TLC plate alongside known amino acids, and stand the plate in a solvent below the spots. When the solvent has nearly reached the top, dry the plate and spray it with ninhydrin to show the spots. Calculate Rf values and compare them with the known amino acids.",
   tip:"Amino acids are colourless, so say how you'd see them."}],

 "ch-organic-synthesis":[
  {m:4, q:"Give a two-step synthesis of ethylamine from ethene. Give the reagents and conditions for each step, and the intermediate.", ms:[
    ["1", "Step 1: HBr (room temperature)", /hbr/],
    ["1", "Intermediate: bromoethane", /bromoethane/],
    ["1", "Step 2: excess ammonia", /excess (ammonia|nh3)/],
    ["1", "dissolved in ethanol, heated in a sealed tube", /ethanol|sealed|pressure/]],
   model:"Step 1: ethene + HBr → bromoethane (electrophilic addition, room temperature).\nStep 2: bromoethane + excess ammonia, dissolved in ethanol and heated in a sealed tube → ethylamine (nucleophilic substitution).",
   tip:"Give the reagent, the conditions and the intermediate's name for every step."},
  {m:3, q:"Explain why chemists try to design syntheses with as few steps as possible and a high atom economy.", ms:[
    ["1", "Each step loses some product, so the overall yield falls with every step", /yield/],
    ["1", "Fewer steps means less energy, solvent and cost", /energy|cost|solvent|cheaper/],
    ["1", "A high atom economy means less waste and fewer raw materials used", /waste|raw material/]],
   model:"Every step loses some product, so the overall yield is the product of the yields of all the steps and falls quickly. Fewer steps also uses less energy and solvent and costs less. A high atom economy means more of the reactants end up in the product, so there's less waste and fewer raw materials are needed.",
   tip:"Overall yield = yield₁ × yield₂ × … Three steps at 80% leaves only 51%."}],

 "ch-nmr-spectroscopy":[
  {m:4, q:"Predict the ¹H NMR spectrum of ethyl ethanoate, CH₃COOCH₂CH₃: the number of peaks, their splitting and their relative areas.", ms:[
    ["1", "Three peaks", /three|3 peaks/],
    ["1", "CH₃ next to C=O: singlet, area 3", /singlet/],
    ["1", "CH₂: quartet, area 2", /quartet/],
    ["1", "CH₃ of the ethyl group: triplet, area 3", /triplet/]],
   model:"Three peaks, in the ratio 3 : 2 : 3.\nCH₃–C=O: a singlet, because the neighbouring carbon has no H.\nO–CH₂: a quartet, because it has 3 H on the neighbouring carbon.\nCH₂–CH₃: a triplet, because it has 2 H on the neighbouring carbon.",
   tip:"n + 1 rule: count the H on neighbouring carbons only."},
  {m:3, q:"Explain why TMS is used as the standard in NMR, and why the sample is dissolved in CDCl₃.", ms:[
    ["1", "All the H atoms in TMS are in the same environment, so it gives one sharp peak (set at δ = 0)", /one peak|single peak|same environment|δ ?= ?0|delta ?= ?0/],
    ["1", "It's inert and volatile, so it's easily removed", /inert|volatile|unreactive/],
    ["1", "CDCl₃ contains no ¹H atoms, so the solvent gives no peaks", /no (1h|h|hydrogen|proton)|no peak/]],
   model:"All twelve H atoms in TMS are in the same environment, so it gives one sharp peak, which is set at δ = 0. It's inert and volatile, so it doesn't react with the sample and is easy to remove.\nCDCl₃ contains deuterium instead of hydrogen, so it has no ¹H atoms and gives no peaks of its own.",
   tip:"TMS = one peak + inert + volatile."}],

 "ch-chromatography":[
  {m:3, q:"On a TLC plate a spot travels 3.6 cm while the solvent front travels 8.0 cm.\nCalculate the Rf value, and explain why different substances move different distances.", ms:[
    ["1", "Rf = 3.6 ÷ 8.0 = 0.45", /0\.45/],
    ["1", "Substances have different affinities for (adsorption to) the stationary phase", /stationary/],
    ["1", "and different solubilities in the mobile phase", /mobile|(in)?solub/]],
   model:"Rf = 3.6 ÷ 8.0 = 0.45\nEach substance is adsorbed onto the stationary phase and dissolves in the mobile phase to a different extent. A substance that is more soluble in the solvent and less strongly adsorbed moves further.",
   tip:"Measure both distances from the baseline where the spots started."}],

 "ch-required-practicals-12":[
  {m:5, q:"Describe how to make 250 cm³ of a standard solution of sodium carbonate.", ms:[
    ["1", "Weigh the solid in a weighing boat, then reweigh the boat after tipping it out (weigh by difference)", /(re)?weigh/],
    ["1", "Dissolve it in a beaker with some distilled water", /dissolve|beaker/],
    ["1", "Transfer to a 250 cm³ volumetric flask, rinsing the beaker and adding the rinsings", /volumetric flask/],
    ["1", "Make up to the mark with distilled water, bottom of the meniscus on the line", /mark|meniscus/],
    ["1", "Stopper and invert several times to mix", /invert|shake/]],
   model:"Weigh the sodium carbonate in a weighing boat, tip it into a beaker and reweigh the boat, so you know the exact mass used. Dissolve it in some distilled water. Pour the solution into a 250 cm³ volumetric flask through a funnel, rinsing the beaker and funnel into the flask. Add distilled water until the bottom of the meniscus sits on the mark. Stopper the flask and invert it several times to mix.",
   tip:"The rinsing step is the one most often missed."},
  {m:5, q:"Describe how to purify an impure organic solid by recrystallisation, and how to check its purity.", ms:[
    ["1", "Dissolve in the minimum volume of hot solvent", /minimum/],
    ["1", "Filter while hot to remove insoluble impurities", /filter.{0,10}hot|hot filtration/],
    ["1", "Cool so crystals form; soluble impurities stay in solution", /cool|crystals/],
    ["1", "Filter under reduced pressure, wash with a little cold solvent and dry", /reduced pressure|buchner|cold solvent/],
    ["1", "Melting point: sharp and matching the data book value", /melting point/]],
   model:"Dissolve the solid in the minimum volume of hot solvent, so the solution is saturated. Filter it hot to remove insoluble impurities. Let it cool: the product crystallises, while the soluble impurities stay in solution. Filter under reduced pressure, wash the crystals with a little cold solvent and leave them to dry.\nCheck purity by measuring the melting point: a pure solid melts sharply at the data book value.",
   tip:"'Minimum' and 'hot' both matter: too much solvent and nothing crystallises."}],

 /* OCR topics that don't match one AQA topic. js/data/lend-questions.js shares them with the other boards */
 "ch-acids-and-redox":[
  {m:4, q:"25.0 cm³ of sodium hydroxide solution is neutralised by 21.40 cm³ of 0.100 mol dm⁻³ sulfuric acid.\nH₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O\n(a) Calculate the concentration of the sodium hydroxide solution in mol dm⁻³.\n(b) Calculate its concentration in g dm⁻³.", d:"Ar: H = 1.0, O = 16.0, Na = 23.0", ms:[
    ["1", "(a) n(H₂SO₄) = 0.100 × 0.02140 = 2.14 × 10⁻³ mol", /2\.14\d*(\*10\^|e)-3|0\.00214/],
    ["1", "(a) n(NaOH) = 2 × 2.14 × 10⁻³ = 4.28 × 10⁻³ mol", /4\.28\d*(\*10\^|e)-3|0\.00428/],
    ["1", "(a) Concentration = 4.28 × 10⁻³ ÷ 0.0250 = 0.171 mol dm⁻³", /0\.171/],
    ["1", "(b) 0.1712 × 40.0 = 6.85 g dm⁻³", /6\.8[45]/]],
   model:"(a) n(H₂SO₄) = 0.100 × 0.02140 = 2.14 × 10⁻³ mol\nn(NaOH) = 2 × 2.14 × 10⁻³ = 4.28 × 10⁻³ mol\nConcentration = 4.28 × 10⁻³ ÷ 0.0250 = 0.1712 mol dm⁻³, which rounds to 0.171 mol dm⁻³\n(b) Mr of NaOH = 40.0, so the concentration is 0.1712 × 40.0 = 6.85 g dm⁻³",
   tip:"One mole of H₂SO₄ reacts with two moles of NaOH: look at the equation before you use the moles. Keep the unrounded number for part (b)."},
  {m:3, q:"MnO₂ + 4HCl → MnCl₂ + Cl₂ + 2H₂O\nUse oxidation numbers to show that this is a redox reaction, and identify the oxidising agent.", ms:[
    ["1", "Manganese goes from +4 to +2, so it is reduced", /\+4.{0,30}\+2\b|4 to \+?2/],
    ["1", "Chlorine goes from −1 (in HCl) to 0 (in Cl₂), so it is oxidised", /-1.{0,40}\b(0|zero)\b/],
    ["1", "MnO₂ is the oxidising agent", /mno2.{0,30}(oxidi[sz]ing|agent)|oxidi[sz]ing agent.{0,20}(mno2|manganese)/]],
   model:"Manganese goes from +4 in MnO₂ to +2 in MnCl₂, so it is reduced. Chlorine goes from −1 in HCl to 0 in Cl₂, so it is oxidised. Both happen together, so this is a redox reaction. MnO₂ is the oxidising agent.",
   tip:"The oxidising agent is the substance that is itself reduced. Name the whole substance (MnO₂), not only the element."},
  {m:3, q:"Hydrochloric acid is a strong acid. Ethanoic acid, CH₃COOH, is a weak acid.\n(a) Explain the difference between a strong acid and a weak acid.\n(b) Write an equation to show how ethanoic acid behaves in water.", ms:[
    ["1", "(a) A strong acid dissociates completely in water, releasing all its H⁺ ions", /(complete|full|total|all).{0,40}(dissoci|ioni[sz]|h\^\+)|(dissoci|ioni[sz]).{0,40}(complete|full|total)/],
    ["1", "(a) A weak acid only partly dissociates", /part|slight|incomplete|not fully/],
    ["1", "(b) CH₃COOH ⇌ CH₃COO⁻ + H⁺, with a reversible arrow", /ch3coo\^?-\+h(3o)?\^?\+/]],
   model:"(a) A strong acid dissociates completely in water, releasing all its H⁺ ions. A weak acid only partly dissociates, so few of its molecules release H⁺ ions.\n(b) CH₃COOH ⇌ CH₃COO⁻ + H⁺",
   tip:"Strong and weak are about how much the acid dissociates. They don't mean concentrated and dilute."}],
 "ch-electrons-and-bonding":[
  {m:4, q:"Explain why sodium chloride has a high melting point, and why it conducts electricity when molten but not when solid.", ms:[
    ["1", "It is a giant ionic lattice, with strong electrostatic attraction between oppositely charged ions", /electrostatic|oppositely|attract/],
    ["1", "A lot of energy is needed to overcome this attraction", /(lot|large|much|more|high).{0,20}energy/],
    ["1", "When solid, the ions are held in fixed positions and can't move", /fixed|can't move|cannot move|not free|unable to move|held in place/],
    ["1", "When molten, the ions are free to move and carry charge", /free to move|mobile|can move|carry (the )?(charge|current)/]],
   model:"Sodium chloride is a giant ionic lattice. There is strong electrostatic attraction between the oppositely charged ions, so a lot of energy is needed to overcome it. In the solid the ions are held in fixed positions, so they can't move. When it melts, the ions are free to move and can carry charge.",
   tip:"It's the ions that move in a molten ionic compound, not electrons. Electrons carry the charge in metals and graphite."},
  {m:3, q:"(a) Write the full electron configurations of a sulfide ion, S²⁻, and a calcium ion, Ca²⁺.\n(b) State how many orbitals there are in a 3p sub-shell, and the greatest number of electrons it can hold.", ms:[
    ["1", "(a) S²⁻: 1s² 2s² 2p⁶ 3s² 3p⁶", /1s\^?22s\^?22p\^?63s\^?23p\^?6/],
    ["1", "(a) Ca²⁺: 1s² 2s² 2p⁶ 3s² 3p⁶ (the same: the 4s electrons are lost)", /1s\^?22s\^?22p\^?63s\^?23p\^?6.*(1s\^?22s\^?22p\^?63s\^?23p\^?6|same)|both/],
    ["1", "(b) Three orbitals, holding up to six electrons", /(3|three) (3p )?orbitals.*(6|six)|(6|six).*(3|three) (3p )?orbitals/]],
   model:"(a) S²⁻: 1s² 2s² 2p⁶ 3s² 3p⁶\nCa²⁺: 1s² 2s² 2p⁶ 3s² 3p⁶\n(b) There are three orbitals in a 3p sub-shell. Each one holds two electrons, so it can hold six.",
   tip:"Work out the atom first, then add or take away electrons. Both ions have the same configuration as argon."},
  {m:3, q:"An ammonia molecule can react with an H⁺ ion to form an ammonium ion, NH₄⁺.\nDescribe the bond that forms, and state the shape and the bond angle of the ammonium ion.", ms:[
    ["1", "A dative covalent (coordinate) bond: both of the shared electrons come from nitrogen's lone pair", /dative|coordinate|lone pair|both.{0,40}electrons/],
    ["1", "The ion is tetrahedral", /tetrahedral/],
    ["1", "The bond angle is 109.5°", /109\.5/]],
   model:"A dative covalent bond forms: nitrogen uses its lone pair, so both of the shared electrons come from nitrogen. The ammonium ion has four bonding pairs and no lone pairs, so it is tetrahedral with a bond angle of 109.5°.",
   tip:"Once it has formed, a dative bond is the same as any other covalent bond, so all four N–H bonds are alike."}],
 "ch-basic-concepts-of-organic-chemistry":[
  {m:4, q:"Four alcohols have the molecular formula C₄H₁₀O.\nName all four of them.", ms:[
    ["1", "Butan-1-ol", /butan-?1-?ol|1-butanol/],
    ["1", "Butan-2-ol", /butan-?2-?ol|2-butanol/],
    ["1", "2-methylpropan-1-ol", /methylpropan-?1-?ol/],
    ["1", "2-methylpropan-2-ol", /methylpropan-?2-?ol/]],
   model:"Butan-1-ol, butan-2-ol, 2-methylpropan-1-ol and 2-methylpropan-2-ol",
   tip:"Go through it in order: the straight chain with the –OH in each different place, then the branched chain with the –OH in each different place."},
  {m:3, q:"(a) Explain the difference between homolytic fission and heterolytic fission of a covalent bond.\n(b) State what a curly arrow shows in a reaction mechanism.", ms:[
    ["1", "(a) Homolytic: each atom takes one electron from the shared pair, forming two radicals", /radical/],
    ["1", "(a) Heterolytic: one atom takes both of the electrons, forming a positive ion and a negative ion", /both|\bions?\b|(carbo)?cation|anion/],
    ["1", "(b) The movement of a pair of electrons", /pair/]],
   model:"(a) In homolytic fission each atom takes one electron from the shared pair, so two radicals form. In heterolytic fission one atom takes both electrons, so a positive ion and a negative ion form.\n(b) The movement of a pair of electrons",
   tip:"Curly arrows start at a bond or a lone pair, and the head points to where the pair of electrons goes."},
  {m:3, q:"A compound contains 62.1% carbon, 10.3% hydrogen and 27.6% oxygen by mass. Its relative molecular mass is 116.\nFind its empirical formula and its molecular formula.", d:"Ar: H = 1.0, C = 12.0, O = 16.0", ms:[
    ["1", "Divides each percentage by Ar: C 5.18, H 10.3, O 1.73", /5\.1[78]|1\.7[23]|62\.1\/12/],
    ["1", "Empirical formula C₃H₆O", /c3h6o\b/],
    ["1", "Molecular formula C₆H₁₂O₂ (116 ÷ 58 = 2)", /c6h12o2/]],
   model:"C: 62.1 ÷ 12.0 = 5.18\nH: 10.3 ÷ 1.0 = 10.3\nO: 27.6 ÷ 16.0 = 1.73\nDividing by the smallest (1.73) gives 3 : 6 : 1, so the empirical formula is C₃H₆O.\nMr of C₃H₆O = 58, and 116 ÷ 58 = 2, so the molecular formula is C₆H₁₂O₂.",
   tip:"Divide by the smallest number to get the ratio. Then check how many empirical formulae fit into the Mr."}],
 "ch-carboxylic-acids-and-esters":[
  {m:3, q:"Sodium carbonate is added to an aqueous solution of ethanoic acid.\nWrite an equation for the reaction and state what you would see.", ms:[
    ["1", "Products: sodium ethanoate, water and carbon dioxide", /ch3coona|ch3coo\^?-na|sodium ethanoate/],
    ["1", "Balanced: 2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂", /2ch3cooh.*2ch3coo/],
    ["1", "Fizzing (effervescence): bubbles of gas", /fizz|effervesc|bubbl/]],
   model:"2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂\nYou would see fizzing as carbon dioxide is given off.",
   tip:"This is a test for a carboxylic acid: alcohols and phenols don't fizz with carbonates."},
  {m:4, q:"Ethyl propanoate can be hydrolysed by heating it with dilute sulfuric acid, or with aqueous sodium hydroxide.\nCompare the two reactions, including their products.", ms:[
    ["1", "With acid: the products are propanoic acid and ethanol", /propanoic acid/],
    ["1", "With acid: the reaction is reversible, so it doesn't go to completion", /reversible|equilibrium|incomplete/],
    ["1", "With alkali: the products are sodium propanoate and ethanol", /sodium propanoate|propanoate ion|propanoate salt/],
    ["1", "With alkali: the reaction isn't reversible, so it goes to completion", /to completion|not reversible|isn't reversible|irreversible|complete/]],
   model:"With dilute sulfuric acid the products are propanoic acid and ethanol. This reaction is reversible, so it reaches an equilibrium and some ester is left.\nWith sodium hydroxide the products are sodium propanoate and ethanol. This reaction isn't reversible, so it goes to completion.",
   tip:"The alcohol is the same both ways. The other product is an acid in acid, and a salt in alkali."},
  {m:4, q:"Ethyl ethanoate can be made from ethanol and either ethanoic acid or ethanoic anhydride.\nGive the conditions for each reaction, and explain why the reaction with ethanoic anhydride gives a better yield.", ms:[
    ["1", "Ethanoic acid: heat (under reflux) with concentrated sulfuric acid", /conc|sulfuric|h2so4/],
    ["1", "Ethanoic anhydride: warm gently; no catalyst is needed", /warm|gentl|no catalyst|without a catalyst/],
    ["1", "The reaction with ethanoic acid is reversible, so it reaches an equilibrium", /reversible|equilibrium/],
    ["1", "The reaction with ethanoic anhydride isn't reversible, so it goes to completion", /to completion|not reversible|isn't reversible|irreversible/]],
   model:"With ethanoic acid, ethanol is heated under reflux with concentrated sulfuric acid as a catalyst. With ethanoic anhydride it only needs warming gently.\nThe reaction with ethanoic acid is reversible, so it reaches an equilibrium and some of the reactants are left. The reaction with ethanoic anhydride isn't reversible, so it goes to completion and gives a better yield.",
   tip:"The acid reaction makes water, which can push the equilibrium back. The anhydride reaction makes ethanoic acid instead."}]
};
