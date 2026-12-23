// The star chart: letters along the bottom, numbers up the side. Three modes: plot beacons, fly a route, find a probe by echoes.
import { h, px } from '../ui.js';
import { parseChart, fly, solveChart, label } from '../rules/chart.js';
import { candidates, taxi } from '../rules/probe.js';
import { NOTES } from '../story.js';
import { storyOf } from '../data.js';
import { fill } from '../lines.js';
import { instrumentPanel, rockShape } from '../art/panel.js';

const INK = '#0A1030'; const NS = 'http://www.w3.org/2000/svg';
const cellOf = (s) => [s.charCodeAt(0) - 65, Number(s.slice(1)) - 1];
const S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) if (v != null && v !== false) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };

export function createView(ctx) {
  const P = ctx.puzzle; const mode = P.mode; const story = storyOf(ctx.id); const el = h('div', { class: 'chartview' });
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'csvg'); el.append(svg);
  const g = mode === 'route' ? parseChart(P.rows) : mode === 'plot' ? { w: P.w, h: P.h } : { w: P.n, h: P.n };
  let cs = 64; let ox = 0; let oy = 0; let W = 0; let H = 0; let done = false; let round = 0; let hintSq = null; let flash = null; let busy = false; const undo = [];
  let placed = []; let at = mode === 'route' ? [...g.start] : null; let legs = []; let got = new Set(); let pings = mode === 'probe' ? [] : null; let selected = null; let found = false;
  const given = mode === 'probe' ? P.pings.map((q) => ({ at: cellOf(q.at), d: q.d, given: true })) : [];
  const px0 = (c) => ox + c * cs; const py0 = (r) => oy + (g.h - 1 - r) * cs; const ctr = (c, r) => [px0(c) + cs / 2, py0(r) + cs / 2];

  function layout(w, hh, compact) {
    W = w; H = hh; const padX = compact ? 64 : 96; const padY = compact ? 52 : 84; cs = Math.max(compact ? 24 : 36, Math.min(128, Math.floor(Math.min((w - padX) / g.w, (hh - padY) / g.h))));
    if (compact) { ox = (w - (cs * g.w + 60)) / 2 + 56; oy = (hh - cs * g.h - 50) / 2 + 3; } else { ox = (w - (cs * g.w + 88)) / 2 + 70; oy = (hh - cs * g.h - 62) / 2 + 18; }
    draw();
  }

  function rock(cx, cy, r) { const pts = [[-0.9, -0.2], [-0.5, -0.85], [0.3, -0.9], [0.9, -0.3], [0.8, 0.5], [0.1, 0.9], [-0.7, 0.6]].map(([a, b]) => `${(cx + a * r).toFixed(1)},${(cy + b * r).toFixed(1)}`); return S('g', { class: flash?.rock && flash.rock[0] === 0 ? '' : '' }, S('polygon', { points: pts.join(' '), fill: '#5A4A78', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), S('polygon', { points: `${pts[0]} ${pts[1]} ${pts[2]} ${cx},${cy}`, fill: '#8C7AB0', opacity: 0.7 })); }
  const buoy = (cx, cy, r) => S('g', {}, S('circle', { cx, cy, r, fill: '#FF6A1F', stroke: INK, 'stroke-width': 3 }), S('circle', { cx: cx - r * 0.3, cy: cy - r * 0.3, r: r * 0.28, fill: '#fff', opacity: 0.8 }), S('path', { d: `M${cx} ${cy - r} V${cy - r * 1.6}`, stroke: INK, 'stroke-width': 3 }), S('circle', { cx, cy: cy - r * 1.7, r: r * 0.2, fill: '#FFC93C', stroke: INK, 'stroke-width': 2 }));
  const star = (cx, cy, r, on) => S('path', { d: `M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.3} L${cx + r} ${cy - r * 0.2} L${cx + r * 0.4} ${cy + r * 0.2} L${cx + r * 0.6} ${cy + r * 0.95} L${cx} ${cy + r * 0.5} L${cx - r * 0.6} ${cy + r * 0.95} L${cx - r * 0.4} ${cy + r * 0.2} L${cx - r} ${cy - r * 0.2} L${cx - r * 0.28} ${cy - r * 0.3}Z`, fill: on ? '#FFC93C' : '#26325F', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  function shipSvg(cx, cy, r) { return S('g', { transform: `translate(${cx} ${cy})`, class: 'cship' }, S('path', { d: `M${-r * 0.7} ${-r * 0.35} L${-r} ${-r * 0.8} L${-r * 0.4} ${-r * 0.4}Z M${-r * 0.7} ${r * 0.35} L${-r} ${r * 0.8} L${-r * 0.4} ${r * 0.4}Z`, fill: '#FF6A1F', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), S('path', { d: `M${-r * 0.8} 0 Q${-r * 0.6} ${-r * 0.5} 0 ${-r * 0.5} Q${r * 0.8} ${-r * 0.35} ${r} 0 Q${r * 0.8} ${r * 0.35} 0 ${r * 0.5} Q${-r * 0.6} ${r * 0.5} ${-r * 0.8} 0Z`, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3.4 }), S('path', { d: `M${-r * 0.5} ${r * 0.28} Q0 ${r * 0.4} ${r * 0.6} ${r * 0.2}`, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 4 }), S('circle', { cx: r * 0.35, cy: -r * 0.05, r: r * 0.17, fill: '#2FD3E6', stroke: INK, 'stroke-width': 2.4 })); }
  const port = (cx, cy, r) => S('g', {}, S('circle', { cx, cy, r, fill: 'none', stroke: INK, 'stroke-width': 9 }), S('circle', { cx, cy, r, fill: 'none', stroke: '#F4E9CE', 'stroke-width': 5 }), S('circle', { cx, cy, r: r * 0.45, fill: '#2FD3E6', stroke: INK, 'stroke-width': 3 }), S('path', { d: `M${cx - r} ${cy} H${cx + r} M${cx} ${cy - r} V${cy + r}`, stroke: INK, 'stroke-width': 3 }));

  function draw() {
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    instrumentPanel(S, svg, { ox, oy, cs, cols: g.w, rows: g.h, id: 'c', limb: 'neb', seed: 11 });
    // squares (each is a big target)
    for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) {
      const lab = label(c, r); let tint = null; const all = [...given, ...(pings || [])];
      all.forEach((p, i) => { if (taxi(p.at, [c, r]) === p.d) tint = tint ? '#FFFFFF' : (p.given ? '#2FD3E6' : '#FFC93C'); });
      const q = S('g', { 'data-rect': `sq:${lab}`, class: 'csq', role: 'button', tabindex: 0, 'aria-label': `Square ${lab}` });
      q.append(S('rect', { x: px0(c), y: py0(r), width: cs, height: cs, fill: 'transparent' }), S('rect', { x: px0(c) + 1.5, y: py0(r) + 1.5, width: cs - 3, height: cs - 3, rx: 6, fill: tint || 'transparent', 'fill-opacity': tint ? 0.4 : 0, stroke: tint || 'transparent', 'stroke-opacity': 0.9, 'stroke-width': 2 }));
      if (selected && selected[0] === c && selected[1] === r) q.append(S('rect', { x: px0(c) + 5, y: py0(r) + 5, width: cs - 10, height: cs - 10, rx: 8, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 4 }));
      if (flash && flash.sq === lab) q.append(S('rect', { x: px0(c) + 3, y: py0(r) + 3, width: cs - 6, height: cs - 6, rx: 8, fill: '#FFC93C', 'fill-opacity': 0.35, stroke: '#FFC93C', 'stroke-width': 4, class: 'pulse' }), S('text', { x: px0(c) + cs / 2, y: py0(r) + cs / 2 + 9, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': cs * 0.3, fill: '#FFE9A8' }, lab));
      if (hintSq === lab) q.append(S('rect', { x: px0(c) + 2, y: py0(r) + 2, width: cs - 4, height: cs - 4, rx: 8, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, class: 'ringpulse' }));
      q.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(c, r); }); q.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') tap(c, r); });
      svg.append(q);
    }
    // axes on cream plates
    for (let c = 0; c < g.w; c++) { svg.append(S('rect', { x: px0(c) + cs / 2 - 20, y: oy + cs * g.h + 12, width: 40, height: 32, rx: 8, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('text', { x: px0(c) + cs / 2, y: oy + cs * g.h + 36, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': 24, fill: INK }, String.fromCharCode(65 + c))); }
    for (let r = 0; r < g.h; r++) { svg.append(S('rect', { x: ox - 52, y: py0(r) + cs / 2 - 16, width: 40, height: 32, rx: 8, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('text', { x: ox - 32, y: py0(r) + cs / 2 + 9, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': 24, fill: INK }, String(r + 1))); }
    if (mode === 'plot') {
      if (placed.length > 1) svg.append(S('path', { d: `M${placed.map((s) => ctr(...cellOf(s)).join(' ')).join(' L')}`, fill: 'none', stroke: '#F4E9CE', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.9, 'pointer-events': 'none' }));
      for (const s of placed) { const [x, y] = ctr(...cellOf(s)); svg.append(S('circle', { cx: x, cy: y, r: cs * 0.5, fill: 'url(#cstar)', 'pointer-events': 'none' }), star(x, y, cs * 0.3, true)); const t = S('text', { x: px0(...cellOf(s).slice(0, 1)) + 8, y: py0(cellOf(s)[1]) + 21, 'text-anchor': 'start', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': 15, fill: '#F4E9CE', 'pointer-events': 'none' }, s); svg.append(t); }
    }
    if (mode === 'route') {
      for (const k of g.rocks) { const [c, r] = k.split(',').map(Number); svg.append(rockShape(S, ...ctr(c, r), cs * 0.4)); }
      g.buoys.forEach((b, i) => { if (!got.has(i)) svg.append(S('g', { 'pointer-events': 'none' }, buoy(...ctr(b[0], b[1]), cs * 0.2))); });
      svg.append(S('g', { 'pointer-events': 'none' }, port(...ctr(g.port[0], g.port[1]), cs * 0.32)));
      if (legs.length) { const cells = [g.start, ...legs.map(cellOf)]; svg.append(S('path', { d: `M${cells.map((p) => ctr(...p).join(' ')).join(' L')}`, fill: 'none', stroke: '#8CF3FF', 'stroke-width': 3, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round', opacity: 0.8, 'pointer-events': 'none' })); }
      const [sx, sy] = shipPos || ctr(...at); svg.append(S('g', { 'pointer-events': 'none' }, shipSvg(sx, sy, cs * 0.34)));
    }
    if (mode === 'probe') {
      for (const p of [...given, ...pings]) { const [x, y] = ctr(...p.at); svg.append(S('circle', { cx: x, cy: y, r: cs * 0.22, fill: p.given ? '#2FD3E6' : '#FFC93C', stroke: INK, 'stroke-width': 3, 'pointer-events': 'none' }), S('text', { x, y: y + cs * 0.1, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 900, 'font-size': cs * 0.3, fill: INK, 'pointer-events': 'none' }, String(p.d))); }
      if (found) { const [x, y] = ctr(...cellOf(P.probe)); svg.append(S('g', { 'pointer-events': 'none', transform: `translate(${x} ${y})` }, S('circle', { r: cs * 0.3, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3.4 }), S('circle', { r: cs * 0.14, fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.4 }), S('path', { d: `M${-cs * 0.3} 0 H${-cs * 0.5} M${cs * 0.3} 0 H${cs * 0.5}`, stroke: INK, 'stroke-width': 4 }))); }
    }
    const defs = S('defs', {}, S('radialGradient', { id: 'cstar' }, S('stop', { offset: 0, 'stop-color': '#FFC93C', 'stop-opacity': 0.6 }), S('stop', { offset: 1, 'stop-color': '#FFC93C', 'stop-opacity': 0 }))); svg.prepend(defs);
  }
  let shipPos = null;
  function snap() { undo.push({ placed: [...placed], at: at && [...at], legs: [...legs], got: new Set(got), round, pings: pings && pings.map((p) => ({ ...p })), selected }); }

  function tap(c, r) {
    if (done || busy) return; ctx.acted(); const lab = label(c, r);
    if (mode === 'plot') {
      const want = P.calls[round]; if (lab !== want) { flash = { sq: lab }; ctx.sfx('back'); ctx.plate(fill(NOTES.plotWrong, { label: lab }), 'note'); draw(); setTimeout(() => { flash = null; draw(); }, 1400); return; }
      snap(); placed.push(lab); round++; ctx.sfx('place'); ctx.moveMade(); hintSq = null; flash = null;
      if (round >= P.calls.length) { done = true; draw(); ctx.save(state()); ctx.solved({ placedSq: [...placed] }); return; }
      ctx.setRound(round); const line = story.solvedEach?.[round - 1]; ctx.plate(line, 'solved'); ctx.env.say(line); setTimeout(() => { if (!done) ctx.plate(null); }, 1700); draw(); save(); return;
    }
    if (mode === 'route') return routeTap(c, r, lab);
    snap(); selected = [c, r]; const d = taxi([c, r], cellOf(P.probe)); const ex = pings.find((p) => p.at[0] === c && p.at[1] === r) || given.find((p) => p.at[0] === c && p.at[1] === r);
    if (!ex) pings.push({ at: [c, r], d }); ctx.sfx('ping'); ctx.moveMade(); hintSq = null; ctx.plate(d === 0 ? 'The ring is just one square. This is it. Press rescue.' : null, d === 0 ? 'note' : 'prompt'); draw(); save();
  }
  function routeTap(c, r, lab) {
    const cells = fly(g, at, [c, r]);
    if (!cells) {
      const same = c === at[0] || r === at[1]; if (!same || (c === at[0] && r === at[1])) { ctx.plate(NOTES.routeOff, 'note'); ctx.sfx('back'); return; }
      ctx.plate(NOTES.routeBlocked, 'note'); ctx.sfx('bump'); flash = { sq: null }; return;
    }
    snap(); const from = at; at = [c, r]; legs.push(lab); ctx.sfx('route'); ctx.moveMade(); hintSq = null; ctx.plate(null);
    for (const [x, y] of cells) { const b = g.buoys.findIndex((q) => q[0] === x && q[1] === y); if (b >= 0) got.add(b); }
    const finish = () => { busy = false; ctx.busy(false); shipPos = null; draw(); save(); if (got.size === g.buoys.length && at[0] === g.port[0] && at[1] === g.port[1]) { done = true; ctx.solved({ legs: [...legs] }); } };
    if (ctx.reduced) { finish(); return; }
    busy = true; ctx.busy(true); const a = ctr(...from); const b = ctr(c, r); const dur = Math.max(250, (Math.abs(c - from[0]) + Math.abs(r - from[1])) * 350); const t0 = performance.now();
    const tick = () => { const t = Math.min(1, (performance.now() - t0) / dur); const k = t * t * (3 - 2 * t); shipPos = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; draw(); if (t < 1) setTimeout(tick, 16); else finish(); }; tick();
  }
  function rescue() {
    if (done) return; ctx.acted(); if (!selected) { ctx.plate(NOTES.probeEmpty.text ? fill(NOTES.probeEmpty, { label: '...' }) : null, 'note'); return; }
    const lab = label(...selected); snap(); ctx.moveMade();
    if (lab === P.probe) { found = true; done = true; ctx.sfx('place'); draw(); ctx.save(state()); ctx.solved({ probe: lab }); return; }
    ctx.plate(fill(NOTES.probeEmpty, { label: lab }), 'note'); ctx.sfx('back'); selected = null; draw();
  }
  const save = () => ctx.save(state());

  // ---- hints and the stored solution, both from where she is now
  function routeNext() {
    const rem = g.buoys.filter((_, i) => !got.has(i)); const g2 = { ...g, start: at, buoys: rem };
    if (!rem.length && at[0] === g.port[0] && at[1] === g.port[1]) return null; const r = solveChart(g2, {}); return r?.legs?.[0] || null;
  }
  function probeNext() {
    const all = [...given, ...pings]; const cand = candidates(g.w, all);
    if (cand.length === 1) { const t = cand[0]; return { sq: label(...t), kind: selected && selected[0] === t[0] && selected[1] === t[1] ? 'rescue' : 'tap' }; }
    let best = null; let bs = 1e9; for (let x = 0; x < g.w; x++) for (let y = 0; y < g.h; y++) { if (new Set(cand.map((k) => taxi([x, y], k))).size === cand.length) { const s = Math.abs(x - 3.5) + Math.abs(y - 3.5); if (s < bs) { bs = s; best = [x, y]; } } }
    return best ? { sq: label(...best), kind: 'tap' } : null;
  }
  function nextStepSq() { if (mode === 'plot') return P.calls[round] ? { sq: P.calls[round], kind: 'tap' } : null; if (mode === 'route') { const l = routeNext(); return l ? { sq: l, kind: 'tap' } : null; } return probeNext(); }
  function hint(rung) {
    const st = nextStepSq(); if (!st) return null; const b = el.getBoundingClientRect(); const [x, y] = ctr(...cellOf(st.sq)); const out = { x: b.left + x, y: b.top + y, vars: { leg: st.sq } };
    if (rung === 0) return out; if (rung === 3) { ctx.acted(); hintSq = null; if (st.kind === 'rescue') rescue(); else tap(...cellOf(st.sq)); return null; } hintSq = st.sq; draw(); return out;
  }
  function testPlan() { const st = nextStepSq(); if (!st) return []; return [{ type: 'tap', from: st.kind === 'rescue' ? 'primary' : `sq:${st.sq}`, note: `tap ${st.sq}` }]; }
  const state = () => (mode === 'plot' ? { placed: [...placed] } : mode === 'route' ? { at: label(...at), legs: [...legs], got: [...got] } : { pings: pings.map((p) => [label(...p.at), p.d]), buoys: [] });
  function restore(s) {
    if (!s) return; if (mode === 'plot') { placed = s.placed || []; round = placed.length; ctx.setRound(round); } else if (mode === 'route') { at = s.at ? cellOf(s.at) : at; legs = s.legs || []; got = new Set(s.got || []); } else { pings = (s.pings || []).map(([a, d]) => ({ at: cellOf(a), d })); selected = pings.length ? pings.at(-1).at : null; } draw();
  }
  const api = { el, resize: (r) => layout(r.w, r.h, r.compact), restore, state, hint, testPlan, nextStep: nextStepSq, counted: () => (mode === 'plot' ? placed.length : mode === 'route' ? legs.length : pings.length), roundIndex: () => round,
    undo() { const u = undo.pop(); if (!u || busy) return; placed = u.placed; at = u.at; legs = u.legs; got = u.got; round = u.round; pings = u.pings; selected = u.selected; if (mode === 'plot') ctx.setRound(round); ctx.sfx('back'); draw(); save(); },
    restart() { if (!placed.length && !legs.length && !got.size && !(pings && pings.length) && round === 0) return; snap(); placed = []; round = 0; at = mode === 'route' ? [...g.start] : null; legs = []; got = new Set(); pings = mode === 'probe' ? [] : null; selected = null; found = false; if (mode === 'plot') ctx.setRound(0); draw(); save(); },
    needH: (p) => (p ? g.h * cs0(g) + 80 : g.h * 64 + 80) };
  if (mode === 'probe') api.primary = { label: 'RESCUE', icon: 'rescue', aria: 'Send the rescue buoy', onPress: rescue };
  return api;
}
const cs0 = (g) => (g.h > 6 ? 64 : 70);
