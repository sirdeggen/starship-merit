import assert from 'node:assert/strict';
import test from 'node:test';
import { MISSIONS } from '../src/games/starship-merit/catalog.js';
import { IPADS, TAP, layoutFor, unitPx, walkLayout } from '../src/games/starship-merit/layout.js';

const INSETS = [{}, { top: 24, bottom: 20 }, { left: 24, right: 24, bottom: 20 }];

function minGap(points) {
  let best = Infinity;
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      best = Math.min(best, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
    }
  }
  return best;
}

test('the landscape tray is narrow, so the stage gets the room', () => {
  const wide = layoutFor(1024, 768);
  assert.equal(wide.landscape, true);
  assert.ok(wide.stage.w >= 720, `stage ${wide.stage.w}px wide`);
  assert.ok(wide.square >= 620);
  const tall = layoutFor(768, 1024);
  assert.equal(tall.landscape, false);
  assert.ok(tall.square >= 700);
  for (const [w, h] of IPADS) {
    const plain = layoutFor(w, h);
    const pad = layoutFor(w, h, { pad: true });
    assert.ok(pad.stage.w >= 400 && pad.stage.h >= 400, `${w}x${h} dock stage`);
    assert.ok(plain.square >= 540, `${w}x${h} board square`);
  }
});

test('valves and stars never overlap on any iPad, safe areas included', () => {
  for (const [w, h] of IPADS) {
    for (const inset of INSETS) {
      const { square } = layoutFor(w, h, { inset });
      const px = unitPx(square);
      for (const mission of MISSIONS) {
        if (mission.kind === 'flow') {
          const gap = minGap(Object.values(mission.valves)) * px;
          assert.ok(gap >= TAP, `${mission.id} valves ${gap.toFixed(0)}px apart at ${w}x${h}`);
        }
        if (mission.kind === 'chart') {
          const gap = minGap(mission.nodes) * px;
          assert.ok(gap >= TAP, `${mission.id} stars ${gap.toFixed(0)}px apart at ${w}x${h}`);
        }
      }
    }
  }
});

test('spacewalk plates and rungs fit the stage with room to tap', () => {
  const walks = MISSIONS.filter((mission) => mission.kind === 'walk');
  walks.push(...MISSIONS.filter((mission) => mission.kind === 'medley').flatMap((mission) => mission.steps.filter((step) => step.kind === 'walk')));
  for (const [w, h] of IPADS) {
    for (const inset of INSETS) {
      const { stage } = layoutFor(w, h, { inset });
      for (const mission of walks) {
        const out = walkLayout(mission, stage.w, stage.h);
        assert.ok(out.size >= 88, `${mission.id} plates ${out.size}px`);
        const spots = Object.values(out.slots);
        assert.equal(new Set(spots.map((spot) => `${spot.x},${spot.y}`)).size, mission.panels.length, `${mission.id} one plate per slot`);
        for (const spot of spots) {
          assert.ok(spot.x - out.size / 2 >= 0 && spot.x + out.size / 2 <= stage.w, `${mission.id} fits across ${w}x${h}`);
          assert.ok(spot.y - out.size / 2 >= 0, `${mission.id} fits at the top`);
        }
        assert.ok(minGap(spots) >= out.size, `${mission.id} plates do not touch`);
        for (const rung of out.rungs) {
          assert.ok(rung.y + TAP / 2 <= stage.h - 8, `${mission.id} rungs above the bottom at ${w}x${h}`);
          for (const spot of spots) assert.ok(Math.hypot(rung.x - spot.x, rung.y - spot.y) >= (out.size + TAP) / 2, `${mission.id} rung clear of plates`);
        }
        if (out.rungs.length > 1) assert.ok(minGap(out.rungs) >= TAP, `${mission.id} rungs apart`);
      }
    }
  }
});
