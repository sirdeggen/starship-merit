import { loop } from '../../../kit/motion.js';
import { AUDREY } from '../crew.js';
import {
  createDrifter,
  dragDrift,
  grabDrift,
  holdDrift,
  launchDrift,
  releaseDrift,
  stepDrift,
} from '../drift.js';
import { crewPortrait } from '../faces.js';
import { walkLayout } from '../layout.js';
import { dotsSvg, lightFor, paintHull, shapeSvg } from '../painting.js';
import {
  createWheel,
  dragWheel,
  finishWheel,
  grabWheel,
  nudgeWheel,
  pointerAngle,
  releaseWheel,
  stepWheel,
  wheelResting,
} from '../spin.js';
import { applyWalkTap, hintWalk, reachable, setTurn, walkStart } from '../walk.js';
import { el, markHint, pulse } from './common.js';
import { followFinger, pieceCenter } from './hands.js';

function plateHtml(panel) {
  if (panel.mode === 'turn') {
    return `<span class="sm-mark" style="transform:rotate(${panel.goal * 90}deg)"><i></i></span>`
      + '<span class="sm-plate is-turn"><i class="sm-notch"></i><b></b></span>';
  }
  if (panel.mode === 'swap') {
    return `<span class="sm-want">${shapeSvg(panel.face, 'plain')}</span><span class="sm-plate is-swap"></span>`;
  }
  if (panel.mode === 'lamp') return `<span class="sm-lampglass">${dotsSvg(panel.order)}</span>`;
  return '<span class="sm-plate is-seat"><b></b></span>';
}

function mod4(n) {
  return ((n % 4) + 4) % 4;
}

/**
 * Spacewalk on the hull. Audrey drifts between brass rungs on her tether.
 * A notched plate turns in the hand and settles on a quarter. The other plates
 * seat, swap, or light, and a seated plate stays seated.
 */
export function createWalkView(ctx) {
  const { mission } = ctx;
  let state = walkStart(mission);
  let layout = null;
  const faces = Object.fromEntries(mission.panels.map((panel) => [panel.id, panel.face]));
  const toys = el('div', 'sm-walktoys');
  ctx.scene.append(toys);
  const panels = {};
  const wheels = {};
  const unbind = [];
  let stopLoop = null;
  let solved = false;
  let pending = null;
  const body = mission.rungs ? createDrifter(0) : null;

  for (const panel of mission.panels) {
    if (panel.mode === 'turn') {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `sm-panel is-${panel.mode}`;
      button.setAttribute('aria-label', 'Panel');
      button.innerHTML = plateHtml(panel);
      const start = panel.start || 0;
      wheels[panel.id] = createWheel({ quarter: start });
      ctx.scene.append(button);
      panels[panel.id] = button;
      unbind.push(followFinger(button, {
        onGrab(point) {
          if (solved || state.seated[panel.id]) {
            pulse(button, 'is-pop');
            return;
          }
          ctx.acted();
          if (!reachable(mission, state, panel)) {
            showFar(panel);
            return;
          }
          const center = pieceCenter(button);
          grabWheel(wheels[panel.id], pointerAngle(center.x, center.y, point.x, point.y));
          ensureLoop();
        },
        onDrag(point, dt) {
          const wheel = wheels[panel.id];
          if (solved || !wheel.held) return;
          const center = pieceCenter(button);
          applyTurn(panel.id, dragWheel(wheel, pointerAngle(center.x, center.y, point.x, point.y), dt));
          paintTurn(panel.id);
        },
        onTap() {
          if (solved || state.seated[panel.id]) {
            pulse(button, 'is-pop');
            return;
          }
          ctx.acted();
          if (!reachable(mission, state, panel)) {
            showFar(panel);
            return;
          }
          const wheel = wheels[panel.id];
          if (ctx.reduced) {
            applyTurn(panel.id, finishWheel(wheel, 1));
            paintTurn(panel.id);
            return;
          }
          nudgeWheel(wheel, 1);
          ensureLoop();
        },
        onRelease() {
          const wheel = wheels[panel.id];
          if (!wheel.held) return;
          if (ctx.reduced) {
            wheel.held = false;
            wheel.velocity = 0;
            wheel.goal = null;
            wheel.angle = wheel.committed * (Math.PI / 2);
            paintTurn(panel.id);
            return;
          }
          releaseWheel(wheel);
          ensureLoop();
        },
      }));
    } else {
      const button = ctx.button(`sm-panel is-${panel.mode}`, 'Panel', plateHtml(panel), () => onPanel(panel.id));
      ctx.scene.append(button);
      panels[panel.id] = button;
    }
  }

  const rungs = Array.from({ length: mission.rungs || 0 }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sm-rung';
    button.setAttribute('aria-label', 'Rung');
    button.innerHTML = '<span class="sm-hold"></span>';
    ctx.scene.append(button);
    unbind.push(followFinger(button, {
      onDrag(point, dt) {
        if (solved || !body || pending != null || index !== state.at) return;
        const spot = stagePoint(point);
        const y = Math.max(-28, Math.min(20, spot.y - rungLine()));
        if (!body.held) {
          ctx.acted();
          grabDrift(body);
          ensureLoop();
        }
        dragDrift(body, spot.x, y, dt);
        placeAudrey();
      },
      onTap() {
        beginDrift(index);
      },
      onRelease() {
        if (body?.held) {
          releaseDrift(body);
          ensureLoop();
          return;
        }
        beginDrift(index);
      },
    }));
    return button;
  });

  const audrey = body ? el('div', 'sm-audrey') : null;
  if (audrey) {
    audrey.append(el('div', 'sm-floater', crewPortrait(AUDREY.id, { frame: 'full' })));
    ctx.scene.append(audrey);
  }

  layoutAll();
  paint();

  function stagePoint(point) {
    const box = ctx.scene.getBoundingClientRect();
    return { x: point.x - box.left, y: point.y - box.top };
  }

  function rungLine() {
    return layout?.rungs?.[0]?.y ?? 0;
  }

  function neighbors() {
    if (!layout?.rungs?.length) return [];
    const list = [];
    for (const index of [state.at - 1, state.at + 1]) {
      const spot = layout.rungs[index];
      if (spot) list.push({ index, x: spot.x });
    }
    return list;
  }

  function layoutAll() {
    const { w, h } = ctx.size();
    layout = walkLayout(mission, w, h);
    toys.innerHTML = paintHull({ time: ctx.time, width: w, height: h, layout, layer: 'toys', id: 'tkwt' });
    for (const panel of mission.panels) {
      const spot = layout.slots[panel.id];
      const button = panels[panel.id];
      button.style.width = `${layout.size}px`;
      button.style.height = `${layout.size}px`;
      button.style.left = `${spot.x}px`;
      button.style.top = `${spot.y}px`;
    }
    rungs.forEach((button, i) => {
      button.style.left = `${layout.rungs[i].x}px`;
      button.style.top = `${layout.rungs[i].y}px`;
    });
    if (body) {
      pending = null;
      holdDrift(body, layout.rungs[state.at].x);
      placeAudrey();
    }
  }

  function placeAudrey() {
    if (!audrey || !layout?.rungs?.length) return;
    const y = rungLine() + body.y;
    audrey.style.transform = `translate(${body.x}px, ${y}px)`;
  }

  function paintTurn(id) {
    const button = panels[id];
    const plate = button.querySelector('.sm-plate');
    if (plate && wheels[id]) plate.style.transform = `rotate(${wheels[id].angle}rad)`;
  }

  function paint() {
    for (const panel of mission.panels) {
      const button = panels[panel.id];
      const seated = state.seated[panel.id];
      button.classList.toggle('is-set', seated);
      button.classList.toggle('is-far', !seated && !reachable(mission, state, panel));
      button.classList.toggle('is-picked', state.picked === panel.id);
      if (panel.mode === 'turn') paintTurn(panel.id);
      if (panel.mode === 'swap') {
        const face = seated ? panel.face : faces[panel.with];
        const plate = button.querySelector('.sm-plate');
        if (plate.dataset.face !== face) {
          plate.dataset.face = face;
          plate.innerHTML = shapeSvg(face);
        }
      }
    }
    rungs.forEach((button, i) => {
      button.classList.toggle('is-here', i === state.at);
      button.classList.toggle('is-next', Math.abs(i - state.at) === 1);
    });
    placeAudrey();
  }

  function showFar(panel) {
    const toward = state.at + Math.sign((panel.col || 0) - state.at);
    if (rungs[toward]) pulse(rungs[toward], 'is-call');
    ctx.sounds.gentle();
  }

  function arrive(index) {
    pending = null;
    const next = applyWalkTap(mission, state, { rung: index });
    if (!next.moved) return;
    state = next;
    ctx.sounds.climb();
    paint();
  }

  function beginDrift(index) {
    if (solved || !layout?.rungs?.[index]) return;
    ctx.acted();
    const preview = applyWalkTap(mission, state, { rung: index });
    if (!preview.moved) {
      if (preview.far) {
        const toward = state.at + Math.sign(index - state.at);
        if (rungs[toward]) pulse(rungs[toward], 'is-call');
      }
      ctx.sounds.gentle();
      return;
    }
    if (ctx.reduced || !body) {
      state = preview;
      if (body) holdDrift(body, layout.rungs[index].x);
      ctx.sounds.climb();
      paint();
      return;
    }
    pending = index;
    launchDrift(body, layout.rungs[index].x);
    ctx.sounds.float();
    ensureLoop();
  }

  function restoreWheel(id) {
    const wheel = wheels[id];
    const at = state.turns[id] || 0;
    wheel.committed = at;
    wheel.angle = at * (Math.PI / 2);
    wheel.goal = null;
    wheel.velocity = 0;
    wheel.held = false;
  }

  function applyTurn(id, clicks) {
    if (!clicks.length || solved) return;
    const wheel = wheels[id];
    let committed = wheel.committed - clicks.reduce((sum, dir) => sum + dir, 0);
    for (const dir of clicks) {
      committed += dir;
      const next = setTurn(mission, state, id, mod4(committed));
      if (next.far) {
        restoreWheel(id);
        showFar(mission.panels.find((panel) => panel.id === id));
        return;
      }
      state = next;
      if (next.turned) ctx.sounds.turn();
      if (next.clicked) {
        wheel.locked = true;
        wheel.committed = committed;
        wheel.angle = committed * (Math.PI / 2);
        wheel.velocity = 0;
        wheel.goal = null;
        wheel.held = false;
        ctx.sounds.click();
        paint();
        if (next.solved) {
          solved = true;
          const spot = layout.slots[id];
          ctx.solved([spot.x, spot.y]);
        }
        return;
      }
    }
    paint();
  }

  function onPanel(id) {
    ctx.acted();
    const panel = mission.panels.find((item) => item.id === id);
    if (state.seated[id]) {
      pulse(panels[id], 'is-pop');
      return;
    }
    const next = applyWalkTap(mission, state, { panel: id });
    if (next.far) {
      showFar(panel);
      return;
    }
    if (next.gentle) {
      pulse(panels[id], 'is-bump');
      ctx.sounds.gentle();
      return;
    }
    state = next;
    if (next.clicked) ctx.sounds[next.lamp ? 'lamp' : 'click'](panel.order);
    else if (next.turned) ctx.sounds.turn();
    else ctx.sounds.lift();
    paint();
    if (next.clicked) pulse(panels[id], 'is-pop');
    if (next.swapped) pulse(panels[panel.with], 'is-pop');
    if (next.solved) {
      solved = true;
      const spot = layout.slots[id];
      ctx.solved([spot.x, spot.y]);
    }
  }

  function ensureLoop() {
    if (stopLoop || ctx.reduced) return;
    stopLoop = loop((dt) => {
      let moving = false;
      for (const id of Object.keys(wheels)) {
        const wheel = wheels[id];
        const clicks = stepWheel(wheel, dt);
        if (clicks.length) applyTurn(id, clicks);
        paintTurn(id);
        if (!wheelResting(wheel)) moving = true;
      }
      if (body && layout?.rungs?.length) {
        const home = layout.rungs[state.at].x;
        const step = stepDrift(body, dt, { homeX: home, catches: pending == null ? neighbors() : [] });
        if (step.reaching != null && pending == null) pending = step.reaching;
        if (step.arrived && pending != null) arrive(pending);
        if (step.moving || body.held || pending != null) moving = true;
        placeAudrey();
      }
      if (!moving) {
        stopLoop?.();
        stopLoop = null;
      }
    });
  }

  return {
    kind: 'walk',
    backdrop() {
      const { w, h } = ctx.size();
      return { key: `hull:${ctx.time}:${w}x${h}:${mission.id || 'walk'}`, paint: () => paintHull({ time: ctx.time, width: w, height: h, layout: walkLayout(mission, w, h), layer: 'back' }) };
    },
    light() {
      const { w, h } = ctx.size();
      const [x, y] = lightFor(ctx.time, [0.14, 0.12], 0.6);
      return [x * w, y * h];
    },
    hint() {
      const tap = hintWalk(mission, state);
      if (!tap) return false;
      markHint([tap.rung !== undefined ? rungs[tap.rung] : panels[tap.panel]]);
      return true;
    },
    resize() {
      layoutAll();
      paint();
    },
    destroy() {
      stopLoop?.();
      stopLoop = null;
      for (const off of unbind) off();
    },
  };
}
