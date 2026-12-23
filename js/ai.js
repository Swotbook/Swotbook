/* Claude features: making cards from notes, photos or a YouTube video, explaining a flashcard, and marking an exam answer.
   Only the copy of Swotbook that runs inside Claude can use them: the page asks Claude on the student's own
   Claude account, so there is no API key anywhere. Everywhere else ai() resolves null, the body never gets
   the "ai" class, and every .ai-only control stays hidden (.ai-img-only too, unless photos can be sent).
   Claude's answers are always shown as text, never as HTML. */
let P = null, off = false;
export let imgMax = 0, imgTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], canSearch = false;   // canSearch: Claude can look things up on the web
export async function ai() {
  if (off || !window.claude?.use) return null;
  return (await (P ||= window.claude.use('sample').catch(() => null))) || null;
}
export async function initAI() {
  const s = await ai(); if (!s) return;
  document.body.classList.add('ai');
  const L = await s.limits().catch(() => null); canSearch = !!L?.webSearch;
  if (L?.images) { document.body.classList.add('ai-img'); imgMax = L.images.maxCount || 1; imgTypes = L.images.mediaTypes || imgTypes; }
}
/* what to tell the student when a call fails; a refusal of permission hides the features for this visit */
const GONE = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
export function aiMsg(e) {
  const c = e?.code || 'upstream_error';
  if (c === 'cancelled') return '';
  if (GONE.includes(c)) { off = true; document.body.classList.remove('ai', 'ai-img'); return 'Claude isn’t allowed on this page, so its buttons are hidden for now.'; }
  return {
    rate_limited:'Claude is busy, or you’ve reached your usage limit. Try again later.',
    session_expired:'Sign in to Claude again, then try again.',
    refused:'Claude can’t help with that one. Try different text.',
    invalid_json:'That didn’t come back in a form Swotbook can use. Try again, or with less text.',
    empty_completion:'Nothing came back. Try again with less text.',
    prompt_too_large:'That’s too much at once. Try a smaller part.',
    image_rejected:'That photo couldn’t be used. Try a JPEG or PNG.',
    images_unavailable:'Photos can’t be sent from here. Paste the text instead.',
    unread:'Claude couldn’t make out an answer in that. Try again in good light, with the whole page in the photo.'
  }[c] || 'Couldn’t reach Claude just now. Try again.';
}
const need = async () => { const s = await ai(); if (!s) throw {code:'not_granted'}; return s; };
const one = s => String(s ?? '').replace(/\s+/g, ' ').trim();

/* three wrong answers as they came back, or nothing if they aren't usable */
const wrongs = (w, a) => { const L = Array.isArray(w) ? [...new Set(w.map(one))].filter(x => x && x.toLowerCase() !== a.toLowerCase()).slice(0, 3) : []; return L.length === 3 ? {w:L} : {}; };
export const cardsFrom = L => (Array.isArray(L) ? L : []).map(c => { const a = one(c?.a); return {q:one(c?.q), a, ...wrongs(c?.w, a)}; }).filter(c => c.q && c.a).slice(0, 40);

/* how to write a card, for every prompt that asks for some */
const CARD = 'Each question asks one thing. Each answer is short and exact, the way a mark scheme puts it. Give each card three wrong answers for a multiple-choice quiz: ones a student who half knows it would pick, about as long as the right answer and written the same way, but clearly wrong.';
const PLAIN = 'Write symbols, subscripts and superscripts in Unicode (H₂O, x², →, Δ): no LaTeX';
const SHAPE = '[{"q": "question", "a": "answer", "w": ["wrong answer", "wrong answer", "wrong answer"]}]';

/* flashcards from notes and/or photos: {title, cards: [{q, a, w}]}. w is three wrong answers, for quizzes */
export const NOTES_MAX = 15000;   // as much as goes in one request
export async function makeCards({subject, board, topic, spec, notes, images, signal}) {
  const s = await need(), pics = images?.length ? [...images] : null;
  const prompt = `You are making flashcards for a UK A level student ${topic ? `revising ${subject}${board ? ` (${board})` : ''}, topic: "${topic}"` : `who takes ${subject}`}.
${spec ? `The specification says this topic covers: ${spec.slice(0, 1500)}\n` : ''}
From the student's ${pics ? (notes ? 'notes and photos' : 'photos') : 'notes'} below, write up to 25 flashcards that test the facts, definitions, equations, processes and explanations an examiner would expect. Stick to what the material covers; if something in it is wrong, write the card correctly. ${CARD} ${PLAIN} and no markdown.
Reply with only JSON: {"title": "a name for this set of cards, two to six words", "cards": ${SHAPE}}.${pics ? `\nThe attached photo${pics.length > 1 ? 's show' : ' shows'} the student's notes or a page they are revising from.` : ''}${notes ? `\n\nNotes:\n"""\n${notes.slice(0, NOTES_MAX)}\n"""` : ''}`;
  const r = await s.json(prompt, pics ? {signal, images:pics} : {signal});
  return {title:Array.isArray(r) ? '' : one(r?.title).slice(0, 60), cards:cardsFrom(Array.isArray(r) ? r : r?.cards)};
}

/* notes and cards on a YouTube video: {found, title, by, notes, cards, sources: [{title, url}]}
   Claude can't watch a video. With its transcript (o.text) the notes follow it, and o.timed says each line of it starts with
   a time. Without one, Claude searches the web for what that video covers, and says so if it can't tell which video it is. */
export const TRANSCRIPT_MAX = 120000;
export async function videoNotes({id, name, subjects, text, timed, signal}) {
  const s = await need(), url = 'https://www.youtube.com/watch?v=' + id;
  const NOTES = `notes: revision notes on it at A level standard, short enough to revise from: the key ideas, definitions, equations, steps and examples an examiner would expect. Plain text: each heading on its own line starting "# ", each point on its own line starting "- ", **two asterisks** around key terms, and no other markdown. ${PLAIN}.`;
  const CARDS = `cards: up to 20 flashcards that test what the notes say. ${CARD} No markdown in the cards.`;
  const prompt = text ? `Below is the transcript of a YouTube video that a UK A level student (who takes ${subjects}) is revising from.${name ? ` It's called "${name}".` : ''}${timed ? ' Each line starts with the time it was said.' : ''}
Write:
- ${NOTES} Follow the order the video teaches it in.${timed ? ' Start each heading with the time that part of the video begins, like this: "# [3:05] Enzyme structure".' : ''} Captions mishear words, so write the correct term. If the video gets something wrong, write it correctly. Leave out greetings, adverts and anything that isn't teaching.
- ${CARDS}
Reply with only JSON: {"found": true, "title": "a name for these notes, two to eight words", "by": "", "notes": "the notes", "cards": ${SHAPE}, "sources": []}. If it teaches nothing, reply with only {"found": false}.

Transcript:
"""
${text.slice(0, TRANSCRIPT_MAX)}
"""` : `A UK A level student (who takes ${subjects}) wants to revise from this YouTube video: ${url}${name ? `\nThey say it's called "${name}".` : ''}
You can't open links or watch videos. Search the web to find out exactly which video this is and what it covers: try its link, its ID (${id})${name ? ', its title' : ''}, its description, a transcript of it, and the playlist or course it belongs to.
If you can't tell which video it is, reply with only {"found": false}. Never guess from the link.
If you can, write:
- ${NOTES} Cover what that video teaches, and nothing it doesn't.
- ${CARDS}
Reply with only JSON: {"found": true, "title": "the video's title", "by": "its channel", "notes": "the notes", "cards": ${SHAPE}, "sources": [{"title": "page title", "url": "https://…"}]}, with up to four pages you used in sources.`;
  const r = await s.json(prompt, text ? {signal} : {signal, webSearch:true}), notes = String(r?.notes ?? '').replace(/\r\n?/g, '\n').trim();
  return {found:!!r?.found && !!notes, title:one(r?.title).slice(0, 80), by:one(r?.by).slice(0, 60), notes, cards:cardsFrom(r?.cards),
    sources:(Array.isArray(r?.sources) ? r.sources : []).map(x => ({title:one(x?.title).slice(0, 80), url:String(x?.url ?? '')})).filter(x => /^https:\/\/[^\s"'<>]+$/.test(x.url)).slice(0, 4)};
}

/* a short answer for a card you're writing yourself, streamed into onText */
export async function suggestAnswer({subject, deck, q, onText, signal}) {
  const s = await need();
  const prompt = `A UK A level student is writing a flashcard for ${subject ? `${subject}, in a deck called "${deck}"` : `a deck called "${deck}"`}.
Question: ${q.slice(0, 500)}
Write the answer that goes on the back: correct at A level, as short as it can be and still earn the mark (under 25 words, a few words where that's enough). Reply with only the answer: no lead-in, no quotation marks, no markdown, no LaTeX; write symbols in Unicode.`;
  return one((await s(prompt, {onText:({text}) => onText(one(text)), signal})).text);
}

/* a photo of an exam timetable copied out as text, one exam to a line */
export async function copyTimetable({images, signal}) {
  const s = await need();
  const prompt = `The attached photo${images.length > 1 ? 's show' : ' shows'} a UK student's timetable for their exams or mock exams. Copy it out as plain text with one exam on each line, in this order: date, start time or AM/PM, exam code if there is one, subject, paper.
If a date is printed once for several exams, repeat it on each of their lines. Keep the year if it shows one. Copy only what you can see. If you can't read an exam's date, write "no date" in its place: never work one out or guess.
Reply with only those lines. If there are no exams in it, reply with only the word none.`;
  return (await s(prompt, {images, signal})).text.trim();
}

/* a short explanation of a flashcard, streamed into onText */
export async function explain({subject, topic, q, a, typed, onText, signal}) {
  const s = await need();
  const prompt = `A UK A level ${subject} student is revising the topic "${topic}" with this flashcard.
Question: ${q}
Answer: ${a}
${typed?.trim() ? `What they wrote from memory: ${typed.trim().slice(0, 1000)}\n` : ''}
In under 120 words, explain the answer in plain words: why it is right, and a way to remember it. ${typed?.trim() ? 'If what they wrote misses something or gets something wrong, say what, kindly. ' : ''}End with one mistake students often make in the exam on this. Plain text only: no headings, no markdown, no LaTeX; write symbols in Unicode.`;
  return (await s(prompt, {onText, signal})).text;
}

/* marks an exam answer against the question's mark scheme: {points:[{i, ok, why}], level?, mark?, feedback}. images: photos
   of an answer written on paper (answer is then any part of it that was typed). read is what they say, so you can check it was
   read right. number: the photos are of a whole paper, and this is which question it is */
export async function markAnswer({subject, q, answer, images, number, signal}) {
  const s = await need(), pics = images?.length ? [...images] : null, many = pics?.length > 1;
  const pts = q.ms.map((p, i) => `${i}. [${p[0]}] ${p[1]}`).join('\n');
  const lv = q.lv ? q.lv.map(([n, lo, hi, d], i) => `${i}. ${n} (${lo}–${hi} marks): ${d}`).join('\n') : '';
  const prompt = `You are an experienced A level ${subject} examiner. Mark this student's answer against the mark scheme, the way the exam board would: credit a point only if the answer clearly makes it (equivalent wording is fine, and follow-through where the scheme allows it).

Question (${q.m} marks):
${q.d ? q.d + '\n' : ''}${q.q}

Mark scheme points (index. [code] point):
${pts}
${lv ? `\nLevels (index. name (marks): descriptor):\n${lv}\n` : ''}
${pics ? `The student wrote ${number ? `answers to a whole paper by hand. They're in the attached photo${many ? 's, in order' : ''}, and this was question ${number}. Find their answer to this question (they may not have numbered it) and read` : `their answer on paper. It's in the attached photo${many ? 's, in order' : ''}. Read`} all of it first, working and diagrams included, exactly as it's written: don't put right a slip, and don't fill in a step that isn't there. Leave out anything crossed out that they've replaced. If you can't ${number ? 'find an answer to this question' : 'make out an answer'} in ${many ? 'them' : 'it'}, reply with only {"read": ""}.${answer.trim() ? `
They typed this part of it:` : ''}` : 'Student\'s answer:'}${pics && !answer.trim() ? '' : `
"""
${answer.slice(0, 6000)}
"""`}

Reply with only JSON: {${pics ? '"read": "what they wrote, copied out line by line as plain text, with powers as x^2, roots as sqrt(x) and fractions as a/b, any diagram described in [square brackets], and no LaTeX", ' : ''}"points": [{"i": 0, "ok": true, "why": "short reason, under 20 words"}, ...one for every point], ${lv ? '"level": the level index, or -1 if nothing is creditworthy, "mark": the mark within that level, ' : ''}"feedback": "two or three sentences, to the student, on what would have earned more marks"}.`;
  return s.json(prompt, pics ? {signal, images:pics} : {signal});
}

/* Pip's "Ask me a question": a short, friendly answer, streamed into onText */
export async function askPip({question, subjects, onText, signal, name = 'Pip', kind = 'sprout'}) {
  const s = await need();
  const prompt = `You are ${name} (a little ${kind}), the friendly study buddy in Swotbook, a revision app for UK A level students. This student takes ${subjects || 'A levels'}.
They asked: """${question.slice(0, 600)}"""
Answer in under 90 words, warmly and plainly, the way a good tutor talks to a 17-year-old. Be accurate; if it's about exam content, give the exact point an examiner would credit. If the question isn't about studying, answer briefly and kindly, then steer back to revision. Plain text only: no headings, no markdown, no LaTeX; write symbols in Unicode.`;
  return (await s(prompt, {onText, signal})).text;
}
