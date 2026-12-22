/** UI chrome for Starship Merit: walnut line icons on paper, and small job pictograms. */

import { AUDREY, CREW_COLOR } from './crew.js';
import { chartToy, personIcon, pinSvg, shapeSvg } from './painting.js';

const INK = '#5E4632';
const BRASS = '#D4A857';

const PATHS = {
  home: '<path d="M12 30 L32 14 L52 30 V50 H38 V38 H26 V50 H12 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
  back: '<path d="M40 14 L18 32 L40 50" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M18 18 L46 46 M46 18 L18 46" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>',
  prev: '<path d="M40 12 L18 32 L40 52" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  forward: '<path d="M24 12 L46 32 L24 52" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  speaker: '<path d="M14 26 H24 L38 16 V48 L24 38 H14 Z" fill="currentColor"/><path d="M44 24 Q50 32 44 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  book: '<path d="M10 18 Q20 13 32 18 V50 Q20 45 10 50 Z M32 18 Q44 13 54 18 V50 Q44 45 32 50 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M17 27 H26 M17 35 H26 M38 27 H47 M38 35 H47" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  hint: `<path d="M24 12 H40 L44 18 H20 Z" fill="currentColor"/><rect x="21" y="18" width="22" height="25" rx="5" fill="${BRASS}" stroke="currentColor" stroke-width="4"/><path d="M28 22 V39 M36 22 V39" stroke="currentColor" stroke-width="2.4" opacity=".6"/><rect x="18" y="43" width="28" height="7" rx="3" fill="currentColor"/><path d="M32 6 V12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
  undo: '<path d="M22 22 H40 A12 12 0 0 1 40 46 H24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M28 12 L18 22 L28 32" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  wrench: '<path d="M40 14 A11 11 0 0 0 27 28 L14 41 L23 50 L36 37 A11 11 0 0 0 50 24 L43 30 L36 28 L34 21 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
  dock: '<ellipse cx="22" cy="32" rx="8" ry="16" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 32 H56 M34 32 L42 25 M34 32 L42 39" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
  chart: '<path d="M14 46 L30 26 L48 36" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M14 38 L16.5 43.5 L22 46 L16.5 48.5 L14 54 L11.5 48.5 L6 46 L11.5 43.5 Z M30 18 L32.5 23.5 L38 26 L32.5 28.5 L30 34 L27.5 28.5 L22 26 L27.5 23.5 Z M48 28 L50.5 33.5 L56 36 L50.5 38.5 L48 44 L45.5 38.5 L40 36 L45.5 33.5 Z" fill="currentColor"/>',
  crystal: '<path d="M22 50 H42 M32 50 V40 M24 14 H40 M26 14 V26 L18 40 H46 L38 26 V14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 34 H42" stroke="currentColor" stroke-width="3" opacity=".6"/>',
  walk: '<circle cx="32" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 30 H40 V44 H24 Z M26 44 V54 M38 44 V54 M24 34 L16 42 M40 34 L48 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  chair: '<path d="M20 34 V16 Q32 8 44 16 V34 M14 34 H50 V40 H14 Z M20 40 L17 54 M44 40 L47 54 M14 28 V34 M50 28 V34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  ship: '<path d="M10 24 H38 Q54 24 58 32 Q54 40 38 40 H10 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M14 24 L8 14 H18 L26 24 M14 40 L8 50 H18 L26 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="32" r="3.5" fill="currentColor"/>',
  next: '<path d="M14 32 H46 M34 18 L48 32 L34 46" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M22 14 L50 32 L22 50 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  watch: '<path d="M44 12 A20 20 0 1 0 50 44 A16 16 0 1 1 44 12 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M46 22 L48 26 L52 27 L48 29 L46 33 L44 29 L40 27 L44 26 Z" fill="currentColor"/>',
  lock: '<rect x="16" y="28" width="32" height="24" rx="5" fill="#D4A857" stroke="currentColor" stroke-width="4"/><path d="M22 28 V21 A10 10 0 0 1 42 21 V28" fill="none" stroke="currentColor" stroke-width="4.5"/><circle cx="32" cy="39" r="3.4" fill="currentColor"/><path d="M32 40 V46" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  wait: '<path d="M16 50 Q20 22 48 12 Q46 38 16 50 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M16 50 L36 26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${PATHS[name] || ''}</svg>`;
}

/** Thruster icons (the pad's arrows are solid and carry a little exhaust line). */
const THRUST = {
  fore: '<path d="M32 10 L50 40 H14 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 40 V54" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  aft: '<path d="M32 54 L14 24 H50 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 24 V10" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  slideL: '<path d="M10 32 L40 14 V50 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M40 32 H54" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  slideR: '<path d="M54 32 L24 14 V50 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 32 H10" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  turnL: '<path d="M18 16 A18 18 0 1 1 14 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M28 8 L16 16 L26 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  turnR: '<path d="M46 16 A18 18 0 1 0 50 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M36 8 L48 16 L38 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function thrustIcon(control) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${THRUST[control] || ''}</svg>`;
}

export const STATION_ICON = {
  engineering: 'wrench',
  docking: 'dock',
  navigation: 'chart',
  science: 'crystal',
  spacewalk: 'walk',
  bridge: 'chair',
};

/** Two crew: a grown-up (Daddy) beside Audrey. One crew: Audrey on her own. */
export function pairIcon(on) {
  const people = on ? personIcon('daddy', 20, 24, 0.6) + personIcon(AUDREY.id, 42, 31, 0.52) : personIcon(AUDREY.id, 30, 27, 0.66);
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${people}</svg>`;
}

/** The four guide lamps on the docking pad, each with its own picture. */
export function lampIcon(kind) {
  const pictures = {
    angle: '<ellipse cx="18" cy="32" rx="6" ry="13" fill="none" stroke="currentColor" stroke-width="4"/><path d="M28 32 H52 M44 25 L52 32 L44 39" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    line: '<path d="M8 32 H56" stroke="currentColor" stroke-width="5" stroke-dasharray="6 5" stroke-linecap="round"/><circle cx="32" cy="32" r="6" fill="currentColor"/>',
    gentle: PATHS.wait,
    close: '<circle cx="32" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="5" fill="currentColor"/>',
  };
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${pictures[kind] || ''}</svg>`;
}

/** A small picture of each job for its card: pipes, stars, trays, plates, a ring. */
export function jobIcon(mission) {
  const box = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
  const stroke = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  if (mission.kind === 'flow') {
    const power = mission.nodes.some((node) => node.medium === 'power');
    const water = mission.nodes.some((node) => node.kind !== 'junction' && (!node.medium || node.medium === 'water'));
    const core = power && !water ? '#f6d58a' : '#bcd3d6';
    const keep = mission.nodes.find((node) => node.kind === 'keep')?.look || 'lamp';
    const leak = mission.nodes.find((node) => node.kind === 'leak')?.look || 'drip';
    const pictures = {
      cabin: `<path d="M38 50 V38 L48 30 L58 38 V50 Z" fill="#E6D5B8" ${stroke}/><circle cx="48" cy="42" r="3.5" fill="#D4A857" ${stroke}/>`,
      garden: `<path d="M48 40 Q40 32 38 24 M48 40 Q48 28 50 20 M48 40 Q56 32 60 26" fill="none" stroke="#9DB08F" stroke-width="4" stroke-linecap="round"/><path d="M41 40 H55 L53 52 H43 Z" fill="#C98A6A" ${stroke}/>`,
      lamp: `<circle cx="48" cy="40" r="10" fill="#fff3cf" opacity=".7"/><circle cx="48" cy="41" r="7" fill="#D4A857" ${stroke}/><rect x="44" y="29" width="8" height="5" rx="1" fill="#a17732" ${stroke}/>`,
      fan: `<circle cx="48" cy="40" r="10" fill="#93AAB7" ${stroke}/><path d="M48 40 L48 31 M48 40 L56 45 M48 40 L40 45" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`,
      pump: `<rect x="40" y="30" width="16" height="20" rx="7" fill="#D4A857" ${stroke}/><circle cx="48" cy="40" r="3.5" fill="#fff3cf" ${stroke}/>`,
    };
    const leakPic = leak === 'spark'
      ? `<circle cx="16" cy="48" r="6" fill="#C98A6A" ${stroke}/><path d="M16 38 V36 M8 42 L6 40 M24 42 L26 40" stroke="#D4A857" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M16 38 Q10 46 13 50 Q16 53 19 50 Q22 46 16 38 Z" fill="#93AAB7" ${stroke}/>`;
    return box(`<path d="M8 20 H48 V30 M28 20 V36" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 20 H48 V30 M28 20 V36" fill="none" stroke="#a17732" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 20 H48" fill="none" stroke="${core}" stroke-width="2" stroke-linecap="round"/>`
      + `<circle cx="18" cy="20" r="6.5" fill="${BRASS}" ${stroke}/><path d="M18 14.5 V25.5 M12.5 20 H23.5" ${stroke}/>`
      + (pictures[keep] || pictures.lamp) + leakPic
      + (mission.levers ? `<path d="M4 8 H24" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 3"/>` : '')
      + (power && water ? `<path d="M30 44 L26 50 H30 L27 56" fill="none" stroke="#D4A857" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''));
  }
  if (mission.kind === 'chart') {
    const beacons = mission.nodes.some((node) => node.beacon);
    return box(`<path d="M10 46 L28 22 L44 40 L56 18" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round"/>`
      + [[10, 46], [28, 22], [44, 40]].map(([x, y]) => `<path d="M${x} ${y - 7}L${x + 2.4} ${y - 2.4}L${x + 7} ${y}L${x + 2.4} ${y + 2.4}L${x} ${y + 7}L${x - 2.4} ${y + 2.4}L${x - 7} ${y}L${x - 2.4} ${y - 2.4}Z" fill="#f3dfa6" ${stroke}/>`).join('')
      + (beacons ? `<rect x="49" y="12" width="12" height="14" rx="3" fill="#fff3cf" ${stroke}/>` : `<circle cx="56" cy="18" r="6" fill="none" stroke="${INK}" stroke-width="3"/>`)
      + (mission.ships ? `<path d="M6 12 H18 L22 16 L18 20 H6 Z" fill="${CREW_COLOR.mommy}" ${stroke}/>` : ''));
  }
  if (mission.kind === 'dock') {
    return box(`<ellipse cx="16" cy="32" rx="7" ry="16" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="16" cy="32" rx="7" ry="16" fill="none" stroke="${BRASS}" stroke-width="3.5"/>`
      + `<path d="M30 26 H48 Q58 26 60 32 Q58 38 48 38 H30 Z" fill="#f3ecdd" ${stroke}/><path d="M30 26 L26 20 H33 L37 26 M30 38 L26 44 H33 L37 38" fill="${CREW_COLOR[AUDREY.id]}" ${stroke}/>`
      + (mission.approach.mass > 1 ? `<rect x="36" y="40" width="12" height="10" rx="2" fill="#C98A6A" ${stroke}/>` : ''));
  }
  if (mission.kind === 'sort') {
    const shapes = [...new Set(mission.samples.map((sample) => `${sample.shape}:${sample.color || ''}`))].slice(0, 2);
    const inner = shapes.map((key, i) => {
      const [shape, color] = key.split(':');
      return `<g transform="translate(${6 + i * 26} 8) scale(.42)">${shapeSvg(shape, color).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    }).join('');
    return box(`<path d="M6 38 H30 L27 52 H9 Z M34 38 H58 L55 52 H37 Z" fill="#C9A77C" ${stroke}/>${inner}`);
  }
  if (mission.kind === 'count') {
    return box(`<path d="M6 34 H30 L27 50 H9 Z M34 34 H58 L55 50 H37 Z" fill="#C9A77C" ${stroke}/><circle cx="18" cy="22" r="4.5" fill="${INK}"/><circle cx="40" cy="22" r="4.5" fill="${INK}"/><circle cx="52" cy="22" r="4.5" fill="${INK}"/>`);
  }
  if (mission.kind === 'order') {
    return box([[12, 44, 6], [28, 40, 10], [48, 36, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D4A857" ${stroke}/>`).join('') + `<path d="M4 56 H60" ${stroke}/>`);
  }
  if (mission.kind === 'odd') {
    return box([12, 26, 40].map((x) => `<circle cx="${x}" cy="32" r="6" fill="#93AAB7" ${stroke}/>`).join('') + `<path d="M54 25 L60 38 H48 Z" fill="#C98A6A" ${stroke}/>`);
  }
  if (mission.kind === 'pattern') {
    return box(`<path d="M8 32 L12 24 L16 32 L12 40 Z" fill="#D4A857" ${stroke}/><circle cx="26" cy="32" r="5" fill="#E6D5B8" ${stroke}/><path d="M36 32 L40 24 L44 32 L40 40 Z" fill="#D4A857" ${stroke}/><rect x="48" y="24" width="12" height="16" rx="3" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 3"/>`);
  }
  if (mission.kind === 'walk') {
    const lamps = mission.panels.some((panel) => panel.mode === 'lamp');
    return box(`<rect x="12" y="12" width="40" height="40" rx="9" fill="${lamps ? '#fff3cf' : '#f5efe4'}" ${stroke}/>`
      + (lamps ? `<circle cx="26" cy="32" r="3.5" fill="${INK}"/><circle cx="38" cy="32" r="3.5" fill="${INK}"/>` : `<path d="M32 12 L27 20 H37 Z" fill="${BRASS}" ${stroke}/><circle cx="32" cy="34" r="6" fill="none" ${stroke}/>`)
      + (mission.rungs ? `<path d="M6 58 H58 M16 52 V58 M32 52 V58 M48 52 V58" ${stroke}/>` : ''));
  }
  if (mission.kind === 'medley') return icon('chair');
  return icon('ring');
}

/** The brass stamp on a finished job's card. */
export function stampSvg() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="${BRASS}" stroke="${INK}" stroke-width="4"/><circle cx="32" cy="32" r="17" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 3" opacity=".6"/><path d="M22 33 L29 40 L43 24" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 25 A18 18 0 0 1 24 13" fill="none" stroke="#fff6dc" stroke-width="3" stroke-linecap="round"/></svg>`;
}

/** A small disc in the colour of a voyage's hour, for job cards and log pages. */
export function hourChip(time) {
  const fill = { golden: '#E9B872', noon: '#CFDBE0', dusk: '#D9906A', moon: '#6F7488', sunrise: '#F2C79A' }[time] || '#E6D5B8';
  const rays = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    const a = (k * Math.PI) / 4;
    const c = (r) => `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`;
    return `M${c(13.5)}L${c(18)}`;
  }).join('');
  const mark = {
    moon: `<path d="M44 17 A16 16 0 1 0 44 47 A19 19 0 0 1 44 17 Z" fill="#fbf5de" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
    dusk: '<circle cx="27" cy="34" r="8" fill="#fff0d2"/><circle cx="40" cy="28" r="5" fill="#fff0d2"/>',
    noon: `<path d="${rays}" stroke="${BRASS}" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="32" r="10" fill="#fff6dc" stroke="${BRASS}" stroke-width="2"/>`,
  }[time] || '<circle cx="32" cy="32" r="9" fill="#fff6dc"/>';
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="${fill}" stroke="${INK}" stroke-width="4"/>${mark}</svg>`;
}

export { chartToy, pinSvg, shapeSvg };
