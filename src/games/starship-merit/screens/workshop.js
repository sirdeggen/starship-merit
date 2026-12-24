// S24: the Sky workshop, free play from the first minute. Build a star family: a star, five orbit lanes, up to eight worlds, a name, a shelf.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { spaceBackdrop } from '../art/space.js';
import { planetUrl, planetFrame } from '../art/planets.js';
import { FREEPLAY, WORLDS } from '../story.js';
import { textOf } from '../lines.js';
import { isCompact, CKW, CKH } from '../layout.js';

const KINDS = ['rocky', 'ocean', 'desert', 'ice', 'gas', 'ringed', 'moon'];
const PLANET = { rocky: 'rocky', ocean: 'ocean', desert: 'desert', ice: 'ice', gas: 'gas', ringed: 'ringed', moon: 'moon' };
const STARS = [{ name: 'Yellow star', c: ['#FFFBE0', '#FFC93C', '#FF8A3D'], r: 1 }, { name: 'Orange star', c: ['#FFE2C0', '#FF8A3D', '#C9460A'], r: 1.15 }, { name: 'Red dwarf', c: ['#FFC0B0', '#E0382B', '#7A1A14'], r: 0.7 }, { name: 'Blue-white star', c: ['#FFFFFF', '#BFE6FF', '#5A8CFF'], r: 1.25 }];
const LANES = [0.18, 0.3, 0.44, 0.6, 0.78]; const PERIOD = (i) => 8 * (LANES[i] / LANES[0]) ** 1.5;
const ADJ = ['Silver', 'Amber', 'Quiet', 'Bright', 'Little', 'Golden', 'Blue', 'Dancing']; const NOUN = ['Garden', 'Harbour', 'Lantern', 'Meadow', 'Orchard', 'Pond', 'Lighthouse', 'Kite'];
const SIZE = [0.7, 1, 1.4];
/** A new world starts at the size its kind really has, in order: gas giants and ringed worlds large, rocky and ice worlds small, desert and ocean worlds middling. */
const DEFAULT_SIZE = { gas: 2, ringed: 2, rocky: 0, ice: 0, desert: 1, ocean: 1, moon: 0 };
const images = new Map();
const sprite = (kind, d) => { const k = `${kind}${d}`; if (!images.has(k)) { const i = new Image(); i.src = planetUrl(PLANET[kind], d, { sun: [-0.5, 0.5, 0.7], tilt: kind === 'ringed' ? 16 : 10, roll: -8 }); images.set(k, i); } return images.get(k); };

export function workshopScreen(env) {
  const el = h('div', { class: 'screen workshop' }); let sketch = JSON.parse(JSON.stringify(env.S.free.sketch)); let sel = -1; let t0 = performance.now(); let raf = 0; let dead = false; let G = null; let cv = null; let editing = -1; let drag = null; let overlay = null;
  const save = () => env.update((s) => { s.free.sketch = JSON.parse(JSON.stringify(sketch)); }, { now: false });
  function build() {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); overlay = null; const land = w > hh; const compact = isCompact(w, hh);
    const bg = h('div', { class: 'layer' }); el.append(bg); spaceBackdrop(bg, { seed: 41, w, h: hh, sky: ['#05081C', '#0B1233'], dpr: env.dpr, drift: !env.reduced, density: 0.6, neb: [{ x: w * 0.7, y: hh * 0.3, size: Math.max(w, hh) * 0.7, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.45 }] });
    const POCK = compact ? 64 : 76; const twoRows = !land && w - 16 - inset.left - inset.right < 7 * POCK + 6 * 8 + 22; const trayW = compact ? 2 * POCK + 8 + 22 : land ? 112 : 0; const trayH = land ? 0 : twoRows ? 2 * POCK + 8 + 22 : 104; const bx = compact ? 104 + 72 + 8 + inset.left : 8 + inset.left; const by = compact ? 9 + inset.top : 112 + inset.top; const bw = compact ? w - 22 - CKW - 8 - trayW - 8 - bx - inset.right : w - 16 - inset.left - inset.right - trayW; const bh = hh - by - (compact ? 9 : 8) - inset.bottom - trayH - (land ? 0 : 0);
    const hb0 = Math.min(bw, bh) / 2 - 12; const hbFit = (bw / 2 - (compact ? 36 : 48)) / 0.95; // on a narrow window the outer lane and its world stay inside it
    G = { cx: bx + bw / 2, cy: by + bh / 2, hb: compact || w < 700 ? Math.min(hb0, hbFit) : hb0, w, h: hh };
    cv = h('canvas', { width: Math.round(w * env.dpr), height: Math.round(hh * env.dpr), style: { position: 'absolute', left: 0, top: 0, width: `${w}px`, height: `${hh}px`, touchAction: 'none' }, 'data-rect': 'sky', 'aria-label': 'The sky. Drop a world on a lane.', role: 'img' }); el.append(cv);
    cv.addEventListener('pointerdown', skyDown);
    // star picker
    STARS.forEach((s, i) => { const k = key({ name: `star:${i}`, size: 72, label: ['YELLOW', 'ORANGE', 'RED', 'BLUE'][i], icon: 'facts', aria: s.name, cls: sketch.star === i ? 'on' : '', onPress: () => { sketch.star = i; env.sounds.play('place'); save(); build(); } }); if (compact) { k.style.left = `${104 + inset.left}px`; k.style.top = `${by + i * (CKH + 7)}px`; } else { k.style.left = `${30 + inset.left + i * (w < 520 ? 88 : 98)}px`; k.style.top = `${by + 2}px`; } k.querySelector('.lens').style.background = `radial-gradient(circle at 50% 38%, ${s.c[0]}, ${s.c[1]} 55%, ${s.c[2]})`; if (sketch.star === i) k.style.outline = '4px solid var(--orange)'; el.append(k); });
    // the tray
    const tray = h('div', { class: `wstray${compact || twoRows ? ' wrap' : ''}`, style: compact ? { left: px(w - 22 - CKW - 8 - trayW - inset.right), top: px(by), width: px(trayW), height: px(hh - by - 9 - inset.bottom), flexDirection: 'row' } : land ? { left: px(w - trayW - 8 - inset.right), top: px(by), width: px(trayW), height: px(hh - by - 8 - inset.bottom), flexDirection: 'column' } : { left: px(8 + inset.left), top: px(hh - trayH - 8 - inset.bottom), width: px(w - 16 - inset.left - inset.right), height: px(trayH), flexDirection: 'row' } });
    tray.style.setProperty('--pock', `${POCK}px`);
    const pd = (kd) => (planetFrame(PLANET[kd]) > 1 ? 30 : 52);
    KINDS.forEach((kd) => { const b = h('button', { type: 'button', class: 'wpocket', 'data-rect': `world:${kd}`, 'aria-label': `${kd} world. Drag it into the sky.`, html: `<img alt="" src="${planetUrl(PLANET[kd], pd(kd), { sun: [-0.5, 0.5, 0.7], tilt: 10, roll: -8 })}" width="${pd(kd) * planetFrame(PLANET[kd]) * 0.8}" height="${pd(kd) * planetFrame(PLANET[kd]) * 0.8}">` }); b.addEventListener('pointerdown', (e) => trayDown(e, kd)); tray.append(b); });
    el.append(tray);
    const shelf = key({ name: 'shelf', label: 'NEW', icon: 'shelf', size: 72, aria: 'The shelf of saved systems', onPress: () => openShelf(false) }); shelf.querySelector('.hang').textContent = 'SHELF'; const narrow = w < 700; const ky = narrow ? hh - trayH - 8 - inset.bottom - 104 : 10; const kx = (i) => (narrow ? 26 + inset.left + (2 - i) * 112 : w - 10 - inset.right - 72 - 128 * (i + 2)); shelf.style.left = `${kx(0)}px`; shelf.style.top = `${ky}px`;
    const name = key({ name: 'name', label: 'NAME', icon: 'name', size: 72, aria: 'Name the system', onPress: openName }); name.style.left = `${kx(1)}px`; name.style.top = `${ky}px`; const back = key({ name: 'workshopBack', label: 'BACK', icon: 'back', size: 72, aria: 'Leave the sky workshop', onPress: () => { env.flush(); const p = env.prev && env.prev.name !== 'workshop' ? env.prev : { name: 'title', props: {} }; env.go(p.name, p.props); } }); back.style.left = `${kx(2)}px`; back.style.top = `${ky}px`;
    if (compact) [shelf, name, back].forEach((k, i) => { k.style.left = `${w - 22 - CKW - inset.right}px`; k.style.top = `${by + i * (CKH + 7)}px`; });
    el.append(shelf, name, back);
    el.append(bezel(), ...hud(env, { hear: false }));
    renderPanel(); env.plate = textOf(FREEPLAY[0]);
  }
  function renderPanel() {
    el.querySelector('.wpanel')?.remove(); if (sel < 0 || !sketch.worlds[sel]) return; const wd = sketch.worlds[sel]; const { w } = env.size();
    const cmp = isCompact(w, env.size().h); const geo0 = cmp ? { left: px(104 + 72 + 8), bottom: '9px', width: px(Math.max(250, w - 22 - CKW - 8 - 158 - 8 - 8 - 184)) } : { left: px(Math.max(120, w * 0.5 - 220)), top: '212px' }; const p = h('div', { class: `wpanel${cmp ? ' cp' : ''}`, style: geo0 }, h('p', {}, textOf(WORLDS.find((x) => x.id === wd.kind))));
    const row = h('div', { class: 'wkeys' }); ['SMALL', 'MEDIUM', 'LARGE'].forEach((l, i) => row.append(key({ name: `size:${i}`, label: l, icon: ['small', 'medium', 'large'][i], size: 64, aria: `${l[0] + l.slice(1).toLowerCase()} world`, onPress: () => { wd.size = i; env.sounds.play('place'); save(); renderPanel(); } }))); row.append(key({ name: 'bin', label: 'BIN', icon: 'bin', size: 64, aria: 'Take this world away', onPress: () => { sketch.worlds.splice(sel, 1); for (const o of sketch.worlds) { if (o.parent === sel) o.parent = -1; else if (o.parent > sel) o.parent--; } sel = -1; env.sounds.play('back'); save(); renderPanel(); } }));
    for (const k of row.children) k.style.position = 'relative'; p.append(row); el.append(p); env.say(WORLDS.find((x) => x.id === wd.kind));
  }
  // ---- sky drawing
  const pos = (wd, t) => {
    const par = wd.parent >= 0 ? sketch.worlds[wd.parent] : null;
    if (par && par !== wd && !(par.parent >= 0)) { const [qx, qy] = pos(par, t); const r = 46 * SIZE[par.size] * 0.8 + 14; const a = (wd.phase + (env.reduced ? 0 : t / 2.6)) * Math.PI * 2; return [qx + Math.cos(a) * r, qy + Math.sin(a) * r * 0.9, r]; }
    return pos0(wd, t);
  };
  const pos0 = (wd, t) => { const r = LANES[wd.lane] * G.hb / 0.78 * 0.95; const a = (wd.phase + (env.reduced ? 0 : t / PERIOD(wd.lane))) * Math.PI * 2; return [G.cx + Math.cos(a) * r, G.cy + Math.sin(a) * r * 0.9, r]; };
  function frame() {
    if (dead) return; const g = cv.getContext('2d'); const dpr = env.dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, G.w, G.h); const t = (performance.now() - t0) / 1000; const star = STARS[sketch.star];
    for (let i = 0; i < 5; i++) { const r = LANES[i] * G.hb / 0.78 * 0.95; g.strokeStyle = 'rgba(244,233,206,.2)'; g.setLineDash([4, 12]); g.lineWidth = 2.4; g.beginPath(); g.ellipse(G.cx, G.cy, r, r * 0.9, 0, 0, 7); g.stroke(); }
    if (sketch.worlds.length < 3) for (const [ln, ph] of [[1, 0.1], [2, 0.6], [3, 0.35]]) { // ghost slots: a quiet reason to drop a world
      const r = LANES[ln] * G.hb / 0.78 * 0.95; const a = ph * Math.PI * 2; const x = G.cx + Math.cos(a) * r; const y = G.cy + Math.sin(a) * r * 0.9; const pulse = env.reduced ? 0.4 : 0.35 + 0.15 * Math.sin(t * 2 + ln);
      g.strokeStyle = `rgba(140,243,255,${pulse})`; g.lineWidth = 3; g.setLineDash([5, 7]); g.beginPath(); g.arc(x, y, 28, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x, y - 9); g.lineTo(x, y + 9); g.stroke();
    }
    { const cyc = env.reduced ? 0.15 : (t % 45) / 45; if (cyc < 0.3) { const f = cyc / 0.3; const x = G.w * (1.0 - 0.9 * f); const y = G.h * (0.1 + 0.3 * f); const tl = g.createLinearGradient(x, y, x + 150, y - 54); tl.addColorStop(0, 'rgba(200,245,255,.85)'); tl.addColorStop(1, 'rgba(200,245,255,0)'); g.strokeStyle = tl; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 150, y - 54); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#F4FFFF'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
    g.setLineDash([]); const sr = 34 * star.r; const gl = g.createRadialGradient(G.cx, G.cy, 4, G.cx, G.cy, sr * 3.2); gl.addColorStop(0, `${star.c[1]}aa`); gl.addColorStop(1, `${star.c[1]}00`); g.fillStyle = gl; g.beginPath(); g.arc(G.cx, G.cy, sr * 3.2, 0, 7); g.fill();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + t * 0.05; const long = i % 2 === 0; g.beginPath(); g.moveTo(G.cx + Math.cos(a - 0.12) * sr * 0.9, G.cy + Math.sin(a - 0.12) * sr * 0.9); g.lineTo(G.cx + Math.cos(a) * sr * (long ? 1.7 : 1.35), G.cy + Math.sin(a) * sr * (long ? 1.7 : 1.35)); g.lineTo(G.cx + Math.cos(a + 0.12) * sr * 0.9, G.cy + Math.sin(a + 0.12) * sr * 0.9); g.closePath(); g.fillStyle = star.c[1]; g.globalAlpha = long ? 0.8 : 0.55; g.fill(); g.globalAlpha = 1; }
    const sg = g.createRadialGradient(G.cx - sr * 0.3, G.cy - sr * 0.3, 2, G.cx, G.cy, sr); sg.addColorStop(0, star.c[0]); sg.addColorStop(0.6, star.c[1]); sg.addColorStop(1, star.c[2]); g.fillStyle = sg; g.beginPath(); g.arc(G.cx, G.cy, sr, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#0A1030'; g.stroke();
    sketch.worlds.forEach((wd, i) => { if (drag && drag.index === i) return; const [x, y] = pos(wd, t); const d = 62 * SIZE[wd.size]; const f = planetFrame(PLANET[wd.kind]); const im = sprite(wd.kind, 62); if (im.complete && im.naturalWidth) g.drawImage(im, x - (d * f) / 2, y - (d * f) / 2, d * f, d * f); if (i === sel) { g.strokeStyle = '#FFC93C'; g.lineWidth = 4; g.setLineDash([8, 8]); g.beginPath(); g.arc(x, y, d * 0.8, 0, 7); g.stroke(); g.setLineDash([]); } });
    if (drag?.live) { const im = sprite(drag.kind, 62); const f = planetFrame(PLANET[drag.kind]); if (im.complete) g.drawImage(im, drag.x - 31 * f * 1.2, drag.y - 31 * f * 1.2, 62 * f * 1.2, 62 * f * 1.2); }
    raf = requestAnimationFrame(frame);
  }
  const laneAt = (x, y) => { const r = Math.hypot(x - G.cx, (y - G.cy) / 0.9); let best = 0; let bd = 1e9; LANES.forEach((l, i) => { const d = Math.abs(r - (l * G.hb) / 0.78 * 0.95); if (d < bd) { bd = d; best = i; } }); return best; };
  const phaseAt = (x, y, lane, t) => ((Math.atan2((y - G.cy) / 0.9, x - G.cx) / (Math.PI * 2)) - (env.reduced ? 0 : t / PERIOD(lane)) + 4) % 1;
  function skyDown(e) {
    const b = el.getBoundingClientRect(); const x = e.clientX - b.left; const y = e.clientY - b.top; const t = (performance.now() - t0) / 1000;
    let hit = -1; sketch.worlds.forEach((wd, i) => { const [wx, wy] = pos(wd, t); if (Math.hypot(wx - x, wy - y) < 62 * SIZE[wd.size] * 0.7 + 14) hit = i; });
    if (hit < 0) { sel = -1; renderPanel(); return; } e.preventDefault(); const wd = sketch.worlds[hit]; drag = { index: hit, kind: wd.kind, x, y, sx: x, sy: y, live: false, id: e.pointerId };
    const mv = (ev) => { drag.x = ev.clientX - b.left; drag.y = ev.clientY - b.top; if (!drag.live && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 10) drag.live = true; };
    const up = (ev) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const d = drag; drag = null; if (!d.live) { sel = sel === d.index ? -1 : d.index; env.sounds.play('lift'); renderPanel(); return; } const ux = ev.clientX - b.left; const uy = ev.clientY - b.top; const lane = laneAt(ux, uy); wd.lane = lane; wd.parent = -1; wd.phase = phaseAt(ux, uy, lane, (performance.now() - t0) / 1000); env.sounds.play('world', lane); save(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function trayDown(e, kind) {
    e.preventDefault(); const b = el.getBoundingClientRect(); drag = { index: -1, kind, x: e.clientX - b.left, y: e.clientY - b.top, sx: e.clientX - b.left, sy: e.clientY - b.top, live: false };
    const mv = (ev) => { drag.x = ev.clientX - b.left; drag.y = ev.clientY - b.top; if (!drag.live && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 10) drag.live = true; };
    const up = (ev) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const d = drag; drag = null; const ux = ev.clientX - b.left; const uy = ev.clientY - b.top; const inSky = Math.hypot(ux - G.cx, uy - G.cy) < G.hb * 1.15;
      if (!d.live || !inSky) { if (!d.live && sketch.worlds.length < 8) { /* a tap puts the world on the next free lane */ const lane = sketch.worlds.length % 5; { const host = kind === 'moon' ? sketch.worlds.findIndex((o) => o.kind !== 'moon' && !(o.parent >= 0)) : -1; sketch.worlds.push(host >= 0 ? { kind, lane: sketch.worlds[host].lane, phase: (sketch.worlds.length * 0.37) % 1, size: 0, parent: host } : { kind, lane, phase: (sketch.worlds.length * 0.37) % 1, size: DEFAULT_SIZE[kind] ?? 1, parent: -1 }); } env.sounds.play('world', lane); save(); } else if (d.live) env.sounds.play('back'); return; }
      if (sketch.worlds.length >= 8) { ringTray(); return; } const lane = laneAt(ux, uy); const tNow = (performance.now() - t0) / 1000; let parent = -1;
      if (kind === 'moon') { let bd = 74; sketch.worlds.forEach((o, i) => { if (o.kind === 'moon' || o.parent >= 0) return; const [qx, qy] = pos(o, tNow); const dd = Math.hypot(qx - ux, qy - uy); if (dd < bd) { bd = dd; parent = i; } }); }
      if (parent >= 0) { const [qx, qy] = pos(sketch.worlds[parent], tNow); const a0 = Math.atan2((uy - qy) / 0.9, ux - qx) / (Math.PI * 2) - (env.reduced ? 0 : tNow / 2.6); sketch.worlds.push({ kind, lane: sketch.worlds[parent].lane, phase: ((a0 % 1) + 1) % 1, size: 0, parent }); } else
      sketch.worlds.push({ kind, lane, phase: phaseAt(ux, uy, lane, tNow), size: DEFAULT_SIZE[kind] ?? 1, parent: -1 }); env.sounds.play('world', lane); save(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function ringTray() { const t = el.querySelector('.wstray'); t?.classList.add('ringed'); setTimeout(() => t?.classList.remove('ringed'), 1200); }
  function modal(content) { const veil = h('div', { class: 'veil' }, content); overlay = veil; env.mode = 'workshop-card'; el.append(veil); return veil; }
  const closeModal = () => { overlay?.remove(); overlay = null; env.mode = null; };
  function openName() {
    let adj = null; const card = h('div', { class: 'namecard', role: 'dialog', 'aria-label': 'Name the system' }); const veil = modal(card);
    const draw = () => { card.replaceChildren(h('h2', {}, adj != null ? `${ADJ[adj]} ...` : 'Pick two words'), h('div', { class: 'ncols' }, h('div', { class: 'ncol' }, ...ADJ.map((a, i) => { const b = h('button', { type: 'button', class: `nword${adj === i ? ' on' : ''}`, 'data-rect': `adj:${i}`, 'aria-label': a }, a); b.addEventListener('pointerdown', (e) => { e.preventDefault(); adj = i; env.sounds.play('lift'); draw(); }); return b; })), h('div', { class: 'ncol' }, ...NOUN.map((n, i) => { const b = h('button', { type: 'button', class: 'nword', 'data-rect': `noun:${i}`, 'aria-label': n }, n); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (adj == null) { return; } finishName([adj, i]); }); return b; }))), key({ name: 'nameBack', label: 'BACK', icon: 'back', size: 64, aria: 'Close', onPress: closeModal })); const bk = card.lastChild; bk.style.position = 'relative'; bk.style.margin = '10px auto 22px'; };
    draw(); void veil;
  }
  function finishName(nm) {
    const entry = { name: nm, star: sketch.star, worlds: JSON.parse(JSON.stringify(sketch.worlds)) }; const shelf = env.S.free.shelf; const said = `${ADJ[nm[0]]} ${NOUN[nm[1]]}`;
    const put = (i) => env.update((s) => { if (i < 0) s.free.shelf.push(entry); else s.free.shelf[i] = entry; });
    closeModal(); env.say({ who: 'narrator', text: said }); env.sounds.play('rest');
    if (editing >= 0 && shelf[editing]) { put(editing); return; }
    if (shelf.length < 8) { put(-1); editing = shelf.length - 1; return; }
    openShelf(true, put);
  }
  function openShelf(replace, put) {
    const card = h('div', { class: 'shelfcard', role: 'dialog', 'aria-label': 'The shelf' }, h('h2', {}, replace ? 'The shelf is full. Which one goes?' : 'The shelf'));
    const grid = h('div', { class: 'sgrid' }); env.S.free.shelf.forEach((s, i) => { const b = h('button', { type: 'button', class: 'sslot', 'data-rect': `slot:${i}`, 'aria-label': `${ADJ[s.name[0]]} ${NOUN[s.name[1]]}`, html: `${miniSystem(s)}<span>${ADJ[s.name[0]]} ${NOUN[s.name[1]]}</span>` }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (replace) { put(i); editing = i; closeModal(); return; } sketch = { star: s.star, worlds: JSON.parse(JSON.stringify(s.worlds)) }; editing = i; sel = -1; save(); closeModal(); build(); }); grid.append(b); });
    card.append(grid); const row = h('div', { class: 'nrow' });
    if (!replace) { const nw = wideKey({ name: 'newSystem', label: 'NEW', icon: 'plus', w: 200, h: isCompact(env.size().w, env.size().h) ? CKH : 72, aria: 'A new empty sky', onPress: () => { sketch = { star: 0, worlds: [] }; editing = -1; sel = -1; save(); closeModal(); build(); } }); nw.style.position = 'relative'; row.append(nw); }
    const bk = wideKey({ name: 'shelfBack', label: 'SHIP', icon: 'back', w: 200, h: isCompact(env.size().w, env.size().h) ? CKH : 72, aria: 'Close the shelf', onPress: closeModal }); bk.querySelector('.word').textContent = 'BACK'; bk.style.position = 'relative'; row.append(bk); card.append(row); modal(card);
  }
  const miniSystem = (s) => `<svg viewBox="-50 -50 100 100" width="96" height="96" aria-hidden="true"><circle r="48" fill="#0B1233" stroke="#0A1030" stroke-width="3"/><circle r="9" fill="${STARS[s.star].c[1]}"/>${s.worlds.map((wd) => { const r = 14 + wd.lane * 8; const a = wd.phase * 6.283; return `<circle r="${r}" fill="none" stroke="#F4E9CE" stroke-opacity=".25" stroke-dasharray="2 4"/><circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="${2.5 + wd.size}" fill="#8CF3FF"/>`; }).join('')}</svg>`;
  build(); env.say(FREEPLAY[0]); raf = requestAnimationFrame(frame); env.moves = 0;
  const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }; document.addEventListener('visibilitychange', onVis);
  return { el, resize: build, destroy() { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); env.mode = null; env.flush(); } };
}
