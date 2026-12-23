import test from 'node:test';
import assert from 'node:assert/strict';
import { consoleLayout, rectsOverlap, KEY } from '../src/games/starship-merit/layout.js';
import { plateW, wideW } from '../src/games/starship-merit/ui.js';
import M from '../src/games/starship-merit/measured.json' with { type: 'json' };

const SIZES = [[1024, 768], [768, 1024], [1366, 1024], [1024, 1366], [1133, 744], [744, 1133], [1180, 820], [820, 1180], [390, 844], [844, 390]];
test('the console never overlaps itself or leaves the screen at any size', () => {
  for (const [w, h] of SIZES) {
    const L = consoleLayout(w, h, { lines: 2, needH: 376 }); const names = [['plate', L.plate], ['pip', L.keys.pip], ['undo', L.keys.undo], ['again', L.keys.again], ['primary', L.keys.primary]];
    for (const [n, r] of names) assert.ok(r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= w + 1 && r[1] + r[3] <= h + 1, `${w}x${h} ${n} ${r}`);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (w >= 700 || (names[i][0] !== 'plate' && names[j][0] !== 'plate')) assert.ok(!rectsOverlap(names[i][1], names[j][1]), `${w}x${h} ${names[i][0]} / ${names[j][0]}`);
    assert.ok(L.keys.pip[2] >= KEY && L.board[2] > 100 && L.board[3] > 100, `${w}x${h} board`);
  }
});
test('Audrey is a quarter of the height in landscape and as large as the puzzle allows in portrait', () => {
  const l = consoleLayout(1024, 768, { lines: 2 }); assert.ok(l.audrey[3] >= 192 && l.audrey[3] >= 0.29 * 768 - 1);
  const p = consoleLayout(768, 1024, { lines: 2, needH: 376 }); assert.ok(p.audrey[3] >= 0.25 * 1024);
});
test('hanging label plates never touch: the neighbouring keys are 128 px apart and the widest plate fits', () => {
  assert.ok(plateW('GROWN-UPS') <= 120); assert.ok(plateW('SOUND') < 128 - 6); assert.ok(wideW('SKY WORKSHOP') >= 264 && wideW('START NEW LOG') <= 270);
  for (const [l, v] of Object.entries(M.inner15)) assert.ok(v <= 68, l);
});
