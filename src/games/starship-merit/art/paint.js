// Planet textures painted in code: pure pixel functions (the same seed gives the same picture), so a test can hash them.
import { fbm, mulberry32, smooth, mix, hex, mixRgb, clamp, makeCanvas } from './noise.js';

const KIND_SIZE = { moon: [1536, 768], phobos: [256, 128], titan: [256, 128], moonlet: [256, 128], earth: [1024, 512], ocean: [1024, 512], mars: [1024, 512], desert: [512, 256], rocky: [512, 256], saturn: [1024, 512], ringed: [1024, 512], jupiter: [768, 384] };
export const sizeOf = (kind) => KIND_SIZE[kind] || [512, 256];

const OCEAN_POLE = hex('#0E4C92'); const OCEAN_EQ = hex('#1B7FC4');
const GREEN = hex('#3E8E41'); const SAND = hex('#B8A261'); const ICE = hex('#F2F7FF');

function put(px, w, x, y, rgb, a = 1) {
  const i = (y * w + x) * 4;
  px[i] = mix(px[i], rgb[0], a); px[i + 1] = mix(px[i + 1], rgb[1], a); px[i + 2] = mix(px[i + 2], rgb[2], a); px[i + 3] = 255;
}

/** A crater with a shadowed inner wall on the sun side (upper left), a bright rim and a faint skirt of ejecta. */
function crater(px, w, h, cx, cy, r, dark = 0.35) {
  const skirt = r * 1.12 + Math.max(2, r * 0.3);
  for (let y = Math.max(0, Math.floor(cy - skirt - 1)); y <= Math.min(h - 1, Math.ceil(cy + skirt + 1)); y++) {
    for (let x = Math.floor(cx - skirt - 1); x <= Math.ceil(cx + skirt + 1); x++) {
      const dx = x - cx; const dy = y - cy; const d = Math.hypot(dx, dy); if (d > skirt) continue; const xx = ((x % w) + w) % w; const t = d / r;
      const sunSide = d > 0 ? -(dx + dy) / (d * 1.4142) : 0; // +1 on the side facing the sun
      if (t < 1) {
        put(px, w, xx, y, [60, 58, 54], dark * smooth(r, r * 0.45, d) * 0.85 + 0.06);
        if (t > 0.62 && r > 3) { const wall = smooth(0.62, 0.97, t); if (sunSide > 0) put(px, w, xx, y, [34, 32, 30], 0.5 * wall * sunSide); else put(px, w, xx, y, [255, 252, 240], 0.4 * wall * -sunSide); }
      } else if (t < 1.12) put(px, w, xx, y, [255, 255, 244], 0.55 * (1 - (t - 1) / 0.12) * (0.55 + 0.45 * Math.max(0, sunSide)));
      else put(px, w, xx, y, [240, 236, 225], 0.075 * (1 - (d - r * 1.12) / (skirt - r * 1.12)));
    }
  }
}

/** All the pixels of a planet's map (and, for Earth, its clouds and its city lights). */
export function paintPixels(kind, seed = 1) {
  const [w, h] = sizeOf(kind);
  const map = new Uint8ClampedArray(w * h * 4); const rnd = mulberry32(seed + 17);
  const f1raw = fbm(seed, 8); const warp = fbm(seed + 9, 4); const f1 = (x, y) => f1raw(x + 1.6 * (warp(x * 0.5, y * 0.5) - 0.5), y + 1.6 * (warp(x * 0.5 + 9, y * 0.5 + 3) - 0.5)); const f2 = fbm(seed + 31, 8); const f3 = fbm(seed + 77, 16);
  const out = { w, h, map, clouds: null, lights: null };
  const land = new Uint8Array(w * h);
  const pixel = (fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x / w, y / h, x, y); const i = (y * w + x) * 4; map[i] = c[0]; map[i + 1] = c[1]; map[i + 2] = c[2]; map[i + 3] = 255; } };
  if (kind === 'earth' || kind === 'ocean') {
    const wet = kind === 'ocean';
    pixel((u, v, x, y) => {
      const lat = Math.abs(v - 0.5) * 2; const n = f1(u * 8, v * 4); const fine = f3(u * 32, v * 16);
      const isLand = !wet ? n > 0.52 : n > 0.66;
      const sea = mixRgb(OCEAN_EQ, OCEAN_POLE, lat ** 1.4).map((c) => c * (0.94 + fine * 0.12));
      if (lat > 0.83) return mixRgb(isLand ? [200, 214, 220] : sea, ICE, smooth(0.83, 0.92, lat));
      if (!isLand) return sea;
      land[y * w + x] = 1;
      const belt = smooth(0.18, 0.34, lat) * (1 - smooth(0.46, 0.62, lat)) * (f2(u * 6, v * 5) > 0.45 ? 1 : 0.25);
      const base = mixRgb(GREEN, SAND, belt); const hill = f3(u * 24, v * 12);
      return base.map((c) => c * (0.82 + hill * 0.36));
    });
    const cl = new Uint8ClampedArray(w * h * 4); const f4 = fbm(seed + 5, 8);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = f4((x / w) * 8, (y / h) * 6); const a = smooth(0.5, 0.74, n); const i = (y * w + x) * 4; cl[i] = cl[i + 1] = cl[i + 2] = a * 255; cl[i + 3] = 255; }
    out.clouds = cl;
    const li = new Uint8ClampedArray(w * h * 4); li.fill(0);
    for (let i = 3; i < li.length; i += 4) li[i] = 255;
    let placed = 0;
    for (let tries = 0; tries < 9000 && placed < 400; tries++) {
      const x = Math.floor(rnd() * w); const y = Math.floor(h * 0.14 + rnd() * h * 0.7);
      if (!land[y * w + x]) continue;
      const near = land[y * w + ((x + 3) % w)] && land[y * w + ((x + w - 3) % w)] && land[(y + 3) * w + x] && land[(y - 3) * w + x];
      if (near && rnd() < 0.82) continue;
      const q = w > 600 ? 2 : 1; for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { if (q > 1 && Math.abs(dx) + Math.abs(dy) > 2) continue; const j = ((y + dy) * w + ((x + dx + w) % w)) * 4; const a = dx === 0 && dy === 0 ? 1 : 0.4; li[j] = 255 * a; li[j + 1] = 201 * a; li[j + 2] = 107 * a; }
      placed++;
    }
    out.lights = li;
  } else if (kind === 'moon' || kind === 'rocky' || kind === 'moonlet' || kind === 'phobos') {
    const tone = kind === 'phobos' ? hex('#8A7B6D') : kind === 'rocky' ? hex('#A59686') : hex('#B9B4A8');
    const mareC = kind === 'phobos' ? hex('#6A5C50') : hex('#55524E');
    const maria = []; for (let i = 0; i < 5; i++) maria.push([rnd(), 0.25 + rnd() * 0.5, 0.05 + rnd() * 0.09]);
    pixel((u, v) => {
      let m = 0; for (const [mx, my, mr] of maria) { let du = Math.abs(u - mx); du = Math.min(du, 1 - du); m = Math.max(m, smooth(mr * 1.3, mr * 0.5, Math.hypot(du * 2, v - my) / 1)); }
      const n = f1(u * 8, v * 4) * 0.5 + f3(u * 32, v * 16) * 0.5;
      return mixRgb(tone, mareC, m * (kind === 'rocky' ? 0.2 : 0.95)).map((c) => c * (0.82 + n * 0.36));
    });
    const [rw] = [w];
    for (let i = 0; i < (rw > 256 ? Math.round(300 * (w / 512) ** 1.3) : 90); i++) crater(map, w, h, rnd() * w, 6 + rnd() * (h - 12), (1.6 + 12 * rnd() ** 3.2) * (w / 512));
    if (kind === 'phobos') crater(map, w, h, w * 0.2, h * 0.45, 22, 0.55);
    if (kind === 'moon') for (let i = 0; i < 6; i++) crater(map, w, h, rnd() * w, 60 + rnd() * (h - 120), (14 + rnd() * 14) * (w / 1024), 0.4);
    if (kind === 'moon') { // one bright ray crater with twelve streaks
      const cx = w * 0.72; const cy = h * 0.62; crater(map, w, h, cx, cy, 5 * (w / 256), 0.1);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283 + rnd() * 0.2; const len = 18 + rnd() * 26; for (let t = 6; t < len; t++) { const x = Math.round(cx + Math.cos(a) * t); const y = Math.round(cy + Math.sin(a) * t * 0.7); if (y > 0 && y < h) put(map, w, ((x % w) + w) % w, y, [255, 255, 245], 0.28 * (1 - t / len)); } }
    }
  } else if (kind === 'mars' || kind === 'desert') {
    const base = kind === 'mars' ? hex('#B5532A') : hex('#C98A4A'); const dark = hex('#6B3220');
    const blobs = [[0.22, 0.45, 0.12], [0.58, 0.38, 0.1], [0.82, 0.58, 0.09]];
    pixel((u, v) => {
      let m = 0; for (const [bx, by, br] of blobs) { let du = Math.abs(u - bx); du = Math.min(du, 1 - du); m = Math.max(m, smooth(br * 1.4, br * 0.4, Math.hypot(du * 2, v - by))); }
      const n = f1(u * 8, v * 4) * 0.55 + f3(u * 28, v * 14) * 0.45; const lat = Math.abs(v - 0.5) * 2;
      let c = mixRgb(base, dark, m * 0.65).map((x) => x * (0.78 + n * 0.46));
      if (lat > 0.9) c = mixRgb(c, [250, 245, 240], smooth(0.9, 0.96, lat));
      return c;
    });
  } else if (kind === 'jupiter' || kind === 'gas') {
    const pal = kind === 'jupiter' ? ['#E9D5B0', '#C99A66', '#8B5A3C', '#F2EAD8', '#B97B4E'] : ['#BFD8E8', '#7FA6C8', '#4D74A6', '#E6F0F7', '#6E8FBE'].map((s) => s);
    const cols = pal.map(hex);
    pixel((u, v) => {
      const vv = v + 0.04 * f3(u * 3 * 4, v * 14) + 0.012 * Math.sin(u * 40 + v * 60);
      const band = Math.sin(vv * 38) * 0.5 + 0.5 + 0.5 * Math.sin(vv * 13 + 1); const idx = clamp(band * 0.5, 0, 0.999) * (cols.length - 1);
      const i0 = Math.floor(idx); const c = mixRgb(cols[i0], cols[Math.min(cols.length - 1, i0 + 1)], idx - i0);
      let col = c.map((x) => x * (0.92 + f1(u * 16, v * 24) * 0.14));
      if (kind === 'jupiter') { let du = Math.abs(u - 0.62); du = Math.min(du, 1 - du); const e = Math.hypot(du / 0.07, (v - 0.64) / 0.035); col = mixRgb(col, hex('#B84A2E'), smooth(1.15, 0.7, e)); if (e < 1.35 && e > 1.08) col = mixRgb(col, hex('#F4E6CF'), 0.3); }
      return col;
    });
  } else if (kind === 'saturn' || kind === 'ringed') {
    const a = hex('#E8D3A0'); const b = hex('#CBB07A');
    pixel((u, v) => { const t = Math.sin(v * 52 + f1raw(u * 2, v * 3) * 0.8) * 0.5 + 0.5; const pole = smooth(0.62, 1, Math.abs(v - 0.5) * 2); return mixRgb(mixRgb(a, b, t), hex('#9C8456'), pole * 0.55).map((x) => x * (0.8 + f1raw(u * 8, v * 14) * 0.24 + 0.1 * Math.sin(v * 118))); });
  } else if (kind === 'ice') {
    pixel((u, v) => { const n = f1(u * 8, v * 4); const crack = Math.abs(f3(u * 18, v * 9) - 0.5) < 0.018 ? 0.82 : 1; return mixRgb(hex('#DCEBF7'), hex('#9CC3E4'), n).map((x) => x * crack); });
  } else { // titan: orange haze
    pixel((u, v) => mixRgb(hex('#E0B050'), hex('#C2873A'), f1(u * 4, v * 6)).map((x) => x * (0.94 + 0.1 * Math.sin(v * 26))));
  }
  return out;
}

const toCanvas = (px, w, h) => { const c = makeCanvas(w, h); const g = c.getContext('2d'); if (g) { g.putImageData(new ImageData(px, w, h), 0, 0); } return c; };
const cache = new Map();
/** Canvases for the map, clouds and lights of a kind, painted once. */
export function paintPlanet(kind, seed = 1) {
  const key = `${kind}:${seed}`;
  if (!cache.has(key)) { const p = paintPixels(kind, seed); cache.set(key, { map: toCanvas(p.map, p.w, p.h), clouds: p.clouds && toCanvas(p.clouds, p.w, p.h), lights: p.lights && toCanvas(p.lights, p.w, p.h), w: p.w, h: p.h }); }
  return cache.get(key);
}
