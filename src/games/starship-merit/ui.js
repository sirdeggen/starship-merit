// Small DOM helpers and the shared controls: keys, wide keys, the bezel and the HUD.
import { bindPress } from '../../press.js';
import { icon } from './icons.js';
import M from './measured.json' with { type: 'json' };

const SVG_NS = 'http://www.w3.org/2000/svg';
export function h(tag, attrs = {}, ...kids) {
  const el = tag.startsWith('svg:') ? document.createElementNS(SVG_NS, tag.slice(4)) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
export const px = (n) => `${Math.round(n * 100) / 100}px`;
export function place(el, [x, y, w, hh]) { Object.assign(el.style, { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(hh) }); return el; }
export const rectOf = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };

/** A hanging label plate is 20 px wider than its measured text. */
export const plateW = (label) => Math.ceil((M.hanging15[label] || label.length * 11) + 20);
export const wideW = (label) => Math.max(200, Math.round((M.wide22[label] || label.length * 12.5) + 100));

/**
 * The key: one control everywhere. size 84 carries its label inside the cap; 72 and 64 hang theirs below.
 * opts: { name, label, icon, size, primary, quiet, aria, onPress, repeat, rect }
 */
export function key(o) {
  const size = o.size || 72; const label = o.label;
  const b = h('button', { type: 'button', class: `key k${size}${o.primary ? ' primary' : ''}${o.quiet ? ' quiet' : ''}${o.cls ? ` ${o.cls}` : ''}`, 'aria-label': o.aria || (label ? label[0] + label.slice(1).toLowerCase() : o.name), 'data-rect': o.rect || o.name });
  b.append(h('span', { class: 'lens', html: icon(o.icon || 'steady', size === 84 ? 34 : size === 64 ? 34 : 40) }));
  if (label) b.append(h('span', { class: size === 84 ? 'inner' : 'hang' }, label));
  if (size !== 84 && label) b.style.setProperty('--hw', `${plateW(label)}px`);
  if (o.onPress) bindPress(b, o.onPress, { repeat: o.repeat });
  return b;
}

/** A wide enamel pill: a lens with an icon at the left, the word at the right. */
export function wideKey(o) {
  const w = o.w || wideW(o.label); const hgt = o.h || 84;
  const b = h('button', { type: 'button', class: `wide${o.primary ? ' primary' : ''}${o.cls ? ` ${o.cls}` : ''}`, 'aria-label': o.aria || o.label[0] + o.label.slice(1).toLowerCase(), 'data-rect': o.rect || o.name, style: { width: px(w), height: px(hgt) } },
    h('span', { class: 'lens', html: icon(o.icon || 'steady', 40) }), h('span', { class: 'word' }, o.label));
  if (o.caption) b.append(h('span', { class: 'cap-plate' }, o.caption));
  if (o.onPress) bindPress(b, o.onPress);
  return b;
}

const STAR = '<svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6Z" fill="#FF6A1F" stroke="#0A1030" stroke-width="2" stroke-linejoin="round"/></svg>';
/** The canopy bezel: a cream enamel frame with a cyan lip and four star bolts. */
export function bezel() {
  const b = h('div', { class: 'bezel', 'aria-hidden': 'true' });
  for (const c of ['tl', 'tr', 'bl', 'br']) b.append(h('span', { class: `bolt ${c}`, html: STAR }));
  return b;
}
