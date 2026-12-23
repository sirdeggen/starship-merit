import * as S from './story.mjs';
import { ROOMS, outcome, sentencesTrue } from './round.mjs';
let bad = 0; let n = 0; const ids = ['A', 'B', 'F'];
const fail = (m) => { bad++; console.log('FAIL', m); };
for (const room of ROOMS) {
  const tabs = S.CHAPTERS[room].round.tabs; const fault = tabs.find((t) => t.fault);
  for (let mask = 0; mask < 8; mask++) {
    const checked = new Set(tabs.filter((_, i) => mask & (1 << i)).map((t) => t.id));
    for (const branch of ['all', 'truth', 'claim']) {
      const o = outcome(room, checked, branch); n++;
      const nUnchecked = 3 - checked.size;
      if (branch === 'all') { if (nUnchecked === 0 ? o.invalid : !o.invalid) fail(`${room} ${[...checked]} all`); if (nUnchecked > 0) continue; }
      if (branch !== 'all' && nUnchecked === 0) { if (!o.invalid) fail(`${room} full set must not show a card`); continue; }
      const probs = sentencesTrue(room, checked, o); probs.forEach((p) => fail(`${room} ${[...checked]} ${branch}: ${p}`));
      // length of every written sentence
      for (const l of o.lines) { const w = l.text.split(/\s+/).length; if (w > 12) fail(`${room} ${branch}: ${w} words: ${l.text}`); }
      const faultChecked = checked.has(fault.id);
      if (branch === 'truth') { if (o.claimed) fail('truth flagged claimed'); if (o.scene !== (faultChecked ? null : 'fault-truth')) fail(`${room} truth scene ${o.scene}`); const lit = o.lampsOn; if (lit !== checked.size) fail('truth card lamps differ from plate'); }
      if (branch === 'claim') { if (!o.claimed) fail('claim not flagged'); if (!o.correction) fail('claim without correction'); if (o.scene !== (faultChecked ? 'clear' : 'fault')) fail(`${room} claim scene ${o.scene}`); if (o.lampsOn === checked.size) fail('claim card matches the plate (it must not)'); }
    }
  }
}
// the claim line and the all-checked line are the same words; the first is true only with 3 checked
console.log(`${n} cases over ${ROOMS.length} rooms x 8 subsets x 3 signings checked${bad ? '' : ': every written sentence is true, every false claim is flagged and corrected, scenes match the table'}`);
// the table
const room = 'deck-four'; const tabs = S.CHAPTERS[room].round.tabs;
console.log('\nchecked | truth entry | scene || claim scene');
for (let mask = 0; mask < 7; mask++) { const checked = new Set(tabs.filter((_, i) => mask & (1 << i)).map((t) => t.id)); const t = outcome(room, checked, 'truth'); const c = outcome(room, checked, 'claim'); console.log(`${[...checked].join('+') || 'none'} | ${t.lines.map((l) => l.text).join(' / ')} | ${t.scene} || ${c.scene}`); }
process.exit(bad ? 1 : 0);
