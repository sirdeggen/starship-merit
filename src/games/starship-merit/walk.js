/**
 * Spacewalk. Audrey climbs the brass rungs along the hull, one hand-hold at a time.
 * She can work the panels at her rung: seat a plate, turn a notched plate a quarter at a time
 * until its notch meets the mark, swap two plates that sit in each other's place, or light the
 * lamps in order. A plate that is seated stays seated.
 */

export function walkStart(mission) {
  const seated = {};
  const turns = {};
  for (const panel of mission.panels) {
    seated[panel.id] = false;
    turns[panel.id] = panel.mode === 'turn' ? (panel.start || 0) % 4 : 0;
  }
  return { at: 0, seated, turns, lit: 0, picked: null };
}

export function walkSolved(mission, state) {
  return mission.panels.every((panel) => state.seated[panel.id] === true);
}

function copy(state) {
  return { at: state.at, seated: { ...state.seated }, turns: { ...state.turns }, lit: state.lit, picked: state.picked };
}

export function rungCount(mission) {
  return mission.rungs || 0;
}

/** Can Audrey reach this panel from where she holds on? */
export function reachable(mission, state, panel) {
  return !rungCount(mission) || (panel.col || 0) === state.at;
}

export function tapRung(mission, state, index) {
  const next = copy(state);
  if (!rungCount(mission) || index < 0 || index >= rungCount(mission) || index === state.at) {
    return { ...next, solved: walkSolved(mission, next), moved: false };
  }
  if (Math.abs(index - state.at) !== 1) return { ...next, solved: walkSolved(mission, next), moved: false, far: true };
  next.at = index;
  return { ...next, solved: walkSolved(mission, next), moved: true };
}

export function tapPanel(mission, state, panelId) {
  const panel = mission.panels.find((item) => item.id === panelId);
  const next = copy(state);
  const done = (extra = {}) => ({ ...next, solved: walkSolved(mission, next), ...extra });
  if (!panel || next.seated[panel.id]) return done({ gentle: false });
  if (!reachable(mission, state, panel)) return done({ gentle: true, far: true });
  if (panel.mode === 'seat') {
    next.seated[panel.id] = true;
    return done({ clicked: true });
  }
  if (panel.mode === 'turn') {
    const turn = (next.turns[panel.id] + 1) % 4;
    next.turns[panel.id] = turn;
    next.seated[panel.id] = turn === (panel.goal || 0) % 4;
    return done({ clicked: next.seated[panel.id], turned: true });
  }
  if (panel.mode === 'swap') {
    if (next.picked === panel.id) {
      next.picked = null;
      return done({ dropped: true });
    }
    if (next.picked === panel.with) {
      next.seated[panel.id] = true;
      next.seated[panel.with] = true;
      next.picked = null;
      return done({ clicked: true, swapped: true });
    }
    next.picked = panel.id;
    return done({ lifted: true });
  }
  if (panel.mode === 'lamp') {
    if (panel.order !== next.lit + 1) return done({ gentle: true });
    next.lit += 1;
    next.seated[panel.id] = true;
    return done({ clicked: true, lamp: true });
  }
  return done();
}

/**
 * Seat a turning plate on an absolute quarter (0..3). Reaching the mark seats it.
 * A plate she cannot reach, or one already seated, stays as it is.
 */
export function setTurn(mission, state, panelId, quarter) {
  const panel = mission.panels.find((item) => item.id === panelId);
  const next = copy(state);
  const done = (extra = {}) => ({ ...next, solved: walkSolved(mission, next), ...extra });
  if (!panel || panel.mode !== 'turn' || next.seated[panel.id]) return done();
  if (!reachable(mission, state, panel)) return done({ far: true });
  const turn = ((quarter % 4) + 4) % 4;
  next.turns[panel.id] = turn;
  next.seated[panel.id] = turn === (panel.goal || 0) % 4;
  return done({ turned: true, clicked: next.seated[panel.id] });
}

/** Apply one tap from solveWalk or hintWalk: { rung } or { panel }. */
export function applyWalkTap(mission, state, tap) {
  if (tap.rung !== undefined) return tapRung(mission, state, tap.rung);
  return tapPanel(mission, state, tap.panel);
}

function sweepOrder(mission) {
  return [...mission.panels].sort((a, b) => (a.col || 0) - (b.col || 0)
    || (a.mode === 'lamp' ? 1 : 0) - (b.mode === 'lamp' ? 1 : 0)
    || (a.order || 0) - (b.order || 0));
}

/** The next panel that needs doing, in a left-to-right sweep. */
function nextPanel(mission, state) {
  for (const panel of sweepOrder(mission)) {
    if (state.seated[panel.id]) continue;
    if (panel.mode === 'lamp' && panel.order !== state.lit + 1) continue;
    return panel;
  }
  return null;
}

/** One helpful tap, or null when the walk is done. */
export function hintWalk(mission, state) {
  if (walkSolved(mission, state)) return null;
  if (state.picked) {
    const held = mission.panels.find((panel) => panel.id === state.picked);
    if (held && reachable(mission, state, held)) return { panel: held.with };
  }
  const panel = nextPanel(mission, state);
  if (!panel) return null;
  if (!reachable(mission, state, panel)) return { rung: state.at + Math.sign((panel.col || 0) - state.at) };
  return { panel: panel.id };
}

/** Every tap, rung climbs included, that finishes the walk from the start. */
export function solveWalk(mission, limit = 200) {
  const taps = [];
  let state = walkStart(mission);
  for (let step = 0; step < limit && !walkSolved(mission, state); step += 1) {
    const tap = hintWalk(mission, state);
    if (!tap) break;
    taps.push(tap);
    state = applyWalkTap(mission, state, tap);
  }
  return taps;
}
