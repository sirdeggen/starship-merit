import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { MISSIONS, VOYAGES, bridgeTime } from '../src/games/starship-merit/catalog.js';
import { chartStart } from '../src/games/starship-merit/chart.js';
import { reachedNodes } from '../src/games/starship-merit/flow.js';
import { layoutFor, walkLayout } from '../src/games/starship-merit/layout.js';
import * as kit from '../src/games/starship-merit/painting.js';

const SIZES = [[734, 630], [722, 778], [843, 606], [1076, 886]];
const css = readFileSync(new URL('../src/games/starship-merit/game.css', import.meta.url), 'utf8');

function scenes(W, H, time) {
  const walk = MISSIONS.find((mission) => mission.id === 'long-walk');
  return {
    window: kit.paintWindow({ time, width: W, height: H }),
    bridge: kit.paintBridge({ time, width: W, height: H, pins: ['cadet', 'ensign'] }),
    bridgeBack: kit.paintBridge({ time, width: W, height: H, layer: 'back' }),
    bridgeToys: kit.paintBridge({ time, width: W, height: H, layer: 'toys', pins: ['cadet', 'captain'], doorOpen: true }),
    deck: kit.paintDeck({ time, width: W, height: H, voyages: [true, true, false, false] }),
    engineering: kit.paintRoom({ room: 'engineering', time, width: W, height: H, avoid: { x: 0, y: 0, w: Math.min(W, H), h: Math.min(W, H) } }),
    navigation: kit.paintRoom({ room: 'navigation', time, width: W, height: H }),
    science: kit.paintRoom({ room: 'science', time, width: W, height: H }),
    log: kit.paintRoom({ room: 'log', time, width: W, height: H }),
    hull: kit.paintHull({ time, width: W, height: H, layout: walkLayout(walk, W, H) }),
    dock: kit.paintDock({ time, width: W, height: H }),
    truss: kit.paintTruss({ time, width: W, height: H }),
  };
}

function checkSvg(name, s) {
  assert.ok(!/<filter|filter=|feGaussian|feTurbulence/.test(s), `${name}: no filters`);
  assert.equal((s.match(/<svg/g) || []).length, (s.match(/<\/svg>/g) || []).length, `${name}: balanced svg`);
  const ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${name}: unique ids`);
  for (const [, ref] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), `${name}: url(#${ref}) is defined`);
  assert.ok(!/NaN|undefined|Infinity/.test(s), `${name}: no NaN/undefined`);
}

test('every scene, hour and iPad stage size paints clean, filter-free SVG within budget', () => {
  for (const time of kit.TIMES) {
    for (const [W, H] of SIZES) {
      for (const [name, s] of Object.entries(scenes(W, H, time))) {
        checkSvg(`${name}/${time}/${W}x${H}`, s);
        const nodes = (s.match(/<(?!\/)[a-zA-Z]/g) || []).length;
        assert.ok(nodes < 800, `${name}/${time}: ${nodes} nodes`);
        assert.ok(s.length < 70000, `${name}/${time}: ${s.length} bytes`);
      }
    }
  }
});

test('each voyage keeps its own hour and the captain sees the sunrise', () => {
  const hours = VOYAGES.map((voyage) => voyage.time);
  assert.deepEqual(hours, ['golden', 'noon', 'dusk', 'moon']);
  for (const hour of hours) assert.ok(kit.PALETTES[hour], hour);
  assert.equal(bridgeTime('captain'), 'sunrise');
  const skies = kit.TIMES.map((time) => kit.paintWindow({ time, width: 400, height: 300 }));
  assert.equal(new Set(skies).size, kit.TIMES.length, 'every hour looks different');
  assert.ok(kit.PALETTES.dusk.twin, 'twin suns at dusk');
  const [, sunY] = kit.lightFor('sunrise', [0.2, 0.2], 0.74);
  assert.ok(sunY > 0.7, 'the sunrise sits on the limb');
  for (const p of Object.values(kit.PALETTES)) {
    for (const [key, value] of Object.entries(p)) if (typeof value === 'string' && value.startsWith('#')) assert.match(value, /^#[0-9a-f]{6}$/i, key);
  }
});

test('painting is deterministic, so the canvas cache can trust a key', () => {
  assert.equal(kit.paintBridge({ width: 800, height: 600 }), kit.paintBridge({ width: 800, height: 600 }));
  assert.notEqual(kit.paintWindow({ seed: 1 }), kit.paintWindow({ seed: 2 }));
});

test('back and toys layers split the scenes; toys hold the crisp pieces', () => {
  const toys = kit.paintBridge({ width: 800, height: 600, layer: 'toys', pins: ['cadet'] });
  const back = kit.paintBridge({ width: 800, height: 600, layer: 'back', pins: ['cadet'] });
  assert.ok(toys.includes('tk-toys') && toys.length < 8000);
  assert.ok(!back.includes('-med)'), 'pins are not in the back layer');
  const deckToys = kit.paintDeck({ width: 800, height: 600, layer: 'toys', voyages: [true] });
  assert.ok(deckToys.includes('-med)'), 'a finished voyage lights its medal');
});

test('cloud banks stand on soft flat bases, brushed inside the cloud, never a filter', () => {
  for (const time of kit.TIMES) {
    const sky = kit.paintWindow({ time, width: 900, height: 600 });
    assert.match(sky, /clip-path="url\(#[^)]+-c\)" fill="none"[^>]+opacity="\.12"\/>/, `${time}: dry-brush strokes stay inside the lit tops`);
    assert.match(sky, /<mask id="[^"]+-m" maskUnits="userSpaceOnUse"/, `${time}: banks melt into a flat base`);
    assert.match(sky, /opacity="\.14"\/>/, `${time}: a dark wisp under a belly`);
    assert.ok(!/stroke-dasharray="[^"]+" opacity="\.4"/.test(sky), `${time}: no loose white ticks in open sky`);
  }
});

test('puzzle boards render every flow and chart job, rocks and all', () => {
  const all = MISSIONS.flatMap((mission) => (mission.kind === 'medley' ? mission.steps : [mission]));
  for (const mission of all.filter((item) => item.kind === 'flow')) {
    for (const plate of [0.84, 0.6]) {
      const s = kit.flowBoard(mission, mission.startBlocked || [], reachedNodes(mission, mission.startBlocked || []), { plate });
      checkSvg(mission.id || mission.who, s);
      assert.ok(s.includes('viewBox="0 0 100 100"'));
    }
  }
  for (const mission of all.filter((item) => item.kind === 'chart')) {
    const s = kit.chartBoard(mission, chartStart(mission).paths);
    checkSvg(mission.id || mission.who, s);
  }
  for (const kind of ['safe', 'hazard', 'goal', 'beacon', 'start']) checkSvg(kind, kit.chartToy(kind, { lit: true }));
  checkSvg('ship', kit.shipToy('mommy'));
});

test('pins, faces, shapes and wheels are clean toys', () => {
  for (const rank of ['cadet', 'ensign', 'lieutenant', 'commander', 'captain']) checkSvg(rank, kit.pinSvg(rank));
  // The header, the log and the new-pin card can show the same pin at once: their ids stay apart.
  const ids = (svg) => [...svg.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  const header = ids(kit.pinSvg('ensign'));
  assert.ok(header.length);
  for (const tag of ['logpin', 'newpin']) {
    const copy = ids(kit.pinSvg('ensign', tag));
    assert.ok(copy.length && copy.every((id) => !header.includes(id)), tag);
  }
  assert.equal((kit.pinSvg('commander').match(/stroke-linecap="round"/g) || []).length >= 1, true);
  for (const id of ['audrey', 'daddy', 'mommy', 'mia', 'luke']) {
    const face = kit.bust(id);
    checkSvg(id, face);
    assert.match(face, /#fff6e4/, `${id} eyes have a catch-light`);
  }
  const moon = kit.shapeSvg('moon');
  assert.match(moon, /A20 20 0 1 0 40 51 A24 24 0 0 1 40 13/, 'the moon is a filled crescent');
  for (const color of ['clay', 'sky', 'sage', 'ochre']) assert.match(kit.shapeSvg('round', color), new RegExp(kit.CHROME[color]));
  checkSvg('open', kit.valveIcon(false));
  checkSvg('shut', kit.valveIcon(true));
});

test('the spacewalk hull follows the plate layout on every stage', () => {
  const walk = MISSIONS.find((mission) => mission.id === 'bow-lamp');
  for (const [w, h] of [[1024, 768], [768, 1024], [1133, 744]]) {
    const { stage } = layoutFor(w, h);
    const layout = walkLayout(walk, stage.w, stage.h);
    const s = kit.paintHull({ width: stage.w, height: stage.h, layout, layer: 'back' });
    checkSvg(`hull ${w}`, s);
    const frames = (s.match(/stroke-dasharray/g) || []).length;
    assert.ok(frames >= walk.panels.length, 'a dashed frame per slot');
  }
});

test('motion: only transform and opacity animate, and reduced motion shows the end', () => {
  const frames = [...css.matchAll(/@keyframes [\w-]+\s*\{((?:[^{}]*\{[^}]*\})*)\s*\}/g)];
  assert.ok(frames.length >= 6);
  for (const [, body] of frames) {
    for (const [, prop] of body.matchAll(/([a-z-]+)\s*:/g)) assert.ok(['transform', 'opacity'].includes(prop), `animates ${prop}`);
  }
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.doesNotMatch(css, /filter\s*:\s*(?!none)/, 'no CSS filters');
  assert.equal(kit.paintComet({ reduced: true }), '');
  assert.ok(kit.paintDrift({ reduced: true }).includes('tk-still'));
  assert.ok(kit.paintBeam({ reduced: true }).includes('tk-still'));
});

test('every game\'s CSS loads at boot, so Merit\'s state classes and keyframe names stay its own', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selectors] of rules.matchAll(/([^{};@]+)\{/g)) {
    for (const selector of selectors.split(',').map((part) => part.trim())) {
      assert.doesNotMatch(selector, /^\.is-/, `unscoped ${selector}`);
    }
  }
  const owner = new Map();
  const gamesDir = new URL('../src/games/', import.meta.url);
  for (const file of readdirSync(gamesDir, { recursive: true }).filter((name) => name.endsWith('.css'))) {
    const game = file.split(/[\\/]/)[0];
    for (const [, name] of readFileSync(new URL(file, gamesDir), 'utf8').matchAll(/@keyframes\s+([\w-]+)/g)) {
      assert.ok(!owner.has(name) || owner.get(name) === game, `@keyframes ${name} in ${owner.get(name)} and ${game}`);
      owner.set(name, game);
    }
  }
});

test('every crew face keeps readable eyes and a smile on its own skin', () => {
  for (const id of ['audrey', 'daddy', 'mommy', 'mia', 'luke']) {
    const { skin } = kit.TOY[id];
    const ink = kit.faceInk(skin);
    assert.ok(kit.contrast(ink.white || ink.pupil, skin) >= 3, `${id}: eyes stand out from the skin`);
    assert.ok(kit.contrast(ink.smile, skin) >= 3, `${id}: the smile stands out from the skin`);
    if (ink.white) assert.ok(kit.contrast(ink.pupil, ink.white) >= 3, `${id}: pupils read on the eye-whites`);
    assert.ok(kit.bust(id).includes(ink.smile), `${id}: the bust uses its smile ink`);
  }
});

test('the hour chips draw a real crescent and a noon sun', async () => {
  const { hourChip } = await import('../src/games/starship-merit/art.js');
  const moon = hourChip('moon');
  const [, x0, y0, r1, x1, y1, r2] = moon.match(/M([\d.]+) ([\d.]+) A([\d.]+) [\d.]+ 0 1 0 ([\d.]+) ([\d.]+) A([\d.]+)/).map(Number);
  const half = Math.hypot(x1 - x0, y1 - y0) / 2;
  assert.ok(r1 > half && r2 > half && r2 !== r1, 'two different arcs, so the crescent has area');
  assert.match(hourChip('noon'), /stroke-linecap="round"/, 'the noon chip has rays');
  assert.equal(new Set(kit.TIMES.map((time) => hourChip(time))).size, kit.TIMES.length);
});

test('the chart room shows its voyage\'s hour, and the room keeps out from under the chart', () => {
  const debris = MISSIONS.find((mission) => mission.id === 'debris-field');
  const boards = kit.TIMES.map((time) => kit.chartBoard(debris, chartStart(debris).paths, { time }));
  assert.equal(new Set(boards).size, kit.TIMES.length, 'every hour lights the chart its own way');
  for (const board of boards) checkSvg('chart', board);
  assert.ok(kit.TABLE_LIGHT.moon.dim > 0 && !kit.TABLE_LIGHT.noon.dim, 'the moon dims the paper, noon does not');
  const W = 734;
  const H = 630;
  const avoid = { x: 64, y: 12, w: 606, h: 606 };
  const room = kit.paintRoom({ room: 'navigation', time: 'moon', width: W, height: H, avoid });
  checkSvg('nav room', room);
  assert.ok(!room.includes('-lglass'), 'the lantern is not cut by the chart edge');
  const [lx, ly] = kit.chartLight('dusk');
  assert.ok(lx > 50 && ly < 20, 'dusk light comes in from the right');
  const [sx, sy] = kit.roomLight({ room: 'science', width: W, height: H, avoid: { x: 250, y: 100, w: 240, h: 400 } });
  assert.ok(sy < H * 0.2 && (sx + 90 < 250 || sx - 90 > 490), 'the lab window moves aside for a crewmate');
});

test('merit and voyage skies keep their light clear of the page, with a foreground frame', () => {
  for (const time of kit.TIMES) {
    const plain = kit.paintWindow({ time, width: 734, height: 630, frame: true, light: [0.2, 0.14], limb: 0.8 });
    checkSvg(`merit ${time}`, plain);
    assert.ok(plain.includes('-fr-hull'), `${time}: a hull edge frames the lower corner`);
    const rank = kit.paintWindow({ time, width: 734, height: 630, frame: true, limb: 0.3, moon: [0.2, 0.14] });
    checkSvg(`rank ${time}`, rank);
  }
  const [, sunY] = kit.lightFor('sunrise', [0.2, 0.14], 0.3);
  assert.ok(sunY < 0.3, 'on a rank-up the sunrise sits on a high limb, above the low page');
  const top = kit.PALETTES.sunrise;
  assert.ok(kit.luminance(top.skyMid) > kit.luminance(kit.PALETTES.golden.skyMid), 'the captain\'s sunrise is the warmest, brightest hour');
});

test('rooms raster sharper than open skies, within the iPad budget', async () => {
  const { backdropScale } = await import('../src/games/starship-merit/views/backdrop.js');
  assert.equal(backdropScale('bridge:golden:734x630', 2), 1.5);
  assert.equal(backdropScale('station:engineering:golden:734x630', 2), 1.5);
  assert.equal(backdropScale('crew:science:moon:734x630', 2), 1.5);
  assert.equal(backdropScale('merit:golden:plain:734x630', 2), 1.25);
  assert.equal(backdropScale('station:docking:noon:734x630', 2), 1.25);
  assert.equal(backdropScale('bridge:golden:734x630', 1), 1);
});
