// The always-there controls: Home (top left), and the right cluster Hear, Sound, Log. On a phone on its side the keys are compact (72 x 60, label inside) and the puzzle
// screen places them in its own rails; elsewhere they sit in the top corners.
import { key } from './ui.js';
import { isCompact, CKW, CKH } from './layout.js';

export const HUD_EDGE = 22; // keys keep this far from the window edge so their label plates clear the bezel

/** Returns the keys in DOM order, with `keys.place()` to put them where the window is now. opts: { log, sound, hear, onHear, spots } (spots: compact rectangles by key name) */
export function hud(env, opts = {}) {
  const keys = [];
  const home = key({ name: 'home', label: 'HOME', icon: 'home', size: 72, aria: 'Home', onPress: () => env.onHome() }); keys.push(home);
  let log; let sound; let hear;
  if (opts.log !== false) { log = key({ name: 'log', label: 'LOG', icon: 'log', size: 72, aria: 'Log book', onPress: () => env.openBook() }); keys.push(log); }
  if (opts.sound !== false) {
    const on = env.S.settings.sound; sound = key({ name: 'sound', label: 'SOUND', icon: on ? 'sound' : 'soundOff', size: 64, aria: on ? 'Sound on' : 'Sound off', onPress: () => { env.setSound(!env.S.settings.sound); } });
    sound.setAttribute('aria-pressed', 'false'); keys.push(sound); env.soundKey = sound;
  }
  if (opts.hear) { hear = key({ name: 'hear', label: 'HEAR', icon: 'hear', size: 72, aria: 'Read aloud', onPress: opts.onHear }); keys.push(hear); }
  const at = (k, x, y) => { k.style.left = `${x}px`; k.style.top = `${y}px`; k.style.display = ''; };
  keys.place = (spots) => {
    const { w, h, inset } = env.size(); const R = w - HUD_EDGE - inset.right; const T = 10 + inset.top; const Lf = HUD_EDGE + inset.left;
    if (isCompact(w, h)) { // the left rail: Home, Sound, Log, one under the other
      const s = spots || {}; const T2 = 9 + inset.top; const stack = [home, sound, log].filter(Boolean); const rect = (k, i) => s[k.dataset.rect] || [Lf, T2 + i * (CKH + 7)];
      stack.forEach((k, i) => { const r = rect(k, i); at(k, r[0], r[1]); });
      if (hear) hear.style.display = 'none';
      return;
    }
    at(home, Lf, T); let cx = R - 36;
    if (log) { at(log, cx - 36, T); cx -= 128; }
    if (sound) { at(sound, cx - 32, T + 4); cx -= 128; }
    if (hear) { if (w >= 520) at(hear, cx - 36, T); else hear.style.display = 'none'; }
  };
  keys.place(opts.spots);
  return keys;
}
