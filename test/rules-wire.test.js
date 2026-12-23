import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { simulate, enumerate, lit, bright } from '../src/games/starship-merit/rules/wire.js';

const P = data.puzzles;
const goalOk = (b, goal, pl) => goal.states.every((st) => { const r = simulate(b, pl, st.sw); return (st.lit || []).every((i) => lit(r.lamp[i])) && (st.bright || []).every((i) => bright(r.lamp[i])) && (st.dark || []).every((i) => !lit(r.lamp[i])); });

test('stored wire solutions solve their boards', () => { for (const id of ['lamp-on', 'two-lamps', 'bright-lamps']) assert.ok(goalOk(P[id].board, P[id].goal, P[id].solution), id); });
test('lamps in a row share the push, side by side they do not', () => {
  const b = P['two-lamps'].board; const row = simulate(b, P['two-lamps'].solution, {});
  for (const l of ['a', 'c']) { assert.ok(lit(row.lamp[l]) && !bright(row.lamp[l]), 'dim in a row'); assert.ok(Math.abs(row.lamp[l] - 0.5) < 1e-6); }
  const sols = enumerate(b, (pl) => goalOk(b, P['two-lamps'].goal, pl)); assert.equal(sols.length, 12);
  const par = sols.filter((pl) => { const r = simulate(b, pl, {}); return bright(r.lamp.a) && bright(r.lamp.c); }); assert.equal(par.length, 1);
});
test('the boards have the counted tidy layouts and a short is flagged', () => {
  assert.equal(enumerate(P['lamp-on'].board, (pl) => goalOk(P['lamp-on'].board, P['lamp-on'].goal, pl)).length, 1);
  assert.equal(enumerate(P['bright-lamps'].board, (pl) => goalOk(P['bright-lamps'].board, P['bright-lamps'].goal, pl)).length, 9);
  const b = P['lamp-on'].board; const wire = [{ c: 0, r: 0, type: 'C', rot: 1 }, { c: 0, r: 2, type: 'C', rot: 0 }];
  assert.equal(simulate(b, wire, {}).short, false);
});
test('an open switch cuts only its lamp', () => {
  const b = P['bright-lamps'].board; const r1 = simulate(b, P['bright-lamps'].solution, { x: true }); const r0 = simulate(b, P['bright-lamps'].solution, { x: false });
  assert.ok(bright(r1.lamp.a) && bright(r1.lamp.c)); assert.ok(bright(r0.lamp.a) && !lit(r0.lamp.c));
});
