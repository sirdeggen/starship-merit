// S21: the credit page. Crewmates who helped have a blank stamp; one press inks it. Nothing is mandatory.
import { h, key, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene } from '../art/rooms.js';
import { bust } from '../art/figure.js';
import { CAST } from '../../../cast.js';
import { chapterRow, storyOf, chapterStory, CHAPTER_NAMES } from '../data.js';
import { STAMPS } from '../story.js';
import { textOf } from '../lines.js';

export const blanksIn = (S, cid) => chapterRow(cid).puzzles.flatMap((p) => (S.solved[p]?.helped || []).filter((c) => !S.stamps[p]?.[c]).map((c) => ({ p, c })));
export const helpedIn = (S, cid) => chapterRow(cid).puzzles.flatMap((p) => (S.solved[p]?.helped || []).map((c) => ({ p, c })));

export function creditsScreen(env, { chapter }) {
  const el = h('div', { class: 'screen credits' }); let sel = null;
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const rows = helpedIn(env.S, chapter);
    el.append(roomScene({ chapter, w, h: hh, mode: 'lit', calm: true, dim: 0.2, who: land ? { audrey: 'glad', crew: 'wave' } : {}, pipState: land ? 'glad' : false, lift: 0.1, dpr: env.dpr, seed: 12 }).el);
    const bw = Math.min(w - 40 - inset.left - inset.right, land ? 560 : 760); const bx = (w - bw) / 2; const rowH = land ? 104 : 112; const top = 128;
    const book = h('div', { class: 'creditbook', style: { left: px(bx), top: px(top), width: px(bw), height: px(Math.min(hh - top - 120 - inset.bottom, rows.length * rowH + 124)) } }, h('h2', {}, `${CHAPTER_NAMES[chapter]}: whose name goes on it?`));
    rows.forEach(({ p, c }) => {
      const inked = Boolean(env.S.stamps[p]?.[c]); const log = storyOf(p).log;
      const ring = h('button', { type: 'button', class: `stamp${inked ? ' inked' : ''}${sel === `${p}:${c}` ? ' sel' : ''}`, 'data-rect': `stamp:${p}:${c}`, 'aria-label': `${CAST[c].name}'s stamp, ${inked ? 'inked' : 'blank. Tap, then press ink.'}`, html: inked ? `<b>${CAST[c].name}</b>` : bust(c, 'idle').replace('class="bust"', 'class="bust sm"') });
      ring.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!inked) { sel = `${p}:${c}`; build(); } });
      book.append(h('div', { class: 'crow' }, h('span', { class: 'ctext' }, (log.text || '').replace('{route}', (env.S.solved[p].made?.legs || []).join(' '))), ring));
    });
    const ink = key({ name: 'ink', label: 'INK', icon: 'ink', size: 84, primary: true, aria: 'Ink the stamp', onPress: () => { const t = sel ? sel.split(':') : (() => { const b = blanksIn(env.S, chapter)[0]; return b ? [b.p, b.c] : null; })(); if (!t) return; env.update((s) => { (s.stamps[t[0]] ||= {})[t[1]] = true; }); env.sounds.play('stamp'); env.say(STAMPS.inked); sel = null; env.moves++; build(); } });
    const done = key({ name: 'done', label: 'NEXT', icon: 'next', size: 84, aria: 'Done with the page', onPress: () => env.afterCredits(chapter) });
    ink.style.left = `${w - 10 - inset.right - 84 - 100}px`; ink.style.top = `${hh - 10 - inset.bottom - 84}px`; done.style.left = `${w - 10 - inset.right - 84}px`; done.style.top = ink.style.top;
    el.append(book, ink, done, bezel(), ...hud(env, { hear: false })); env.plate = textOf(STAMPS.ask);
  };
  build(); env.say({ who: 'narrator', text: STAMPS.ask });
  return { el, resize: build };
}
void chapterStory;
