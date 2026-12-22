/**
 * Horizon in Josef Thoma's light.
 *
 * A calm starship painted the way Thoma painted the Alps: one warm light from one side, big soft
 * cloud banks with lit tops and lavender bellies, a planet limb glowing like alpenglow, cool
 * distance and a warm umber foreground, and lamplight on walnut and brass inside the ship.
 * Each voyage has its own hour: golden, noon, dusk, moon, and the captain's sunrise.
 *
 * Every export is a pure function that returns an SVG (or small HTML) string. There is no DOM
 * access and no unseeded randomness. Scenes are painted in stage pixels (viewBox 0 0 W H) once
 * per resize; the game rasterises the soft back layer into a canvas and keeps toys crisp.
 * Nothing painted here carries a filter; softness comes from gradients only.
 */

import { CAST, SKIN } from '../../cast.js';
import { AUDREY, CREW_COLOR } from './crew.js';

export const INK = '#5E4632';

/** Hub chrome (src/style.css :root). UI stays paper and walnut. */
export const CHROME = {
  paper: '#F5EFE4',
  birch: '#E6D5B8',
  oak: '#C9A77C',
  walnut: '#5E4632',
  sage: '#9DB08F',
  clay: '#C98A6A',
  sky: '#93AAB7',
  ochre: '#D4A857',
  oakShade: '#B6966F',
  ochreShade: '#BF9650',
  sageShade: '#929D7E',
};

/** Inside the ship: Thoma's umbers, siennas and ochres. */
export const WOOD = { deep: '#231812', dark: '#3a2a1b', mid: '#5b4728', warm: '#6a4a26', lit: '#9c813e', grain: '#4a3622', red: '#7a3f22' };
export const BRASS = { shade: '#6a4a26', base: '#a17732', lit: '#d4a857', hi: '#f0e3b4' };
export const LAMP = { core: '#fff3cf', glow: '#f0d59a', warm: '#dca95a' };
export const PARCH = { hi: '#f6edd2', base: '#ecdcb8', mid: '#e3cf9f', edge: '#c9a77c', burn: '#8c6a36', ink: '#5b4728', soft: '#8a7450' };

export const TIMES = ['golden', 'noon', 'dusk', 'moon', 'sunrise'];

/**
 * One painted hour per voyage. `light` places the sun or moon ([x, y] in the sky box, 'limb'
 * for a sun sitting on the planet's edge, 'scene' to let the scene place its moon).
 * `cool` is the blue-grey of distance; `stars` scales the star count.
 */
export const PALETTES = {
  // Deck Four: golden hour. Warm olive-grey above, peach and cream at the limb, a low sun left.
  golden: {
    skyTop: '#71879a', skyMid: '#b0b4a6', skyLow: '#e4cca0', glow: '#f3d9a8', glowHot: '#fff3d6',
    moon: '#fff6dc', moonHalo: '#f6d9a0',
    cloudLit: '#f6d6a6', cloudMid: '#b39a82', cloudBelly: '#766e7c', cloudRim: '#fff2d4', cloudFar: '#8f96a0',
    limb: '#f6d9a8', limbHot: '#fff6e0', planetTop: '#948e78', planetMid: '#62665c', planetDark: '#2f2c26', planetBand: '#dcc39e',
    star: '#fff3d6', glaze: '#b07a38', glazeA: 0.06, vignette: '#241810', vignetteA: 0.5,
    cool: '#8f9aa6', light: [0.14, 0.62], disc: 0.034, stars: 0.25, lift: 1.2,
  },
  // Aurora Run: noon. The palest hour, sage-grey to cream haze, snow-white rims.
  noon: {
    skyTop: '#7a93a3', skyMid: '#b5c3c1', skyLow: '#e6dec6', glow: '#f4ecd4', glowHot: '#fffbee',
    moon: '#fffdf4', moonHalo: '#f6ecd2',
    cloudLit: '#fbf2df', cloudMid: '#c8c0b0', cloudBelly: '#8e8b96', cloudRim: '#ffffff', cloudFar: '#a3aab0',
    limb: '#f7f1de', limbHot: '#fffdf6', planetTop: '#a2a898', planetMid: '#707b74', planetDark: '#3a3e37', planetBand: '#e8dfc4',
    star: '#fffaf0', glaze: '#b08a4a', glazeA: 0.04, vignette: '#2a2418', vignetteA: 0.42,
    cool: '#98a8b4', light: [0.28, 0.12], disc: 0.03, stars: 0, lift: 1.25,
  },
  // Twin Suns: dusk. Two low suns at the right, apricot cloud tops, mauve bellies.
  dusk: {
    skyTop: '#3a3342', skyMid: '#7a6069', skyLow: '#d69a6c', glow: '#efb37c', glowHot: '#ffe2b8',
    moon: '#fff0d2', moonHalo: '#f3ba82',
    cloudLit: '#f2ba88', cloudMid: '#9a716c', cloudBelly: '#574453', cloudRim: '#ffe3bf', cloudFar: '#766878',
    limb: '#f5c38e', limbHot: '#fff1d6', planetTop: '#8b7262', planetMid: '#55484e', planetDark: '#241a1c', planetBand: '#dba67c',
    star: '#ffe9c6', glaze: '#a86a28', glazeA: 0.06, vignette: '#1a0f0a', vignetteA: 0.55,
    cool: '#6f6f86', light: [0.8, 0.6], twin: true, disc: 0.03, stars: 0.5, lift: 1.15,
  },
  // Moon Watch: an olive-gold nocturne, a small bright moon, backlit cloud edges, cool distance.
  moon: {
    skyTop: '#1f1a12', skyMid: '#3a3320', skyLow: '#6f6336', glow: '#c9b77a', glowHot: '#f1e5b6',
    moon: '#fbf5de', moonHalo: '#e8d9a8',
    cloudLit: '#c9b47a', cloudMid: '#5c5030', cloudBelly: '#2a2317', cloudRim: '#f6e9b8', cloudFar: '#4a4c42',
    limb: '#ecd9a6', limbHot: '#fff4d2', planetTop: '#7c7a60', planetMid: '#4a4d3c', planetDark: '#231d14', planetBand: '#b3a878',
    star: '#f3e6be', glaze: '#a17732', glazeA: 0.07, vignette: '#160f0a', vignetteA: 0.6,
    cool: '#58606a', light: 'scene', disc: 0.022, stars: 1, lift: 1,
  },
  // The captain's sunrise: the sun comes up over the limb, peach tops over lavender bellies.
  sunrise: {
    skyTop: '#6f7f8a', skyMid: '#d8bf98', skyLow: '#f4d3a0', glow: '#ffd49a', glowHot: '#fff1cf',
    moon: '#fffbee', moonHalo: '#ffdcaa',
    cloudLit: '#ffd29c', cloudMid: '#d2a482', cloudBelly: '#8a7a86', cloudRim: '#fff1d2', cloudFar: '#a8969a',
    limb: '#ffdca6', limbHot: '#fffaf0', planetTop: '#a8987e', planetMid: '#6e7062', planetDark: '#3a3830', planetBand: '#f0c896',
    star: '#fff6e2', glaze: '#c07a35', glazeA: 0.08, vignette: '#2a2016', vignetteA: 0.45,
    cool: '#9aa2ae', light: [0.3, 'limb'], disc: 0.05, stars: 0.1, lift: 1.25, halo: 1.4,
  },
};

export function palette(time = 'golden') {
  return PALETTES[time] || PALETTES.golden;
}

/** The cast's hair styles, as this game's hair shapes (see HAIR). */
const HAIR_SHAPE = { ponytail: 'ponytail', long: 'long', short: 'crop', swept: 'swept' };
/** A grown-up's long hair is longer, with a side part, so Mommy is never just Mia recoloured. */
const GROWN_HAIR = { long: 'wavy' };

/** Suits follow the job: sage for the cadet, clay for engineering, sky for the chart table. */
const SUIT = { audrey: '#9DB08F', daddy: '#C98A6A', mommy: '#93AAB7', mia: '#D9BF94', luke: '#F7F4EF' };

/**
 * One person's toy look: everyone's skin is the cast's one tone; hair is their own. Grown-ups
 * (Mommy and Daddy) are drawn taller, with a longer face, a neck and broad shoulders.
 */
function lookOf(id) {
  const person = CAST[id];
  const grownUp = Boolean(person.grownUp);
  const hairStyle = (grownUp && GROWN_HAIR[person.style]) || HAIR_SHAPE[person.style] || 'crop';
  return { skin: SKIN, hair: person.hair, suit: SUIT[id], grownUp, hairStyle };
}

/** Toy colours that stay crisp on every painted hour. */
export const TOY = {
  outline: INK,
  eye: '#2b1f1a',
  halo: LAMP.core,
  rim: '#fff0c4',
  audrey: lookOf('audrey'),
  daddy: lookOf('daddy'),
  mommy: lookOf('mommy'),
  mia: lookOf('mia'),
  luke: lookOf('luke'),
};

/* ------------------------------------------------------------------ helpers */

const n = (v) => Math.round(v * 10) / 10;

export function rng(seed = 1) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(color) {
  const v = parseInt(color.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export function mix(a, b, t) {
  const A = hex(a);
  const B = hex(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

function stops(list) {
  return list.map(([o, c, a = 1]) => `<stop offset="${n(o * 1000) / 1000}" stop-color="${c}"${a < 1 ? ` stop-opacity="${n(a * 100) / 100}"` : ''}/>`).join('');
}

function lin(id, [x1, y1, x2, y2], list, user = false) {
  const units = user ? ' gradientUnits="userSpaceOnUse"' : '';
  return `<linearGradient id="${id}"${units} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops(list)}</linearGradient>`;
}

function rad(id, { cx = 0.5, cy = 0.5, r = 0.5, fx, fy, user = false }, list) {
  const units = user ? ' gradientUnits="userSpaceOnUse"' : '';
  const focus = fx === undefined ? '' : ` fx="${n(fx * 100) / 100}" fy="${n(fy * 100) / 100}"`;
  const num = (v) => (user ? n(v) : n(v * 100) / 100);
  return `<radialGradient id="${id}"${units} cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}"${focus}>${stops(list)}</radialGradient>`;
}

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${extra}/>`;
const ellipse = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`;

/** Many small dots as one path node (stars, rivets). */
function dots(points) {
  return points.map(([x, y, r]) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`).join('');
}

function glint(x, y, s) {
  const k = s * 0.2;
  return `M${n(x)} ${n(y - s)}L${n(x + k)} ${n(y - k)}L${n(x + s)} ${n(y)}L${n(x + k)} ${n(y + k)}L${n(x)} ${n(y + s)}L${n(x - k)} ${n(y + k)}L${n(x - s)} ${n(y)}L${n(x - k)} ${n(y - k)}Z`;
}

function svg(width, height, defs, body, cls = 'tk-back', aspect = 'xMidYMid slice') {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 0 ${n(width)} ${n(height)}" preserveAspectRatio="${aspect}" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>${body}</svg>`;
}

/**
 * Scenes with toys: 'back' is the soft painting only (rasterise it once), 'toys' is a
 * transparent SVG with the crisp pieces (keep it vector), 'all' is both in one SVG.
 */
function layered(W, H, defs, back, tdefs, toys, layer) {
  if (layer === 'back') return svg(W, H, defs, back.join(''));
  if (layer === 'toys') return svg(W, H, tdefs, toys.join(''), 'tk-toys');
  return svg(W, H, defs.concat(tdefs), back.join('') + toys.join(''));
}

/** Glaze (old amber varnish) and a soft vignette. Static; top of the painted stack. */
function varnish(defs, p, id, x, y, w, h, strength = 1) {
  defs.push(rad(`${id}-vig`, { cx: 0.46, cy: 0.42, r: 0.78 }, [[0, p.vignette, 0], [0.55, p.vignette, 0], [1, p.vignette, p.vignetteA * strength]]));
  return rect(x, y, w, h, p.glaze, ` opacity="${p.glazeA}"`) + rect(x, y, w, h, `url(#${id}-vig)`);
}

/* ------------------------------------------------------------ cloud banks */

function soft(defs, id, color, core = 0.6) {
  defs.push(rad(id, {}, [[0, color, 1], [core, color, 1], [1, color, 0]]));
  return `url(#${id})`;
}

/**
 * A cumulus bank lit from one side, laid down the way a painter would:
 * 1. the mass as soft-edged lobes of mixed sizes on an 8-step light ramp, sculpted tops (small
 *    lobes along the lit crown) over a flat, hazy base where the lobes melt into one belly,
 * 2. a thin rim of light only where a lobe's lit edge is the bank's own silhouette,
 * 3. dry-brush strokes dragged across the brightest tops (inside the cloud), and a dark wisp
 *    under the belly, away from the light.
 */
function bank(defs, p, o) {
  const r = rng(o.seed);
  const count = o.count ?? 14;
  const [lx, ly] = o.light;
  const far = o.tone === 'far';
  const sgn = o.flip ? 1 : -1;
  const squash = o.squash ?? 1;
  const K = o.clumps ?? 1;
  const per = Math.ceil(count / K);
  const cw = o.w / K;
  const clumps = Array.from({ length: K }, (_, k) => ({
    x: o.cx + ((k + 0.5) / K - 0.5) * o.w + (r() - 0.5) * cw * 0.35,
    s: K === 1 ? 1 : 0.55 + 0.45 * r(),
  }));
  const blobs = [];
  for (let i = 0; i < count; i += 1) {
    const clump = clumps[i % K];
    const t = (Math.floor(i / K) + 0.5 + (r() - 0.5) * 0.8) / per;
    const hump = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))) ** 0.8;
    const hh = o.h * clump.s;
    let radius = hh * (0.16 + 0.32 * hump) * (0.5 + 0.75 * r());
    radius = Math.min(hh * 0.62, o.maxR ?? Infinity, Math.max(radius, ((cw / per) * (0.6 + 0.7 * r())) / squash));
    const room = Math.max(0, hh * hump * (0.6 + 0.4 * r()) - radius * 1.5);
    const lift = radius * (0.62 + 0.25 * r()) + room * (o.tiers ? r() : r() * 0.45);
    blobs.push([clump.x + (t - 0.5) * cw * 0.95, o.cy + sgn * lift, radius]);
    if (o.tiers && hump > 0.5 && r() > 0.3) {
      const top = radius * (0.45 + 0.3 * r());
      blobs.push([clump.x + (t - 0.5) * cw * 0.95 + (r() - 0.5) * radius, o.cy + sgn * (lift + radius * 0.85), top]);
    }
  }
  let mx = 0;
  let my = 0;
  for (const [bx, by] of blobs) { mx += bx / blobs.length; my += by / blobs.length; }
  const dx = lx - mx;
  const dy = ly - my;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  // sculpted crown: small lobes riding the lit, upper edge of the bigger ones
  const crown = [];
  if (!far && o.sculpt !== false) {
    blobs.forEach(([bx, by, rr], parent) => {
      if (rr < o.h * 0.14 || r() < 0.35) return;
      const a = Math.atan2(Math.min(uy, -0.35) * (o.flip ? -1 : 1), ux) + (r() - 0.5) * 1.1;
      const small = rr * (0.3 + 0.18 * r());
      crown.push([bx + Math.cos(a) * rr * 0.62 * squash, by + Math.sin(a) * rr * 0.62, small, parent]);
    });
  }
  const all = blobs.concat(crown);
  const rimA = Math.max(0.1, Math.min(0.95, o.rim ?? 0.8));
  const farBody = mix(p.cloudFar, p.cool, 0.35);
  const lit = far ? mix(farBody, p.glow, 0.3) : p.cloudLit;
  const mid = far ? farBody : p.cloudMid;
  const belly = far ? mix(farBody, p.cloudBelly, 0.45) : p.cloudBelly;
  const ramp = (L) => (L < 0.45 ? mix(belly, mid, L / 0.45) : L < 0.82 ? mix(mid, lit, (L - 0.45) / 0.37) : mix(lit, p.cloudRim, (L - 0.82) / 0.18));
  const LEVELS = 8;
  const fx = 0.5 + ux * 0.38;
  const fy = 0.5 + uy * 0.38;
  const fills = new Map();
  const fillFor = (level) => {
    if (!fills.has(level)) {
      const base = ramp(level / (LEVELS - 1));
      defs.push(rad(`${o.id}-${level}`, { fx, fy }, [[0, mix(base, p.cloudRim, 0.1)], [0.5, base], [0.84, base], [0.93, base, 0.6], [1, base, 0]]));
      fills.set(level, `url(#${o.id}-${level})`);
    }
    return fills.get(level);
  };
  const disc = (cx, cy, rr, fill, extra = '') => (squash === 1 ? circle(cx, cy, rr, fill, extra) : ellipse(cx, cy, rr * squash, rr, fill, extra));
  const lobes = all.map(([bx, by, rr, parent]) => {
    const ox = bx - mx;
    const oy = by - my;
    const len = Math.hypot(ox, oy) || 1;
    const face = (ox * ux + oy * uy) / len;
    const up = o.flip ? 0 : Math.max(0, Math.min(1, -oy / (o.h * 0.5)));
    const deep = Math.max(0, Math.min(1, (o.flip ? my - by : by - my) / (o.h * 0.5)));
    const prox = Math.max(0.1, Math.min(1, 1.3 - Math.hypot(bx - lx, by - ly) / (o.reach || 900)));
    let L = ((o.flip ? 0.02 : 0.1) + 0.62 * Math.max(0, face) ** 1.3 + 0.26 * up - 0.5 * deep) * (0.25 + 0.75 * prox) * (o.lift ?? 1);
    if (far) L *= 0.6;
    L = Math.max(0, Math.min(1, L));
    return { bx, by, rr, L, face, prox, parent };
  });
  // a crown lobe is a bump on its parent, never a brighter ball of its own
  for (const lobe of lobes) if (lobe.parent !== undefined) lobe.L = Math.min(lobe.L, lobes[lobe.parent].L + 0.08);
  // neighbours share their light, so the bank reads as one sculpted mass, not separate balls
  const touching = (a, b) => Math.hypot((a.bx - b.bx) / squash, a.by - b.by) < (a.rr + b.rr) * 0.9;
  const near = lobes.map((lobe) => lobes.filter((other) => other !== lobe && touching(lobe, other)));
  for (let pass = 0; pass < 2; pass += 1) {
    const shared = lobes.map((lobe, i) => (near[i].length ? lobe.L * 0.5 + (near[i].reduce((sum, other) => sum + other.L, 0) / near[i].length) * 0.5 : lobe.L));
    lobes.forEach((lobe, i) => { lobe.L = shared[i]; });
  }
  lobes.sort((a, b) => a.L - b.L);
  const inside = (x, y, skip) => lobes.some((lobe) => lobe !== skip && ((x - lobe.bx) / (lobe.rr * squash)) ** 2 + ((y - lobe.by) / lobe.rr) ** 2 < 0.72);
  // a flat, hazy base: the lobes stand on one belly, and a mask melts the bottom edge away
  const baseY = o.flip ? Math.max(...blobs.map(([, by, rr]) => by + rr * 0.55)) : Math.max(...blobs.map(([, by]) => by));
  const fade = o.h * 0.16;
  const maxR = Math.max(...all.map(([, , rr]) => rr));
  const bx0 = o.cx - o.w - maxR * squash * 2;
  const by0 = Math.min(...all.map(([, by, rr]) => by - rr)) - 4;
  if (o.mask !== false) defs.push(lin(`${o.id}-mg`, [0, baseY - fade, 0, baseY + fade * 0.25], [[0, '#fff'], [1, '#fff', 0]], true));
  if (o.mask !== false) defs.push(`<mask id="${o.id}-m" maskUnits="userSpaceOnUse" x="${n(bx0)}" y="${n(by0)}" width="${n(o.w * 2 + maxR * squash * 4)}" height="${n(baseY + fade - by0)}">${rect(bx0, by0, o.w * 2 + maxR * squash * 4, baseY + fade - by0, `url(#${o.id}-mg)`)}</mask>`);
  const spread = Math.max(...blobs.map(([bx]) => bx)) - Math.min(...blobs.map(([bx]) => bx));
  const flat = far || o.flip ? '' : ellipse((Math.max(...blobs.map(([bx]) => bx)) + Math.min(...blobs.map(([bx]) => bx))) / 2, baseY - o.h * 0.05, spread * 0.5 + maxR * 0.4, o.h * 0.1, soft(defs, `${o.id}-fb`, mix(belly, mid, 0.35), 0.55), ' opacity=".9"');
  const bodies = lobes.map(({ bx, by, rr, L }) => disc(bx, by, rr, fillFor(Math.round(L * (LEVELS - 1))))).join('');
  // rim light only where a lobe's lit edge is the bank's own silhouette: a soft glow disc set
  // behind the lobe, nudged toward the light, so only its lit sliver shows
  const toward = Math.atan2(uy, ux);
  const rimFill = soft(defs, `${o.id}-r`, p.cloudRim, 0.5);
  const rims = lobes.map((lobe) => {
    const { bx, by, rr, face, prox, L } = lobe;
    if (face < 0.1 || L < 0.25) return '';
    if (inside(bx + ux * rr * 1.02 * squash, by + uy * rr * 1.02, lobe)) return '';
    // only a well-lit lobe carries a rim, so a dark lobe never shows a bright C round its edge
    const alpha = Math.min(0.5, rimA * prox * face ** 0.7 * 0.6) * Math.min(1, Math.max(0, (L - 0.3) / 0.4));
    if (alpha < 0.03) return '';
    return disc(bx + ux * rr * 0.06 * squash, by + uy * rr * 0.06, rr * 0.98, rimFill, ` opacity="${n(alpha * 100) / 100}"`);
  }).join('');
  let strokes = '';
  if (o.texture !== false && !far) {
    // dry-brush: short broken strokes dragged across the brightest tops, kept inside the cloud
    const clip = `${o.id}-c`;
    defs.push(`<clipPath id="${clip}">${lobes.map(({ bx, by, rr }) => disc(bx, by, rr * 0.8, '#fff')).join('')}</clipPath>`);
    const brushed = [...lobes].filter((lobe) => lobe.L > 0.5 && lobe.face > 0.15 && lobe.rr > o.h * 0.1).sort((a, b) => b.L * b.face - a.L * a.face).slice(0, 5);
    const strokesD = [];
    for (const { bx, by, rr } of brushed) {
      const base = (o.flip ? toward : -Math.PI / 2 + (toward + Math.PI / 2) * 0.35) + (r() - 0.5) * 0.4;
      const span = 0.5 + r() * 0.3;
      for (const k of [0.62, 0.5]) {
        const a0 = base - span / 2;
        const a1 = base + span / 2;
        const rx = rr * k * squash;
        const ry = rr * k;
        strokesD.push(`M${n(bx + Math.cos(a0) * rx)} ${n(by + Math.sin(a0) * ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(bx + Math.cos(a1) * rx)} ${n(by + Math.sin(a1) * ry)}`);
      }
    }
    if (strokesD.length) {
      const width = Math.max(3, o.h * 0.05);
      strokes += `<path d="${strokesD.join('')}" clip-path="url(#${clip})" fill="none" stroke="${mix(p.cloudLit, p.cloudRim, 0.3)}" stroke-width="${n(width)}" stroke-linecap="round" opacity=".12"/>`;
    }
    // a soft dark wisp under the lowest lobes, away from the light
    if (count >= 8) {
      const low = [...blobs].sort((a, b) => b[1] - a[1]).slice(0, 2);
      const wisp = mix(p.cloudBelly, p.skyTop, 0.3);
      const shapes = [];
      for (const [wx, wy, rr] of low) {
        const cx = wx - ux * rr * 0.3;
        const cy = wy + rr * 0.2;
        if (!inside(cx, cy, null)) continue;
        const half = o.w * 0.18 * (0.7 + 0.3 * r());
        const thick = o.h * (0.05 + r() * 0.03);
        const tilt = (r() - 0.5) * thick;
        shapes.push(`M${n(cx - half)} ${n(cy + tilt)}Q${n(cx - half * 0.2)} ${n(cy - thick)} ${n(cx + half)} ${n(cy - tilt)}Q${n(cx + half * 0.1)} ${n(cy + thick * 0.8)} ${n(cx - half)} ${n(cy + tilt)}Z`);
      }
      if (shapes.length) strokes += `<path d="${shapes.join('')}" fill="${wisp}" opacity=".14"/>`;
    }
  }
  const masked = o.mask === false ? '' : ` mask="url(#${o.id}-m)"`;
  return `<g opacity="${o.opacity ?? 1}"${masked}>${flat}${rims}${bodies}${strokes}</g>`;
}

/**
 * A far ridge on the limb: a jagged, cool silhouette (the way distant peaks sit in Thoma's
 * haze), hazier toward its foot, with light caught on the slopes that face the light.
 */
function ridge(defs, p, o) {
  const r = rng(o.seed);
  const { x, w, id } = o;
  const baseAt = o.base;
  const hills = 3 + Math.floor(r() * 3);
  const massifs = [];
  for (let i = 0; i < hills; i += 1) {
    const c = x + w * ((i + 0.2 + r() * 0.6) / hills);
    const half = w * (0.11 + r() * 0.11);
    const a = o.h * (0.022 + r() * 0.04);
    massifs.push({ c, half, a });
    // a lower shoulder beside each summit, so a range reads as massifs, not tents
    massifs.push({ c: c + (r() < 0.5 ? -1 : 1) * half * (0.35 + r() * 0.25), half: half * 0.6, a: a * (0.55 + r() * 0.25) });
  }
  const steps = 64;
  const pts = [];
  let jag = 0;
  for (let i = 0; i <= steps; i += 1) {
    const px = x - w * 0.02 + (w * 1.04 * i) / steps;
    let up = o.h * 0.006;
    for (const hill of massifs) {
      const t = 1 - Math.abs(px - hill.c) / hill.half;
      if (t > 0) up = Math.max(up, hill.a * t ** 1.5);
    }
    jag = jag * 0.55 + (r() - 0.5) * 0.45;
    up *= 1 + jag * 0.5;
    pts.push([px, baseAt(px) - up]);
  }
  const foot = pts.map(([px]) => [px, baseAt(px) + o.h * 0.03]).reverse();
  const d = `M${pts.concat(foot).map(([px, py]) => `${n(px)} ${n(py)}`).join('L')}Z`;
  const top = Math.min(...pts.map(([, py]) => py));
  const bottom = Math.max(...foot.map(([, py]) => py));
  const coolTop = mix(p.cool, p.skyLow, 0.3);
  const coolFoot = mix(p.cool, p.skyLow, 0.62);
  defs.push(lin(`${id}-rg`, [0, top, 0, bottom], [[0, coolTop], [0.7, mix(coolTop, coolFoot, 0.7)], [1, coolFoot, 0.9]], true));
  const [lx] = o.light;
  const lit = [];
  for (let i = 1; i < pts.length; i += 1) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const rising = by < ay;
    const faces = lx < (ax + bx) / 2 ? !rising : rising;
    if (faces) lit.push(`M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}`);
  }
  return `<g opacity="${o.opacity ?? 0.9}"><path d="${d}" fill="url(#${id}-rg)"/>`
    + `<path d="${lit.join('')}" fill="none" stroke="${mix(p.limb, p.cloudRim, 0.4)}" stroke-width="${n(Math.max(1, o.h * 0.004))}" stroke-linecap="round" opacity=".5"/></g>`;
}

/* ------------------------------------------------------------ sky + planet */

/** Where the sun or moon sits in a sky box, as fractions. */
export function lightFor(time, moon = [0.24, 0.22], limb = 0.74) {
  const p = palette(time);
  if (p.light === 'scene') return moon;
  const [lx, ly] = p.light;
  return [lx, ly === 'limb' ? limb - 0.02 : Math.min(ly, limb - 0.1)];
}

function planet(defs, p, o) {
  const { id, x, y, w, h, side } = o;
  const big = Math.max(w, h);
  const R = big * 1.8;
  const limbX = o.limbX ?? 0.6;
  const cx = x + (side > 0 ? limbX : 1 - limbX) * w;
  const top = y + o.limb * h;
  const cy = top + R;
  const g = h * 0.075;
  const out = [];
  defs.push(rad(`${id}-atm`, { cx, cy, r: R + g, user: true }, [
    [0, p.limb, 0], [(R - g * 0.5) / (R + g), p.limb, 0], [(R - 1) / (R + g), p.limbHot, 0.95],
    [(R + g * 0.22) / (R + g), p.limb, 0.5], [(R + g * 0.6) / (R + g), p.glow, 0.16], [1, p.glow, 0],
  ]));
  out.push(circle(cx, cy, R + g, `url(#${id}-atm)`));
  defs.push(lin(`${id}-pl`, [0, top, 0, top + h * 0.42], [[0, p.planetTop], [0.18, p.planetMid], [1, p.planetDark]], true));
  out.push(circle(cx, cy, R, `url(#${id}-pl)`));
  // cloud decks seen from orbit: flattened soft blobs following the limb, like far hazy ridges
  const r = rng(o.seed + 17);
  const deckFill = soft(defs, `${id}-deck`, p.planetBand, 0.3);
  const decks = [];
  for (let row = 0; row < 3; row += 1) {
    const depth = h * (0.018 + row * row * 0.028 + row * 0.02);
    for (let i = 0; i < 9 - row * 2; i += 1) {
      const px = x + w * ((i + 0.2 + r() * 0.6) / (9 - row * 2));
      const py = cy - Math.sqrt(Math.max(0, R * R - (px - cx) ** 2)) + depth;
      const rx = w * (0.05 + 0.05 * r()) * (1 + row * 0.5);
      decks.push(ellipse(px, py, rx, rx * (0.1 + row * 0.05), deckFill, ` opacity="${n((0.5 - row * 0.12) * 100) / 100}"`));
    }
  }
  out.push(decks.join(''));
  // the far side of the globe turns away from the light and cools toward blue-grey
  const [a, b] = side > 0 ? [x + w * 0.35, x + w * 1.05] : [x + w * 0.65, x - w * 0.05];
  defs.push(lin(`${id}-nt`, [a, 0, b, 0], [[0, p.planetDark, 0], [1, p.planetDark, 0.72]], true));
  out.push(circle(cx, cy, R, `url(#${id}-nt)`));
  defs.push(lin(`${id}-cool`, [a, 0, b, 0], [[0, p.cool, 0], [0.5, p.cool, 0.12], [1, p.cool, 0.3]], true));
  out.push(circle(cx, cy, R, `url(#${id}-cool)`));
  const hx = o.lightX;
  const hy = cy - Math.sqrt(Math.max(0, R * R - (hx - cx) ** 2));
  defs.push(rad(`${id}-hot`, {}, [[0, p.limbHot, 0.9], [0.35, p.limb, 0.45], [1, p.limb, 0]]));
  out.push(ellipse(hx, hy, w * 0.36, h * 0.06, `url(#${id}-hot)`));
  // the light's path laid on the planet's ocean
  defs.push(rad(`${id}-path`, {}, [[0, p.moonHalo, 0.6], [0.5, p.moonHalo, 0.22], [1, p.moonHalo, 0]]));
  out.push(ellipse(hx, hy + h * 0.1, w * 0.028, h * 0.1, `url(#${id}-path)`));
  out.push(ellipse(hx, hy + h * 0.012, w * 0.05, h * 0.008, p.limbHot, ' opacity=".55"'));
  out.push(circle(cx, cy, R, 'none', ` stroke="${p.limbHot}" stroke-width="${n(Math.max(1, h * 0.003))}" opacity=".75"`));
  return out.join('');
}

function station(defs, p, id, x, y, s, halo = true) {
  // a far ring station: brass ring, warm windows, soft halo (all static)
  return `<g>${halo ? circle(x, y, s * 2.6, soft(defs, `${id}-st`, LAMP.glow, 0), ' opacity=".4"') : ''}`
    + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(s)}" ry="${n(s * 0.36)}" fill="none" stroke="${BRASS.lit}" stroke-width="${n(s * 0.16)}"/>`
    + `<path d="M${n(x)} ${n(y - s * 0.36)}V${n(y + s * 0.36)}" stroke="${BRASS.lit}" stroke-width="${n(s * 0.1)}"/>`
    + circle(x, y, s * 0.2, p.limbHot)
    + `<path d="${dots([[x - s * 0.62, y + s * 0.12, s * 0.06], [x + s * 0.64, y - s * 0.1, s * 0.06], [x + s * 0.3, y + s * 0.3, s * 0.05]])}" fill="${LAMP.core}"/></g>`;
}

/**
 * The shared painted sky. o: { id, x, y, w, h, seed, moon:[fx,fy], limb, limbX, stars,
 * detail (0..1), station, layout: 'window'|'open', time }.
 * Banks are mirrored when the light sits on the right, so the light always has open sky.
 */
export function nocturne(defs, p, o) {
  const { id, x, y, w, h } = o;
  const r = rng(o.seed || 1);
  const detail = o.detail ?? 1;
  const big = Math.max(w, h);
  const [fx, fy] = o.light || (p.light === 'scene' ? o.moon : (() => {
    const [lx, ly] = p.light;
    return [lx, ly === 'limb' ? o.limb - 0.02 : Math.min(ly, o.limb - 0.1)];
  })());
  const side = fx > 0.5 ? -1 : 1;
  const X = (c) => x + w * (0.5 + side * (c - 0.5));
  const mx = x + fx * w;
  const my = y + fy * h;
  const limbY = y + o.limb * h;
  const day = p !== PALETTES.moon;
  const out = [];
  defs.push(lin(`${id}-sky`, [0, y, 0, limbY], [[0, p.skyTop], [0.5, p.skyMid], [1, p.skyLow]], true));
  out.push(rect(x, y, w, h, `url(#${id}-sky)`));
  defs.push(rad(`${id}-glow`, { cx: mx, cy: my, r: big * (day ? 0.9 : 0.75), user: true }, [[0, p.glowHot, 0.8], [0.1, p.glow, 0.5], [0.42, p.glow, 0.14], [1, p.glow, 0]]));
  out.push(rect(x, y, w, h, `url(#${id}-glow)`));
  const bandTop = limbY - h * 0.3;
  const k = (limbY - bandTop) / (y + h - bandTop);
  defs.push(lin(`${id}-band`, [0, bandTop, 0, y + h], [[0, p.glow, 0], [k * 0.55, p.glow, 0.3], [k * 0.9, p.limb, 0.7], [k, p.limbHot, 0.85], [1, p.limb, 0.7]], true));
  out.push(rect(x, bandTop, w, y + h - bandTop, `url(#${id}-band)`));
  // stars: sparse and warm, fewest by day, none close to the light
  const faint = [];
  const bright = [];
  const count = Math.round((o.stars ?? 50) * detail * p.stars);
  for (let i = 0; i < count * 2 && faint.length + bright.length < count; i += 1) {
    const sx = x + r() * w;
    const sy = y + r() * (limbY - y) * 0.62;
    if (Math.hypot(sx - mx, sy - my) < big * 0.14) continue;
    const size = (0.5 + r() * r() * 1.3) * Math.max(0.7, big / 1000);
    (size > 1.1 ? bright : faint).push([sx, sy, size]);
  }
  if (faint.length) out.push(`<path d="${dots(faint)}" fill="${p.star}" opacity=".45"/>`);
  if (bright.length) out.push(`<path d="${dots(bright)}" fill="${p.star}" opacity=".9"/>`);
  const light = [mx, my];
  const reach = big * 1.05;
  // far range on the limb, cool and pale like distant mountains, following the planet's curve
  const R = big * 1.8;
  const pcx = x + (side > 0 ? (o.limbX ?? 0.6) : 1 - (o.limbX ?? 0.6)) * w;
  const pcy = limbY + R;
  const onLimb = (px) => pcy - Math.sqrt(Math.max(0, R * R - (px - pcx) ** 2)) + h * 0.014;
  out.push(ridge(defs, p, { id: `${id}-far`, x, w, h, base: onLimb, seed: (o.seed || 1) + 3, light, opacity: 0.92 }));
  // the sun or moon: a bright disc in a wide soft halo (dusk has a second, smaller sun)
  defs.push(rad(`${id}-halo`, {}, [[0, p.moonHalo, 0.85], [0.18, p.moonHalo, 0.4], [0.5, p.moonHalo, 0.1], [1, p.moonHalo, 0]]));
  out.push(circle(mx, my, big * (day ? 0.2 : 0.14) * (p.halo || 1), `url(#${id}-halo)`));
  out.push(circle(mx, my, big * p.disc, p.moon));
  if (p.twin) {
    const tx = mx + side * -big * 0.075;
    const ty = my - h * 0.07;
    out.push(circle(tx, ty, big * 0.07, `url(#${id}-halo)`, ' opacity=".8"'));
    out.push(circle(tx, ty, big * p.disc * 0.6, p.moon));
  }
  const seed0 = o.seed || 1;
  const maxR = w * 0.12;
  const lift = p.lift ?? 1;
  if (o.layout !== 'open' && detail >= 0.5) {
    out.push(bank(defs, p, { id: `${id}-top`, cx: X(0.74), cy: y - h * 0.03, w: w * 0.8, h: h * 0.24, seed: seed0 + 5, count: Math.round(14 * detail), clumps: 2, light, reach, flip: true, tiers: true, squash: 1.3, maxR, lift }));
  }
  // the bank by the light goes behind the big banks, so its shaded side never peeks out
  // from behind them as a bright crescent
  out.push(bank(defs, p, { id: `${id}-moon`, cx: mx + side * w * 0.24, cy: my + h * (fy > 0.45 ? -0.12 : 0.2), w: w * 0.42, h: h * 0.2, seed: seed0 + 11, count: Math.round(12 * detail) || 4, clumps: 2, light, reach, rim: 0.95, squash: 1.35, tiers: true, maxR: maxR * 0.8, lift: 1.25 * lift }));
  if (o.layout === 'open') {
    out.push(bank(defs, p, { id: `${id}-mid`, cx: X(0.74), cy: y + h * 0.5, w: w * 0.6, h: h * 0.24, seed: seed0 + 7, count: Math.round(16 * detail) || 5, clumps: 2, light, reach, tiers: true, squash: 1.35, maxR, lift }));
  } else {
    out.push(bank(defs, p, { id: `${id}-tow`, cx: X(0.82), cy: limbY - h * 0.06, w: w * 0.4, h: h * 0.38, seed: seed0 + 7, count: Math.round(16 * detail) || 5, light, reach, tiers: true, maxR, lift }));
  }
  if (detail >= 0.5 && o.layout === 'open') {
    // a low bank near the limb, moved aside when the sun sits low so it never hides the sun
    out.push(bank(defs, p, { id: `${id}-low`, cx: X(fy > o.limb - 0.3 ? 0.88 : 0.1), cy: limbY - h * 0.03, w: w * 0.3, h: h * 0.17, seed: seed0 + 13, count: Math.round(8 * detail), clumps: 2, light, reach, squash: 1.2, maxR, lift }));
  }
  // the one built thing: a ring station riding the limb, mirrored faintly on the ocean below
  const st = o.station ? { x: X(0.72), s: big * 0.06 * (o.stationScale ?? 1) } : null;
  if (st) st.y = onLimb(st.x) - h * 0.014 - st.s * 0.42;
  if (st) out.push(station(defs, p, id, st.x, st.y, st.s));
  out.push(planet(defs, p, { id: `${id}-p`, x, y, w, h, limb: o.limb, limbX: o.limbX, seed: o.seed || 1, lightX: mx, side }));
  if (st) {
    const mirror = 2 * (onLimb(st.x) - h * 0.014);
    out.push(`<g opacity=".25" transform="translate(0 ${n(mirror)}) scale(1 -1)">${station(defs, p, `${id}-rf`, st.x, st.y, st.s, false)}</g>`);
  }
  return out.join('');
}

/**
 * A window seen from inside the ship: a dark umber hull edge rising in the lower corner on the
 * light's side (its lip catching the limb light) and a small brass lantern hanging in the far
 * top corner. The foreground frame of an open-sky scene, the way Thoma frames with a trunk.
 */
function windowFrame(defs, p, id, W, H, lightLeft, lamp = true) {
  const m = Math.min(W, H);
  const f = (px) => (lightLeft ? px : W - px);
  const edge = `M${n(f(-4))} ${n(H * 0.7)}Q${n(f(W * 0.12))} ${n(H * 0.72)} ${n(f(W * 0.2))} ${n(H * 0.84)}Q${n(f(W * 0.25))} ${n(H * 0.92)} ${n(f(W * 0.34))} ${n(H + 4)}L${n(f(-4))} ${n(H + 4)}Z`;
  const lip = `M${n(f(-4))} ${n(H * 0.7)}Q${n(f(W * 0.12))} ${n(H * 0.72)} ${n(f(W * 0.2))} ${n(H * 0.84)}Q${n(f(W * 0.25))} ${n(H * 0.92)} ${n(f(W * 0.34))} ${n(H + 4)}`;
  defs.push(lin(`${id}-hull`, [f(0), H * 0.7, f(W * 0.3), H], [[0, WOOD.dark], [0.6, WOOD.deep], [1, WOOD.deep]], true));
  const rail = `M${n(f(-4))} ${n(H * 0.79)}Q${n(f(W * 0.1))} ${n(H * 0.8)} ${n(f(W * 0.16))} ${n(H * 0.9)}Q${n(f(W * 0.19))} ${n(H * 0.96)} ${n(f(W * 0.22))} ${n(H + 4)}`;
  const studs = [0.2, 0.45, 0.7].map((t) => [f(W * (0.02 + t * 0.16)), H * (0.745 + t * t * 0.12)]);
  const lampX = f(W - m * 0.09);
  return `<path d="${edge}" fill="url(#${id}-hull)"/>`
    + `<path d="${lip}" fill="none" stroke="${p.limb}" stroke-width="${n(m * 0.008)}" opacity=".5"/>`
    + `<path d="${rail}" fill="none" stroke="${BRASS.base}" stroke-width="${n(m * 0.01)}" opacity=".8"/>`
    + rivets(studs, m * 0.007)
    + (lamp ? lantern(defs, `${id}-fl`, lampX, H * 0.17, m * 0.075) : '');
}

/* ------------------------------------------------------------- full scenes */

/** Full-bleed sky: the view out of any window, the dock backdrop, merit and log skies. */
export function paintWindow({ time = 'golden', width = 1000, height = 700, seed = 7, id = 'tkw', moon = [0.24, 0.22], limb = 0.74, limbX = 0.6, station: far = true, stationScale = 1, stars = 60, layout = 'window', detail = 1, light = null, frame = false } = {}) {
  const p = palette(time);
  const defs = [];
  const body = nocturne(defs, p, { id, x: 0, y: 0, w: width, h: height, seed, moon, limb, limbX, station: far, stationScale, stars, layout, detail, light });
  const [lx] = light || lightFor(time, moon, limb);
  // frame: true is a hull edge and a hanging lantern; 'edge' is the hull edge alone
  const edge = frame ? windowFrame(defs, p, `${id}-fr`, width, height, lx <= 0.5, frame !== 'edge') : '';
  return svg(width, height, defs, body + edge + varnish(defs, p, id, 0, 0, width, height));
}

/* ---------------------------------------------------------------- interior */

/** Walnut plank wall warmed by a lamp at (lx, ly); red-brown warmth pools in the low corners. */
function woodWall(defs, id, W, H, lx, ly, vertical = true) {
  const out = [];
  defs.push(lin(`${id}-wall`, [0, 0, W, H * 0.4], [[0, WOOD.mid], [0.45, WOOD.dark], [1, WOOD.deep]], true));
  out.push(rect(0, 0, W, H, `url(#${id}-wall)`));
  const step = Math.max(60, Math.min(W, H) / 5.5);
  const seams = [];
  const lights = [];
  if (vertical) {
    for (let x = step * 0.6; x < W; x += step) { seams.push(`M${n(x)} 0V${n(H)}`); lights.push(`M${n(x + 2)} 0V${n(H)}`); }
  } else {
    for (let y = step * 0.5; y < H; y += step * 0.7) { seams.push(`M0 ${n(y)}H${n(W)}`); lights.push(`M0 ${n(y + 2)}H${n(W)}`); }
  }
  out.push(`<path d="${seams.join('')}" stroke="${WOOD.deep}" stroke-width="2.4" opacity=".75"/>`);
  out.push(`<path d="${lights.join('')}" stroke="${WOOD.lit}" stroke-width="1.2" opacity=".22"/>`);
  defs.push(rad(`${id}-pool`, { cx: lx, cy: ly, r: Math.max(W, H) * 0.62, user: true }, [[0, LAMP.glow, 0.34], [0.2, LAMP.warm, 0.14], [0.5, LAMP.warm, 0.03], [1, LAMP.warm, 0]]));
  out.push(rect(0, 0, W, H, `url(#${id}-pool)`));
  defs.push(rad(`${id}-ember`, { cx: 0.5, cy: 1.05, r: 0.62 }, [[0, WOOD.red, 0.3], [0.6, WOOD.red, 0.08], [1, WOOD.red, 0]]));
  out.push(rect(0, H * 0.55, W, H * 0.45, `url(#${id}-ember)`));
  return out.join('');
}

/** A hanging brass lantern with its glow. s = lantern height. */
function lantern(defs, id, x, y, s, chain = true) {
  const out = [];
  defs.push(rad(`${id}-lglow`, {}, [[0, LAMP.core, 0.75], [0.12, LAMP.glow, 0.5], [0.4, LAMP.warm, 0.14], [1, LAMP.warm, 0]]));
  out.push(circle(x, y, s * 4.2, `url(#${id}-lglow)`));
  if (chain) out.push(`<path d="M${n(x)} 0V${n(y - s * 0.62)}" stroke="${BRASS.shade}" stroke-width="${n(s * 0.06)}" stroke-dasharray="${n(s * 0.12)} ${n(s * 0.07)}"/>`);
  const k = s / 2;
  defs.push(rad(`${id}-lglass`, { fy: 0.6, fx: 0.5 }, [[0, LAMP.core], [0.55, LAMP.glow], [1, LAMP.warm]]));
  out.push(`<path d="M${n(x - k * 0.55)} ${n(y - k * 1.05)}L${n(x + k * 0.55)} ${n(y - k * 1.05)}L${n(x + k * 0.8)} ${n(y - k * 0.72)}L${n(x - k * 0.8)} ${n(y - k * 0.72)}Z" fill="${BRASS.base}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.08)}" stroke-linejoin="round"/>`);
  out.push(rect(x - k * 0.62, y - k * 0.74, k * 1.24, k * 1.3, `url(#${id}-lglass)`, ` rx="${n(k * 0.16)}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.08)}"`));
  out.push(`<path d="M${n(x - k * 0.2)} ${n(y - k * 0.72)}V${n(y + k * 0.54)}M${n(x + k * 0.2)} ${n(y - k * 0.72)}V${n(y + k * 0.54)}" stroke="${BRASS.base}" stroke-width="${n(k * 0.07)}" opacity=".7"/>`);
  out.push(rect(x - k * 0.75, y + k * 0.52, k * 1.5, k * 0.24, BRASS.lit, ` rx="${n(k * 0.08)}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.08)}"`));
  out.push(circle(x - k * 0.24, y - k * 0.3, k * 0.1, '#fff', ' opacity=".8"'));
  return out.join('');
}

function rivets(points, r, fill = BRASS.lit) {
  return `<path d="${dots(points.map(([x, y]) => [x, y, r]))}" fill="${fill}" stroke="${WOOD.deep}" stroke-width="${n(r * 0.35)}"/>`;
}

const PIN_BARS = { cadet: 1, ensign: 2, lieutenant: 3, commander: 4, captain: 0 };

function starPath(x, y, r, points = 5, inner = 0.45) {
  const pts = [];
  for (let i = 0; i < points * 2; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    pts.push(`${n(x + Math.cos(a) * rr)} ${n(y + Math.sin(a) * rr)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Brass medallion pin: rank bars centred (a captain's pin carries a star), lit from upper left. */
function medallion(defs, id, cx, cy, r, rank) {
  if (!defs.some((d) => d.includes(`id="${id}-med"`))) {
    defs.push(rad(`${id}-med`, { fx: 0.34, fy: 0.3 }, [[0, '#f6dea0'], [0.45, BRASS.lit], [1, BRASS.base]]));
  }
  const bars = PIN_BARS[rank] ?? 1;
  const gap = r * 0.26;
  const y0 = cy - ((bars - 1) * gap) / 2;
  const marks = Array.from({ length: bars }, (_, i) => `M${n(cx - r * 0.44)} ${n(y0 + i * gap)}H${n(cx + r * 0.44)}`).join('');
  const face = rank === 'captain'
    ? `<path d="${starPath(cx, cy + r * 0.04, r * 0.56)}" fill="${LAMP.core}" stroke="${INK}" stroke-width="${n(r * 0.1)}" stroke-linejoin="round"/>`
    : `<path d="${marks}" stroke="${INK}" stroke-width="${n(r * 0.14)}" stroke-linecap="round"/>`;
  return circle(cx, cy, r, `url(#${id}-med)`, ` stroke="${INK}" stroke-width="${n(r * 0.13)}"`)
    + `<path d="M${n(cx - r * 0.62)} ${n(cy - r * 0.22)}A${n(r * 0.66)} ${n(r * 0.66)} 0 0 1 ${n(cx - r * 0.1)} ${n(cy - r * 0.64)}" fill="none" stroke="#fff6dc" stroke-width="${n(r * 0.12)}" stroke-linecap="round" opacity=".8"/>`
    + face;
}

/* ------------------------------------------------------------------- toys */

/**
 * Hair shapes on a head centred at (32, 34) with radius 16. `back` sits behind the head (a
 * ponytail, hair down to the shoulders); `front` sits over it (the cap and fringe, always
 * above the eyes). Only the shape varies by person; the colour is their own from the cast.
 */
const HAIR = {
  // Audrey: hair pulled back, a ponytail swinging out behind her head, and a clay hair tie
  ponytail: {
    back: (c) => `<path d="M41 17 Q50 7 58 13 Q64 20 61 33 Q59 43 53 49 Q50 51 49 48 Q54 40 54 31 Q54 23 46 22 Z" fill="${c}"/>`,
    front: (c) => `<path d="M15.5 32 Q14 12 32 11 Q46 11 49.5 26 Q44 19 36 20 Q28 20.5 23 25 Q19 27 15.5 32 Z" fill="${c}"/>`
      + `<ellipse cx="46.5" cy="16.5" rx="3.4" ry="4.6" transform="rotate(38 46.5 16.5)" fill="${CHROME.clay}"/>`
      + '<path d="M21 19 Q26 14 33 13.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>',
  },
  // Mommy: long hair falling past her shoulders and curling out at the ends, with a high side
  // part and the fringe swept across her forehead (so she never reads as Mia in another colour)
  wavy: {
    back: (c) => `<path d="M12 36 Q9.5 9.5 32 9.5 Q54.5 9.5 52 36 Q52 50 56 60 Q58 67 52.5 69 Q51 64.5 47 66 Q44 62 43 56 L42 47 H22 L21 56 Q20 62 17 66 Q13 64.5 11.5 69 Q6 67 8 60 Q12 50 12 36 Z" fill="${c}"/>`,
    front: (c) => `<path d="M16 36 Q13 11 31 10.5 Q50 11 49 36 Q48 27 43 23.5 Q35 19.5 26.5 15.5 Q21 22 16 36 Z" fill="${c}"/>`
      + '<path d="M29 14 Q38 16.5 44.5 22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>',
  },
  // Mia: shoulder-length hair framing the face, parted a little off centre
  long: {
    back: (c) => `<path d="M13 36 Q11 11 32 10.5 Q53 11 51 36 L52 53 Q48 57.5 43.5 54.5 L41 44 H23 L20.5 54.5 Q16 57.5 12 53 Z" fill="${c}"/>`,
    front: (c) => `<path d="M15.5 34 Q14 12.5 32 12 Q50 12.5 48.5 34 Q46 24 39 20.5 Q35 24.5 27 23 Q19.5 25 15.5 34 Z" fill="${c}"/>`
      + '<path d="M20 20 Q25 15 31 14.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>',
  },
  // Daddy: short hair, neatly combed with a side parting
  crop: {
    front: (c) => `<path d="M16.5 30 Q15 12.5 32 11.5 Q49 12.5 47.5 30 Q46 23 42 20.5 Q35 21.5 29 18.5 Q25 21.5 20.5 22 Q18 25 16.5 30 Z" fill="${c}"/>`
      + '<path d="M22 17 Q26 14 30 14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>',
  },
  // Luke: a side-swept fringe over a short cap, with a small flick on top
  swept: {
    front: (c) => `<path d="M16 30 Q15 13 31 11.5 Q45 11.5 48.5 27 Q45 22.5 39 22 Q33 20 28 24.5 Q25 21.5 21 24 Q18 26 16 30 Z" fill="${c}"/>`
      + `<path d="M29 12.5 Q33 6.5 40 8 Q36 9.5 35 13 Z" fill="${c}"/>`,
  },
};

/** Relative luminance of a #rrggbb colour (WCAG). */
export function luminance(color) {
  const [R, G, B] = hex(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The inks of a face on this skin. Dark skin gets cream eye-whites around dark pupils and a
 * light smile, so every face keeps readable eyes and a smile (3:1 or better against the skin).
 */
export function faceInk(skin) {
  if (luminance(skin) < 0.12) return { white: '#f6ecd8', pupil: '#1a1210', smile: '#f0d2b4', blush: 0.7 };
  return { white: null, pupil: TOY.eye, smile: TOY.eye, blush: 0.45 };
}

function face(look, cx, cy) {
  const ink = faceInk(look.skin);
  const whites = ink.white ? `<circle cx="${cx - 6}" cy="${cy}" r="3.4" fill="${ink.white}"/><circle cx="${cx + 6}" cy="${cy}" r="3.4" fill="${ink.white}"/>` : '';
  const r = ink.white ? 2 : 2.2;
  return whites + `<circle cx="${cx - 6}" cy="${cy}" r="${r}" fill="${ink.pupil}"/><circle cx="${cx + 6}" cy="${cy}" r="${r}" fill="${ink.pupil}"/>`
    + `<circle cx="${cx - 5.3}" cy="${cy - 0.8}" r=".75" fill="#fff6e4"/><circle cx="${cx + 6.7}" cy="${cy - 0.8}" r=".75" fill="#fff6e4"/>`
    + `<path d="M${cx - 5} ${cy + 8} Q${cx} ${cy + 12} ${cx + 5} ${cy + 8}" fill="none" stroke="${ink.smile}" stroke-width="2.2" stroke-linecap="round"/>`
    + `<circle cx="${cx - 9}" cy="${cy + 5}" r="2.4" fill="${CHROME.clay}" opacity="${ink.blush}"/><circle cx="${cx + 9}" cy="${cy + 5}" r="2.4" fill="${CHROME.clay}" opacity="${ink.blush}"/>`;
}

/**
 * A person's head: hair behind, the face, hair in front. Drawn round (32, 34) at radius 16
 * and set on a head centred at (cx, cy), `k` times that size.
 */
function head(look, cx, cy, k = 1) {
  const hair = HAIR[look.hairStyle] || HAIR.crop;
  const layer = (draw) => (draw ? `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round">${draw(look.hair)}</g>` : '');
  const scale = k === 1 ? '' : ` scale(${k})`;
  // a grown-up's face is a little longer, the chin lower under the same eyes and smile
  const skull = look.grownUp
    ? `<ellipse cx="32" cy="35.5" rx="15.5" ry="17.5" fill="${look.skin}" stroke="${INK}" stroke-width="3"/>`
    : `<circle cx="32" cy="34" r="16" fill="${look.skin}" stroke="${INK}" stroke-width="3"/>`;
  return `<g transform="translate(${n(cx - 32 * k)} ${n(cy - 34 * k)})${scale}">`
    + layer(hair.back)
    + skull
    + layer(hair.front)
    + face(look, 32, 34)
    + '</g>';
}

const bustCache = new Map();

/**
 * Crew bust in the toy style: walnut outline, flat colours, a lamplit rim on the light side,
 * and a cream halo so faces read on any painted background.
 * Built once per person. Views that show the same face again reuse this string.
 */
export function bust(id, { halo = true } = {}) {
  const key = `${id}:${halo ? 1 : 0}`;
  const cached = bustCache.get(key);
  if (cached) return cached;
  const look = TOY[id] || TOY[AUDREY.id];
  const svg = `<svg viewBox="0 0 80 80" aria-hidden="true">`
    + (halo ? `<defs><radialGradient id="tkh-${id}"><stop offset="0" stop-color="${LAMP.core}" stop-opacity=".9"/><stop offset=".6" stop-color="${LAMP.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${LAMP.glow}" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="42" r="38" fill="url(#tkh-${id})"/>` : '')
    + (look.grownUp ? grownBody(look) : `<path d="M11 78 L20 46 H56 L64 78 Z" fill="${TOY.rim}"/>`
      + `<circle cx="38" cy="34" r="17" fill="${TOY.rim}"/>`
      + `<path d="M14 78 L22 46 H58 L66 78 Z" fill="${look.suit}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + head(look, 40, 34))
    + `</svg>`;
  bustCache.set(key, svg);
  return svg;
}

/**
 * A grown-up's bust (80 viewBox): standing taller than the children, the head higher over a
 * neck and an open collar, on broad rounded shoulders that fill the frame.
 */
function grownBody(look) {
  const shoulders = (dx) => `M${4 + dx} 80 Q${4 + dx} 55 ${20 + dx} 51.5 L${34.5 + dx} 48.5 L${40 + dx} 57 L${45.5 + dx} 48.5 L${60 + dx} 51.5 Q${76 + dx} 55 ${76 + dx} 80 Z`;
  return `<path d="${shoulders(-3)}" fill="${TOY.rim}"/>`
    + `<ellipse cx="37.5" cy="27.5" rx="16.5" ry="18.5" fill="${TOY.rim}"/>`
    + `<path d="M34.5 38 V49 L40 57.5 L45.5 49 V38 Z" fill="${look.skin}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="${shoulders(0)}" fill="${look.suit}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + head(look, 40, 26);
}

/**
 * A small person for a UI icon (64 viewBox): shoulders in their suit and their own head,
 * the head centred at (cx, cy) with radius 16k.
 */
export function personIcon(id, cx, cy, k = 0.5) {
  const look = TOY[id] || TOY[AUDREY.id];
  const r = 16 * k;
  if (look.grownUp) {
    // a grown-up: a neck, then broad square-ish shoulders rather than a child's round dome
    const top = cy + r * 1.55;
    const foot = Math.min(62, cy + r * 3.4);
    const w = r * 1.85;
    const neck = r * 0.36;
    return `<path d="M${n(cx - neck)} ${n(cy + r)}V${n(top + 2)}H${n(cx + neck)}V${n(cy + r)}Z" fill="${look.skin}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="M${n(cx - w)} ${n(foot)}V${n(top + r * 0.8)}Q${n(cx - w)} ${n(top)} ${n(cx - w * 0.45)} ${n(top)}H${n(cx + w * 0.45)}Q${n(cx + w)} ${n(top)} ${n(cx + w)} ${n(top + r * 0.8)}V${n(foot)}Z" fill="${look.suit}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + head(look, cx, cy, k);
  }
  const top = cy + r * 0.7;
  const foot = Math.min(62, cy + r * 3);
  const w = r * 1.5;
  return `<path d="M${n(cx - w)} ${n(foot)}Q${n(cx - w)} ${n(top)} ${n(cx)} ${n(top)}Q${n(cx + w)} ${n(top)} ${n(cx + w)} ${n(foot)}Z" fill="${look.suit}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + head(look, cx, cy, k);
}

/**
 * Full-figure crewmate for painted scenes. Returns a <g> in scene units. In a spacesuit the
 * hair shows, a little smaller, inside the glass.
 */
function figure(id, x, footY, height, { suit = false } = {}) {
  const look = TOY[id] || TOY[AUDREY.id];
  const s = height / 120;
  const body = suit
    ? `<rect x="20" y="46" width="44" height="50" rx="16" fill="#f3ecdd" stroke="${INK}" stroke-width="3"/><rect x="30" y="58" width="24" height="14" rx="4" fill="${look.suit}" stroke="${INK}" stroke-width="2.4"/>`
    : `<path d="M20 96 L29 50 H61 L70 96 Z" fill="${look.suit}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="54" cy="62" r="4" fill="${BRASS.lit}" stroke="${INK}" stroke-width="1.6"/>`;
  const legs = `<path d="M30 94 H41 V118 H27 Z M49 94 H60 V118 H46 Z" fill="${suit ? '#e6dcc6' : WOOD.dark}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const top = suit
    ? `<circle cx="45" cy="30" r="24" fill="#f7f1e2" fill-opacity=".35" stroke="${INK}" stroke-width="3"/>${head(look, 45, 32, 0.8)}<path d="M30 20 Q36 12 46 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
    : head(look, 45, 34);
  const rim = suit
    ? `<circle cx="42.5" cy="30" r="24" fill="${TOY.rim}"/><rect x="17.5" y="46" width="44" height="50" rx="16" fill="${TOY.rim}"/>`
    : `<circle cx="42.5" cy="34" r="16" fill="${TOY.rim}"/><path d="M17.5 96 L26.5 50 H58.5 L67.5 96 Z" fill="${TOY.rim}"/>`;
  return `<g transform="translate(${n(x - 45 * s)} ${n(footY - 118 * s)}) scale(${n(s * 1000) / 1000})">${rim}${legs}${body}${top}</g>`;
}

/** A fern in a pot; the foreground's warm framing plant (olive, with red-brown old fronds). */
function fern(x, y, s, seed) {
  const r = rng(seed);
  const fronds = [];
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI * (0.18 + 0.64 * (i / 8)) + (r() - 0.5) * 0.18;
    const len = s * (0.62 + 0.4 * r());
    const tx = x + Math.cos(a) * len;
    const ty = y + Math.sin(a) * len * 0.9;
    const cx = x + Math.cos(a - 0.35 * Math.sign(Math.cos(a) || 1)) * len * 0.55;
    const cy = y + Math.sin(a) * len * 0.75 - s * 0.12;
    const wdt = s * 0.05;
    const lit = Math.cos(a) < -0.1;
    const old = i % 4 === 3;
    fronds.push(`<path d="M${n(x - wdt)} ${n(y)}Q${n(cx - wdt)} ${n(cy)} ${n(tx)} ${n(ty)}Q${n(cx + wdt)} ${n(cy + wdt * 2)} ${n(x + wdt)} ${n(y)}Z" fill="${old ? WOOD.red : lit ? '#6e5a2a' : '#3a3520'}"/>`);
    if (lit) fronds.push(`<path d="M${n(cx)} ${n(cy)}Q${n((cx + tx) / 2)} ${n((cy + ty) / 2 - wdt)} ${n(tx)} ${n(ty)}" fill="none" stroke="#a88e50" stroke-width="${n(wdt * 0.5)}" stroke-linecap="round" opacity=".8"/>`);
  }
  return fronds.join('');
}

/* ------------------------------------------------------------------ bridge */

/** Key points of the bridge in stage px (for the door button, beams and drift). */
export function bridgeLayout(W, H) {
  const land = W > H * 1.1;
  const x0 = W * 0.06;
  const wt = H * 0.05;
  const ww = W * 0.88;
  const wh = H * (land ? 0.6 : 0.56) - wt;
  const dx0 = W * 0.31;
  const dx1 = W * 0.73;
  const dFront = H * 0.7;
  const dBot = H * 0.87;
  const fy = H * 0.885;
  const oy0 = H * 0.585;
  return {
    window: { x: x0, y: wt, w: ww, h: wh },
    light: { x: x0 + ww * 0.22, y: wt + wh * 0.3 },
    pins: { x: (dx0 + dx1) / 2, y: dFront + (dBot - dFront) * 0.5, w: (dx1 - dx0) * 0.84 },
    door: { x: W * 0.785, y: oy0, w: W * 0.15, h: fy - oy0 },
    audrey: { x: W * 0.225, y: H * 0.74 },
  };
}

/**
 * The Horizon's bridge: an arched stern window onto the sky at this voyage's hour, a hanging
 * brass lantern as the one warm light inside, a varnished desk mirroring the limb, the pin
 * tray, Audrey in lamplight, the captain's-deck door (shut oak, or open with lamplight), and a
 * fern framing the corner.
 */
export function paintBridge({ time = 'golden', width: W = 1000, height: H = 700, pins = [], doorOpen = false, seed = 5, id = 'tkbr', layer = 'all', detail = 1 } = {}) {
  const p = palette(time);
  const defs = [];
  const out = [];
  const tdefs = [];
  const toys = [];
  const m = Math.min(W, H);
  const land = W > H * 1.1;
  const lampX = W * 0.075;
  const lampY = H * (land ? 0.3 : 0.26);
  out.push(woodWall(defs, id, W, H, lampX, lampY));
  const x0 = W * 0.06;
  const x1 = W * 0.94;
  const wt = H * 0.05;
  const wb = H * (land ? 0.6 : 0.56);
  const ww = x1 - x0;
  const wh = wb - wt;
  const arch = Math.min(ww * 0.12, wh * 0.24);
  const win = `M${n(x0)} ${n(wb)}V${n(wt + arch)}A${n(ww / 2)} ${n(arch)} 0 0 1 ${n(x1)} ${n(wt + arch)}V${n(wb)}Z`;
  defs.push(`<clipPath id="${id}-win"><path d="${win}"/></clipPath>`);
  const moon = [0.22, 0.3];
  const [lightFx] = p.light === 'scene' ? moon : p.light;
  out.push(`<g clip-path="url(#${id}-win)">${nocturne(defs, p, { id: `${id}-s`, x: x0, y: wt, w: ww, h: wh, seed, moon, limb: 0.8, limbX: 0.58, station: true, stars: 46, detail })}`
    + `<path d="${win}" fill="none" stroke="${WOOD.deep}" stroke-width="${n(m * 0.05)}" opacity=".45"/>`
    + [1, 2].map((k) => {
      const mxk = x0 + (ww * k) / 3;
      const mw = m * 0.01;
      return rect(mxk - mw / 2, wt, mw, wh, WOOD.dark) + rect(mxk - mw / 2, wt, mw * 0.28, wh, BRASS.lit, ' opacity=".45"');
    }).join('')
    + '</g>');
  out.push(`<path d="${win}" fill="none" stroke="${WOOD.warm}" stroke-width="${n(m * 0.036)}"/>`);
  out.push(`<path d="${win}" fill="none" stroke="${WOOD.deep}" stroke-width="${n(m * 0.036)}" opacity=".25" transform="translate(${n(m * 0.004)} ${n(m * 0.004)})"/>`);
  out.push(`<path d="${win}" fill="none" stroke="${BRASS.base}" stroke-width="${n(m * 0.007)}"/>`);
  const rv = [];
  for (let i = 0; i <= 8; i += 1) {
    const a = Math.PI + (Math.PI * i) / 8;
    rv.push([W / 2 + Math.cos(a) * (ww / 2), wt + arch + Math.sin(a) * arch]);
  }
  for (let i = 1; i <= 3; i += 1) { rv.push([x0, wt + arch + ((wb - wt - arch) * i) / 4]); rv.push([x1, wt + arch + ((wb - wt - arch) * i) / 4]); }
  out.push(rivets(rv, m * 0.007));
  defs.push(lin(`${id}-sill`, [0, 0, 0, 1], [[0, WOOD.lit], [0.3, WOOD.warm], [1, WOOD.dark]]));
  out.push(rect(x0 - m * 0.03, wb - m * 0.006, ww + m * 0.06, m * 0.034, `url(#${id}-sill)`, ` rx="${n(m * 0.006)}"`));
  out.push(rect(x0 - m * 0.03, wb - m * 0.006, ww + m * 0.06, m * 0.004, BRASS.hi, ' opacity=".55"'));
  const fy = H * 0.885;
  defs.push(lin(`${id}-floor`, [0, 0, 0, 1], [[0, WOOD.mid], [1, WOOD.deep]]));
  out.push(rect(0, fy, W, H - fy, `url(#${id}-floor)`));
  const boards = [];
  for (let k = -2; k <= 10; k += 1) { const bx = (W * k) / 8; boards.push(`M${n(W / 2 + (bx - W / 2) * 0.62)} ${n(fy)}L${n(bx)} ${n(H)}`); }
  out.push(`<path d="${boards.join('')}" stroke="${WOOD.deep}" stroke-width="2" opacity=".6"/>`);
  out.push(rect(0, fy - m * 0.014, W, m * 0.016, WOOD.warm) + rect(0, fy - m * 0.014, W, m * 0.003, BRASS.lit, ' opacity=".5"'));
  // the window's light laid on the floor, falling away from the light's side
  const lx0 = lightFx > 0.5 ? x0 + ww * 0.54 : x0 + ww * 0.12;
  out.push(`<path d="M${n(lx0)} ${n(fy)}L${n(lx0 + ww * 0.34)} ${n(fy)}L${n(lx0 + ww * (lightFx > 0.5 ? 0.3 : 0.48))} ${n(H)}L${n(lx0 - ww * (lightFx > 0.5 ? 0.14 : 0.1))} ${n(H)}Z" fill="${p.glow}" opacity=".13"/>`);
  const dx0 = W * 0.31;
  const dx1 = W * 0.73;
  const dTop = H * 0.655;
  const dFront = H * 0.7;
  const dBot = H * 0.87;
  defs.push(lin(`${id}-dtop`, [0, 0, 0, 1], [[0, WOOD.dark], [1, WOOD.warm]]));
  out.push(`<path d="M${n(dx0 + m * 0.02)} ${n(dTop)}H${n(dx1 - m * 0.02)}L${n(dx1)} ${n(dFront)}H${n(dx0)}Z" fill="url(#${id}-dtop)"/>`);
  defs.push(rad(`${id}-refl`, {}, [[0, p.limb, 0.55], [0.5, p.glow, 0.22], [1, p.glow, 0]]));
  out.push(ellipse((dx0 + dx1) / 2, dTop + (dFront - dTop) * 0.45, (dx1 - dx0) * 0.46, (dFront - dTop) * 0.46, `url(#${id}-refl)`));
  out.push([1, 2].map((k) => {
    const rx = x0 + (ww * k) / 3;
    return rx > dx0 && rx < dx1 ? rect(rx - m * 0.006, dTop + 2, m * 0.012, dFront - dTop - 4, WOOD.deep, ' opacity=".35"') : '';
  }).join(''));
  defs.push(lin(`${id}-dfront`, [0, 0, 1, 0], [[0, WOOD.warm], [0.5, WOOD.mid], [1, WOOD.dark]]));
  out.push(rect(dx0, dFront, dx1 - dx0, dBot - dFront, `url(#${id}-dfront)`, ` stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"`));
  out.push(rect(dx0, dFront, dx1 - dx0, m * 0.007, BRASS.lit));
  // pin tray: five places, the earned ones hold brass medallions
  const tx0 = dx0 + (dx1 - dx0) * 0.06;
  const tw = (dx1 - dx0) * 0.88;
  const ty0 = dFront + (dBot - dFront) * 0.2;
  const th = (dBot - dFront) * 0.6;
  out.push(rect(tx0, ty0, tw, th, '#3b3620', ` rx="${n(th * 0.22)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.006)}"`));
  out.push(rect(tx0 + m * 0.006, ty0 + m * 0.006, tw - m * 0.012, th * 0.22, '#000', ` rx="${n(th * 0.1)}" opacity=".18"`));
  const pr = Math.min(th * 0.34, tw / 12);
  ['cadet', 'ensign', 'lieutenant', 'commander', 'captain'].forEach((rank, i) => {
    const cx = tx0 + (tw * (i + 0.5)) / 5;
    const cy = ty0 + th / 2;
    toys.push(pins.includes(rank)
      ? medallion(tdefs, id, cx, cy, pr, rank)
      : circle(cx, cy, pr * 0.9, 'none', ` stroke="${BRASS.lit}" stroke-width="${n(pr * 0.1)}" stroke-dasharray="${n(pr * 0.3)} ${n(pr * 0.22)}" opacity=".55"`));
  });
  // the door to the captain's deck
  const ox0 = W * 0.785;
  const ox1 = W * 0.935;
  const oy0 = H * 0.585;
  const dw = ox1 - ox0;
  toys.push(rect(ox0 - m * 0.016, oy0 - m * 0.016, dw + m * 0.032, fy - oy0 + m * 0.016, WOOD.warm, ` rx="${n(m * 0.02)}"`));
  if (doorOpen) {
    // the lamplit deck beyond: a warm wall, its own small window at this hour, and the chair
    const dh = fy - oy0;
    tdefs.push(lin(`${id}-beyond`, [0, 0, 0, 1], [[0, mix(LAMP.glow, WOOD.lit, 0.4)], [0.55, LAMP.warm], [1, WOOD.warm]]));
    toys.push(rect(ox0, oy0, dw, dh, `url(#${id}-beyond)`, ` rx="${n(m * 0.012)}" stroke="${INK}" stroke-width="${n(m * 0.005)}"`));
    const bx = ox0 + dw * 0.14;
    const by = oy0 + dh * 0.1;
    const bw = dw * 0.72;
    const bh = dh * 0.32;
    tdefs.push(`<clipPath id="${id}-bw"><rect x="${n(bx)}" y="${n(by)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bw * 0.12)}"/></clipPath>`);
    tdefs.push(lin(`${id}-bsky`, [0, by, 0, by + bh], [[0, p.skyTop], [0.55, p.skyMid], [0.78, p.skyLow], [0.8, p.limbHot], [0.84, p.planetTop], [1, p.planetDark]], true));
    const [sx] = p.light === 'scene' ? [0.3] : p.light;
    toys.push(`<g clip-path="url(#${id}-bw)">${rect(bx, by, bw, bh, `url(#${id}-bsky)`)}`
      + circle(bx + bw * (sx > 0.5 ? 0.72 : 0.3), by + bh * 0.4, bw * 0.2, p.moonHalo, ' opacity=".35"')
      + circle(bx + bw * (sx > 0.5 ? 0.72 : 0.3), by + bh * 0.4, bw * 0.09, p.moon) + '</g>');
    toys.push(rect(bx, by, bw, bh, 'none', ` rx="${n(bw * 0.12)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.006)}"`));
    const cx = ox0 + dw / 2;
    const cw = dw * 0.56;
    const seat = fy - dh * 0.2;
    toys.push(`<path d="M${n(cx - cw * 0.36)} ${n(seat)}V${n(seat - dh * 0.22)}Q${n(cx)} ${n(seat - dh * 0.32)} ${n(cx + cw * 0.36)} ${n(seat - dh * 0.22)}V${n(seat)}Z" fill="${CHROME.clay}" stroke="${INK}" stroke-width="${n(m * 0.004)}" stroke-linejoin="round"/>`);
    toys.push(rect(cx - cw * 0.5, seat - dh * 0.02, cw, dh * 0.07, CHROME.oak, ` rx="${n(m * 0.006)}" stroke="${INK}" stroke-width="${n(m * 0.004)}"`));
    toys.push(rect(cx - cw * 0.54, seat - dh * 0.1, cw * 0.14, dh * 0.09, BRASS.lit, ` rx="${n(m * 0.004)}" stroke="${INK}" stroke-width="${n(m * 0.003)}"`));
    toys.push(rect(cx + cw * 0.4, seat - dh * 0.1, cw * 0.14, dh * 0.09, BRASS.lit, ` rx="${n(m * 0.004)}" stroke="${INK}" stroke-width="${n(m * 0.003)}"`));
    toys.push(`<path d="M${n(cx - cw * 0.3)} ${n(seat + dh * 0.05)}L${n(cx - cw * 0.34)} ${n(fy)}M${n(cx + cw * 0.3)} ${n(seat + dh * 0.05)}L${n(cx + cw * 0.34)} ${n(fy)}" stroke="${INK}" stroke-width="${n(m * 0.008)}" stroke-linecap="round"/>`);
    toys.push(`<path d="M${n(ox0)} ${n(fy)}L${n(ox1)} ${n(fy)}L${n(ox1 + dw * 0.5)} ${n(H)}L${n(ox0 - dw * 0.7)} ${n(H)}Z" fill="${LAMP.glow}" opacity=".3"/>`);
  } else {
    tdefs.push(lin(`${id}-door`, [0, 0, 1, 0], [[0, '#c9a77c'], [0.5, '#a88660'], [1, '#7d5f3e']]));
    toys.push(rect(ox0, oy0, dw, fy - oy0, `url(#${id}-door)`, ` rx="${n(m * 0.012)}" stroke="${INK}" stroke-width="${n(m * 0.005)}"`));
    const pcx = ox0 + dw / 2;
    const pcy = oy0 + (fy - oy0) * 0.26;
    const prr = dw * 0.22;
    toys.push(circle(pcx, pcy, prr, p.skyMid, ` stroke="${BRASS.base}" stroke-width="${n(prr * 0.28)}"`));
    toys.push(circle(pcx + prr * 0.3, pcy - prr * 0.25, prr * 0.12, p.star));
    toys.push(`<path d="M${n(ox0 + dw * 0.18)} ${n(oy0 + (fy - oy0) * 0.56)}H${n(ox1 - dw * 0.18)}" stroke="${INK}" stroke-width="${n(m * 0.009)}" stroke-linecap="round"/>`);
    toys.push(circle(ox1 - dw * 0.2, oy0 + (fy - oy0) * 0.74, m * 0.008, BRASS.lit, ` stroke="${INK}" stroke-width="${n(m * 0.003)}"`));
  }
  const audreyX = W * 0.225;
  const audreyH = H * (land ? 0.34 : 0.3);
  tdefs.push(rad(`${id}-nhalo`, {}, [[0, LAMP.core, 0.5], [0.5, LAMP.glow, 0.2], [1, LAMP.glow, 0]]));
  toys.push(ellipse(audreyX, fy - audreyH * 0.5, audreyH * 0.62, audreyH * 0.66, `url(#${id}-nhalo)`));
  toys.push(figure(AUDREY.id, audreyX, fy + m * 0.004, audreyH));
  const potX = W * 0.06;
  const potY = H * 0.9;
  const ps = m * 0.22;
  out.push(fern(potX, potY - ps * 0.12, ps, seed + 2));
  out.push(`<path d="M${n(potX - ps * 0.2)} ${n(potY - ps * 0.14)}H${n(potX + ps * 0.2)}L${n(potX + ps * 0.15)} ${n(potY + ps * 0.2)}H${n(potX - ps * 0.15)}Z" fill="${BRASS.base}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.005)}" stroke-linejoin="round"/>`);
  out.push(rect(potX - ps * 0.2, potY - ps * 0.14, ps * 0.13, ps * 0.34, BRASS.hi, ' opacity=".3"'));
  out.push(lantern(defs, id, lampX, lampY, m * 0.12));
  out.push(varnish(defs, p, id, 0, 0, W, H, 0.8));
  return layered(W, H, defs, out, tdefs, toys, layer);
}

/* ------------------------------------------------------------ captain's deck */

/** Where the captain's deck puts its window, chair, crew posts and voyage medals (stage px). */
export function deckLayout(W, H) {
  const land = W > H * 1.1;
  const m = Math.min(W, H);
  const wb = H * (land ? 0.46 : 0.42);
  const floor = H * 0.9;
  const postY = H * (land ? 0.68 : 0.66);
  const medalY = wb + m * 0.06;
  const medalR = Math.max(16, m * 0.034);
  return {
    window: { x: W * 0.05, y: H * 0.04, w: W * 0.9, h: wb - H * 0.04 },
    light: { x: W * 0.05 + W * 0.9 * 0.3, y: H * 0.04 + (wb - H * 0.04) * 0.4 },
    medals: [0.38, 0.46, 0.54, 0.62].map((f) => ({ x: W * f, y: medalY, r: medalR })),
    chair: { x: W * 0.5, y: H * (land ? 0.73 : 0.72), w: m * 0.26, h: m * 0.3 },
    posts: [
      { id: 'daddy', x: W * 0.13, y: postY },
      { id: 'mommy', x: W * 0.3, y: postY },
      { id: 'mia', x: W * 0.7, y: postY },
      { id: 'luke', x: W * 0.87, y: postY },
    ],
    floor,
  };
}

/**
 * The captain's deck behind the bridge door: a wide panorama window at this hour, the four
 * crew posts (brass consoles), a rail of four voyage medals that light as voyages finish,
 * and the captain's chair in the lamplight at the centre.
 */
export function paintDeck({ time = 'moon', width: W = 1000, height: H = 700, voyages = [], seed = 17, id = 'tkdeck', layer = 'all' } = {}) {
  const p = palette(time);
  const L = deckLayout(W, H);
  const defs = [];
  const out = [];
  const tdefs = [];
  const toys = [];
  const m = Math.min(W, H);
  out.push(woodWall(defs, id, W, H, W * 0.5, H * 0.62));
  const { x: x0, y: wt, w: ww, h: wh } = L.window;
  const x1 = x0 + ww;
  const wb = wt + wh;
  const arch = Math.min(ww * 0.08, wh * 0.3);
  const win = `M${n(x0)} ${n(wb)}V${n(wt + arch)}Q${n(x0)} ${n(wt)} ${n(x0 + arch * 2)} ${n(wt)}H${n(x1 - arch * 2)}Q${n(x1)} ${n(wt)} ${n(x1)} ${n(wt + arch)}V${n(wb)}Z`;
  defs.push(`<clipPath id="${id}-win"><path d="${win}"/></clipPath>`);
  out.push(`<g clip-path="url(#${id}-win)">${nocturne(defs, p, { id: `${id}-s`, x: x0, y: wt, w: ww, h: wh, seed, moon: [0.3, 0.3], limb: 0.76, limbX: 0.5, station: true, stars: 50, layout: 'open' })}`
    + [1, 2, 3].map((k) => rect(x0 + (ww * k) / 4 - m * 0.005, wt, m * 0.01, wh, WOOD.dark) + rect(x0 + (ww * k) / 4 - m * 0.005, wt, m * 0.003, wh, BRASS.lit, ' opacity=".4"')).join('')
    + '</g>');
  out.push(`<path d="${win}" fill="none" stroke="${WOOD.warm}" stroke-width="${n(m * 0.03)}"/>`);
  out.push(`<path d="${win}" fill="none" stroke="${BRASS.base}" stroke-width="${n(m * 0.006)}"/>`);
  // the medal rail under the window
  defs.push(lin(`${id}-rail`, [0, 0, 0, 1], [[0, WOOD.lit], [0.4, WOOD.warm], [1, WOOD.dark]]));
  out.push(rect(x0 - m * 0.02, wb, ww + m * 0.04, m * 0.11, `url(#${id}-rail)`, ` rx="${n(m * 0.01)}"`));
  out.push(rect(x0 - m * 0.02, wb, ww + m * 0.04, m * 0.004, BRASS.hi, ' opacity=".5"'));
  L.medals.forEach((medal, i) => {
    if (voyages[i]) {
      tdefs.push(rad(`${id}-mh${i}`, {}, [[0, LAMP.core, 0.8], [0.5, LAMP.glow, 0.3], [1, LAMP.glow, 0]]));
      toys.push(circle(medal.x, medal.y, medal.r * 2, `url(#${id}-mh${i})`));
      toys.push(medallion(tdefs, `${id}-m`, medal.x, medal.y, medal.r, 'captain'));
    } else {
      toys.push(circle(medal.x, medal.y, medal.r * 0.9, '#3b3620', ` stroke="${BRASS.lit}" stroke-width="${n(medal.r * 0.12)}" stroke-dasharray="${n(medal.r * 0.3)} ${n(medal.r * 0.2)}" opacity=".7"`));
    }
  });
  // floor with the lamplight pool around the chair
  defs.push(lin(`${id}-floor`, [0, 0, 0, 1], [[0, WOOD.mid], [1, WOOD.deep]]));
  out.push(rect(0, L.floor, W, H - L.floor, `url(#${id}-floor)`));
  const boards = [];
  for (let k = -2; k <= 10; k += 1) { const bx = (W * k) / 8; boards.push(`M${n(W / 2 + (bx - W / 2) * 0.62)} ${n(L.floor)}L${n(bx)} ${n(H)}`); }
  out.push(`<path d="${boards.join('')}" stroke="${WOOD.deep}" stroke-width="2" opacity=".6"/>`);
  defs.push(rad(`${id}-cpool`, {}, [[0, LAMP.glow, 0.5], [0.5, LAMP.warm, 0.16], [1, LAMP.warm, 0]]));
  out.push(ellipse(L.chair.x, L.floor, W * 0.3, H * 0.12, `url(#${id}-cpool)`));
  // crew consoles
  for (const post of L.posts) {
    const cw = m * 0.16;
    const ch = m * 0.12;
    const top = L.floor - ch;
    out.push(rect(post.x - cw / 2, top, cw, ch, WOOD.warm, ` rx="${n(m * 0.012)}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"`));
    out.push(rect(post.x - cw * 0.4, top + ch * 0.18, cw * 0.8, ch * 0.3, '#2b2618', ` rx="${n(m * 0.008)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.004)}"`));
    out.push(`<path d="${dots([[post.x - cw * 0.22, top + ch * 0.33, m * 0.007], [post.x, top + ch * 0.33, m * 0.007], [post.x + cw * 0.22, top + ch * 0.33, m * 0.007]])}" fill="${LAMP.glow}"/>`);
    out.push(rect(post.x - cw / 2, top, cw, m * 0.004, BRASS.lit, ' opacity=".6"'));
  }
  // the captain's chair
  const { x: cx, y: cy, w: chw, h: chh } = L.chair;
  const seatY = cy + chh * 0.1;
  toys.push(ellipse(cx, cy, chw * 0.8, chh * 0.7, `url(#${id}-chh)`));
  tdefs.push(rad(`${id}-chh`, {}, [[0, LAMP.core, 0.45], [0.6, LAMP.glow, 0.15], [1, LAMP.glow, 0]]));
  toys.push(`<path d="M${n(cx - chw * 0.36)} ${n(seatY)}V${n(cy - chh * 0.42)}Q${n(cx)} ${n(cy - chh * 0.62)} ${n(cx + chw * 0.36)} ${n(cy - chh * 0.42)}V${n(seatY)}Z" fill="${CHROME.clay}" stroke="${INK}" stroke-width="${n(m * 0.006)}" stroke-linejoin="round"/>`);
  toys.push(`<path d="M${n(cx - chw * 0.24)} ${n(cy - chh * 0.36)}Q${n(cx)} ${n(cy - chh * 0.48)} ${n(cx + chw * 0.24)} ${n(cy - chh * 0.36)}" fill="none" stroke="${BRASS.lit}" stroke-width="${n(m * 0.006)}" stroke-linecap="round"/>`);
  toys.push(rect(cx - chw * 0.5, seatY - chh * 0.04, chw, chh * 0.16, CHROME.oak, ` rx="${n(m * 0.01)}" stroke="${INK}" stroke-width="${n(m * 0.006)}"`));
  toys.push(rect(cx - chw * 0.52, seatY - chh * 0.2, chw * 0.14, chh * 0.2, BRASS.lit, ` rx="${n(m * 0.008)}" stroke="${INK}" stroke-width="${n(m * 0.005)}"`));
  toys.push(rect(cx + chw * 0.38, seatY - chh * 0.2, chw * 0.14, chh * 0.2, BRASS.lit, ` rx="${n(m * 0.008)}" stroke="${INK}" stroke-width="${n(m * 0.005)}"`));
  toys.push(`<path d="M${n(cx - chw * 0.3)} ${n(seatY + chh * 0.12)}L${n(cx - chw * 0.36)} ${n(L.floor)}M${n(cx + chw * 0.3)} ${n(seatY + chh * 0.12)}L${n(cx + chw * 0.36)} ${n(L.floor)}M${n(cx)} ${n(seatY + chh * 0.12)}V${n(L.floor)}" stroke="${INK}" stroke-width="${n(m * 0.012)}" stroke-linecap="round"/>`);
  out.push(fern(W * 0.04, H * 0.94, m * 0.2, seed + 3));
  out.push(varnish(defs, p, id, 0, 0, W, H, 0.8));
  return layered(W, H, defs, out, tdefs, toys, layer);
}

/* ------------------------------------------------------------ station rooms */

function rects(avoid) {
  return [].concat(avoid || []).filter(Boolean);
}

/** Whether a box (centre, half sizes) keeps clear of every rect to avoid. */
function clearOf(avoid, x, y, rx, ry = rx) {
  return rects(avoid).every((a) => x + rx < a.x || x - rx > a.x + a.w || y + ry < a.y || y - ry > a.y + a.h);
}

function portholeSpot(W, H, r, avoid, candidates) {
  if (!rects(avoid).length) return [...candidates[0], r];
  for (const scale of [1, 0.8, 0.6]) {
    const rr = r * scale * 1.3;
    for (const [cx, cy] of candidates) {
      if (clearOf(avoid, cx, cy, rr) && cx - rr > 0 && cx + rr < W && cy - rr > 0 && cy + rr < H) return [cx, cy, r * scale];
    }
  }
  return null;
}

/** Each room's round window: its size (of the short side) and where it may go, best first. */
const ROOM_WINDOWS = {
  engineering: { r: 0.095, spots: (W, H) => [[W * 0.86, H * 0.14], [W * 0.14, H * 0.5], [W * 0.5, H * 0.1]] },
  science: { r: 0.1, spots: (W, H) => [[W * 0.5, H * 0.13], [W * 0.14, H * 0.14], [W * 0.86, H * 0.12]] },
};

const ROOM_LAMP = (W, H) => [W * 0.1, H * 0.12];

/**
 * Where a room's light comes from, in stage px: the centre of its round window when it has one
 * in view, else its lantern. Celebration beams start here, so light comes in where light is.
 */
export function roomLight({ room = 'engineering', width: W = 1000, height: H = 700, avoid = null } = {}) {
  const m = Math.min(W, H);
  const win = ROOM_WINDOWS[room];
  const spot = win ? portholeSpot(W, H, m * win.r, avoid, win.spots(W, H)) : null;
  if (spot) return [spot[0], spot[1]];
  return ROOM_LAMP(W, H);
}

/** A round porthole onto the sky (static). */
function porthole(defs, p, id, cx, cy, r, seed) {
  defs.push(`<clipPath id="${id}-ph"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/></clipPath>`);
  const pts = Array.from({ length: 10 }, (_, i) => [cx + Math.cos((i / 10) * Math.PI * 2) * r * 1.14, cy + Math.sin((i / 10) * Math.PI * 2) * r * 1.14]);
  return `<g clip-path="url(#${id}-ph)">${nocturne(defs, p, { id: `${id}-phs`, x: cx - r, y: cy - r, w: r * 2, h: r * 2, seed, moon: [0.3, 0.3], limb: 0.72, limbX: 0.6, stars: 14, detail: 0.45 })}</g>`
    + circle(cx, cy, r, 'none', ` stroke="${WOOD.deep}" stroke-width="${n(r * 0.14)}" opacity=".5"`)
    + circle(cx, cy, r * 1.14, 'none', ` stroke="${BRASS.base}" stroke-width="${n(r * 0.26)}"`)
    + `<path d="M${n(cx - r * 1.2)} ${n(cy - r * 0.2)}A${n(r * 1.2)} ${n(r * 1.2)} 0 0 1 ${n(cx - r * 0.2)} ${n(cy - r * 1.2)}" fill="none" stroke="${BRASS.hi}" stroke-width="${n(r * 0.06)}" stroke-linecap="round" opacity=".7"/>`
    + rivets(pts, r * 0.05);
}

function pipeRun(d, w) {
  return `<path d="${d}" fill="none" stroke="${WOOD.deep}" stroke-width="${n(w * 1.3)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${BRASS.base}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${BRASS.hi}" stroke-width="${n(w * 0.18)}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(${n(-w * 0.2)} ${n(-w * 0.2)})"/>`;
}

function jar(x, y, w, h, fill) {
  return rect(x, y, w, h, fill, ` rx="${n(w * 0.22)}" opacity=".9"`)
    + rect(x, y - h * 0.12, w, h * 1.12, '#f4ecd6', ` rx="${n(w * 0.24)}" fill-opacity=".14" stroke="${WOOD.deep}" stroke-width="${n(w * 0.06)}"`)
    + rect(x - w * 0.06, y - h * 0.24, w * 1.12, h * 0.14, BRASS.base, ` rx="${n(w * 0.05)}" stroke="${WOOD.deep}" stroke-width="${n(w * 0.05)}"`)
    + rect(x + w * 0.16, y - h * 0.02, w * 0.12, h * 0.8, '#fff', ' opacity=".35"');
}

/**
 * The chart room has a skylight: its light lies on the table in the hour's colour, from the
 * light's side (golden and sunrise from the left, dusk from the right, noon from overhead), and
 * the moon dims the paper to an olive night. `from` is where the light comes in (board units).
 */
export const TABLE_LIGHT = {
  golden: { color: '#ffd99a', a: 0.34, side: -1, dim: 0, from: [8, 10] },
  noon: { color: '#fffaf0', a: 0.38, side: 0, dim: 0, from: [50, 4] },
  dusk: { color: '#f2ae78', a: 0.34, side: 1, dim: 0.1, from: [92, 10] },
  moon: { color: '#efe2b0', a: 0.26, side: -1, dim: 0.3, from: [8, 10] },
  sunrise: { color: '#ffd49a', a: 0.36, side: -1, dim: 0, from: [8, 10] },
};

function tableLightOf(time) {
  return TABLE_LIGHT[time] || TABLE_LIGHT.golden;
}

/** The skylight's panes laid on a 0..100 board: three soft quads with mullion gaps. */
function skylightPanes(side) {
  const flip = (x) => (side > 0 ? 100 - x : x);
  const [a, b, shift] = side === 0 ? [[26, 6], [74, 6], [0, 50]] : [[4, 22], [40, 6], [26, 52]];
  const panes = [];
  for (let k = 0; k < 3; k += 1) {
    const t0 = k / 3 + 0.012;
    const t1 = (k + 1) / 3 - 0.012;
    const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0];
    const p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
    const spread = side === 0 ? (t0 - 0.5) * 8 : 0;
    const spread1 = side === 0 ? (t1 - 0.5) * 8 : 0;
    const q = [p0, p1, [p1[0] + shift[0] + spread1, p1[1] + shift[1]], [p0[0] + shift[0] + spread, p0[1] + shift[1]]];
    panes.push(`M${q.map(([x, y]) => `${n(flip(x))} ${n(y)}`).join('L')}Z`);
  }
  return { d: panes.join(''), end: side === 0 ? [50, 6 + shift[1]] : [flip((a[0] + b[0]) / 2 + shift[0]), (a[1] + b[1]) / 2 + shift[1]] };
}

/** The same hour on the room around the chart: a wash from the light's side, darker at night. */
function tableLight(defs, time, id, W, H) {
  const light = tableLightOf(time);
  const [x1, x2] = light.side > 0 ? [W, W * 0.3] : light.side < 0 ? [0, W * 0.7] : [W * 0.5, W * 0.5];
  const [y1, y2] = light.side === 0 ? [0, H * 0.8] : [0, H * 0.4];
  defs.push(lin(`${id}-daylight`, [x1, y1, x2, y2], [[0, light.color, light.a * 0.9], [0.5, light.color, light.a * 0.3], [1, light.color, 0]], true));
  return rect(0, 0, W, H, WOOD.deep, ` opacity="${n(light.dim * 0.8 * 100) / 100}"`) + rect(0, 0, W, H, `url(#${id}-daylight)`);
}

/** Where the chart room's light comes in, in board units (for the celebration beam). */
export function chartLight(time = 'golden') {
  return tableLightOf(time).from;
}

/**
 * Station rooms as lamplit cabins: engineering (pipes and a porthole), navigation (a walnut
 * chart table with brass instruments), science (a lab bench, jars, a round window and a
 * microscope), log (a desk with an inkwell). Decor stays in the dim edges; the lamplight
 * falls on the centre, where the puzzle sits.
 */
export function paintRoom({ room = 'engineering', time = 'golden', width: W = 1000, height: H = 700, seed = 9, id = `tkr-${room}`, avoid = null } = {}) {
  const p = palette(time);
  const defs = [];
  const out = [];
  const m = Math.min(W, H);
  const [lampX, lampY] = ROOM_LAMP(W, H);
  const table = room === 'navigation' || room === 'log';
  out.push(woodWall(defs, id, W, H, lampX, lampY, !table));
  let lamp = [lampX, lampY];
  if (ROOM_WINDOWS[room]) {
    const win = ROOM_WINDOWS[room];
    const spot = portholeSpot(W, H, m * win.r, avoid, win.spots(W, H));
    if (spot) out.push(porthole(defs, p, id, spot[0], spot[1], spot[2], seed + (room === 'science' ? 4 : 0)));
    // the lantern never hangs across the window: it moves to the other corner
    if (spot && Math.hypot(spot[0] - lampX, spot[1] - lampY) < spot[2] * 1.3 + m * 0.07) lamp = [W - lampX, lampY];
  }
  if (room === 'engineering') {
    out.push(pipeRun(`M${n(-10)} ${n(H * 0.04)}H${n(W * 0.965)}V${n(H + 10)}`, m * 0.03));
    out.push(pipeRun(`M${n(W * 0.03)} ${n(H * 0.3)}V${n(H * 0.72)}`, m * 0.022));
    const flanges = [0.2, 0.42, 0.64].map((t) => rect(W * t - m * 0.012, H * 0.04 - m * 0.028, m * 0.024, m * 0.056, BRASS.lit, ` rx="${n(m * 0.006)}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"`));
    out.push(flanges.join(''));
    const gx = W * 0.965;
    const gy = H * 0.52;
    if (clearOf(avoid, gx, gy, m * 0.06)) {
      out.push(circle(gx, gy, m * 0.045, '#efe4c8', ` stroke="${BRASS.base}" stroke-width="${n(m * 0.012)}"`));
      out.push(`<path d="M${n(gx)} ${n(gy)}L${n(gx - m * 0.022)} ${n(gy - m * 0.024)}" stroke="${CHROME.clay}" stroke-width="${n(m * 0.006)}" stroke-linecap="round"/>`);
    }
    const fy = H * 0.93;
    out.push(rect(0, fy, W, H - fy, WOOD.deep));
    const grid = [];
    for (let x = 0; x < W; x += m * 0.035) grid.push(`M${n(x)} ${n(fy)}V${n(H)}`);
    out.push(`<path d="${grid.join('')}" stroke="${BRASS.shade}" stroke-width="2" opacity=".6"/>`);
    out.push(rect(0, fy, W, m * 0.005, BRASS.lit, ' opacity=".5"'));
  } else if (table) {
    defs.push(lin(`${id}-edge`, [0, 0, 0, 1], [[0, WOOD.lit], [1, WOOD.dark]]));
    out.push(rect(0, H * 0.965, W, H * 0.035, `url(#${id}-edge)`));
    if (room === 'navigation') {
      // the window's light laid across the table at this hour (under the chart, round its edges)
      out.push(tableLight(defs, time, id, W, H));
      const dx = W * 0.9;
      const dy = H * 0.9;
      if (clearOf(avoid, dx - m * 0.015, dy - m * 0.1, m * 0.06, m * 0.11)) {
        out.push(`<path d="M${n(dx)} ${n(dy - m * 0.2)}L${n(dx - m * 0.07)} ${n(dy)}M${n(dx)} ${n(dy - m * 0.2)}L${n(dx + m * 0.04)} ${n(dy + m * 0.01)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.012)}" stroke-linecap="round"/>`);
        out.push(circle(dx, dy - m * 0.2, m * 0.016, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"`));
      }
      const sx = W * 0.93;
      const sy = H * 0.06;
      if (clearOf(avoid, sx - m * 0.08, sy + m * 0.08, m * 0.09)) {
        out.push(`<path d="M${n(sx - m * 0.16)} ${n(sy)}A${n(m * 0.16)} ${n(m * 0.16)} 0 0 0 ${n(sx)} ${n(sy + m * 0.16)}" fill="none" stroke="${BRASS.base}" stroke-width="${n(m * 0.014)}"/>`);
        out.push(`<path d="M${n(sx)} ${n(sy)}L${n(sx - m * 0.16)} ${n(sy)}M${n(sx)} ${n(sy)}L${n(sx)} ${n(sy + m * 0.16)}M${n(sx)} ${n(sy)}L${n(sx - m * 0.11)} ${n(sy + m * 0.11)}" stroke="${BRASS.shade}" stroke-width="${n(m * 0.008)}" stroke-linecap="round"/>`);
      }
      if (clearOf(avoid, W * 0.02 + m * 0.13, H * 0.88, m * 0.14, m * 0.05)) {
        out.push(rect(W * 0.02, H * 0.88, m * 0.26, m * 0.05, PARCH.mid, ` rx="${n(m * 0.025)}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}" transform="rotate(-8 ${n(W * 0.02)} ${n(H * 0.88)})"`));
      }
    } else {
      const ix = W * 0.9;
      const iy = H * 0.86;
      out.push(ellipse(ix, iy + m * 0.03, m * 0.05, m * 0.014, '#000', ' opacity=".25"'));
      out.push(rect(ix - m * 0.04, iy - m * 0.03, m * 0.08, m * 0.06, '#2d2a24', ` rx="${n(m * 0.015)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.005)}"`));
      out.push(`<path d="M${n(ix)} ${n(iy - m * 0.02)}Q${n(ix - m * 0.02)} ${n(iy - m * 0.14)} ${n(ix - m * 0.1)} ${n(iy - m * 0.22)}Q${n(ix - m * 0.03)} ${n(iy - m * 0.12)} ${n(ix)} ${n(iy - m * 0.02)}Z" fill="${PARCH.hi}" stroke="${WOOD.mid}" stroke-width="${n(m * 0.003)}"/>`);
    }
  } else if (room === 'science') {
    const shelfY = [H * 0.3];
    const colors = [CHROME.sage, CHROME.ochre, CHROME.clay, CHROME.sky, '#b8a0c0'];
    let ci = 0;
    for (const sy of shelfY) {
      for (const sideAt of [0, 1]) {
        const sx0 = sideAt ? W * 0.86 : 0;
        const sw = W * 0.14;
        if (!clearOf(avoid, sx0 + sw / 2, sy - m * 0.03, sw / 2, m * 0.05)) continue;
        out.push(rect(sx0, sy, sw, m * 0.018, WOOD.lit, ` stroke="${WOOD.deep}" stroke-width="${n(m * 0.003)}"`));
        for (let k = 0; k < 2; k += 1) {
          const jw = m * 0.045;
          const jh = m * 0.06;
          out.push(jar(sx0 + sw * (0.18 + k * 0.42), sy - jh - m * 0.002, jw, jh, colors[ci % colors.length]));
          ci += 1;
        }
      }
    }
    // the lab bench: a varnished oak top the trays stand on, lamplit in the middle
    const benchY = H * 0.44;
    defs.push(lin(`${id}-bench`, [0, benchY, 0, H], [[0, WOOD.lit], [0.04, WOOD.warm], [0.5, WOOD.mid], [1, WOOD.deep]], true));
    out.push(rect(0, benchY, W, H - benchY, `url(#${id}-bench)`));
    out.push(rect(0, benchY, W, m * 0.006, BRASS.hi, ' opacity=".45"'));
    const grain = [];
    for (let k = 1; k < 7; k += 1) grain.push(`M0 ${n(benchY + (H - benchY) * (k / 7))}Q${n(W * 0.5)} ${n(benchY + (H - benchY) * (k / 7) + m * 0.01)} ${n(W)} ${n(benchY + (H - benchY) * (k / 7))}`);
    out.push(`<path d="${grain.join('')}" fill="none" stroke="${WOOD.deep}" stroke-width="1.4" opacity=".35"/>`);
    defs.push(rad(`${id}-benchlit`, {}, [[0, LAMP.glow, 0.35], [0.5, LAMP.warm, 0.1], [1, LAMP.warm, 0]]));
    out.push(ellipse(W * 0.5, benchY + (H - benchY) * 0.35, W * 0.46, (H - benchY) * 0.5, `url(#${id}-benchlit)`));
    const mx = W * 0.93;
    const my = benchY;
    const k = m * 0.08;
    // the brass microscope, unless the job cards stand in front of it
    if (clearOf(avoid, mx - k * 0.1, my - k * 0.85, k * 0.75, k * 0.9)) {
      out.push(rect(mx - k * 0.7, my - k * 0.18, k * 1.3, k * 0.18, BRASS.base, ` rx="${n(k * 0.06)}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.04)}"`));
      out.push(`<path d="M${n(mx + k * 0.3)} ${n(my - k * 0.18)}V${n(my - k * 0.7)}Q${n(mx + k * 0.3)} ${n(my - k * 1.25)} ${n(mx - k * 0.2)} ${n(my - k * 1.3)}" fill="none" stroke="${BRASS.base}" stroke-width="${n(k * 0.2)}" stroke-linecap="round"/>`);
      out.push(rect(mx - k * 0.55, my - k * 0.62, k * 0.8, k * 0.1, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width="${n(k * 0.035)}"`));
      out.push(`<g transform="rotate(-24 ${n(mx - k * 0.15)} ${n(my - k * 1.05)})">${rect(mx - k * 0.29, my - k * 1.6, k * 0.28, k * 0.95, BRASS.lit, ` rx="${n(k * 0.06)}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.04)}"`)}${rect(mx - k * 0.33, my - k * 1.72, k * 0.36, k * 0.16, BRASS.base, ` rx="${n(k * 0.04)}" stroke="${WOOD.deep}" stroke-width="${n(k * 0.035)}"`)}</g>`);
    }
  }
  defs.push(rad(`${id}-work`, { cx: 0.5, cy: 0.54, r: 0.5 }, [[0, LAMP.glow, 0.2], [0.55, LAMP.warm, 0.08], [1, LAMP.warm, 0]]));
  out.push(rect(0, 0, W, H, `url(#${id}-work)`));
  if (clearOf(avoid, lamp[0], lamp[1] - m * 0.01, m * 0.045, m * 0.06)) out.push(lantern(defs, id, lamp[0], lamp[1], m * 0.1, room !== 'navigation' && room !== 'log'));
  out.push(varnish(defs, p, id, 0, 0, W, H, 0.85));
  return svg(W, H, defs, out.join(''));
}

/* -------------------------------------------------------- puzzle overlays */

const WATER_CORE = '#bcd3d6';
const POWER_CORE = '#f6d58a';

function nodeArt(node, on) {
  const { x, y } = node;
  const look = node.look || (node.kind === 'source' ? 'tank' : node.kind === 'leak' ? 'drip' : node.kind === 'keep' ? 'lamp' : '');
  if (node.kind === 'junction') {
    return circle(x, y, 3.4, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width="1"`) + circle(x - 1, y - 1, 0.9, BRASS.hi, ' opacity=".8"');
  }
  if (look === 'tank') {
    return rect(x - 5.6, y - 6.2, 11.2, 12.4, BRASS.base, ` rx="2.6" stroke="${WOOD.deep}" stroke-width="1.1"`)
      + rect(x - 4, y - 4.6, 8, 9.2, 'url(#tkf-glass)', ` rx="1.8" stroke="${WOOD.deep}" stroke-width=".7"`)
      + `<path d="M${x - 3.4} ${y - 0.4}Q${x} ${y - 1.6} ${x + 3.4} ${y - 0.4}" stroke="#f3f7f0" stroke-width=".7" fill="none" opacity=".8"/>`;
  }
  if (look === 'cell') {
    return rect(x - 5.4, y - 5.8, 10.8, 11.6, WOOD.warm, ` rx="1.6" stroke="${WOOD.deep}" stroke-width="1.1"`)
      + rect(x - 3.8, y - 7.2, 2.4, 1.6, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width=".6"`) + rect(x + 1.4, y - 7.2, 2.4, 1.6, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width=".6"`)
      + `<path d="M${x + 0.8} ${y - 4}L${x - 2} ${y + 0.6}H${x + 0.4}L${x - 0.8} ${y + 4.2}L${x + 2.4} ${y - 0.8}H${x}Z" fill="${POWER_CORE}" stroke="${WOOD.deep}" stroke-width=".5" stroke-linejoin="round"/>`;
  }
  if (look === 'drip') {
    const drip = on ? `<path d="M${x} ${y + 5.6}q-1.9 2.8 0 3.9q1.9-1.1 0-3.9Z" fill="${CHROME.sky}" stroke="${WOOD.deep}" stroke-width=".5"/>` : '';
    return `<path d="M${x - 5.4} ${y - 1.4}H${x + 5.4}L${x + 4} ${y + 3}H${x - 4}Z" fill="${on ? '#b8744c' : '#8a6a4e'}" stroke="${WOOD.deep}" stroke-width="1" stroke-linejoin="round"/>`
      + `<path d="M${x - 5.8} ${y - 1.6}H${x + 5.8}" stroke="${BRASS.lit}" stroke-width=".9" stroke-linecap="round"/>`
      + (on ? ellipse(x, y - 0.6, 3.6, 0.9, CHROME.sky, ' opacity=".8"') : '') + drip;
  }
  if (look === 'spark') {
    const rays = on ? `<path d="M${x} ${y - 7}V${y - 5.2}M${x + 5} ${y - 5}L${x + 3.8} ${y - 3.8}M${x - 5} ${y - 5}L${x - 3.8} ${y - 3.8}M${x + 6.6} ${y}H${x + 5}M${x - 6.6} ${y}H${x - 5}" stroke="${CHROME.ochre}" stroke-width=".9" stroke-linecap="round"/>` : '';
    return circle(x, y, 4.4, on ? CHROME.clay : '#6d5642', ` stroke="${WOOD.deep}" stroke-width="1.1"`)
      + circle(x, y, 1.8, on ? LAMP.core : '#4a3a2c') + rays;
  }
  if (look === 'cabin') {
    return `<path d="M${x - 5.8} ${y + 5}V${y - 1.8}L${x} ${y - 6.2}L${x + 5.8} ${y - 1.8}V${y + 5}Z" fill="${CHROME.birch}" stroke="${WOOD.deep}" stroke-width="1.1" stroke-linejoin="round"/>`
      + circle(x, y + 0.8, 2.4, on ? 'url(#tkf-bulb)' : '#4a3a2c', ` stroke="${WOOD.deep}" stroke-width=".7"`)
      + (on ? circle(x, y + 0.8, 5.2, 'url(#tkf-halo)', ' opacity=".6"') : '');
  }
  if (look === 'garden') {
    const lift = on ? 0 : 2.2;
    return (on ? circle(x, y - 1, 7.6, 'url(#tkf-halo)', ' opacity=".45"') : '')
      + `<path d="M${x} ${y}Q${x - 5} ${y - 4 + lift} ${x - 6.4} ${y - 1 + lift * 1.4}M${x} ${y}Q${x - 1.6} ${y - 6 + lift} ${x - 2.6} ${y - 7 + lift * 1.8}M${x} ${y}Q${x + 1.6} ${y - 6 + lift} ${x + 2.6} ${y - 7 + lift * 1.8}M${x} ${y}Q${x + 5} ${y - 4 + lift} ${x + 6.4} ${y - 1 + lift * 1.4}" fill="none" stroke="${on ? CHROME.sage : '#7c7a58'}" stroke-width="1.8" stroke-linecap="round"/>`
      + `<path d="M${x - 4} ${y}H${x + 4}L${x + 3} ${y + 5}H${x - 3}Z" fill="${CHROME.clay}" stroke="${WOOD.deep}" stroke-width="1" stroke-linejoin="round"/>`;
  }
  if (look === 'pump') {
    return rect(x - 4.6, y - 5.4, 9.2, 10.8, on ? BRASS.lit : BRASS.base, ` rx="4" stroke="${WOOD.deep}" stroke-width="1.1"`)
      + circle(x, y, 2.6, on ? LAMP.core : WOOD.dark, ` stroke="${WOOD.deep}" stroke-width=".8"`)
      + `<path d="M${x - 4.6} ${y - 2}H${x + 4.6}M${x - 4.6} ${y + 2}H${x + 4.6}" stroke="${WOOD.deep}" stroke-width=".6" opacity=".5"/>`;
  }
  if (look === 'fan') {
    const blade = (a) => `<path d="M${x} ${y}Q${n(x + Math.cos(a) * 3 - Math.sin(a) * 2)} ${n(y + Math.sin(a) * 3 + Math.cos(a) * 2)} ${n(x + Math.cos(a) * 4.6)} ${n(y + Math.sin(a) * 4.6)}Q${n(x + Math.cos(a) * 2)} ${n(y + Math.sin(a) * 2)} ${x} ${y}Z" fill="${on ? CHROME.paper : '#a89a80'}" stroke="${WOOD.deep}" stroke-width=".5"/>`;
    return circle(x, y, 5.6, on ? CHROME.sky : '#6d6454', ` stroke="${WOOD.deep}" stroke-width="1.1"`)
      + [0, 2.1, 4.2].map(blade).join('') + circle(x, y, 1, BRASS.lit, ` stroke="${WOOD.deep}" stroke-width=".4"`);
  }
  // lamp (and any other keep): a bulb that glows when fed
  return (on ? circle(x, y, 9, 'url(#tkf-halo)') : '')
    + rect(x - 2.4, y - 7.8, 4.8, 2.8, BRASS.base, ` rx=".6" stroke="${WOOD.deep}" stroke-width=".7"`)
    + circle(x, y, 4.8, on ? 'url(#tkf-bulb)' : '#6d5d42', ` stroke="${WOOD.deep}" stroke-width="1.1"`)
    + (on ? circle(x - 1.4, y - 1.6, 1.1, '#fff', ' opacity=".8"') : '');
}

function boardWindowClear(mission) {
  return mission.nodes.every((node) => Math.hypot(node.x - 86, node.y - 11) > 15);
}

function boardLampClear(mission) {
  return mission.nodes.every((node) => Math.hypot(node.x - 13, node.y - 10) > 13);
}

/** Where the engineering board's own light is (its porthole, else its lantern), board units. */
export function boardLight(mission) {
  if (boardWindowClear(mission)) return [86, 11];
  if (boardLampClear(mission)) return [13, 10.5];
  return null;
}

/**
 * Engineering board (viewBox 0 0 100 100): brass pipes on a riveted walnut plate; fed water
 * shows through a glass core, fed power glows warm; each node is a small picture that comes
 * alive when fed. `plate` is the plate's opacity (lighter in portrait so the room shows).
 * Lever rods join the wheels that turn together.
 */
export function flowBoard(mission, blocked, reach, { time = 'golden', plate = 0.84 } = {}) {
  const at = Object.fromEntries(mission.nodes.map((node) => [node.id, node]));
  const closed = new Set(blocked);
  const defs = [
    lin('tkf-plate', [0, 0, 1, 1], [[0, WOOD.warm], [0.5, WOOD.dark], [1, WOOD.deep]]),
    rad('tkf-lamp', { cx: 0.28, cy: 0.22, r: 0.8 }, [[0, LAMP.glow, 0.35], [0.5, LAMP.warm, 0.1], [1, LAMP.warm, 0]]),
    rad('tkf-glass', { fx: 0.35, fy: 0.3 }, [[0, '#dfe8e4'], [0.5, CHROME.sky], [1, '#5f7a86']]),
    rad('tkf-bulb', { fx: 0.4, fy: 0.35 }, [[0, LAMP.core], [0.6, CHROME.ochre], [1, BRASS.base]]),
    rad('tkf-halo', {}, [[0, LAMP.core, 0.85], [0.4, LAMP.glow, 0.45], [1, LAMP.glow, 0]]),
  ];
  const base = `<rect x="3" y="3" width="94" height="94" rx="6" fill="url(#tkf-plate)" opacity="${n(plate * 100) / 100}"/>`
    + `<rect x="3" y="3" width="94" height="94" rx="6" fill="url(#tkf-lamp)"/>`
    + `<rect x="3" y="3" width="94" height="94" rx="6" fill="none" stroke="${BRASS.base}" stroke-width="1"/>`
    + rivets([[7, 7], [93, 7], [7, 93], [93, 93]], 1.1);
  const clear = boardWindowClear(mission);
  const window = clear ? porthole(defs, palette(time), 'tkf', 86, 11, 5.6, 3) : '';
  const lamp = boardLampClear(mission) ? lantern(defs, 'tkf', 13, 10.5, 8.5, false) : '';
  const pipes = mission.pipes.map((pipe) => {
    const a = at[pipe.from];
    const b = at[pipe.to];
    const live = !pipe.valve || !closed.has(pipe.valve);
    const fed = live && reach.has(pipe.from) && reach.has(pipe.to);
    const power = (pipe.medium || 'water') === 'power';
    const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
    const shell = `<path d="${d}" stroke="${WOOD.deep}" stroke-width="5.6" stroke-linecap="round"/>`
      + `<path d="${d}" stroke="${fed ? BRASS.lit : BRASS.base}" stroke-width="4" stroke-linecap="round"/>`;
    const core = fed
      ? `<path d="${d}" stroke="${power ? POWER_CORE : WATER_CORE}" stroke-width="1.8" stroke-linecap="round"/><path d="${d}" stroke="${power ? LAMP.core : '#f3f7f0'}" stroke-width=".5" stroke-linecap="round" transform="translate(-.3 -.3)"/>`
      : `<path d="${d}" stroke="${WOOD.dark}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
    return shell + core;
  }).join('');
  const rods = Object.values(mission.levers || {}).map((ids) => {
    const spots = ids.map((id) => mission.valves[id]).filter(Boolean);
    const d = spots.map((spot, i) => `${i ? 'L' : 'M'}${spot.x} ${spot.y}`).join('');
    return `<path d="${d}" stroke="${WOOD.deep}" stroke-width="3.4" stroke-linecap="round" opacity=".9"/><path d="${d}" stroke="${CHROME.ochre}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 1.4"/>`;
  }).join('');
  const nodes = mission.nodes.map((node) => nodeArt(node, reach.has(node.id))).join('');
  return `<svg class="sm-diagram tk-board" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${defs.join('')}</defs>${base}${window}${lamp}${pipes}${rods}${nodes}</svg>`;
}

function boulder(x, y, r, seed) {
  const g = rng(seed);
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + g() * 0.3;
    const rr = r * (0.78 + g() * 0.3);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.86];
  });
  const d = `M${pts.map(([px, py]) => `${n(px)} ${n(py)}`).join('L')}Z`;
  const lit = `M${n(pts[3][0])} ${n(pts[3][1])}L${n(pts[4][0])} ${n(pts[4][1])}L${n(pts[5][0])} ${n(pts[5][1])}L${n(x + r * 0.1)} ${n(y - r * 0.05)}Z`;
  return `<path d="${d}" fill="#6a4a26" stroke="${WOOD.deep}" stroke-width="2" stroke-linejoin="round"/><path d="${lit}" fill="#b98a4e"/><path d="${d}" fill="none" stroke="${WOOD.deep}" stroke-width="2.4" stroke-linejoin="round"/>`;
}

/** The chart pieces as small toys (64 viewBox): star, lantern beacon, port, rock, berth. */
export function chartToy(kind, { lit = false, seed = 3 } = {}) {
  const box = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
  if (kind === 'hazard') return box(boulder(32, 33, 17, seed));
  if (kind === 'goal') {
    return box(`<circle cx="32" cy="32" r="17" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="32" cy="32" r="17" fill="none" stroke="${CHROME.ochre}" stroke-width="5"/>`
      + `<path d="M32 15V49" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="32" r="5.6" fill="${LAMP.core}" stroke="${INK}" stroke-width="2.4"/>`
      + `<path d="${dots([[18.5, 28, 2], [45.5, 36, 2]])}" fill="${LAMP.core}"/>`);
  }
  if (kind === 'beacon') {
    return box(`<path d="M24 14H40L44 20H20Z" fill="${BRASS.base}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
      + `<rect x="22" y="20" width="20" height="24" rx="4" fill="${lit ? LAMP.core : '#4a4232'}" stroke="${INK}" stroke-width="2.8"/>`
      + (lit ? `<rect x="26" y="24" width="12" height="16" rx="3" fill="${LAMP.glow}"/>` : `<path d="M28 24V40M36 24V40" stroke="${BRASS.base}" stroke-width="2"/>`)
      + `<rect x="19" y="44" width="26" height="6" rx="2" fill="${BRASS.lit}" stroke="${INK}" stroke-width="2.6"/><path d="M32 8V14" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`);
  }
  if (kind === 'start') {
    return box(`<circle cx="32" cy="32" r="15" fill="none" stroke="${INK}" stroke-width="2.6" stroke-dasharray="5 4"/><circle cx="32" cy="32" r="4" fill="${INK}"/>`);
  }
  return box(`<path d="${starPath(32, 32, 20, 4, 0.42)}" fill="${lit ? CHROME.ochre : '#f3dfa6'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="${starPath(32, 32, 12, 4, 0.5)}" fill="${lit ? LAMP.core : '#fbf1d2'}" opacity=".9" transform="rotate(45 32 32)"/>`);
}

/** Horizon as a little toy ship (64 viewBox, pointing right), for the chart and the voyage card. */
export function shipToy(who = AUDREY.id) {
  const trim = CREW_COLOR[who] || CHROME.sage;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">`
    + `<path d="M12 22L6 12H18L26 22ZM12 42L6 52H18L26 42Z" fill="${trim}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M10 24H40Q56 24 60 32Q56 40 40 40H10Z" fill="#f3ecdd" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + `<circle cx="42" cy="32" r="4.4" fill="${CHROME.sky}" stroke="${INK}" stroke-width="2.2"/>`
    + `<path d="M10 27Q2 32 10 37" fill="${LAMP.glow}" stroke="${BRASS.base}" stroke-width="2"/>`
    + `<path d="M16 28H32" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`;
}

/**
 * Navigation chart (viewBox 0 0 100 100): an old painted celestial chart on parchment with
 * engraved rings, a compass rose and a globe where there is room, dotted sepia links, current
 * arrows on one-way links, and each route inked in its flyer's colour (Audrey sage-gold, a
 * crewmate in theirs). Stars, rocks and lanterns are laid over it as buttons by the game.
 */
export function chartBoard(mission, paths = [], { owners = [], seed = 4, time = 'golden' } = {}) {
  const at = Object.fromEntries(mission.nodes.map((node) => [node.id, node]));
  const g = rng(seed);
  const edge = [];
  const side = (x0, y0, x1, y1) => {
    for (let i = 0; i < 10; i += 1) {
      const t = i / 10;
      edge.push([x0 + (x1 - x0) * t + (x1 === x0 ? (g() - 0.5) * 0.9 : 0), y0 + (y1 - y0) * t + (y1 === y0 ? (g() - 0.5) * 0.9 : 0)]);
    }
  };
  side(3, 3, 97, 3); side(97, 3, 97, 97); side(97, 97, 3, 97); side(3, 97, 3, 3);
  const sheet = `M${edge.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
  const defs = [
    rad('tkc-p', { cx: 0.42, cy: 0.4, r: 0.72, fx: 0.3, fy: 0.25 }, [[0, PARCH.hi], [0.5, PARCH.base], [0.82, PARCH.mid], [1, PARCH.edge]]),
    rad('tkc-globe', { fx: 0.35, fy: 0.3 }, [[0, '#dfe3cf'], [0.6, '#b8c2a8'], [1, '#8fa29a']]),
  ];
  const hour = tableLightOf(time);
  const panes = skylightPanes(hour.side);
  const [ax, ay] = hour.side === 0 ? [50, 6] : [hour.side > 0 ? 78 : 22, 14];
  defs.push(lin('tkc-sun', [ax, ay, panes.end[0], panes.end[1]], [[0, hour.color, hour.a], [0.7, hour.color, hour.a * 0.55], [1, hour.color, hour.a * 0.15]], true));
  const daylight = (hour.dim ? `<path d="${sheet}" fill="${WOOD.deep}" opacity="${hour.dim}"/>` : '')
    + `<path d="${panes.d}" fill="url(#tkc-sun)"/>`;
  const foxing = Array.from({ length: 6 }, () => circle(10 + g() * 80, 10 + g() * 80, 1.5 + g() * 3.5, PARCH.edge, ' opacity=".08"')).join('');
  const rings = [14, 27, 40].map((r) => circle(50, 50, r, 'none', ` stroke="${PARCH.ink}" stroke-width=".25" opacity=".3"`)).join('');
  const meridians = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return `M${n(50 + Math.cos(a) * 6)} ${n(50 + Math.sin(a) * 6)}L${n(50 + Math.cos(a) * 43)} ${n(50 + Math.sin(a) * 43)}`;
  }).join('');
  const border = `<rect x="6" y="6" width="88" height="88" fill="none" stroke="${PARCH.ink}" stroke-width=".45" opacity=".45"/><rect x="7.4" y="7.4" width="85.2" height="85.2" fill="none" stroke="${PARCH.ink}" stroke-width=".2" opacity=".4"/>`;
  const clearOf = (x, y, r) => mission.nodes.every((node) => Math.hypot(node.x - x, node.y - y) > r);
  const rose = clearOf(85, 86, 11) ? (() => {
    const cx = 85;
    const cy = 86;
    const R = 5.4;
    const long = [0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 2 - Math.PI / 2;
      const tip = [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
      const l = [cx + Math.cos(a - Math.PI / 2) * R * 0.2, cy + Math.sin(a - Math.PI / 2) * R * 0.2];
      const rr = [cx + Math.cos(a + Math.PI / 2) * R * 0.2, cy + Math.sin(a + Math.PI / 2) * R * 0.2];
      return `<path d="M${n(cx)} ${n(cy)}L${n(l[0])} ${n(l[1])}L${n(tip[0])} ${n(tip[1])}Z" fill="${PARCH.ink}" opacity=".7"/><path d="M${n(cx)} ${n(cy)}L${n(rr[0])} ${n(rr[1])}L${n(tip[0])} ${n(tip[1])}Z" fill="${CHROME.ochre}"/>`;
    }).join('');
    return circle(cx, cy, R * 0.7, 'none', ` stroke="${PARCH.ink}" stroke-width=".25" opacity=".5"`) + long + circle(cx, cy, 0.7, PARCH.ink);
  })() : '';
  const globe = clearOf(14, 86, 14) ? circle(14, 86, 7.6, 'url(#tkc-globe)', ` stroke="${PARCH.ink}" stroke-width=".5"`)
    + `<ellipse cx="14" cy="86" rx="3.2" ry="7.6" fill="none" stroke="${PARCH.ink}" stroke-width=".25" opacity=".6"/>`
    + `<path d="M10 84Q13 81 17 84Q15 88 11 87Z" fill="#9aa577" opacity=".75"/>` : '';
  const links = mission.links.map(([a, b, dir]) => {
    const A = at[a];
    const B = at[b];
    let out = `<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${PARCH.ink}" stroke-width=".6" stroke-dasharray=".2 1.6" stroke-linecap="round" opacity=".75"/>`;
    if (dir) {
      const ang = Math.atan2(B.y - A.y, B.x - A.x);
      for (const t of [0.4, 0.6]) {
        const cx = A.x + (B.x - A.x) * t;
        const cy = A.y + (B.y - A.y) * t;
        const p1 = [cx + Math.cos(ang + 2.5) * 2.6, cy + Math.sin(ang + 2.5) * 2.6];
        const p2 = [cx + Math.cos(ang - 2.5) * 2.6, cy + Math.sin(ang - 2.5) * 2.6];
        out += `<path d="M${n(p1[0])} ${n(p1[1])}L${n(cx)} ${n(cy)}L${n(p2[0])} ${n(p2[1])}" fill="none" stroke="${CHROME.sky}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    return out;
  }).join('');
  const inks = [];
  paths.forEach((path, r) => {
    for (let i = 1; i < path.length; i += 1) {
      const A = at[path[i - 1]];
      const B = at[path[i]];
      const who = owners[r]?.[i - 1] || AUDREY.id;
      const color = who === AUDREY.id ? CHROME.ochre : CREW_COLOR[who] || CHROME.sky;
      inks.push(`<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`);
    }
  });
  return `<svg class="sm-diagram tk-chart" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${defs.join('')}</defs>`
    + `<path d="${sheet}" fill="${WOOD.deep}" opacity=".45" transform="translate(1.2 1.6)"/>`
    + `<path d="${sheet}" fill="url(#tkc-p)"/>${foxing}`
    + `<path d="${sheet}" fill="none" stroke="${PARCH.burn}" stroke-width="1.4" opacity=".35"/>${daylight}`
    + `${rings}<path d="${meridians}" stroke="${PARCH.ink}" stroke-width=".18" opacity=".24"/>${border}`
    + `${rose}${globe}${links}${inks.join('')}</svg>`;
}

/* --------------------------------------------------------------- spacewalk */

/**
 * The spacewalk: a big sky over the planet's glowing limb, and the Horizon's hull curving
 * through the foreground like a shingled roof, with the limb glow mirrored along it. A brass
 * boom carries the plate slots (layout from walkLayout); brass hand-holds run under them.
 * Luke, the spacewalker, floats on his tether in the toys layer.
 */
export function paintHull({ time = 'dusk', width: W = 1000, height: H = 700, layout, seed = 21, id = 'tksw', layer = 'all', detail = 1 } = {}) {
  const p = palette(time);
  const defs = [];
  const out = [];
  const tdefs = [];
  const toys = [];
  const m = Math.min(W, H);
  out.push(nocturne(defs, p, { id: `${id}-s`, x: 0, y: 0, w: W, h: H, seed, moon: [0.14, 0.12], limb: 0.6, limbX: 0.66, stars: 70, station: false, layout: 'open', detail }));
  const hull = `M${n(-10)} ${n(H * 0.74)}Q${n(W * 0.34)} ${n(H * 0.6)} ${n(W * 0.78)} ${n(H + 10)}L${n(-10)} ${n(H + 10)}Z`;
  defs.push(lin(`${id}-hull`, [0, H * 0.62, W * 0.5, H], [[0, '#f3ead6'], [0.35, '#cdbf9f'], [0.75, '#7a5a3c'], [1, '#3a2418']], true));
  out.push(`<path d="${hull}" fill="url(#${id}-hull)" stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"/>`);
  defs.push(`<clipPath id="${id}-hc"><path d="${hull}"/></clipPath>`);
  const shingles = [];
  for (let k = 0; k < 5; k += 1) {
    const t = 0.05 + k * 0.05;
    shingles.push(`M${n(-10)} ${n(H * (0.74 + t))}Q${n(W * (0.34 - t * 0.6))} ${n(H * (0.6 + t))} ${n(W * (0.78 - t * 1.4))} ${n(H + 10)}`);
  }
  out.push(`<g clip-path="url(#${id}-hc)">`
    + `<path d="M${n(-10)} ${n(H * 0.76)}Q${n(W * 0.34)} ${n(H * 0.62)} ${n(W * 0.78)} ${n(H + 10)}" fill="none" stroke="${p.limb}" stroke-width="${n(m * 0.05)}" opacity=".35"/>`
    + `<path d="M${n(-10)} ${n(H * 0.745)}Q${n(W * 0.34)} ${n(H * 0.605)} ${n(W * 0.78)} ${n(H + 10)}" fill="none" stroke="${p.limbHot}" stroke-width="${n(m * 0.008)}" opacity=".8"/>`
    + `<path d="${shingles.join('')}" fill="none" stroke="${WOOD.mid}" stroke-width="${n(m * 0.004)}" opacity=".45"/>`
    + '</g>');
  out.push(`<path d="M${n(W * 0.02)} ${n(H * 0.7)}Q${n(W * 0.3)} ${n(H * 0.56)} ${n(W * 0.66)} ${n(H * 0.92)}" fill="none" stroke="${BRASS.base}" stroke-width="${n(m * 0.009)}" stroke-linecap="round"/>`);
  if (layout) {
    const { size, colX, rowY, slots, rungs, mast } = layout;
    const bx0 = mast.x - m * 0.02;
    const bx1 = Math.max(...colX) + size * 0.75;
    out.push(`<path d="M${n(mast.x - m * 0.012)} ${n(H * 0.66)}V${n(rowY[0])}M${n(mast.x + m * 0.012)} ${n(H * 0.66)}V${n(rowY[0])}" stroke="${BRASS.base}" stroke-width="${n(m * 0.007)}"/>`);
    const zig = [];
    for (let yy = H * 0.66, k = 0; yy > rowY[0] + m * 0.02; yy -= m * 0.03, k += 1) zig.push(`${k ? 'L' : 'M'}${n(mast.x + (k % 2 ? m * 0.012 : -m * 0.012))} ${n(yy)}`);
    out.push(`<path d="${zig.join('')}" fill="none" stroke="${BRASS.shade}" stroke-width="${n(m * 0.004)}"/>`);
    for (const rowAt of rowY) {
      out.push(rect(bx0, rowAt - m * 0.012, bx1 - bx0, m * 0.024, BRASS.base, ` rx="${n(m * 0.01)}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.003)}"`));
      out.push(rect(bx0, rowAt - m * 0.012, bx1 - bx0, m * 0.005, BRASS.hi, ' opacity=".6"'));
    }
    for (const spot of Object.values(slots)) {
      const k = size * 0.56;
      out.push(rect(spot.x - k, spot.y - k, k * 2, k * 2, '#221c12', ` rx="${n(k * 0.3)}" opacity=".85" stroke="${BRASS.lit}" stroke-width="${n(m * 0.005)}" stroke-dasharray="${n(k * 0.3)} ${n(k * 0.14)}"`));
    }
    if (rungs.length) {
      const y = rungs[0].y;
      out.push(`<path d="M${n(rungs[0].x - size * 0.6)} ${n(y)}H${n(rungs[rungs.length - 1].x + size * 0.6)}" stroke="${WOOD.deep}" stroke-width="${n(m * 0.016)}" stroke-linecap="round" opacity=".6"/>`);
      out.push(`<path d="M${n(rungs[0].x - size * 0.6)} ${n(y)}H${n(rungs[rungs.length - 1].x + size * 0.6)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.009)}" stroke-linecap="round"/>`);
      for (const rung of rungs) out.push(`<path d="M${n(rung.x)} ${n(rowY[rowY.length - 1] + size * 0.5)}V${n(y)}" stroke="${BRASS.shade}" stroke-width="${n(m * 0.006)}"/>`);
    }
    const dx = bx1;
    if (dx + m * 0.09 <= W) {
      toys.push(`<path d="M${n(dx)} ${n(rowY[0] - m * 0.09)}Q${n(dx + m * 0.07)} ${n(rowY[0])} ${n(dx)} ${n(rowY[0] + m * 0.09)}Z" fill="#efe4c8" stroke="${WOOD.deep}" stroke-width="${n(m * 0.004)}"/>`);
      toys.push(`<path d="M${n(dx + m * 0.03)} ${n(rowY[0])}H${n(dx + m * 0.08)}" stroke="${BRASS.base}" stroke-width="${n(m * 0.005)}"/>` + circle(dx + m * 0.08, rowY[0], m * 0.009, LAMP.core, ` stroke="${WOOD.deep}" stroke-width="${n(m * 0.003)}"`));
    }
    const figH = m * 0.2;
    tdefs.push(rad(`${id}-fh`, {}, [[0, LAMP.core, 0.45], [0.6, LAMP.glow, 0.15], [1, LAMP.glow, 0]]));
    if (!rungs.length) {
      const audreyX = Math.max(figH * 0.5, mast.x - m * 0.1);
      toys.push(ellipse(audreyX, H * 0.66 - figH * 0.5, figH * 0.6, figH * 0.62, `url(#${id}-fh)`));
      toys.push(figure(AUDREY.id, audreyX, H * 0.665, figH, { suit: true }));
    }
    const lukeX = Math.min(W - m * 0.09, W * 0.9);
    const lukeY = H * 0.9;
    toys.push(`<path d="M${n(W * 0.6)} ${n(H * 0.96)}Q${n(lukeX - m * 0.1)} ${n(H * 1.02)} ${n(lukeX)} ${n(lukeY - figH * 0.35)}" fill="none" stroke="${LAMP.core}" stroke-width="${n(m * 0.005)}" stroke-dasharray="${n(m * 0.012)} ${n(m * 0.008)}" opacity=".85"/>`);
    toys.push(ellipse(lukeX, lukeY - figH * 0.42, figH * 0.52, figH * 0.56, `url(#${id}-fh)`));
    toys.push(`<g transform="rotate(-12 ${n(lukeX)} ${n(lukeY)})">${figure('luke', lukeX, lukeY, figH * 0.8, { suit: true })}</g>`);
  }
  out.push(varnish(defs, p, id, 0, 0, W, H, 0.9));
  return layered(W, H, defs, out, tdefs, toys, layer);
}

/* ------------------------------------------------------------------ docking */

/** Painted sky behind the docking canvas (the WebGL or flat view draws over it, transparent). */
export function paintDock({ time = 'golden', width = 1000, height = 700, seed = 31, id = 'tkdk' } = {}) {
  return paintWindow({ time, width, height, seed, id, moon: [0.2, 0.16], limb: 0.72, limbX: 0.42, station: false, stars: 80, layout: 'open' });
}

/** Where the truss sits (stage px), so the view can keep the port from hiding behind it. */
export function trussBox(W, H, mirror = false) {
  const m = Math.min(W, H);
  const w = Math.min(W * 0.12, m * 0.16) + m * 0.08;
  const top = H - m * 0.22 - m * 0.06;
  return { x: mirror ? W - w : 0, y: top, w, h: H - top };
}

/**
 * A dark hull truss framing a lower corner of the docking view, the way Thoma frames a scene
 * with a leaning trunk (repoussoir). Low and short, on the side away from where the port first
 * shows (`mirror` puts it at the lower right). Static, drawn once, never tappable.
 */
export function paintTruss({ time = 'golden', width: W = 1000, height: H = 700, mirror = false } = {}) {
  const p = palette(time);
  const m = Math.min(W, H);
  const defs = [lin('tkt-beam', [0, 0, 1, 0], [[0, WOOD.deep], [0.7, WOOD.dark], [1, mix(WOOD.warm, p.limb, 0.25)]])];
  const beam = m * 0.04;
  const x0 = -m * 0.05;
  const y0 = H * 1.03;
  const x1 = Math.min(W * 0.12, m * 0.16);
  const y1 = H - m * 0.22;
  const ux = x1 - x0;
  const uy = y1 - y0;
  const len = Math.hypot(ux, uy);
  const nx = (-uy / len) * beam;
  const ny = (ux / len) * beam;
  const rail = (ox, oy) => `M${n(x0 + ox)} ${n(y0 + oy)}L${n(x1 + ox)} ${n(y1 + oy)}`;
  const braces = [];
  for (let k = 0; k < 5; k += 1) {
    const t0 = k / 5;
    const t1 = (k + 1) / 5;
    const a = [x0 + ux * t0, y0 + uy * t0];
    const b = [x0 + ux * t1 + nx * 2.2, y0 + uy * t1 + ny * 2.2];
    braces.push(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`);
  }
  const body = `<path d="${rail(0, 0)}" stroke="url(#tkt-beam)" stroke-width="${n(beam * 0.9)}" stroke-linecap="round"/>`
    + `<path d="${rail(nx * 2.2, ny * 2.2)}" stroke="${WOOD.deep}" stroke-width="${n(beam * 0.7)}" stroke-linecap="round"/>`
    + `<path d="${braces.join('')}" stroke="${WOOD.dark}" stroke-width="${n(beam * 0.3)}" stroke-linecap="round"/>`
    + `<path d="${rail(-nx * 0.35, -ny * 0.35)}" stroke="${p.limb}" stroke-width="${n(beam * 0.1)}" stroke-linecap="round" opacity=".55"/>`
    + `<path d="${dots(Array.from({ length: 5 }, (_, k) => [x0 + ux * ((k + 0.5) / 5), y0 + uy * ((k + 0.5) / 5), beam * 0.12]))}" fill="${BRASS.lit}"/>`;
  return svg(W, H, defs, mirror ? `<g transform="translate(${n(W)} 0) scale(-1 1)">${body}</g>` : body, 'tk-toys sm-truss');
}

/**
 * three.js lighting and material tokens per hour: one warm key from the light's side, a warm
 * hemisphere (cream sky, umber ground), a cream rim from behind, and fog for depth.
 */
export const DOCK_THREE = {
  golden: { ambient: [0x6b5a44, 0.34], hemi: [0xf6d9a0, 0x2f2418, 0.5], key: [0xffe2a8, 1.7, [-9, 4, 5]], rim: [0xfff0cf, 0.55, [5, 3, -9]], fog: 0x8f7e66, hull: 0xf3e6cc, trim: 0xe6d0a8, ring: 0xc49a48, fins: 0x9db08f, windows: 0xffdb90 },
  noon: { ambient: [0x8a8a80, 0.4], hemi: [0xf6ecd2, 0x3a3e37, 0.55], key: [0xfff6e0, 1.5, [-6, 9, 4]], rim: [0xffffff, 0.5, [5, 3, -9]], fog: 0xb7b8ac, hull: 0xf5eee0, trim: 0xe8d8bc, ring: 0xc4a050, fins: 0x9db08f, windows: 0xffe6a8 },
  dusk: { ambient: [0x5a3a34, 0.32], hemi: [0xf3ba82, 0x241a1c, 0.46], key: [0xffc890, 1.75, [9, 3, 4]], rim: [0xffe3bf, 0.6, [-5, 3, -9]], fog: 0x6e5256, hull: 0xf2e2c4, trim: 0xe6c99a, ring: 0xb8863a, fins: 0x96905e, windows: 0xffd07a },
  moon: { ambient: [0x5b4a30, 0.3], hemi: [0xe8d9a8, 0x2a2016, 0.42], key: [0xf6dfa6, 1.7, [-9, 6, 4]], rim: [0xfff1c6, 0.55, [5, 3, -9]], fog: 0x3a3320, hull: 0xefe4cc, trim: 0xe0cda6, ring: 0xb8913f, fins: 0x8f9a6e, windows: 0xffd98c },
  sunrise: { ambient: [0x7d7266, 0.36], hemi: [0xf8e2b0, 0x3e3f33, 0.5], key: [0xfff0cc, 1.7, [-9, 3, 4]], rim: [0xfff4dc, 0.6, [5, 3, -9]], fog: 0x9a8f80, hull: 0xf5ecda, trim: 0xe8d5b4, ring: 0xc49a48, fins: 0x9db08f, windows: 0xffdf96 },
};

/** Parallax for the static backdrop behind the moving docking camera: px of translateX. */
export function dockParallax(angle, width, base = Math.PI) {
  const k = width * 0.05;
  let d = angle - base;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.max(-k, Math.min(k, -d * k));
}

/* ------------------------------------------------------------------ motion */

/**
 * The moving layer: one thin lit cloud stratum drifting slowly across the sky box, and a few
 * twinkling glints. HTML, inside the stage, pointer-events none. Each piece animates only
 * transform or opacity on its own element. Reduced motion: the same pieces, still.
 */
export function paintDrift({ time = 'golden', width: W = 1000, height: H = 700, box, reduced = false, seed = 41, id = 'tkd' } = {}) {
  const p = palette(time);
  const b = box || { x: 0, y: 0, w: W, h: H };
  const g = rng(seed);
  const defs = [];
  const sw = b.w * 0.7;
  const sh = b.h * 0.22;
  // a thin far stratum drifting behind the main banks, just above the far range: cool, faint,
  // lifted toward the lit tone, never masked or clipped (it moves)
  const haze = { ...p, cloudFar: mix(p.cloudFar, p.cloudLit, 0.45), cool: mix(p.cool, p.skyLow, 0.5), cloudBelly: mix(p.cloudBelly, p.skyLow, 0.5) };
  const wisp = bank(defs, haze, { id: `${id}-w`, cx: sw * 0.5, cy: sh * 0.6, w: sw * 0.6, h: sh * 0.8, seed, count: 9, clumps: 2, light: [sw * 0.1, -sh * 2], reach: b.w * 1.2, squash: 2, rim: 0.4, opacity: 0.3, texture: false, tone: 'far', lift: 1.6, mask: false });
  const left = b.x + b.w * 0.14;
  const top = b.y + b.h * 0.58;
  const still = reduced ? ' tk-still' : '';
  const drift = `<div class="tk-drift${still}" style="left:${n(left)}px;top:${n(top)}px;width:${n(sw)}px;height:${n(sh)}px">`
    + `<svg viewBox="0 0 ${n(sw)} ${n(sh)}" width="100%" height="100%" style="overflow:visible" aria-hidden="true"><defs>${defs.join('')}</defs>${wisp}</svg></div>`;
  const glints = p.stars > 0.2 ? Array.from({ length: 6 }, (_, i) => {
    const x = b.x + b.w * (0.08 + g() * 0.84);
    const y = b.y + b.h * (0.06 + g() * 0.4);
    const s = 4 + g() * 4;
    return `<i class="tk-twinkle${still}" style="left:${n(x - s)}px;top:${n(y - s)}px;width:${n(s * 2)}px;height:${n(s * 2)}px;animation-delay:${n(-i * 1.3 - g() * 2)}s">`
      + `<svg viewBox="-1 -1 2 2" width="100%" height="100%" aria-hidden="true"><path d="${glint(0, 0, 1)}" fill="${p.star}"/></svg></i>`;
  }).join('') : '';
  return drift + glints;
}

/**
 * Celebration: light breaking through the clouds onto what Audrey just did. A soft shaft from the
 * light to the target and a warm pool there. Fades in and sweeps a few degrees.
 */
export function paintBeam({ time = 'golden', width: W = 1000, height: H = 700, from, to, reduced = false, id = 'tkb' } = {}) {
  const p = palette(time);
  const [fx, fy] = from || [W * 0.2, H * 0.12];
  const [tx, ty] = to || [W * 0.5, H * 0.6];
  const ang = Math.atan2(ty - fy, tx - fx);
  const len = Math.hypot(tx - fx, ty - fy) * 1.08;
  const spread = Math.min(W, H) * 0.16;
  const nx = Math.cos(ang + Math.PI / 2);
  const ny = Math.sin(ang + Math.PI / 2);
  const ex = fx + Math.cos(ang) * len;
  const ey = fy + Math.sin(ang) * len;
  const shaft = `M${n(fx + nx * spread * 0.12)} ${n(fy + ny * spread * 0.12)}L${n(ex + nx * spread)} ${n(ey + ny * spread)}L${n(ex - nx * spread)} ${n(ey - ny * spread)}L${n(fx - nx * spread * 0.12)} ${n(fy - ny * spread * 0.12)}Z`;
  const wide = `M${n(fx + nx * spread * 0.3)} ${n(fy + ny * spread * 0.3)}L${n(ex + nx * spread * 1.9)} ${n(ey + ny * spread * 1.9)}L${n(ex - nx * spread * 1.9)} ${n(ey - ny * spread * 1.9)}L${n(fx - nx * spread * 0.3)} ${n(fy - ny * spread * 0.3)}Z`;
  const defs = lin(`${id}-sh`, [fx, fy, ex, ey], [[0, mix(p.glowHot, '#fff3d6', 0.5), 0], [0.1, mix(p.glow, '#ffe7b0', 0.6), 0.55], [0.6, LAMP.warm, 0.3], [1, LAMP.warm, 0.08]], true)
    + rad(`${id}-pool`, {}, [[0, LAMP.core, 0.85], [0.45, LAMP.glow, 0.4], [1, LAMP.glow, 0]]);
  const still = reduced ? ' tk-still' : '';
  return `<div class="tk-beam${still}" style="transform-origin:${n(fx)}px ${n(fy)}px">`
    + `<svg viewBox="0 0 ${n(W)} ${n(H)}" width="100%" height="100%" aria-hidden="true"><defs>${defs}</defs>`
    + `<path d="${wide}" fill="url(#${id}-sh)" opacity=".45"/><path d="${shaft}" fill="url(#${id}-sh)" opacity=".8"/>${ellipse(tx, ty, spread * 1.92, spread * 1.02, `url(#${id}-pool)`)}</svg></div>`;
}

/** A small comet crossing the sky once, the way a bird crosses Thoma's skies. None when reduced. */
export function paintComet({ width: W = 1000, height: H = 700, y, reduced = false, id = 'tkcm' } = {}) {
  if (reduced) return '';
  const top = y ?? H * 0.16;
  return `<div class="tk-comet" style="top:${n(top)}px;--tk-run:${n(W * 1.25)}px"><svg viewBox="0 0 120 20" width="120" height="20" aria-hidden="true">`
    + `<defs><linearGradient id="${id}-tail" x1="0" x2="1"><stop offset="0" stop-color="${LAMP.glow}" stop-opacity="0"/><stop offset="1" stop-color="${LAMP.core}" stop-opacity=".9"/></linearGradient></defs>`
    + `<path d="M4 10 L106 7 A3 3 0 0 1 106 13 Z" fill="url(#${id}-tail)"/><circle cx="108" cy="10" r="3.2" fill="#fffbe8"/></svg></div>`;
}

/* ------------------------------------------------------------------ chrome */

/** Brass rank pin for the header (64 viewBox): bars centred; a captain's pin carries a star. `tag` keeps ids apart where two copies show at once. */
export function pinSvg(rank, tag = 'pin') {
  const defs = [];
  const body = medallion(defs, `tk${tag}-${rank}`, 32, 32, 22, rank);
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs>${defs.join('')}</defs>${body}</svg>`;
}

/**
 * A brass hand-wheel: oak rim, a lit brass ring, a walnut hub, and a highlight.
 * Shut lays a bar across the spokes. No filter; the shadow is a soft ellipse.
 */
export function valveIcon(shut) {
  const spokes = shut
    ? `<path d="M15 32H49" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`
    : `<path d="M32 15V49M15 32H49" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
      + `<path d="M32 15V49M15 32H49" stroke="${BRASS.lit}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">`
    + `<ellipse cx="32" cy="56" rx="18" ry="3.6" fill="${INK}" opacity=".18"/>`
    + `<circle cx="32" cy="32" r="26" fill="${WOOD.dark}"/>`
    + `<circle cx="32" cy="31" r="23" fill="${BRASS.base}"/>`
    + `<circle cx="32" cy="31" r="23" fill="none" stroke="${BRASS.lit}" stroke-width="3"/>`
    + `<path d="M16 20A18 18 0 0 1 30 11" fill="none" stroke="${BRASS.hi}" stroke-width="2.5" stroke-linecap="round"/>`
    + `<circle cx="32" cy="31" r="15" fill="${WOOD.mid}"/>`
    + `<circle cx="32" cy="31" r="15" fill="none" stroke="${BRASS.shade}" stroke-width="1.8"/>`
    + spokes
    + `<circle cx="32" cy="31" r="6.2" fill="${BRASS.lit}" stroke="${INK}" stroke-width="2.2"/>`
    + `<circle cx="30" cy="28.6" r="1.5" fill="${BRASS.hi}"/>`
    + `</svg>`;
}

const SAMPLE_FILL = { clay: CHROME.clay, sky: CHROME.sky, sage: CHROME.sage, ochre: CHROME.ochre, plain: '#EFE6D6' };

/** A paint dab in one colour: the label of a tray that sorts by colour. */
export function swatchSvg(color) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 36 C10 22 24 10 36 13 C50 16 56 28 50 40 C45 51 30 55 22 50 C18 47 16 42 14 36 Z" fill="${SAMPLE_FILL[color] || CHROME.birch}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 22 Q30 17 37 18" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></svg>`;
}

/** Dots for a counting tray (one to five). */
export function dotsSvg(count) {
  const places = { 1: [[32, 32]], 2: [[20, 32], [44, 32]], 3: [[14, 32], [32, 32], [50, 32]], 4: [[20, 20], [44, 20], [20, 44], [44, 44]], 5: [[18, 18], [46, 18], [32, 32], [18, 46], [46, 46]] }[count] || [];
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${places.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/>`).join('')}</svg>`;
}

/** Science and pattern shapes, bold enough to read at 56px, painted in a sample colour. */
export function shapeSvg(shape, color) {
  const edge = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"`;
  const fill = (fallback) => SAMPLE_FILL[color] || fallback;
  const ink = {
    round: `<circle cx="32" cy="32" r="17" fill="${fill(CHROME.sky)}" ${edge}/><path d="M22 26A12 12 0 0 1 30 18.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`,
    dot: `<circle cx="32" cy="32" r="11" fill="${fill(CHROME.birch)}" ${edge}/>`,
    point: `<path d="M32 10 L53 50 H11 Z" fill="${fill(CHROME.clay)}" ${edge}/><path d="M32 18L24 42" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`,
    star: `<path d="M32 7 L38 24 H55 L41 34 L47 52 L32 42 L17 52 L23 34 L9 24 H26 Z" fill="${fill(CHROME.ochre)}" ${edge}/>`,
    moon: `<path d="M40 13 A20 20 0 1 0 40 51 A24 24 0 0 1 40 13 Z" fill="${fill('#E6D5B8')}" ${edge}/>`,
    rock: `<path d="M14 40 L22 18 L40 13 L53 28 L47 51 L22 53 Z" fill="#8a6038" ${edge}/><path d="M22 18 L40 13 L34 30 L14 40 Z" fill="#c29256"/><path d="M14 40 L22 18 L40 13 L53 28 L47 51 L22 53 Z" fill="none" ${edge}/>`,
    ring: `<circle cx="32" cy="32" r="15" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="32" cy="32" r="15" fill="none" stroke="${fill(CHROME.ochre)}" stroke-width="3"/>`,
    bar: `<rect x="12" y="26" width="40" height="12" rx="3" fill="${fill(CHROME.sage)}" ${edge}/>`,
    leaf: `<path d="M12 52 C10 30 26 12 54 10 C56 36 38 54 12 52 Z" fill="${fill(CHROME.sage)}" ${edge}/><path d="M14 50 Q30 34 46 18" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${ink[shape] || ink.dot}</svg>`;
}
