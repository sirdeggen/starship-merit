import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSave, serialize, freshSave, hasProgress, cleanState, loadSave, writeSave, SAVE_KEY, continueCaption, continueTarget } from '../src/games/starship-merit/save.js';
import { CHAPTER_NAMES } from '../src/games/starship-merit/story.js';

test('broken saves never throw and always come back fresh', () => {
  for (const raw of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}', '', null, undefined, '[]', '7', '"x"', '{"v":3', '{"v":4}', '{}', 'null']) { const s = parseSave(raw); assert.equal(s.v, 3, String(raw)); assert.equal(hasProgress(s), false); }
});
test('round trip keeps what she did', () => {
  const s = freshSave(); s.started = true; s.solved['lamp-on'] = { made: { placed: [[0, 0, 'C', 1]], sw: {} }, helped: ['daddy'] }; s.log.push({ k: 'puzzle', id: 'lamp-on' }); s.facts.push('lamp-on.0'); s.stamps['lamp-on'] = { daddy: true };
  s.rounds['deck-four'] = { checked: ['lamp'], signed: 'claim', claimed: true, fallout: 'fault', corrected: false, mended: false }; s.pending = { kind: 'fallout', chapter: 'deck-four' }; s.free.shelf.push({ name: [2, 5], star: 1, worlds: [{ kind: 'ocean', lane: 2, phase: 0.3, size: 1, parent: -1 }, { kind: 'moon', lane: 2, phase: 0.6, size: 0, parent: 0 }] });
  const t = parseSave(serialize(s)); assert.deepEqual(t.solved, s.solved); assert.deepEqual(t.rounds, s.rounds); assert.deepEqual(t.pending, s.pending); assert.deepEqual(t.free.shelf, s.free.shelf); assert.equal(hasProgress(t), true);
});
test('wrong types and huge arrays reset only that field', () => {
  const raw = JSON.stringify({ v: 3, started: true, chapter: 'zz', solved: { 'lamp-on': { made: 5, helped: ['nobody', 'daddy'] }, nope: {} }, facts: Array(500).fill('lamp-on.0'), log: Array(500).fill({ k: 'puzzle', id: 'lamp-on' }), free: { shelf: Array(30).fill({ name: [1, 1], worlds: [] }) }, current: { id: 'lamp-on', round: 99, state: { placed: Array(200).fill([0, 0, 'C', 9]) } } });
  const s = parseSave(raw); assert.equal(s.chapter, 1); assert.deepEqual(Object.keys(s.solved), ['lamp-on']); assert.deepEqual(s.solved['lamp-on'].helped, ['daddy']); assert.equal(s.solved['lamp-on'].made, null);
  assert.ok(s.facts.length <= 1); assert.ok(s.log.length <= 80); assert.ok(s.free.shelf.length <= 8); assert.ok(s.current.state.placed.length <= 1);
});
test('mid-puzzle state is clamped to what the board can hold', () => {
  assert.equal(cleanState('lamp-on', 'nope'), null); assert.equal(cleanState('nope', {}), null);
  const w = cleanState('lamp-on', { placed: [[0, 0, 'C', 1], [0, 0, 'C', 2], [9, 9, 'S', 0], [1, 0, 'X', 0]] }); assert.equal(w.placed.length, 1);
  assert.deepEqual(cleanState('push-off', { pos: [[99, -4]], stack: ['0R', 'zz'] }), { pos: [[5, 0]], stack: ['0R'] });
  assert.equal(cleanState('push-off', { pos: [[1, 1], [2, 2]], stack: [] }), null);
  assert.equal(cleanState('falling-around', { angle: 900, notch: 99 }).notch, 10);
});
test('storage that throws still plays', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(loadSave(bad).v, 3); assert.equal(writeSave(freshSave(), bad), false);
  const mem = new Map(); const ok = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }; assert.equal(writeSave(freshSave(), ok), true); assert.ok(mem.has(SAVE_KEY));
});
test('Continue says where she was', () => {
  const s = freshSave(); s.started = true; s.solved['lamp-on'] = { made: null, helped: [] }; assert.equal(continueCaption(s, CHAPTER_NAMES), 'Deck Four, job 2');
  s.solved['two-lamps'] = { made: null, helped: [] }; s.solved['bright-lamps'] = { made: null, helped: [] }; assert.equal(continueCaption(s, CHAPTER_NAMES), 'Deck Four, the night round');
});

test('each job keeps its own draft; a draft for a solved job or a broken one is dropped', () => {
  const s = freshSave(); s.started = true; s.drafts['bright-lamps'] = { round: 0, state: { placed: [[0, 0, 'C', 1]], sw: {} } }; s.drafts['lamp-on'] = { round: 0, state: { placed: [[0, 0, 'C', 1]], sw: {} } }; s.solved['lamp-on'] = { made: null, helped: [] };
  s.drafts['two-lamps'] = { round: 0, state: 'nope' };
  const t = parseSave(JSON.stringify(s)); assert.equal(t.drafts['bright-lamps'].state.placed.length, 1); assert.equal(t.drafts['lamp-on'], undefined); assert.equal(t.drafts['two-lamps'], undefined);
});
test('a moon only orbits a world that is not itself a moon', () => {
  const s = freshSave(); s.free.sketch.worlds = [{ kind: 'moon', lane: 1, phase: 0, size: 0, parent: 1 }, { kind: 'moon', lane: 1, phase: 0, size: 0, parent: 0 }, { kind: 'ocean', lane: 2, phase: 0, size: 1, parent: -1 }, { kind: 'moon', lane: 2, phase: 0, size: 0, parent: 2 }];
  const w = parseSave(JSON.stringify(s)).free.sketch.worlds; assert.deepEqual(w.map((x) => x.parent), [-1, -1, -1, 2]);
});
test('reloading on the first board, before any job, still offers Continue', () => {
  const s = freshSave(); assert.equal(hasProgress(s), false); s.started = true; assert.equal(hasProgress(s), false); s.seen.intros.push('deck-four'); assert.equal(hasProgress(s), true);
});
test('Continue goes to the night round once every job is solved, and its caption names the job she was in', () => {
  const s = freshSave(); s.started = true; for (const p of ['lamp-on', 'two-lamps', 'bright-lamps']) s.solved[p] = { made: null, helped: [] };
  assert.deepEqual(continueTarget(s), { kind: 'round', chapter: 'deck-four' });
  s.rounds['deck-four'] = { checked: [], signed: 'all' }; s.chapter = 1; assert.equal(continueTarget(s).kind, 'board');
  const m = freshSave(); m.started = true; m.chapter = 5; m.current = { id: 'slingshot-home', round: 0, state: null }; assert.equal(continueTarget(m).job, 4); assert.equal(continueCaption(m, { rings: 'Rings' }), 'Rings, job 4');
});
test('the report ink keeps only real crewmates and is optional', () => {
  const s = freshSave(); s.started = true; s.ink = { mia: true, nobody: true, daddy: 0 }; const t = parseSave(JSON.stringify(s)); assert.deepEqual(t.ink, { mia: true });
  assert.deepEqual(parseSave('{"v":3,"started":true,"ink":[1,2]}').ink, {});
});

test('Continue caption on a waiting fallout names what the crew found, and the orbit start is not already a winning aim', async () => {
  const s = freshSave(); s.started = true; s.chapter = 2; s.pending = { kind: 'fallout', chapter: 'deck-four' };
  assert.match(continueCaption(s, CHAPTER_NAMES), /what the crew found/);
  const d = (await import('../src/games/starship-merit/puzzles/data.json', { with: { type: 'json' } })).default.puzzles['falling-around'];
  assert.ok(d.start && !d.windows.some((w) => w.notch === d.start.notch && d.start.angle >= w.from && d.start.angle <= w.to));
});

test('a save made before the 2x3 lamp-on board still loads: old tiles are dropped, the job stays solved', () => {
  const old = freshSave(); old.started = true;
  old.solved['lamp-on'] = { made: { placed: [[0, 0, 'C', 1], [1, 0, 'S', 1], [2, 0, 'C', 2], [0, 2, 'C', 0], [1, 2, 'S', 1], [2, 2, 'C', 3]], sw: {}, dim: false }, helped: [] };
  old.current = { id: 'lamp-on', round: 0, state: { placed: [[0, 0, 'C', 1], [1, 0, 'S', 1], [2, 0, 'C', 2]], sw: {} } };
  const back = parseSave(JSON.stringify(old));
  assert.ok(back.solved['lamp-on']);
  const made = back.solved['lamp-on'].made;
  assert.ok(!made || made.placed.every(([c, r, t]) => c < 2 && r < 3 && t === 'C'));
  const st = back.current?.state; assert.ok(!st || st.placed.every(([c, r, t]) => c < 2 && r < 3 && t === 'C'));
});

test('Continue after a chapter rest lands on the next chapter, which still owes its story panels', async () => {
  const { needsIntro } = await import('../src/games/starship-merit/save.js');
  const s = freshSave(); s.started = true; s.chapter = 2; s.solved['lamp-on'] = { made: null, helped: [] }; s.solved['two-lamps'] = { made: null, helped: [] }; s.solved['bright-lamps'] = { made: null, helped: [] };
  s.rounds['deck-four'] = { checked: ['lamp'], signed: 'all', claimed: false, fallout: null, corrected: false }; s.seen.intros = ['deck-four'];
  const t = continueTarget(s); assert.equal(t.kind, 'board'); assert.equal(t.chapter, 'moonlight'); assert.ok(needsIntro(s, 'moonlight'));
  assert.ok(!needsIntro(s, 'deck-four'), 'the first chapter has the prologue, not a chapter intro');
  s.seen.intros.push('moonlight'); assert.ok(!needsIntro(s, 'moonlight'));
  const legacy = freshSave(); legacy.started = true; assert.ok(!needsIntro(legacy, continueTarget(legacy).chapter));
});
