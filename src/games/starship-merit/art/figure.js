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

/** Silhouettes: half-widths at the shoulder, waist and hip. Daddy is broader, Mia and Audrey slighter. */
const BODY = {
  audrey: { sw: 44, ww: 35, hw: 37, k: 1 }, mia: { sw: 42, ww: 33, hw: 36, k: 0.97 }, luke: { sw: 47, ww: 39, hw: 40, k: 1.05 },
  mommy: { sw: 46, ww: 35, hw: 42, k: 1 }, daddy: { sw: 58, ww: 49, hw: 44, k: 1.02 },
};

/** One arm: a tapering sleeve, a cuff ring and a mitten with a thumb. `side` is -1 for the viewer's left. */
const arm = (pts, sleeve, cuff, side = -1) => {
  const d = `M${pts.map((p) => p.join(' ')).join(' L')}`; const [hx, hy] = pts[pts.length - 1];
  const [qx, qy] = pts[pts.length - 2]; const a = Math.atan2(hy - qy, hx - qx); const deg = (a * 180) / Math.PI;
  const cx = hx - Math.cos(a) * 4; const cy = hy - Math.sin(a) * 4;
  const mx = hx + Math.cos(a) * 12; const my = hy + Math.sin(a) * 12;
  const tx = hx + Math.cos(a) * 6 - Math.sin(a) * side * -13; const ty = hy + Math.sin(a) * 6 + Math.cos(a) * side * -13;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${sleeve}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(-5 -4)"/>
    <path d="${d}" fill="none" stroke="rgba(255,150,70,.28)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(9 5)"/>
    <ellipse cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" rx="9" ry="6.5" transform="rotate(${(deg + side * -40).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="9" ry="15.5" transform="rotate(${(deg + 90).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${cuff}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="14.5" ry="12.5" transform="rotate(${deg.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})" fill="#F8F0DA" stroke="${INK}" stroke-width="3"/>
    <path d="M${(mx - 5).toFixed(1)} ${(my - 6).toFixed(1)} q5 -3 9 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
};

/** The mission patch on an adult's chest: orange disc, cream ring and a star, so the captain's coat reads as a uniform. */
const patch = (sw) => `<g transform="translate(${100 - sw * 0.5} 182)"><circle r="11" fill="#FF6A1F" stroke="${INK}" stroke-width="2.6"/><circle r="7.4" fill="none" stroke="#F4E9CE" stroke-width="2"/><path d="M0 -5 L1.5 -1.5 L5 -1.2 L2.3 1 L3.1 4.6 L0 2.6 L-3.1 4.6 L-2.3 1 L-5 -1.2 L-1.5 -1.5Z" fill="#FFF6DD"/></g>`;

/** Poses: where the arms go, as offsets from the shoulders. Returns [left, right] point lists (left is the viewer's left). */
function poseArms(state, y0, sw) {
  const L0 = [100 - sw + 9, y0]; const R0 = [100 + sw - 9, y0];
  const at = (o, p) => [o[0] + p[0], o[1] + p[1]];
  const P = (o, list) => [o, ...list.map((p) => at(o, p))];
  switch (state) {
    case 'glad': return [P(L0, [[-26, -30], [-36, -78]]), P(R0, [[26, -30], [36, -78]])];
    case 'thinking': return [P(L0, [[-10, 50], [-8, 92]]), P(R0, [[20, 36], [-14, -30]])];
    case 'point': return [P(L0, [[-10, 50], [-8, 92]]), P(R0, [[22, -4], [50, -40]])];
    case 'carry': return [P(L0, [[-8, 40], [26, 70]]), P(R0, [[8, 40], [-26, 70]])];
    case 'hips': return [P(L0, [[-30, 22], [-4, 58]]), P(R0, [[30, 22], [4, 58]])];
    case 'wave': return [P(L0, [[-10, 50], [-8, 92]]), P(R0, [[26, -6], [34, -58]])];
    case 'walk': return [P(L0, [[-4, 44], [-22, 84]]), P(R0, [[6, 44], [24, 80]])];
    case 'lean': return [P(L0, [[-14, 44], [-10, 86]]), P(R0, [[18, 32], [36, 50]])];
    default: return [P(L0, [[-10, 50], [-8, 92]]), P(R0, [[10, 50], [8, 92]])];
  }
}

/** A tapering leg with a knee line, then a boot with a sole. (tx,ty) is the hip, (bx,by) the ankle. */
function leg(id, tx, ty, bx, by, w0, w1, dir = 1) {
  const l0 = tx - w0 / 2; const r0 = tx + w0 / 2; const l1 = bx - w1 / 2; const r1 = bx + w1 / 2; const my = (ty + by) / 2;
  const kx = (tx + bx) / 2 + dir * 2;
  const bootW = 46; const bx0 = bx - w1 / 2 - 7 + (dir > 0 ? 0 : 0);
  return `<path d="M${l0} ${ty} Q${kx - w0 / 2 - 1} ${my} ${l1} ${by} L${r1} ${by} Q${kx + w0 / 2 + 1} ${my} ${r0} ${ty}Z" fill="url(#${id}t)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${l0 + 4} ${my - 4} Q${kx} ${my + 6} ${r0 - 4} ${my - 4}" fill="none" stroke="rgba(10,16,48,.28)" stroke-width="3" stroke-linecap="round"/>
    <path d="M${bx0} ${by - 4} H${bx0 + bootW} V${by + 18} Q${bx0 + bootW + 4} ${by + 30} ${bx0 + bootW - 8} ${by + 30} H${bx0 + 6} Q${bx0 - 2} ${by + 30} ${bx0} ${by + 18}Z" fill="#E9E2CF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="${bx0 - 1}" y="${by + 25}" width="${bootW + 3}" height="8" rx="3.5" fill="#1B2A66" stroke="${INK}" stroke-width="2.6"/>
    <path d="M${bx0 + 3} ${by + 7} H${bx0 + bootW - 3}" stroke="#FF6A1F" stroke-width="5" stroke-linecap="round"/>
    <path d="M${bx0 + 5} ${by + 14} Q${bx0 + 12} ${by + 11} ${bx0 + 20} ${by + 14}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>`;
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
  const B = BODY[who] || BODY.audrey; const { sw, ww, hw } = B;
  const suit = Boolean(opts.suit); const y0 = adult ? 164 : 162; const arms = poseArms(state, y0, sw);
  const hipY = adult ? 290 : 252; const ankleY = adult ? 388 : 302; const bot = adult ? 304 : 270; const waistY = adult ? 236 : 214;
  const walking = state === 'walk';
  const lx = walking ? [86, 68] : [82, 76]; const rx = walking ? [114, 132] : [118, 124]; const rUp = walking ? 12 : 0;
  const torso = `M${100 - sw} 164 Q${100 - sw} 148 82 146 L118 146 Q${100 + sw} 148 ${100 + sw} 164 L${100 + sw - 2} 196 Q${100 + ww} ${waistY - 14} ${100 + ww} ${waistY} Q${100 + hw + 2} ${bot - 22} ${100 + hw} ${bot} Q100 ${bot + 8} ${100 - hw} ${bot} Q${100 - hw - 2} ${bot - 22} ${100 - ww} ${waistY} Q${100 - ww} ${waistY - 14} ${100 - sw + 2} 196Z`;
  const headT = adult ? 'translate(100 136) scale(.84) translate(-100 -136)' : 'translate(100 136) scale(1.1) translate(-100 -136)';
  const vest = look.vest ? `<g clip-path="url(#${id}c)"><path d="M${100 - sw - 4} 176 L88 164 L97 ${bot + 6} L${100 - hw - 6} ${bot + 6}Z M${100 + sw + 4} 176 L112 164 L103 ${bot + 6} L${100 + hw + 6} ${bot + 6}Z" fill="${look.vest}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${100 - sw + 8}" y="${waistY - 6}" width="22" height="26" rx="5" fill="#E8540F" stroke="${INK}" stroke-width="2.4"/><rect x="${100 + sw - 30}" y="${waistY - 6}" width="22" height="26" rx="5" fill="#E8540F" stroke="${INK}" stroke-width="2.4"/><path d="M100 150 V${bot}" stroke="${INK}" stroke-width="2.6"/><path d="M${100 - sw + 6} 168 L88 160 M${100 + sw - 6} 168 L112 160" stroke="rgba(255,255,255,.6)" stroke-width="4" stroke-linecap="round"/></g>`
    : look.jacket ? `<g clip-path="url(#${id}c)"><path d="M${100 - sw - 4} 150 L88 146 L98 ${bot + 8} L${100 - hw - 6} ${bot + 8}Z M${100 + sw + 4} 150 L112 146 L102 ${bot + 8} L${100 + hw + 6} ${bot + 8}Z" fill="${look.jacket}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${100 - sw + 8} 170 L90 160" stroke="rgba(160,200,255,.5)" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="${waistY - 18}" r="3.4" fill="#F4E9CE"/><circle cx="108" cy="${waistY - 18}" r="3.4" fill="#F4E9CE"/></g>` : '';
  const legs = `${leg(id, lx[0], hipY, lx[1], ankleY, adult ? 34 : 30, adult ? 25 : 23, -1)}${leg(id, rx[0], hipY, rx[1], ankleY - rUp, adult ? 34 : 30, adult ? 25 : 23, 1)}`;
  const pack = suit ? `<rect x="64" y="146" width="72" height="100" rx="16" fill="#E4D3A8" stroke="${INK}" stroke-width="3"/><rect x="72" y="160" width="20" height="40" rx="6" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/><rect x="108" y="160" width="20" height="40" rx="6" fill="#2FD3E6" stroke="${INK}" stroke-width="2.4"/>` : '';
  const beltY = waistY + (adult ? 14 : 10);
  const belt = `<path d="M${100 - ww - 2} ${beltY} H${100 + ww + 2} V${beltY + 12} H${100 - ww - 2}Z" fill="#1B2A66" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><rect x="92" y="${beltY - 3}" width="16" height="18" rx="4" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/>`;
  const panel = `<rect x="80" y="${adult ? 172 : 174}" width="40" height="30" rx="8" fill="#2FD3E6" stroke="${INK}" stroke-width="2.6"/><circle cx="90" cy="${adult ? 187 : 189}" r="3.4" fill="#FF6A1F"/><circle cx="100" cy="${adult ? 187 : 189}" r="3.4" fill="#F4E9CE"/><circle cx="110" cy="${adult ? 187 : 189}" r="3.4" fill="#5BE08A"/><path d="M84 ${adult ? 178 : 180} H116" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>`;
  const helmet = suit ? `<circle cx="100" cy="92" r="60" fill="rgba(180,230,255,.14)" stroke="rgba(255,255,255,.55)" stroke-width="3"/><path d="M52 62 Q62 40 90 34" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="140" rx="34" ry="9" fill="#F4E9CE" stroke="${INK}" stroke-width="3"/>` : '';
  const defs = `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(look.top, 0.5)}"/><stop offset=".5" stop-color="${look.top}"/><stop offset="1" stop-color="${deep(look.top, 0.2)}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6DD"/><stop offset=".55" stop-color="${SKIN}"/><stop offset="1" stop-color="${deep(SKIN, 0.16)}"/></linearGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8CF3FF" stop-opacity=".75"/><stop offset=".16" stop-color="#8CF3FF" stop-opacity="0"/><stop offset=".82" stop-color="#FFA35C" stop-opacity="0"/><stop offset="1" stop-color="#FFA35C" stop-opacity=".7"/></linearGradient>
    <clipPath id="${id}c"><path d="${torso}"/></clipPath></defs>`;
  const collar = look.kind === 'long' ? `<path d="M78 148 Q100 168 122 148 L116 140 Q100 150 84 140Z" fill="${look.collar}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : `<ellipse cx="100" cy="150" rx="26" ry="9" fill="${look.collar}" stroke="${INK}" stroke-width="3"/>`;
  const body = `${hairBack(look, suit)}${pack}${legs}
    <path d="${torso}" fill="url(#${id}t)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${vest}
    <path d="${torso}" fill="url(#${id}r)"/>
    <path d="M${100 - sw + 8} 166 Q${100 - sw + 10} 154 84 151" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4" stroke-linecap="round"/>
    ${look.jacket || look.vest ? patch(sw) : panel}${belt}
    <rect x="90" y="124" width="20" height="26" rx="8" fill="url(#${id}s)" stroke="${INK}" stroke-width="3"/>${collar}
    ${arm(arms[0], look.sleeve, look.cuff, -1)}${arm(arms[1], look.sleeve, look.cuff, 1)}
    <g transform="${headT}"><circle cx="56" cy="98" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><circle cx="144" cy="98" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
    <circle cx="100" cy="92" r="44" fill="url(#${id}s)" stroke="${INK}" stroke-width="3"/>${face(state, look)}${hairFront(look)}
    <path d="M58 70 A44 44 0 0 0 58 116" fill="none" stroke="#8CF3FF" stroke-width="3" stroke-linecap="round" opacity=".65"/><path d="M142 76 A44 44 0 0 1 140 116" fill="none" stroke="#FFA35C" stroke-width="3" stroke-linecap="round" opacity=".6"/>${helmet}</g>`;
  const k = B.k; const lean = state === 'lean' ? ' rotate(5 100 ' + (H - 20) + ')' : state === 'thinking' ? ' rotate(-5 100 ' + (H - 20) + ')' : state === 'walk' ? ' rotate(3 100 ' + (H - 20) + ')' : '';
  const tilt = opts.bust ? '' : ` transform="translate(100 ${H - 4}) scale(${k})${lean} translate(-100 ${-(H - 4)})"`;
  const vb = opts.bust ? '22 22 156 158' : `0 0 200 ${H}`;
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
