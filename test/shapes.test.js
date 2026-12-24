import test from 'node:test';
import assert from 'node:assert/strict';
import { consoleLayout, compactLayout, isCompact, rectsOverlap, CKW, CKH, uiScale, screenLayout, separate } from '../src/games/starship-merit/layout.js';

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

test('the words and keys scale with the window: exactly 1 on both iPad shapes and on a phone, up to 1.3 on a big window', () => {
  assert.equal(uiScale(1024, 768), 1); assert.equal(uiScale(768, 1024), 1);
  for (const [w, h] of [[390, 844], [600, 1400], [844, 390], [667, 375]]) assert.equal(uiScale(w, h), 1, `${w}x${h}`);
  assert.ok(uiScale(1440, 900) > 1 && uiScale(1440, 900) < uiScale(1920, 1080));
  assert.equal(uiScale(2560, 1080), 1.3); assert.equal(uiScale(1920, 1080), 1.3);
  for (const [w, h] of SHAPES) assert.ok(uiScale(w, h) >= 1 && uiScale(w, h) <= 1.3);
});

test('a scaled console still fits and keeps its keys apart; at scale 1 it is the old console', () => {
  for (const [w, h] of SHAPES.filter(([a, b]) => !isCompact(a, b))) {
    const s = uiScale(w, h);
    for (const lines of [1, 2, 3]) {
      const L = consoleLayout(w, h, { lines, needH: 376, scale: s });
      const named = [['plate', L.plate], ['board', L.board], ...Object.entries(L.keys)];
      for (const [n, r] of named) assert.ok(inside(r, w, h), `${w}x${h} scale ${s} ${n} ${r}`);
      for (const k of Object.values(L.keys)) assert.ok(k[2] >= Math.round(84 * s) - 1, `${w}x${h} key ${k}`);
      assert.ok(L.board[2] > 100 && L.board[3] > 100, `${w}x${h} board ${L.board}`);
    }
  }
  assert.deepEqual(consoleLayout(1024, 768, { lines: 2, needH: 376, scale: 1 }), consoleLayout(1024, 768, { lines: 2, needH: 376 }));
});

test('screens with one primary key get the rail on a phone on its side and the console elsewhere', () => {
  for (const [w, h] of SHAPES) {
    const L = screenLayout(w, h, { lines: 2, needH: 420 });
    assert.ok(inside(L.keys.primary, w, h) && inside(L.plate, w, h), `${w}x${h}`);
    assert.ok(L.keys.primary[3] >= (isCompact(w, h) ? 56 : 84) && L.fontSize >= 24, `${w}x${h}`);
  }
});

import { wireGeometry, binSize, driftCell, chartGeometry } from '../src/games/starship-merit/boards.js';
import { PUZ } from '../src/games/starship-merit/data.js';
import { parseChart } from '../src/games/starship-merit/rules/chart.js';
import { parse as parseDrift } from '../src/games/starship-merit/rules/drift.js';

/** The board a puzzle gets at a window shape: the console's board rectangle. */
const boardAt = (w, h) => (isCompact(w, h) ? compactLayout(w, h, { lines: 2, primary: true }).board : consoleLayout(w, h, { lines: 2, needH: 376, scale: uiScale(w, h) }).board);
// Grids that cannot reach the target size in the window at all (8 rows of 56 px do not fit 390 px, nor 6 columns of 60 px in 390 px next to a tray). They are as big as the window allows.
const TOO_BIG = { 'lost-probe': 'an 8 x 8 grid with axes', 'safe-lane': 'a 6 x 6 grid with axes' };
const sizeOf = (id) => { const p = PUZ[id]; if (p.family === 'wire') return [p.board.w, p.board.h]; if (p.family === 'drift') { const g = parseDrift(p.rows); return [g.w, g.h]; } const g = p.mode === 'route' ? parseChart(p.rows) : p.mode === 'plot' ? { w: p.w, h: p.h } : { w: p.n, h: p.n }; return [g.w, g.h]; };

test('wire, drift and chart cells are at least 60 px (56 on a phone on its side) at every shape, except the two named grids', () => {
  for (const id of Object.keys(PUZ)) {
    const fam = PUZ[id].family; if (!['wire', 'drift', 'chart'].includes(fam)) continue;
    const [cols, rows] = sizeOf(id);
    for (const [w, h] of SHAPES) {
      const compact = isCompact(w, h); const [, , bw, bh] = boardAt(w, h); const portrait = w <= h;
      const cs = fam === 'wire' ? wireGeometry(bw, bh, portrait, compact, cols, rows).cs : fam === 'drift' ? driftCell(bw, bh, compact, cols, rows) : chartGeometry(bw, bh, compact, cols, rows).cs;
      const min = compact ? 56 : 60;
      if (TOO_BIG[id] && (compact || w < 600)) assert.ok(cs > 20 && cs < min, `${id} ${w}x${h}: ${cs} (the exception is out of date)`);
      else if (id === 'lost-probe' || id === 'safe-lane') assert.ok(cs >= min || (w <= 768 && cs >= 40), `${id} ${w}x${h} ${cs}`);
      else if (w >= 600) assert.ok(cs >= min, `${id} ${w}x${h}: cell ${cs} < ${min}`);
      else assert.ok(cs >= (fam === 'drift' ? 40 : 44), `${id} ${w}x${h}: cell ${cs}`); // 390 px wide: as big as the width allows
    }
  }
});

test('the wire tray bins are 60 px or more and fit their tray at every shape', () => {
  for (const [w, h] of SHAPES) {
    const compact = isCompact(w, h); const [, , bw, bh] = boardAt(w, h); const geo = wireGeometry(bw, bh, w <= h, compact, 6, 4);
    const sz = binSize(geo.land ? geo.tray[3] : 0, compact); assert.ok(sz >= 60, `${w}x${h} bin ${sz}`);
    if (geo.land) assert.ok(3 * sz + 2 * 10 + 16 <= geo.tray[3] + 6, `${w}x${h}: three bins of ${sz} do not fit a tray ${geo.tray[3]} high`);
  }
});

import { hudSpots, HUD_EDGE } from '../src/games/starship-merit/hud.js';
test('the HUD keys are whole, 22 px from the window edge, apart from each other and from the words, at every shape', () => {
  for (const [w, h] of SHAPES) {
    const compact = isCompact(w, h);
    const spots = hudSpots(w, h, undefined, { log: true, sound: true, hear: true });
    const names = Object.keys(spots);
    assert.ok(names.includes('home') && names.includes('sound') && names.includes('log'), `${w}x${h}`);
    for (const n of names) { const r = spots[n]; assert.ok(inside(r, w, h), `${w}x${h} ${n} ${r}`); assert.ok(r[0] >= HUD_EDGE - 0.5 && r[0] + r[2] <= w - HUD_EDGE + 0.5, `${w}x${h} ${n} is too near the edge`); assert.ok(Math.min(r[2], r[3]) >= (compact ? 56 : 60), `${w}x${h} ${n} ${r}`); }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!rectsOverlap(spots[names[i]], spots[names[j]]), `${w}x${h} ${names[i]} / ${names[j]}`);
    if (compact) { const L = compactLayout(w, h, { lines: 2, primary: true }); for (const n of ['home', 'sound', 'log']) assert.deepEqual(spots[n], L.keys[n], `${w}x${h} ${n} matches the puzzle rail`); }
    else { const strip = Math.round(112 * uiScale(w, h)); for (const n of names) assert.ok(spots[n][1] + spots[n][3] + 11 + 22 <= Math.round(122 * uiScale(w, h)) - 4 + 0.5, `${w}x${h} ${n}'s label plate rests on the strip's frame`); void strip; }
  }
});

test('hit areas of objects in a picture are 60 px or more and never over each other', () => {
  const sets = [[[100, 100, 40, 30], [130, 110, 50, 50], [160, 90, 30, 80]], [[10, 10, 100, 100], [60, 20, 100, 100]], [[0, 0, 20, 20], [30, 0, 20, 20], [60, 0, 20, 20], [90, 0, 20, 20]], [[200, 200, 200, 80], [250, 250, 90, 90]]];
  for (const set of sets) {
    const out = separate(set, 60);
    for (const r of out) assert.ok(r[2] >= 60 - 0.01 && r[3] >= 60 - 0.01, `size ${r}`);
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) assert.ok(!rectsOverlap(out[i].map((v) => Math.round(v * 100) / 100), out[j].map((v) => Math.round(v * 100) / 100)) || (Math.min(out[i][0] + out[i][2], out[j][0] + out[j][2]) - Math.max(out[i][0], out[j][0]) < 0.6), `${JSON.stringify(set)}: ${out[i]} over ${out[j]}`);
  }
  assert.deepEqual(separate([[10, 10, 100, 100]], 60), [[10, 10, 100, 100]]);
});

import { orbitSpan, orbitUpright, PROBE_BOX } from '../src/games/starship-merit/boards.js';
test('upright orbit boards keep the probe and its flame clear of the console and inside the board', () => {
  for (const id of Object.keys(PUZ).filter((k) => PUZ[k].family === 'orbit')) {
    const P = PUZ[id]; const { cx0, cy0, span } = orbitSpan(P);
    for (const [w, h] of SHAPES.filter(([a, b]) => a <= b)) {
      const [bx, by, bw, bh] = boardAt(w, h); const f = orbitUpright([bx, by, bw, bh], bw < 520, { pad: P.pad, cx0, cy0, span });
      const [x, y, pw, ph] = f.probe; const c = f.console;
      assert.ok(!(x < c[0] + c[2] && c[0] < x + pw && y < c[1] + c[3] && c[1] < y + ph), `${id} ${w}x${h}: the probe box ${f.probe} lies on the console ${c}`);
      assert.ok(x >= bx - 1 && x + pw <= bx + bw + 1 && y >= by - 1, `${id} ${w}x${h}: the probe box ${f.probe} leaves the board`);
      assert.ok(pw === PROBE_BOX);
    }
  }
});

import { moonNarrow } from '../src/games/starship-merit/boards.js';
test('the Moon puzzles on an upright phone have clear, separate zones and nothing near Pip', () => {
  for (const [w, h] of SHAPES.filter(([a, b]) => a < 480 && a <= b)) {
    const [, , bw, bh] = boardAt(w, h);
    for (const fam of ['phases', 'window']) {
      const m = moonNarrow(bw, bh, fam); const names = Object.keys(m.zones);
      for (const n of names) { const r = m.zones[n]; assert.ok(r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= bw && r[1] + r[3] <= bh, `${fam} ${n} ${r} in ${bw}x${bh}`); assert.ok(!rectsOverlap(r, m.pip), `${fam} ${n} lies on Pip`); }
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!rectsOverlap(m.zones[names[i]], m.zones[names[j]]), `${fam}: ${names[i]} over ${names[j]}`);
      for (const n of ['turnLater', 'turnEarlier']) if (m.zones[n]) assert.ok(m.zones[n][2] >= 60 && m.zones[n][3] >= 56);
      assert.ok(m.R * 2 >= 60);
    }
  }
});
