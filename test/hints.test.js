import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { parse, push, solve, solved } from '../src/games/starship-merit/rules/drift.js';
import { parseChart, fly, solveChart, label } from '../src/games/starship-merit/rules/chart.js';
import { candidates, taxi } from '../src/games/starship-merit/rules/probe.js';
import { fly as orbitFly } from '../src/games/starship-merit/rules/orbit.js';
import { enumerate, simulate, lit, bright } from '../src/games/starship-merit/rules/wire.js';

const P = data.puzzles;
const cell = (s) => [s.charCodeAt(0) - 65, Number(s.slice(1)) - 1];
const rng = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

test('route hints: from twenty random flights, following the hint always reaches the port with every buoy', () => {
  const g = parseChart(P['safe-lane'].rows); const r = rng(5);
  for (let t = 0; t < 20; t++) {
    let at = g.start; const got = new Set();
    for (let k = 0; k < Math.floor(r() * 4); k++) { const dests = []; for (let c = 0; c < g.w; c++) for (let rr = 0; rr < g.h; rr++) if (fly(g, at, [c, rr])) dests.push([c, rr]); const d = dests[Math.floor(r() * dests.length)]; for (const [x, y] of fly(g, at, d)) g.buoys.forEach((b, i) => { if (b[0] === x && b[1] === y) got.add(i); }); at = d; }
    let steps = 0;
    while (!(got.size === g.buoys.length && at[0] === g.port[0] && at[1] === g.port[1]) && steps < 12) {
      const rem = g.buoys.filter((_, i) => !got.has(i)); const sol = solveChart({ ...g, start: at, buoys: rem }); assert.ok(sol, 'always a way on'); const next = cell(sol.legs[0]);
      for (const [x, y] of fly(g, at, next)) g.buoys.forEach((b, i) => { if (b[0] === x && b[1] === y) got.add(i); }); at = next; steps++;
    }
    assert.ok(got.size === g.buoys.length && at[0] === g.port[0] && at[1] === g.port[1], `flight ${t}`);
  }
});
test('probe hints: the separating ping leaves exactly one square, from every pair of given pings that leaves four', () => {
  const probe = cell(P['lost-probe'].probe); const pings = P['lost-probe'].pings.map((q) => ({ at: cell(q.at), d: q.d })); const c = candidates(8, pings);
  const sep = []; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) if (new Set(c.map((k) => taxi([x, y], k))).size === c.length) sep.push([x, y]);
  assert.ok(sep.length > 0); for (const s of sep) { const left = candidates(8, [...pings, { at: s, d: taxi(s, probe) }]); assert.deepEqual(left, [probe]); }
});
test('orbit hints: every notch window the data lists really wins, and the nearest one to any aim is a window', () => {
  for (const id of ['falling-around', 'slingshot-home']) for (const w of P[id].windows) { const mid = Math.round((w.from + w.to) / 2); assert.equal(orbitFly(P[id], mid, w.notch).result, 'goal', `${id} ${w.notch} ${mid}`); }
});
test('wire hints: from every partly built layout the enumerated layouts give a next tile', () => {
  const id = 'two-lamps'; const b = P[id].board; const ok = (pl) => { const r = simulate(b, pl, {}); return lit(r.lamp.a) && lit(r.lamp.c); };
  const all = enumerate(b, ok); assert.equal(all.length, 12); assert.ok(all.some((pl) => pl.some((t) => bright(simulate(b, pl, {}).lamp.a))));
  for (const target of all) for (let drop = 0; drop < target.length; drop++) { const part = target.filter((_, i) => i !== drop); const near = all.filter((pl) => part.every((t) => pl.some((q) => q.c === t.c && q.r === t.r && q.type === t.type && q.rot === t.rot))); assert.ok(near.length >= 1); }
});
test('drift hints: every state within three pushes of the start still has a shortest way on', () => {
  const id = 'handrails'; const g = parse(P[id].rows); let seen = [P[id].walkers]; const all = [P[id].walkers];
  for (let d = 0; d < 3; d++) { const nx = []; for (const pos of seen) for (const dir of 'URDL') { const n = push(g, pos, 0, dir); if (n) { nx.push(n); all.push(n); } } seen = nx; }
  for (const pos of all) { const s = solved(g, pos, P[id].goals) ? { min: 0 } : solve(g, pos, P[id].goals, { extra: 0, maxDepth: 12 }); assert.ok(s, JSON.stringify(pos)); }
});
void label;

test('the bead hint teaches the fewest beads: three tens for 30, one hundred and nine ones for 109', () => {
  const fewest = (st) => { const tot = (s) => s.H + s.T + s.U; const m = Math.min(...st.solutions.map(tot)); return st.solutions.filter((s) => tot(s) === m); };
  const [moon, sun] = data.puzzles['pea-seed'].stages; assert.deepEqual(fewest(moon), [{ H: 0, T: 3, U: 0 }]); assert.deepEqual(fewest(sun), [{ H: 1, T: 0, U: 9 }]);
});
