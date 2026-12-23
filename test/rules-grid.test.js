import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { parseChart, fly, solveChart, label } from '../src/games/starship-merit/rules/chart.js';
import { candidates, taxi } from '../src/games/starship-merit/rules/probe.js';

const P = data.puzzles; const cell = (s) => [s.charCodeAt(0) - 65, Number(s.slice(1)) - 1];
test('a leg needs a straight line with no rock between', () => { const g = parseChart(P['safe-lane'].rows); assert.equal(fly(g, g.start, [0, 3]) !== null, true); assert.equal(fly(g, g.start, [5, 5]), null); assert.equal(fly(g, [0, 0], [0, 1])?.length, 1); });
test('the route needs 6 legs and has 6 shortest routes', () => { const g = parseChart(P['safe-lane'].rows); const r = solveChart(g); assert.equal(r.min, 6); assert.equal(r.count, 6); assert.equal(P['safe-lane'].solution.length, 6); });
test('the stored route flies and collects every buoy', () => { const g = parseChart(P['safe-lane'].rows); let at = g.start; const got = new Set(); for (const l of P['safe-lane'].solution) { const cells = fly(g, at, cell(l)); assert.ok(cells, l); for (const [x, y] of cells) g.buoys.forEach((b, i) => { if (b[0] === x && b[1] === y) got.add(i); }); at = cell(l); } assert.equal(got.size, g.buoys.length); assert.deepEqual(at, g.port); });
test('two pings leave four squares and 18 third pings separate them', () => {
  const p = P['lost-probe']; const pings = p.pings.map((q) => ({ at: cell(q.at), d: q.d })); const c = candidates(8, pings); assert.equal(c.length, 4);
  let sep = 0; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) if (new Set(c.map((k) => taxi([x, y], k))).size === 4) sep++; assert.equal(sep, 18);
  const third = cell(p.solution.thirdPing); assert.equal(candidates(8, [...pings, { at: third, d: taxi(third, cell(p.probe)) }]).length, 1);
});
test('the plot calls draw the W of Cassiopeia', () => { const p = P['which-square']; assert.deepEqual(p.calls.map((c) => cell(c)[1]), [2, 0, 2, 0, 2]); assert.equal(label(0, 2), 'A3'); });
