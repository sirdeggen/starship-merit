import { bindPress, hushPointers } from '../../press.js';
import { STATION_ICON, icon, pinSvg } from './art.js';
import {
  CREW,
  VOYAGES,
  bridgeTime,
  completeAll,
  isPlayable,
  missionById,
  nextJob,
  prerequisitesFor,
  timeOf,
  voyageDone,
  voyageMissions,
  watchPick,
} from './catalog.js';
import './game.css';
import { PAIR_SAY, currentLine as lineFor, linesAhead } from './lines.js';
import { lightFor, paintBeam, paintDock, paintHull, paintRoom } from './painting.js';
import {
  SAVE_KEY,
  completeMission,
  emptyProgress,
  keepWatch,
  loadProgress,
  saveProgress,
  setPair,
} from './progress.js';
import { createSounds } from './sounds.js';
import { createSpeech } from './speech.js';
import { createBackdrop } from './views/backdrop.js';
import { createChartView } from './views/chart-view.js';
import { clearHints, el } from './views/common.js';
import { createDockMission } from './views/dock-mission.js';
import { createFlowView } from './views/flow-view.js';
import { createLog } from './views/log.js';
import { createScienceView } from './views/science-view.js';
import { showBridge, showCrew, showDeck, showMerit, showStation, showVoyage } from './views/ship.js';
import { createWalkView } from './views/walk-view.js';

const KINDS = {
  flow: createFlowView,
  chart: createChartView,
  sort: createScienceView,
  count: createScienceView,
  order: createScienceView,
  odd: createScienceView,
  pattern: createScienceView,
  walk: createWalkView,
  dock: createDockMission,
};

const IDLE_MS = 14000;
const IDLE_AGAIN_MS = 20000;

export function mount(root, { audio, onHome }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const speech = createSpeech(audio);
  const sounds = createSounds(audio);
  const dev = devOptions();
  let alive = true;
  let progress = loadProgress();
  let view = 'bridge';
  let stationId = 'engineering';
  let mission = null;
  let crewDone = true;
  let step = 0;
  let kindView = null;
  let merit = null;
  let voyageShown = null;
  let watchRun = null;
  let resting = false;
  let spoke = '';
  let aheadKey = '';
  let lastAct = performance.now();
  let lastIdle = 0;
  let lastSize = '';
  let resizeTimer = 0;
  let celebration = 0;
  const timers = new Set();
  const viewTimers = new Set();

  root.innerHTML = `
    <section class="screen sm" data-game="starship-merit" data-ready="0" aria-label="Starship Merit">
      <header class="sm-bar">
        <button class="home-btn" type="button" aria-label="Home">${icon('home')}</button>
        <button class="sm-icon sm-back" type="button" aria-label="Back" hidden>${icon('back')}</button>
        <div class="sm-mid"></div>
        <button class="sm-icon sm-speak" type="button" aria-label="Read aloud">${icon('speaker')}</button>
        <button class="sm-icon sm-book" type="button" aria-label="Merit log">${icon('book')}</button>
      </header>
      <div class="sm-main">
        <div class="sm-stage">
          <div class="sm-backlayer"></div>
          <div class="sm-scene"></div>
          <div class="sm-fx"></div>
        </div>
        <div class="sm-tray"></div>
      </div>
    </section>
  `;

  const screen = root.querySelector('.sm');
  const backBtn = screen.querySelector('.sm-back');
  const mid = screen.querySelector('.sm-mid');
  const stage = screen.querySelector('.sm-stage');
  const scene = screen.querySelector('.sm-scene');
  const fx = screen.querySelector('.sm-fx');
  const tray = screen.querySelector('.sm-tray');
  const backdrop = createBackdrop(screen.querySelector('.sm-backlayer'));

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function button(className, label, picture, fn, options) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.setAttribute('aria-label', label);
    node.innerHTML = picture;
    bindPress(node, (event) => {
      audio.unlockFromGesture();
      if (resting) return;
      fn(event);
    }, options);
    return node;
  }

  function size() {
    return { w: Math.max(1, Math.round(stage.clientWidth)), h: Math.max(1, Math.round(stage.clientHeight)) };
  }

  /** A line is a string (the ship's voice) or { text, who } parts; see lines.js. */
  function say(line) {
    speech.speak(line);
  }

  const shell = {
    get progress() {
      return progress;
    },
    screen,
    stage,
    scene,
    fx,
    tray,
    backdrop,
    sounds,
    reduced,
    button,
    size,
    say,
    speak: say,
    showBack(key, painter) {
      const { w, h } = size();
      backdrop.show(key, w, h, painter);
    },
    openStation,
    openDeck,
    openMission: (id) => openMission(id),
    goBridge,
    startWatch,
    togglePair,
    afterMerit,
    closeLog,
    prepareAhead,
  };
  const log = createLog(shell);

  bindPress(screen.querySelector('.home-btn'), () => {
    audio.unlockFromGesture();
    speech.cancel();
    onHome();
  });
  bindPress(backBtn, () => {
    audio.unlockFromGesture();
    if (resting) return;
    goBack();
  });
  bindPress(screen.querySelector('.sm-speak'), () => {
    audio.unlockFromGesture();
    speech.speak(currentLine());
  });
  bindPress(screen.querySelector('.sm-book'), () => {
    audio.unlockFromGesture();
    if (resting) return;
    if (log.open) closeLog();
    else openLog();
  });
  const onAnyDown = () => {
    audio.unlockFromGesture();
    lastAct = performance.now();
  };
  screen.addEventListener('pointerdown', onAnyDown, true);
  const onVisible = () => {
    if (document.hidden) kindView?.pause?.();
    else if (!log.open) kindView?.resume?.();
  };
  document.addEventListener('visibilitychange', onVisible);
  const idleTimer = setInterval(idleHint, 1000);

  const afterFirst = import.meta.env.DEV ? applyDev() : null;
  render();
  afterFirst?.();
  screen.dataset.ready = '1';

  const resizeObs = window.ResizeObserver ? new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(onResize, 150);
  }) : null;
  resizeObs?.observe(stage);
  lastSize = sizeKey();

  return {
    destroy() {
      alive = false;
      speech.destroy();
      clearInterval(idleTimer);
      clearTimeout(resizeTimer);
      for (const id of timers) clearTimeout(id);
      timers.clear();
      kindView?.destroy();
      kindView = null;
      resizeObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      screen.removeEventListener('pointerdown', onAnyDown, true);
      backdrop.destroy();
      if (import.meta.env.DEV) delete window.__merit;
      if (screen.isConnected) screen.remove();
    },
  };

  /* ------------------------------------------------------------ dev hooks */

  function devOptions() {
    if (!import.meta.env.DEV) return {};
    try {
      const params = new URLSearchParams(window.location.search);
      return { merit: params.get('merit'), flat: params.get('dock') === 'flat' };
    } catch {
      return {};
    }
  }

  function withDone(ids, extras = {}) {
    let next = emptyProgress();
    for (const id of ids) next = completeMission(next, id).progress;
    if (extras.pair) next = setPair(next, true);
    return next;
  }

  function applyDev() {
    const mode = dev.merit;
    if (!mode) return null;
    if (mode === 'fresh') progress = emptyProgress();
    else if (mode === 'v1save') {
      const old = { v: 1, done: ['day-one', 'spare-loop', 'aurora-dock', 'night-watch', 'harbor-dock', 'debris-field'], log: [], rank: 'ensign', stations: ['engineering', 'docking', 'navigation'], pins: ['cadet', 'ensign'], bridge: false };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(old));
      } catch {
        // Storage may be off in this browser.
      }
      progress = loadProgress();
      return null;
    } else if (mode === 'log') {
      progress = withDone(completeAll());
      saveProgress(progress);
      return () => openLog(progress.log.findIndex((entry) => entry.id === 'debris-field'));
    } else if (mode === 'rank' || mode === 'bridge') progress = withDone(['day-one', 'spare-loop', 'aurora-dock', 'debris-field', 'twin-suns']);
    else if (mode === 'pair') progress = withDone(prerequisitesFor('daddy-loop'), { pair: true });
    else if (/^voyage-[1-4]$/.test(mode)) {
      const at = Number(mode.slice(-1)) - 1;
      const ids = VOYAGES.slice(0, at).flatMap((voyage) => voyageMissions(voyage.id).map((item) => item.id));
      progress = withDone(completeAll().filter((id) => ids.includes(id)));
      const first = voyageMissions(VOYAGES[at].id)[0].id;
      progress = withDone([...progress.done, ...prerequisitesFor(first).filter((id) => !progress.done.includes(id))]);
    } else if (mode === 'captain') {
      progress = withDone(completeAll().filter((id) => id !== 'captains-chair'));
      view = 'deck';
    } else if (mode === 'captain-done') {
      progress = withDone(completeAll());
      view = 'deck';
    } else if (missionById(mode)) {
      progress = withDone(prerequisitesFor(mode), { pair: progress.pair });
      mission = missionById(mode);
      stationId = mission.station;
      crewDone = true;
      view = 'mission';
    }
    saveProgress(progress);
    return null;
  }

  /* ---------------------------------------------------------------- lines */

  function lineState() {
    return {
      view,
      progress,
      stationId,
      mission,
      crewDone,
      step,
      merit,
      voyageShown,
      watchRun,
      log: log.open ? { open: true, line: log.line(), around: log.around() } : null,
    };
  }

  function currentLine() {
    return lineFor(lineState());
  }

  function speakIfNew(force = false) {
    const key = `${view}:${mission?.id || ''}:${crewDone}:${step}:${stationId}:${progress.rank}:${log.open}:${log.index}`;
    if (key === spoke && !force) return;
    spoke = key;
    speech.speak(currentLine());
  }

  /** Have the voice make what this screen will likely say next, before the tap. */
  function prepareAhead() {
    if (!alive) return;
    const lines = linesAhead(lineState());
    const key = JSON.stringify(lines);
    if (key === aheadKey) return;
    aheadKey = key;
    speech.prepare(lines);
  }

  /* ----------------------------------------------------------- navigation */

  function goBack() {
    if (log.open) {
      closeLog();
      return;
    }
    if (view === 'mission') {
      if (watchRun) {
        watchRun = null;
        view = 'deck';
      } else if (mission.station === 'bridge') view = 'deck';
      else {
        stationId = mission.station;
        view = 'station';
      }
    } else if (view === 'merit' || view === 'voyage') {
      if (merit?.mission && !merit.watch && merit.mission.station !== 'bridge') {
        stationId = merit.mission.station;
        view = 'station';
      } else view = merit?.mission?.station === 'bridge' || merit?.watch ? 'deck' : 'bridge';
    } else view = 'bridge';
    render();
  }

  function goBridge() {
    view = 'bridge';
    watchRun = null;
    render();
  }

  function openStation(id) {
    stationId = id;
    view = 'station';
    render();
  }

  function openDeck() {
    view = 'deck';
    render();
  }

  function openMission(id, { skipCrew = false } = {}) {
    const found = missionById(id);
    if (!found) return;
    if (!progress.done.includes(id) && !isPlayable(progress.done, id)) return;
    mission = found;
    stationId = found.station;
    crewDone = skipCrew || !found.crew || Boolean(watchRun);
    step = 0;
    view = 'mission';
    render();
  }

  function togglePair() {
    progress = setPair(progress, !progress.pair);
    saveProgress(progress);
    sounds.hello();
    say(progress.pair ? PAIR_SAY.on : PAIR_SAY.off);
    render();
  }

  function startWatch() {
    const ids = watchPick(progress.done, progress.watch);
    if (!ids.length) return;
    watchRun = { ids, index: 0 };
    openMission(ids[0], { skipCrew: true });
  }

  function afterMerit(info) {
    if (info.voyage) {
      voyageShown = info.voyage;
      view = 'voyage';
      sounds.voyage();
      render();
      return;
    }
    const next = nextJob(progress.done);
    if (next) openMission(next);
    else goBridge();
  }

  function openLog(at) {
    if (log.open) return;
    kindView?.pause?.();
    log.show(at ?? progress.log.length - 1);
    backBtn.hidden = false;
    hushPointers(400);
    speakIfNew();
    prepareAhead();
  }

  function closeLog() {
    if (!log.open) return;
    log.hide();
    kindView?.resume?.();
    backBtn.hidden = view === 'bridge';
    hushPointers(400);
    spoke = '';
    speakIfNew();
    prepareAhead();
  }

  /* --------------------------------------------------------------- render */

  function forget(id) {
    clearTimeout(id);
    timers.delete(id);
  }

  function clearStage() {
    kindView?.destroy();
    kindView = null;
    for (const id of viewTimers) forget(id);
    viewTimers.clear();
    if (celebration) forget(celebration);
    celebration = 0;
    resting = false;
    stage.classList.remove('is-resting');
    scene.replaceChildren();
    fx.replaceChildren();
    tray.replaceChildren();
    tray.className = 'sm-tray';
  }

  function paintHeader() {
    backBtn.hidden = view === 'bridge' && !log.open;
    mid.replaceChildren();
    if (view === 'mission' && mission) {
      const cap = el('button', 'sm-caption');
      cap.type = 'button';
      const subject = mission.kind === 'medley' ? mission.steps[step] : mission;
      const title = mission.kind === 'medley' ? `${mission.title} · ${step + 1} of ${mission.steps.length}` : mission.title;
      const cue = !crewDone ? `${mission.crew.name} helps on this job.` : subject.cue;
      cap.innerHTML = `<span class="sm-capicon">${icon(STATION_ICON[mission.station])}</span><span class="sm-captext"><b>${title}</b><span>${cue}</span></span>`;
      cap.setAttribute('aria-label', `${title}. ${cue}`);
      bindPress(cap, () => {
        audio.unlockFromGesture();
        speech.speak(currentLine());
      });
      mid.append(cap);
      return;
    }
    const pins = el('div', 'sm-pins', progress.pins.map((rank) => pinSvg(rank)).join(''));
    mid.append(pins);
  }

  function render() {
    if (!alive) return;
    if (log.open) log.hide();
    clearStage();
    screen.dataset.view = view;
    screen.dataset.time = view === 'mission' && mission ? timeOf(mission) : bridgeTime(progress.rank);
    paintHeader();
    if (view === 'bridge') showBridge(shell);
    else if (view === 'station') showStation(shell, stationId);
    else if (view === 'deck') showDeck(shell);
    else if (view === 'merit') showMerit(shell, merit);
    else if (view === 'voyage') showVoyage(shell, voyageShown);
    else if (view === 'mission') renderMission();
    hushPointers(view === 'merit' || view === 'voyage' ? 700 : 400);
    speakIfNew();
    prepareAhead();
    exposeDev();
  }

  function renderMission() {
    if (!crewDone) {
      const { w, h } = size();
      const time = timeOf(mission);
      backdrop.show(`crew:${mission.station}:${time}:${w}x${h}`, w, h, () => roomFor(mission.station, time, w, h, crewRect(w, h)));
      showCrew(shell, mission, () => {
        crewDone = true;
        sounds.hello();
        render();
      });
      return;
    }
    mountKind();
  }

  function subjectFor() {
    if (mission.kind !== 'medley') return mission;
    const part = mission.steps[step];
    return { ...part, id: `${mission.id}:${step}`, crew: CREW[part.who] };
  }

  function mountKind() {
    const subject = subjectFor();
    const time = timeOf(mission);
    const ctx = {
      mission: subject,
      pair: progress.pair,
      reduced,
      time,
      screen,
      stage,
      scene,
      tray,
      fx,
      sounds,
      backdrop,
      dev,
      button,
      size,
      say,
      later(fn, ms) {
        const id = later(() => {
          viewTimers.delete(id);
          fn();
        }, ms);
        viewTimers.add(id);
        return id;
      },
      acted() {
        lastAct = performance.now();
        clearHints(screen);
      },
      solved(point) {
        solvedAt(point);
      },
    };
    kindView = KINDS[subject.kind](ctx);
    const back = kindView.backdrop?.();
    if (back) {
      const { w, h } = size();
      backdrop.show(back.key, w, h, back.paint);
    } else backdrop.clear();
    if (mission.kind === 'medley') {
      const row = el('div', 'sm-steps', mission.steps.map((item, i) => `<i class="${i < step ? 'is-done' : i === step ? 'is-now' : ''}">${stepFace(item.who)}</i>`).join(''));
      tray.append(row);
    }
    tray.append(button('sm-tap sm-hintbtn', 'Hint', icon('hint'), () => {
      lastAct = performance.now();
      clearHints(screen);
      if (kindView?.hint?.()) sounds.hint();
    }));
    requestAnimationFrame(() => kindView?.resize?.());
  }

  function stepFace(who) {
    return `<span>${icon(STATION_ICON[CREW[who].station])}</span>`;
  }

  /* --------------------------------------------------------- celebrations */

  /** Light breaks through onto what she just fixed, then the merit page (or the next post). */
  function solvedAt(point) {
    if (resting) return;
    resting = true;
    stage.classList.add('is-resting');
    const { w, h } = size();
    const job = mission;
    const time = timeOf(job);
    const [lx, ly] = lightFor(time, [0.2, 0.14], 0.8);
    const from = kindView?.light?.() || [lx * w, ly * h];
    const to = point || [w / 2, h / 2];
    fx.insertAdjacentHTML('beforeend', paintBeam({ time, width: w, height: h, from, to, reduced, id: 'tksb' }));
    sounds.done(job.kind === 'medley' ? job.steps[step].kind : job.kind);
    const wait = reduced ? 500 : 1300;
    if (job.kind === 'medley' && step < job.steps.length - 1) {
      const next = step + 1;
      celebration = later(() => {
        celebration = 0;
        if (mission !== job || view !== 'mission') return;
        step = next;
        sounds.step();
        render();
      }, wait);
      return;
    }
    const outcome = recordSolve(job);
    celebration = later(() => {
      celebration = 0;
      showOutcome(outcome);
    }, wait);
  }

  /** The finished job is saved at once, so leaving during the light never loses it. */
  function recordSolve(job) {
    if (watchRun) {
      const run = watchRun;
      if (run.index + 1 < run.ids.length) return { job, run, watchNext: run.ids[run.index + 1] };
      progress = keepWatch(progress);
      saveProgress(progress);
      return { job, run, watchDone: true };
    }
    const before = progress;
    const result = completeMission(progress, job.id);
    progress = result.progress;
    saveProgress(progress);
    const justDone = job.voyage && !voyageDone(before.done, job.voyage) && voyageDone(progress.done, job.voyage);
    return { job, merit: { mission: job, rankedUp: result.rankedUp, voyage: justDone ? job.voyage : null, added: result.added } };
  }

  function showOutcome(outcome) {
    if (outcome.watchNext) {
      if (watchRun !== outcome.run) return;
      watchRun.index += 1;
      openMission(outcome.watchNext, { skipCrew: true });
      return;
    }
    if (outcome.watchDone) {
      if (watchRun === outcome.run) watchRun = null;
      merit = { mission: outcome.job, watch: true };
      view = 'merit';
      sounds.voyage();
      render();
      return;
    }
    merit = outcome.merit;
    view = 'merit';
    if (merit.rankedUp) sounds.rankUp();
    render();
  }

  /* ---------------------------------------------------------------- misc */

  function idleHint() {
    if (!alive || view !== 'mission' || !crewDone || log.open || resting || !kindView || document.hidden) return;
    const now = performance.now();
    if (now - lastAct < IDLE_MS || now - lastIdle < IDLE_AGAIN_MS) return;
    lastIdle = now;
    kindView.hint?.();
  }

  function sizeKey() {
    const { w, h } = size();
    return `${w}x${h}`;
  }

  function onResize() {
    if (!alive) return;
    const key = sizeKey();
    if (key === lastSize) return;
    lastSize = key;
    if (view === 'mission' && kindView) {
      const back = kindView.backdrop?.();
      if (back) {
        const { w, h } = size();
        backdrop.show(back.key, w, h, back.paint);
      }
      kindView.resize?.();
      if (log.open) log.resize();
      return;
    }
    const reopen = log.open ? log.index : null;
    render();
    if (reopen !== null) openLog(reopen);
  }

  function exposeDev() {
    if (!import.meta.env.DEV) return;
    window.__merit = {
      view,
      rank: progress.rank,
      mission: mission?.id || null,
      step,
      crewDone,
      pins: [...progress.pins],
      done: progress.done.length,
      pair: progress.pair,
      log: log.open,
      solve() {
        if (view !== 'mission' || !crewDone) return false;
        if (mission.kind === 'medley') step = mission.steps.length - 1;
        solvedAt(null);
        return true;
      },
      hint: () => kindView?.hint?.() ?? false,
      voice: () => speech.status(),
      line: () => currentLine(),
    };
  }
}

/** Where the crewmate's bust and nameplate stand (kept in step with .sm-crew in game.css). */
function crewRect(w, h) {
  const ring = Math.min(250, 0.44 * Math.min(w, h)) + 24;
  const wide = Math.max(ring, 300);
  const tall = ring + 14 + 120;
  return { x: (w - wide) / 2, y: (h - tall) / 2, w: wide, h: tall };
}

/** The painted room behind a crewmate's hello, matching the job's station. */
function roomFor(stationId, time, w, h, avoid) {
  if (stationId === 'navigation' || stationId === 'science') return paintRoom({ room: stationId, time, width: w, height: h, avoid });
  if (stationId === 'spacewalk') return paintHull({ time, width: w, height: h, layer: 'back' });
  if (stationId === 'docking' || stationId === 'bridge') return paintDock({ time, width: w, height: h });
  return paintRoom({ room: 'engineering', time, width: w, height: h, avoid });
}
