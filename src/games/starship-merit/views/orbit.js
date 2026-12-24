// The slingshot: a full-bleed scene. Saturn (and Titan) hang in the dark with their orbit rings; pull the probe back and let go,
// or set angle and power on the console strip and press LAUNCH. Rules live in rules/orbit.js.
import { h, key, px } from '../ui.js';
import { orbitUpright } from '../boards.js';
import { fly } from '../rules/orbit.js';
import { planetUrl } from '../art/planets.js';
import { NOTES } from '../story.js';

const INK = '#0A1030'; const NS = 'http://www.w3.org/2000/svg'; const PX_NOTCH = 14;
const S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) if (v != null && v !== false) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c); return e; };

export function createView(ctx) {
  const P = ctx.puzzle; const el = h('div', { class: 'orbitview' }); const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'osvg'); el.append(svg);
  const START = P.start || { angle: 90, notch: 5 }; let angle = START.angle; let notch = START.notch; let tries = 0; let W = 0; let H = 0; let sc = 1; let ox = 0; let oy = 0; let trail = []; let ghosts = []; let flying = false; let passed = new Set(); let done = false; let pull = null; let hintOn = null; let probeAt = null; let flyRot = 0; let tClock = 0; let safe = null; let narrow = false;
  // the part of the world that matters: pad, gates and bodies with a margin. Flights may leave it; the picture does not stop there.
  const xs = [P.pad[0], ...P.gates.flatMap((q) => [q[0] - P.gateR, q[0] + P.gateR]), ...P.bodies.flatMap((b) => [b.x - b.R, b.x + b.R])];
  const ys = [P.pad[1], ...P.gates.flatMap((q) => [q[1] - P.gateR, q[1] + P.gateR]), ...P.bodies.flatMap((b) => [b.y - b.R, b.y + b.R])];
  const MARGIN = 72; const cx0 = (Math.min(...xs) + Math.max(...xs)) / 2; const cy0 = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + MARGIN * 2;
  const wx = (x) => ox + (x - cx0) * sc; const wy = (y) => oy + (y - cy0) * sc;
  const dirOf = (a) => [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];

  // ---- the console strip: angle and power, one panel
  const val = h('b', { class: 'oval' }); const pips = h('span', { class: 'opips' }, ...Array.from({ length: 10 }, () => h('i')));
  const pval = h('b', { class: 'oval' });
  const mk = (name, label, icon, aria, da, dn) => key({ name, label, icon, size: 64, aria, repeat: true, onPress: () => aim(da, dn) });
  const kL = mk('angleL', 'LEFT', 'minus', 'Aim 5 degrees left', -5, 0); const kR = mk('angleR', 'RIGHT', 'plus', 'Aim 5 degrees right', 5, 0);
  const kD = mk('powerD', 'LESS', 'minus', 'Less power', 0, -1); const kU = mk('powerU', 'MORE', 'plus', 'More power', 0, 1);
  const angRead = h('div', { class: 'oread' }, h('span', { class: 'olab' }, 'ANGLE'), val); const powRead = h('div', { class: 'oread' }, h('span', { class: 'olab' }, 'POWER'), pips);
  const gA = h('div', { class: 'og' }, kL, angRead, kR); const gP = h('div', { class: 'og' }, kD, powRead, kU);
  const consoleEl = h('div', { class: 'oconsole' }, gA, h('span', { class: 'osep' }), gP); el.append(consoleEl); void pval;
  [kL, kR, kD, kU].forEach((k) => { k.style.position = 'relative'; k.style.marginBottom = '26px'; });

  function layout(w, hh, safeRect, compact) {
    W = w; H = hh; safe = safeRect || [0, 0, w, hh]; const [sx, sy, sw, sh] = safe; narrow = sw < 520 && !compact;
    consoleEl.classList.toggle('side', Boolean(compact)); [kL, kR, kD, kU].forEach((k) => { k.style.marginBottom = compact ? '0' : '26px'; });
    if (compact) { // a phone on its side: the angle keys stand at the left edge, the power keys at the right, the sky is between
      const gh = 2 * 60 + 54 + 12; const top = sy + (sh - gh) / 2;
      Object.assign(consoleEl.style, { left: px(sx), top: px(sy), width: px(sw), height: px(sh) });
      Object.assign(gA.style, { left: '2px', top: px(top - sy) }); Object.assign(gP.style, { left: px(sw - 74), top: px(top - sy) });
      const size = Math.max(150, Math.min(sw - 168, sh - 46)); sc = size / span; ox = sx + sw / 2 + 14; oy = sy + 4 + size / 2; // the probe is 108 px long: keep room under the pad
      draw(); return;
    }
    const cw = narrow ? Math.min(sw - 8, 330) : Math.min(sw - 8, 530); const chh = narrow ? 164 : 114;
    Object.assign(consoleEl.style, { left: px(w > hh && !narrow ? sx + sw - cw - 18 : sx + (sw - cw) / 2), top: px(sy + sh - chh), width: px(cw), height: px(chh) }); consoleEl.classList.toggle('narrow', narrow);
    if (w <= hh) { const f = orbitUpright(safe, narrow, { pad: P.pad, cx0, cy0, span }); sc = f.size / span; ox = f.ox; oy = f.oy; draw(); return; } // upright: the probe's box clears the console
    const size = Math.max(160, Math.min(sw, sh - chh - 6)); sc = size / span; ox = sx + sw / 2; oy = sy + (sh - chh - 6) / 2;
    oy = Math.max(oy, sy + 8 + (cy0 - P.view[1]) * sc); // the whole winning flight stays below the top bar
    draw();
  }
  function readouts() {
    val.textContent = `${angle}\u00B0`; [...pips.children].forEach((p, i) => p.classList.toggle('on', i < notch));
    angRead.setAttribute('aria-label', `Angle ${angle} degrees`); powRead.setAttribute('aria-label', `Power ${notch} of 10`);
  }

  // ---- drawing
  const buoy = (x, y, rr, on, k) => {
    const g = S('g', { 'pointer-events': 'none' });
    g.append(S('circle', { cx: x, cy: y, r: rr * 2.1, fill: on ? 'url(#obglowOn)' : 'url(#obglow)' }), S('circle', { cx: x, cy: y + rr * 0.9, r: rr * 0.95, fill: 'rgba(0,0,0,.35)' }), S('circle', { cx: x, cy: y, r: rr, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3.6 }), S('circle', { cx: x, cy: y, r: rr * 0.8, fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.6 }),
      S('circle', { cx: x, cy: y, r: rr * 0.55, fill: on ? '#B8FFD8' : '#2FD3E6', stroke: INK, 'stroke-width': 2.6 }), S('path', { d: `M${x - rr * 0.32} ${y - rr * 0.16} Q${x - rr * 0.1} ${y - rr * 0.42} ${x + rr * 0.2} ${y - rr * 0.34}`, fill: 'none', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round', opacity: 0.85 }));
    for (let a = 0; a < 4; a++) { const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][a]; g.append(S('path', { d: `M${x + dx * rr * 1.05} ${y + dy * rr * 1.05} L${x + dx * rr * 1.45} ${y + dy * rr * 1.45}`, stroke: on ? '#B8FFD8' : '#F4E9CE', 'stroke-width': 4, 'stroke-linecap': 'round' })); }
    if (on) g.append(S('text', { x, y: y + rr * 0.3, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': rr * 0.8, fill: INK }, String(k + 1)));
    return g;
  };
  function probeGroup(len, rot, power, live) {
    const flick = live ? 1 + 0.16 * Math.sin(tClock * 0.5) : 1; const fl = (14 + power * 5.2) * flick;
    const g = S('g', { transform: `rotate(${rot})`, class: 'probe', 'data-rect': 'probe', role: 'button', tabindex: 0, 'aria-label': 'Probe. Pull it back, then let go.' });
    const s = len / 92; const inner = S('g', { transform: `scale(${s})` });
    inner.append(
      S('path', { d: `M-7 34 Q0 ${34 + fl * 1.5} 7 34 Q0 ${34 + fl} -7 34Z`, fill: '#FF6A1F' }), S('path', { d: `M-4.5 34 Q0 ${34 + fl * 1.05} 4.5 34 Q0 ${34 + fl * 0.6} -4.5 34Z`, fill: '#FFC93C' }), S('path', { d: `M-2.2 34 Q0 ${34 + fl * 0.6} 2.2 34Z`, fill: '#FFF6DD' }),
      S('path', { d: 'M-17 12 L-34 34 L-30 38 L-14 30Z M17 12 L34 34 L30 38 L14 30Z', fill: '#FF6A1F', stroke: INK, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }),
      S('path', { d: 'M0 -46 Q21 -26 18 30 H-18 Q-21 -26 0 -46Z', fill: '#F4E9CE', stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round' }),
      S('path', { d: 'M-4 -42 Q-17 -24 -14 24', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.9 }),
      S('path', { d: 'M-19 6 H19 V19 H-19Z', fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.8, 'stroke-linejoin': 'round' }), S('circle', { cy: -14, r: 8.5, fill: '#2FD3E6', stroke: INK, 'stroke-width': 3 }), S('circle', { cx: -2.4, cy: -16.4, r: 2.6, fill: '#fff', opacity: 0.9 }),
      S('path', { d: 'M-9 30 H9 L7 38 H-7Z', fill: '#26325F', stroke: INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
    g.append(inner, S('circle', { r: 54, fill: 'transparent', 'data-rect': 'probe' })); return g;
  }
  function draw() {
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); readouts();
    const defs = S('defs'); const rg = (id, a, b) => { const e = S('radialGradient', { id }); e.append(S('stop', { offset: 0, 'stop-color': a[0], 'stop-opacity': a[1] }), S('stop', { offset: 1, 'stop-color': b[0], 'stop-opacity': b[1] })); return e; };
    defs.append(rg('obglow', ['#2FD3E6', 0.45], ['#2FD3E6', 0]), rg('obglowOn', ['#8CFFC0', 0.75], ['#8CFFC0', 0]), rg('oplan', ['#F2D9A0', 0.35], ['#F2D9A0', 0]));
    svg.append(defs);
    const [ax, ay] = P.orbitAround; const main = P.bodies[0];
    // the grid of the sky: faint orbit rings round the main body and crosshair lines, so distance reads at a glance
    const ring = (r, o, dash) => svg.append(S('circle', { cx: wx(ax), cy: wy(ay), r: r * sc, fill: 'none', stroke: '#8CF3FF', 'stroke-width': 1.6, 'stroke-opacity': o, 'stroke-dasharray': dash }));
    for (const r of [150, 250, 350, 450, 550]) ring(r, 0.34 - r / 2200, r < 300 ? '' : '3 7');
    const padR = Math.hypot(P.pad[0] - ax, P.pad[1] - ay); ring(padR, 0.3, '10 8');
    svg.append(S('path', { d: `M${wx(ax) - 640 * sc} ${wy(ay)} H${wx(ax) + 640 * sc} M${wx(ax)} ${wy(ay) - 640 * sc} V${wy(ay) + 640 * sc}`, stroke: '#8CF3FF', 'stroke-opacity': 0.07, 'stroke-width': 1.4 }));
    // the planets, one big and one small, each with a warm halo
    for (const b of P.bodies) {
      const d = b.R * 2 * sc; const kind = b.name === 'Titan' ? 'titan' : 'saturn'; const frame = kind === 'saturn' ? 2.4 : 1; const s = d * frame; const cx = wx(b.x); const cy = wy(b.y);
      svg.append(S('circle', { cx, cy, r: d * (kind === 'saturn' ? 1.9 : 1.0), fill: 'url(#oplan)', 'pointer-events': 'none' }));
      const img = S('image', { href: planetUrl(kind, Math.max(48, Math.round(d)), { sun: [-0.6, 0.55, 0.5], tilt: kind === 'saturn' ? 52 : 0, roll: -12, spin: 0.3 }), x: cx - s / 2, y: cy - s / 2, width: s, height: s }); img.setAttribute('pointer-events', 'none'); svg.append(img);
    }
    void main;
    // beacons
    P.gates.forEach((q, i) => svg.append(buoy(wx(q[0]), wy(q[1]), Math.max(24, P.gateR * sc * 0.95), passed.has(i), i)));
    // old trails, then the current one
    ghosts.slice(-2).forEach((g, i) => svg.append(S('path', { d: pathD(g), fill: 'none', stroke: '#F4E9CE', 'stroke-width': 3, 'stroke-dasharray': '3 9', opacity: i === 1 ? 0.35 : 0.18, 'stroke-linecap': 'round' })));
    if (trail.length > 1) svg.append(S('path', { d: pathD(trail), fill: 'none', stroke: 'rgba(255,201,60,.35)', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), S('path', { d: pathD(trail), fill: 'none', stroke: '#FFC93C', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    // the pad and the probe
    const px0 = wx(P.pad[0]); const py0 = wy(P.pad[1]); const pr = probeAt ? [wx(probeAt[0]), wy(probeAt[1])] : [px0, py0];
    svg.append(S('g', { 'pointer-events': 'none' }, S('ellipse', { cx: px0, cy: py0 + 4, rx: 54, ry: 17, fill: 'rgba(0,0,0,.35)' }), S('rect', { x: px0 - 50, y: py0 + 4, width: 100, height: 13, rx: 6, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('path', { d: `M${px0 - 38} ${py0 + 10.5} H${px0 + 38}`, stroke: '#FF6A1F', 'stroke-width': 4, 'stroke-dasharray': '10 8' })));
    if (!flying && !done) { // aim: a dotted flight of the first few seconds, fading, and the angle ring while held
      const pts = fly(P, angle, notch).path.slice(0, 30); pts.forEach((q, i) => { if (i < 2) return; svg.append(S('circle', { cx: wx(q[0]), cy: wy(q[1]), r: 4 - i * 0.07, fill: '#FFC93C', opacity: Math.max(0.12, 0.95 - i * 0.03), 'pointer-events': 'none' })); });
      if (pull) { svg.append(S('circle', { cx: px0, cy: py0, r: 80, fill: 'none', stroke: '#8CF3FF', 'stroke-width': 2, opacity: 0.6 })); for (let a = 0; a < 360; a += 15) { const [dx, dy] = dirOf(a); svg.append(S('path', { d: `M${px0 + dx * 76} ${py0 + dy * 76} L${px0 + dx * (a % 45 === 0 ? 90 : 84)} ${py0 + dy * (a % 45 === 0 ? 90 : 84)}`, stroke: '#8CF3FF', 'stroke-width': a % 45 === 0 ? 3 : 2 })); } }
    }
    const [dx, dy] = dirOf(angle); const pull0 = !flying && !done ? notch * 4 : 0; const len = Math.max(78, Math.min(94, sc * 150));
    const at = [pr[0] - (flying ? 0 : dx * pull0), pr[1] - (flying ? 0 : dy * pull0)];
    const probe = probeGroup(len, flying ? flyRot : angle, flying ? 8 : notch, flying); probe.setAttribute('transform', `translate(${at[0]} ${at[1]}) ${probe.getAttribute('transform')}`);
    if (hintOn) svg.append(S('circle', { cx: hintOn.x, cy: hintOn.y, r: 66, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, class: 'ringpulse', 'pointer-events': 'none' }));
    svg.append(probe); probe.addEventListener('pointerdown', (e) => down(e));
  }
  const pathD = (pts) => `M${pts.map((q) => `${wx(q[0]).toFixed(1)} ${wy(q[1]).toFixed(1)}`).join(' L')}`;
  function aim(da, dn) { if (flying || done) return; ctx.acted(); angle = ((angle + da) % 360 + 360) % 360; notch = Math.max(1, Math.min(10, notch + dn)); ctx.sfx('lift'); ctx.moveMade(); draw(); ctx.save(state()); }
  function down(e) {
    if (flying || done) return; e.preventDefault(); ctx.acted(); const b = el.getBoundingClientRect(); const cx = wx(P.pad[0]) + b.left; const cy = wy(P.pad[1]) + b.top; pull = { id: e.pointerId, cx, cy, moved: false }; ctx.sfx('lift');
    const move = (ev) => { if (ev.pointerId !== pull.id) return; const dx = ev.clientX - pull.cx; const dy = ev.clientY - pull.cy; const d = Math.hypot(dx, dy); if (d < 8) return; pull.moved = true; angle = ((Math.round((Math.atan2(-dx, dy) * 180) / Math.PI) % 360) + 360) % 360; notch = Math.max(1, Math.min(10, Math.round(d / PX_NOTCH))); draw(); };
    const up = (ev) => { if (ev.pointerId !== pull.id) return; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const was = pull; pull = null; if (was.moved) launch(); else draw(); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function launch() {
    if (flying || done) return; ctx.acted(); tries++; ctx.moveMade(); const r = fly(P, angle, notch); ctx.sfx('launch'); hintOn = null; ctx.save(state());
    if (trail.length) ghosts.push(trail); trail = []; passed = new Set();
    const hitGate = (q) => P.gates.forEach((g, i) => { if (Math.hypot(q[0] - g[0], q[1] - g[1]) < P.gateR && !passed.has(i)) { passed.add(i); ctx.sfx('gate', passed.size - 1); } });
    const end = () => { flying = false; ctx.busy(false); probeAt = null; el.removeEventListener('pointerdown', skip); draw(); after(r); };
    if (ctx.reduced) { trail = r.path; r.path.forEach(hitGate); end(); return; }
    flying = true; ctx.busy(true); let i = 0; let skipped = false;
    function skip() { if (flying && !skipped) { skipped = true; i = r.path.length; } }
    const tick = () => { if (!el.isConnected) return; const n = Math.min(r.path.length, i + 1); trail = r.path.slice(0, n); const q = r.path[n - 1]; probeAt = q; tClock++; if (n > 1) flyRot = (Math.atan2(q[1] - r.path[n - 2][1], q[0] - r.path[n - 2][0]) * 180) / Math.PI + 90; hitGate(q); draw(); i++; if (i < r.path.length) setTimeout(tick, 25); else end(); };
    el.addEventListener('pointerdown', skip); tick();
  }
  function after(r) {
    if (r.result === 'goal') { done = true; draw(); ctx.save(state()); ctx.solved({ angle, notch }); return; }
    ctx.sfx('tether'); const note = r.result === 'landed' ? NOTES.orbitLanded : r.result === 'lost' ? NOTES.orbitLost : NOTES.orbitClose; ctx.plate(note, 'note'); setTimeout(() => !done && ctx.plate(null), 3200);
  }
  function nearest() { let best = null; let bd = 1e9; for (const w of P.windows) { const mid = (w.from + w.to) / 2; const da = Math.abs((((mid - angle + 540) % 360) - 180)); const d = Math.abs(w.notch - notch) * 1000 + da; if (d < bd) { bd = d; best = { notch: w.notch, angle: Math.round(mid), w }; } } return best; }
  function hint(rung) {
    const n = nearest(); if (!n) return null; const b = el.getBoundingClientRect(); const out = { x: b.left + wx(P.pad[0]), y: b.top + wy(P.pad[1]), vars: {} };
    if (rung === 0) return out;
    if (rung === 3) { ctx.acted(); angle = n.angle; notch = n.notch; draw(); ctx.save(state()); hintOn = null; setTimeout(() => { if (!done && !flying && el.isConnected) launch(); }, ctx.reduced ? 120 : 700); return null; }
    hintOn = { x: wx(P.pad[0]), y: wy(P.pad[1]) }; draw(); return out;
  }
  function testPlan() {
    const sol = P.solutions[0]; const b = el.getBoundingClientRect(); const cx = b.left + wx(P.pad[0]); const cy = b.top + wy(P.pad[1]); const [dx, dy] = dirOf(sol.angle); const d = sol.notch * PX_NOTCH;
    return [{ type: 'drag', from: [cx, cy], to: [cx - dx * d, cy - dy * d], note: 'pull back and let go' }];
  }
  const state = () => ({ angle, notch, tries });
  function restore(s) { if (!s) return; angle = s.angle; notch = s.notch || notch; tries = s.tries || 0; draw(); }
  const api = { el, resize: (r) => layout(r.w, r.h, r.safe, r.compact), restore, state, hint, testPlan, nextStep: nearest, counted: () => tries, roundIndex: () => 0, fullBleed: true,
    undo() { if (flying) return; trail = []; ghosts = []; passed = new Set(); ctx.sfx('back'); draw(); }, restart() { trail = []; ghosts = []; passed = new Set(); angle = START.angle; notch = START.notch; draw(); ctx.save(state()); }, needH: () => 470 };
  api.primary = { label: 'LAUNCH', icon: 'launch', aria: 'Launch', onPress: () => launch() };
  return api;
}
