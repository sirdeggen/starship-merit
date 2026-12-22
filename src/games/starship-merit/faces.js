/**
 * One wooden doll per person, built once from the shared kit and reused in every view.
 * The painted scenes keep their own figures. These are the faces a finger meets.
 */

import { portrait } from '../../kit/wood.js';

const FRAME = {
  bust: '36 28 88 108',
  card: '22 16 116 168',
  full: '18 6 124 200',
};

const cache = new Map();

function base(id) {
  let svg = cache.get(id);
  if (!svg) {
    svg = portrait(id, { id: `sm-doll-${id}` });
    cache.set(id, svg);
  }
  return svg;
}

/** `frame` is `bust` (a medallion), `card` (head and dress), or `full` (the whole doll). */
export function crewPortrait(id, { frame = 'bust' } = {}) {
  const key = `${id}:${frame}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const box = FRAME[frame] || FRAME.bust;
  const svg = base(id)
    .replace('viewBox="0 0 160 210"', `viewBox="${box}"`)
    .replace('<svg ', '<svg class="sm-doll" ');
  cache.set(key, svg);
  return svg;
}
