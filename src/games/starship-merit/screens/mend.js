// S19: the five mends. A mend cannot fail and cannot be left half done: she turns, wipes, clips, taps or flips until it is right.
import { h, key, px } from '../ui.js';
import { figure } from '../art/figure.js';

const INK = '#0A1030';
const S = (t, a = {}, ...k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const [n, v] of Object.entries(a)) if (v != null) e.setAttribute(n, v); for (const c of k.flat()) if (c) e.append(c); return e; };

/** Returns { el, resize({w,h}), destroy }. opts: { gesture, env, withCrew, onDone, sfx } */
export function createMend({ gesture, env, crew, onDone, saveState }) {
  const el = h('div', { class: 'mend' }); let W = 0; let H = 0; let done = false; let build = null;
  const finish = () => { if (done) return; done = true; env.sounds.play('place'); setTimeout(() => onDone(), env.reduced ? 60 : 700); };
  const hand = () => (crew ? h('div', { class: 'mendhand', html: `<svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true"><path d="M120 50 H50" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M120 50 H50" stroke="#F4E9CE" stroke-width="32" stroke-linecap="round"/><circle cx="40" cy="50" r="22" fill="#F2D0B1" stroke="${INK}" stroke-width="3.4"/></svg>` }) : null);
  const kinds = {
    turn() {
      const size = Math.min(W, H) * 0.7; const cx = W / 2; const cy = H / 2; let travel = 0; let last = null; let rot = 0;
      const wheel = h('div', { class: 'mwheel', 'data-rect': 'mend:target', role: 'slider', 'aria-label': 'Coolant wheel. Turn it round.', tabindex: 0, style: { left: px(cx - size / 2), top: px(cy - size / 2), width: px(size), height: px(size) } });
      const draw = () => { wheel.innerHTML = `<svg viewBox="-100 -100 200 200" width="100%" height="100%"><g transform="rotate(${rot})"><circle r="88" fill="none" stroke="${INK}" stroke-width="22"/><circle r="88" fill="none" stroke="#FF6A1F" stroke-width="14"/><path d="M-88 0 H88 M0 -88 V88" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M-88 0 H88 M0 -88 V88" stroke="#FF6A1F" stroke-width="12" stroke-linecap="round"/><circle r="26" fill="#F4E9CE" stroke="${INK}" stroke-width="5"/><path d="M-60 -60 L-44 -76" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></g></svg>`; ring.style.background = `conic-gradient(#8CF3FF ${Math.min(1, travel / 360) * 360}deg, rgba(255,255,255,.12) 0)`; };
      const ring = h('div', { class: 'mring', style: { left: px(cx - size / 2 - 14), top: px(cy - size / 2 - 14), width: px(size + 28), height: px(size + 28) } });
      const step = (d) => { rot += d; travel += Math.abs(d); env.sounds.play('turn'); draw(); if (travel >= 360) { travel = 360; draw(); finish(); } };
      wheel.addEventListener('pointerdown', (e) => { if (done) return; e.preventDefault(); const b = wheel.getBoundingClientRect(); const c = [b.left + b.width / 2, b.top + b.height / 2]; last = Math.atan2(e.clientY - c[1], e.clientX - c[0]); const mv = (ev) => { const a = Math.atan2(ev.clientY - c[1], ev.clientX - c[0]); let d = ((a - last) * 180) / Math.PI; while (d > 180) d -= 360; while (d < -180) d += 360; last = a; if (Math.abs(d) > 0.5) step(d); }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
      const k1 = key({ name: 'mend:turnL', label: 'TURN', icon: 'turnL', size: 72, aria: 'Turn the wheel left', repeat: true, onPress: () => step(-45) }); const k2 = key({ name: 'mend:turnR', label: 'TURN', icon: 'turnR', size: 72, aria: 'Turn the wheel right', repeat: true, onPress: () => step(45) });
      if (cx - size / 2 - 120 >= 6 && cx + size / 2 + 120 <= W - 6) { k1.style.left = px(cx - size / 2 - 120); k1.style.top = px(cy - 36); k2.style.left = px(cx + size / 2 + 48); k2.style.top = px(cy - 36); } else { const ky = Math.min(H - 78, cy + size / 2 + 12); k1.style.left = px(cx - 84); k1.style.top = px(ky); k2.style.left = px(cx + 12); k2.style.top = px(ky); }
      el.append(ring, wheel, k1, k2); draw();
    },
    wipe() {
      const size = Math.min(W, H) * 0.7; const cx = W / 2; const cy = H / 2; const N = 14; const hit = new Set(); const R = size / 2;
      const lens = h('div', { class: 'mlens', 'data-rect': 'mend:target', role: 'img', 'aria-label': 'A dewy lens. Rub it clear.', style: { left: px(cx - R), top: px(cy - R), width: px(size), height: px(size) } });
      const cv = h('canvas', { width: Math.round(size), height: Math.round(size), style: { width: '100%', height: '100%', borderRadius: '50%' } }); lens.append(cv); const g = cv.getContext('2d');
      g.fillStyle = 'rgba(200,235,255,.82)'; g.fillRect(0, 0, size, size); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 5, 0, 7); g.fill(); }
      const total = (() => { let t = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) < 0.5) t++; return t; })();
      let last = null; const erase = (x, y) => { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 62; g.beginPath(); g.moveTo(last ? last[0] : x, last ? last[1] : y); g.lineTo(x, y); g.stroke(); g.globalCompositeOperation = 'source-over'; last = [x, y];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const gx = Math.floor((x / size) * N) + dx; const gy = Math.floor((y / size) * N) + dy; if (gx >= 0 && gy >= 0 && gx < N && gy < N && Math.hypot((gx + 0.5) / N - 0.5, (gy + 0.5) / N - 0.5) < 0.5) hit.add(gy * N + gx); }
        const pct = hit.size / total; wipeBar.style.width = `${Math.min(100, (pct / 0.6) * 100)}%`; if (pct >= 0.6) { g.clearRect(0, 0, size, size); finish(); } };
      lens.addEventListener('pointerdown', (e) => { if (done) return; e.preventDefault(); const b = lens.getBoundingClientRect(); last = null; erase(e.clientX - b.left, e.clientY - b.top); env.sounds.play('wipe'); const mv = (ev) => { erase(ev.clientX - b.left, ev.clientY - b.top); }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
      const wipeBar = h('i', { class: 'wipebar' }); const track = h('div', { class: 'wipetrack', style: { left: px(cx - 120), top: px(cy + R + 24), width: '240px' } }, wipeBar);
      el.append(h('div', { class: 'mlensframe', style: { left: px(cx - R - 14), top: px(cy - R - 14), width: px(size + 28), height: px(size + 28) } }), lens, track);
    },
    clip() {
      const cx = W / 2 + Math.min(W, H) * 0.18; const cy = H / 2; const r = 62; let px0 = W / 2 - Math.min(W, H) * 0.3; let py0 = H / 2 + 70; let sel = false;
      const ring = h('div', { class: 'mringtarget', 'data-rect': 'mend:target', role: 'button', tabindex: 0, 'aria-label': 'The ring. Drag the clip onto it.', style: { left: px(cx - r), top: px(cy - r), width: px(r * 2), height: px(r * 2) }, html: `<svg viewBox="-70 -70 140 140" width="100%" height="100%"><circle r="54" fill="none" stroke="${INK}" stroke-width="24"/><circle r="54" fill="none" stroke="#F4E9CE" stroke-width="14"/><circle r="54" fill="none" stroke="#FF6A1F" stroke-width="5" stroke-dasharray="6 10"/></svg>` });
      const clip = h('div', { class: 'mclip', 'data-rect': 'mend:clip', role: 'button', tabindex: 0, 'aria-label': 'The tether clip. Drag it onto the ring.', style: { width: '120px', height: '70px' }, html: `<svg viewBox="0 0 120 70" width="120" height="70"><path d="M4 35 H50" stroke="${INK}" stroke-width="10" stroke-dasharray="2 10" stroke-linecap="round"/><rect x="48" y="14" width="64" height="42" rx="16" fill="#F4E9CE" stroke="${INK}" stroke-width="4"/><path d="M60 26 H100 V44 H60Z" fill="#E4D3A8" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="35" r="5" fill="#FF6A1F" stroke="${INK}" stroke-width="2.4"/></svg>` });
      const put = () => { clip.style.left = px(px0 - 60); clip.style.top = px(py0 - 35); };
      const snap = () => { if (Math.hypot(px0 - cx, py0 - cy) < 50 + r * 0.6) { px0 = cx; py0 = cy; put(); finish(); return true; } return false; };
      clip.addEventListener('pointerdown', (e) => { if (done) return; e.preventDefault(); sel = true; const b = el.getBoundingClientRect(); let moved = false; const mv = (ev) => { moved = true; px0 = ev.clientX - b.left; py0 = ev.clientY - b.top; put(); }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); snap(); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); void moved; });
      ring.addEventListener('pointerdown', (e) => { if (done || !sel) return; e.preventDefault(); px0 = cx; py0 = cy; put(); finish(); });
      el.append(ring, clip); put();
    },
    plot(called) {
      const n = 5; const cs = Math.min(W, H) * 0.14; const ox = W / 2 - (cs * n) / 2; const oy = H / 2 - (cs * n) / 2; const want = called || 'D5';
      const wc = want.charCodeAt(0) - 65; const wr = Number(want.slice(1)) - 1;
      const grid = h('div', { class: 'mgrid', style: { left: px(ox - 8), top: px(oy - 8), width: px(cs * n + 16), height: px(cs * n + 16) } });
      for (let r = n - 1; r >= 0; r--) for (let c = 0; c < n; c++) { const lab = String.fromCharCode(65 + c) + (r + 1); const b = h('button', { type: 'button', class: `msq${lab === want ? ' target' : ''}`, 'data-rect': lab === want ? 'mend:target' : `mend:sq:${lab}`, 'aria-label': `Square ${lab}`, style: { left: px(8 + c * cs), top: px(8 + (n - 1 - r) * cs), width: px(cs), height: px(cs) } }, h('i', {}, lab)); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (done) return; if (c === wc && r === wr) { b.classList.add('lit'); finish(); } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 900); } }); grid.append(b); }
      el.append(grid);
    },
    switch() {
      const w2 = Math.min(W * 0.6, 300); const hh = w2 * 0.6; let on = false;
      const box = h('div', { class: 'mswitch', 'data-rect': 'mend:target', role: 'button', tabindex: 0, 'aria-label': 'The switch. Flip it on.', style: { left: px(W / 2 - w2 / 2), top: px(H / 2 - hh / 2), width: px(w2), height: px(hh) } });
      const draw = () => { box.innerHTML = `<svg viewBox="0 0 200 120" width="100%" height="100%"><rect x="6" y="6" width="188" height="108" rx="22" fill="#F4E9CE" stroke="${INK}" stroke-width="5"/><rect x="24" y="30" width="152" height="60" rx="30" fill="${on ? '#FFC93C' : '#26325F'}" stroke="${INK}" stroke-width="5"/><circle cx="${on ? 146 : 54}" cy="60" r="26" fill="#F4E9CE" stroke="${INK}" stroke-width="5"/><circle cx="${on ? 140 : 48}" cy="52" r="7" fill="#fff" opacity=".8"/></svg>${on ? '<div class="mglow"></div>' : ''}`; };
      const flip = () => { if (done) return; on = true; draw(); finish(); }; box.addEventListener('pointerdown', (e) => { e.preventDefault(); flip(); }); box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') flip(); });
      el.append(box); draw();
    },
  };
  return {
    el, kind: gesture,
    resize({ w, h: hh }) { W = w; H = hh; el.replaceChildren(); done = done && false ? done : done; build = kinds[gesture]; if (!done) { build(gesture === 'plot' ? 'D5' : undefined); const hd = hand(); if (hd) { hd.style.right = '0px'; hd.style.top = px(H / 2 - 50); el.append(hd); } } },
    destroy() { done = true; void build; void figure; void saveState; },
  };
}
