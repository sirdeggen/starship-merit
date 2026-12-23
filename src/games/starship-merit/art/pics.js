// Small drawings of what she made, for the Log, the Discovery card and the rooms.
import { PUZ } from '../data.js';
import { moonSvg } from './moon.js';
import { opens } from '../rules/wire.js';

const INK = '#0A1030';
const DX = [0, 1, 0, -1]; const DY = [-1, 0, 1, 0];
export function puzzlePic(id, made, size = 96) {
  const P = PUZ[id]; const fam = P.family; const f = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" width="${size}" height="${size}" aria-hidden="true"><rect x="2" y="2" width="96" height="96" rx="16" fill="#13214F" stroke="${INK}" stroke-width="4"/>${inner}</svg>`;
  if (fam === 'wire') {
    const b = P.board; const cs = Math.min(84 / b.w, 84 / b.h); const ox = 50 - (b.w * cs) / 2; const oy = 50 - (b.h * cs) / 2; const c = (x, y) => [ox + (x + 0.5) * cs, oy + (y + 0.5) * cs];
    const tiles = (made?.placed || P.solution.map((t) => [t.c, t.r, t.type, t.rot])).map(([x, y, t, r]) => opens(t, r).map((s) => { const [cx, cy] = c(x, y); return `<path d="M${cx} ${cy} L${cx + DX[s] * cs / 2} ${cy + DY[s] * cs / 2}" stroke="#F4E9CE" stroke-width="${cs * 0.2}" stroke-linecap="round"/>`; }).join('')).join('');
    const parts = b.parts.map((p) => { const [cx, cy] = c(p.c, p.r); return p.t === 'lamp' ? `<circle cx="${cx}" cy="${cy}" r="${cs * 0.3}" fill="${made?.dim ? '#E8A02E' : '#FFC93C'}" stroke="${INK}" stroke-width="2"/>` : p.t === 'battery' ? `<rect x="${cx - cs * 0.22}" y="${cy - cs * 0.3}" width="${cs * 0.44}" height="${cs * 0.6}" rx="3" fill="#2FD3E6" stroke="${INK}" stroke-width="2"/>` : `<rect x="${cx - cs * 0.25}" y="${cy - cs * 0.25}" width="${cs * 0.5}" height="${cs * 0.5}" rx="3" fill="#FF6A1F" stroke="${INK}" stroke-width="2"/>`; }).join('');
    return f(tiles + parts);
  }
  if (fam === 'earth' || fam === 'window') return f(`<circle cx="50" cy="50" r="30" fill="#1B7FC4" stroke="${INK}" stroke-width="3"/><path d="M50 50 L80 50 A30 30 0 0 0 50 20Z" fill="#0A1030" opacity=".35"/><path d="M50 20 V8 L66 14 L50 22" fill="#FF6A1F" stroke="${INK}" stroke-width="2"/><circle cx="86" cy="50" r="7" fill="#FFC93C"/>`);
  if (fam === 'phases') return f(`<g transform="translate(50 50)">${moonSvg(32, made?.mus?.[5] ?? 135).replace(/<svg[^>]*>/, '<g>').replace('</svg>', '</g>')}</g>`);
  if (fam === 'beads') { const t = made?.tokens || { U: 9, T: 10, H: 0 }; return f(`${Array.from({ length: Math.min(9, t.U) }, (_, i) => `<circle cx="${18 + (i % 3) * 10}" cy="${24 + Math.floor(i / 3) * 10}" r="4.4" fill="#E8B33A" stroke="${INK}" stroke-width="1.4"/>`).join('')}${Array.from({ length: Math.min(6, t.T) }, (_, i) => `<rect x="${52 + (i % 2) * 22}" y="${14 + Math.floor(i / 2) * 14}" width="18" height="9" rx="4" fill="#E8B33A" stroke="${INK}" stroke-width="1.6"/>`).join('')}<rect x="14" y="62" width="72" height="12" rx="6" fill="#F4E9CE" stroke="${INK}" stroke-width="2"/><text x="50" y="90" text-anchor="middle" font-family="Orbitron" font-weight="700" font-size="14" fill="#F4E9CE">${id === 'pea-seed' ? '109' : ''}</text>`); }
  if (fam === 'drift') return f(`<path d="M16 76 L16 30 L70 30 L70 66 L84 66" fill="none" stroke="#FFA35C" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/><circle cx="84" cy="66" r="9" fill="#2FD3E6" stroke="${INK}" stroke-width="3"/><circle cx="16" cy="76" r="7" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>`);
  if (fam === 'chart') return f(`${Array.from({ length: 5 }, (_, i) => `<path d="M14 ${24 + i * 14} H86 M${20 + i * 15} 20 V84" stroke="#2FD3E6" stroke-width="1" opacity=".4"/>`).join('')}<path d="M22 38 L36 74 L50 38 L64 74 L78 38" fill="none" stroke="#F4E9CE" stroke-width="3" stroke-linejoin="round"/>${[[22, 38], [36, 74], [50, 38], [64, 74], [78, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#FFC93C" stroke="${INK}" stroke-width="2"/>`).join('')}`);
  if (fam === 'evidence') return f(`<path d="M14 80 H86" stroke="#F4E9CE" stroke-width="3"/><path d="M22 74 L28 56 L42 56 L46 74Z M54 74 L60 52 L74 56 L78 74Z" fill="#DCEBF7" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="30" r="12" fill="#B07A55" stroke="${INK}" stroke-width="3"/>`);
  return f(`<circle cx="62" cy="52" r="16" fill="#E8D3A0" stroke="${INK}" stroke-width="3"/><ellipse cx="62" cy="52" rx="30" ry="8" fill="none" stroke="#F0D9A0" stroke-width="3"/><path d="M12 82 Q28 20 70 24" fill="none" stroke="#FFC93C" stroke-width="3.4" stroke-dasharray="3 6" stroke-linecap="round"/><circle cx="12" cy="82" r="5" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`);
}
