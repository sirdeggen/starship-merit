/**
 * Every line Horizon says, who says it, and what to have the voice make before the next tap.
 * A plain string is the ship's voice. A crewmate's own words are a part { text, who } in a list.
 * No DOM and no side effects, so tests can walk every screen.
 */
import {
  CREW,
  LOCK_SAY,
  MISSIONS,
  RANK_SAY,
  STATIONS,
  VOYAGES,
  creditsFor,
  isPlayable,
  jobsBeforeHome,
  missionById,
  nextJob,
  nextVoyage,
  voyageById,
  watchPick,
} from './catalog.js';
import { completeMission } from './progress.js';

export const STATION_SAY = {
  engineering: 'Engineering. Pipes, wheels, and switches.',
  docking: 'Docking. Small thruster taps, and the lanterns light the way.',
  navigation: 'Navigation. Tap the stars on the chart.',
  science: 'Science. Trays, pebbles, and patterns on the bench.',
  spacewalk: 'Spacewalk. Rungs to climb and plates to set.',
};

export const PAIR_SAY = {
  on: 'Two crew. On shared jobs, the grown-up plays the crewmate\'s part.',
  off: 'One crew. Audrey does every part herself, and the crew helps before she starts.',
};

export const WATCH_SAY = 'The night watch is kept. Every station is quiet and warm.';
export const EMPTY_LOG_SAY = 'The merit log is empty. The first job is on deck four.';
export const CHAIR_FIRST_SAY = 'First, bring Horizon home.';
/** What the chart says when a move is not allowed (see views/chart-view.js). */
export const CURRENT_SAY = 'The current runs the other way.';
export const LANTERNS_FIRST_SAY = 'Pass every lantern first.';

/** Who says what, in order. Empty parts are dropped; an unknown speaker is the ship. */
export function partsOf(line) {
  if (!line) return [];
  if (typeof line === 'string') return [{ text: line, who: 'narrator' }];
  const list = Array.isArray(line) ? line : [line];
  return list
    .filter((part) => part && typeof part.text === 'string' && part.text.trim())
    .map((part) => ({ text: part.text, who: part.who || 'narrator' }));
}

/** A line's words as one string, as the old single-voice line read. */
export function textOf(line) {
  return partsOf(line).map((part) => part.text).join(' ');
}

/** A crewmate on a shared job has a live part the grown-up can play. */
export function hasLivePart(mission) {
  const crew = mission?.crew || {};
  return Boolean(crew.valves?.length || crew.samples?.length || crew.pad || mission?.crewPath?.length || mission?.ships?.length);
}

export function bridgeLine(progress) {
  return RANK_SAY[progress.rank] + (progress.pair ? ' Two crew are aboard.' : '');
}

export function moreJobsLine(done) {
  return `${jobsBeforeHome(done)} more jobs, then Horizon can go home.`;
}

export function deckLine(done) {
  if (done.includes('captains-chair')) return `${RANK_SAY.captain} Tap the chair to keep a captain's watch.`;
  if (isPlayable(done, 'captains-chair')) return 'The captain\'s chair is waiting for Audrey.';
  if (isPlayable(done, 'horizon-home')) return 'Horizon is ready to go home. Tap the chair.';
  return `The captain's deck. ${moreJobsLine(done)}`;
}

/** The crewmate says hello in their own voice; the ship says who the grown-up plays. */
export function crewLine(mission, pair = false) {
  const parts = [{ text: mission.crew.say, who: mission.crew.id }];
  if (pair && hasLivePart(mission)) parts.push({ text: `The grown-up plays ${mission.crew.name}.`, who: 'narrator' });
  return parts;
}

/** The job itself, or one post of the captain's chair. */
export function jobLine(mission, step = 0) {
  return mission.kind === 'medley' ? mission.steps[step].say : mission.say;
}

/** What opening a job says first: the crewmate's hello, unless it is skipped. */
export function openingLine(mission, { pair = false, skipCrew = false } = {}) {
  if (!mission) return '';
  if (mission.crew && !skipCrew) return crewLine(mission, pair);
  return jobLine(mission, 0);
}

export function meritLine(merit, rank) {
  if (merit.watch) return WATCH_SAY;
  return merit.rankedUp ? `${merit.mission.doneSay} ${RANK_SAY[rank]}` : merit.mission.doneSay;
}

export function voyageLine(voyageId, done) {
  const voyage = voyageById(voyageId);
  const next = nextVoyage(done);
  return `${voyage.title} is complete. Every crewmate signed the log.${next ? ` Next comes ${next.title}.` : ''}`;
}

export function creditLine(credit) {
  return `${credit.name}. ${credit.work}`;
}

/** A merit log page read aloud: each person and their work. */
export function logLine(entry) {
  if (!entry) return EMPTY_LOG_SAY;
  return entry.credits.map(creditLine).join(' ');
}

/** A crewmate's post on the captain's deck: their latest work in the log, or their job. */
export function postLine(member, log = []) {
  const entry = [...log].reverse().find((item) => item.credits.some((credit) => credit.name === member.name));
  const credit = entry?.credits.find((item) => item.name === member.name);
  return credit ? creditLine(credit) : `${member.name}, the ship's ${member.job}.`;
}

/** Lines a job's own board can say when a move is not allowed (views/flow-view.js, chart-view.js). */
export function boardLines(subject, pair = false) {
  const lines = [];
  // One crew: the crewmate's wheels are already set, and tapping one says so.
  if (subject.kind === 'flow' && subject.crew?.valves?.length && !pair) lines.push(wheelLine(subject.crew));
  if (subject.kind === 'chart') {
    if (subject.links?.some((link) => link[2])) lines.push(CURRENT_SAY);
    if (subject.nodes?.some((node) => node.beacon)) lines.push(LANTERNS_FIRST_SAY);
  }
  return lines;
}

export function wheelLine(member) {
  return `${member.name} set this wheel.`;
}

/**
 * What the screen says now. `state` is the game's own: view, progress, stationId, mission,
 * crewDone, step, merit, voyageShown and log ({ open, line }).
 */
export function currentLine(state) {
  const { view, progress, mission, merit } = state;
  if (state.log?.open) return state.log.line;
  if (view === 'bridge') return bridgeLine(progress);
  if (view === 'station') return STATION_SAY[state.stationId];
  if (view === 'deck') return deckLine(progress.done);
  if (view === 'merit' && merit) return meritLine(merit, progress.rank);
  if (view === 'voyage' && state.voyageShown) return voyageLine(state.voyageShown, progress.done);
  if (view === 'mission' && mission) {
    if (!state.crewDone) return crewLine(mission, progress.pair);
    return jobLine(mission, state.step);
  }
  return RANK_SAY[progress.rank];
}

/** What the merit page will say when this job is solved (or the next job of a watch). */
function afterSolve(state) {
  const { mission, progress, step, watchRun } = state;
  if (mission.kind === 'medley' && step < mission.steps.length - 1) return [jobLine(mission, step + 1)];
  if (watchRun) {
    const next = watchRun.ids[watchRun.index + 1];
    return [next ? jobLine(missionById(next)) : WATCH_SAY];
  }
  const result = completeMission(progress, mission.id);
  return [meritLine({ mission, rankedUp: result.rankedUp }, result.progress.rank), ...creditsFor(mission).map(creditLine)];
}

function nextOpening(progress) {
  const next = nextJob(progress.done);
  return next ? openingLine(missionById(next), { pair: progress.pair }) : null;
}

/**
 * The lines this screen will most likely say next, most likely first, so the voice can make
 * them before the tap. The first is always what the screen says now (for the speaker button).
 */
export function linesAhead(state) {
  const { view, progress } = state;
  const lines = [currentLine(state)];
  if (state.log?.open) {
    lines.push(...(state.log.around || []));
  } else if (view === 'bridge') {
    const next = nextJob(progress.done);
    const nextStation = next ? missionById(next).station : null;
    const open = STATIONS.filter((station) => station.id !== 'bridge' && progress.stations.includes(station.id)).map((station) => station.id);
    if (nextStation && nextStation !== 'bridge') lines.push(STATION_SAY[nextStation]);
    lines.push(...open.filter((id) => id !== nextStation).map((id) => STATION_SAY[id]));
    lines.push(progress.bridge ? deckLine(progress.done) : LOCK_SAY.bridge);
    lines.push(...STATIONS.filter((station) => station.id !== 'bridge' && !open.includes(station.id)).map((station) => LOCK_SAY[station.id]));
    lines.push(progress.pair ? PAIR_SAY.off : PAIR_SAY.on);
    // The book opens on the newest page.
    lines.push(logLine(progress.log.at(-1)));
  } else if (view === 'station') {
    const next = nextJob(progress.done, state.stationId);
    if (next) lines.push(openingLine(missionById(next), { pair: progress.pair }));
    lines.push(bridgeLine(progress));
  } else if (view === 'mission' && state.mission) {
    const { mission } = state;
    if (!state.crewDone) lines.push(jobLine(mission, 0));
    const subject = mission.kind === 'medley' ? mission.steps[state.step] : mission;
    lines.push(...afterSolve(state), ...boardLines(subject, progress.pair));
  } else if (view === 'merit' && state.merit) {
    const { merit } = state;
    if (!merit.watch) lines.push(...creditsFor(merit.mission).map(creditLine));
    lines.push(merit.voyage ? voyageLine(merit.voyage, progress.done) : nextOpening(progress));
    lines.push(bridgeLine(progress), logLine(progress.log.at(-1)));
  } else if (view === 'voyage') {
    lines.push(nextOpening(progress), bridgeLine(progress));
  } else if (view === 'deck') {
    const done = progress.done;
    if (isPlayable(done, 'horizon-home')) lines.push(openingLine(missionById('horizon-home'), { pair: progress.pair }));
    else if (isPlayable(done, 'captains-chair')) lines.push(openingLine(missionById('captains-chair'), { pair: progress.pair }));
    else if (done.includes('captains-chair')) {
      const first = watchPick(done, progress.watch)[0];
      if (first) lines.push(jobLine(missionById(first)));
    } else lines.push(moreJobsLine(done));
    lines.push(...Object.values(CREW).map((member) => postLine(member, progress.log)));
    if (!done.includes('horizon-home')) lines.push(CHAIR_FIRST_SAY);
    lines.push(bridgeLine(progress));
  }
  const seen = new Set();
  return lines.filter((line) => {
    const key = JSON.stringify(partsOf(line));
    if (!partsOf(line).length || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Every line the game can say, once each, with its speaker (for tests and voice checks). */
export function allLines() {
  const out = new Map();
  const add = (line) => {
    for (const part of partsOf(line)) out.set(`${part.who}|${part.text}`, part);
  };
  const ranks = Object.values(RANK_SAY);
  [...ranks, ...ranks.map((line) => `${line} Two crew are aboard.`)].forEach(add);
  [...Object.values(LOCK_SAY), ...Object.values(STATION_SAY), ...Object.values(PAIR_SAY)].forEach(add);
  [WATCH_SAY, EMPTY_LOG_SAY, CHAIR_FIRST_SAY, CURRENT_SAY, LANTERNS_FIRST_SAY].forEach(add);
  add(`${RANK_SAY.captain} Tap the chair to keep a captain's watch.`);
  add('The captain\'s chair is waiting for Audrey.');
  add('Horizon is ready to go home. Tap the chair.');
  add(`The captain's deck. ${moreJobsLine([])}`);
  for (const member of Object.values(CREW)) [postLine(member), wheelLine(member)].forEach(add);
  for (const mission of MISSIONS) {
    add(jobLine(mission));
    add(mission.doneSay);
    for (const rank of Object.keys(RANK_SAY)) add(meritLine({ mission, rankedUp: true }, rank));
    (mission.steps || []).forEach((step, i) => add(jobLine(mission, i)));
    if (mission.crew) add(crewLine(mission, true));
    creditsFor(mission).map(creditLine).forEach(add);
  }
  for (const voyage of VOYAGES) {
    add(voyageLine(voyage.id, []));
    add(voyageLine(voyage.id, MISSIONS.map((mission) => mission.id)));
  }
  return [...out.values()];
}
