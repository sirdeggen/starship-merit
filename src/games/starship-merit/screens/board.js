// The chapter board: the room (dark until she has begun it) with the chapter's job lamps on a cream tab.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene, POSES } from '../art/rooms.js';
import { chapterRow, CHAPTER_NAMES, chapterStory, crewOf } from '../data.js';
import { isCompact, CKH } from '../layout.js';

const prettify = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
export function boardScreen(env, { chapter }) {
  const el = h('div', { class: 'screen board' }); const row = chapterRow(chapter); const story = chapterStory(chapter);
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const started = row.puzzles.some((p) => env.S.solved[p]) || env.S.current?.id && row.puzzles.includes(env.S.current.id) || env.S.chapter >= row.n;
    const due0 = env.roundDue(chapter);
    const room = roomScene({ chapter, w, h: hh, mode: started ? 'lit' : 'dust', done: new Set(Object.keys(env.S.solved)), dpr: env.dpr, who: w < 520 ? {} : { audrey: POSES.board[chapter][0], crew: POSES.board[chapter][1] }, pipState: w < 520 ? false : 'idle', seed: 7, lift: land ? 0.1 : 0.04 });
    el.append(room.el, bezel());
    const kwC = 232; const cw = compact ? w - 104 - 22 - kwC - 12 - inset.left - inset.right : Math.min(land ? 600 : 640, w - 24); const ch = compact ? 170 : 178; const cx = compact ? 104 + inset.left : (w - cw) / 2; const nA = (due0 ? 1 : 0) + 2; const keysTop = (w >= nA * 286 + 20) ? hh - 10 - inset.bottom - 84 : hh - 12 - inset.bottom - 84 - (nA - 1) * 94; const cy = compact ? 14 + inset.top : land ? keysTop - ch - 22 : Math.round(hh * 0.42);
    const tab = h('div', { class: 'boardtab', style: { left: px(cx), top: px(cy), width: px(cw), minHeight: px(ch) } });
    tab.append(h('div', { class: 'bname' }, h('span', { class: 'bn' }, row.n), h('span', {}, CHAPTER_NAMES[chapter]), compact ? null : h('i', {}, story.place)));
    const next = row.puzzles.find((p) => !env.S.solved[p]);
    const lamps = h('div', { class: 'blamps' });
    row.puzzles.forEach((pid, i) => {
      const k = key({ name: `job:${pid}`, size: 72, label: undefined, aria: `${prettify(pid)}${env.S.solved[pid] ? ', done' : pid === next ? ', next' : ''}`, cls: `joblamp big${env.S.solved[pid] ? ' on' : ''}${pid === next ? ' next' : ''}`, onPress: () => { env.go('puzzle', { id: pid }); } });
      k.style.position = 'relative'; k.querySelector('.lens').innerHTML = `<b class="num">${i + 1}</b>`; lamps.append(h('div', { class: 'bl' }, k, h('span', { class: 'bln' }, prettify(pid))));
    });
    tab.append(lamps);
    const due = env.roundDue(chapter);
    const mk = (name, label, icon, aria, fn, primary) => wideKey({ name, label, icon, primary, w: compact ? kwC : 272, h: compact ? CKH : 84, aria, onPress: fn });
    const acts = [];
    if (due) acts.push(mk('round', 'NIGHT ROUND', 'sign', 'The night round', () => env.go('round', { chapter }), true));
    acts.push(mk('visit', 'LOOK AROUND', 'look', 'Look around the room', () => env.go('room', { chapter })), mk('hall', 'THE SHIP', 'shipKey', 'The ship', () => env.go('hall')));
    const by = hh - 10 - inset.bottom - 84; const gap = 14; const kw = 272;
    if (compact) acts.forEach((k, i) => place(k, [w - 22 - inset.right - kwC, 14 + inset.top + i * (CKH + 10), kwC, CKH]));
    else if (w >= acts.length * (kw + gap) + 20) acts.forEach((k, i) => place(k, [(w - (acts.length * kw + (acts.length - 1) * gap)) / 2 + i * (kw + gap), by, kw, 84]));
    else { const kw3 = Math.min(300, w - 40); acts.forEach((k, i) => place(k, [(w - kw3) / 2, hh - 12 - inset.bottom - 84 - (acts.length - 1 - i) * 94, kw3, 84])); }
    el.append(tab, ...acts, ...hud(env, { hear: false }));
    env.say(story.title ? `${CHAPTER_NAMES[chapter]}.` : '');
  };
  build();
  return { el, resize: build };
}
