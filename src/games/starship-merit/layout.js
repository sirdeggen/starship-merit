// The console layout: pure, so it can be tested at every iPad size. Port as src/games/starship-merit/layout.js.
export const EDGE = 10; export const TOP = 112; export const GAP = 6; export const KEY = 84; export const KEY_GAP = 8;
export const CREW_W = 176; export const CREW_H = 176; export const CHAR = 13.5; // px per character at 26 px Space Grotesk 500 (measured average, kept conservative)
export const plateH = (lines) => Math.max(72, lines * 32 + 30);
/** needH: the least board height the puzzle can use (portrait gives Audrey whatever is left, up to 29% of the screen). */
export function consoleLayout(w, h, { lines = 2, needH = 0, inset = { top: 0, right: 0, bottom: 0, left: 0 } } = {}) {
  const L = EDGE + (inset.left || 0); const R = w - EDGE - (inset.right || 0); const B = h - EDGE - (inset.bottom || 0); const T = inset.top || 0;
  const landscape = w > h; const P = plateH(lines); const out = { landscape, P };
  const rightKeysW = 3 * KEY + 2 * KEY_GAP;
  if (landscape) {
    const row = Math.max(KEY, P); const rowTop = B - row;
    out.keys = { pip: [L, B - KEY, KEY, KEY], primary: [R - KEY, B - KEY, KEY, KEY], again: [R - 2 * KEY - KEY_GAP, B - KEY, KEY, KEY], undo: [R - 3 * KEY - 2 * KEY_GAP, B - KEY, KEY, KEY] };
    out.plate = [L + KEY + GAP, B - row + (row - P) / 2, R - rightKeysW - GAP - (L + KEY + GAP), P];
    out.board = [L + CREW_W + GAP, T + TOP + GAP, R - (L + CREW_W + GAP), rowTop - GAP - (T + TOP + GAP)];
    out.crew = [L, T + TOP + GAP, CREW_W, rowTop - GAP - (T + TOP + GAP)];
    out.bust = [L + (CREW_W - 112) / 2, T + TOP + GAP, 112, 112];
    const ah = Math.min(Math.max(0.3 * h, 192), out.crew[3] - 112 - 12); out.audrey = [L + (CREW_W - ah * 0.556) / 2, rowTop - GAP - ah, ah * 0.556, ah];
  } else {
    const plateTop = B - P; const narrow = w < 520; const keysTop = plateTop - GAP - KEY; const stripBottom = narrow ? keysTop - GAP : plateTop - GAP;
    const avail = stripBottom - (T + TOP + GAP) - GAP; // board plus strip
    const ah = narrow ? 96 : Math.max(120, Math.min(0.29 * h, avail - needH - GAP)); const strip = Math.max(narrow ? 102 : CREW_H, ah + 6);
    const stripTop = stripBottom - strip;
    out.plate = [L, plateTop, R - L, P];
    out.crew = [L, stripTop, R - L, strip];
    if (narrow) { const gap = (R - L - 4 * KEY) / 3; out.keys = { pip: [L, keysTop, KEY, KEY], undo: [L + KEY + gap, keysTop, KEY, KEY], again: [L + 2 * (KEY + gap), keysTop, KEY, KEY], primary: [R - KEY, keysTop, KEY, KEY] }; }
    else { const kb = stripBottom; out.keys = { pip: [R - 4 * KEY - 3 * KEY_GAP, kb - KEY, KEY, KEY], undo: [R - 3 * KEY - 2 * KEY_GAP, kb - KEY, KEY, KEY], again: [R - 2 * KEY - KEY_GAP, kb - KEY, KEY, KEY], primary: [R - KEY, kb - KEY, KEY, KEY] }; }
    out.board = [L, T + TOP + GAP, R - L, stripTop - GAP - (T + TOP + GAP)];
    out.bust = narrow ? [R - 84 - 4, stripBottom - 84 - 8, 84, 84] : [L + ah * 0.556 + 16, stripBottom - 112 - 20, 112, 112];
    out.audrey = [L + 4, stripBottom - ah, ah * 0.556, ah];
  }
  out.charsPerLine = Math.floor(out.plate[2] / CHAR);
  return out;
}
export const rectsOverlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
