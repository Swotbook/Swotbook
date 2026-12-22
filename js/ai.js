/* Claude features: making cards from notes or photos, explaining a flashcard, and marking an exam answer.
   Only the copy of Swotbook that runs inside Claude can use them: the page asks Claude on the student's own
   Claude account, so there is no API key anywhere. Everywhere else ai() resolves null, the body never gets
   the "ai" class, and every .ai-only control stays hidden (.ai-img-only too, unless photos can be sent).
   Claude's answers are always shown as text, never as HTML. */
let P = null, off = false;
export let imgMax = 0, imgTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export async function ai() {
  if (off || !window.claude?.use) return null;
  return (await (P ||= window.claude.use('sample').catch(() => null))) || null;
}
export async function initAI() {
  const s = await ai(); if (!s) return;
  document.body.classList.add('ai');
  const L = await s.limits().catch(() => null);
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
    images_unavailable:'Photos can’t be sent from here. Paste the text instead.'
  }[c] || 'Couldn’t reach Claude just now. Try again.';
}
const need = async () => { const s = await ai(); if (!s) throw {code:'not_granted'}; return s; };
const one = s => String(s ?? '').replace(/\s+/g, ' ').trim();

/* flashcards from notes and/or photos: [{q, a}] */
export const NOTES_MAX = 15000;   // as much as goes in one request
export async function makeCards({subject, board, topic, spec, notes, images, signal}) {
  const s = await need(), pics = images?.length ? [...images] : null;
  const prompt = `You are making flashcards for a UK A level student ${topic ? `revising ${subject} (${board}), topic: "${topic}"` : `who takes ${subject}`}.
${spec ? `The specification says this topic covers: ${spec.slice(0, 1500)}\n` : ''}
From the student's ${pics ? (notes ? 'notes and photos' : 'photos') : 'notes'} below, write up to 25 flashcards that test the facts, definitions, equations, processes and explanations an examiner would expect. Stick to what the material covers; if something in it is wrong, write the card correctly. Each question asks one thing. Each answer is short and exact, the way a mark scheme puts it. Write symbols, subscripts and superscripts in Unicode (H₂O, x², →, Δ): no LaTeX and no markdown.
Reply with only a JSON array of {"q": "question", "a": "answer"} objects.${pics ? `\nThe attached photo${pics.length > 1 ? 's show' : ' shows'} the student's notes or a page they are revising from.` : ''}${notes ? `\n\nNotes:\n"""\n${notes.slice(0, NOTES_MAX)}\n"""` : ''}`;
  const r = await s.json(prompt, pics ? {signal, images:pics} : {signal});
  return (Array.isArray(r) ? r : []).map(c => ({q:one(c?.q), a:one(c?.a)})).filter(c => c.q && c.a).slice(0, 40);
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
  return (await s(prompt, {onText, signal, modelTier:'quick'})).text;
}

/* marks an exam answer against the question's mark scheme: {points:[{i, ok, why}], level?, mark?, feedback} */
export async function markAnswer({subject, q, answer, signal}) {
  const s = await need();
  const pts = q.ms.map((p, i) => `${i}. [${p[0]}] ${p[1]}`).join('\n');
  const lv = q.lv ? q.lv.map(([n, lo, hi, d], i) => `${i}. ${n} (${lo}–${hi} marks): ${d}`).join('\n') : '';
  const prompt = `You are an experienced A level ${subject} examiner. Mark this student's answer against the mark scheme, the way the exam board would: credit a point only if the answer clearly makes it (equivalent wording is fine, and follow-through where the scheme allows it).

Question (${q.m} marks):
${q.d ? q.d + '\n' : ''}${q.q}

Mark scheme points (index. [code] point):
${pts}
${lv ? `\nLevels (index. name (marks): descriptor):\n${lv}\n` : ''}
Student's answer:
"""
${answer.slice(0, 6000)}
"""

Reply with only JSON: {"points": [{"i": 0, "ok": true, "why": "short reason, under 20 words"}, ...one for every point], ${lv ? '"level": the level index, or -1 if nothing is creditworthy, "mark": the mark within that level, ' : ''}"feedback": "two or three sentences, to the student, on what would have earned more marks"}.`;
  return s.json(prompt, {signal});
}

/* Pip's "Ask me a question": a short, friendly answer, streamed into onText */
export async function askPip({question, subjects, onText, signal, name = 'Pip', kind = 'sprout'}) {
  const s = await need();
  const prompt = `You are ${name} (a little ${kind}), the friendly study buddy in Swotbook, a revision app for UK A level students. This student takes ${subjects || 'A levels'}.
They asked: """${question.slice(0, 600)}"""
Answer in under 90 words, warmly and plainly, the way a good tutor talks to a 17-year-old. Be accurate; if it's about exam content, give the exact point an examiner would credit. If the question isn't about studying, answer briefly and kindly, then steer back to revision. Plain text only: no headings, no markdown, no LaTeX; write symbols in Unicode.`;
  return (await s(prompt, {onText, signal, modelTier:'quick'})).text;
}
