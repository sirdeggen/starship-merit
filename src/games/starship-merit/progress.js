import {
  bridgeOpen,
  creditsFor,
  isPlayable,
  missionById,
  pinsFor,
  rankOf,
  stationsOpen,
} from './catalog.js';
import { migrateSave } from './legacy.js';

export const SAVE_KEY = 'sparkle-games:starship-merit';

/** v2: the crew became Audrey's family and friends (old saves are renamed on load). */
const VERSION = 2;

const WATCH_MAX = 9999;

export function emptyProgress() {
  return decorate([]);
}

function decorate(done, { pair = false, watch = 0 } = {}) {
  const log = done.map((id) => ({
    id,
    credits: creditsFor(missionById(id)),
  }));
  return {
    v: VERSION,
    done,
    log,
    rank: rankOf(done),
    stations: stationsOpen(done),
    pins: pinsFor(done),
    bridge: bridgeOpen(done),
    pair,
    watch,
  };
}

function extrasOf(raw) {
  const watch = Number.isFinite(raw?.watch) ? Math.max(0, Math.min(WATCH_MAX, Math.floor(raw.watch))) : 0;
  return { pair: raw?.pair === true, watch };
}

/**
 * Keep a saved id only when the jobs already kept would have opened it.
 * Passes go over the saved order, so the merit log keeps the order she played in.
 */
export function sanitizeDone(ids) {
  const wanted = [];
  if (Array.isArray(ids)) {
    for (const id of ids) {
      if (typeof id === 'string' && missionById(id) && !wanted.includes(id)) wanted.push(id);
    }
  }
  const done = [];
  let grew = true;
  while (grew) {
    grew = false;
    for (const id of wanted) {
      if (done.includes(id) || !isPlayable(done, id)) continue;
      done.push(id);
      grew = true;
    }
  }
  return done;
}

/** Any saved shape, old or new: ids are brought up to date, then only earned work is kept. */
export function sanitizeProgress(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyProgress();
  const save = migrateSave(raw);
  return decorate(sanitizeDone(save.done), extrasOf(save));
}

export function completeMission(progress, id) {
  const done = progress?.done || [];
  const extras = extrasOf(progress);
  if (!isPlayable(done, id)) {
    return { progress: decorate(sanitizeDone(done), extras), rankedUp: false, added: false };
  }
  const before = rankOf(done);
  const next = decorate([...done, id], extras);
  return { progress: next, rankedUp: next.rank !== before, added: true };
}

/** Two crew: the grown-up plays the crewmate's part on shared jobs. */
export function setPair(progress, on) {
  return decorate([...progress.done], { ...extrasOf(progress), pair: on === true });
}

/** One more captain's watch kept. */
export function keepWatch(progress) {
  const extras = extrasOf(progress);
  return decorate([...progress.done], { ...extras, watch: Math.min(WATCH_MAX, extras.watch + 1) });
}

export function serialize(progress) {
  return JSON.stringify({
    v: VERSION,
    done: progress.done,
    log: progress.log,
    rank: progress.rank,
    stations: progress.stations,
    pins: progress.pins,
    bridge: progress.bridge,
    pair: progress.pair === true,
    watch: progress.watch || 0,
  });
}

export function parseSave(raw) {
  if (typeof raw !== 'string' || !raw) return emptyProgress();
  try {
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function loadProgress(storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return emptyProgress();
  try {
    return parseSave(store.getItem(SAVE_KEY));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress, storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return;
  try {
    store.setItem(SAVE_KEY, serialize(progress));
  } catch {
    // Private mode can refuse storage. The ship still sails for this visit.
  }
}
