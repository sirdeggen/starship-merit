/**
 * A brass wheel with weight. It follows a finger, coasts, and settles into the next
 * quarter-turn. A locked wheel can only budge, then it comes home. Nothing here is a win
 * or a loss: the view decides what a quarter-turn means.
 */

export const QUARTER = Math.PI / 2;

/** How far past a detent (as a fraction of a quarter) before it clicks. */
const CLICK = 0.68;
const MAX_V = 12;

export function createWheel({ locked = false, quarter = 0 } = {}) {
  const at = Number.isFinite(quarter) ? quarter : 0;
  return {
    angle: at * QUARTER,
    velocity: 0,
    held: false,
    committed: at,
    offset: 0,
    goal: null,
    locked: Boolean(locked),
  };
}

/** Pointer angle around a point, in radians. */
export function pointerAngle(cx, cy, x, y) {
  return Math.atan2(y - cy, x - cx);
}

function unwrap(from, to) {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function limit(value, cap) {
  if (value > cap) return cap;
  if (value < -cap) return -cap;
  return value;
}

export function grabWheel(wheel, angle) {
  wheel.held = true;
  wheel.goal = null;
  wheel.velocity = 0;
  wheel.offset = angle - wheel.angle;
}

export function dragWheel(wheel, angle, dtMs = 16) {
  const next = angle - wheel.offset;
  let delta = unwrap(wheel.angle, next);
  const cap = QUARTER * 0.85;
  delta = limit(delta, cap);
  const dt = Math.max(0.008, Math.min(1 / 30, (Number(dtMs) || 16) / 1000));
  wheel.velocity = limit(delta / dt, MAX_V);
  wheel.angle += delta;
  parkLocked(wheel);
  return takeClicks(wheel);
}

function parkLocked(wheel) {
  if (!wheel.locked) return;
  const home = wheel.committed * QUARTER;
  const span = 0.4;
  if (wheel.angle > home + span) {
    wheel.angle = home + span;
    wheel.velocity = 0;
  } else if (wheel.angle < home - span) {
    wheel.angle = home - span;
    wheel.velocity = 0;
  }
}

export function releaseWheel(wheel) {
  wheel.held = false;
  wheel.velocity = limit(wheel.velocity, MAX_V);
  if (wheel.locked) {
    wheel.goal = wheel.committed * QUARTER;
    return;
  }
  const look = wheel.angle + wheel.velocity * 0.08;
  wheel.goal = Math.round(look / QUARTER) * QUARTER;
}

/** A tap: one quarter, with enough speed to reach it and settle. */
export function nudgeWheel(wheel, dir = 1) {
  const way = dir < 0 ? -1 : 1;
  wheel.held = false;
  if (wheel.locked) {
    wheel.goal = wheel.committed * QUARTER;
    wheel.velocity = way * 2.4;
    return [];
  }
  wheel.goal = (wheel.committed + way) * QUARTER;
  wheel.velocity = way * 5.4;
  return [];
}

/** Reduced motion: the quarter is already seated. No coast. */
export function finishWheel(wheel, dir = 1) {
  if (wheel.locked) {
    wheel.angle = wheel.committed * QUARTER;
    wheel.velocity = 0;
    wheel.goal = null;
    wheel.held = false;
    return [];
  }
  const way = dir < 0 ? -1 : 1;
  wheel.held = false;
  wheel.velocity = 0;
  wheel.goal = null;
  wheel.angle = (wheel.committed + way) * QUARTER;
  return takeClicks(wheel);
}

export function stepWheel(wheel, dtMs) {
  if (wheel.held) return [];
  let left = Math.min(1 / 30, Math.max(0, (Number(dtMs) || 0) / 1000));
  if (!left) return [];
  const clicks = [];
  while (left > 1e-4) {
    const dt = Math.min(0.008, left);
    left -= dt;
    const target = wheel.goal != null ? wheel.goal : wheel.committed * QUARTER;
    const pull = 34 * (target - wheel.angle) - 8.4 * wheel.velocity;
    wheel.velocity += pull * dt;
    wheel.velocity = limit(wheel.velocity, MAX_V);
    wheel.angle += wheel.velocity * dt;
    parkLocked(wheel);
    if (Math.abs(target - wheel.angle) < 0.015 && Math.abs(wheel.velocity) < 0.28) {
      wheel.angle = target;
      wheel.velocity = 0;
      wheel.goal = null;
    }
    clicks.push(...takeClicks(wheel));
  }
  return clicks;
}

export function wheelResting(wheel) {
  return !wheel.held && wheel.goal == null && Math.abs(wheel.velocity) < 0.05;
}

function takeClicks(wheel) {
  if (wheel.locked) return [];
  const clicks = [];
  const q = wheel.angle / QUARTER;
  while (q >= wheel.committed + CLICK && clicks.length < 4) {
    wheel.committed += 1;
    clicks.push(1);
  }
  while (q <= wheel.committed - CLICK && clicks.length < 4) {
    wheel.committed -= 1;
    clicks.push(-1);
  }
  return clicks;
}
