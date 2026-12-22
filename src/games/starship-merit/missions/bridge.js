import { latticeFlow } from '../flow.js';
import { HOME } from './docking.js';
import { job } from './common.js';

const S = 'bridge';

/** The captain's chair: one small job at each crewmate's post, then Audrey gives the last order. */
const CHAIR_STEPS = [
  latticeFlow({
    who: 'daddy',
    cue: 'Daddy\'s post: close the drip.',
    say: 'Daddy\'s post. One drip is left on the ship. Close it.',
    nodes: {
      tank: ['source', 0, 1.5, { look: 'tank' }],
      join: ['junction', 1.5, 1.5],
      drip: ['leak', 3, 0.5, { look: 'drip' }],
      cabin: ['keep', 3, 2.5, { look: 'cabin' }],
    },
    pipes: [['tank', 'join'], ['join', 'drip'], ['join', 'cabin']],
  }),
  {
    kind: 'chart',
    who: 'mommy',
    cue: 'Mommy\'s post: chart the way home.',
    say: 'Mommy\'s post. Chart the short way home around the rock.',
    start: 'ship',
    goal: 'port',
    nodes: [
      { id: 'ship', kind: 'start', x: 12, y: 50 },
      { id: 'a', kind: 'safe', x: 36, y: 32 },
      { id: 'r', kind: 'hazard', x: 50, y: 60 },
      { id: 'b', kind: 'safe', x: 64, y: 30 },
      { id: 'port', kind: 'goal', x: 88, y: 50 },
    ],
    links: [['ship', 'a'], ['ship', 'r'], ['a', 'b'], ['a', 'r'], ['r', 'port'], ['b', 'port']],
  },
  {
    kind: 'sort',
    who: 'mia',
    cue: 'Mia\'s post: sort the last samples.',
    say: 'Mia\'s post. Sort the last samples by shape.',
    bins: [
      { id: 'round', rule: { shape: 'round' } },
      { id: 'point', rule: { shape: 'point' } },
    ],
    samples: [
      { id: 's1', shape: 'round', color: 'sky', size: 2 },
      { id: 's2', shape: 'point', color: 'clay', size: 2 },
      { id: 's3', shape: 'round', color: 'ochre', size: 2 },
    ],
  },
  {
    kind: 'walk',
    who: 'luke',
    cue: 'Luke\'s post: seat and turn the last plates.',
    say: 'Luke\'s post. Seat the last plate and turn the notched one to its mark.',
    panels: [
      { id: 'p1', mode: 'seat', col: 0, row: 0 },
      { id: 'p2', mode: 'turn', col: 1, row: 0, goal: 1, start: 0 },
    ],
  },
];

export const BRIDGE = [
  job('moon-watch', {
    id: 'horizon-home',
    station: S,
    kind: 'dock',
    title: 'Horizon Home',
    needs: { count: 44 },
    cue: 'Five lanterns in the dark. Bring Horizon home.',
    say: 'The last berth is home. Five lanterns wait in the dark. Bring Horizon home, slow and true.',
    doneSay: 'Horizon is home. The whole crew watched Audrey bring the ship in.',
    audreyWork: 'Brought Horizon home to her berth.',
    approach: HOME,
  }),
  job('moon-watch', {
    id: 'captains-chair',
    station: S,
    kind: 'medley',
    title: 'Captain\'s Chair',
    after: 'horizon-home',
    cue: 'Visit every post, then take the chair.',
    say: 'The captain\'s chair is waiting. Visit each crewmate\'s post and help with one last job. Then the chair is Audrey\'s.',
    doneSay: 'Captain Audrey. The sun rises over the planet. Every name is in the log.',
    audreyWork: 'Took the captain\'s chair and gave the last order.',
    team: [
      { id: 'daddy', work: 'Stood at the engine post for the new captain.' },
      { id: 'mommy', work: 'Stood at the chart table for the new captain.' },
      { id: 'mia', work: 'Stood at the lab bench for the new captain.' },
      { id: 'luke', work: 'Stood at the airlock for the new captain.' },
    ],
    steps: CHAIR_STEPS,
  }),
];
