import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { fly } from '../src/games/starship-merit/rules/orbit.js';

const P = data.puzzles; const hash = (r) => crypto.createHash('sha1').update(JSON.stringify(r)).digest('hex');
test('the same inputs give the same flight, twice', () => { for (const id of ['falling-around', 'slingshot-home']) assert.equal(hash(fly(P[id], 100, 5)), hash(fly(P[id], 100, 5))); });
test('the stored launches reach their goals', () => { for (const id of ['falling-around', 'slingshot-home']) for (const s of P[id].solutions) assert.equal(fly(P[id], s.angle, s.notch).result, 'goal', `${id} ${s.angle}`); });
test('a straight shot to the home beacon lands on Saturn', () => { assert.equal(fly(P['slingshot-home'], 46, 10).result, 'landed'); });
test('every winning window is at least 6 degrees wide somewhere and its centre wins', () => {
  for (const id of ['falling-around', 'slingshot-home']) { const widest = Math.max(...P[id].windows.map((w) => w.to - w.from + 1)); assert.ok(widest >= 6, id); for (const w of P[id].windows) if (w.to - w.from >= 5) assert.equal(fly(P[id], Math.round((w.from + w.to) / 2), w.notch).result, 'goal'); }
});
test('every winning path stays inside the drawn view', () => {
  for (const id of ['falling-around', 'slingshot-home']) { const [x0, y0, x1, y1] = P[id].view; for (const w of P[id].windows) for (let a = w.from; a <= w.to; a++) { const r = fly(P[id], a, w.notch); assert.equal(r.result, 'goal'); for (const [x, y] of r.path) assert.ok(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${id} ${a}`); } }
});
