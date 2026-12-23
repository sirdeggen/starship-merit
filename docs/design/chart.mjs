// Coordinates. Columns A.. left to right, rows 1.. bottom to top. A grid is given as strings, TOP row first.
// '.' open  '#' rock  'S' ship start  'P' port  'b' buoy (collected on passing or landing).
export const label = (c, r) => String.fromCharCode(65 + c) + (r + 1);
export function parseChart(rows) {
  const h = rows.length; const w = rows[0].length; const cells = [];
  let start; let port; const rocks = new Set(); const buoys = [];
  rows.forEach((line, i) => [...line].forEach((ch, c) => {
    const r = h - 1 - i;
    if (ch === '#') rocks.add(`${c},${r}`);
    if (ch === 'S') start = [c, r];
    if (ch === 'P') port = [c, r];
    if (ch === 'b') buoys.push([c, r]);
  }));
  return { w, h, rocks, start, port, buoys };
}
/** Fly from [c,r] to [tc,tr]: same row or column, no rock on the way. Returns the cells passed (excluding start) or null. */
export function fly(g, from, to) {
  const [c, r] = from; const [tc, tr] = to;
  if ((c === tc) === (r === tr)) return null;
  const dc = Math.sign(tc - c); const dr = Math.sign(tr - r); const cells = [];
  let x = c; let y = r;
  while (x !== tc || y !== tr) { x += dc; y += dr; if (g.rocks.has(`${x},${y}`)) return null; cells.push([x, y]); }
  return cells;
}
export function solveChart(g, { extra = 0 } = {}) {
  const nb = g.buoys.length; const full = (1 << nb) - 1;
  const bit = (x, y) => g.buoys.findIndex((b) => b[0] === x && b[1] === y);
  const start = { p: g.start, m: 0 };
  const key = (s) => `${s.p[0]},${s.p[1]},${s.m}`;
  const dist = new Map([[key(start), 0]]); const ways = new Map([[key(start), 1]]); const parent = new Map();
  let frontier = [start]; let min = null;
  for (let d = 0; d < 12 && frontier.length && min === null; d++) {
    const nf = [];
    for (const s of frontier) for (let c = 0; c < g.w; c++) for (let r = 0; r < g.h; r++) {
      const cells = fly(g, s.p, [c, r]); if (!cells) continue;
      let m = s.m; for (const [x, y] of cells) { const b = bit(x, y); if (b >= 0) m |= 1 << b; }
      const n = { p: [c, r], m }; const k = key(n);
      if (!dist.has(k)) { dist.set(k, d + 1); ways.set(k, ways.get(key(s))); parent.set(k, [key(s), label(c, r)]); nf.push(n); if (c === g.port[0] && r === g.port[1] && m === full) min = d + 1; }
      else if (dist.get(k) === d + 1) ways.set(k, ways.get(k) + ways.get(key(s)));
    }
    frontier = nf;
  }
  if (min === null) return null;
  const k = `${g.port[0]},${g.port[1]},${full}`; const legs = [];
  let kk = k; while (parent.has(kk)) { const [pk, lab] = parent.get(kk); legs.unshift(lab); kk = pk; }
  return { min, count: ways.get(k), legs };
}
