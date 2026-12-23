// Small seeded helpers shared by every painter: the same seed always makes the same picture.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const hashSeed = (s) => {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
};

/** Tileable-in-x value noise on a lattice, smoothed; returns a function (x, y) -> 0..1. */
export function valueNoise(seed, period = 64) {
  const rnd = mulberry32(seed);
  const size = 256;
  const grid = new Float32Array(size * size);
  for (let i = 0; i < grid.length; i++) grid[i] = rnd();
  const at = (x, y) => grid[((y & 255) << 8) | (x & 255)];
  const sm = (t) => t * t * t * (t * (6 * t - 15) + 10);
  return (x, y) => {
    const xi = Math.floor(x); const yi = Math.floor(y);
    const tx = sm(x - xi); const ty = sm(y - yi);
    const px = period > 0 ? ((xi % period) + period) % period : xi;
    const px1 = period > 0 ? (((xi + 1) % period) + period) % period : xi + 1;
    const a = at(px, yi); const b = at(px1, yi); const c = at(px, yi + 1); const d = at(px1, yi + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}

/** Fractal noise (5 octaves, lacunarity 2, gain 0.5), tileable across x when `period` is a power of two. */
export function fbm(seed, period = 8, octaves = 5) {
  const layers = [];
  for (let o = 0; o < octaves; o++) layers.push(valueNoise(seed + o * 101, period * 2 ** o));
  return (x, y) => {
    let sum = 0; let amp = 0.5; let norm = 0; let f = 1;
    for (let o = 0; o < octaves; o++) { sum += amp * layers[o](x * f, y * f); norm += amp; amp *= 0.5; f *= 2; }
    return sum / norm;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** A canvas, or a plain stand-in when there is no DOM (tests). */
export function makeCanvas(w, h) {
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  return { width: w, height: h, getContext: () => null };
}
