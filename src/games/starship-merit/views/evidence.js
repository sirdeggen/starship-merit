// The evidence bench: three tools, six samples, trays with rule cards. Looks never decide; tests do.
import { h, px } from '../ui.js';
import { NOTES } from '../story.js';
import { fill } from '../lines.js';

const INK = '#0A1030';
const TESTS = { floats: (m) => m === 'ice' || m === 'pumice', melts: (m) => m === 'ice', magnet: (m) => m === 'iron' };
const TOOL = { tank: 'floats', heat: 'melts', magnet: 'magnet' };
const WORD = { floats: ['Floats', 'Sinks'], melts: ['Melts', 'Stays'], magnet: ['Sticks', 'Falls away'] };
const COL = { white: ['#FFFFFF', '#D8E2EE'], grey: ['#A8B0BC', '#6E7686'], brown: ['#B07A55', '#6E4630'] };
const MAT_NAMES = { s: 'sample' };

function lump(shape, color, s) {
  const [a, b] = COL[color]; const id = `l${Math.random().toString(36).slice(2, 7)}`;
  const path = shape === 'chunk' ? 'M-30 -16 L-8 -32 L22 -26 L34 -2 L24 24 L-14 30 L-34 10Z' : shape === 'flake' ? 'M-34 4 L-18 -20 L10 -28 L34 -10 L26 6 L-6 20 L-26 18Z' : 'M-24 0 Q-26 -24 0 -26 Q26 -24 26 2 Q24 26 -2 26 Q-26 24 -24 0Z';
  return `<svg viewBox="-42 -38 84 76" width="${s}" height="${s * 0.9}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="${path}" fill="url(#${id})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-20 -12 L-6 -24 L10 -20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle cx="8" cy="8" r="3" fill="${INK}" opacity=".25"/><circle cx="-12" cy="12" r="2.2" fill="${INK}" opacity=".2"/></svg>`;
}
const toolSvg = (t) => ({
  tank: `<svg viewBox="0 0 160 110" width="100%" height="100%"><rect x="6" y="8" width="148" height="94" rx="12" fill="#CFEFFF" fill-opacity=".25" stroke="${INK}" stroke-width="4"/><path d="M10 40 Q40 32 80 40 T150 40 V98 H10Z" fill="#2FA8E0" opacity=".85"/><path d="M10 40 Q40 32 80 40 T150 40" fill="none" stroke="#BFEFFF" stroke-width="3"/><path d="M24 20 V90" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/></svg>`,
  heat: `<svg viewBox="0 0 160 110" width="100%" height="100%"><rect x="20" y="86" width="120" height="16" rx="8" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><path d="M130 86 V30 Q130 10 100 10 H70" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M130 86 V30 Q130 10 100 10 H70" fill="none" stroke="#F4E9CE" stroke-width="6" stroke-linecap="round"/><path d="M40 20 L100 20 L88 40 L52 40Z" fill="#FF6A1F" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="70" cy="46" rx="22" ry="6" fill="#FFC93C"/><path d="M52 52 Q70 90 88 52" fill="#FF8A3D" opacity=".25"/></svg>`,
  magnet: `<svg viewBox="0 0 160 110" width="100%" height="100%"><rect x="30" y="92" width="100" height="12" rx="6" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><path d="M50 90 V44 Q50 16 80 16 Q110 16 110 44 V90" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="butt"/><path d="M50 90 V44 Q50 16 80 16 Q110 16 110 44 V90" fill="none" stroke="#E0382B" stroke-width="22" stroke-linecap="butt"/><path d="M39 90 H61 V74 H39Z M99 90 H121 V74 H99Z" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/></svg>`,
})[t];
const NAMES = { tank: 'Water tank: does it float?', heat: 'Heat lamp: does it melt?', magnet: 'Magnet: does it stick?' };

export function createView(ctx) {
  const P = ctx.puzzle; const mystery = P.rule != null; const el = h('div', { class: 'evview' });
  const all = mystery ? [...P.trays.A, ...P.trays.B, ...P.samples] : P.samples; const byId = Object.fromEntries(all.map((s) => [s.id, s]));
  let chips = {}; let bins = mystery ? Object.fromEntries([...P.trays.A.map((s) => [s.id, 'A']), ...P.trays.B.map((s) => [s.id, 'B'])]) : {}; let rule = ''; let sel = null; let W = 0; let H = 0; let done = false; let hintOn = null; let testing = null; const undo = [];
  const binsList = mystery ? ['A', 'B'] : P.bins;

  const snap = () => undo.push({ chips: JSON.parse(JSON.stringify(chips)), bins: { ...bins }, rule });
  const proof = (s, bin) => { const c = chips[s.id] || {}; if (bin === 'ice') return c.floats === true || c.melts === true; if (bin === 'iron') return c.magnet === true; if (bin === 'rock') return c.floats === false && c.magnet === false; return false; };
  const needTests = (m) => (m === 'ice' ? ['floats'] : m === 'iron' ? ['magnet'] : ['floats', 'magnet']);
  const trueBin = (s) => (mystery ? (TESTS[P.rule](s.material) ? 'A' : 'B') : s.material);

  function runTest(id, tool) {
    const s = byId[id]; if (!s || done) return; ctx.acted(); const t = TOOL[tool]; snap(); chips[id] = { ...(chips[id] || {}), [t]: TESTS[t](s.material) };
    ctx.sfx(tool, chips[id][t]); ctx.moveMade(); testing = tool; sel = null; hintOn = null; draw(); setTimeout(() => { testing = null; draw(); }, ctx.reduced ? 0 : 700); ctx.plate(null); save();
  }
  function placeInto(id, bin) {
    const s = byId[id]; if (!s || done) return; ctx.acted();
    if (mystery) {
      if (!rule) { ctx.plate(NOTES.untested, 'note'); ctx.sfx('back'); return; }
      const c = chips[id]; if (!c || c[P.rule] === undefined) { ctx.plate(NOTES.untested, 'note'); ctx.sfx('back'); sel = id; draw(); return; }
      const want = c[P.rule] ? 'A' : 'B'; if (bin !== want) { ctx.plate(NOTES.wrongTray, 'note'); ctx.sfx('back'); return; }
    } else if (!proof(s, bin)) { const other = ['ice', 'rock', 'iron'].find((b) => b !== bin && proof(s, b)); ctx.plate(other ? NOTES.wrongTray : NOTES.untested, 'note'); ctx.sfx('back'); sel = id; draw(); return; }
    snap(); bins[id] = bin; sel = null; hintOn = null; ctx.sfx('tray'); ctx.moveMade(); ctx.plate(null); draw(); save(); check();
  }
  function pickRule(t) {
    if (!mystery || done || rule) return; ctx.acted(); const A = P.trays.A; const B = P.trays.B; const known = [...A, ...B].every((s) => chips[s.id]?.[t] !== undefined);
    if (!known) { ctx.plate(NOTES.untested, 'note'); ctx.sfx('back'); return; }
    const fits = A.every((s) => chips[s.id][t] === true) && B.every((s) => chips[s.id][t] === false);
    if (!fits) { ctx.plate(NOTES.ruleNo, 'note'); ctx.sfx('back'); return; }
    snap(); rule = t; ctx.sfx('tray'); ctx.moveMade(); ctx.plate(NOTES.ruleYes, 'solved'); ctx.env.say(NOTES.ruleYes); setTimeout(() => !done && ctx.plate(null), 2600); draw(); save();
  }
  function check() {
    const list = mystery ? P.samples : P.samples; if (list.every((s) => bins[s.id] === trueBin(s))) { done = true; draw(); ctx.save(state()); ctx.solved({ bins: { ...bins }, rule: mystery ? rule : '' }); }
  }
  const save = () => ctx.save(state());

  let portraitFlag = false; let cp = false;
  function layout(w, hh, portrait, compact) { W = w; H = hh; portraitFlag = Boolean(portrait); cp = Boolean(compact); draw(); }
  function chipFor(s) { const c = chips[s.id]; if (!c) return ''; return Object.entries(c).map(([k, v]) => `<i class="chip ${v ? 'yes' : 'no'}">${WORD[k][v ? 0 : 1]}</i>`).join(''); }
  function draw() {
    el.replaceChildren(); const land = W > H && !portraitFlag; const nr = W < 480; const top = cp ? 4 : nr ? 10 : 20; const toolH = cp ? 62 : nr ? (mystery ? 70 : 78) : land ? 124 : 118; const binH = cp ? 124 : nr ? (mystery ? 96 : 114) : 150; const ruleW = cp ? 210 : 200; const toolW = cp ? (mystery ? 74 : 96) : Math.min(220, (W - 40 - (mystery && land ? ruleW + 14 : 0)) / 3 - 12);
    if (!cp) el.append(h('div', { class: 'tstrip', style: { left: '8px', top: px(top - 12), width: px(3 * toolW + 2 * 14 + 24), height: px(toolH + 24) } }));
    ['tank', 'heat', 'magnet'].forEach((t, i) => { const b = h('button', { type: 'button', class: `tool${testing === t ? ' on' : ''}${hintOn?.tool === t ? ' hint' : ''}`, 'data-rect': `tool:${t}`, 'aria-label': NAMES[t], style: { left: px(cp ? 8 + i * (toolW + 5) : 20 + i * (toolW + 14)), top: px(top), width: px(toolW), height: px(toolH) }, html: `${toolSvg(t)}<span class="tname">${t === 'tank' ? 'FLOATS?' : t === 'heat' ? 'MELTS?' : 'STICKS?'}</span>` });
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (sel) runTest(sel, t); else { ctx.plate(null); ctx.sfx('back'); } }); el.append(b); });
    if (mystery) { const rw = land ? ruleW : W - 40; const cards = h('div', { class: `rules${land ? '' : ' row'}${cp ? ' cp row' : ''}`, 'aria-label': 'The rule is', style: cp ? { left: px(8 + 3 * (toolW + 5) + 8), top: px(top), width: px(3 * 64 + 2 * 5), height: px(toolH) } : { left: px(land ? W - rw - 14 : 20), top: px(land ? top : top + toolH + 8), width: px(rw) } }, cp ? null : h('b', {}, 'THE RULE IS...'));
      ['floats', 'melts', 'magnet'].forEach((t) => { const b = h('button', { type: 'button', class: `rulecard${rule === t ? ' set' : ''}`, 'data-rect': `rule:${t}`, 'aria-label': `The rule is: ${WORD[t][0]}` }, WORD[t][0].toUpperCase()); b.addEventListener('pointerdown', (e) => { e.preventDefault(); pickRule(t); }); cards.append(b); }); el.append(cards); }
    // the tray of samples to work on
    const pool = mystery ? P.samples.filter((s) => !bins[s.id]) : P.samples.filter((s) => !bins[s.id]);
    const trayTop = top + toolH + (mystery && !land ? (nr ? 116 : 100) : cp ? 6 : nr ? 14 : 20); const trayH = H - trayTop - binH - (cp ? 10 : 14); const availW = W - 32 - (mystery && land && !cp ? ruleW + 14 : 0); let sz = cp ? 52 : 104; let per = 2;
    const gapX = nr ? 10 : cp ? 12 : 22; const gapY = nr ? 30 : cp ? 24 : 36; for (; sz >= (cp ? 46 : nr ? 44 : 56); sz -= 2) { per = Math.max(2, Math.floor((availW - 8) / (sz + gapX))); if (Math.ceil(Math.max(1, pool.length) / per) * (sz + gapY) + 8 <= trayH) break; }
    const tray = h('div', { class: 'samples', style: { left: '16px', top: px(trayTop), width: px(availW), height: px(trayH) } });
    pool.forEach((s, i) => tray.append(sampleEl(s, sz, 12 + (i % per) * (sz + gapX), 8 + Math.floor(i / per) * (sz + gapY + 4))));
    el.append(tray);
    // bins
    const bw = (W - 32 - (binsList.length - 1) * 12) / binsList.length;
    binsList.forEach((b, i) => { const inb = all.filter((s) => bins[s.id] === b); const bx = h('button', { type: 'button', class: `ebin${hintOn?.bin === b ? ' hint' : ''}`, 'data-rect': `bin:${b}`, 'aria-label': `Tray ${b}`, style: { left: px(16 + i * (bw + 12)), top: px(H - binH - 8), width: px(bw), height: px(binH) } }, h('span', { class: 'bname' }, mystery ? `TRAY ${b}` : b.toUpperCase()));
      if (!mystery) bx.append(h('span', { class: 'rcard', html: ruleCard(b) })); else if (rule) bx.append(h('span', { class: 'rcard one' }, `${WORD[P.rule][b === 'A' ? 0 : 1]}`));
      const grid = h('div', { class: 'bgrid' }); inb.forEach((s) => grid.append(sampleEl(s, nr ? 32 : cp ? Math.min(32, bw / 6) : Math.min(64, bw / 4.2), 0, 0, true))); bx.append(grid);
      bx.addEventListener('pointerdown', (e) => { if (e.target.closest('.sample')) return; e.preventDefault(); if (sel) placeInto(sel, b); }); el.append(bx); });
  }
  const ruleCard = (b) => { const rows = [['floats', b === 'ice' ? 1 : null], ['melts', b === 'ice' ? 1 : null], ['sticks', b === 'iron' ? 1 : null]]; return `<span class="rows">${rows.map(([t, on]) => `<em class="${on ? 'y' : 'n'}">${t}: ${on ? 'yes' : 'no'}</em>`).join('')}</span>`; };
  function sampleEl(s, sz, x, y, inBin) {
    const b = h('button', { type: 'button', class: `sample${sel === s.id ? ' sel' : ''}${hintOn?.sample === s.id ? ' hint' : ''}`, 'data-rect': `sample:${s.id}`, 'aria-label': `${s.color} ${s.shape}${chips[s.id] ? ', tested' : ', not tested'}`, style: inBin ? { position: 'relative' } : { left: px(x), top: px(y), width: px(sz + 10) }, html: `${lump(s.shape, s.color, sz)}<span class="chips">${chipFor(s)}</span>` });
    b.addEventListener('pointerdown', (e) => startDrag(e, s)); return b;
  }
  let drag = null; let ghost = null;
  function startDrag(e, s) {
    if (done) return; e.preventDefault(); e.stopPropagation(); const b = el.getBoundingClientRect(); drag = { id: e.pointerId, s, sx: e.clientX, sy: e.clientY, moved: false, b };
    const move = (ev) => { if (ev.pointerId !== drag.id) return; if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > 10) { drag.moved = true; ctx.acted(); ctx.sfx('lift'); ghost = h('div', { class: 'eghost', html: lump(s.shape, s.color, 72) }); el.append(ghost); } if (ghost) ghost.style.transform = `translate(${ev.clientX - b.left - 36}px, ${ev.clientY - b.top - 44}px)`; };
    const up = (ev) => { if (ev.pointerId !== drag.id) return; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); ghost?.remove(); ghost = null; const d = drag; drag = null;
      if (!d.moved) { sel = sel === s.id ? null : s.id; ctx.sfx('lift'); ctx.acted(); draw(); return; }
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.dataset?.rect && (n.dataset.rect.startsWith('tool:') || n.dataset.rect.startsWith('bin:') || n.dataset.rect.startsWith('rule:')));
      if (!hit) return; const name = hit.dataset.rect; if (name.startsWith('tool:')) runTest(s.id, name.slice(5)); else if (name.startsWith('bin:')) placeInto(s.id, name.slice(4)); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  // ---- the next useful step, from where she is
  function nextStepE() {
    if (mystery && !rule) {
      const ex = [...P.trays.A, ...P.trays.B].find((s) => chips[s.id]?.[P.rule] === undefined); if (ex) return { kind: 'test', id: ex.id, tool: 'tank' };
      return { kind: 'rule', t: P.rule };
    }
    const todo = (mystery ? P.samples : P.samples).filter((s) => bins[s.id] !== trueBin(s));
    for (const s of todo) {
      if (mystery) { if (chips[s.id]?.[P.rule] === undefined) return { kind: 'test', id: s.id, tool: 'tank' }; return { kind: 'place', id: s.id, bin: trueBin(s) }; }
      const miss = needTests(s.material).find((t) => chips[s.id]?.[t] === undefined); if (miss) return { kind: 'test', id: s.id, tool: miss === 'floats' ? 'tank' : miss === 'magnet' ? 'magnet' : 'heat' };
      return { kind: 'place', id: s.id, bin: s.material };
    }
    return null;
  }
  function doStep(st) { if (st.kind === 'test') { sel = st.id; runTest(st.id, st.tool); } else if (st.kind === 'rule') pickRule(st.t); else placeInto(st.id, st.bin); }
  function hint(rung) {
    const st = nextStepE(); if (!st) return null; const q = st.kind === 'rule' ? `[data-rect="rule:${st.t}"]` : `[data-rect="sample:${st.id}"]`; const r = (el.querySelector(q) || el).getBoundingClientRect(); const out = { x: r.left + r.width / 2, y: r.top + r.height / 2, vars: {} };
    if (rung === 0) return out; if (rung === 3) { ctx.acted(); hintOn = null; doStep(st); return null; }
    hintOn = st.kind === 'test' ? { sample: st.id, tool: rung === 2 ? st.tool : null } : st.kind === 'place' ? { sample: st.id, bin: rung === 2 ? st.bin : null } : null; draw(); return out;
  }
  function testPlan() { const st = nextStepE(); if (!st) return []; if (st.kind === 'rule') return [{ type: 'tap', from: `rule:${st.t}`, note: 'rule' }]; if (st.kind === 'test') return [{ type: 'drag', from: `sample:${st.id}`, to: `tool:${st.tool}`, note: 'test' }]; return [{ type: 'drag', from: `sample:${st.id}`, to: `bin:${st.bin}`, note: 'place' }]; }
  const state = () => ({ chips, bins: Object.fromEntries(Object.entries(bins).filter(([k]) => !mystery || P.samples.some((s) => s.id === k))), selected: null, rule });
  function restore(s) { if (!s) return; chips = s.chips || {}; bins = { ...(mystery ? Object.fromEntries([...P.trays.A.map((x) => [x.id, 'A']), ...P.trays.B.map((x) => [x.id, 'B'])]) : {}), ...(s.bins || {}) }; rule = s.rule || ''; draw(); }
  return { el, resize: (r) => layout(r.w, r.h, r.portrait, r.compact), restore, state, hint, testPlan, nextStep: nextStepE, counted: () => Object.keys(chips).length + Object.keys(bins).length + (rule ? 1 : 0), roundIndex: () => 0,
    undo() { const u = undo.pop(); if (!u) return; chips = u.chips; bins = u.bins; rule = u.rule; ctx.sfx('back'); draw(); save(); },
    restart() { if (!Object.keys(chips).length && !rule && JSON.stringify(bins) === JSON.stringify(mystery ? Object.fromEntries([...P.trays.A.map((s) => [s.id, 'A']), ...P.trays.B.map((s) => [s.id, 'B'])]) : {})) return; snap(); chips = {}; bins = mystery ? Object.fromEntries([...P.trays.A.map((s) => [s.id, 'A']), ...P.trays.B.map((s) => [s.id, 'B'])]) : {}; rule = ''; sel = null; draw(); save(); }, needH: () => 520 };
}
void fill; void MAT_NAMES;
