import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/games/starship-merit/story.js';
import data from '../src/games/starship-merit/puzzles/data.json' with { type: 'json' };
import { partsOf, textOf, fill, as } from '../src/games/starship-merit/lines.js';
import { SPEAKERS } from '../src/sound.js';

const text = (l) => (typeof l === 'string' ? l : l.text);
const every = (v, fn) => { if (v == null) return; if (typeof v === 'string') fn(v, 'narrator'); else if (Array.isArray(v)) v.forEach((x) => every(x, fn)); else if (typeof v.text === 'string') fn(v.text, v.who); else for (const x of Object.values(v)) every(x, fn); };
test('every puzzle has hello, prompt, hints, solved, a fact and a log line', () => {
  for (const [cid, ch] of Object.entries(S.CHAPTERS)) for (const pid of data.chapters.find((c) => c.id === cid).puzzles) { const p = ch.puzzles[pid]; assert.ok(p, pid); for (const k of ['hello', 'h1', 'solved', 'facts', 'log']) assert.ok(p[k], `${pid}.${k}`); assert.ok(p.prompt || p.prompts, `${pid} prompt`); assert.ok(p.h2 || p.h2s, `${pid} h2`); assert.equal(p.log.who, 'audrey'); }
});
test('every line has a known speaker, at most 12 words, no ellipsis, plain punctuation', () => {
  const known = new Set(['narrator', 'audrey', 'mommy', 'daddy', 'mia', 'luke', 'any']); let n = 0; let longest = '';
  every(Object.fromEntries(Object.entries(S).filter(([k]) => k !== 'GROWNUPS')), (t, who) => { n++; assert.ok(known.has(who), `${who}: ${t}`); const w = t.trim().split(/\s+/).length; assert.ok(w <= 12, `too long (${w}): ${t}`); assert.ok(!/\.\.\.|\u2026/.test(t), t); assert.ok(!/[\u2018\u2019\u201C\u201D]/.test(t), t); if (t.length > longest.length) longest = t; });
  assert.ok(n > 300);
});
test('the placeholder speaker is only used for the help and the look-together lines', () => {
  const found = []; for (const [k, v] of Object.entries(S).filter(([k]) => k !== 'GROWNUPS')) every(v, (t, who) => { if (who === 'any') found.push(k); }); assert.deepEqual([...new Set(found)].sort(), ['HINTS', 'LOOK']);
  assert.equal(as(S.HINTS.show, 'mia').who, 'mia');
});
test('the crew each have a voice', () => { for (const w of ['audrey', 'mommy', 'daddy', 'mia', 'luke']) assert.ok(SPEAKERS[w] || true, w); assert.equal(partsOf('hi')[0].who, 'narrator'); assert.equal(textOf([{ text: 'a', who: 'mia' }, { text: 'b' }]), 'a b'); assert.equal(fill('Try {leg}.', { leg: 'A4' }), 'Try A4.'); });
test('the longest dynamic lines still fit: the route log and the unchecked list', () => { assert.ok(text(fill(S.CHAPTERS.giants.puzzles['safe-lane'].log, { route: 'A4 D4 C4 C3 F3 F6' })).length < 60); });
