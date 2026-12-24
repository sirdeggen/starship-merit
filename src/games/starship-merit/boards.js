// Board geometry that is the same for every puzzle view, as pure functions: the cell size of the grid puzzles and the wire tray. Tested at all ten window shapes.

/** The wire board: a grid on the left (or top) and a tray of tile bins at the right (landscape) or the bottom (portrait). */
export function wireGeometry(w, hh, portrait, compact, cols, rows) {
  const land = !portrait; const m = compact ? 12 : 14; const trayW = land ? (compact ? 94 : 132) : 0; const trayH = land ? 0 : w < 520 ? 104 : 118;
  const gw = w - trayW - m * 2; const gh = hh - trayH - m * 2; const cs = Math.max(compact ? 28 : 40, Math.min(128, Math.floor(Math.min(gw / cols, gh / rows))));
  const ox = m + (gw - cs * cols) / 2; const oy = m + (gh - cs * rows) / 2;
  const tray = land ? [w - trayW - 2, m, trayW, hh - m * 2] : [m, hh - trayH - 2, w - m * 2, trayH];
  return { cs, ox, oy, tray, land };
}
/** The bin size in the wire tray: 92 px, or 60-72 px in a column on a phone on its side. */
export const binSize = (trayH, compact) => (compact ? Math.max(60, Math.min(72, Math.floor((trayH - 16 - 2 * 10 - 6) / 3))) : 92);

/** Drift boards (Audrey and Luke on a rock grid): the cell is as big as the board allows. */
export const driftCell = (w, hh, compact, cols, rows) => { const pad = compact ? 8 : 48; return Math.max(compact ? 30 : 40, Math.min(112, Math.floor(Math.min((w - pad) / cols, (hh - pad) / rows)))); };

/** Chart boards (a grid with axis plates at the left and the bottom): cell size and the grid's corner. */
export function chartGeometry(w, hh, compact, cols, rows) {
  const padX = compact ? 64 : 96; const padY = compact ? 60 : 56;
  const cs = Math.max(compact ? 24 : 36, Math.min(128, Math.floor(Math.min((w - padX) / cols, (hh - padY) / rows))));
  return compact ? { cs, ox: (w - (cs * cols + 60)) / 2 + 56, oy: (hh - cs * rows - 50) / 2 + 9 } : { cs, ox: (w - (cs * cols + 88)) / 2 + 70, oy: (hh - cs * rows - 52) / 2 + 8 };
}

/** The part of an orbit puzzle's world that matters (pad, gates, bodies and a margin): its centre and size. */
export function orbitSpan(P, MARGIN = 72) {
  const xs = [P.pad[0], ...P.gates.flatMap((q) => [q[0] - P.gateR, q[0] + P.gateR]), ...P.bodies.flatMap((b) => [b.x - b.R, b.x + b.R])];
  const ys = [P.pad[1], ...P.gates.flatMap((q) => [q[1] - P.gateR, q[1] + P.gateR]), ...P.bodies.flatMap((b) => [b.y - b.R, b.y + b.R])];
  return { cx0: (Math.min(...xs) + Math.max(...xs)) / 2, cy0: (Math.min(...ys) + Math.max(...ys)) / 2, span: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + MARGIN * 2 };
}
export const PROBE_BOX = 108; // the probe with its flame, in pixels, centred on the pad

/**
 * An upright orbit board: the world's size and corner, and the console under it. The world shrinks until the probe's box clears the console.
 * safe = [x, y, w, h] of the board; returns { size, ox, oy, console: [x, y, w, h], probe: [x, y, w, h] }.
 */
export function orbitUpright(safe, narrow, world) {
  const [sx, sy, sw, sh] = safe; const cw = narrow ? Math.min(sw - 8, 330) : Math.min(sw - 8, 530); const chh = narrow ? 164 : 114; const pad = narrow ? 84 : 56;
  const consoleRect = [sx + (sw - cw) / 2, sy + sh - chh, cw, chh];
  let size = Math.max(160, Math.min(sw - 2 * pad, sh - chh - 6 - pad)); let out;
  for (;;) {
    const sc = size / world.span; const ox = sx + sw / 2; const oy = sy + 8 + size / 2 + Math.max(0, (sh - chh - 6 - pad - size) / 2);
    const px = ox + (world.pad[0] - world.cx0) * sc; const py = oy + (world.pad[1] - world.cy0) * sc;
    const lift = Math.max(0, sy + 4 - (py - PROBE_BOX / 2)); // a pad near the top of the world must not start above the board
    out = { size, ox, oy: oy + lift, console: consoleRect, probe: [px - PROBE_BOX / 2, py - PROBE_BOX / 2 + lift, PROBE_BOX, PROBE_BOX] };
    const c = consoleRect; const p = out.probe; const hit = p[0] < c[0] + c[2] && c[0] < p[0] + p[2] && p[1] < c[1] + c[3] && c[1] < p[1] + p[3];
    if (!hit || size <= 150) return out; size -= 8;
  }
}

/**
 * The Moon puzzles on an upright phone: separate zones. The diagram (Earth, the Moon's ring and the Sun) has its own band on top; the cards and the Turn keys
 * have the band under it, and the lower left corner (where Pip rests) stays empty. All rectangles are [x, y, w, h] in board pixels.
 */
export function moonNarrow(W, H, fam) {
  const ms = 60; const sunR = 26; const ringR = Math.min(W * 0.22, 80); const R = 30; const cx = W / 2 - 6; const cy = ringR + ms / 2 + 6; const band = cy + ringR + ms / 2 + 8; const bh = H - band - 18;
  const zones = { moon: [cx - ringR - ms / 2, cy - ringR - ms / 2, 2 * ringR + ms, 2 * ringR + ms], sun: [W - 36 - sunR, cy - sunR, 2 * sunR, 2 * sunR] };
  if (fam === 'phases') { zones.porthole = [6, band, 100, 100]; zones.card = [118, band, W - 124, bh]; } else { zones.turnLater = [12, band, 72, 60]; zones.turnEarlier = [90, band, 72, 60]; zones.window = [166, band, 92, bh]; zones.target = [266, band, W - 272, bh]; }
  return { ms, sunR, ringR, R, cx, cy, band, zones, pip: [6, H - 30, 90, 30] };
}
