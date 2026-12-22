import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { CAST, SKIN } from '../src/cast.js';
import { pairIcon } from '../src/games/starship-merit/art.js';
import { LOCK_SAY, MISSIONS, RANK_SAY, creditsFor, prerequisitesFor } from '../src/games/starship-merit/catalog.js';
import { AUDREY, CREW, CREW_COLOR, whoId } from '../src/games/starship-merit/crew.js';
import { walkLayout } from '../src/games/starship-merit/layout.js';
import * as kit from '../src/games/starship-merit/painting.js';
import { SAVE_KEY, loadProgress, parseSave, saveProgress } from '../src/games/starship-merit/progress.js';

const GAME = new URL('../src/games/starship-merit/', import.meta.url);
const EVERYONE = ['audrey', 'daddy', 'mommy', 'mia', 'luke'];
const OLD = /\b(nova|reyes|lia|costa|kenji|mori|amina|okonkwo|sigrid|hale|ibarra|brazil|japan|nigeria|norway)\b/i;

/** Every file the game ships, except the one table that reads old saves. */
function shipped() {
  return readdirSync(GAME, { recursive: true })
    .filter((file) => /\.(js|css)$/.test(file) && file !== 'legacy.js')
    .map((file) => ({ file, text: readFileSync(new URL(file, GAME), 'utf8') }));
}

function memory() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
}

/** The fill of every head drawn in the toy style (a child's circle round 32, 34; a grown-up's longer oval). */
function headFills(svg) {
  return [...svg.matchAll(/<(?:circle cx="32" cy="34" r="16"|ellipse cx="32" cy="35\.5" rx="15\.5" ry="17\.5") fill="([^"]+)"/g)].map((match) => match[1]);
}

/** A drawing with every colour taken out, to compare shapes alone. */
function shapeOnly(svg, id) {
  return svg.replaceAll(/#[0-9a-f]{6}\b/gi, 'C').replaceAll(`tkh-${id}`, 'tkh');
}

test('no old name, surname, captain or country is left in anything the game ships', () => {
  const files = shipped();
  assert.ok(files.length >= 30, 'the whole game folder is read');
  for (const { file, text } of files) {
    const hit = text.match(OLD);
    assert.equal(hit, null, `${file} still says "${hit?.[0]}"`);
  }
  const lines = [
    ...Object.values(RANK_SAY),
    ...Object.values(LOCK_SAY),
    ...MISSIONS.flatMap((mission) => [mission.title, mission.cue, mission.say, mission.doneSay, mission.audreyWork, mission.crew?.say, mission.crew?.work]),
    ...MISSIONS.flatMap((mission) => (mission.steps || []).flatMap((step) => [step.cue, step.say])),
  ].filter(Boolean);
  for (const line of lines) assert.doesNotMatch(line, OLD, line);
});

test('the crew are Audrey\'s family and friends, named and spoken of as the cast says', () => {
  assert.equal(AUDREY.id, 'audrey');
  assert.equal(AUDREY.name, CAST.audrey.name);
  assert.deepEqual(Object.keys(CREW), ['daddy', 'mommy', 'mia', 'luke']);
  assert.deepEqual(Object.keys(CREW_COLOR).sort(), [...EVERYONE].sort());
  const posts = {};
  for (const [id, member] of Object.entries(CREW)) {
    assert.equal(member.name, CAST[id].name, id);
    assert.equal(member.their, CAST[id].their, id);
    assert.ok(!('from' in member), `${id} has no country of origin`);
    posts[id] = member.station;
  }
  assert.deepEqual(posts, { daddy: 'engineering', mommy: 'navigation', mia: 'science', luke: 'spacewalk' });
  const names = new Set(MISSIONS.flatMap((mission) => creditsFor(mission).map((credit) => credit.name)));
  assert.deepEqual([...names].sort(), ['Audrey', 'Daddy', 'Luke', 'Mia', 'Mommy']);
  for (const mission of MISSIONS.filter((item) => item.crew)) {
    const { id, say } = mission.crew;
    const wrong = CAST[id].they === 'he' ? /\b(she|her|hers)\b/i : /\b(he|his|him)\b/i;
    assert.doesNotMatch(say, wrong, `${mission.id}: ${say}`);
    assert.ok(say.startsWith(CAST[id].name), `${mission.id} introduces ${CAST[id].name} by name`);
  }
  assert.match(RANK_SAY.captain, /^Captain Audrey\. Horizon is hers to steer/);
  assert.equal(MISSIONS.find((mission) => mission.id === 'daddy-loop').title, 'Daddy\'s Loop');
});

test('every drawn person has the one skin tone and their own hair colour from the cast', () => {
  for (const id of EVERYONE) {
    const look = kit.TOY[id];
    assert.equal(look.skin, SKIN, `${id} skin`);
    assert.equal(look.hair, CAST[id].hair, `${id} hair`);
    const face = kit.bust(id);
    assert.deepEqual(headFills(face), [SKIN], `${id} bust head`);
    assert.ok(face.includes(`fill="${CAST[id].hair}"`), `${id} bust hair`);
    const ink = kit.faceInk(SKIN);
    assert.equal(ink.white, null, 'light skin takes the dark-ink face');
    assert.ok(kit.contrast(ink.pupil, SKIN) >= 3 && kit.contrast(ink.smile, SKIN) >= 3);
  }
  const shapes = { audrey: 'ponytail', daddy: 'crop', mommy: 'wavy', mia: 'long', luke: 'swept' };
  for (const id of EVERYONE) assert.equal(kit.TOY[id].hairStyle, shapes[id], `${id} hair shape`);
  assert.equal(CAST.audrey.style, 'ponytail');
  // Audrey's ponytail sits behind her head, so it reads from the front
  const audrey = kit.bust('audrey');
  assert.ok(audrey.indexOf(CAST.audrey.hair) < audrey.indexOf(`fill="${SKIN}"`), 'the ponytail is drawn behind the head');

  const bridge = kit.paintBridge({ width: 1024, height: 700, layer: 'toys', pins: ['cadet'] });
  assert.deepEqual(headFills(bridge), [SKIN], 'Audrey on the bridge');
  assert.ok(bridge.includes(CAST.audrey.hair));
  for (const mission of MISSIONS.filter((item) => ['antenna-walk', 'hand-over-hand'].includes(item.id))) {
    const hull = kit.paintHull({ width: 900, height: 700, layout: walkLayout(mission, 900, 700), layer: 'toys' });
    // Luke floats on his tether; Audrey stands on the boom unless she is climbing the rungs (then her bust climbs)
    assert.deepEqual(headFills(hull), mission.rungs ? [SKIN] : [SKIN, SKIN], `${mission.id}: spacewalk heads`);
    assert.ok(hull.includes(CAST.luke.hair), `${mission.id}: Luke's hair shows in his helmet`);
    if (!mission.rungs) assert.ok(hull.includes(CAST.audrey.hair), `${mission.id}: Audrey on the boom`);
  }
  for (const on of [true, false]) {
    const icon = pairIcon(on);
    assert.ok(headFills(icon).every((fill) => fill === SKIN) && headFills(icon).length === (on ? 2 : 1), 'pair icon heads');
    assert.ok(icon.includes(CAST.audrey.hair));
    if (on) assert.ok(icon.includes(CAST.daddy.hair));
  }
});

test('Mommy and Daddy are drawn as grown-ups, and Mommy is her own drawing, not Mia recoloured', () => {
  for (const id of EVERYONE) assert.equal(kit.TOY[id].grownUp, CAST[id].grownUp, `${id} grown-up flag comes from the cast`);
  assert.deepEqual(EVERYONE.filter((id) => kit.TOY[id].grownUp), ['daddy', 'mommy']);
  // the highest point drawn in a bust: a grown-up's head sits higher in the frame, over a neck
  const headTop = (svg) => Number(svg.match(/<g transform="translate\([\d.-]+ ([\d.-]+)\)/)[1]);
  for (const id of EVERYONE) {
    const svg = kit.bust(id);
    if (kit.TOY[id].grownUp) {
      assert.ok(headTop(svg) < headTop(kit.bust('audrey')), `${id} stands taller than Audrey`);
      assert.match(svg, /<ellipse cx="32" cy="35\.5" rx="15\.5" ry="17\.5"/, `${id} has a grown-up's longer face`);
      assert.ok(svg.includes(`M34.5 38 V49 L40 57.5 L45.5 49 V38 Z" fill="${SKIN}"`), `${id} has a neck`);
    } else {
      assert.doesNotMatch(svg, /<ellipse cx="32" cy="35\.5"/, `${id} keeps a child's round face`);
    }
  }
  // Mommy and Mia share the cast's "long" style, but their busts differ in shape, not just colour
  assert.notEqual(kit.TOY.mommy.hairStyle, kit.TOY.mia.hairStyle);
  assert.notEqual(shapeOnly(kit.bust('mommy'), 'mommy'), shapeOnly(kit.bust('mia'), 'mia'));
  // Two crew: Daddy stands taller than Audrey beside him, on a grown-up's neck and shoulders
  const icon = pairIcon(true);
  assert.ok(icon.indexOf(CAST.daddy.hair) < icon.indexOf(CAST.audrey.hair), 'Daddy is drawn first, behind Audrey');
  assert.match(icon, /<ellipse cx="32" cy="35\.5"/, 'Daddy has a grown-up face in the pair icon');
});

test('the cast\'s colours are only ever imported, and the old skin tones are gone', () => {
  const castColors = [SKIN, ...new Set(Object.values(CAST).map((person) => person.hair))];
  const oldSkins = ['#C98962', '#6B3A2A', '#E0B48A', '#4A2C22', '#F0C9A0'];
  for (const { file, text } of shipped()) {
    for (const color of [...castColors, ...oldSkins]) {
      assert.ok(!text.toLowerCase().includes(color.toLowerCase()), `${file} hard-codes ${color}`);
    }
  }
  assert.match(readFileSync(new URL('painting.js', GAME), 'utf8'), /from '\.\.\/\.\.\/cast\.js'/);
  assert.match(readFileSync(new URL('crew.js', GAME), 'utf8'), /from '\.\.\/\.\.\/cast\.js'/);
});

test('a save written with the old crew loads with the new names, faces and job ids', () => {
  const before = prerequisitesFor('daddy-loop');
  const credits = (names) => names.map((name) => ({ name, work: 'Did the work.' }));
  const old = {
    v: 1,
    done: [...before, 'lia-loop'],
    log: [
      { id: 'spare-loop', credits: credits(['Lia Costa', 'Nova Reyes']) },
      { id: 'debris-field', credits: credits(['Kenji Mori', 'Nova Reyes']) },
      { id: 'sample-sort', credits: credits(['Amina Okonkwo', 'Nova Reyes']) },
      { id: 'antenna-walk', credits: credits(['Sigrid Hale', 'Nova Reyes']) },
      { id: 'lia-loop', credits: credits(['Lia Costa', 'Nova Reyes']) },
    ],
    rank: 'lieutenant',
    stations: ['engineering', 'docking', 'navigation', 'science', 'spacewalk'],
    pins: ['cadet', 'ensign', 'lieutenant'],
    bridge: false,
    pair: true,
    watch: 2,
  };
  assert.ok(before.includes('spare-loop') && before.includes('debris-field'));
  const store = memory();
  store.setItem(SAVE_KEY, JSON.stringify(old));
  const loaded = loadProgress(store);
  assert.deepEqual(loaded.done, [...before, 'daddy-loop'], 'every job kept, the renamed one under its new id');
  assert.equal(loaded.pair, true);
  assert.equal(loaded.watch, 2);
  const loop = loaded.log.find((entry) => entry.id === 'daddy-loop');
  assert.deepEqual(loop.credits.map((credit) => credit.name), ['Daddy', 'Audrey']);
  assert.deepEqual(loaded.log.find((entry) => entry.id === 'debris-field').credits.map((credit) => credit.name), ['Mommy', 'Audrey']);
  assert.doesNotMatch(JSON.stringify(loaded), OLD);
  saveProgress(loaded, store);
  const again = JSON.parse(store.getItem(SAVE_KEY));
  assert.equal(again.v, 2);
  assert.doesNotMatch(JSON.stringify(again), OLD);
  assert.deepEqual(parseSave(store.getItem(SAVE_KEY)).done, loaded.done, 'a migrated save loads the same again');

  // Views find each person's face by the name on a credit; old names still find the right face.
  const faces = { 'Nova Reyes': 'audrey', Nova: 'audrey', 'Lia Costa': 'daddy', Lia: 'daddy', 'Kenji Mori': 'mommy', 'Amina Okonkwo': 'mia', Sigrid: 'luke' };
  for (const [name, id] of Object.entries(faces)) assert.equal(whoId(name), id, name);
  for (const id of EVERYONE) assert.equal(whoId(CAST[id].name), id);
  assert.equal(whoId('Someone else'), 'audrey');
});
