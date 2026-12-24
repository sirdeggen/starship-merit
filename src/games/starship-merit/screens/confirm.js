// S2: New game asks once, with a picture and voice, before it replaces progress.
import { h, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { pip } from '../art/figure.js';
import { TITLE } from '../story.js';
import { titleScreen } from './title.js';
import { isCompact, CKH } from '../layout.js';

const LINE = (id) => TITLE.find((l) => l.id === id);
export function confirmScreen(env) {
  const el = h('div', { class: 'screen confirm' });
  const build = () => {
    const { w, h: hh } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const under = titleScreen(env); el.append(under.el); under.destroy(); el.firstChild.style.filter = 'brightness(.45)'; el.firstChild.style.pointerEvents = 'none'; for (const b of el.firstChild.querySelectorAll('button')) b.remove(); // the dimmed title behind the question is only a picture
    const cw = compact ? w - 104 - 22 : Math.min(land ? 640 : 600, w - 24); const ch = compact ? Math.min(300, hh - 18) : land ? 380 : 480; const cl = compact ? 104 : (w - cw) / 2;
    const card = h('div', { class: 'ccard', role: 'dialog', 'aria-label': 'Start a new log?', style: { width: px(cw), height: px(ch), left: px(cl), top: px((hh - ch) / 2) } });
    card.append(h('div', { class: 'cpic', html: logPic() }), h('div', { class: 'cside' }, h('p', {}, LINE('new-ask').text),
      wideKey({ name: 'keepOld', label: 'KEEP OLD LOG', icon: 'keep', primary: true, w: compact ? 270 : 270, h: compact ? CKH : 84, onPress: () => env.go('title') }),
      wideKey({ name: 'startNew', label: 'START NEW LOG', icon: 'fresh', w: compact ? 270 : 270, h: compact ? CKH : 84, onPress: () => { env.hush(); env.reset(); env.say(LINE('new-done')); env.go('title'); } })));
    for (const k of card.querySelectorAll('.wide')) k.style.position = 'relative';
    card.append(h('div', { class: 'cpip', html: pip('thinking') }));
    el.append(card, bezel(), ...hud(env, { log: false, sound: false }));
    env.say(LINE('new-ask'));
  };
  build();
  return { el, resize: build };
}
function logPic() {
  return `<svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true"><path d="M20 150 L100 130 L100 40 L20 60Z" fill="#FF6A1F" stroke="#0A1030" stroke-width="4" stroke-linejoin="round"/><path d="M28 140 L96 124 L96 50 L28 66Z" fill="#F4E9CE" stroke="#0A1030" stroke-width="3"/><path d="M34 82 L90 70 M34 96 L90 84 M34 110 L90 98" stroke="#2FD3E6" stroke-width="3" opacity=".7"/>
  <path d="M120 70 L180 60 V150 L120 160Z" fill="#E4D3A8" stroke="#0A1030" stroke-width="4" stroke-linejoin="round"/><path d="M128 78 L172 70 V142 L128 150Z" fill="#FFF6DD" stroke="#0A1030" stroke-width="3"/><path d="M150 96 V124 M138 110 H162" stroke="#FF6A1F" stroke-width="6" stroke-linecap="round"/></svg>`;
}
