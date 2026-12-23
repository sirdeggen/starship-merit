// The slingshot: pull the probe back and let go, or set the aim with the keys and press LAUNCH. Rules live in rules/orbit.js.
import { h, key, px } from '../ui.js';
import { fly } from '../rules/orbit.js';
import { planetUrl } from '../art/planets.js';
import { NOTES } from '../story.js';

const INK = '#0A1030'; const NS = 'http://www.w3.org/2000/svg'; const PX_NOTCH = 14;
const S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [n, v] of Object.entries(a)) if (v != null && v !== false) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c); return e; };

export function createView(ctx) {
  const P = ctx.puzzle; const el = h('div', { class: 'orbitview' }); const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'osvg'); el.append(svg);
  let angle = 90; let notch = 5; let tries = 0; let W = 0; let H = 0; let sc = 1; let ox = 0; let oy = 0; let trail = []; let ghosts = []; let flying = false; let passed = new Set(); let done = false; let pull = null; let hintOn = null; let tether = null; let probeAt = null;
  const [vx0, vy0, vx1] = P.view; const span = vx1 - vx0;
  const wx = (x) => ox + (x - vx0) * sc; const wy = (y) => oy + (y - vy0) * sc;
  const keys = [
    key({ name: 'angleL', label: 'ANGLE', icon: 'minus', size: 64, aria: 'Aim 5 degrees left', repeat: true, onPress: () => aim(-5, 0) }), key({ name: 'angleR', label: 'ANGLE', icon: 'plus', size: 64, aria: 'Aim 5 degrees right', repeat: true, onPress: () => aim(5, 0) }),
    key({ name: 'powerD', label: 'POWER', icon: 'minus', size: 64, aria: 'Less power', repeat: true, onPress: () => aim(0, -1) }), key({ name: 'powerU', label: 'POWER', icon: 'plus', size: 64, aria: 'More power', repeat: true, onPress: () => aim(0, 1) }),
  ];
  keys.forEach((k) => { k.style.zIndex = 5; el.append(k); });
  function layout(w, hh) {
    W = w; H = hh; const land = w > hh; const side = land ? 0 : 0; const size = Math.min(land ? w - 130 : w, land ? hh : hh - 112); sc = size / span; ox = land ? (w - 110 - size) / 2 : (w - size) / 2; oy = land ? (hh - size) / 2 : 0;
    if (land) { const x = w - 96; keys.forEach((k, i) => { k.style.left = `${x}px`; k.style.top = `${10 + i * 128}px`; }); } else { keys.forEach((k, i) => { k.style.left = `${w / 2 - 256 + i * 128 + 32}px`; k.style.top = `${hh - 100}px`; }); }
    void side; draw();
  }
  const dirOf = (a) => [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
  function draw() {
    svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const size = span * sc; svg.append(S('rect', { x: ox, y: oy, width: size, height: size, rx: 20, fill: 'rgba(6,10,36,.55)', stroke: INK, 'stroke-width': 4 }), S('rect', { x: ox + 4, y: oy + 4, width: size - 8, height: size - 8, rx: 16, fill: 'none', stroke: '#2FD3E6', 'stroke-opacity': 0.35, 'stroke-width': 2 }));
    // bodies
    for (const b of P.bodies) { const d = b.R * 2 * sc; const kind = b.name === 'Titan' ? 'titan' : 'saturn'; const frame = kind === 'saturn' ? 2.4 : 1; const s = d * frame; const img = S('image', { href: planetUrl(kind, Math.round(kind === 'saturn' ? d * 0.95 : d), { sun: [-0.5, 0.6, 0.5], tilt: kind === 'saturn' ? 9 : 0, roll: -6, spin: 0.3 }), x: wx(b.x) - s / 2, y: wy(b.y) - s / 2, width: s, height: s }); img.setAttribute('pointer-events', 'none'); svg.append(img); }
    // beacons
    P.gates.forEach((q, i) => { const r = P.gateR * sc; const on = passed.has(i); svg.append(S('circle', { cx: wx(q[0]), cy: wy(q[1]), r: r * 1.2, fill: on ? 'rgba(140,243,255,.35)' : 'none', stroke: '#8CF3FF', 'stroke-width': 3, 'stroke-dasharray': on ? '' : '6 8' }), S('circle', { cx: wx(q[0]), cy: wy(q[1]), r: r * 0.35, fill: on ? '#8CF3FF' : '#26325F', stroke: INK, 'stroke-width': 3 })); if (P.gates.length > 1 && !P.anyOrder) { } });
    // old trails, then the current one
    ghosts.slice(-2).forEach((g, i) => svg.append(S('path', { d: pathD(g), fill: 'none', stroke: '#F4E9CE', 'stroke-width': 3, 'stroke-dasharray': '3 9', opacity: i === 1 ? 0.3 : 0.15, 'stroke-linecap': 'round' })));
    if (trail.length > 1) svg.append(S('path', { d: pathD(trail), fill: 'none', stroke: '#FFC93C', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    // the pad and the probe
    const px0 = wx(P.pad[0]); const py0 = wy(P.pad[1]); const pr = probeAt ? [wx(probeAt[0]), wy(probeAt[1])] : [px0, py0];
    svg.append(S('path', { d: `M${px0 - 30} ${py0 + 22} H${px0 + 30}`, stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }), S('path', { d: `M${px0 - 30} ${py0 + 22} H${px0 + 30}`, stroke: '#F4E9CE', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    if (!flying && !done) { // aim: dotted arc of the first second, and the angle ring while held
      const pts = fly(P, angle, notch).path.slice(0, 11); if (pts.length > 1) svg.append(S('path', { d: pathD(pts), fill: 'none', stroke: '#FF6A1F', 'stroke-width': 3, 'stroke-dasharray': '2 8', 'stroke-linecap': 'round', opacity: 0.9 }));
      if (pull) { svg.append(S('circle', { cx: px0, cy: py0, r: 62, fill: 'none', stroke: '#8CF3FF', 'stroke-width': 2, opacity: 0.6 })); for (let a = 0; a < 360; a += 15) { const [dx, dy] = dirOf(a); svg.append(S('path', { d: `M${px0 + dx * 58} ${py0 + dy * 58} L${px0 + dx * (a % 45 === 0 ? 70 : 66)} ${py0 + dy * (a % 45 === 0 ? 70 : 66)}`, stroke: '#8CF3FF', 'stroke-width': a % 45 === 0 ? 3 : 2 })); } }
      const [dx, dy] = dirOf(angle); svg.append(S('path', { d: `M${px0} ${py0} L${px0 - dx * notch * 6} ${py0 - dy * notch * 6}`, stroke: '#FF6A1F', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }));
    }
    const [dx, dy] = dirOf(angle); const rot = (Math.atan2(dy, dx) * 180) / Math.PI + 90; const pull0 = !flying && !done ? notch * 4 : 0;
    const probe = S('g', { transform: `translate(${pr[0] - (flying ? 0 : dx * pull0)} ${pr[1] - (flying ? 0 : dy * pull0)}) rotate(${flying ? flyRot : rot})`, 'data-rect': 'probe', role: 'button', tabindex: 0, 'aria-label': 'Probe. Pull it back, then let go.', class: 'probe' },
      S('path', { d: 'M0 -22 Q14 -10 11 18 H-11 Q-14 -10 0 -22Z', fill: '#F4E9CE', stroke: INK, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }), S('rect', { x: -11, y: 6, width: 22, height: 7, fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.4 }), S('circle', { cy: -6, r: 4.5, fill: '#2FD3E6', stroke: INK, 'stroke-width': 2.4 }), S('path', { d: 'M-11 18 L-18 28 L-6 20Z M11 18 L18 28 L6 20Z', fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    const hit = S('circle', { r: 42, fill: 'transparent', 'data-rect': 'probe' }); probe.append(hit);
    if (hintOn) svg.append(S('circle', { cx: hintOn.x, cy: hintOn.y, r: 54, fill: 'none', stroke: '#FF6A1F', 'stroke-width': 5, class: 'ringpulse' }));
    svg.append(probe);
    // power notches: ten lamps
    const lampsY = oy + 18; for (let i = 0; i < 10; i++) svg.append(S('rect', { x: ox + 16 + i * 20, y: lampsY, width: 14, height: 24, rx: 5, fill: i < notch ? '#FF6A1F' : '#26325F', stroke: INK, 'stroke-width': 2.4 }));
    svg.append(S('text', { x: ox + 16, y: lampsY + 46, 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': 18, fill: '#F4E9CE' }, `${angle}\u00B0`));
    probe.addEventListener('pointerdown', (e) => down(e));
  }
  let flyRot = 0;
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
    const end = () => { flying = false; ctx.busy(false); probeAt = null; draw(); after(r); };
    if (ctx.reduced) { trail = r.path; r.path.forEach(hitGate); end(); return; }
    flying = true; ctx.busy(true); let i = 0; const tick = () => { if (!el.isConnected) return; const n = Math.min(r.path.length, i + 1); trail = r.path.slice(0, n); const q = r.path[n - 1]; probeAt = q; if (n > 1) flyRot = (Math.atan2(q[1] - r.path[n - 2][1], q[0] - r.path[n - 2][0]) * 180) / Math.PI + 90; hitGate(q); draw(); i++; if (i < r.path.length) setTimeout(tick, 25); else end(); }; tick();
    el.addEventListener('pointerdown', () => { if (flying && !(el._callHome)) { el._callHome = true; i = r.path.length; } }, { once: true });
  }
  function after(r) {
    if (r.result === 'goal') { done = true; draw(); ctx.save(state()); ctx.solved({ angle, notch }); return; }
    ctx.sfx('tether'); const note = r.result === 'landed' ? NOTES.orbitLanded : r.result === 'lost' ? NOTES.orbitLost : NOTES.orbitClose; ctx.plate(note, 'note'); setTimeout(() => !done && ctx.plate(null), 3200);
  }
  function windows() { return P.windows; }
  function nearest() { let best = null; let bd = 1e9; for (const w of windows()) { const mid = (w.from + w.to) / 2; const da = Math.abs((((mid - angle + 540) % 360) - 180)); const d = Math.abs(w.notch - notch) * 1000 + da; if (d < bd) { bd = d; best = { notch: w.notch, angle: Math.round(mid), w }; } } return best; }
  function hint(rung) {
    const n = nearest(); if (!n) return null; const b = el.getBoundingClientRect(); const out = { x: b.left + wx(P.pad[0]), y: b.top + wy(P.pad[1]), vars: {} };
    if (rung === 0) return out; if (rung === 3) { ctx.acted(); angle = n.angle; notch = n.notch; draw(); ctx.save(state()); hintOn = null; return null; }
    hintOn = { x: wx(P.pad[0]), y: wy(P.pad[1]) }; draw(); return out;
  }
  function testPlan() {
    const sol = P.solutions[0]; const b = el.getBoundingClientRect(); const cx = b.left + wx(P.pad[0]); const cy = b.top + wy(P.pad[1]); const [dx, dy] = dirOf(sol.angle); const d = sol.notch * PX_NOTCH;
    return [{ type: 'drag', from: [cx, cy], to: [cx - dx * d, cy - dy * d], note: 'pull back and let go' }];
  }
  const state = () => ({ angle, notch, tries });
  function restore(s) { if (!s) return; angle = s.angle; notch = s.notch || notch; tries = s.tries || 0; draw(); }
  const api = { el, resize: (r) => layout(r.w, r.h), restore, state, hint, testPlan, nextStep: nearest, counted: () => tries, roundIndex: () => 0,
    undo() { if (flying) return; trail = []; ghosts = []; passed = new Set(); ctx.sfx('back'); draw(); }, restart() { trail = []; ghosts = []; passed = new Set(); angle = 90; notch = 5; draw(); ctx.save(state()); }, needH: () => 420 };
  api.primary = { label: 'LAUNCH', icon: 'launch', aria: 'Launch', onPress: () => launch() };
  void tether;
  return api;
}
