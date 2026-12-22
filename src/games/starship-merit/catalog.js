/**
 * Horizon's missions. Rank follows finished work.
 * Cadet keeps engineering. Two deck jobs open the docking bay and the lab.
 * A soft dock at Aurora earns ensign and the chart table.
 * Two charted routes earn lieutenant, and with it the airlock.
 * Both first lab jobs and the antenna walk earn commander, and the bridge door opens.
 * The captain's chair, behind that door, makes her captain.
 */

import { AUDREY, CREW } from './crew.js';
import { BRIDGE } from './missions/bridge.js';
import { DOCKING } from './missions/docking.js';
import { ENGINEERING } from './missions/engineering.js';
import { NAVIGATION } from './missions/navigation.js';
import { SCIENCE } from './missions/science.js';
import { SPACEWALK } from './missions/spacewalk.js';
import { fewestMoves, unitsOf } from './flow.js';
import { beaconsOf, decisions, solveChart } from './chart.js';

export { CREW };

export const RANKS = ['cadet', 'ensign', 'lieutenant', 'commander', 'captain'];

export const RANK_SAY = {
  cadet: 'Cadet Audrey. The bridge door is locked. Her wrench is on deck four.',
  ensign: 'Ensign Audrey. The pin is hers. She docked Horizon with Aurora Station.',
  lieutenant: 'Lieutenant Audrey. The chart table, the lab, and the airlock trust her work.',
  commander: 'Commander Audrey. The bridge door is open. Every pin was earned.',
  captain: 'Captain Audrey. Horizon is hers to steer, and the whole crew signed the log.',
};

/** Four voyages, each in its own light. The captain's finale turns moonlight into sunrise. */
export const VOYAGES = [
  { id: 'deck-four', title: 'Deck Four', rank: 'cadet', time: 'golden' },
  { id: 'aurora-run', title: 'Aurora Run', rank: 'ensign', time: 'noon' },
  { id: 'two-suns', title: 'Twin Suns', rank: 'lieutenant', time: 'dusk' },
  { id: 'moon-watch', title: 'Moon Watch', rank: 'commander', time: 'moon' },
];

export const TIMES = ['golden', 'noon', 'dusk', 'moon', 'sunrise'];

export const STATIONS = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'docking', label: 'Docking' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'science', label: 'Science' },
  { id: 'spacewalk', label: 'Spacewalk' },
  { id: 'bridge', label: 'Captain\'s deck' },
];

export const LOCK_SAY = {
  docking: 'The docking bay opens after two deck jobs are done.',
  navigation: 'The chart table opens with the ensign pin.',
  science: 'The lab opens after two deck jobs are done.',
  spacewalk: 'The airlock opens when she is a lieutenant.',
  bridge: 'The bridge door opens for a commander.',
};

const POOL = [...ENGINEERING, ...DOCKING, ...NAVIGATION, ...SCIENCE, ...SPACEWALK, ...BRIDGE];

/** Play order. Catalog order is also the order "Next job" suggests. */
export const ORDER = [
  // Deck Four
  'day-one', 'garden-tap', 'spare-loop', 'night-watch', 'tug-bay', 'sample-sort', 'two-drips', 'pattern-log',
  'aurora-dock', 'bunk-fans', 'jar-colors', 'lamp-row',
  // Aurora Run
  'debris-field', 'harbor-dock', 'first-fork', 'three-trays', 'mixed-deck', 'twin-suns', 'lantern-lane',
  'beacon-pair', 'pattern-aab', 'relay-run', 'cargo-tug', 'linked-lever', 'drift-current',
  // Twin Suns
  'antenna-walk', 'size-line', 'solar-wing', 'long-way', 'pump-house', 'count-trays', 'hand-over-hand',
  'twin-sun-berth', 'odd-sample', 'two-ships', 'swap-plates', 'daddy-loop', 'pattern-abc', 'far-dock',
  'lamp-string', 'star-garden',
  // Moon Watch
  'deep-circuit', 'quiet-dock', 'comet-lane', 'array-fix', 'archive', 'last-lamp', 'moon-harbor',
  'dish-align', 'turning-ring', 'two-way-sort', 'dark-nebula', 'long-walk', 'night-berth',
  'heart-of-horizon', 'pattern-grow', 'home-lane', 'bow-lamp', 'horizon-home', 'captains-chair',
];

const POOL_BY_ID = new Map(POOL.map((mission) => [mission.id, mission]));
export const MISSIONS = ORDER.map((id) => POOL_BY_ID.get(id));

const BY_ID = new Map(MISSIONS.map((mission) => [mission.id, mission]));

export const LEGACY_IDS = [
  'day-one', 'spare-loop', 'night-watch', 'aurora-dock', 'harbor-dock', 'debris-field', 'twin-suns', 'relay-run',
  'sample-sort', 'pattern-log', 'antenna-walk', 'deep-circuit', 'comet-lane', 'quiet-dock', 'archive', 'array-fix',
];

const NAV_IDS = ['debris-field', 'twin-suns', 'relay-run'];
const LAB_IDS = ['sample-sort', 'pattern-log'];

export function missionById(id) {
  return BY_ID.get(id) || null;
}

export function rankIndex(rank) {
  const index = RANKS.indexOf(rank);
  return index < 0 ? 0 : index;
}

export function rankOf(done) {
  const has = (id) => done.includes(id);
  if (!has('aurora-dock')) return 'cadet';
  if (NAV_IDS.filter(has).length < 2) return 'ensign';
  if (LAB_IDS.filter(has).length < 2 || !has('antenna-walk')) return 'lieutenant';
  if (!has('captains-chair')) return 'commander';
  return 'captain';
}

export function stationsOpen(done) {
  const open = new Set(['engineering']);
  const deck = done.filter((id) => missionById(id)?.station === 'engineering').length;
  if (deck >= 2) {
    open.add('docking');
    open.add('science');
  }
  const rank = rankIndex(rankOf(done));
  if (rank >= 1) open.add('navigation');
  if (rank >= 2) {
    open.add('science');
    open.add('spacewalk');
  }
  if (rank >= 3) open.add('bridge');
  return STATIONS.map((station) => station.id).filter((id) => open.has(id));
}

export function bridgeOpen(done) {
  return rankIndex(rankOf(done)) >= 3;
}

/** Pins are objects she earns. The cadet pin comes with the first log entry. */
export function pinsFor(done) {
  const pins = [];
  const rank = rankIndex(rankOf(done));
  if (done.includes('day-one')) pins.push('cadet');
  if (done.includes('aurora-dock')) pins.push('ensign');
  if (rank >= 2) pins.push('lieutenant');
  if (rank >= 3) pins.push('commander');
  if (rank >= 4) pins.push('captain');
  return pins;
}

export function creditsFor(mission) {
  const credits = [];
  for (const member of mission.team || []) credits.push({ name: CREW[member.id].name, work: member.work });
  if (mission.crew) credits.push({ name: mission.crew.name, work: mission.crew.work });
  credits.push({ name: AUDREY.name, work: mission.audreyWork });
  return credits;
}

export function isPlayable(done, id) {
  const mission = missionById(id);
  if (!mission || done.includes(id)) return false;
  if (mission.after && !done.includes(mission.after)) return false;
  if (!stationsOpen(done).includes(mission.station)) return false;
  if (mission.minRank && rankIndex(rankOf(done)) < rankIndex(mission.minRank)) return false;
  if (mission.needs?.count && done.length < mission.needs.count) return false;
  return true;
}

export function stationMissions(stationId) {
  return MISSIONS.filter((mission) => mission.station === stationId);
}

export function prerequisitesFor(id) {
  const done = [];
  for (let guard = 0; guard <= MISSIONS.length && !isPlayable(done, id); guard += 1) {
    const next = MISSIONS.find((mission) => isPlayable(done, mission.id));
    if (!next) break;
    done.push(next.id);
  }
  return done;
}

export function completeAll(done = []) {
  const next = [...done];
  for (let guard = 0; guard <= MISSIONS.length; guard += 1) {
    const mission = MISSIONS.find((item) => isPlayable(next, item.id));
    if (!mission) break;
    next.push(mission.id);
  }
  return next;
}

/** The first open job in play order, or null when every job is done. */
export function nextJob(done, stationId = null) {
  const mission = MISSIONS.find((item) => (!stationId || item.station === stationId) && isPlayable(done, item.id));
  return mission ? mission.id : null;
}

export function voyageById(id) {
  return VOYAGES.find((voyage) => voyage.id === id) || VOYAGES[0];
}

export function voyageOf(mission) {
  return voyageById(mission?.voyage);
}

export function voyageMissions(voyageId) {
  return MISSIONS.filter((mission) => mission.voyage === voyageId);
}

export function voyageDone(done, voyageId) {
  return voyageMissions(voyageId).every((mission) => done.includes(mission.id));
}

/** The first voyage still to finish (voyages can finish out of order), or null. */
export function nextVoyage(done) {
  return VOYAGES.find((voyage) => !voyageDone(done, voyage.id)) || null;
}

/** The light of a job: its voyage's time of day. */
export function timeOf(mission) {
  return mission?.time || voyageOf(mission).time;
}

/** The light on the bridge follows her rank; a captain sees the sunrise. */
export function bridgeTime(rank) {
  if (rank === 'captain') return 'sunrise';
  return VOYAGES[Math.min(rankIndex(rank), VOYAGES.length - 1)].time;
}

/** Jobs still to do before the finale job opens (0 once it can). */
export function jobsBeforeHome(done) {
  const home = missionById('horizon-home');
  return Math.max(0, (home.needs?.count || 0) - done.length);
}

const WATCH_STATIONS = ['engineering', 'docking', 'navigation', 'science', 'spacewalk'];

/**
 * Captain's watch: four finished jobs, one from each of four stations, chosen by the
 * watch counter so each watch is a little different.
 */
export function watchPick(done, count = 0) {
  const n = Math.max(0, Math.floor(count));
  const skip = n % WATCH_STATIONS.length;
  const picks = [];
  for (let k = 1; k <= WATCH_STATIONS.length - 1; k += 1) {
    const station = WATCH_STATIONS[(skip + k) % WATCH_STATIONS.length];
    const list = MISSIONS.filter((mission) => mission.station === station && done.includes(mission.id));
    if (!list.length) continue;
    picks.push(list[(n * 3 + k * 5) % list.length].id);
  }
  return picks;
}

/** A rough size of each puzzle, for keeping every station's ramp gentle. */
export function difficulty(mission) {
  if (mission.kind === 'flow') {
    const media = new Set(mission.nodes.map((node) => node.medium || 'water')).size;
    return fewestMoves(mission) * 2 + unitsOf(mission).length * 0.5 + Object.keys(mission.levers || {}).length * 1.5 + (media - 1);
  }
  if (mission.kind === 'chart') {
    const solved = solveChart(mission);
    const steps = solved ? solved.paths.reduce((sum, path) => sum + path.length, 0) : 0;
    const hazards = mission.nodes.filter((node) => node.kind === 'hazard').length;
    const oneWay = mission.links.filter((link) => link[2]).length;
    return steps + hazards * 0.5 + beaconsOf(mission).length * 1.5 + decisions(mission) + (oneWay ? 1.5 : 0) + (mission.ships ? 2 : 0);
  }
  if (mission.kind === 'sort') {
    const keys = mission.bins.reduce((sum, bin) => sum + Object.keys(bin.rule || { shape: 1 }).length, 0);
    return mission.samples.length + mission.bins.length + (keys - mission.bins.length) * 1.5;
  }
  if (mission.kind === 'count') return mission.samples.length + mission.bins.length * 1.5;
  if (mission.kind === 'order') return mission.samples.length * 3;
  if (mission.kind === 'odd') return mission.rounds.reduce((sum, round) => sum + round.items.length, 0) * 0.9;
  if (mission.kind === 'pattern') {
    return mission.gaps.reduce((sum, gap) => sum + gap.shown.length * 0.8 + gap.choices.length + (gap.grow ? 3 : 0), 0);
  }
  if (mission.kind === 'walk') {
    const panelWork = mission.panels.reduce((sum, panel) => {
      if (panel.mode === 'turn') return sum + 1 + ((panel.goal - (panel.start || 0) + 4) % 4);
      if (panel.mode === 'swap') return sum + 1.5;
      if (panel.mode === 'lamp') return sum + 1.5;
      return sum + 1;
    }, 0);
    return panelWork + (mission.rungs || 0) * 1.2;
  }
  if (mission.kind === 'dock') {
    const a = mission.approach;
    return Math.abs(a.y) * 3 + a.x + (0.8 - a.capture) * 10 + (a.lanterns || 3) * 0.3 + ((a.mass || 1) - 1) * 4 + (a.spin ? 2 : 0);
  }
  if (mission.kind === 'medley') return mission.steps.reduce((sum, step) => sum + difficulty(step), 0);
  return 1;
}
