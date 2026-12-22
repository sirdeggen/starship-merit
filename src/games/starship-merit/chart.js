/**
 * Star charts. Tap the next star on the map. A rock only bumps: nothing on the route is lost.
 * Links are [a, b] both ways, or [a, b, '>'] for a one-way current from a to b.
 * Beacons must all be on the route before the port counts. Some maps fly two ships.
 */

export function nodeById(mission, id) {
  return mission.nodes.find((node) => node.id === id) || null;
}

/** Every route on the map: one ship, or one per crew member. `lead` is a pre-plotted opening. */
export function routesOf(mission) {
  if (mission.ships?.length) {
    return mission.ships.map((ship) => ({ who: ship.who, start: ship.start, goal: ship.goal, lead: [] }));
  }
  return [{ who: 'audrey', start: mission.start, goal: mission.goal, lead: mission.crewPath || [] }];
}

export function canStep(mission, from, to) {
  return mission.links.some(([a, b, dir]) => (a === from && b === to) || (!dir && b === from && a === to));
}

/** Stars a route may step to from `id`, following currents. */
export function forwardOf(mission, id) {
  const out = [];
  for (const [a, b, dir] of mission.links) {
    if (a === id && !out.includes(b)) out.push(b);
    else if (!dir && b === id && !out.includes(a)) out.push(a);
  }
  return out;
}

export function beaconsOf(mission) {
  return mission.nodes.filter((node) => node.beacon).map((node) => node.id);
}

export function beaconsLeft(mission, paths) {
  const been = new Set(paths.flat());
  return beaconsOf(mission).filter((id) => !been.has(id));
}

function crewId(mission) {
  return mission.crew?.id || 'mommy';
}

/** In solo play a crewmate's own ship is flown for them and stays put. */
export function routeLocked(mission, index, pair) {
  return !pair && routesOf(mission)[index].who !== 'audrey';
}

/** How far back Undo may go on a route: never into the crewmate's finished leg. */
export function floorOf(mission, index, path, pair) {
  const route = routesOf(mission)[index];
  if (routeLocked(mission, index, pair)) return path.length;
  if (!route.lead.length) return 1;
  if (!pair) return route.lead.length;
  return path.length >= route.lead.length ? route.lead.length : 1;
}

/** Whose move it is on this route. */
export function ownerAt(mission, index, path, pair) {
  const route = routesOf(mission)[index];
  if (route.who !== 'audrey') return route.who;
  if (pair && route.lead.length && path.length < route.lead.length) return crewId(mission);
  return 'audrey';
}

export function chartStart(mission, { pair = false } = {}) {
  const routes = routesOf(mission);
  const paths = routes.map((route) => (!pair && route.lead.length ? [...route.lead] : [route.start]));
  const state = { paths, moves: [] };
  routes.forEach((route, index) => {
    if (!routeLocked(mission, index, pair)) return;
    const solved = solveRoute(mission, index, paths[index], paths);
    if (solved) state.paths[index] = solved;
  });
  return state;
}

function atGoal(route, path) {
  return path[path.length - 1] === route.goal;
}

export function chartSolved(mission, state) {
  const routes = routesOf(mission);
  return routes.every((route, index) => atGoal(route, state.paths[index])) && !beaconsLeft(mission, state.paths).length;
}

function clone(state) {
  return { paths: state.paths.map((path) => [...path]), moves: [...state.moves] };
}

/** Shortest safe completion of one route from `from`, or null. */
export function solveRoute(mission, index, from, allPaths = []) {
  const route = routesOf(mission)[index];
  const hazards = new Set(mission.nodes.filter((node) => node.kind === 'hazard').map((node) => node.id));
  const otherGoals = new Set(routesOf(mission).map((item) => item.goal).filter((goal) => goal !== route.goal));
  const others = allPaths.filter((_, at) => at !== index).flat();
  const need = (path) => beaconsLeft(mission, [path, others]).length === 0;
  const queue = [[...from]];
  const seen = new Set([from.join('>')]);
  for (let head = 0; head < queue.length && head < 200000; head += 1) {
    const path = queue[head];
    const tip = path[path.length - 1];
    if (tip === route.goal) {
      if (need(path)) return path;
      continue;
    }
    for (const next of forwardOf(mission, tip)) {
      if (hazards.has(next) || otherGoals.has(next) || path.includes(next)) continue;
      const longer = [...path, next];
      const key = longer.join('>');
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(longer);
    }
  }
  return null;
}

/** A whole solved chart from the start (both ships on a two-ship map). */
export function solveChart(mission, { pair = false } = {}) {
  const state = chartStart(mission, { pair });
  for (let index = 0; index < state.paths.length; index += 1) {
    const path = solveRoute(mission, index, state.paths[index], state.paths);
    if (!path) return null;
    state.paths[index] = path;
  }
  return state;
}

function pickNearest(mission, state, routes, nodeId) {
  const node = nodeById(mission, nodeId);
  let best = null;
  for (const index of routes) {
    const path = state.paths[index];
    const tip = nodeById(mission, path[path.length - 1]);
    const dist = Math.hypot(tip.x - node.x, tip.y - node.y) + (routesOf(mission)[index].who === 'audrey' ? 0 : 0.01);
    if (!best || dist < best.dist) best = { index, dist };
  }
  return best.index;
}

/**
 * One tap on a star. Returns { state, solved } plus what happened:
 * moved, undo, bumped (a rock), current (against a one-way current), needBeacons, far.
 */
export function chartTap(mission, state, nodeId, { pair = false } = {}) {
  const node = nodeById(mission, nodeId);
  const routes = routesOf(mission);
  const solved = chartSolved(mission, state);
  if (!node || solved) return { state, solved };
  const forward = [];
  const against = [];
  const backs = [];
  routes.forEach((route, index) => {
    if (routeLocked(mission, index, pair)) return;
    const path = state.paths[index];
    const tip = path[path.length - 1];
    if (path.length >= 2 && path[path.length - 2] === nodeId && path.length > floorOf(mission, index, path, pair)) backs.push(index);
    if (atGoal(route, path) || path.includes(nodeId)) return;
    if (node.kind === 'goal' && nodeId !== route.goal) return;
    if (canStep(mission, tip, nodeId)) forward.push(index);
    else if (canStep(mission, nodeId, tip)) against.push(index);
  });
  if (forward.length) {
    const index = pickNearest(mission, state, forward, nodeId);
    if (node.kind === 'hazard') return { state, solved, bumped: true, route: index };
    if (nodeId === routes[index].goal) {
      const trial = clone(state);
      trial.paths[index].push(nodeId);
      if (beaconsLeft(mission, trial.paths).length) return { state, solved, needBeacons: true, route: index };
    }
    const next = clone(state);
    next.paths[index].push(nodeId);
    next.moves.push(index);
    return { state: next, solved: chartSolved(mission, next), moved: true, route: index };
  }
  if (backs.length) {
    const index = backs[0];
    const next = clone(state);
    next.paths[index].pop();
    const at = next.moves.lastIndexOf(index);
    if (at >= 0) next.moves.splice(at, 1);
    return { state: next, solved: false, undo: true, route: index };
  }
  if (against.length) return { state, solved, current: true, route: against[0] };
  return { state, solved, far: true, bumped: node.kind === 'hazard' };
}

export function canUndo(mission, state, { pair = false } = {}) {
  return state.paths.some((path, index) => path.length > floorOf(mission, index, path, pair));
}

/**
 * Undo the latest step that is Audrey's (or the grown-up's) to take back. With `route`, only that
 * route steps back (the hint's stuck ship), whatever moved last.
 */
export function chartUndo(mission, state, { pair = false, route = null } = {}) {
  const next = clone(state);
  const mine = (index) => route === null || route === undefined || index === route;
  for (let at = next.moves.length - 1; at >= 0; at -= 1) {
    const index = next.moves[at];
    const path = next.paths[index];
    if (mine(index) && path.length > floorOf(mission, index, path, pair)) {
      path.pop();
      next.moves.splice(at, 1);
      return { state: next, undone: true, route: index };
    }
  }
  for (let index = next.paths.length - 1; index >= 0; index -= 1) {
    const path = next.paths[index];
    if (mine(index) && path.length > floorOf(mission, index, path, pair)) {
      path.pop();
      return { state: next, undone: true, route: index };
    }
  }
  return { state, undone: false };
}

/** Safe stars each open route could step to next (for the soft halos). */
export function nextStars(mission, state, { pair = false } = {}) {
  const out = [];
  const routes = routesOf(mission);
  routes.forEach((route, index) => {
    if (routeLocked(mission, index, pair)) return;
    const path = state.paths[index];
    if (atGoal(route, path)) return;
    for (const id of forwardOf(mission, path[path.length - 1])) {
      const node = nodeById(mission, id);
      if (!node || node.kind === 'hazard' || path.includes(id)) continue;
      if (node.kind === 'goal' && id !== route.goal) continue;
      out.push({ route: index, node: id });
    }
  });
  return out;
}

/** The next helpful tap: { route, node }, or { route, undo: true } when the route is stuck. */
export function hintStar(mission, state, { pair = false } = {}) {
  if (chartSolved(mission, state)) return null;
  const routes = routesOf(mission);
  const order = routes.map((_, index) => index).sort((a, b) => (routes[a].who === 'audrey' ? -1 : 0) - (routes[b].who === 'audrey' ? -1 : 0));
  for (const index of order) {
    if (routeLocked(mission, index, pair)) continue;
    const path = state.paths[index];
    if (atGoal(routes[index], path) && !beaconsLeft(mission, state.paths).length) continue;
    const plan = solveRoute(mission, index, path, state.paths);
    if (plan && plan.length > path.length) return { route: index, node: plan[path.length] };
    if (path.length > floorOf(mission, index, path, pair)) return { route: index, undo: true, node: path[path.length - 2] };
  }
  return null;
}

/** Steps on the solved route where two or more safe stars are open: real choices. */
export function decisions(mission) {
  const solved = solveChart(mission);
  if (!solved) return 0;
  const start = chartStart(mission);
  let count = 0;
  solved.paths.forEach((path, index) => {
    if (routeLocked(mission, index, false)) return;
    for (let at = start.paths[index].length - 1; at < path.length - 1; at += 1) {
      const options = forwardOf(mission, path[at]).filter((id) => {
        const node = nodeById(mission, id);
        return node && node.kind !== 'hazard' && !path.slice(0, at + 1).includes(id);
      });
      if (options.length >= 2) count += 1;
    }
  });
  return count;
}

/** Whether a two-crew game needs a move from each person. */
export function chartNeedsBoth(mission) {
  const routes = routesOf(mission);
  if (routes.some((route) => route.who !== 'audrey')) return true;
  return routes.some((route) => route.lead.length > 1);
}
