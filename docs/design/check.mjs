// node docs/design/check.mjs [--dry]  -> verifies every designed puzzle, writes puzzles.json and report.txt (not with --dry)
import { writeFileSync } from 'node:fs';
import { CHAPTERS, SRC } from './puzzles.src.mjs';
import { enumerate, simulate } from './wire.mjs';
import { parse, solve, countUpTo, push } from './drift.mjs';
import { parseChart, solveChart, fly as chartFly, label } from './chart.mjs';
import { candidates, taxi } from './probe.mjs';
import { fly as orbitFly } from './orbit.mjs';
import { dist, illum, litSide, altitude, side, skyPicture, clockHour } from './sky.mjs';

const out = {}; const rep = []; let bad = 0;
const say = (s) => { rep.push(s); console.log(s); };
const ok = (cond, msg) => { if (!cond) { bad++; say(`  FAIL ${msg}`); } };
const cell = (s) => [s.charCodeAt(0) - 65, Number(s.slice(1)) - 1];

// ------------------------------------------------------------------ wire
function wireGoal(b, goal) {
  return (pl) => goal.states.every((st) => {
    const r = simulate(b, pl, st.sw);
    return (st.lit || []).every((id) => r.lamp[id] > 0.05) && (st.bright || []).every((id) => r.lamp[id] >= 0.9) && (st.dark || []).every((id) => r.lamp[id] < 0.05);
  });
}
for (const [id, p] of Object.entries(SRC).filter(([, p]) => p.family === 'wire')) {
  const all = enumerate(p.board, wireGoal(p.board, p.goal));
  all.sort((a, b) => a.length - b.length);
  const pick = all[0];
  ok(all.length > 0, `${id} has no solution`);
  const closed = Object.fromEntries(p.board.parts.filter((x) => x.t === 'switch').map((x) => [x.id, true]));
  const dim = enumerate(p.board, (pl) => p.board.parts.filter((x) => x.t === 'lamp').every((l) => simulate(p.board, pl, closed).lamp[l.id] > 0.05));
  say(`wire ${id}: board ${p.board.w}x${p.board.h}, tray ${JSON.stringify(p.board.tray)}; ${all.length} tidy solving layout(s), fewest pieces ${pick?.length}; ${dim.length} tidy layouts light every lamp when all switches are closed`);
  const shorts = enumerate({ ...p.board }, () => true).filter((pl) => simulate(p.board, pl).short).length;
  say(`  tidy layouts that short the battery (wires glow hot, lamps dark): ${shorts}`);
  out[id] = { ...p, solution: pick };
}

// ------------------------------------------------------------------ earth, phases, window, beads
{
  const p = SRC['spin-earth']; const gaps = [];
  p.targets.forEach((t, i) => gaps.push(dist(t.phi, p.targets[(i + 1) % 4].phi)));
  ok(Math.min(...gaps) >= 2 * p.tol, 'spin-earth targets overlap');
  say(`earth spin-earth: targets ${p.targets.map((t) => `${t.name} phi ${t.phi} (clock ${clockHour(t.phi)}:00)`).join(', ')}; tolerance +-${p.tol}; start phi ${p.start.phi} is ${Math.min(...p.targets.map((t) => dist(t.phi, p.start.phi)))} deg from nearest target`);
  out['spin-earth'] = { ...p, solution: p.targets.map((t) => t.phi) };
}
{
  const p = SRC['moon-faces']; const rows = p.targets.map((t) => `${t.name}: mu ${t.mu}, lit ${(illum(t.mu) * 100).toFixed(0)}%${t.mu % 180 === 0 ? '' : ` on the ${litSide(t.mu)}`}`);
  for (let i = 0; i < p.targets.length; i++) for (let j = i + 1; j < p.targets.length; j++) ok(dist(p.targets[i].mu, p.targets[j].mu) >= 2 * p.tol, `moon-faces ${i} ${j} overlap`);
  say(`phases moon-faces (+-${p.tol}): ${rows.join('; ')}`);
  out['moon-faces'] = { ...p, solution: p.targets.map((t) => t.mu) };
}
{
  const p = SRC['moon-window']; say('window moon-window:');
  p.targets.forEach((t) => { const pic = skyPicture(t.phi, t.mu); say(`  ${t.name}: phi ${t.phi} mu ${t.mu} -> sun ${pic.sunAlt.toFixed(0)} deg ${pic.sunSide}, moon ${pic.moonAlt.toFixed(0)} deg ${pic.moonSide}, ${(pic.illum * 100).toFixed(0)}% lit on the ${pic.lit}`); });
  // injective: every pair of targets differs in phi or mu by more than the tolerance
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) ok(dist(p.targets[i].phi, p.targets[j].phi) > p.tolPhi || dist(p.targets[i].mu, p.targets[j].mu) > p.tolMu, `window targets ${i},${j} overlap`);
  const [t1, t2, t3, t4] = p.targets;
  ok(altitude(t1.mu, t1.phi) === 90 && altitude(0, t1.phi) < 0, 'full moon high at midnight');
  ok(altitude(t2.mu, t2.phi) === 90 && altitude(0, t2.phi) === 0, 'half moon overhead at sunset');
  ok(altitude(t3.mu, t3.phi) === 0 && side(t3.mu, t3.phi) === 'east' && altitude(0, t3.phi) === 0 && side(0, t3.phi) === 'west', 'full moon rising as sun sets');
  ok(altitude(t4.mu, t4.phi) > 10 && side(t4.mu, t4.phi) === 'west' && altitude(0, t4.phi) < 0 && illum(t4.mu) < 0.2, 'thin crescent low in west after sunset');
  out['moon-window'] = { ...p, solution: p.targets.map((t) => [t.phi, t.mu]) };
}
{
  const p = SRC['pea-seed']; say('beads pea-seed:');
  out['pea-seed'] = { ...p, stages: p.stages.map((s) => {
    const sols = [];
    for (let h = 0; h <= s.tray.H; h++) for (let t = 0; t <= s.tray.T; t++) for (let u = 0; u <= s.tray.U; u++) if (h * 100 + t * 10 + u === s.target) sols.push({ H: h, T: t, U: u });
    say(`  ${s.id}: make ${s.target} with tray ${JSON.stringify(s.tray)}: ${sols.length} way(s): ${sols.map((x) => `${x.H}H ${x.T}T ${x.U}U`).join(' | ')}`);
    ok(sols.length >= 2, `${s.id} should have an exchange solution`);
    return { ...s, solutions: sols };
  }) };
  const earth = 12742; say(`  checks: Earth-Moon 384400 km / Earth width ${earth} km = ${(384400 / earth).toFixed(2)}; Sun width 1391400 / ${earth} = ${(1391400 / earth).toFixed(1)}; Moon width 3474 / ${earth} = ${(3474 / earth).toFixed(3)}; Sun distance 149.6e6 / ${earth} = ${(149.6e6 / earth).toFixed(0)} Earth widths = ${(149.6e6 / earth / 100).toFixed(0)} m at 1 cm per Earth`);
}

// ------------------------------------------------------------------ drift
for (const [id, p] of Object.entries(SRC).filter(([, p]) => p.family === 'drift')) {
  const g = parse(p.rows); const s = solve(g, p.walkers, p.goals, { maxDepth: 14 });
  ok(s, `${id} unsolvable`);
  const within = countUpTo(g, p.walkers, p.goals, s.min + 1);
  say(`drift ${id}: ${g.w}x${g.h}, ${p.walkers.length} walker(s); fewest pushes ${s.min}; ${s.count} shortest solution(s); ${within} solution(s) of at most ${s.min + 1} pushes; stored ${s.path.join(' ')}`);
  // replay
  let pos = p.walkers.map((x) => [...x]);
  for (const mv of s.path) pos = push(g, pos, Number(mv[0]), mv[1]);
  ok(p.goals.every((ch, i) => g.rows[pos[i][1]][pos[i][0]] === ch), `${id} replay`);
  {
    const key = (q) => q.map((z) => z.join(',')).join(';'); const seen = new Map([[key(p.walkers), p.walkers]]); const edges = new Map(); let fr = [p.walkers];
    while (fr.length) { const nx = []; for (const q of fr) for (let i = 0; i < q.length; i++) for (const d of ['U', 'R', 'D', 'L']) { const np = push(g, q, i, d); if (!np) continue; const k = key(np); const ek = key(q); if (!edges.has(ek)) edges.set(ek, []); edges.get(ek).push(k); if (!seen.has(k)) { seen.set(k, np); nx.push(np); } } fr = nx; }
    const good = new Set([...seen].filter(([, q]) => p.goals.every((ch, i) => g.rows[q[i][1]][q[i][0]] === ch)).map(([k]) => k));
    for (let ch = true; ch;) { ch = false; for (const [k] of seen) if (!good.has(k) && (edges.get(k) || []).some((t) => good.has(t))) { good.add(k); ch = true; } }
    const dead = seen.size - good.size; ok(dead === 0, `${id} has ${dead} dead-end states`);
    say(`  ${seen.size} reachable states, every one can still reach a solved state (dead ends: ${dead}), so a hint always has a next push`);
  }
  if (p.needs) {
    const without = solve(g, p.walkers, p.goals, { maxDepth: 16, noRails: p.needs === 'rails', ghost: p.needs === 'buddy' });
    ok(!without, `${id}: still solvable without the ${p.needs}, so the idea is not forced`);
    say(`  the idea is forced: with ${p.needs === 'rails' ? 'the rails taken away' : 'the other walker passing through as a ghost'} the board has no solution (up to 16 pushes)`);
  }
  out[id] = { ...p, min: s.min, solutions: s.count, solution: s.path };
}

// ------------------------------------------------------------------ chart
{
  const p = SRC['which-square']; ok(p.calls.every((c) => cell(c)[0] < p.w && cell(c)[1] < p.h), 'which-square inside');
  const pts = p.calls.map(cell); ok(pts.map((q) => q[1]).join() === '2,0,2,0,2', 'W shape'); say(`chart which-square: ${p.w}x${p.h}, calls ${p.calls.join(' ')} (heights ${pts.map((q) => q[1] + 1).join('-')} draw the W of Cassiopeia)`);
  out['which-square'] = { ...p, solution: p.calls };
}
{
  const p = SRC['safe-lane']; const g = parseChart(p.rows); const s = solveChart(g);
  ok(s, 'safe-lane unsolvable'); say(`chart safe-lane: ${g.w}x${g.h}, ${g.rocks.size} rocks, ${g.buoys.length} buoys (${g.buoys.map((b) => label(...b)).join(' ')}); fewest legs ${s.min}; ${s.count} shortest route(s); stored ${s.legs.join(' ')}`);
  // replay
  let at = g.start; const got = new Set();
  for (const l of s.legs) { const cells = chartFly(g, at, cell(l)); ok(cells, `leg ${l}`); cells.forEach((q) => g.buoys.forEach((b, i) => { if (b[0] === q[0] && b[1] === q[1]) got.add(i); })); at = cell(l); }
  ok(got.size === g.buoys.length && at[0] === g.port[0] && at[1] === g.port[1], 'safe-lane replay');
  out['safe-lane'] = { ...p, min: s.min, solutions: s.count, solution: s.legs };
}
{
  const p = SRC['lost-probe']; const pr = cell(p.probe); const pings = p.pings.map((q) => ({ at: cell(q.at), d: q.d }));
  ok(pings.every((q) => taxi(q.at, pr) === q.d), 'probe pings consistent');
  const c = candidates(p.n, pings); ok(c.some((q) => q[0] === pr[0] && q[1] === pr[1]), 'probe among candidates');
  const sep = []; for (let x = 0; x < p.n; x++) for (let y = 0; y < p.n; y++) if (new Set(c.map((k) => taxi([x, y], k))).size === c.length) sep.push(label(x, y));
  say(`chart lost-probe: ${p.n}x${p.n}, probe ${p.probe}; two given pings leave ${c.length} candidates ${c.map((k) => label(...k)).join(' ')}; ${sep.length} third pings separate them all (${sep.slice(0, 8).join(' ')}...)`);
  ok(c.length === 4 && sep.length > 0, 'probe candidates');
  out['lost-probe'] = { ...p, candidates: c.map((k) => label(...k)), solution: { thirdPing: sep.includes('A1') ? 'A1' : sep[0] } };
}

// ------------------------------------------------------------------ evidence
const TESTS = { floats: (m) => m === 'ice' || m === 'pumice', melts: (m) => m === 'ice', magnet: (m) => m === 'iron' };
{
  const p = SRC['ring-samples']; const id = (m) => Object.entries(TESTS).map(([k, f]) => `${k}:${f(m) ? 1 : 0}`).join(' ');
  const sig = new Set(p.bins.map(id)); ok(sig.size === 3, 'bins distinguishable');
  const colourSets = {}; p.samples.forEach((s) => { (colourSets[s.color] ||= new Set()).add(s.material); });
  ok(Object.values(colourSets).every((set) => set.size >= 2), 'every colour appears in two materials');
  say(`evidence ring-samples: bin signatures ${p.bins.map((b) => `${b}[${id(b)}]`).join(' ')}; colours: ${Object.entries(colourSets).map(([c, s]) => `${c}=${[...s].join('/')}`).join(' ')} (looks never decide)`);
  out['ring-samples'] = { ...p, solution: Object.fromEntries(p.samples.map((s) => [s.id, s.material])) };
}
{
  const p = SRC['mystery-trays']; const A = p.trays.A; const B = p.trays.B;
  const fits = Object.entries(TESTS).filter(([, f]) => A.every((s) => f(s.material)) && B.every((s) => !f(s.material))).map(([k]) => k);
  const colourFit = ['white', 'grey', 'brown'].filter((c) => A.every((s) => s.color === c));
  say(`evidence mystery-trays: single tests that split the examples: [${fits.join(', ')}] (want exactly one: floats); no colour or shape splits them: ${colourFit.length === 0}`);
  ok(fits.length === 1 && fits[0] === p.rule, 'unique rule'); ok(!A.every((s) => s.shape === A[0].shape) , 'shape does not split');
  const meltsWrong = p.samples.filter((s) => TESTS.melts(s.material) !== TESTS.floats(s.material)).length;
  say(`  new samples: ${p.samples.length}; ${meltsWrong} would be put in the wrong tray by the "melts" rule, so the pumice teaches the real rule`);
  out['mystery-trays'] = { ...p, solution: Object.fromEntries(p.samples.map((s) => [s.id, TESTS[p.rule](s.material) ? 'A' : 'B'])) };
}

// ------------------------------------------------------------------ orbit
function windows(spec) {
  const w = {};
  for (let n = 1; n <= 10; n++) { const okA = []; for (let a = 0; a < 360; a++) if (orbitFly(spec, a, n).result === 'goal') okA.push(a); if (!okA.length) continue; const ws = []; let s = okA[0]; let q = okA[0]; for (const a of okA.slice(1)) { if (a !== q + 1) { ws.push([s, q]); s = a; } q = a; } ws.push([s, q]); w[n] = ws; }
  return w;
}
for (const id of ['falling-around', 'slingshot-home']) {
  const p = SRC[id]; const w = windows(p);
  const wide = Object.entries(w).flatMap(([n, ws]) => ws.filter((x) => x[1] - x[0] >= 6).map((x) => ({ notch: Number(n), from: x[0], to: x[1] })));
  say(`orbit ${id}: all solving windows by power notch ${JSON.stringify(w)}`);
  ok(wide.length >= (id === 'slingshot-home' ? 2 : 2), `${id} wide windows`);
  const best = wide.sort((a, b) => (b.to - b.from) - (a.to - a.from));
  const pickW = id === 'slingshot-home' ? [best[0], best.find((x) => dist(x.from, best[0].from) > 90) || best[1]] : [best[0], best.find((x) => x !== best[0])];
  const solutions = pickW.map((x) => ({ notch: x.notch, angle: Math.round((x.from + x.to) / 2) }));
  solutions.forEach((s) => ok(orbitFly(p, s.angle, s.notch).result === 'goal', `${id} stored ${JSON.stringify(s)}`));
  // straight shot at the beacon must not win in slingshot-home
  if (id === 'slingshot-home') { const [px, py] = p.pad; const [gx, gy] = p.gates[0]; const bearing = ((Math.atan2(gx - px, -(gy - py)) * 180) / Math.PI + 360) % 360; const r = orbitFly(p, Math.round(bearing), 10); say(`  straight shot (bearing ${Math.round(bearing)} deg, notch 10): ${r.result}`); ok(r.result !== 'goal', 'straight shot must fail'); }
  say(`  stored: ${solutions.map((s) => `notch ${s.notch} angle ${s.angle}`).join(' | ')}; widest windows: ${best.map((x) => `n${x.notch} ${x.from}-${x.to} (${x.to - x.from + 1} deg)`).join(', ')}`);
  // every winning path stays inside the drawn view
  let box = [1e9, 1e9, -1e9, -1e9];
  for (let n = 1; n <= 10; n++) for (let a = 0; a < 360; a++) { const r = orbitFly(p, a, n); if (r.result !== 'goal') continue; for (const [x, y] of r.path) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; }
  ok(box[0] >= p.view[0] && box[1] >= p.view[1] && box[2] <= p.view[2] && box[3] <= p.view[3], `${id} winning paths leave the view`);
  say(`  view ${JSON.stringify(p.view)} (${p.view[2] - p.view[0]} units square); all winning paths fit: bounding box ${box.map(Math.round).join(', ')}`);
  const windowList = Object.entries(w).flatMap(([n, ws]) => ws.map((x) => ({ notch: Number(n), from: x[0], to: x[1] })));
  out[id] = { ...p, solutions, windows: windowList };
}

// ------------------------------------------------------------------ write
const DRY = process.argv.includes('--dry');
if (!DRY) writeFileSync(new URL('./puzzles.json', import.meta.url), JSON.stringify({ chapters: CHAPTERS, puzzles: out }, null, 1));
say(bad ? `\n${bad} PROBLEM(S)` : '\nALL PUZZLES VERIFIED');
if (!DRY) writeFileSync(new URL('./report.txt', import.meta.url), rep.join('\n') + '\n');
process.exit(bad ? 1 : 0);
