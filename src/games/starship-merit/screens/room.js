// Look around: a lit room with what she made in it. Tap an object to hear its fact; its small key does the job again.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene } from '../art/rooms.js';
import { storyOf, CHAPTER_NAMES, chapterRow } from '../data.js';
import { textOf } from '../lines.js';
import { isCompact, CKH, CKW, separate } from '../layout.js';

const OBJ = { 'object:console': ['lamp-on', 'two-lamps', 'bright-lamps'], 'object:bench': ['spin-earth', 'pea-seed', 'moon-faces'], 'object:telescope': ['moon-window'], 'object:hatch': ['push-off', 'handrails', 'buddy-line'], 'object:table': ['which-square', 'safe-lane', 'lost-probe'], 'object:jars': ['ring-samples', 'mystery-trays'], 'object:chair': ['falling-around', 'slingshot-home'] };
export function roomScreen(env, { chapter }) {
  const el = h('div', { class: 'screen visit' }); let picked = null; let cycle = {};
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const room = roomScene({ chapter, w, h: hh, mode: 'lit', solved: env.S.solved, done: new Set(Object.keys(env.S.solved)), flags: { twoDim: env.S.solved['two-lamps']?.made?.dim, bowOn: Boolean(env.S.rounds.rings) }, who: { audrey: 'idle', crew: 'idle' }, pipState: 'idle', dpr: env.dpr, seed: 6 });
    el.append(room.el, bezel());
    const spots = Object.entries(room.spots).filter(([name]) => OBJ[name] && OBJ[name].some((p) => env.S.solved[p]));
    const hit = separate(spots.map(([, sp]) => [sp[0], sp[1], Math.max(80, sp[2]), Math.max(80, sp[3])]), 60, [0, 0, w, hh]); // none covers another
    for (const [k, [name, sp]] of spots.entries()) {
      const ids = OBJ[name]; const done = ids.filter((p) => env.S.solved[p]);
      const b = h('button', { type: 'button', class: 'hotspot', 'data-rect': name, 'aria-label': `${name.slice(7)}. Tap to hear what it shows.`, style: { left: px(hit[k][0]), top: px(hit[k][1]), width: px(hit[k][2]), height: px(hit[k][3]) } });
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = (cycle[name] = ((cycle[name] ?? -1) + 1) % done.length); picked = { name, pid: done[i] }; const f = (storyOf(done[i]).facts || [])[0]; env.say(f); env.plate = f?.text || ''; build(); }); el.append(b);
      if (picked?.name === name) { const again = key({ name: 'doAgain', icon: 'again', size: 64, label: 'AGAIN', aria: 'Do this job again', onPress: () => env.go('puzzle', { id: picked.pid }) }); again.style.left = px(sp[0] + sp[2] / 2 - 32); again.style.top = px(Math.min(hh - 150, sp[1] - 80)); el.append(again); const f = (storyOf(picked.pid).facts || [])[0]; const cap = h('div', { class: 'vcap' }, textOf(f)); place(cap, [10 + inset.left, 128, w - 20, 56]); el.append(cap); }
    }
    const back = compact ? key({ name: 'backBoard', label: 'SHIP', icon: 'shipKey', size: 72, aria: 'Back to the chapter', onPress: () => env.go('board', { chapter }) }) : wideKey({ name: 'backBoard', label: 'SHIP', icon: 'shipKey', w: 220, h: 72, aria: 'Back to the chapter', onPress: () => env.go('board', { chapter }) }); if (compact) place(back, [22 + inset.left, 9 + inset.top + 3 * (CKH + 7), CKW, CKH]); else place(back, [(w - 220) / 2, hh - 20 - inset.bottom - 72, 220, 72]); el.append(back, ...hud(env, { hear: false })); env.plate = `${CHAPTER_NAMES[chapter]}`;
  };
  build(); void chapterRow; void land0;
  return { el, resize: build };
}
const land0 = 0;
