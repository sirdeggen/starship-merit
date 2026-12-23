// Lost probe. Grid 8x8, labels A1..H8. A ping at a cell reports the taxi distance (steps along squares) to the probe.
import { label } from './chart.mjs';
export const taxi = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
export function candidates(n, pings) {
  const out = [];
  for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) if (pings.every((p) => taxi(p.at, [c, r]) === p.d)) out.push([c, r]);
  return out;
}
