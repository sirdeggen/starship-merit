import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
const TESTS = { floats: (m) => m === 'ice' || m === 'pumice', melts: (m) => m === 'ice', magnet: (m) => m === 'iron' };
const R = data.puzzles['ring-samples']; const M = data.puzzles['mystery-trays'];
test('ring samples: looks never decide, tests do', () => {
  const colours = {}; for (const s of R.samples) (colours[s.color] ||= new Set()).add(s.material); assert.ok(Object.values(colours).every((x) => x.size >= 2));
  const sig = (m) => Object.values(TESTS).map((f) => f(m)).join(); assert.equal(new Set(['ice', 'rock', 'iron'].map(sig)).size, 3);
});
test('mystery trays: exactly one single test splits the examples, and a colour or shape never does', () => {
  const fits = Object.entries(TESTS).filter(([, f]) => M.trays.A.every((s) => f(s.material)) && M.trays.B.every((s) => !f(s.material))).map(([k]) => k); assert.deepEqual(fits, ['floats']);
  for (const key of ['color', 'shape']) assert.ok(new Set(M.trays.A.map((s) => s[key])).size > 1);
});
test('the pumice teaches the real rule: melting would put two new samples in the wrong tray', () => {
  assert.equal(M.samples.filter((s) => TESTS.melts(s.material) !== TESTS.floats(s.material)).length, 2);
  for (const s of M.samples) assert.equal(M.solution[s.id], TESTS.floats(s.material) ? 'A' : 'B');
});
