// S23: the ending. Saturn small behind Horizon, Earth ahead; the Ring Report; the stamps; Mommy reads the log and says one true line.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { roomScene } from '../art/rooms.js';
import { bust } from '../art/figure.js';
import { CAST } from '../../../cast.js';
import { ENDING, CHAPTERS as ST } from '../story.js';
import { textOf } from '../lines.js';
import { CREW_IDS, CHAPTER_IDS } from '../save.js';
import { PUZ, storyOf, chapterRow, CHAPTER_NAMES } from '../data.js';
import { puzzlePic } from '../art/pics.js';
import { isCompact, CFONT, CKW, CKH } from '../layout.js';

const L = (id) => ENDING.find((l) => l.id === id);
export function endingScreen(env, props = {}) {
  const el = h('div', { class: 'screen ending' }); let step = Math.max(0, Math.min(3, Number(props?.step) || 0));
  const allSigned = () => CHAPTER_IDS.every((c) => env.S.rounds[c]?.signed);
  const trust = () => (!allSigned() ? L('end-trust-open') : Object.values(env.S.rounds).some((r) => r.corrected) ? L('end-trust-fix') : Object.values(env.S.rounds).some((r) => r.signed === 'truth' && r.checked.length < 3) ? L('end-trust-truth') : L('end-trust-clean'));
  const lines = () => [L('end-1'), L('end-2'), trust(), L('end-5')];
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const line = lines()[step]; const compact = isCompact(w, hh);
    const room = roomScene({ chapter: 'rings', w, h: hh, mode: 'lit', done: new Set(Object.keys(env.S.solved)), flags: { bowOn: true }, who: { audrey: 'glad', crew: 'wave' }, pipState: 'glad', dpr: env.dpr, seed: 8, lift: step >= 3 ? (land ? 0.16 : 0.26) : 0.03 });
    el.append(room.el, bezel());
    const crewIds = ['daddy', 'mia', 'luke', 'mommy'];
    if (step >= 1 && step <= 2) {
      const cw = compact ? w - 104 - 22 - inset.left - inset.right : land ? Math.min(640, w - 60) : Math.min(720, w - 24); const card = h('div', { class: 'reportcard', style: { left: px(compact ? 104 + inset.left : (w - cw) / 2), top: px(compact ? 9 + inset.top : land ? 108 : 116), width: px(cw) } });
      card.append(h('h2', {}, 'Ring Report'), h('p', { class: 'rcount' }, 'Every discovery is in the log.'));
      const thumb = compact ? 44 : Math.max(40, Math.min(58, Math.floor((cw - 56) / 5 - 14)));
      const grid = h('div', { class: 'rgrid' }, ...CHAPTER_IDS.map((cid, i) => h('div', { class: 'rcol' }, h('span', { class: 'rch' }, h('b', {}, String(i + 1)), h('i', {}, CHAPTER_NAMES[cid])), ...chapterRow(cid).puzzles.map((pid) => h('span', { class: `rthumb${env.S.solved[pid] ? '' : ' open'}`, style: { width: px(thumb), height: px(thumb) }, html: puzzlePic(pid, env.S.solved[pid]?.made, thumb), 'aria-label': pid.replace(/-/g, ' ') })))));
      card.append(grid);
      const stamps = h('div', { class: 'stampboard' });
      for (const c of [...crewIds, 'audrey']) { const inked = c === 'audrey' || Boolean(env.S.ink?.[c]) || Object.values(env.S.stamps).some((s) => s[c]); const b = h('button', { type: 'button', class: `stamp${inked ? ' inked' : ''}`, 'data-rect': `stamp:${c}`, 'aria-label': `${CAST[c].name}'s stamp, ${inked ? 'inked' : 'blank. Press to ink.'}`, html: inked ? `<b>${CAST[c].name}</b>` : bust(c, 'idle').replace('class="bust"', 'class="bust sm"') });
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (inked) return; env.update((s) => { (s.ink ||= {})[c] = true; for (const p of Object.keys(s.solved)) if (s.solved[p].helped.includes(c)) (s.stamps[p] ||= {})[c] = true; }); env.sounds.play('stamp'); build(); }); stamps.append(b); }
      card.append(stamps); el.append(card);
    }
    const ph = compact ? 66 : step >= 3 ? 78 : 90; const kw = compact ? 232 : 290; const kh = compact ? CKH : 84; const keyY = hh - (compact ? 9 : 10) - inset.bottom - kh;
    const plate = h('div', { class: 'plate', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'ptext' }, textOf(line)));
    if (compact) { plate.style.fontSize = `${CFONT}px`; if (step < 3) place(plate, [104 + inset.left, hh - 9 - inset.bottom - ph, w - 104 - 22 - inset.left - inset.right - CKW - 10, ph]); else place(plate, [104 + inset.left, keyY - 8 - ph, w - 104 - 22 - inset.left - inset.right, ph]); } else if (step < 3) { place(plate, [10 + inset.left, hh - 10 - inset.bottom - ph, w - 20 - inset.left - inset.right - 110, ph]); } else { const pw = Math.min(w - 20, 760); place(plate, [(w - pw) / 2, keyY - 12 - ph, pw, ph]); }
    el.append(plate);
    if (step < 3) { const nx = key({ name: 'next', label: 'NEXT', icon: 'next', size: 84, primary: true, aria: 'Next', onPress: () => { step++; env.moves++; build(); env.say(lines()[step]); } }); if (compact) place(nx, [w - 22 - inset.right - CKW, hh - 9 - inset.bottom - CKH, CKW, CKH]); else { nx.style.left = `${w - 10 - inset.right - 84}px`; nx.style.top = `${hh - 10 - inset.bottom - 87}px`; } el.append(nx); }
    else {
      const mk = (name, label, ic, fn) => wideKey({ name, label, icon: ic, w: kw, h: kh, onPress: fn });
      const ks = [mk('lookAround', 'LOOK AROUND', 'look', () => env.go('hall')), mk('workshop', 'SKY WORKSHOP', 'workshop', () => env.go('workshop'))];
      ks.forEach((k, i) => place(k, [(compact ? 104 + inset.left + 4 : (w - (kw * 2 + 20)) / 2) + i * (kw + 20), keyY, kw, kh])); el.append(...ks);
    }
    el.append(...hud(env, { hear: false })); env.plate = textOf(line);
  };
  build(); env.say(lines()[step]); if (step === 0) env.sounds.play('ending'); void ST; void PUZ; void storyOf; void CREW_IDS;
  return { el, resize: build };
}
