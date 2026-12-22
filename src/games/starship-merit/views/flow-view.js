import { loop } from '../../../kit/motion.js';
import { CREW_COLOR } from '../crew.js';
import {
  flowStart,
  groupOf,
  hintValve,
  movableValves,
  ownerOfValve,
  reachedNodes,
  toggleValve,
} from '../flow.js';
import { wheelLine } from '../lines.js';
import { boardLight, flowBoard, paintRoom, roomLight, valveIcon } from '../painting.js';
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
import { boardSquare, el, markHint, place } from './common.js';
import { followFinger, pieceCenter } from './hands.js';

/** Engineering: brass wheels on real pipes. A finger turns them; they settle on a quarter. */
export function createFlowView(ctx) {
  const { mission, pair } = ctx;
  let blocked = flowStart(mission, { pair });
  let fed = reachedNodes(mission, blocked);
  const movable = new Set(movableValves(mission, { pair }));
  const square = boardSquare(ctx.scene);
  const art = el('div', 'sm-boardart');
  const glow = el('div', 'sm-nodefx');
  square.append(art, glow);
  const buttons = {};
  const wheels = {};
  const unbind = [];
  let stopLoop = null;
  let solved = false;
  let scraping = false;

  for (const [id, spot] of Object.entries(mission.valves)) {
    const owner = ownerOfValve(mission, id);
    const key = groupOf(mission, id)[0];
    if (!wheels[key]) wheels[key] = createWheel({ locked: !movable.has(id) });
    const wheel = wheels[key];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sm-valve';
    button.setAttribute('aria-label', owner === 'audrey' ? 'Valve' : `${mission.crew.name}'s valve`);
    const face = document.createElement('span');
    face.className = 'sm-wheel';
    button.append(face);
    place(button, spot.x, spot.y);
    if (owner !== 'audrey') {
      button.classList.add('is-crew');
      button.style.setProperty('--ring', CREW_COLOR[owner]);
    }
    if (!movable.has(id)) button.classList.add('is-set');
    if (groupOf(mission, id).length > 1) button.classList.add('is-lever');
    button.dataset.valve = id;
    square.append(button);
    buttons[id] = button;
    unbind.push(followFinger(button, {
      onGrab(point) {
        if (solved) return;
        ctx.acted();
        if (!movable.has(id)) {
          ctx.sounds.gentle();
          ctx.say(wheelLine(mission.crew));
        }
        const center = pieceCenter(button);
        grabWheel(wheel, pointerAngle(center.x, center.y, point.x, point.y));
        scraping = true;
        ensureLoop();
      },
      onDrag(point, dt) {
        if (solved) return;
        const center = pieceCenter(button);
        const clicks = dragWheel(wheel, pointerAngle(center.x, center.y, point.x, point.y), dt);
        applyClicks(id, clicks);
        paintWheels();
      },
      onTap() {
        if (solved) return;
        ctx.acted();
        if (ctx.reduced) {
          applyClicks(id, finishWheel(wheel, 1));
          paintWheels();
          return;
        }
        nudgeWheel(wheel, 1);
        ensureLoop();
      },
      onRelease() {
        if (solved) return;
        if (ctx.reduced) {
          wheel.held = false;
          wheel.velocity = 0;
          wheel.goal = null;
          wheel.angle = wheel.committed * (Math.PI / 2);
          paintWheels();
          return;
        }
        releaseWheel(wheel);
        ensureLoop();
      },
    }));
  }
  paintBoard();
  paintWheels();

  function portrait() {
    const { w, h } = ctx.size();
    return h > w;
  }

  function paintBoard() {
    art.innerHTML = flowBoard(mission, blocked, fed, { time: ctx.time, plate: portrait() ? 0.6 : 0.84 });
    const bits = [];
    for (const node of mission.nodes) {
      if (!fed.has(node.id)) continue;
      const style = `left:${node.x}%;top:${node.y}%`;
      if (node.kind === 'leak' && node.look === 'drip') bits.push(`<i class="sm-drip" style="${style}"></i>`);
      if (node.kind === 'leak' && node.look === 'spark') bits.push(`<i class="sm-spark" style="${style}"></i>`);
      if (node.kind === 'keep') bits.push(`<i class="sm-alive" style="${style}"></i>`);
    }
    glow.innerHTML = bits.join('');
  }

  function paintWheels() {
    for (const [id, button] of Object.entries(buttons)) {
      const wheel = wheels[groupOf(mission, id)[0]];
      const shut = blocked.includes(id);
      button.classList.toggle('is-shut', shut);
      button.setAttribute('aria-pressed', shut ? 'true' : 'false');
      const face = button.querySelector('.sm-wheel');
      if (button.dataset.drawn !== (shut ? 's' : 'o')) {
        button.dataset.drawn = shut ? 's' : 'o';
        face.innerHTML = valveIcon(shut);
      }
      face.style.transform = `rotate(${wheel.angle}rad)`;
    }
  }

  function applyClicks(id, clicks) {
    if (!clicks.length || !movable.has(id) || solved) return;
    const before = fed;
    for (const _dir of clicks) {
      const step = toggleValve(mission, blocked, id);
      blocked = step.blocked;
      fed = reachedNodes(mission, blocked);
      ctx.sounds.valve(step.shut);
      const woke = mission.nodes.some((node) => node.kind === 'keep' && fed.has(node.id) && !before.has(node.id));
      if (woke) ctx.sounds.trickle();
      paintBoard();
      if (step.solved) {
        solved = true;
        const keep = mission.nodes.find((node) => node.kind === 'keep');
        ctx.solved(pointAt(keep));
        return;
      }
    }
  }

  function pointAt(node) {
    const stage = ctx.stage.getBoundingClientRect();
    const box = square.getBoundingClientRect();
    return [box.left - stage.left + (box.width * node.x) / 100, box.top - stage.top + (box.height * node.y) / 100];
  }

  function boardRect() {
    const { w, h } = ctx.size();
    const side = Math.min(w, h);
    return { x: (w - side) / 2, y: (h - side) / 2, w: side, h: side };
  }

  function ensureLoop() {
    if (stopLoop || ctx.reduced) return;
    stopLoop = loop((dt) => {
      const clicks = new Map();
      for (const [id] of Object.entries(buttons)) {
        const key = groupOf(mission, id)[0];
        if (clicks.has(key)) continue;
        const wheel = wheels[key];
        const turned = stepWheel(wheel, dt);
        if (turned.length) clicks.set(key, { id, turned });
      }
      for (const { id, turned } of clicks.values()) applyClicks(id, turned);
      const live = Object.values(wheels).some((wheel) => !wheelResting(wheel));
      if (scraping) {
        const turning = Object.values(wheels).some((wheel) => wheel.held && Math.abs(wheel.velocity) > 1.2);
        if (turning) ctx.sounds.valveScrape();
        if (!Object.values(wheels).some((wheel) => wheel.held)) scraping = false;
      }
      paintWheels();
      if (!live) {
        stopLoop?.();
        stopLoop = null;
      }
    });
  }

  return {
    kind: 'flow',
    backdrop() {
      const { w, h } = ctx.size();
      const avoid = boardRect();
      return { key: `eng:${ctx.time}:${w}x${h}`, paint: () => paintRoom({ room: 'engineering', time: ctx.time, width: w, height: h, avoid }) };
    },
    light() {
      const own = boardLight(mission);
      if (own) return pointAt({ x: own[0], y: own[1] });
      const { w, h } = ctx.size();
      return roomLight({ room: 'engineering', width: w, height: h, avoid: boardRect() });
    },
    hint() {
      const id = hintValve(mission, blocked, { pair });
      if (!id) return false;
      markHint(groupOf(mission, id).map((member) => buttons[member]));
      return true;
    },
    resize() {
      paintBoard();
      paintWheels();
    },
    destroy() {
      stopLoop?.();
      stopLoop = null;
      for (const off of unbind) off();
    },
  };
}
