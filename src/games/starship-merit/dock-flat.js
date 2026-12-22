import { lanternsAt, portAngleAt } from './dock.js';

const INK = '#5E4632';

/**
 * Physics to screen for the flat view: the ring near the top, the approach running down the
 * screen, and the lane's cross axis mirrored so that a pilot's "slide right" moves right.
 */
export function flatView(spec, width, height) {
  const reach = Math.max(3, spec.x - spec.portX + 0.8, ...lanternsAt(spec).map((lantern) => lantern.x - spec.portX + 0.6));
  const scale = Math.min((height * 0.7) / reach, width / 5.2);
  const ox = width * 0.5;
  const oy = Math.max(height * 0.16, scale * 1.4);
  return { scale, at: (x, y) => [ox - (y - spec.portY) * scale, oy + (x - spec.portX) * scale] };
}

/**
 * The docking view without WebGL: Horizon seen from above on a transparent 2D canvas over the
 * painted sky, flying up the screen to the ring at the top, so the pad's pictures hold: up is
 * forward, the side arrows slide her left and right on the screen. The lanterns mark the lane.
 * Same contract as the 3D view: resize(w, h), update(state, spec), destroy().
 */
export function createFlatDock(canvas, { spec } = {}) {
  const ctx = canvas.getContext('2d');
  let width = 1;
  let height = 1;
  let ratio = 1;

  function resize(w, h) {
    width = Math.max(1, w);
    height = Math.max(1, h);
    ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }

  const view = (current) => flatView(current, width, height);

  function ring(x, y, r, color, line) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = line + 3;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  }

  function update(state, current = spec) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const { scale, at } = view(current);
    const [px, py] = at(current.portX, current.portY);
    const [, sy] = at(current.x + 0.6, current.portY);
    // the lane: a soft cream band with a dashed centre line
    ctx.fillStyle = 'rgba(255, 243, 207, 0.12)';
    ctx.fillRect(px - current.align * scale, py, current.align * 2 * scale, sy - py);
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(255, 243, 207, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, sy);
    ctx.stroke();
    ctx.setLineDash([]);
    // lanterns
    lanternsAt(current).forEach((lantern, i) => {
      const [lx, ly] = at(lantern.x, lantern.y);
      const lit = state.lamps?.[i];
      if (lit) {
        ctx.fillStyle = 'rgba(255, 236, 190, 0.35)';
        ctx.beginPath();
        ctx.arc(lx, ly, scale * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ring(lx, ly, scale * 0.24, lit ? '#fff3cf' : '#d4a857', 5);
    });
    // the station above the ring, rocking with the ring's spin
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(portAngleAt(current, state.t) - current.portAngle);
    ctx.fillStyle = '#e6d5b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    const bw = scale * 1.2;
    const bh = scale * 1.1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-bw / 2, -bh - scale * 0.1, bw, bh, 12);
    else ctx.rect(-bw / 2, -bh - scale * 0.1, bw, bh);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd98c';
    for (const [x, y] of [[-0.25, -0.8], [0.2, -0.5], [-0.3, -0.35]]) {
      ctx.fillRect(x * scale - 6, y * scale - 6, 12, 12);
    }
    ring(0, 0, scale * 0.62, '#d4a857', 8);
    ctx.restore();
    // Horizon, nose along her heading (up the screen when she faces the ring)
    const [hx, hy] = at(state.x, state.y);
    const k = scale * 0.34;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(state.angle - Math.PI / 2);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillStyle = '#9db08f';
    ctx.beginPath();
    ctx.moveTo(k * 0.6, -k * 0.5);
    ctx.lineTo(k * 1.3, -k * 1.1);
    ctx.lineTo(k * 1.5, -k * 0.4);
    ctx.moveTo(k * 0.6, k * 0.5);
    ctx.lineTo(k * 1.3, k * 1.1);
    ctx.lineTo(k * 1.5, k * 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3ecdd';
    ctx.beginPath();
    ctx.moveTo(-k * 1.6, 0);
    ctx.quadraticCurveTo(-k * 1.2, -k * 0.55, -k * 0.2, -k * 0.55);
    ctx.lineTo(k * 1.4, -k * 0.5);
    ctx.lineTo(k * 1.4, k * 0.5);
    ctx.lineTo(-k * 0.2, k * 0.55);
    ctx.quadraticCurveTo(-k * 1.2, k * 0.55, -k * 1.6, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#93aab7';
    ctx.beginPath();
    ctx.arc(-k * 0.6, 0, k * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  return {
    mode: 'flat',
    resize,
    update,
    destroy() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
