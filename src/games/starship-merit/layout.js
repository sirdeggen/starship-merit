// The console layout: pure, so it can be tested at every iPad size. Port as src/games/starship-merit/layout.js.
export const EDGE = 10; export const TOP = 112; export const GAP = 6; export const KEY = 84; export const KEY_GAP = 8; const TOP0 = TOP; const KEY0 = KEY; const KEY_GAP0 = KEY_GAP;
export const CREW_W = 176; export const CREW_H = 176; export const CHAR = 13.5; const CHAR0 = CHAR; // px per character at 26 px Space Grotesk 500 (measured average, kept conservative)
export const plateH = (lines, s = 1) => Math.max(Math.round(72 * s), Math.round((lines * 32 + 30) * s));
/** The size of the words and keys relative to the 1024x768 look: exactly 1 up to a 768 px short side, then in steps of 0.05 with the window, never above 1.3. A phone on its side stays at 1. */
export const uiScale = (w, h) => (w > h && h <= 420 ? 1 : Math.round(Math.min(1.3, Math.max(1, Math.min(w, h) / 768)) * 20) / 20);
/** needH: the least board height the puzzle can use (portrait gives Audrey whatever is left, up to 29% of the screen). */
export function consoleLayout(w, h, { lines = 2, needH = 0, inset = { top: 0, right: 0, bottom: 0, left: 0 }, scale = 1 } = {}) {
  const KEY = Math.round(KEY0 * scale); const KEY_GAP = Math.round(KEY_GAP0 * scale); const TOP = Math.round(TOP0 * scale); const CHAR = CHAR0 * scale;
  const L = EDGE + (inset.left || 0); const R = w - EDGE - (inset.right || 0); const B = h - EDGE - (inset.bottom || 0); const T = inset.top || 0;
  const landscape = w > h; const P = plateH(lines, scale); const out = { landscape, P };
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
    out.bust = narrow ? [L + 108, stripBottom - 84 - 8, 84, 84] : [L + ah * 0.556 + 16, stripBottom - 112 - 20, 112, 112];
    out.audrey = [L + 4, stripBottom - ah, ah * 0.556, ah];
  }
  out.charsPerLine = Math.floor(out.plate[2] / CHAR);
  return out;
}
export const rectsOverlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

// ---- A phone on its side (landscape, 420 px high or less): rails instead of rows, so the board keeps the height.
export const COMPACT_MAX_H = 420;
export const isCompact = (w, h) => w > h && h <= COMPACT_MAX_H;
export const CKW = 72; export const CKH = 60; export const CGAP = 7; // compact key: 72 wide, 60 high, its label inside the cap
export const CPLATE_LH = 26; export const CPLATE_MIN = 62; export const CFONT = 24; export const CEDGE = 9;
export const cplateH = (lines) => Math.max(CPLATE_MIN, lines * CPLATE_LH + 10);
const NOINSET = { top: 0, right: 0, bottom: 0, left: 0 };
/**
 * The compact puzzle console. The left rail holds Home, Sound and Log, then the crew bust and Audrey; the words run along the top; the right rail
 * holds the puzzle keys (Hint, Undo, Again and, if the puzzle has one, the primary key); the board is the whole middle.
 */
export function compactLayout(w, h, { lines = 2, primary = true, inset = NOINSET } = {}) {
  const L = EDGE + (inset.left || 0); const R = w - EDGE - (inset.right || 0); const T = CEDGE + (inset.top || 0); const B = h - CEDGE - (inset.bottom || 0);
  const railL = L + 12; const railR = R - 12 - CKW; const P = cplateH(lines);
  const out = { compact: true, P }; const colW = CKW;
  const gapL = CGAP; const leftKeys = ['home', 'sound', 'log'];
  out.keys = {}; leftKeys.forEach((k, i) => { out.keys[k] = [railL, T + i * (CKH + gapL), CKW, CKH]; });
  const keysBottom = T + 3 * CKH + 2 * gapL;
  const x0 = railL + colW + 6; // plate and board start here
  out.plate = [x0, T, R - x0, P];
  const names = primary ? ['pip', 'undo', 'again', 'primary'] : ['pip', 'undo', 'again'];
  const top = T + P + 6; const avail = B - top; const gap = Math.max(3, Math.min(CGAP, (avail - names.length * CKH) / (names.length - 1)));
  names.forEach((k, i) => { out.keys[k] = [railR, top + i * (CKH + gap), CKW, CKH]; });
  out.board = [x0, T + P + 4, railR - 6 - x0, B - (T + P + 4)];
  const room = B - (keysBottom + 6); const ah = Math.min(Math.ceil(0.25 * h) + 6, Math.max(0, room - 52)); const bs = Math.max(0, Math.min(64, room - ah - 4));
  out.bust = [railL + (colW - bs) / 2, keysBottom + 6, bs, bs];
  out.audrey = [railL + (colW - ah * 0.556) / 2, B - ah, ah * 0.556, ah];
  out.crew = [railL, keysBottom + 6, colW, room];
  out.charsPerLine = Math.floor(out.plate[2] / 12.5);
  return out;
}

/** The console for a screen with one primary key (Next, Sign): the compact rail on a phone on its side, the usual console elsewhere. L.fontSize is the plate's type size. */
export function screenLayout(w, h, { lines = 2, needH = 0, inset = NOINSET } = {}) {
  if (isCompact(w, h)) { const L = compactLayout(w, h, { lines, primary: false, inset }); L.keys.primary = L.keys.pip; L.fontSize = CFONT; L.mark = 56; return L; }
  const sc = uiScale(w, h); const L = consoleLayout(w, h, { lines, needH, inset, scale: sc }); L.fontSize = 26 * sc; L.mark = Math.round(60 * sc); L.scale = sc; return L;
}

/**
 * Hit areas for objects in a picture: each at least `min` wide and high, and none over another. Objects that sit close together shrink toward their
 * centres (never below `min`), and if that is not enough their centres are pushed apart. Rectangles are [x, y, w, h].
 */
export function separate(rects, min = 60, bounds = null) {
  const o = rects.map(([x, y, w, h]) => ({ cx: x + w / 2, cy: y + h / 2, w: Math.max(min, w), h: Math.max(min, h) }));
  const ov = (a, b) => [Math.min(a.cx + a.w / 2, b.cx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx - b.w / 2), Math.min(a.cy + a.h / 2, b.cy + b.h / 2) - Math.max(a.cy - a.h / 2, b.cy - b.h / 2)];
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
      const a = o[i]; const b = o[j]; const [ix, iy] = ov(a, b); if (ix <= 0.5 || iy <= 0.5) continue; moved = true;
      const horizontal = ix <= iy; // separate along the axis where they overlap least
      const [d, key, ckey] = horizontal ? [ix, 'w', 'cx'] : [iy, 'h', 'cy'];
      const room = (a[key] - min) + (b[key] - min); const take = Math.min(d, room);
      if (take > 0) { const ta = Math.min(a[key] - min, take / 2 + Math.max(0, take / 2 - (b[key] - min))); const tb = take - ta; a[key] -= ta; b[key] -= tb; }
      const [jx, jy] = ov(a, b); const rest = horizontal ? jx : jy;
      if (rest > 0.5) { const dir = a[ckey] <= b[ckey] ? -1 : 1; a[ckey] += dir * rest / 2; b[ckey] -= dir * rest / 2; }
    }
    if (!moved) break;
  }
  return o.map((r) => { let x = r.cx - r.w / 2; let y = r.cy - r.h / 2; if (bounds) { x = Math.min(Math.max(x, bounds[0]), bounds[0] + bounds[2] - r.w); y = Math.min(Math.max(y, bounds[1]), bounds[1] + bounds[3] - r.h); } return [x, y, r.w, r.h]; });
}
