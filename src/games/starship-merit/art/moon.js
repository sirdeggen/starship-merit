// Flat Moon-phase pictures and the pin's sky window (equator, equinox: a simplified sky on one east-west arc).
import { skyPicture, illum } from '../rules/sky.js';
const INK = '#0A1030';
let n = 0;

/** A phase picture: mu is the Moon's angle from the Sun (0 new, 90 first quarter, 180 full, 270 last quarter). */
export function moonSvg(r, mu, { uid = `m${n++}`, ring = true } = {}) {
  const k = illum(mu); const right = Math.sin((mu * Math.PI) / 180) >= 0; const rx = Math.abs(1 - 2 * k) * r;
  const lit = k < 0.01 ? '' : `<path d="M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${rx} ${r} 0 0 ${k > 0.5 ? 1 : 0} 0 ${-r}Z" fill="url(#${uid}l)" transform="${right ? '' : 'scale(-1 1)'}"/>`;
  return `<svg viewBox="${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}" width="${2 * r + 12}" height="${2 * r + 12}" aria-hidden="true"><defs><radialGradient id="${uid}l" cx=".35" cy=".35" r=".9"><stop offset="0" stop-color="#FFFFF4"/><stop offset=".6" stop-color="#E6E0CE"/><stop offset="1" stop-color="#B9B4A8"/></radialGradient></defs>
    <circle r="${r}" fill="#1B2750"/>${lit}<circle r="${r}" fill="none" stroke="${INK}" stroke-width="3.4"/>${k > 0.4 ? `<circle cx="${(right ? -1 : 1) * r * 0.2}" cy="${-r * 0.25}" r="${r * 0.14}" fill="#8A867A" opacity=".5"/><circle cx="${(right ? 1 : -1) * r * 0.3}" cy="${r * 0.3}" r="${r * 0.1}" fill="#8A867A" opacity=".5"/>` : ''}</svg>`;
}

const lerp = (a, b, t) => a + (b - a) * t;
const mixc = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return `#${x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('')}`; };

/** The sky as seen from the pin: sun and (when mu is given) Moon, by time and phase. */
export function skyWindowSvg(phi, mu, w, hh) {
  const id = `s${n++}`; const pic = skyPicture(phi, mu ?? 0); const alt = pic.sunAlt; const horizon = hh * 0.8; const sunset = ((phi % 360) + 360) % 360 < 180;
  let top; let low;
  if (alt >= 15) { top = '#4FA3E0'; low = '#BFE6FF'; } else if (alt > -8) { const t = (alt + 8) / 23; top = mixc('#241B5C', '#4FA3E0', t); low = mixc(sunset ? '#FF6A1F' : '#FFA6B8', '#BFE6FF', Math.max(0, (t - 0.5) * 2)); } else { top = '#070A24'; low = '#1B2A66'; }
  const night = alt < -8; const body = (a, side, r, fill) => { const x = hh * 0 + (w / 2) + (side === 'west' ? 1 : -1) * Math.cos((Math.max(a, -12) * Math.PI) / 180) * w * 0.4; const y = horizon - Math.sin((Math.max(a, -12) * Math.PI) / 180) * (horizon - 26); return [x, y, r, fill]; };
  const stars = night || alt < 4 ? Array.from({ length: 26 }, (_, i) => `<circle cx="${((i * 7919) % 997) / 997 * w}" cy="${((i * 104729) % 991) / 991 * horizon * 0.9}" r="${i % 6 === 0 ? 1.8 : 1.1}" fill="#F4E9CE" opacity="${night ? 0.9 : Math.max(0, (4 - alt) / 14)}"/>`).join('') : '';
  const [sx, sy] = body(alt, pic.sunSide, 22);
  const sun = alt > -12 ? `<g transform="translate(${sx} ${sy})">${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return `<path d="M${Math.cos(a - 0.14) * 14} ${Math.sin(a - 0.14) * 14} L${Math.cos(a) * 30} ${Math.sin(a) * 30} L${Math.cos(a + 0.14) * 14} ${Math.sin(a + 0.14) * 14}Z" fill="#FFA35C"/>`; }).join('')}<circle r="17" fill="#FFC93C" stroke="${INK}" stroke-width="2.4"/></g>` : '';
  let moon = '';
  if (mu != null && pic.moonAlt > -12) { const [mx, my] = body(pic.moonAlt, pic.moonSide, 18); moon = `<g transform="translate(${mx} ${my}) scale(.9)">${moonSvg(18, mu, { uid: `${id}m` }).replace(/<svg[^>]*>/, '<g>').replace('</svg>', '</g>')}</g>`; }
  return `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" role="img" aria-label="The sky from the pin"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient><clipPath id="${id}c"><path d="M3 ${hh - 3} V${hh * 0.34} Q3 3 ${w / 2} 3 Q${w - 3} 3 ${w - 3} ${hh * 0.34} V${hh - 3}Z"/></clipPath></defs>
    <path d="M3 ${hh - 3} V${hh * 0.34} Q3 3 ${w / 2} 3 Q${w - 3} 3 ${w - 3} ${hh * 0.34} V${hh - 3}Z" fill="url(#${id}g)"/><g clip-path="url(#${id}c)">${stars}${sun}${moon}
    <path d="M0 ${horizon + 10} Q${w * 0.28} ${horizon - 18} ${w * 0.55} ${horizon + 4} T${w} ${horizon - 6} V${hh} H0Z" fill="#10163A" stroke="${INK}" stroke-width="3"/><path d="M0 ${horizon + 30} Q${w * 0.4} ${horizon + 12} ${w} ${horizon + 28} V${hh} H0Z" fill="#0A1030"/></g>
    <path d="M3 ${hh - 3} V${hh * 0.34} Q3 3 ${w / 2} 3 Q${w - 3} 3 ${w - 3} ${hh * 0.34} V${hh - 3}Z" fill="none" stroke="${INK}" stroke-width="5"/><path d="M3 ${hh - 3} V${hh * 0.34} Q3 3 ${w / 2} 3 Q${w - 3} 3 ${w - 3} ${hh * 0.34} V${hh - 3}" fill="none" stroke="#2FD3E6" stroke-width="2.4" opacity=".8" transform="translate(0 0)"/></svg>`;
}
