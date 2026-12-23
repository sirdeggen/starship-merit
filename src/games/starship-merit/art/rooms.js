// The five rooms of Horizon, each a full picture in both orientations, lit or in night light.
// roomScene returns { el, spots } where spots are the places she can tap (tabs of the night round, objects she made).
import { h as dom, px } from '../ui.js';
import { spaceBackdrop } from './space.js';
import { planetUrl, planetFrame } from './planets.js';
import { figure, pip, isAdult, FIG_RATIO } from './figure.js';
import { PUZ } from '../data.js';
import { parse as parseDrift, push as pushDrift } from '../rules/drift.js';
import { moonSvg } from './moon.js';

const INK = '#0A1030';
const LIGHT = {
  'deck-four': { key: '#FF8A3D', fill: '#8CF3FF', wall: ['#16255A', '#0E1A44'], shadow: '#0B1233', sky: ['#05081C', '#13214F'], floor: ['#2A3A78', '#101A44'] },
  moonlight: { key: '#BFD8FF', fill: '#BFD8FF', wall: ['#1A2A5C', '#101C46'], shadow: '#1A2A5C', sky: ['#05081C', '#0B1233'], floor: ['#4A5778', '#1E2744'] },
  'red-dust': { key: '#FFB36B', fill: '#FF9A5A', wall: ['#3A2358', '#27183F'], shadow: '#3A2358', sky: ['#1A0F1F', '#4A2230'], floor: ['#6A4066', '#2E1B40'] },
  giants: { key: '#FFC15E', fill: '#FFC15E', wall: ['#1E1A52', '#14123A'], shadow: '#16124A', sky: ['#0E0B26', '#2A1B3A'], floor: ['#34306E', '#16123E'] },
  rings: { key: '#F0D9A0', fill: '#F0D9A0', wall: ['#16206A', '#0F1850'], shadow: '#16124A', sky: ['#070A24', '#16124A'], floor: ['#2E3C88', '#121A52'] },
};
export const lightOf = (c) => LIGHT[c];
/** Who stands how, per chapter: [Audrey, crewmate] on the board and at the rest scene, so the rooms are not one pose repeated. */
export const POSES = { board: { 'deck-four': ['point', 'hips'], moonlight: ['thinking', 'point'], 'red-dust': ['walk', 'carry'], giants: ['hips', 'idle'], rings: ['point', 'thinking'] }, rest: { 'deck-four': ['glad', 'wave'], moonlight: ['wave', 'point'], 'red-dust': ['walk', 'wave'], giants: ['point', 'thinking'], rings: ['glad', 'wave'] } };
let uid = 0;

/** What she made, hung on the wall: her drift tracks in the airlock bay, her six Moon faces in the observatory. */
function herWork(chapter, solved, w, h, land) {
  if (!solved) return '';
  if (chapter === 'red-dust') {
    const ids = ['push-off', 'handrails', 'buddy-line'].filter((p) => solved[p]?.made?.pushes?.length); if (!ids.length) return '';
    const px0 = land ? w * 0.6 : w * 0.08; const py0 = land ? h * 0.285 : h * 0.5; const pw = land ? w * 0.37 : w * 0.84; const ph = land ? h * 0.2 : h * 0.16; const cw = pw / 3;
    let o = `<rect x="${px0}" y="${py0}" width="${pw}" height="${ph}" rx="14" fill="#0B1233" stroke="${INK}" stroke-width="4"/><rect x="${px0 + 5}" y="${py0 + 5}" width="${pw - 10}" height="${ph - 10}" rx="10" fill="none" stroke="#2FD3E6" stroke-opacity=".5" stroke-width="2"/>`;
    ids.forEach((pid, k) => {
      const P = PUZ[pid]; const g = parseDrift(P.rows.map((r) => r.replace(/[AL]/g, '.'))); const cs = Math.min((cw - 22) / g.w, (ph - 24) / g.h); const ox = px0 + k * cw + (cw - cs * g.w) / 2; const oy = py0 + (ph - cs * g.h) / 2;
      const cell = (x, y) => [ox + (x + 0.5) * cs, oy + (y + 0.5) * cs]; let pos = P.walkers.map((q) => [...q]); const pts = [[pos[0]], [pos[1]]];
      for (const m of solved[pid].made.pushes) { const nx = pushDrift(g, pos, Number(m[0]), m[1]); if (!nx) continue; pos = nx; pts[Number(m[0])].push(pos[Number(m[0])]); }
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const [cx, cy] = cell(x, y); if (g.rows[y][x] === '#') o += `<circle cx="${cx}" cy="${cy}" r="${cs * 0.3}" fill="#8E7B76" stroke="${INK}" stroke-width="1.6"/>`; else if ('Hab'.includes(g.rows[y][x])) o += `<circle cx="${cx}" cy="${cy}" r="${cs * 0.34}" fill="#2FD3E6" stroke="#F4E9CE" stroke-width="2.4"/>`; }
      pts.forEach((line, wi) => { if (line.length > 1) o += `<path d="M${line.map((q) => cell(...q).join(' ')).join(' L')}" fill="none" stroke="${wi === 0 ? '#FFA35C' : '#8CF3FF'}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="${cell(...line[0])[0]}" cy="${cell(...line[0])[1]}" r="${cs * 0.16}" fill="${wi === 0 ? '#FFA35C' : '#8CF3FF'}"/>`; });
    });
    return o;
  }
  if (chapter === 'moonlight') {
    const mus = solved['moon-faces']?.made?.mus; if (!mus || !mus.length) return '';
    const px0 = land ? w * 0.7 : w * 0.1; const py0 = land ? h * 0.4 : h * 0.5; const n = Math.min(6, mus.length); const sp = land ? w * 0.045 : w * 0.12; const r = Math.min(20, sp * 0.45);
    let o = `<rect x="${px0 - 10}" y="${py0 - r - 12}" width="${n * sp + 14}" height="${r * 2 + 24}" rx="12" fill="#0B1233" stroke="${INK}" stroke-width="4"/>`;
    mus.slice(0, 6).forEach((mu, i) => { o += `<svg x="${px0 + i * sp - 4}" y="${py0 - r - 4}" width="${r * 2 + 8}" height="${r * 2 + 8}" viewBox="-26 -26 52 52">${moonSvg(22, mu).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>`; });
    return o;
  }
  return '';
}

/** What the window shows, per chapter: drawn into an SVG rect (x, y, w, hh). */
function sky(chapter, x, y, w, hh, id, plain = false) {
  const cx = x + w / 2; const cy = y + hh / 2; const m = Math.min(w, hh);
  const img = (kind, d, ix, iy, opts) => { const f = planetFrame(kind); const s = d * f; return `<image href="${planetUrl(kind, Math.round(d), opts)}" x="${ix - s / 2}" y="${iy - s / 2}" width="${s}" height="${s}"/>`; };
  switch (chapter) {
    case 'deck-four': return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>${img('earth', w * 1.5, cx + w * 0.1, y + hh * 0.5 + w * 0.75, { sun: [-0.7, 0.55, 0.55], tilt: 8, spin: 0.36 })}
      <ellipse cx="${x + w * 0.04}" cy="${y + hh * 0.92}" rx="${w * 0.3}" ry="${hh * 0.22}" fill="url(#${id}sun)"/><circle cx="${x + w * 0.04}" cy="${y + hh * 0.92}" r="${m * 0.13}" fill="#FFE9BC"/><circle cx="${x + w * 0.04}" cy="${y + hh * 0.92}" r="${m * 0.09}" fill="#FFC93C"/>`;
    case 'moonlight': if (plain) return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>`; return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>${img('earth', m * 0.42, x + w * 0.74, y + hh * 0.3, { sun: [0.7, 0.2, 0.7], tilt: 10, spin: 0.55 })}${img('moon', m * 2.6, cx - w * 0.1, y + hh * 1.32, { sun: [0.5, 0.6, 0.6], tilt: 0 })}`;
    case 'red-dust': {
      const gy = y + hh * 0.74; const crater = (px0, py0, rx) => `<ellipse cx="${px0}" cy="${py0}" rx="${rx}" ry="${rx * 0.28}" fill="#4E4A58" stroke="#2C2933" stroke-width="2"/><path d="M${px0 - rx} ${py0} Q${px0} ${py0 - rx * 0.34} ${px0 + rx} ${py0}" fill="none" stroke="#B9B2BE" stroke-width="2.4" opacity=".8"/>`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>${img('mars', m * 2.1, x + w * 0.66, y + hh * 0.36, { sun: [-0.5, 0.3, 0.8], tilt: 6, spin: 0.2 })}
      <path d="M${x - 4} ${gy + hh * 0.06} Q${x + w * 0.3} ${gy - hh * 0.12} ${x + w * 0.62} ${gy - hh * 0.02} T${x + w + 4} ${gy - hh * 0.1} V${y + hh + 4} H${x - 4}Z" fill="#7C7684" stroke="#2C2933" stroke-width="3"/>
      <path d="M${x - 4} ${gy + hh * 0.06} Q${x + w * 0.3} ${gy - hh * 0.12} ${x + w * 0.62} ${gy - hh * 0.02} T${x + w + 4} ${gy - hh * 0.1}" fill="none" stroke="#FFD9A8" stroke-width="3" opacity=".9"/>
      <path d="M${x - 4} ${gy + hh * 0.3} Q${x + w * 0.5} ${gy + hh * 0.08} ${x + w + 4} ${gy + hh * 0.2} V${y + hh + 4} H${x - 4}Z" fill="#5C5764"/>
      ${crater(x + w * 0.28, gy + hh * 0.1, w * 0.1)}${crater(x + w * 0.7, gy + hh * 0.18, w * 0.13)}${crater(x + w * 0.5, gy + hh * 0.3, w * 0.07)}
      ${Array.from({ length: 26 }, (_, i) => `<circle cx="${x + ((i * 163) % 1000) / 1000 * w}" cy="${gy + hh * 0.05 + ((i * 97) % 1000) / 1000 * hh * 0.28}" r="${1 + (i % 3)}" fill="#C9C2CC" opacity=".45"/>`).join('')}`; }
    case 'giants': {
      const rock = (px0, py0, r, k) => `<path d="M${px0 - r} ${py0} l${r * 0.6} ${-r * 0.8} ${r} ${-r * 0.2} ${r * 0.9} ${r * 0.7} ${-r * 0.3} ${r * 0.9} ${-r} ${r * 0.3}Z" fill="${k ? '#3A2D63' : '#2A2150'}" stroke="#FFC15E" stroke-width="${k ? 2 : 1.4}" stroke-opacity=".6" stroke-linejoin="round"/>`;
      const far = [[0.08, 0.3, 5], [0.2, 0.62, 6], [0.33, 0.18, 4], [0.44, 0.5, 6], [0.15, 0.82, 5], [0.52, 0.28, 4], [0.58, 0.7, 5], [0.7, 0.22, 4], [0.86, 0.5, 5], [0.92, 0.18, 4]].map(([a2, b2, r]) => rock(x + w * a2, y + hh * b2, r, 0)).join('');
      const near = [[0.1, 0.52, 20], [0.3, 0.84, 28], [0.46, 0.34, 16], [0.62, 0.9, 22], [0.78, 0.2, 14]].map(([a2, b2, r]) => rock(x + w * a2, y + hh * b2, r * (hh / 280), 1)).join('');
      return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>${img('jupiter', m * 2.3, x + w * 0.5, y + hh * 1.62, { sun: [-0.7, 0.3, 0.6], tilt: 5, spin: 0.1 })}${far}${near}`; }
    default: return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#${id}sk)"/>${img('saturn', m * 1.05, x + w * 0.52, y + hh * 0.5, { sun: [-0.5, 0.7, 0.5], tilt: 17, roll: -9, spin: 0.3 })}`;
  }
}

/** A glossy window: cream frame, cyan lip, the sky inside, stars, a diagonal reflection. */
function windowSvg(chapter, x, y, w, hh, r, id, plain = false) {
  const L = LIGHT[chapter]; const stars = Array.from({ length: 34 }, (_, i) => { const a = (i * 7919) % 1000 / 1000; const b = (i * 104729) % 1000 / 1000; return `<circle cx="${x + a * w}" cy="${y + b * hh}" r="${i % 7 === 0 ? 1.8 : 1}" fill="#F4E9CE" opacity="${0.4 + (i % 5) * 0.12}"/>`; }).join('');
  return `<defs><linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky[0]}"/><stop offset="1" stop-color="${L.sky[1]}"/></linearGradient>
    <radialGradient id="${id}sun"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".75"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}w"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}"/></clipPath></defs>
    <rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${hh + 28}" rx="${r + 12}" fill="#F4E9CE" stroke="${INK}" stroke-width="4"/><rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${hh + 10}" rx="${r + 4}" fill="#2FD3E6" stroke="${INK}" stroke-width="3"/>
    <g clip-path="url(#${id}w)">${stars}${sky(chapter, x, y, w, hh, id, plain)}<path d="M${x + w * 0.1} ${y} L${x + w * 0.34} ${y} L${x} ${y + hh * 0.6} L${x} ${y + hh * 0.3}Z" fill="#fff" opacity=".06"/></g>
    <rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${hh + 28}" rx="${r + 12}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="40 600"/>
    <path d="M${x + w / 3} ${y - 6} V${y + hh + 6} M${x + (2 * w) / 3} ${y - 6} V${y + hh + 6}" stroke="${INK}" stroke-width="7" opacity=".0"/>`;
}

const bolts = (x, y, w, n, col = '#FF6A1F') => Array.from({ length: n }, (_, i) => `<circle cx="${x + (w / (n - 1 || 1)) * i}" cy="${y}" r="3.4" fill="${col}" stroke="${INK}" stroke-width="1.8"/>`).join('');
const pipe = (x1, y1, x2, y2, r, col = '#F4E9CE') => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="${r * 2 + 6}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col}" stroke-width="${r * 2}" stroke-linecap="round"/><path d="M${x1} ${y1 - r * 0.45} L${x2} ${y2 - r * 0.45}" stroke="#fff" stroke-opacity=".6" stroke-width="${r * 0.4}" stroke-linecap="round"/>`;
const glow = (cx, cy, r, col, o = 0.5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gw${col.slice(1)})" opacity="${Math.min(1, o * 2.2)}"/>`;
const lampDisc = (cx, cy, r, on, col = '#FFC93C') => `${on ? glow(cx, cy, r * 2.6, col, 0.28) : ''}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${on ? col : '#26325F'}" stroke="${INK}" stroke-width="3"/><circle cx="${cx - r * 0.3}" cy="${cy - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity="${on ? 0.85 : 0.3}"/>`;


/** Wall panels, ceiling light strips, a floor pool of light and per-room details: what makes a room a place and not a box. */
function decor(chapter, w, h, floorY, land, id, L, night) {
  const wallH = floorY; const pw = land ? w / 6 : w / 4; const n = Math.ceil(w / pw) + 1;
  let o = '';
  for (let i = 0; i < n; i++) { const x = i * pw; o += `<rect x="${x + 6}" y="${h * 0.17}" width="${pw - 12}" height="${wallH - h * 0.17 - h * 0.11}" rx="14" fill="rgba(255,255,255,.035)" stroke="rgba(10,16,48,.55)" stroke-width="3"/><rect x="${x + 12}" y="${h * 0.17 + 6}" width="${pw - 24}" height="3" fill="rgba(255,255,255,.12)"/>${bolts(x + 22, h * 0.17 + 20, pw - 44, 2, '#B9A77C')}`; }
  o += `<rect x="0" y="${wallH - h * 0.1}" width="${w}" height="${h * 0.1}" fill="#26356F" stroke="${INK}" stroke-width="4"/><rect x="0" y="${wallH - h * 0.1}" width="${w}" height="9" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/><rect x="0" y="${wallH - h * 0.04}" width="${w}" height="7" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/>`;
  // ceiling strips that throw light down the wall
  for (const x of [w * 0.12, w * 0.5, w * 0.88]) o += `<path d="M${x - 70} ${h * 0.075} L${x + 70} ${h * 0.075} L${x + 170} ${h * 0.5} L${x - 170} ${h * 0.5}Z" fill="url(#${id}beam)" opacity="${night ? 0.25 : 0.55}"/><rect x="${x - 70}" y="${h * 0.062}" width="140" height="12" rx="6" fill="${night ? '#6A7AB0' : '#FFF6DD'}" stroke="${INK}" stroke-width="3"/>`;
  // the pool of window light on the floor
  o += `<ellipse cx="${land ? w * 0.32 : w * 0.5}" cy="${floorY + (h - floorY) * 0.5}" rx="${w * 0.3}" ry="${(h - floorY) * 0.28}" fill="url(#${id}pool)" opacity="${night ? 0.25 : 0.8}"/>`;
  if (chapter === 'deck-four') o += `${pipe(w * 0.82, h * 0.15, w * 0.82, floorY - 6, h * 0.016, '#F4E9CE')}${[0.3, 0.5, 0.7].map((k) => `<circle cx="${w * 0.82}" cy="${h * (0.15 + (floorY / h - 0.15) * k)}" r="${h * 0.022}" fill="#FF6A1F" stroke="${INK}" stroke-width="3"/>`).join('')}<rect x="${w * (land ? 0.66 : 0.1)}" y="${h * (land ? 0.17 : 0.45)}" width="${w * 0.17}" height="${h * 0.15}" rx="10" fill="#0F1A3E" stroke="${INK}" stroke-width="4"/>${[0.2, 0.5, 0.8].map((k) => `<path d="M${w * (land ? 0.67 : 0.11)} ${h * (land ? 0.17 : 0.45) + h * 0.15 * k} h${w * 0.15 * (0.4 + 0.5 * k)}" stroke="#2FD3E6" stroke-width="4" opacity=".7" stroke-linecap="round"/>`).join('')}`;
  if (chapter === 'moonlight') o += `${Array.from({ length: 9 }, (_, i) => `<path d="M${w * 0.5} ${-h * 0.2} L${w * (0.02 + i * 0.12)} ${h * 0.09}" stroke="${INK}" stroke-width="5" opacity=".5"/>`).join('')}<rect x="${w * (land ? 0.68 : 0.08)}" y="${h * (land ? 0.2 : 0.46)}" width="${w * 0.2}" height="${h * 0.16}" rx="10" fill="#0F1A3E" stroke="${INK}" stroke-width="4"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${w * (land ? 0.7 : 0.1) + ((i * 53) % 100) / 100 * w * 0.16}" cy="${h * (land ? 0.22 : 0.48) + ((i * 37) % 100) / 100 * h * 0.12}" r="2" fill="#F4E9CE"/>`).join('')}<path d="M${w * (land ? 0.71 : 0.11)} ${h * (land ? 0.3 : 0.55)} L${w * (land ? 0.75 : 0.15)} ${h * (land ? 0.25 : 0.5)} L${w * (land ? 0.8 : 0.2)} ${h * (land ? 0.29 : 0.54)} L${w * (land ? 0.84 : 0.24)} ${h * (land ? 0.23 : 0.49)}" fill="none" stroke="#FFC93C" stroke-width="2.4"/>`;
  if (chapter === 'red-dust') o += `${[0.05, 0.14].map((k) => `<g transform="translate(${w * (land ? 0.1 + k : 0.55 + k)} ${h * 0.2})"><path d="M0 0 V18" stroke="${INK}" stroke-width="5"/><rect x="-26" y="18" width="52" height="${h * 0.22}" rx="18" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><circle cy="${h * 0.07}" r="20" fill="rgba(180,230,255,.3)" stroke="#fff" stroke-width="3"/></g>`).join('')}<rect x="${w * (land ? 0.4 : 0.06)}" y="${h * (land ? 0.17 : 0.45)}" width="${w * 0.15}" height="${h * 0.15}" rx="8" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/>${[0, 1, 2].map((i) => `<rect x="${w * (land ? 0.41 : 0.07) + i * w * 0.045}" y="${h * (land ? 0.19 : 0.47)}" width="${w * 0.036}" height="${h * 0.05}" fill="#F4E9CE" stroke="${INK}" stroke-width="2"/>`).join('')}`;
  if (chapter === 'giants') o += `<rect x="${w * (land ? 0.66 : 0.08)}" y="${h * (land ? 0.17 : 0.45)}" width="${w * 0.24}" height="${h * 0.17}" rx="10" fill="#0F1A3E" stroke="${INK}" stroke-width="4"/><path d="M${w * (land ? 0.68 : 0.1)} ${h * (land ? 0.3 : 0.58)} L${w * (land ? 0.73 : 0.15)} ${h * (land ? 0.22 : 0.5)} L${w * (land ? 0.79 : 0.22)} ${h * (land ? 0.29 : 0.57)} L${w * (land ? 0.84 : 0.28)} ${h * (land ? 0.21 : 0.49)} L${w * (land ? 0.88 : 0.32)} ${h * (land ? 0.27 : 0.55)}" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round"/>`;
  if (chapter === 'rings') o += `${Array.from({ length: 3 }, (_, i) => `<rect x="${w * (land ? 0.04 : 0.05)}" y="${h * (land ? 0.52 : 0.62) + i * h * 0.05}" width="${w * 0.34}" height="8" fill="#E4D3A8" stroke="${INK}" stroke-width="3"/>`).join('')}`;
  return o;
}

/** One piece of furniture per kind, drawn about (0,0) = bottom centre, unit u. Returns [svg, tapBox [x,y,w,h] relative]. */
const ITEMS = {
  console(u, o) { const lamps = [o.lampOn, o.twoOn, o.brightOn]; return [`<rect x="${-u * 1.5}" y="${-u * 0.9}" width="${u * 3}" height="${u * 0.9}" rx="${u * 0.12}" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><rect x="${-u * 1.5}" y="${-u * 0.9}" width="${u * 3}" height="${u * 0.2}" rx="${u * 0.1}" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>
      <rect x="${-u * 1.4}" y="${-u * 2.0}" width="${u * 2.8}" height="${u * 1.1}" rx="${u * 0.12}" fill="#16224F" stroke="${INK}" stroke-width="4"/>${lamps.map((on, i) => `<rect x="${-u * 1.3 + i * u * 0.93}" y="${-u * 1.9}" width="${u * 0.85}" height="${u * 0.9}" rx="${u * 0.08}" fill="#0F1A3E" stroke="#2B3C7A" stroke-width="2"/>${lampDisc(-u * 0.875 + i * u * 0.93, -u * 1.45, u * 0.22, on, i === 1 && o.twoDim ? '#E8A02E' : '#FFC93C')}`).join('')}
      ${bolts(-u * 1.3, -u * 0.45, u * 2.6, 6)}`, [-u * 1.5, -u * 2.1, u * 3, u * 2.1]]; },
  wheel(u, o) { return [`${pipe(0, -u * 0.2, 0, -u * 2.2, u * 0.16)}<g transform="translate(0 ${-u * 1.3})"><circle r="${u * 0.5}" fill="none" stroke="${INK}" stroke-width="${u * 0.2}"/><circle r="${u * 0.5}" fill="none" stroke="#FF6A1F" stroke-width="${u * 0.13}"/><path d="M${-u * 0.5} 0 H${u * 0.5} M0 ${-u * 0.5} V${u * 0.5}" stroke="${INK}" stroke-width="${u * 0.16}" stroke-linecap="round"/><path d="M${-u * 0.5} 0 H${u * 0.5} M0 ${-u * 0.5} V${u * 0.5}" stroke="#FF6A1F" stroke-width="${u * 0.09}" stroke-linecap="round"/><circle r="${u * 0.13}" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/></g>${o.drip ? `<path d="M${u * 0.2} ${-u * 0.6} q${-u * 0.1} ${u * 0.2} 0 ${u * 0.3} q${u * 0.1} ${-u * 0.1} 0 ${-u * 0.3}Z" fill="#8CF3FF" stroke="${INK}" stroke-width="2"/>` : ''}`, [-u * 0.7, -u * 2.1, u * 1.4, u * 2]]; },
  cell(u, o) { return [`<rect x="${-u * 0.8}" y="${-u * 1.9}" width="${u * 1.6}" height="${u * 1.9}" rx="${u * 0.12}" fill="#26325F" stroke="${INK}" stroke-width="4"/><rect x="${-u * 0.45}" y="${-u * 1.75}" width="${u * 0.9}" height="${u * 1.6}" rx="${u * 0.35}" fill="#2FD3E6" stroke="${INK}" stroke-width="3.4"/><rect x="${-u * 0.33}" y="${-u * 1.62}" width="${u * 0.14}" height="${u * 1.3}" rx="${u * 0.07}" fill="#fff" opacity=".7"/>${glow(0, -u, u * 0.9, '#2FD3E6', o.cellLow ? 0.12 : 0.3)}<rect x="${-u * 0.2}" y="${-u * 2.0}" width="${u * 0.4}" height="${u * 0.16}" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`, [-u * 0.8, -u * 2, u * 1.6, u * 2]]; },
  lamp(u, o) { return [`<path d="M0 0 V${-u * 1.0}" stroke="${INK}" stroke-width="9"/><path d="M0 0 V${-u * 1.0}" stroke="#F4E9CE" stroke-width="5"/>${glow(0, -u * 1.4, u * 1.6, '#FFC93C', 0.2)}<path d="M${-u * 0.5} ${-u * 1.0} L${u * 0.5} ${-u * 1.0} L${u * 0.34} ${-u * 1.75} L${-u * 0.34} ${-u * 1.75}Z" fill="#FF6A1F" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="0" cy="${-u * 1.0}" rx="${u * 0.5}" ry="${u * 0.12}" fill="#FFE9A8" stroke="${INK}" stroke-width="3"/>`, [-u * 0.6, -u * 1.9, u * 1.2, u * 1.9]]; },
  telescope(u) { return [`<path d="M${-u * 0.9} 0 L0 ${-u * 1.3} L${u * 0.9} 0" fill="none" stroke="${INK}" stroke-width="${u * 0.3}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${-u * 0.9} 0 L0 ${-u * 1.3} L${u * 0.9} 0" fill="none" stroke="#F4E9CE" stroke-width="${u * 0.16}" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(0 ${-u * 1.4}) rotate(-38)"><rect x="${-u * 0.3}" y="${-u * 2.0}" width="${u * 0.6}" height="${u * 2.5}" rx="${u * 0.2}" fill="#F4E9CE" stroke="${INK}" stroke-width="4"/><rect x="${-u * 0.3}" y="${-u * 0.4}" width="${u * 0.6}" height="${u * 0.35}" fill="#FF6A1F" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="${-u * 2.0}" rx="${u * 0.3}" ry="${u * 0.1}" fill="#2FD3E6" stroke="${INK}" stroke-width="3"/></g>`, [-u * 1, -u * 3.6, u * 2, u * 3.6]]; },
  bench(u, o) { return [`<rect x="${-u * 1.9}" y="${-u * 0.8}" width="${u * 3.8}" height="${u * 0.8}" rx="${u * 0.12}" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><rect x="${-u * 1.9}" y="${-u * 0.8}" width="${u * 3.8}" height="${u * 0.17}" rx="${u * 0.08}" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>
    ${o.globe ? `<g transform="translate(${-u * 1.3} ${-u * 1.5})"><circle r="${u * 0.6}" fill="#1B7FC4" stroke="${INK}" stroke-width="4"/><path d="M${-u * 0.3} ${-u * 0.3} q${u * 0.3} ${-u * 0.1} ${u * 0.4} ${u * 0.2} q${-u * 0.2} ${u * 0.3} ${-u * 0.4} ${u * 0.1}Z" fill="#3E8E41"/><path d="M${-u * 0.6} ${u * 0.2} a${u * 0.6} ${u * 0.6} 0 0 0 ${u * 1.2} 0" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><path d="M${-u * 0.45} ${-u * 0.4} q${u * 0.2} ${-u * 0.2} ${u * 0.4} ${-u * 0.25}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><rect x="${-u * 0.1}" y="${u * 0.58}" width="${u * 0.2}" height="${u * 0.12}" fill="#26325F"/></g>` : ''}
    ${o.ruler ? `<rect x="${-u * 0.5}" y="${-u * 1.05}" width="${u * 1.7}" height="${u * 0.2}" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/><path d="${Array.from({ length: 9 }, (_, i) => `M${-u * 0.4 + i * u * 0.19} ${-u * 0.85} v${-u * 0.1}`).join('')}" stroke="${INK}" stroke-width="2"/><circle cx="${-u * 0.4}" cy="${-u * 1.25}" r="${u * 0.1}" fill="#3E9EC4" stroke="${INK}" stroke-width="2.4"/><circle cx="${u * 1.1}" cy="${-u * 1.2}" r="${u * 0.04}" fill="#B9B4A8" stroke="${INK}" stroke-width="1.6"/>` : ''}
    ${o.lanterns ? [0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${u * (0.55 + i * 0.22) - u * 0.25} ${-u * 1.3 + (i % 2) * 0.02})"><circle r="${u * 0.09}" fill="#FFC93C" stroke="${INK}" stroke-width="2"/></g>`).join('') : ''}`, [-u * 1.9, -u * 2.2, u * 3.8, u * 2.2]]; },
  clock(u, o) { return [`<circle cx="0" cy="${-u * 1.0}" r="${u * 0.9}" fill="#F4E9CE" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="${-u * 1.0}" r="${u * 0.7}" fill="#16224F" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283; return `<path d="M${Math.sin(a) * u * 0.55} ${-u - Math.cos(a) * u * 0.55} L${Math.sin(a) * u * 0.66} ${-u - Math.cos(a) * u * 0.66}" stroke="#8CF3FF" stroke-width="2.4"/>`; }).join('')}<path d="M0 ${-u} L${u * 0.3} ${-u * 1.3}" stroke="#FF6A1F" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="${-u}" r="${u * 0.08}" fill="#F4E9CE"/>`, [-u, -u * 2, u * 2, u * 2]]; },
  cap(u) { return [`<g transform="translate(0 ${-u * 0.7})"><ellipse rx="${u * 0.55}" ry="${u * 0.55}" fill="#26325F" stroke="${INK}" stroke-width="4"/><ellipse rx="${u * 0.34}" ry="${u * 0.34}" fill="#13214F"/><ellipse cx="${-u * 0.12}" cy="${-u * 0.18}" rx="${u * 0.1}" ry="${u * 0.06}" fill="#fff" opacity=".4"/></g>`, [-u * 0.6, -u * 1.3, u * 1.2, u * 1.3]]; },
  seal(u, o) { return [`<g transform="translate(0 ${-u * 0.9})"><ellipse rx="${u * 1.05}" ry="${u * 0.5}" fill="none" stroke="${INK}" stroke-width="${u * 0.3}"/><ellipse rx="${u * 1.05}" ry="${u * 0.5}" fill="none" stroke="#6E7DB8" stroke-width="${u * 0.18}"/>${o.dew ? `<ellipse rx="${u * 0.8}" ry="${u * 0.3}" fill="#8CF3FF" opacity=".25"/>` : ''}</g>`, [-u * 1.2, -u * 1.5, u * 2.4, u * 1.2]]; },
  hatch(u, o) { return [`<circle cx="0" cy="${-u * 1.6}" r="${u * 1.6}" fill="#E4D3A8" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="${-u * 1.6}" r="${u * 1.3}" fill="#F4E9CE" stroke="${INK}" stroke-width="3.4"/><circle cx="0" cy="${-u * 1.6}" r="${u * 0.6}" fill="#2FD3E6" stroke="${INK}" stroke-width="4"/>${glow(0, -u * 1.6, u * 0.9, '#2FD3E6', 0.35)}<path d="M${-u * 0.35} ${-u * 1.6} L0 ${-u * 1.95} L${u * 0.35} ${-u * 1.6}" fill="none" stroke="#FF6A1F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${bolts(-u * 1.0, -u * 3.0, u * 2, 5, '#FF6A1F')}`, [-u * 1.6, -u * 3.2, u * 3.2, u * 3.2]]; },
  clip(u) { return [`<g transform="translate(0 ${-u * 0.8})"><circle r="${u * 0.5}" fill="none" stroke="${INK}" stroke-width="${u * 0.2}"/><circle r="${u * 0.5}" fill="none" stroke="#FF6A1F" stroke-width="${u * 0.11}"/><rect x="${u * 0.35}" y="${-u * 0.16}" width="${u * 0.8}" height="${u * 0.32}" rx="${u * 0.1}" fill="#F4E9CE" stroke="${INK}" stroke-width="3.4"/></g>`, [-u * 0.6, -u * 1.4, u * 1.8, u * 1.3]]; },
  gauge(u) { return [`<path d="M${-u * 0.9} 0 A${u * 0.9} ${u * 0.9} 0 0 1 ${u * 0.9} 0Z" transform="translate(0 ${-u * 0.5})" fill="#F4E9CE" stroke="${INK}" stroke-width="4"/><path d="M${-u * 0.65} ${-u * 0.5} A${u * 0.65} ${u * 0.65} 0 0 1 ${u * 0.65} ${-u * 0.5}" fill="none" stroke="#5BE08A" stroke-width="${u * 0.12}"/><path d="M0 ${-u * 0.5} L${u * 0.4} ${-u * 1.0}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="${-u * 0.5}" r="${u * 0.1}" fill="#FF6A1F"/>`, [-u, -u * 1.5, u * 2, u * 1.5]]; },
  ring(u) { return [`<g transform="translate(0 ${-u * 0.9})"><circle r="${u * 0.7}" fill="none" stroke="${INK}" stroke-width="${u * 0.24}"/><circle r="${u * 0.7}" fill="none" stroke="#F4E9CE" stroke-width="${u * 0.14}"/><path d="M0 ${u * 0.5} L${u * 0.1} ${-u * 0.5} L${-u * 0.1} ${-u * 0.5}Z" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4" transform="rotate(30)"/></g>`, [-u * 0.9, -u * 1.7, u * 1.8, u * 1.7]]; },
  table(u, o) { return [`<ellipse cx="0" cy="${-u * 0.9}" rx="${u * 2.2}" ry="${u * 0.55}" fill="#26325F" stroke="${INK}" stroke-width="5"/><ellipse cx="0" cy="${-u * 0.98}" rx="${u * 2.0}" ry="${u * 0.45}" fill="#0F1A3E" stroke="#2FD3E6" stroke-width="2.4"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-u * 1.9 + i * u * 0.54} ${-u * 1.3} v${u * 0.7}" stroke="#2FD3E6" stroke-width="1.2" opacity=".35"/>`).join('')}<path d="M${-u * 0.4} ${-u * 0.45} V0 M${u * 0.4} ${-u * 0.45} V0" stroke="${INK}" stroke-width="${u * 0.3}"/><path d="M${-u * 0.4} ${-u * 0.45} V0 M${u * 0.4} ${-u * 0.45} V0" stroke="#E4D3A8" stroke-width="${u * 0.18}"/>${o.w ? `<path d="${o.w}" stroke="#FFC93C" stroke-width="3" fill="none" stroke-linejoin="round"/>` : ''}`, [-u * 2.2, -u * 1.6, u * 4.4, u * 1.6]]; },
  clipboard(u) { return [`<rect x="${-u * 0.55}" y="${-u * 1.5}" width="${u * 1.1}" height="${u * 1.5}" rx="${u * 0.1}" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><rect x="${-u * 0.4}" y="${-u * 1.35}" width="${u * 0.8}" height="${u * 1.2}" fill="#F4E9CE" stroke="${INK}" stroke-width="2"/><rect x="${-u * 0.25}" y="${-u * 1.6}" width="${u * 0.5}" height="${u * 0.2}" rx="${u * 0.06}" fill="#FF6A1F" stroke="${INK}" stroke-width="3"/>${[0.5, 0.75, 1.0].map((k) => `<path d="M${-u * 0.28} ${-u * k * 1.15} H${u * 0.28}" stroke="${INK}" stroke-width="2" opacity=".6"/>`).join('')}`, [-u * 0.6, -u * 1.7, u * 1.2, u * 1.7]]; },
  chair(u) { return [`<path d="M${-u * 0.8} ${-u * 1.8} Q${-u * 0.9} ${-u * 0.9} ${-u * 0.7} ${-u * 0.7} H${u * 0.7} Q${u * 0.9} ${-u * 0.9} ${u * 0.8} ${-u * 1.8} Q0 ${-u * 2.1} ${-u * 0.8} ${-u * 1.8}Z" fill="#C9460A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="${-u * 0.85}" y="${-u * 0.8}" width="${u * 1.7}" height="${u * 0.35}" rx="${u * 0.1}" fill="#FF6A1F" stroke="${INK}" stroke-width="4"/><path d="M0 ${-u * 0.45} V0 M${-u * 0.5} 0 H${u * 0.5}" stroke="${INK}" stroke-width="${u * 0.24}" stroke-linecap="round"/><path d="M0 ${-u * 0.45} V0 M${-u * 0.5} 0 H${u * 0.5}" stroke="#F4E9CE" stroke-width="${u * 0.12}" stroke-linecap="round"/>`, [-u, -u * 2.1, u * 2, u * 2.1]]; },
  jars(u, o) { const mats = [['#DDF0FF', o.ice], ['#8A7B6D', o.rock], ['#C0553A', o.iron]]; return [`<rect x="${-u * 1.6}" y="${-u * 0.12}" width="${u * 3.2}" height="${u * 0.12}" fill="#E4D3A8" stroke="${INK}" stroke-width="3"/>${mats.map(([c, on], i) => `<g transform="translate(${(i - 1) * u * 1.05} 0)"><rect x="${-u * 0.4}" y="${-u * 1.3}" width="${u * 0.8}" height="${u * 1.2}" rx="${u * 0.18}" fill="#CFEFFF" fill-opacity=".35" stroke="${INK}" stroke-width="3.4"/>${on ? `<circle cx="${-u * 0.1}" cy="${-u * 0.35}" r="${u * 0.18}" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="${u * 0.14}" cy="${-u * 0.28}" r="${u * 0.14}" fill="${c}" stroke="${INK}" stroke-width="2"/>` : ''}<rect x="${-u * 0.45}" y="${-u * 1.45}" width="${u * 0.9}" height="${u * 0.2}" rx="${u * 0.06}" fill="#FF6A1F" stroke="${INK}" stroke-width="3"/><rect x="${-u * 0.3}" y="${-u * 0.85}" width="${u * 0.6}" height="${u * 0.28}" rx="${u * 0.05}" fill="#F4E9CE" stroke="${INK}" stroke-width="2"/></g>`).join('')}`, [-u * 1.7, -u * 1.5, u * 3.4, u * 1.6]]; },
  latch(u) { return [`<rect x="${-u * 0.5}" y="${-u * 0.9}" width="${u * 1.0}" height="${u * 0.7}" rx="${u * 0.12}" fill="#E4D3A8" stroke="${INK}" stroke-width="4"/><rect x="${-u * 0.3}" y="${-u * 0.74}" width="${u * 0.6}" height="${u * 0.18}" rx="${u * 0.06}" fill="#5BE08A" stroke="${INK}" stroke-width="2.6"/><circle cx="0" cy="${-u * 0.38}" r="${u * 0.12}" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`, [-u * 0.6, -u * 1, u * 1.2, u * 1]]; },
  logLock(u) { return [`<rect x="${-u * 0.55}" y="${-u * 0.8}" width="${u * 1.1}" height="${u * 0.8}" rx="${u * 0.12}" fill="#FF6A1F" stroke="${INK}" stroke-width="4"/><path d="M${-u * 0.28} ${-u * 0.8} v${-u * 0.3} a${u * 0.28} ${u * 0.28} 0 0 1 ${u * 0.56} 0 v${u * 0.3}" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="${-u * 0.42}" r="${u * 0.12}" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`, [-u * 0.6, -u * 1.4, u * 1.2, u * 1.4]]; },
  bowLamp(u, o) { return [`<path d="M${-u * 0.4} 0 L${-u * 0.3} ${-u * 0.5} H${u * 0.3} L${u * 0.4} 0Z" fill="#E4D3A8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${o.on ? glow(0, -u * 0.9, u * 1.4, '#FFC93C', 0.3) : ''}<circle cx="0" cy="${-u * 0.9}" r="${u * 0.5}" fill="${o.on ? '#FFC93C' : '#26325F'}" stroke="${INK}" stroke-width="4"/><circle cx="${-u * 0.16}" cy="${-u * 1.05}" r="${u * 0.14}" fill="#fff" opacity="${o.on ? 0.85 : 0.3}"/>`, [-u * 0.6, -u * 1.5, u * 1.2, u * 1.5]]; },
};

/**
 * The scene. opts: { chapter, w, h, mode: 'lit' | 'night' | 'dust', done: Set of solved puzzle ids, flags: { drip, dew, ... }, dim: 0..1, who: { crew: state, audrey: state }, pip: state | false }
 */
export function roomScene({ chapter, w, h, crewWho, bigWindow = false, plainSky = false, noWindow = false, solved = null, lift = 0, calm = false, mode = 'lit', done = new Set(), flags = {}, dim = 0, who = {}, pipState = false, dpr = 1, seed = 5 }) {
  const L = LIGHT[chapter]; const land = w > h; const id = `r${uid++}`; const night = mode === 'night'; const dust = mode === 'dust';
  const el = dom('div', { class: `room ${mode}`, style: { position: 'absolute', inset: 0, overflow: 'hidden' } });
  const bg = dom('div', { style: { position: 'absolute', inset: 0 } }); el.append(bg);
  spaceBackdrop(bg, { seed, w, h, sky: L.wall, dpr, density: 0.2, drift: false });
  const WIN = {
    'deck-four': land ? [w * 0.1, h * 0.12, w * 0.5, h * 0.4] : [w * 0.1, h * 0.06, w * 0.8, h * 0.3],
    moonlight: land ? [w * 0.12, h * 0.07, w * 0.34, h * 0.53] : [w * 0.2, h * 0.04, w * 0.6, h * 0.37],
    'red-dust': land ? [w * 0.08, h * 0.09, h * 0.5, h * 0.5] : [w * 0.12, h * 0.05, w * 0.76, w * 0.76],
    giants: land ? [w * 0.04, h * 0.11, w * 0.7, h * 0.4] : [w * 0.06, h * 0.07, w * 0.88, h * 0.3],
    rings: land ? [w * 0.07, h * 0.1, w * 0.6, h * 0.46] : [w * 0.07, h * 0.05, w * 0.86, h * 0.34],
  };
  const win = bigWindow ? WIN.rings : WIN[chapter]; const winR = chapter === 'moonlight' && !bigWindow ? (win[2] / 2) : chapter === 'red-dust' && !bigWindow ? win[2] / 2 : 26;
  const floorY = land ? h * 0.76 : h * 0.72; const bandY = floorY - 4; const u = Math.min(w, h) * (land ? 0.1 : 0.095);
  const spots = {}; let items = '';
  const slotX = night ? (land ? [0.3, 0.56, 0.82] : [0.2, 0.5, 0.8]) : null; let slotI = 0;
  const put = (kind, x, y, o = {}, name = null, sc = 1) => { if (night && name && name.startsWith('object:')) return; if (slotX && name && name.startsWith('tab:')) x = w * slotX[slotI++ % 3]; const [svg, box] = ITEMS[kind](u * sc, o); items += `<ellipse cx="${x}" cy="${y + 4}" rx="${box[2] * 0.5}" ry="${u * 0.14}" fill="rgba(0,0,0,.35)"/><g transform="translate(${x} ${y})" class="item item-${kind}">${svg}</g>`; if (name) spots[name] = [x + box[0], y + box[1], box[2], box[3]]; };
  const R = (a, b) => [w * a, h * b];
  // composition per room: where the furniture stands
  const P = (la, lb, pa, pb) => (land ? R(la, lb) : R(pa, pb));
  const dn = (p) => done.has(p);
  switch (chapter) {
    case 'deck-four': {
      let [x, y] = P(0.44, 1, 0.34, 1); y = floorY + 4 + (land ? 0 : 0);
      [x, y] = land ? [w * 0.58, floorY + 6] : [w * 0.4, floorY - 8];
      put('console', x, y, { lampOn: dn('lamp-on'), twoOn: dn('two-lamps'), twoDim: flags.twoDim, brightOn: dn('bright-lamps') }, 'object:console');
      put('wheel', land ? w * 0.4 : w * 0.78, land ? floorY + 4 : floorY - 6, { drip: flags.drip }, 'tab:wheel', 1.05);
      put('cell', land ? w * 0.9 : w * 0.16, land ? floorY + 4 : floorY - 6, { cellLow: false }, 'tab:cell', 1.05);
      put('lamp', land ? w * 0.77 : w * 0.64, floorY - u * 0.2, {}, 'tab:lamp', 0.9);
      break;
    }
    case 'moonlight': {
      put('telescope', w * (land ? 0.62 : 0.5), floorY + 6, {}, 'object:telescope', 1.35);
      put('bench', w * (land ? 0.3 : 0.28), floorY + 6, { globe: dn('spin-earth'), ruler: dn('pea-seed'), lanterns: dn('moon-faces') }, 'object:bench', 0.9);
      put('clock', w * (land ? 0.84 : 0.82), floorY + 6, {}, 'tab:clock', 0.95);
      put('cap', w * (land ? 0.47 : 0.62), floorY + 6, {}, 'tab:cap', 0.8);
      put('seal', w * (land ? 0.74 : 0.72), land ? h * 0.2 : h * 0.43, { dew: flags.dew }, 'tab:seal', 0.85);
      break;
    }
    case 'red-dust': {
      put('hatch', w * (land ? 0.69 : 0.5), floorY + 6, {}, 'object:hatch', 1.0);
      put('clip', w * (land ? 0.3 : 0.2), floorY + 4, {}, 'tab:clip', 1.0);
      put('ring', w * (land ? 0.43 : 0.8), floorY + 4, {}, 'tab:helmet', 0.9);
      put('gauge', w * (land ? 0.55 : 0.62), floorY - u * 0.8, {}, 'tab:air', 0.9);
      break;
    }
    case 'giants': {
      put('table', w * (land ? 0.6 : 0.5), floorY + 10, { w: dn('which-square') ? `M${-u * 1.5},${-u * 1.0} L${-u * 0.9},${-u * 1.3} L${-u * 0.3},${-u * 1.0} L${u * 0.3},${-u * 1.3} L${u * 0.9},${-u * 1.0}` : '' }, 'object:table', 1.1);
      put('lamp', w * (land ? 0.36 : 0.18), floorY + 2, {}, 'tab:lamp', 0.9);
      put('clipboard', w * (land ? 0.86 : 0.82), floorY + 4, {}, 'tab:list', 0.95);
      put('ring', w * (land ? 0.46 : 0.66), floorY + 4, {}, 'tab:ring', 0.8);
      break;
    }
    default: {
      put('jars', w * (land ? 0.36 : 0.24), floorY - u * 0.2, { ice: dn('ring-samples'), rock: dn('ring-samples'), iron: dn('ring-samples') }, 'object:jars', 0.95);
      put('chair', w * (land ? 0.6 : 0.5), floorY + 8, {}, 'object:chair', 1.15);
      put('latch', w * (land ? 0.9 : 0.12), land ? h * 0.3 : h * 0.43, {}, 'tab:latch', 0.9);
      put('logLock', w * (land ? 0.72 : 0.88), floorY - u * 0.3, {}, 'tab:log', 0.9);
      put('bowLamp', w * (land ? 0.8 : 0.7), land ? h * 0.26 : h * 0.43, { on: Boolean(flags.bowOn) }, 'tab:bow', 1.0);
    }
  }
  const [wx, wy, ww, wh] = win;
  const tint = night ? 'rgba(6,10,40,.5)' : dust ? 'rgba(20,30,70,.55)' : 'transparent';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="roomsvg" aria-hidden="true"><defs><radialGradient id="${id}nb" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#1E2E78"/><stop offset=".6" stop-color="#0E1850"/><stop offset="1" stop-color="#070D30"/></radialGradient>${['#FFC93C', '#2FD3E6'].map((c) => `<radialGradient id="gw${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".5" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.floor[0]}"/><stop offset="1" stop-color="${L.floor[1]}"/></linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4E9CE"/><stop offset="1" stop-color="#C9B98C"/></linearGradient><linearGradient id="${id}beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.fill}" stop-opacity=".22"/><stop offset="1" stop-color="${L.fill}" stop-opacity="0"/></linearGradient><radialGradient id="${id}pool"><stop offset="0" stop-color="${L.key}" stop-opacity=".4"/><stop offset="1" stop-color="${L.key}" stop-opacity="0"/></radialGradient></defs>
    <rect x="0" y="0" width="${w}" height="${h * 0.075}" fill="url(#${id}c)" stroke="${INK}" stroke-width="4"/>${pipe(-10, h * 0.105, w + 10, h * 0.105, h * 0.012, '#F4E9CE')}${pipe(-10, h * 0.14, w + 10, h * 0.14, h * 0.008, '#FF6A1F')}
    ${Array.from({ length: Math.round(w / 170) }, (_, i) => `<path d="M${(i + 0.5) * 170} ${h * 0.15} V${floorY}" stroke="${INK}" stroke-width="3" opacity=".28"/>`).join('')}
    ${decor(chapter, w, h, floorY, land, id, L, night)}
    ${!night && !dust && !calm ? herWork(chapter, solved, w, h, land) : ''}
    <g class="wainscot"><rect x="-4" y="${floorY - h * 0.095}" width="${w + 8}" height="${h * 0.095 + 2}" fill="url(#${id}c)" stroke="${INK}" stroke-width="4"/>${Array.from({ length: Math.round(w / 170) + 1 }, (_, i) => `<path d="M${i * 170} ${floorY - h * 0.095} V${floorY}" stroke="${INK}" stroke-width="2.5" opacity=".35"/>`).join('')}<path d="M0 ${floorY - h * 0.075} H${w}" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M0 ${floorY - h * 0.02} H${w}" stroke="${L.fill}" stroke-width="3.5" opacity=".7"/></g>
    ${noWindow ? `<rect x="0" y="${h * 0.11}" width="${w}" height="${floorY - h * 0.11}" fill="url(#${id}nb)"/>${Array.from({ length: 46 }, (_, i) => `<circle cx="${((i * 7919) % 1000) / 1000 * w}" cy="${h * 0.12 + (((i * 104729) % 1000) / 1000) * (floorY - h * 0.16)}" r="${i % 6 === 0 ? 2 : 1.1}" fill="#F4E9CE" opacity="${0.35 + (i % 5) * 0.1}"/>`).join('')}` : `${windowSvg(chapter, wx, wy, ww, wh, winR, id, plainSky)}
    ${bolts(wx, wy + wh + 30, ww, 9)}`}
    <path d="M0 ${floorY} H${w} V${h} H0Z" fill="url(#${id}f)" stroke="${INK}" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${w * (i / 11)} ${floorY} L${w * 0.5 + (w * (i / 11) - w * 0.5) * 2.6} ${h}" stroke="#3A4C94" stroke-width="2" opacity=".55"/>`).join('')}
    <ellipse cx="${w * 0.5}" cy="${floorY + (h - floorY) * 0.45}" rx="${w * 0.5}" ry="${(h - floorY) * 0.5}" fill="${L.fill}" opacity="${night ? 0.07 : 0.2}"/><path d="M0 ${floorY + (h - floorY) * 0.28} H${w}" stroke="#FF6A1F" stroke-width="9" opacity="1"/><path d="M0 ${floorY + 3} H${w}" stroke="#F4E9CE" stroke-width="4" opacity=".7"/>
    ${calm ? '' : items}
    <rect width="${w}" height="${h}" fill="${tint}"/></svg>`;
  el.append(dom('div', { style: { position: 'absolute', inset: 0 }, html: svg }));
  // key light spilling in from the window
  el.append(dom('div', { style: { position: 'absolute', inset: 0, background: `radial-gradient(ellipse at ${land ? 30 : 50}% 38%, ${L.key}${night ? '22' : '40'} 0%, transparent 62%)`, mixBlendMode: 'screen', pointerEvents: 'none' } }));
  if (night) for (const k of Object.keys(spots).filter((k) => k.startsWith('tab:'))) { const [x, y, bw, bh] = spots[k]; el.append(dom('div', { class: 'tabglow', style: { left: px(x + bw / 2 - 70), top: px(y + bh / 2 - 70), width: '140px', height: '140px' } })); }
  el.append(dom('div', { class: 'halftone' }), dom('div', { class: 'grain' }));
  if (dim) el.append(dom('div', { style: { position: 'absolute', inset: 0, background: `rgba(5,8,28,${dim})`, pointerEvents: 'none' } }));
  // people: Audrey at the left, the crewmate at the right, Pip near her shoulder
  const crew = crewWho || ({ 'deck-four': 'daddy', moonlight: 'mia', 'red-dust': 'luke', giants: 'mommy', rings: 'mia' })[chapter];
  const placeFig = (who2, state, hh, x, y, opts) => { const wd = hh * (isAdult(who2) ? FIG_RATIO.adult : FIG_RATIO.child); el.append(dom('div', { class: `person ${who2}`, style: { position: 'absolute', left: px(x), top: px(y), width: px(wd), height: px(hh), filter: `drop-shadow(0 10px 12px rgba(0,0,0,.45))${night ? ' brightness(.78) saturate(.85)' : ''}`, pointerEvents: 'none' }, html: figure(who2, state, opts).replace('<svg ', '<svg style="width:100%;height:100%" ') })); return wd; };
  if (who.audrey) {
    const ah = h * (land ? 0.44 : 0.3); const ay = floorY + (h - floorY) * 0.55 - ah - h * lift; const aw = placeFig('audrey', who.audrey, ah, w * 0.04, ay);
    if (pipState) el.append(dom('div', { class: 'pipbox', style: { position: 'absolute', left: px(w * 0.04 + aw * 0.82), top: px(ay - ah * 0.02), width: px(ah * 0.26), height: px(ah * 0.26), pointerEvents: 'none' }, html: pip(pipState).replace('<svg ', '<svg style="width:100%;height:100%" ') }));
    spots.audrey = [w * 0.04, ay, aw, ah];
  }
  if (who.crew) { const ch = h * (land ? 0.46 : 0.31) * (isAdult(crew) ? 1.1 : 1); const cwid = ch * (isAdult(crew) ? FIG_RATIO.adult : FIG_RATIO.child); const cx = w - cwid - w * (land ? 0.03 : 0.05); const cy = floorY + (h - floorY) * 0.6 - ch - h * lift; placeFig(crew, who.crew, ch, cx, cy); spots.crew = [cx, cy, cwid, ch]; }
  return { el, spots, crew };
}
