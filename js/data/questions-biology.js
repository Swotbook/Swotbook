/* Exam-style questions for A level Biology (AQA topics), written for this site in the style of the
   papers and their mark schemes (they are not copied from real papers). Each "1" is one marking point.
   The essay is marked by level: the points marked • are what a good essay is likely to draw on, and the
   level descriptors are this site's own summaries.
   The third item in a point spots it in a typed answer: patterns are checked against the answer in lower
   case, with and without spaces, subscripts typed as plain digits and Na⁺ as na^+.
   Keys are topic ids. Only ever ADD questions to the end of a list: saved marks follow each position. */
const L25 = [
 ["Level 5", 21, 25, "Five or more topics from different areas of the course, all clearly relevant and accurately explained in A level detail, with no significant errors."],
 ["Level 4", 16, 20, "Four or more relevant topics from different areas, mostly at A level detail, with only minor errors."],
 ["Level 3", 11, 15, "Three or more relevant topics, explained in some detail, with a few errors or some irrelevant material."],
 ["Level 2", 6, 10, "Two or more relevant topics, mostly described rather than explained, with several errors."],
 ["Level 1", 1, 5, "One or more relevant points, superficial or with many errors."]];

export default {
 "bi-biological-molecules":[
  {m:3, q:"Describe how a peptide bond forms between two amino acids.", ms:[
    ["1", "A condensation reaction", /condensation/],
    ["1", "Between the amine (NH₂) group of one amino acid and the carboxyl (COOH) group of the other", /amine|nh2|carboxyl|cooh/],
    ["1", "A molecule of water is released", /water/]],
   model:"A condensation reaction joins the carboxyl group (COOH) of one amino acid to the amine group (NH₂) of another, forming a peptide bond and releasing a molecule of water.",
   tip:"Condensation makes a bond and releases water; hydrolysis uses water to break one."},
  {m:4, q:"Explain how the structure of glycogen makes it suited to its function as an energy store in animals.", ms:[
    ["1", "Insoluble, so it doesn't affect the water potential of the cell (no osmotic effect)", /insoluble|water potential|osmo/],
    ["1", "Coiled and compact, so a lot can be stored in a small space", /compact|coil/],
    ["1", "Highly branched, so there are many ends for enzymes to hydrolyse at once, releasing glucose quickly", /branch/],
    ["1", "Large molecule, so it can't leave the cell", /large|can'?t leave|cannot (leave|cross)/]],
   model:"Glycogen is insoluble, so it doesn't lower the water potential of the cell or cause water to move in by osmosis. It is compact, so a lot of glucose is stored in a small space. It is highly branched, giving many ends where enzymes can hydrolyse glycosidic bonds at the same time, so glucose is released rapidly for respiration. It is a large molecule, so it can't diffuse out of the cell.",
   tip:"Pair each feature with 'so…': structure → function is what earns the mark."},
  {m:5, q:"Explain how a competitive inhibitor and a non-competitive inhibitor reduce the rate of an enzyme-controlled reaction, and why increasing the substrate concentration affects only one of them.", ms:[
    ["1", "A competitive inhibitor has a similar shape to the substrate and binds to the active site", /similar shape|active site/],
    ["1", "So fewer enzyme–substrate complexes form", /enzyme.?substrate complex|e-s complex|es complex/],
    ["1", "More substrate out-competes a competitive inhibitor, reducing its effect", /out.?compet|more (likely|substrate)/],
    ["1", "A non-competitive inhibitor binds at another site (allosteric site), changing the shape of the active site", /allosteric|another site|other site|elsewhere/],
    ["1", "So substrate can no longer fit; adding more substrate doesn't help", /no longer|can'?t (bind|fit)|cannot (bind|fit)|doesn'?t help|no effect/]],
   model:"A competitive inhibitor has a shape similar to the substrate, so it binds to the active site and blocks it. Fewer enzyme–substrate complexes form. Adding more substrate makes collisions between substrate and enzyme more likely than with the inhibitor, so it out-competes the inhibitor.\nA non-competitive inhibitor binds to the enzyme at a site other than the active site (an allosteric site). This changes the tertiary structure and the shape of the active site, so the substrate can no longer bind. Adding more substrate doesn't help, because the active site itself has changed.",
   tip:"Draw the rate–substrate graph for each: the competitive curve eventually reaches the same maximum."},
  {m:3, q:"Describe how you would test a solution for a non-reducing sugar.", ms:[
    ["1", "First show there's no reducing sugar: Benedict's test stays blue", /benedict/],
    ["1", "Boil a fresh sample with dilute hydrochloric acid, then neutralise with sodium hydrogencarbonate", /acid|hcl|hydrolys/],
    ["1", "Heat with Benedict's again: an orange/brick-red precipitate shows a non-reducing sugar", /brick.?red|orange|red precipitate/]],
   model:"First heat a sample with Benedict's reagent: it stays blue, so there's no reducing sugar. Boil a fresh sample with dilute hydrochloric acid to hydrolyse any non-reducing sugar, then neutralise it with sodium hydrogencarbonate. Heat with Benedict's reagent again: an orange or brick-red precipitate shows a non-reducing sugar was present.",
   tip:"Don't skip the neutralising step: Benedict's doesn't work in acid."}],

 "bi-cell-structure":[
  {m:2, q:"In a photomicrograph a mitochondrion is 25 mm long. Its real length is 10 µm.\nCalculate the magnification.", ms:[
    ["1", "Converts to the same units: 25 mm = 25 000 µm", /25000|25 000/],
    ["1", "× 2500", /2500|2 500/]],
   model:"Magnification = image size ÷ actual size = 25 000 µm ÷ 10 µm = × 2500",
   tip:"1 mm = 1000 µm. Get both sizes in the same unit before you divide."},
  {m:4, q:"Explain why a transmission electron microscope (TEM) gives a higher resolution than a light microscope, and give two limitations of the TEM.", ms:[
    ["1", "Electrons have a much shorter wavelength than light", /shorter wavelength|wavelength/],
    ["1", "So points closer together can be distinguished (higher resolution)", /close(r)? together|distinguish|(seen|see|viewed|told) (as )?(separate|apart)/],
    ["1", "The specimen must be in a vacuum, so living cells can't be viewed", /vacuum|living|alive|dead/],
    ["1", "Preparation is complex and can create artefacts; the specimen must be very thin; the image is black and white", /artefact|artifact|\bthin\b|black and white|complex/]],
   model:"Electrons have a much shorter wavelength than light, so two points that are closer together can still be seen as separate: the resolution is higher.\nLimitations: the specimen must be in a vacuum, so living cells can't be viewed. Specimens must be very thin, and the complex preparation can create artefacts that weren't in the living cell. The image is black and white.",
   tip:"Resolution, not magnification, is what limits a light microscope."},
  {m:4, q:"Describe what happens to the chromosomes in each stage of mitosis.", ms:[
    ["1", "Prophase: chromosomes condense and become visible; the nuclear envelope breaks down", /prophase/],
    ["1", "Metaphase: chromosomes line up at the equator, attached to spindle fibres by their centromeres", /metaphase/],
    ["1", "Anaphase: centromeres divide and sister chromatids are pulled to opposite poles", /anaphase/],
    ["1", "Telophase: chromosomes uncoil and nuclear envelopes reform", /telophase/]],
   model:"Prophase: the chromosomes condense and become visible, and the nuclear envelope breaks down.\nMetaphase: the chromosomes line up along the equator of the cell, attached to spindle fibres by their centromeres.\nAnaphase: the centromeres divide and the spindle fibres pull the sister chromatids to opposite poles.\nTelophase: the chromatids reach the poles and uncoil, and a nuclear envelope forms around each set.",
   tip:"PMAT. Say what the chromosomes are doing at each stage, not just the stage name."},
  {m:3, q:"Before cell fractionation, tissue is placed in a cold, isotonic, buffered solution. Explain why each of these conditions is needed.", ms:[
    ["1", "Cold: slows enzyme activity, so enzymes don't break down the organelles", /cold.{0,60}enzyme|enzyme.{0,60}cold|slows/],
    ["1", "Isotonic: same water potential, so organelles don't burst or shrink by osmosis", /isotonic.{0,60}(water potential|osmosis|burst)|same water potential/],
    ["1", "Buffered: keeps the pH constant, so proteins and enzymes aren't denatured", /buffer.{0,60}ph|ph.{0,40}(constant|change)/]],
   model:"Cold: to reduce the activity of enzymes that would otherwise break down the organelles.\nIsotonic: so the solution has the same water potential as the organelles, and they don't gain or lose water by osmosis and burst or shrivel.\nBuffered: to keep the pH constant, so proteins (including enzymes) in the organelles aren't denatured.",
   tip:"One condition, one reason. Three marks, three pairs."}],

 "bi-transport-across-cell-membranes":[
  {m:4, q:"Explain how glucose is absorbed from the lumen of the ileum into the blood.", ms:[
    ["1", "Sodium ions are actively transported out of the epithelial cell into the blood (sodium–potassium pump, using ATP)", /actively transport|pump|atp/],
    ["1", "This keeps the Na⁺ concentration inside the cell low, creating a diffusion gradient", /gradient|low/],
    ["1", "Na⁺ diffuses in from the lumen through a co-transporter protein, carrying glucose with it", /co.?transport/],
    ["1", "Glucose then moves into the blood by facilitated diffusion", /facilitated diffusion/]],
   model:"Sodium ions are actively transported out of the epithelial cell into the blood by a sodium–potassium pump, which uses ATP. This keeps the sodium ion concentration in the cell lower than in the lumen. Sodium ions then diffuse into the cell down this gradient through a co-transporter protein, which carries a glucose molecule in with them, against its concentration gradient. Glucose then moves out of the cell into the blood by facilitated diffusion.",
   tip:"The ATP is used to pump sodium, not to move glucose directly. Say so."},
  {m:3, q:"A plant cell is placed in a concentrated sucrose solution. Explain what happens to it.", ms:[
    ["1", "The solution has a lower (more negative) water potential than the cell", /lower water potential|more negative/],
    ["1", "Water leaves the cell by osmosis through the partially permeable membrane", /osmosis/],
    ["1", "The cytoplasm shrinks and the membrane pulls away from the cell wall (plasmolysis)", /plasmolys|pulls away|shrink/]],
   model:"The sucrose solution has a lower (more negative) water potential than the cell. Water moves out of the cell by osmosis, across the partially permeable plasma membrane, down the water potential gradient. The cytoplasm and vacuole shrink and the membrane pulls away from the cell wall: the cell is plasmolysed.",
   tip:"Always 'water potential', never 'water concentration'."},
  {m:2, q:"Give one similarity and one difference between active transport and facilitated diffusion.", ms:[
    ["1", "Similarity: both use carrier proteins (and are specific)", /carrier protein|both/],
    ["1", "Difference: active transport uses ATP and moves substances against a concentration gradient", /atp|against/]],
   model:"Both use carrier proteins in the membrane. Active transport uses ATP from respiration and can move substances against their concentration gradient; facilitated diffusion is passive and only moves substances down their gradient.",
   tip:"For a 'similarity and difference' question, use both words in your answer."}],

 "bi-cell-recognition-and-the-immune-system":[
  {m:5, q:"Describe the role of B lymphocytes in the humoral immune response.", ms:[
    ["1", "An antigen binds to the complementary receptor (antibody) on a specific B cell", /complementary|specific b/],
    ["1", "Helped by cytokines from T helper cells, the B cell is activated (clonal selection)", /t helper|cytokine|clonal selection/],
    ["1", "It divides by mitosis to form a clone (clonal expansion)", /mitosis|clon/],
    ["1", "Plasma cells secrete large amounts of antibody", /plasma cell/],
    ["1", "Memory cells remain, giving a faster, stronger secondary response", /memory/]],
   model:"A specific B cell has a receptor complementary to the antigen. When the antigen binds, and with cytokines from T helper cells, the B cell is activated: clonal selection. It divides rapidly by mitosis to form a clone. Some cells become plasma cells, which secrete large amounts of antibody specific to the antigen. Others become memory cells, which stay in the blood and give a faster, stronger secondary response if the same antigen appears again.",
   tip:"Use the full sequence: selection → expansion → plasma cells → memory cells."},
  {m:4, q:"Explain how infection with HIV leads to the symptoms of AIDS.", ms:[
    ["1", "HIV's attachment protein binds to a receptor (CD4) on T helper cells", /attachment protein|receptor|cd4/],
    ["1", "Reverse transcriptase makes DNA from the viral RNA, which is inserted into the host's DNA", /reverse transcriptase/],
    ["1", "T helper cells are destroyed, so their number falls", /destroy|fall|fewer|decreas/],
    ["1", "B cells and cytotoxic T cells can't be activated, so the body can't fight opportunistic infections", /opportunistic|can'?t (be )?activat|cannot (be )?activat|immune system/]],
   model:"HIV's attachment protein binds to a receptor on T helper cells. The virus fuses with the cell membrane, so its RNA and reverse transcriptase get inside. Reverse transcriptase uses the RNA to make DNA, which is inserted into the cell's DNA. New viruses are made and the T helper cells are destroyed. With few T helper cells, B cells and cytotoxic T cells aren't activated, so the immune system can't respond to other pathogens. People with AIDS die of opportunistic infections, not of HIV itself.",
   tip:"HIV doesn't kill directly: the mark is in 'opportunistic infections'."},
  {m:3, q:"Explain how vaccination protects an individual, and how it can protect people who are not vaccinated.", ms:[
    ["1", "A vaccine contains antigens (e.g. a dead or weakened pathogen), triggering a primary response", /antigen|dead|weakened|attenuated/],
    ["1", "Memory cells are made, so a later infection triggers a rapid secondary response before symptoms develop", /memory/],
    ["1", "Herd immunity: if enough people are immune, the pathogen can't spread to unvaccinated people", /herd/]],
   model:"A vaccine contains antigens, for example from a dead or weakened pathogen. It triggers a primary immune response, which makes memory cells. If the real pathogen infects the person later, the memory cells produce a rapid, large secondary response, destroying it before symptoms develop.\nIf a large proportion of a population is vaccinated, the pathogen can't spread easily, so unvaccinated people are unlikely to meet it: herd immunity.",
   tip:"Vaccines don't contain antibodies. That's passive immunity."},
  {m:2, q:"Explain why antibiotics can't be used to treat viral infections.", ms:[
    ["1", "Antibiotics target bacterial structures or processes, e.g. the murein cell wall or 70S ribosomes", /cell wall|murein|ribosome/],
    ["1", "Viruses have none of these: they replicate inside host cells using the host's machinery", /inside (host )?cells|host/]],
   model:"Antibiotics work by damaging structures or processes that bacteria have, such as the murein cell wall or 70S ribosomes. Viruses have no cell wall and no ribosomes of their own: they replicate inside host cells using the host's machinery, so antibiotics have nothing to act on.",
   tip:"Name the target the antibiotic acts on."}],

 "bi-gas-exchange":[
  {m:4, q:"Describe how air is drawn into the lungs during inspiration.", ms:[
    ["1", "The external intercostal muscles contract, moving the ribcage up and out", /external intercostal/],
    ["1", "The diaphragm contracts and flattens", /diaphragm/],
    ["1", "The volume of the thorax increases", /volume/],
    ["1", "So the pressure in the lungs falls below atmospheric pressure and air moves in", /pressure/]],
   model:"The external intercostal muscles contract, pulling the ribcage up and out, and the diaphragm contracts and flattens. Both increase the volume of the thorax, so the pressure inside the lungs falls below atmospheric pressure. Air moves into the lungs down the pressure gradient.",
   tip:"Volume up → pressure down → air in. Keep the order."},
  {m:3, q:"Explain how the countercurrent flow in fish gills increases the amount of oxygen absorbed.", ms:[
    ["1", "Blood and water flow in opposite directions across the lamellae", /opposite/],
    ["1", "The water always has a higher oxygen concentration than the blood it's next to", /higher (oxygen )?concentration|always higher/],
    ["1", "So a diffusion gradient is kept along the whole length of the lamella", /gradient.{0,40}(whole|entire|full|along)|whole length|entire length/]],
   model:"Blood flows through the lamellae in the opposite direction to the water flowing over them. At every point, the water has a higher oxygen concentration than the blood it meets, so a diffusion gradient is maintained along the whole length of the lamella, and most of the oxygen in the water diffuses into the blood.",
   tip:"Compare with parallel flow: there the gradient disappears halfway."},
  {m:3, q:"Describe three ways in which insects limit water loss while still exchanging gases.", ms:[
    ["1", "A waterproof, waxy cuticle", /wax|cuticle/],
    ["1", "Spiracles can close", /spiracle/],
    ["1", "Hairs around the spiracles trap moist air (or a small surface area to volume ratio)", /hair|surface area/]],
   model:"Insects have a waterproof waxy cuticle over the body. They can close their spiracles when they aren't exchanging gases. Hairs around the spiracles trap a layer of moist air, which reduces the water potential gradient. A small surface area to volume ratio also limits the area water can be lost from.",
   tip:"There's a trade-off: anything that lets oxygen in also lets water out."}],

 "bi-digestion-and-absorption":[
  {m:3, q:"Describe how starch is digested to glucose in the human gut.", ms:[
    ["1", "Amylase (from the salivary glands and pancreas) hydrolyses starch to maltose", /amylase/],
    ["1", "by hydrolysing glycosidic bonds", /glycosidic/],
    ["1", "Membrane-bound maltase on the ileum epithelium hydrolyses maltose to glucose", /maltase/]],
   model:"Amylase, made by the salivary glands and the pancreas, hydrolyses the glycosidic bonds in starch to produce maltose. Maltase, an enzyme bound to the membranes of the epithelial cells lining the ileum, hydrolyses maltose into glucose.",
   tip:"Say 'hydrolyses' and name the bond: that's often a mark on its own."},
  {m:5, q:"Explain how lipids are digested and absorbed.", ms:[
    ["1", "Bile salts emulsify lipids into small droplets, increasing their surface area for lipase", /emulsif/],
    ["1", "Lipase hydrolyses triglycerides into monoglycerides and fatty acids", /lipase|monoglyceride/],
    ["1", "Micelles carry these to the epithelial cells, where they diffuse in (they're lipid-soluble)", /micelle/],
    ["1", "They're re-formed into triglycerides in the endoplasmic reticulum and Golgi", /re-?form|endoplasmic|golgi/],
    ["1", "Packaged with proteins into chylomicrons, which leave by exocytosis into the lacteals", /chylomicron|lacteal|exocytosis/]],
   model:"Bile salts emulsify lipids into small droplets, which increases the surface area for lipase to act on. Lipase hydrolyses the ester bonds in triglycerides, producing monoglycerides and fatty acids. These join bile salts in micelles, which carry them to the epithelial cells of the ileum. Being lipid-soluble, they diffuse across the membrane. Inside, the endoplasmic reticulum re-forms them into triglycerides, and the Golgi packages these with proteins into chylomicrons. Chylomicrons leave by exocytosis into the lacteals, the lymph vessels in the villi.",
   tip:"Emulsification is physical, not chemical: bile doesn't break bonds."}],

 "bi-mass-transport":[
  {m:4, q:"Describe how pressure changes in the heart open and close the valves during one cardiac cycle.", ms:[
    ["1", "Atrial systole: atria contract and pressure in the atria exceeds the ventricles, so the atrioventricular valves are open and blood enters the ventricles", /atri(al|a).{0,60}(contract|systole)/],
    ["1", "Ventricular systole: ventricles contract; ventricular pressure exceeds atrial pressure, so the atrioventricular valves close", /atrioventricular valves? (close|shut)|av valves? (close|shut)/],
    ["1", "When ventricular pressure exceeds the pressure in the arteries, the semilunar valves open and blood leaves", /semilunar valves? open/],
    ["1", "Diastole: the ventricles relax; arterial pressure is higher, so the semilunar valves close", /semilunar valves? (close|shut)/]],
   model:"Atrial systole: the atria contract. Pressure in the atria is higher than in the ventricles, so the atrioventricular valves are open and blood flows into the ventricles.\nVentricular systole: the ventricles contract. When ventricular pressure exceeds atrial pressure, the atrioventricular valves close. When it exceeds the pressure in the aorta and pulmonary artery, the semilunar valves open and blood is pumped out.\nDiastole: the heart muscle relaxes. Pressure in the arteries is now higher than in the ventricles, so the semilunar valves close, and blood refills the atria.",
   tip:"Valves only move because of a pressure difference. Say which side is higher every time."},
  {m:2, q:"One cardiac cycle takes 0.80 s, and the stroke volume is 75 cm³. Calculate the cardiac output in dm³ min⁻¹.", ms:[
    ["1", "Heart rate = 60 ÷ 0.80 = 75 beats per minute", /75 (beats|bpm)|60\/0\.8/],
    ["1", "Cardiac output = 75 × 75 = 5625 cm³ min⁻¹ = 5.6 dm³ min⁻¹", /5\.6|5625/]],
   model:"Heart rate = 60 ÷ 0.80 = 75 beats min⁻¹\nCardiac output = stroke volume × heart rate = 75 × 75 = 5625 cm³ min⁻¹ = 5.6 dm³ min⁻¹",
   tip:"1 dm³ = 1000 cm³."},
  {m:4, q:"Explain how tissue fluid is formed and how most of it returns to the blood.", ms:[
    ["1", "At the arterial end, hydrostatic pressure in the capillary is high", /hydrostatic pressure/],
    ["1", "This forces water and small molecules out; large proteins stay in the blood", /forc|protein/],
    ["1", "Proteins in the blood give it a lower water potential", /water potential/],
    ["1", "At the venous end, hydrostatic pressure is lower, so water returns by osmosis; the rest drains into the lymph", /osmosis|lymph/]],
   model:"At the arterial end of a capillary the hydrostatic pressure is high, so water and small molecules such as glucose and ions are forced out into the spaces between cells, forming tissue fluid. Large plasma proteins stay in the blood. By the venous end the hydrostatic pressure has fallen, and the proteins give the blood a lower water potential than the tissue fluid, so water moves back into the capillary by osmosis. Excess tissue fluid drains into the lymph system.",
   tip:"Two forces: hydrostatic pressure out, water potential in. Show how the balance shifts."},
  {m:4, q:"Explain how an increase in carbon dioxide concentration in respiring tissues helps oxygen be delivered to them.", ms:[
    ["1", "Carbon dioxide lowers the pH of the blood", /\bph\b|acidic/],
    ["1", "This changes the shape (tertiary structure) of haemoglobin", /shape|tertiary/],
    ["1", "Haemoglobin's affinity for oxygen falls", /affinity/],
    ["1", "So more oxygen is unloaded: the dissociation curve shifts right", /unload|shifts? (to the )?right|right/]],
   model:"Respiring tissues release carbon dioxide, which lowers the pH of the blood. This changes the tertiary structure of haemoglobin, lowering its affinity for oxygen. So at the same partial pressure of oxygen, more oxygen is unloaded to the tissues: the oxygen dissociation curve shifts to the right (the Bohr effect).",
   tip:"Use 'affinity' and 'unload'. Examiners look for both."},
  {m:4, q:"Explain how water moves up the xylem, according to the cohesion–tension theory.", ms:[
    ["1", "Water evaporates from the leaves (transpiration)", /evaporat|transpir/],
    ["1", "This pulls water up the xylem, creating tension", /pull|(under|creat\w*|produc\w*|causes?|in) (a )?tension|negative pressure/],
    ["1", "Water molecules stick together by hydrogen bonds (cohesion)", /hydrogen bond|stick together|cohesive|held together|attract(ed)? (to )?each other|cohesion (between|of|means|because|due|holds|keeps|is)|(because of|due to) cohesion/],
    ["1", "forming a continuous column of water", /continuous|column/]],
   model:"Water evaporates from the mesophyll cells and diffuses out through the stomata (transpiration). This lowers the water potential of the leaf cells, so water moves into them from the xylem, pulling water up the xylem under tension. Water molecules are held together by hydrogen bonds (cohesion), so a continuous column of water is pulled up from the roots. Adhesion to the xylem walls also helps.",
   tip:"Water is pulled from the top, not pushed from the bottom."},
  {m:5, q:"Explain how sucrose moves through the phloem from a source to a sink, according to the mass flow hypothesis.", ms:[
    ["1", "At the source, sucrose is actively loaded into the sieve tubes (via companion cells)", /actively|active transport|companion/],
    ["1", "This lowers the water potential in the sieve tube", /water potential/],
    ["1", "Water enters by osmosis from the xylem", /osmosis/],
    ["1", "Creating a high hydrostatic pressure at the source end", /hydrostatic pressure|high pressure/],
    ["1", "At the sink, sucrose is removed (used or stored), so solution flows from high to low pressure", /\bused\b|stored|unloaded|removed|respired|low(er)?.{0,3}pressure/]],
   model:"At the source, sucrose is actively transported into companion cells and then into the sieve tube elements. This lowers the water potential in the sieve tube, so water enters by osmosis from the nearby xylem, increasing the hydrostatic pressure. At the sink, sucrose is removed to be used in respiration or stored as starch, so water leaves and the pressure there is lower. The solution moves by mass flow from the high-pressure source end to the low-pressure sink end.",
   tip:"It's a pressure gradient that drives mass flow, created by osmosis."}],

 "bi-dna-genes-and-protein-synthesis":[
  {m:5, q:"Describe transcription and the processing of mRNA in a eukaryotic cell.", ms:[
    ["1", "DNA helicase breaks the hydrogen bonds between the bases, separating the strands", /helicase|hydrogen bond/],
    ["1", "One strand acts as a template", /template/],
    ["1", "Free RNA nucleotides line up by complementary base pairing (uracil pairs with adenine)", /complementary|uracil/],
    ["1", "RNA polymerase joins the nucleotides", /rna polymerase/],
    ["1", "Introns are removed from pre-mRNA by splicing", /splic|intron/]],
   model:"DNA helicase breaks the hydrogen bonds between the bases, separating the two strands. One strand is used as a template. Free RNA nucleotides line up next to it by complementary base pairing, with uracil pairing with adenine. RNA polymerase joins the nucleotides with phosphodiester bonds, forming pre-mRNA. The pre-mRNA is then spliced: introns are removed and the exons joined, giving mRNA, which leaves the nucleus through a nuclear pore.",
   tip:"RNA polymerase in transcription; DNA polymerase in replication. Don't swap them."},
  {m:4, q:"Describe translation.", ms:[
    ["1", "mRNA attaches to a ribosome", /ribosome/],
    ["1", "A tRNA with an anticodon complementary to the codon binds", /anticodon/],
    ["1", "Each tRNA carries a specific amino acid", /specific amino acid|amino acid/],
    ["1", "Peptide bonds form between adjacent amino acids, and the ribosome moves along to the next codon", /peptide bond/]],
   model:"mRNA attaches to a ribosome. A tRNA molecule with an anticodon complementary to the first codon binds, carrying a specific amino acid. A second tRNA binds to the next codon. A peptide bond forms between the two amino acids, using ATP. The ribosome moves along to the next codon, and the process repeats until a stop codon is reached.",
   tip:"Codon on mRNA, anticodon on tRNA."},
  {m:3, q:"Explain what is meant by saying the genetic code is degenerate, non-overlapping and universal.", ms:[
    ["1", "Degenerate: most amino acids are coded for by more than one triplet", /more than one/],
    ["1", "Non-overlapping: each base is read as part of only one triplet", /only one triplet|once/],
    ["1", "Universal: the same triplets code for the same amino acids in (almost) all organisms", /all organisms|same (triplets?|codons?)/]],
   model:"Degenerate: most amino acids are coded for by more than one triplet.\nNon-overlapping: each base is part of only one triplet, so is read only once.\nUniversal: the same triplets code for the same amino acids in all organisms.",
   tip:"Degenerate is why some substitution mutations have no effect."}],

 "bi-genetic-diversity-and-adaptation":[
  {m:3, q:"Explain how meiosis produces genetically different gametes.", ms:[
    ["1", "Crossing over: homologous chromosomes exchange sections at chiasmata", /crossing over|chiasma/],
    ["1", "Independent segregation: homologous pairs line up and separate randomly", /independent segregation|random/],
    ["1", "Both produce new combinations of alleles", /new combinations?|combinations of alleles/]],
   model:"In meiosis I, homologous chromosomes pair up and exchange sections of chromatid at chiasmata (crossing over). The homologous pairs then line up and separate independently of each other (independent segregation). Both processes produce new combinations of alleles in the gametes.",
   tip:"Random fertilisation adds more variation, but it isn't part of meiosis."},
  {m:4, q:"Explain how a population of bacteria becomes resistant to an antibiotic.", ms:[
    ["1", "A random mutation produces an allele for resistance", /mutation/],
    ["1", "The antibiotic is a selection pressure: bacteria without the allele die", /selection pressure|die|killed/],
    ["1", "Resistant bacteria survive and reproduce, passing on the allele", /survive|reproduce|pass/],
    ["1", "The frequency of the resistance allele increases over generations", /frequency/]],
   model:"A random mutation produces an allele that gives resistance to the antibiotic. When the antibiotic is used, it acts as a selection pressure: bacteria without the allele are killed. Resistant bacteria survive and reproduce, passing the allele to their offspring. Over many generations the frequency of the resistance allele in the population increases.",
   tip:"The antibiotic doesn't cause the mutation: it was already there by chance."},
  {m:2, q:"Human body cells have 23 pairs of chromosomes. How many different combinations of chromosomes can independent segregation produce in a gamete?", ms:[
    ["1", "2ⁿ, where n is the number of homologous pairs", /2\^n|2\^23/],
    ["1", "2²³ = 8 388 608 (about 8.4 million)", /8[ ,]?388[ ,]?608|8\.(4|39) ?million|8\.(4|39)\d*(\*10\^|e\+?)6/]],
   model:"2ⁿ, where n = 23 pairs: 2²³ = 8 388 608 combinations (about 8.4 million).",
   tip:"n is the number of pairs, not the number of chromosomes."}],

 "bi-biodiversity-and-classification":[
  {m:3, q:"A sample from a pond contains 10 water boatmen, 6 pond snails and 4 mayfly larvae.\nCalculate the index of diversity, d = N(N − 1) ÷ Σn(n − 1).", ms:[
    ["1", "N(N − 1) = 20 × 19 = 380", /380/],
    ["1", "Σn(n − 1) = 90 + 30 + 12 = 132", /132/],
    ["1", "d = 2.88", /2\.88|2\.9/]],
   model:"N = 20, so N(N − 1) = 20 × 19 = 380\nΣn(n − 1) = (10 × 9) + (6 × 5) + (4 × 3) = 90 + 30 + 12 = 132\nd = 380 ÷ 132 = 2.88",
   tip:"A bigger index means more diversity: it takes both the number of species and how even they are into account."},
  {m:3, q:"Explain how farming can reduce biodiversity.", ms:[
    ["1", "Removing hedgerows and woodland destroys habitats", /hedgerow|habitat/],
    ["1", "Monocultures: one crop species over a large area", /monoculture|one (crop|species)/],
    ["1", "Pesticides and herbicides kill other species, removing food sources", /pesticide|herbicide/]],
   model:"Removing hedgerows, woodland and ponds destroys habitats. Growing a monoculture over a large area means fewer plant species, so fewer animals can live there. Pesticides and herbicides kill insects and weeds, removing food sources and habitats for other species.",
   tip:"For each practice, link it to fewer species or fewer habitats."},
  {m:2, q:"Explain why comparing the base sequences of DNA is more reliable than comparing observable features when classifying organisms.", ms:[
    ["1", "Observable features can be affected by the environment, or be similar through convergent evolution", /environment|convergent/],
    ["1", "Base sequences show genetic relatedness directly: the more similar, the more closely related", /relat/]],
   model:"Observable features can be affected by the environment, and unrelated species can look alike because they evolved in similar conditions. Base sequences directly show how genetically similar two species are: the more similar the sequences, the more recently they shared a common ancestor and the more closely related they are.",
   tip:"Also accepted: comparing amino acid sequences of a protein, or immunological comparisons."}],

 "bi-photosynthesis":[
  {m:5, q:"Describe the light-dependent reaction of photosynthesis.", ms:[
    ["1", "Light excites electrons in chlorophyll, which are lost (photoionisation)", /photoionis|photoioniz|excite/],
    ["1", "The electrons pass along an electron transfer chain, releasing energy", /electron transfer chain|electron transport chain/],
    ["1", "This energy pumps protons into the thylakoid; they flow back through ATP synthase, making ATP (chemiosmosis)", /atp synthase|chemiosmosis|proton/],
    ["1", "Photolysis of water: 2H₂O → 4H⁺ + 4e⁻ + O₂, replacing the lost electrons", /photolysis/],
    ["1", "NADP is reduced (by the electrons and protons)", /nadp/]],
   model:"Light energy excites electrons in chlorophyll, which leave the molecule (photoionisation). The electrons pass along an electron transfer chain in the thylakoid membrane, releasing energy, which pumps protons into the thylakoid space. The protons diffuse back through ATP synthase, making ATP from ADP and Pi (chemiosmosis). Light also splits water (photolysis): 2H₂O → 4H⁺ + 4e⁻ + O₂, which replaces the electrons lost from chlorophyll. The electrons and protons reduce NADP.",
   tip:"Products to remember: ATP, reduced NADP, and oxygen as a waste product."},
  {m:4, q:"Describe the light-independent reaction (Calvin cycle).", ms:[
    ["1", "CO₂ combines with RuBP, catalysed by rubisco", /rubisco|rubp/],
    ["1", "producing two molecules of glycerate 3-phosphate (GP)", /gp|glycerate/],
    ["1", "GP is reduced to triose phosphate (TP) using ATP and reduced NADP", /triose phosphate|tp/],
    ["1", "Some TP makes glucose and other substances; the rest regenerates RuBP, using ATP", /regenerat/]],
   model:"In the stroma, carbon dioxide combines with ribulose bisphosphate (RuBP), catalysed by the enzyme rubisco. This produces two molecules of glycerate 3-phosphate (GP). GP is reduced to triose phosphate (TP), using ATP and reduced NADP from the light-dependent reaction. Some TP is used to make glucose and other organic substances; most is used to regenerate RuBP, which needs more ATP.",
   tip:"Know which products of the light-dependent stage are used, and where."}],

 "bi-respiration":[
  {m:4, q:"Describe glycolysis.", ms:[
    ["1", "In the cytoplasm", /cytoplasm/],
    ["1", "Glucose is phosphorylated using 2 ATP, then splits into two triose phosphate", /phosphorylat|triose phosphate/],
    ["1", "Triose phosphate is oxidised to pyruvate", /pyruvate/],
    ["1", "Net gain of 2 ATP and 2 reduced NAD per glucose", /2 atp|two atp|net/]],
   model:"Glycolysis happens in the cytoplasm. Glucose is phosphorylated using two ATP, and splits into two triose phosphate molecules. Each triose phosphate is oxidised to pyruvate, producing reduced NAD and two ATP. Per glucose: four ATP made, two used, so a net gain of 2 ATP, plus 2 reduced NAD.",
   tip:"Glycolysis needs no oxygen, so it happens in both aerobic and anaerobic respiration."},
  {m:5, q:"Describe how ATP is made in oxidative phosphorylation.", ms:[
    ["1", "Reduced NAD and FAD deliver electrons to the electron transfer chain on the inner mitochondrial membrane", /reduced (nad|fad)|inner membrane|cristae/],
    ["1", "As electrons pass along the chain, energy is released", /releas(es|ing)? energy|energy (is )?released/],
    ["1", "This energy pumps protons (H⁺) into the intermembrane space", /intermembrane|pump/],
    ["1", "Protons diffuse back through ATP synthase, making ATP (chemiosmosis)", /atp synthase|chemiosmosis/],
    ["1", "Oxygen is the final electron acceptor, forming water", /final (electron )?acceptor|water/]],
   model:"Reduced NAD and reduced FAD release hydrogen atoms, which split into protons and electrons. The electrons pass along the electron transfer chain on the inner mitochondrial membrane, releasing energy, which pumps protons into the intermembrane space. The protons diffuse back into the matrix through ATP synthase, which makes ATP from ADP and Pi (chemiosmosis). At the end of the chain, oxygen is the final electron acceptor: it combines with electrons and protons to form water.",
   tip:"Without oxygen, the chain stops. That's why it matters."},
  {m:3, q:"Explain why anaerobic respiration yields much less ATP than aerobic respiration, and why lactate is produced.", ms:[
    ["1", "Without oxygen as the final electron acceptor, the electron transfer chain (and the Krebs cycle) stop", /no oxygen|without oxygen|final (electron )?acceptor/],
    ["1", "Only glycolysis makes ATP: a net 2 per glucose", /glycolysis/],
    ["1", "Pyruvate is reduced to lactate, which regenerates NAD so glycolysis can continue", /regenerat|nad/]],
   model:"Without oxygen as the final electron acceptor, the electron transfer chain stops, so reduced NAD isn't reoxidised and the Krebs cycle stops too. Only glycolysis makes ATP, a net 2 per glucose. Pyruvate is reduced to lactate using reduced NAD, which regenerates NAD so that glycolysis can keep going.",
   tip:"The point of making lactate is regenerating NAD, not making ATP."},
  {m:2, q:"In the same time, an organism takes in 25 cm³ of oxygen and gives out 18 cm³ of carbon dioxide.\nCalculate its respiratory quotient (RQ) and suggest what it is mainly respiring.", d:"RQ = CO₂ given out ÷ O₂ taken in\nTypical values: carbohydrate 1.0, protein 0.9, lipid 0.7", ms:[
    ["1", "RQ = CO₂ ÷ O₂ = 18 ÷ 25 = 0.72", /0\.72/],
    ["1", "Lipids (RQ about 0.7)", /(so|it'?s|is|mainly|mostly|0?\.72)[^.]{0,30}(lipid|\bfats?\b)|close to 0?\.7/]],
   model:"RQ = volume of CO₂ given out ÷ volume of O₂ taken in = 18 ÷ 25 = 0.72. That is close to 0.7, so it's mainly respiring lipids.",
   tip:"Check which way up it goes: carbon dioxide out over oxygen in. 25 ÷ 18 would give 1.39, higher than any of the values."}],

 "bi-energy-and-ecosystems":[
  {m:2, q:"Grassland producers have a gross primary production of 20 000 kJ m⁻² year⁻¹ and lose 12 000 kJ m⁻² year⁻¹ in respiration. Calculate their net primary production.", ms:[
    ["1", "NPP = GPP − R", /gpp ?- ?r|npp ?= ?gpp/],
    ["1", "8000 kJ m⁻² year⁻¹", /8000|8 000/]],
   model:"NPP = GPP − R = 20 000 − 12 000 = 8000 kJ m⁻² year⁻¹",
   tip:"Keep the units: production is energy per area per time."},
  {m:3, q:"Explain why only a small proportion of the energy in producers is transferred to primary consumers.", ms:[
    ["1", "Not all of the plant is eaten (e.g. roots, woody parts)", /not (all )?eaten|roots|woody/],
    ["1", "Some parts can't be digested, so energy is lost in faeces", /faeces|digest/],
    ["1", "Much energy is lost as heat in respiration (and in excretion)", /respiration|heat/]],
   model:"Not all of the plant is eaten: roots and woody parts often aren't. Some of what is eaten can't be digested, such as cellulose, so its energy is lost in faeces. Much of the energy that is absorbed is used in respiration and lost as heat, and some is lost in excretory products such as urine.",
   tip:"Three routes out: not eaten, not digested, respired."},
  {m:3, q:"Explain how farming practices can increase the efficiency of energy transfer to people.", ms:[
    ["1", "Simplifying food webs, e.g. pesticides, so less energy is lost to pests", /pest|weed|food web/],
    ["1", "Reducing respiratory losses in livestock: restricting movement and keeping them warm", /movement|warm|indoors|respiratory loss/],
    ["1", "So more energy goes into growth (biomass)", /biomass|growth/]],
   model:"Pesticides and herbicides remove pests and weeds, so less of the crop's energy is lost to other organisms. Livestock kept indoors in warm conditions, with little room to move, lose less energy as heat in respiration. More energy is then available for growth, increasing the biomass available to people.",
   tip:"Ethics questions often follow: say the efficiency gain, then the welfare cost."}],

 "bi-nutrient-cycles":[
  {m:4, q:"Describe the role of bacteria in the nitrogen cycle.", ms:[
    ["1", "Saprobionts decompose proteins and urea, releasing ammonia/ammonium ions (ammonification)", /saprobiont|ammonification|decompos/],
    ["1", "Nitrifying bacteria oxidise ammonium to nitrite, then to nitrate", /nitrif/],
    ["1", "Nitrogen-fixing bacteria (e.g. in root nodules) convert nitrogen gas to ammonia", /nitrogen.?fixing|fixation|root nodule/],
    ["1", "Denitrifying bacteria in waterlogged (anaerobic) soil convert nitrate back to nitrogen gas", /denitrif/]],
   model:"Saprobionts decompose proteins, DNA and urea in dead organisms and waste, releasing ammonia, which forms ammonium ions (ammonification). Nitrifying bacteria oxidise ammonium ions to nitrites and then to nitrates, which plants can absorb. Nitrogen-fixing bacteria, free-living or in root nodules of legumes, convert nitrogen gas into ammonia. In waterlogged, anaerobic soils, denitrifying bacteria convert nitrates back into nitrogen gas.",
   tip:"Name each type of bacteria and what it converts into what."},
  {m:5, q:"Explain how fertiliser running off into a lake can cause fish to die.", ms:[
    ["1", "Nitrates cause rapid growth of algae (an algal bloom)", /algal bloom|algae/],
    ["1", "Algae block light, so plants below die", /light/],
    ["1", "Saprobionts (bacteria) decompose the dead plants", /saprobiont|bacteria|decompos/],
    ["1", "Their aerobic respiration uses up the oxygen in the water", /respiration|use(s)? (up )?(the )?oxygen/],
    ["1", "Fish die from lack of oxygen", /oxygen/]],
   model:"Nitrates from fertiliser cause rapid growth of algae on the surface: an algal bloom. The algae block light, so plants below can't photosynthesise and die. Saprobiotic bacteria decompose the dead plants and multiply. Their aerobic respiration uses up the dissolved oxygen in the water, so fish and other aerobic organisms die. This is eutrophication.",
   tip:"It's the bacteria, not the algae, that use up most of the oxygen."},
  {m:2, q:"Explain how mycorrhizae benefit plants.", ms:[
    ["1", "Fungal hyphae increase the surface area for absorbing water and mineral ions (e.g. phosphate)", /surface area|hyphae/],
    ["1", "In return, the plant supplies the fungus with carbohydrates (a mutualistic relationship)", /carbohydrate|sugar|mutualis/]],
   model:"Mycorrhizae are fungi that grow around plant roots. Their hyphae greatly increase the surface area for absorbing water and mineral ions such as phosphate. In return the plant supplies the fungus with carbohydrates, so both benefit.",
   tip:"Mutualism: both partners gain. Say what each one gets."}],

 "bi-stimuli-and-responses":[
  {m:4, q:"Describe how a Pacinian corpuscle produces a generator potential when pressure is applied.", ms:[
    ["1", "Pressure deforms the lamellae", /lamella|deform/],
    ["1", "This stretches the membrane and opens stretch-mediated sodium channels", /stretch.?mediated|sodium channel/],
    ["1", "Sodium ions diffuse in, depolarising the membrane (a generator potential)", /(diffuse|flow|move|rush)[^.]{0,20}\bin(to)?\b|depolari[sz]|\benter/],
    ["1", "If the threshold is reached, an action potential is produced", /threshold/]],
   model:"Pressure deforms the lamellae, which stretches the sensory neurone's membrane. This opens stretch-mediated sodium ion channels, and sodium ions diffuse in, depolarising the membrane: a generator potential. If the generator potential reaches the threshold, an action potential is sent along the neurone.",
   tip:"A bigger stimulus gives a bigger generator potential, but never a bigger action potential."},
  {m:3, q:"Explain why rod cells let us see in dim light, but with low visual acuity.", ms:[
    ["1", "Several rods synapse with one bipolar neurone (retinal convergence)", /several|many|convergence/],
    ["1", "Their generator potentials combine (summation) to reach the threshold in dim light", /summation|threshold/],
    ["1", "The brain can't tell which rod was stimulated, so detail is lost", /(can'?t|cannot|can not|unable to|doesn'?t know)[^.]{0,20}(tell|distinguish|separate|know)|which rod|separate|detail/]],
   model:"Several rod cells connect to one bipolar neurone. In dim light, each rod produces only a small generator potential, but together they summate and reach the threshold, so the bipolar neurone fires. Because many rods share one neurone, the brain can't tell which rod was stimulated, so two close points of light can't be distinguished: low visual acuity.",
   tip:"Cones each have their own bipolar neurone: high acuity, but they need bright light."},
  {m:4, q:"Explain how heart rate increases during exercise.", ms:[
    ["1", "Chemoreceptors (in the aorta and carotid arteries) detect a rise in CO₂ (fall in blood pH)", /chemoreceptor/],
    ["1", "They send more impulses to the medulla (cardiac centre)", /medulla/],
    ["1", "More impulses travel along sympathetic neurones to the sinoatrial node (SAN)", /sympathetic|\bsan\b|sinoatrial/],
    ["1", "The SAN sends waves of excitation more often, so the heart rate rises", /more (often|frequent)|frequency/]],
   model:"During exercise, respiration makes more CO₂, so the blood pH falls. Chemoreceptors in the aorta and carotid arteries detect this and send more impulses to the cardiac centre in the medulla. The medulla sends more impulses along sympathetic neurones to the sinoatrial node, which then sends out waves of excitation more frequently, so the heart rate increases.",
   tip:"Sympathetic speeds up; parasympathetic (vagus) slows down."}],

 "bi-nervous-coordination-and-muscles":[
  {m:5, q:"Describe how an action potential is produced and how the resting potential is restored.", ms:[
    ["1", "A stimulus opens sodium ion channels, and Na⁺ diffuses in", /opens? sodium|sodium (ion )?channels? open|sodium ions? diffuse|na\^?\+ (diffuse|move|enter)/],
    ["1", "The membrane depolarises (inside becomes positive, up to about +40 mV)", /depolaris|depolariz|\+40/],
    ["1", "Sodium channels close and potassium channels open; K⁺ diffuses out (repolarisation)", /potassium|k\^?\+/],
    ["1", "The membrane is briefly hyperpolarised", /hyperpolaris|hyperpolariz/],
    ["1", "The sodium–potassium pump restores the resting potential (about −70 mV)", /pump|-70/]],
   model:"A stimulus opens sodium ion channels in the axon membrane, and sodium ions diffuse in. The inside becomes less negative and then positive: depolarisation, up to about +40 mV. The sodium channels then close and potassium channels open, so potassium ions diffuse out: repolarisation. Too many leave, so the membrane is briefly hyperpolarised. The potassium channels close, and the sodium–potassium pump restores the resting potential of about −70 mV.",
   tip:"Label each stage with its ion and its direction: Na⁺ in, K⁺ out."},
  {m:5, q:"Describe how a nerve impulse crosses a cholinergic synapse.", ms:[
    ["1", "The action potential opens calcium ion channels in the presynaptic knob; Ca²⁺ diffuses in", /calcium|ca\^?2\+/],
    ["1", "Vesicles fuse with the presynaptic membrane and release acetylcholine by exocytosis", /vesicle|exocytosis/],
    ["1", "Acetylcholine diffuses across the synaptic cleft and binds to receptors on the postsynaptic membrane", /diffuses? across|cleft|receptor/],
    ["1", "Sodium ion channels open, Na⁺ diffuses in and the postsynaptic membrane depolarises", /sodium|na\^?\+|depolaris/],
    ["1", "Acetylcholinesterase hydrolyses acetylcholine, which is recycled", /acetylcholinesterase/]],
   model:"When an action potential reaches the presynaptic knob, calcium ion channels open and calcium ions diffuse in. This makes vesicles fuse with the presynaptic membrane and release acetylcholine into the synaptic cleft by exocytosis. Acetylcholine diffuses across the cleft and binds to receptors on the postsynaptic membrane, opening sodium ion channels. Sodium ions diffuse in, and if the threshold is reached an action potential starts. Acetylcholinesterase hydrolyses acetylcholine, and the products are taken back into the presynaptic knob to be recycled.",
   tip:"The breakdown step matters: it stops the signal carrying on forever."},
  {m:5, q:"Describe how a muscle contracts, according to the sliding filament theory.", ms:[
    ["1", "Calcium ions are released from the sarcoplasmic reticulum", /sarcoplasmic reticulum|calcium/],
    ["1", "Ca²⁺ binds to troponin, moving tropomyosin off the binding sites on actin", /tropomyosin|troponin/],
    ["1", "Myosin heads bind to actin, forming cross-bridges", /cross.?bridge|myosin heads? bind/],
    ["1", "The heads pivot (power stroke), pulling the actin filaments, and ADP is released", /power stroke|pivot|pull/],
    ["1", "ATP binds, detaching the head; ATP hydrolysis re-cocks it", /atp/]],
   model:"An action potential causes calcium ions to be released from the sarcoplasmic reticulum. Calcium ions bind to troponin, which moves tropomyosin away from the binding sites on actin. Myosin heads bind to actin, forming cross-bridges. The heads pivot (the power stroke), pulling the actin filaments towards the centre of the sarcomere, and ADP is released. ATP binds to the myosin head, which detaches. ATP hydrolysis then returns the head to its original position, ready to bind again.",
   tip:"The filaments slide; they don't get shorter. The sarcomere does."}],

 "bi-homeostasis":[
  {m:5, q:"Explain how blood glucose concentration is lowered after a meal.", ms:[
    ["1", "β cells in the islets of Langerhans detect the rise", /beta|β|islets/],
    ["1", "and secrete insulin", /insulin/],
    ["1", "Insulin binds to receptors on liver and muscle cells", /receptor/],
    ["1", "More glucose transporter (channel) proteins are added to their membranes, so more glucose is absorbed", /transporter|channel protein|glut/],
    ["1", "Glycogenesis is activated: glucose is converted to glycogen", /glycogenesis|glycogen/]],
   model:"The β cells in the islets of Langerhans in the pancreas detect the rise in blood glucose and secrete insulin. Insulin binds to receptors on liver and muscle cells. More vesicles carrying glucose transporter proteins fuse with the membrane, so the cells take in more glucose. Insulin also activates enzymes that convert glucose to glycogen (glycogenesis), and cells respire more glucose.",
   tip:"Glycogenesis, glycogenolysis, gluconeogenesis: write all three out once and learn which hormone triggers each."},
  {m:4, q:"Describe the second messenger model of glucagon action in liver cells.", ms:[
    ["1", "Glucagon binds to a receptor on the cell surface membrane", /receptor/],
    ["1", "This activates adenylate cyclase", /adenylate cyclase/],
    ["1", "which converts ATP into cyclic AMP (the second messenger)", /cyclic amp|camp/],
    ["1", "cAMP activates protein kinase A, which triggers glycogenolysis", /protein kinase|glycogenolysis/]],
   model:"Glucagon binds to a specific receptor on the liver cell's membrane. This changes the receptor's shape and activates adenylate cyclase inside the cell, which converts ATP into cyclic AMP, the second messenger. Cyclic AMP activates protein kinase A, which starts a cascade of reactions that breaks glycogen down into glucose (glycogenolysis).",
   tip:"The hormone never enters the cell: that's why a second messenger is needed."},
  {m:5, q:"Explain how the body responds when blood water potential falls.", ms:[
    ["1", "Osmoreceptors in the hypothalamus detect the fall", /osmoreceptor|hypothalamus/],
    ["1", "The posterior pituitary releases more ADH", /adh|pituitary/],
    ["1", "ADH binds to receptors on cells of the collecting duct", /collecting duct/],
    ["1", "More aquaporins are inserted into the membranes", /aquaporin/],
    ["1", "More water is reabsorbed by osmosis, so a smaller volume of concentrated urine is made", /reabsorb|concentrated/]],
   model:"Osmoreceptors in the hypothalamus detect the fall in water potential, and the posterior pituitary gland releases more ADH into the blood. ADH binds to receptors on the cells of the collecting duct (and distal convoluted tubule), causing vesicles containing aquaporins to fuse with the membrane. The walls become more permeable to water, so more water is reabsorbed by osmosis into the blood. A smaller volume of more concentrated urine is produced.",
   tip:"ADH works on permeability: it doesn't pump water."},
  {m:3, q:"Explain why desert mammals have long loops of Henle.", ms:[
    ["1", "A longer ascending limb actively transports more Na⁺ and Cl⁻ out into the medulla", /actively|sodium|na\^?\+/],
    ["1", "This gives the medulla a lower (more negative) water potential", /water potential/],
    ["1", "So more water is reabsorbed from the collecting duct by osmosis, producing concentrated urine", /collecting duct|reabsorb|osmosis/]],
   model:"A longer loop of Henle means more sodium and chloride ions are actively transported out of the ascending limb into the medulla. This makes the water potential of the medulla lower. As filtrate passes down the collecting duct through the medulla, more water leaves by osmosis and is reabsorbed, so the animal produces small volumes of very concentrated urine.",
   tip:"Longer loop → steeper gradient → more water out of the collecting duct."}],

 "bi-inheritance":[
  {m:3, q:"In a population, 9% of people show a recessive phenotype. Use the Hardy–Weinberg equations to calculate the percentage of people who are heterozygous.", ms:[
    ["1", "q² = 0.09, so q = 0.3", /q ?= ?0\.3|0\.3\b/],
    ["1", "p = 1 − 0.3 = 0.7", /0\.7/],
    ["1", "2pq = 2 × 0.7 × 0.3 = 0.42, i.e. 42%", /0\.42|42/]],
   model:"q² = 0.09, so q = √0.09 = 0.3\np = 1 − q = 0.7\nHeterozygotes = 2pq = 2 × 0.7 × 0.3 = 0.42, so 42%",
   tip:"Always start from q², the recessive phenotype: it's the only one you can see directly."},
  {m:4, q:"A dihybrid cross is expected to give a 9 : 3 : 3 : 1 ratio. Of 160 offspring, the numbers observed are 96, 26, 28 and 10.\nUse the chi-squared test to decide whether the results fit the expected ratio.", d:"Critical value of χ² at p = 0.05 with 3 degrees of freedom = 7.82", ms:[
    ["1", "Expected: 90, 30, 30, 10", /90.{0,4}30.{0,4}30.{0,4}10/],
    ["1", "χ² = 0.400 + 0.533 + 0.133 + 0 = 1.07", /1\.07|1\.1\b/],
    ["1", "3 degrees of freedom; 1.07 is less than the critical value of 7.82", /less than|smaller than|<|below|lower than|not significant/],
    ["1", "So accept the null hypothesis: any difference is due to chance", /chance|accept/]],
   model:"Expected = 160 × 9/16, 3/16, 3/16, 1/16 = 90, 30, 30, 10\nχ² = Σ(O − E)² ÷ E = 6² ÷ 90 + 4² ÷ 30 + 2² ÷ 30 + 0² ÷ 10 = 0.400 + 0.533 + 0.133 + 0 = 1.07\nThere are 3 degrees of freedom. 1.07 is less than the critical value of 7.82, so the difference is not significant. Accept the null hypothesis: the difference between observed and expected is due to chance.",
   tip:"Degrees of freedom = number of categories − 1."},
  {m:3, q:"Explain why sex-linked recessive conditions, such as haemophilia, are more common in males.", ms:[
    ["1", "The gene is on the X chromosome", /x chromosome/],
    ["1", "Males have only one X (XY), so a single recessive allele is expressed", /one x|only one|xy/],
    ["1", "Females need two recessive alleles; with one they're carriers", /two recessive|carrier/]],
   model:"The gene is on the X chromosome, and the Y chromosome has no copy of it. Males have only one X chromosome, so if it carries the recessive allele, it is expressed. Females have two X chromosomes, so they need two recessive alleles to have the condition; with one they're carriers.",
   tip:"In a genetic diagram, show sex-linked alleles as superscripts on X: Xᴴ, Xʰ."},
  {m:3, q:"In a dihybrid cross, far fewer offspring than expected show new combinations of the parents' characteristics. Explain why.", ms:[
    ["1", "The two genes are on the same chromosome (autosomal linkage)", /same chromosome|link/],
    ["1", "So their alleles are usually inherited together", /inherited together|together/],
    ["1", "New combinations only form when crossing over happens between the genes, which is rare", /crossing over/]],
   model:"The two genes are linked: they're on the same autosome, so the alleles on each chromosome are usually inherited together. New combinations (recombinants) only appear when crossing over separates the alleles, which happens less often the closer the genes are on the chromosome.",
   tip:"Recombinant offspring are the clue to crossing over."}],

 "bi-populations-evolution-and-speciation":[
  {m:5, q:"Explain how a new species can form by allopatric speciation.", ms:[
    ["1", "A population is split by a geographical barrier (e.g. a river or mountain range)", /geograph|barrier/],
    ["1", "No interbreeding, so no gene flow between the groups", /gene flow|interbreed/],
    ["1", "Different mutations occur, and different selection pressures act on each group", /mutation|selection pressure|environment/],
    ["1", "Allele frequencies change differently (natural selection and genetic drift)", /allele frequenc/],
    ["1", "Eventually they can no longer interbreed to produce fertile offspring", /fertile/]],
   model:"A population is separated by a geographical barrier such as a river or mountain range, so the two groups can't interbreed and there's no gene flow between them. Different mutations arise in each group, and their environments exert different selection pressures. Natural selection (and genetic drift) changes the allele frequencies in each group differently. Over many generations they become so different that they can no longer interbreed to produce fertile offspring: they are separate species.",
   tip:"The definition of a species is the finish line: say 'fertile offspring'."},
  {m:3, q:"Compare directional selection with stabilising selection.", ms:[
    ["1", "Directional: individuals with one extreme phenotype are favoured, so the mean shifts", /directional.{0,80}(extreme|mean)/],
    ["1", "e.g. antibiotic resistance, or a response to a changing environment", /antibiotic|chang/],
    ["1", "Stabilising: phenotypes near the mean are favoured and extremes lost, so the range narrows (e.g. human birth mass)", /stabilising.{0,80}(mean|range|extreme)|birth (mass|weight)/]],
   model:"In directional selection, individuals with one extreme of a phenotype are more likely to survive and reproduce, so the mean shifts in that direction, for example as bacteria become antibiotic resistant, or in response to a changing environment.\nIn stabilising selection, individuals near the mean survive best and both extremes are selected against, so the mean stays the same but the range narrows, as with human birth mass.",
   tip:"Sketch both distributions, before and after: it makes the comparison easy."}],

 "bi-populations-in-ecosystems":[
  {m:4, q:"40 woodlice are caught, marked and released. A week later 50 are caught, of which 8 are marked.\nEstimate the population size, and give two assumptions of the method.", ms:[
    ["1", "Population = (40 × 50) ÷ 8", /40\*50|2000\/8/],
    ["1", "= 250", /250/],
    ["1", "No migration in or out, and no births or deaths, between samples", /migration|immigrat|emigrat|birth|death/],
    ["1", "Marking doesn't affect survival, and marked animals mix evenly", /mark.{0,40}(affect|survival|harm|predat)|mix/]],
   model:"Population = (number in first sample × number in second sample) ÷ number marked in second sample = (40 × 50) ÷ 8 = 250\nAssumptions: no woodlice migrate in or out, and there are no births or deaths between samples; the marks don't harm the woodlice or make them easier for predators to see; marked woodlice mix evenly back into the population.",
   tip:"Assumptions are things that would make the estimate wrong if they weren't true."},
  {m:4, q:"Describe how succession changes bare rock into woodland.", ms:[
    ["1", "Pioneer species (e.g. lichens) colonise the bare rock", /pioneer|lichen/],
    ["1", "They change the abiotic conditions, e.g. as they die and decompose, soil forms", /abiotic|soil/],
    ["1", "New species can then survive and outcompete the earlier ones", /outcompet|new species|compet/],
    ["1", "Biodiversity increases until a stable climax community forms", /climax/]],
   model:"Pioneer species such as lichens colonise the bare rock. As they die and decompose, and as rock is weathered, a thin soil forms. This change in abiotic conditions lets mosses, then grasses and small plants survive, which outcompete the pioneers. Each stage changes the environment further, so soil deepens and biodiversity increases, until a stable climax community, such as woodland, forms.",
   tip:"Key idea: each community makes the conditions less hostile, then is outcompeted."},
  {m:3, q:"Explain how conservationists might keep a heathland from turning into woodland, and why.", ms:[
    ["1", "By managing succession: grazing, mowing or controlled burning", /graz|mow|burn|cut/],
    ["1", "This stops later species (e.g. trees) from establishing", /trees|stop|prevent/],
    ["1", "It keeps a habitat for species that depend on that stage, maintaining biodiversity", /habitat|biodiversity|species/]],
   model:"They manage succession by grazing animals, mowing or controlled burning. This removes young trees and shrubs before they can establish and outcompete the heather. The heathland is kept as a habitat for the species that depend on it, which would disappear if succession continued to woodland.",
   tip:"Conservation often means stopping succession, not letting it run."}],

 "bi-mutations-and-gene-expression":[
  {m:3, q:"Explain how the deletion of a single base can have a large effect on a protein.", ms:[
    ["1", "It causes a frame shift: every codon after the deletion changes", /frame ?shift|every (codon|triplet)|all (the )?(codons|triplets)/],
    ["1", "So the amino acid sequence (primary structure) changes", /amino acid sequence|primary structure/],
    ["1", "Different bonds form, so the tertiary structure changes and the protein may not function", /tertiary|shape|function/]],
   model:"Deleting a base causes a frame shift: every triplet after the deletion is read differently. Many amino acids in the sequence change, so the primary structure is different. Different hydrogen, ionic and disulfide bonds form, so the tertiary structure changes, and the protein (for example an enzyme's active site) may no longer work.",
   tip:"Compare with a substitution: it changes one codon at most, and may change nothing."},
  {m:4, q:"Explain how oestrogen stimulates the transcription of a target gene.", ms:[
    ["1", "Oestrogen is lipid-soluble, so it diffuses through the cell surface membrane", /lipid.?soluble|diffuses/],
    ["1", "It binds to a receptor on a transcription factor, changing its shape", /receptor|transcription factor/],
    ["1", "The activated transcription factor enters the nucleus and binds to the promoter region of the gene", /promoter/],
    ["1", "This lets RNA polymerase bind, so transcription starts", /rna polymerase/]],
   model:"Oestrogen is a lipid-soluble steroid, so it diffuses through the cell surface membrane. In the cytoplasm it binds to a receptor site on a transcription factor, changing its shape and releasing it from an inhibitor. The transcription factor enters the nucleus and binds to the promoter region of the target gene, which allows RNA polymerase to bind and start transcription.",
   tip:"Oestrogen can get in because it's lipid-soluble: say why it can cross the membrane."},
  {m:4, q:"Explain how changes in tumour suppressor genes and in proto-oncogenes can lead to cancer.", ms:[
    ["1", "Proto-oncogenes stimulate cell division; a mutation can make an oncogene that is permanently active", /permanently|always (on|active)|\b(into|becomes?|an|forms?) (an )?oncogene|overactive|stimulat\w*[^.]{0,30}divi|all the time/],
    ["1", "Tumour suppressor genes slow cell division; a mutation can inactivate them", /suppressor[^.]{0,80}(slow|stop|prevent|control|inactivat|switch|turn|silenc|apoptosis|\boff\b)|(inactivat\w*|silenc\w*|switch\w* off|turn\w* off)[^.]{0,60}suppressor/],
    ["1", "Hypermethylation of tumour suppressor genes (or hypomethylation of oncogenes) changes their expression", /(hyper|hypo)?methylat/],
    ["1", "Cells divide uncontrollably by mitosis, forming a tumour", /uncontroll|out of control|(forms?|forming|makes?|grows?|creat\w*|produc\w*) (into )?(a )?tumour/]],
   model:"Proto-oncogenes code for proteins that stimulate cell division. A mutation can turn one into an oncogene that is permanently activated, so cells divide all the time. Tumour suppressor genes code for proteins that slow cell division or trigger apoptosis. A mutation, or increased methylation that switches the gene off, stops these proteins being made. In both cases cells divide by mitosis uncontrollably, forming a tumour.",
   tip:"Oncogenes are 'on' too much; tumour suppressors are 'off' too much."}],

 "bi-gene-technologies":[
  {m:4, q:"Describe how the polymerase chain reaction (PCR) copies a fragment of DNA.", ms:[
    ["1", "Heat to about 95 °C to break the hydrogen bonds and separate the strands", /95|separate|denatur/],
    ["1", "Cool to about 55 °C so primers bind (anneal) to the ends of the fragment", /primer|anneal|55/],
    ["1", "Heat to about 72 °C: DNA polymerase (Taq) adds free nucleotides by complementary base pairing", /72|taq|dna polymerase/],
    ["1", "Repeat the cycle; the amount of DNA doubles each time", /doubl|repeat|cycle/]],
   model:"The DNA is heated to about 95 °C, which breaks the hydrogen bonds between the bases, separating the strands. It is cooled to about 55 °C, so primers anneal to the start of the fragment on each strand. It is heated to about 72 °C, the optimum for Taq DNA polymerase, which joins free nucleotides to make the complementary strands. The cycle is repeated, doubling the DNA each time.",
   tip:"Know the three temperatures and what happens at each."},
  {m:5, q:"Describe how a human gene can be inserted into bacteria using a plasmid vector.", ms:[
    ["1", "Cut the gene out with a restriction enzyme (or make it from mRNA using reverse transcriptase)", /restriction|reverse transcriptase/],
    ["1", "The same restriction enzyme cuts the plasmid, giving complementary sticky ends", /sticky end|same restriction/],
    ["1", "DNA ligase joins the gene into the plasmid", /ligase/],
    ["1", "Bacteria take up the plasmid (transformation), helped by calcium ions and heat shock", /transform|calcium|heat shock/],
    ["1", "Marker genes (e.g. antibiotic resistance or fluorescence) identify the bacteria that took up the gene", /marker/]],
   model:"The gene is cut from human DNA with a restriction enzyme, or made from mRNA using reverse transcriptase. The same restriction enzyme cuts open the plasmid, so the two have complementary sticky ends. DNA ligase joins the gene into the plasmid with phosphodiester bonds. The plasmids are mixed with bacteria in a calcium ion solution and heat-shocked, so some bacteria take them up (transformation). Marker genes on the plasmid, such as antibiotic resistance or a fluorescent protein, show which bacteria have been transformed.",
   tip:"Same enzyme → same sticky ends. That's why it works."},
  {m:4, q:"Describe how genetic fingerprinting can show whether two samples of DNA come from the same person.", ms:[
    ["1", "It uses variable number tandem repeats (VNTRs), which differ between people", /vntr|tandem repeat/],
    ["1", "The DNA is amplified by PCR and cut with restriction enzymes", /pcr|restriction/],
    ["1", "Gel electrophoresis separates the fragments by length", /electrophoresis/],
    ["1", "The band patterns are compared: matching patterns suggest the same person", /band|pattern/]],
   model:"Most of the genome is the same in everyone, but the numbers of variable number tandem repeats (VNTRs) at each locus vary between people. The DNA is amplified by PCR and cut with restriction enzymes. Gel electrophoresis separates the fragments by length, and a probe or dye shows them up as bands. If the band patterns of two samples match, they are very likely to come from the same person.",
   tip:"Shorter fragments travel further through the gel."}],

 "bi-required-practicals-12":[
  {m:5, q:"Describe how to prepare a root tip squash to observe mitosis, and how to calculate the mitotic index.", ms:[
    ["1", "Cut the tip (about 5 mm) from a growing root, where cells are dividing", /(cut|remove|slice|take)[^.]{0,40}(tip|mm|end)|meristem|5 ?mm|dividing/],
    ["1", "Put it in warm hydrochloric acid to separate the cells", /hydrochloric|hcl|acid/],
    ["1", "Stain it (e.g. toluidine blue) to show the chromosomes", /stain|toluidine/],
    ["1", "Squash it gently under a cover slip to spread the cells into one layer", /cover ?slip|squash[^.]{0,30}(gentl|slide|thin|cells|layer|under)|press/],
    ["1", "Mitotic index = cells in mitosis ÷ total cells counted", /\/ ?\(?(the )?total|divided by|\/ ?number|out of (the )?total|divide[^.]{0,70}total/]],
   model:"Cut about 5 mm from the tip of a growing root, where cells are dividing. Put it in warm hydrochloric acid for a few minutes to break down the material holding the cells together. Rinse it, place it on a slide and add a stain such as toluidine blue to show the chromosomes. Put a cover slip on and squash it gently, so the cells spread into a single layer.\nMitotic index = number of cells in mitosis ÷ total number of cells counted.",
   tip:"Count at least 100 cells in a field of view to get a reliable index."},
  {m:3, q:"Potato cylinders are placed in sucrose solutions of different concentrations, and their change in mass is measured.\nExplain why percentage change in mass is used, and how the results show the water potential of the potato.", ms:[
    ["1", "Percentage change lets you compare cylinders with different starting masses", /starting mass|initial mass|different mass/],
    ["1", "Plot percentage change in mass against sucrose concentration", /(plot|graph).{0,60}(mass|concentration|sucrose)|(mass|concentration|sucrose).{0,60}(graph|plot)/],
    ["1", "Where the line crosses zero, the water potentials are equal: no net movement of water", /zero|cross|no (net )?change|equal/]],
   model:"The cylinders start with different masses, so percentage change allows a fair comparison.\nPlot percentage change in mass against sucrose concentration and draw a line of best fit. Where it crosses zero, there's no net movement of water, so the potato tissue has the same water potential as that sucrose solution. Read its water potential from a calibration table.",
   tip:"Blot the cylinders dry the same way each time before weighing."}],

 "bi-essay-writing":[
  {m:25, q:"Write an essay on the importance of hydrogen bonds in living organisms.", lv:L25, ms:[
    ["•", "Water: cohesion (transpiration stream, surface tension), high specific heat capacity, high latent heat, solvent properties", /water|cohesion|specific heat/],
    ["•", "DNA: complementary base pairing holds the strands together; easy to separate for replication and transcription", /dna|base pair/],
    ["•", "Proteins: secondary (α-helix, β-pleated sheet) and tertiary structure; enzyme active sites; denaturation", /protein|secondary|tertiary|helix/],
    ["•", "Cellulose: hydrogen bonds between chains form microfibrils, giving strength to plant cell walls", /cellulose|microfibril/],
    ["•", "tRNA folding, and codon–anticodon binding in translation", /trna|anticodon/],
    ["•", "Enzyme–substrate binding and antibody–antigen binding", /enzyme.?substrate|antigen/]],
   model:"A strong essay could cover:\n• Water: hydrogen bonds give cohesion, so water moves as a continuous column up the xylem in transpiration; a high specific heat capacity keeps temperatures in cells and habitats stable; a high latent heat of vaporisation makes sweating an effective way of cooling.\n• DNA: hydrogen bonds between complementary bases hold the double helix together. Because they're individually weak, DNA helicase can separate the strands for replication and transcription.\n• Proteins: hydrogen bonds hold the α-helix and β-pleated sheet (secondary structure) and help hold the tertiary structure, so an enzyme's active site has a precise shape. Heat breaks them, denaturing the enzyme.\n• Cellulose: hydrogen bonds between parallel β-glucose chains form microfibrils, giving cell walls their strength.\n• tRNA's cloverleaf shape, and the codon–anticodon pairing in translation.\n• Enzyme–substrate and antigen–antibody binding.",
   tip:"Five well-explained topics from different parts of the course beat ten mentioned in passing."},
  {m:25, q:"Write an essay on the ways in which cells use ATP.", lv:L25, ms:[
    ["•", "ATP is hydrolysed to ADP and Pi by ATP hydrolase, releasing energy in small, manageable amounts", /hydrolys|adp/],
    ["•", "Active transport: e.g. the sodium–potassium pump, loading sucrose into phloem, absorption in the ileum", /active transport|pump/],
    ["•", "Muscle contraction: detaching myosin heads from actin and re-cocking them", /muscle|myosin/],
    ["•", "Protein synthesis: forming peptide bonds in translation (and joining amino acids to tRNA)", /protein synthesis|translation|peptide/],
    ["•", "Light-independent reaction: reducing GP to TP and regenerating RuBP", /calvin|rubp|light.?independent/],
    ["•", "Phosphorylating substances to make them more reactive, e.g. glucose in glycolysis", /phosphorylat|glycolysis/],
    ["•", "Exocytosis of neurotransmitters and hormones; DNA replication", /exocytosis|replication/]],
   model:"A strong essay could cover:\n• ATP is hydrolysed by ATP hydrolase to ADP and Pi, releasing energy in small amounts that can be coupled to reactions; it's resynthesised in respiration and photosynthesis.\n• Active transport: the sodium–potassium pump in neurones and in the ileum; loading sucrose into the phloem.\n• Muscle contraction: ATP detaches the myosin head from actin, and its hydrolysis returns the head ready for the next power stroke.\n• Protein synthesis: joining amino acids to tRNA, and forming peptide bonds in translation.\n• Photosynthesis: reducing GP to triose phosphate and regenerating RuBP in the Calvin cycle.\n• Phosphorylating glucose at the start of glycolysis, making it more reactive.\n• Exocytosis of neurotransmitters at synapses, and of hormones such as insulin.",
   tip:"Each paragraph: where ATP is used, what it does there, and why it matters to the organism."}],

 /* OCR topics that AQA doesn't have */
 "bi-cloning-and-biotechnology":[
  {m:4, q:"Describe how micropropagation is used to grow large numbers of genetically identical plants from one parent plant.", ms:[
    ["1", "Small pieces of tissue (explants) are cut from the parent, e.g. from a shoot tip, and sterilised", /explant|shoot tip|meristem|small piece|sterili/],
    ["1", "They are placed on a sterile growth medium containing nutrients such as sucrose, amino acids and mineral ions", /agar|medium|nutrient|sucrose|glucose|jelly/],
    ["1", "The cells divide by mitosis to form a callus, a mass of undifferentiated cells", /callus|undifferentiated|mitosis/],
    ["1", "Changing the balance of plant hormones (auxins and cytokinins) makes shoots and then roots grow", /auxin|cytokinin|hormone/],
    ["1", "The callus can be divided again and again to give many more plants", /divided|subcultur|split|again/],
    ["1", "The plantlets are moved to soil or compost in a greenhouse to grow on", /soil|compost|greenhouse|potted/]],
   model:"Small pieces of tissue called explants are cut from the parent plant, for example from a shoot tip, and sterilised. They are placed on sterile agar containing nutrients such as sucrose and amino acids. The cells divide by mitosis to form a callus, a mass of undifferentiated cells, which can be divided up to make many more. Changing the balance of auxins and cytokinins makes the cells grow shoots and then roots. The plantlets are then moved to compost in a greenhouse.",
   tip:"Four marks means four separate steps, in order. “Sterile” matters: say why or where it's needed."},
  {m:4, q:"Penicillin is a secondary metabolite made by the fungus Penicillium in a large fermenter.\n(a) Explain why the temperature and the oxygen concentration inside the fermenter are controlled.\n(b) Explain why batch culture is used to make penicillin, rather than continuous culture.", ms:[
    ["1", "(a) Temperature: respiration releases heat, and if it gets too hot the fungus's enzymes denature (too cold and they work slowly)", /denatur|enzyme/],
    ["1", "(a) Oxygen: the fungus needs it for aerobic respiration, to make the ATP it needs for growth", /aerobic|respir|\batp\b/],
    ["1", "(b) Secondary metabolites are made after the main period of growth, when nutrients are running low (the stationary phase)", /stationary|running low|run out|run low|nutrients?.{0,30}(low|short|limit)|after.{0,30}growth/],
    ["1", "(b) Continuous culture keeps the fungus growing fast (the log phase), so it would make little penicillin", /log phase|exponential|keeps?.{0,40}grow/]],
   model:"(a) Respiration releases heat, so without cooling the fermenter would get too hot and the fungus's enzymes would denature. Oxygen is needed for aerobic respiration, which provides the ATP the fungus needs to grow and to make penicillin.\n(b) Penicillin is made mostly in the stationary phase, when nutrients are running low and growth has slowed. In continuous culture fresh nutrients are always being added, which keeps the fungus in the log phase, so very little penicillin would be made.",
   tip:"Link each part to the growth curve: primary metabolites are made in the log phase, secondary ones in the stationary phase."},
  {m:3, q:"A culture starts with 500 bacteria. Each bacterium divides every 20 minutes.\n(a) Calculate the number of bacteria after 4 hours. Give your answer in standard form to 2 significant figures.\n(b) Suggest one reason why the real number might be lower.", ms:[
    ["1", "(a) 4 hours is 12 divisions, so the number is 500 × 2¹²", /2\^12|4096|12 (division|generation|times|doubl)|=12\b/],
    ["1", "(a) 2.0 × 10⁶", /2(\.0\d*)?(\*10\^|e\+?)6|2,?04[78],?\d{3}/],
    ["1", "(b) Nutrients or oxygen run out, waste products build up, some bacteria die, or there is a lag phase before they start dividing", /nutrient|oxygen|waste|toxi|lag|die\b|dying|dead|space/]],
   model:"(a) 4 hours = 240 minutes = 12 divisions\nNumber = 500 × 2¹² = 500 × 4096 = 2.0 × 10⁶\n(b) Nutrients run out and waste products build up, so division slows and some bacteria die.",
   tip:"Work out the number of divisions first, then multiply the starting number by 2 to that power."},
  {m:4, q:"The enzyme lactase can be trapped in beads of alginate gel and used to make lactose-free milk.\nGive two advantages and two disadvantages of using the immobilised enzyme instead of adding the enzyme to the milk in solution.", ms:[
    ["1", "Advantage: the enzyme can be used again, which saves money", /re-?us|used again|use it again|again/],
    ["1", "Advantage: the milk has no enzyme left in it, so nothing needs to be separated afterwards", /no enzyme|not contaminat|isn't contaminat|separat|enzyme-?free|contaminat/],
    ["1", "Advantage: the enzyme is more stable, so it can cope with changes in temperature or pH", /stable|denatur|toleran|temperature/],
    ["1", "Disadvantage: it costs more to set up", /cost|expensive|dear/],
    ["1", "Disadvantage: the reaction can be slower, as the lactose has to diffuse into the beads to reach the active sites", /slow|diffus|active site|less active/]],
   model:"Advantages: the enzyme can be used again and again, which saves money. The milk that comes out has no enzyme in it, so there's no need to separate them.\nDisadvantages: the beads cost more to set up. The reaction can also be slower, because the lactose has to diffuse into the beads to reach the enzyme's active sites.",
   tip:"“Cheaper” on its own is too vague. Say what makes it cheaper: the enzyme can be used again, or there's no separation step."},
  {m:5, q:"(a) Describe how an adult mammal can be cloned by somatic cell nuclear transfer.\n(b) Give one argument against cloning farm animals in this way.", ms:[
    ["1", "(a) The nucleus is removed from an egg cell", /enucleat|(remov|tak).{0,40}nucle|nucle\w*.{0,40}remov|empty egg/],
    ["1", "(a) A body (somatic) cell from the adult, or its nucleus, is put with or into the empty egg cell", /body cell|udder|skin cell|somatic cell (is|from|taken|placed|and|next)|nucleus (from|of) (a|the) (somatic|adult|body)/],
    ["1", "(a) A small electric shock makes them fuse and start to divide", /electric|shock/],
    ["1", "(a) The embryo that forms is put into the uterus of a surrogate mother", /surrogate|uterus|womb|implant/],
    ["1", "(b) Very few attempts succeed, clones may be unhealthy or die young, or a herd of clones has no genetic variation, so one disease could kill them all", /success|fail|unhealthy|health|die|young|variation|gene pool|disease|cost|expensive/]],
   model:"(a) The nucleus is removed from an egg cell. A body cell from the adult that is being cloned is placed next to the empty egg cell, and a small electric shock makes them fuse and begin to divide. The embryo that forms is put into the uterus of a surrogate mother, where it develops.\n(b) Very few attempts succeed, so many egg cells and embryos are wasted. Cloned animals also have no genetic variation, so one disease could affect them all.",
   tip:"The clone has the nuclear DNA of the animal that gave the body cell, not of the egg donor or the surrogate."}],
 "bi-communication-and-homeostasis":[
  {m:5, q:"Explain how the body responds when its core temperature rises above normal.", ms:[
    ["1", "The rise is detected by receptors in the hypothalamus (and by receptors in the skin)", /hypothalam|receptor/],
    ["1", "Impulses are sent to effectors in the skin through the autonomic nervous system", /impulse|autonomic|effector|motor/],
    ["1", "Vasodilation: arterioles near the skin's surface widen", /vasodilat|arterioles? (widen|dilat)/],
    ["1", "More blood flows close to the surface, so more heat is lost by radiation", /radiat|more blood/],
    ["1", "Sweat glands release more sweat, which takes heat from the skin as it evaporates", /sweat|evaporat/],
    ["1", "The hair erector muscles relax, so the hairs lie flat and trap less insulating air", /hairs?|erector|insulat/],
    ["1", "This is negative feedback: the temperature falls back to normal and the responses stop", /negative feedback|back to normal|returns? to|set point/]],
   model:"The rise in temperature is detected by receptors in the hypothalamus. It sends impulses to effectors in the skin through the autonomic nervous system. Arterioles near the surface of the skin widen (vasodilation), so more blood flows close to the surface and more heat is lost by radiation. Sweat glands release more sweat, which takes heat from the skin as it evaporates. The hair erector muscles relax, so the hairs lie flat and trap less insulating air. As the temperature returns to normal, the responses stop. This is negative feedback.",
   tip:"Blood vessels don't move towards the surface. It's the arterioles there that widen, so that more blood flows through."},
  {m:3, q:"Compare negative feedback with positive feedback. Give an example of each.", ms:[
    ["1", "Negative feedback reverses a change, bringing the level back to normal", /revers|back to|opposite|restor|returns?|counter/],
    ["1", "Positive feedback increases a change, taking the level further from where it started", /increas|amplif|further|enhanc|bigger|more/],
    ["1", "Examples: control of body temperature, blood glucose or blood water potential (negative), and oxytocin in childbirth, blood clotting or sodium ion channels opening (positive)", /(temperature|glucose|water potential|adh|insulin).*(oxytocin|birth|labour|clot|sodium|depolari|na\^?\+)|(oxytocin|birth|labour|clot|sodium|depolari|na\^?\+).*(temperature|glucose|water potential|adh|insulin)/]],
   model:"Negative feedback reverses a change and brings the level back to normal, as in the control of body temperature. Positive feedback increases a change and takes the level further from where it started. For example, in childbirth oxytocin causes contractions, which cause more oxytocin to be released.",
   tip:"“Compare” needs both sides. “Whereas” is a useful word here."},
  {m:4, q:"A lizard is an ectotherm.\n(a) Describe two ways in which it can raise its body temperature.\n(b) Give one advantage and one disadvantage of being an ectotherm rather than an endotherm.", ms:[
    ["1", "(a) It basks in the sun, or turns its body side-on to the sun to take in more heat", /bask|\bsun\b|side-?on|orient/],
    ["1", "(a) It presses its body against a warm surface, or darkens its skin to absorb more radiation", /rock|surface|conduct|dark|colour|ground|sand/],
    ["1", "(b) Advantage: it doesn't use up food by respiring to keep warm, so it needs less food (or more can go into growth)", /less food|less energy|fewer|growth|respir|survive.{0,30}food/],
    ["1", "(b) Disadvantage: it is less active when it's cold, so it's at more risk from predators (or can't live in colder places)", /less active|inactive|cold|night|predator|slow|sluggish/]],
   model:"(a) It can bask in the sun, turning side-on so that more of its body takes in heat. It can also press itself against a warm rock to gain heat by conduction.\n(b) Advantage: it doesn't need to respire extra food to keep warm, so it can survive on less food.\nDisadvantage: it is less active when it's cold, for example early in the morning, so it's more at risk from predators.",
   tip:"Ectotherms aren't “cold-blooded”: a basking lizard can be as warm as you are. They get their heat from outside."}],
 "bi-enzymes":[
  {m:4, q:"The rate of an enzyme-controlled reaction is 1.8 units at 20 °C and 3.9 units at 30 °C.\n(a) Calculate the temperature coefficient, Q₁₀.\n(b) Explain why the rate at 65 °C is zero.\n(c) The enzyme works only when chloride ions are present. State the name for a helper of this kind.", ms:[
    ["1", "(a) Q₁₀ = 3.9 ÷ 1.8 = 2.2", /2\.(1[67]|2)/],
    ["1", "(b) The enzyme vibrates so much that bonds holding its tertiary structure break", /bonds?|vibrat|tertiary|denatur/],
    ["1", "(b) The active site changes shape, so the substrate no longer fits", /active site|no longer fit|doesn't fit|shape|complementary/],
    ["1", "(c) A cofactor", /co-?factor/]],
   model:"(a) Q₁₀ = rate at 30 °C ÷ rate at 20 °C = 3.9 ÷ 1.8 = 2.2\n(b) At 65 °C the enzyme vibrates so much that the hydrogen and ionic bonds holding its tertiary structure break. The active site changes shape and is no longer complementary to the substrate, so the enzyme is denatured.\n(c) A cofactor",
   tip:"Q₁₀ has no units, as it's one rate divided by another."}]
};
