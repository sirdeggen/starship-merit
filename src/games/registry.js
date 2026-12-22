import { meta } from './starship-merit/meta.js';

export const games = [
  { ...meta, load: () => import('./starship-merit/game.js') },
];
