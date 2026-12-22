import { CAST } from '../../cast.js';
import { renameOld } from './legacy.js';

/**
 * Horizon's crew is Audrey's own family and friends. Audrey is the child's part; on a shared
 * job the grown-up can play the crewmate. Names and pronouns come from src/cast.js.
 * `job` is what the nameplate shows and the deck says ("Daddy, the ship's engineer"), and
 * `station` is where their post is.
 */
function member(id, station, job) {
  const { name, they, them, their } = CAST[id];
  return { id, name, they, them, their, station, job };
}

export const CREW = {
  daddy: member('daddy', 'engineering', 'engineer'),
  mommy: member('mommy', 'navigation', 'navigator'),
  mia: member('mia', 'science', 'scientist'),
  luke: member('luke', 'spacewalk', 'spacewalker'),
};

export const AUDREY = member('audrey', 'bridge', 'cadet');

/** Each person's ring colour on shared pieces (warm, hub tokens), the colour of their suit. */
export const CREW_COLOR = {
  audrey: '#9DB08F',
  daddy: '#C98A6A',
  mommy: '#93AAB7',
  mia: '#C9A77C',
  luke: '#B6966F',
};

/** The id of whoever a credit names (Audrey when it names nobody else). Old saves' names still find their person. */
export function whoId(name = '') {
  const now = renameOld(name);
  return Object.values(CREW).find((person) => person.name === now)?.id || AUDREY.id;
}

/** A crew block for a shared job: who, what they say, the credit, and their live part. */
export function crewPart(id, say, work, part = {}) {
  return { ...CREW[id], say, work, ...part };
}
