import { withMix } from '../../sound.js';

/**
 * Horizon's sounds, on the hub's one mixer. Brass is a soft chord: a sine, a quiet
 * octave, and a breath of noise through one low-pass. A second brass chord waits
 * until the first has finished, and scrapes and thrusters are gated, so a flurry
 * of taps cannot pile notes on top of each other.
 */

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function createSounds(audio) {
  let brassUntil = 0;
  let scrapeUntil = 0;
  let thrustUntil = 0;
  let floatUntil = 0;
  let valveUntil = 0;
  let breath = null;

  function now() {
    return globalThis.performance?.now?.() ?? Date.now();
  }

  function tone(freq, dur, options = {}) {
    audio.tone?.({ freq, dur, type: 'sine', gain: 0.035, ...options });
  }

  function breathBuffer(ctx) {
    const rate = ctx.sampleRate || 44100;
    if (breath && breath.sampleRate === rate) return breath;
    const length = Math.max(1, Math.floor(rate * 0.22));
    const buffer = ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    let seed = 0x6d2b79f5;
    for (let i = 0; i < length; i += 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = (seed / 4294967296) * 2 - 1;
      const env = 1 - i / length;
      data[i] = noise * env * env;
    }
    breath = buffer;
    return buffer;
  }

  /**
   * A horn chord. One at a time. Each note is a sine, a softer octave, and a
   * quiet third harmonic, through a filter that opens and then settles. A little
   * noise is the breath.
   */
  function brass(freqs, delay = 0, level = 0.026) {
    const at = now();
    if (at < brassUntil) return;
    brassUntil = at + 1200;
    withMix(audio, (ctx, out, time) => {
      const start = time + delay;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(0.65, start);
      filter.frequency.setValueAtTime(380, start);
      filter.frequency.exponentialRampToValueAtTime(1280, start + 0.16);
      filter.frequency.exponentialRampToValueAtTime(640, start + 1.05);
      filter.connect(out);

      try {
        const air = ctx.createBufferSource();
        air.buffer = breathBuffer(ctx);
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(720, start);
        band.Q.setValueAtTime(0.55, start);
        const airAmp = ctx.createGain();
        airAmp.gain.setValueAtTime(0.0001, start);
        airAmp.gain.exponentialRampToValueAtTime(level * 0.45, start + 0.04);
        airAmp.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
        air.connect(band);
        band.connect(airAmp);
        airAmp.connect(filter);
        air.start(start);
        air.stop(start + 0.24);
      } catch {
        // The chord still plays if the breath buffer cannot be made.
      }

      const partials = [
        { mul: 1, type: 'sine', gain: 0.7 },
        { mul: 2, type: 'triangle', gain: 0.18 },
        { mul: 3, type: 'sine', gain: 0.06 },
      ];
      freqs.forEach((freq, index) => {
        for (const partial of partials) {
          const osc = ctx.createOscillator();
          const amp = ctx.createGain();
          osc.type = partial.type;
          const pitch = Math.max(40, freq * partial.mul);
          osc.frequency.setValueAtTime(pitch, start);
          osc.frequency.exponentialRampToValueAtTime(pitch * 0.988, start + 0.95);
          const peak = Math.max(0.0001, (level * partial.gain) / Math.max(1, freqs.length));
          const attack = start + 0.035 + index * 0.04;
          amp.gain.setValueAtTime(0.0001, start);
          amp.gain.exponentialRampToValueAtTime(peak, attack);
          amp.gain.exponentialRampToValueAtTime(peak * 0.5, start + 0.42);
          amp.gain.exponentialRampToValueAtTime(0.0001, start + 1.12);
          osc.connect(amp);
          amp.connect(filter);
          osc.start(start);
          osc.stop(start + 1.2);
        }
      });
    });
  }

  return {
    /** The wheel seats: a wooden knock, then a short brass fifth. One knock at a time. */
    valve(shut) {
      const at = now();
      if (at < valveUntil) return;
      valveUntil = at + 70;
      tone(shut ? 156 : 186, 0.16, { type: 'triangle', gain: 0.045, slideTo: shut ? 104 : 230 });
      tone(shut ? 311 : 370, 0.22, { type: 'sine', gain: 0.02, delay: 0.03 });
    },
    /** While a finger is turning the wheel. Gated, so a drag is one soft scrape. */
    valveScrape() {
      const at = now();
      if (at < scrapeUntil) return;
      scrapeUntil = at + 90;
      tone(168, 0.05, { type: 'triangle', gain: 0.02, slideTo: 124 });
      tone(494, 0.04, { type: 'sine', gain: 0.01, delay: 0.01 });
    },
    trickle() {
      [0, 0.18, 0.36].forEach((delay, i) => tone(988 - i * 70, 0.1, { gain: 0.016, delay }));
    },
    hum() {
      tone(196, 0.4, { type: 'triangle', gain: 0.022 });
      tone(294, 0.32, { gain: 0.012, delay: 0.06 });
    },
    star(index = 0) {
      const note = PENTA[Math.min(PENTA.length - 1, index)];
      tone(note, 0.2, { gain: 0.036 });
      tone(note * 2, 0.14, { gain: 0.01, delay: 0.03 });
    },
    lantern() {
      tone(880, 0.28, { gain: 0.026 });
      tone(1320, 0.2, { gain: 0.01, delay: 0.05 });
    },
    bump() {
      tone(174, 0.16, { type: 'triangle', gain: 0.04, slideTo: 120 });
    },
    back() {
      tone(440, 0.09, { gain: 0.028, slideTo: 370 });
    },
    tock() {
      tone(620, 0.05, { type: 'triangle', gain: 0.032 });
    },
    lift() {
      tone(523, 0.07, { gain: 0.028 });
    },
    click() {
      tone(698, 0.05, { type: 'triangle', gain: 0.034 });
      tone(880, 0.09, { type: 'sine', gain: 0.02, delay: 0.04 });
    },
    turn() {
      tone(349, 0.08, { type: 'triangle', gain: 0.03, slideTo: 440 });
    },
    lamp(order = 1) {
      const note = PENTA[Math.min(PENTA.length - 1, order + 1)];
      tone(note, 0.26, { gain: 0.032 });
      tone(note * 1.5, 0.16, { gain: 0.01, delay: 0.04 });
    },
    climb() {
      tone(330, 0.09, { type: 'triangle', gain: 0.028 });
      tone(392, 0.1, { gain: 0.02, delay: 0.07 });
    },
    /** A push off the hull: quiet, and never two at once. */
    float() {
      const at = now();
      if (at < floatUntil) return;
      floatUntil = at + 140;
      tone(220, 0.22, { type: 'sine', gain: 0.02, slideTo: 174 });
      audio.whoosh?.(0.018);
    },
    thrust() {
      const at = now();
      if (at < thrustUntil) return;
      thrustUntil = at + 90;
      audio.whoosh?.(0.028);
      tone(146, 0.09, { type: 'triangle', gain: 0.022, slideTo: 110 });
    },
    easeBack() {
      audio.whoosh?.(0.04);
      tone(330, 0.45, { gain: 0.018, slideTo: 220 });
      tone(247, 0.4, { type: 'triangle', gain: 0.012, delay: 0.05 });
    },
    gentle() {
      tone(262, 0.14, { gain: 0.028 });
    },
    hint() {
      tone(880, 0.12, { gain: 0.022 });
      tone(1174, 0.16, { gain: 0.014, delay: 0.08 });
    },
    hello() {
      tone(494, 0.12, { gain: 0.03 });
      tone(659, 0.16, { gain: 0.022, delay: 0.09 });
    },
    page() {
      audio.whoosh?.(0.02);
    },
    done(kind) {
      if (kind === 'dock') tone(110, 0.22, { type: 'triangle', gain: 0.042, slideTo: 82 });
      [392, 523, 659, 784].forEach((freq, i) => tone(freq, 0.28, { gain: 0.03, delay: 0.08 + i * 0.09 }));
    },
    step() {
      [659, 784].forEach((freq, i) => tone(freq, 0.18, { gain: 0.03, delay: i * 0.07 }));
    },
    rankUp() {
      audio.celebrate?.();
      brass([262, 330, 392], 0.15, 0.024);
    },
    voyage() {
      brass([196, 247, 294, 392], 0.02, 0.022);
    },
  };
}
