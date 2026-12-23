// The story's entry points: Begin, Continue, New game, and where each chapter leads.
import { hasProgress, nextOpen, CHAPTER_IDS, chapterOf } from './save.js';
import { chapterRow } from './data.js';

export function flow(env) {
  env.beginGame = () => { env.update((s) => { s.started = true; }); env.go('opening', { prologue: true }); };
  env.continueGame = () => {
    const s = env.S;
    if (s.pending) return env.go('fallout', { chapter: s.pending.chapter });
    if (s.current?.id.startsWith('round:')) return env.go('round', { chapter: s.current.id.slice(6) });
    if (s.current) return env.go('puzzle', { id: s.current.id });
    const ch = CHAPTER_IDS[s.chapter - 1]; return env.go('board', { chapter: ch });
  };
  env.openBook = () => {};
}
