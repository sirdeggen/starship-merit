// node render.mjs > /tmp/ascii.md : human-readable layouts of every puzzle for DESIGN.md
import { readFileSync } from 'node:fs';
import { opens } from './wire.mjs';
const J = JSON.parse(readFileSync(new URL('./puzzles.json', import.meta.url)));
const P = J.puzzles; const out = [];
const N = ['N', 'E', 'S', 'W'];
function wireAscii(b, placed) {
  // each cell is 3 chars wide: piece glyph by openings
  const glyph = (open) => { const k = [0, 1, 2, 3].map((s) => (open.includes(s) ? 1 : 0)).join(''); return ({ '1010': '│', '0101': '─', '1100': '└', '0110': '┌', '0011': '┐', '1001': '┘', '1101': '┴', '0111': '┬', '1110': '├', '1011': '┤', '1111': '┼' })[k] || '·'; };
  const g = Array.from({ length: b.h }, () => Array(b.w).fill(' · '));
  for (const p of b.parts) { const ch = p.t === 'battery' ? `B${p.plus}` : p.t === 'lamp' ? `L${p.axis}` : `X${p.axis}`; g[p.r][p.c] = ch.padEnd(3); }
  for (const w of placed) g[w.r][w.c] = ` ${glyph(opens(w.type, w.rot))} `;
  return g.map((r) => r.join('')).join('\n');
}
for (const id of ['lamp-on', 'two-lamps', 'bright-lamps']) {
  const p = P[id]; out.push(`#### ${id}\nBoard ${p.board.w}x${p.board.h}; B? = battery with + on that side; L = lamp (v/h); X = switch. Tray ${JSON.stringify(p.board.tray)}.\n\`\`\`\nstart            stored solution (${p.solution.length} pieces)\n${(() => { const a = wireAscii(p.board, []).split('\n'); const b = wireAscii(p.board, p.solution).split('\n'); return a.map((l, i) => `${l.padEnd(18)} ${b[i]}`).join('\n'); })()}\n\`\`\`\nStored placements (c, r, type, rot): ${p.solution.map((s) => `(${s.c},${s.r},${s.type},${s.rot})`).join(' ')}`);
}
for (const id of ['push-off', 'handrails', 'buddy-line']) {
  const p = P[id]; out.push(`#### ${id}\n\`\`\`\n${p.rows.map((r, y) => [...r].map((ch, x) => { const w = p.walkers.findIndex((q) => q[0] === x && q[1] === y); return w >= 0 ? (w === 0 ? 'A' : 'L') : ch; }).join('')).join('\n')}\n\`\`\`\n. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes ${p.min}, ${p.solutions} shortest solution(s). Stored: ${p.solution.join(' ')} (walker index then direction).`);
}
{
  const p = P['safe-lane']; out.push(`#### safe-lane\n\`\`\`\n${p.rows.map((r, i) => `${p.rows.length - i} ${r}`).join('\n')}\n  ABCDEF\n\`\`\`\nS ship, P port, b buoy, # rock. Fewest legs ${p.min}, ${p.solutions} shortest routes. Stored: ${p.solution.join(' ')}.`);
  const q = P['lost-probe']; const grid = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => '.'));
  const put = (lab, ch) => { grid[8 - Number(lab.slice(1))][lab.charCodeAt(0) - 65] = ch; };
  q.candidates.forEach((c) => put(c, 'c')); q.pings.forEach((x) => put(x.at, 'P')); put(q.probe, 'X');
  out.push(`#### lost-probe\n\`\`\`\n${grid.map((r, i) => `${8 - i} ${r.join('')}`).join('\n')}\n  ABCDEFGH\n\`\`\`\nP given pings (D2 reads 5, H6 reads 3), c candidates left, X the probe. Stored third ping: ${q.solution.thirdPing}.`);
}
console.log(out.join('\n\n'));
