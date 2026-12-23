// The one save: a versioned payload under one key. parseSave never throws; a bad field resets only that field.
import data from './puzzles/data.json' with { type: 'json' };
import { OLD_STATIONS, TO_NEW, OLD_RENAMES, ALL_OLD, earned } from './rules/migrate-map.js';

export const SAVE_KEY = 'sparkle-games:starship-merit';
export const VERSION = 3;
export const CHAPTER_IDS = data.chapters.map((c) => c.id);
export const PUZZLE_IDS = Object.keys(data.puzzles);
export const CREW_IDS = ['daddy', 'mia', 'luke', 'mommy', 'audrey'];
const CHAPTER_OF = Object.fromEntries(data.chapters.flatMap((c) => c.puzzles.map((p) => [p, c.id])));
export const chapterOf = (id) => CHAPTER_OF[id];

const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const int = (v, lo, hi, d) => Math.round(num(v, lo, hi, d));
const str = (v, n = 40) => (typeof v === 'string' ? v.slice(0, n) : '');
const list = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);
const uniq = (a) => [...new Set(a)];

export function freshSave() {
  return {
    v: VERSION, started: false, chapter: 1, solved: {}, stamps: {}, rounds: {}, facts: [], log: [], current: null, drafts: {}, ink: {}, pending: null,
    free: { sketch: { star: 0, worlds: [] }, shelf: [] }, settings: { sound: true, voice: true }, seen: { intros: [], hall: false }, legacy: null,
  };
}

const cleanTile = (t) => (Array.isArray(t) && ['S', 'C', 'T'].includes(t[2]) ? [int(t[0], 0, 9, 0), int(t[1], 0, 9, 0), t[2], int(t[3], 0, 3, 0)] : null);
const cellRef = (s) => (typeof s === 'string' && /^[A-H][1-8]$/.test(s) ? s : null);

/** Keep only well-formed `made` data (what a room draws from). Unknown shapes become null. */
function cleanMade(m) {
  if (!plain(m)) return null;
  const out = {};
  if (Array.isArray(m.placed)) out.placed = list(m.placed, 40).map(cleanTile).filter(Boolean);
  if (plain(m.sw)) out.sw = Object.fromEntries(Object.entries(m.sw).slice(0, 4).map(([k, v]) => [str(k, 4), Boolean(v)]));
  if (typeof m.dim === 'boolean') out.dim = m.dim;
  if (Number.isFinite(m.phi)) out.phi = int(m.phi, 0, 359, 0);
  if (Number.isFinite(m.mu)) out.mu = int(m.mu, 0, 359, 0);
  if (Array.isArray(m.phis)) out.phis = list(m.phis, 6).map((x) => int(x, 0, 359, 0));
  if (Array.isArray(m.mus)) out.mus = list(m.mus, 6).map((x) => int(x, 0, 359, 0));
  if (Array.isArray(m.pushes)) out.pushes = list(m.pushes, 60).map((x) => str(x, 4));
  if (Array.isArray(m.legs)) out.legs = list(m.legs, 60).map((x) => cellRef(x)).filter(Boolean);
  if (Array.isArray(m.placedSq)) out.placedSq = list(m.placedSq, 6).map(cellRef).filter(Boolean);
  if (Number.isFinite(m.angle)) out.angle = int(m.angle, 0, 359, 0);
  if (Number.isFinite(m.notch)) out.notch = int(m.notch, 0, 10, 0);
  if (plain(m.tokens)) out.tokens = { U: int(m.tokens.U, 0, 60, 0), T: int(m.tokens.T, 0, 60, 0), H: int(m.tokens.H, 0, 60, 0) };
  if (typeof m.probe === 'string') out.probe = cellRef(m.probe) || '';
  if (plain(m.bins)) out.bins = Object.fromEntries(Object.entries(m.bins).slice(0, 12).map(([k, v]) => [str(k, 4), str(v, 6)]));
  if (typeof m.rule === 'string') out.rule = str(m.rule, 8);
  return out;
}

function cleanWorlds(ws) {
  const all = list(ws, 8).filter(plain); return all.map((w, i) => ({ parent: Number.isInteger(w.parent) && w.parent >= 0 && w.parent < all.length && w.parent !== i && all[w.parent].kind !== 'moon' ? w.parent : -1, kind: ['rocky', 'ocean', 'desert', 'ice', 'gas', 'ringed', 'moon'].includes(w.kind) ? w.kind : 'rocky', lane: int(w.lane, 0, 4, 0), phase: num(w.phase, 0, 1, 0), size: int(w.size, 0, 2, 1) }));
}

/** Family-specific mid-puzzle state, clamped. A null result means "start that puzzle fresh". */
export function cleanState(id, st) {
  if (!plain(st)) return null;
  const p = data.puzzles[id]; if (!p) return null;
  const out = {};
  switch (p.family) {
    case 'wire': {
      const tray = p.board.tray; const used = { S: 0, C: 0, T: 0 };
      out.placed = [];
      for (const t of list(st.placed, 40).map(cleanTile)) {
        if (!t || t[0] >= p.board.w || t[1] >= p.board.h || used[t[2]] >= tray[t[2]]) continue;
        if (out.placed.some((q) => q[0] === t[0] && q[1] === t[1]) || p.board.parts.some((q) => q.c === t[0] && q.r === t[1])) continue;
        used[t[2]]++; out.placed.push(t);
      }
      out.sw = {}; for (const part of p.board.parts) if (part.t === 'switch') out.sw[part.id] = Boolean(plain(st.sw) ? st.sw[part.id] : false);
      return out;
    }
    case 'earth': return { round: int(st.round, 0, 3, 0), phi: int(st.phi, 0, 359, p.start.phi) };
    case 'phases': return { round: int(st.round, 0, 5, 0), mu: int(st.mu, 0, 359, p.start.mu) };
    case 'window': return { round: int(st.round, 0, 3, 0), phi: int(st.phi, 0, 359, p.start.phi), mu: int(st.mu, 0, 359, p.start.mu) };
    case 'beads': { const stage = int(st.stage, 0, 1, 0); const lim = p.stages[stage].tray; const t = plain(st.tokens) ? st.tokens : {}; return { stage, tokens: { U: int(t.U, 0, lim.U, 0), T: int(t.T, 0, lim.T, 0), H: int(t.H, 0, lim.H, 0) } }; }
    case 'drift': {
      const rows = p.rows; const h = rows.length; const w = rows[0].length;
      const pos = list(st.pos, 2).map((q) => (Array.isArray(q) ? [int(q[0], 0, w - 1, 0), int(q[1], 0, h - 1, 0)] : null));
      if (pos.length !== p.walkers.length || pos.some((q) => !q)) return null;
      const stack = list(st.stack, 60).filter((s) => /^[01][URDL]$/.test(s)); return { pos, stack };
    }
    case 'chart': {
      if (p.mode === 'plot') return { placed: uniq(list(st.placed, 5).map(cellRef).filter((c) => p.calls.includes(c))) };
      if (p.mode === 'route') return { at: cellRef(st.at) || null, legs: list(st.legs, 60).map(cellRef).filter(Boolean), got: uniq(list(st.got, 4).filter((x) => Number.isInteger(x) && x >= 0 && x < 4)) };
      return { pings: list(st.pings, 12).filter((q) => Array.isArray(q) && cellRef(q[0]) && Number.isFinite(q[1])).map((q) => [q[0], int(q[1], 0, 20, 0)]), buoys: list(st.buoys, 4).map(cellRef).filter(Boolean) };
    }
    case 'evidence': {
      const ids = new Set([...(p.samples || []).map((s) => s.id), ...(p.fresh || []).map((s) => s.id), ...Object.values(p.trays || {}).flat().map((s) => s.id)]);
      const chips = {}; if (plain(st.chips)) for (const [k, v] of Object.entries(st.chips).slice(0, 14)) if (ids.has(k) && plain(v)) chips[k] = Object.fromEntries(Object.entries(v).slice(0, 6).map(([a, b]) => [str(a, 8), Boolean(b)]));
      const bins = {}; if (plain(st.bins)) for (const [k, v] of Object.entries(st.bins).slice(0, 14)) if (ids.has(k)) bins[k] = str(v, 6);
      return { chips, bins, selected: null, rule: str(st.rule, 8) };
    }
    case 'orbit': return { angle: int(st.angle, 0, 359, 0), notch: int(st.notch, 0, 10, 0), tries: int(st.tries, 0, 999, 0) };
    default: return null;
  }
}

const cleanRound = (r) => plain(r) ? ({ checked: uniq(list(r.checked, 3).map((x) => str(x, 8))), signed: [null, 'all', 'truth', 'claim'].includes(r.signed) ? r.signed : null, claimed: Boolean(r.claimed), fallout: [null, 'fault', 'fault-truth', 'clear', 'done'].includes(r.fallout) ? r.fallout : null, corrected: Boolean(r.corrected), mended: Boolean(r.mended) }) : null;

/** Validate every field by whitelist. Anything wrong in one field resets that field only. */
/** A wire layout made on an older board (a changed puzzle) no longer fits: keep the job solved, drop the picture of it. */
function fitMade(id, made) {
  if (!made || !Array.isArray(made.placed)) return made;
  const st = cleanState(id, { placed: made.placed, sw: made.sw });
  return st && st.placed.length === made.placed.length ? made : null;
}

export function cleanV3(raw) {
  const out = freshSave();
  out.started = Boolean(raw.started); out.chapter = int(raw.chapter, 1, 5, 1);
  if (plain(raw.solved)) for (const [id, s] of Object.entries(raw.solved)) if (PUZZLE_IDS.includes(id) && plain(s)) out.solved[id] = { made: fitMade(id, cleanMade(s.made)), helped: uniq(list(s.helped, 5).filter((c) => CREW_IDS.includes(c))) };
  if (plain(raw.stamps)) for (const [id, s] of Object.entries(raw.stamps)) if (PUZZLE_IDS.includes(id) && plain(s)) out.stamps[id] = Object.fromEntries(CREW_IDS.filter((c) => s[c]).map((c) => [c, true]));
  if (plain(raw.rounds)) for (const [id, r] of Object.entries(raw.rounds)) if (CHAPTER_IDS.includes(id)) { const c = cleanRound(r); if (c) out.rounds[id] = c; }
  out.facts = uniq(list(raw.facts, 60).map((f) => str(f, 40)).filter((f) => /^[a-z-]+\.[a-z0-9]+$/.test(f) && PUZZLE_IDS.includes(f.split('.')[0])));
  out.log = list(raw.log, 80).filter((e) => plain(e) && ['puzzle', 'round', 'fix'].includes(e.k)).map((e) => ({ k: e.k, id: str(e.id, 24) })).filter((e) => (e.k === 'puzzle' ? PUZZLE_IDS.includes(e.id) : CHAPTER_IDS.includes(e.id)));
  if (plain(raw.current)) {
    const c = raw.current; const round = typeof c.id === 'string' && c.id.startsWith('round:') && CHAPTER_IDS.includes(c.id.slice(6));
    if (round) out.current = { id: c.id, round: 0, state: plain(c.state) ? { phase: ['tabs', 'card', 'again', 'mend'].includes(c.state.phase) ? c.state.phase : 'tabs', checked: uniq(list(c.state.checked, 3).map((x) => str(x, 8))), signedPending: Boolean(c.state.signedPending) } : null };
    else if (PUZZLE_IDS.includes(c.id)) out.current = { id: c.id, round: int(c.round, 0, 9, 0), state: cleanState(c.id, c.state) };
  }
  if (plain(raw.ink)) out.ink = Object.fromEntries(CREW_IDS.filter((c) => raw.ink[c]).map((c) => [c, true]));
  if (plain(raw.drafts)) for (const [id, d] of Object.entries(raw.drafts).slice(0, 20)) if (PUZZLE_IDS.includes(id) && plain(d) && !out.solved[id]) { const st = cleanState(id, d.state); if (st) out.drafts[id] = { round: int(d.round, 0, 9, 0), state: st }; }
  if (plain(raw.pending) && raw.pending.kind === 'fallout' && CHAPTER_IDS.includes(raw.pending.chapter)) out.pending = { kind: 'fallout', chapter: raw.pending.chapter };
  if (plain(raw.free)) {
    out.free.sketch = plain(raw.free.sketch) ? { star: int(raw.free.sketch.star, 0, 3, 0), worlds: cleanWorlds(raw.free.sketch.worlds) } : out.free.sketch;
    out.free.shelf = list(raw.free.shelf, 8).filter(plain).map((s) => ({ name: list(s.name, 2).map((x) => int(x, 0, 7, 0)).slice(0, 2), star: int(s.star, 0, 3, 0), worlds: cleanWorlds(s.worlds) })).filter((s) => s.name.length === 2);
  }
  if (plain(raw.settings)) out.settings = { sound: raw.settings.sound !== false, voice: raw.settings.voice !== false };
  if (plain(raw.seen)) out.seen = { intros: uniq(list(raw.seen.intros, 6).filter((c) => CHAPTER_IDS.includes(c))), hall: Boolean(raw.seen.hall) };
  if (plain(raw.legacy)) out.legacy = { jobs: int(raw.legacy.jobs, 0, 60, 0), captain: Boolean(raw.legacy.captain) };
  return out;
}

/** v1 and v2 saves: what carries over is what she did, as jobs finished at each old station. */
export function migrateOld(raw) {
  const done = uniq(raw.done.filter((x) => typeof x === 'string').map((x) => OLD_RENAMES[x] || x).filter((x) => ALL_OLD.includes(x)));
  const out = freshSave();
  if (!done.length) return out;
  for (const [station, ids] of Object.entries(OLD_STATIONS)) {
    const n = ids.filter((x) => done.includes(x)).length;
    for (const p of earned(station, n)) if (TO_NEW[station].includes(p)) out.solved[p] = { made: null, helped: [] };
  }
  const chapters = Object.keys(out.solved).map((p) => CHAPTER_IDS.indexOf(chapterOf(p)) + 1);
  out.chapter = Math.max(1, ...chapters); out.started = true;
  out.legacy = { jobs: done.length, captain: done.includes('captains-chair') };
  if (!Object.keys(out.solved).length && !done.length) return freshSave();
  for (const id of Object.keys(out.solved)) out.log.push({ k: 'puzzle', id });
  return out;
}

export function parseSave(raw) {
  try {
    if (typeof raw !== 'string' || !raw) return freshSave();
    const o = JSON.parse(raw);
    if (!plain(o)) return freshSave();
    if (o.v === VERSION) return cleanV3(o);
    if ((o.v === 1 || o.v === 2 || o.v === undefined) && Array.isArray(o.done)) return migrateOld(o);
    return freshSave();
  } catch { return freshSave(); }
}

export const serialize = (s) => JSON.stringify(cleanV3(s));

export function loadSave(storage = globalThis.localStorage) {
  try { return parseSave(storage?.getItem(SAVE_KEY)); } catch { return freshSave(); }
}
export function writeSave(s, storage = globalThis.localStorage) {
  try { storage?.setItem(SAVE_KEY, serialize(s)); return true; } catch { return false; }
}

const chapterRow = (id) => data.chapters.find((c) => c.id === id);
export const solvedIn = (s, ch) => chapterRow(ch).puzzles.filter((p) => s.solved[p]);

/** Continue is offered when a started save has progress of any kind. */
export function hasProgress(s) {
  return Boolean(s.started && (Object.keys(s.solved).length || Object.keys(s.rounds).length || s.current || s.pending || s.legacy || s.seen?.intros?.length));
}

/** A chapter she has not entered yet (and has not played) starts with its story panels, also when Continue lands on it. Deck Four's story is the prologue. */
export const needsIntro = (s, ch) => ch !== CHAPTER_IDS[0] && !s.seen.intros.includes(ch) && !solvedIn(s, ch).length;

/** The first puzzle of a chapter she has not solved, or null. */
export const nextOpen = (s, ch) => chapterRow(ch).puzzles.find((p) => !s.solved[p]) || null;

/** What the Continue key says: where she was. */
/** Where Continue goes, and what its caption says: one answer for both. */
export function continueTarget(s) {
  const done = (cid) => chapterRow(cid).puzzles.filter((p) => s.solved[p]).length;
  if (s.pending) return { kind: 'fallout', chapter: s.pending.chapter, then: CHAPTER_IDS[CHAPTER_IDS.indexOf(s.pending.chapter) + 1] || null };
  if (s.current?.id.startsWith('round:')) return { kind: 'round', chapter: s.current.id.slice(6) };
  if (s.current) { const chapter = chapterOf(s.current.id); return { kind: 'puzzle', id: s.current.id, chapter, job: chapterRow(chapter).puzzles.indexOf(s.current.id) + 1 }; }
  for (const cid of CHAPTER_IDS) {
    if (CHAPTER_IDS.indexOf(cid) + 1 > s.chapter) break;
    const n = done(cid); const all = chapterRow(cid).puzzles.length;
    if (n < all) return { kind: 'board', chapter: cid, job: n + 1 };
    if (!s.rounds[cid]?.signed) return { kind: 'round', chapter: cid };
  }
  const chapter = CHAPTER_IDS[Math.min(CHAPTER_IDS.length - 1, s.chapter - 1)];
  return { kind: 'board', chapter, job: Math.min(chapterRow(chapter).puzzles.length, done(chapter) + 1) };
}
export function continueCaption(s, names) {
  const t = continueTarget(s);
  if (t.kind === 'fallout') return `${names[t.chapter]}, what the crew found`;
  return t.kind === 'round' ? `${names[t.chapter]}, the night round` : `${names[t.chapter]}, job ${t.job}`;
}
