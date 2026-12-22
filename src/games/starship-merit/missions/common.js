/** Authoring helpers shared by the mission files. */

export const VOYAGE_RANK = {
  'deck-four': null,
  'aurora-run': 'ensign',
  'two-suns': 'lieutenant',
  'moon-watch': 'commander',
};

/** A new job: it opens with its voyage's rank. */
export function job(voyage, fields) {
  const rank = VOYAGE_RANK[voyage];
  return { voyage, ...(rank ? { minRank: rank } : {}), ...fields };
}

/** A job from the first release: its station, `after` and `minRank` never change. */
export function legacy(voyage, fields) {
  return { voyage, ...fields };
}
