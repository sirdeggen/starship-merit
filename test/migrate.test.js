import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSave } from '../src/games/starship-merit/save.js';
import { OLD_STATIONS, ALL_OLD, earned, threshold } from '../src/games/starship-merit/rules/migrate-map.js';

test('there are 60 old jobs and the thresholds are the designed ones', () => {
  assert.equal(ALL_OLD.length, 60); assert.equal(new Set(ALL_OLD).size, 60);
  assert.deepEqual(earned('engineering', 1), ['lamp-on']); assert.deepEqual(earned('engineering', 5), ['lamp-on', 'two-lamps']); assert.deepEqual(earned('engineering', 10), ['lamp-on', 'two-lamps', 'bright-lamps']);
  assert.equal(threshold(14, 3, 1), 5); assert.equal(threshold(13, 3, 2), 9); assert.equal(threshold(9, 3, 2), 7);
});
test('counts 0, 1 and all', () => {
  assert.equal(parseSave(JSON.stringify({ v: 2, done: [] })).started, false);
  const one = parseSave(JSON.stringify({ v: 1, done: ['day-one'] })); assert.deepEqual(Object.keys(one.solved), ['lamp-on']); assert.equal(one.legacy.jobs, 1);
  const all = parseSave(JSON.stringify({ v: 2, done: ALL_OLD, rank: 'captain', pins: [1], pair: true, watch: 9 })); assert.equal(Object.keys(all.solved).length, 13); assert.equal(all.chapter, 5); assert.equal(all.legacy.captain, true); assert.equal(Object.keys(all.rounds).length, 0);
  assert.ok(!('rank' in all) && !('watch' in all));
});
test('old names still load: lia-loop counts as daddy-loop', () => {
  const s = parseSave(JSON.stringify({ v: 2, done: ['lia-loop', 'day-one', 'nonsense', 'day-one'] })); assert.equal(s.legacy.jobs, 2);
});
test('every old id belongs to one station', () => { assert.equal(Object.values(OLD_STATIONS).flat().length, 60); });
