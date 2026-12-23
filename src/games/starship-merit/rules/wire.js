// Wire board rules and solver (design reference; the game module should port this).
// Sides: 0=N 1=E 2=S 3=W. Piece base openings at rot 0; rot turns clockwise.
export const BASE = { S: [0, 2], C: [0, 1], T: [1, 2, 3] };
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
export const opp = (s) => (s + 2) % 4;
const DIR = { N: 0, E: 1, S: 2, W: 3 };
export const opens = (type, rot) => BASE[type].map((s) => (s + rot) % 4);

/** Openings of a part: battery (plus side, minus opposite), lamp/switch by axis. */
function partOpenings(p) {
  if (p.t === 'battery') return [DIR[p.plus], opp(DIR[p.plus])];
  return p.axis === 'v' ? [0, 2] : [1, 3];
}

/** board: {w,h,parts,fixed}, placed: [{c,r,type,rot}], sw: {switchId: true=closed}. */
export function simulate(board, placed, sw = {}) {
  const cell = new Map(); // "c,r" -> {kind, ...}
  for (const p of board.parts) cell.set(`${p.c},${p.r}`, { kind: 'part', p, open: partOpenings(p) });
  for (const f of board.fixed || []) cell.set(`${f.c},${f.r}`, { kind: 'wire', open: opens(f.type, f.rot) });
  for (const w of placed) cell.set(`${w.c},${w.r}`, { kind: 'wire', open: opens(w.type, w.rot) });
  const parent = new Map();
  const find = (a) => { if (!parent.has(a)) parent.set(a, a); while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const union = (a, b) => { parent.set(find(a), find(b)); };
  const node = (c, r, side) => { const x = cell.get(`${c},${r}`); return x.kind === 'wire' ? `w${c},${r}` : `p${c},${r}:${side}`; };
  for (const [key, x] of cell) {
    const [c, r] = key.split(',').map(Number);
    for (const s of x.open) {
      const nc = c + DX[s]; const nr = r + DY[s];
      const y = cell.get(`${nc},${nr}`);
      if (y && y.open.includes(opp(s))) union(node(c, r, s), node(nc, nr, opp(s)));
    }
  }
  const lamps = []; let bat = null;
  for (const p of board.parts) {
    const [a, b] = partOpenings(p);
    if (p.t === 'switch') { if (sw[p.id] ?? p.closed ?? false) union(`p${p.c},${p.r}:${a}`, `p${p.c},${p.r}:${b}`); }
    else if (p.t === 'lamp') lamps.push({ id: p.id, a: `p${p.c},${p.r}:${a}`, b: `p${p.c},${p.r}:${b}` });
    else if (p.t === 'battery') bat = { P: `p${p.c},${p.r}:${DIR[p.plus]}`, N: `p${p.c},${p.r}:${opp(DIR[p.plus])}` };
  }
  const P = find(bat.P); const N = find(bat.N);
  const out = { short: P === N, lamp: {} };
  for (const l of lamps) out.lamp[l.id] = 0;
  if (out.short) return out;
  // Resistor network, lamps R=1, V(P)=1, V(N)=0. Unknown potentials for other nodes in the P/N component.
  const edges = lamps.map((l) => ({ id: l.id, a: find(l.a), b: find(l.b) })).filter((e) => e.a !== e.b);
  const ids = new Set(); for (const e of edges) { ids.add(e.a); ids.add(e.b); }
  // reachable from P or N through edges
  const adj = new Map(); for (const e of edges) { (adj.get(e.a) || adj.set(e.a, []).get(e.a)).push(e.b); (adj.get(e.b) || adj.set(e.b, []).get(e.b)).push(e.a); }
  const reach = new Set([P, N]); const q = [P, N];
  while (q.length) { const n = q.pop(); for (const m of adj.get(n) || []) if (!reach.has(m)) { reach.add(m); q.push(m); } }
  const unk = [...reach].filter((n) => n !== P && n !== N);
  const idx = new Map(unk.map((n, i) => [n, i]));
  const M = unk.map(() => new Array(unk.length + 1).fill(0));
  for (const e of edges) {
    if (!reach.has(e.a) || !reach.has(e.b)) continue;
    for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) {
      if (!idx.has(x)) continue;
      M[idx.get(x)][idx.get(x)] += 1;
      if (idx.has(y)) M[idx.get(x)][idx.get(y)] -= 1;
      else M[idx.get(x)][unk.length] += y === P ? 1 : 0;
    }
  }
  // Gaussian elimination
  const n = unk.length; const V = new Map([[P, 1], [N, 0]]);
  for (let i = 0; i < n; i++) {
    let piv = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[piv][i])) piv = k;
    [M[i], M[piv]] = [M[piv], M[i]];
    if (Math.abs(M[i][i]) < 1e-9) continue;
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  for (let i = 0; i < n; i++) V.set(unk[i], Math.abs(M[i][i]) < 1e-9 ? 0 : M[i][n] / M[i][i]);
  for (const e of edges) if (V.has(e.a) && V.has(e.b)) out.lamp[e.id] = Math.abs(V.get(e.a) - V.get(e.b));
  return out;
}

export const lit = (i) => i > 0.05;
export const bright = (i) => i >= 0.9;

/** Every tidy layout (no dangling opening, nothing open to the edge) using any subset of the tray. */
export function enumerate(board, goal, { limit = 200000 } = {}) {
  const grid = new Map();
  for (const p of board.parts) grid.set(`${p.c},${p.r}`, partOpenings(p));
  for (const f of board.fixed || []) grid.set(`${f.c},${f.r}`, opens(f.type, f.rot));
  const free = [];
  for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) if (!grid.has(`${c},${r}`) && !(board.blocked || []).some((b) => b[0] === c && b[1] === r)) free.push([c, r]);
  const blocked = new Set((board.blocked || []).map((b) => `${b[0]},${b[1]}`));
  const left = { ...board.tray };
  const placed = []; const found = []; let visited = 0;
  const openAt = (c, r) => (blocked.has(`${c},${r}`) ? [] : grid.get(`${c},${r}`));
  const okCell = (c, r, open) => {
    for (let s = 0; s < 4; s++) {
      const nc = c + DX[s]; const nr = r + DY[s];
      const inside = nc >= 0 && nr >= 0 && nc < board.w && nr < board.h;
      const mine = open.includes(s);
      if (!inside) { if (mine) return false; continue; }
      const theirs = openAt(nc, nr);
      if (theirs === undefined) continue; // not decided yet
      if (mine !== theirs.includes(opp(s))) return false;
    }
    return true;
  };
  const rec = (i) => {
    if (visited++ > 5e6) return;
    if (i === free.length) {
      const res = goal(placed);
      if (res) found.push(placed.map((p) => ({ ...p })));
      return;
    }
    const [c, r] = free[i];
    // empty
    grid.set(`${c},${r}`, []);
    if (okCell(c, r, [])) rec(i + 1);
    for (const type of ['S', 'C', 'T']) {
      if (!left[type]) continue;
      const rots = type === 'S' ? [0, 1] : [0, 1, 2, 3];
      for (const rot of rots) {
        const o = opens(type, rot);
        grid.set(`${c},${r}`, o);
        if (!okCell(c, r, o)) continue;
        left[type]--; placed.push({ c, r, type, rot });
        rec(i + 1);
        placed.pop(); left[type]++;
      }
    }
    grid.delete(`${c},${r}`);
  };
  rec(0);
  return found;
}

/** Same rules as simulate, but also tells every tile which side of the battery it is on and where a wire ends in the air. */
export function analyse(board, placed, sw = {}) {
  const cell = new Map();
  for (const p of board.parts) cell.set(`${p.c},${p.r}`, { kind: 'part', p, open: partOpenings(p) });
  for (const f of board.fixed || []) cell.set(`${f.c},${f.r}`, { kind: 'wire', open: opens(f.type, f.rot) });
  for (const w of placed) cell.set(`${w.c},${w.r}`, { kind: 'wire', open: opens(w.type, w.rot) });
  const parent = new Map();
  const find = (a) => { if (!parent.has(a)) parent.set(a, a); while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const union = (a, b) => { parent.set(find(a), find(b)); };
  const node = (c, r, side) => { const x = cell.get(`${c},${r}`); return x.kind === 'wire' ? `w${c},${r}` : `p${c},${r}:${side}`; };
  const ends = [];
  for (const [key, x] of cell) {
    const [c, r] = key.split(',').map(Number);
    for (const s of x.open) {
      const nc = c + DX[s]; const nr = r + DY[s]; const y = cell.get(`${nc},${nr}`);
      if (y && y.open.includes(opp(s))) union(node(c, r, s), node(nc, nr, opp(s)));
      else ends.push({ c, r, side: s, wire: x.kind === 'wire', node: node(c, r, s) });
    }
  }
  let bat = null;
  for (const p of board.parts) {
    const [a, b] = partOpenings(p);
    if (p.t === 'switch' && (sw[p.id] ?? p.closed ?? false)) union(`p${p.c},${p.r}:${a}`, `p${p.c},${p.r}:${b}`);
    if (p.t === 'battery') bat = { P: `p${p.c},${p.r}:${DIR[p.plus]}`, N: `p${p.c},${p.r}:${opp(DIR[p.plus])}`, c: p.c, r: p.r };
  }
  const P = find(bat.P); const N = find(bat.N); const sim = simulate(board, placed, sw);
  const netOf = (nd) => { const f = find(nd); return f === P ? 'P' : f === N ? 'N' : null; };
  const tiles = new Map();
  for (const w of placed) tiles.set(`${w.c},${w.r}`, netOf(`w${w.c},${w.r}`));
  const live = ends.filter((e) => netOf(e.node)).map((e) => ({ c: e.c, r: e.r, side: e.side, net: netOf(e.node), wire: e.wire }));
  return { short: sim.short, lamp: sim.lamp, tiles, ends: live, netOf, find, cell };
}
