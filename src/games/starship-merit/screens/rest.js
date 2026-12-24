// S22: the resting scene. What she made, lit. Three equal keys; nothing starts by itself.
import { h, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene, POSES } from '../art/rooms.js';
import { CHAPTERS as ST, TITLE } from '../story.js';
import { CHAPTER_IDS } from '../save.js';
import { CHAPTER_NAMES } from '../data.js';
import { textOf } from '../lines.js';
import { icon } from '../icons.js';
import { isCompact, CKH } from '../layout.js';

export function restScreen(env, { chapter }) {
  const el = h('div', { class: 'screen rest' }); const idx = CHAPTER_IDS.indexOf(chapter); const next = CHAPTER_IDS[idx + 1];
  env.sessionChapters = (env.sessionChapters || 0) + (env.restCounted === chapter ? 0 : 1); env.restCounted = chapter;
  const pause = (env.sessionChapters >= 3 || (import.meta.env.DEV && /[?&]pause=1/.test(location.search))) && !env.pauseSaid; let pauseShown = false; let dead = false; let pauseTimer = null;
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const room = roomScene({ chapter, w, h: hh, mode: 'lit', solved: env.S.solved, dim: pause ? 0.25 : 0, done: new Set(Object.keys(env.S.solved)), flags: { bowOn: true, twoDim: env.S.solved['two-lamps']?.made?.dim }, who: { audrey: POSES.rest[chapter][0], crew: POSES.rest[chapter][1] }, pipState: 'glad', dpr: env.dpr, seed: 4, lift: land ? 0.04 : w < 520 ? 0.27 : 0.1 });
    el.append(room.el, bezel());
    const line = ST[chapter].rest[0]; const text = textOf(line);
    // the next chapter's name hangs under its key: it needs 48 px under the row
    const kw = 290; const by = hh - 10 - inset.bottom - 84 - (w >= 700 && land ? 48 : 0); const gap = 16; const total = kw * 3 + gap * 2;
    const mk = (name, label, ic, fn, cap) => wideKey({ name, label, icon: ic, w: compact ? 232 : kw, h: compact ? CKH : 84, caption: cap, onPress: fn });
    const keys = [mk('lookAround', 'LOOK AROUND', 'look', () => env.go('room', { chapter })), next ? mk('nextVoyage', 'NEXT VOYAGE', 'voyage', () => env.enterChapter(next), CHAPTER_NAMES[next]) : mk('endingKey', 'NEXT VOYAGE', 'voyage', () => env.go('ending')), mk('workshop', 'SKY WORKSHOP', 'workshop', () => env.go('workshop'))];
    if (compact) { const kx = w - 22 - inset.right - 232; const y0 = 85 + inset.top; keys.forEach((k, i) => place(k, [kx, y0 + i * (CKH + 8) + (i > 1 ? 24 : 0), 232, CKH])); }
    else if (land) keys.forEach((k, i) => place(k, [(w - total) / 2 + i * (kw + gap), by, kw, 84]));
    else if (w < 520) { const kw3 = Math.min(310, w - 40); keys.forEach((k, i) => place(k, [(w - kw3) / 2, hh - 12 - inset.bottom - 84 - (2 - i) * 94, kw3, 84])); }
    else { const y2 = hh - 14 - inset.bottom - 84; const y1 = y2 - 40 - 84; const kw2 = 272; place(keys[0], [(w - kw2 * 2 - 14) / 2, y1, kw2, 84]); place(keys[1], [(w - kw2 * 2 - 14) / 2 + kw2 + 14, y1, kw2, 84]); place(keys[2], [(w - kw) / 2, y2, kw, 84]); }
    const cap = h('div', { class: 'plate restplate', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'ptext', style: { textAlign: 'center', paddingLeft: '0' } }, text)); const capY = land ? by - 90 : w < 520 ? hh - 12 - inset.bottom - 84 - 188 - 88 : hh - 14 - inset.bottom - 84 - 40 - 84 - 92; if (compact) { place(cap, [104 + inset.left, 9 + inset.top, w - 104 - 22 - inset.left - inset.right, 66]); cap.style.fontSize = '24px'; } else place(cap, [(w - Math.min(w - 40, 660)) / 2, capY, Math.min(w - 40, 660), 78]);
    el.append(cap, ...keys, ...hud(env, { hear: false })); env.plate = text;
    if (pauseShown) { // the pause is also written: it takes the caption's place, with one quiet key to rest
      const pl = textOf(TITLE.find((l) => l.id === 'pause')); const narrowR = w < 520; const rw = 170;
      const cw = narrowR ? w - 28 : Math.min(w - 40 - rw - 14, 600); const cx = narrowR ? 14 : (w - cw - rw - 14) / 2; const cht = narrowR ? 100 : 78;
      cap.querySelector('.ptext').textContent = pl; const cy2 = narrowR ? capY - 26 : capY; place(cap, [cx, cy2, cw, cht]); env.plate = pl;
      const rk = wideKey({ name: 'restKey', label: 'REST', icon: 'home', w: rw, h: 72, aria: 'Rest: go back to the title', onPress: () => env.go('title') }); place(rk, narrowR ? [w - rw - 14, cy2 - 80, rw, 72] : [cx + cw + 14, capY + 3, rw, 72]); el.append(rk);
    }
  };
  build(); env.say(ST[chapter].rest[0]); env.sounds.play('rest');
  if (pause) { pauseTimer = setTimeout(() => { if (dead) return; env.pauseSaid = true; pauseShown = true; build(); env.sounds.play('pause'); env.say(TITLE.find((l) => l.id === 'pause')); }, 5200); }
  return { el, resize: build, destroy() { dead = true; clearTimeout(pauseTimer); } };
}
