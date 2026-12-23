// Drift walk: push a walker and it glides in a straight line until a rock, the rim, a friend, or a rail or hatch stops it.
import { h, px } from '../ui.js';
import { parse, push, solved as isSolved, solve } from '../rules/drift.js';
import { NOTES } from '../story.js';
import { instrumentPanel, rockShape } from '../art/panel.js';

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

  function layout(w, hh, compact) { W = w; H = hh; const pad = compact ? 8 : 48; cs = Math.max(compact ? 30 : 40, Math.min(112, Math.floor(Math.min((w - pad) / g.w, (hh - pad) / g.h)))); ox = (w - cs * g.w) / 2; oy = (hh - cs * g.h) / 2; draw(); }
  const S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) if (v != null) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c); return e; };
  function draw(live) {
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    instrumentPanel(S, svg, { ox, oy, cs, cols: g.w, rows: g.h, id: 'd', limb: 'mars', seed: 7 });
    for (let i = 0; i < 2; i++) if (trails[i].length > 1) svg.append(S('path', { d: `M${trails[i].map((p) => cell(...p).join(' ')).join(' L')}`, fill: 'none', stroke: i === 0 ? '#FFA35C' : '#8CF3FF', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.5 }));
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const ch = g.rows[y][x]; const [cx, cy] = cell(x, y); const r = cs * 0.42;
      if (ch === '#') svg.append(rockShape(S, cx, cy, r));
      if (ch === 'r') svg.append(S('g', { transform: `translate(${cx} ${cy})` }, S('rect', { x: -r, y: -r * 0.2, width: r * 2, height: r * 0.4, rx: r * 0.2, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('rect', { x: -r * 0.9, y: -r * 0.15, width: r * 1.8, height: r * 0.1, rx: 3, fill: 'rgba(255,255,255,.8)' }), S('circle', { cx: -r * 0.7, cy: 0, r: 4.4, fill: '#FF6A1F', stroke: INK, 'stroke-width': 1.6 }), S('circle', { cx: r * 0.7, cy: 0, r: 4.4, fill: '#FF6A1F', stroke: INK, 'stroke-width': 1.6 })));
      if ('Hab'.includes(ch)) svg.append(S('g', { transform: `translate(${cx} ${cy})` }, S('circle', { r: r * 1.2, fill: 'url(#dglow)', opacity: 0.8 }), S('circle', { r: r * 1.05, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('circle', { r: r * 0.78, fill: '#2FD3E6', stroke: INK, 'stroke-width': 3 }), S('circle', { r: r * 0.5, fill: '#B8F8FF', opacity: 0.55 }), S('path', { d: `M${-r * 0.3} ${r * 0.15} L0 ${-r * 0.2} L${r * 0.3} ${r * 0.15}`, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), ch !== 'H' ? S('text', { y: r * 0.66, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': r * 0.5, fill: INK }, ch) : null));
    }
    pos.forEach((p, i) => { const q = live && live.i === i ? live.p : cell(p[0], p[1]); const s = cs * 0.92; const wg = S('g', { transform: `translate(${q[0]} ${q[1]})`, 'data-rect': `walker:${i}`, class: 'walker', role: 'button', tabindex: 0, 'aria-label': `${who(i)}${sel === i ? ', selected' : ''}. Drag to push.` });
      wg.append(S('circle', { r: cs * 0.5, fill: 'transparent' }), S('ellipse', { cx: 0, cy: s * 0.46, rx: s * 0.36, ry: s * 0.09, fill: 'rgba(0,0,0,.4)' }), suitSvg(i, s));
      if (sel === i) wg.append(S('circle', { r: s * 0.6, fill: 'none', stroke: '#FFC93C', 'stroke-width': 4, 'stroke-dasharray': '8 8' }));
      if (hintOn && hintOn.w === i) wg.append(S('circle', { r: s * 0.66, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, class: 'ringpulse' }));
      svg.append(wg); });
    if (hintOn) { const [x, y] = cell(...pos[hintOn.w]); const [dx, dy] = DIR[hintOn.d]; svg.append(S('path', { d: `M${x + dx * cs * 0.6} ${y + dy * cs * 0.6} l${dx * cs * 0.5} ${dy * cs * 0.5}`, stroke: '#FFC93C', 'stroke-width': 8, 'stroke-linecap': 'round', class: 'ringpulse' })); }
    wire();
    chevrons();
  }
  function suitSvg(i, s) { // a small suited crew mate: backpack, helmet with a face, mitten gloves, boots, ponytail for Audrey
    const accent = i === 0 ? '#FF6A1F' : '#2FD3E6'; const hair = i === 0 ? '#E2BD5F' : '#4A3224'; const u = s / 100;
    const body = [
      S('rect', { x: 26, y: 50, width: 48, height: 30, rx: 10, fill: '#E4D3A8', stroke: INK, 'stroke-width': 3.4 }),
      S('path', { d: 'M38 74 L36 94 M62 74 L64 94', stroke: INK, 'stroke-width': 15, 'stroke-linecap': 'round' }), S('path', { d: 'M38 74 L36 93 M62 74 L64 93', stroke: '#F4E9CE', 'stroke-width': 10, 'stroke-linecap': 'round' }),
      S('rect', { x: 28, y: 93, width: 17, height: 9, rx: 4, fill: '#E9E2CF', stroke: INK, 'stroke-width': 3 }), S('rect', { x: 55, y: 93, width: 17, height: 9, rx: 4, fill: '#E9E2CF', stroke: INK, 'stroke-width': 3 }),
      S('rect', { x: 29, y: 97, width: 12, height: 3, rx: 1.5, fill: accent }), S('rect', { x: 59, y: 97, width: 12, height: 3, rx: 1.5, fill: accent }),
      S('path', { d: 'M32 54 Q32 48 42 48 H58 Q68 48 68 54 L66 76 Q50 84 34 76Z', fill: '#F8F0DA', stroke: INK, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }),
      S('rect', { x: 41, y: 57, width: 18, height: 11, rx: 3.5, fill: '#2FD3E6', stroke: INK, 'stroke-width': 2.2 }), S('circle', { cx: 46, cy: 62.5, r: 1.8, fill: accent }), S('circle', { cx: 54, cy: 62.5, r: 1.8, fill: '#F4E9CE' }),
      S('path', { d: 'M31 54 L21 70 M69 54 L79 70', stroke: INK, 'stroke-width': 12, 'stroke-linecap': 'round' }), S('path', { d: 'M31 54 L21 70 M69 54 L79 70', stroke: '#F8F0DA', 'stroke-width': 7.4, 'stroke-linecap': 'round' }),
      S('circle', { cx: 20, cy: 72, r: 6, fill: accent, stroke: INK, 'stroke-width': 2.6 }), S('circle', { cx: 80, cy: 72, r: 6, fill: accent, stroke: INK, 'stroke-width': 2.6 }),
      S('circle', { cx: 50, cy: 31, r: 25, fill: 'rgba(190,235,255,.26)', stroke: '#fff', 'stroke-width': 2.4 }),
      i === 0 ? S('path', { d: 'M66 22 Q82 24 78 42 Q76 50 70 52 Q73 40 66 34Z', fill: hair, stroke: INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }) : null,
      S('circle', { cx: 50, cy: 33, r: 17.5, fill: '#F2D0B1', stroke: INK, 'stroke-width': 2.8 }),
      S('path', { d: i === 0 ? 'M32.5 31 Q32 15 50 14.5 Q68 15 67.5 31 Q60 23 50 24 Q40 23 32.5 31Z' : 'M32.5 31 Q31 14 51 14 Q69 15 67.5 31 Q62 22 46 24 Q37 25 32.5 31Z', fill: hair, stroke: INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }),
      S('ellipse', { cx: 43.4, cy: 34, rx: 2.5, ry: 3.2, fill: INK }), S('ellipse', { cx: 56.6, cy: 34, rx: 2.5, ry: 3.2, fill: INK }), S('circle', { cx: 44.2, cy: 32.8, r: 1, fill: '#fff' }), S('circle', { cx: 57.4, cy: 32.8, r: 1, fill: '#fff' }),
      S('path', { d: 'M44 41 Q50 46 56 41', fill: 'none', stroke: '#8B3A3A', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
      S('circle', { cx: 38, cy: 38.5, r: 3.2, fill: '#FF8A7A', opacity: 0.3 }), S('circle', { cx: 62, cy: 38.5, r: 3.2, fill: '#FF8A7A', opacity: 0.3 }),
      S('path', { d: 'M33 20 Q38 10 50 9', fill: 'none', stroke: '#fff', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0.85 }),
    ];
    return S('g', { transform: `scale(${u}) translate(-50 -56)` }, ...body);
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
  return { el, resize: (r) => layout(r.w, r.h, r.compact), restore, state, hint, testPlan, nextStep, counted: () => stack.length, roundIndex: () => 0,
    undo() { if (anim) return; if (!stack.length && stash) { stack = stash; stash = null; } else if (!stack.length) return; else stack.pop(); let p = P.walkers.map((q) => [...q]); for (const s of stack) { const n = push(g, p, Number(s[0]), s[1]); if (n) p = n; } pos = p; trails[0] = []; trails[1] = []; ctx.sfx('back'); sel = null; draw(); ctx.save(state()); },
    restart() { if (stack.length) stash = stack; pos = P.walkers.map((q) => [...q]); stack = []; trails[0] = []; trails[1] = []; sel = null; hintOn = null; draw(); ctx.save(state()); }, needH: (p) => (p ? g.h * 64 + 40 : g.h * 64 + 40), destroy() { window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel); void goalsOf; } };
}
