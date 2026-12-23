import test from 'node:test';
import assert from 'node:assert/strict';
import { consoleLayout, compactLayout, isCompact, rectsOverlap, CKW, CKH } from '../src/games/starship-merit/layout.js';

// The ten window shapes the game is checked at.
export const SHAPES = [[1024, 768], [768, 1024], [1180, 820], [1440, 900], [1920, 1080], [2560, 1080], [600, 1400], [390, 844], [844, 390], [667, 375]];
const inside = (r, w, h) => r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= w + 0.5 && r[1] + r[3] <= h + 0.5;

test('only a landscape window up to 420 px high is a phone on its side', () => {
  assert.deepEqual(SHAPES.filter(([w, h]) => isCompact(w, h)), [[844, 390], [667, 375]]);
});

test('the puzzle console at every shape: whole, apart, and with keys at least 60 px (56 on a phone on its side)', () => {
  for (const [w, h] of SHAPES) {
    for (const primary of [false, true]) {
      const compact = isCompact(w, h);
      for (const lines of [1, 2, 3]) {
        const L = compact ? compactLayout(w, h, { lines, primary }) : consoleLayout(w, h, { lines, needH: 376 });
        const keyNames = Object.keys(L.keys).filter((k) => primary || k !== 'primary');
        const named = [['plate', L.plate], ['board', L.board], ['audrey', L.audrey], ...keyNames.map((k) => [k, L.keys[k]])];
        for (const [n, r] of named) assert.ok(inside(r, w, h), `${w}x${h} ${n} ${r}`);
        const min = compact ? 56 : 60;
        for (const k of keyNames) assert.ok(L.keys[k][2] >= min && L.keys[k][3] >= min, `${w}x${h} key ${k} ${L.keys[k]}`);
        const boxes = [['plate', L.plate], ['board', L.board], ...keyNames.map((k) => [k, L.keys[k]])];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          if (!compact && (boxes[i][0] === 'plate' || boxes[j][0] === 'plate') && w < 700) continue; // the narrow portrait plate sits under the keys by design
          assert.ok(!rectsOverlap(boxes[i][1], boxes[j][1]), `${w}x${h} lines ${lines}: ${boxes[i][0]} ${boxes[i][1]} overlaps ${boxes[j][0]} ${boxes[j][1]}`);
        }
      }
    }
  }
});

test('a phone on its side keeps the board high and gives Audrey a quarter of the height', () => {
  for (const [w, h] of SHAPES.filter(([a, b]) => isCompact(a, b))) {
    const L = compactLayout(w, h, { lines: 2, primary: true });
    assert.ok(L.board[3] >= h - 2 * 9 - 62 - 4 - 4, `${w}x${h} board ${L.board}`);
    assert.ok(L.audrey[3] >= 0.25 * h, `${w}x${h} Audrey ${L.audrey[3]}`);
    assert.equal(L.keys.home[2], CKW); assert.equal(L.keys.home[3], CKH);
    assert.ok(L.plate[3] >= 62, 'the plate holds the 56 px speaker mark');
    for (const k of ['home', 'sound', 'log']) assert.ok(L.keys[k][0] + L.keys[k][2] <= L.plate[0], `${k} is left of the words`);
    for (const k of ['pip', 'undo', 'again', 'primary']) assert.ok(L.keys[k][1] >= L.plate[1] + L.plate[3], `${k} is under the words`);
  }
});
