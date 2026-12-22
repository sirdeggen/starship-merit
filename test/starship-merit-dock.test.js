import assert from 'node:assert/strict';
import test from 'node:test';
import { MISSIONS } from '../src/games/starship-merit/catalog.js';
import {
  CONTROLS,
  TURN_CONTROLS,
  EASE_TIME,
  advanceDock,
  checkpoint,
  createApproach,
  dockGuide,
  dockHint,
  dockStatus,
  flySolution,
  lanternsAt,
  litCount,
  portAngleAt,
  suggestTap,
  tapThruster,
} from '../src/games/starship-merit/dock.js';

const docks = MISSIONS.filter((mission) => mission.kind === 'dock');

test('every dock flies home with no view at all, lanterns lighting in order', () => {
  assert.equal(docks.length, 11);
  for (const mission of docks) {
    const spec = mission.approach;
    const start = createApproach(spec);
    assert.equal(dockStatus(start, spec), 'fly', mission.id);
    const flown = flySolution(spec);
    assert.equal(flown.ok, true, `${mission.id} ${flown.reason} steps=${flown.steps}`);
    assert.ok(flown.steps < 1800, `${mission.id} docks within a minute`);
    const lanterns = lanternsAt(spec);
    assert.ok(lanterns.length >= 3 && lanterns.length <= 5, mission.id);
    for (let i = 1; i < lanterns.length; i += 1) assert.ok(lanterns[i].x < lanterns[i - 1].x, `${mission.id} lanterns run toward the ring`);
    for (let i = 1; i < flown.litOrder.length; i += 1) assert.ok(flown.litOrder[i] >= flown.litOrder[i - 1], mission.id);
    assert.ok(litCount(flown.state) >= 1, `${mission.id} lights a lantern on the way`);
  }
});

test('mass and a rocking ring change the flight, and spin stays in one job', () => {
  const heavy = docks.find((mission) => mission.id === 'cargo-tug').approach;
  const light = { ...heavy, mass: 1 };
  const a = tapThruster(createApproach(heavy), 'fore', heavy);
  const b = tapThruster(createApproach(light), 'fore', light);
  assert.ok(Math.hypot(a.vx, a.vy) < Math.hypot(b.vx, b.vy), 'a heavy ship moves less per tap');
  const spinning = docks.filter((mission) => mission.approach.spin);
  assert.equal(spinning.length, 1);
  const ring = spinning[0].approach;
  assert.notEqual(portAngleAt(ring, 1), portAngleAt(ring, 0));
  assert.ok(ring.spinAmp < ring.maxAngle, 'a ship lined up with the ring always fits');
});

test('too fast eases back to the last lit lantern, still and facing the ring', () => {
  const spec = docks.find((mission) => mission.id === 'aurora-dock').approach;
  let state = { ...createApproach(spec), x: 0.3, y: 0.7, vx: -2.4, vy: 0, angle: spec.portAngle, lamps: [true, true, false] };
  let eased = false;
  for (let i = 0; i < 60 && !eased; i += 1) {
    const out = advanceDock(state, spec);
    state = out.state;
    if (out.eased) eased = true;
    assert.notEqual(out.status, 'soft');
  }
  assert.equal(eased, true);
  const target = checkpoint(state, spec);
  assert.ok(Math.abs(target.x - lanternsAt(spec)[1].x) < 1e-9, 'the second lantern is the checkpoint');
  let status = 'ease';
  let steps = 0;
  while (status === 'ease' && steps < 200) {
    const out = advanceDock(state, spec);
    state = out.state;
    status = out.status;
    steps += 1;
  }
  assert.equal(status, 'fly');
  assert.ok(steps <= Math.ceil(EASE_TIME * 30) + 1, 'the glide back is short');
  assert.ok(Math.abs(state.x - target.x) < 1e-6 && Math.abs(state.y - target.y) < 1e-6);
  assert.equal(state.vx, 0);
  assert.equal(state.vy, 0);
  assert.equal(state.ease, null);
  assert.equal(dockStatus(state, spec), 'fly');
  const tapped = tapThruster({ ...state, ease: { from: state, to: target, k: 0.5 } }, 'fore', spec);
  assert.equal(tapped.vx, 0, 'thrusters rest during the glide');
});

test('with no lantern lit, easing back returns to the start', () => {
  const spec = docks.find((mission) => mission.id === 'tug-bay').approach;
  const far = { ...createApproach(spec), x: spec.x + spec.far + 1 };
  const out = advanceDock(far, spec);
  assert.equal(out.eased, true);
  assert.deepEqual(out.state.ease.to, { x: spec.x, y: spec.y, angle: spec.angle });
});

test('the hint is never silent, and the pad covers every control', () => {
  assert.deepEqual([...CONTROLS].sort(), ['aft', 'fore', 'left', 'right', 'yawL', 'yawR']);
  assert.deepEqual(TURN_CONTROLS, ['yawL', 'yawR']);
  for (const mission of docks) {
    const spec = mission.approach;
    let state = createApproach(spec);
    for (let step = 0; step < 200; step += 1) {
      const hint = dockHint(state, spec);
      assert.ok(hint === 'wait' || CONTROLS.includes(hint), mission.id);
      const tap = suggestTap(state, spec);
      if (tap) state = tapThruster(state, tap, spec);
      state = advanceDock(state, spec).state;
    }
    const guide = dockGuide(createApproach(spec), spec);
    assert.deepEqual(Object.keys(guide).sort(), ['angle', 'close', 'gentle', 'line']);
  }
});

test('turning-pad jobs need both people: the crew turns, Audrey slides and thrusts', () => {
  for (const mission of docks.filter((item) => item.crew?.pad === 'turn')) {
    const flown = flySolution(mission.approach);
    assert.ok(flown.taps.some((tap) => TURN_CONTROLS.includes(tap)), `${mission.id} needs a turn`);
    assert.ok(flown.taps.some((tap) => !TURN_CONTROLS.includes(tap)), `${mission.id} needs a push`);
  }
});

test('the flat view keeps the pad honest: up flies up the screen, the side arrows slide that way', async () => {
  const { flatView } = await import('../src/games/starship-merit/dock-flat.js');
  for (const mission of docks) {
    const spec = { ...mission.approach, angle: Math.PI, y: mission.approach.portY };
    const { at } = flatView(spec, 700, 600);
    const start = createApproach(spec);
    const [x0, y0] = at(start.x, start.y);
    const [rx, ry] = at(spec.portX, spec.portY);
    assert.ok(ry < y0, `${mission.id} the ring is above Horizon`);
    assert.ok(Math.abs(rx - x0) < 1, `${mission.id} the lane runs straight up`);
    const moved = (control) => {
      let state = tapThruster(start, control, spec);
      for (let i = 0; i < 10; i += 1) state = advanceDock(state, spec).state;
      const [x, y] = at(state.x, state.y);
      return [x - x0, y - y0];
    };
    assert.ok(moved('fore')[1] < -1, `${mission.id} Forward moves up the screen`);
    assert.ok(moved('aft')[1] > 1, `${mission.id} Back moves down the screen`);
    assert.ok(moved('left')[0] > 1, `${mission.id} the Slide right arrow slides right`);
    assert.ok(moved('right')[0] < -1, `${mission.id} the Slide left arrow slides left`);
  }
});

test('the hull truss frames the corner away from where the ring first shows', async () => {
  const { portOnScreen } = await import('../src/games/starship-merit/views/dock-mission.js');
  const { trussBox } = await import('../src/games/starship-merit/painting.js');
  for (const mission of docks) {
    const spec = mission.approach;
    const state = createApproach(spec);
    const first = portOnScreen(state, spec, 1000, 700);
    assert.ok(first, `${mission.id} the ring is in view at the start`);
    for (const [w, h] of [[734, 630], [722, 494], [1076, 886]]) {
      const port = portOnScreen(state, spec, w, h);
      const box = trussBox(w, h, first.x < 500);
      const clear = port.x + port.r < box.x || port.x - port.r > box.x + box.w || port.y + port.r < box.y;
      assert.ok(clear, `${mission.id} the ring starts clear of the truss at ${w}x${h}`);
    }
  }
});
