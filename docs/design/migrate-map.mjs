// Old save (v1, v2) to new puzzles. Count-based: how many jobs she finished at each old station.
// node migrate-map.mjs prints the table used in DESIGN.md section 8.4.
export const OLD_STATIONS = {
  engineering: ['day-one', 'garden-tap', 'spare-loop', 'night-watch', 'two-drips', 'bunk-fans', 'lamp-row', 'mixed-deck', 'linked-lever', 'pump-house', 'daddy-loop', 'deep-circuit', 'last-lamp', 'heart-of-horizon'],
  docking: ['tug-bay', 'aurora-dock', 'harbor-dock', 'lantern-lane', 'cargo-tug', 'twin-sun-berth', 'far-dock', 'quiet-dock', 'turning-ring', 'night-berth'],
  science: ['sample-sort', 'pattern-log', 'jar-colors', 'three-trays', 'pattern-aab', 'size-line', 'count-trays', 'odd-sample', 'pattern-abc', 'archive', 'two-way-sort', 'pattern-grow'],
  navigation: ['debris-field', 'first-fork', 'twin-suns', 'beacon-pair', 'relay-run', 'drift-current', 'long-way', 'two-ships', 'star-garden', 'comet-lane', 'moon-harbor', 'dark-nebula', 'home-lane'],
  spacewalk: ['antenna-walk', 'solar-wing', 'hand-over-hand', 'swap-plates', 'lamp-string', 'array-fix', 'dish-align', 'long-walk', 'bow-lamp'],
  bridge: ['horizon-home', 'captains-chair'],
};
export const TO_NEW = {
  engineering: ['lamp-on', 'two-lamps', 'bright-lamps'],
  navigation: ['which-square', 'safe-lane', 'lost-probe'],
  spacewalk: ['push-off', 'handrails', 'buddy-line'],
  science: ['ring-samples', 'mystery-trays'],
  docking: ['falling-around', 'slingshot-home'],
  bridge: [],
};
/** The n-th job of a station (n = 1, 2, ...) first reaches new puzzle p when n >= floor(p * m / k) + 1. */
export const threshold = (m, k, p) => Math.floor((p * m) / k) + 1;
/** New puzzle ids earned by `count` finished jobs at `station`. */
export function earned(station, count) {
  const ids = TO_NEW[station]; const m = OLD_STATIONS[station].length;
  return ids.filter((_, p) => count >= threshold(m, ids.length, p));
}
export const OLD_RENAMES = { 'lia-loop': 'daddy-loop' };
export const ALL_OLD = Object.values(OLD_STATIONS).flat();

if (process.argv[1].endsWith('migrate-map.mjs')) {
  console.log('| station | jobs | new puzzles, each reached at this many finished jobs |\n|---|---|---|');
  for (const [st, list] of Object.entries(OLD_STATIONS)) {
    const ids = TO_NEW[st]; console.log(`| ${st} | ${list.length} | ${ids.length ? ids.map((id, p) => `${id} at ${threshold(list.length, ids.length, p)}`).join(', ') : 'none (the captain\'s chair only sets the earlier-voyages note)'} |`);
  }
  console.log(`\nTotal old ids: ${ALL_OLD.length}`);
  console.log('\n| old id | station | its place in the station | earns new puzzle |\n|---|---|---|---|');
  for (const [st, list] of Object.entries(OLD_STATIONS)) list.forEach((id, i) => { const n = i + 1; const prev = earned(st, n - 1); const now = earned(st, n); const gain = now.filter((x) => !prev.includes(x)); console.log(`| ${id} | ${st} | ${n} of ${list.length} | ${gain.join(', ') || '-'} |`); });
}
