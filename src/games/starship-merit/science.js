/**
 * Samples and patterns. A wrong place just floats home. Nothing is taken away.
 * Trays follow a rule ({ shape, color, size }); counting trays take an exact number;
 * a size shelf fills small to big; odd-one-out rounds ask which sample is different.
 */

export const TRAITS = ['shape', 'color', 'size'];

/* ------------------------------------------------------------------ sort */

export function ruleOf(bin) {
  if (bin.rule) return bin.rule;
  if (bin.shape) return { shape: bin.shape };
  return {};
}

export function fits(sample, bin) {
  if (sample.bin) return sample.bin === bin.id;
  const rule = ruleOf(bin);
  const keys = Object.keys(rule);
  return keys.length > 0 && keys.every((key) => sample[key] === rule[key]);
}

export function binsFor(mission, sample) {
  return mission.bins.filter((bin) => fits(sample, bin));
}

export function crewSamples(mission) {
  return mission.crew?.samples || [];
}

export function ownerOfSample(mission, sampleId) {
  return crewSamples(mission).includes(sampleId) ? mission.crew.id : 'audrey';
}

export function sortStart(mission, { pair = false } = {}) {
  const placed = {};
  if (!pair) {
    for (const id of crewSamples(mission)) {
      const sample = mission.samples.find((item) => item.id === id);
      const bin = sample && binsFor(mission, sample)[0];
      if (bin) placed[id] = bin.id;
    }
  }
  return { placed, selected: null };
}

export function sortSolved(mission, placed) {
  return mission.samples.every((sample) => {
    const bin = mission.bins.find((item) => item.id === placed[sample.id]);
    return Boolean(bin && fits(sample, bin));
  });
}

export function placeSample(mission, placed, sampleId, binId) {
  const sample = mission.samples.find((item) => item.id === sampleId);
  const bin = mission.bins.find((item) => item.id === binId);
  if (!sample || !bin || placed[sampleId] || !fits(sample, bin)) {
    return { placed: { ...placed }, solved: sortSolved(mission, placed), returned: true };
  }
  const next = { ...placed, [sampleId]: binId };
  return { placed: next, solved: sortSolved(mission, next), returned: false };
}

/* ----------------------------------------------------------------- count */

export function binLoad(placed, binId) {
  return Object.values(placed).filter((id) => id === binId).length;
}

export function countSolved(mission, placed) {
  return mission.bins.every((bin) => binLoad(placed, bin.id) === bin.count);
}

export function placeCount(mission, placed, sampleId, binId) {
  const bin = mission.bins.find((item) => item.id === binId);
  const sample = mission.samples.find((item) => item.id === sampleId);
  if (!bin || !sample || placed[sampleId] || binLoad(placed, binId) >= bin.count) {
    return { placed: { ...placed }, solved: countSolved(mission, placed), returned: true };
  }
  const next = { ...placed, [sampleId]: binId };
  return { placed: next, solved: countSolved(mission, next), returned: false };
}

/** Drop one sample on one tray, for either tray kind. */
export function dropSample(mission, placed, sampleId, binId) {
  return mission.kind === 'count'
    ? placeCount(mission, placed, sampleId, binId)
    : placeSample(mission, placed, sampleId, binId);
}

export function trayFits(mission, placed, sampleId, binId) {
  return !dropSample(mission, placed, sampleId, binId).returned;
}

/** Hint for trays: with a sample in hand, where it goes; otherwise which sample to lift. */
export function hintSort(mission, placed, selected, { pair = false } = {}) {
  const loose = mission.samples.filter((sample) => !placed[sample.id] && (pair || ownerOfSample(mission, sample.id) === 'audrey'));
  const held = selected && mission.samples.find((sample) => sample.id === selected && !placed[sample.id]);
  if (held) {
    const bin = mission.bins.find((item) => trayFits(mission, placed, held.id, item.id));
    if (bin) return { bin: bin.id };
  }
  const mine = loose.find((sample) => ownerOfSample(mission, sample.id) === 'audrey') || loose[0];
  return mine ? { sample: mine.id } : null;
}

/* ----------------------------------------------------------------- order */

export function orderSequence(mission) {
  return [...mission.samples].sort((a, b) => a.size - b.size).map((sample) => sample.id);
}

export function orderNext(mission, placed) {
  return orderSequence(mission)[placed.length] || null;
}

export function orderSolved(mission, placed) {
  return placed.length === mission.samples.length;
}

export function tapOrder(mission, placed, sampleId) {
  if (sampleId !== orderNext(mission, placed)) {
    return { placed: [...placed], solved: orderSolved(mission, placed), returned: true };
  }
  const next = [...placed, sampleId];
  return { placed: next, solved: orderSolved(mission, next), returned: false };
}

/* ------------------------------------------------------------------- odd */

/** The trait every other sample shares and the odd one does not. */
export function oddTrait(round) {
  const odd = round.items.find((item) => item.id === round.odd);
  const rest = round.items.filter((item) => item.id !== round.odd);
  return TRAITS.find((key) => rest.every((item) => item[key] === rest[0][key]) && odd[key] !== rest[0][key]) || null;
}

export function oddSolved(mission, state) {
  return state.round >= mission.rounds.length;
}

export function tapOdd(mission, state, itemId) {
  const round = mission.rounds[state.round];
  if (!round) return { state: { ...state }, solved: true, gentle: false };
  if (itemId !== round.odd) return { state: { ...state }, solved: false, gentle: true };
  const next = { round: state.round + 1 };
  return { state: next, solved: oddSolved(mission, next), gentle: false, found: true };
}

/* --------------------------------------------------------------- pattern */

export function patternStart(mission) {
  return Object.fromEntries(mission.gaps.map((gap) => [gap.id, null]));
}

export function patternSolved(mission, filled) {
  return mission.gaps.every((gap) => filled[gap.id] === gap.answer);
}

export function activeGap(mission, filled) {
  return mission.gaps.find((gap) => filled[gap.id] !== gap.answer) || null;
}

export function choosePattern(mission, filled, gapId, choiceId) {
  const gap = mission.gaps.find((item) => item.id === gapId);
  if (!gap || choiceId !== gap.answer) {
    return { filled: { ...filled }, solved: patternSolved(mission, filled), gentle: true };
  }
  const next = { ...filled, [gapId]: choiceId };
  return { filled: next, solved: patternSolved(mission, next), gentle: false };
}

export function hintPattern(mission, filled) {
  const gap = activeGap(mission, filled);
  return gap ? { gapId: gap.id, choice: gap.answer } : null;
}

/** The mark a repeating row asks for next (its shortest repeating unit). */
export function continueRow(shown) {
  for (let period = 1; period <= shown.length / 1.5; period += 1) {
    if (shown.every((mark, at) => mark === shown[at % period])) return shown[shown.length % period];
  }
  return null;
}
