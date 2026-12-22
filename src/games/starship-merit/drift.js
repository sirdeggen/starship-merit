/**
 * A tethered drift along the hull. Audrey coasts, bobs, and settles onto a handhold.
 * A long frame is one short step, so a hitch cannot throw her across the boom.
 */

const MAX_DT = 1 / 30;
const STEP = 0.008;

export function createDrifter(x = 0) {
  return {
    x: Number.isFinite(x) ? x : 0,
    y: 0,
    vx: 0,
    vy: 0,
    held: false,
    goal: null,
    t: 0,
  };
}

export function holdDrift(body, x) {
  body.x = x;
  body.y = 0;
  body.vx = 0;
  body.vy = 0;
  body.goal = null;
  body.held = false;
}

export function grabDrift(body) {
  body.held = true;
  body.goal = null;
  body.vx = 0;
  body.vy = 0;
}

export function dragDrift(body, x, y, dtMs = 16) {
  const dt = Math.max(STEP, Math.min(MAX_DT, (Number(dtMs) || 16) / 1000));
  const dx = x - body.x;
  const dy = y - body.y;
  body.vx = dx / dt;
  body.vy = dy / dt;
  body.x = x;
  body.y = y;
}

export function releaseDrift(body) {
  body.held = false;
  const cap = 460;
  const speed = Math.hypot(body.vx, body.vy);
  if (speed > cap) {
    body.vx *= cap / speed;
    body.vy *= cap / speed;
  }
}

/** Push off toward a handhold. She still has to drift there. */
export function launchDrift(body, x) {
  body.held = false;
  body.goal = x;
  const dir = Math.sign(x - body.x) || 1;
  body.vx += dir * 160;
  body.vy += -36;
}

/**
 * `homeX` is the hold she is tied to. `catches` are the next holds she may take,
 * `{ index, x }`, only the ones a single push can reach.
 * Returns `{ arrived, reaching, moving }`.
 */
export function stepDrift(body, dtMs, { homeX = body.x, catches = [] } = {}) {
  let left = Math.min(MAX_DT, Math.max(0, (Number(dtMs) || 0) / 1000));
  body.t += left;
  if (!left || body.held) {
    return { arrived: false, reaching: null, moving: Boolean(body.held) };
  }
  let arrived = false;
  let reaching = null;
  while (left > 1e-4) {
    const dt = Math.min(STEP, left);
    left -= dt;
    const pulling = body.goal != null;
    const target = pulling ? body.goal : homeX;
    const k = pulling ? 20 : 6.2;
    const c = pulling ? 6.2 : 1.45;
    body.vx += (k * (target - body.x) - c * body.vx) * dt;
    body.x += body.vx * dt;
    body.vy += (-14 * body.y - 2.6 * body.vy) * dt;
    body.y += body.vy * dt;
    if (pulling && Math.abs(body.goal - body.x) < 2.4 && Math.abs(body.vx) < 24) {
      body.x = body.goal;
      body.vx *= 0.15;
      body.goal = null;
      arrived = true;
    } else if (!pulling && reaching == null) {
      for (const hold of catches) {
        const toward = Math.sign(hold.x - homeX);
        if (!toward) continue;
        const close = Math.abs(body.x - hold.x) < 36;
        const heading = Math.sign(body.vx) === toward || Math.abs(body.vx) < 36;
        if (close && heading && Math.abs(body.vx) < 280) {
          body.goal = hold.x;
          reaching = hold.index;
          break;
        }
      }
    }
  }
  const moving = body.goal != null || Math.abs(body.vx) > 10 || Math.abs(body.vy) > 10 || Math.abs(body.y) > 1.2;
  return { arrived, reaching, moving };
}
