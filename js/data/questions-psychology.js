/* Exam-style questions for A level Psychology (AQA topics), written for this site in the style of the
   papers and their mark schemes (they are not copied from real papers). Short answers have a mark for
   each point ("1"). Essays are marked by level: the points marked • are what a good answer is likely to
   include, and the level descriptors are this site's own summaries.
   v is the topic option a question belongs to. Keys are topic ids. Only ever ADD questions to the end of
   a list: saved marks follow each position. */
const L8 = [
 ["Level 4", 7, 8, "Accurate, detailed knowledge with effective evaluation. Clear, organised and focused, using specialist terms well."],
 ["Level 3", 5, 6, "Mostly accurate knowledge with some detail, and relevant evaluation. Mostly clear, with occasional lapses."],
 ["Level 2", 3, 4, "Some relevant knowledge, partly accurate, with limited evaluation. Lacks clarity in places."],
 ["Level 1", 1, 2, "Little relevant knowledge, with errors, and little or no evaluation."]];
const L16 = [
 ["Level 4", 13, 16, "Accurate, well-detailed knowledge with thorough, effective evaluation. Clear, well-organised and focused, using specialist terms throughout."],
 ["Level 3", 9, 12, "Mostly accurate knowledge with some detail, and relevant, generally effective evaluation. Mostly clear and organised, with some lapses."],
 ["Level 2", 5, 8, "Some relevant knowledge, partly accurate, with limited or partly effective evaluation. Lacks clarity and organisation in places."],
 ["Level 1", 1, 4, "Little relevant knowledge, with errors, and little or no effective evaluation. Poorly organised, with few specialist terms."]];
const O1 = "ps-option-1-relationships-gender-or-cognition-and-development",
      O2 = "ps-option-2-schizophrenia-eating-behaviour-or-stress",
      O3 = "ps-option-3-aggression-forensic-psychology-or-addiction";

export default {
 "ps-social-influence":[
  {m:3, q:"Outline Kelman's three types of conformity.", ms:[
    ["1", "Compliance: going along with the group in public, without changing your private view", /compliance/],
    ["1", "Identification: conforming because you value the group and want to belong, partly changing your view", /identification/],
    ["1", "Internalisation: genuinely accepting the group's view, in public and in private", /internalisation|internalization/]],
   model:"Compliance: going along with the majority in public while privately disagreeing. It's temporary and stops when the group isn't there.\nIdentification: conforming to a group you value and want to belong to, adopting its views at least while you're a member.\nInternalisation: genuinely accepting the group's view, so you change both your public behaviour and your private beliefs permanently.",
   tip:"For each type, say what happens to private beliefs: that's what separates them."},
  {m:4, q:"Sam vapes when out with friends, but when alone says he thinks vaping is stupid.\nIdentify the type of conformity Sam shows, and use normative social influence to explain it.", ms:[
    ["1", "Compliance", /compliance/],
    ["1", "He conforms in public but not in private (he still thinks it's stupid)", /public|privat|still (thinks|believes)|(view|opinion|belief|mind)[^.]{0,30}(hasn'?t|not|same|unchanged)|doesn'?t (really )?(agree|believe)/],
    ["1", "Normative social influence: a desire to be liked and accepted by the group", /liked|accept|belong/],
    ["1", "Sam fears rejection or ridicule from his friends if he doesn't vape", /reject|ridicul|left out|fear/]],
   model:"Sam shows compliance: he vapes in public with his friends, but his private view hasn't changed, because alone he says vaping is stupid. This is explained by normative social influence: Sam wants to be liked and accepted by his friends, and fears being rejected or mocked if he's the only one who doesn't vape.",
   tip:"Application questions need the scenario in your answer. Use Sam's name and details."},
  {m:16, q:"Discuss research into situational variables affecting obedience.", lv:L16, ms:[
    ["•", "Proximity: obedience fell to 40% when teacher and learner were in the same room, and 30% in the touch-proximity version", /proximity|40/],
    ["•", "Location: in a run-down office block obedience fell to 47.5%, as the setting seemed less legitimate", /location|47\.5|office/],
    ["•", "Uniform: obedience fell to 20% when the experimenter was replaced by an 'ordinary member of the public'", /uniform|20%|20 ?per/],
    ["•", "Support from other research, e.g. Bickman's field study of uniform (guard vs milkman vs civilian)", /bickman|hofling|field/],
    ["•", "Lab control: one variable changed at a time, showing cause and effect", /controlled|one variable|cause and effect/],
    ["•", "Low mundane realism / demand characteristics: some may have guessed the shocks were fake (Orne and Holland)", /demand|fake|realism|orne/],
    ["•", "Cross-cultural replication (e.g. Miranda et al.) and the situational explanation being used to excuse behaviour (Mandel)", /cultur|mandel|excuse/]],
   model:"A strong answer could:\n• Describe Milgram's variations: obedience to 450 V fell from 65% to 40% when teacher and learner were in the same room, and to 30% when the teacher pressed the learner's hand onto a plate. In a run-down office block it fell to 47.5%, and when the experimenter was an 'ordinary member of the public' rather than in a lab coat, it fell to 20%.\n• Evaluate: Bickman's field study supports the effect of uniform: people obeyed a guard more than a milkman or civilian. The variations were well controlled, changing one variable at a time, so cause and effect can be inferred.\n• But Orne and Holland argued participants may have seen through the set-up, especially in the 'ordinary person' variation, so results could reflect demand characteristics rather than real obedience.\n• Cross-cultural replications found similar patterns, which supports generalisation. Mandel argued the situational explanation can excuse people's responsibility for their actions.",
   tip:"Give real numbers from the variations. Then for each evaluation point, explain why it matters."},
  {m:4, q:"Explain how minority influence can lead to social change. Use an example.", ms:[
    ["1", "The minority draws attention to an issue (e.g. the suffragettes)", /attention|suffragette|rosa parks|civil rights|\baware|notice|votes for women/],
    ["1", "Consistency over time makes people think about it more deeply (deeper processing)", /consisten|deeper/],
    ["1", "The augmentation principle: personal risk makes the message more convincing", /augmentation|risk/],
    ["1", "A snowball effect as more people convert; eventually social cryptomnesia (people forget where the idea came from)", /snowball|cryptomnesia/]],
   model:"The suffragettes drew attention to an issue the majority hadn't considered: votes for women. They were consistent, repeating the same message over many years, which made people think about it more deeply. They risked prison and their lives (the augmentation principle), which made their message more convincing. Gradually more people converted, a snowball effect, until it became the majority view and the law changed. Social cryptomnesia then means people remember the change but forget who caused it.",
   tip:"Use one example all the way through, linking each stage to it."}],

 "ps-memory":[
  {m:6, q:"Outline the multi-store model of memory.", ms:[
    ["1", "Sensory register: receives information from each sense; very brief (under half a second); huge capacity", /sensory register/],
    ["1", "Attention passes information to short-term memory", /attention/],
    ["1", "STM: capacity about 7 ± 2 items, duration 18–30 seconds, mainly acoustic coding", /7|18|acoustic/],
    ["1", "Maintenance rehearsal transfers information to long-term memory", /rehears/],
    ["1", "LTM: potentially unlimited capacity, lifetime duration, mainly semantic coding", /unlimited|semantic|lifetime/],
    ["1", "Retrieval brings information back from LTM into STM", /retriev/]],
   model:"The multi-store model (Atkinson and Shiffrin) describes three stores. The sensory register holds information from each sense for under half a second; it has a huge capacity. Information we pay attention to passes into short-term memory, which holds about 7 ± 2 items for 18–30 seconds, mainly coded acoustically. Maintenance rehearsal transfers information into long-term memory, which has potentially unlimited capacity, can last a lifetime and is mainly coded semantically. To be used, information is retrieved from LTM back into STM.",
   tip:"Name each store, its capacity, duration and coding, and the arrows between them."},
  {m:4, q:"Describe the four main techniques of the cognitive interview.", ms:[
    ["1", "Report everything, even details that seem unimportant", /report everything/],
    ["1", "Reinstate the context: mentally return to the scene, including feelings", /reinstate|context/],
    ["1", "Reverse the order: recall events in a different order", /reverse/],
    ["1", "Change perspective: recall from another person's point of view", /perspective/]],
   model:"Report everything: witnesses include every detail, even ones that seem trivial, as they may trigger other memories.\nReinstate the context: the witness mentally returns to the scene, including the weather and how they felt.\nReverse the order: events are recalled in a different order, so the witness can't rely on expectations (schemas).\nChange perspective: the witness recalls the event from another person's point of view.",
   tip:"Give a reason each technique works: it often turns a list into full marks."},
  {m:16, q:"Discuss research into the effect of misleading information on eyewitness testimony.", lv:L16, ms:[
    ["•", "Loftus and Palmer (1974): 'smashed' gave higher speed estimates (40.5 mph) than 'contacted' (31.8 mph)", /loftus|smashed|40\.5/],
    ["•", "Follow-up: those who heard 'smashed' were more likely to report broken glass, suggesting the memory itself changed", /broken glass|memory (itself )?(changed|altered)|substitution/],
    ["•", "Response bias explanation: the wording affects the answer, not the memory", /response bias/],
    ["•", "Post-event discussion: Gabbert et al. found 71% of witnesses reported details they hadn't seen (memory conformity)", /gabbert|71|post.?event/],
    ["•", "Lab studies with film clips lack the emotion of real events; Foster et al. found real consequences improve accuracy", /film|emotion|real|foster/],
    ["•", "Yuille and Cutshall: real witnesses resisted misleading questions", /yuille|cutshall/],
    ["•", "Practical application to police interviewing and the cognitive interview", /police|application|cognitive interview/]],
   model:"A strong answer could:\n• Describe Loftus and Palmer (1974): 45 students watched clips of car crashes. When asked how fast the cars were going when they 'smashed', the mean estimate was 40.5 mph; with 'contacted' it was 31.8 mph. In a second experiment with 150 students, 32% of the 'smashed' group said a week later that they had seen broken glass, though there was none (14% of the 'hit' group did), suggesting the leading question changed the memory itself (substitution) rather than causing a response bias.\n• Describe post-event discussion: Gabbert et al. found 71% of participants reported details they could only have learned from discussing with another witness.\n• Evaluate: lab studies using film clips lack the stress and consequences of real crimes. Foster et al. found witnesses are more accurate when they believe their answer matters. Yuille and Cutshall found real witnesses to a shooting resisted misleading questions months later.\n• The research has a valuable application: police are trained to avoid leading questions, and the cognitive interview was developed from it.",
   tip:"Evaluate with studies, not just adjectives: 'low ecological validity' needs a reason and a consequence."}],

 "ps-attachment":[
  {m:4, q:"Outline the procedure and findings of Ainsworth's Strange Situation.", ms:[
    ["1", "A controlled observation in a lab playroom, with eight episodes of about 3 minutes", /eight|8 episodes|controlled observation|three minutes|3 min/],
    ["1", "The caregiver leaves and returns, and a stranger enters, testing separation anxiety, stranger anxiety and reunion behaviour", /separation|stranger|reunion/],
    ["1", "Behaviours recorded include proximity seeking and exploration (secure base)", /proximity|explor|secure base/],
    ["1", "Findings: secure about 66%, insecure-avoidant about 22%, insecure-resistant about 12%", /66|secure/]],
   model:"The Strange Situation is a controlled observation in a lab playroom with eight episodes of about three minutes each. The caregiver and infant enter; a stranger joins them; the caregiver leaves the infant with the stranger, then returns; the infant is left alone; and so on. Observers record proximity seeking, exploration using the caregiver as a secure base, stranger anxiety, separation anxiety and reunion behaviour.\nAinsworth found 66% of infants were securely attached, 22% insecure-avoidant and 12% insecure-resistant.",
   tip:"The five behaviours observed are a regular 5-mark question on their own."},
  {m:4, q:"Outline Bowlby's monotropic theory of attachment.", ms:[
    ["1", "Monotropy: one primary attachment figure matters more than others", /one (primary|special|main|particular)|single (attachment|person|figure)|more (important|than)|matters more|most important/],
    ["1", "A critical period: attachment must form by about 2½ years, or it may never form properly", /critical period|2/],
    ["1", "Social releasers (e.g. smiling, crying) trigger caregiving: attachment is innate and adaptive", /social releaser|innate|adaptive/],
    ["1", "The internal working model: the first attachment becomes a template for later relationships", /internal working model|template/]],
   model:"Bowlby argued attachment is innate and adaptive, because it keeps the infant close to a caregiver. Monotropy: the infant forms one special attachment, usually to the mother, which matters more than any other. Babies have social releasers, such as smiling and crying, that trigger caregiving. There's a critical period, up to about 2½ years, after which attachment is much harder to form. The first attachment creates an internal working model, a template for later relationships.",
   tip:"Monotropy, critical period, social releasers, internal working model: four terms, four marks."},
  {m:16, q:"Discuss the learning theory explanation of attachment.", lv:L16, ms:[
    ["•", "Classical conditioning: food (UCS) produces pleasure (UCR); the caregiver (NS) paired with food becomes a CS producing pleasure", /classical|ucs|unconditioned/],
    ["•", "Operant conditioning: crying is reinforced by the caregiver's response; hunger creates a drive, and food reduces it (drive reduction)", /operant|drive|reinforce/],
    ["•", "The caregiver becomes a secondary reinforcer", /secondary reinforcer/],
    ["•", "Harlow: monkeys preferred a cloth mother to a wire mother that gave milk: comfort matters more than food", /harlow/],
    ["•", "Lorenz: goslings imprinted before feeding; Schaffer and Emerson: many infants attached most strongly to someone who didn't feed them", /lorenz|schaffer|emerson/],
    ["•", "Counterpoint: social learning (modelling of caregiving) may still play a part", /social learning|model/],
    ["•", "Reductionist: ignores reciprocity and interactional synchrony", /reductionis|reciprocity|synchrony/]],
   model:"A strong answer could:\n• Describe classical conditioning: food (UCS) produces pleasure (UCR). The caregiver (NS) is repeatedly present at feeding, so becomes a CS that produces pleasure on their own.\n• Describe operant conditioning: hunger is an uncomfortable drive. Being fed reduces it, so food is a primary reinforcer and the caregiver, linked with it, becomes a secondary reinforcer. The infant's crying is reinforced when the caregiver responds.\n• Evaluate: Harlow's monkeys clung to a cloth mother rather than a wire one that gave milk, so comfort, not food, drives attachment. Lorenz's goslings imprinted before any feeding. Schaffer and Emerson found 39% of infants' main attachment was not to the person who fed them.\n• Counterpoint: social learning, such as children modelling parents' affection, may still have a role.\n• It is reductionist, ignoring reciprocity and interactional synchrony, which research shows matter for attachment quality.",
   tip:"Every evaluation point here leads to one conclusion: food isn't the key factor. Say it."}],

 "ps-clinical-psychology":[
  {m:4, q:"Outline two definitions of abnormality.", ms:[
    ["1", "Statistical infrequency: behaviour that is numerically rare", /statistical|rare/],
    ["1", "e.g. an IQ below 70, found in about 2% of people", /iq|70|2%|example/],
    ["1", "Deviation from social norms: behaviour that breaks a society's unwritten rules", /social norms/],
    ["1", "e.g. antisocial personality disorder; norms vary between cultures and over time", /antisocial|cultur|time/]],
   model:"Statistical infrequency: behaviour is abnormal if it is rare, i.e. far from the average. For example, an IQ below 70 is found in only about 2% of people, which is one criterion for intellectual disability.\nDeviation from social norms: behaviour is abnormal if it breaks the unwritten rules of a society, for example the antisocial behaviour seen in antisocial personality disorder. What counts as a norm varies between cultures and over time.",
   tip:"Give an example for each definition: it's often worth a mark each."},
  {m:4, q:"Explain how the two-process model accounts for the development and maintenance of phobias.", ms:[
    ["1", "Acquisition by classical conditioning: a neutral stimulus is paired with a frightening unconditioned stimulus", /classical/],
    ["1", "e.g. Little Albert: a white rat paired with a loud noise came to produce fear", /little albert|white rat|loud noise/],
    ["1", "Maintenance by operant conditioning: avoiding the feared object reduces anxiety", /operant|avoid/],
    ["1", "This is negative reinforcement, so avoidance continues and the phobia isn't unlearned", /negative reinforcement/]],
   model:"Mowrer's two-process model: phobias are acquired by classical conditioning. A neutral stimulus is paired with an unconditioned stimulus that causes fear, so the neutral stimulus becomes a conditioned stimulus that triggers fear on its own. In the Little Albert study, a white rat was paired with a loud noise until Albert feared the rat.\nThey are maintained by operant conditioning: avoiding the feared object reduces anxiety, which is negative reinforcement. The person keeps avoiding it, so never learns it's harmless.",
   tip:"Two processes, two kinds of conditioning: label which does what."},
  {m:16, q:"Discuss the cognitive approach to explaining and treating depression.", lv:L16, ms:[
    ["•", "Beck's negative triad: negative views of the self, the world and the future", /triad|beck/],
    ["•", "Faulty information processing and negative self-schemas", /schema|faulty/],
    ["•", "Ellis's ABC model: activating event, irrational belief, consequence (e.g. 'musturbation')", /ellis|abc/],
    ["•", "CBT: identifying and challenging irrational thoughts, homework, behavioural activation", /cbt|challeng|homework/],
    ["•", "Support: research shows negative cognitions often come before depression (e.g. Cohen et al.)", /support|before|precede|cohen|grazioli/],
    ["•", "CBT is effective: March et al. found it as effective as antidepressants, and best combined", /march|effective/],
    ["•", "Limitations: doesn't explain all features (e.g. anger, hallucinations); may blame the client; needs motivation", /blame|anger|motivat|hallucinat/]],
   model:"A strong answer could:\n• Explain Beck's model: depressed people show faulty information processing, attending to the negative and ignoring the positive. Negative self-schemas lead them to interpret information about themselves negatively. The negative triad is a pessimistic view of the self, the world and the future.\n• Explain Ellis's ABC model: an activating event leads to an irrational belief, such as 'I must always succeed', which causes the emotional consequence of depression.\n• Describe CBT: the therapist helps the client identify negative thoughts, test them like hypotheses, and replace them; homework and behavioural activation build positive experiences.\n• Evaluate: research found negative cognitions measured in advance predicted later depression, supporting a cognitive cause. March et al. found CBT as effective as antidepressants for adolescents, and best combined with them. But it doesn't explain features such as anger or hallucinations, it can be seen as blaming the client for their situation, and severely depressed people may lack the motivation to engage.",
   tip:"Cover both the explanation and the treatment. Missing one caps the mark."},
  {m:4, q:"Explain how SSRIs are used to treat OCD.", ms:[
    ["1", "OCD is linked to low levels of serotonin", /low (levels of )?serotonin/],
    ["1", "SSRIs block the reuptake of serotonin into the presynaptic neurone", /reuptake/],
    ["1", "So serotonin stays in the synapse longer and keeps stimulating the postsynaptic neurone", /(pre|post)?synap|longer/],
    ["1", "Taken for 3–4 months, often alongside CBT", /cbt|month/]],
   model:"OCD is linked to low levels of serotonin, which may disrupt the worry circuit. SSRIs (e.g. fluoxetine) block the reuptake of serotonin into the presynaptic neurone, so it stays in the synapse longer and continues to stimulate the postsynaptic neurone. This normalises activity and reduces anxiety. Patients usually take them daily for 3–4 months to see an effect, often combined with CBT.",
   tip:"Say what 'reuptake' means: the neurotransmitter being reabsorbed by the presynaptic neurone."}],

 "ps-approaches-in-psychology":[
  {m:4, q:"Outline the four mediational processes in social learning theory.", ms:[
    ["1", "Attention: noticing the model's behaviour", /attention/],
    ["1", "Retention: remembering the behaviour", /retention/],
    ["1", "Motor reproduction: being physically able to perform it", /reproduction/],
    ["1", "Motivation: the will to perform it, often from vicarious reinforcement", /motivation/]],
   model:"Attention: the learner must notice the model's behaviour.\nRetention: they must store a memory of it.\nMotor reproduction: they must be physically able to perform it.\nMotivation: they must want to perform it, which depends on whether they expect it to be rewarded, often from seeing the model rewarded (vicarious reinforcement).",
   tip:"Attention and retention come before learning; reproduction and motivation decide performance."},
  {m:3, q:"Explain the difference between positive reinforcement, negative reinforcement and punishment. Give an example of each.", ms:[
    ["1", "Positive reinforcement: a reward follows a behaviour, making it more likely (e.g. praise for homework)", /positive reinforcement[^.]{0,140}(reward|praise|pleasant|gain|receiv|given|\bget(s|ting)?\b)|reward|praise/],
    ["1", "Negative reinforcement: removing something unpleasant makes a behaviour more likely (e.g. doing homework to stop nagging)", /negative reinforcement[^.]{0,140}(avoid|remov|stop|escap|tak(e|es|en|ing) away|unpleasant)|(avoid|remov|stop|escap|tak(e|es|en|ing) away)\w*[^.]{0,40}(unpleasant|\bbad\b|nagging|pain)/],
    ["1", "Punishment: an unpleasant consequence makes a behaviour less likely (e.g. detention)", /punish[^.]{0,140}(less likely|unpleasant|stop|decreas|reduc|detention|weaken|\bbad\b)/]],
   model:"Positive reinforcement: receiving a reward for a behaviour makes it more likely to happen again, such as getting praise for handing homework in.\nNegative reinforcement: avoiding or removing something unpleasant makes a behaviour more likely, such as doing homework to stop a parent nagging.\nPunishment: an unpleasant consequence makes a behaviour less likely, such as a detention for missing homework.",
   tip:"Both reinforcements increase a behaviour. 'Negative' means something is taken away."},
  {m:8, q:"Outline and evaluate the humanistic approach.", lv:L8, ms:[
    ["•", "Free will: people are active agents who decide their own development", /free will/],
    ["•", "Self-actualisation and Maslow's hierarchy of needs", /maslow|self.?actualis|self.?actualiz|hierarchy/],
    ["•", "Rogers: congruence between self-concept and ideal self; conditions of worth", /rogers|congruen|conditions of worth/],
    ["•", "Client-centred therapy, which influenced counselling", /client.?centred|counsel/],
    ["•", "Strength: not reductionist, and a positive view of people", /reductionis|positive/],
    ["•", "Limitations: vague concepts that are hard to test; may reflect individualist (Western) values", /test|vague|cultur|individualis/]],
   model:"A strong answer could:\n• Outline: humanistic psychology assumes free will. Maslow's hierarchy of needs says we must meet deficiency needs before we can reach self-actualisation. Rogers said personal growth needs congruence between the self-concept and the ideal self, and that conditions of worth set by parents block it. His client-centred therapy offers unconditional positive regard.\n• Evaluate: it isn't reductionist, studying the whole person in context, and it has a positive view of people. Rogers' ideas shaped modern counselling. But concepts like self-actualisation are vague and hard to test scientifically, and the focus on personal growth reflects individualist Western values, so it may not apply in collectivist cultures.",
   tip:"In an 8-marker, aim for roughly equal outline and evaluation."}],

 "ps-biopsychology":[
  {m:4, q:"Describe the fight or flight response.", ms:[
    ["1", "The amygdala detects a threat and alerts the hypothalamus", /amygdala|hypothalamus/],
    ["1", "The sympathetic nervous system is activated", /sympathetic/],
    ["1", "The adrenal medulla releases adrenaline into the blood", /adrenal|adrenaline/],
    ["1", "Effects: faster heart rate and breathing, more glucose released, digestion slowed", /heart rate|breathing|glucose|digest/]],
   model:"When a threat is detected, the amygdala alerts the hypothalamus, which activates the sympathetic branch of the autonomic nervous system. This triggers the adrenal medulla to release adrenaline into the bloodstream. Adrenaline increases heart rate and breathing rate, dilates the pupils, releases glucose for energy and slows digestion, preparing the body to fight or run. When the threat passes, the parasympathetic nervous system returns the body to rest.",
   tip:"Name the branch of the nervous system and the gland: they're the marking points."},
  {m:4, q:"Describe the process of synaptic transmission.", ms:[
    ["1", "An electrical impulse reaches the presynaptic terminal", /presynaptic/],
    ["1", "Vesicles release neurotransmitter into the synaptic gap (by exocytosis)", /vesicle|exocytosis/],
    ["1", "The neurotransmitter diffuses across and binds to receptor sites on the postsynaptic neurone", /diffuse|receptor/],
    ["1", "It is excitatory or inhibitory; summation decides whether the postsynaptic neurone fires", /excitatory|inhibitory|summation/]],
   model:"When an electrical impulse reaches the presynaptic terminal, it triggers vesicles to release neurotransmitter into the synaptic gap by exocytosis. The neurotransmitter diffuses across the gap and binds to specific receptor sites on the postsynaptic neurone, turning the chemical message back into an electrical one. Excitatory neurotransmitters make the postsynaptic neurone more likely to fire; inhibitory ones less likely. Summation of all the inputs decides whether it fires.",
   tip:"Synaptic transmission is one-way: say why (vesicles only in the presynaptic terminal)."},
  {m:16, q:"Discuss research into hemispheric lateralisation, including split-brain research.", lv:L16, ms:[
    ["•", "Lateralisation: some functions are mostly in one hemisphere, e.g. language in the left (Broca's and Wernicke's areas)", /left hemisphere|language|broca|wernicke/],
    ["•", "Sperry (1968): split-brain patients, whose corpus callosum was cut to treat epilepsy", /sperry|corpus callosum|epilep/],
    ["•", "An image shown to the right visual field (left hemisphere) could be named; one shown to the left visual field could not", /visual field|right visual|left visual|couldn'?t (name|say)|could not (name|say)/],
    ["•", "But the left hand (right hemisphere) could select the object by touch", /left hand|touch|select/],
    ["•", "Strength: well-controlled procedure, showing one image to one hemisphere", /control|standardis/],
    ["•", "Limitations: small, unusual samples; epilepsy and drug treatment may have affected their brains", /small|sample|unusual|generalis/],
    ["•", "Lateralisation may change with age, and plasticity lets functions move after damage", /age|plasticity/]],
   model:"A strong answer could:\n• Explain lateralisation: some functions are processed mainly by one hemisphere. Language is usually in the left, in Broca's and Wernicke's areas.\n• Describe Sperry's research: 11 patients whose corpus callosum had been cut to treat severe epilepsy. An image flashed to the right visual field (processed by the left hemisphere) could be named. One flashed to the left visual field (right hemisphere) couldn't be named, but the patient could pick the matching object with the left hand. This shows language is lateralised to the left.\n• Evaluate: the procedure was highly controlled, showing images for a tenth of a second so only one hemisphere received them. But the sample was small and unusual: the patients had epilepsy and had taken drugs, which may have changed their brains, so generalising is difficult. Research also suggests lateralisation changes with age, and plasticity allows functions to shift after damage, so it isn't fixed.",
   tip:"Describe what patients could and couldn't do, then explain why using the hemispheres."},
  {m:4, q:"Outline the roles of endogenous pacemakers and exogenous zeitgebers in the sleep–wake cycle.", ms:[
    ["1", "The suprachiasmatic nucleus (SCN) in the hypothalamus is the main endogenous pacemaker", /suprachiasmatic|scn/],
    ["1", "It sends signals to the pineal gland, which releases melatonin at night, inducing sleep", /pineal|melatonin/],
    ["1", "Light is the main exogenous zeitgeber: it resets the SCN each day (via the optic chiasm)", /light/],
    ["1", "Social cues such as mealtimes also entrain the rhythm", /social|meal/]],
   model:"The suprachiasmatic nucleus (SCN) in the hypothalamus is the main endogenous pacemaker. It receives information about light from the eyes via the optic chiasm, and signals the pineal gland, which secretes melatonin at night, causing sleepiness.\nExogenous zeitgebers are external cues that reset this internal clock. Light is the most important: it resets the SCN each day, keeping the cycle at 24 hours. Social cues such as mealtimes and bedtimes also entrain it.",
   tip:"Endogenous = internal; exogenous = external. Give one example of each."}],

 "ps-research-methods":[
  {m:3, q:"Twelve people tried a new revision method. Nine improved, two did worse, and one showed no change.\nCarry out a sign test and state whether the result is significant.", d:"Critical value of S for N = 11 at p ≤ 0.05 (one-tailed) = 2", ms:[
    ["1", "Ignore the no-change result: N = 11", /remov|ignor|(leave|left|leaving) (it |them |that )?out|discount|exclud|\bdrop|disregard|omit|12 ?- ?1|(so|therefore|giving|gives|makes|leaves|leaving|means)( that)? n ?= ?11/],
    ["1", "S = 2 (the less frequent sign)", /s ?= ?2/],
    ["1", "S is equal to or less than the critical value, so the result is significant: reject the null hypothesis", /reject|(so|therefore|hence|it is|it's|are|yes)[^.]{0,30} significant/]],
   model:"The person with no change is removed, so N = 11.\nThere are 9 pluses and 2 minuses. S is the less frequent sign: S = 2.\nS (2) is equal to or less than the critical value (2), so the result is significant at p ≤ 0.05. Reject the null hypothesis.",
   tip:"For the sign test, S must be equal to or less than the critical value: the opposite of most tests."},
  {m:4, q:"A researcher asks two separate groups to rate their mood on a scale of 1–10, one after watching a comedy and one after watching a documentary.\nIdentify an appropriate statistical test and justify your choice.", ms:[
    ["1", "Mann–Whitney U", /mann.?whitney/],
    ["1", "It's a test of difference", /difference/],
    ["1", "Independent groups design (unrelated data)", /independent|unrelated/],
    ["1", "Ratings are ordinal data", /ordinal/]],
   model:"Mann–Whitney U. The researcher is looking for a difference between the two conditions; the design is independent groups, so the data are unrelated; and mood ratings on a scale are ordinal data, because the intervals between points aren't necessarily equal.",
   tip:"Three questions: difference or correlation? Related or unrelated? Nominal, ordinal or interval?"},
  {m:3, q:"Explain what demand characteristics are, and how a single-blind procedure could reduce them.", ms:[
    ["1", "Cues that help participants guess the aim of the study", /cue|guess|aim/],
    ["1", "They may change their behaviour, e.g. to please the researcher, reducing validity", /please|change (their )?behaviou?r|less valid/],
    ["1", "Single-blind: participants aren't told which condition they're in, or the aim", /aren'?t told|not told|(don'?t|doesn'?t|do not|does not) know|unaware|not aware|without (knowing|being told)/]],
   model:"Demand characteristics are cues in a study that help participants guess its aim. They may then change their behaviour, for example to please the researcher (or to spoil the results), so the findings are less valid.\nIn a single-blind procedure participants aren't told the aim or which condition they are in, so they are less likely to guess it and change their behaviour.",
   tip:"Double-blind also stops the researcher giving cues: it reduces investigator effects too."},
  {m:3, q:"Explain why psychologists usually use a significance level of p ≤ 0.05.", ms:[
    ["1", "There's a 5% (or less) probability the result is due to chance", /5%|5 ?per ?cent|chance/],
    ["1", "A more lenient level (e.g. 0.10) makes a Type I error (false positive) more likely", /type i\b|type 1|false positive|lenient/],
    ["1", "A stricter level (e.g. 0.01) makes a Type II error (false negative) more likely; 0.05 balances the two", /type ii|type 2|false negative|balance/]],
   model:"p ≤ 0.05 means there is a 5% or less probability that the result is due to chance. A more lenient level, such as 0.10, makes a Type I error (a false positive: wrongly rejecting the null hypothesis) more likely. A stricter level, such as 0.01, makes a Type II error (a false negative) more likely. 0.05 is a balance between the two.",
   tip:"Type I = 'optimistic' error; Type II = 'pessimistic' error."}],

 "ps-issues-and-debates":[
  {m:4, q:"Explain the difference between alpha bias and beta bias. Give an example of each.", ms:[
    ["1", "Alpha bias exaggerates differences between men and women", /alpha.{0,60}(exaggerat|differen)/],
    ["1", "e.g. Freud's view that women have a weaker superego", /freud|superego/],
    ["1", "Beta bias ignores or minimises the differences, often by studying only men and generalising", /beta.{0,60}(ignor|minimis|minimiz)/],
    ["1", "e.g. fight or flight research on males; Taylor found females may 'tend and befriend'", /fight or flight|tend and befriend|taylor/]],
   model:"Alpha bias exaggerates the differences between men and women, often presenting women as inferior. Freud, for example, claimed women develop a weaker superego.\nBeta bias ignores or minimises real differences, usually by studying men and assuming the results apply to women. Early fight or flight research used mainly male participants; Taylor et al. later suggested females more often 'tend and befriend'.",
   tip:"Alpha exaggerates; beta overlooks. One example each."},
  {m:16, q:"Discuss the nature–nurture debate in psychology.", lv:L16, ms:[
    ["•", "Nativists: behaviour is innate, inherited through genes (e.g. heritability estimates from twin studies)", /nativis|innate|gene|heritab|twin/],
    ["•", "Empiricists: the mind is a 'blank slate' shaped by experience (Locke; behaviourism)", /empiricis|blank slate|locke|behaviouris|behavioris/],
    ["•", "Interactionist view: e.g. the diathesis–stress model, epigenetics", /interaction|diathesis|epigenetic/],
    ["•", "Examples from topics, e.g. schizophrenia (concordance rates), attachment, intelligence", /schizophren|attachment|intelligence|concordance/],
    ["•", "Difficult to separate: families share environments as well as genes; MZ twins are treated more alike", /separate|shared environment|treated/],
    ["•", "Implications: extreme nature views can be used to justify discrimination; nurture views suggest change is possible", /implication|discriminat|social policy|eugenics/],
    ["•", "Niche-picking: people choose environments that suit their genes", /niche/]],
   model:"A strong answer could:\n• Explain nativism: behaviour is innate and genetically inherited; twin and adoption studies give heritability estimates, e.g. for intelligence or schizophrenia (around 48% concordance for MZ twins).\n• Explain empiricism: Locke's blank slate and behaviourism argue behaviour is learned from the environment.\n• Explain interactionism: the diathesis–stress model says a genetic vulnerability needs an environmental trigger; epigenetics shows the environment switching genes on and off.\n• Evaluate: nature and nurture are hard to separate, as families share environments as well as genes, and identical twins may be treated more similarly. Niche-picking means genes influence the environments people choose. Extreme nature positions have been used to justify discrimination, while nurture positions suggest behaviour can be changed, which is more optimistic but can blame parents.",
   tip:"Use examples from your own topics: it makes the debate concrete and shows synoptic knowledge."},
  {m:4, q:"Explain the difference between idiographic and nomothetic approaches. Give an example of each.", ms:[
    ["1", "Idiographic: studying individuals in depth, as unique", /idiographic.{0,60}(individual|unique|depth)/],
    ["1", "e.g. case studies such as HM, or the humanistic approach", /case stud|hm|humanist/],
    ["1", "Nomothetic: studying large groups to find general laws of behaviour", /nomothetic.{0,60}(general|law|group)/],
    ["1", "e.g. experiments, or the behaviourist and biological approaches", /experiment|behaviouris|biological/]],
   model:"The idiographic approach studies individuals in depth, treating each person as unique, usually using qualitative methods. Case studies such as HM, and the humanistic approach, are idiographic.\nThe nomothetic approach studies large groups to find general laws that apply to everyone, usually using quantitative methods such as experiments. The behaviourist and biological approaches are nomothetic.",
   tip:"Most research uses both. Saying so is good evaluation in a longer answer."}],

 [O1]:[
  {m:4, v:"Relationships", q:"Outline social exchange theory as an explanation of romantic relationships.", ms:[
    ["1", "Relationships are judged by rewards minus costs: we try to maximise profit", /reward|cost|profit/],
    ["1", "Comparison level: what we think we deserve, based on past relationships and expectations", /comparison level\b|cl\b/],
    ["1", "Comparison level for alternatives: whether we'd do better with someone else (or alone)", /alternative/],
    ["1", "Stages: sampling, bargaining, commitment, institutionalisation", /sampling|bargaining|institutional/]],
   model:"Thibaut and Kelley's social exchange theory says partners weigh up rewards (companionship, sex) against costs (time, stress), and want to maximise profit. The comparison level is the amount of reward we think we deserve, based on past relationships and expectations. The comparison level for alternatives asks whether another relationship, or being single, would be more rewarding. Relationships develop through stages: sampling, bargaining, commitment and institutionalisation.",
   tip:"It's an economic theory: use economic words such as profit and loss."},
  {m:16, v:"Relationships", q:"Discuss the evolutionary explanation of partner preferences.", lv:L16, ms:[
    ["•", "Sexual selection: traits that increase reproductive success are passed on", /sexual selection|reproductive/],
    ["•", "Anisogamy: eggs are few and costly, sperm many and cheap", /anisogamy|egg|sperm/],
    ["•", "Intersexual selection: females are choosy, preferring resources and good genes", /intersexual|choosy|resources/],
    ["•", "Intrasexual selection: males compete; they value youth and fertility", /intrasexual|compet|fertility|youth/],
    ["•", "Buss (1989): across 37 cultures women valued resources and men valued youth and looks", /buss|37/],
    ["•", "Clark and Hatfield: 75% of men but no women agreed to sex with a stranger", /clark|hatfield|75/],
    ["•", "Limitations: ignores social and cultural change (e.g. women's economic independence); doesn't explain same-sex preferences", /cultural change|social change|independen|same.?sex/]],
   model:"A strong answer could:\n• Explain sexual selection: characteristics that help an individual reproduce are passed on. Because of anisogamy, eggs are few and costly while sperm are plentiful and cheap.\n• So females are choosy (intersexual selection), preferring partners with resources and good genes, while males compete with each other (intrasexual selection) and prefer signs of fertility such as youth.\n• Evaluate: Buss surveyed over 10 000 people in 37 cultures: women valued resources more and men valued youth and physical attractiveness more. Clark and Hatfield found 75% of men but no women agreed to sex with a stranger. But the explanation ignores social and cultural change: as women gain economic independence, preferences shift (Bereczkei et al.). It also struggles to explain same-sex relationships.",
   tip:"Link each research finding back to the theory: does it support or challenge it?"},
  {m:4, v:"Gender", q:"Outline Kohlberg's theory of gender development.", ms:[
    ["1", "Gender identity (around 2): children can label themselves as a boy or girl", /identity/],
    ["1", "Gender stability (around 4): they understand gender stays the same over time", /stability/],
    ["1", "Gender constancy (around 6): they understand gender stays the same across situations, e.g. with different clothes", /constancy/],
    ["1", "Only after constancy do children actively seek out same-gender models", /model|after constancy/]],
   model:"Kohlberg proposed three stages. Gender identity, at about 2: children can correctly label themselves as a boy or girl. Gender stability, at about 4: they understand their gender will stay the same over time, but may think it changes if someone wears different clothes. Gender constancy, at about 6: they understand gender is consistent across situations. Only once they reach constancy do they actively seek out and imitate same-gender role models.",
   tip:"Ages and stage names in the right order: easy marks."},
  {m:16, v:"Gender", q:"Discuss the social learning explanation of gender development.", lv:L16, ms:[
    ["•", "Direct reinforcement: gender-appropriate behaviour is rewarded (differential reinforcement)", /direct reinforcement|differential|reward/],
    ["•", "Vicarious reinforcement: seeing others rewarded for gender-typed behaviour", /vicarious/],
    ["•", "Identification with and modelling of same-sex role models", /identif|model/],
    ["•", "Mediational processes: attention, retention, motor reproduction, motivation", /mediational|attention|retention/],
    ["•", "Support: Smith and Lloyd: babies dressed as boys were offered 'boy' toys and encouraged to be active", /smith|lloyd/],
    ["•", "Media and culture: e.g. Mead, gender roles vary between cultures", /media|mead|cultur/],
    ["•", "Limitations: ignores biology (e.g. David Reimer); can't explain why children's gender beliefs are so rigid without cognitive factors", /biolog|reimer|hormone|cognitive/]],
   model:"A strong answer could:\n• Explain that children learn gender by observing and imitating. They receive direct reinforcement (differential reinforcement) for gender-appropriate behaviour, and see others rewarded for it (vicarious reinforcement). They identify with same-sex role models, and imitate them through attention, retention, motor reproduction and motivation.\n• Evaluate: Smith and Lloyd found adults offered babies dressed as boys 'boys' toys' and encouraged them to be active, supporting differential reinforcement. Media and cultural research (e.g. Mead) shows gender roles vary between cultures, suggesting they're learned. But the theory underplays biology: the case of David Reimer suggests biological sex shaped gender identity despite being raised as a girl. It also doesn't explain the active role children's own thinking plays, which cognitive theories address.",
   tip:"The best evaluation compares the theory with the biological and cognitive explanations."},
  {m:4, v:"Cognition and development", q:"Explain what Vygotsky meant by the zone of proximal development and scaffolding.", ms:[
    ["1", "The ZPD is the gap between what a child can do alone and what they can do with help", /alone|help|gap/],
    ["1", "Learning happens in the ZPD, with help from a 'more knowledgeable other'", /more knowledgeable other|mko|expert/],
    ["1", "Scaffolding: support the expert gives to help the child through the ZPD", /scaffold[^.]{0,120}(support|help|hint|guid|demonstrat|temporary|structure)|gradually (reduced|removed|withdrawn)|hints?\b/],
    ["1", "The support is reduced as the child becomes more able", /reduc|withdraw|less support/]],
   model:"The zone of proximal development is the gap between what a child can do alone and what they can do with help. Vygotsky said cognitive development happens in this zone, with help from a more knowledgeable other, such as a teacher or older peer. Scaffolding is the support the expert provides, such as hints or demonstrations, which is gradually reduced as the child becomes more capable.",
   tip:"Contrast with Piaget: Vygotsky emphasised social interaction and culture."},
  {m:16, v:"Cognition and development", q:"Discuss Piaget's stages of intellectual development.", lv:L16, ms:[
    ["•", "Four stages: sensorimotor (0–2), pre-operational (2–7), concrete operational (7–11), formal operational (11+)", /sensorimotor|pre.?operational|concrete|formal/],
    ["•", "Object permanence develops at about 8 months", /object permanence/],
    ["•", "Pre-operational children fail conservation tasks and are egocentric (three mountains task)", /conservation|egocentri|three mountains/],
    ["•", "Formal operational: abstract and hypothetical reasoning", /abstract|hypothetical/],
    ["•", "Challenges: Baillargeon found object permanence earlier; McGarrigle and Donaldson's 'naughty teddy' showed conservation earlier", /baillargeon|mcgarrigle|naughty teddy/],
    ["•", "Hughes's policeman doll study: less egocentrism when the task made sense to the child", /hughes|policeman/],
    ["•", "Application: discovery learning in education", /education|discovery|teach/]],
   model:"A strong answer could:\n• Describe the four stages: sensorimotor (0–2), when object permanence develops at about 8 months; pre-operational (2–7), when children fail conservation tasks and are egocentric, as in the three mountains task; concrete operational (7–11), when they can conserve but reason only about concrete things; formal operational (11+), when they can think abstractly and hypothetically.\n• Evaluate: later research suggests Piaget underestimated children. Baillargeon found infants showed surprise at impossible events at around 4 months. McGarrigle and Donaldson found more 4–6-year-olds conserved when a 'naughty teddy' changed the display, as the task made more sense. Hughes found children of 3½–5 avoided egocentric answers in the policeman doll task. Still, his ideas transformed education, encouraging discovery learning.",
   tip:"Describe what children can't do at each stage, then challenge it with later studies."}],

 [O2]:[
  {m:4, v:"Schizophrenia", q:"Distinguish between positive and negative symptoms of schizophrenia, with an example of each.", ms:[
    ["1", "Positive symptoms are additional experiences beyond normal ones", /additional|added|beyond|extra/],
    ["1", "e.g. hallucinations (sensory experiences with no stimulus) or delusions (irrational beliefs)", /hallucinat|delusion/],
    ["1", "Negative symptoms are a loss of normal experiences or abilities", /loss|reduc/],
    ["1", "e.g. avolition (lack of motivation) or speech poverty", /avolition|speech poverty|alogia/]],
   model:"Positive symptoms are experiences added to normal ones, such as hallucinations (hearing voices that aren't there) and delusions (irrational beliefs, such as being persecuted).\nNegative symptoms are the loss of normal experiences and abilities, such as avolition (severe loss of motivation) and speech poverty (reduced amount and quality of speech).",
   tip:"Positive and negative don't mean good and bad: added versus taken away."},
  {m:16, v:"Schizophrenia", q:"Discuss the dopamine hypothesis as an explanation of schizophrenia.", lv:L16, ms:[
    ["•", "Hyperdopaminergia: too much dopamine (or too many D2 receptors) in subcortical areas", /hyperdopamin|d2|subcortical|too much/],
    ["•", "Linked to positive symptoms, e.g. Broca's area and auditory hallucinations", /positive|hallucinat|broca/],
    ["•", "Hypodopaminergia: too little dopamine in the prefrontal cortex, linked to negative symptoms", /hypodopamin|prefrontal|negative/],
    ["•", "Support: amphetamines (raise dopamine) can produce symptoms; antipsychotics that block dopamine reduce them", /amphetamine|antipsychotic|block/],
    ["•", "Limitations: glutamate may be involved too; clozapine also works on serotonin", /glutamate|clozapine|serotonin/],
    ["•", "Correlational: dopamine changes may be an effect, not a cause", /correlat|effect|cause/]],
   model:"A strong answer could:\n• Explain the original hypothesis: excess dopamine activity in subcortical areas (hyperdopaminergia), with more D2 receptors, causes positive symptoms; for example, high dopamine in Broca's area may cause auditory hallucinations.\n• Explain the revised hypothesis: too little dopamine in the prefrontal cortex (hypodopaminergia) is linked to negative symptoms.\n• Evaluate: amphetamines, which raise dopamine, can produce schizophrenia-like symptoms in healthy people, and antipsychotics that block dopamine receptors reduce symptoms. But glutamate also appears to be involved, and the atypical drug clozapine also acts on serotonin, so dopamine isn't the whole story. The evidence is correlational: dopamine changes could result from the disorder rather than cause it.",
   tip:"Use both the original and revised versions: it shows depth."},
  {m:4, v:"Eating behaviour", q:"Outline the role of the hypothalamus and hormones in controlling eating.", ms:[
    ["1", "The lateral hypothalamus starts eating (a feeding centre)", /lateral hypothalamus/],
    ["1", "Ghrelin, released by the stomach when it's empty, stimulates hunger", /ghrelin/],
    ["1", "The ventromedial hypothalamus stops eating (a satiety centre)", /ventromedial/],
    ["1", "Leptin, released by fat cells, signals fullness", /leptin/]],
   model:"The lateral hypothalamus acts as a feeding centre: when activated, it triggers hunger and eating. Ghrelin, released by the stomach when it is empty, stimulates the hypothalamus to increase appetite.\nThe ventromedial hypothalamus acts as a satiety centre: it stops eating. Leptin, released by fat cells as fat stores rise, signals the hypothalamus to decrease appetite.",
   tip:"Ghrelin grows hunger; leptin leaves you full."},
  {m:8, v:"Eating behaviour", q:"Outline and evaluate the evolutionary explanation of food preferences.", lv:L8, ms:[
    ["•", "A preference for sweet foods (ripe fruit, energy) and fatty foods (dense energy) was adaptive", /sweet|fat|energy/],
    ["•", "Food neophobia: avoiding unfamiliar foods protected against poisons", /neophobia/],
    ["•", "Taste aversion: one bad experience leads to avoiding that food (Garcia)", /taste aversion|garcia/],
    ["•", "Support: newborns prefer sweet tastes (Steiner); taste aversions form after one pairing", /steiner|newborn|baby|babies/],
    ["•", "Limitations: culture and learning shape preferences; the environment of evolutionary adaptation differs from today's", /cultures? differ|learning matters|today|obesity|modern/]],
   model:"A strong answer could:\n• Outline: in our ancestors' environment, sweet foods signalled ripe fruit and energy, and fatty foods dense energy, so preferring them helped survival. Food neophobia (avoiding unfamiliar foods) and bitter-taste dislike protected against poisons. Taste aversion means one bad experience leads to avoiding that food, as Garcia showed.\n• Evaluate: newborns show a preference for sweet tastes and dislike of bitter ones (Steiner), suggesting it's innate. Taste aversion forms after a single pairing, which fits an adaptive explanation. But cultures differ hugely in what they eat, showing learning matters. Today's high-sugar environment means once-adaptive preferences contribute to obesity.",
   tip:"Evolutionary explanations work best with evidence from infants, before learning has an effect."},
  {m:4, v:"Stress", q:"Describe the hypothalamic–pituitary–adrenal (HPA) axis.", ms:[
    ["1", "The hypothalamus releases CRH (corticotropin-releasing hormone)", /crh/],
    ["1", "CRH makes the anterior pituitary release ACTH", /acth|adrenocorticotrop|pituitary[^.]{0,30}(releas|secret|produc|gland)/],
    ["1", "ACTH makes the adrenal cortex release cortisol", /cortisol|adrenal cortex/],
    ["1", "Cortisol releases glucose for energy and suppresses the immune system; negative feedback reduces CRH and ACTH", /glucose|immune|negative feedback/]],
   model:"In response to a chronic stressor, the hypothalamus releases corticotropin-releasing hormone (CRH) into the blood. CRH stimulates the anterior pituitary gland to release adrenocorticotropic hormone (ACTH). ACTH travels to the adrenal cortex, which releases cortisol. Cortisol provides a steady supply of glucose for energy but suppresses the immune system. High cortisol levels feed back to the hypothalamus and pituitary to reduce CRH and ACTH.",
   tip:"HPA is the chronic stress response; the sympathomedullary pathway is the acute one."},
  {m:16, v:"Stress", q:"Discuss research into the relationship between stress and the immune system.", lv:L16, ms:[
    ["•", "Cortisol from chronic stress suppresses the immune system", /cortisol|suppress/],
    ["•", "Kiecolt-Glaser et al. (1984): medical students had lower natural killer cell activity during exams", /kiecolt|natural killer|exam/],
    ["•", "Kiecolt-Glaser et al. (1995): wounds healed more slowly in carers of relatives with dementia", /wound|carer|dementia/],
    ["•", "Segerstrom and Miller: short-term stress can boost immunity; chronic stress suppresses it", /segerstrom|miller|short.?term|acute/],
    ["•", "Limitations: correlational; lifestyle factors (sleep, diet, smoking) confound the link", /correlat|lifestyle|confound/],
    ["•", "Individual differences: e.g. Type A, hardiness, gender", /individual differences|hardiness|type a|gender/]],
   model:"A strong answer could:\n• Explain that chronic stress raises cortisol, which suppresses the immune system.\n• Describe Kiecolt-Glaser et al. (1984): medical students had lower natural killer cell activity during exams than a month before. In 1995, wounds took longer to heal in women caring for relatives with dementia than in controls.\n• Evaluate: Segerstrom and Miller's meta-analysis found short-term stress can boost parts of the immune system, while chronic stress suppresses it, so the relationship is more complex. Much research is correlational, and lifestyle factors such as poor sleep, diet and smoking may explain the link. There are individual differences: hardiness and gender, for instance, affect how much stress harms immunity.",
   tip:"Name the immune measure each study used: NK cells, wound healing, etc."}],

 [O3]:[
  {m:4, v:"Aggression", q:"Outline the frustration–aggression hypothesis.", ms:[
    ["1", "Dollard et al.: frustration always leads to aggression, and aggression is always caused by frustration", /dollard|always/],
    ["1", "Frustration occurs when a goal is blocked", /goal|block/],
    ["1", "Aggression is cathartic: it releases the frustration", /cathar/],
    ["1", "It may be displaced onto another target; Berkowitz added that environmental cues (e.g. weapons) make it more likely", /displac|berkowitz|cue|weapon/]],
   model:"Dollard et al. claimed frustration always leads to aggression and aggression is always the result of frustration. Frustration happens when we're blocked from reaching a goal, creating an aggressive drive. Releasing it through aggression is cathartic. If we can't aggress against the real cause, because it's too powerful or not present, we displace it onto another target. Berkowitz revised the idea: frustration creates a readiness for aggression, and environmental cues such as weapons make it more likely.",
   tip:"The original version is too strong ('always'), which is why Berkowitz revised it."},
  {m:16, v:"Aggression", q:"Discuss the role of genetic factors in aggression.", lv:L16, ms:[
    ["•", "Twin studies: higher concordance for MZ than DZ twins (e.g. Coccaro et al.: about 50% of variance in direct physical aggression)", /twin|coccaro|concordance/],
    ["•", "Adoption studies: Rhee and Waldman's meta-analysis found genes explained about 41% of variance in aggressive behaviour", /adoption|rhee|waldman|41/],
    ["•", "The MAOA gene: low activity linked to aggression; Brunner et al.'s Dutch family", /maoa|brunner/],
    ["•", "Gene–environment interaction: Caspi et al. found low-MAOA men who were maltreated as children were most antisocial", /caspi|maltreat|interaction|diathesis/],
    ["•", "Limitations: hard to separate genes from shared environment; aggression is polygenic", /separate|shared environment|polygenic|many genes/],
    ["•", "Biologically deterministic; implications for responsibility", /determinis|responsib/]],
   model:"A strong answer could:\n• Describe twin studies: identical twins are more alike in aggression than non-identical twins; Coccaro et al. found genes explained about 50% of the variance in direct physical aggression.\n• Describe adoption studies: Rhee and Waldman's meta-analysis found genes accounted for about 41% of the variance in aggression.\n• Describe the MAOA gene, which codes for an enzyme that breaks down serotonin: low-activity variants are linked to aggression. Brunner et al. studied a Dutch family whose aggressive men had an MAOA mutation.\n• Evaluate: Caspi et al. found low-MAOA men were most antisocial only if they'd been maltreated as children, so genes interact with environment (diathesis–stress). Twins share environments, making genes hard to isolate. Aggression is polygenic, so no single gene explains much. Genetic explanations raise questions about free will and responsibility.",
   tip:"Twin, adoption and gene studies: give a figure from each, then judge how strong the evidence is."},
  {m:4, v:"Forensic psychology", q:"Distinguish between top-down and bottom-up approaches to offender profiling.", ms:[
    ["1", "Top-down (the US/FBI approach) starts from a typology: offenders are classed as organised or disorganised", /\bfbi\b|(dis)?organi[sz]ed|typolog/],
    ["1", "Based on interviews with convicted offenders; evidence from the crime scene is matched to a type", /interview|match|crime scene/],
    ["1", "Bottom-up (the UK approach, Canter) works up from the data, using statistics and databases", /canter|\bdata|statistic|\buk\b|british/],
    ["1", "e.g. investigative psychology and geographical profiling (the circle theory)", /investigative|geographical|circle/]],
   model:"The top-down approach, developed by the FBI, starts with a typology: offenders are classified as organised (planned crime, controlled) or disorganised (impulsive, little planning), based on interviews with convicted killers. Evidence from the crime scene is matched to a type, which suggests characteristics of the offender.\nThe bottom-up approach, developed by Canter in the UK, works up from the evidence without a fixed typology. Investigative psychology uses statistical databases of past crimes, and geographical profiling uses where crimes happen to estimate where the offender lives (circle theory).",
   tip:"Top-down: start with types. Bottom-up: start with data."},
  {m:16, v:"Forensic psychology", q:"Discuss Eysenck's theory of the criminal personality.", lv:L16, ms:[
    ["•", "Three dimensions: extraversion, neuroticism and psychoticism (high on all in offenders)", /extravers|neurotic|psychotic/],
    ["•", "Biological basis: extraverts have an under-aroused nervous system and seek stimulation; neurotics are unstable and reactive", /under.?arous|nervous system|stimulation/],
    ["•", "Socialisation: these traits make people harder to condition, so they learn less from punishment", /socialis|socializ|condition/],
    ["•", "Measured with the Eysenck Personality Questionnaire", /questionnaire|epq/],
    ["•", "Support: Dunlop et al. found E and P were the best predictors of delinquency", /dunlop|support/],
    ["•", "Challenges: Farrington et al.'s meta-analysis found offenders high on P but not consistently on E or N", /farrington|challeng/],
    ["•", "Cultural differences (Bartol and Holanchock); personality questionnaires may be too simple", /cultur|bartol|simple|reductionis/]],
   model:"A strong answer could:\n• Describe the theory: the criminal personality is high in extraversion, neuroticism and psychoticism. These traits have a biological basis: extraverts have an under-aroused nervous system and seek stimulation and risk; neurotics are unstable and overreact to threats. Psychoticism is linked to aggression and lack of empathy.\n• Explain socialisation: these traits make people harder to condition, so they learn less from punishment and are more likely to offend. Personality is measured with the Eysenck Personality Questionnaire.\n• Evaluate: Dunlop et al. found E and P were the best predictors of delinquency. But Farrington et al.'s meta-analysis found offenders scored high on P but not consistently on E or N. Bartol and Holanchock found that Hispanic and African American offenders in a New York prison were less extraverted than non-offenders, the opposite of what the theory predicts, so it may not apply across cultures. Reducing offending to three traits may be too simple, ignoring different types of crime.",
   tip:"Explain why each trait might lead to crime: the 'how' is what lifts the answer."},
  {m:4, v:"Addiction", q:"Outline the theory of planned behaviour as applied to addiction.", ms:[
    ["1", "Behaviour is predicted by intention", /intention/],
    ["1", "Personal attitudes towards the behaviour", /attitude/],
    ["1", "Subjective norms: what you think others think, and what they do", /subjective norm/],
    ["1", "Perceived behavioural control: how much control you believe you have", /perceived (behavioural )?control/]],
   model:"Ajzen's theory of planned behaviour says behaviour, such as quitting an addiction, is predicted by intention. Intention is shaped by three factors: personal attitudes towards the behaviour (e.g. believing smoking is harmful), subjective norms (what we think others expect and do), and perceived behavioural control (how much we believe we can actually do it). Perceived control can also affect behaviour directly.",
   tip:"Three factors feed into intention; intention leads to behaviour."},
  {m:16, v:"Addiction", q:"Discuss learning theory as an explanation of nicotine addiction.", lv:L16, ms:[
    ["•", "Positive reinforcement: nicotine triggers dopamine release in the reward pathway, a pleasurable 'rush'", /positive reinforcement|dopamine|reward/],
    ["•", "Social reinforcement from peers during initiation", /peer|social/],
    ["•", "Negative reinforcement: smoking relieves withdrawal symptoms, maintaining the addiction", /negative reinforcement|withdrawal/],
    ["•", "Cue reactivity: classical conditioning makes cues (lighter, friends, coffee) secondary reinforcers that trigger cravings", /cue|classical|secondary reinforcer/],
    ["•", "Support: Carter and Tiffany's meta-analysis found smoking cues increased cravings", /carter|tiffany|meta/],
    ["•", "Application: cue exposure therapy and aversion therapy", /cue exposure|therapy|aversion/],
    ["•", "Limitations: doesn't explain why only some smokers become addicted; ignores genetic and cognitive factors", /only some|why some|genetic|cognitive/]],
   model:"A strong answer could:\n• Explain initiation and maintenance by operant conditioning: nicotine triggers dopamine release in the reward pathway, a positive reinforcer; peers' approval is social reinforcement. Once addicted, smoking relieves withdrawal symptoms, which is negative reinforcement.\n• Explain cue reactivity: through classical conditioning, cues that are repeatedly paired with smoking, such as lighters, coffee or certain friends, become secondary reinforcers that trigger cravings on their own.\n• Evaluate: Carter and Tiffany's meta-analysis found smoking-related cues reliably increased craving. The theory has useful applications, such as cue exposure therapy. But it can't explain why only some people who try smoking become addicted, which suggests genetic vulnerability, and it ignores cognitive factors such as beliefs about the benefits of smoking.",
   tip:"Separate initiation, maintenance and relapse: learning theory explains each a little differently."}],

 /* OCR core studies */
 "ps-social-area":[
  {m:4, q:"Describe how Piliavin et al. (1969) tested whether people would help a stranger who collapsed on a subway train, and outline one of their findings.", ms:[
    ["1", "It was a field experiment on a New York subway train, during a journey between two stops", /field (experiment|study)|new york|natural (setting|environment)|two stops|journey/],
    ["1", "A member of the team (a confederate) pretended to collapse", /confederate|pretend|staged|acted|actor|stooge/],
    ["1", "The “victim” either seemed drunk (smelling of alcohol and carrying a bottle) or ill (carrying a cane)", /drunk|cane|\bill\b|alcohol/],
    ["1", "Finding: the man with the cane was helped far more often without a model stepping in (95% of trials, against 50% for the drunk man), or help wasn't slower in bigger groups", /95|50%|more often|more likely|diffusion|bigger group|larger group/]],
   model:"It was a field experiment on a New York subway train, during a journey between two stops. A confederate pretended to collapse in the carriage. On some trials he seemed drunk, smelling of alcohol and carrying a bottle. On others he seemed ill and carried a cane. Observers noted who helped and how quickly.\nThe man with the cane was helped on 95% of trials without a model stepping in, against 50% for the drunk man.",
   tip:"Core study questions want details only that study has: the cane, the bottle, the subway."},
  {m:4, q:"Explain one similarity and one difference between Milgram's (1963) study of obedience and Bocchiaro et al.'s (2012) study of disobedience and whistle-blowing.", ms:[
    ["1", "Similarity: names something the studies share, such as an authority figure asking people to do something wrong", /\bboth\b|authority|\bsame\b|\balso\b/],
    ["1", "Similarity: explains it with evidence from both studies, e.g. giving electric shocks, and persuading friends to join a harmful sensory deprivation study", /shock.*(sensory|friend|letter|statement|deprivation)|(sensory|friend|letter|statement|deprivation).*shock/],
    ["1", "Difference: names something that is different, such as what was measured or who took part", /whereas|\bwhile\b|\bbut\b|\bonly\b|however|unlike|on the other hand|measured/],
    ["1", "Difference: explains it with evidence from both studies, e.g. Milgram measured the highest shock given, while Bocchiaro recorded whether people obeyed, refused or reported the study", /blew the whistle|report|refus|women|(fe)?male|\bmen\b|comparison group|predict/]],
   model:"Similarity: in both studies a person in authority asked people to do something wrong. Milgram's participants were told to give electric shocks to a stranger, and Bocchiaro's were told to write a statement persuading friends to join a harmful sensory deprivation study.\nDifference: they measured different things. Milgram recorded the highest shock each man would give, so he measured how far people obey. Bocchiaro recorded whether people obeyed, refused or blew the whistle by reporting the study, so he also measured disobedience.",
   tip:"Each comparison needs evidence from both studies. Name the point first, then give one detail from each."}],
 "ps-cognitive-area":[
  {m:4, q:"Describe how Simons and Chabris (1999) studied inattentional blindness, and outline one of their findings.", ms:[
    ["1", "Participants watched a short video of two teams, one in white and one in black, passing a basketball", /video|film|basketball|teams?/],
    ["1", "They were told to follow one team and count its passes (or count bounce and aerial passes separately)", /count|passes/],
    ["1", "An unexpected event happened part way through: a woman with an umbrella or a person in a gorilla suit walked across", /gorilla|umbrella|unexpected/],
    ["1", "Finding: 46% of people didn't notice the event, or fewer noticed it when the counting task was harder", /46|54|half|harder|fewer|more likely/]],
   model:"Participants watched a short video of two teams, one in white and one in black, passing a basketball. They had to watch one team and count its passes. Part way through, a woman with an umbrella or a person in a gorilla suit walked across the scene. Afterwards they were asked whether they had seen anything unusual.\n46% didn't notice the unexpected event, even though it was in plain sight for several seconds.",
   tip:"For “describe how”, give the procedure: what people watched, what they had to do, and what happened."}],
 "ps-developmental-area":[
  {m:4, q:"Explain how Chaney et al.'s (2004) Funhaler uses operant conditioning to improve children's health, and outline one finding of the study.", ms:[
    ["1", "The Funhaler is an asthma spacer with a spinning disc and a whistle", /spinn|whistle|disc|toy/],
    ["1", "The toys work best when the child breathes in deeply, which is the breathing needed to get the medicine", /deep|breath/],
    ["1", "The fun is a positive reinforcement (reward), so the child is more likely to do it again", /reinforce|reward/],
    ["1", "Finding: more parents had medicated their child the day before (81%, against 59% with the usual spacer), or more children took enough breaths", /81|59|38|more (parents|children)|80%/]],
   model:"The Funhaler is an asthma spacer fitted with a spinning disc and a whistle. The toys work best when the child breathes in deeply, which is the breathing needed to take in the medicine. The fun is a positive reinforcement, so the child is more likely to use it properly again.\n81% of parents had medicated their child the day before with the Funhaler, against 59% with their usual spacer.",
   tip:"Say what is being rewarded and what the reward is. That's what shows it's operant conditioning."}],
 "ps-biological-area":[
  {m:4, q:"Outline what Blakemore and Cooper (1970) did with kittens, and explain what their results show about brain plasticity.", ms:[
    ["1", "Kittens were kept in the dark, except for some hours a day in a tall cylinder with only vertical or only horizontal stripes", /dark|cylinder|stripe|vertical|horizontal/],
    ["1", "Later they were tested with lines in both directions, e.g. following a moving rod", /test|rod|moving|follow/],
    ["1", "They didn't respond to lines in the direction they hadn't seen, and no cells in the visual cortex responded to that direction", /(didn't|did not|couldn't|could not|failed|ignored|blind).{0,80}(line|direction|orientation|horizontal|vertical|rod)|visual cortex|neurones?/],
    ["1", "So the brain develops to match what it experiences early in life", /experience|environment|adapt|develop|early/]],
   model:"Kittens were kept in the dark, apart from a few hours a day in a tall cylinder with only vertical or only horizontal stripes. After several months they were tested with lines in both directions.\nThey didn't respond to lines in the direction they had never seen, and no cells in the visual cortex responded to that direction. This shows brain plasticity: the visual cortex develops to match what an animal experiences early in life.",
   tip:"The last mark is for the link to plasticity: the brain changed because of the environment."}],
 "ps-individual-differences-area":[
  {m:4, q:"Describe how Baron-Cohen et al. (1997) used the Eyes Task to study theory of mind in autistic adults, and outline what they found.", ms:[
    ["1", "Participants were shown 25 photographs of the eye area of a face, for three seconds each", /photo|picture|images?\b|eye (area|region)|\b25\b/],
    ["1", "They chose which of two words described what the person was thinking or feeling", /two words|word|choose|chose|pick/],
    ["1", "Autistic adults were compared with other adults, including a group with Tourette's syndrome", /tourette|control|compar|other adults|groups?/],
    ["1", "Finding: the autistic adults scored lower on average (16.3 out of 25, against 20.3), so they found it harder to tell what others were feeling", /16\.3|20\.3|lower|fewer|harder/]],
   model:"Participants were shown 25 photographs of the eye area of a face, each for three seconds. They chose which of two words described what the person was thinking or feeling. Autistic adults were compared with other adults and with a group with Tourette's syndrome.\nThe autistic adults scored lower on average: 16.3 out of 25, against 20.3. This suggests that they found it harder to work out what other people were thinking or feeling.",
   tip:"Give a figure if you can remember one. If not, say clearly which group scored lower."},
  {m:4, q:"Explain why Gould (1982) argued that Yerkes' army intelligence tests were not a valid measure of intelligence.", ms:[
    ["1", "The questions needed knowledge of American culture, so recent immigrants scored lower", /cultur|americ|immigra/],
    ["1", "Many men who couldn't read were given the written Alpha test instead of the picture-based Beta test", /alpha|beta|(couldn't|could not|unable).{0,10}read|illitera/],
    ["1", "The tests were carried out badly, e.g. rushed, in crowded rooms, with instructions some men couldn't hear or follow", /rush|crowd|hurr|instruction|queue|time limit|condition/],
    ["1", "So the scores reflected education and experience of American life rather than natural intelligence", /rather than|instead of|not (natural|innate|intelligence)|education|experience/]],
   model:"Many questions needed knowledge of American culture, such as sports and brand names, so recent immigrants scored lower. Many men who couldn't read were given the written Alpha test when they should have had the picture-based Beta test. The tests were also rushed and given in crowded rooms, where some men couldn't follow the instructions.\nSo the scores reflected education and experience of American life rather than natural intelligence.",
   tip:"Valid means measuring what it claims to measure. End by saying what the tests really measured."}],
 "ps-review-of-studies":[
  {m:4, q:"Evaluate the ethics of Watson and Rayner's (1920) study of Little Albert.", ms:[
    ["1", "Albert was made frightened and upset on purpose, so he wasn't protected from harm", /harm|distress|upset|frighten|scared|fear/],
    ["1", "The fear wasn't removed before he left, so it may have lasted", /(not|never|n't).{0,30}(remov|revers|extinguish|undone|treated|decondition)|lasted|long-?term|afterwards/],
    ["1", "He was a baby, so he couldn't agree to take part or ask to stop, and it isn't clear what his mother had been told", /consent|withdraw|mother|agree|ask to stop|leave the study/],
    ["1", "But there were no formal ethical guidelines in 1920", /guideline|ethical code|code of (ethics|conduct)|at the time|no rules/],
    ["1", "But it showed that fears can be learned, which helped to develop treatments for phobias", /phobia|treatment|therap|desensiti|benefit/]],
   model:"Albert was made frightened and upset on purpose, so he wasn't protected from harm. The fear was never removed before he left, so it may have lasted. He was a baby, so he couldn't give consent or withdraw.\nHowever, the study showed that fears can be learned by conditioning, which helped to develop treatments for phobias such as systematic desensitisation.",
   tip:"“Evaluate” needs a balance. Give the problems, then a reason why the study might still have been worthwhile."},
  {m:4, q:"Raine et al. (1997) compared the brains of 41 people who had pleaded not guilty to murder by reason of insanity with those of 41 controls.\nExplain one strength and one weakness of this sample.", ms:[
    ["1", "Strength: each person was matched with a control of the same age and sex", /match|same (age|sex|gender)/],
    ["1", "Strength: so differences between their brains are less likely to be caused by those things (better validity)", /(difference|activity).{0,80}(age|sex|gender|caus|due|because)|confound|extraneous|validity|participant variables/],
    ["1", "Weakness: they had all pleaded insanity, or nearly all were men, so they aren't typical of violent people", /a?typical|unusual|represent|(mostly|nearly all|mainly|only|39).{0,12}(men|male)|(everyone|they all|all of them|only people).{0,40}(pleaded|insan)/],
    ["1", "Weakness: so the findings can't be generalised to other murderers or to violence in general", /generali[sz]|appl(y|ied) to|other (murderers|people|criminals|offenders)/]],
   model:"Strength: each murderer was matched with a control of the same age and sex. This means that differences in brain activity are less likely to be caused by age or sex, so the comparison is more valid.\nWeakness: everyone in the first group had pleaded insanity, so they weren't typical of people who commit violent crimes. The findings can't be generalised to other murderers or to violence in general.",
   tip:"Two marks each: name the feature of the sample, then say what it means for the findings."}]
};
