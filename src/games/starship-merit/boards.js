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
