// S4: the opening panels. One picture and one spoken line at a time; tap anywhere or press NEXT.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { panelScene } from '../art/panels.js';
import { PROLOGUE, CHAPTERS as ST } from '../story.js';
import { icon } from '../icons.js';
import { textOf } from '../lines.js';
import M from '../measured.json' with { type: 'json' };
import { isCompact, CFONT, CKW, CKH } from '../layout.js';

export function openingScreen(env, { chapter, prologue }) {
  const el = h('div', { class: 'screen opening' });
  const lines = prologue ? PROLOGUE : ST[chapter].intro; let i = Number(arguments[1]?.start || 0); let dead = false; let lastAt = 0;
  const pictureIndex = (n) => (prologue ? [0, 1, 2, 3, 4, 5][n] : n);
  const build = () => {
    const { w, h: hh, inset } = env.size(); const land = w > hh; const line = lines[i]; const compact = isCompact(w, hh);
    el.replaceChildren();
    const art = h('div', { class: 'layer', style: { pointerEvents: 'auto' } }); art.append(panelScene(prologue ? 'deck-four' : chapter, pictureIndex(i), w, hh, env.dpr)); el.append(art, bezel());
    const L = compact ? 104 + inset.left : 10 + inset.left; const B = hh - (compact ? 9 : 10) - inset.bottom; const pw = compact ? w - L - 22 - inset.right : w - 20 - inset.left - inset.right; const text = line.text; const lw = (M.plate26[text] ?? text.length * 13) * (compact ? CFONT / 26 : 1); const rows = Math.max(1, Math.ceil((lw * 1.06) / (pw - 40 - 48 - (compact ? CKW : 84) - 100 + (compact ? 20 : 0))));
    const ph = compact ? Math.max(66, rows * 26 + 16) : Math.max(84, rows * 32 + 38); const plate = h('div', { class: 'plate caption', role: 'status', 'aria-live': 'polite' }, h('button', { type: 'button', class: 'pmark', 'aria-label': 'Hear this line again', 'data-rect': 'plate', onpointerdown: (e) => { e.stopPropagation(); env.say(line); } }, h('span', { html: icon('hear', 30) })), h('span', { class: 'ptext' }, text));
    place(plate, [L, B - ph, pw, ph]); el.append(plate);
    const nx = key({ name: 'next', label: 'NEXT', icon: 'next', size: 84, primary: true, aria: i === lines.length - 1 ? 'Next: start the chapter' : 'Next panel', onPress: advance }); if (compact) { place(nx, [L + pw - CKW - 8, B - ph + (ph - CKH) / 2, CKW, CKH]); plate.style.paddingRight = `${CKW + 18}px`; plate.style.fontSize = `${CFONT}px`; plate.firstChild.style.width = plate.firstChild.style.height = '56px'; } else { nx.style.left = `${L + pw - 84 - 10}px`; nx.style.top = `${B - ph + (ph - 84) / 2}px`; plate.style.paddingRight = '110px'; }
    const dots = h('div', { class: 'pdots' }, ...lines.map((_, k) => h('i', { class: k === i ? 'on' : k < i ? 'was' : '' }))); place(dots, [L, B - ph - 34, pw, 20]); el.append(dots, nx, ...hud(env, { hear: false, log: false }));
    env.plate = text; env.plateLine = line;
    art.addEventListener('pointerdown', () => { if (env.settled) advance(); });
  };
  function advance() {
    if (dead) return; const now = performance.now(); if (now - lastAt < 600) return; lastAt = now; env.hush();
    if (i < lines.length - 1) { i++; build(); env.say(lines[i]); env.moves++; return; }
    env.update((s) => { s.started = true; if (!prologue && !s.seen.intros.includes(chapter)) s.seen.intros.push(chapter); if (prologue && !s.seen.intros.includes('deck-four')) s.seen.intros.push('deck-four'); });
    env.go('board', { chapter: prologue ? 'deck-four' : chapter });
  }
  build(); env.say(lines[0]);
  return { el, resize: build, destroy() { dead = true; } };
}
