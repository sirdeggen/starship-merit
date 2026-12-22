import assert from 'node:assert/strict';
import test from 'node:test';
import { missionById } from '../src/games/starship-merit/catalog.js';
import { createDrifter, launchDrift, stepDrift } from '../src/games/starship-merit/drift.js';
import { crewPortrait } from '../src/games/starship-merit/faces.js';
import { bust } from '../src/games/starship-merit/painting.js';
import { createSounds } from '../src/games/starship-merit/sounds.js';
import {
  QUARTER,
  createWheel,
  dragWheel,
  finishWheel,
  grabWheel,
  nudgeWheel,
  releaseWheel,
  stepWheel,
  wheelResting,
} from '../src/games/starship-merit/spin.js';
import { setTurn, walkStart } from '../src/games/starship-merit/walk.js';

function settle(wheel, frames = 120) {
  const clicks = [];
  for (let i = 0; i < frames; i += 1) clicks.push(...stepWheel(wheel, 16));
  return clicks;
}

test('a valve tap turns one quarter and settles there', () => {
  const wheel = createWheel();
  nudgeWheel(wheel, 1);
  const clicks = settle(wheel);
  assert.deepEqual(clicks, [1]);
  assert.ok(Math.abs(wheel.angle - QUARTER) < 0.02);
  assert.equal(wheel.committed, 1);
  assert.equal(wheelResting(wheel), true);
  const again = settle(wheel, 30);
  assert.deepEqual(again, []);
});

test('a locked wheel budges and comes home without a click', () => {
  const wheel = createWheel({ locked: true });
  nudgeWheel(wheel, 1);
  const clicks = settle(wheel);
  assert.deepEqual(clicks, []);
  assert.equal(wheel.committed, 0);
  assert.ok(Math.abs(wheel.angle) < 0.02);
});

test('dragging past a detent clicks once, and a small wobble does not', () => {
  const wheel = createWheel();
  grabWheel(wheel, 0);
  const early = dragWheel(wheel, 0.4, 16);
  assert.deepEqual(early, []);
  const turned = dragWheel(wheel, QUARTER + 0.2, 16);
  assert.deepEqual(turned, [1]);
  releaseWheel(wheel);
  const rest = settle(wheel);
  assert.ok(rest.length <= 1);
  assert.equal(wheel.committed, 1 + rest.length);
  assert.equal(wheelResting(wheel), true);
});

test('reduced motion seats the quarter immediately', () => {
  const wheel = createWheel({ quarter: 2 });
  const clicks = finishWheel(wheel, 1);
  assert.deepEqual(clicks, [1]);
  assert.equal(wheel.committed, 3);
  assert.equal(wheel.velocity, 0);
});

test('a spacewalk push drifts and settles, and a hitch cannot cross the boom', () => {
  const body = createDrifter(0);
  launchDrift(body, 800);
  const jumped = stepDrift(body, 500, { homeX: 0 });
  assert.ok(Math.abs(body.x) < 220, `hitch moved ${body.x}`);
  assert.equal(jumped.arrived, false);
  let arrived = false;
  for (let i = 0; i < 180 && !arrived; i += 1) {
    arrived = stepDrift(body, 16, { homeX: 0 }).arrived;
  }
  assert.equal(arrived, true);
  assert.ok(Math.abs(body.x - 800) < 1);

  const coast = createDrifter(100);
  coast.vx = 40;
  let caught = null;
  for (let i = 0; i < 90 && caught == null; i += 1) {
    const step = stepDrift(coast, 16, { homeX: 100, catches: [{ index: 1, x: 130 }] });
    if (step.reaching != null) caught = step.reaching;
  }
  assert.equal(caught, 1);
});

test('turning a plate seats it on the mark, and a far plate stays put', () => {
  const wing = missionById('solar-wing');
  let state = walkStart(wing);
  const seated = setTurn(wing, state, 'p2', 1);
  assert.equal(seated.clicked, true);
  assert.equal(seated.turns.p2, 1);
  assert.equal(seated.seated.p2, true);
  const stayed = setTurn(wing, seated, 'p2', 2);
  assert.equal(stayed.seated.p2, true);
  assert.equal(stayed.turns.p2, 1);

  const climb = missionById('hand-over-hand');
  const start = walkStart(climb);
  const far = setTurn(climb, start, 'p3', 2);
  assert.equal(far.far, true);
  assert.equal(far.turns.p3, 0);
});

test('crew portraits and busts are built once', () => {
  assert.equal(bust('audrey'), bust('audrey'));
  assert.equal(bust('daddy', { halo: false }), bust('daddy', { halo: false }));
  assert.notEqual(bust('audrey'), bust('daddy'));
  assert.equal(crewPortrait('mia'), crewPortrait('mia'));
  assert.equal(crewPortrait('luke', { frame: 'full' }), crewPortrait('luke', { frame: 'full' }));
  assert.match(crewPortrait('mommy', { frame: 'card' }), /sm-doll-mommy/);
  assert.match(crewPortrait('audrey'), /class="sm-doll"/);
});

test('brass, scrapes and thrusters do not stack', () => {
  const tones = [];
  const graphs = [];
  const audio = {
    tone(options) {
      tones.push(options);
    },
    whoosh() {
      tones.push({ whoosh: true });
    },
    celebrate() {
      tones.push({ celebrate: true });
    },
    play(fn) {
      graphs.push(fn);
    },
  };
  const sounds = createSounds(audio);
  sounds.voyage();
  sounds.voyage();
  sounds.rankUp();
  assert.equal(graphs.length, 1, 'a second brass chord waits');
  assert.equal(tones.filter((tone) => tone.celebrate).length, 1);
  const before = tones.length;
  for (let i = 0; i < 12; i += 1) sounds.valveScrape();
  const scrapes = tones.length - before;
  assert.ok(scrapes > 0 && scrapes <= 2, `scrape notes ${scrapes}`);
  const mid = tones.length;
  for (let i = 0; i < 12; i += 1) sounds.thrust();
  const thrusts = tones.length - mid;
  assert.ok(thrusts > 0 && thrusts <= 2, `thrust notes ${thrusts}`);
  sounds.valve(true);
  sounds.valve(false);
  assert.equal(tones.length - mid - thrusts, 2);
});
