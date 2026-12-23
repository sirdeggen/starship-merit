// window.__sparkleTest: read-only. It lets a play script find what to do next; it never changes the game.
export function installTestHook(env) {
  window.__sparkleTest = {
    state() {
      const scr = env.screen; const rects = {};
      for (const e of env.stage.querySelectorAll('[data-rect]')) { const r = e.getBoundingClientRect(); if (r.width && r.height) rects[e.dataset.rect] = [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }
      const settled = env.settled && performance.now() > (env.hushUntil || 0) && performance.now() > env.busyUntil;
      return { screen: scr?.name || null, settled, saved: env.saved, moves: env.moves, canContinue: false, chapter: env.S.chapter, puzzle: null, roundIndex: null, solved: Object.keys(env.S.solved), placed: 0, plate: '', rects };
    },
    next() { return []; },
  };
}
