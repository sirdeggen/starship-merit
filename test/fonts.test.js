import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..'); const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FONTS = ['orbitron-900', 'orbitron-700', 'space-grotesk-500', 'space-grotesk-700'];
test('the four fonts and both licences are in public/fonts and in the service worker list', () => {
  for (const f of FONTS) { assert.ok(fs.existsSync(path.join(ROOT, `public/fonts/${f}.woff2`)), f); assert.ok(read('public/sw.js').includes(`/fonts/${f}.woff2`), f); assert.ok(read('src/style.css').includes(`${f}.woff2`), f); }
  assert.ok(fs.existsSync(path.join(ROOT, 'public/fonts/OFL-Orbitron.txt')) && fs.existsSync(path.join(ROOT, 'public/fonts/OFL-SpaceGrotesk.txt')));
});
test('nothing still mentions Fredoka', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of [...walk(path.join(ROOT, 'src')), path.join(ROOT, 'index.html'), path.join(ROOT, 'public/sw.js'), path.join(ROOT, 'public/manifest.webmanifest')]) if (/\.(js|css|html|webmanifest)$/.test(f)) assert.ok(!/fredoka/i.test(fs.readFileSync(f, 'utf8')), f);
});
test('exactly one save key literal exists in the game', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const hits = walk(path.join(ROOT, 'src/games/starship-merit')).filter((f) => f.endsWith('.js')).flatMap((f) => [...read(path.relative(ROOT, f)).matchAll(/['"](sparkle-[a-z0-9:-]+)['"]/g)].map((m) => m[1])); assert.deepEqual(hits, ['sparkle-games:starship-merit']);
});
test('the manifest and page colours are the space-age ones', () => { const m = JSON.parse(read('public/manifest.webmanifest')); assert.equal(m.theme_color, '#0B1233'); assert.equal(m.background_color, '#05081C'); assert.ok(read('index.html').includes('content="#0B1233"')); });
