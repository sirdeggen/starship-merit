// The sound of a 1950s space picture on a quiet radio: a theremin-like lead, vibraphone bells, relay clicks.
// Everything is synthesized on the shared mixer, nothing is above gain 0.05, and nothing is ever a buzzer.
import { withMix } from '../../sound.js';

const ROOTS = { 'deck-four': 174.6, moonlight: 146.8, 'red-dust': 164.8, giants: 196, rings: 220 };
const LYDIAN = [0, 2, 4, 6, 7, 9, 11, 12];
const st = (root, n) => root * 2 ** (n / 12);
const scaleNote = (root, i) => st(root, LYDIAN[((i % 8) + 8) % 8] + 12 * Math.floor(i / 8));
const now = () => globalThis.performance?.now?.() ?? Date.now();

export function createSounds(audio) {
  const api = { enabled: true, chapter: 'deck-four' };
  const gate = {};
  const ok = (name, ms) => { const t = now(); if (gate[name] && t - gate[name] < ms) return false; gate[name] = t; return true; };
  const root = () => ROOTS[api.chapter] || 174.6;

  /** A voice with a quick envelope; f2 glides; vib adds the theremin wobble; partial adds a bell overtone. */
  function voice(ctx, out, t, { f, f2 = null, dur = 0.2, type = 'sine', gain = 0.03, attack = 0.008, vib = 0, delay = 0, partial = 0 }) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = type; const t0 = t + delay;
    o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.min(gain, 0.05), t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
    if (vib) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    if (partial) { const p = ctx.createOscillator(); const pg = ctx.createGain(); p.type = 'sine'; p.frequency.value = f * 4; pg.gain.setValueAtTime(0.0001, t0); pg.gain.exponentialRampToValueAtTime(Math.min(gain * partial, 0.03), t0 + 0.004); pg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.5); p.connect(pg); pg.connect(out); p.start(t0); p.stop(t0 + dur); }
  }
  function click(ctx, out, t, { hp = 2200, gain = 0.03, dur = 0.005 }) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur)); const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0); let s = 12345; for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = ((s / 4294967296) * 2 - 1) * (1 - i / len); }
    const src = ctx.createBufferSource(); src.buffer = buf; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = ctx.createGain(); g.gain.value = gain; src.connect(f); f.connect(g); g.connect(out); src.start(t);
  }
  function noise(ctx, out, t, { dur = 0.3, freq = 800, type = 'lowpass', gain = 0.02, q = 0.7, sweepTo = null }) {
    const len = Math.floor(ctx.sampleRate * dur); const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0); let s = 777; for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
    const src = ctx.createBufferSource(); src.buffer = buf; const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(Math.min(gain, 0.05), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); src.connect(f); f.connect(g); g.connect(out); src.start(t);
  }
  const bell = (ctx, out, t, f, gain = 0.03, delay = 0, dur = 0.7) => voice(ctx, out, t, { f, dur, gain, delay, partial: 0.5 });
  const arpeggio = (ctx, out, t, r) => [0, 4, 7, 11, 12].forEach((n, i) => bell(ctx, out, t, st(r * 2, n), 0.04, i * 0.09, 0.9));

  const SOUNDS = {
    key: (c, o, t) => { click(c, o, t, { gain: 0.03 }); voice(c, o, t, { f: 1100, dur: 0.04, gain: 0.02 }); },
    lift: (c, o, t) => voice(c, o, t, { f: 520, f2: 640, dur: 0.06, type: 'triangle', gain: 0.02 }),
    place: (c, o, t) => { voice(c, o, t, { f: 330, dur: 0.07, gain: 0.03 }); voice(c, o, t, { f: 2200, dur: 0.05, gain: 0.015 }); },
    back: (c, o, t) => { voice(c, o, t, { f: 392, dur: 0.09, gain: 0.02 }); voice(c, o, t, { f: 349, dur: 0.12, gain: 0.02, delay: 0.09 }); },
    switch: (c, o, t) => { click(c, o, t, { gain: 0.03 }); voice(c, o, t, { f: 180, dur: 0.06, gain: 0.03, delay: 0.02 }); },
    lamp: (c, o, t, a) => { voice(c, o, t, { f: 440, f2: 660, dur: 0.22, gain: 0.03 }); voice(c, o, t, { f: 2090, dur: 0.2, gain: 0.02, delay: 0.1 }); if (a === 'bright') voice(c, o, t, { f: 990, dur: 0.3, gain: 0.02, delay: 0.1 }); },
    turn: (c, o, t) => voice(c, o, t, { f: 520, dur: 0.025, type: 'triangle', gain: 0.012 }),
    moon: (c, o, t, mu = 0) => voice(c, o, t, { f: 330 + (mu / 360) * 330, dur: 0.2, gain: 0.012, vib: 1 }),
    bead: (c, o, t, k) => (k === 'H' ? voice(c, o, t, { f: 196, dur: 0.12, gain: 0.04 }) : voice(c, o, t, { f: k === 'T' ? 440 : 880, dur: 0.1, gain: 0.03, partial: 0.4 })),
    push: (c, o, t) => noise(c, o, t, { dur: 0.45, freq: 900, sweepTo: 400, type: 'bandpass', gain: 0.015 }),
    grab: (c, o, t) => { voice(c, o, t, { f: 196, dur: 0.08, gain: 0.035 }); voice(c, o, t, { f: 2600, dur: 0.06, gain: 0.012 }); },
    bump: (c, o, t) => voice(c, o, t, { f: 196, dur: 0.08, gain: 0.03 }),
    ping: (c, o, t) => [1, 0.5, 0.25, 0.12].forEach((a, i) => voice(c, o, t, { f: 880, dur: 0.12, gain: 0.03 * a, delay: i * 0.18 })),
    route: (c, o, t) => { noise(c, o, t, { dur: 0.4, freq: 900, sweepTo: 500, type: 'bandpass', gain: 0.012 }); voice(c, o, t, { f: 330, f2: 440, dur: 0.35, gain: 0.02, vib: 1 }); },
    tank: (c, o, t) => noise(c, o, t, { dur: 0.3, freq: 700, gain: 0.025 }),
    heat: (c, o, t) => noise(c, o, t, { dur: 0.5, freq: 5000, type: 'bandpass', gain: 0.012 }),
    magnet: (c, o, t) => { voice(c, o, t, { f: 1800, dur: 0.08, gain: 0.02 }); voice(c, o, t, { f: 2400, dur: 0.08, gain: 0.02, delay: 0.09 }); },
    tray: (c, o, t) => { voice(c, o, t, { f: 110, dur: 0.06, gain: 0.04 }); bell(c, o, t, root() * 2, 0.03, 0.07, 0.5); },
    launch: (c, o, t) => voice(c, o, t, { f: root(), f2: root() * 2, dur: 0.5, gain: 0.025, vib: 1 }),
    tether: (c, o, t) => { for (let i = 0; i < 8; i++) click(c, o, t + i * 0.1, { gain: 0.014, hp: 3000 }); },
    solved: (c, o, t) => { arpeggio(c, o, t, root()); voice(c, o, t, { f: root(), dur: 0.8, gain: 0.02, delay: 0.5 }); voice(c, o, t, { f: root() * 1.5, dur: 0.8, gain: 0.015, delay: 0.5 }); },
    card: (c, o, t) => [0, 4, 12].forEach((n, i) => bell(c, o, t, st(root() * 2, n), 0.03, i * 0.12, 0.8)),
    log: (c, o, t) => { noise(c, o, t, { dur: 0.25, freq: 3000, type: 'bandpass', gain: 0.012 }); noise(c, o, t + 0.3, { dur: 0.3, freq: 600, sweepTo: 2400, type: 'bandpass', gain: 0.012 }); },
    stamp: (c, o, t) => { voice(c, o, t, { f: 120, dur: 0.12, gain: 0.04 }); click(c, o, t, { gain: 0.03 }); },
    tab: (c, o, t) => { click(c, o, t, { gain: 0.02 }); bell(c, o, t, 880, 0.02, 0.02, 0.3); },
    fallout: (c, o, t) => { voice(c, o, t, { f: 220, dur: 0.4, gain: 0.02 }); voice(c, o, t, { f: 261.6, dur: 0.4, gain: 0.02 }); },
    correct: (c, o, t) => { noise(c, o, t, { dur: 0.3, freq: 3000, type: 'bandpass', gain: 0.012 }); [0, 4, 7].forEach((n, i) => voice(c, o, t, { f: st(root() * 2, n), dur: 0.9, gain: 0.03, delay: 0.4 + i * 0.02 })); },
    wipe: (c, o, t) => noise(c, o, t, { dur: 0.25, freq: 2500, type: 'bandpass', gain: 0.01 }),
    rest: (c, o, t) => [0, 7, 12].forEach((n, i) => voice(c, o, t, { f: st(root(), n), dur: 2, gain: 0.025, delay: i * 0.05 })),
    pause: (c, o, t) => [4, 2, 1, 0].forEach((n, i) => bell(c, o, t, scaleNote(root() * 2, n), 0.03, i * 0.9, 1.4)),
    title: (c, o, t) => { [0, 7, 12].forEach((n, i) => voice(c, o, t, { f: st(root() * 2, n), dur: 1.1, gain: 0.025, delay: i * 0.9, vib: 1 })); for (let i = 0; i < 12; i++) bell(c, o, t, scaleNote(root() * 4, i), 0.012, 2 + i * 0.15, 0.8); },
    gate: (c, o, t, n = 0) => bell(c, o, t, scaleNote(root() * 2, n), 0.035, 0, 0.9),
    world: (c, o, t, lane = 0) => bell(c, o, t, st(root() * 2, [0, 2, 4, 7, 9][lane % 5]), 0.03, 0, 1),
    ending: (c, o, t) => { [0, 4, 7, 12].forEach((n, i) => voice(c, o, t, { f: st(220, n), dur: 4, gain: 0.02, delay: i * 0.05 })); [7, 9, 11, 12, 14, 12, 11, 7, 4].forEach((n, i) => voice(c, o, t, { f: st(440, n), dur: 0.9, gain: 0.022, delay: 0.5 + i * 1.2, vib: 1 })); },
  };

  api.play = (name, arg) => {
    if (!api.enabled) return; const fn = SOUNDS[name]; if (!fn) return;
    const gap = { turn: 70, moon: 120, push: 250, lift: 80, key: 60, bead: 40 }[name] ?? 30; if (!ok(name, gap)) return;
    if (name === 'solved' && typeof arg === 'string') api.chapter = arg;
    withMix(audio, (ctx, out, t) => fn(ctx, out, t, arg));
  };
  let bedNodes = null; let bedTimer = 0; let seed = 7;
  api.bed = (on) => {
    clearTimeout(bedTimer);
    if (!on || !api.enabled) { if (bedNodes) { try { bedNodes.stop(); } catch { /* already stopped */ } bedNodes = null; } return; }
    if (bedNodes) return;
    withMix(audio, (ctx, out, t) => {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; const g = ctx.createGain(); g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(0.01, t + 3);
      const a = ctx.createOscillator(); const b = ctx.createOscillator(); a.type = 'sawtooth'; b.type = 'sawtooth'; a.frequency.value = root() / 2; b.frequency.value = (root() / 2) * 1.5 * 1.004;
      const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lfo.frequency.value = 1 / 40; lg.gain.value = 70; lfo.connect(lg); lg.connect(lp.frequency);
      a.connect(lp); b.connect(lp); lp.connect(g); g.connect(out); a.start(t); b.start(t); lfo.start(t);
      bedNodes = { stop() { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5); a.stop(ctx.currentTime + 0.6); b.stop(ctx.currentTime + 0.6); lfo.stop(ctx.currentTime + 0.6); } };
    });
    const note = () => { seed = (seed * 16807) % 2147483647; withMix(audio, (ctx, out, t) => bell(ctx, out, t, scaleNote(root() * 2, seed % 8), 0.01, 0, 2)); bedTimer = setTimeout(note, 7000 + (seed % 8000)); };
    bedTimer = setTimeout(note, 5000);
  };
  api.setEnabled = (v) => { api.enabled = v; if (!v) api.bed(false); };
  api.unlock = () => { try { audio?.unlockFromGesture?.(); } catch { /* sound is optional */ } };
  let hum = null;
  /** The low hum of anything powered; on a short circuit it detunes into a slow beating pair (never above gain 0.01). */
  api.hum = (on, short = false) => {
    if (!on || !api.enabled) { if (hum) { try { hum.stop(); } catch { /* already stopped */ } hum = null; } return; }
    if (hum && hum.short === short) return; if (hum) { try { hum.stop(); } catch { /* already stopped */ } hum = null; }
    withMix(audio, (ctx, out, t) => {
      const g = ctx.createGain(); g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(short ? 0.009 : 0.006, t + 0.4); g.connect(out);
      const a = ctx.createOscillator(); a.type = 'sine'; a.frequency.value = 110; const b = ctx.createOscillator(); b.type = short ? 'sine' : 'triangle'; b.frequency.value = short ? 116 : 220;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.2; const lg = ctx.createGain(); lg.gain.value = 0.002; lfo.connect(lg); lg.connect(g.gain);
      a.connect(g); b.connect(g); a.start(t); b.start(t); lfo.start(t);
      hum = { short, stop() { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3); a.stop(ctx.currentTime + 0.4); b.stop(ctx.currentTime + 0.4); lfo.stop(ctx.currentTime + 0.4); } };
    });
  };
  return api;
}
