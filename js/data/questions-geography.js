/* Exam-style questions for A level Geography (Edexcel topics), written for this site in the style of
   the papers and their mark schemes (they are not copied from real papers). Short answers have a mark
   for each point ("1"). Longer answers are marked by level: the points marked • are what a good answer
   is likely to include, and the level descriptors are this site's own summaries.
   v is the topic option a question belongs to. Keys are topic ids. Only ever ADD questions to the end of
   a list: saved marks follow each position. */
const L8 = [
 ["Level 3", 7, 8, "Accurate, detailed knowledge throughout. A full explanation, with clear links between ideas and well-chosen, specific examples."],
 ["Level 2", 4, 6, "Mostly accurate knowledge. A partial explanation with some links between ideas; examples are used but lack detail."],
 ["Level 1", 1, 3, "Isolated knowledge, with some errors. Mostly description, with few links between ideas and generic examples or none."]];
const L12 = [
 ["Level 4", 10, 12, "Detailed, accurate knowledge applied throughout. A balanced evaluation that weighs different factors and viewpoints, ending in a clear conclusion supported by evidence."],
 ["Level 3", 7, 9, "Mostly accurate knowledge, applied well. Weighs more than one factor, with a conclusion that is supported but may be unbalanced."],
 ["Level 2", 4, 6, "Some accurate knowledge, applied in places. A partial evaluation that is mostly descriptive, with a weakly supported conclusion."],
 ["Level 1", 1, 3, "Isolated knowledge with little application. Description rather than evaluation, and no real conclusion."]];
const L9 = [
 ["Level 3", 7, 9, "Detailed, accurate knowledge, applied well throughout. A full evaluation that weighs both sides, with a clear conclusion based on evidence."],
 ["Level 2", 4, 6, "Some accurate knowledge, applied in places. A partial evaluation, with a conclusion that has some support."],
 ["Level 1", 1, 3, "Limited knowledge, with errors or few examples. Mostly description, and little or no conclusion."]];
const CO = "Coastal landscapes and change", GL = "Glaciated landscapes and change", RE = "Regenerating places", DI = "Diverse places", HE = "Health, human rights and intervention", MI = "Migration, identity and sovereignty";

export default {
 "ge-tectonic-processes-and-hazards":[
  {m:4, q:"Explain why earthquakes at convergent (destructive) plate boundaries can cause tsunamis.", ms:[
    ["1", "An oceanic plate subducts beneath another plate, and the plates lock together", /subduct|lock|stick/],
    ["1", "Stress builds up until it is released suddenly as an earthquake (elastic rebound)", /stress|pressure|release|rebound/],
    ["1", "The sea bed is pushed up (or drops), displacing the whole column of water above it", /displac|sea ?bed|ocean floor|column/],
    ["1", "Waves spread outwards; they slow down and grow in height as they reach shallow water near the coast", /shallow|height|taller|slow|coast/]],
   model:"At a convergent boundary an oceanic plate subducts beneath another plate. Friction locks the plates together, so stress builds up until it is released suddenly in a megathrust earthquake. The sea bed is thrust upwards, displacing the whole column of water above it. This sends out waves with a long wavelength; as they reach shallow water near the coast they slow down and grow in height, flooding the land, as in the Indian Ocean (2004) and Japan (2011).",
   tip:"Each mark here is a step in a chain. Link each step to the next with “so” or “which”."},
  {m:8, q:"Explain why some volcanic eruptions are more hazardous than others.", lv:L8, ms:[
    ["•", "Magma type: silica-rich (andesitic or rhyolitic) magma is viscous and traps gas, so eruptions are explosive; basaltic magma gives gentler, effusive eruptions", /silica|viscous|andesit|rhyolit|basalt/],
    ["•", "Size of eruption (Volcanic Explosivity Index) and the type of hazard: pyroclastic flows, lahars, ash and gases are more deadly than lava flows", /vei|explosivity|pyroclastic|lahar|ash/],
    ["•", "Exposure: population density and how close people live to the volcano", /population|densit|close|near/],
    ["•", "Vulnerability and capacity to cope: wealth, governance, building quality, education", /vulnerab|wealth|poor|governance|develop|capacity/],
    ["•", "Monitoring, prediction and evacuation (e.g. Pinatubo 1991, where warnings saved many lives)", /monitor|predict|evacuat|warning/],
    ["•", "Specific examples, e.g. Montserrat (1995 onwards), Nyiragongo (2002), Eyjafjallajökull (2010)", /montserrat|nyiragongo|eyjafjall|pinatubo|merapi|st helens|nevado/]],
   model:"A strong answer could explain:\n• Physical factors: viscous, silica-rich magma at convergent boundaries traps gas and erupts explosively, producing pyroclastic flows, ash and lahars (e.g. Soufrière Hills, Montserrat, from 1995). Basaltic eruptions are usually effusive and less deadly, though fast lava can still be dangerous (Nyiragongo, 2002).\n• Magnitude: higher VEI eruptions affect larger areas; even a moderate eruption can have wide impacts, like the ash from Eyjafjallajökull (2010) that disrupted European air travel.\n• Human factors: hazard risk depends on exposure (how many people live nearby) and vulnerability (poverty, governance, preparation). Monitoring and evacuation before Pinatubo (1991) saved many lives.\n• Link them: risk is greatest where an explosive volcano meets a large, vulnerable population.",
   tip:"Explain both physical and human factors and link them. Hazard risk = hazard × vulnerability."},
  {m:12, q:"Evaluate the view that a country's level of economic development is the most important factor in determining the impacts of earthquakes.", lv:L12, ms:[
    ["•", "Development affects building quality and codes, emergency services and healthcare", /building|codes|emergency|healthcare|hospital/],
    ["•", "Contrast, e.g. Haiti 2010 (M7.0, very high death toll) with Christchurch 2011 (M6.2, 185 deaths)", /haiti|christchurch|nepal|kobe|chile|l'aquila|turkey|syria/],
    ["•", "Governance can matter as much as wealth: corruption and how well building codes are enforced", /governance|corrupt|enforce/],
    ["•", "Physical factors: magnitude, depth, distance from the epicentre, geology (liquefaction)", /magnitude|depth|epicentre|epicenter|liquefaction|geology/],
    ["•", "Secondary hazards can overwhelm even wealthy countries, e.g. the Tōhoku tsunami, Japan 2011", /tohoku|tōhoku|japan|tsunami|secondary/],
    ["•", "Population density, time of day, and models such as the Pressure and Release model or the hazard risk equation", /densit|time of day|pressure and release|par model|risk equation/],
    ["•", "A supported conclusion on how far development is the most important factor", /overall|conclu|therefore|most important/]],
   model:"A strong answer could:\n• Agree in part: development shapes vulnerability. Wealthier countries have stronger building codes, trained emergency services and better healthcare, so deaths are usually lower. Compare Haiti 2010 (M7.0, over 100,000 deaths, though estimates vary widely) with Christchurch 2011 (M6.2, 185 deaths).\n• Challenge it: governance matters too, because building codes only help if they are enforced; corruption can make even middle-income countries vulnerable. Physical factors also matter: magnitude, focal depth, distance from the epicentre and ground conditions such as liquefaction. Population density and the time of day decide how many people are exposed.\n• Show the limits of wealth: Japan is highly developed, yet the 2011 Tōhoku earthquake (M9.0) and its tsunami killed around 18,000 people, and economic losses tend to be higher in rich countries.\n• Conclude: development is often the most important factor for deaths, but it works together with governance and the physical size of the event, and it matters less for economic losses.",
   tip:"“Evaluate” needs a judgement. Weigh the factors against each other and end with how far you agree, not just a list."}],

 "ge-landscape-systems":[
  {m:4, v:CO, q:"Explain two ways in which geology affects the rate of coastal recession.", ms:[
    ["1", "Lithology: resistant rocks such as granite erode slowly, while weak rocks such as clay erode fast", /lithology|resistan|hard|granite|clay|chalk/],
    ["1", "Extension, e.g. the boulder clay of the Holderness coast retreats about 2 m a year", /holderness|m a year|m per year|m\/yr|rapid|quick/],
    ["1", "Structure: concordant or discordant coasts, and the dip of the rock strata, affect how cliffs erode", /structure|concordant|discordant|dip|strata/],
    ["1", "Extension: joints, faults and bedding planes create weaknesses that waves exploit (e.g. caves and arches)", /joint|fault|bedding|weakness|crack/]],
   model:"Lithology: rock type controls resistance to erosion. Resistant igneous rocks such as granite retreat very slowly, but unconsolidated boulder clay at Holderness retreats about 2 m a year.\nStructure: the arrangement of rocks matters. On a discordant coast, alternating hard and soft rocks form headlands and bays; cliffs whose strata dip towards the sea are prone to slides. Joints and faults are lines of weakness that waves exploit by hydraulic action, speeding up erosion.",
   tip:"“Two ways” with 4 marks means one mark for each way and one for developing it."},
  {m:8, v:CO, q:"Explain how sub-aerial processes contribute to the formation of coastal landforms.", lv:L8, ms:[
    ["•", "Mechanical weathering, e.g. freeze–thaw and salt crystallisation, breaks up cliff faces", /freeze|salt crystal|mechanical|physical weathering/],
    ["•", "Chemical weathering, e.g. carbonation of limestone and chalk; biological weathering by plant roots", /carbonation|chemical|biological|solution/],
    ["•", "Mass movement: rockfalls, slides, rotational slumps and soil creep", /rockfall|slump|slide|mass movement|creep/],
    ["•", "Weak, saturated clays slump, giving lower-angled, uneven cliff profiles", /saturat|clay|profile|angle/],
    ["•", "These processes work with marine erosion: waves remove debris at the cliff foot, exposing fresh rock", /marine|wave|debris|undercut|notch/],
    ["•", "They supply sediment to the coastal system (beaches, spits)", /sediment|beach|spit/]],
   model:"A strong answer could explain:\n• Weathering weakens cliff faces: freeze–thaw and salt crystallisation widen cracks, carbonation dissolves limestone and chalk, and plant roots split rock.\n• Mass movement then moves the weakened material downslope: rockfalls on steep, jointed cliffs, and rotational slumps on clay cliffs when they are saturated after heavy rain (e.g. Holderness).\n• Link to marine processes: waves undercut the cliff foot and remove the debris, so sub-aerial processes keep exposing fresh rock. Together they make cliff profiles: sheer where marine erosion dominates, lower-angled and uneven where sub-aerial processes dominate.\n• The debris supplies sediment to beaches and spits elsewhere in the sediment cell.",
   tip:"Name the processes precisely. “The cliff gets worn away” is too vague for Level 3."},
  {m:12, v:CO, q:"Evaluate the success of hard engineering in managing coastal erosion.", lv:L12, ms:[
    ["•", "Types of hard engineering: sea walls, groynes, rock armour, revetments, offshore breakwaters", /sea wall|groyne|rock armour|revetment|breakwater|gabion/],
    ["•", "Successes: protect property and infrastructure, often effective in the short term", /protect|effective|success/],
    ["•", "Costs: expensive to build and maintain; sea walls can cost thousands of pounds per metre", /cost|expensive|£|maintain/],
    ["•", "Problems further along the coast: groynes starve beaches downdrift of sediment (terminal groyne syndrome, e.g. Mappleton)", /downdrift|terminal groyne|mappleton|starv|further along/],
    ["•", "Environmental and visual impacts, and reflected wave energy scouring the beach", /visual|ugly|environment|scour|reflect/],
    ["•", "Alternatives: soft engineering, managed realignment, Shoreline Management Plans and Integrated Coastal Zone Management", /soft engineering|managed realignment|smp|shoreline management|iczm|integrated/],
    ["•", "Cost–benefit analysis and a supported conclusion", /cost.?benefit|overall|conclu/]],
   model:"A strong answer could:\n• Show success: sea walls, rock armour and groynes protect towns and infrastructure, and can stop erosion locally for decades.\n• Weigh the costs: high construction and maintenance costs; sea walls reflect wave energy and can scour beaches away; schemes can look ugly and damage habitats.\n• Consider the wider coast: groynes trap sediment, so beaches downdrift are starved and erosion increases there. The 1991 rock groynes at Mappleton on the Holderness coast protected the village but increased erosion to the south.\n• Compare alternatives: soft engineering and managed realignment work with natural processes. Shoreline Management Plans and ICZM manage whole sediment cells rather than single places.\n• Conclude: hard engineering succeeds locally and in the short term where assets are valuable enough to justify the cost, but it is less sustainable and can move the problem elsewhere.",
   tip:"Judge success against criteria (cost, effectiveness, sustainability, impacts elsewhere) and say for whom it succeeds."},
  {m:4, v:GL, q:"Explain two differences between warm-based and cold-based glaciers.", ms:[
    ["1", "Warm-based glaciers have a base at the pressure melting point, so meltwater forms", /pressure melting|meltwater|melt/],
    ["1", "So they move by basal sliding, faster, and erode more", /basal sliding|faster|slid|erode more|more erosion/],
    ["1", "Cold-based glaciers are frozen to the bedrock, below the pressure melting point", /frozen|freez|below/],
    ["1", "So they move mainly by internal deformation, slowly, with little erosion", /internal deformation|slow|little erosion|less erosion/]],
   model:"Temperature: the base of a warm-based glacier is at the pressure melting point, so there is meltwater, while a cold-based glacier is frozen to its bed.\nMovement and erosion: meltwater lets warm-based glaciers slide over their beds (basal sliding), so they move faster and erode much more. Cold-based glaciers move mainly by internal deformation, slowly, with little erosion.",
   tip:"Make each difference a direct comparison, using “whereas”."},
  {m:8, v:GL, q:"Explain how glacial erosion forms corries.", lv:L8, ms:[
    ["•", "Snow collects in a hollow, often on a north- or north-east-facing slope (in the northern hemisphere) that gets less sun", /hollow|north|shade|sun/],
    ["•", "Nivation enlarges the hollow; snow compacts to firn and then glacier ice", /nivation|firn|compact/],
    ["•", "Plucking steepens the back wall; freeze–thaw weathering supplies debris", /pluck|back ?wall|freeze/],
    ["•", "Abrasion by debris in the base of the ice deepens the floor", /abrasion|deepen/],
    ["•", "Rotational movement of the ice concentrates erosion in the hollow", /rotation/],
    ["•", "Less erosion at the front leaves a rock lip; a tarn may form after the ice melts; examples such as Red Tarn or Cwm Idwal", /lip|tarn|cwm|red tarn|idwal/]],
   model:"A strong answer could explain:\n• Snow collects in a hollow on a shaded slope (north- or north-east-facing in the northern hemisphere). Nivation (freeze–thaw and meltwater under the snow) enlarges the hollow, and the snow compacts into firn and then ice.\n• As the ice moves, plucking pulls blocks from the back wall, steepening it, while freeze–thaw on the exposed wall adds debris.\n• Debris in the ice abrades the floor; rotational movement focuses erosion there, deepening the hollow into an armchair shape.\n• Erosion is weaker at the front, leaving a rock lip, often topped with moraine. After the ice melts, water may fill the hollow as a tarn, e.g. Red Tarn below Helvellyn, or Cwm Idwal in Snowdonia.",
   tip:"Sequence matters in a formation question. Explain the processes in the order they happen."},
  {m:12, v:GL, q:"Evaluate the extent to which human activity threatens fragile glaciated landscapes.", lv:L12, ms:[
    ["•", "Climate change (largely human-caused) is shrinking glaciers, e.g. in the Alps", /climate change|global warming|retreat|alps|shrink/],
    ["•", "Tourism: footpath erosion, ski resorts, litter and pressure on wildlife", /touris|footpath|ski|visitor/],
    ["•", "Resource use: mining, oil and gas, hydroelectric power schemes, forestry", /mining|\boil\b|hydro|\bhep\b|forestry|resource/],
    ["•", "Natural threats: avalanches, natural climate variation", /avalanche|natural/],
    ["•", "Protection: national parks, the Antarctic Treaty, conservation groups, sustainable management", /national park|antarctic treaty|protect|conserv|sustainab/],
    ["•", "The threat varies between active and relict landscapes and between places", /active|relict|varies|depend/],
    ["•", "A supported conclusion", /overall|conclu|therefore/]],
   model:"A strong answer could:\n• Identify the biggest threat: human-driven climate change, which is shrinking glaciers in the Alps and elsewhere, changing meltwater supply and hazards.\n• Weigh local threats: tourism (footpath erosion, ski infrastructure), resource extraction (mining, oil and gas) and hydroelectric schemes change landscapes directly but only in particular places.\n• Consider protection: national parks, the Antarctic Treaty and conservation groups limit damage, so the threat depends on governance. Natural processes such as avalanches and natural climate variation change these landscapes too, but more slowly or locally.\n• Distinguish active glaciated landscapes (very sensitive to warming) from relict ones like the Lake District (threatened more by visitor pressure).\n• Conclude: human activity is the main threat, mostly through climate change, which local protection cannot stop.",
   tip:"Distinguish local threats from the global one. That gives you a basis for an “extent” judgement."}],

 "ge-the-water-cycle-and-water-insecurity":[
  {m:4, q:"Explain two ways in which deforestation can change the flows in a drainage basin.", ms:[
    ["1", "Less interception, so more rainfall reaches the ground quickly", /intercept/],
    ["1", "So more surface runoff (overland flow), shorter lag times and higher flood peaks", /runoff|overland|lag|flood|peak/],
    ["1", "Less evapotranspiration, so less moisture returns to the atmosphere", /evapotranspiration|transpiration|evaporation/],
    ["1", "So less local rainfall, and drier conditions over time (or less infiltration as the soil is compacted)", /less rain|drier|rainfall|infiltration|compact/]],
   model:"Interception: without the tree canopy, more rain reaches the ground directly and quickly. Infiltration falls as the soil is compacted and exposed, so surface runoff increases, lag times shorten and flood peaks rise.\nEvapotranspiration: fewer trees means less water is returned to the atmosphere, so there is less moisture for local rainfall, which can make the region drier (as in parts of the Amazon).",
   tip:"Use the language of stores and flows: interception, infiltration, overland flow, evapotranspiration."},
  {m:8, q:"Explain how El Niño events can cause drought.", lv:L8, ms:[
    ["•", "Normal conditions: trade winds blow warm surface water westwards; low pressure and rising air bring rain to Indonesia and Australia", /trade wind|normal|walker/],
    ["•", "During El Niño the trade winds weaken or reverse", /weaken|revers/],
    ["•", "Warm water moves east, towards South America", /east|south america|peru/],
    ["•", "High pressure and sinking air over the western Pacific: less cloud and rain", /high pressure|sinking|descend/],
    ["•", "Drought in Australia, Indonesia and southern Africa; impacts include wildfires and crop failure", /australia|indonesia|africa|fire|crop/],
    ["•", "Wider links (teleconnections), and the contrast with La Niña", /teleconnection|la ni/]],
   model:"A strong answer could explain:\n• Normally, the Walker circulation and trade winds push warm surface water west across the Pacific. Low pressure and rising air over Indonesia and northern Australia bring heavy rain.\n• In an El Niño year the trade winds weaken or reverse, and warm water moves back east towards South America.\n• The area of rising air shifts east too, so high pressure and sinking air develop over the western Pacific: little cloud forms and rainfall drops.\n• The result is drought in Australia and Indonesia, often with wildfires and crop failure, and teleconnections bring drought to places further away, such as southern Africa.",
   tip:"Explain the change in air pressure: that is the step that links ocean temperature to rainfall."},
  {m:12, q:"Evaluate the role of large-scale water transfer schemes in reducing water insecurity.", lv:L12, ms:[
    ["•", "Example of a mega project, e.g. China's South–North Water Transfer Project", /south.?north|china|transfer/],
    ["•", "Benefits: water for cities, industry and farms; reduced use of groundwater", /cities|urban|industry|irrigat|farm|groundwater/],
    ["•", "Costs: very expensive; large numbers of people relocated", /cost|expensive|relocat|displac|moved/],
    ["•", "Environmental impacts: ecosystems, reduced flows in the source river, water quality", /ecosystem|environment|pollut|quality|habitat/],
    ["•", "Political tension, especially over rivers that cross borders", /conflict|tension|political|border|transboundary/],
    ["•", "Alternatives: desalination, water conservation, smart irrigation, integrated drainage basin management", /desalination|conserv|drip|smart|integrated|recycl/],
    ["•", "A supported conclusion about how sustainable the role is", /overall|conclu|sustainab/]],
   model:"A strong answer could:\n• Explain the case for transfers: they move water from surplus to deficit areas. China's South–North Water Transfer Project supplies cities such as Beijing and has reduced over-pumping of groundwater.\n• Weigh the costs: huge construction costs, hundreds of thousands of people relocated, ecological damage and lower flows in the source basin, and pollution risks along the route.\n• Consider politics: transfers between basins, or across borders, can cause tension between regions and countries.\n• Compare alternatives: desalination (energy-hungry but local), water conservation, smart irrigation and integrated drainage basin management, which reduce demand rather than move supply.\n• Conclude: transfers can quickly reduce insecurity for big cities, but they are costly and treat symptoms. Managing demand is more sustainable in the long run.",
   tip:"Look at both sides of the transfer: the area that gains water and the area that loses it."}],

 "ge-the-carbon-cycle-and-energy-security":[
  {m:4, q:"Explain how the biological carbon pump transfers carbon to the deep ocean.", ms:[
    ["1", "Phytoplankton absorb CO₂ for photosynthesis in the sunlit surface waters", /phytoplankton|photosynth/],
    ["1", "The carbon passes up the marine food chain to zooplankton and other consumers", /food chain|food web|zooplankton|consum|eaten/],
    ["1", "Dead organisms and waste (faecal pellets) sink as “marine snow”", /dead|sink|faecal|fecal|marine snow|waste/],
    ["1", "The carbon is stored in the deep ocean and sea-floor sediments, possibly for thousands of years, and can become sedimentary rock", /deep|sediment|store|rock|limestone/]],
   model:"Phytoplankton in the sunlit surface layer take in dissolved CO₂ for photosynthesis. The carbon passes along the food chain as they are eaten by zooplankton and larger animals. Dead organisms and waste sink through the water column as marine snow, carrying the carbon down to the deep ocean, where it can stay for centuries. Some settles as sediment on the sea floor and, over millions of years, can form rocks such as limestone.",
   tip:"Follow the carbon step by step from the atmosphere to the sea bed."},
  {m:8, q:"Explain why some countries are more energy secure than others.", lv:L8, ms:[
    ["•", "Domestic resources: countries with their own fossil fuels or renewable potential (e.g. Norway, Russia) rely less on imports", /domestic|\bown\b|reserve|norway|russia|saudi/],
    ["•", "Dependence on imports and the geopolitics of supply, e.g. Europe's reliance on Russian gas", /import|depend|geopolitic|pipeline/],
    ["•", "A diverse energy mix spreads the risk", /mix|divers/],
    ["•", "Wealth and technology: ability to pay, build infrastructure and develop alternatives", /wealth|afford|price|technolog|infrastructure|investment/],
    ["•", "Level of demand: population, economic development and consumption per person", /demand|consumption|population|per capita|per person/],
    ["•", "Energy pathways and players: TNCs, OPEC, governments; physical risks to supply routes", /pathway|opec|tnc|player|route|strait/]],
   model:"A strong answer could explain:\n• Physical availability: countries with their own fossil fuel reserves (Norway, Saudi Arabia) or strong renewable potential (Iceland's geothermal energy and hydroelectricity) are more secure.\n• Dependence: countries that import much of their energy depend on suppliers and on vulnerable pathways (pipelines, shipping routes). Europe's reliance on Russian gas became a security problem.\n• Energy mix: a diverse mix (nuclear, renewables, gas) spreads risk.\n• Economic factors: wealthier countries can pay higher prices, store fuel and invest in alternatives; demand rises with population and development.\n• Players: governments, TNCs and OPEC influence prices and supply.",
   tip:"Use the idea of energy security as reliable, affordable supply, and explain what threatens each part."},
  {m:12, q:"Evaluate the extent to which renewable energy can reduce dependence on fossil fuels.", lv:L12, ms:[
    ["•", "Renewables are growing fast and their costs have fallen (wind, solar, hydroelectric power)", /wind|solar|hydro|renewable/],
    ["•", "Limits: intermittency, the need for storage and grid upgrades, land use", /intermitten|storage|batter|\bgrid|\bland\b|land use/],
    ["•", "Fossil fuels still supply most of the world's primary energy (around four-fifths)", /most|majority|80|four.?fifths|dominant/],
    ["•", "Nuclear power as a low-carbon alternative, with its own risks", /nuclear/],
    ["•", "Unconventional fossil fuels (shale gas, tar sands) and fossil fuel interests slow the shift", /shale|tar sands|fracking|unconventional/],
    ["•", "Radical technologies: carbon capture and storage, geo-engineering", /carbon capture|ccs|geo.?engineer/],
    ["•", "Differences between countries and a supported conclusion", /depend|varies|overall|conclu/]],
   model:"A strong answer could:\n• Show the potential: wind and solar costs have fallen sharply and their share is growing quickly; some countries already get most of their electricity from renewables (e.g. Norway from hydroelectricity).\n• Show the limits: wind and solar are intermittent and need storage and grid investment; transport, heating and heavy industry are harder to switch than electricity; land use and materials (e.g. for batteries) bring new problems.\n• Put it in scale: fossil fuels still supply around four-fifths of the world's primary energy, and unconventional sources (shale gas, tar sands) and fossil-fuel interests slow the change.\n• Consider other routes: nuclear power and carbon capture and storage.\n• Conclude: renewables can greatly reduce dependence, especially for electricity in wealthy countries, but not eliminate it soon without storage, policy and investment.",
   tip:"Use evidence of scale (shares of the energy mix) to make your judgement convincing."}],

 "ge-globalisation":[
  {m:4, q:"Explain two ways in which transnational corporations (TNCs) have helped to accelerate globalisation.", ms:[
    ["1", "Foreign direct investment: TNCs set up factories, offices and supply chains in many countries", /fdi|foreign direct|invest|factor(y|ies)|supply chain/],
    ["1", "Extension: offshoring and outsourcing create jobs and link economies through trade", /offshor|outsourc|jobs|trade/],
    ["1", "Global marketing of products and brands, adapted to local tastes (glocalisation)", /brand|market|glocal/],
    ["1", "Extension: this spreads consumer culture and creates global flows of goods, money and ideas", /culture|flows|westernis|westerniz|ideas/]],
   model:"Investment: TNCs invest directly in other countries (FDI), building factories and offices and organising global supply chains. Offshoring and outsourcing link economies together and create jobs, as in Apple's supply chains in East Asia.\nMarketing: TNCs sell standardised brands worldwide, adapted to local tastes (glocalisation, e.g. McDonald's menus), which spreads consumer culture and increases flows of goods, money and ideas.",
   tip:"Develop each way with an extension: the consequence or an example."},
  {m:8, q:"Explain why some places remain “switched off” from globalisation.", lv:L8, ms:[
    ["•", "Physical isolation: landlocked, mountainous, remote or with a harsh climate", /landlock|remote|mountain|climate|isolat|desert/],
    ["•", "Political factors: conflict, weak governance, corruption or deliberate isolation (e.g. North Korea)", /conflict|\bwars?\b|corrupt|governance|north korea|political/],
    ["•", "Lack of infrastructure: transport, power and internet access (the digital divide)", /infrastructure|internet|digital|transport|electricity/],
    ["•", "Economic factors: low skills, little investment, poverty, dependence on primary products", /skill|educat|investment|poverty|primary/],
    ["•", "Specific examples, e.g. the Sahel, Afghanistan, rural areas within countries", /sahel|afghanistan|chad|niger|somalia|rural/],
    ["•", "Places can be switched off within countries too, not just whole countries", /within|regions|uneven/]],
   model:"A strong answer could explain:\n• Physical barriers: landlocked or remote areas such as the Sahel have high transport costs, and harsh climates limit farming and investment.\n• Political barriers: conflict and weak governance put off investors (e.g. Afghanistan); some states isolate themselves (North Korea).\n• Infrastructure: poor roads, power supply and internet access (the digital divide) keep places off global networks.\n• Economic barriers: low education levels and dependence on primary products mean few links to global supply chains.\n• Scale: even connected countries have switched-off regions, such as remote rural areas.",
   tip:"Use “switched off” and the digital divide, and give examples at more than one scale."},
  {m:12, q:"Evaluate the view that the costs of globalisation outweigh its benefits.", lv:L12, ms:[
    ["•", "Benefits: economic growth, jobs and poverty reduction (e.g. China)", /growth|poverty|jobs|china|india/],
    ["•", "Benefits: cheaper goods, access to technology, spread of ideas and culture", /cheap|technolog|ideas|access/],
    ["•", "Costs: inequality within and between countries; deindustrialisation in older industrial areas", /inequal|gap|deindustrial|rust belt/],
    ["•", "Costs: exploitative working conditions, e.g. the Rana Plaza collapse in Bangladesh (2013)", /rana plaza|sweatshop|exploit|working conditions|bangladesh/],
    ["•", "Costs: environmental damage, and loss of cultural identity", /environment|pollut|emission|cultur|identity/],
    ["•", "Responses: protectionism, nationalism, ethical trade, localism", /protectionis|nationalis|fair trade|ethical|localis/],
    ["•", "It depends on the place and the group; a supported conclusion", /depend|winners|losers|overall|conclu/]],
   model:"A strong answer could:\n• Weigh the benefits: global trade and investment have driven rapid growth and lifted hundreds of millions out of poverty, especially in China. Consumers get cheaper goods, and ideas and technology spread quickly.\n• Weigh the costs: inequality has grown within many countries; older industrial regions suffered deindustrialisation; workers in global supply chains can face dangerous conditions (the Rana Plaza collapse in 2013 killed over 1,100 people); emissions and resource use have grown; local cultures can be eroded.\n• Recognise winners and losers: the balance differs between countries, regions and social groups.\n• Note the responses: backlash through protectionism and nationalism, and efforts such as fair trade and ethical sourcing.\n• Conclude: overall the benefits have been large, but unevenly shared, so for some places and groups the costs have outweighed them.",
   tip:"Ask “costs and benefits for whom?” Using players and places is what lifts the evaluation."}],

 "ge-shaping-places":[
  {m:4, v:RE, q:"Explain two reasons why some places need regeneration.", ms:[
    ["1", "Economic decline, e.g. deindustrialisation: factories, docks or mines close", /deindustrial|economic|factor(y|ies)|closure|decline/],
    ["1", "Extension: unemployment rises, incomes fall and services close, creating a spiral of decline", /unemploy|income|spiral|services/],
    ["1", "Physical decline: derelict buildings, poor-quality housing or contaminated land", /derelict|housing|contaminat|brownfield|abandon/],
    ["1", "Extension: the area's image suffers, putting off investors and new residents", /image|investor|investment|perception|reputation/]],
   model:"Economic decline: when major employers close, often through deindustrialisation (e.g. the closure of London's docks), unemployment rises and spending falls, so shops and services close too: a spiral of decline.\nPhysical decline: empty buildings, poor housing and contaminated land make the area unattractive. Its image suffers, which puts off investors and new residents, so decline continues without intervention.",
   tip:"Show why the problem keeps going without help: that is the case for regeneration."},
  {m:8, v:RE, q:"Explain why different stakeholders might judge the success of a regeneration project in different ways.", lv:L8, ms:[
    ["•", "Local residents: housing, jobs, services; worries about rising rents and displacement (gentrification)", /resident|gentrif|rent|displac|afford/],
    ["•", "Businesses and developers: profit, footfall, land values", /business|developer|profit|footfall|land value/],
    ["•", "Local and national government: employment, tax revenue, reduced deprivation, image", /government|council|tax|deprivation/],
    ["•", "Different measures: income, employment, Index of Multiple Deprivation, life expectancy, environmental quality", /index|imd|measure|life expectancy|environment/],
    ["•", "Different timescales: short-term construction versus long-term change", /short|long.?term|time/],
    ["•", "Specific examples, e.g. London Docklands, the Olympic Park at Stratford", /docklands|stratford|olympic|liverpool|salford|manchester|cardiff/]],
   model:"A strong answer could explain:\n• Stakeholders have different priorities. Long-term residents may judge success by affordable housing and local jobs, and may see rising rents and displacement (gentrification) as failure, as some did after the London Docklands redevelopment and around the Olympic Park in Stratford.\n• Developers and businesses judge it by profit, footfall and land values; councils and government by jobs, tax revenue and falling deprivation.\n• Different measures (income, Index of Multiple Deprivation, life expectancy, environmental quality) can tell different stories.\n• Timescales matter: early gains in construction jobs may not last.",
   tip:"Name the stakeholders and give each one's criteria for success: that structure gets you to Level 3."},
  {m:12, v:RE, q:"Evaluate the importance of rebranding in the success of regeneration.", lv:L12, ms:[
    ["•", "What rebranding is: changing a place's image to attract investment, visitors and residents", /image|perception|identity|brand/],
    ["•", "Culture-led and event-led rebranding, e.g. Liverpool European Capital of Culture 2008, London 2012", /liverpool|capital of culture|olympic|2012|culture/],
    ["•", "Other strategies: heritage, sport, retail, tourism, rural diversification", /heritage|retail|tourism|sport|rural|diversif/],
    ["•", "Benefits: investment, tourism, jobs, civic pride", /investment|jobs|pride|tourist/],
    ["•", "Limits: gentrification, benefits not shared, superficial if the economy doesn't change", /gentrif|not shared|superficial|inequal|leak/],
    ["•", "Other factors: government policy and funding, infrastructure, transport links, local involvement", /funding|policy|infrastructure|transport|bottom.?up|community/],
    ["•", "A supported conclusion", /overall|conclu|therefore/]],
   model:"A strong answer could:\n• Define rebranding: changing a place's image to attract investment, visitors and new residents.\n• Show its importance: Liverpool's year as European Capital of Culture in 2008 brought visitors and investment and changed perceptions; London 2012 rebranded Stratford.\n• Weigh other factors: government funding and policy, transport links (e.g. new rail lines) and real economic change, such as new jobs, often matter more. Rebranding without them can be superficial.\n• Consider who benefits: rising property prices can displace existing residents (gentrification), so success for the place may not be success for its people.\n• Conclude: rebranding is an important catalyst, but it succeeds only alongside investment, infrastructure and involvement of local people.",
   tip:"Treat rebranding as one factor among several, and compare its importance with the others."},
  {m:4, v:DI, q:"Explain two reasons why some places experience rapid demographic change.", ms:[
    ["1", "International migration, e.g. economic migrants attracted by jobs in cities", /international|migra|immigra/],
    ["1", "Extension: migrants are often young adults, which changes the age structure and raises birth rates", /young|age structure|birth/],
    ["1", "Internal migration: young people move to cities for work or study, while older people retire to rural or coastal areas (counter-urbanisation)", /internal|urban|rural|retire|students|counter/],
    ["1", "Extension: this can make some places younger and more diverse, and others older", /younger|older|ageing|aging|divers/]],
   model:"International migration: cities with many jobs (e.g. London) attract migrants, often young adults, which makes the population younger and more ethnically diverse, and can raise birth rates.\nInternal migration: young people move to cities for university and work, while many older people retire to rural or coastal areas. Some places become younger and more diverse, others older.",
   tip:"Give the cause, then its demographic effect, for each reason."},
  {m:8, v:DI, q:"Explain why people can see the same place in different ways.", lv:L8, ms:[
    ["•", "Personal characteristics: age, gender, ethnicity, sexuality, religion, income", /\bage\b|ageing|gender|ethnic|religio|sexual|income/],
    ["•", "Insiders and outsiders: how long someone has lived there; their lived experience", /insider|outsider|lived experience|length of|(lived|been|living).{0,20}(long|all their li|years)/],
    ["•", "Representation: media, films, adverts, statistics (formal and informal)", /media|film|tv|advert|representation|statistic/],
    ["•", "Memories, attachment and sense of place", /memor|attachment|sense of place|belong/],
    ["•", "Perceptions can differ from reality, e.g. the “rural idyll”", /idyll|reality|stereotype/],
    ["•", "Specific examples", /london|town|village|city|suburb/]],
   model:"A strong answer could explain:\n• Identity shapes experience: age, gender, ethnicity, sexuality and religion affect how safe, welcoming or familiar a place feels.\n• Insiders who have lived somewhere a long time see it through memories and attachment; outsiders rely more on representations.\n• Representations differ: media coverage, films and adverts create images (e.g. the “rural idyll” of the countryside) that may not match statistics or lived experience.\n• So the same street may feel like home to one person and threatening to another.",
   tip:"Use the terms lived experience, insider/outsider and representation."},
  {m:12, v:DI, q:"Evaluate the extent to which demographic change leads to tension in communities.", lv:L12, ms:[
    ["•", "Cultural change: new languages, religions and shops can change the feel of a place", /cultur|religio|language|identity/],
    ["•", "Competition for jobs, housing and services, real or perceived", /jobs|housing|services|compet/],
    ["•", "Segregation and lack of contact between groups", /segregat|contact|parallel/],
    ["•", "Positive outcomes: diversity, regeneration, new businesses, integration", /divers|integrat|regenerat|business|positive/],
    ["•", "Role of the media, politics and policy in creating or easing tension", /media|politic|policy|government/],
    ["•", "It varies with the speed of change and the place; a supported conclusion", /\bspeed|\brate of|\bpace\b|depend|overall|conclu/]],
   model:"A strong answer could:\n• Explain how tension arises: rapid change in the ethnic or age mix can bring competition (real or perceived) for jobs, housing and services, and some residents feel their place's identity is being lost.\n• Recognise segregation: tension is greater where groups live separately with little contact.\n• Balance it: many diverse places have strong community cohesion, and migrants often revive declining high streets and services.\n• Consider other factors: the speed of change, local economic conditions, media coverage, and policies that support integration.\n• Conclude: demographic change can lead to tension, especially when fast and during economic hardship, but it is not inevitable.",
   tip:"“To what extent” needs a clear judgement, and a reason why the answer varies between places."}],

 "ge-superpowers":[
  {m:4, q:"Explain two ways in which a country can use soft power.", ms:[
    ["1", "Culture: films, music, sport and media spread positive images (e.g. Hollywood, K-pop)", /cultur|film|music|hollywood|media|\bsport/],
    ["1", "Extension: this makes other countries more likely to share its values and support it", /values|attract|support|influence/],
    ["1", "Diplomacy, aid and international organisations build alliances", /diploma|\baid\b|alliance|\bun\b|united nations|\bngos?\b|\bigos?\b/],
    ["1", "Extension: others are persuaded rather than forced, e.g. through education scholarships or development aid", /persua|without force|scholarship|universit|educat/]],
   model:"Culture: a country's films, music and brands (Hollywood, K-pop) spread its values and make it attractive, so others are more willing to support it.\nDiplomacy and aid: development aid, scholarships and leading roles in international organisations build goodwill and alliances, persuading other countries rather than forcing them.",
   tip:"Contrast soft power (persuasion, attraction) with hard power (military or economic force)."},
  {m:8, q:"Explain how emerging powers are changing the global balance of power.", lv:L8, ms:[
    ["•", "Economic growth of emerging powers such as China, India and the other BRICS countries", /china|india|brics|brazil|russia|emerging/],
    ["•", "China's investment overseas, e.g. the Belt and Road Initiative and investment in Africa", /belt and road|\bbri\b|africa|invest/],
    ["•", "New institutions, e.g. the New Development Bank and the Asian Infrastructure Investment Bank", /new development bank|aiib|asian infrastructure|institution/],
    ["•", "Growing military power and influence, e.g. in the South China Sea", /military|navy|south china sea/],
    ["•", "A shift from unipolar to a more multipolar world", /multipolar|unipolar|bipolar|hegemon/],
    ["•", "Limits: emerging powers face inequality, ageing populations and other internal challenges", /limit|challenge|inequal|ageing|aging|corrupt/]],
   model:"A strong answer could explain:\n• Economic weight: China and India's rapid growth has shifted global output and trade towards Asia.\n• Global investment: China's Belt and Road Initiative builds ports, railways and other infrastructure across Asia, Africa and Europe, creating economic and political influence.\n• New institutions: the BRICS' New Development Bank and the Asian Infrastructure Investment Bank offer alternatives to the Western-led IMF and World Bank.\n• Military reach: growing spending and a presence in places such as the South China Sea.\n• The result is a move from US dominance (unipolar) towards a multipolar world, though emerging powers face their own internal challenges.",
   tip:"Link each change to its effect on who holds power: that link is the explanation."},
  {m:12, q:"Evaluate the extent to which superpowers dominate global governance.", lv:L12, ms:[
    ["•", "UN Security Council: the five permanent members hold vetoes", /security council|veto|p5|permanent/],
    ["•", "IMF and World Bank: voting shares favour the USA and Europe (the US share can block major IMF decisions)", /imf|world bank|voting/],
    ["•", "Military alliances such as NATO, and other IGOs such as the WTO", /nato|wto|alliance/],
    ["•", "Emerging powers gaining influence: G20, BRICS institutions", /g20|brics|emerging/],
    ["•", "Limits: global agreements need consensus (e.g. climate talks); non-state players such as TNCs and NGOs", /consensus|climate|paris|\btncs?\b|\bngos?\b|non.?state/],
    ["•", "A supported conclusion", /overall|conclu|therefore/]],
   model:"A strong answer could:\n• Show domination: the five permanent members of the UN Security Council can veto any resolution; IMF and World Bank voting shares favour the USA and Europe (the US share is large enough to block major IMF decisions); NATO extends US influence.\n• Show the limits: emerging powers have more say through the G20 and BRICS institutions; global agreements such as the Paris climate agreement need many countries to agree; vetoes can paralyse the UN (e.g. over Syria).\n• Consider non-state players: TNCs, NGOs and financial markets shape global rules too.\n• Conclude: superpowers still dominate the main institutions, but that dominance is being diluted as power spreads.",
   tip:"Use specific institutions and their rules as evidence, not general claims."}],

 "ge-global-development-and-connections":[
  {m:4, v:HE, q:"Explain two ways of measuring development other than GDP per person.", ms:[
    ["1", "The Human Development Index (HDI)", /hdi|human development/],
    ["1", "Extension: it combines life expectancy, education and income, so it shows more than wealth", /life expectancy|education|combin|schooling/],
    ["1", "A second measure, e.g. the Gini coefficient, or a human rights or freedom index", /gini|human rights|freedom|corruption|gender/],
    ["1", "Extension: e.g. the Gini coefficient shows inequality, which an average like GDP per person hides", /inequal|hides|average|distribution/]],
   model:"The Human Development Index combines life expectancy, years of schooling and income per person, so it measures well-being and not just wealth.\nThe Gini coefficient measures income inequality (0 = equal, 1 = unequal). A country with high GDP per person can still have many people in poverty, which an average hides.",
   tip:"For each measure, say what it shows that GDP per person misses."},
  {m:8, v:HE, q:"Explain why there are variations in human rights between countries.", lv:L8, ms:[
    ["•", "Type of government: democracies vs authoritarian states; the rule of law", /democra|authoritarian|dictator|rule of law|government/],
    ["•", "Corruption and weak institutions", /corrupt|institution|governance/],
    ["•", "Cultural and religious norms, e.g. women's rights", /cultur|religio|women|gender/],
    ["•", "Conflict and instability", /conflict|\bwars?\b|civil war|instabil/],
    ["•", "Development: wealth affects education, healthcare and legal systems", /develop|wealth|poverty|education|health/],
    ["•", "Signing and following international agreements: UDHR, ECHR", /udhr|universal declaration|echr|convention|treaty/]],
   model:"A strong answer could explain:\n• Governance: democracies with independent courts and a free press tend to protect rights; authoritarian governments may restrict free speech and political opposition.\n• Corruption and weak institutions mean laws exist on paper but are not enforced.\n• Culture and religion shape norms, for example on women's rights.\n• Conflict breaks down protection of rights.\n• Development: poorer countries may lack resources for education, healthcare and justice systems.\n• International commitments: signing the UDHR or the ECHR means little without enforcement.",
   tip:"Explain the mechanism (how a factor affects rights), not just the factor."},
  {m:12, v:HE, q:"Evaluate the success of military intervention in improving human rights.", lv:L12, ms:[
    ["•", "Examples of intervention: Iraq (2003), Afghanistan (2001–21), Libya (2011), Sierra Leone (2000)", /iraq|afghanistan|libya|sierra leone|kosovo/],
    ["•", "Successes: ending violence or removing abusive regimes; Sierra Leone is often seen as a success", /success|remov|ended|stabil/],
    ["•", "Failures: civilian deaths, instability, insurgency, refugees", /civilian|insurgen|instabil|refugee|death/],
    ["•", "Measuring success: short-term vs long-term; indicators such as HDI or rights indices", /short|long.?term|measure|indicator/],
    ["•", "Alternatives: development aid, sanctions, diplomacy", /\baid\b|sanction|diploma/],
    ["•", "A supported conclusion", /overall|conclu|therefore/]],
   model:"A strong answer could:\n• Show some success: the UK intervention in Sierra Leone (2000) helped end a brutal civil war and is often judged a success; intervention in Kosovo (1999) stopped ethnic cleansing.\n• Show failures: in Iraq (2003) and Libya (2011), regimes were removed but instability, civilian deaths and insurgency followed; in Afghanistan, gains in women's education were largely reversed after 2021.\n• Discuss measurement: short-term security vs long-term rights; who judges success.\n• Compare alternatives: development aid, sanctions and diplomacy.\n• Conclude: military intervention can stop immediate abuses, but lasting improvement in rights depends on rebuilding governance, which has rarely succeeded.",
   tip:"Use contrasting examples. A single case can't support an evaluation."},
  {m:4, v:MI, q:"Explain two reasons why international migration has increased.", ms:[
    ["1", "Globalisation: cheaper, faster transport and communications", /transport|communicat|globali|cheap|internet/],
    ["1", "Extension: people learn about opportunities abroad and keep in touch with networks of family who moved before", /network|family|information|opportunit/],
    ["1", "Economic differences: higher wages and jobs in richer countries pull migrants", /wage|job|economic|income/],
    ["1", "Extension, or another reason: conflict and persecution push refugees; free movement agreements (e.g. the EU)", /conflict|refugee|persecut|\beu\b|free movement|schengen/]],
   model:"Globalisation: cheaper air travel and the internet make it easier to learn about opportunities abroad and to keep in touch with family, so migration networks grow.\nEconomic differences: big gaps in wages and job opportunities pull workers to richer countries; free movement agreements, such as within the EU, make moving easier. Conflict and persecution also push people to flee as refugees.",
   tip:"Push and pull factors are a good structure; add the role of globalisation for development."},
  {m:8, v:MI, q:"Explain how nationalism can challenge the sovereignty of states.", lv:L8, ms:[
    ["•", "Nations and states: a nation is a people with a shared identity, a state is a territory with a government; they don't always match", /nation.{0,60}\bstate|\bstate.{0,60}nation/],
    ["•", "Separatist movements, e.g. Catalonia (2017 referendum), Scotland (2014 referendum)", /catalonia|scotland|separatis|independence|referendum/],
    ["•", "Stateless nations, e.g. the Kurds and the Palestinians", /kurd|palestin|stateless/],
    ["•", "Conflict over borders and territory", /border|territor|conflict/],
    ["•", "Nationalism can also strengthen sovereignty, e.g. Brexit (“take back control”)", /brexit|control|strengthen/],
    ["•", "Effects of globalisation and migration on national identity", /globali|migra|identity/]],
   model:"A strong answer could explain:\n• Nations (peoples with a shared identity) and states (territories with a government) do not always match, so nationalism can split a state.\n• Separatist movements challenge sovereignty, e.g. Catalonia's 2017 independence referendum and Scotland's 2014 referendum.\n• Stateless nations such as the Kurds, spread across Turkey, Iraq, Syria and Iran, challenge the borders of several states.\n• Border disputes can lead to conflict.\n• Nationalism can also reinforce state sovereignty against international bodies, as in the Brexit campaign.",
   tip:"Distinguish nation from state at the start: it makes the rest of the answer clearer."},
  {m:12, v:MI, q:"Evaluate the view that global organisations have been successful in reducing conflict.", lv:L12, ms:[
    ["•", "UN peacekeeping successes, e.g. Sierra Leone, Liberia, and the EU as a peace project", /peacekeep|sierra leone|liberia|\beu\b|european union/],
    ["•", "Failures, e.g. Rwanda (1994), Srebrenica (1995)", /rwanda|srebrenica|bosnia|fail/],
    ["•", "Security Council vetoes block action, e.g. over Syria", /veto|security council|syria/],
    ["•", "NATO and regional bodies (e.g. the African Union)", /nato|african union|\bau\b/],
    ["•", "Economic organisations (IMF, World Bank, WTO) may reduce or increase tension", /imf|world bank|wto|economic/],
    ["•", "A supported conclusion", /overall|conclu|therefore/]],
   model:"A strong answer could:\n• Show success: UN peacekeeping helped end wars in Sierra Leone and Liberia; European integration has helped keep the peace between its members since the 1950s.\n• Show failure: the UN failed to prevent genocide in Rwanda (1994) and the Srebrenica massacre (1995); Security Council vetoes have blocked action over Syria.\n• Consider other organisations: NATO deters attacks on its members but its interventions are contested; economic bodies may ease or worsen tension through their conditions.\n• Conclude: global organisations have reduced some conflicts, especially where the major powers agree, but their success is limited by vetoes, funding and political will.",
   tip:"Balance successes and failures with named examples and dates."}],

 "ge-synoptic-investigation-skills":[
  {m:4, q:"The population of a city grew from 2.1 million in 1990 to 7.6 million in 2020.\nCalculate the percentage increase, and suggest two reasons for this growth.", ms:[
    ["1", "(7.6 − 2.1) ÷ 2.1 × 100", /5\.5\/2\.1|\(7\.6-2\.1\)\/2\.1/],
    ["1", "262% (accept 261.9%)", /26[12]/],
    ["1", "Rural–urban migration: push factors in the countryside and pull factors in the city (jobs, services)", /migra|rural|push|pull/],
    ["1", "Natural increase: migrants are often young adults, so birth rates are high", /natural increase|birth|young/]],
   model:"Increase = (7.6 − 2.1) ÷ 2.1 × 100 = 262%\nRural–urban migration: people move from the countryside for jobs and better services (pull) and to escape poverty or poor harvests (push).\nNatural increase: many migrants are young adults, so the birth rate in the city is high.",
   tip:"Show your working for percentage change: (new − old) ÷ old × 100."},
  {m:4, q:"A student finds a Spearman's rank correlation coefficient of 0.82 between distance downstream and channel width at 12 sites.\nExplain what this result shows and how the student should test whether it is significant.", ms:[
    ["1", "A strong positive correlation", /strong positive|positive/],
    ["1", "Channel width tends to increase with distance downstream", /increase|wider|width/],
    ["1", "Compare the value with the critical value for n = 12 at a chosen significance level (e.g. 0.05)", /critical value|significance|0\.05|95/],
    ["1", "If 0.82 is greater, the result is significant: it is unlikely to be due to chance (reject the null hypothesis)", /chance|null|reject|significant/]],
   model:"0.82 is a strong positive correlation: further downstream, the channel tends to be wider.\nTo test significance, compare 0.82 with the critical value for 12 pairs at the 0.05 (95%) level. If 0.82 is higher, the correlation is significant: there is less than a 5% probability it happened by chance, so the null hypothesis of no relationship is rejected.\nCorrelation does not prove that distance causes the change.",
   tip:"Say what the number means in context, and remember: correlation is not causation."},
  {m:12, q:"A coastal town's cliffs are retreating by about 2 m a year. Evaluate which option would be the most sustainable way to manage the coast.", d:"Option 1: Hold the line: build a sea wall and rock armour (cost £15 million; protects 300 homes and the main road for about 50 years).\nOption 2: Managed realignment: let the sea flood low-lying farmland to create salt marsh (cost £4 million; 20 homes would need to be relocated).\nOption 3: No active intervention: let the cliffs erode naturally (no cost; 60 homes would be lost within 50 years).", lv:L12, ms:[
    ["•", "Uses the costs and numbers in the resource", /15|£4|300|60|20/],
    ["•", "Economic sustainability: cost against the value of what is protected (cost–benefit)", /cost.?benefit|per home|value for money|econom|afford/],
    ["•", "Social sustainability: homes, livelihoods, the community's views", /social|community|residents|families|livelihood|relocat/],
    ["•", "Environmental sustainability: habitats such as salt marsh, effects on sediment further along the coast", /habitat|salt marsh|environment|sediment|ecosystem/],
    ["•", "Players: residents, the council, the Environment Agency, farmers, conservation groups", /player|council|environment agency|farmer|stakeholder/],
    ["•", "Future uncertainty: sea-level rise and storms, and what happens after 50 years", /sea.?level|future|climate|storm|50 years/],
    ["•", "A clear, justified decision", /most sustainable|recommend|best option|overall|conclu/]],
   model:"A strong answer could:\n• Assess Option 1: protects the most homes and the road, so socially strong in the short term, but £15 million is expensive (£50,000 per home), the wall needs maintenance and may increase erosion further along the coast; sea-level rise may make it unaffordable after 50 years.\n• Assess Option 2: cheaper and works with natural processes; new salt marsh absorbs wave energy and creates habitat; but 20 families must move and farmers lose land, so it needs compensation and consultation.\n• Assess Option 3: no cost to public funds, but 60 homes lost is socially unacceptable without help, and the town's economy may suffer.\n• Consider players and the future: the Environment Agency and the council will weigh cost–benefit; climate change makes long-term protection less certain.\n• Decide: Option 2 is likely the most sustainable balance of economic, social and environmental factors, perhaps with limited hard defences for the road.",
   tip:"Use the figures in the resource, compare every option, and finish with a clear decision and why it beats the others."}],

 /* An AQA option (Contemporary urban environments) that Edexcel doesn't have */
 "ge-contemporary-urban-environments":[
  {m:4, q:"Explain why the centre of a large city is often warmer than the countryside around it.", ms:[
    ["1", "Dark surfaces such as tarmac and brick absorb heat in the day and release it slowly at night", /tarmac|concrete|brick|dark|absorb|albedo|surfaces?/],
    ["1", "Buildings, traffic and industry give out heat", /traffic|vehicle|heating|industr|air conditioning|give out|anthropogenic/],
    ["1", "There are few plants and little open water, so less heat is used up by evapotranspiration", /plants?|trees?|vegetation|evapo|transpir|green/],
    ["1", "Tall buildings trap heat between them and slow the wind that would carry it away", /tall|canyon|trap|wind/],
    ["1", "Pollution can form a layer that traps heat radiated from the ground", /pollution|smog|particulate|pollutant/]],
   model:"Dark surfaces such as tarmac and brick absorb heat during the day and release it slowly at night. Heating, traffic and industry also give out heat. There are few plants, so less heat is used up by evapotranspiration. Tall buildings trap heat between them and slow the wind that would carry it away.",
   tip:"The effect is strongest on calm, clear nights. If you use that, say why: there's little wind to carry the warm air away."},
  {m:4, q:"Outline how sustainable urban drainage systems (SuDS) reduce the risk of flooding in towns and cities.", ms:[
    ["1", "They copy natural drainage: water is slowed down and stored near where it falls", /natural|slow|stor/],
    ["1", "Permeable paving and swales let more water soak into the ground, so there is less surface runoff", /permeable|swale|infiltrat|soak/],
    ["1", "Green roofs and planting intercept rainfall and return it to the air by evapotranspiration", /green roof|intercept|evapotrans|plant/],
    ["1", "Ponds and wetlands hold water and release it slowly", /pond|wetland|basin|release/],
    ["1", "So water takes longer to reach the river (a longer lag time) and the peak discharge is lower", /lag time|peak|discharge|longer to reach/]],
   model:"SuDS copy natural drainage, slowing water down and storing it near where it falls. Permeable paving and swales let more water soak into the ground, so there is less surface runoff. Green roofs intercept rain and return some of it to the air. Ponds hold water and release it slowly. This gives a longer lag time and a lower peak discharge in the river, so flooding is less likely.",
   tip:"Finish the chain: say what the scheme does to infiltration or runoff, and then what that does to lag time and peak discharge."},
  {m:9, q:"“Gentrification does more harm than good to urban areas.”\nTo what extent do you agree with this view?", lv:L9, ms:[
    ["•", "What it is: wealthier people move into a run-down area and improve it, so property prices rise", /wealthier|richer|middle[- ]class|run-?down|property price/],
    ["•", "Economic benefits: investment, new businesses and jobs, more council tax", /invest|jobs?|business|tax/],
    ["•", "Environmental benefits: old buildings restored, less dereliction, better public spaces", /restor|renovat|derelict|building|public space/],
    ["•", "Social benefits: less crime, better services", /crime|services?|school/],
    ["•", "Harm: rents rise, so low-income residents and small shops are pushed out", /rent|afford|displac|pushed out|priced out/],
    ["•", "Harm: communities break up, and tension or segregation grows between newcomers and long-term residents", /communit|tension|segregat|divid|conflict/],
    ["•", "Examples used with detail, e.g. Notting Hill, Brixton, Shoreditch or Islington in London, or Harlem and Brooklyn in New York", /notting hill|brixton|shoreditch|islington|hackney|harlem|brooklyn|ancoats|london/],
    ["•", "A judgement: it depends who you are, and on how it's managed, e.g. with affordable housing", /depends|overall|extent|affordable housing|conclu/]],
   model:"A strong answer could:\n• Define gentrification: wealthier people move into a run-down area and improve it, so property prices rise. Set up the debate: good for a place isn't the same as good for everyone in it.\n• Argue that it helps: private investment restores old housing without much public money, brings new shops and jobs, and can cut crime and dereliction. Parts of Islington and Shoreditch went from decline to some of London's most wanted addresses.\n• Argue that it harms: rents and house prices rise faster than local wages, so low-income tenants and long-standing shops are priced out. Long-standing communities break up. In Brixton, protests have focused on market traders and social housing tenants losing their place.\n• Weigh it up: most of the benefits go to owners and newcomers, while most of the costs fall on renters.\n• Conclude: it improves the urban area but often harms its poorest residents, so I partly agree. How far it does harm depends on whether affordable housing is protected.",
   tip:"“To what extent” needs a clear position. Decide who gains and who loses, and use that to reach your judgement."}]
};
