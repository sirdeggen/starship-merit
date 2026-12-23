// Every line is a string (the ship's voice) or a { text, who } part, or a list of parts. No DOM, no side effects.
/** Who says what, in order. Empty parts are dropped; an unknown speaker is the ship. */
export function partsOf(line) {
  if (!line) return [];
  if (typeof line === 'string') return [{ text: line, who: 'narrator' }];
  const list = Array.isArray(line) ? line : [line];
  return list.filter((p) => p && typeof p.text === 'string' && p.text.trim()).map((p) => ({ text: p.text, who: p.who || 'narrator' }));
}
export const textOf = (line) => partsOf(line).map((p) => p.text).join(' ');
/** Fill {name}, {label}, {list} and the like in a line, keeping its speaker. */
export function fill(line, vars = {}) {
  const sub = (t) => t.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  if (typeof line === 'string') return sub(line);
  if (Array.isArray(line)) return line.map((p) => fill(p, vars));
  return line ? { ...line, text: sub(line.text) } : line;
}
/** Replace the placeholder speaker `any` with the crewmate who is helping. */
export const as = (line, who) => (typeof line === 'string' ? line : Array.isArray(line) ? line.map((p) => as(p, who)) : { ...line, who: line.who === 'any' ? who : line.who });
