// Puzzle data (verified by docs/design/check.mjs) and the words that go with it.
import DATA from './puzzles/data.json' with { type: 'json' };
import * as ST from './story.js';

export const CHAPTERS = DATA.chapters;
export const PUZ = DATA.puzzles;
export const CHAPTER_NAMES = ST.CHAPTER_NAMES;
export const chapterRow = (id) => CHAPTERS.find((c) => c.id === id);
export const chapterOfPuzzle = (pid) => CHAPTERS.find((c) => c.puzzles.includes(pid)).id;
export const chapterStory = (cid) => ST.CHAPTERS[cid];
export const crewOf = (cid) => ST.CHAPTERS[cid].crew;
export const storyOf = (pid) => ST.CHAPTERS[chapterOfPuzzle(pid)].puzzles[pid];
export const indexInChapter = (pid) => chapterRow(chapterOfPuzzle(pid)).puzzles.indexOf(pid);
export const nextPuzzle = (pid) => { const c = chapterRow(chapterOfPuzzle(pid)); return c.puzzles[c.puzzles.indexOf(pid) + 1] || null; };

/** Facts a solve earns: [{ key, line }]. A fact with `when` is earned only by that result (made.dim). */
export function factsFor(pid, made) {
  return (storyOf(pid).facts || []).map((f, i) => ({ key: `${pid}.${f.id ?? i}`, line: f, when: f.when })).filter((f) => !f.when || (f.when === 'dim') === Boolean(made?.dim));
}
export const FIRST_PUZZLE = CHAPTERS[0].puzzles[0];
