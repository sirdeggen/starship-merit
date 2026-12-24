// S1: the title. A living poster: Saturn and its rings, Horizon crossing, Audrey on the deck with Pip, the name lettered on a gantry sign.
import { h, key, wideKey, bezel, place, px } from '../ui.js';
import { hud } from '../hud.js';
import { spaceBackdrop } from '../art/space.js';
import { drawPlanet, glAvailable, planetUrl } from '../art/planets.js';
import { figure, pip } from '../art/figure.js';
import { horizon } from '../art/ship.js';
import { hasProgress, continueCaption } from '../save.js';
import { CHAPTER_NAMES } from '../story.js';
import { isCompact, CKH } from '../layout.js';

const INK = '#0A1030';

/** The lettering: STARSHIP backlit in cyan, MERIT in cream enamel with an orange extrusion, on a gantry sign with a sunflower starburst behind. */
function lettering() {
  const burst = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const long = i % 2 === 0; const r0 = 70; const r1 = long ? 190 : 130; const w = 0.09; return `<path d="M${280 + Math.cos(a - w) * r0} ${158 + Math.sin(a - w) * r0 * 0.6} L${280 + Math.cos(a) * r1} ${158 + Math.sin(a) * r1 * 0.62} L${280 + Math.cos(a + w) * r0} ${158 + Math.sin(a + w) * r0 * 0.6}Z" fill="${long ? '#FFC93C' : '#FFA35C'}" opacity="${long ? 0.5 : 0.36}"/>`; }).join('');
  let ext = ''; for (let i = 9; i >= 1; i--) ext += `<text x="${14 + i}" y="${208 + i}" font-family="Orbitron, sans-serif" font-weight="900" font-size="124" textLength="436" lengthAdjust="spacing" fill="${i > 4 ? '#7A2A06' : '#C9460A'}" stroke="${INK}" stroke-width="${i === 9 ? 7 : 0}" stroke-linejoin="round">MERIT</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 240" width="560" height="240" class="lettering" role="img" aria-label="Starship Merit"><defs>
    <filter id="tg" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    <linearGradient id="cm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBEC"/><stop offset=".5" stop-color="#F4E9CE"/><stop offset="1" stop-color="#D9C9A3"/></linearGradient>
    <clipPath id="mc"><text x="14" y="208" font-family="Orbitron, sans-serif" font-weight="900" font-size="124" textLength="436" lengthAdjust="spacing">MERIT</text></clipPath></defs>
    ${burst}
    <path d="M6 10 H340 L352 24 H6Z" fill="#F4E9CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M26 10 L40 24 M66 10 L80 24 M106 10 L120 24 M146 10 L160 24 M186 10 L200 24 M226 10 L240 24 M266 10 L280 24 M306 10 L320 24" stroke="#FF6A1F" stroke-width="9"/><path d="M6 10 H340 L352 24 H6Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 24 V54 M300 24 V54" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="24" r="4" fill="#FF6A1F" stroke="${INK}" stroke-width="2"/><circle cx="300" cy="24" r="4" fill="#FF6A1F" stroke="${INK}" stroke-width="2"/>
    <text x="14" y="84" font-family="Orbitron, sans-serif" font-weight="900" font-size="46" textLength="420" lengthAdjust="spacing" fill="#2FD3E6" filter="url(#tg)" opacity="1">STARSHIP</text>
    <text x="14" y="84" font-family="Orbitron, sans-serif" font-weight="900" font-size="46" textLength="420" lengthAdjust="spacing" fill="#FFFBEC" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">STARSHIP</text>
    <text x="14" y="84" font-family="Orbitron, sans-serif" font-weight="900" font-size="46" textLength="420" lengthAdjust="spacing" fill="none" stroke="#8CF3FF" stroke-width="1.2" opacity=".9">STARSHIP</text>
    ${ext}
    <text x="14" y="208" font-family="Orbitron, sans-serif" font-weight="900" font-size="124" textLength="436" lengthAdjust="spacing" fill="url(#cm)" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">MERIT</text>
    <g clip-path="url(#mc)"><rect x="0" y="126" width="560" height="9" fill="#fff" opacity=".7"/><rect x="0" y="178" width="560" height="26" fill="#C9B98C" opacity=".35"/></g>
    <path d="M440 120 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5Z" fill="#FFC93C" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}

/** A deck ledge for Audrey to stand on: cream and orange enamel with bolts and a rail. */
function deck(w) {
  const bolts = Array.from({ length: Math.floor(w / 46) }, (_, i) => `<circle cx="${24 + i * 46}" cy="22" r="4" fill="#FF6A1F" stroke="${INK}" stroke-width="2"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 70" width="${w}" height="70" aria-hidden="true"><path d="M0 8 H${w - 30} L${w} 32 V70 H0Z" fill="#E4D3A8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M0 8 H${w - 30} L${w} 32 V44 L${w - 36} 22 H0Z" fill="#F4E9CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="0" y="44" width="${w}" height="12" fill="#FF6A1F" stroke="${INK}" stroke-width="3"/><path d="M0 12 H${w - 34}" stroke="#fff" stroke-width="4" opacity=".8" stroke-linecap="round"/>${bolts}</svg>`;
}

export function titleScreen(env) {
  const el = h('div', { class: 'screen title' });
  let timer = 0; let dead = false; let spin = 0.18; let canvasCtx = null; let artRef = null;
  const hadSave = hasProgress(env.S);

  function build() {
    const { w, h: hh, inset } = env.size(); const land = w > hh; const W0 = land ? 1024 : 768; const H0 = land ? 768 : 1024;
    // a very wide window: the figures move apart a little
    const narrow = w < 520; const compact = isCompact(w, hh); const contain = compact || (!narrow && w / hh > 2); // a very wide window shows the whole picture at the window's height, with the sky on both sides
    const s = contain ? hh / H0 : narrow ? w / W0 : Math.max(w / W0, hh / H0); const ox = (w - W0 * s) / 2; const spread = contain && !compact ? Math.round(Math.min(220, Math.max(0, (w / s - W0) * 0.3))) : 0; const oy = contain ? 0 : narrow ? 44 : (hh - H0 * s) / 2; const dpr = env.dpr;
    el.replaceChildren();
    const bg = h('div', { class: 'layer' }); el.append(bg);
    if (contain) spaceBackdrop(bg, { seed: 11, w, h: hh, sky: ['#05081C', '#0F1A44'], dpr, drift: !env.reduced, neb: [{ x: w * 0.25, y: hh * 0.3, size: 700, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.8 }, { x: w * 0.8, y: hh * 0.7, size: 620, a: '#13214F', b: '#6A4CC0', c: '#8CF3FF', o: 0.5 }] });
    if (narrow) { // the picture runs the full height: a sky behind it all and the limb of Earth under the keys
      spaceBackdrop(bg, { seed: 11, w, h: hh, sky: ['#05081C', '#0F1A44'], dpr, drift: !env.reduced, neb: [{ x: w * 0.3, y: hh * 0.22, size: 700, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.8 }, { x: w * 0.8, y: hh * 0.72, size: 620, a: '#13214F', b: '#6A4CC0', c: '#8CF3FF', o: 0.55 }] });
      const ed = Math.round(w * 2.4); bg.append(h('img', { class: 'earthlimb', alt: '', src: planetUrl('earth', ed, { sun: [-0.5, 0.7, 0.45], tilt: 12, spin: 0.3 }), style: { left: px(w / 2 - ed / 2), top: px(hh - 190), width: px(ed), height: px(ed) } }));
    }
    const art = h('div', { class: 'art', style: { width: px(W0), height: px(H0), transform: `translate(${px(ox)}, ${px(oy)}) scale(${s})` } }); el.append(art); artRef = art;
    // sky: nebula top-left, a second warm one low right
    const sky = h('div', { class: 'abs', style: { left: 0, top: 0, width: px(W0), height: px(H0), overflow: 'hidden' } });
    art.append(sky);
    if (!narrow && !contain) spaceBackdrop(sky, { seed: 11, w: W0, h: H0, sky: ['#05081C', '#0F1A44'], dpr: dpr * s, drift: !env.reduced, neb: [{ x: land ? 150 : 150, y: land ? 160 : 200, size: 840, a: '#6A4CC0', b: '#C2417D', c: '#2FD3E6', o: 0.8 }, { x: land ? 820 : 600, y: land ? 650 : 880, size: 620, a: '#13214F', b: '#6A4CC0', c: '#8CF3FF', o: 0.5 }] });
    // Saturn
    const cvL = contain ? -ox / s : 0; const cvW = contain ? w / s : W0;
    const cv = h('canvas', { width: Math.round(cvW * s * dpr), height: Math.round(H0 * s * dpr), style: { left: px(cvL), top: 0, width: px(cvW), height: px(H0) }, 'aria-hidden': 'true' }); art.append(cv);
    canvasCtx = cv.getContext('2d');
    const sat = land ? { x: 690 + spread, y: 330, d: 500 } : { x: 470, y: 520, d: 470 };
    cv.dataset.sat = JSON.stringify({ ...sat, s, dpr, off: contain ? -cvL : 0 });
    paintSaturn(sat, s, dpr, contain ? -cvL : 0);
    art.append(h('div', { class: 'abs decals', style: { left: 0, top: 0, width: px(W0), height: px(H0), opacity: 0.18 }, html: `<svg viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}" aria-hidden="true"><g fill="none" stroke="#F4E9CE" stroke-width="2"><path d="M${land ? 60 : 40} ${land ? 380 : 440} Q${land ? 300 : 300} ${land ? 330 : 380} ${land ? 420 : 520} ${land ? 400 : 520}" stroke-dasharray="3 12" stroke-linecap="round"/></g><g fill="#F4E9CE"><path d="M${land ? 330 : 380} ${land ? 360 : 380} l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z"/><path d="M${land ? 960 : 700} ${land ? 560 : 330} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/></g></svg>` }));
    // Horizon crossing in front of Saturn
    const hz = land ? { x: 340 + spread, y: 336, w: 620, rot: -8 } : { x: 262, y: 500, w: 480, rot: -7 };
    art.append(h('div', { class: 'abs ship-wrap', style: { left: px(hz.x), top: px(hz.y), width: px(hz.w), transform: `rotate(${hz.rot}deg)`, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.55))' }, html: horizon() }));
    // lettering
    const lt = land ? { x: 50 - Math.round(spread * 0.5), y: 118, w: 560 } : { x: 52, y: 110, w: 640 };
    art.append(h('div', { class: 'abs', style: { left: px(lt.x), top: px(lt.y), width: px(lt.w), transform: land ? '' : 'scale(1.14)', transformOrigin: '0 0' }, html: lettering() }));
    // deck, Audrey, Pip
    const af = land ? { x: 58 - Math.round(spread * 0.6), y: 392, hh: 350 } : { x: 24, y: 584, hh: 384 }; const aw = af.hh * (200 / 360);
    art.append(h('div', { class: 'abs', style: { left: px(af.x - 40), top: px(af.y + af.hh - 28), width: px(aw + 260) }, html: deck(Math.round(aw + 260)) }));
    art.append(h('div', { class: 'abs aud', style: { left: px(af.x), top: px(af.y), width: px(aw), height: px(af.hh) }, html: figure('audrey', 'point') }));
    art.append(h('div', { class: 'abs pipbox', style: { left: px(af.x - af.hh * 0.06), top: px(af.y + af.hh * 0.16), width: px(af.hh * 0.22), height: px(af.hh * 0.22), filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.4))' }, html: pip('idle') }));
    for (const c of el.querySelectorAll('.aud svg, .pipbox svg')) { c.style.width = '100%'; c.style.height = '100%'; }
    if (contain) el.append(h('div', { class: 'halftone', style: { left: 0, top: 0, width: px(w), height: px(hh) } }), h('div', { class: 'grain', style: { left: 0, top: 0, width: px(w), height: px(hh) } })); else art.append(h('div', { class: 'halftone', style: { width: px(W0), height: px(H0) } }), h('div', { class: 'grain', style: { width: px(W0), height: px(H0) } }));
    // light on her cheek
    art.append(h('div', { class: 'abs', style: { left: px(af.x - 160), top: px(af.y - 120), width: px(560), height: px(560), background: 'radial-gradient(circle at 36% 42%, rgba(255,214,140,.26), transparent 34%)', mixBlendMode: 'screen', pointerEvents: 'none' } }));
    el.append(h('div', { class: 'layer', style: { background: 'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(5,8,28,.55) 100%)' } }));
    el.append(bezel());
    // keys, in a fixed DOM order: Home, Sound, Grown-ups, Begin or Continue, New game, Free play
    const [home, sound] = hud(env, { log: false, sound: true });
    const gu = key({ name: 'grownups', label: 'GROWN-UPS', icon: 'grownups', size: 64, aria: 'Grown-ups note', onPress: () => env.go('grownups') });
    if (compact) {
      const GW = 104; place(gu, [w - 22 - inset.right - GW, 9 + inset.top, GW, CKH]); gu.style.width = `${GW}px`;
      const kw = 232; const kx = w - 22 - inset.right - kw; const y3 = hh - 12 - inset.bottom - CKH; const y2 = y3 - 8 - CKH; const y1 = hadSave ? y2 - 36 - CKH : y2;
      const primary = wideKey({ name: hadSave ? 'continue' : 'begin', label: hadSave ? 'CONTINUE' : 'BEGIN', icon: hadSave ? 'next' : 'begin', primary: true, w: kw, h: CKH, caption: hadSave ? continueCaption(env.S, CHAPTER_NAMES) : null, onPress: () => (hadSave ? env.continueGame() : env.beginGame()) });
      const free = wideKey({ name: 'freePlay', label: 'FREE PLAY', icon: 'workshop', w: kw, h: CKH, onPress: () => env.go('workshop') });
      el.append(home, sound, gu, primary, free); place(primary, [kx, hadSave ? y1 : y2, kw, CKH]); place(free, [kx, y3, kw, CKH]);
      if (hadSave) { const ng = wideKey({ name: 'newGame', label: 'NEW GAME', icon: 'fresh', w: kw, h: CKH, onPress: () => env.go('confirm') }); place(ng, [kx, y2, kw, CKH]); el.append(ng); }
      return;
    }
    const R = w - 22 - inset.right; const gc = R - 60; gu.style.left = `${gc - 32}px`; gu.style.top = sound.style.top; sound.style.left = `${gc - 128 - 32}px`;
    el.append(home, sound, gu);
    const bottom = hh - 14 - inset.bottom; const right = Math.min(w - 24 - inset.right, contain ? Math.round(ox + (W0 + spread) * s) : 1e9); const stackW = 454;
    const row2Y = bottom - 72; const row1Y = row2Y - 48 - 84;
    const primary = wideKey({ name: hadSave ? 'continue' : 'begin', label: hadSave ? 'CONTINUE' : 'BEGIN', icon: hadSave ? 'next' : 'begin', primary: true, w: 300, h: 84, caption: hadSave ? continueCaption(env.S, CHAPTER_NAMES) : null, onPress: () => (hadSave ? env.continueGame() : env.beginGame()) });
    place(primary, [right - 300, row1Y, 300, 84]); el.append(primary);
    const colX = narrow ? (w - 300) / 2 : 0;
    const free = wideKey({ name: 'freePlay', label: 'FREE PLAY', icon: 'workshop', w: 220, h: 72, onPress: () => env.go('workshop') });
    if (hadSave) {
      const ng = wideKey({ name: 'newGame', label: 'NEW GAME', icon: 'fresh', w: 220, h: 72, onPress: () => env.go('confirm') });
      if (narrow) { place(free, [colX, row2Y, 300, 72]); place(ng, [colX, row2Y - 86, 300, 72]); place(primary, [colX, row2Y - 86 - 50 - 84, 300, 84]); } else { place(ng, [right - stackW, row2Y, 220, 72]); place(free, [right - 220, row2Y, 220, 72]); }
      el.append(ng);
    } else if (narrow) { place(free, [colX, row2Y, 300, 72]); place(primary, [colX, row2Y - 50 - 84, 300, 84]); } else place(free, [right - 220, row2Y, 220, 72]);
    el.append(free);
  }

  function paintSaturn(sat, s, dpr, off = 0) {
    if (!canvasCtx) return;
    const g = canvasCtx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(s * dpr, 0, 0, s * dpr, off * s * dpr, 0);
    drawPlanet(g, 'saturn', sat.x, sat.y, sat.d, { sun: [-0.86, 0.42, 0.3], tilt: 15, roll: -17, spin, dpr: s * dpr });
    drawPlanet(g, 'titan', sat.x + (sat.d > 480 ? -250 : -190), sat.y + sat.d * 0.62, sat.d * 0.075, { sun: [-0.86, 0.42, 0.3], tilt: 0, spin: 0, dpr: s * dpr });
  }
  function tick() {
    if (dead || env.reduced || document.hidden) return;
    spin += 0.003; const c = artRef?.querySelector('canvas'); if (c) { const m = JSON.parse(c.dataset.sat); paintSaturn(m, m.s, m.dpr, m.off || 0); }
  }
  build();
  el.addEventListener('pointerdown', () => { if (!env.titleSung) { env.titleSung = true; env.sounds.play('title'); } }, { capture: true });
  timer = setInterval(tick, 600);
  return { el, name: 'title', resize: build, destroy() { dead = true; clearInterval(timer); } };
}
