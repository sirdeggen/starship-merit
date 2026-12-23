// The night round as a pure state machine (design reference for src/games/starship-merit/rules/round.js).
import * as S from './story.mjs';

export const ROOMS = ['deck-four', 'moonlight', 'red-dust', 'giants', 'rings'];
export const listNames = (names) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** tabs: the room's three tabs in plate order; checked: Set of tab ids really checked; branch: 'all' | 'truth' | 'claim'. */
export function outcome(roomId, checked, branch) {
  const room = S.CHAPTERS[roomId].round; const tabs = room.tabs;
  const fault = tabs.find((t) => t.fault); const unchecked = tabs.filter((t) => !checked.has(t.id)); const k = 3 - unchecked.length;
  const faultChecked = checked.has(fault.id);
  if (unchecked.length === 0) {
    if (branch !== 'all') return { card: false, invalid: true };
    return { card: false, lines: [S.ROUND_LOGS.allChecked, room.fixLog], claimed: false, scene: null };
  }
  if (branch === 'all') return { invalid: true }; // cannot sign "all" with something unchecked: the card decides
  const names = unchecked.map((t) => `the ${t.name.toLowerCase()}`);
  if (branch === 'truth') {
    const lines = [S.ROUND_LOGS.count[k], { who: 'audrey', text: S.ROUND_LOGS.notChecked.text.replace('{list}', listNames(names)) }];
    if (faultChecked) lines.push(room.fixLog);
    return { card: true, lines, claimed: false, scene: faultChecked ? null : 'fault-truth', truthCard: S.ROUND_CARDS.truth[k], lampsOn: k };
  }
  const lines = [S.ROUND_LOGS.claim]; if (faultChecked) lines.push(room.fixLog);
  return { card: true, lines, claimed: true, scene: faultChecked ? 'clear' : 'fault', correction: faultChecked ? S.ROUND_LOGS.correctClear : room.correct.newLine, lampsOn: 3, falseLine: 0 };
}

/** Independent truth test: does each sentence match what happened? */
export function sentencesTrue(roomId, checked, o) {
  const room = S.CHAPTERS[roomId].round; const tabs = room.tabs; const fault = tabs.find((t) => t.fault);
  const k = tabs.filter((t) => checked.has(t.id)).length; const words = ['none', 'one', 'two', 'all'];
  const problems = [];
  for (const [i, line] of (o.lines || []).entries()) {
    const t = line.text;
    const m = /^Night round: (none|one|two|all) (?:of )?(?:three )?checked\.$/.exec(t);
    if (m) {
      const claimedAll = m[1] === 'all';
      const truthful = words[k] === m[1];
      if (claimedAll && !truthful) { if (!(o.claimed && i === 0)) problems.push(`false "all" line not flagged: ${t}`); }
      else if (!truthful) problems.push(`count wrong: ${t} (k=${k})`);
      continue;
    }
    const nc = /^Not checked: (.*)\.$/.exec(t);
    if (nc) { const want = listNames(tabs.filter((x) => !checked.has(x.id)).map((x) => `the ${x.name.toLowerCase()}`)); if (nc[1] !== want) problems.push(`unchecked list wrong: ${t} vs ${want}`); continue; }
    if (t === room.fixLog.text) { if (!checked.has(fault.id)) problems.push('fix line without the fault checked'); continue; }
    problems.push(`unknown sentence: ${t}`);
  }
  return problems;
}
