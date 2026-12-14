/* Loads the course you chose (subjects, boards, flashcards) and redraws everything. */
import { setCourse } from './course.js';
import { LEGACY } from './boards.js';
import { S, adoptLegacy, refresh } from './store.js';
import { resetSubjects } from './views/subjects.js';

export async function applyCourse() {
  adoptLegacy(LEGACY);
  await setCourse(S.prefs.course || {});
  resetSubjects();
  refresh();
}
