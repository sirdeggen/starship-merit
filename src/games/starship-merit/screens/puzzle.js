// One puzzle: the scene with the console laid over it. The view draws the board; this screen owns everything round it
// (plate, keys, crew, the hint ladder, solving and the Discovery card).
import { h, key, wideKey, bezel, place, px, rectOf } from '../ui.js';
import { hud, HUD_EDGE } from '../hud.js';
import { consoleLayout, compactLayout, isCompact, CFONT, CKH, uiScale } from '../layout.js';
import { roomScene } from '../art/rooms.js';
import { figure, pip, bust } from '../art/figure.js';
import { PUZ, chapterOfPuzzle, chapterRow, crewOf, storyOf, nextPuzzle, factsFor, indexInChapter } from '../data.js';
import { HINTS, NOTES } from '../story.js';
import { textOf, fill, as } from '../lines.js';
import { VIEWS } from '../views/index.js';
import M from '../measured.json' with { type: 'json' };
import { icon } from '../icons.js';
import { puzzlePic } from '../art/pics.js';
import { spaceBackdrop } from '../art/space.js';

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
/** fs: the font size the plate is set in (26 px is what the widths were measured at); the padding and the speaker mark grow with it above 26. */
export const lineCount = (strings, plateW, fs = 26) => {
  const avail = plateW - (40 + 44) * Math.max(1, fs / 26) - (fs < 26 ? 8 : 0); // padding and the speaker mark
  const spare = avail < 400 ? 1.22 : 1.03;
  return Math.max(1, ...strings.map((t) => Math.ceil(((M.plate26[t] ?? t.length * 13) * (fs / 26) * spare) / avail)));
};

export function puzzleScreen(env, { id }) {
  const P = PUZ[id]; const cid = chapterOfPuzzle(id); const crew = crewOf(cid); const story = storyOf(id); const strings = plateStrings(id);
  const el = h('div', { class: `screen puzzle fam-${P.family}` });
  const draft = env.S.drafts?.[id]; const cur = env.S.current?.id === id ? env.S.current : draft ? { id, round: draft.round, state: draft.state } : null;
  let round = cur?.round || 0; let done = false; let helped = new Set(env.S.solved[id]?.helped || []); let rung = 0; let idleAt = performance.now(); let idleCount = 0; let lastIdle = -1e9;
  let plateLine = null; let plateKind = 'prompt'; let view = null; let L = null; let dead = false; let moves = 0; let audreyState = 'idle'; let busy = false;
  env.mode = null; env.moves = 0;
  const hellos = (env.hellos ||= new Set());

  const ctx = {
    puzzle: P, id, reduced: env.reduced, get round() { return round; }, set round(v) { round = v; },
    plate(line, kind = 'prompt') { plateLine = line; plateKind = line ? kind : 'prompt'; renderPlate(); },
    sfx: (n, a) => env.sounds.play(n, a), say: (l) => env.say(l),
    busy(v) { env.viewBusy = v; },
    hum(on, short) { env.sounds.hum(on, short); },
    moveMade() { moves++; env.moves++; touch(); },
    acted() { touch(); rung = 0; clearPip(); },
    helped(w) { helped.add(w); },
    save(state, extra = {}) { if (done) return; env.update((s) => { if (!s.solved[id]) { s.current = { id, round, state }; Object.assign(s.current, extra); } s.started = true; (s.drafts ||= {})[id] = { round, state }; }); },
    solved(made) { solve(made); },
    setAudrey(st) { setAudrey(st); },
    setRound(r) { round = r; renderPlate(); env.update((s) => { if (s.current?.id === id) s.current.round = r; if (s.drafts?.[id]) s.drafts[id].round = r; }); },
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
    pip: key({ name: 'pip', cls: 'ukey', label: 'HINT', icon: 'hint', size: 84, aria: 'Hint from Pip', onPress: () => hintPress() }),
    undo: key({ name: 'undo', cls: 'ukey', label: 'UNDO', icon: 'undo', size: 84, aria: 'Undo', repeat: true, onPress: () => { ctx.acted(); view.undo?.(); } }),
    again: key({ name: 'again', cls: 'ukey', label: 'AGAIN', icon: 'again', size: 84, aria: 'Start this puzzle again', onPress: () => { ctx.acted(); view.restart?.(); } }),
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
  const restPose = () => { const { w, h: hh } = env.size(); return w > hh ? 'lean' : 'idle'; };
  function setAudrey(st) { audreyState = st; if (L) audreyEl.innerHTML = figure('audrey', st).replace('<svg ', '<svg style="width:100%;height:100%" '); }

  // ---- layout
  function layout() {
    const { w, h: hh, inset } = env.size(); const land = w > hh; const compact = isCompact(w, hh);
    if (compact) return layoutCompact(w, hh, inset);
    strip.style.display = ''; bustEl.style.display = '';
    const sc = uiScale(w, hh); const first = consoleLayout(w, hh, { lines: 2, needH: 0, inset, scale: sc }); const lines = lineCount(strings, first.plate[2], 26 * sc);
    L = consoleLayout(w, hh, { lines, needH: view ? view.needH(!land) : 380, inset, scale: sc });
    drawBackdrop(w, hh);
    place(strip, [0, 0, w, Math.round(122 * sc) + inset.top]); place(plateEl, L.plate); place(boardEl, view?.fullBleed ? [0, 0, w, hh] : L.board);
    place(audreyEl, L.audrey); setAudrey(audreyState === 'idle' || audreyState === 'lean' ? restPose() : audreyState);
    place(bustEl, L.bust); bustEl.innerHTML = w < 520 ? bust(crew, 'idle').replace('class="bust"', 'class="bust sm"') : bust(crew, 'idle');
    for (const [name, r] of Object.entries(L.keys)) place(keys[name] || { style: {} }, r);
    if (keys.primary) place(keys.primary, L.keys.primary);
    plateEl.style.height = `${L.plate[3]}px`; plateEl.style.fontSize = `${26 * sc}px`; mark.style.width = mark.style.height = `${Math.round(60 * sc)}px`;
    hudKeys.place();
    view?.fullBleed ? view.resize({ w, h: hh, portrait: !land, safe: [L.board[0], L.board[1], L.board[2], L.board[3]] }) : view?.resize({ w: L.board[2], h: L.board[3], portrait: !land });
    renderPlate();
    if (rung === 0) pipPos = null; // Pip goes back to its rest place when the window changes shape
    positionPip();
  }
  /** A phone on its side: words along the top, a rail of keys at each side, the board in the middle. */
  function layoutCompact(w, hh, inset) {
    strip.style.display = 'none';
    const probe = compactLayout(w, hh, { lines: 2, primary: Boolean(keys.primary), inset }); const lines = lineCount(strings, probe.plate[2], CFONT);
    L = compactLayout(w, hh, { lines, primary: Boolean(keys.primary), inset });
    drawBackdrop(w, hh);
    place(plateEl, L.plate); place(boardEl, view?.fullBleed ? [0, 0, w, hh] : L.board);
    place(audreyEl, L.audrey); setAudrey(audreyState === 'idle' || audreyState === 'lean' ? restPose() : audreyState);
    place(bustEl, L.bust); bustEl.style.display = 'none'; bustEl.innerHTML = bust(crew, 'idle').replace('class="bust"', 'class="bust sm"');
    for (const name of ['pip', 'undo', 'again', 'primary']) if (keys[name]) place(keys[name], L.keys[name]);
    plateEl.style.height = `${L.plate[3]}px`; plateEl.style.fontSize = `${CFONT}px`; mark.style.width = mark.style.height = '56px';
    hudKeys.place(L.keys);
    view?.fullBleed ? view.resize({ w, h: hh, portrait: false, compact: true, safe: [...L.board] }) : view?.resize({ w: L.board[2], h: L.board[3], portrait: false, compact: true });
    renderPlate();
    if (rung === 0) pipPos = null; // Pip goes back to its rest place when the window changes shape
    positionPip();
  }
  function drawBackdrop(w, hh) {
    if (P.family === 'orbit') { bg.replaceChildren(); const sky = h('div', { class: 'layer' }); bg.append(sky); spaceBackdrop(sky, { seed: 19, w, h: hh, sky: ['#04061A', '#0E1A4A'], dpr: env.dpr, drift: !env.reduced, neb: [{ x: w * 0.7, y: hh * 0.3, size: Math.max(w, hh) * 0.9, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.55 }, { x: w * 0.2, y: hh * 0.8, size: Math.max(w, hh) * 0.6, a: '#1B2A66', b: '#2FD3E6', c: '#6A4CC0', o: 0.4 }] }); }
    else bg.replaceChildren(roomScene({ chapter: cid, w, h: hh, mode: 'lit', calm: true, dim: 0.4, dpr: env.dpr, seed: 3, noWindow: cid === 'moonlight' && ['earth', 'phases', 'window', 'beads'].includes(P.family) }).el);
  }

  // ---- Pip and the hint ladder
  let pipPos = null;
  function positionPip(at) {
    const p = at || pipPos || (L.compact ? { x: L.bust[0] + L.bust[2] / 2, y: L.bust[1] + L.bust[3] / 2 + 4 } : { x: L.audrey[0] + L.audrey[2] * 0.9, y: L.audrey[1] + 10 });
    pipPos = p; Object.assign(pipEl.style, { left: px(p.x - 36), top: px(p.y - 36), width: '72px', height: '72px', transition: env.reduced ? 'none' : 'left .7s cubic-bezier(.4,0,.2,1), top .7s cubic-bezier(.4,0,.2,1)' });
  }
  function clearPip() { pipEl.classList.remove('wiggle'); pipPos = null; if (L) positionPip(); pipEl.innerHTML = pip('idle'); if (bubble.style.display !== 'none') bubble.style.display = 'none'; }
  function showBubble(who, text) { bubble.style.display = 'flex'; bubble.replaceChildren(h('span', { class: 'bb', html: bust(who, 'glad') })); { const sm = L.bust[2] < 100; place(bubble, L.compact ? [L.bust[0] - 4, L.bust[1] - 4, L.bust[2] + 8, L.bust[3] + 8] : sm ? [L.bust[0] - 6, L.bust[1] - 6, 96, 96] : [L.bust[0] - 6, L.bust[1] - 6, 124, 134]); } void text; }
  function hintPress() {
    if (done || busy) return; touch(); rung = Math.min(3, rung + 1);
    const r = rung; const hv = view.hint(r) || {};
    if (hv.x != null) { const b = el.getBoundingClientRect(); pipPos = { x: hv.x - b.left + 38, y: hv.y - b.top - 42 }; positionPip(pipPos); }
    pipEl.innerHTML = pip(r === 1 ? 'point' : 'thinking'); setAudrey('thinking'); setTimeout(() => !done && setAudrey(restPose()), 1800);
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
    const idleMs = id === 'lamp-on' && !env.S.solved[id] ? 8000 : IDLE_MS;
    if (!done && !busy && !env.mode && !env.reduced && t - idleAt > idleMs && idleCount < 3 && t - lastIdle > 60000 && !document.hidden && rung === 0) {
      idleCount++; lastIdle = t; idleAt = t; const hv = view.hint?.(0);
      if (hv?.x != null) { const b = el.getBoundingClientRect(); positionPip({ x: hv.x - b.left + 38, y: hv.y - b.top - 42 }); }
      pipEl.classList.add('wiggle'); setTimeout(() => pipEl.classList.remove('wiggle'), 900); view.demo?.();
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
      s.chapter = Math.max(s.chapter, chapterRow(cid) ? chapterRow(cid).n : 1); s.current = null; if (s.drafts) delete s.drafts[id]; s.started = true;
    });
    ctx.sfx('solved', cid); setAudrey('glad'); void first; if (!env.reduced) el.append(h('div', { class: 'bloom' }));
    const sol = (id === 'two-lamps' ? (made?.dim ? story.solvedDim : story.solvedBright) : story.solvedStages ? story.solvedStages.at(-1) : story.solved) || story.solved;
    const line = id === 'two-lamps' || !story.solvedEach ? sol : story.solved; ctx.plate(line, 'solved'); env.say(line);
    setTimeout(() => { if (!dead) showCard(made, factsNow); }, env.reduced ? 80 : 1600);
  }

  let cardEl = null;
  const sizeCard = () => { if (!cardEl) return; cardEl.closest('.veil')?.remove(); cardEl = null; showCard(...cardArgs, true); }; // the card is drawn again for the new window shape
  let cardArgs = null;
  function showCard(made, facts, quiet = false) {
    if (dead) return; cardArgs = [made, facts]; el.classList.add('carding'); env.mode = 'discovery'; env.settled = false; if (!quiet) ctx.sfx('card'); const log = story.log;
    const { w, h: hh } = env.size(); const land = w > hh; const cw = isCompact(w, hh) ? w - 94 - 22 : Math.min(land ? 940 : 700, w - 24);
    const card = h('div', { class: `dcard${land ? '' : ' port'}`, role: 'dialog', 'aria-label': 'Discovery', style: { width: px(cw) } });
    const pic = h('div', { class: 'dpic', html: puzzlePic(id, made, land ? 190 : 170) });
    const who = facts[0]?.line.who || crew;
    const list = h('div', { class: 'dfacts' }, ...facts.map((f) => { const b = h('button', { type: 'button', class: 'dfact', 'aria-label': `Hear: ${f.line.text}` }, h('span', { html: icon('hear', 22) }), f.line.text); b.addEventListener('pointerdown', (e) => { e.preventDefault(); env.say(f.line); }); return b; }));
    const entry = h('div', { class: 'dlog' }, h('b', {}, 'LOG'), h('span', {}, fill(log, { route: (made?.legs || []).join(' ') }).text));
    cardEl = card; card.append(h('div', { class: 'dbust', html: bust(who, 'glad') }), pic, list, entry);
    const next = nextTarget(); const cmp = isCompact(w, hh);
    const nj = cmp ? key({ name: 'nextJob', label: 'NEXT', icon: 'nextJob', size: 84, primary: true, aria: next.round ? 'Next job: the night round' : 'Next job', onPress: () => { env.flush(); next.go(); } })
      : wideKey({ name: 'nextJob', label: 'NEXT JOB', icon: 'nextJob', primary: true, w: 220, h: 84, aria: next.round ? 'Next job: the night round' : 'Next job', onPress: () => { env.flush(); next.go(); } });
    const ship = cmp ? key({ name: 'ship', label: 'SHIP', icon: 'shipKey', size: 84, aria: 'Back to the ship', onPress: () => { env.flush(); env.go('board', { chapter: cid }); } })
      : wideKey({ name: 'ship', label: 'SHIP', icon: 'shipKey', w: 220, h: 84, aria: 'Back to the ship', onPress: () => { env.flush(); env.go('board', { chapter: cid }); } });
    if (cmp) for (const k of [nj, ship]) k.style.position = 'relative';
    const keysRow = h('div', { class: 'dkeys' }, nj, ship);
    card.append(keysRow);
    const veil = h('div', { class: 'veil dveil' }, card); el.append(veil); if (!quiet) env.say(facts[0]?.line);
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
  if (view.primary) { keys.primary = key({ name: 'primary', cls: 'ukey', label: view.primary.label, icon: view.primary.icon, size: 84, primary: true, aria: view.primary.aria, onPress: view.primary.onPress }); el.append(keys.primary); }
  el.append(pipEl); pipEl.innerHTML = pip('idle');
  // lamp keys sit left of centre, from x 112
  const placeLamps = () => { const { inset, w } = env.size(); for (const k of el.querySelectorAll('.joblamp')) k.style.display = w < 520 || isCompact(w, env.size().h) ? 'none' : ''; [...el.querySelectorAll('.joblamp')].forEach((k, i) => { k.style.left = `${HUD_EDGE + Math.round(72 * uiScale(w, env.size().h)) + 18 + inset.left + i * 70}px`; k.style.top = `${14 + inset.top + Math.round((Math.round(72 * uiScale(w, env.size().h)) - 72) / 2)}px`; }); };
  layout(); placeLamps();
  if (cur?.state) view.restore(cur.state);
  if (cur && cur.round) ctx.setRound(cur.round);
  if (!env.S.solved[id] && (!cur || env.S.current?.id !== id)) env.update((s) => { s.current = { id, round: cur?.round || 0, state: cur?.state || null }; s.started = true; });
  if (!hellos.has(id) && !env.S.solved[id] && !cur?.state) { hellos.add(id); env.say(story.hello); }
  else env.say(currentPrompt());
  setTimeout(idleLoop, 1500);
  view.afterMount?.();
  return {
    el, view, resize() { layout(); placeLamps(); sizeCard(); }, destroy() { dead = true; env.sounds.hum(false); view.destroy?.(); env.mode = null; env.viewBusy = false; },
    helpers: { get moves() { return moves; }, view },
  };
}

