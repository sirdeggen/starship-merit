import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
const S = data.puzzles['pea-seed'].stages;
test('both stages can be made exactly, in two ways, within the tray', () => {
  for (const st of S) { assert.equal(st.solutions.length, 2); for (const s of st.solutions) { assert.equal(s.H * 100 + s.T * 10 + s.U, st.target); assert.ok(s.H <= st.tray.H && s.T <= st.tray.T && s.U <= st.tray.U); } }
  assert.deepEqual(S.map((s) => s.target), [30, 109]);
});
test('the numbers are true: 30 Earths to the Moon, 109 across the Sun', () => { assert.equal(Math.round(384400 / 12742), 30); assert.equal(Math.round(1391400 / 12742), 109); });
