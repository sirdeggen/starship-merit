// S5: the Hall. Horizon in cutaway, five rooms: dust sheets until a chapter has begun, then lit with her work.
import { h, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { spaceBackdrop } from '../art/space.js';
import { planetUrl, planetFrame } from '../art/planets.js';
import { pip } from '../art/figure.js';
import { CHAPTER_IDS } from '../save.js';
import { CHAPTER_NAMES, chapterRow } from '../data.js';
import { HALL } from '../story.js';
import { isCompact, CKH } from '../layout.js';

const PLANET = { 'deck-four': 'earth', moonlight: 'moon', 'red-dust': 'mars', giants: 'jupiter', rings: 'saturn' };
const ROOM = { 'deck-four': 'Engineering', moonlight: 'Observatory', 'red-dust': 'Airlock bay', giants: 'Chart room', rings: 'Bridge and lab' };
const INK = '#0A1030';

/** Horizon in cutaway, drawn in its own units (LW x LH). Returns the svg and the five room rectangles in those units. */
function cutaway(LW, LH, lit, nextId) {
  const cy = LH / 2; const hullH = LH * 0.82; const top = cy - hullH / 2; const bot = cy + hullH / 2;
  const rooms = CHAPTER_IDS.map((c, i) => ({ c, x: 170 + i * 142, y: top + hullH * 0.37, w: 130, h: hullH * 0.5 }));
  const hull = `M80 ${top + hullH * 0.18} C300 ${top - 18} 700 ${top - 14} 880 ${cy - hullH * 0.28} Q975 ${cy - hullH * 0.1} 980 ${cy} Q975 ${cy + hullH * 0.1} 880 ${cy + hullH * 0.28} C700 ${bot + 14} 300 ${bot + 18} 80 ${bot - hullH * 0.18} Q24 ${cy + hullH * 0.22} 24 ${cy} Q24 ${cy - hullH * 0.22} 80 ${top + hullH * 0.18}Z`;
  const wins = Array.from({ length: 9 }, (_, i) => { const x = 172 + i * 78; const on = lit[Math.min(4, Math.floor((i * 5) / 9))]; return `<rect x="${x}" y="${top + hullH * 0.1}" width="34" height="${hullH * 0.11}" rx="${hullH * 0.055}" fill="${on ? '#FFC93C' : '#33447A'}" stroke="${INK}" stroke-width="3"/>${on ? `<rect x="${x + 6}" y="${top + hullH * 0.12}" width="12" height="4" rx="2" fill="#FFF6DD"/>` : ''}`; }).join('');
  const bulk = rooms.map((r) => `<rect x="${r.x - 8}" y="${r.y - 6}" width="8" height="${r.h + 12}" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`).join('') + `<rect x="${rooms[4].x + 130}" y="${rooms[4].y - 6}" width="8" height="${rooms[4].h + 12}" fill="#F4E9CE" stroke="${INK}" stroke-width="2.4"/>`;
  const clips = '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LW} ${LH}" width="${LW}" height="${LH}" aria-hidden="true"><defs>
    <linearGradient id="hullg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBEC"/><stop offset=".5" stop-color="#F4E9CE"/><stop offset="1" stop-color="#C9B98C"/></linearGradient>
    <linearGradient id="orng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA35C"/><stop offset=".5" stop-color="#FF6A1F"/><stop offset="1" stop-color="#C9460A"/></linearGradient>
    <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1CC"/><stop offset="1" stop-color="#F4C06A"/></linearGradient>
    <linearGradient id="hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2E66"/><stop offset="1" stop-color="#0C1642"/></linearGradient>
    <radialGradient id="hg"><stop offset="0" stop-color="#FFE9BC" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9BC" stop-opacity="0"/></radialGradient>
    <radialGradient id="eng"><stop offset="0" stop-color="#8CF3FF" stop-opacity=".95"/><stop offset="1" stop-color="#2FD3E6" stop-opacity="0"/></radialGradient>${clips}</defs>
    <ellipse cx="14" cy="${cy}" rx="120" ry="${hullH * 0.3}" fill="url(#eng)"/>
    <path d="M110 ${top + 20} L24 ${top - 30} L214 ${top + 10}Z" fill="url(#orng)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M110 ${bot - 20} L24 ${bot + 30} L214 ${bot - 10}Z" fill="url(#orng)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="${hull}" fill="url(#hullg)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M60 ${bot - hullH * 0.2} C300 ${bot + 4} 700 ${bot} 940 ${cy + hullH * 0.14}" fill="none" stroke="#FF6A1F" stroke-width="14" stroke-linecap="round"/>
    <path d="M820 ${top + hullH * 0.22} Q940 ${cy - hullH * 0.08} 962 ${cy} Q940 ${cy + hullH * 0.04} 820 ${cy + hullH * 0.1}Z" fill="#2FD3E6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${wins}
    <rect x="${rooms[0].x - 14}" y="${rooms[0].y - 12}" width="${5 * 142 + 6}" height="${rooms[0].h + 24}" rx="16" fill="#0B1233" stroke="${INK}" stroke-width="5"/>
    ${bulk}
    <text x="${rooms[0].x - 6}" y="${top + hullH * 0.298}" font-family="Orbitron, sans-serif" font-weight="700" font-size="17" letter-spacing="10" fill="${INK}" opacity=".65">HORIZON</text></svg>`;
  return { svg, rooms };
}

/** The inside of one compartment, upright, sized to its button. */
function roomArt(c, on, w, hh) {
  const kind = PLANET[c]; const fr = planetFrame(kind); const pd = Math.min(w, hh) * 0.4; const ring = fr > 1 ? 0.66 : 1; const cx = w / 2; const cy = hh * 0.36; const pr = pd * 0.62;
  return `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" aria-hidden="true" style="position:absolute;inset:0;border-radius:6px"><defs><linearGradient id="a${c}" x1="0" y1="0" x2="0" y2="1">${on ? '<stop offset="0" stop-color="#FFF1CC"/><stop offset="1" stop-color="#F4C06A"/>' : '<stop offset="0" stop-color="#1F3678"/><stop offset="1" stop-color="#0C1642"/>'}</linearGradient>
    <radialGradient id="g${c}"><stop offset="0" stop-color="#FFE9BC" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9BC" stop-opacity="0"/></radialGradient><clipPath id="c${c}"><circle cx="${cx}" cy="${cy}" r="${pr}"/></clipPath></defs>
    <rect width="${w}" height="${hh}" fill="url(#a${c})"/><rect y="${hh * 0.74}" width="${w}" height="${hh * 0.26}" fill="${on ? '#C9A766' : '#14204F'}" opacity=".85"/><path d="M0 ${hh * 0.74} H${w}" stroke="${on ? '#FF6A1F' : '#2B3E82'}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${pr + 5}" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${pr}" fill="#050A28"/>
    <image href="${planetUrl(kind, Math.round(pd), { sun: [-0.6, 0.5, 0.6], tilt: 12, roll: -8 })}" x="${cx - pd * fr * ring / 2}" y="${cy - pd * fr * ring / 2}" width="${pd * fr * ring}" height="${pd * fr * ring}" clip-path="url(#c${c})"/>
    ${on ? '' : `<circle cx="${cx}" cy="${cy}" r="${pr}" fill="#06103A" opacity=".42"/>`}
    <circle cx="${w - 22}" cy="22" r="${on ? 30 : 0}" fill="url(#g${c})"/><circle cx="${w - 22}" cy="22" r="${on ? 8 : 5.5}" fill="${on ? '#FFF6DD' : '#8A7448'}" stroke="${INK}" stroke-width="2.4"/>
    <rect x="1.5" y="1.5" width="${w - 3}" height="${hh - 3}" fill="none" stroke="${INK}" stroke-width="3"/></svg>`;
}

export function hallScreen(env) {
  const el = h('div', { class: 'screen hall' });
  const reached = (cid) => chapterRow(cid).puzzles.some((p) => env.S.solved[p]) || env.S.chapter > CHAPTER_IDS.indexOf(cid);
  const finished = (c) => env.jobsDone(c) && Boolean(env.S.rounds[c]?.signed);
  const next = CHAPTER_IDS.find((c) => !finished(c));
  const open0 = (c) => reached(c) || c === next;
  const build = () => {
    const { w, h: hh, inset } = env.size(); el.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const bg = h('div', { class: 'layer' }); el.append(bg); spaceBackdrop(bg, { seed: 31, w, h: hh, sky: ['#05081C', '#13214F'], dpr: env.dpr, drift: !env.reduced, neb: [{ x: w * 0.2, y: hh * 0.25, size: Math.max(w, hh) * 0.8, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.7 }] });
    const sky = h('div', { class: 'layer' }); el.append(sky);
    const spr = (k, d, x, y, o = {}) => sky.append(h('img', { src: planetUrl(k, d, o), alt: '', style: { position: 'absolute', left: px(x - d * (k === 'saturn' ? 1.2 : 0.5)), top: px(y - d * (k === 'saturn' ? 1.2 : 0.5)), width: px(d * (k === 'saturn' ? 2.4 : 1)), height: px(d * (k === 'saturn' ? 2.4 : 1)) } }));
    spr('earth', land ? 84 : 70, land ? 110 : 80, land ? hh - 120 : 190, { sun: [0.8, 0.4, 0.5], tilt: 20 }); spr('mars', 40, land ? w - 140 : w - 80, land ? 150 : 200, { sun: [-0.6, 0.4, 0.6] }); spr('jupiter', land ? 90 : 70, land ? w - 100 : w - 70, land ? hh - 130 : hh - 250, { sun: [-0.6, 0.4, 0.6] }); spr('saturn', 34, land ? w * 0.84 : w * 0.76, land ? 80 : 90, { sun: [-0.6, 0.5, 0.5], tilt: 18, roll: -10 });
    sky.append(h('div', { class: 'sunburst', style: { left: px(land ? 70 : 60), top: px(land ? 80 : 120) } }));
    const litList = CHAPTER_IDS.map((c) => open0(c) && reached(c));
    const LW = 1000; const LH = land ? 300 : 460; const cut = cutaway(LW, LH, litList, next);
    let k; let ox; let oy; let map;
    if (compact) { k = Math.min((w - 104 - 22 - inset.left - inset.right) / 700, 1.1); ox = 104 + inset.left - 168 * k; oy = (hh - 84) / 2 + 6 - (LH * k) / 2 + 12; map = (r) => [ox + r.x * k, oy + r.y * k, r.w * k, r.h * k]; }
    else if (land) { k = Math.min((w - 20 - inset.left - inset.right) / LW, 1.1); ox = (w - LW * k) / 2; oy = hh * 0.47 - (LH * k) / 2; map = (r) => [ox + r.x * k, oy + r.y * k, r.w * k, r.h * k]; }
    else { k = Math.min((hh - 270 - inset.bottom) / LW, (w - 20) / LH, 0.8); const cx = w / 2; const cy = 118 + (LW * k) / 2 + 14; ox = cx - (LW * k) / 2; oy = cy - (LH * k) / 2; map = (r) => { const px1 = cx + (r.y - LH / 2) * k; const px2 = cx + (r.y + r.h - LH / 2) * k; const py1 = cy - (r.x + r.w - LW / 2) * k; const py2 = cy - (r.x - LW / 2) * k; return [px1, py1, px2 - px1, py2 - py1]; }; }
    el.append(h('div', { class: 'abs', style: { left: px(ox), top: px(oy), width: px(LW * k), height: px(LH * k), transform: land ? '' : 'rotate(-90deg)', transformOrigin: '50% 50%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.5))', pointerEvents: 'none' }, html: cut.svg.replace('<svg ', '<svg style="width:100%;height:100%" ') }));
    if (!land) { const wr = LW * k; const hr = LH * k; const cx = w / 2; const cy = 118 + wr / 2 + 14; Object.assign(el.lastChild.style, { left: px(cx - wr / 2), top: px(cy - hr / 2), width: px(wr), height: px(hr) }); }
    for (const r of cut.rooms) {
      const c = r.c; const [x, y, rw, rh] = map(r); const lit = reached(c); const open = lit || c === next;
      const b = h('button', { type: 'button', class: `hroom${lit ? ' lit' : ' dust'}${c === next ? ' next' : ''}`, 'data-rect': `room:${c}`, 'aria-label': `${CHAPTER_NAMES[c]}, ${ROOM[c]}${open ? '' : ', not lit yet'}`, style: { left: px(x), top: px(y), width: px(rw), height: px(rh) } }, h('span', { class: 'rname' }, ROOM[c]));
      b.insertAdjacentHTML('afterbegin', roomArt(c, lit, Math.round(rw), Math.round(rh)));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); env.sounds.play('key'); if (!open) { const bob = el.querySelector('.pipbob'); if (bob) { bob.classList.remove('hop'); void bob.offsetWidth; bob.classList.add('hop'); } env.say(HALL[1]); return; } if (env.roundDue(c)) env.go('round', { chapter: c }); else env.enterChapter(c); }); el.append(b);
      if (c === next) el.append(h('div', { class: 'pipbob', style: land ? { left: px(x + rw / 2 - 32), top: px(y - 78), width: '64px', height: '64px' } : { left: px(x - 76), top: px(y + rh / 2 - 32), width: '64px', height: '64px' }, html: pip('point') }));
    }
    const WK = compact ? 232 : 290; const WH = compact ? CKH : 84; const ws = wideKey({ name: 'workshop', label: 'SKY WORKSHOP', icon: 'workshop', w: WK, h: WH, onPress: () => env.go('workshop') }); place(ws, compact ? [104 + inset.left, hh - 12 - inset.bottom - WH, WK, WH] : [(w - 290) / 2, hh - 10 - inset.bottom - 84 - 10, 290, 84]);
    const done = Boolean(env.S.rounds.rings?.signed); const by = hh - 10 - inset.bottom - 84 - 10; el.append(ws);
    if (done && compact) { const rk = wideKey({ name: 'report', label: 'RING REPORT', icon: 'sign', w: WK, h: WH, onPress: () => env.go('ending', { step: 1 }) }); place(rk, [104 + inset.left + WK + 12, hh - 12 - inset.bottom - WH, WK, WH]); el.append(rk); } else
    if (done) {
      const rk = wideKey({ name: 'report', label: 'RING REPORT', icon: 'sign', w: 290, h: 84, onPress: () => env.go('ending', { step: 1 }) });
      const kk = Math.min(290, (w - 40 - 16) / 2); if (w >= 2 * 270 + 56) { place(ws, [(w - kk * 2 - 16) / 2, by, kk, 84]); place(rk, [(w - kk * 2 - 16) / 2 + kk + 16, by, kk, 84]); } else place(rk, [(w - 290) / 2, by - 100, 290, 84]);
      el.append(rk);
    }
    el.append(bezel(), ...hud(env, { hear: false })); env.plate = HALL[0].text;
  };
  build(); env.say(next ? HALL[1] : HALL[0]);
  return { el, resize: build };
}
