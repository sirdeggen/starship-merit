// The chapter board: the room (dark until she has begun it) with the chapter's job lamps on a cream tab.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene } from '../art/rooms.js';
import { chapterRow, CHAPTER_NAMES, chapterStory, crewOf } from '../data.js';

const prettify = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
export function boardScreen(env, { chapter }) {
  const el = h('div', { class: 'screen board' }); const row = chapterRow(chapter); const story = chapterStory(chapter);
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh;
    const started = row.puzzles.some((p) => env.S.solved[p]) || env.S.current?.id && row.puzzles.includes(env.S.current.id) || env.S.chapter >= row.n;
    const room = roomScene({ chapter, w, h: hh, mode: started ? 'lit' : 'dust', done: new Set(Object.keys(env.S.solved)), dpr: env.dpr, who: { audrey: 'idle', crew: 'idle' }, pipState: 'idle', seed: 7 });
    el.append(room.el, bezel());
    const cw = Math.min(land ? 640 : 660, w - 24); const ch = 250; const cx = (w - cw) / 2; const cy = land ? 126 : 130;
    const tab = h('div', { class: 'boardtab', style: { left: px(cx), top: px(cy), width: px(cw), minHeight: px(ch) } });
    tab.append(h('div', { class: 'bname' }, h('span', { class: 'bn' }, row.n), h('span', {}, CHAPTER_NAMES[chapter]), h('i', {}, story.place)));
    const next = row.puzzles.find((p) => !env.S.solved[p]);
    const lamps = h('div', { class: 'blamps' });
    row.puzzles.forEach((pid, i) => {
      const k = key({ name: `job:${pid}`, size: 72, label: undefined, aria: `${prettify(pid)}${env.S.solved[pid] ? ', done' : pid === next ? ', next' : ''}`, cls: `joblamp big${env.S.solved[pid] ? ' on' : ''}${pid === next ? ' next' : ''}`, onPress: () => { env.go('puzzle', { id: pid }); } });
      k.style.position = 'relative'; k.querySelector('.lens').innerHTML = `<b class="num">${i + 1}</b>`; lamps.append(h('div', { class: 'bl' }, k, h('span', { class: 'bln' }, prettify(pid))));
    });
    tab.append(lamps);
    const visit = wideKey({ name: 'visit', label: 'LOOK AROUND', icon: 'look', w: 280, h: 72, aria: 'Look around the room', onPress: () => env.go('room', { chapter }) }); visit.style.position = 'relative';
    const due = env.roundDue(chapter);
    const night = due ? wideKey({ name: 'round', label: 'NIGHT ROUND', icon: 'sign', w: 280, h: 72, primary: true, aria: 'The night round', onPress: () => env.go('round', { chapter }) }) : null; if (night) night.style.position = 'relative';
    const hallKey = key({ name: 'hall', label: 'HALL', icon: 'shipKey', size: 64, aria: 'The ship', onPress: () => env.go('hall') }); hallKey.style.position = 'relative'; hallKey.style.marginBottom = '22px';
    tab.append(h('div', { class: 'bvisit' }, night, visit, hallKey));
    el.append(tab, ...hud(env, { hear: false }));
    env.say(story.title ? `${CHAPTER_NAMES[chapter]}.` : '');
  };
  build();
  return { el, resize: build };
}
