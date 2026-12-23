import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { dist, illum, litSide, skyPicture, clockHour, altitude, side } from '../src/games/starship-merit/rules/sky.js';

const P = data.puzzles;
test('the four day targets are far enough apart and the clock reads true', () => {
  const t = P['spin-earth'].targets; for (let i = 0; i < 4; i++) assert.ok(dist(t[i].phi, t[(i + 1) % 4].phi) >= 2 * P['spin-earth'].tol);
  assert.deepEqual(t.map((x) => clockHour(x.phi)), [12, 18, 0, 6]);
});
test('Moon phases: the lit share and side follow the angle', () => {
  assert.equal(illum(0), 0); assert.equal(illum(180), 1); assert.ok(Math.abs(illum(90) - 0.5) < 1e-9); assert.equal(litSide(90), 'right'); assert.equal(litSide(270), 'left');
  const t = P['moon-faces'].targets; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) assert.ok(dist(t[i].mu, t[j].mu) >= 2 * P['moon-faces'].tol);
});
test('the four window pictures match their cards', () => {
  const [a, b, c, d] = P['moon-window'].targets;
  assert.equal(altitude(a.mu, a.phi), 90); assert.ok(altitude(0, a.phi) < 0); assert.equal(altitude(b.mu, b.phi), 90); assert.equal(altitude(c.mu, c.phi), 0);
  assert.equal(side(c.mu, c.phi), 'east'); assert.equal(side(0, c.phi), 'west'); assert.ok(altitude(d.mu, d.phi) > 10 && side(d.mu, d.phi) === 'west' && skyPicture(d.phi, d.mu).illum < 0.2);
});
