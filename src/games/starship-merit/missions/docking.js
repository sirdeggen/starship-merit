import { crewPart } from '../crew.js';
import { job, legacy } from './common.js';

const S = 'docking';

const AURORA = {
  x: 3.5,
  y: 0.62,
  vx: 0,
  vy: 0,
  angle: Math.PI - 0.6,
  portX: 0,
  portY: 0,
  portAngle: Math.PI,
  capture: 0.72,
  maxSpeed: 0.62,
  maxAngle: 0.45,
  align: 0.4,
  hull: 0.24,
  far: 12,
};

const HARBOR = {
  ...AURORA,
  x: 4.1,
  y: -0.85,
  angle: Math.PI + 0.7,
  capture: 0.6,
  maxSpeed: 0.52,
  maxAngle: 0.34,
  align: 0.32,
};

const QUIET = {
  ...AURORA,
  x: 4.4,
  y: 0.9,
  angle: Math.PI - 0.85,
  capture: 0.46,
  maxSpeed: 0.5,
  maxAngle: 0.22,
  align: 0.22,
  hull: 0.18,
};

const TUG = { ...AURORA, x: 3.2, y: 0, angle: Math.PI, capture: 0.8, maxSpeed: 0.7, maxAngle: 0.5, align: 0.45 };
const LANE = { ...AURORA, x: 4.6, y: -0.5, angle: Math.PI + 0.45, lanterns: 4, capture: 0.66, maxSpeed: 0.58, maxAngle: 0.4, align: 0.36 };
const CARGO = { ...AURORA, x: 4, y: 0.4, angle: Math.PI - 0.3, mass: 1.4 };
const BERTH = { ...HARBOR, x: 4.4, y: 0.95, angle: Math.PI - 0.8, capture: 0.58, maxSpeed: 0.5, maxAngle: 0.32, align: 0.3 };
const FAR = { ...AURORA, x: 5.6, y: -1.1, angle: Math.PI + 0.5, lanterns: 5, capture: 0.6, maxSpeed: 0.52, maxAngle: 0.34, align: 0.3, far: 14 };
const TURNING = { ...QUIET, x: 4.2, y: -0.6, angle: Math.PI + 0.6, capture: 0.5, maxAngle: 0.3, align: 0.24, spin: 0.9, spinAmp: 0.16 };
const NIGHT = { ...QUIET, x: 4.8, y: 1, angle: Math.PI - 0.9, lanterns: 4, mass: 1.2 };
export const HOME = { ...AURORA, x: 5, y: -0.8, angle: Math.PI + 0.7, lanterns: 5, capture: 0.62, maxSpeed: 0.54, maxAngle: 0.36, align: 0.32, mass: 1.15, far: 14 };

export const DOCKING = [
  job('deck-four', {
    id: 'tug-bay',
    station: S,
    kind: 'dock',
    title: 'Tug Bay',
    cue: 'Tap forward once. Coast in slowly.',
    say: 'The tug bay is straight ahead. Tap forward once, then coast. Tap back if the ship comes in fast.',
    doneSay: 'A soft touch in the tug bay. Audrey flew her first berth.',
    audreyWork: 'Flew Horizon straight into the tug bay.',
    approach: TUG,
  }),
  legacy('deck-four', {
    id: 'aurora-dock',
    station: S,
    kind: 'dock',
    title: 'Aurora Station',
    cue: 'Turn to the ring, slide onto the line, coast in.',
    say: 'Dock with Aurora Station. Tap the thrusters. Match the ring. A soft dock earns the ensign pin.',
    doneSay: 'Soft dock. Horizon is berthed at Aurora Station. Audrey earns the ensign pin.',
    audreyWork: 'Docked Horizon softly with Aurora Station.',
    approach: AURORA,
  }),
  legacy('aurora-run', {
    id: 'harbor-dock',
    station: S,
    kind: 'dock',
    title: 'Harbor Ring',
    after: 'aurora-dock',
    cue: 'The ring is off the line. Small taps.',
    say: 'Harbor Ring sits a little off the line. Small taps. Come in slowly.',
    doneSay: 'Harbor Ring held. Audrey berthed Horizon on her own.',
    audreyWork: 'Docked Horizon with Harbor Ring.',
    approach: HARBOR,
  }),
  job('aurora-run', {
    id: 'lantern-lane',
    station: S,
    kind: 'dock',
    title: 'Lantern Lane',
    after: 'harbor-dock',
    cue: 'Light the four lanterns on the way in.',
    say: 'Four lanterns mark the lane to the ring. Light each one as Horizon passes. Mommy helps turn the ship.',
    doneSay: 'Every lantern lit, and a soft dock. Mommy turned the ship. Audrey flew Horizon in.',
    audreyWork: 'Flew Horizon down the lantern lane.',
    crew: crewPart('mommy', 'Mommy keeps the ship turned true. The turning buttons are hers.', 'Turned Horizon onto the lantern lane.', { pad: 'turn' }),
    approach: LANE,
  }),
  job('aurora-run', {
    id: 'cargo-tug',
    station: S,
    kind: 'dock',
    title: 'Cargo Tug',
    after: 'lantern-lane',
    cue: 'A heavy ship. Tap, then wait.',
    say: 'Horizon carries the cargo pods today. She is heavy, so each tap moves her less. Tap, then wait.',
    doneSay: 'Heavy and gentle. Audrey docked the loaded ship.',
    audreyWork: 'Docked Horizon with a full cargo hold.',
    approach: CARGO,
  }),
  job('two-suns', {
    id: 'twin-sun-berth',
    station: S,
    kind: 'dock',
    title: 'Twin Sun Berth',
    cue: 'Turn, slide onto the line, come in slowly.',
    say: 'The berth sits low between two suns. Turn, slide onto the line, and come in slowly.',
    doneSay: 'Berthed in the glow of two suns. Audrey set the ship down.',
    audreyWork: 'Docked at the twin sun berth.',
    approach: BERTH,
  }),
  job('two-suns', {
    id: 'far-dock',
    station: S,
    kind: 'dock',
    title: 'Far Dock',
    after: 'twin-sun-berth',
    cue: 'A long lane with five lanterns. Keep her slow.',
    say: 'The far dock is a long way off. Five lanterns show the lane. Keep her slow the whole way.',
    doneSay: 'The long lane is flown. Audrey docked at the far station.',
    audreyWork: 'Flew the long lane to the far dock.',
    approach: FAR,
  }),
  legacy('moon-watch', {
    id: 'quiet-dock',
    station: S,
    kind: 'dock',
    title: 'Quiet Dock',
    minRank: 'commander',
    cue: 'A small ring. Small taps. Quiet speed.',
    say: 'A smaller ring. Smaller taps. The berth is quiet if the speed is quiet.',
    doneSay: 'Quiet dock. Audrey set Horizon on the small ring.',
    audreyWork: 'Docked Horizon on the small ring.',
    approach: QUIET,
  }),
  job('moon-watch', {
    id: 'turning-ring',
    station: S,
    kind: 'dock',
    title: 'Turning Ring',
    after: 'quiet-dock',
    cue: 'The ring rocks a little. Line up and come in.',
    say: 'This ring rocks slowly back and forth. Line Horizon up with it and come in slow. The ring waits for the ship.',
    doneSay: 'Matched the turning ring. Audrey docked like a captain.',
    audreyWork: 'Docked Horizon on the turning ring.',
    approach: TURNING,
  }),
  job('moon-watch', {
    id: 'night-berth',
    station: S,
    kind: 'dock',
    title: 'Night Berth',
    after: 'turning-ring',
    cue: 'Mommy turns. Audrey slides and thrusts.',
    say: 'A dark berth under the moon. Mommy turns the ship. Audrey slides it onto the line and brings it in.',
    doneSay: 'A soft berth by moonlight. Mommy turned. Audrey brought the ship in.',
    audreyWork: 'Slid Horizon onto the line and brought her into the night berth.',
    crew: crewPart('mommy', 'Mommy turns Horizon under the moon. The turning buttons are hers.', 'Turned Horizon toward the night berth.', { pad: 'turn' }),
    approach: NIGHT,
  }),
];
