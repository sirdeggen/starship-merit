import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MISSIONS,
  STATIONS,
  VOYAGES,
  difficulty,
} from '../src/games/starship-merit/catalog.js';
import {
  beaconsLeft,
  canUndo,
  chartNeedsBoth,
  chartSolved,
  chartStart,
  chartTap,
  chartUndo,
  decisions,
  floorOf,
  hintStar,
  nextStars,
  ownerAt,
  routesOf,
  solveChart,
} from '../src/games/starship-merit/chart.js';
import {
  crewValves,
  fewestMoves,
  flowSolved,
  flowStart,
  groupOf,
  hintValve,
  movableValves,
  reachedNodes,
  solveFlow,
  toggleValve,
  unitsOf,
  valveIds,
} from '../src/games/starship-merit/flow.js';
import {
  activeGap,
  binsFor,
  choosePattern,
  continueRow,
  countSolved,
  crewSamples,
  dropSample,
  hintPattern,
  hintSort,
  oddSolved,
  oddTrait,
  orderNext,
  orderSequence,
  patternSolved,
  patternStart,
  sortSolved,
  sortStart,
  tapOdd,
  tapOrder,
} from '../src/games/starship-merit/science.js';
import {
  applyWalkTap,
  hintWalk,
  solveWalk,
  tapPanel,
  tapRung,
  walkSolved,
  walkStart,
} from '../src/games/starship-merit/walk.js';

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

/** Every puzzle, with the captain's chair opened up into its four small posts. */
function puzzles() {
  const list = [];
  for (const mission of MISSIONS) {
    if (mission.kind === 'medley') {
      mission.steps.forEach((step, i) => list.push({ ...step, id: `${mission.id}:${i}` }));
    } else list.push(mission);
  }
  return list;
}

function distToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function segmentsCross(a, b, c, d) {
  const cross = (o, p, q) => (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x);
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

/** Solve a flow board by tapping the hinted valve, as a child following the lantern would. */
function followFlowHints(mission, pair) {
  let blocked = flowStart(mission, { pair });
  for (let step = 0; step < 16; step += 1) {
    const valve = hintValve(mission, blocked, { pair });
    if (!valve) break;
    assert.ok(movableValves(mission, { pair }).includes(valve), `${mission.id} hint is a valve she can turn`);
    blocked = toggleValve(mission, blocked, valve).blocked;
  }
  return flowSolved(mission, blocked);
}

test('every flow board can be solved, is not solved at the start, and the hints lead there', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'flow')) {
    for (const pair of [false, true]) {
      const start = flowStart(mission, { pair });
      assert.equal(flowSolved(mission, start), false, `${mission.id} starts unsolved`);
      const solution = solveFlow(mission, start, { movable: movableValves(mission, { pair }) });
      assert.ok(solution, `${mission.id} has a valve solution`);
      assert.equal(flowSolved(mission, solution), true);
      assert.equal(followFlowHints(mission, pair), true, `${mission.id} hints finish the board (pair ${pair})`);
    }
    for (const valve of valveIds(mission)) {
      const once = toggleValve(mission, flowStart(mission), valve).blocked;
      const back = toggleValve(mission, once, valve).blocked;
      assert.deepEqual([...back].sort(), [...flowStart(mission)].sort(), `${mission.id} ${valve} toggles back`);
    }
  }
});

test('levers turn their wheels together, and water and power never mix', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'flow')) {
    for (const ids of Object.values(mission.levers || {})) {
      const start = mission.startBlocked || [];
      assert.equal(new Set(ids.map((id) => start.includes(id))).size, 1, `${mission.id} lever starts in one piece`);
      for (const id of ids) assert.deepEqual(groupOf(mission, id).sort(), [...ids].sort());
      const next = toggleValve(mission, start, ids[0]).blocked;
      assert.equal(new Set(ids.map((id) => next.includes(id))).size, 1, `${mission.id} lever moves together`);
    }
    const reach = reachedNodes(mission, []);
    for (const pipe of mission.pipes) {
      const from = mission.nodes.find((node) => node.id === pipe.from);
      const to = mission.nodes.find((node) => node.id === pipe.to);
      assert.equal(from.medium || 'water', to.medium || 'water', `${mission.id} pipe ${pipe.from}-${pipe.to} joins one medium`);
      assert.equal(pipe.medium || 'water', from.medium || 'water', `${mission.id} pipe medium matches`);
    }
    for (const node of mission.nodes) {
      if (!reach.has(node.id)) continue;
      const medium = node.medium || 'water';
      assert.ok(mission.nodes.some((source) => source.kind === 'source' && (source.medium || 'water') === medium), `${mission.id} ${node.id} fed by its own medium`);
    }
  }
  const mixed = MISSIONS.find((mission) => mission.id === 'mixed-deck');
  const reach = reachedNodes(mixed, []);
  assert.ok(reach.has('lamp') && reach.has('drip'));
});

test('flow geometry: wheels sit on their own pipes with room to tap', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'flow')) {
    const at = Object.fromEntries(mission.nodes.map((node) => [node.id, node]));
    const valves = Object.entries(mission.valves);
    assert.deepEqual(valves.map(([id]) => id).sort(), valveIds(mission).sort(), mission.id);
    assert.ok(unitsOf(mission).length <= 12, `${mission.id} stays small`);
    for (const node of mission.nodes) {
      assert.ok(node.x >= 8 && node.x <= 92 && node.y >= 8 && node.y <= 92, `${mission.id} ${node.id} in range`);
      for (const other of mission.nodes) {
        if (other !== node) assert.ok(Math.hypot(node.x - other.x, node.y - other.y) >= 20, `${mission.id} nodes ${node.id}/${other.id} apart`);
      }
    }
    for (const [id, spot] of valves) {
      assert.ok(spot.x >= 8 && spot.x <= 92 && spot.y >= 8 && spot.y <= 92, `${mission.id} ${id} in range`);
      const pipe = mission.pipes.find((item) => item.valve === id);
      assert.ok(distToSegment(spot, at[pipe.from], at[pipe.to]) <= 1.5, `${mission.id} ${id} on its pipe`);
      for (const [other, place] of valves) {
        if (other !== id) assert.ok(Math.hypot(spot.x - place.x, spot.y - place.y) >= 16, `${mission.id} ${id}/${other} gap`);
      }
      for (const node of mission.nodes) {
        assert.ok(Math.hypot(spot.x - node.x, spot.y - node.y) >= 12, `${mission.id} ${id} clear of ${node.id}`);
      }
    }
    for (const pipe of mission.pipes) {
      for (const node of mission.nodes) {
        if (node.id === pipe.from || node.id === pipe.to) continue;
        assert.ok(distToSegment(node, at[pipe.from], at[pipe.to]) >= 8, `${mission.id} ${pipe.from}-${pipe.to} misses ${node.id}`);
      }
      for (const other of mission.pipes) {
        if (other === pipe) continue;
        const shared = [pipe.from, pipe.to].some((id) => id === other.from || id === other.to);
        if (!shared) assert.equal(segmentsCross(at[pipe.from], at[pipe.to], at[other.from], at[other.to]), false, `${mission.id} pipes do not cross`);
      }
    }
  }
});

test('Night Watch is its own board, not Day One again', () => {
  const day = MISSIONS.find((mission) => mission.id === 'day-one');
  const night = MISSIONS.find((mission) => mission.id === 'night-watch');
  assert.notDeepEqual(night.nodes.map((node) => [node.x, node.y]), day.nodes.map((node) => [node.x, node.y]));
  assert.ok(fewestMoves(night) > fewestMoves(day));
  assert.ok(night.nodes.some((node) => node.medium === 'power'));
});

function walkChart(mission, pair, from = chartStart(mission, { pair }), limit = 40) {
  let state = from;
  for (let step = 0; step < limit && !chartSolved(mission, state); step += 1) {
    const hint = hintStar(mission, state, { pair });
    assert.ok(hint, `${mission.id} has a hint`);
    const out = hint.undo ? chartUndo(mission, state, { pair, route: hint.route }) : chartTap(mission, state, hint.node, { pair });
    assert.ok(out.moved || out.undo || out.undone, `${mission.id} hint ${hint.node} moves the route`);
    state = out.state;
  }
  return state;
}

test('every chart can be flown, is not flown at the start, and hints fly it', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'chart')) {
    for (const pair of [false, true]) {
      const start = chartStart(mission, { pair });
      assert.equal(chartSolved(mission, start), false, `${mission.id} starts unsolved`);
      const solved = solveChart(mission, { pair });
      assert.ok(solved, `${mission.id} has a safe route`);
      assert.equal(chartSolved(mission, solved), true);
      const hazards = new Set(mission.nodes.filter((node) => node.kind === 'hazard').map((node) => node.id));
      for (const path of solved.paths) assert.ok(path.every((id) => !hazards.has(id)), mission.id);
      assert.equal(chartSolved(mission, walkChart(mission, pair)), true, `${mission.id} hints finish (pair ${pair})`);
    }
  }
});

test('hints finish every chart from wherever the ships have wandered, in both crews', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'chart')) {
    for (const pair of [false, true]) {
      const random = rng(mission.id.length * 131 + (pair ? 7 : 0));
      for (let trial = 0; trial < 60; trial += 1) {
        let state = chartStart(mission, { pair });
        const wander = 1 + Math.floor(random() * 16);
        for (let step = 0; step < wander; step += 1) {
          const out = random() < 0.15
            ? chartUndo(mission, state, { pair })
            : chartTap(mission, state, mission.nodes[Math.floor(random() * mission.nodes.length)].id, { pair });
          if (!chartSolved(mission, out.state)) state = out.state;
        }
        assert.equal(chartSolved(mission, walkChart(mission, pair, state, 80)), true, `${mission.id} hints finish from a wander (pair ${pair}, trial ${trial})`);
      }
    }
  }
});

test('rocks only bump, currents run one way, beacons count, and undo keeps the crew leg', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'chart')) {
    const state = chartStart(mission);
    for (const node of mission.nodes.filter((item) => item.kind === 'hazard')) {
      const out = chartTap(mission, state, node.id);
      assert.deepEqual(out.state.paths, state.paths, `${mission.id} rock ${node.id} keeps the route`);
      assert.equal(out.solved, false);
    }
  }
  const drift = MISSIONS.find((mission) => mission.id === 'drift-current');
  let state = chartStart(drift);
  for (const id of ['a', 'c']) state = chartTap(drift, state, id).state;
  const against = chartTap(drift, state, 'e');
  assert.equal(against.current, true);
  assert.deepEqual(against.state.paths, state.paths);
  assert.equal(chartTap(drift, state, 'd').moved, true);

  const pair = MISSIONS.find((mission) => mission.id === 'beacon-pair');
  state = chartStart(pair);
  for (const id of ['a', 'd']) state = chartTap(pair, state, id).state;
  const early = chartTap(pair, state, 'port');
  assert.equal(early.needBeacons, true);
  assert.deepEqual(beaconsLeft(pair, early.state.paths), ['e']);

  const relay = MISSIONS.find((mission) => mission.id === 'relay-run');
  state = chartStart(relay);
  assert.deepEqual(state.paths[0], ['ship', 'a', 'b']);
  assert.equal(canUndo(relay, state), false, 'Audrey cannot erase Mommy\'s leg');
  assert.equal(chartTap(relay, state, 'a').undo, undefined);
  assert.equal(chartUndo(relay, state).undone, false);
  state = chartTap(relay, state, 'c').state;
  state = chartUndo(relay, state).state;
  assert.deepEqual(state.paths[0], ['ship', 'a', 'b']);
  assert.equal(floorOf(relay, 0, state.paths[0], false), 3);

  let live = chartStart(relay, { pair: true });
  assert.deepEqual(live.paths[0], ['ship']);
  assert.equal(ownerAt(relay, 0, live.paths[0], true), 'mommy');
  live = chartTap(relay, live, 'a', { pair: true }).state;
  live = chartTap(relay, live, 'b', { pair: true }).state;
  assert.equal(ownerAt(relay, 0, live.paths[0], true), 'audrey');
  live = chartTap(relay, live, 'c', { pair: true }).state;
  live = chartUndo(relay, live, { pair: true }).state;
  assert.equal(chartUndo(relay, live, { pair: true }).undone, false, 'the grown-up leg stays once Audrey starts');
});

test('chart geometry: stars have room for fingers and stay on the map', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'chart')) {
    const ids = new Set(mission.nodes.map((node) => node.id));
    assert.equal(ids.size, mission.nodes.length, mission.id);
    for (const node of mission.nodes) {
      assert.ok(node.x >= 8 && node.x <= 92 && node.y >= 8 && node.y <= 92, `${mission.id} ${node.id} in range`);
      for (const other of mission.nodes) {
        if (other !== node) assert.ok(Math.hypot(node.x - other.x, node.y - other.y) >= 15, `${mission.id} ${node.id}/${other.id} gap`);
      }
    }
    for (const [a, b, dir] of mission.links) {
      assert.ok(ids.has(a) && ids.has(b), `${mission.id} link ${a}-${b}`);
      assert.ok(dir === undefined || dir === '>', mission.id);
    }
    for (const rock of mission.nodes.filter((node) => node.kind === 'hazard')) {
      const near = mission.links.filter(([a, b]) => a === rock.id || b === rock.id).map(([a, b]) => (a === rock.id ? b : a));
      assert.ok(near.some((id) => mission.nodes.find((node) => node.id === id).kind !== 'hazard'), `${mission.id} ${rock.id} sits beside a star`);
    }
    const beacons = mission.nodes.filter((node) => node.beacon).length;
    assert.ok(beacons <= 4, mission.id);
    if (mission.ships) assert.equal(beacons, 0, `${mission.id} two-ship maps have no lanterns`);
    assert.ok(nextStars(mission, chartStart(mission)).length >= 1, mission.id);
  }
  const charts = MISSIONS.filter((mission) => mission.kind === 'chart');
  charts.slice(1).forEach((mission) => assert.ok(decisions(mission) >= 1, `${mission.id} offers a real choice`));
});

test('every tray job sorts, counts, or lines up, and the hints point at a valid move', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'sort' || item.kind === 'count')) {
    if (mission.kind === 'sort') {
      for (const sample of mission.samples) assert.equal(binsFor(mission, sample).length, 1, `${mission.id} ${sample.id} fits one tray`);
    } else {
      assert.equal(mission.samples.length, mission.bins.reduce((sum, bin) => sum + bin.count, 0), mission.id);
    }
    for (const pair of [false, true]) {
      let { placed } = sortStart(mission, { pair });
      const solved = () => (mission.kind === 'count' ? countSolved(mission, placed) : sortSolved(mission, placed));
      assert.equal(solved(), false, `${mission.id} starts unsorted`);
      let selected = null;
      for (let step = 0; step < 40 && !solved(); step += 1) {
        const hint = hintSort(mission, placed, selected, { pair });
        assert.ok(hint, `${mission.id} has a hint`);
        if (hint.sample) {
          assert.ok(!placed[hint.sample], `${mission.id} hints a loose sample`);
          selected = hint.sample;
        } else {
          const out = dropSample(mission, placed, selected, hint.bin);
          assert.equal(out.returned, false, `${mission.id} hinted tray takes the sample`);
          placed = out.placed;
          selected = null;
        }
      }
      assert.equal(solved(), true, `${mission.id} hints finish it`);
    }
    const first = mission.samples[0];
    const wrong = mission.bins.find((bin) => !binsFor(mission, first).includes(bin));
    if (mission.kind === 'sort' && wrong) assert.equal(dropSample(mission, {}, first.id, wrong.id).returned, true);
  }
  const count = MISSIONS.find((mission) => mission.id === 'count-trays');
  let placed = dropSample(count, {}, 's1', 'one').placed;
  const over = dropSample(count, placed, 's2', 'one');
  assert.equal(over.returned, true, 'a full tray sends the seed home');
  assert.deepEqual(over.placed, placed);
});

test('size lines, odd-one-out rounds and pattern rows all finish from their hints', () => {
  for (const mission of puzzles().filter((item) => item.kind === 'order')) {
    assert.equal(new Set(mission.samples.map((sample) => sample.size)).size, mission.samples.length, mission.id);
    let placed = [];
    const biggest = orderSequence(mission).at(-1);
    assert.equal(tapOrder(mission, placed, biggest).returned, true);
    while (orderNext(mission, placed)) placed = tapOrder(mission, placed, orderNext(mission, placed)).placed;
    assert.equal(placed.length, mission.samples.length);
  }
  for (const mission of puzzles().filter((item) => item.kind === 'odd')) {
    let state = { round: 0 };
    assert.equal(oddSolved(mission, state), false);
    for (const round of mission.rounds) {
      assert.ok(oddTrait(round), `${mission.id} round has one clear odd trait`);
      const wrong = round.items.find((item) => item.id !== round.odd);
      assert.equal(tapOdd(mission, state, wrong.id).gentle, true);
      state = tapOdd(mission, state, round.odd).state;
    }
    assert.equal(oddSolved(mission, state), true);
  }
  for (const mission of puzzles().filter((item) => item.kind === 'pattern')) {
    let filled = patternStart(mission);
    assert.equal(patternSolved(mission, filled), false);
    for (const gap of mission.gaps) {
      assert.ok(gap.choices.includes(gap.answer), `${mission.id} ${gap.id} offers the answer`);
      assert.equal(new Set(gap.choices).size, gap.choices.length, mission.id);
      if (!gap.grow) assert.equal(continueRow(gap.shown), gap.answer, `${mission.id} ${gap.id} repeats`);
      assert.ok(gap.shown.length <= 8, `${mission.id} ${gap.id} fits one row`);
    }
    while (!patternSolved(mission, filled)) {
      const hint = hintPattern(mission, filled);
      assert.equal(hint.gapId, activeGap(mission, filled).id, 'the hint is for the lit row');
      const wrong = activeGap(mission, filled).choices.find((choice) => choice !== hint.choice);
      assert.equal(choosePattern(mission, filled, hint.gapId, wrong).gentle, true);
      filled = choosePattern(mission, filled, hint.gapId, hint.choice).filled;
    }
  }
});

test('every walk finishes, climbs rung to rung, and a seated plate never un-seats', () => {
  const pick = rng(11);
  for (const mission of puzzles().filter((item) => item.kind === 'walk')) {
    let state = walkStart(mission);
    assert.equal(walkSolved(mission, state), false, mission.id);
    for (const tap of solveWalk(mission)) state = applyWalkTap(mission, state, tap);
    assert.equal(state.solved, true, `${mission.id} solves`);
    for (const panel of mission.panels) {
      if (panel.mode === 'turn') assert.notEqual((panel.start || 0) % 4, panel.goal % 4, `${mission.id} ${panel.id} starts off its mark`);
      if (panel.mode === 'swap') {
        const partner = mission.panels.find((item) => item.id === panel.with);
        assert.equal(partner.with, panel.id, `${mission.id} swap partners match`);
        assert.equal(partner.col, panel.col, `${mission.id} swap partners share a rung`);
      }
      if (mission.rungs) assert.ok(panel.col < mission.rungs, `${mission.id} ${panel.id} is by a rung`);
    }
    const lamps = mission.panels.filter((panel) => panel.mode === 'lamp').sort((a, b) => a.order - b.order);
    lamps.forEach((lamp, i) => {
      assert.equal(lamp.order, i + 1, mission.id);
      if (i) assert.ok(lamp.col >= lamps[i - 1].col, `${mission.id} lamps run along the hull`);
    });
    for (let trial = 0; trial < 60; trial += 1) {
      let random = walkStart(mission);
      const seatedEver = new Set();
      for (let tap = 0; tap < 8; tap += 1) {
        const options = [...mission.panels.map((panel) => ({ panel: panel.id })), ...Array.from({ length: mission.rungs || 0 }, (_, rung) => ({ rung }))];
        random = applyWalkTap(mission, random, options[Math.floor(pick() * options.length)]);
        for (const [id, on] of Object.entries(random.seated)) {
          if (on) seatedEver.add(id);
          else assert.equal(seatedEver.has(id), false, `${mission.id} ${id} never un-seats`);
        }
      }
    }
    let hinted = walkStart(mission);
    for (let step = 0; step < 60 && !walkSolved(mission, hinted); step += 1) hinted = applyWalkTap(mission, hinted, hintWalk(mission, hinted));
    assert.equal(walkSolved(mission, hinted), true, `${mission.id} hints finish`);
  }
  const climb = MISSIONS.find((mission) => mission.id === 'hand-over-hand');
  const start = walkStart(climb);
  assert.equal(tapRung(climb, start, 2).far, true, 'rungs are one at a time');
  assert.equal(tapPanel(climb, start, 'p2').far, true, 'a far plate waits for her');
  assert.equal(tapRung(climb, start, 1).moved, true);
});

test('shared jobs split the work in two-crew play, and solo stays one child\'s job', () => {
  for (const mission of puzzles()) {
    if (mission.kind === 'flow' && crewValves(mission).length) {
      const pairStart = flowStart(mission, { pair: true });
      const solution = solveFlow(mission, pairStart);
      const moved = unitsOf(mission).filter((unit) => pairStart.includes(unit[0]) !== solution.includes(unit[0])).map((unit) => unit[0]);
      assert.ok(moved.some((id) => crewValves(mission).includes(id)), `${mission.id} needs the grown-up`);
      assert.ok(moved.some((id) => !crewValves(mission).includes(id)), `${mission.id} needs the child`);
      assert.ok(fewestMoves(mission, flowStart(mission), { movable: movableValves(mission) }) >= 1, `${mission.id} solo still has work`);
    }
    if (mission.kind === 'chart' && mission.crew && chartNeedsBoth(mission)) {
      const solved = solveChart(mission, { pair: true });
      const owners = new Set();
      solved.paths.forEach((path, index) => {
        for (let at = 1; at < path.length; at += 1) owners.add(ownerAt(mission, index, path.slice(0, at), true));
      });
      assert.ok(owners.has('audrey') && owners.size >= 2, `${mission.id} pair route needs both`);
      assert.ok(routesOf(mission).length >= 1);
    }
    if (mission.kind === 'sort' && crewSamples(mission).length) {
      const solo = sortStart(mission);
      assert.deepEqual(Object.keys(solo.placed).sort(), [...crewSamples(mission)].sort(), `${mission.id} solo pre-sorts the crew side`);
      assert.deepEqual(sortStart(mission, { pair: true }).placed, {});
      assert.ok(mission.samples.some((sample) => !crewSamples(mission).includes(sample.id)));
    }
  }
});

test('a gentle ramp: each station grows voyage by voyage', () => {
  for (const station of STATIONS.filter((item) => item.id !== 'bridge')) {
    const jobs = MISSIONS.filter((mission) => mission.station === station.id);
    const means = VOYAGES.map((voyage) => {
      const here = jobs.filter((mission) => mission.voyage === voyage.id).map(difficulty);
      return here.length ? here.reduce((sum, value) => sum + value, 0) / here.length : null;
    }).filter((value) => value !== null);
    for (let i = 1; i < means.length; i += 1) assert.ok(means[i] >= means[i - 1], `${station.id} voyage ${i} is not easier than the last`);
    assert.ok(difficulty(jobs.at(-1)) >= difficulty(jobs[0]) * 1.5, `${station.id} ends well above its start`);
    const first = VOYAGES.map((voyage) => jobs.find((mission) => mission.voyage === voyage.id)).filter(Boolean);
    for (const mission of first) assert.ok(difficulty(mission) <= Math.max(...jobs.filter((item) => item.voyage === mission.voyage).map(difficulty)), mission.id);
  }
});
