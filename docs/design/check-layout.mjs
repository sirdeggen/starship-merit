import { consoleLayout, rectsOverlap, TOP, CHAR } from './layout.mjs';
import { readFileSync } from 'node:fs';
import * as S from './story.mjs';
const M = JSON.parse(readFileSync(new URL('./measured.json', import.meta.url), 'utf8'));
const J = JSON.parse(readFileSync(new URL('./puzzles.json', import.meta.url), 'utf8')).puzzles;
const SIZES = [[1024, 768], [768, 1024], [1366, 1024], [1024, 1366], [1133, 744], [744, 1133], [1180, 820], [820, 1180]];
// minimum board needed per puzzle, [landscape w, h], [portrait w, h], at 64 px cells
const need = {};
const grid = (w, h, axisW = 36, axisH = 28) => [[w * 64 + axisW, h * 64 + axisH], [w * 64 + axisW, h * 64 + axisH]];
for (const [id, p] of Object.entries(J)) {
  if (p.family === 'wire') { const { w, h } = p.board; need[id] = [[w * 64 + 130, h * 64], [w * 64, h * 64 + 120]]; }
  else if (p.family === 'drift') need[id] = grid(p.rows[0].length, p.rows.length, 0, 0);
  else if (p.family === 'chart') { const n = p.mode === 'plot' ? [p.w, p.h] : p.mode === 'route' ? [p.rows[0].length, p.rows.length] : [p.n, p.n]; need[id] = grid(...n); }
  else if (id === 'spin-earth') need[id] = [[330 + 40 + 220, 340], [340, 330 + 30 + 150]];
  else if (id === 'pea-seed') need[id] = [[560, 340], [560, 400]];
  else if (id === 'moon-faces') need[id] = [[300 + 260 + 30, 300], [300, 300 + 240 + 30]];
  else if (id === 'moon-window') need[id] = [[440 + 320 + 20, 360], [330 + 370 + 20, 330 + 230 + 20]];
  else if (p.family === 'evidence') need[id] = [[3 * 220 + 130, 160 + 150 + 40], [3 * 220, 160 + 100 + 150 + 40]];
  else if (p.family === 'orbit') need[id] = [[480, 480], [480, 480]];
}
// longest plate string per puzzle (characters) decides lines
const strings = (id, ch) => { const q = ch.puzzles[id]; const out = []; const walk = (o) => { if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.text) out.push(o.text); else for (const [k, v] of Object.entries(o)) if (!['facts', 'log'].includes(k)) walk(v); } }; walk(q); return out; };
const chapterOf = {}; for (const [cid, ch] of Object.entries(S.CHAPTERS)) for (const id of Object.keys(ch.puzzles)) chapterOf[id] = ch;
let bad = 0; const rows = []; const audMin = {};
function nh0(id, w, h) { return need[id][w > h ? 0 : 1][1]; }
for (const [w, h] of SIZES) {
  for (const id of Object.keys(need)) {
    const strs = strings(id, chapterOf[id]); const longest = Math.max(...strs.map((t) => M.plate26[t] ?? t.length * 13.5));
    const l0 = consoleLayout(w, h, { lines: 1 }); const usable = l0.plate[2] - 40; /* 20 px padding each side */ const lines = Math.max(1, Math.ceil((longest * 1.03) / usable));
    const L = consoleLayout(w, h, { lines: lines, needH: nh0(id, w, h) });
    const [nw, nh] = need[id][L.landscape ? 0 : 1]; const [bw, bh] = [L.board[2], L.board[3]];
    const ok = bw >= nw && bh >= nh; { const a = L.audrey[3] / h; audMin[`${w}x${h}`] = Math.min(audMin[`${w}x${h}`] ?? 9, a); }
    if (!ok) rows.push(`${w}x${h} ${id}: needs ${nw}x${nh}, board ${Math.round(bw)}x${Math.round(bh)} (lines ${lines}), cell would be ${Math.floor(Math.min(64, 64 * Math.min(bw / nw, bh / nh)))} px`);
  }
  const L = consoleLayout(w, h, { lines: 2 });
  // no overlaps among board, plate, crew, keys
  const items = { board: L.board, plate: L.plate, crew: L.crew, ...Object.fromEntries(Object.entries(L.keys).map(([k, v]) => ['key-' + k, v])) };
  const names = Object.keys(items);
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const a = names[i]; const b = names[j];
    if ((a === 'crew' && b.startsWith('key-')) || (b === 'crew' && a.startsWith('key-'))) continue; // keys sit in the strip in portrait
    if (rectsOverlap(items[a], items[b])) { bad++; rows.push(`${w}x${h}: ${a} overlaps ${b}`); }
  }
  for (const [k, v] of Object.entries(items)) if (v[0] < 0 || v[1] < 0 || v[0] + v[2] > w || v[1] + v[3] > h) { bad++; rows.push(`${w}x${h}: ${k} leaves the viewport`); }
  const aud = L.audrey[3] / h;
  console.log(`${w}x${h} (${L.landscape ? 'landscape' : 'portrait'}): board (2-line plate) ${items.board.map(Math.round).join(', ')}; plate ${items.plate.map(Math.round).join(', ')} ${Math.round(L.plate[2])} px plate; Audrey over all puzzles: at least ${Math.round(audMin[`${w}x${h}`] * 100)} percent of the height, ${Math.round(L.audrey[3])} px with no puzzle needs`);
}
// longest strings per puzzle
let longest = { n: 0 }; for (const id of Object.keys(need)) for (const t of strings(id, chapterOf[id])) if ((M.plate26[t] ?? 0) > longest.n) longest = { n: M.plate26[t], t, id };
console.log(`longest plate string: ${Math.round(longest.n)} px at 26 px (${longest.id}): ${longest.t}`);
for (const [k, v] of Object.entries(M.inner15)) if (v > 70) { bad++; console.log('inner label too wide for the 70 px face band', k, v); }
console.log(`inner labels at most ${Math.max(...Object.values(M.inner15))} px (face band 70), hanging labels at most ${Math.max(...Object.values(M.hanging15))} px (plate adds 20), wide labels at most ${Math.max(...Object.values(M.wide22))} px`);
console.log(rows.length ? 'SHORT:\n' + rows.join('\n') : 'every puzzle fits at every size');
process.exit(bad ? 1 : 0);
