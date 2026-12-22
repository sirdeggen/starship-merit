import { clampFrame } from '../../../kit/motion.js';
import { icon, lampIcon, thrustIcon } from '../art.js';
import { CREW_COLOR } from '../crew.js';
import { createFlatDock } from '../dock-flat.js';
import {
  TURN_CONTROLS,
  advanceDock,
  createApproach,
  dockGuide,
  dockHint,
  tapThruster,
} from '../dock.js';
import { crewPortrait } from '../faces.js';
import { dockParallax, lightFor, paintDock, paintTruss, trussBox } from '../painting.js';
import { el, markHint, pulse } from './common.js';

/** The pad as the pilot sees it: the control names are the physics' own (yawL turns her right). */
const PAD = [
  ['yawR', 'Turn left', 'turnL'], ['fore', 'Forward', 'fore'], ['yawL', 'Turn right', 'turnR'],
  ['right', 'Slide left', 'slideL'], null, ['left', 'Slide right', 'slideR'],
  null, ['aft', 'Back', 'aft'], null,
];
const LAMPS = ['angle', 'line', 'gentle', 'close'];

let webgl = null;

const FOV = (42 * Math.PI) / 180;

/** Where the ring lands on screen in the 3D chase view (px, and its radius), or null. */
export function portOnScreen(state, spec, w, h) {
  const nx = Math.cos(state.angle);
  const nz = Math.sin(state.angle);
  const cam = [state.x - nx * 6.2, 2.15, state.y - nz * 6.2];
  const aim = [state.x + nx * 6 - cam[0], 0.35 - cam[1], state.y + nz * 6 - cam[2]];
  const fl = Math.hypot(...aim);
  const f = aim.map((v) => v / fl);
  const rl = Math.hypot(f[2], f[0]) || 1;
  const r = [-f[2] / rl, 0, f[0] / rl];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const d = [spec.portX - cam[0], -cam[1], spec.portY - cam[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const zc = dot(d, f);
  if (zc < 0.2) return null;
  const k = h / 2 / Math.tan(FOV / 2);
  return { x: w / 2 + (dot(d, r) / zc) * k, y: h / 2 - (dot(d, u) / zc) * k, r: (0.75 * k) / zc };
}

/** Whether this iPad can make a WebGL context at all (checked once, then freed). */
function webglOk() {
  if (webgl !== null) return webgl;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    webgl = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/**
 * Docking. The approach runs every frame whatever draws it: the warm 3D view when WebGL is
 * there, or a flat view from above when it is not (or when the context is lost). Wake tries 3D
 * again on a fresh canvas. Too fast glides back to the last lit lantern.
 */
export function createDockMission(ctx) {
  const { mission, pair } = ctx;
  const spec = mission.approach;
  const crewTurns = pair && mission.crew?.pad === 'turn';
  let state = createApproach(spec);
  // the truss frames the corner away from where the ring first shows
  const first = portOnScreen(state, spec, 1000, 700);
  const trussRight = Boolean(first && first.x < 500);
  let trussDim = false;
  let renderer = null;
  let raf = 0;
  let last = 0;
  let paused = false;
  let done = false;
  let alive = true;
  let token = 0;
  let skyToken = 0;
  let waitShown = 0;
  const sky = el('div', 'sm-docksky');
  const holder = el('div', 'sm-dockholder');
  const truss = el('div', 'sm-trusslayer');
  const feather = el('div', 'sm-feather', icon('wait'));
  ctx.scene.append(sky, holder, truss, feather);
  const wake = ctx.button('sm-wake', 'Wake the 3D view', icon('dock'), () => {
    wake.hidden = true;
    start3d();
  });
  wake.hidden = true;
  ctx.scene.append(wake);

  const lamps = {};
  const lampRow = el('div', 'sm-lamps');
  for (const kind of LAMPS) {
    const lamp = el('i', 'sm-lamp', lampIcon(kind));
    lamp.dataset.lamp = kind;
    lampRow.append(lamp);
    lamps[kind] = lamp;
  }
  const pad = el('div', 'sm-pad');
  const buttons = {};
  let crewPad = null;
  if (crewTurns) {
    crewPad = el('div', 'sm-crewpad');
    crewPad.style.setProperty('--ring', CREW_COLOR[mission.crew.id]);
    crewPad.innerHTML = `<span class="sm-crewface">${crewPortrait(mission.crew.id)}</span>`;
    ctx.scene.append(crewPad);
  }
  for (const cell of PAD) {
    if (!cell) {
      pad.append(el('i', 'sm-padgap'));
      continue;
    }
    const [control, label, picture] = cell;
    const button = ctx.button(`sm-tap sm-thrust is-${control}`, label, thrustIcon(picture), () => onThrust(control), { repeat: true });
    button.dataset.hint = control;
    buttons[control] = button;
    if (crewTurns && TURN_CONTROLS.includes(control)) {
      button.classList.add('is-crew');
      crewPad.append(button);
      pad.append(el('i', 'sm-padgap'));
    } else {
      pad.append(button);
    }
  }
  ctx.tray.classList.add('is-pad');
  ctx.tray.append(lampRow, pad);
  paintScenery();
  if (ctx.dev?.flat) startFlat();
  else start3d();
  loop();

  function size() {
    return ctx.size();
  }

  function paintScenery() {
    const { w, h } = size();
    const sw = Math.round(w * 1.12);
    const sh = Math.round(h * 1.06);
    const mine = ++skyToken;
    ctx.backdrop.paint(`dock:${ctx.time}:${sw}x${sh}`, sw, sh, () => paintDock({ time: ctx.time, width: sw, height: sh })).then((canvas) => {
      if (!alive || mine !== skyToken) return;
      sky.replaceChildren(canvas);
    });
    truss.innerHTML = paintTruss({ time: ctx.time, width: w, height: h, mirror: trussRight });
  }

  function freshCanvas() {
    const canvas = document.createElement('canvas');
    canvas.className = 'sm-dock';
    canvas.setAttribute('aria-hidden', 'true');
    holder.replaceChildren(canvas);
    return canvas;
  }

  function useRenderer(next) {
    renderer?.destroy();
    renderer = next;
    const { w, h } = size();
    renderer.resize(w, h);
    renderer.update(state, spec);
    ctx.screen.dataset.dock = renderer.mode;
    truss.hidden = renderer.mode !== '3d';
  }

  function startFlat() {
    useRenderer(createFlatDock(freshCanvas(), { spec }));
  }

  function start3d() {
    const mine = ++token;
    startFlat();
    if (!webglOk()) return;
    import('../dock-view.js').then((mod) => {
      if (!alive || mine !== token || done) return;
      try {
        const view = mod.createDockView(freshCanvas(), {
          time: ctx.time,
          spec,
          onLost() {
            if (!alive) return;
            token += 1;
            startFlat();
            wake.hidden = false;
          },
        });
        useRenderer(view);
      } catch {
        startFlat();
        wake.hidden = false;
      }
    }).catch(() => {
      if (alive && mine === token) {
        startFlat();
        wake.hidden = false;
      }
    });
  }

  function paintLamps() {
    const guide = dockGuide(state, spec);
    for (const kind of LAMPS) lamps[kind].classList.toggle('is-on', Boolean(guide[kind]));
  }

  function loop(now = 0) {
    raf = requestAnimationFrame(loop);
    if (paused || done) {
      last = 0;
      return;
    }
    const dt = last ? clampFrame(now - last) / 1000 : 1 / 60;
    last = now;
    const out = advanceDock(state, spec, dt);
    state = out.state;
    if (out.lit) ctx.sounds.lantern();
    if (out.eased) {
      ctx.sounds.easeBack();
      pulse(lamps.gentle, 'is-call');
    }
    renderer?.update(state, spec);
    const { w, h } = size();
    sky.style.transform = `translate3d(${dockParallax(state.angle, w)}px, 0, 0)`;
    if (renderer?.mode === '3d') fadeTruss(w, h);
    paintLamps();
    if (waitShown && now - waitShown > 1400) {
      feather.classList.remove('is-on');
      waitShown = 0;
    }
    if (out.status === 'soft') {
      done = true;
      cancelAnimationFrame(raf);
      raf = 0;
      const { w: sw, h: sh } = size();
      ctx.solved([sw * 0.2, sh * 0.5]);
    }
  }

  /** The truss steps back (opacity only) whenever the ring passes behind it. */
  function fadeTruss(w, h) {
    const port = portOnScreen(state, spec, w, h);
    const box = trussBox(w, h, trussRight);
    const pad = port ? port.r : 0;
    const behind = Boolean(port) && port.x + pad > box.x && port.x - pad < box.x + box.w && port.y + pad > box.y && port.y - pad < box.y + box.h;
    if (behind === trussDim) return;
    trussDim = behind;
    truss.classList.toggle('is-dim', behind);
  }

  function onThrust(control) {
    if (done) return;
    ctx.acted();
    if (state.ease) {
      pulse(buttons[control], 'is-bump');
      return;
    }
    state = tapThruster(state, control, spec);
    ctx.sounds.thrust();
    feather.classList.remove('is-on');
  }

  return {
    kind: 'dock',
    backdrop: () => null,
    light() {
      const { w, h } = size();
      const [x, y] = lightFor(ctx.time, [0.2, 0.16], 0.72);
      return [w * 0.5 + (x - 0.5) * w * 1.12, y * h * 1.06];
    },
    hint() {
      const hint = dockHint(state, spec);
      if (hint === 'wait') {
        markHint([lamps.gentle]);
        feather.classList.add('is-on');
        waitShown = performance.now();
        return true;
      }
      markHint([buttons[hint]]);
      return true;
    },
    resize() {
      const { w, h } = size();
      renderer?.resize(w, h);
      renderer?.update(state, spec);
      paintScenery();
    },
    pause() {
      paused = true;
      cancelAnimationFrame(raf);
      raf = 0;
    },
    resume() {
      if (!paused) return;
      paused = false;
      last = 0;
      if (alive && !done && !raf) loop();
    },
    destroy() {
      alive = false;
      token += 1;
      cancelAnimationFrame(raf);
      raf = 0;
      renderer?.destroy();
      renderer = null;
      ctx.tray.classList.remove('is-pad');
      delete ctx.screen.dataset.dock;
    },
  };
}
