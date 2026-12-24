// mount(root, { audio, onHome }): the shell. One stage, one screen at a time, an iris between them, one save.
import './game.css';
import { hushPointers } from '../../press.js';
import { createSpeech } from './speech.js';
import { createSounds } from './sounds.js';
import { loadSave, writeSave, freshSave, hasProgress, SAVE_KEY } from './save.js';
import { h } from './ui.js';
import { icon } from './icons.js';
import { SCREENS } from './screens/index.js';
import { installTestHook } from './testhook.js';
import { flow } from './flow.js';
import { isCompact, uiScale } from './layout.js';

export function mount(root, { audio, onHome }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const stage = h('div', { class: `stage${reduced ? ' reduced' : ''}` });
  const probe = h('div', { style: { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', inset: 0, paddingTop: 'env(safe-area-inset-top)', paddingRight: 'env(safe-area-inset-right)', paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'env(safe-area-inset-left)' } });
  stage.append(probe); root.append(stage);
  const speech = createSpeech(audio); const sounds = createSounds(audio);
  const env = {
    stage, audio, speech, sounds, reduced, onHome, S: loadSave(), screen: null, settled: false, saved: true, busyUntil: 0, nav: 0, moves: 0, dpr: Math.min(2, window.devicePixelRatio || 1), ending: false,
    size() { const r = stage.getBoundingClientRect(); const cs = getComputedStyle(probe); const n = (k) => parseFloat(cs[k]) || 0; return { w: Math.round(r.width), h: Math.round(r.height), inset: { top: n('paddingTop'), right: n('paddingRight'), bottom: n('paddingBottom'), left: n('paddingLeft') } }; },
  };
  let saveTimer = 0;
  env.update = (fn, { now = true } = {}) => { fn(env.S); env.saved = false; if (now) env.flush(); else { clearTimeout(saveTimer); saveTimer = setTimeout(env.flush, 250); } };
  env.flush = () => { clearTimeout(saveTimer); writeSave(env.S); env.saved = true; };
  env.reset = () => { const keep = { settings: env.S.settings, shelf: env.S.free.shelf, sketch: env.S.free.sketch }; env.S = freshSave(); env.S.settings = keep.settings; env.S.free.shelf = keep.shelf; env.S.free.sketch = keep.sketch; env.hellos = null; env.sessionChapters = 0; env.pauseSaid = false; env.restCounted = null; env.flush(); };
  env.say = (line) => { if (env.S.settings.voice && env.S.settings.sound) { try { speech.speak(line); } catch { /* voice never stops the game */ } } };
  env.hush = () => speech.cancel();
  env.setSound = (on) => { env.update((s) => { s.settings.sound = on; }); sounds.setEnabled(on); env.bedOn = false; if (!on) env.hush(); const k = env.soundKey; if (k?.isConnected) { k.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); const lens = k.querySelector('.lens'); if (lens) lens.innerHTML = icon(on ? 'sound' : 'soundOff', 34); } };
  sounds.setEnabled(env.S.settings.sound);
  flow(env);

  // iris: a cream porthole that closes and opens between scenes
  const iris = h('div', { class: 'iris' }); stage.append(iris);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
  function anim(ms, step) { return new Promise((res) => { const t0 = performance.now(); const tick = () => { const t = Math.min(1, (performance.now() - t0) / ms); step(t); if (t >= 1) res(); else setTimeout(tick, 16); }; tick(); }); }
  const draw = (r) => { iris.style.display = r > 4000 ? 'none' : 'block'; iris.style.background = `radial-gradient(circle at 50% 50%, transparent 0, transparent ${r}px, #F4E9CE ${r}px, #F4E9CE ${r + 14}px, #0A1030 ${r + 14}px, #0A1030 ${r + 17}px, #05081C ${r + 17}px)`; };
  draw(9999); const maxR = () => Math.hypot(env.size().w, env.size().h) / 2 + 40;
  async function close() { if (env.reduced) { iris.style.display = 'block'; iris.style.background = '#05081C'; iris.style.opacity = '0'; await anim(150, (t) => { iris.style.opacity = String(t); }); return; } await anim(380, (t) => draw(maxR() * (1 - ease(t)))); }
  async function open() { if (env.reduced) { await anim(150, (t) => { iris.style.opacity = String(1 - t); }); iris.style.display = 'none'; iris.style.opacity = '1'; return; } await anim(380, (t) => draw(maxR() * ease(t))); draw(9999); }

  let observer;
  const syncShape = () => { const { w, h: hh } = env.size(); stage.classList.toggle('compact', isCompact(w, hh)); stage.style.setProperty('--u', String(uiScale(w, hh))); };
  syncShape();
  env.go = async (name, props = {}, { instant = false } = {}) => {
    const mine = ++env.nav; env.settled = false; env.hush();
    if (env.screen && !instant) await close();
    if (mine !== env.nav) return;
    const old = env.screen; if (old && old.name !== name && old.name !== 'confirm') env.prev = { name: old.name, props: old.props };
    if (old) { try { old.destroy?.(); } catch { /* ignore */ } old.el.remove(); }
    const make = SCREENS[name]; const made = make(env, props); made.name = name; made.props = props;
    env.screen = made; stage.insertBefore(made.el, iris);
    env.hushUntil = Infinity;
    if (!instant || !old) hushPointers(400);
    if (old && !instant) await open();
    const settle = () => { if (env.hushUntil === Infinity && mine === env.nav) env.hushUntil = performance.now() + 430; };
    requestAnimationFrame(() => setTimeout(settle, 0)); setTimeout(settle, 1400);
    setTimeout(() => { if (mine === env.nav) env.settled = true; }, instant && old ? 30 : 430);
  };
  stage.addEventListener('pointerdown', () => { env.busyUntil = performance.now() + 380; env.sounds.unlock?.(); if (!env.bedOn && env.S.settings.sound && !document.hidden) { env.bedOn = true; env.sounds.bed(true); } }, { capture: true, passive: true });
  observer = new ResizeObserver(() => { syncShape(); env.screen?.resize?.(); if (env.mode === 'book') env.resizeBook?.(); });
  observer.observe(stage);
  const onVis = () => { stage.classList.toggle('hidden', document.hidden); if (document.hidden) { env.flush(); env.sounds.bed(false); env.bedOn = false; } };
  document.addEventListener('visibilitychange', onVis); window.addEventListener('pagehide', env.flush);
  const q = new URLSearchParams(location.search); const at = q.get('at');
  if (import.meta.env.DEV && at && SCREENS[at]) { env.flush = () => {}; env.go(at, Object.fromEntries(q)); } else env.go('title');
  installTestHook(env);
  return { destroy() { observer.disconnect(); document.removeEventListener('visibilitychange', onVis); env.flush(); stage.remove(); } };
}
