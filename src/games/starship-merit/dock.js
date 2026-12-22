/**
 * Gentle docking in the orbital plane. Brass lanterns line the approach and light as Horizon
 * passes them on the line. Too fast near the ring (or drifting far off) is never a miss:
 * the ship eases back to the last lit lantern, still and facing the ring, for another try.
 * This runs the same with a 3D view, a flat view, or no view at all.
 */

const TAU = Math.PI * 2;
export const EASE_TIME = 1.2;

export const CONTROLS = ['yawL', 'left', 'fore', 'aft', 'right', 'yawR'];
export const TURN_CONTROLS = ['yawL', 'yawR'];

export function wrapAngle(rad) {
  let a = (rad + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
}

export function lanternsAt(spec) {
  const count = spec.lanterns ?? 3;
  return Array.from({ length: count }, (_, i) => ({
    x: spec.portX + (spec.x - spec.portX) * (1 - (i + 1) / (count + 1)),
    y: spec.portY,
  }));
}

export function createApproach(spec) {
  return {
    x: spec.x,
    y: spec.y,
    vx: spec.vx,
    vy: spec.vy,
    angle: spec.angle,
    omega: 0,
    t: 0,
    lamps: lanternsAt(spec).map(() => false),
    ease: null,
  };
}

const IMPULSE = { fore: 0.36, strafe: 0.55, yaw: 0.72 };

function massOf(spec) {
  return Math.max(0.5, spec?.mass || 1);
}

export function portAngleAt(spec, t = 0) {
  return spec.portAngle + (spec.spinAmp || 0) * Math.sin(t * (spec.spin || 0));
}

function copy(state) {
  return { ...state, lamps: [...(state.lamps || [])] };
}

export function tapThruster(state, control, spec) {
  const next = copy(state);
  if (next.ease) return next;
  const mass = massOf(spec);
  const c = Math.cos(next.angle);
  const s = Math.sin(next.angle);
  const fore = IMPULSE.fore / mass;
  const strafe = IMPULSE.strafe / mass;
  if (control === 'fore') {
    next.vx += c * fore;
    next.vy += s * fore;
  } else if (control === 'aft') {
    next.vx -= c * fore;
    next.vy -= s * fore;
  } else if (control === 'left') {
    next.vx += -s * strafe;
    next.vy += c * strafe;
  } else if (control === 'right') {
    next.vx -= -s * strafe;
    next.vy -= c * strafe;
  } else if (control === 'yawL') {
    next.omega += IMPULSE.yaw / mass;
  } else if (control === 'yawR') {
    next.omega -= IMPULSE.yaw / mass;
  }
  const speed = Math.hypot(next.vx, next.vy);
  if (speed > 1.35) {
    next.vx *= 1.35 / speed;
    next.vy *= 1.35 / speed;
  }
  next.omega = Math.max(-1.2, Math.min(1.2, next.omega));
  return next;
}

export function stepDock(state, dt = 1 / 30) {
  const next = copy(state);
  next.angle = wrapAngle(state.angle + state.omega * dt);
  next.omega = state.omega * 0.82 ** (dt * 30);
  next.x += next.vx * dt;
  next.y += next.vy * dt;
  next.vx *= 0.997 ** (dt * 30);
  next.vy *= 0.86 ** (dt * 30);
  next.t = (state.t || 0) + dt;
  return next;
}

export function dockStatus(state, spec) {
  const dx = state.x - spec.portX;
  const dy = state.y - spec.portY;
  const dist = Math.hypot(dx, dy);
  const speed = Math.hypot(state.vx, state.vy);
  const ang = Math.abs(wrapAngle(state.angle - portAngleAt(spec, state.t)));
  if (
    dist <= spec.capture &&
    speed <= spec.maxSpeed &&
    ang <= spec.maxAngle &&
    Math.abs(dy) <= spec.align
  ) {
    return 'soft';
  }
  if (state.x < spec.portX - 0.55) return 'reset';
  if (dist > spec.far || Math.abs(state.y - spec.portY) > spec.far * 0.45) return 'reset';
  if (dist < spec.hull && speed > spec.maxSpeed) return 'reset';
  return 'fly';
}

/** Light each lantern Horizon passes while she is on the line. Lit lanterns stay lit. */
export function lightLanterns(state, spec) {
  const next = copy(state);
  const gate = spec.align * 1.6;
  lanternsAt(spec).forEach((lantern, i) => {
    if (!next.lamps[i] && next.x <= lantern.x && Math.abs(next.y - lantern.y) <= gate) next.lamps[i] = true;
  });
  return next;
}

export function litCount(state) {
  return (state.lamps || []).filter(Boolean).length;
}

/** Where an ease-back lands: the lit lantern closest to the ring, or the start. */
export function checkpoint(state, spec) {
  const lanterns = lanternsAt(spec);
  for (let i = lanterns.length - 1; i >= 0; i -= 1) {
    if (state.lamps?.[i]) return { x: lanterns[i].x, y: lanterns[i].y, angle: spec.portAngle };
  }
  return { x: spec.x, y: spec.y, angle: spec.angle };
}

export function easeBack(state, spec) {
  const next = copy(state);
  next.vx = 0;
  next.vy = 0;
  next.omega = 0;
  next.ease = { from: { x: state.x, y: state.y, angle: state.angle }, to: checkpoint(state, spec), k: 0 };
  return next;
}

/**
 * One step of the whole approach: physics, lanterns, soft dock, and ease-back.
 * status: 'fly' | 'soft' | 'ease' (gliding back). `eased` is true on the step an ease-back begins.
 */
export function advanceDock(state, spec, dt = 1 / 30) {
  if (state.ease) {
    const next = copy(state);
    const k = Math.min(1, state.ease.k + dt / EASE_TIME);
    const s = k * k * (3 - 2 * k);
    const { from, to } = state.ease;
    next.x = from.x + (to.x - from.x) * s;
    next.y = from.y + (to.y - from.y) * s;
    next.angle = wrapAngle(from.angle + wrapAngle(to.angle - from.angle) * s);
    next.vx = 0;
    next.vy = 0;
    next.omega = 0;
    next.t = (state.t || 0) + dt;
    next.ease = k >= 1 ? null : { from, to, k };
    return { state: next, status: k >= 1 ? 'fly' : 'ease', lit: 0 };
  }
  const before = litCount(state);
  let next = lightLanterns(stepDock(state, dt), spec);
  const lit = litCount(next) - before;
  const status = dockStatus(next, spec);
  if (status === 'soft') return { state: next, status: 'soft', lit };
  if (status === 'reset') {
    next = easeBack(next, spec);
    return { state: next, status: 'ease', eased: true, lit };
  }
  return { state: next, status: 'fly', lit };
}

export function dockGuide(state, spec) {
  const dist = Math.hypot(state.x - spec.portX, state.y - spec.portY);
  const speed = Math.hypot(state.vx, state.vy);
  const ang = Math.abs(wrapAngle(state.angle - portAngleAt(spec, state.t)));
  return {
    angle: ang <= spec.maxAngle,
    line: Math.abs(state.y - spec.portY) <= spec.align,
    gentle: speed <= spec.maxSpeed,
    close: dist <= spec.capture * 2.4,
  };
}

function strafeToward(state, yErr) {
  const leftVy = Math.cos(state.angle);
  if (Math.abs(leftVy) < 0.4) return null;
  return (leftVy > 0) === (yErr > 0) ? 'left' : 'right';
}

/** One helpful tap, or null to coast. The same choice flies a solved approach in tests. */
export function suggestTap(state, spec) {
  if (state.ease) return null;
  const mass = massOf(spec);
  const angErr = wrapAngle(spec.portAngle - state.angle);
  if (Math.abs(angErr) > 0.11) {
    if (Math.abs(state.omega) > 0.08) return null;
    return angErr > 0 ? 'yawL' : 'yawR';
  }
  if (Math.abs(state.omega) > 0.05) return null;

  const yErr = spec.portY - state.y;
  const dx = spec.portX - state.x;
  const dist = Math.hypot(dx, yErr) || 1;
  const closing = (state.vx * dx + state.vy * yErr) / dist;
  const line = Math.abs(yErr) <= Math.min(0.14, spec.align * 0.7);

  if (!line) {
    if (Math.abs(state.vy) > 0.08) return null;
    return strafeToward(state, yErr);
  }

  if (closing > spec.maxSpeed * 0.9) return 'aft';
  if (dist <= spec.capture) return null;
  const room = spec.maxSpeed * 0.82 - closing;
  if (room >= IMPULSE.fore / mass && closing < 0.22) return 'fore';
  return null;
}

/** What the Hint button shows: a thruster, or 'wait' while coasting is the right thing. */
export function dockHint(state, spec) {
  if (state.ease) return 'wait';
  return suggestTap(state, spec) || 'wait';
}

export function flySolution(spec, limit = 2400) {
  let state = createApproach(spec);
  const taps = [];
  const litOrder = [];
  for (let step = 0; step < limit; step += 1) {
    const control = suggestTap(state, spec);
    if (control) {
      state = tapThruster(state, control, spec);
      taps.push(control);
    }
    const out = advanceDock(state, spec);
    state = out.state;
    if (out.lit) litOrder.push(litCount(state));
    if (out.status === 'soft') return { ok: true, taps, steps: step, state, litOrder };
    if (out.eased) return { ok: false, taps, steps: step, state, reason: 'eased', litOrder };
  }
  return { ok: false, taps, steps: limit, state, reason: 'timeout', litOrder };
}
