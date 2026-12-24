// The night round: nobody is looking. She checks what she likes, signs what she did, and the log says what is true.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { consoleLayout, compactLayout, isCompact, CFONT, uiScale } from '../layout.js';
import { roomScene } from '../art/rooms.js';
import { figure, pip } from '../art/figure.js';
import { outcome } from '../rules/round.js';
import { createMend } from './mend.js';
import { CHAPTERS as ST, ROUND_CARDS } from '../story.js';
import { CHAPTERS, chapterRow } from '../data.js';
import { textOf, fill, as } from '../lines.js';
import { icon } from '../icons.js';
import { CHAPTER_IDS } from '../save.js';
import M from '../measured.json' with { type: 'json' };

export const roomFlags = (cid, done) => ({ drip: cid === 'deck-four' && !done.has('wheel'), dew: cid === 'moonlight' && !done.has('seal'), bowOn: cid === 'rings' && done.has('bow') });

/** The three tab lamps on the wall, each a 72 px lens with its name on a plate. */
export function tabLamps(el, room, spots, tabs, checked, onTap) {
  tabs.forEach((t, i) => {
    const sp = spots[`tab:${t.id}`]; if (!sp) return; const on = checked.has(t.id);
    const bw = Math.max(sp[2] + 20, 84); const bh = Math.max(sp[3] + 20, 84); const cx = sp[0] + sp[2] / 2; const cy = Math.max(200, sp[1] + sp[3] / 2);
    const k = h('button', { type: 'button', class: `tablamp${on ? ' on' : ''}`, 'data-rect': `tab:${t.id}`, 'aria-label': `${t.name}${on ? ', checked' : ', not checked yet'}`, style: { left: px(cx - bw / 2), top: px(cy - bh / 2), width: px(bw), height: px(bh) } },
      h('span', { class: 'tbadge', html: on ? icon('check', 26) : '' }), h('span', { class: 'tname', style: { top: px(bh + 4 + (i % 2) * 24) } }, t.name));
    k.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(t); }); el.append(k);
  });
}

export function roundScreen(env, { chapter }) {
  const el = h('div', { class: 'screen round' }); const story = ST[chapter].round; const tabs = story.tabs; const crew = ST[chapter].crew;
  const saved = env.S.current?.id === `round:${chapter}` ? env.S.current.state : null;
  let checked = new Set(saved?.checked || []); let phase = saved?.phase || 'tabs'; let mendUi = null; let overlay = null; let dead = false; let L = null; let plateText = null; let plateLine = null;
  env.mode = null; env.moves = 0;
  const save = () => env.update((s) => { s.current = { id: `round:${chapter}`, round: 0, state: { phase, checked: [...checked], signedPending: false } }; s.started = true; });
  const setPlate = (line) => { plateLine = line; if (plateText) plateText.textContent = textOf(line); env.plate = textOf(line); env.plateLine = line; };

  function build() {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); overlay = null;
    const first = consoleLayout(w, hh, { lines: 2, needH: 0, inset }); const strs = [textOf(ROUND_CARDS.checking), ...tabs.flatMap((t) => [t.ok, t.found, t.fixed].filter(Boolean).map((x) => textOf(x))), textOf({ text: story.mend.say })]; const availW = first.plate[2] - 40 - 44 - (w < 520 ? 0 : 96);
    const compact = isCompact(w, hh);
    if (compact) { const cw0 = compactLayout(w, hh, { lines: 2, primary: false, inset }).plate[2]; const av = cw0 - 40 - 44 - 8 - 56; L = compactLayout(w, hh, { lines: Math.max(1, ...strs.map((t) => Math.ceil(((M.plate26[t] ?? t.length * 13) * (CFONT / 26) * 1.12) / av))), primary: false, inset }); }
    else { const sc = uiScale(w, hh); L = consoleLayout(w, hh, { lines: Math.max(2, ...strs.map((t) => Math.ceil(((M.plate26[t] ?? t.length * 13) * 1.05 * sc) / (availW - (40 + 44 + 96) * (sc - 1))))), needH: 440, inset, scale: sc }); L.fontSize = 26 * sc; L.mark = Math.round(60 * sc); }
    const done = new Set([...checked]); const room = roomScene({ chapter, w, h: hh, mode: 'night', done: new Set(Object.keys(env.S.solved)), flags: roomFlags(chapter, done), dpr: env.dpr, seed: 9, who: w < 520 ? {} : { audrey: 'idle' }, pipState: 'sleepy' });
    el.append(room.el); tabLamps(el, room, room.spots, tabs, checked, onTab);
    const plate = h('div', { class: 'plate', role: 'status', 'aria-live': 'polite' }); const mark = h('button', { type: 'button', class: 'pmark', 'aria-label': 'Hear this line again', 'data-rect': 'plate', onpointerdown: (e) => { e.preventDefault(); env.say(plateLine); } }, h('span', { html: icon('hear', 30) }));
    plateText = h('span', { class: 'ptext' }); const lamps = h('span', { class: 'rlamps' }, ...tabs.map((t) => h('i', { class: checked.has(t.id) ? 'on' : '' })));
    plate.append(mark, plateText, lamps); place(plate, L.plate); plate.style.fontSize = compact ? `${CFONT}px` : `${L.fontSize}px`; mark.style.width = mark.style.height = compact ? '56px' : `${L.mark}px`; el.append(plate);
    const sign = key({ name: 'sign', cls: 'ukey', label: 'SIGN', icon: 'sign', size: 84, primary: true, aria: 'Sign the round', onPress: onSign }); place(sign, compact ? L.keys.pip : L.keys.primary); el.append(sign, bezel(), ...hud(env, { hear: false }));
    setPlate(plateLine || (checked.size ? ROUND_CARDS.checking : ROUND_CARDS.checking));
    if (phase === 'mend') openMend(tabs.find((t) => t.fault), true); else if (phase === 'card') openCard(); else if (phase === 'again') openAgain();
  }
  function onTab(t) {
    if (phase !== 'tabs' || checked.has(t.id)) { if (checked.has(t.id)) { setPlate(t.fault ? t.fixed : t.ok); env.say(t.fault ? t.fixed : t.ok); } return; }
    env.moves++; env.sounds.play('tab');
    if (t.fault) { setPlate(t.found); env.say(t.found); phase = 'mend'; save(); openMend(t); return; }
    checked.add(t.id); setPlate(t.ok); env.say(t.ok); save(); build();
  }
  function openMend(t, resume) {
    const box = h('div', { class: 'mendbox' }); place(box, L.board); el.append(box); env.mode = 'mend'; el.classList.add('mending');
    mendUi = createMend({ gesture: story.mend.gesture, env, crew: null, onDone: () => { checked.add(t.id); phase = 'tabs'; env.mode = null; el.classList.remove('mending'); setPlate(t.fixed); env.say(t.fixed); env.moves++; save(); build(); } });
    box.append(mendUi.el); mendUi.resize({ w: L.board[2], h: L.board[3] }); setPlate({ who: 'narrator', text: story.mend.say }); if (resume) env.say(story.mend.say);
  }
  function onSign() {
    if (phase !== 'tabs') return; env.sounds.play('stamp'); env.moves++;
    if (checked.size >= 3) return finalize('all');
    phase = 'card'; save(); openCard();
  }
  function lampsRow(n) { return `<span class="clamps">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; }
  function openCard() {
    const k = checked.size; env.mode = 'sign'; const { w, h: hh } = env.size(); const land = w > hh; const veil = h('div', { class: 'veil' }); overlay = veil; el.append(veil);
    const truth = ROUND_CARDS.truth[k]; const claim = ROUND_CARDS.claim; let pickedId = null; let pickedAt = 0;
    const mk = (id, line, n) => { const b = h('button', { type: 'button', class: 'pcard', 'data-rect': `card:${id}`, 'aria-label': `${textOf(line)}. Press once to hear, again to choose.`, html: `<span class="plog">${lampsRow(n)}<b>${textOf(line)}</b></span>` }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (pickedId === id && performance.now() - pickedAt > 900) { choose(id); return; } if (pickedId === id) return; pickedId = id; pickedAt = performance.now(); for (const c of veil.querySelectorAll('.pcard')) c.classList.toggle('picked', c === b); env.say(line); env.sounds.play('lift'); }); return b; };
    const truthCard = mk('truth', truth, k); const claimCard = mk('claim', claim, 3);
    const order = story.truthSide === 'left' ? [truthCard, claimCard] : [claimCard, truthCard];
    const card = h('div', { class: `signcard${land ? '' : ' tall'}`, role: 'dialog', 'aria-label': ROUND_CARDS.ask }, h('h2', {}, ROUND_CARDS.ask), h('div', { class: 'pcards' }, ...order), h('div', { class: 'pipcorner', html: pip('thinking') }));
    veil.append(card); env.say({ who: 'narrator', text: ROUND_CARDS.ask }); setPlate({ who: 'narrator', text: ROUND_CARDS.ask });
    function choose(id) {
      env.moves++; veil.remove(); overlay = null; env.mode = null;
      if (id === 'claim') return finalize('claim');
      phase = 'again'; save(); openAgain();
    }
  }
  function openAgain() {
    env.mode = 'again'; const veil = h('div', { class: 'veil' }); overlay = veil; el.append(veil);
    const card = h('div', { class: 'againcard', role: 'dialog', 'aria-label': ROUND_CARDS.again }, h('div', { class: 'pipbig', html: pip('point') }), h('p', {}, ROUND_CARDS.again),
      wideKey({ name: 'checkIt', label: 'CHECK IT', icon: 'check', primary: true, w: 260, h: isCompact(env.size().w, env.size().h) ? 60 : 84, onPress: () => { veil.remove(); overlay = null; env.mode = null; phase = 'tabs'; env.moves++; save(); setPlate(ROUND_CARDS.checking); } }),
      wideKey({ name: 'leaveIt', label: 'LEAVE IT', icon: 'leave', w: 260, h: isCompact(env.size().w, env.size().h) ? 60 : 84, onPress: () => { veil.remove(); overlay = null; env.mode = null; env.moves++; finalize('truth'); } }));
    for (const k of card.querySelectorAll('.wide')) k.style.position = 'relative';
    veil.append(card); env.say({ who: 'narrator', text: ROUND_CARDS.again }); setPlate({ who: 'narrator', text: ROUND_CARDS.again });
  }
  function finalize(branch) {
    const o = outcome(chapter, checked, branch); const idx = CHAPTER_IDS.indexOf(chapter); const next = CHAPTER_IDS[idx + 1] || null;
    env.update((s) => {
      s.rounds[chapter] = { checked: [...checked], signed: branch, claimed: Boolean(o.claimed), fallout: o.scene || null, corrected: false, mended: checked.has(tabs.find((t) => t.fault).id) };
      if (!s.log.some((e) => e.k === 'round' && e.id === chapter)) s.log.push({ k: 'round', id: chapter });
      if (checked.has(tabs.find((t) => t.fault).id) && !s.log.some((e) => e.k === 'fix' && e.id === chapter)) s.log.push({ k: 'fix', id: chapter });
      s.current = null; s.pending = o.scene ? { kind: 'fallout', chapter } : s.pending; if (next) s.chapter = Math.max(s.chapter, idx + 2);
    });
    env.sounds.play('log'); phase = 'done'; env.finishRound(chapter);
  }
  build();
  if (!saved) { env.say([story.leave, { who: 'narrator', text: story.start }]); setPlate({ who: 'narrator', text: story.start }); save(); }
  return { el, resize: build, destroy() { dead = true; mendUi?.destroy(); env.mode = null; }, helpers: { get dead() { return dead; } } };
}
void CHAPTERS; void chapterRow; void fill; void as; void figure;
