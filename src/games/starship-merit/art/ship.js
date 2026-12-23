// Horizon, the survey ship: a glossy mid-century rocket liner in cream enamel with an orange belly stripe.
const INK = '#0A1030';
let n = 0;
/** Side view, nose right, viewBox 0 0 640 190. opts: { windows: 'lit' | 'dim', glow: bool, name } */
export function horizon({ windows = 'lit', glow = true, uid = `h${n++}` } = {}) {
  const win = windows === 'lit' ? '#FFC93C' : '#3A4A7A';
  const ws = Array.from({ length: 11 }, (_, i) => { const x = 138 + i * 33; return `<rect x="${x}" y="70" width="19" height="26" rx="9" fill="${win}" stroke="${INK}" stroke-width="3"/>${windows === 'lit' ? `<rect x="${x + 4}" y="74" width="5" height="9" rx="2.5" fill="#FFF3C4"/>` : ''}`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 190" class="ship" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="${uid}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBEC"/><stop offset=".45" stop-color="#F4E9CE"/><stop offset="1" stop-color="#C9B98C"/></linearGradient>
    <linearGradient id="${uid}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA35C"/><stop offset=".5" stop-color="#FF6A1F"/><stop offset="1" stop-color="#C9460A"/></linearGradient>
    <linearGradient id="${uid}t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2FD3E6" stop-opacity="0"/><stop offset="1" stop-color="#8CF3FF" stop-opacity=".9"/></linearGradient><radialGradient id="${uid}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8CF3FF" stop-opacity=".95"/><stop offset=".4" stop-color="#2FD3E6" stop-opacity=".5"/><stop offset="1" stop-color="#2FD3E6" stop-opacity="0"/></radialGradient>
    <linearGradient id="${uid}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CF3FF"/><stop offset="1" stop-color="#0E8FA3"/></linearGradient>
    <clipPath id="${uid}h"><path d="M44 52 C190 22 430 26 560 64 Q624 84 626 96 Q624 108 560 128 C430 166 190 170 44 140 Q18 118 18 96 Q18 74 44 52Z"/></clipPath></defs>
    ${glow ? `<ellipse cx="6" cy="96" rx="92" ry="48" fill="url(#${uid}g)"/><path d="M-190 96 L18 82 L18 110Z" fill="url(#${uid}t)" opacity=".75"/>` : ''}
    <path d="M70 58 L16 4 L128 44Z" fill="url(#${uid}o)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M70 134 L16 188 L128 148Z" fill="url(#${uid}o)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M24 78 H8 L2 96 L8 114 H24Z" fill="#26325F" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M8 82 H20 M8 110 H20" stroke="#6A7AB0" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M44 52 C190 22 430 26 560 64 Q624 84 626 96 Q624 108 560 128 C430 166 190 170 44 140 Q18 118 18 96 Q18 74 44 52Z" fill="url(#${uid}a)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <g clip-path="url(#${uid}h)"><path d="M10 112 C190 148 430 144 580 106 L640 112 L640 150 L10 150Z" fill="url(#${uid}o)" stroke="${INK}" stroke-width="3"/><path d="M10 124 C190 160 430 156 600 112" fill="none" stroke="#FFD9B0" stroke-width="3" opacity=".7"/>
      <path d="M520 20 L600 20 L640 100 L560 100Z" fill="#FF6A1F" opacity=".0"/><path d="M96 40 V160 M118 36 V162" stroke="${INK}" stroke-width="2.4" opacity=".35"/><path d="M470 30 C500 54 504 138 470 168" fill="none" stroke="${INK}" stroke-width="2.4" opacity=".35"/>
      <path d="M40 60 C190 32 430 34 556 68" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="5" stroke-linecap="round"/></g>
    ${ws}
    <path d="M512 62 Q578 74 596 92 Q578 108 512 114Z" fill="url(#${uid}c)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M526 70 Q560 78 576 90" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>
    <path d="M300 36 V16 M296 16 H312" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="312" cy="16" r="4.5" fill="#FF6A1F" stroke="${INK}" stroke-width="2.6"/>
    <text x="205" y="120" font-family="Orbitron, sans-serif" font-weight="700" font-size="14" letter-spacing="5" fill="${INK}" opacity=".7">HORIZON</text></svg>`;
}
