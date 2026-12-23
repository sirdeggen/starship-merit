// Golden beads: a unit is one pea, a ten-bar is ten beads strung, a hundred is a slab of ten rods. Two stages: fill the Earth-Moon gap, build the Sun.
import { h, px } from '../ui.js';
import { storyOf } from '../data.js';
import { NOTES } from '../story.js';

const GOLD = '#E8B33A'; const INK = '#0A1030';
const VAL = { U: 1, T: 10, H: 100 };
const NAMES = { U: 'One Earth', T: 'Ten-bar', H: 'Hundred slab' };

export function createView(ctx) {
  const P = ctx.puzzle; const story = storyOf(ctx.id); const el = h('div', { class: 'beadsview' });
  let stage = 0; let tokens = []; let W = 0; let H = 0; let done = false; const undo = []; let hintOn = null;
  const st = () => P.stages[stage]; const total = () => tokens.reduce((a, t) => a + VAL[t], 0); const cnt = (t) => tokens.filter((x) => x === t).length;
  const bead = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.26}" fill="#fff" opacity=".85"/>`;
  function tokenSvg(t, s) { // s = pixel size of one bead
    if (t === 'U') return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${bead(s / 2, s / 2, s / 2 - 2)}</svg>`;
    if (t === 'T') return `<svg viewBox="0 0 ${s * 10} ${s}" width="${s * 10}" height="${s}"><path d="M2 ${s / 2} H${s * 10 - 2}" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 10 }, (_, i) => bead(s / 2 + i * s, s / 2, s / 2 - 2)).join('')}</svg>`;
    return `<svg viewBox="0 0 ${s * 10} ${s * 10}" width="${s * 10}" height="${s * 10}"><rect x="2" y="2" width="${s * 10 - 4}" height="${s * 10 - 4}" rx="8" fill="#B98A1E" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => bead(s / 2 + c * s, s / 2 + r * s, s / 2 - 2.5)).join('')).join('')}</svg>`;
  }
  function layout(w, hh) { W = w; H = hh; draw(); }
  function draw() {
    el.replaceChildren(); const land = W > H; const target = st().target; const tray = st().tray; const over = total() > target;
    if (stage === 0) {
      const laneW = W - 56 - (land ? 200 : 0); const bead = Math.min(laneW / target, 34); const laneY = H * (land ? 0.26 : 0.2);
      const lane = h('div', { class: 'lane', 'data-rect': 'lane', style: { left: '28px', top: px(laneY), width: px(target * bead), height: px(bead * 1.6) } });
      let x = 0; for (const t of tokens) { const sz = t === 'U' ? bead : t === 'T' ? bead * 10 : bead * 100; const tk = h('button', { type: 'button', class: 'btok', 'aria-label': `${NAMES[t]}, take it back`, 'data-rect': `placed:${t}`, style: { left: px(x), top: '0', height: px(bead * 1.6) }, html: tokenSvg(t, bead).replace('<svg ', `<svg style="margin-top:${bead * 0.3}px" `) }); tk.addEventListener('pointerdown', (e) => { e.preventDefault(); remove(t); }); lane.append(tk); x += (t === 'U' ? 1 : t === 'T' ? 10 : 100) * bead; }
      if (over) lane.append(h('div', { class: 'poke', style: { left: px(target * bead - 4) } }));
      el.append(lane, h('div', { class: 'earthpea', style: { left: '14px', top: px(laneY - bead * 0.9), width: px(bead * 1.8), height: px(bead * 1.8) } }), h('div', { class: 'moonseed', style: { left: px(28 + target * bead - bead * 0.3), top: px(laneY + bead * 0.1), width: px(bead * 0.6), height: px(bead * 0.7) } }));
      el.append(h('div', { class: 'counter', 'data-rect': 'counter', style: { left: '28px', top: px(laneY - 78) } }, h('b', {}, String(total())), ' Earths'));
      el.append(h('div', { class: 'laneticks', style: { left: '28px', top: px(laneY + bead * 1.7), width: px(target * bead) } }, ...[0, 10, 20, 30].map((n) => h('i', { style: { left: px(n * bead) } }, String(n)))));
    } else {
      const mw = Math.min(170, (W - (land ? 230 : 40)) / 3 - 10); const my = H * (land ? 0.3 : 0.26); const mh = land ? H * 0.58 : H * 0.34;
      el.append(h('div', { class: 'numeral', 'data-rect': 'counter', style: { left: '16px', top: px(land ? 6 : 6) } }, String(total())));
      const mat = h('div', { class: 'mat', style: { left: '16px', top: px(my), width: px(mw * 3 + 20), height: px(mh) } });
      ['H', 'T', 'U'].forEach((col, i) => { const c = h('div', { class: 'matcol', style: { left: px(i * (mw + 4) + 4), width: px(mw), height: px(mh - 8) } }, h('span', { class: 'mathead' }, col === 'H' ? 'Hundreds' : col === 'T' ? 'Tens' : 'Ones'));
        const items = tokens.filter((t) => t === col); items.forEach((t, k) => { const s = col === 'H' ? (mw - 16) / 10 : col === 'T' ? (mw - 12) / 10 : Math.min(30, (mw - 8) / 3.4); const perRow = col === 'U' ? 3 : 1; const tk = h('button', { type: 'button', class: 'btok', 'aria-label': `${NAMES[col]}, take it back`, 'data-rect': `placed:${col}`, style: { left: px(col === 'U' ? 8 + (k % perRow) * (s + 4) : 6), top: px(34 + (col === 'U' ? Math.floor(k / perRow) * (s + 4) : k * (s + 4))) }, html: tokenSvg(col, s) }); tk.addEventListener('pointerdown', (e) => { e.preventDefault(); remove(col); }); c.append(tk); });
        mat.append(c); });
      el.append(mat);
    }
    // the tray
    const tw = land ? 190 : W - 32; const tx = land ? W - tw - 4 : 16; const ty = land ? H * 0.12 : H - 118;
    const trayEl = h('div', { class: 'btray', style: { left: px(tx), top: px(ty), width: px(tw), height: land ? px(H * 0.76) : '104px', flexDirection: land ? 'column' : 'row' } });
    for (const t of ['U', 'T', 'H']) { if (!tray[t]) continue; const n = tray[t] - cnt(t);
      const b = h('button', { type: 'button', class: `bbin${n ? '' : ' empty'}${hintOn === t ? ' hint' : ''}`, 'data-rect': `tray:${t}`, 'aria-label': `${NAMES[t]}, ${n} left`, html: `<span class="bx">${tokenSvg(t, t === 'U' ? 34 : t === 'T' ? Math.min(14, (tw - 40) / 10) : 8)}</span><i class="badge">${n}</i>` });
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); add(t); }); trayEl.append(b); }
    el.append(trayEl);
  }
  function snapshot() { undo.push({ stage, tokens: [...tokens] }); }
  function add(t) { ctx.acted(); if (done) return; if (cnt(t) >= st().tray[t]) { ctx.sfx('back'); return; } snapshot(); tokens.push(t); tokens.sort((a, b) => 'HTU'.indexOf(a) - 'HTU'.indexOf(b)); ctx.sfx('bead', t); changed(); }
  function remove(t) { ctx.acted(); const i = tokens.lastIndexOf(t); if (i < 0) return; snapshot(); tokens.splice(i, 1); ctx.sfx('back'); changed(); }
  function changed() {
    ctx.moveMade(); hintOn = null; draw(); ctx.save(state());
    if (total() > st().target) ctx.plate(NOTES.beadsOver, 'note'); else if (total() === st().target) { /* checked below */ } else ctx.plate(null);
    if (total() === st().target && !done) {
      if (stage === P.stages.length - 1) { done = true; ctx.solved({ tokens: { U: cnt('U'), T: cnt('T'), H: cnt('H') } }); return; }
      const line = story.solvedStages[stage]; ctx.plate(line, 'solved'); ctx.env.say(line); stage++; tokens = []; undo.length = 0; ctx.setRound(stage); setTimeout(() => { ctx.plate(null); draw(); ctx.save(state()); }, ctx.reduced ? 100 : 1600); draw();
    }
  }
  // the hint teaches the fewest beads (a hundred slab, not ten tens); among equals, the one nearest what she has built
  const fewest = () => { const all = st().solutions; const tot = (s) => s.H + s.T + s.U; const m = Math.min(...all.map(tot)); return all.filter((s) => tot(s) === m); };
  const nextStep = () => { const best = fewest().map((s) => ({ s, d: ['H', 'T', 'U'].reduce((a, k) => a + Math.max(0, cnt(k) - s[k]), 0) })).sort((a, b) => a.d - b.d)[0]; const s = best.s; for (const k of ['H', 'T', 'U']) if (cnt(k) > s[k]) return { kind: 'remove', t: k }; for (const k of ['H', 'T', 'U']) if (cnt(k) < s[k]) return { kind: 'add', t: k }; return null; };
  function hint(rung) { const s = nextStep(); if (!s) return null; const b = el.getBoundingClientRect(); const r = el.querySelector(`[data-rect="${s.kind === 'add' ? 'tray' : 'placed'}:${s.t}"]`)?.getBoundingClientRect(); const out = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, vars: {} } : { x: b.left + 100, y: b.top + 100, vars: {} }; if (rung === 0) return out; if (rung === 3) { ctx.acted(); if (s.kind === 'add') add(s.t); else remove(s.t); return null; } hintOn = s.t; draw(); return out; }
  function testPlan() { const sol = fewest()[0]; const steps = []; for (const k of ['H', 'T', 'U']) { for (let i = 0; i < cnt(k) - sol[k]; i++) steps.push({ type: 'tap', from: `placed:${k}`, note: 'take back' }); } for (const k of ['H', 'T', 'U']) for (let i = 0; i < sol[k] - cnt(k); i++) steps.push({ type: 'tap', from: `tray:${k}`, note: 'add' }); return steps; }
  const state = () => ({ stage, tokens: { U: cnt('U'), T: cnt('T'), H: cnt('H') } });
  function restore(s) { if (!s) return; stage = s.stage; tokens = ['H', 'T', 'U'].flatMap((k) => Array(s.tokens[k]).fill(k)); ctx.setRound(stage); draw(); }
  return { el, resize: (r) => layout(r.w, r.h), restore, state, hint, testPlan, nextStep, counted: () => stage * 1000 + tokens.length, roundIndex: () => stage,
    undo() { const u = undo.pop(); if (!u) return; stage = u.stage; tokens = u.tokens; ctx.sfx('back'); ctx.setRound(stage); draw(); ctx.save(state()); },
    restart() { if (!tokens.length && stage === 0) return; snapshot(); tokens = []; stage = 0; ctx.setRound(0); draw(); ctx.save(state()); }, needH: () => 400 };
}
