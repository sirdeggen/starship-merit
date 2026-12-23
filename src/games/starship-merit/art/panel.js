// The lit instrument panel shared by the drift and chart boards: a cream bezel with rivets round a dark glass screen
// (stars, the red limb of Mars or a cold nebula), and softly backlit cyan tiles. Pure SVG, built with the caller's S().
const INK = '#0A1030';

/** Appends defs, bezel and screen to `svg`; returns the clipped screen group (append things that sit inside the glass). */
export function instrumentPanel(S, svg, { ox, oy, cs, cols, rows, id = 'p', limb = 'mars', seed = 7 }) {
  const fw = cs * cols; const fh = cs * rows; const bx = ox - 18; const by = oy - 18; const bw = fw + 36; const bh = fh + 36;
  const defs = S('defs');
  const lin = (n, x2, y2, stops) => { const e = S('linearGradient', { id: `${id}${n}`, x1: 0, y1: 0, x2, y2 }); stops.forEach(([o, c, a]) => e.append(S('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }))); return e; };
  const rad = (n, stops) => { const e = S('radialGradient', { id: `${id}${n}` }); stops.forEach(([o, c, a]) => e.append(S('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }))); return e; };
  defs.append(lin('bez', 1, 1, [[0, '#FFF6DD'], [0.55, '#F4E9CE'], [1, '#CDB988']]), lin('scr', 0, 1, limb === 'mars' ? [[0, '#07123A'], [0.6, '#0B2B4E'], [1, '#12405C']] : [[0, '#080B30'], [0.55, '#10206A'], [1, '#1B2F86']]),
    rad('glow', [[0, '#8CF3FF'], [1, '#8CF3FF', 0]]), rad('mars', [[0, '#F08040', 0.95], [0.55, '#C8502A', 0.65], [1, '#B4452A', 0]]), rad('neb', [[0, '#C2417D', 0.5], [0.6, '#6A4CC0', 0.25], [1, '#6A4CC0', 0]]),
    lin('tile', 0, 1, limb === 'mars' ? [[0, '#FFE3C4', 0.1], [1, '#FFC79A', 0.02]] : [[0, '#7FEAFF', 0.14], [1, '#2FD3E6', 0.03]]),
    lin('gnd', 0, 1, [[0, '#9A939E'], [0.45, '#7A7482'], [1, '#4E4A58']]), lin('jb', 0, 1, [[0, '#E8D2A4'], [0.14, '#C99A62'], [0.26, '#F0DCB4'], [0.4, '#B5804E'], [0.52, '#E9CFA0'], [0.66, '#A8683E'], [0.8, '#D8B684'], [1, '#8A5634']]),
    rad('jsh', [[0.5, '#000', 0], [1, '#05081C', 0.78]]));
  defs.append(S('filter', { id: `${id}blur`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, S('feGaussianBlur', { stdDeviation: Math.max(5, cs * 0.09) })));
  defs.append(S('clipPath', { id: `${id}clip` }, S('rect', { x: ox - 6, y: oy - 6, width: fw + 12, height: fh + 12, rx: 12 })));
  svg.append(defs);
  svg.append(S('rect', { x: bx, y: by + 9, width: bw, height: bh, rx: 26, fill: 'rgba(0,0,0,.4)' }), S('rect', { x: bx, y: by, width: bw, height: bh, rx: 26, fill: `url(#${id}bez)`, stroke: INK, 'stroke-width': 4 }), S('rect', { x: bx + 5, y: by + 5, width: bw - 10, height: bh - 10, rx: 22, fill: 'none', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 }));
  for (const [rx, ry] of [[bx + 16, by + 16], [bx + bw - 16, by + 16], [bx + 16, by + bh - 16], [bx + bw - 16, by + bh - 16], [bx + bw / 2, by + 11], [bx + bw / 2, by + bh - 11]]) svg.append(S('circle', { cx: rx, cy: ry, r: 4.6, fill: '#FF6A1F', stroke: INK, 'stroke-width': 2.2 }), S('circle', { cx: rx - 1.2, cy: ry - 1.2, r: 1.4, fill: '#FFE0C4' }));
  for (let k = 0; k < 3; k++) svg.append(S('rect', { x: bx + bw / 2 - 34 + k * 26, y: by + 3, width: 16, height: 5, rx: 2.5, fill: ['#5BE08A', '#2FD3E6', '#FF6A1F'][k], stroke: INK, 'stroke-width': 1.4 }));
  svg.append(S('rect', { x: ox - 8, y: oy - 8, width: fw + 16, height: fh + 16, rx: 14, fill: `url(#${id}scr)`, stroke: INK, 'stroke-width': 3.5 }));
  const scr = S('g', { 'clip-path': `url(#${id}clip)` });
  let sd = seed; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const stars = () => { for (let k = 0; k < 46; k++) scr.append(S('circle', { cx: ox + rnd() * fw, cy: oy + rnd() * fh * (limb === 'mars' ? 0.4 : 0.85), r: 0.7 + rnd() * 1.5, fill: '#F4E9CE', opacity: 0.35 + rnd() * 0.5 })); };
  if (limb === 'mars') {
    stars();
    scr.append(S('circle', { cx: ox + fw * 0.8, cy: oy + fh * 0.2, r: Math.min(fw, fh) * 0.55, fill: `url(#${id}mars)` }), S('circle', { cx: ox + fw * 0.8, cy: oy + fh * 0.2, r: Math.min(fw, fh) * 0.4, fill: '#D9622E', opacity: 0.9 }), S('circle', { cx: ox + fw * 0.8 - fh * 0.08, cy: oy + fh * 0.2 - fh * 0.06, r: Math.min(fw, fh) * 0.4, fill: '#F08A4A', opacity: 0.35 }));
    const gy = oy + fh * 0.3;
    scr.append(S('path', { d: `M${ox - 10} ${gy + fh * 0.06} Q${ox + fw * 0.25} ${gy - fh * 0.06} ${ox + fw * 0.55} ${gy} T${ox + fw + 10} ${gy - fh * 0.04} V${oy + fh + 10} H${ox - 10}Z`, fill: `url(#${id}gnd)` }), S('path', { d: `M${ox - 10} ${gy + fh * 0.06} Q${ox + fw * 0.25} ${gy - fh * 0.06} ${ox + fw * 0.55} ${gy} T${ox + fw + 10} ${gy - fh * 0.04}`, fill: 'none', stroke: '#FFD9A8', 'stroke-width': 3, opacity: 0.8 }));
    for (let k = 0; k < 9; k++) { const cx = ox + rnd() * fw; const cy = gy + fh * 0.12 + rnd() * fh * 0.6; const r = cs * (0.25 + rnd() * 0.4); scr.append(S('ellipse', { cx, cy, rx: r, ry: r * 0.3, fill: 'rgba(40,34,52,.35)', stroke: 'rgba(255,230,200,.25)', 'stroke-width': 1.6 })); }
    for (let k = 0; k < 120; k++) scr.append(S('circle', { cx: ox + rnd() * fw, cy: gy + fh * 0.06 + rnd() * fh * 0.7, r: 0.6 + rnd() * 1.6, fill: rnd() > 0.5 ? '#CFC8D2' : '#5A5462', opacity: 0.4 }));
  } else {
    stars();
    scr.append(S('ellipse', { cx: ox + fw * 0.7, cy: oy + fh * 0.25, rx: fw * 0.6, ry: fh * 0.5, fill: `url(#${id}neb)` }));
    const jcx = ox + fw * 0.96; const jcy = oy + fh * 1.25; const jr = Math.min(fw, fh) * 0.95;
    scr.append(S('circle', { cx: jcx, cy: jcy, r: jr, fill: `url(#${id}jb)` }), S('circle', { cx: jcx, cy: jcy, r: jr, fill: `url(#${id}jsh)` }), S('circle', { cx: jcx, cy: jcy, r: jr, fill: 'none', stroke: '#FFE9BC', 'stroke-width': 3, opacity: 0.6 }));
    for (let k = 0; k < 16; k++) { const near = k % 4 === 0; const x = ox + rnd() * fw; const y = oy + rnd() * fh; const r = near ? cs * (0.14 + rnd() * 0.12) : 2 + rnd() * 3; scr.append(S('polygon', { points: [[-1, 0.2], [-0.4, -0.8], [0.7, -0.5], [0.9, 0.4], [0, 0.9]].map(([a, b]) => `${(x + a * r).toFixed(1)},${(y + b * r).toFixed(1)}`).join(' '), fill: near ? '#3A2D5E' : '#241C46', stroke: '#FFC15E', 'stroke-opacity': near ? 0.55 : 0.3, 'stroke-width': near ? 1.6 : 1 })); }
  }
  scr.append(S('rect', { x: ox - 8, y: oy - 8, width: fw + 16, height: fh * 0.25, fill: 'rgba(140,243,255,.07)' }));
  const halo = S('g', { filter: `url(#${id}blur)`, opacity: limb === 'mars' ? 0 : 0.3 }); const tiles = S('g');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    halo.append(S('rect', { x: ox + x * cs + 4, y: oy + y * cs + 4, width: cs - 8, height: cs - 8, rx: 9, fill: '#2FD3E6', opacity: 0.5 }));
    tiles.append(S('rect', { x: ox + x * cs + 3, y: oy + y * cs + 3, width: cs - 6, height: cs - 6, rx: 9, fill: `url(#${id}tile)`, stroke: limb === 'mars' ? 'rgba(255,225,190,.28)' : 'rgba(160,248,255,.5)', 'stroke-width': 2 }), S('path', { d: `M${ox + x * cs + 12} ${oy + y * cs + 8} H${ox + x * cs + cs * 0.5}`, stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  }
  scr.append(halo, tiles); svg.append(scr);
  return scr;
}

/** A rock with a lit face, a shadow face and a cyan rim light. */
export function rockShape(S, cx, cy, r) {
  const pts = [[-0.9, -0.2], [-0.5, -0.8], [0.2, -0.9], [0.85, -0.4], [0.8, 0.5], [0.1, 0.85], [-0.7, 0.6]].map(([a, b]) => [cx + a * r, cy + b * r]);
  const f = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`; const mid = [cx - r * 0.05, cy - r * 0.05];
  return S('g', { 'pointer-events': 'none' }, S('ellipse', { cx, cy: cy + r * 0.92, rx: r * 0.95, ry: r * 0.2, fill: 'rgba(0,0,0,.35)' }), S('polygon', { points: pts.map(f).join(' '), fill: '#6B5A58', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    S('polygon', { points: `${f(pts[0])} ${f(pts[1])} ${f(pts[2])} ${f(mid)}`, fill: '#C9B6A6' }), S('polygon', { points: `${f(pts[2])} ${f(pts[3])} ${f(pts[4])} ${f(mid)}`, fill: '#8E7B76' }), S('polygon', { points: `${f(pts[4])} ${f(pts[5])} ${f(pts[6])} ${f(mid)}`, fill: '#4B3C40' }),
    S('polyline', { points: `${f(pts[3])} ${f(pts[4])} ${f(pts[5])}`, fill: 'none', stroke: '#8CF3FF', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.85 }),
    S('circle', { cx: cx - r * 0.3, cy: cy - r * 0.25, r: r * 0.12, fill: 'rgba(40,24,30,.45)' }), S('circle', { cx: cx + r * 0.2, cy: cy + r * 0.28, r: r * 0.08, fill: 'rgba(40,24,30,.4)' }));
}
