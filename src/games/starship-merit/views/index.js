import { createView as wire } from './wire.js';
import { createView as sky } from './sky.js';
import { createView as beads } from './beads.js';
import { createView as drift } from './drift.js';
import { createView as chart } from './chart.js';
import { createView as evidence } from './evidence.js';
import { createView as orbit } from './orbit.js';
export const VIEWS = { wire, earth: sky, phases: sky, window: sky, beads, drift, chart, evidence, orbit };
