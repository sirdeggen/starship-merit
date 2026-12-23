// ?at=scene&c=deck-four&mode=lit&done=lamp-on: a look-development screen. It never touches the save.
import { h } from '../ui.js';
import { roomScene } from '../art/rooms.js';
import { bezel } from '../ui.js';

export function sceneScreen(env, props) {
  const el = h('div', { class: 'screen' });
  const build = () => {
    const { w, h: hh } = env.size(); el.replaceChildren();
    const r = roomScene({ chapter: props.c || 'deck-four', w, h: hh, mode: props.mode || 'lit', done: new Set((props.done || '').split(',').filter(Boolean)), flags: { drip: props.drip === '1', dew: props.dew === '1', bowOn: props.bow === '1' }, who: { audrey: 'idle', crew: 'idle' }, pipState: 'idle', dpr: env.dpr });
    el.append(r.el, bezel());
  };
  build();
  return { el, resize: build };
}
