// The illustrated opening panels: one full-bleed picture per spoken line, composed for both orientations.
import { h as dom, px } from '../ui.js';
import { spaceBackdrop } from './space.js';
import { planetUrl, planetFrame } from './planets.js';
import { figure, pip, isAdult, FIG_RATIO } from './figure.js';
import { horizon } from './ship.js';
import { roomScene } from './rooms.js';

const INK = '#0A1030';
const TINT = {
  'deck-four': { sky: ['#05081C', '#13214F'], neb: ['#6A4CC0', '#C2417D', '#2FD3E6'] },
  moonlight: { sky: ['#05081C', '#0B1233'], neb: ['#6A4CC0', '#4A5CC0', '#BFD8FF'] },
  'red-dust': { sky: ['#1A0F1F', '#4A2230'], neb: ['#C2417D', '#C6612B', '#FFB36B'] },
  giants: { sky: ['#0E0B26', '#2A1B3A'], neb: ['#FFC15E', '#6A4CC0', '#C2417D'] },
  rings: { sky: ['#070A24', '#16124A'], neb: ['#2FD3E6', '#C2417D', '#6A4CC0'] },
};
const img = (kind, d, x, y, opts = {}) => { const f = planetFrame(kind); const s = d * f; return dom('img', { src: planetUrl(kind, Math.round(d), opts), alt: '', style: { position: 'absolute', left: px(x - s / 2), top: px(y - s / 2), width: px(s), height: px(s), pointerEvents: 'none' } }); };
const person = (who, state, hh, x, y, opts) => { const w = hh * (isAdult(who) ? FIG_RATIO.adult : FIG_RATIO.child); return dom('div', { style: { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(hh), filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.5))', pointerEvents: 'none' }, html: figure(who, state, opts).replace('<svg ', '<svg style="width:100%;height:100%" ') }); };
const ship = (x, y, w, rot = 0, lit = 'lit') => dom('div', { style: { position: 'absolute', left: px(x), top: px(y), width: px(w), transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.5))', pointerEvents: 'none' }, html: horizon({ windows: lit }) });
const plate = (x, y, text, big = false) => dom('div', { class: 'decalplate', style: { left: px(x), top: px(y), fontSize: big ? '40px' : '28px' } }, text);
const sunburst = (x, y, r) => dom('div', { style: { position: 'absolute', left: px(x - r), top: px(y - r), width: px(2 * r), height: px(2 * r), pointerEvents: 'none' }, html: `<svg viewBox="-100 -100 200 200" width="${2 * r}" height="${2 * r}" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283; const long = i % 2 === 0; const r1 = long ? 98 : 74; return `<path d="M${Math.cos(a - 0.12) * 46} ${Math.sin(a - 0.12) * 46} L${Math.cos(a) * r1} ${Math.sin(a) * r1} L${Math.cos(a + 0.12) * 46} ${Math.sin(a + 0.12) * 46}Z" fill="${long ? '#FFC93C' : '#FFA35C'}" opacity=".85"/>`; }).join('')}<circle r="40" fill="#FFE9BC" stroke="${INK}" stroke-width="3"/><circle r="30" fill="#FFC93C"/></svg>` });

/** Rocks drifting in the belt: faceted, amber on one edge. */
function rocks(el, w, hh, n, seed, scale = 1) {
  let a = seed; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let i = 0; i < n; i++) { const r = (10 + rnd() * 34) * scale; const x = rnd() * w; const y = rnd() * hh * 0.85 + hh * 0.05; const pts = Array.from({ length: 7 }, (_, k) => { const t = (k / 7) * 6.283; const rr = r * (0.7 + rnd() * 0.45); return `${(Math.cos(t) * rr).toFixed(1)},${(Math.sin(t) * rr * 0.8).toFixed(1)}`; }).join(' '); el.append(dom('div', { style: { position: 'absolute', left: px(x - r * 1.3), top: px(y - r * 1.1), width: px(r * 2.6), height: px(r * 2.2), pointerEvents: 'none' }, html: `<svg viewBox="${-r * 1.3} ${-r * 1.1} ${r * 2.6} ${r * 2.2}" width="${r * 2.6}" height="${r * 2.2}"><defs><linearGradient id="rk${seed}${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B58A5C"/><stop offset=".45" stop-color="#6A4F6E"/><stop offset="1" stop-color="#241B4A"/></linearGradient></defs><polygon points="${pts}" fill="url(#rk${seed}${i})" stroke="#FFC15E" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="${-r * 0.2}" cy="${-r * 0.15}" rx="${r * 0.22}" ry="${r * 0.14}" fill="#241B4A" opacity=".45"/><ellipse cx="${r * 0.3}" cy="${r * 0.2}" rx="${r * 0.14}" ry="${r * 0.09}" fill="#241B4A" opacity=".4"/><polygon points="${pts}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/></svg>` })); }
}

function spaceLayer(el, w, hh, chapter, seed) {
  const T = TINT[chapter]; const bg = dom('div', { style: { position: 'absolute', inset: 0 } }); el.append(bg);
  spaceBackdrop(bg, { seed, w, h: hh, sky: T.sky, dpr: 1, drift: false, neb: [{ x: w * 0.2, y: hh * 0.25, size: Math.max(w, hh) * 0.9, a: T.neb[0], b: T.neb[1], c: T.neb[2], o: 0.8 }, { x: w * 0.85, y: hh * 0.7, size: Math.max(w, hh) * 0.6, a: T.neb[1], b: T.neb[0], c: T.neb[2], o: 0.5 }] });
}

/** Each panel: [chapter][index]. Receives helper context and fills the element. */
const rm = (fn) => Object.assign(fn, { room: true });
const R = {
  'deck-four': [
    (c) => { const { el, w, hh, m } = c; el.append(img('earth', w * 1.4, w * 0.5, hh * 0.56 + w * 0.7, { sun: [-0.95, 0.1, 0.3], tilt: 8, spin: 0.38, dpr: 1 }), sunburst(w * 0.04, hh * 0.78, m * 0.16), ship(w * 0.18, hh * 0.1, w * 0.62, -6)); },
    (c) => { const { el, w, hh, m } = c; el.append(img('earth', w * 1.4, w * 0.5, hh * 0.62 + w * 0.7, { sun: [-0.95, 0.1, 0.3], tilt: 8, spin: 0.38 })); for (let i = 0; i < 5; i++) el.append(sunburst(w * (0.1 + i * 0.19), hh * (0.62 - Math.sin((i / 4) * Math.PI) * 0.12), m * 0.06)); el.append(plate(w * 0.5 - 70, hh * 0.12, 'x 16', true), ship(w * 0.3, hh * 0.28, w * 0.44, -4)); },
    rm((c) => c.room('deck-four', { audrey: 'idle', crew: 'idle' }, 'mommy')),
    (c) => { const { el, w, hh, m } = c; el.append(book(w, hh, m), person('mommy', 'point', hh * 0.55, w * 0.74, hh * 0.38), person('audrey', 'point', hh * 0.4, w * 0.06, hh * 0.5)); },
    (c) => { const { el, w, hh, m } = c; el.append(dom('div', { class: 'glowdisc', style: { left: px(w / 2 - m * 0.4), top: px(hh * 0.18), width: px(m * 0.8), height: px(m * 0.8) } }), dom('div', { style: { position: 'absolute', left: px(w / 2 - m * 0.19), top: px(hh * 0.24), width: px(m * 0.38), height: px(m * 0.38) }, html: pip('glad').replace('<svg ', '<svg style="width:100%;height:100%" ') }), person('audrey', 'glad', hh * 0.52, w * 0.1, hh * 0.44)); },
    (c) => { const { el, w, hh, m } = c; el.append(wireTiles(w, hh, m), person('daddy', 'point', hh * 0.55, w * 0.7, hh * 0.38), person('audrey', 'thinking', hh * 0.4, w * 0.08, hh * 0.52)); },
  ],
  moonlight: [
    (c) => { const { el, w, hh } = c; el.append(img('moon', w * 1.5, w * 0.5, hh * 0.66 + w * 0.75, { sun: [0.5, 0.6, 0.6], tilt: 0 }), ship(w * 0.32, hh * 0.18, w * 0.3, -5)); },
    (c) => { const { el, w, hh, m } = c; el.append(img('moon', w * 1.5, w * 0.5, hh * 0.7 + w * 0.75, { sun: [0.4, 0.6, 0.6] }), img('earth', m * 0.62, w * 0.62, hh * 0.32, { sun: [0.7, 0.2, 0.7], tilt: 10, spin: 0.55 })); },
    rm((c) => c.room('moonlight', { audrey: 'idle', crew: 'point' })),
    rm((c) => { c.room('moonlight', { audrey: 'point', crew: 'point' }, null, true); }),
  ],
  'red-dust': [
    (c) => { const { el, w, hh, m } = c; el.append(img('mars', m * 1.55, w * 0.62, hh * 0.4, { sun: [-0.5, 0.3, 0.8], tilt: 6, spin: 0.2 }), ship(w * 0.08, hh * 0.58, w * 0.5, 4)); },
    (c) => { const { el, w, hh, m } = c; el.append(volcano(w, hh), plate(w * 0.62, hh * 0.18, 'x 2.5', true)); },
    (c) => { const { el, w, hh, m } = c; el.append(img('mars', m * 1.4, w * 0.82, hh * 0.18, { sun: [-0.5, 0.3, 0.8], tilt: 6 }), img('phobos', m * 0.8, w * 0.4, hh * 0.4, { sun: [0.6, 0.6, 0.5] }), ship(w * 0.58, hh * 0.62, w * 0.34, -3)); },
    rm((c) => { c.room('red-dust', { audrey: 'idle', crew: 'wave' }); c.el.append(spanner(c.w, c.hh)); }),
  ],
  giants: [
    (c) => { const { el, w, hh } = c; rocks(el, w, hh, 14, 7, 1.1); el.append(ship(w * 0.2, hh * 0.3, w * 0.42, -4)); },
    (c) => { const { el, w, hh } = c; rocks(el, w, hh, 9, 9, 0.35); el.append(ship(w * 0.46, hh * 0.46, w * 0.08, -3), plate(w * 0.5 - 90, hh * 0.76, 'mostly empty')); },
    (c) => { const { el, w, hh, m } = c; el.append(img('jupiter', m * 1.5, w * 0.62, hh * 0.48, { sun: [-0.7, 0.3, 0.6], tilt: 5, spin: 0.1 }), ship(w * 0.06, hh * 0.58, w * 0.4, 3)); },
    rm((c) => c.room('giants', { audrey: 'idle', crew: 'point' })),
  ],
  rings: [
    (c) => { const { el, w, hh, m } = c; el.append(img('saturn', m * 0.95, w * 0.5, hh * 0.46, { sun: [-0.5, 0.7, 0.5], tilt: 20, roll: -10, spin: 0.3 }), img('earth', m * 0.075, w * 0.86, hh * 0.72, { sun: [-0.5, 0.4, 0.7] }), plate(w * 0.78, hh * 0.78, 'Earth')); },
    (c) => { const { el, w, hh, m } = c; el.append(dom('div', { style: { position: 'absolute', left: 0, top: px(hh * 0.46), width: px(w), height: '5px', background: 'linear-gradient(90deg, transparent, #F0D9A0 12%, #F8EBC4 50%, #F0D9A0 88%, transparent)', boxShadow: '0 0 24px #F0D9A0' } }), img('saturn', m * 0.5, w * 0.84, hh * 0.2, { sun: [-0.5, 0.7, 0.5], tilt: 4 }), ...ruler10(w, hh)); },
    rm((c) => c.room('rings', { audrey: 'idle', crew: 'idle' })),
  ],
};

function book(w, hh, m) {
  return dom('div', { style: { position: 'absolute', left: px(w * 0.5 - m * 0.42), top: px(hh * 0.22), width: px(m * 0.84), height: px(m * 0.6) }, html: `<svg viewBox="0 0 400 290" width="100%" height="100%" aria-hidden="true"><path d="M20 40 Q200 10 200 40 Q200 10 380 40 V250 Q200 220 200 250 Q200 220 20 250Z" fill="#FF6A1F" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M34 52 Q200 28 200 58 V232 Q200 204 34 234Z" fill="#FFF6DD" stroke="${INK}" stroke-width="3"/><path d="M366 52 Q200 28 200 58 V232 Q200 204 366 234Z" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>${[80, 105, 130, 155].map((y) => `<path d="M54 ${y} Q120 ${y - 14} 184 ${y + 2}" stroke="#2FD3E6" stroke-opacity=".5" stroke-width="2" fill="none"/><path d="M216 ${y + 2} Q280 ${y - 14} 346 ${y}" stroke="#2FD3E6" stroke-opacity=".5" stroke-width="2" fill="none"/>`).join('')}<path d="M232 96 Q280 80 330 92" stroke="#E8A02E" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="200" cy="250" r="0"/></svg>` });
}
function wireTiles(w, hh, m) {
  const tiles = [[0.2, 0.2, 'S', 0], [0.34, 0.12, 'C', 1], [0.5, 0.22, 'T', 0], [0.4, 0.34, 'C', 2], [0.26, 0.38, 'S', 1], [0.58, 0.4, 'C', 3]]; const s = m * 0.2;
  return dom('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none' }, html: tiles.map(([a, b, t, r]) => { const open = { S: [[0, -1], [0, 1]], C: [[0, -1], [1, 0]], T: [[1, 0], [0, 1], [-1, 0]] }[t]; const ang = r * 90; return `<svg style="position:absolute;left:${w * a}px;top:${hh * b}px;transform:rotate(${ang + 6 * (a * 10 % 3 - 1)}deg)" viewBox="-50 -50 100 100" width="${s}" height="${s}">${open.map(([x, y]) => `<path d="M0 0 L${x * 50} ${y * 50}" stroke="${INK}" stroke-width="30"/>`).join('')}<circle r="15" fill="${INK}"/>${open.map(([x, y]) => `<path d="M0 0 L${x * 50} ${y * 50}" stroke="#F4E9CE" stroke-width="22"/>`).join('')}<circle r="11" fill="#F4E9CE"/>${open.map(([x, y]) => `<path d="M0 0 L${x * 50} ${y * 50}" stroke="#16224F" stroke-width="9"/>`).join('')}</svg>`; }).join('') });
}
function volcano(w, hh) {
  const rocks = Array.from({ length: 9 }, (_, i) => { const x = w * (0.05 + i * 0.115 + (i % 3) * 0.02); const y = hh * (0.9 + (i % 4) * 0.025); const r = 12 + (i * 7) % 20; return `<path d="M${x - r} ${y} L${x - r * 0.6} ${y - r * 0.8} L${x + r * 0.2} ${y - r} L${x + r} ${y - r * 0.2} L${x + r * 0.9} ${y}Z" fill="#7A3A22" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - r * 0.6} ${y - r * 0.8} L${x + r * 0.2} ${y - r} L${x - r * 0.1} ${y - r * 0.3}Z" fill="#C4693A" opacity=".8"/>`; }).join('');
  return dom('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none' }, html: `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" aria-hidden="true"><defs>
    <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1838"/><stop offset=".55" stop-color="#8A3A4A"/><stop offset="1" stop-color="#F0905A"/></linearGradient>
    <linearGradient id="vlit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F08A4A"/><stop offset="1" stop-color="#A8481F"/></linearGradient>
    <linearGradient id="vsh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A3A24"/><stop offset="1" stop-color="#4A1E22"/></linearGradient>
    <radialGradient id="vsun"><stop offset="0" stop-color="#FFE9BC" stop-opacity=".95"/><stop offset=".4" stop-color="#FFB36B" stop-opacity=".5"/><stop offset="1" stop-color="#FFB36B" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${hh}" fill="url(#vsky)"/><circle cx="${w * 0.14}" cy="${hh * 0.62}" r="${hh * 0.34}" fill="url(#vsun)"/><circle cx="${w * 0.14}" cy="${hh * 0.62}" r="${hh * 0.05}" fill="#FFF1D0"/>
    ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 197) % w}" cy="${(i * 83) % (hh * 0.3)}" r="${1 + (i % 3) * 0.6}" fill="#F4E9CE" opacity="${0.3 + (i % 5) * 0.12}"/>`).join('')}
    <path d="M0 ${hh * 0.72} L${w * 0.12} ${hh * 0.62} L${w * 0.24} ${hh * 0.7} L${w * 0.36} ${hh * 0.58} L${w * 0.5} ${hh * 0.68} L${w * 0.68} ${hh * 0.6} L${w * 0.82} ${hh * 0.7} L${w} ${hh * 0.62} V${hh} H0Z" fill="#7A3A4A" opacity=".7"/>
    <path d="M0 ${hh * 0.82} L${w * 0.16} ${hh * 0.74} L${w * 0.3} ${hh * 0.42} Q${w * 0.5} ${hh * 0.3} ${w * 0.7} ${hh * 0.42} L${w * 0.86} ${hh * 0.74} L${w} ${hh * 0.82} V${hh} H0Z" fill="url(#vsh)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${w * 0.3} ${hh * 0.42} Q${w * 0.4} ${hh * 0.34} ${w * 0.5} ${hh * 0.375} L${w * 0.46} ${hh * 0.62} L${w * 0.5} ${hh * 0.84} L${w * 0.3} ${hh * 0.84} L${w * 0.16} ${hh * 0.74}Z" fill="url(#vlit)" opacity=".95"/>
    <path d="M${w * 0.5} ${hh * 0.375} Q${w * 0.6} ${hh * 0.34} ${w * 0.7} ${hh * 0.42} L${w * 0.86} ${hh * 0.74} L${w * 0.68} ${hh * 0.8} L${w * 0.56} ${hh * 0.66}Z" fill="#6A2E24" opacity=".7"/>
    <path d="M${w * 0.3} ${hh * 0.42} Q${w * 0.5} ${hh * 0.3} ${w * 0.7} ${hh * 0.42} L${w * 0.86} ${hh * 0.74} L${w} ${hh * 0.82} V${hh} H0 V${hh * 0.82} L${w * 0.16} ${hh * 0.74}Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="${w * 0.5}" cy="${hh * 0.375}" rx="${w * 0.15}" ry="${hh * 0.03}" fill="#2A1218" stroke="${INK}" stroke-width="3"/><path d="M${w * 0.36} ${hh * 0.372} Q${w * 0.5} ${hh * 0.345} ${w * 0.64} ${hh * 0.372}" fill="none" stroke="#FFD9A8" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <path d="M${w * 0.34} ${hh * 0.5} L${w * 0.3} ${hh * 0.74} M${w * 0.42} ${hh * 0.45} L${w * 0.4} ${hh * 0.78} M${w * 0.66} ${hh * 0.52} L${w * 0.7} ${hh * 0.74}" stroke="#FFD0A0" stroke-width="3" opacity=".3"/>
    <path d="M0 ${hh * 0.9} Q${w * 0.3} ${hh * 0.82} ${w * 0.6} ${hh * 0.89} T${w} ${hh * 0.85} V${hh} H0Z" fill="#B8532A" opacity=".75"/>${rocks}
    <path d="M${w * 0.8} ${hh * 0.86} L${w * 0.845} ${hh * 0.7} L${w * 0.88} ${hh * 0.78} L${w * 0.915} ${hh * 0.62} L${w * 0.97} ${hh * 0.86}Z" fill="#9A6A58" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${w * 0.915} ${hh * 0.62} L${w * 0.93} ${hh * 0.67} L${w * 0.905} ${hh * 0.66} L${w * 0.9} ${hh * 0.7}Z" fill="#F4E9CE" stroke="${INK}" stroke-width="2"/>
    <text x="${w * 0.9}" y="${hh * 0.57}" font-family="Orbitron, sans-serif" font-weight="700" font-size="18" text-anchor="middle" fill="#F4E9CE" stroke="${INK}" stroke-width="4" paint-order="stroke">Everest</text></svg>` });
}
function spanner(w, hh) { return dom('div', { style: { position: 'absolute', left: px(w * 0.45), top: px(hh * 0.3), width: '140px', height: '60px', transform: 'rotate(-24deg)', pointerEvents: 'none', filter: 'drop-shadow(0 8px 8px rgba(0,0,0,.5))' }, html: `<svg viewBox="0 0 140 60" width="140" height="60" aria-hidden="true"><path d="M10 30 H100" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M10 30 H100" stroke="#F4E9CE" stroke-width="13" stroke-linecap="round"/><path d="M100 30 a22 22 0 1 0 0 0.1" fill="none"/><path d="M96 14 a22 22 0 1 1 0 32 v-9 h18 v-14 h-18Z" fill="#FF6A1F" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>` }); }
function ruler10(w, hh) { return [dom('div', { style: { position: 'absolute', left: px(w * 0.08), top: px(hh * 0.5), height: px(hh * 0.18), width: '60px', pointerEvents: 'none' }, html: `<svg viewBox="0 0 60 140" width="60" height="100%" preserveAspectRatio="none" aria-hidden="true"><path d="M30 6 V134 M18 6 H42 M18 134 H42" stroke="#F4E9CE" stroke-width="3.4" stroke-linecap="round"/></svg>` }), dom('div', { class: 'decalplate', style: { left: px(w * 0.08 + 56), top: px(hh * 0.56) } }, '10 m')]; }

export const PANEL_COUNT = Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v.length]));

/** Build panel `index` of a chapter as an element filling w x h. */
export function panelScene(chapter, index, w, hh, dpr = 1) {
  const el = dom('div', { class: 'panelscene', style: { position: 'absolute', inset: 0, overflow: 'hidden' } }); const m = Math.min(w, hh);
  const recipe = R[chapter][index];
  const ctx = { el, w, hh, m, room: (ch, who, crewWho, bigWindow) => { const r = roomScene({ chapter: ch, w, h: hh, mode: 'lit', who, pipState: who.audrey ? 'idle' : false, dpr, crewWho, bigWindow }); el.append(r.el); } };
  const roomPanel = Boolean(recipe.room);
  if (!roomPanel) spaceLayer(el, w, hh, chapter, 21 + index);
  recipe(ctx);
  if (roomPanel) { /* roomScene draws its own sky */ }
  el.append(dom('div', { class: 'halftone' }), dom('div', { class: 'grain' }));
  return el;
}
