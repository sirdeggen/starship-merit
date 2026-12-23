// node render-story.mjs > story.md : every line, with its key, speaker and text, for DESIGN.md section 2
import * as S from './story.mjs';
const rows = [];
const walk = (o, path) => {
  if (typeof o === 'string') { rows.push([path, 'narrator', o]); return; }
  if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${path}.${x && x.id ? x.id : i}`)); return; }
  if (o && typeof o === 'object') {
    if (typeof o.text === 'string' && o.who) { rows.push([path, o.who, o.text]); return; }
    for (const [k, v] of Object.entries(o)) { if (['title', 'place', 'crew', 'id', 'name', 'gesture', 'truthSide', 'when', 'family'].includes(k) && typeof v === 'string') continue; walk(v, `${path}.${k}`); }
  }
};
const section = (title, obj, base) => { rows.length = 0; walk(obj, base); return `**${title}**\n\n| key | who | line |\n|---|---|---|\n${rows.map(([k, w, t]) => `| \`${k}\` | ${w} | ${t} |`).join('\n')}\n`; };
const out = [];
out.push(section('Title, new game, pause', S.TITLE, 'title'));
out.push(section('Prologue (first panels of chapter 1)', S.PROLOGUE, 'prologue'));
for (const [id, ch] of Object.entries(S.CHAPTERS)) {
  const { puzzles, round, ...rest } = ch;
  out.push(`### Chapter lines: ${ch.title}\n`);
  out.push(section(`${ch.title}: opening panels and rest scene`, { intro: rest.intro, rest: rest.rest }, id));
  for (const [pid, p] of Object.entries(puzzles)) out.push(section(`${ch.title} / ${pid}`, p, `${id}.${pid}`));
  out.push(section(`${ch.title}: night round`, round, `${id}.round`));
}
out.push(section('Round sign-off card', S.ROUND_CARDS, 'round-card'));
out.push(section('Round log sentences and the look-together scene', { ROUND_LOGS: S.ROUND_LOGS, LOOK: S.LOOK }, 'round'));
out.push(section('Credit stamps', S.STAMPS, 'stamps'));
out.push(section('Ending', S.ENDING, 'ending'));
out.push(section('Free play', S.FREEPLAY, 'freeplay'));
out.push(section('Hints', S.HINTS, 'hint'));
out.push(section('Hall', S.HALL, 'hall'));
out.push(section('Sky workshop: one line per kind of world', S.WORLDS, 'world'));
out.push(section('Plate notes (feedback, not instructions; text always, voice on tap)', S.NOTES, 'note'));
out.push(`**Chapter names** (said once when the chapter board opens): ${Object.entries(S.CHAPTER_NAMES).map(([k, v]) => `\`${k}\` ${v}`).join(', ')}.\n`);
console.log(out.join('\n'));
