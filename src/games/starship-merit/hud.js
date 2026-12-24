// The always-there controls: Home (top left), and the right cluster Hear, Sound, Log. On a phone on its side the keys are compact (72 x 60, label inside) and the puzzle
// screen places them in its own rails; elsewhere they sit in the top corners.
import { key } from './ui.js';
import { isCompact, CKW, CKH, uiScale } from './layout.js';

export const HUD_EDGE = 22; // keys keep this far from the window edge so their label plates clear the bezel

/**
 * Where the HUD keys go, as [x, y, w, h] by name (a missing name is not shown): in the top corners, or on a phone on its side one under the other at the left.
 * Keys keep HUD_EDGE from the window edge so their label plates clear the bezel; everything scales with uiScale.
 */
export function hudSpots(w, h, inset = { top: 0, right: 0, bottom: 0, left: 0 }, want = { log: true, sound: true, hear: false }) {
  const out = {}; const Lf = HUD_EDGE + (inset.left || 0);
  if (isCompact(w, h)) { const T2 = 9 + (inset.top || 0); out.home = [Lf, T2, CKW, CKH]; let i = 1; for (const k of ['sound', 'log']) if (want[k]) out[k] = [Lf, T2 + i++ * (CKH + 7), CKW, CKH]; return out; }
  const s = uiScale(w, h); const k72 = Math.round(72 * s); const k64 = Math.round(64 * s); const step = 128 * s; const R = w - HUD_EDGE - (inset.right || 0); const T = 10 + (inset.top || 0);
  out.home = [Lf, T, k72, k72]; let cx = R - k72 / 2 - 2;
  if (want.log) { out.log = [cx - k72 / 2, T, k72, k72]; cx -= step; }
  if (want.sound) { out.sound = [cx - k64 / 2, T + (k72 - k64) / 2, k64, k64]; cx -= step; }
  if (want.hear && w >= 700) out.hear = [cx - k72 / 2, T, k72, k72];
  return out;
}

/** Returns the keys in DOM order, with `keys.place()` to put them where the window is now. opts: { log, sound, hear, onHear, spots } (spots: compact rectangles by key name) */
export function hud(env, opts = {}) {
  const keys = [];
  const home = key({ name: 'home', cls: 'ukey', label: 'HOME', icon: 'home', size: 72, aria: 'Home', onPress: () => env.onHome() }); keys.push(home);
  let log; let sound; let hear;
  if (opts.log !== false) { log = key({ name: 'log', cls: 'ukey', label: 'LOG', icon: 'log', size: 72, aria: 'Log book', onPress: () => env.openBook() }); keys.push(log); }
  if (opts.sound !== false) {
    const on = env.S.settings.sound; sound = key({ name: 'sound', cls: 'ukey', label: 'SOUND', icon: on ? 'sound' : 'soundOff', size: 64, aria: on ? 'Sound on' : 'Sound off', onPress: () => { env.setSound(!env.S.settings.sound); } });
    sound.setAttribute('aria-pressed', 'false'); keys.push(sound); env.soundKey = sound;
  }
  if (opts.hear) { hear = key({ name: 'hear', cls: 'ukey', label: 'HEAR', icon: 'hear', size: 72, aria: 'Read aloud', onPress: opts.onHear }); keys.push(hear); }
  const at = (k, x, y) => { k.style.left = `${x}px`; k.style.top = `${y}px`; k.style.display = ''; };
  const want = { log: Boolean(log), sound: Boolean(sound), hear: Boolean(hear) };
  keys.place = (spots) => {
    const { w, h, inset } = env.size(); const rects = hudSpots(w, h, inset, want);
    for (const k of keys) { const r = (spots && isCompact(w, h) && spots[k.dataset.rect]) || rects[k.dataset.rect]; if (r) at(k, r[0], r[1]); else k.style.display = 'none'; }
  };
  keys.place(opts.spots);
  return keys;
}
