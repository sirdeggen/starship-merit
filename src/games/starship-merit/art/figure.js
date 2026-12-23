// The people of Horizon and Pip: glossy enamel figures drawn in code. Child faces, fully covering clothes.
import { CAST, SKIN } from '../../../cast.js';

const INK = '#0A1030';
let uid = 0;
const mixHex = (a, b, t) => {
  const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)]; return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const light = (c, t = 0.45) => mixHex(c, '#FFFFFF', t);
const deep = (c, t = 0.28) => mixHex(c, '#0A1030', t);

/** Per person: what changes on the shared body. */
const LOOK = {
  audrey: { hair: CAST.audrey.hair, kind: 'ponytail', top: '#F4E9CE', collar: '#FF6A1F', sleeve: '#F4E9CE', cuff: '#FF6A1F', scale: 1, adult: false },
  mia: { hair: CAST.mia.hair, kind: 'long', top: '#F4E9CE', collar: '#2FD3E6', sleeve: '#F4E9CE', cuff: '#2FD3E6', scale: 1.1, adult: false },
  luke: { hair: CAST.luke.hair, kind: 'swept', top: '#F4E9CE', collar: '#FF6A1F', sleeve: '#FF6A1F', cuff: '#C9460A', scale: 1.1, adult: false },
  mommy: { hair: CAST.mommy.hair, kind: 'mommy', top: '#F4E9CE', collar: '#2FD3E6', sleeve: '#1B2A66', cuff: '#F4E9CE', scale: 1, adult: true, jacket: '#1B2A66' },
  daddy: { hair: CAST.daddy.hair, kind: 'daddy', top: '#F4E9CE', collar: '#FF6A1F', sleeve: '#F4E9CE', cuff: '#FF6A1F', scale: 1, adult: true, vest: '#FF6A1F' },
};
export const FIG_RATIO = { child: 200 / 360, adult: 200 / 440 };
export const isAdult = (who) => Boolean(LOOK[who]?.adult);

const arm = (pts, sleeve, cuff, hand = true, ph = 0) => {
  const d = `M${pts.map((p) => p.join(' ')).join(' L')}`; const [hx, hy] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2]; const a = Math.atan2(hy - py, hx - px);
  const cx = hx - Math.cos(a) * 3; const cy = hy - Math.sin(a) * 3;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${sleeve}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(-5 -4)"/>
    <circle cx="${cx}" cy="${cy}" r="14" fill="${cuff}" stroke="${INK}" stroke-width="3"/>
    ${hand ? `<circle cx="${hx + Math.cos(a) * 11}" cy="${hy + Math.sin(a) * 11}" r="12.5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><circle cx="${hx + Math.cos(a + 1.2) * 15}" cy="${hy + Math.sin(a + 1.2) * 15}" r="5.2" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>` : ''}`;
};

/** Poses: where the arms go. Returns [leftArmPts, rightArmPts] (left is the viewer's left). */
function poseArms(state, adult) {
  const y0 = adult ? 164 : 162;
  const L0 = [60, y0]; const R0 = [140, y0];
  switch (state) {
    case 'glad': return [[L0, [34, y0 - 30], [24, y0 - 78]], [R0, [166, y0 - 30], [176, y0 - 78]]];
    case 'thinking': return [[L0, [50, y0 + 52], [54, y0 + 92]], [R0, [158, y0 + 34], [124, y0 - 36]]];
    case 'point': return [[L0, [50, y0 + 52], [54, y0 + 92]], [R0, [158, y0 - 6], [184, y0 - 44]]];
    case 'carry': return [[L0, [52, y0 + 40], [86, y0 + 70]], [R0, [148, y0 + 40], [114, y0 + 70]]];
    case 'wave': return [[L0, [50, y0 + 52], [54, y0 + 92]], [R0, [164, y0 - 6], [172, y0 - 58]]];
    default: return [[L0, [50, y0 + 52], [54, y0 + 92]], [R0, [150, y0 + 52], [146, y0 + 92]]];
  }
}

function hairBack(look, suit) {
  const c = look.hair; const hl = light(c, 0.35); const sh = deep(c, 0.3);
  if (look.kind === 'ponytail') {
    return suit
      ? `<path d="M130 66 Q152 70 150 100 Q148 126 134 134 Q140 108 128 90 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M140 80 Q146 100 140 120" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round"/>`
      : `<path class="tail" d="M136 64 Q176 58 180 100 Q182 140 160 156 Q170 120 152 96 Q146 80 136 76 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M158 74 Q172 96 164 128" fill="none" stroke="${hl}" stroke-width="3.2" stroke-linecap="round"/><path d="M168 100 Q176 118 166 146" fill="none" stroke="${sh}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
  }
  if (look.kind === 'long') return `<path d="M54 92 Q50 60 100 46 Q150 60 146 92 L156 176 Q150 192 134 190 L128 132 L72 132 L66 190 Q50 192 44 176 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M60 104 Q58 140 62 170" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  if (look.kind === 'mommy') return `<path d="M52 92 Q50 56 100 44 Q150 56 148 92 L158 186 Q148 204 130 200 L126 134 L74 134 L70 200 Q52 204 42 186 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M58 108 Q54 150 58 184" fill="none" stroke="${hl}" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>`;
  return '';
}
function hairFront(look) {
  const c = look.hair; const hl = light(c, 0.4);
  const cap = `<path d="M55 94 Q52 44 100 42 Q148 44 145 94 Q134 66 100 66 Q66 66 55 94 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  if (look.kind === 'ponytail') return `${cap}<path d="M68 66 Q96 62 128 72 Q112 78 100 76 Q84 78 68 66Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M70 56 Q100 46 128 58" fill="none" stroke="${hl}" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="141" cy="70" rx="8" ry="10" fill="#FF6A1F" stroke="${INK}" stroke-width="3" transform="rotate(20 141 70)"/>`;
  if (look.kind === 'swept') return `<path d="M54 96 Q46 40 104 38 Q154 40 146 94 Q144 66 120 62 Q90 58 70 74 Q60 82 54 96Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M64 62 Q100 38 138 58" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  if (look.kind === 'daddy') return `<path d="M56 90 Q52 44 100 44 Q148 44 144 90 Q142 70 122 64 Q100 70 78 62 Q60 70 56 90Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M70 54 Q100 42 130 54" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round"/>`;
  return `${cap}<path d="M72 60 Q100 50 128 60" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round"/><path d="M100 46 Q88 62 70 78" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/>`;
}

function face(state, look) {
  const shift = state === 'thinking' ? [-2, -2] : [0, 0];
  const mouth = state === 'glad' ? 'M86 116 Q100 134 114 116 Q100 122 86 116Z' : state === 'thinking' ? 'M92 120 Q100 124 108 119' : 'M88 118 Q100 128 112 118';
  const brow = state === 'glad' ? 8 : state === 'thinking' ? 3 : 0;
  return `<g class="cheeks"><circle cx="72" cy="112" r="8" fill="#FF8A7A" opacity=".3"/><circle cx="128" cy="112" r="8" fill="#FF8A7A" opacity=".3"/></g>
    <g class="eyes" transform="translate(${shift[0]} ${shift[1]})"><ellipse cx="84" cy="98" rx="5.5" ry="7" fill="${INK}"/><ellipse cx="116" cy="98" rx="5.5" ry="7" fill="${INK}"/><circle cx="86" cy="95" r="2.1" fill="#fff"/><circle cx="118" cy="95" r="2.1" fill="#fff"/></g>
    <path d="M76 ${86 - brow / 2} Q84 ${81 - brow} 92 ${85 - brow / 2}" fill="none" stroke="${deep(look.hair, 0.15)}" stroke-width="3" stroke-linecap="round"/><path d="M108 ${85 - brow / 2} Q116 ${81 - brow} 124 ${86 - brow / 2}" fill="none" stroke="${deep(look.hair, 0.15)}" stroke-width="3" stroke-linecap="round"/>
    <path d="M97 106 Q100 111 104 107" fill="none" stroke="#C99A82" stroke-width="2.4" stroke-linecap="round"/>
    <path d="${mouth}" fill="${state === 'glad' ? '#8B3A3A' : 'none'}" stroke="#8B3A3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/**
 * One person as an SVG string. who: audrey, mia, luke, mommy, daddy. state: idle, glad, thinking, point, carry, wave.
 * opts: { suit, bust } suit adds the backpack and the clear bubble helmet; bust crops to head and shoulders.
 */
export function figure(who, state = 'idle', opts = {}) {
  const look = LOOK[who] || LOOK.audrey; const id = `f${uid++}`; const adult = look.adult; const H = adult ? 440 : 360;
  const suit = Boolean(opts.suit); const arms = poseArms(state, adult);
  const legTop = adult ? 286 : 262; const legBot = adult ? 402 : 322; const bootY = adult ? 400 : 320;
  const tw = adult ? 50 : 58;
  const bot = adult ? 304 : 274; const hip = adult ? 14 : 12;
  const torsoL = `M${tw + 4} 162 Q${tw + 4} 148 80 146 L120 146 Q${196 - tw} 148 ${196 - tw} 162 L${196 - tw - 2} ${bot - 30} Q${196 - tw - hip} ${bot} ${tw + hip + 4} ${bot} Q${tw + 6} ${bot - 4} ${tw + 6} ${bot - 30}Z`;
  const headT = adult ? 'translate(100 136) scale(.84) translate(-100 -136)' : '';
  const clothes = look.vest ? `<path d="M${tw + 6} 160 L84 150 L100 214 L116 150 L${194 - tw} 160 L${194 - tw - 2} 270 Q100 296 ${tw + 6} 270Z" fill="${look.vest}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : look.jacket ? `<path d="M${tw + 2} 160 Q${tw + 4} 148 80 146 L92 148 L100 280 Q80 306 ${tw + 8} 298Z M${198 - tw} 160 Q${196 - tw} 148 120 146 L108 148 L100 280 Q120 306 ${192 - tw} 298Z" fill="${look.jacket}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : '';
  const legs = `<g>
    <rect x="${adult ? 62 : 66}" y="${legTop}" width="${adult ? 32 : 28}" height="${legBot - legTop}" rx="12" fill="url(#${id}t)" stroke="${INK}" stroke-width="3"/>
    <rect x="${adult ? 106 : 106}" y="${legTop}" width="${adult ? 32 : 28}" height="${legBot - legTop}" rx="12" fill="url(#${id}t)" stroke="${INK}" stroke-width="3"/>
    <rect x="${adult ? 54 : 60}" y="${bootY}" width="${adult ? 46 : 40}" height="30" rx="12" fill="#E9E2CF" stroke="${INK}" stroke-width="3"/><rect x="${adult ? 100 : 100}" y="${bootY}" width="${adult ? 46 : 40}" height="30" rx="12" fill="#E9E2CF" stroke="${INK}" stroke-width="3"/>
    <path d="M${adult ? 56 : 62} ${bootY + 22} H${adult ? 98 : 98} M${adult ? 102 : 102} ${bootY + 22} H${adult ? 144 : 140}" stroke="#FF6A1F" stroke-width="5" stroke-linecap="round"/></g>`;
  const pack = suit ? `<rect x="64" y="146" width="72" height="100" rx="16" fill="#E4D3A8" stroke="${INK}" stroke-width="3"/><rect x="72" y="160" width="20" height="40" rx="6" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/><rect x="108" y="160" width="20" height="40" rx="6" fill="#2FD3E6" stroke="${INK}" stroke-width="2.4"/>` : '';
  const belt = `<rect x="${tw}" y="${adult ? 252 : 226}" width="${200 - 2 * tw}" height="12" rx="4" fill="#1B2A66" stroke="${INK}" stroke-width="2.4"/><rect x="92" y="${adult ? 249 : 223}" width="16" height="18" rx="4" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/>`;
  const panel = `<rect x="80" y="${adult ? 172 : 174}" width="40" height="30" rx="8" fill="#2FD3E6" stroke="${INK}" stroke-width="2.6"/><circle cx="90" cy="${adult ? 187 : 189}" r="3.4" fill="#FF6A1F"/><circle cx="100" cy="${adult ? 187 : 189}" r="3.4" fill="#F4E9CE"/><circle cx="110" cy="${adult ? 187 : 189}" r="3.4" fill="#5BE08A"/><path d="M84 ${adult ? 178 : 180} H116" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>`;
  const wrists = suit ? (pts) => '' : () => '';
  const helmet = suit ? `<circle cx="100" cy="92" r="60" fill="rgba(180,230,255,.14)" stroke="rgba(255,255,255,.55)" stroke-width="3"/><path d="M52 62 Q62 40 90 34" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="140" rx="34" ry="9" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>` : '';
  const defs = `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(look.top, 0.5)}"/><stop offset=".5" stop-color="${look.top}"/><stop offset="1" stop-color="${deep(look.top, 0.2)}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6DD"/><stop offset=".55" stop-color="${SKIN}"/><stop offset="1" stop-color="${deep(SKIN, 0.16)}"/></linearGradient></defs>`;
  const collar = look.kind === 'long' ? `<path d="M78 148 Q100 168 122 148 L116 140 Q100 150 84 140Z" fill="${look.collar}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : `<ellipse cx="100" cy="150" rx="26" ry="9" fill="${look.collar}" stroke="${INK}" stroke-width="3"/>`;
  const body = `${hairBack(look, suit)}${pack}${legs}
    <path d="${torsoL}" fill="url(#${id}t)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${clothes}
    <path d="M${tw + 12} 164 Q${tw + 14} 152 84 150" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/>
    ${look.jacket || look.vest ? '' : panel}${belt}
    <rect x="90" y="124" width="20" height="26" rx="8" fill="url(#${id}s)" stroke="${INK}" stroke-width="3"/>${collar}
    ${arm(arms[0], look.sleeve, look.cuff)}${arm(arms[1], look.sleeve, look.cuff)}
    <g transform="${headT}"><circle cx="56" cy="98" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><circle cx="144" cy="98" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
    <circle cx="100" cy="92" r="44" fill="url(#${id}s)" stroke="${INK}" stroke-width="3"/>${face(state, look)}${hairFront(look)}${helmet}</g>${wrists()}`;
  const tilt = state === 'thinking' ? ' transform="rotate(-6 100 140)"' : '';
  const vb = opts.bust ? '24 20 152 136' : `0 0 200 ${H}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="fig ${state}" data-who="${who}" role="img" aria-label="${CAST[who]?.name || who}">${defs}<g class="body"${tilt}>${body}</g></svg>`;
}

/** Pip: a cream sphere with an orange belt and one cyan lens eye. state: idle, glad, thinking, point, sleepy, wiggle. */
export function pip(state = 'idle') {
  const id = `p${uid++}`;
  const lens = state === 'glad' ? `<path d="M46 60 Q60 48 74 60" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` : state === 'sleepy' ? `<path d="M44 58 Q60 66 76 58" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="58" r="17" fill="#0E8FA3" opacity=".4"/>` : `<circle cx="60" cy="58" r="17" fill="url(#${id}l)" stroke="${INK}" stroke-width="3"/><circle cx="${state === 'thinking' ? 55 : 60}" cy="${state === 'thinking' ? 52 : 58}" r="8" fill="${INK}"/><circle cx="${state === 'thinking' ? 58 : 63}" cy="${state === 'thinking' ? 49 : 55}" r="2.8" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="pip ${state}" role="img" aria-label="Pip"><defs><radialGradient id="${id}l" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#8CF3FF"/><stop offset=".6" stop-color="#2FD3E6"/><stop offset="1" stop-color="#0E8FA3"/></radialGradient>
    <radialGradient id="${id}b" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFFBEF"/><stop offset=".55" stop-color="#F4E9CE"/><stop offset="1" stop-color="#C9B98C"/></radialGradient></defs>
    <ellipse cx="60" cy="113" rx="20" ry="5.5" fill="#2FD3E6" opacity=".55"/><ellipse cx="60" cy="113" rx="11" ry="3" fill="#8CF3FF" opacity=".8"/>
    <path d="M60 20 V32" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle class="bulb" cx="60" cy="16" r="6" fill="${state === 'sleepy' ? '#C9460A' : '#FF6A1F'}" stroke="${INK}" stroke-width="3"/>
    <circle cx="60" cy="64" r="44" fill="url(#${id}b)" stroke="${INK}" stroke-width="3"/>
    <path d="M17 70 Q60 92 103 70 L102 82 Q60 104 18 82Z" fill="#FF6A1F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M26 44 Q36 30 52 27" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="4" stroke-linecap="round"/>
    ${state === 'glad' ? '' : '<circle cx="60" cy="58" r="21" fill="#0A1030" opacity=".12"/>'}${lens}
    <circle cx="14" cy="68" r="7" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/><circle cx="106" cy="68" r="7" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/></svg>`;
}

/** A porthole bust: head and shoulders in a cream bezel ring with a small name plate under it. */
export function bust(who, state = 'idle') {
  return `<div class="bust"><span class="ring">${figure(who, state, { bust: true })}</span><span class="nameplate">${CAST[who]?.name || ''}</span></div>`;
}
