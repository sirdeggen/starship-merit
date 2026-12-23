// The wire board: tiles you turn and place so current goes round a loop. Rules live in rules/wire.js.
import { h } from '../ui.js';
import { analyse, simulate, enumerate, opens, lit, bright } from '../rules/wire.js';
import { NOTES } from '../story.js';
import { icon } from '../icons.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) if (v != null && v !== false) e.setAttribute(k, v); for (const k of kids.flat()) if (k) e.append(k.nodeType ? k : document.createTextNode(k)); return e; };
const DX = [0, 1, 0, -1]; const DY = [-1, 0, 1, 0];
const INK = '#0A1030';
const NAMES = { S: 'Straight', C: 'Corner', T: 'Tee' };

function goalOk(board, goal, placed) {
  return goal.states.every((st) => {
    const r = simulate(board, placed, st.sw);
    return (st.lit || []).every((id) => lit(r.lamp[id])) && (st.bright || []).every((id) => bright(r.lamp[id])) && (st.dark || []).every((id) => !lit(r.lamp[id]));
  });
}

export function createView(ctx) {
  const P = ctx.puzzle; const board = P.board; const reduced = ctx.reduced;
  const el = h('div', { class: 'wireview' });
  const svg = S('svg', { class: 'wsvg', width: '100%', height: '100%' }); el.append(svg);
  let placed = []; let sw = {}; let selected = null; const trayRot = { S: 0, C: 0, T: 0 };
  for (const p of board.parts) if (p.t === 'switch') sw[p.id] = false;
  const undoStack = []; let solvedMade = null; let W = 0; let H = 0; let geo = null; let hintRing = null; let drag = null; let ghost = null;
  let compactFlag = false; let targets = null; // tidy solving layouts, found once
  const stay = (fn) => { undoStack.push({ placed: placed.map((t) => ({ ...t })), sw: { ...sw } }); if (undoStack.length > 60) undoStack.shift(); fn(); };
  const at = (c, r) => placed.find((t) => t.c === c && t.r === r);
  const partAt = (c, r) => board.parts.find((p) => p.c === c && p.r === r);
  const left = (type) => board.tray[type] - placed.filter((t) => t.type === type).length;

  function layout(w, hh, portrait, compact) {
    W = w; H = hh; const land = !portrait; const m = compact ? 12 : 14; const trayW = land ? (compact ? 94 : 132) : 0; compactFlag = Boolean(compact); const trayH = land ? 0 : w < 520 ? 104 : 118;
    const gw = w - trayW - m * 2; const gh = hh - trayH - m * 2; const cs = Math.max(compact ? 28 : 40, Math.min(128, Math.floor(Math.min(gw / board.w, gh / board.h))));
    const ox = m + (gw - cs * board.w) / 2; const oy = m + (gh - cs * board.h) / 2;
    const tray = land ? [w - trayW - 2, m, trayW, hh - m * 2] : [m, hh - trayH - 2, w - m * 2, trayH];
    geo = { cs, ox, oy, tray, land };
  }
  const cellXY = (c, r) => [geo.ox + (c + 0.5) * geo.cs, geo.oy + (r + 0.5) * geo.cs];

  function tileShape(type, rot, cs, powered, dead) { // returns an SVG group for a conduit tile drawn at origin (0,0), cell cs
    const g = S('g'); const half = cs / 2;
    const segs = opens(type, rot).map((s) => [DX[s] * half, DY[s] * half]);
    const tube = (w, col, extra = {}) => segs.map(([x, y]) => S('path', { d: `M0 0 L${x} ${y}`, stroke: col, 'stroke-width': w, 'stroke-linecap': 'butt', fill: 'none', ...extra }));
    g.append(...tube(cs * 0.3, INK), S('circle', { r: cs * 0.15, fill: INK }), ...tube(cs * 0.23, '#F4E9CE'), S('circle', { r: cs * 0.115, fill: '#F4E9CE' }), ...tube(cs * 0.1, '#16224F'), S('circle', { r: cs * 0.05, fill: '#16224F' }));
    return g;
  }

  function draw() {
    svg.replaceChildren(); const { cs, ox, oy } = geo; const info = analyse(board, placed, sw); const sim = simulate(board, placed, sw);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // enamel panel with a faint grid
    svg.append(S('rect', { x: ox - 10, y: oy - 10, width: cs * board.w + 20, height: cs * board.h + 20, rx: 22, fill: '#13214F', stroke: INK, 'stroke-width': 3 }), S('rect', { x: ox - 6, y: oy - 6, width: cs * board.w + 12, height: cs * board.h + 12, rx: 18, fill: 'none', stroke: '#2FD3E6', 'stroke-opacity': '.35', 'stroke-width': 2 }));
    for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) {
      const x = ox + c * cs; const y = oy + r * cs; const empty = !at(c, r) && !partAt(c, r);
      const cellEl = S('g', { 'data-rect': `cell:${c},${r}`, class: 'wcell', tabindex: 0, role: 'button', 'aria-label': empty ? `Empty square, column ${c + 1}, row ${r + 1}` : at(c, r) ? `${NAMES[at(c, r).type]} tile, column ${c + 1}, row ${r + 1}, press to turn` : `${partAt(c, r).t}, column ${c + 1}, row ${r + 1}` });
      cellEl.append(S('rect', { x, y, width: cs, height: cs, fill: 'transparent' }), S('rect', { x: x + 3, y: y + 3, width: cs - 6, height: cs - 6, rx: 8, fill: empty ? '#101C45' : '#0F1A3E', stroke: '#2B3C7A', 'stroke-opacity': empty ? '.6' : '.2', 'stroke-width': 1.5 }));
      if (empty && selected) cellEl.append(S('rect', { x: x + 6, y: y + 6, width: cs - 12, height: cs - 12, rx: 8, fill: 'none', stroke: '#8CF3FF', 'stroke-opacity': '.55', 'stroke-width': 2, 'stroke-dasharray': '6 8' }));
      svg.append(cellEl);
    }
    // conduits
    const heat = info.short;
    for (const t of placed) {
      const [cx, cy] = cellXY(t.c, t.r); const net = info.tiles.get(`${t.c},${t.r}`);
      const g = S('g', { transform: `translate(${cx} ${cy})`, 'pointer-events': 'none' }); g.append(tileShape(t.type, t.rot, cs));
      const powered = net === 'P' || (net === 'N' && Object.values(sim.lamp).some(lit));
      if (powered || heat) {
        for (const s of opens(t.type, t.rot)) {
          const flowOut = net === 'P' ? 1 : -1; const x = DX[s] * cs / 2; const y = DY[s] * cs / 2;
          g.append(S('path', { d: flowOut > 0 ? `M0 0 L${x} ${y}` : `M${x} ${y} L0 0`, class: `flow${reduced ? ' still' : ''}`, stroke: heat ? '#FF4D2E' : '#8CF3FF', 'stroke-width': cs * 0.1, 'stroke-linecap': 'round', fill: 'none', 'stroke-dasharray': `${cs * 0.1} ${cs * 0.14}` }));
        }
        g.append(S('circle', { r: cs * 0.06, fill: heat ? '#FFF0D0' : '#8CF3FF' }));
      }
      svg.append(g);
    }
    // parts
    for (const p of board.parts) {
      const [cx, cy] = cellXY(p.c, p.r); const g = S('g', { transform: `translate(${cx} ${cy})` });
      const horiz = p.t === 'battery' ? 'EW'.includes(p.plus) : p.axis === 'h';
      const stub = (n) => S('path', { d: horiz ? `M${-cs / 2} 0 H${cs / 2}` : `M0 ${-cs / 2} V${cs / 2}`, stroke: n, 'stroke-width': cs * 0.23, fill: 'none' });
      g.append(S('path', { d: horiz ? `M${-cs / 2} 0 H${cs / 2}` : `M0 ${-cs / 2} V${cs / 2}`, stroke: INK, 'stroke-width': cs * 0.3, fill: 'none' }), stub('#F4E9CE'), S('path', { d: horiz ? `M${-cs / 2} 0 H${cs / 2}` : `M0 ${-cs / 2} V${cs / 2}`, stroke: '#16224F', 'stroke-width': cs * 0.1, fill: 'none' }));
      if (p.t === 'lamp') {
        const cur = sim.lamp[p.id] || 0; const on = lit(cur); const br = bright(cur); const R = cs * 0.3;
        g.append(S('rect', { x: -R * 0.9, y: R * 0.55, width: R * 1.8, height: R * 0.8, rx: 5, fill: '#D9C9A3', stroke: INK, 'stroke-width': 3, transform: horiz ? `rotate(0)` : '' }));
        if (on) g.append(S('circle', { r: R * (br ? 2.5 : 1.35), fill: 'url(#wglow)', opacity: br ? 0.95 : 0.55 }));
        g.append(S('circle', { r: R, fill: on ? (br ? '#FFF1B0' : '#E8B33A') : '#EDE6D2', stroke: INK, 'stroke-width': 3 }), S('circle', { r: R * 0.55, fill: on ? '#FFC93C' : '#D9D2BC', opacity: on ? (br ? 1 : 0.65) : 1 }), S('path', { d: `M${-R * 0.4} ${-R * 0.55} Q${-R * 0.1} ${-R * 0.85} ${R * 0.35} ${-R * 0.65}`, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: on ? 0.9 : 0.35 }));
        g.append(S('path', { d: `M${-R * 0.35} ${R * 0.35} L${-R * 0.15} ${-R * 0.1} L0 ${R * 0.2} L${R * 0.15} ${-R * 0.1} L${R * 0.35} ${R * 0.35}`, fill: 'none', stroke: on ? '#FF8A3D' : '#7C86AE', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
      } else if (p.t === 'switch') {
        const closed = sw[p.id]; const W2 = cs * 0.62;
        g.append(S('rect', { x: -W2 / 2, y: -W2 / 2, width: W2, height: W2, rx: 10, fill: '#F4E9CE', stroke: INK, 'stroke-width': 3 }), S('rect', { x: -W2 / 2 + 5, y: -W2 / 2 + 5, width: W2 - 10, height: W2 - 10, rx: 7, fill: '#E4D3A8' }));
        const a = horiz ? (closed ? 0 : -38) : (closed ? 90 : 52);
        g.append(S('circle', { cx: horiz ? -W2 * 0.32 : 0, cy: horiz ? 0 : -W2 * 0.32, r: 5, fill: INK }), S('circle', { cx: horiz ? W2 * 0.32 : 0, cy: horiz ? 0 : W2 * 0.32, r: 5, fill: INK }),
          S('g', { transform: `translate(${horiz ? -W2 * 0.32 : 0} ${horiz ? 0 : -W2 * 0.32}) rotate(${horiz ? a : a - 90})`, class: 'lever' }, S('rect', { x: -2, y: -4, width: horiz ? W2 * 0.7 : W2 * 0.7, height: 8, rx: 4, fill: closed ? '#FF6A1F' : '#C9460A', stroke: INK, 'stroke-width': 2.4 })));
        g.prepend(S('rect', { x: -cs / 2, y: -cs / 2, width: cs, height: cs, fill: 'transparent' })); g.setAttribute('data-rect', `switch:${p.id}`); g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-label', `Switch, ${closed ? 'closed' : 'open'}`); g.classList.add('wsw');
      } else if (p.t === 'battery') {
        const plus = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }[p.plus]; const len = cs * 0.34;
        const bw = cs * 0.52; const bh = cs * 0.6;
        g.append(S('g', { transform: `rotate(${horiz ? (plus[0] > 0 ? 90 : -90) : (plus[1] < 0 ? 0 : 180)})` },
          S('rect', { x: -bw / 2, y: -bh / 2, width: bw, height: bh, rx: 9, fill: '#FF8A3D', stroke: INK, 'stroke-width': 3 }), S('rect', { x: -bw / 2 + 4, y: -bh / 2 + 4, width: 7, height: bh - 8, rx: 3.5, fill: '#fff', opacity: 0.7 }),
          S('rect', { x: -bw * 0.22, y: -bh / 2 - 9, width: bw * 0.44, height: 11, rx: 3, fill: '#2FD3E6', stroke: INK, 'stroke-width': 3 }), S('rect', { x: -bw * 0.3, y: bh / 2 - 2, width: bw * 0.6, height: 11, rx: 3, fill: '#FF6A1F', stroke: INK, 'stroke-width': 3 }),
          S('rect', { x: -bw / 2, y: bh * 0.05, width: bw, height: bh * 0.3, fill: '#13214F', opacity: 0.22 })));
        const pp = { x: plus[0] * (bh / 2 + len * 0.35), y: plus[1] * (bh / 2 + len * 0.35) }; const mm = { x: -pp.x, y: -pp.y };
        const sg = (x, y, t, col) => S('text', { x, y: y + cs * 0.07, 'text-anchor': 'middle', 'font-family': 'Orbitron, sans-serif', 'font-weight': 700, 'font-size': cs * 0.24, fill: col, stroke: INK, 'stroke-width': 3, 'paint-order': 'stroke' }, t);
        const off = cs * 0.34; g.append(sg(plus[0] ? plus[0] * off : -cs * 0.25 * 0, plus[1] ? plus[1] * off : 0, '+', '#8CF3FF'), sg(plus[0] ? -plus[0] * off : 0, plus[1] ? -plus[1] * off : 0, '\u2212', '#FFA35C'));
        g.setAttribute('aria-label', 'Battery'); void mm;
      }
      svg.append(g);
    }
    // open ends in the air
    if (!reduced || true) for (const e of info.ends) { if (!e.wire) continue; const [cx, cy] = cellXY(e.c, e.r); const x = cx + DX[e.side] * cs * 0.5; const y = cy + DY[e.side] * cs * 0.5; svg.append(S('circle', { cx: x, cy: y, r: cs * 0.11, fill: '#FFC93C', class: reduced ? '' : 'pulse', 'pointer-events': 'none', stroke: INK, 'stroke-width': 2 })); }
    if (hintRing) { const [cx, cy] = cellXY(hintRing.c, hintRing.r); svg.append(S('circle', { cx, cy, r: cs * 0.56, fill: 'none', stroke: hintRing.strong ? '#FF6A1F' : '#FFC93C', 'stroke-width': 5, class: reduced ? '' : 'ringpulse', 'pointer-events': 'none' })); }
    // glow gradient
    const defs = S('defs'); const gr = S('radialGradient', { id: 'wglow' }); gr.append(S('stop', { offset: 0, 'stop-color': '#FFE08A', 'stop-opacity': 0.95 }), S('stop', { offset: 0.5, 'stop-color': '#FFB347', 'stop-opacity': 0.4 }), S('stop', { offset: 1, 'stop-color': '#FF8A3D', 'stop-opacity': 0 })); defs.append(gr); svg.prepend(defs);
    drawTray();
    wireCells();
    ctx.hum(Object.values(sim.lamp).some(lit) || info.short, info.short);
  }

  // the tray: three bins with counts
  const trayEl = h('div', { class: 'wtray' }); el.append(trayEl);
  function drawTray() {
    trayEl.replaceChildren(); const [x, y, w, hh] = geo.tray; Object.assign(trayEl.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px`, flexDirection: geo.land ? 'column' : 'row' });
    for (const type of ['S', 'C', 'T']) {
      if (!board.tray[type]) continue;
      const n = left(type); const sz = compactFlag ? Math.max(60, Math.min(72, Math.floor((hh - 16 - 2 * 10 - 6) / 3))) : 92;
      const b = h('button', { type: 'button', class: `bin${selected === type ? ' sel' : ''}${n ? '' : ' empty'}`, 'data-rect': `tray:${type}`, 'aria-label': `${NAMES[type]} tile, ${n} left${selected === type ? ', selected, press again to turn' : ''}`, style: { width: `${sz}px`, height: `${sz}px` } });
      const g = S('svg', { viewBox: '-50 -50 100 100', width: sz - 18, height: sz - 18 }); g.append(S('g', { transform: 'scale(1)' }, tileShape(type, trayRot[type], 100)));
      b.append(g, h('span', { class: 'badge' }, String(n)));
      b.addEventListener('pointerdown', (e) => binDown(e, type));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapBin(type); } });
      trayEl.append(b);
    }
  }

  function note() {
    const info = analyse(board, placed, sw); if (info.short) return ctx.plate(NOTES.wireShort, 'note');
    const anyLit = Object.values(info.lamp).some(lit); const gap = info.ends.some((e) => e.wire && e.net === 'P');
    if (!anyLit && gap && placed.length >= 2) return ctx.plate(NOTES.wireGap, 'note');
    ctx.plate(null);
  }
  function afterChange(sound) {
    hintRing = null; ctx.sfx(sound); ctx.moveMade();
    const ok = goalOk(board, P.goal, placed);
    draw(); note(); save();
    if (ok && !solvedMade) finish();
  }
  const save = () => ctx.save(state());
  function finish() {
    const closed = Object.fromEntries(Object.keys(sw).map((k) => [k, true]));
    const lamps = board.parts.filter((p) => p.t === 'lamp'); const r = simulate(board, placed, closed);
    solvedMade = { placed: placed.map((t) => [t.c, t.r, t.type, t.rot]), sw: { ...sw }, dim: lamps.some((l) => !bright(r.lamp[l.id])) };
    ctx.sfx('lamp', solvedMade.dim ? 'dim' : 'bright');
    if (Object.keys(sw).length) { // the game proves the switch by flipping it both ways itself
      const keep = { ...sw }; const flip = (v) => { for (const k of Object.keys(sw)) sw[k] = v; draw(); };
      if (!reduced) { setTimeout(() => flip(false), 500); setTimeout(() => flip(true), 1100); setTimeout(() => { sw = keep; draw(); }, 1700); } else { for (const k of Object.keys(sw)) sw[k] = true; draw(); }
    }
    ctx.solved(solvedMade);
  }

  // ---- interaction
  const rotateTile = (c, r) => { const t = at(c, r); if (!t) return; stay(() => { t.rot = (t.rot + 1) % (t.type === 'S' ? 2 : 4); }); afterChange('place'); };
  function placeFrom(type, c, r, rot) { if (left(type) <= 0 || at(c, r) || partAt(c, r)) return false; stay(() => { placed.push({ c, r, type, rot: type === 'S' ? rot % 2 : rot }); }); afterChange('place'); return true; }
  function tapBin(type) {
    ctx.acted();
    if (left(type) <= 0 && selected !== type) { ctx.sfx('back'); return; }
    if (selected === type) { trayRot[type] = (trayRot[type] + 1) % (type === 'S' ? 2 : 4); ctx.sfx('lift'); } else { selected = type; ctx.sfx('lift'); }
    draw();
  }
  function wireCells() {
    for (const g of svg.querySelectorAll('.wcell')) {
      const [c, r] = g.dataset.rect.slice(5).split(',').map(Number);
      g.addEventListener('pointerdown', (e) => cellDown(e, c, r));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cellTap(c, r); } });
    }
    for (const g of svg.querySelectorAll('.wsw')) {
      const id = g.dataset.rect.slice(7);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); ctx.acted(); stay(() => { sw[id] = !sw[id]; }); afterChange('switch'); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stay(() => { sw[id] = !sw[id]; }); afterChange('switch'); } });
    }
  }
  function cellTap(c, r) {
    ctx.acted();
    if (at(c, r)) return rotateTile(c, r);
    if (!partAt(c, r) && selected) { if (!placeFrom(selected, c, r, trayRot[selected])) ctx.sfx('back'); }
    else if (!partAt(c, r)) ctx.sfx('back');
  }
  const local = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function startDrag(e, from) {
    if (drag) return; e.preventDefault(); const [x, y] = local(e); drag = { id: e.pointerId, sx: x, sy: y, moved: false, ...from };
    const move = (ev) => {
      if (ev.pointerId !== drag.id) return; const [px, py] = local(ev);
      if (!drag.moved && Math.hypot(px - drag.sx, py - drag.sy) > 10 && (drag.bin || at(drag.c, drag.r))) { drag.moved = true; ctx.acted(); lift(); }
      if (drag.moved && ghost) ghost.style.transform = `translate(${px - geo.cs / 2}px, ${py - geo.cs / 2 - 8}px)`;
    };
    const up = (ev) => {
      if (ev.pointerId !== drag.id) return; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      const d = drag; drag = null; ghost?.remove(); ghost = null; const [px, py] = local(ev);
      if (!d.moved) { if (d.bin) tapBin(d.bin); else cellTap(d.c, d.r); return; }
      drop(d, px, py);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function lift() {
    ctx.sfx('lift'); const type = drag.bin || at(drag.c, drag.r).type; const rot = drag.bin ? trayRot[type] : at(drag.c, drag.r).rot;
    ghost = h('div', { class: 'wghost' }); const g = S('svg', { viewBox: `${-geo.cs / 2} ${-geo.cs / 2} ${geo.cs} ${geo.cs}`, width: geo.cs, height: geo.cs }); g.append(tileShape(type, rot, geo.cs)); ghost.append(g);
    Object.assign(ghost.style, { width: `${geo.cs}px`, height: `${geo.cs}px` }); el.append(ghost); ghost.style.transform = `translate(${drag.sx - geo.cs / 2}px, ${drag.sy - geo.cs / 2 - 8}px)`;
    if (!drag.bin) { drag.held = at(drag.c, drag.c === undefined ? 0 : drag.r); }
  }
  function nearestFree(px, py, ignore) {
    let best = null; let bd = geo.cs * 0.7 + 12;
    for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) { if (partAt(c, r)) continue; const t = at(c, r); if (t && t !== ignore) continue; const [x, y] = cellXY(c, r); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [c, r]; } }
    return best;
  }
  function drop(d, px, py) {
    const [tx, ty, tw, th] = geo.tray; const inTray = px >= tx - 8 && px <= tx + tw + 8 && py >= ty - 8 && py <= ty + th + 8;
    if (d.bin) { const cell = nearestFree(px, py, null); if (cell && !inTray) { if (!placeFrom(d.bin, cell[0], cell[1], trayRot[d.bin])) ctx.sfx('back'); } return; }
    const t = at(d.c, d.r); if (!t) return;
    if (inTray) { stay(() => { placed = placed.filter((q) => q !== t); }); afterChange('back'); return; }
    const cell = nearestFree(px, py, t);
    if (cell && (cell[0] !== t.c || cell[1] !== t.r)) { stay(() => { t.c = cell[0]; t.r = cell[1]; }); afterChange('place'); }
  }
  const cellDown = (e, c, r) => { if (e.button > 0) return; if (at(c, r)) startDrag(e, { c, r }); else { ctx.acted(); startDrag(e, { c, r }); } };
  const binDown = (e, type) => { if (e.button > 0) return; startDrag(e, { bin: type }); };

  // ---- the contract
  function state() { return { placed: placed.map((t) => [t.c, t.r, t.type, t.rot]), sw: { ...sw } }; }
  function restore(st) { if (!st) return; placed = (st.placed || []).map(([c, r, type, rot]) => ({ c, r, type, rot })); sw = { ...sw, ...(st.sw || {}) }; draw(); note(); }
  function layouts() { if (!targets) targets = enumerate(board, (pl) => goalOk(board, P.goal, pl)); return targets; }
  const sameRot = (a, b, type) => (type === 'S' ? a % 2 === b % 2 : a === b);
  function nextStep() {
    if (solvedMade) return null; const all = layouts(); if (!all.length) return null;
    const key = (pl) => new Map(pl.map((t) => [`${t.c},${t.r}`, t]));
    const cur = key(placed); let best = null; let bd = 1e9;
    for (const T of all) { const tm = key(T); let d = 0; for (const [k, t] of tm) { const q = cur.get(k); if (!q || q.type !== t.type) d += 2; else if (!sameRot(q.rot, t.rot, t.type)) d += 1; } for (const k of cur.keys()) if (!tm.has(k)) d += 1; if (d < bd) { bd = d; best = tm; } }
    const wrong = placed.find((q) => { const t = best.get(`${q.c},${q.r}`); return !t || t.type !== q.type; });
    const cells = []; for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) cells.push([c, r]);
    for (const [c, r] of cells) { const t = best.get(`${c},${r}`); const q = at(c, r);
      if (t && !q) { if (left(t.type) > 0) return { kind: 'place', c, r, type: t.type, rot: t.rot }; if (wrong) return { kind: 'remove', c: wrong.c, r: wrong.r }; continue; }
      if (t && q && q.type === t.type && !sameRot(q.rot, t.rot, t.type)) return { kind: 'turn', c, r };
      if (t && q && q.type !== t.type) return { kind: 'remove', c, r };
      if (!t && q) return { kind: 'remove', c, r };
    }
    return null;
  }
  function hint(rung) {
    const st = nextStep(); if (!st) return null;
    hintRing = { c: st.c, r: st.r, strong: rung >= 2 }; if (rung === 3) { hintRing = null; doStep(st); return null; }
    draw(); const [x, y] = cellXY(st.c, st.r); const b = el.getBoundingClientRect(); return { x: b.left + x, y: b.top + y, text: st.kind === 'place' ? `Place a ${NAMES[st.type].toLowerCase()} tile here.` : st.kind === 'turn' ? 'Turn this tile.' : 'Take this tile back.' };
  }
  /** A ghost tile slides from the tray to the cell the next step wants: it shows what to do without a word. */
  function demo() {
    const st = nextStep(); if (!st || st.kind !== 'place' || ghost || drag) return;
    const from = el.querySelector(`[data-rect="tray:${st.type}"]`)?.getBoundingClientRect(); if (!from) return; const b = el.getBoundingClientRect(); const [tx, ty] = cellXY(st.c, st.r);
    const gh = h('div', { class: 'wghost demo' }); const g = S('svg', { viewBox: `${-geo.cs / 2} ${-geo.cs / 2} ${geo.cs} ${geo.cs}`, width: geo.cs, height: geo.cs }); g.append(tileShape(st.type, st.rot, geo.cs)); gh.append(g);
    Object.assign(gh.style, { width: `${geo.cs}px`, height: `${geo.cs}px`, opacity: '0.7', transition: 'transform 1s cubic-bezier(.4,0,.2,1), opacity .4s', transform: `translate(${from.left - b.left + from.width / 2 - geo.cs / 2}px, ${from.top - b.top + from.height / 2 - geo.cs / 2}px)` }); el.append(gh);
    requestAnimationFrame(() => requestAnimationFrame(() => { gh.style.transform = `translate(${tx - geo.cs / 2}px, ${ty - geo.cs / 2}px)`; }));
    setTimeout(() => { gh.style.opacity = '0'; }, 1500); setTimeout(() => gh.remove(), 2000);
  }
  function doStep(st) {
    ctx.acted();
    if (st.kind === 'place') placeFrom(st.type, st.c, st.r, st.rot);
    else if (st.kind === 'turn') rotateTile(st.c, st.r);
    else { const t = at(st.c, st.r); if (t) { stay(() => { placed = placed.filter((q) => q !== t); }); afterChange('back'); } }
  }
  /** The stored solution as steps from the current state: elements to touch, resolved by the test hook. */
  function testPlan() {
    const steps = []; const sol = P.solution; const cur = new Map(placed.map((t) => [`${t.c},${t.r}`, t]));
    const want = new Map(sol.map((t) => [`${t.c},${t.r}`, t]));
    for (const q of placed) { const t = want.get(`${q.c},${q.r}`); if (!t || t.type !== q.type) steps.push({ type: 'drag', from: `cell:${q.c},${q.r}`, to: `tray:${q.type}`, note: 'take back' }); }
    for (const t of sol) {
      const q = cur.get(`${t.c},${t.r}`); const same = q && q.type === t.type;
      if (!same) { steps.push({ type: 'drag', from: `tray:${t.type}`, to: `cell:${t.c},${t.r}`, note: `place ${t.type}` }); for (let i = 0; i < t.rot % (t.type === 'S' ? 2 : 4); i++) steps.push({ type: 'tap', from: `cell:${t.c},${t.r}`, note: 'turn' }); }
      else { const turns = ((t.rot - q.rot) % (t.type === 'S' ? 2 : 4) + 4) % (t.type === 'S' ? 2 : 4); for (let i = 0; i < turns; i++) steps.push({ type: 'tap', from: `cell:${t.c},${t.r}`, note: 'turn' }); }
    }
    if (Object.keys(sw).length && !steps.length) { /* switches need no action to be solved */ }
    return steps;
  }
  function undo() { const s = undoStack.pop(); if (!s) return; placed = s.placed; sw = s.sw; hintRing = null; ctx.sfx('back'); ctx.moveMade(); draw(); note(); save(); }
  function restart() { if (!placed.length && !Object.values(sw).some(Boolean)) return; stay(() => { placed = []; for (const k of Object.keys(sw)) sw[k] = false; }); hintRing = null; selected = null; draw(); note(); save(); }
  const counted = () => placed.length;
  return { el, resize(r) { layout(r.w, r.h, r.portrait, r.compact); draw(); }, restore, state, undo, restart, nextStep, hint, demo, testPlan, counted, destroy() { ghost?.remove(); }, needH: (portrait) => (portrait ? board.h * 64 + 118 + 40 : board.h * 64 + 40) };
}
