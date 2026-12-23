// Space as backdrop: seeded star layers that drift, fractal nebulae, a vignette. Same seed, same sky.
import { mulberry32, fbm, smooth, hex, mixRgb, makeCanvas } from './noise.js';

/** One star layer: `count` stars of `size` px, drawn twice side by side so a slow drift can loop. */
export function starLayer(seed, w, h, { count, size, glint = false, dpr = 1 }) {
  const c = makeCanvas(Math.round(w * 2 * dpr), Math.round(h * dpr)); const g = c.getContext('2d'); if (!g) return c;
  const rnd = mulberry32(seed); g.scale(dpr, dpr);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w; const y = rnd() * h; const warm = rnd(); const a = 0.55 + rnd() * 0.45;
    const col = warm > 0.85 ? '#FFC9A0' : warm > 0.7 ? '#BFE6FF' : '#F4E9CE';
    for (const off of [0, w]) {
      g.globalAlpha = a; g.fillStyle = col;
      if (size <= 1) g.fillRect(x + off, y, 1, 1);
      else { g.beginPath(); g.arc(x + off, y, size / 2, 0, 6.2832); g.fill(); }
      if (glint) { g.globalAlpha = a * 0.7; g.strokeStyle = '#F4E9CE'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + off - 6, y); g.lineTo(x + off + 6, y); g.moveTo(x + off, y - 6); g.lineTo(x + off, y + 6); g.stroke(); }
    }
  }
  return c;
}

const nebulaCache = new Map();
/** A 256 x 256 cloud of glow: fractal noise through a three-stop gradient. Returned as a data URL. */
export function nebulaUrl(seed, a = '#6A4CC0', b = '#C2417D', c = '#2FD3E6') {
  const key = `${seed}${a}${b}${c}`; if (nebulaCache.has(key)) return nebulaCache.get(key);
  const cv = makeCanvas(256, 256); const g = cv.getContext('2d'); if (!g) return '';
  const img = g.createImageData(256, 256); const f = fbm(seed, 4); const cols = [hex(a), hex(b), hex(c)];
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const n = f((x / 256) * 4, (y / 256) * 4); const t = Math.min(1, Math.max(0, (n - 0.2) / 0.8));
    const col = t < 0.55 ? mixRgb(cols[0], cols[1], t / 0.55) : mixRgb(cols[1], cols[2], (t - 0.55) / 0.45);
    const edge = Math.min(x, y, 255 - x, 255 - y) / 64; const al = smooth(0.35, 0.8, n) * 0.55 * Math.min(1, edge);
    const i = (y * 256 + x) * 4; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = al * 255;
  }
  g.putImageData(img, 0, 0); const url = cv.toDataURL('image/png'); nebulaCache.set(key, url); return url;
}

/**
 * The backdrop element: gradient sky, nebulae, three drifting star layers, vignette.
 * opts: { seed, w, h, sky: [top, bottom], neb: [{ x, y, size, a, b, c, o }], dpr, drift }
 */
export function spaceBackdrop(el, { seed = 1, w, h, sky = ['#05081C', '#0B1233'], neb = [], dpr = 1, drift = true, density = 1 }) {
  el.style.background = `linear-gradient(180deg, ${sky[0]}, ${sky[1]})`;
  for (const [i, n] of neb.entries()) {
    const d = document.createElement('div'); d.className = 'neb'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, { left: `${n.x - n.size / 2}px`, top: `${n.y - n.size / 2}px`, width: `${n.size}px`, height: `${n.size}px`, backgroundImage: `url(${nebulaUrl(seed + i * 13, n.a, n.b, n.c)})`, opacity: n.o ?? 0.9, animationDelay: `${-i * 7}s` });
    el.append(d);
  }
  const layers = [[140, 1, 340, false], [50, 2, 150, false], [14, 3, 70, true]];
  layers.forEach(([count, size, secs, glint], i) => {
    const cv = starLayer(seed * 7 + i, w, h, { count: Math.round(count * density * (w * h) / (1024 * 768)), size, glint, dpr });
    const c = document.createElement('div'); c.className = `stars s${i}`; c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { width: `${w * 2}px`, height: `${h}px`, backgroundImage: `url(${cv.toDataURL('image/png')})`, animationDuration: `${secs * (w / 1024)}s` });
    if (!drift) c.style.animation = 'none';
    el.append(c);
  });
  const v = document.createElement('div'); v.className = 'vignette'; el.append(v);
}
