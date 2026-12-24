// What the crew finds, kindly, at the start of the next chapter: a fault to mend together, and a false line to cross out and rewrite.
import { h, key, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { screenLayout } from '../layout.js';
import { roomScene } from '../art/rooms.js';
import { figure, bust } from '../art/figure.js';
import { createMend } from './mend.js';
import { CHAPTERS as ST, ROUND_LOGS, LOOK } from '../story.js';
import { CAST } from '../../../cast.js';
import { textOf, as } from '../lines.js';
import { icon } from '../icons.js';
import { roomFlags } from './round.js';

export function falloutScreen(env, { chapter, then }) {
  const el = h('div', { class: 'screen fallout' }); const story = ST[chapter].round; const crew = ST[chapter].crew; const rd = env.S.rounds[chapter] || { checked: [], fallout: 'fault' }; const scene = rd.fallout;
  const tabs = story.tabs; const fault = tabs.find((t) => t.fault); const left = tabs.filter((t) => !t.fault && !rd.checked.includes(t.id));

  const steps = [];
  if (scene === 'clear') { steps.push({ k: 'line', line: as(LOOK.together, crew) }); for (const t of left) steps.push({ k: 'line', line: { who: 'narrator', text: t.ok }, tab: t.id }); steps.push({ k: 'line', line: as(LOOK.done, crew) }); steps.push({ k: 'correct', newLine: ROUND_LOGS.correctClear }); }
  else {
    steps.push({ k: 'line', line: scene === 'fault-truth' ? story.falloutTruth : story.fallout }); steps.push({ k: 'mend' }); steps.push({ k: 'line', line: story.mend.done });
    for (const t of left) steps.push({ k: 'line', line: { who: 'narrator', text: t.ok }, tab: t.id });
    if (scene === 'fault') steps.push({ k: 'correct', newLine: { who: 'audrey', text: story.correct.newLine } });
  }
  let i = 0; let L = null; let plateText = null; let box = null; let mendUi = null; let strikeDone = false; let waiting = false;
  function finish() {
    env.update((s) => { const r = s.rounds[chapter]; if (r) { r.fallout = 'done'; r.corrected = scene === 'fault' || scene === 'clear'; r.mended = true; } s.pending = null; if (!s.log.some((e) => e.k === 'fix' && e.id === chapter)) s.log.push({ k: 'fix', id: chapter }); });
    env.afterFallout(then, chapter);
  }
  function render() {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); L = screenLayout(w, hh, { lines: 2, needH: 420, inset }); const st = steps[i];
    const room = roomScene({ chapter, w, h: hh, mode: 'night', done: new Set(Object.keys(env.S.solved)), flags: roomFlags(chapter, st.k === 'mend' || i > 1 ? new Set([fault.id]) : new Set()), who: { audrey: 'idle', crew: 'idle' }, dpr: env.dpr, seed: 9 });
    el.append(room.el); const plate = h('div', { class: 'plate', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'pmark', html: icon('hear', 30) }), plateText = h('span', { class: 'ptext' })); place(plate, L.plate); plate.style.fontSize = `${L.fontSize}px`; plate.firstChild.style.width = plate.firstChild.style.height = `${L.mark}px`; el.append(plate);
    const next = key({ name: 'next', cls: 'ukey', label: 'NEXT', icon: 'next', size: 84, primary: true, aria: 'Next', onPress: advance }); place(next, L.keys.primary);
    if (st.k === 'line') { plateText.textContent = textOf(st.line); env.plate = plateText.textContent; el.append(next); if (!waiting) env.say(st.line); }
    else if (st.k === 'mend') { plateText.textContent = story.mend.say; env.plate = story.mend.say; box = h('div', { class: 'mendbox' }); place(box, L.board); mendUi = createMend({ gesture: story.mend.gesture, env, crew, onDone: () => { env.moves++; env.sounds.play('place'); advance(); } }); box.append(mendUi.el); el.append(box); mendUi.resize({ w: L.board[2], h: L.board[3] }); env.mode = 'mend'; if (!waiting) env.say(story.mend.say); }
    else correction(st);
    el.append(bezel(), ...hud(env, { hear: false })); waiting = false;
  }
  function correction(st) {
    env.mode = 'correct'; const line = { who: 'narrator', text: story.correct.strike }; plateText.textContent = line.text; env.plate = line.text; if (!waiting) env.say(line);
    const [bx, by, bw, bh] = L.board; const pw = Math.min(bw - 20, 560); const page = h('div', { class: 'logpage', style: { left: px(bx + (bw - pw) / 2), top: px(by + 20), width: px(pw) } });
    const falseLine = h('div', { class: 'falseline', 'data-rect': 'strike', role: 'button', tabindex: 0, 'aria-label': 'The false line. Drag across it to cross it out.' }, h('span', {}, ROUND_LOGS.claim.text), h('i', { class: 'gold' }));
    page.append(h('h3', {}, 'LOG'), falseLine); el.append(page);
    const newLine = h('div', { class: 'newline' }, st.newLine.text); page.append(newLine);
    let sx = null; const struck = () => { if (strikeDone) return; strikeDone = true; falseLine.classList.add('struck'); env.sounds.play('correct'); setTimeout(() => { newLine.classList.add('show'); env.say(st.newLine); plateText.textContent = st.newLine.text; env.plate = st.newLine.text; env.moves++; setTimeout(() => { const l = as(story.correct.done, crew); plateText.textContent = textOf(l); env.say(l); const nx = key({ name: 'next', label: 'NEXT', icon: 'next', size: 84, primary: true, aria: 'Finish', onPress: advance }); place(nx, L.keys.primary); el.append(nx); env.moves++; }, env.reduced ? 100 : 1400); }, env.reduced ? 50 : 500); };
    falseLine.addEventListener('pointerdown', (e) => { if (strikeDone) return; e.preventDefault(); const b = falseLine.getBoundingClientRect(); sx = e.clientX; const mv = (ev) => { const f = Math.min(1, Math.abs(ev.clientX - sx) / (b.width * 0.6)); falseLine.querySelector('.gold').style.width = `${f * 100}%`; if (f >= 1) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); struck(); } }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  }
  function advance() { env.mode = null; if (i >= steps.length - 1) { finish(); return; } i++; env.moves++; strikeDone = false; render(); }
  env.mode = null; env.moves = 0; render(); env.sounds.play('fallout');
  return { el, resize() { waiting = true; render(); }, destroy() { mendUi?.destroy(); env.mode = null; } };
}
void figure; void bust; void CAST;
