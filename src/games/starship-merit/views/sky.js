// Earth, the Moon and the Sun from above the North Pole: three puzzles share this diagram (earth, phases, window).
import { h, key, px } from '../ui.js';
import { drawPlanet } from '../art/planets.js';
import { illum, litSide, skyPicture, clockHour, dist, wrap } from '../rules/sky.js';
import { storyOf } from '../data.js';
import { icon } from '../icons.js';
import { moonNarrow } from '../boards.js';
import { moonSvg, skyWindowSvg } from '../art/moon.js';

const INK = '#0A1030';
const norm = (a) => ((Math.round(a) % 360) + 360) % 360;
const ang = (cx, cy, x, y) => norm((Math.atan2(-(y - cy), x - cx) * 180) / Math.PI);

export function createView(ctx) {
  const P = ctx.puzzle; const fam = P.family; const story = storyOf(ctx.id); const el = h('div', { class: 'skyview' });
  let phi = P.start.phi ?? 0; let mu = P.start.mu ?? 135; let round = 0; let W = 0; let H = 0; let G = null; let solvedFlag = false; let hintOn = null; let compact = false; const undo = [];
  const cv = h('canvas', { class: 'skycv', 'aria-hidden': 'true' }); const ov = h('div', { class: 'skyov' }); el.append(cv, ov);
  const targets = P.targets; const tol = P.tol ?? P.tolPhi;
  const turnKeys = fam !== 'phases' ? [
    key({ name: 'turnLater', label: 'TURN', icon: 'turnL', size: 72, aria: 'Turn Earth later', repeat: true, onPress: () => step(15) }),
    key({ name: 'turnEarlier', label: 'TURN', icon: 'turnR', size: 72, aria: 'Turn Earth earlier', repeat: true, onPress: () => step(-15) }),
  ] : [];
  turnKeys.forEach((k) => { k.style.position = 'absolute'; k.style.zIndex = 5; el.append(k); });
  const labelInside = () => turnKeys.forEach((k) => k.classList.toggle('inl', narrowSky(W)));

  function geo(w, hh) {
    if (compact) return geoCompact(w, hh);
    if (narrowSky(w)) return geoNarrow(w, hh);
    const land = w > hh; const R = fam === 'earth' ? (land ? Math.min(hh * 0.36, w * 0.24) : Math.min(w * 0.3, hh * 0.27)) : (land ? Math.min(hh * 0.1, 56) : 50);
    const ringR = fam === 'earth' ? 0 : (land ? Math.min(hh * 0.4, w * 0.19) : Math.min(w * 0.3, hh * 0.19));
    const cx = fam === 'earth' ? (land ? w * 0.4 : w * 0.5) : (land ? w * (fam === 'window' ? 0.26 : 0.27) : w * 0.5);
    const cy = fam === 'earth' ? (land ? hh * 0.48 : hh * 0.36) : (land ? hh * 0.5 : (fam === 'window' ? hh * 0.2 : hh * 0.25));
    G = { land, R, ringR, cx, cy, sx: fam === 'earth' ? w - 64 : cx + ringR + 76, sy: cy, ms: 104, sunR: 46 };
    if (fam !== 'earth') G.sx = land ? cx + ringR + 60 : w - 56;
  }
  const narrowSky = (w) => w < 480 && !compact && fam !== 'earth';
  /** An upright phone (Moon puzzles): the diagram on top with its own band, the cards and keys in a band under it, nothing near the lower left where Pip rests. */
  function geoNarrow(w, hh) {
    const m = moonNarrow(w, hh, fam); G = { land: false, R: m.R, ringR: m.ringR, cx: m.cx, cy: m.cy, sx: w - 36, sy: m.cy, ms: m.ms, sunR: m.sunR, band: m.band };
  }
  /** A phone on its side: the diagram on the left, one column of cards on the right, the Turn keys under the cards. */
  function geoCompact(w, hh) {
    const ms = 72; const sunR = 30;
    if (fam === 'earth') {
      const R = Math.min(hh * 0.34, (w - 94 - 150 - 24) / 2); const cx = 94 + (w - 94 - 150) / 2 - 4;
      G = { land: true, R, ringR: 0, cx, cy: hh * 0.5, sx: w - 44, sy: 44, ms, sunR }; return;
    }
    const mm = fam === 'window' ? 60 : ms; const ringR = Math.min((hh - 12) / 2 - mm / 2 - 2, w * (fam === 'window' ? 0.17 : 0.21)); const R = Math.min(30, Math.max(28, ringR * 0.3)); const cx = ringR + mm / 2 + 8;
    G = { land: true, R, ringR, cx, cy: hh * 0.5, sx: cx + ringR + mm / 2 + sunR + 10, sy: hh * 0.5, ms: mm, sunR };
  }
  const phiPin = () => phi; // the pin's screen angle is phi (counter-clockwise from the Sun)
  function dial() { return fam === 'phases' ? mu : phi; }

  function render() {
    const dpr = ctx.env.dpr; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); Object.assign(cv.style, { width: `${W}px`, height: `${H}px` });
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // parallel rays from the Sun
    g.strokeStyle = 'rgba(255,201,60,.22)'; g.lineWidth = 3; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(G.sx - 30, G.cy + k * G.R * 0.28); g.lineTo(G.cx + G.R * 1.05, G.cy + k * G.R * 0.28); g.stroke(); }
    if (G.ringR) { g.strokeStyle = 'rgba(244,233,206,.28)'; g.setLineDash([4, 12]); g.lineWidth = 3; g.beginPath(); g.arc(G.cx, G.cy, G.ringR, 0, 7); g.stroke(); g.setLineDash([]); }
    const earthSpin = (norm(phi) / 360) * -1;
    drawPlanet(g, 'earth', G.cx, G.cy, G.R * 2, { sun: [1, 0, 0.03], tilt: 90, spin: earthSpin, cloud: -earthSpin * 0.06, dpr });
    if (fam !== 'earth') { const a = (mu * Math.PI) / 180; const mx = G.cx + Math.cos(a) * G.ringR; const my = G.cy - Math.sin(a) * G.ringR; drawPlanet(g, 'moon', mx, my, G.ms, { sun: [1, 0, 0.05], tilt: 90, dpr }); g.strokeStyle = '#F4E9CE'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, G.ms / 2 + 2, 0, 7); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, G.ms / 2 + 5, 0, 7); g.stroke(); G.mx = mx; G.my = my; }
    sunDraw(g);
    drawOverlay();
  }
  function sunDraw(g) {
    const r = G.sunR; g.save(); g.translate(G.sx, G.sy);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const long = i % 2 === 0; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * r * 0.5, Math.sin(a - 0.12) * r * 0.5); g.lineTo(Math.cos(a) * r * (long ? 1.2 : 0.9), Math.sin(a) * r * (long ? 1.2 : 0.9)); g.lineTo(Math.cos(a + 0.12) * r * 0.5, Math.sin(a + 0.12) * r * 0.5); g.closePath(); g.fillStyle = long ? '#FFC93C' : '#FFA35C'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    g.beginPath(); g.arc(0, 0, r * 0.52, 0, 7); g.fillStyle = '#FFE9BC'; g.fill(); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.4, 0, 7); g.fillStyle = '#FFC93C'; g.fill(); g.restore();
  }

  function drawOverlay() {
    ov.replaceChildren();
    const a = (phiPin() * Math.PI) / 180; const pr = G.R * Math.cos((40 * Math.PI) / 180); const px0 = G.cx + Math.cos(a) * pr; const py0 = G.cy - Math.sin(a) * pr;
    ov.append(h('div', { class: 'pin', html: `<svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true"><path d="M8 44 V6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M8 44 V6" stroke="#F4E9CE" stroke-width="3.4" stroke-linecap="round"/><path d="M10 6 L34 12 L10 22Z" fill="#FF6A1F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="8" cy="44" r="5" fill="#2FD3E6" stroke="${INK}" stroke-width="2.4"/></svg>`, style: { left: px(px0 - 8), top: px(py0 - 44) } }));
    // grab zones, named for the test hook
    const e = h('div', { class: 'grab', 'data-rect': 'earth', 'aria-label': 'Earth. Drag round to turn it.', role: 'slider', tabindex: 0, style: { left: px(G.cx - G.R), top: px(G.cy - G.R), width: px(G.R * 2), height: px(G.R * 2), borderRadius: '50%' } }); ov.append(e);
    if (fam !== 'earth') ov.append(h('div', { class: 'grab', 'data-rect': 'moon', 'aria-label': 'Moon. Drag round Earth to move it.', role: 'slider', tabindex: 0, style: { left: px(G.mx - G.ms / 2 - 4), top: px(G.my - G.ms / 2 - 4), width: px(G.ms + 8), height: px(G.ms + 8), borderRadius: '50%' } }));
    if (hintOn) ov.append(h('div', { class: 'hintring', style: { left: px(hintOn.x - 46), top: px(hintOn.y - 46), width: '92px', height: '92px' } }));
    // the window or the porthole
    if (compact) { compactCards(); return; }
    if (narrowSky(W)) { narrowCards(); return; }
    if (fam === 'earth') { const nr = W < 480; const ww = nr ? 150 : 200; const wx = nr ? W - ww - 6 : G.land ? W - ww - 20 : (W - ww) / 2; const wy = nr ? H - 160 : H - 214;
      ov.append(h('div', { class: 'skywin', style: { left: px(wx), top: px(wy), width: `${ww}px` }, html: `${skyWindowSvg(phi, null, ww, nr ? 112 : 150)}<div class="clock" aria-label="Clock ${clock()}">${clock()}</div>` })); }
    if (fam === 'phases') porthole();
    if (fam === 'window') windowPanel();
    // key positions
    if (turnKeys.length) { const y = fam === 'earth' ? G.cy - 36 : G.cy + G.ringR + 40; const L = fam === 'earth' ? G.cx - G.R - 100 : 14; const Rr = fam === 'earth' ? G.cx + G.R + 28 : 14 + 128;
      turnKeys[0].style.left = `${L}px`; turnKeys[0].style.top = `${fam === 'earth' ? y : Math.min(H - 110, y)}px`; turnKeys[1].style.left = `${Rr}px`; turnKeys[1].style.top = turnKeys[0].style.top;
      if (fam === 'earth' && W < 480) { turnKeys[0].style.left = '8px'; turnKeys[1].style.left = '92px'; turnKeys[0].style.top = turnKeys[1].style.top = `${H - 112}px`; } }
  }
  /** The band under the diagram of an upright phone. */
  function narrowCards() {
    const y0 = G.band; const t = targets[round]; const put = (k, x, y) => { k.style.left = `${x}px`; k.style.top = `${y}px`; };
    if (fam === 'phases') {
      const sz = 100; const match = dist(mu, t.mu) <= tol;
      ov.append(h('div', { class: 'porthole', 'data-rect': 'porthole', style: { left: px(6), top: px(y0), width: px(sz), height: px(sz) } }, h('canvas', { width: sz * 2, height: sz * 2, style: { width: '100%', height: '100%', borderRadius: '50%' } })));
      const c = ov.lastChild.firstChild.getContext('2d'); drawPlanet(c, 'moon', sz, sz, sz * 1.9, { sun: [Math.sin((mu * Math.PI) / 180), 0, -Math.cos((mu * Math.PI) / 180)], tilt: 0, spin: 0.03, dpr: 1 });
      ov.append(h('div', { class: `tcard narrow${match ? ' ok' : ''}`, style: { left: px(118), top: px(y0), width: px(W - 124) } }, h('div', { class: 'tmoon', html: moonSvg(26, t.mu) }), h('b', {}, t.name.toUpperCase()), h('span', {}, textOf(story.notes[round]))));
      return;
    }
    const ok = dist(phi, t.phi) <= P.tolPhi && dist(mu, t.mu) <= P.tolMu;
    put(turnKeys[0], 12, y0); put(turnKeys[1], 90, y0);
    const ww = 92; ov.append(h('div', { class: 'skywin big', 'data-rect': 'window', style: { left: px(166), top: px(y0), width: px(ww) }, html: `${skyWindowSvg(phi, mu, ww, 74)}<div class="clock" style="font-size:15px;white-space:nowrap;padding:1px 8px">${clock()}</div>` }));
    ov.append(h('div', { class: `tcard narrow cpc${ok ? ' ok' : ''}`, style: { left: px(166 + ww + 8), top: px(y0), width: px(W - 166 - ww - 14) } }, h('div', { class: 'twin', html: skyWindowSvg(t.phi, t.mu, Math.min(W - 166 - ww - 34, 80), 66) }), h('span', {}, t.name)));
  }
  /** The right-hand column of a phone on its side: the cards, and under them the Turn keys. */
  function compactCards() {
    const colX = fam === 'earth' ? W - 146 : G.sx + G.sunR + 10; const colW = W - colX - 6; const t = targets[round];
    const put = (k, x, y) => { k.style.left = `${x}px`; k.style.top = `${y}px`; };
    if (fam === 'earth') {
      const ww = 140; ov.append(h('div', { class: 'skywin', style: { left: px(W - ww - 6), top: px(88), width: `${ww}px` }, html: `${skyWindowSvg(phi, null, ww, Math.min(110, H - 88 - 46))}<div class="clock" aria-label="Clock ${clock()}">${clock()}</div>` }));
      put(turnKeys[0], 8, H / 2 - 64); put(turnKeys[1], 8, H / 2 + 4); return;
    }
    if (fam === 'phases') {
      const sz = Math.min(colW, colW < 130 ? 68 : 84); const match = dist(mu, t.mu) <= tol; const x = colX + (colW - sz) / 2;
      ov.append(h('div', { class: 'porthole', 'data-rect': 'porthole', style: { left: px(x), top: px(8), width: px(sz), height: px(sz) } }, h('canvas', { width: sz * 2, height: sz * 2, style: { width: '100%', height: '100%', borderRadius: '50%' } })));
      const c = ov.lastChild.firstChild.getContext('2d'); drawPlanet(c, 'moon', sz, sz, sz * 1.9, { sun: [Math.sin((mu * Math.PI) / 180), 0, -Math.cos((mu * Math.PI) / 180)], tilt: 0, spin: 0.03, dpr: 1 });
      ov.append(h('div', { class: `tcard narrow cpc${match ? ' ok' : ''}`, style: { left: px(colX), top: px(sz + 20), width: px(colW) } }, colW < 130 ? null : h('div', { class: 'tmoon', html: moonSvg(26, t.mu) }), h('b', {}, t.name.toUpperCase()), h('span', {}, textOf(story.notes[round]))));
      return;
    }
    const ok = dist(phi, t.phi) <= P.tolPhi && dist(mu, t.mu) <= P.tolMu; const pw = Math.min(120, Math.floor((colW - 8) / 2)); const ph = Math.round(pw * 1.2);
    ov.append(h('div', { class: `tcard narrow${ok ? ' ok' : ''}`, style: { left: px(colX), top: px(6), width: px(colW), padding: '4px 6px' } }, h('b', { style: { fontSize: '16px', lineHeight: 1.1 } }, t.name)));
    ov.append(h('div', { class: 'skywin big', 'data-rect': 'window', style: { left: px(colX), top: px(52), width: px(pw) }, html: `${skyWindowSvg(phi, mu, pw, ph)}<div class="clock" style="font-size:15px;white-space:nowrap;padding:1px 8px">${clock()}</div>` }));
    ov.append(h('div', { class: `skywin`, style: { left: px(colX + pw + 8), top: px(52), width: px(pw) }, html: skyWindowSvg(t.phi, t.mu, pw, ph) }));
    const ky = 52 + ph + 34; const kx = colX + (colW - 152) / 2; put(turnKeys[0], kx, Math.min(ky, H - 66)); put(turnKeys[1], kx + 80, Math.min(ky, H - 66));
  }
  const clock = () => { const hr = Math.round(clockHour(phi)) % 24; return `${hr % 12 === 0 ? 12 : hr % 12}:00 ${hr < 12 ? 'am' : 'pm'}`.replace('12:00 am', '12:00 am'); };
  function porthole() {
    const nr = W < 480; const t = targets[round]; const sz = nr ? 116 : G.land ? 220 : 200; const cardW = nr ? W - sz - 24 : G.land ? 250 : 270; const x = nr ? 6 : G.land ? W - Math.max(sz, cardW) - 16 + (Math.max(sz, cardW) - sz) / 2 : (W - sz - cardW - 24) / 2; const y = nr ? H - sz - 6 : G.land ? 20 : H - sz - 20;
    const match = dist(mu, t.mu) <= tol;
    ov.append(h('div', { class: 'porthole', 'data-rect': 'porthole', style: { left: px(x), top: px(y), width: px(sz), height: px(sz) } }, h('canvas', { width: sz * 2, height: sz * 2, style: { width: '100%', height: '100%', borderRadius: '50%' } })));
    const c = ov.lastChild.firstChild.getContext('2d'); drawPlanet(c, 'moon', sz, sz, sz * 1.9, { sun: [Math.sin((mu * Math.PI) / 180), 0, -Math.cos((mu * Math.PI) / 180)], tilt: 0, spin: 0.03, dpr: 1 });
    const cx = nr ? x + sz + 12 : G.land ? W - cardW - 16 : x + sz + 24; const cy = nr ? H - 150 : G.land ? y + sz + 26 : y;
    ov.append(h('div', { class: `tcard${match ? ' ok' : ''}${nr ? ' narrow' : ''}`, style: { left: px(cx), top: px(cy), width: px(cardW) } }, h('div', { class: 'tmoon', html: moonSvg(nr ? 26 : 46, t.mu) }), h('b', {}, t.name.toUpperCase()), h('span', {}, textOf(story.notes[round]))));
  }
  const textOf = (l) => (typeof l === 'string' ? l : l?.text || '');
  function windowPanel() {
    const nr = W < 480; const t = targets[round]; const ww = nr ? 150 : G.land ? 300 : 280; const wh = nr ? 200 : G.land ? 340 : 300; const x = nr ? 6 : G.land ? W - ww - 214 - 30 : 14; const y = nr ? H - wh - 6 : G.land ? 16 : H - wh - 14;
    ov.append(h('div', { class: 'skywin big', 'data-rect': 'window', style: { left: px(x), top: px(y), width: px(ww) }, html: `${skyWindowSvg(phi, mu, ww, wh - 50)}<div class="clock">${clock()}</div>` }));
    const cx = x + ww + (nr ? 10 : 16); const cw = nr ? W - cx - 6 : G.land ? 200 : W - ww - 44;
    const ok = dist(phi, t.phi) <= P.tolPhi && dist(mu, t.mu) <= P.tolMu;
    ov.append(h('div', { class: `tcard${ok ? ' ok' : ''}`, style: { left: px(cx), top: px(y), width: px(cw) } }, h('div', { class: 'twin', html: skyWindowSvg(t.phi, t.mu, Math.min(cw - 20, 180), 150) }), h('span', {}, t.name)));
  }

  // ---- input
  function step(d) { ctx.acted(); undo.push({ phi, mu, round }); phi = norm(phi + d); ctx.sfx('turn'); ctx.moveMade(); afterMove(true); }
  function afterMove(release) { render(); if (release) judge(); save(); }
  const save = () => ctx.save({ round, phi, mu });
  function judge() {
    if (solvedFlag) return; const t = targets[round];
    const ok = fam === 'earth' ? dist(phi, t.phi) <= tol : fam === 'phases' ? dist(mu, t.mu) <= tol : (dist(phi, t.phi) <= P.tolPhi && dist(mu, t.mu) <= P.tolMu);
    if (!ok) return;
    ctx.sfx('place'); if (round >= targets.length - 1) { solvedFlag = true; ctx.solved(fam === 'earth' ? { phi } : fam === 'phases' ? { mu, mus: targets.map((q) => q.mu) } : { phi, mu }); return; }
    const line = story.solvedEach?.[round]; round++; ctx.setRound(round); if (line) ctx.plate(line, 'solved'); setTimeout(() => ctx.plate(null), 1800); ctx.env.say(line); hintOn = null; render(); save();
  }
  let drag = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('.key') || solvedFlag) return; const b = el.getBoundingClientRect(); const x = e.clientX - b.left; const y = e.clientY - b.top; const dx = x - G.cx; const dy = y - G.cy; const d = Math.hypot(dx, dy);
    let what = null;
    if (fam !== 'earth' && Math.hypot(x - G.mx, y - G.my) < G.ms / 2) what = 'moon'; else if (d < G.R * 1.4 && fam !== 'phases') what = 'earth'; else if (fam === 'phases' && d > G.ringR - 50 && d < G.ringR + 50) what = 'moon'; else if (fam === 'window' && d > G.ringR - 40 && d < G.ringR + 40) what = 'moon'; else if (d < G.R * 1.6) what = 'earth';
    if (!what) return; e.preventDefault(); ctx.acted(); undo.push({ phi, mu, round });
    drag = { what, id: e.pointerId, a0: ang(G.cx, G.cy, x, y), phi0: phi, mu0: mu };
    el.setPointerCapture?.(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; const b = el.getBoundingClientRect(); const a = ang(G.cx, G.cy, e.clientX - b.left, e.clientY - b.top);
    if (drag.what === 'earth') { const np = norm(drag.phi0 + wrap(a - drag.a0)); if (Math.abs(wrap(np - phi)) >= 1) { if (Math.floor(np / 15) !== Math.floor(phi / 15)) ctx.sfx('turn'); phi = np; render(); } }
    else { if (Math.abs(wrap(a - mu)) >= 1) { mu = a; ctx.sfx('moon', mu); render(); } }
  });
  const end = (e) => { if (!drag || e.pointerId !== drag.id) return; const moved = phi !== drag.phi0 || mu !== drag.mu0; drag = null; if (moved) { ctx.moveMade(); afterMove(true); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);

  // ---- hints
  const aim = () => { const t = targets[round]; return { phi: t.phi ?? phi, mu: t.mu ?? mu }; };
  function hint(rung) {
    const t = aim(); const b = el.getBoundingClientRect();
    const moonOnly = fam === 'phases' || (fam === 'window' && dist(phi, t.phi) <= P.tolPhi);
    const target = moonOnly ? { x: G.cx + Math.cos((t.mu * Math.PI) / 180) * G.ringR, y: G.cy - Math.sin((t.mu * Math.PI) / 180) * G.ringR } : { x: G.cx + Math.cos((t.phi * Math.PI) / 180) * G.R * 0.77, y: G.cy - Math.sin((t.phi * Math.PI) / 180) * G.R * 0.77 };
    const out = { x: b.left + target.x, y: b.top + target.y, vars: {} };
    if (rung === 0) return out; hintOn = rung >= 1 ? target : null;
    if (rung === 3) { const t2 = aim(); undo.push({ phi, mu, round }); if (moonOnly) mu = t2.mu; else phi = t2.phi; ctx.acted(); ctx.moveMade(); afterMove(true); hintOn = null; return null; }
    render(); return out;
  }
  function testPlan() {
    const t = aim(); const steps = []; const need = (fam === 'earth' || fam === 'window') && dist(phi, t.phi) > (P.tol ?? P.tolPhi) - 2; const needMoon = fam !== 'earth' && dist(mu, t.mu) > (P.tol ?? P.tolMu) - 2;
    const at = (a, r) => [G.cx + Math.cos((a * Math.PI) / 180) * r, G.cy - Math.sin((a * Math.PI) / 180) * r]; const b = el.getBoundingClientRect(); const abs = ([x, y]) => [b.left + x, b.top + y];
    if (need) steps.push({ type: 'drag', from: abs(at(phi, G.R * 0.7)), to: abs(at(t.phi, G.R * 0.7)), note: 'turn Earth' });
    if (needMoon) steps.push({ type: 'drag', from: abs([G.mx, G.my]), to: abs(at(t.mu, G.ringR)), note: 'move Moon' });
    return steps;
  }
  function restore(st) { if (!st) return; round = st.round || 0; phi = st.phi ?? phi; mu = st.mu ?? mu; ctx.setRound(round); render(); }
  const state = () => ({ round, phi, mu });
  const api = {
    el, resize(r) { W = r.w; H = r.h; compact = Boolean(r.compact); geo(W, H); labelInside(); render(); }, restore, state, hint, testPlan, counted: () => round * 100 + ((targets && 0) || 0), roundIndex: () => round,
    undo() { const u = undo.pop(); if (!u) return; phi = u.phi; mu = u.mu; round = u.round; ctx.setRound(round); ctx.sfx('back'); render(); save(); },
    restart() { if (round === 0 && phi === (P.start.phi ?? 0) && mu === (P.start.mu ?? 135)) return; undo.push({ phi, mu, round }); phi = P.start.phi ?? 0; mu = P.start.mu ?? 135; round = 0; ctx.setRound(0); hintOn = null; render(); save(); },
    needH: (portrait) => (portrait ? (fam === 'earth' ? 500 : 580) : 400),
  };
  api.nextStep = () => testPlan()[0] || null;
  return api;
}
