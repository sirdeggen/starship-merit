import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { parse, push, solve, solved } from '../src/games/starship-merit/rules/drift.js';

const P = data.puzzles; const G = (id) => parse(P[id].rows);
test('a push glides to the next rock, rim, friend, rail or hatch', () => {
  const g = parse(['.r..#', '.....', '.....']); assert.deepEqual(push(g, [[0, 0]], 0, 'R'), [[1, 0]]); assert.deepEqual(push(g, [[2, 0]], 0, 'R'), [[3, 0]]); assert.equal(push(g, [[3, 0]], 0, 'R'), null);
  assert.deepEqual(push(g, [[0, 2]], 0, 'R'), [[4, 2]]); assert.deepEqual(push(g, [[0, 0], [3, 0]], 0, 'R'), [[1, 0], [3, 0]]);
});
test('fewest pushes are 2, 5 and 8 with 1, 3 and 3 shortest routes', () => {
  for (const [id, min, n] of [['push-off', 2, 1], ['handrails', 5, 3], ['buddy-line', 8, 3]]) { const r = solve(G(id), P[id].walkers, P[id].goals, { extra: 0 }); assert.equal(r.min, min, id); assert.equal(r.count, n, id); }
});
test('the stored paths replay to the hatches', () => {
  for (const id of ['push-off', 'handrails', 'buddy-line']) { let pos = P[id].walkers.map((q) => [...q]); for (const mv of P[id].solution) { pos = push(G(id), pos, Number(mv[0]), mv[1]); assert.ok(pos, `${id} ${mv}`); } assert.ok(solved(G(id), pos, P[id].goals), id); }
});
test('the idea is forced: no rails, no solution; a ghost buddy, no solution', () => {
  assert.equal(solve(G('handrails'), P.handrails.walkers, P.handrails.goals, { noRails: true, maxDepth: 16 }), null);
  assert.equal(solve(G('buddy-line'), P['buddy-line'].walkers, P['buddy-line'].goals, { ghost: true, maxDepth: 16 }), null);
});
test('a hint always has a next push: from every reachable state the solver finds a way', () => {
  const id = 'buddy-line'; const g = G(id); const seen = new Map(); let frontier = [P[id].walkers]; seen.set(JSON.stringify(frontier[0]), 1);
  for (let d = 0; d < 5; d++) { const next = []; for (const pos of frontier) for (let i = 0; i < 2; i++) for (const dir of 'URDL') { const n = push(g, pos, i, dir); if (n && !seen.has(JSON.stringify(n))) { seen.set(JSON.stringify(n), 1); next.push(n); } } frontier = next; }
  for (const k of seen.keys()) { const pos = JSON.parse(k); const r = solved(g, pos, P[id].goals) ? { min: 0 } : solve(g, pos, P[id].goals, { extra: 0, maxDepth: 16 }); assert.ok(r, k); let cur = pos; let steps = 0; while (!solved(g, cur, P[id].goals) && steps < 20) { const s = solve(g, cur, P[id].goals, { extra: 0, maxDepth: 16 }); cur = push(g, cur, Number(s.path[0][0]), s.path[0][1]); steps++; } assert.ok(solved(g, cur, P[id].goals)); }
});
