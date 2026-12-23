import test from 'node:test';
import assert from 'node:assert/strict';
import { figure, pip } from '../src/games/starship-merit/art/figure.js';
import { CAST } from '../src/cast.js';

const WHO = ['audrey', 'mia', 'luke', 'mommy', 'daddy']; const STATES = ['idle', 'glad', 'thinking', 'point', 'carry', 'wave', 'hips'];
test('no figure uses a picture or reaches outside the page', () => { for (const w of WHO) for (const s of STATES) for (const suit of [false, true]) { const svg = figure(w, s, { suit }); assert.ok(!/<image|href=|url\(http|@import/.test(svg), `${w} ${s}`); assert.ok(svg.startsWith('<svg')); } for (const s of ['idle', 'glad', 'thinking', 'point', 'sleepy']) assert.ok(!/<image|href=/.test(pip(s))); });
test('Audrey is the same girl everywhere: her hair colour, one ponytail, round eyes and no lashes', () => {
  for (const s of STATES) { const svg = figure('audrey', s); assert.ok(svg.includes(CAST.audrey.hair)); assert.equal((svg.match(/class="tail"/g) || []).length, 1); assert.ok(svg.includes('<ellipse cx="84" cy="98" rx="5.5" ry="7"')); assert.ok(!/lash/i.test(svg)); }
});
test('the helmet is clear and holds her face and the whole short ponytail', () => {
  const svg = figure('audrey', 'idle', { suit: true }); assert.ok(svg.includes('r="60" fill="rgba(180,230,255,.14)"')); const m = /M130 66 Q152 70 150 100 Q148 126 134 134 Q140 108 128 90 Z/.exec(svg); assert.ok(m);
  for (const [x, y] of [[130, 66], [152, 70], [150, 100], [148, 126], [134, 134], [140, 108], [128, 90]]) assert.ok(Math.hypot(x - 100, y - 92) <= 62, `${x},${y}`);
  assert.ok(!svg.includes('class="tail"'));
});
test('everyone wears long sleeves and trousers: no bare skin beyond face and hands', () => { for (const w of WHO) { const svg = figure(w, 'glad'); assert.ok(!/bare|bikini/i.test(svg)); assert.ok(svg.includes('stroke-width="26"')); } });
