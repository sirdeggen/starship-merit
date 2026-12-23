import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { paintPixels, sizeOf } from '../src/games/starship-merit/art/paint.js';

const hash = (a) => crypto.createHash('sha1').update(a).digest('hex');
test('the painters are deterministic and the right size', () => {
  for (const kind of ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'phobos', 'titan', 'ocean', 'ice']) { const [w, h] = sizeOf(kind); const a = paintPixels(kind, 3); const b = paintPixels(kind, 3); assert.equal(a.map.length, w * h * 4); assert.equal(hash(a.map), hash(b.map), kind); assert.notEqual(hash(paintPixels(kind, 4).map), hash(a.map), kind); }
});
test('Earth has clouds and city lights; every map is opaque', () => { const e = paintPixels('earth', 1); assert.ok(e.clouds && e.lights); let lit = 0; for (let i = 0; i < e.lights.length; i += 4) if (e.lights[i] > 0) lit++; assert.ok(lit > 400); for (let i = 3; i < e.map.length; i += 4 * 251) assert.equal(e.map[i], 255); });
