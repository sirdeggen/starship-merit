import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, r, g, b, a) {
  if (a <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  const sa = a / 255;
  const da = img.data[i + 3] / 255;
  const out = sa + da * (1 - sa);
  if (out <= 0) return;
  img.data[i] = (r * sa + img.data[i] * da * (1 - sa)) / out;
  img.data[i + 1] = (g * sa + img.data[i + 1] * da * (1 - sa)) / out;
  img.data[i + 2] = (b * sa + img.data[i + 2] * da * (1 - sa)) / out;
  img.data[i + 3] = out * 255;
}

// The icon: Saturn as a cream disc with a tilted orange ring, a cyan four-point star and a sunflower dot, on Midnight.
// Drawn by evaluating the picture at every pixel (3 x 3 samples each), so edges are smooth and nothing is imported.
const VOID = [5, 8, 28]; const MIDNIGHT = [11, 18, 51]; const INK = [10, 16, 48]; const CREAM = [244, 233, 206]; const CREAM_SHADE = [217, 201, 163];
const ORANGE = [255, 106, 31]; const CYAN = [47, 211, 230]; const SUN = [255, 201, 60]; const BAND = [203, 176, 122];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** One sample of the picture at (u, v) in 0..1: [r, g, b, a] with a in 0..1. */
function sample(u, v, maskable) {
  const rr = 0.22; let inside = true;
  if (!maskable) { const cx = Math.min(Math.max(u, rr), 1 - rr); const cy = Math.min(Math.max(v, rr), 1 - rr); inside = Math.hypot(u - cx, v - cy) <= rr; }
  if (!inside) return [0, 0, 0, 0];
  const k = maskable ? 0.74 : 1; const x = (u - 0.5) / k; const y = (v - 0.5) / k; // the maskable icon keeps its art inside the safe zone
  let c = mix(MIDNIGHT, VOID, Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 1.5));
  if (!maskable && Math.hypot(u - (0.5 - 0.5 * 0.0), v - 0.5) > 0.0) { const lip = Math.min(u, v, 1 - u, 1 - v); if (lip < 0.02 && lip > 0.008) c = mix(c, CYAN, 0.7); }
  // a cyan four-point star at the upper left
  const sx = x + 0.28; const sy = y + 0.26; const sr = 0.14; if (Math.abs(sx) ** 0.55 + Math.abs(sy) ** 0.55 < sr ** 0.55) c = CYAN; else if (Math.abs(sx) ** 0.55 + Math.abs(sy) ** 0.55 < (sr * 1.3) ** 0.55) c = mix(c, CYAN, 0.25);
  // the ring and the disc; the back of the ring passes behind the disc, the front in front
  const th = (22 * Math.PI) / 180; const rx = x * Math.cos(th) + y * Math.sin(th); const ry = -x * Math.sin(th) + y * Math.cos(th); const A = 0.44; const B = 0.13; const e = Math.hypot(rx / A, ry / B);
  const discR = 0.28; const d = Math.hypot(x, y); const ringIn = Math.abs(e - 1) < 0.1; const ringInk = Math.abs(e - 1) < 0.1 + 0.07;
  const paintRing = () => { if (ringInk) c = INK; if (ringIn) c = mix(ORANGE, [255, 163, 92], Math.max(0, -ry / B) * 0.4); };
  if (ry < 0) paintRing();
  if (d < discR + 0.018) c = INK;
  if (d < discR) { const lit = Math.max(0, 1 - Math.hypot(x + 0.09, y + 0.1) / 0.5); c = mix(CREAM_SHADE, CREAM, Math.min(1, lit * 1.2 + 0.2)); if (Math.abs(y - 0.05) < 0.016 || Math.abs(y + 0.07) < 0.012) c = mix(c, BAND, 0.9); }
  if (ry >= 0) paintRing();
  // a sunflower dot at the lower right
  if (Math.hypot(x - 0.3, y - 0.3) < 0.05) c = SUN; else if (Math.hypot(x - 0.3, y - 0.3) < 0.065) c = INK;
  return [c[0], c[1], c[2], 1];
}

function render(size, maskable) {
  const img = create(size, size); const n = 3;
  for (let py = 0; py < size; py += 1) for (let px = 0; px < size; px += 1) {
    let r = 0; let g = 0; let b = 0; let a = 0;
    for (let sy = 0; sy < n; sy += 1) for (let sx = 0; sx < n; sx += 1) { const s = sample((px + (sx + 0.5) / n) / size, (py + (sy + 0.5) / n) / size, maskable); r += s[0] * s[3]; g += s[1] * s[3]; b += s[2] * s[3]; a += s[3]; }
    if (a > 0) blend(img, px, py, r / a, g / a, b / a, (a / (n * n)) * 255);
  }
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
