// One puzzle: the scene with the console laid over it. The view draws the board; this screen owns everything round it
// (plate, keys, crew, the hint ladder, solving and the Discovery card).
import { h, key, wideKey, bezel, place, px, rectOf } from '../ui.js';
import { hud } from '../hud.js';
import { consoleLayout } from '../layout.js';
import { roomScene } from '../art/rooms.js';
import { figure, pip, bust } from '../art/figure.js';
import { PUZ, chapterOfPuzzle, chapterRow, crewOf, storyOf, nextPuzzle, factsFor, indexInChapter } from '../data.js';
import { HINTS, NOTES } from '../story.js';
import { textOf, fill, as } from '../lines.js';
import { VIEWS } from '../views/index.js';
import M from '../measured.json' with { type: 'json' };
import { icon } from '../icons.js';

const IDLE_MS = 25000;
const prettify = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** Every string this puzzle may put in the plate: used to size the plate once, so the layout never jumps. */
function plateStrings(id) {
  const s = storyOf(id); const out = [];
  const add = (v) => { if (!v) return; if (Array.isArray(v)) v.forEach(add); else out.push(textOf(v)); };
  add(s.hello); add(s.prompt); add(s.prompts); add(s.h1); add(s.h2); add(s.h2s); add(s.solved); add(s.solvedEach); add(s.solvedStages); add(s.solvedDim); add(s.solvedBright); add(s.notes);
  for (const n of Object.values(NOTES)) out.push(textOf(n).replace(/\{\w+\}/g, 'A1'));
  out.push(textOf(HINTS.show));
  return out;
}
export const lineCount = (strings, plateW) => {
  const avail = plateW - 40 - 44; // padding and the speaker mark
  const spare = avail < 400 ? 1.22 : 1.03;
  return Math.max(1, ...strings.map((t) => Math.ceil(((M.plate26[t] ?? t.length * 13) * spare) / avail)));
};

export function puzzleScreen(env, { id }) {
  const P = PUZ[id]; const cid = chapterOfPuzzle(id); const crew = crewOf(cid); const story = storyOf(id); const strings = plateStrings(id);
  const el = h('div', { class: `screen puzzle fam-${P.family}` });
  const cur = env.S.current?.id === id ? env.S.current : null;
  let round = cur?.round || 0; let done = false; let helped = new Set(env.S.solved[id]?.helped || []); let rung = 0; let idleAt = performance.now(); let idleCount = 0; let lastIdle = -1e9;
  let plateLine = null; let plateKind = 'prompt'; let view = null; let L = null; let dead = false; let moves = 0; let audreyState = 'idle'; let busy = false;
  env.mode = null; env.moves = 0;
  const hellos = (env.hellos ||= new Set());

  const ctx = {
    puzzle: P, id, reduced: env.reduced, get round() { return round; }, set round(v) { round = v; },
    plate(line, kind = 'prompt') { plateLine = line; plateKind = line ? kind : 'prompt'; renderPlate(); },
    sfx: (n, a) => env.sounds.play(n, a), say: (l) => env.say(l),
    busy(v) { env.viewBusy = v; },
    moveMade() { moves++; env.moves++; touch(); },
    acted() { touch(); rung = 0; clearPip(); },
    helped(w) { helped.add(w); },
    save(state, extra = {}) { if (done) return; env.update((s) => { s.current = { id, round, state }; s.started = true; Object.assign(s.current, extra); }); },
    solved(made) { solve(made); },
    setAudrey(st) { setAudrey(st); },
    setRound(r) { round = r; renderPlate(); env.update((s) => { if (s.current?.id === id) s.current.round = r; }); },
    placeNote: (k, vars) => ctx.plate(fill(NOTES[k], vars), 'note'),
    env, crew,
  };
  const touch = () => { idleAt = performance.now(); };

  // ---- the parts of the screen
  const bg = h('div', { class: 'layer' }); const strip = h('div', { class: 'topstrip' });
  const boardEl = h('div', { class: 'boardbox' }); const plateEl = h('div', { class: 'plate', role: 'status', 'aria-live': 'polite' });
  const plateText = h('span', { class: 'ptext' }); const mark = h('button', { type: 'button', class: 'pmark', 'aria-label': 'Hear this line again', 'data-rect': 'plate' }, h('span', { html: icon('hear', 30) }));
  plateEl.append(mark, plateText);
  const audreyEl = h('div', { class: 'audrey-fig' }); const bustEl = h('div', { class: 'crewbust' }); const pipEl = h('div', { class: 'pipfloat' });
  const bubble = h('div', { class: 'bubble', style: { display: 'none' } });
  const keys = {
    pip: key({ name: 'pip', label: 'HINT', icon: 'hint', size: 84, aria: 'Hint from Pip', onPress: () => hintPress() }),
    undo: key({ name: 'undo', label: 'UNDO', icon: 'undo', size: 84, aria: 'Undo', repeat: true, onPress: () => { ctx.acted(); view.undo?.(); } }),
    again: key({ name: 'again', label: 'AGAIN', icon: 'again', size: 84, aria: 'Start this puzzle again', onPress: () => { ctx.acted(); view.restart?.(); } }),
  };
  mark.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); speakPlate(); });
  plateText.addEventListener('pointerdown', speakPlate);

  function lampKeys() {
    const row = chapterRow(cid); const out = [];
    row.puzzles.forEach((pid, i) => {
      const k = key({ name: `job:${pid}`, size: 64, aria: `${prettify(pid)}${env.S.solved[pid] ? ', done' : ''}`, cls: `joblamp${env.S.solved[pid] ? ' on' : ''}${pid === id ? ' here' : ''}`, onPress: () => { if (pid !== id) { env.flush(); env.go('puzzle', { id: pid }); } } });
      k.querySelector('.lens').innerHTML = `<b class="num">${i + 1}</b>`; out.push(k);
    });
    return out;
  }

  function renderPlate() {
    const line = plateLine || currentPrompt(); plateText.textContent = textOf(fill(line, {})); plateEl.dataset.kind = plateKind;
    env.plate = plateText.textContent; env.plateLine = line;
  }
  function currentPrompt() { return (story.prompts ? story.prompts[round] : story.prompt) || ''; }
  function speakPlate() { env.say(plateLine || currentPrompt()); }
  function setAudrey(st) { audreyState = st; if (L) audreyEl.innerHTML = figure('audrey', st).replace('<svg ', '<svg style="width:100%;height:100%" '); }

  // ---- layout
  function layout() {
    const { w, h: hh, inset } = env.size(); const land = w > hh;
    const first = consoleLayout(w, hh, { lines: 2, needH: 0, inset }); const lines = lineCount(strings, first.plate[2]);
    L = consoleLayout(w, hh, { lines, needH: view ? view.needH(!land) : 380, inset });
    bg.replaceChildren(roomScene({ chapter: cid, w, h: hh, mode: 'lit', calm: true, dim: 0.4, dpr: env.dpr, seed: 3 }).el);
    place(strip, [0, 0, w, 112 + inset.top]); place(plateEl, L.plate); place(boardEl, L.board);
    place(audreyEl, L.audrey); setAudrey(audreyState);
    place(bustEl, L.bust); bustEl.innerHTML = bust(crew, 'idle');
    for (const [name, r] of Object.entries(L.keys)) place(keys[name] || { style: {} }, r);
    if (keys.primary) place(keys.primary, L.keys.primary);
    plateEl.style.height = `${L.plate[3]}px`; plateEl.style.fontSize = '26px';
    view?.resize({ w: L.board[2], h: L.board[3], portrait: !land });
    renderPlate();
    positionPip();
  }

  // ---- Pip and the hint ladder
  let pipPos = null;
  function positionPip(at) {
    const p = at || pipPos || { x: L.audrey[0] + L.audrey[2] * 0.9, y: L.audrey[1] + 10 };
    pipPos = p; Object.assign(pipEl.style, { left: px(p.x - 36), top: px(p.y - 36), width: '72px', height: '72px', transition: env.reduced ? 'none' : 'left .7s cubic-bezier(.4,0,.2,1), top .7s cubic-bezier(.4,0,.2,1)' });
  }
  function clearPip() { pipEl.classList.remove('wiggle'); pipPos = null; if (L) positionPip(); pipEl.innerHTML = pip('idle'); if (bubble.style.display !== 'none') bubble.style.display = 'none'; }
  function showBubble(who, text) { bubble.style.display = 'flex'; bubble.replaceChildren(h('span', { class: 'bb', html: bust(who, 'glad') })); place(bubble, [L.bust[0] - 6, L.bust[1] - 6, 124, 134]); void text; }
  function hintPress() {
    if (done || busy) return; touch(); rung = Math.min(3, rung + 1);
    const r = rung; const hv = view.hint(r) || {};
    if (hv.x != null) { const b = el.getBoundingClientRect(); pipPos = { x: hv.x - b.left + 38, y: hv.y - b.top - 42 }; positionPip(pipPos); }
    pipEl.innerHTML = pip(r === 1 ? 'point' : 'thinking'); setAudrey('thinking'); setTimeout(() => !done && setAudrey('idle'), 1800);
    if (r === 1) { ctx.plate(story.h1, 'hint'); env.say(story.h1); }
    else {
      helped.add(crew); const vars = hv.vars || {};
      if (r === 2) { const l = fill(story.h2s ? story.h2s[round] : story.h2, vars); ctx.plate(l, 'hint'); env.say(l); } else { const l = as(HINTS.show, crew); ctx.plate(l, 'hint'); env.say(l); }
      showBubble(crew, '');
    }
    ctx.sfx('key');
  }
  function idleLoop() {
    if (dead) return; const t = performance.now();
    if (!done && !busy && !env.mode && !env.reduced && t - idleAt > IDLE_MS && idleCount < 3 && t - lastIdle > 60000 && !document.hidden && rung === 0) {
      idleCount++; lastIdle = t; idleAt = t; const hv = view.hint?.(0);
      if (hv?.x != null) { const b = el.getBoundingClientRect(); positionPip({ x: hv.x - b.left + 38, y: hv.y - b.top - 42 }); }
      pipEl.classList.add('wiggle'); setTimeout(() => pipEl.classList.remove('wiggle'), 900);
    }
    setTimeout(idleLoop, 1500);
  }

  // ---- solving
  function solve(made) {
    if (done) return; done = true; busy = true; const first = !env.S.solved[id];
    const factsNow = factsFor(id, made);
    env.update((s) => {
      const prev = s.solved[id]; const replace = id === 'two-lamps' && prev?.made?.dim && made && made.dim === false;
      if (!prev || replace || !prev.made) s.solved[id] = { made, helped: [...new Set([...(prev?.helped || []), ...helped])] }; else s.solved[id].helped = [...new Set([...prev.helped, ...helped])];
      if (!s.log.some((e) => e.k === 'puzzle' && e.id === id)) s.log.push({ k: 'puzzle', id });
      for (const f of factsNow) if (!s.facts.includes(f.key)) s.facts.push(f.key);
      s.chapter = Math.max(s.chapter, chapterRow(cid) ? chapterRow(cid).n : 1); s.current = null; s.started = true;
    });
    ctx.sfx('solved', cid); setAudrey('glad'); void first;
    const sol = (id === 'two-lamps' ? (made?.dim ? story.solvedDim : story.solvedBright) : story.solvedStages ? story.solvedStages.at(-1) : story.solved) || story.solved;
    const line = id === 'two-lamps' || !story.solvedEach ? sol : story.solved; ctx.plate(line, 'solved'); env.say(line);
    setTimeout(() => { if (!dead) showCard(made, factsNow); }, env.reduced ? 80 : 900);
  }

  function showCard(made, facts) {
    if (dead) return; env.mode = 'discovery'; env.settled = false; ctx.sfx('card'); const log = story.log;
    const { w, h: hh } = env.size(); const land = w > hh; const cw = Math.min(land ? 600 : 640, w - 24); const ch = land ? 340 : 400;
    const card = h('div', { class: 'dcard', role: 'dialog', 'aria-label': 'Discovery', style: { width: px(cw), minHeight: px(ch) } });
    const pic = h('div', { class: 'dpic', html: discoveryPic(id, made) });
    const who = facts[0]?.line.who || crew;
    const list = h('div', { class: 'dfacts' }, ...facts.map((f) => { const b = h('button', { type: 'button', class: 'dfact', 'aria-label': `Hear: ${f.line.text}` }, h('span', { html: icon('hear', 22) }), f.line.text); b.addEventListener('pointerdown', (e) => { e.preventDefault(); env.say(f.line); }); return b; }));
    const entry = h('div', { class: 'dlog' }, h('b', {}, 'LOG'), h('span', {}, fill(log, { route: (made?.legs || []).join(' ') }).text));
    card.append(h('div', { class: 'dbust', html: bust(who, 'glad') }), pic, list, entry);
    const next = nextTarget(); const nj = wideKey({ name: 'nextJob', label: 'NEXT JOB', icon: 'nextJob', primary: true, w: 220, h: 84, aria: next.round ? 'Next job: the night round' : 'Next job', onPress: () => { env.flush(); next.go(); } });
    const ship = wideKey({ name: 'ship', label: 'SHIP', icon: 'shipKey', w: 220, h: 84, aria: 'Back to the ship', onPress: () => { env.flush(); env.go('board', { chapter: cid }); } });
    const keysRow = h('div', { class: 'dkeys' }, nj, ship);
    card.append(keysRow);
    const veil = h('div', { class: 'veil' }, card); el.append(veil); env.say(facts[0]?.line);
    setTimeout(() => { env.settled = true; }, 360);
  }
  function nextTarget() {
    const row = chapterRow(cid); const after = row.puzzles.slice(row.puzzles.indexOf(id) + 1).find((p) => !env.S.solved[p]) || row.puzzles.find((p) => !env.S.solved[p]);
    if (after) return { go: () => env.go('puzzle', { id: after }) };
    if (!env.S.rounds[cid]?.signed) return { round: true, go: () => env.go('round', { chapter: cid }) };
    return { go: () => env.go('board', { chapter: cid }) };
  }

  // ---- build
  el.append(bg, strip, boardEl, h('div', { class: 'crewcol' }, bustEl, audreyEl), bubble, plateEl, bezel());
  view = VIEWS[P.family](ctx);
  boardEl.append(view.el);
  const hudKeys = hud(env, { hear: true, onHear: speakPlate });
  el.append(...hudKeys, ...lampKeys(), keys.pip, keys.undo, keys.again);
  if (view.primary) { keys.primary = key({ name: 'primary', label: view.primary.label, icon: view.primary.icon, size: 84, primary: true, aria: view.primary.aria, onPress: view.primary.onPress }); el.append(keys.primary); }
  el.append(pipEl); pipEl.innerHTML = pip('idle');
  // lamp keys sit left of centre, from x 112
  const placeLamps = () => { const { inset, w } = env.size(); for (const k of el.querySelectorAll('.joblamp')) k.style.display = w < 520 ? 'none' : ''; [...el.querySelectorAll('.joblamp')].forEach((k, i) => { k.style.left = `${112 + inset.left + i * 70}px`; k.style.top = `${14 + inset.top}px`; }); };
  layout(); placeLamps();
  if (cur?.state) view.restore(cur.state);
  if (cur && cur.round) ctx.setRound(cur.round);
  if (!cur) env.update((s) => { s.current = { id, round: 0, state: null }; s.started = true; });
  if (!hellos.has(id) && !env.S.solved[id] && !cur?.state) { hellos.add(id); env.say(story.hello); }
  else env.say(currentPrompt());
  setTimeout(idleLoop, 1500);
  view.afterMount?.();
  return {
    el, view, resize() { layout(); placeLamps(); }, destroy() { dead = true; view.destroy?.(); env.mode = null; env.viewBusy = false; },
    helpers: { get moves() { return moves; }, view },
  };
}

/** A small picture of the thing, for the Discovery card. */
function discoveryPic(id, made) {
  const fam = PUZ[id].family; const col = { wire: '#FFC93C', earth: '#2FD3E6', beads: '#E8B33A', phases: '#BFD8FF', window: '#FFA35C', drift: '#FF6A1F', chart: '#8CF3FF', evidence: '#5BE08A', orbit: '#F0D9A0' }[fam];
  return `<svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true"><circle cx="75" cy="75" r="62" fill="#13214F" stroke="#0A1030" stroke-width="4"/><circle cx="75" cy="75" r="46" fill="${col}" opacity=".18"/><circle cx="75" cy="75" r="${made?.dim ? 18 : 26}" fill="${col}" stroke="#0A1030" stroke-width="4"/><path d="M75 8 v14 M75 128 v14 M8 75 h14 M128 75 h14 M28 28 l10 10 M112 112 l10 10 M122 28 l-10 10 M28 122 l10 -10" stroke="${col}" stroke-width="5" stroke-linecap="round"/></svg>`;
}
