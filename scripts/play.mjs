// The gate's play script: real pointer input, driven by window.__sparkleTest. It never taps Home (that leaves the origin).
export async function play({ page, shot, reload, assert, tap, drag }) {
  const S = () => page.evaluate(() => window.__sparkleTest.state());
  const N = () => page.evaluate(() => window.__sparkleTest.next());
  const until = async (pred, what, ms = 20000) => { const t = Date.now(); for (;;) { const s = await S(); if (s.settled && pred(s)) return s; if (Date.now() - t > ms) throw new Error(`timeout: ${what} (screen ${s.screen})`); await page.waitForTimeout(50); } };
  const mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  const act = async (st) => { if (st.type === 'tap') await tap(...st.from); else await drag(...st.from, ...st.to); };
  const press = async (name) => { const s = await S(); assert(s.rects[name], `no key ${name} on ${s.screen}`); await tap(...mid(s.rects[name])); };
  const solveHere = async () => {
    for (let i = 0; i < 80; i++) {
      const s = await S(); if (s.screen === 'discovery') return;
      const steps = await N();
      if (!steps.length) { await until((t) => t.screen === 'discovery', 'solved'); return; }
      await act(steps[0]);
      await until((t) => t.screen === 'discovery' || t.moves > s.moves, 'the game counted a step');
    }
    await until((s) => s.screen === 'discovery', 'solved');
  };

  let s = await until((t) => t.screen === 'title', 'title'); assert(!s.canContinue, 'a fresh game has no Continue'); await shot('title-fresh');
  await press('begin');
  s = await until((t) => t.screen === 'opening', 'prologue');
  while (s.screen === 'opening') { const before = s.plate; await page.waitForTimeout(700); await press('next'); s = await until((t) => t.screen !== 'opening' || t.plate !== before, 'next panel'); }
  await until((t) => t.screen === 'board', 'chapter board'); await shot('board');
  await press('job:lamp-on'); await until((t) => t.screen === 'puzzle' && t.puzzle === 'lamp-on', 'lamp-on'); await solveHere(); await shot('lamp-on-solved');
  await press('nextJob'); await until((t) => t.screen === 'puzzle' && t.puzzle === 'two-lamps', 'two-lamps'); await solveHere(); await shot('two-lamps-solved');
  const solved = (await S()).solved.length; assert(solved >= 2, 'two puzzles solved');
  // Continue after a reload in the middle of a puzzle
  await press('nextJob'); await until((t) => t.screen === 'puzzle' && t.puzzle === 'bright-lamps', 'bright-lamps');
  for (let i = 0; i < 2; i++) { const b = await S(); await act((await N())[0]); await until((t) => t.moves > b.moves, 'step counted'); }
  const before = await S(); assert(before.placed >= 1, 'a piece is on the board');
  await until((t) => t.saved, 'saved'); await reload();
  s = await until((t) => t.screen === 'title', 'title after reload'); assert(s.canContinue, 'Continue is offered');
  await press('continue');
  s = await until((t) => t.screen === 'puzzle', 'puzzle after Continue');
  assert(s.puzzle === 'bright-lamps' && s.placed === before.placed, 'the puzzle and its pieces came back'); await shot('continued');
  // New game
  await reload(); await until((t) => t.screen === 'title', 'title'); await press('newGame');
  await until((t) => t.screen === 'confirm', 'confirm'); await shot('confirm'); await press('startNew');
  s = await until((t) => t.screen === 'title' || t.screen === 'opening', 'after the new log');
  assert(s.solved.length === 0, 'progress is gone'); if (s.screen === 'title') assert(!s.canContinue, 'no Continue after New game');
  return { solved, continued: true, reset: true };
}
