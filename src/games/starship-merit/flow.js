// The story's entry points and how each part leads to the next. Nothing starts by itself: she always presses a key.
import { CHAPTER_IDS } from './save.js';
import { helpedIn } from './screens/credits.js';
import { openBook } from './screens/book.js';
import { chapterRow } from './data.js';

export function flow(env) {
  env.beginGame = () => { env.update((s) => { s.started = true; }); env.go('opening', { prologue: true }); };
  env.continueGame = () => {
    const s = env.S;
    if (s.pending) return env.go('fallout', { chapter: s.pending.chapter, then: CHAPTER_IDS[CHAPTER_IDS.indexOf(s.pending.chapter) + 1] || null });
    if (s.current?.id.startsWith('round:')) return env.go('round', { chapter: s.current.id.slice(6) });
    if (s.current) return env.go('puzzle', { id: s.current.id });
    // the first chapter whose jobs are not all done, or whose night round is not yet signed
    for (const cid of CHAPTER_IDS) {
      if (CHAPTER_IDS.indexOf(cid) + 1 > s.chapter) break;
      if (!env.jobsDone(cid)) return env.go('board', { chapter: cid });
      if (!env.S.rounds[cid]?.signed) return env.go('round', { chapter: cid });
    }
    return env.go('board', { chapter: CHAPTER_IDS[Math.min(4, s.chapter - 1)] });
  };
  /** Every job of the chapter is solved. */
  env.jobsDone = (cid) => chapterRow(cid).puzzles.every((p) => env.S.solved[p]);
  /** The jobs are done but the night round has not been signed: the board offers the round. */
  env.roundDue = (cid) => env.jobsDone(cid) && !env.S.rounds[cid]?.signed;
  env.openBook = () => openBook(env);
  /** After the night round is signed: the credit page if anyone helped, then rest (or the ending after the last round). */
  env.finishRound = (chapter) => {
    if (helpedIn(env.S, chapter).length) return env.go('credits', { chapter });
    return env.afterCredits(chapter);
  };
  env.afterCredits = (chapter) => {
    if (chapter === CHAPTER_IDS.at(-1)) { if (env.S.pending) return env.go('fallout', { chapter, then: null }); return env.go('ending'); }
    return env.go('rest', { chapter });
  };
  /** Going on to the next chapter: a waiting fallout scene plays first, then the opening panels. */
  env.enterChapter = (next) => {
    if (env.S.pending) return env.go('fallout', { chapter: env.S.pending.chapter, then: next });
    return env.openChapter(next);
  };
  env.openChapter = (next) => (env.S.seen.intros.includes(next) ? env.go('board', { chapter: next }) : env.go('opening', { chapter: next }));
  env.afterFallout = (then, chapter) => {
    if (then) return env.openChapter(then);
    if (chapter === CHAPTER_IDS.at(-1)) return env.go('ending');
    return env.go('hall');
  };
}
