import {
  beaconsLeft,
  canUndo,
  chartStart,
  chartTap,
  chartUndo,
  hintStar,
  nextStars,
  ownerAt,
  routeLocked,
  routesOf,
} from '../chart.js';
import { CREW_COLOR } from '../crew.js';
import { CURRENT_SAY, LANTERNS_FIRST_SAY } from '../lines.js';
import { icon } from '../art.js';
import { chartBoard, chartLight, chartToy, paintRoom, shipToy } from '../painting.js';
import { boardSquare, el, markHint, place, pulse } from './common.js';

/**
 * Navigation: tap the next star on the map. Halos show where Horizon can go next; a rock just
 * bumps; currents only run one way; brass lanterns must be passed before the port.
 */
export function createChartView(ctx) {
  const { mission, pair } = ctx;
  let state = chartStart(mission, { pair });
  const routes = routesOf(mission);
  const square = boardSquare(ctx.scene);
  const art = el('div', 'sm-boardart');
  square.append(art);
  const nodes = {};
  let rockSeed = 3;
  for (const node of mission.nodes) {
    const kind = node.beacon ? 'beacon' : node.kind;
    rockSeed += 4;
    const label = { hazard: 'Rock', goal: 'Port', start: 'Start', beacon: 'Lantern' }[kind] || 'Star';
    const button = ctx.button(`sm-star is-${kind}`, label, `<span class="sm-toy">${chartToy(kind, { seed: rockSeed })}</span>`, () => onStar(node.id));
    place(button, node.x, node.y);
    if (node.marked) button.classList.add('is-marked');
    button.dataset.node = node.id;
    square.append(button);
    nodes[node.id] = button;
  }
  const ships = routes.map((route) => {
    const token = el('div', 'sm-ship', shipToy(route.who));
    if (route.who !== 'audrey') token.classList.add('is-crew');
    square.append(token);
    return token;
  });
  let undoRoute = null;
  const undo = ctx.button('sm-tap sm-undo', 'Undo', icon('undo'), () => onUndo(), { repeat: true });
  ctx.tray.append(undo);
  paint(false);

  function owners() {
    return state.paths.map((path, index) => {
      const route = routes[index];
      return path.slice(1).map((_, i) => {
        if (route.who !== 'audrey') return route.who;
        if (route.lead.length && i < route.lead.length - 1) return mission.crew?.id || 'mommy';
        return ownerAt(mission, index, path.slice(0, i + 1), pair);
      });
    });
  }

  function placeShips(animate) {
    const size = square.clientWidth || 1;
    state.paths.forEach((path, index) => {
      const at = mission.nodes.find((node) => node.id === path[path.length - 1]);
      const prev = mission.nodes.find((node) => node.id === path[path.length - 2]);
      const angle = prev ? Math.atan2(at.y - prev.y, at.x - prev.x) : 0;
      const token = ships[index];
      token.classList.toggle('is-still', !animate);
      token.style.transform = `translate(${(size * at.x) / 100}px, ${(size * at.y) / 100}px) rotate(${angle}rad)`;
    });
  }

  function paint(animate = true) {
    art.innerHTML = chartBoard(mission, state.paths, { owners: owners(), time: ctx.time });
    const next = nextStars(mission, state, { pair });
    const on = new Set(state.paths.flat());
    for (const [id, button] of Object.entries(nodes)) {
      const option = next.find((item) => item.node === id);
      button.classList.toggle('is-next', Boolean(option));
      button.classList.toggle('is-been', on.has(id));
      button.classList.toggle('is-dim', !option && !on.has(id));
      if (option) {
        const who = ownerAt(mission, option.route, state.paths[option.route], pair);
        button.style.setProperty('--halo', who === 'audrey' ? '#fff3cf' : CREW_COLOR[who]);
      }
      const node = mission.nodes.find((item) => item.id === id);
      if (node.beacon) button.querySelector('.sm-toy').innerHTML = chartToy('beacon', { lit: on.has(id) });
      if (node.kind === 'safe' && !node.beacon) button.querySelector('.sm-toy').innerHTML = chartToy('safe', { lit: on.has(id) });
    }
    routes.forEach((route, index) => ships[index].classList.toggle('is-locked', routeLocked(mission, index, pair)));
    undo.classList.toggle('is-off', !canUndo(mission, state, { pair }));
    placeShips(animate);
  }

  function onStar(id) {
    const out = chartTap(mission, state, id, { pair });
    ctx.acted();
    undoRoute = null;
    if (out.moved || out.undo) {
      const had = beaconsLeft(mission, state.paths).length;
      state = out.state;
      const len = state.paths[out.route].length;
      if (out.undo) ctx.sounds.back();
      else if (beaconsLeft(mission, state.paths).length < had) ctx.sounds.lantern();
      else ctx.sounds.star(len - 2);
      paint();
      if (out.solved) {
        const goal = mission.nodes.find((node) => node.id === id);
        ctx.solved(pointAt(goal));
      }
      return;
    }
    if (out.bumped) {
      pulse(nodes[id], 'is-bump');
      ctx.sounds.bump();
      return;
    }
    if (out.current) {
      pulse(nodes[id], 'is-nope');
      ctx.sounds.gentle();
      ctx.say(CURRENT_SAY);
      return;
    }
    if (out.needBeacons) {
      for (const beacon of beaconsLeft(mission, state.paths)) pulse(nodes[beacon], 'is-call');
      ctx.sounds.gentle();
      ctx.say(LANTERNS_FIRST_SAY);
      return;
    }
    for (const option of nextStars(mission, state, { pair })) pulse(nodes[option.node], 'is-call');
    ctx.sounds.gentle();
  }

  function onUndo() {
    // Undo after a hint backs up the ship the hint meant, not whichever moved last.
    const out = chartUndo(mission, state, { pair, route: undoRoute });
    undoRoute = null;
    ctx.acted();
    if (!out.undone) {
      ctx.sounds.gentle();
      return;
    }
    state = out.state;
    ctx.sounds.back();
    paint();
  }

  function pointAt(node) {
    const stage = ctx.stage.getBoundingClientRect();
    const box = square.getBoundingClientRect();
    return [box.left - stage.left + (box.width * node.x) / 100, box.top - stage.top + (box.height * node.y) / 100];
  }

  /** The chart in stage px, so the room's decor keeps out from under it. */
  function chartRect() {
    const { w, h } = ctx.size();
    const side = Math.min(w, h);
    return { x: (w - side) / 2 + side * 0.02, y: (h - side) / 2 + side * 0.02, w: side * 0.96, h: side * 0.96 };
  }

  return {
    kind: 'chart',
    backdrop() {
      const { w, h } = ctx.size();
      const avoid = chartRect();
      return { key: `nav:${ctx.time}:${w}x${h}`, paint: () => paintRoom({ room: 'navigation', time: ctx.time, width: w, height: h, avoid }) };
    },
    light() {
      const [x, y] = chartLight(ctx.time);
      return pointAt({ x, y });
    },
    hint() {
      const hint = hintStar(mission, state, { pair });
      if (!hint) return false;
      undoRoute = hint.undo ? hint.route : null;
      markHint([hint.undo ? undo : nodes[hint.node]]);
      return true;
    },
    resize() {
      placeShips(false);
    },
    destroy() {},
  };
}
