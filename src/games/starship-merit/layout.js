/**
 * Screen geometry, kept in step with game.css so tests can check sizes on every iPad.
 * Landscape puts a narrow two-column tray at the right; portrait puts it along the bottom.
 */

export const BAR = 84;
export const PAD_Y = 12;
export const PAD_X = 14;
export const GAP = 12;
export const FRAME = 9;
export const TRAY_W = 232;
export const PAD_TRAY_W = 292;
export const TRAY_H = 96;
export const PAD_TRAY_H = 284;
export const TAP = 84;

export const IPADS = [
  [1024, 768],
  [768, 1024],
  [1133, 744],
  [744, 1133],
  [1366, 1024],
  [1024, 1366],
  [1180, 820],
  [820, 1180],
];

/** Stage size for a viewport. `pad` is the docking tray; `inset` is the safe area. */
export function layoutFor(width, height, { pad = false, inset = {} } = {}) {
  const top = inset.top || 0;
  const bottom = inset.bottom || 0;
  const left = inset.left || 0;
  const right = inset.right || 0;
  const landscape = width > height;
  const innerW = width - PAD_X * 2 - left - right;
  const innerH = height - PAD_Y * 2 - top - bottom - BAR - GAP;
  let stageW;
  let stageH;
  if (landscape) {
    stageW = innerW - (pad ? PAD_TRAY_W : TRAY_W) - GAP - FRAME * 2;
    stageH = innerH - FRAME * 2;
  } else {
    stageW = innerW - FRAME * 2;
    stageH = innerH - (pad ? PAD_TRAY_H : TRAY_H) - GAP - FRAME * 2;
  }
  return { landscape, stage: { w: stageW, h: stageH }, square: Math.min(stageW, stageH) };
}

/** Pixels per board unit (boards are 0..100 squares). */
export function unitPx(square) {
  return square / 100;
}

/**
 * Spacewalk layout in stage pixels: plate slots along the boom (one column per rung),
 * a second row below when a column holds two plates, and the brass rungs under them.
 */
export function walkLayout(mission, W, H) {
  const panels = mission.panels;
  const rungs = mission.rungs || 0;
  const cols = Math.max(rungs, ...panels.map((panel) => (panel.col || 0) + 1));
  const rows = Math.max(1, ...panels.map((panel) => (panel.row || 0) + 1));
  const land = W > H * 1.1;
  const spacing = 0.3;
  const fit = (W * 0.78) / (cols + (cols - 1) * spacing);
  const size = Math.round(Math.max(88, Math.min(124, fit, H * (rows > 1 ? 0.2 : 0.24))));
  const gap = size * spacing;
  const total = cols * size + (cols - 1) * gap;
  // leave room at the right for the painted solar wing at the end of the boom
  const x0 = Math.max(size * 0.7, Math.min(W - total - size * 0.25 - Math.min(W, H) * 0.09, W * 0.55 - total / 2));
  const top = H * (land ? 0.27 : 0.3);
  const rowY = Array.from({ length: rows }, (_, row) => Math.round(top + row * size * 1.24));
  const colX = Array.from({ length: cols }, (_, col) => Math.round(x0 + size / 2 + col * (size + gap)));
  const slots = {};
  for (const panel of panels) slots[panel.id] = { x: colX[panel.col || 0], y: rowY[panel.row || 0] };
  const rungY = Math.round(rowY[rows - 1] + size * 0.5 + 64);
  return {
    size,
    cols,
    rows,
    colX,
    rowY,
    slots,
    rungY,
    rungs: rungs ? colX.slice(0, rungs).map((x) => ({ x, y: rungY })) : [],
    mast: { x: Math.round(x0 - size * 0.55), y: rowY[0] },
  };
}
