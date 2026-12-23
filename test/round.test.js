import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/games/starship-merit/story.js';
import { outcome, sentencesTrue, ROOMS } from '../src/games/starship-merit/rules/round.js';

const words = (t) => t.trim().split(/\s+/).length;
test('the night round over every room, every subset of tabs, every way of signing', () => {
  let cases = 0;
  for (const room of ROOMS) {
    const tabs = S.CHAPTERS[room].round.tabs; const fault = tabs.find((t) => t.fault);
    for (let m = 0; m < 8; m++) {
      const checked = new Set(tabs.filter((_, i) => m & (1 << i)).map((t) => t.id)); const k = checked.size;
      const branches = k === 3 ? ['all'] : ['truth', 'claim'];
      for (const b of branches) {
        const o = outcome(room, checked, b); cases++;
        assert.deepEqual(sentencesTrue(room, checked, o), [], `${room} ${[...checked]} ${b}`);
        for (const l of o.lines) assert.ok(words(l.text) <= 12, l.text);
        const unchecked = k < 3; const faultOpen = !checked.has(fault.id);
        if (b === 'claim') { assert.equal(o.claimed, true); assert.ok(o.correction); assert.equal(o.scene, faultOpen ? 'fault' : 'clear'); }
        else if (b === 'truth') { assert.equal(o.claimed, false); assert.equal(o.scene, faultOpen ? 'fault-truth' : null); assert.equal(o.truthCard.text, S.ROUND_CARDS.truth[k].text); assert.equal(o.lampsOn, k); }
        else { assert.equal(o.scene, null); assert.equal(unchecked, false); }
        if (b !== 'all') assert.ok(o.lines.some((l) => l.text === 'Night round: all three checked.') === (b === 'claim'));
        assert.equal(o.lines.some((l) => l.text === S.CHAPTERS[room].round.fixLog.text), checked.has(fault.id));
      }
    }
  }
  assert.equal(cases, 5 * (7 * 2 + 1));
});
test('the false line is always flagged and always corrected; the truth never needs a correction', () => {
  for (const room of ROOMS) { const tabs = S.CHAPTERS[room].round.tabs; const c = outcome(room, new Set([tabs[0].id]), 'claim'); assert.equal(c.claimed, true); assert.ok(typeof c.correction === 'string' ? c.correction : c.correction.text); const t = outcome(room, new Set([tabs[0].id]), 'truth'); assert.equal(t.correction, undefined); }
});
