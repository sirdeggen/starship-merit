// Drift walk rules and solver. Grid rows are strings: '.' open, '#' rock, 'r' rail (grab), 'H' hatch (grab; goal),
// 'a' / 'b' hatches for two walkers (Luke, Audrey). The hull rim stops a drifter. Walkers stop before each other.
const D = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
export const DIRS = Object.keys(D);

export function parse(rows) {
  return { w: rows[0].length, h: rows.length, rows };
}
const at = (g, x, y) => g.rows[y][x];
const inside = (g, x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h;

/** Push walker `i` of `pos` (array of [x,y]) in direction `d`. Returns new positions, or null if it does not move. */
export function push(g, pos, i, d, opts = {}) {
  let [x, y] = pos[i];
  const [dx, dy] = D[d];
  let moved = false;
  for (;;) {
    const nx = x + dx; const ny = y + dy;
    if (!inside(g, nx, ny) || at(g, nx, ny) === '#') break;
    if (!opts.ghost && pos.some((p, k) => k !== i && p[0] === nx && p[1] === ny)) break;
    x = nx; y = ny; moved = true;
    if ((opts.noRails ? 'Hab' : 'rHab').includes(at(g, x, y))) break; // grabbed
  }
  if (!moved) return null;
  const next = pos.map((p) => [...p]); next[i] = [x, y];
  return next;
}

export function solved(g, pos, goals) {
  return goals.every((ch, i) => at(g, pos[i][0], pos[i][1]) === ch);
}

const key = (pos) => pos.map((p) => p.join(',')).join(';');

/** BFS from start. Returns { min, count (shortest solutions), within (solutions of length <= min+extra), first }. */
export function solve(g, start, goals, { extra = 2, maxDepth = 14, ghost = false, noRails = false } = {}) {
  const dist = new Map([[key(start), 0]]);
  const ways = new Map([[key(start), 1]]);
  let frontier = [start]; let min = null; const parents = new Map();
  for (let d = 0; d < maxDepth && frontier.length && min === null; d++) {
    const nextF = [];
    for (const pos of frontier) {
      for (let i = 0; i < pos.length; i++) for (const dir of DIRS) {
        const np = push(g, pos, i, dir, { ghost, noRails }); if (!np) continue;
        const k = key(np);
        if (!dist.has(k)) { dist.set(k, d + 1); ways.set(k, ways.get(key(pos))); parents.set(k, [key(pos), `${i}${dir}`]); nextF.push(np); if (solved(g, np, goals)) min = d + 1; }
        else if (dist.get(k) === d + 1) ways.set(k, ways.get(k) + ways.get(key(pos)));
      }
    }
    frontier = nextF;
  }
  if (min === null) return null;
  let count = 0; for (const [k, dd] of dist) { /* shortest solutions */ }
  // reconstruct one path + count shortest via ways of solved states at depth min
  const solvedKeys = [...dist].filter(([k, dd]) => dd === min).map(([k]) => k).filter((k) => {
    const pos = k.split(';').map((s) => s.split(',').map(Number)); return solved(g, pos, goals);
  });
  count = solvedKeys.reduce((s, k) => s + ways.get(k), 0);
  const path = []; let k = solvedKeys[0];
  while (parents.has(k)) { const [pk, mv] = parents.get(k); path.unshift(mv); k = pk; }
  return { min, count, path, states: dist.size };
}

/** Number of different solution sequences of length <= limit (DFS with state repeat allowed but not cycles). */
export function countUpTo(g, start, goals, limit) {
  let n = 0;
  const rec = (pos, left, seen) => {
    if (solved(g, pos, goals)) { n++; return; }
    if (left === 0) return;
    for (let i = 0; i < pos.length; i++) for (const dir of DIRS) {
      const np = push(g, pos, i, dir); if (!np) continue;
      const k = key(np); if (seen.has(k)) continue;
      seen.add(k); rec(np, left - 1, seen); seen.delete(k);
    }
  };
  rec(start, limit, new Set([key(start)]));
  return n;
}
