import * as S from './story.mjs';
import { CAST_VOICES } from '../../src/voice/speakers.js';
const speakers = new Set(['narrator', 'any', ...Object.keys(CAST_VOICES)]);
let bad = 0; let total = 0; let longest = { n: 0, text: '' }; const lines = [];
const seen = (o, path) => {
  if (typeof o === 'string') { if (/^[A-Z{]/.test(o) || /\s/.test(o)) { lines.push({ who: 'narrator', text: o, path }); } return; }
  if (Array.isArray(o)) return o.forEach((x, i) => seen(x, `${path}[${i}]`));
  if (o && typeof o === 'object') { if (typeof o.text === 'string' && o.who) { lines.push({ who: o.who, text: o.text, path }); return; } for (const [k, v] of Object.entries(o)) { if (['title', 'place', 'crew', 'id', 'name', 'gesture', 'truthSide', 'when', 'family'].includes(k) && typeof v === 'string') continue; seen(v, `${path}.${k}`); } }
};
for (const [k, v] of Object.entries(S)) if (k !== 'GROWNUPS') seen(v, k);
for (const l of lines) {
  total++; const n = l.text.split(/\s+/).length; if (n > longest.n) longest = { n, text: l.text, path: l.path };
  if (!speakers.has(l.who) || (l.who === 'any' && !/^(HINTS|LOOK)/.test(l.path))) { bad++; console.log('BAD SPEAKER', l.who, l.path); }
  if (n > 12) { bad++; console.log('TOO LONG', n, l.path, l.text); }
  if (/\.\.\.|…|[^\x20-\x7E]/.test(l.text)) { bad++; console.log('PUNCTUATION', l.path, l.text); }
}
console.log(`${total} lines checked; longest ${longest.n} words at ${longest.path}: ${longest.text}`);


// Key labels (see labels.mjs).
import { LABELS, INNER, WIDE_LABELS } from './labels.mjs';
for (const l of LABELS) if (l.length > 9) { bad++; console.log('LABEL TOO LONG', l); }
for (const l of INNER) if (l.length > 6) { bad++; console.log('INNER LABEL TOO LONG', l); }
for (const l of WIDE_LABELS) if (l.length > 14) { bad++; console.log('WIDE LABEL TOO LONG', l); }
console.log(`${LABELS.length} hanging labels, ${INNER.length} inner labels and ${WIDE_LABELS.length} wide labels checked`);
process.exit(bad ? 1 : 0);
