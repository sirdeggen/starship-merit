// Drift walk: push a walker and it glides in a straight line until a rock, the rim, a friend, or a rail or hatch stops it.
import { h, px } from '../ui.js';
import { parse, push, solved as isSolved, solve } from '../rules/drift.js';
import { NOTES } from '../story.js';

const DIR = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
const INK = '#0A1030';
const NS = 'http://www.w3.org/2000/svg';

export function createView(ctx) {
  const P = ctx.puzzle; const g = parse(P.rows.map((r) => r.replace(/[AL]/g, '.'))); const goals = P.goals;
  const el = h('div', { class: 'driftview' }); const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'dsvg'); el.append(svg);
  let pos = P.walkers.map((q) => [...q]); let stack = []; let sel = null; let cs = 80; let ox = 0; let oy = 0; let W = 0; let H = 0; let anim = null; let done = false; let hintOn = null; let stash = null; const trails = [[], []];
  const chev = h('div', { class: 'chevs' }); el.append(chev);
  const cell = (x, y) => [ox + (x + 0.5) * cs, oy + (y + 0.5) * cs];
  const who = (i) => (i === 0 ? 'Audrey' : 'Luke');

  function layout(w, hh) { W = w; H = hh; cs = Math.max(48, Math.min(112, Math.floor(Math.min((w - 28) / g.w, (hh - 28) / g.h)))); ox = (w - cs * g.w) / 2; oy = (hh - cs * g.h) / 2; draw(); }
  const S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) if (v != null) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c); return e; };
  function draw(live) {
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // gravel field with an enamel rim
    svg.append(S('rect', { x: ox - 12, y: oy - 12, width: cs * g.w + 24, height: cs * g.h + 24, rx: 20, fill: '#2A1F38', stroke: INK, 'stroke-width': 4 }), S('rect', { x: ox - 6, y: oy - 6, width: cs * g.w + 12, height: cs * g.h + 12, rx: 14, fill: '#3A2B44', stroke: '#F4E9CE', 'stroke-width': 3 }));
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) svg.append(S('rect', { x: ox + x * cs + 2, y: oy + y * cs + 2, width: cs - 4, height: cs - 4, rx: 8, fill: (x + y) % 2 ? '#43324E' : '#3C2D46', opacity: 0.9 }));
    for (let i = 0; i < 2; i++) if (trails[i].length > 1) svg.append(S('path', { d: `M${trails[i].map((p) => cell(...p).join(' ')).join(' L')}`, fill: 'none', stroke: i === 0 ? '#FFA35C' : '#8CF3FF', 'stroke-width': 4, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round', opacity: 0.8 }));
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const ch = g.rows[y][x]; const [cx, cy] = cell(x, y); const r = cs * 0.42;
      if (ch === '#') { const pts = [[-0.9, -0.2], [-0.5, -0.8], [0.2, -0.9], [0.85, -0.4], [0.8, 0.5], [0.1, 0.85], [-0.7, 0.6]].map(([a, b]) => `${(cx + a * r).toFixed(1)},${(cy + b * r).toFixed(1)}`); svg.append(S('polygon', { points: pts.join(' '), fill: '#6E5A52', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), S('polygon', { points: `${pts[0]} ${pts[1]} ${pts[2]} ${cx.toFixed(1)},${cy.toFixed(1)}`, fill: '#9A8478', opacity: 0.7 })); }
      if (ch === 'r') svg.append(S('g', { transform: `translate(${cx} ${cy})` }, S('rect', { x: -r, y: -r * 0.2, width: r * 2, height: r * 0.4, rx: r * 0.2, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('circle', { cx: -r * 0.7, cy: 0, r: 4, fill: '#FF6A1F', stroke: INK, 'stroke-width': 1.6 }), S('circle', { cx: r * 0.7, cy: 0, r: 4, fill: '#FF6A1F', stroke: INK, 'stroke-width': 1.6 })));
      if ('Hab'.includes(ch)) svg.append(S('g', { transform: `translate(${cx} ${cy})` }, S('circle', { r: r * 1.05, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('circle', { r: r * 0.78, fill: '#2FD3E6', stroke: INK, 'stroke-width': 3 }), S('circle', { r: r * 1.0, fill: 'url(#dglow)', opacity: 0.5 }), S('path', { d: `M${-r * 0.3} ${r * 0.15} L0 ${-r * 0.2} L${r * 0.3} ${r * 0.15}`, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), ch !== 'H' ? S('text', { y: r * 0.62, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': r * 0.5, fill: INK }, ch) : null));
    }
    const defs = S('defs'); const rg = S('radialGradient', { id: 'dglow' }); rg.append(S('stop', { offset: 0, 'stop-color': '#8CF3FF' }), S('stop', { offset: 1, 'stop-color': '#8CF3FF', 'stop-opacity': 0 })); defs.append(rg); svg.prepend(defs);
    pos.forEach((p, i) => { const q = live && live.i === i ? live.p : cell(p[0], p[1]); const s = cs * 0.92; const wg = S('g', { transform: `translate(${q[0]} ${q[1]})`, 'data-rect': `walker:${i}`, class: 'walker', role: 'button', tabindex: 0, 'aria-label': `${who(i)}${sel === i ? ', selected' : ''}. Drag to push.` });
      wg.append(S('ellipse', { cx: 0, cy: s * 0.36, rx: s * 0.4, ry: s * 0.12, fill: 'rgba(0,0,0,.35)' }), suitSvg(i, s));
      if (sel === i) wg.append(S('circle', { r: s * 0.6, fill: 'none', stroke: '#FFC93C', 'stroke-width': 4, 'stroke-dasharray': '8 8' }));
      if (hintOn && hintOn.w === i) wg.append(S('circle', { r: s * 0.66, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, class: 'ringpulse' }));
      svg.append(wg); });
    if (hintOn) { const [x, y] = cell(...pos[hintOn.w]); const [dx, dy] = DIR[hintOn.d]; svg.append(S('path', { d: `M${x + dx * cs * 0.6} ${y + dy * cs * 0.6} l${dx * cs * 0.5} ${dy * cs * 0.5}`, stroke: '#FFC93C', 'stroke-width': 8, 'stroke-linecap': 'round', class: 'ringpulse' })); }
    wire();
    chevrons();
  }
  function suitSvg(i, s) { // a walker seen from above in a suit: backpack, shoulders, helmet dome, ponytail for Audrey
    const body = i === 0 ? '#F4E9CE' : '#F4E9CE'; const accent = i === 0 ? '#FF6A1F' : '#2FD3E6'; const r = s * 0.36;
    return S('g', {}, S('rect', { x: -r * 0.8, y: -r * 0.95, width: r * 1.6, height: r * 1.9, rx: r * 0.5, fill: '#E4D3A8', stroke: INK, 'stroke-width': 3 }),
      S('ellipse', { rx: r * 1.12, ry: r * 0.9, fill: body, stroke: INK, 'stroke-width': 3 }), S('rect', { x: -r * 1.2, y: -r * 0.18, width: r * 0.5, height: r * 0.36, rx: 6, fill: accent, stroke: INK, 'stroke-width': 2.4 }), S('rect', { x: r * 0.7, y: -r * 0.18, width: r * 0.5, height: r * 0.36, rx: 6, fill: accent, stroke: INK, 'stroke-width': 2.4 }),
      S('circle', { cy: -r * 0.1, r: r * 0.78, fill: 'rgba(180,230,255,.28)', stroke: '#fff', 'stroke-width': 2.4 }), S('circle', { cy: -r * 0.1, r: r * 0.58, fill: i === 0 ? '#E2BD5F' : '#4A3224', stroke: INK, 'stroke-width': 2.4 }),
      i === 0 ? S('path', { d: `M${r * 0.3} ${-r * 0.5} q${r * 0.7} ${r * 0.2} ${r * 0.35} ${r * 0.9}`, fill: 'none', stroke: '#E2BD5F', 'stroke-width': r * 0.28, 'stroke-linecap': 'round' }) : null,
      S('circle', { cx: -r * 0.2, cy: -r * 0.05, r: r * 0.09, fill: INK }), S('circle', { cx: r * 0.2, cy: -r * 0.05, r: r * 0.09, fill: INK }),
      S('path', { d: `M${-r * 0.5} ${-r * 0.65} Q0 ${-r * 1.05} ${r * 0.5} ${-r * 0.65}`, fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: 0.8, 'stroke-linecap': 'round' }));
  }

  function chevrons() {
    chev.replaceChildren(); if (sel == null || anim) return; const [x, y] = cell(...pos[sel]);
    for (const d of ['U', 'R', 'D', 'L']) { const [dx, dy] = DIR[d]; const b = h('button', { type: 'button', class: 'chev', 'data-rect': `push:${sel}:${d}`, 'aria-label': `Push ${who(sel)} ${{ U: 'up', R: 'right', D: 'down', L: 'left' }[d]}`, style: { left: px(x + dx * (cs * 0.5 + 40) - 32), top: px(y + dy * (cs * 0.5 + 40) - 32) }, html: `<svg viewBox="-20 -20 40 40" width="34" height="34"><path d="M-8 6 L0 -6 L8 6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${{ U: 0, R: 90, D: 180, L: 270 }[d]})"/></svg>` }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); doPush(sel, d); }); chev.append(b); }
  }
  let dr = null;
  function wire() {
    for (const w of svg.querySelectorAll('.walker')) { const i = Number(w.dataset.rect.slice(7)); w.addEventListener('pointerdown', (e) => { if (anim || done) return; e.preventDefault(); ctx.acted(); dr = { i, x: e.clientX, y: e.clientY, id: e.pointerId }; }); w.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { sel = sel === i ? null : i; draw(); } const m = { ArrowUp: 'U', ArrowRight: 'R', ArrowDown: 'D', ArrowLeft: 'L' }[e.key]; if (m) doPush(i, m); }); }
  }
  const onUp = (e) => {
    if (!dr || e.pointerId !== dr.id) return; const d = dr; dr = null; const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) < 24) { sel = sel === d.i ? null : d.i; ctx.sfx('lift'); draw(); return; }
    doPush(d.i, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  };
  const onCancel = (e) => { if (dr && e.pointerId === dr.id) dr = null; };
  window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onCancel);
  function doPush(i, d, fromHint) {
    if (anim || done) return false; const next = push(g, pos, i, d);
    if (!next) { ctx.sfx('bump'); ctx.plate(NOTES.driftNo, 'note'); sel = i; draw(); return false; }
    const from = pos[i]; const to = next[i]; const cells = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]);
    stack.push(`${i}${d}`); stash = null; pos = next; sel = null; trails[i].push(from); hintOn = null; ctx.plate(null); ctx.sfx('push'); ctx.moveMade();
    const finish = () => { anim = null; ctx.busy(false); trails[i].push(to); ctx.sfx('grab'); draw(); ctx.save(state()); if (isSolved(g, pos, goals)) { done = true; ctx.setAudrey?.('glad'); ctx.solved({ pushes: [...stack] }); } };
    if (ctx.reduced || cells === 0) { finish(); return true; }
    const a = cell(...from); const b = cell(...to); const dur = (cells / 3.2) * 1000; const t0 = performance.now();
    anim = true; ctx.busy(true); const tick = () => { const t = Math.min(1, (performance.now() - t0) / dur); const e = t < 1 ? t : 1; const k = 1 - (1 - e) ** 1.0; draw({ i, p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }); if (t < 1) setTimeout(tick, 16); else finish(); };
    pos = next; tick(); return true;
  }
  const goalsOf = () => goals;
  function nextStep() { const r = solve(g, pos, goals, { extra: 0, maxDepth: 12 }); return r?.path?.[0] || null; }
  function hint(rung) {
    const r = solve(g, pos, goals, { extra: 0, maxDepth: 12 }); const first = r?.path?.[0] || null;
    if (!first) return null; const w = Number(first[0]); const d = first[1]; const b = el.getBoundingClientRect(); const [x, y] = cell(...pos[w]); const out = { x: b.left + x, y: b.top + y, vars: {} };
    if (rung === 0) return out; if (rung === 3) { ctx.acted(); sel = null; hintOn = null; doPush(w, d, true); return null; } hintOn = { w, d }; draw(); return out;
  }
  function testPlan() {
    const r = solve(g, pos, goals, { extra: 0, maxDepth: 12 }); const first = r?.path?.[0]; const steps = [];
    if (!first) return steps; const w = Number(first[0]); const d = first[1]; const b = el.getBoundingClientRect(); const [x, y] = cell(...pos[w]); const [dx, dy] = DIR[d];
    steps.push({ type: 'drag', from: [b.left + x, b.top + y], to: [b.left + x + dx * cs * 1.2, b.top + y + dy * cs * 1.2], note: `push ${w}${d}` }); return steps;
  }
  const state = () => ({ pos: pos.map((p) => [...p]), stack: [...stack] });
  function restore(s) { if (!s) return; pos = s.pos.map((p) => [...p]); stack = [...s.stack]; draw(); }
  return { el, resize: (r) => layout(r.w, r.h), restore, state, hint, testPlan, nextStep, counted: () => stack.length, roundIndex: () => 0,
    undo() { if (anim) return; if (!stack.length && stash) { stack = stash; stash = null; } else if (!stack.length) return; else stack.pop(); let p = P.walkers.map((q) => [...q]); for (const s of stack) { const n = push(g, p, Number(s[0]), s[1]); if (n) p = n; } pos = p; trails[0] = []; trails[1] = []; ctx.sfx('back'); sel = null; draw(); ctx.save(state()); },
    restart() { if (stack.length) stash = stack; pos = P.walkers.map((q) => [...q]); stack = []; trails[0] = []; trails[1] = []; sel = null; hintOn = null; draw(); ctx.save(state()); }, needH: (p) => (p ? g.h * 64 + 40 : g.h * 64 + 40), destroy() { window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel); void goalsOf; } };
}
