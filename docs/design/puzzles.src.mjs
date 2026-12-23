// Designed puzzle data WITHOUT solutions. check.mjs solves every puzzle, verifies the rules below,
// picks the stored solution, and writes puzzles.json (the file the game imports) and report.txt.
export const CHAPTERS = [
  { id: 'deck-four', n: 1, puzzles: ['lamp-on', 'two-lamps', 'bright-lamps'] },
  { id: 'moonlight', n: 2, puzzles: ['spin-earth', 'pea-seed', 'moon-faces', 'moon-window'] },
  { id: 'red-dust', n: 3, puzzles: ['push-off', 'handrails', 'buddy-line'] },
  { id: 'giants', n: 4, puzzles: ['which-square', 'safe-lane', 'lost-probe'] },
  { id: 'rings', n: 5, puzzles: ['ring-samples', 'falling-around', 'mystery-trays', 'slingshot-home'] },
];

export const SRC = {
  'lamp-on': {
    family: 'wire', difficulty: 1,
    board: { w: 2, h: 3, parts: [{ t: 'battery', id: 'b', c: 0, r: 1, plus: 'N' }, { t: 'lamp', id: 'a', c: 1, r: 1, axis: 'v' }], tray: { C: 4, S: 0, T: 0 } },
    goal: { states: [{ sw: {}, lit: ['a'] }] },
  },
  'two-lamps': {
    family: 'wire', difficulty: 3,
    board: { w: 5, h: 4, parts: [{ t: 'battery', id: 'b', c: 0, r: 2, plus: 'S' }, { t: 'lamp', id: 'a', c: 2, r: 3, axis: 'h' }, { t: 'lamp', id: 'c', c: 2, r: 1, axis: 'h' }], tray: { C: 5, S: 6, T: 2 } },
    goal: { states: [{ sw: {}, lit: ['a', 'c'] }] },
  },
  'bright-lamps': {
    family: 'wire', difficulty: 5,
    board: { w: 6, h: 4, parts: [{ t: 'battery', id: 'b', c: 0, r: 1, plus: 'S' }, { t: 'lamp', id: 'a', c: 2, r: 1, axis: 'v' }, { t: 'lamp', id: 'c', c: 3, r: 2, axis: 'h' }, { t: 'switch', id: 'x', c: 3, r: 0, axis: 'h' }], tray: { C: 6, S: 6, T: 2 } },
    goal: { states: [{ sw: { x: true }, bright: ['a', 'c'] }, { sw: { x: false }, bright: ['a'], dark: ['c'] }] },
  },
  'spin-earth': {
    family: 'earth', difficulty: 2,
    start: { phi: 300 },
    targets: [{ name: 'noon', phi: 0 }, { name: 'sunset', phi: 90 }, { name: 'midnight', phi: 180 }, { name: 'sunrise', phi: 270 }],
    tol: 20,
  },
  'pea-seed': {
    family: 'beads', difficulty: 3,
    stages: [
      { id: 'moon', target: 30, tray: { U: 12, T: 4, H: 0 } },
      { id: 'sun', target: 109, tray: { U: 12, T: 12, H: 1 } },
    ],
  },
  'moon-faces': {
    family: 'phases', difficulty: 4,
    start: { mu: 135 },
    targets: [{ name: 'full', mu: 180 }, { name: 'new', mu: 0 }, { name: 'first quarter', mu: 90 }, { name: 'last quarter', mu: 270 }, { name: 'waxing crescent', mu: 45 }, { name: 'waning gibbous', mu: 225 }],
    tol: 15,
  },
  'moon-window': {
    family: 'window', difficulty: 6,
    start: { phi: 300, mu: 135 },
    targets: [
      { name: 'full moon high at midnight', phi: 180, mu: 180 },
      { name: 'half moon overhead at sunset', phi: 90, mu: 90 },
      { name: 'full moon rising as the sun sets', phi: 90, mu: 180 },
      { name: 'thin crescent low in the west after sunset', phi: 110, mu: 40 },
    ],
    tolPhi: 15, tolMu: 15,
  },
  'push-off': {
    family: 'drift', difficulty: 3,
    rows: ['......', '.....H', '......'], walkers: [[0, 2]], goals: ['H'],
  },
  handrails: {
    family: 'drift', difficulty: 5, needs: 'rails',
    rows: ['....r..', '......#', '...#r#.', '..#H...', '...r...'], walkers: [[5, 0]], goals: ['H'],
  },
  'buddy-line': {
    family: 'drift', difficulty: 7, needs: 'buddy',
    rows: ['.......', '....a..', '..r.r..', '..#.b#.', '.#..#.#'], walkers: [[6, 3], [1, 0]], goals: ['a', 'b'],
  },
  'which-square': {
    family: 'chart', difficulty: 3, mode: 'plot',
    w: 5, h: 4, calls: ['A3', 'B1', 'C3', 'D1', 'E3'], draws: 'Cassiopeia',
  },
  'safe-lane': {
    family: 'chart', difficulty: 5, mode: 'route',
    rows: ['...#.P', '.#....', '...b#.', '.#b...', '.#.###', 'S..##.'],
  },
  'lost-probe': {
    family: 'chart', difficulty: 8, mode: 'probe',
    n: 8, probe: 'G4', pings: [{ at: 'D2', d: 5 }, { at: 'H6', d: 3 }],
  },
  'ring-samples': {
    family: 'evidence', difficulty: 5, bins: ['ice', 'rock', 'iron'],
    samples: [
      { id: 's1', material: 'ice', color: 'white', shape: 'chunk' }, { id: 's2', material: 'ice', color: 'grey', shape: 'flake' },
      { id: 's3', material: 'rock', color: 'white', shape: 'pebble' }, { id: 's4', material: 'rock', color: 'brown', shape: 'chunk' },
      { id: 's5', material: 'iron', color: 'grey', shape: 'pebble' }, { id: 's6', material: 'iron', color: 'brown', shape: 'flake' },
    ],
  },
  'mystery-trays': {
    family: 'evidence', difficulty: 9, rule: 'floats',
    trays: {
      A: [{ id: 'a1', material: 'ice', color: 'white', shape: 'chunk' }, { id: 'a2', material: 'pumice', color: 'grey', shape: 'pebble' }, { id: 'a3', material: 'ice', color: 'grey', shape: 'flake' }],
      B: [{ id: 'b1', material: 'rock', color: 'brown', shape: 'chunk' }, { id: 'b2', material: 'iron', color: 'grey', shape: 'pebble' }, { id: 'b3', material: 'rock', color: 'white', shape: 'flake' }],
    },
    samples: [
      { id: 'n1', material: 'pumice', color: 'white', shape: 'chunk' }, { id: 'n2', material: 'iron', color: 'white', shape: 'chunk' },
      { id: 'n3', material: 'ice', color: 'brown', shape: 'pebble' }, { id: 'n4', material: 'rock', color: 'grey', shape: 'flake' },
      { id: 'n5', material: 'pumice', color: 'brown', shape: 'flake' }, { id: 'n6', material: 'iron', color: 'brown', shape: 'chunk' },
    ],
  },
  'falling-around': {
    family: 'orbit', difficulty: 6,
    pad: [500, 300], bodies: [{ name: 'Saturn', x: 500, y: 500, R: 90, mu: 1.61e6 }], orbitAround: [500, 500],
    gates: [[700, 500], [500, 700], [300, 500]], gateR: 40, anyOrder: true, view: [150, 130, 850, 850], start: { angle: 0, notch: 3 },
  },
  'slingshot-home': {
    family: 'orbit', difficulty: 10,
    pad: [110, 880], bodies: [{ name: 'Saturn', x: 480, y: 520, R: 100, mu: 1.61e6 }, { name: 'Titan', x: 790, y: 610, R: 34, mu: 3.2e5 }], orbitAround: [480, 520],
    gates: [[880, 130]], gateR: 60, anyOrder: false, view: [-160, -100, 1160, 1220],
  },
};
