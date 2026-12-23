// window.__sparkleTest: read-only. It lets a play script find what to do next; it never changes the game.
import { hasProgress } from './save.js';

export function installTestHook(env) {
  const rects = () => {
    const out = {};
    for (const e of env.stage.querySelectorAll('[data-rect]')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) out[e.dataset.rect] = [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }
    return out;
  };
  const mid = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
  window.__sparkleTest = {
    state() {
      const scr = env.screen; const now = performance.now();
      const settled = env.settled && !env.viewBusy && now > (env.hushUntil || 0) && now > env.busyUntil;
      const view = scr?.view;
      return {
        screen: env.mode || scr?.name || null, settled, saved: env.saved, moves: env.moves, canContinue: hasProgress(env.S),
        chapter: env.S.chapter, puzzle: scr?.name === 'puzzle' ? scr.props.id : null, roundIndex: view?.roundIndex?.() ?? null,
        solved: Object.keys(env.S.solved), placed: view?.counted?.() ?? 0, viewState: view?.state ? JSON.stringify(view.state()) : null, plate: env.plate || '', rects: rects(),
      };
    },
    next() {
      const view = env.screen?.view; if (!view?.testPlan) return [];
      const R = rects(); const pt = (v) => (Array.isArray(v) ? v : R[v] ? mid(R[v]) : null);
      return view.testPlan().map((st) => ({ type: st.type, from: pt(st.from), to: st.to ? pt(st.to) : undefined, note: st.note })).filter((st) => st.from && (st.type === 'tap' || st.to));
    },
  };
}
