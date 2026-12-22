import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  LEGACY_IDS,
  LOCK_SAY,
  MISSIONS,
  RANK_SAY,
  RANKS,
  STATIONS,
  VOYAGES,
  bridgeOpen,
  bridgeTime,
  completeAll,
  creditsFor,
  isPlayable,
  missionById,
  nextJob,
  nextVoyage,
  pinsFor,
  prerequisitesFor,
  rankIndex,
  rankOf,
  stationsOpen,
  timeOf,
  voyageDone,
  voyageMissions,
  watchPick,
} from '../src/games/starship-merit/catalog.js';
import { meta } from '../src/games/starship-merit/meta.js';
import {
  SAVE_KEY,
  completeMission,
  emptyProgress,
  keepWatch,
  loadProgress,
  parseSave,
  sanitizeDone,
  saveProgress,
  setPair,
} from '../src/games/starship-merit/progress.js';
import { games } from '../src/games/registry.js';
import { TILE_TONES } from '../src/hub.js';

const read = (file) => readFileSync(new URL(`../src/games/starship-merit/${file}`, import.meta.url), 'utf8');

function memory() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
}

function play(ids) {
  let progress = emptyProgress();
  for (const id of ids) {
    assert.equal(isPlayable(progress.done, id), true, `${id} should be open`);
    progress = completeMission(progress, id).progress;
  }
  return progress;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The first release's catalog rules, kept here so old saves are checked against them. */
const V1 = {
  'day-one': { station: 'engineering' },
  'spare-loop': { station: 'engineering', after: 'day-one' },
  'night-watch': { station: 'engineering', after: 'spare-loop' },
  'aurora-dock': { station: 'docking' },
  'harbor-dock': { station: 'docking', after: 'aurora-dock' },
  'debris-field': { station: 'navigation' },
  'twin-suns': { station: 'navigation', after: 'debris-field' },
  'relay-run': { station: 'navigation', after: 'twin-suns' },
  'sample-sort': { station: 'science' },
  'pattern-log': { station: 'science', after: 'sample-sort' },
  'antenna-walk': { station: 'spacewalk' },
  'deep-circuit': { station: 'engineering', minRank: 'commander' },
  'comet-lane': { station: 'navigation', minRank: 'commander' },
  'quiet-dock': { station: 'docking', minRank: 'commander' },
  archive: { station: 'science', minRank: 'commander', after: 'pattern-log' },
  'array-fix': { station: 'spacewalk', minRank: 'commander', after: 'antenna-walk' },
};
const V1_RANKS = ['cadet', 'ensign', 'lieutenant', 'commander'];

function v1Rank(done) {
  const has = (id) => done.includes(id);
  if (!has('aurora-dock')) return 'cadet';
  if (['debris-field', 'twin-suns', 'relay-run'].filter(has).length < 2) return 'ensign';
  if (['sample-sort', 'pattern-log'].filter(has).length < 2 || !has('antenna-walk')) return 'lieutenant';
  return 'commander';
}

function v1Stations(done) {
  const stations = ['engineering'];
  if (['day-one', 'spare-loop', 'night-watch'].filter((id) => done.includes(id)).length >= 2) stations.push('docking');
  const rank = V1_RANKS.indexOf(v1Rank(done));
  if (rank >= 1) stations.push('navigation');
  if (rank >= 2) stations.push('science', 'spacewalk');
  return stations;
}

function v1Playable(done, id) {
  const job = V1[id];
  if (!job || done.includes(id)) return false;
  if (job.after && !done.includes(job.after)) return false;
  if (!v1Stations(done).includes(job.station)) return false;
  if (job.minRank && V1_RANKS.indexOf(v1Rank(done)) < V1_RANKS.indexOf(job.minRank)) return false;
  return true;
}

function v1Order(pick = () => 0) {
  const done = [];
  for (;;) {
    const open = Object.keys(V1).filter((id) => v1Playable(done, id));
    if (!open.length) return done;
    done.push(open[Math.floor(pick() * open.length)]);
  }
}

test('the tile matches the wooden shelf and three.js stays lazy', () => {
  assert.equal(meta.id, 'starship-merit');
  assert.equal(meta.name, 'Merit');
  assert.ok(TILE_TONES.includes(meta.tone));
  assert.match(meta.icon, /viewBox="0 0 160 150"/);
  assert.match(meta.icon, /#5E4632/);
  assert.match(meta.icon, /aria-hidden="true"/);
  const hits = games.filter((game) => game.id === 'starship-merit');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].tone, 'sky');
  assert.match(String(hits[0].load), /starship-merit\/game\.js/);
  const lazy = read('views/dock-mission.js');
  assert.match(lazy, /import\('\.\.\/dock-view\.js'\)/);
  for (const file of ['game.js', 'views/dock-mission.js', 'dock-flat.js', 'painting.js', 'catalog.js']) {
    assert.doesNotMatch(read(file), /from 'three'/, file);
  }
  const three = read('dock-view.js');
  assert.match(three, /from 'three'/);
  assert.match(three, /\.dispose\(\)/);
  assert.match(three, /setPixelRatio\(1\)/);
  assert.match(three, /antialias:\s*false/);
  assert.doesNotMatch(three, /MeshToonMaterial|HemisphereLight|antialias:\s*true/);
});

test('sixty jobs in four voyages, every id unique, every line written', () => {
  assert.equal(MISSIONS.length, 60);
  assert.equal(new Set(MISSIONS.map((mission) => mission.id)).size, 60);
  const perVoyage = Object.fromEntries(VOYAGES.map((voyage) => [voyage.id, voyageMissions(voyage.id).length]));
  assert.deepEqual(perVoyage, { 'deck-four': 12, 'aurora-run': 13, 'two-suns': 16, 'moon-watch': 19 });
  const perStation = {};
  for (const mission of MISSIONS) perStation[mission.station] = (perStation[mission.station] || 0) + 1;
  assert.deepEqual(perStation, { engineering: 14, docking: 10, navigation: 13, science: 12, spacewalk: 9, bridge: 2 });
  assert.deepEqual(VOYAGES.map((voyage) => voyage.time), ['golden', 'noon', 'dusk', 'moon']);
  for (const mission of MISSIONS) {
    assert.ok(mission.title && mission.cue && mission.say && mission.doneSay && mission.audreyWork, mission.id);
    assert.ok(mission.cue.length <= 70, `${mission.id} caption stays short`);
    assert.ok(STATIONS.some((station) => station.id === mission.station), mission.id);
    assert.ok(VOYAGES.some((voyage) => voyage.id === mission.voyage), mission.id);
    if (mission.after) assert.ok(missionById(mission.after), `${mission.id} after ${mission.after}`);
    if (mission.crew) assert.ok(mission.crew.say && mission.crew.work && mission.crew.name, mission.id);
    assert.ok(['golden', 'noon', 'dusk', 'moon'].includes(timeOf(mission)));
  }
});

test('the sixteen first-release jobs keep their station, after and rank', () => {
  assert.deepEqual([...LEGACY_IDS].sort(), Object.keys(V1).sort());
  for (const [id, job] of Object.entries(V1)) {
    const mission = missionById(id);
    assert.ok(mission, id);
    assert.equal(mission.station, job.station, id);
    assert.equal(mission.after, job.after, id);
    assert.equal(mission.minRank, job.minRank, id);
    assert.equal(mission.needs, undefined, id);
  }
});

test('every v1 save still loads with every job kept and never a lower rank', () => {
  const orders = [v1Order()];
  const pick = rng(7);
  for (let i = 0; i < 40; i += 1) orders.push(v1Order(pick));
  orders.push(['day-one', 'spare-loop', 'aurora-dock', 'night-watch', 'harbor-dock', 'debris-field']);
  for (const order of orders) {
    for (let len = 0; len <= order.length; len += 1) {
      const prefix = order.slice(0, len);
      const done = sanitizeDone(prefix);
      assert.deepEqual(done, prefix, `kept in order: ${prefix.join(',')}`);
      assert.ok(rankIndex(rankOf(prefix)) >= V1_RANKS.indexOf(v1Rank(prefix)), prefix.join(','));
      for (const station of v1Stations(prefix)) assert.ok(stationsOpen(prefix).includes(station), `${station} stays open`);
      const saved = JSON.stringify({ v: 1, done: prefix, log: [], rank: v1Rank(prefix), stations: v1Stations(prefix), pins: [], bridge: false });
      const loaded = parseSave(saved);
      assert.deepEqual(loaded.done, prefix);
      assert.equal(loaded.pair, false);
      assert.equal(loaded.watch, 0);
    }
  }
});

test('rank thresholds unlock stations and pins from finished missions', () => {
  assert.equal(rankOf([]), 'cadet');
  assert.deepEqual(stationsOpen([]), ['engineering']);
  assert.deepEqual(pinsFor([]), []);
  assert.equal(bridgeOpen([]), false);
  assert.equal(isPlayable([], 'aurora-dock'), false);
  assert.equal(isPlayable([], 'debris-field'), false);

  const deck = play(['day-one', 'spare-loop']);
  assert.equal(deck.rank, 'cadet');
  assert.deepEqual(deck.pins, ['cadet']);
  assert.deepEqual(deck.stations, ['engineering', 'docking', 'science']);
  assert.equal(isPlayable(deck.done, 'aurora-dock'), true);
  assert.equal(isPlayable(deck.done, 'sample-sort'), true);
  assert.equal(isPlayable(deck.done, 'first-fork'), false);

  const ensign = play(['day-one', 'spare-loop', 'aurora-dock']);
  assert.equal(ensign.rank, 'ensign');
  assert.deepEqual(ensign.pins, ['cadet', 'ensign']);
  assert.deepEqual(ensign.stations, ['engineering', 'docking', 'navigation', 'science']);
  assert.equal(isPlayable(ensign.done, 'debris-field'), true);
  assert.equal(isPlayable(ensign.done, 'mixed-deck'), true);
  assert.equal(isPlayable(ensign.done, 'antenna-walk'), false);

  const lieutenant = play(['day-one', 'spare-loop', 'aurora-dock', 'debris-field', 'twin-suns']);
  assert.equal(lieutenant.rank, 'lieutenant');
  assert.ok(lieutenant.stations.includes('spacewalk'));
  assert.equal(isPlayable(lieutenant.done, 'quiet-dock'), false);
  assert.equal(isPlayable(lieutenant.done, 'pump-house'), true);

  const commander = play([
    'day-one', 'spare-loop', 'aurora-dock', 'debris-field', 'twin-suns',
    'sample-sort', 'pattern-log', 'antenna-walk',
  ]);
  assert.equal(commander.rank, 'commander');
  assert.equal(commander.bridge, true);
  assert.deepEqual(commander.pins, ['cadet', 'ensign', 'lieutenant', 'commander']);
  assert.ok(commander.stations.includes('bridge'));
  assert.equal(isPlayable(commander.done, 'quiet-dock'), true);
  assert.equal(isPlayable(commander.done, 'horizon-home'), false, 'the finale waits for most of the ship');
  assert.equal(RANKS[3], 'commander');
});

test('the next voyage is the first one still open, even when voyages finish out of order', () => {
  const all = completeAll();
  assert.equal(nextVoyage([]).id, VOYAGES[0].id);
  assert.equal(nextVoyage(all), null);
  const skipGarden = completeAll().filter((id) => id !== 'garden-tap');
  const later = VOYAGES.filter((voyage) => voyageDone(skipGarden, voyage.id)).map((voyage) => voyage.id);
  assert.ok(later.length >= 1, 'some later voyages finish without Garden Tap');
  const next = nextVoyage(skipGarden);
  assert.ok(next && !voyageDone(skipGarden, next.id), 'the named voyage is really still open');
  assert.equal(nextVoyage([...skipGarden, 'garden-tap']), null, 'finishing Garden Tap last leaves nothing to name');
});

test('complete everything reaches captain, and every job opens in order', () => {
  const all = completeAll();
  assert.equal(all.length, MISSIONS.length);
  assert.equal(rankOf(all), 'captain');
  assert.deepEqual(pinsFor(all), ['cadet', 'ensign', 'lieutenant', 'commander', 'captain']);
  assert.equal(bridgeOpen(all), true);
  assert.equal(bridgeTime('captain'), 'sunrise');
  assert.equal(bridgeTime('cadet'), 'golden');
  assert.equal(nextJob(all), null);
  assert.equal(nextJob([]), 'day-one');
  for (const voyage of VOYAGES) assert.equal(voyageDone(all, voyage.id), true);
  assert.equal(voyageDone(['day-one'], 'deck-four'), false);
  for (const mission of MISSIONS) {
    const before = prerequisitesFor(mission.id);
    assert.equal(isPlayable(before, mission.id), true, mission.id);
  }
  const late = prerequisitesFor('captains-chair');
  assert.ok(late.length >= 45, 'guards are not capped at 40');
  const progress = play(all);
  assert.equal(progress.rank, 'captain');
  assert.ok(RANK_SAY.captain);
});

test('the captain\'s watch picks four finished jobs from four stations', () => {
  const all = completeAll();
  for (let n = 0; n < 12; n += 1) {
    const picks = watchPick(all, n);
    assert.equal(picks.length, 4);
    assert.equal(new Set(picks.map((id) => missionById(id).station)).size, 4);
    for (const id of picks) assert.ok(all.includes(id));
    assert.ok(picks.every((id) => missionById(id).station !== 'bridge'));
  }
  assert.notDeepEqual(watchPick(all, 0), watchPick(all, 1));
});

test('shared missions credit each person for their own work', () => {
  const debris = missionById('debris-field');
  assert.deepEqual(creditsFor(debris).map((credit) => credit.name), ['Mommy', 'Audrey']);
  assert.match(debris.doneSay, /Audrey/);
  assert.match(debris.doneSay, /Mommy/);
  const progress = play(['day-one', 'spare-loop']);
  const spare = progress.log.find((entry) => entry.id === 'spare-loop');
  assert.equal(spare.credits[0].name, 'Daddy');
  assert.equal(spare.credits[1].name, 'Audrey');
  assert.notEqual(spare.credits[0].work, spare.credits[1].work);
  const chair = creditsFor(missionById('captains-chair')).map((credit) => credit.name);
  assert.deepEqual(chair, ['Daddy', 'Mommy', 'Mia', 'Luke', 'Audrey']);
  assert.ok(RANK_SAY.cadet);
  for (const station of STATIONS.slice(1)) assert.ok(LOCK_SAY[station.id], station.id);
});

test('save and load round-trip, the log keeps play order, and junk cannot grant a rank', () => {
  const store = memory();
  const order = ['day-one', 'spare-loop', 'aurora-dock', 'night-watch', 'harbor-dock', 'debris-field', 'garden-tap'];
  let progress = setPair(play(order), true);
  progress = keepWatch(progress);
  saveProgress(progress, store);
  const loaded = loadProgress(store);
  assert.deepEqual(loaded.done, order);
  assert.deepEqual(loaded.log.map((entry) => entry.id), order);
  assert.equal(loaded.rank, 'ensign');
  assert.deepEqual(loaded.stations, progress.stations);
  assert.deepEqual(loaded.pins, progress.pins);
  assert.equal(loaded.pair, true);
  assert.equal(loaded.watch, 1);
  assert.equal(completeMission(loaded, 'first-fork').progress.pair, true, 'extras survive a finished job');

  store.setItem(SAVE_KEY, JSON.stringify({
    v: 1,
    done: ['aurora-dock', 'quiet-dock', 'not-a-mission', 7, null, 'captains-chair'],
    rank: 'captain',
    stations: ['science', 'spacewalk', 'navigation', 'bridge'],
    pins: ['commander'],
    bridge: true,
    pair: 'yes',
    watch: -4,
  }));
  const junk = loadProgress(store);
  assert.deepEqual(junk.done, []);
  assert.equal(junk.rank, 'cadet');
  assert.deepEqual(junk.stations, ['engineering']);
  assert.deepEqual(junk.pins, []);
  assert.equal(junk.bridge, false);
  assert.equal(junk.pair, false);
  assert.equal(junk.watch, 0);

  store.setItem(SAVE_KEY, JSON.stringify({ done: ['day-one', 'day-one'], watch: 1e9 }));
  assert.deepEqual(loadProgress(store).done, ['day-one']);
  assert.equal(loadProgress(store).watch, 9999);

  store.setItem(SAVE_KEY, '{');
  assert.equal(loadProgress(store).rank, 'cadet');
  assert.equal(parseSave('').rank, 'cadet');
  assert.equal(parseSave('[1,2]').rank, 'cadet');
  assert.equal(loadProgress(null).rank, 'cadet');

  const replay = completeMission(loaded, 'day-one');
  assert.equal(replay.added, false);
  assert.equal(replay.progress.done.length, loaded.done.length);
});
