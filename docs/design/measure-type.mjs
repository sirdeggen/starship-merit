// Measures every plate string and key label with the real fonts, and writes measured.json.
// node measure-type.mjs   (needs sparkle-studio/qa Playwright with Chrome, and the four woff2 files of section 6.2 unpacked in FONT_DIR)
// FONT_DIR defaults to the temp folder used while designing; set it to wherever `npm pack` was unpacked.
import { readFileSync, writeFileSync } from 'node:fs';
import * as S from './story.mjs';
import { LABELS, INNER, WIDE_LABELS } from './labels.mjs';
const QA = process.env.QA_DIR || '/Users/personal/git/sparkle-studio/qa';
const { chromium } = await import(`${QA}/node_modules/playwright/index.mjs`);
const FD = process.env.FONT_DIR || `${QA}/tmp/starship-merit/fonts/`;
const file = (pkg, name) => readFileSync(`${FD}x-fontsource-${pkg}-5.3.1.tgz/package/files/${name}`).toString('base64');
const fonts = { g500: file('space-grotesk', 'space-grotesk-latin-500-normal.woff2'), g700: file('space-grotesk', 'space-grotesk-latin-700-normal.woff2'), o700: file('orbitron', 'orbitron-latin-700-normal.woff2'), o900: file('orbitron', 'orbitron-latin-900-normal.woff2') };
const texts = new Set(); const walk = (o) => { if (typeof o === 'string') { if (/\s/.test(o)) texts.add(o); } else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.text) texts.add(o.text); else Object.entries(o).forEach(([k, v]) => { if (!['title', 'place', 'crew', 'id', 'name', 'gesture', 'truthSide', 'when', 'family'].includes(k)) walk(v); }); } };
for (const [k, v] of Object.entries(S)) if (k !== 'GROWNUPS') walk(v);
const b = await chromium.launch({ channel: 'chrome' });
try {
  const p = await b.newPage();
  await p.setContent(`<style>@font-face{font-family:G;font-weight:500;src:url(data:font/woff2;base64,${fonts.g500})}@font-face{font-family:G;font-weight:700;src:url(data:font/woff2;base64,${fonts.g700})}@font-face{font-family:O;font-weight:700;src:url(data:font/woff2;base64,${fonts.o700})}@font-face{font-family:O;font-weight:900;src:url(data:font/woff2;base64,${fonts.o900})}</style><canvas id=c></canvas>`);
  await p.evaluate(async () => { await Promise.all(['500 26px G', '700 15px G', '700 22px G', '700 28px O', '900 124px O', '700 44px O'].map((f) => document.fonts.load(f))); });
  const r = await p.evaluate(({ texts, LABELS, INNER, WIDE }) => {
    const ctx = document.getElementById('c').getContext('2d'); const w = (font, t, ls = 0) => { ctx.font = font; ctx.letterSpacing = ls + 'px'; return Math.round(ctx.measureText(t).width * 10) / 10; };
    return { plate26: Object.fromEntries(texts.map((t) => [t, w('500 26px G', t)])), hanging15: Object.fromEntries(LABELS.map((l) => [l, w('700 15px G', l, 0.9)])), inner15: Object.fromEntries(INNER.map((l) => [l, w('700 15px G', l, 0.9)])), wide22: Object.fromEntries(WIDE.map((l) => [l, w('700 22px G', l)])), title: { MERIT_124: w('900 124px O', 'MERIT'), STARSHIP_44_tracked15: w('700 44px O', 'STARSHIP', 15) } };
  }, { texts: [...texts], LABELS, INNER, WIDE: WIDE_LABELS });
  writeFileSync(new URL('./measured.json', import.meta.url), JSON.stringify(r, null, 1));
  const vals = Object.entries(r.plate26); const chars = vals.reduce((a, [t]) => a + t.length, 0); const px = vals.reduce((a, [, x]) => a + x, 0);
  console.log(`${vals.length} plate strings measured; average ${(px / chars).toFixed(2)} px a character at 26 px; widest ${Math.max(...vals.map(([, x]) => x))} px`);
  console.log('inner labels', JSON.stringify(r.inner15), 'widest hanging', Math.max(...Object.values(r.hanging15)), 'widest wide', Math.max(...Object.values(r.wide22)));
} finally { await b.close(); }
