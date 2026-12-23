// Orbit sim. World is 1000 x 1000 units. dt fixed at 0.02 s; velocity Verlet; no randomness.
export const DT = 0.02;
export const NOTCH = 15; // launch speed per power notch (units per second)
export const TMAX = 60;
export const LOST = [-200, 1200]; // leaving this square ends the flight ('lost')
export function launch(spec, angleDeg, notch) {
  // angle: compass-style, 0 = up (north), 90 = right (east), clockwise. y grows downward on screen.
  const a = (angleDeg * Math.PI) / 180;
  return { x: spec.pad[0], y: spec.pad[1], vx: Math.sin(a) * notch * NOTCH, vy: -Math.cos(a) * notch * NOTCH };
}
function acc(spec, x, y) {
  let ax = 0; let ay = 0;
  for (const b of spec.bodies) {
    const dx = b.x - x; const dy = b.y - y; const r2 = dx * dx + dy * dy; const r = Math.sqrt(r2);
    const f = b.mu / (r2 * r); ax += f * dx; ay += f * dy;
  }
  return [ax, ay];
}
/** Returns { result: 'goal'|'landed'|'lost'|'lap'|'timeout', path: [[x,y]...every 5th step], t, gates } */
export function fly(spec, angleDeg, notch) {
  let s = launch(spec, angleDeg, notch); const seen = new Set(); const path = [[s.x, s.y]]; let gate = 0; const out = { gates: 0 };
  let [ax, ay] = acc(spec, s.x, s.y);
  let sweep = 0; let lastAng = Math.atan2(s.y - spec.orbitAround[1], s.x - spec.orbitAround[0]);
  for (let i = 0; i < TMAX / DT; i++) {
    s.x += s.vx * DT + 0.5 * ax * DT * DT; s.y += s.vy * DT + 0.5 * ay * DT * DT;
    const [nx, ny] = acc(spec, s.x, s.y);
    s.vx += 0.5 * (ax + nx) * DT; s.vy += 0.5 * (ay + ny) * DT; ax = nx; ay = ny;
    if (i % 5 === 0) path.push([s.x, s.y]);
    { const ang = Math.atan2(s.y - spec.orbitAround[1], s.x - spec.orbitAround[0]); let d = ang - lastAng; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; sweep += Math.abs(d); lastAng = ang; }
    for (const b of spec.bodies) if (Math.hypot(s.x - b.x, s.y - b.y) < b.R) return { result: 'landed', path, t: i * DT, gates: gate };
    if (s.x < LOST[0] || s.x > LOST[1] || s.y < LOST[0] || s.y > LOST[1]) return { result: 'lost', path, t: i * DT, gates: gate };
    if (spec.gates) {
      if (spec.anyOrder) spec.gates.forEach((g, k) => { if (Math.hypot(s.x - g[0], s.y - g[1]) < spec.gateR) seen.add(k); });
      else if (gate < spec.gates.length && Math.hypot(s.x - spec.gates[gate][0], s.y - spec.gates[gate][1]) < spec.gateR) gate++;
      if (spec.anyOrder) gate = seen.size;
      if (gate === spec.gates.length) return { result: 'goal', path, t: i * DT, gates: gate };
    }
    if (sweep >= 2 * Math.PI) return { result: 'lap', path, t: i * DT, gates: gate }; // one full lap round the main body without winning: the tether brings it home
  }
  return { result: 'timeout', path, t: TMAX, gates: gate };
}
