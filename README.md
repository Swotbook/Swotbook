# Swotbook

A free revision planner for UK A level students. It runs entirely in the browser: no accounts, no sign-up, and progress is saved on the student's own device.

**Subjects and boards:** Maths, Physics, Chemistry, Biology, Geography and Psychology, for AQA, Edexcel and OCR. Biology also offers Edexcel A (Salters-Nuffield) and Edexcel B.

**Features**
- Pick your subjects, exam boards and exam year on the first visit.
- Eight sections: Today, Flashcards, Questions, Subjects, Timetable, Homework, Exams and Progress. On a laptop they are a sidebar, with today's XP, streak and exam countdown, the feature list and Settings at its foot. On a phone the first four are a tab bar along the bottom and the rest, with Settings, are under More; the feature list and Settings are also the two buttons at the top right.
- Everything Swotbook can do: the grid button (or ? or Ctrl K) opens a searchable list of every feature, each a button that goes straight to it, with the keyboard shortcuts. A dot on the button marks new features until you open it.
- Pip, a study buddy: a small character that pops up from the corner to cheer you on (daily goal, level, streak, badges, a run of right answers, a finished round, session or timer) and, once a day, to say hello with the most useful thing to do, such as flashcards due, an exam coming up or the next timetable session. Tap Pip, by your stats or when it pops up, for an idea or a study tip. It celebrates instead of the pop-up messages, keeps quiet on the welcome screen, during a timed exam question and while you type, and can be turned off in Settings > Appearance.
- Flashcards: today's review across all your subjects, each subject's deck with how much you've learned, a search over every card, your trickiest cards (the ones you forget most) in one review, and your own cards.
- Questions: every exam question for your subjects in one list, filtered by subject, topic, length and whether you've tried it or scored under 60%, with a random pick, your best mark on each, what the command words mean, and links to real past papers.
- A revision timetable: set your free time on school days and at weekends, how long each session is and which days you revise, and it plans the next seven days from the same things Next up weighs (weakest topics, nearest exams, least revised), with subjects taking turns and exam days marked. Start a session with the focus timer, tick it off (that logs it, with its XP), or add the week to your calendar as an .ics file. Today shows today's sessions.
- A weak-spot check to start: 12 quick multiple-choice questions, one from each of 12 topics across your subjects. Each answer rates its topic red or amber, or leaves it for later if you haven't learned it yet, so Next up and your flashcards start where you need them most. It can be run again for one subject from Subjects.
- Every specification topic, with a red/amber/green confidence rating and links to the specification, past papers and topic questions.
- Spaced-repetition flashcards with typed recall, blurting, and your own cards. Built-in decks cover all six subjects: about 1,400 cards written for Edexcel Maths, AQA Physics, Chemistry, Biology and Psychology, and Edexcel Geography, and matched to the other boards' topics.
- Import a set of cards into any topic: paste from Quizlet, Anki, a spreadsheet or your own notes, check the preview, untick any you don't want, and add them.
- Timed exam questions for Maths, Physics and Edexcel Geography, marked against a mark scheme point by point (or by level for extended answers). The built-in questions are written for this site in the style of the real papers; students can add real questions and mark schemes from past papers, saved on their device only.
- Next up on Today: one suggested topic, picked from your ratings, your nearest exam, this week's balance, flashcards due and what you haven't touched for a while.
- A focus timer (15 to 60 minutes) that keeps running when you switch tabs or reload, and adds itself to the weekly chart when it ends.
- Quick quizzes: rounds of 10 multiple-choice questions made from the flashcards, with runs of right answers worth more XP. A miss goes into that day's flashcard review. Start one from Today, a subject, a topic or Next up.
- XP for every kind of revision, with a daily goal, levels, a streak (with rest days earned every 7 days in a row) and 22 badges. Progress shows your level, a 15-week calendar and the badges.
- Homework list that can import a pasted list from Satchel One, Google Classroom, Teams or Class Charts, or a calendar file, a weekly revision-hours chart, exam countdowns and past paper scores.
- In the copy that runs inside Claude, three extra buttons use Claude on the student's own Claude account, with no API key anywhere: Make cards with Claude (from pasted notes or photos of them, into the import preview to check), Explain this on a flashcard, and Mark it with Claude on an exam answer (Claude ticks the mark scheme points it would credit, with a reason for each; the student decides). They are hidden everywhere else.
- Works offline once opened, and installs as an app (web app manifest) on Android, Chrome and Edge, or from Safari's Add to Home Screen.
- Appearance settings: light, dark or match the device (inside Claude it follows Claude's theme), seven accent colours (used for the main button on each screen, the open section and progress), three heading fonts (Inter by default), four text sizes, and a switch to turn off animations and confetti. The choice is applied before the page draws, so there is no flash.
- Backup and restore as text, to move progress between devices.

**How it's built:** static HTML, CSS and JavaScript modules, with no build step. It is hosted on GitHub Pages.
- `js/boards.js`: subjects, boards, topic lists, papers and links.
- `js/data/`: built-in flashcard decks and exam question banks. Only add cards or questions to the end of a list, because saved progress is linked to each one's position. Each deck's `alias` lends its cards to other boards' topics that are split differently (`js/course.js` resolves it).
- `js/questions.js` and `js/views/exam.js`: timing, answer checking and marking for exam questions.
- `js/views/focus.js`: the Next up suggestion and the focus timer (kept in this browser under `swotbook-focus`).
- `js/views/quiz.js`: quiz rounds and the weak-spot check; wrong answers are other cards' answers from the same topic, matched by length.
- `js/ai.js`: the Claude features, through the Claude artifact runtime's `sample` capability. Nothing here works outside Claude, and no key is stored or sent.
- `js/parsecards.js`: turns pasted text into cards. It finds the separator most lines share (tab, dash, colon, equals and so on), reads Q:/A: lines, and cleans up Anki's HTML.
- `js/look.js`: the Appearance settings, saved in `prefs.look`. `js/look-boot.js`, loaded at the top of `index.html`, applies the saved look before first paint. Colours are CSS variables, so the dark theme and each accent are a few lines in `css/style.css`. The last block of that file, "app shell & system", is the current design: the sidebar and phone tab bar, the accent (`--tint`), buttons, switches and type.
- `js/views/flashcards.js`, `js/views/questionbank.js` and `js/views/timetable.js`: the Flashcards, Questions and Timetable tabs. The timetable is kept in `prefs.plan`; a session counts as done when revision on its topic is logged that day.
- `js/views/features.js`: the list of everything Swotbook can do, and its keyboard shortcuts.
- `js/views/buddy.js`: Pip, the study buddy: its drawing (one SVG with a set of moods), what it says and when. Other files report moments with `emit()` from `js/util.js`; XP celebrations reach it through `setSpeaker()` in `js/xp.js`. What Pip has already said today is kept on the device in `localStorage` (`swotbook-buddy`).
- `js/xp.js`: XP, levels, the streak and badges. All of it is worked out from saved revision, so it syncs with it; the only extra data is quiz rounds.
- `js/config.js`: the "Suggest a feature" link. Cloud sync is off. The optional Supabase sync code is in `js/sync/`; see `supabase/SETUP.md`.

Topic lists and paper details follow each board's specification, but students should always check their own specification and exam timetable.
