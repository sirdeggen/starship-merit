import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSave, serialize, freshSave, hasProgress, cleanState, loadSave, writeSave, SAVE_KEY, continueCaption } from '../src/games/starship-merit/save.js';
import { CHAPTER_NAMES } from '../src/games/starship-merit/story.js';

test('broken saves never throw and always come back fresh', () => {
  for (const raw of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}', '', null, undefined, '[]', '7', '"x"', '{"v":3', '{"v":4}', '{}', 'null']) { const s = parseSave(raw); assert.equal(s.v, 3, String(raw)); assert.equal(hasProgress(s), false); }
});
test('round trip keeps what she did', () => {
  const s = freshSave(); s.started = true; s.solved['lamp-on'] = { made: { placed: [[0, 0, 'C', 1]], sw: {} }, helped: ['daddy'] }; s.log.push({ k: 'puzzle', id: 'lamp-on' }); s.facts.push('lamp-on.0'); s.stamps['lamp-on'] = { daddy: true };
  s.rounds['deck-four'] = { checked: ['lamp'], signed: 'claim', claimed: true, fallout: 'fault', corrected: false, mended: false }; s.pending = { kind: 'fallout', chapter: 'deck-four' }; s.free.shelf.push({ name: [2, 5], star: 1, worlds: [{ kind: 'ocean', lane: 2, phase: 0.3, size: 1 }] });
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
