// S3: the grown-ups note. Not spoken.
import { h, key, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { isCompact, CKW, CKH } from '../layout.js';
import { GROWNUPS } from '../story.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { icon } from '../icons.js';
import { pip } from '../art/figure.js';

export function grownupsScreen(env) {
  const el = h('div', { class: 'screen grownups' }); let page = 0;
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const narrow = w < 520; const sheet = h('div', { class: w >= 700 && !compact ? 'gsheet' : 'gsheet one', style: compact ? { left: px(104 + inset.left), top: px(9 + inset.top), right: px(22 + CKW + 10 + inset.right), bottom: px(9 + inset.bottom) } : { left: px(24 + inset.left), top: px(128), right: px(24 + inset.right), bottom: px(narrow ? 146 + inset.bottom : 24 + inset.bottom) } });
    const ICO = { 'What this teaches': 'facts', 'Talk about it': 'hear', 'Away from the screen': 'look', 'The honest log': 'sign', 'Good to know': 'check', Credits: 'stamp' };
    const F = (t, body) => h('section', {}, h('h3', {}, h('i', { html: icon(ICO[t] || 'check', 20) }), t), h('p', {}, body));
    const secs = [F('What this teaches', GROWNUPS.teaches), F('Talk about it', GROWNUPS.ask), F('Away from the screen', GROWNUPS.away), F('The honest log', GROWNUPS.honesty),
      F('Good to know', 'Horizon is a made-up ship, in an orbit like the real space station. The sky pictures in the Moon puzzles are simplified: they show the sky from the equator at the equinox.'), F('Credits', `${GROWNUPS.credits} ${VOICE_CREDIT || ''}`)];
    const per = compact ? 1 : narrow ? 2 : secs.length; const pages = Math.ceil(secs.length / per); page = Math.min(page, pages - 1);
    sheet.append(h('h2', {}, 'For grown-ups'), h('div', { class: 'gpip', html: pip('idle') }), ...secs.slice(page * per, page * per + per));
    el.append(h('div', { class: 'layer gbg' }), sheet);
    if (narrow || compact) {
      const pv = key({ name: 'gprev', label: 'PAGE', icon: 'back', size: 72, aria: 'Previous page', onPress: () => { page = Math.max(0, page - 1); build(); } }); pv.style.left = px(compact ? w - 22 - inset.right - CKW : 30 + inset.left); pv.style.top = px(compact ? 9 + 2 * (CKH + 7) + inset.top : hh - 132 - inset.bottom); pv.style.opacity = page === 0 ? '.4' : '1';
      const nx = key({ name: 'gnext', label: 'PAGE', icon: 'next', size: 72, aria: 'Next page', onPress: () => { page = Math.min(pages - 1, page + 1); build(); } }); nx.style.left = px(compact ? w - 22 - inset.right - CKW : w - 30 - inset.right - 72); nx.style.top = compact ? px(9 + 3 * (CKH + 7) + inset.top) : pv.style.top; nx.style.opacity = page === pages - 1 ? '.4' : '1';
      el.append(pv, nx, h('div', { class: 'gpage', style: compact ? { left: px(w - 22 - inset.right - CKW - 8), width: px(CKW + 16), top: px(9 + 4 * (CKH + 7) + inset.top), textAlign: 'center' } : { left: '0', right: '0', top: px(hh - 108 - inset.bottom) } }, `${page + 1} of ${pages}`));
    }
    const vk = key({ name: 'voice', label: 'VOICE', icon: 'voice', size: 72, aria: `Voice ${env.S.settings.voice ? 'on' : 'off'}`, onPress: () => { env.update((s) => { s.settings.voice = !s.settings.voice; }); env.hush(); build(); } });
    vk.setAttribute('aria-pressed', env.S.settings.voice ? 'true' : 'false'); if (compact) { vk.style.left = `${w - 22 - inset.right - CKW}px`; vk.style.top = `${9 + inset.top}px`; } else { vk.style.left = `${w - 10 - inset.right - 72 - 128}px`; vk.style.top = '10px'; }
    if (!env.S.settings.voice) vk.querySelector('.lens').classList.add('off');
    const back = key({ name: 'back', label: 'BACK', icon: 'back', size: 72, aria: 'Back to the title', onPress: () => env.go('title') }); back.style.left = `${w - 10 - inset.right - 72 - 128 * 2 + 32}px`; back.style.top = '10px'; back.style.left = `${w - 10 - inset.right - 72}px`; if (compact) { back.style.left = `${w - 22 - inset.right - CKW}px`; back.style.top = `${9 + CKH + 7 + inset.top}px`; } if (compact) { back.style.left = `${w - 22 - inset.right - CKW}px`; back.style.top = `${9 + CKH + 7 + inset.top}px`; }
    el.append(bezel(), ...hud(env, { log: false, sound: false }), vk, back);
  };
  build();
  return { el, resize: build };
}
