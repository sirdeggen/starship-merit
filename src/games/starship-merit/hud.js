// The always-there controls: Home (top left), and the right cluster Hear, Sound, Log.
import { key } from './ui.js';

/** Returns the keys in DOM order. opts: { log, sound, hear, onHear } */
export function hud(env, opts = {}) {
  const { w, inset } = env.size(); const R = w - 10 - inset.right; const T = 10 + inset.top;
  const keys = [];
  const home = key({ name: 'home', label: 'HOME', icon: 'home', size: 72, aria: 'Home', onPress: () => env.onHome() }); home.style.left = `${14 + inset.left}px`; home.style.top = `${T}px`; keys.push(home);
  let cx = R - 42;
  if (opts.log !== false) { const k = key({ name: 'log', label: 'LOG', icon: 'log', size: 72, aria: 'Log book', onPress: () => env.openBook() }); k.style.left = `${cx - 36}px`; k.style.top = `${T}px`; keys.push(k); cx -= 128; }
  if (opts.sound !== false) {
    const on = env.S.settings.sound; const k = key({ name: 'sound', label: 'SOUND', icon: on ? 'sound' : 'soundOff', size: 64, aria: on ? 'Sound on' : 'Sound off', onPress: () => { env.setSound(!env.S.settings.sound); } });
    k.setAttribute('aria-pressed', 'false'); k.style.left = `${cx - 32}px`; k.style.top = `${T + 4}px`; keys.push(k); cx -= 128;
    env.soundKey = k;
  }
  if (opts.hear && w >= 520) { const k = key({ name: 'hear', label: 'HEAR', icon: 'hear', size: 72, aria: 'Read aloud', onPress: opts.onHear }); k.style.left = `${cx - 36}px`; k.style.top = `${T}px`; keys.push(k); }
  return keys;
}
