// S3: the grown-ups note. Not spoken.
import { h, key, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { GROWNUPS } from '../story.js';
import { VOICE_CREDIT } from '../../../sound.js';

export function grownupsScreen(env) {
  const el = h('div', { class: 'screen grownups' });
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh;
    const sheet = h('div', { class: 'gsheet', style: { left: px(24 + inset.left), top: px(128), right: px(24 + inset.right), bottom: px(24 + inset.bottom), columnCount: land ? 2 : 1 } });
    const F = (t, body) => h('section', {}, h('h3', {}, t), h('p', {}, body));
    sheet.append(h('h2', {}, 'For grown-ups'), F('What this teaches', GROWNUPS.teaches), F('Talk about it', GROWNUPS.ask), F('Away from the screen', GROWNUPS.away), F('The honest log', GROWNUPS.honesty),
      F('Good to know', 'Horizon is a made-up ship, in an orbit like the real space station. The sky pictures in the Moon puzzles are simplified: they show the sky from the equator at the equinox.'), F('Credits', `${GROWNUPS.credits} ${VOICE_CREDIT || ''}`));
    const vk = key({ name: 'voice', label: 'VOICE', icon: 'voice', size: 72, aria: `Voice ${env.S.settings.voice ? 'on' : 'off'}`, onPress: () => { env.update((s) => { s.settings.voice = !s.settings.voice; }); env.hush(); build(); } });
    vk.setAttribute('aria-pressed', env.S.settings.voice ? 'true' : 'false'); vk.style.left = `${w - 10 - inset.right - 72 - 128}px`; vk.style.top = '10px';
    if (!env.S.settings.voice) vk.querySelector('.lens').classList.add('off');
    const back = key({ name: 'back', label: 'BACK', icon: 'back', size: 72, aria: 'Back to the title', onPress: () => env.go('title') }); back.style.left = `${w - 10 - inset.right - 72 - 128 * 2 + 32}px`; back.style.top = '10px'; back.style.left = `${w - 10 - inset.right - 72}px`;
    el.append(h('div', { class: 'layer gbg' }), sheet, bezel(), ...hud(env, { log: false, sound: false }), vk, back);
  };
  build();
  return { el, resize: build };
}
