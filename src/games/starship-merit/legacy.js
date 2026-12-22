/**
 * Saves written before the crew became Audrey's own family and friends. The first crew's
 * names and ids live only in this file, so an old save still loads, and shows today's names
 * and faces. Nothing here is ever shown or read aloud.
 */

/** Old credit names, full and first-name-only, to today's names. */
export const OLD_NAMES = {
  'Nova Reyes': 'Audrey',
  Nova: 'Audrey',
  'Lia Costa': 'Daddy',
  Lia: 'Daddy',
  'Kenji Mori': 'Mommy',
  Kenji: 'Mommy',
  'Amina Okonkwo': 'Mia',
  Amina: 'Mia',
  'Sigrid Hale': 'Luke',
  Sigrid: 'Luke',
};

/**
 * The one job whose id carried a name. Saves store job ids (never person ids), so this is
 * the only id an old save needs moved.
 */
export const OLD_JOB_IDS = { 'lia-loop': 'daddy-loop' };

export function renameOld(name) {
  return typeof name === 'string' && Object.hasOwn(OLD_NAMES, name) ? OLD_NAMES[name] : name;
}

export function jobIdNow(id) {
  return typeof id === 'string' && Object.hasOwn(OLD_JOB_IDS, id) ? OLD_JOB_IDS[id] : id;
}

/**
 * A save in any older shape, brought up to today's ids and names. The job list is what
 * counts (the merit log is rebuilt from it on every load); the stored log is renamed too,
 * so nothing an old save carries still holds an old name.
 */
export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const out = { ...raw };
  if (Array.isArray(raw.done)) out.done = raw.done.map(jobIdNow);
  if (Array.isArray(raw.log)) {
    out.log = raw.log.map((entry) => {
      if (!entry || typeof entry !== 'object') return entry;
      const credits = Array.isArray(entry.credits)
        ? entry.credits.map((credit) => (credit && typeof credit === 'object' ? { ...credit, name: renameOld(credit.name) } : credit))
        : entry.credits;
      return { ...entry, id: jobIdNow(entry.id), credits };
    });
  }
  return out;
}
