/**
 * Pipe and switch puzzles. A shut valve stops flow. No clocks.
 * Water and power never mix: a source only reaches through pipes of its own medium.
 * A lever turns every wheel in its group at once.
 */

export const LATTICE_STEP = 25;
export const LATTICE_START = 12;

const round = (value) => Math.round(value * 100) / 100;

export function mediumOf(item) {
  return item?.medium || 'water';
}

export function valveIds(mission) {
  const ids = [];
  for (const pipe of mission.pipes) {
    if (pipe.valve && !ids.includes(pipe.valve)) ids.push(pipe.valve);
  }
  return ids;
}

/** The valves that move with this one (a lever group), or just the valve. */
export function groupOf(mission, valveId) {
  for (const ids of Object.values(mission.levers || {})) {
    if (ids.includes(valveId)) return [...ids];
  }
  return [valveId];
}

/** Control units: one per lone valve, one per lever. */
export function unitsOf(mission) {
  const seen = new Set();
  const units = [];
  for (const id of valveIds(mission)) {
    if (seen.has(id)) continue;
    const group = groupOf(mission, id);
    for (const member of group) seen.add(member);
    units.push(group);
  }
  return units;
}

export function reachedNodes(mission, blocked) {
  const block = new Set(blocked);
  const seen = new Set();
  for (const source of mission.nodes.filter((node) => node.kind === 'source')) {
    const medium = mediumOf(source);
    const local = new Set();
    const queue = [source.id];
    while (queue.length) {
      const id = queue.pop();
      if (local.has(id)) continue;
      local.add(id);
      seen.add(id);
      for (const pipe of mission.pipes) {
        if (mediumOf(pipe) !== medium) continue;
        if (pipe.valve && block.has(pipe.valve)) continue;
        if (pipe.from === id && !local.has(pipe.to)) queue.push(pipe.to);
        else if (pipe.to === id && !local.has(pipe.from)) queue.push(pipe.from);
      }
    }
  }
  return seen;
}

export function flowSolved(mission, blocked) {
  const reach = reachedNodes(mission, blocked);
  const leaks = mission.nodes.filter((node) => node.kind === 'leak');
  const keeps = mission.nodes.filter((node) => node.kind === 'keep');
  if (!leaks.length || !keeps.length) return false;
  return leaks.every((node) => !reach.has(node.id)) && keeps.every((node) => reach.has(node.id));
}

function unitShut(unit, blocked) {
  return blocked.includes(unit[0]);
}

/**
 * The set of shut valves that solves the board with the fewest turns from `from`
 * (ties go to fewer shut valves). Only `movable` valves may change.
 */
export function solveFlow(mission, from = mission.startBlocked || [], { movable = null } = {}) {
  const units = unitsOf(mission);
  const free = units.map((unit) => !movable || unit.every((id) => movable.includes(id)));
  let best = null;
  const total = 1 << units.length;
  for (let mask = 0; mask < total; mask += 1) {
    const blocked = [];
    let moves = 0;
    let fixed = true;
    for (let bit = 0; bit < units.length; bit += 1) {
      const shut = Boolean(mask & (1 << bit));
      if (shut !== unitShut(units[bit], from)) {
        if (!free[bit]) {
          fixed = false;
          break;
        }
        moves += 1;
      }
      if (shut) blocked.push(...units[bit]);
    }
    if (!fixed || !flowSolved(mission, blocked)) continue;
    if (!best || moves < best.moves || (moves === best.moves && blocked.length < best.blocked.length)) {
      best = { blocked, moves };
    }
  }
  return best ? best.blocked : null;
}

/** How many turns (a lever counts once) the nearest solution needs. */
export function fewestMoves(mission, from = mission.startBlocked || [], options) {
  const solution = solveFlow(mission, from, options);
  if (!solution) return Infinity;
  return unitsOf(mission).filter((unit) => unitShut(unit, from) !== unitShut(unit, solution)).length;
}

export function toggleValve(mission, blocked, valveId) {
  if (!valveIds(mission).includes(valveId)) return { blocked: [...blocked], solved: flowSolved(mission, blocked) };
  const group = groupOf(mission, valveId);
  const shut = blocked.includes(valveId);
  let next = blocked.filter((id) => !group.includes(id));
  if (!shut) next = [...next, ...group];
  return { blocked: next, solved: flowSolved(mission, next), shut: !shut, group };
}

/** The crewmate's valves on a shared job. In solo play they are already set and stay put. */
export function crewValves(mission) {
  return mission.crew?.valves || [];
}

export function flowStart(mission, { pair = false } = {}) {
  const start = [...(mission.startBlocked || [])];
  const crew = crewValves(mission);
  if (pair || !crew.length) return start;
  const solution = solveFlow(mission, start);
  if (!solution) return start;
  const next = start.filter((id) => !crew.includes(id));
  for (const id of crew) if (solution.includes(id)) next.push(id);
  return next;
}

/** Valves a finger may turn right now. */
export function movableValves(mission, { pair = false } = {}) {
  const crew = crewValves(mission);
  return valveIds(mission).filter((id) => pair || !crew.includes(id));
}

export function ownerOfValve(mission, valveId) {
  return crewValves(mission).includes(valveId) ? mission.crew.id : 'audrey';
}

/** A valve whose state differs from the nearest solution, or null when solved. */
export function hintValve(mission, blocked, { pair = false } = {}) {
  if (flowSolved(mission, blocked)) return null;
  const movable = movableValves(mission, { pair });
  const solution = solveFlow(mission, blocked, { movable });
  if (!solution) return null;
  const wrong = unitsOf(mission).filter((unit) => unitShut(unit, blocked) !== unitShut(unit, solution));
  const mine = wrong.find((unit) => ownerOfValve(mission, unit[0]) === 'audrey');
  return (mine || wrong[0])?.[0] || null;
}

/**
 * Author a board on a 4x4 lattice (columns and rows 0..3, halves allowed).
 * Valves sit at pipe midpoints, so every wheel is on its own pipe.
 * nodes: { id: [kind, col, row, { look, medium }] }, pipes: [[from, to, { fixed, valve, medium }]].
 */
export function latticeFlow({ nodes, pipes, startBlocked = [], levers, ...rest }) {
  const spot = (value) => round(LATTICE_START + value * LATTICE_STEP);
  const list = Object.entries(nodes).map(([id, [kind, col, row, extra = {}]]) => ({
    id,
    kind,
    x: spot(col),
    y: spot(row),
    ...extra,
  }));
  const at = Object.fromEntries(list.map((node) => [node.id, node]));
  const outPipes = [];
  const valves = {};
  let count = 0;
  for (const [from, to, options = {}] of pipes) {
    const pipe = { from, to };
    const medium = options.medium || at[from].medium;
    if (medium) pipe.medium = medium;
    if (!options.fixed) {
      count += 1;
      const valve = options.valve || `v${count}`;
      pipe.valve = valve;
      valves[valve] = { x: round((at[from].x + at[to].x) / 2), y: round((at[from].y + at[to].y) / 2) };
    }
    outPipes.push(pipe);
  }
  const mission = { kind: 'flow', nodes: list, pipes: outPipes, valves, startBlocked, ...rest };
  if (levers) mission.levers = levers;
  return mission;
}
