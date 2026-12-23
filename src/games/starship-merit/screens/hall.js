// S5: the Hall. Horizon in cutaway, five rooms: dust sheets until a chapter has begun, then lit with her work.
import { h, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { spaceBackdrop } from '../art/space.js';
import { horizon } from '../art/ship.js';
import { planetUrl } from '../art/planets.js';
import { pip } from '../art/figure.js';
import { CHAPTER_IDS } from '../save.js';
import { CHAPTER_NAMES, chapterRow } from '../data.js';
import { HALL } from '../story.js';

const PLANET = { 'deck-four': 'earth', moonlight: 'moon', 'red-dust': 'mars', giants: 'jupiter', rings: 'saturn' };
const ROOM = { 'deck-four': 'Engineering', moonlight: 'Observatory', 'red-dust': 'Airlock bay', giants: 'Chart room', rings: 'Bridge and lab' };
export function hallScreen(env) {
  const el = h('div', { class: 'screen hall' });
  const reached = (cid) => chapterRow(cid).puzzles.some((p) => env.S.solved[p]) || env.S.chapter > CHAPTER_IDS.indexOf(cid);
  const finished = (c) => env.jobsDone(c) && Boolean(env.S.rounds[c]?.signed);
  const next = CHAPTER_IDS.find((c) => !finished(c));
  const open0 = (c) => reached(c) || c === next;
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh;
    const bg = h('div', { class: 'layer' }); el.append(bg); spaceBackdrop(bg, { seed: 31, w, h: hh, sky: ['#05081C', '#13214F'], dpr: env.dpr, drift: !env.reduced, neb: [{ x: w * 0.2, y: hh * 0.25, size: Math.max(w, hh) * 0.8, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.7 }] });
    const sky = h('div', { class: 'layer' }); el.append(sky);
    const spr = (k, d, x, y, o = {}) => sky.append(h('img', { src: planetUrl(k, d, o), alt: '', style: { position: 'absolute', left: px(x - d * (k === 'saturn' ? 1.2 : 0.5)), top: px(y - d * (k === 'saturn' ? 1.2 : 0.5)), width: px(d * (k === 'saturn' ? 2.4 : 1)), height: px(d * (k === 'saturn' ? 2.4 : 1)) } }));
    spr('earth', 64, land ? 110 : 80, land ? hh - 110 : 230, { sun: [0.8, 0.4, 0.5], tilt: 20 }); spr('moon', 28, land ? 220 : 150, land ? hh - 150 : 160, { sun: [0.8, 0.4, 0.5] }); spr('mars', 40, land ? w - 140 : w - 90, land ? 190 : 230, { sun: [-0.6, 0.4, 0.6] }); spr('jupiter', 70, land ? w - 100 : w - 70, land ? hh - 150 : hh - 250, { sun: [-0.6, 0.4, 0.6] }); spr('saturn', 36, land ? w * 0.82 : w * 0.78, land ? 120 : 90, { sun: [-0.6, 0.5, 0.5], tilt: 18, roll: -10 });
    sky.append(h('div', { class: 'sunburst', style: { left: px(land ? 70 : 60), top: px(land ? 80 : 120) } }));
    // the hull and the five compartments
    const rooms = []; let hull;
    if (land) { const sw = Math.min(w - 40, 960); const sx = (w - sw) / 2; const sy = hh * 0.34; hull = h('div', { class: 'abs', style: { left: px(sx - sw * 0.03), top: px(sy - sw * 0.1), width: px(sw * 1.06), filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.5))' }, html: horizon({ windows: 'dim', glow: true }) }); const cw = (sw * 0.7) / 5; const cx0 = sx + sw * 0.1; CHAPTER_IDS.forEach((c, i) => rooms.push([c, cx0 + i * cw, sy - 6, cw - 8, sw * 0.17])); }
    else { const sh = Math.min(hh - 260 - inset.bottom, 760); const sw2 = sh * 0.26; const cx = w / 2; const top = 128; hull = h('div', { class: 'abs', style: { left: px(cx - sh / 2), top: px(top + sh / 2 - sh * 0.15), width: px(sh), transform: 'rotate(-90deg)', transformOrigin: '50% 50%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.5))' }, html: horizon({ windows: 'dim', glow: true }) }); const ch = (sh * 0.7) / 5; CHAPTER_IDS.slice().reverse().forEach((c, i) => rooms.push([c, cx - sw2 * 0.78, top + sh * 0.14 + i * ch, sw2 * 1.56, ch - 8])); }
    el.append(hull);
    for (const [c, x, y, rw, rh] of rooms) {
      const lit = reached(c); const b = h('button', { type: 'button', class: `hroom${lit ? ' lit' : ' dust'}${c === next ? ' next' : ''}`, 'data-rect': `room:${c}`, 'aria-label': `${CHAPTER_NAMES[c]}, ${ROOM[c]}${open0(c) ? '' : ', not lit yet'}`, style: { left: px(x), top: px(y), width: px(rw), height: px(rh) } }, h('img', { src: planetUrl(PLANET[c], 54, { sun: [-0.6, 0.5, 0.6], tilt: 12, roll: -8 }), alt: '', style: { width: px(Math.min(rh * 0.5, 56) * (PLANET[c] === 'saturn' ? 1.7 : 1)), height: px(Math.min(rh * 0.5, 56) * (PLANET[c] === 'saturn' ? 1.7 : 1)), opacity: lit ? 1 : 0.35 } }), h('span', { class: 'rname' }, ROOM[c]));
      const open = lit || c === next;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); env.sounds.play('key'); if (!open) return; if (env.roundDue(c)) env.go('round', { chapter: c }); else env.enterChapter(c); }); el.append(b);
      if (c === next) { el.append(h('div', { class: 'pipbob', style: { left: px(x + rw / 2 - 32), top: px(y - 76), width: '64px', height: '64px' }, html: pip('point') })); }
    }
    const ws = wideKey({ name: 'workshop', label: 'SKY WORKSHOP', icon: 'workshop', w: 264, h: 84, onPress: () => env.go('workshop') }); place(ws, [(w - 264) / 2, hh - 10 - inset.bottom - 84 - 10, 264, 84]);
    el.append(ws, bezel(), ...hud(env, { hear: false })); env.plate = HALL[0].text;
  };
  build(); env.say(next ? HALL[1] : HALL[0]);
  return { el, resize: build };
}
