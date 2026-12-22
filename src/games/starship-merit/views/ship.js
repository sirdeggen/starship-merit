import { STATION_ICON, hourChip, icon, jobIcon, pairIcon, stampSvg } from '../art.js';
import {
  CREW,
  LOCK_SAY,
  STATIONS,
  VOYAGES,
  bridgeTime,
  isPlayable,
  jobsBeforeHome,
  missionById,
  nextJob,
  nextVoyage,
  stationMissions,
  timeOf,
  voyageById,
  voyageDone,
} from '../catalog.js';
import { AUDREY, CREW_COLOR, whoId } from '../crew.js';
import { crewPortrait } from '../faces.js';
import { CHAIR_FIRST_SAY, creditLine, hasLivePart, moreJobsLine, postLine } from '../lines.js';
import {
  bridgeLayout,
  deckLayout,
  lightFor,
  paintBeam,
  paintBridge,
  paintComet,
  paintDeck,
  paintDrift,
  paintHull,
  paintRoom,
  paintWindow,
  pinSvg,
  shipToy,
} from '../painting.js';
import { el, pulse } from './common.js';

const RANK_NAME = { cadet: 'Cadet', ensign: 'Ensign', lieutenant: 'Lieutenant', commander: 'Commander', captain: 'Captain' };

/** Audrey first, then the crew: the row of faces on the voyage card and the night watch. */
const EVERYONE = [AUDREY.id, ...Object.keys(CREW)];

const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);

function lockReason(done, mission) {
  if (!isPlayable(done, mission.id) && !done.includes(mission.id)) {
    const rank = mission.minRank;
    if (mission.needs?.count && done.length < mission.needs.count) return `${mission.needs.count - done.length} more jobs, then this one opens.`;
    if (mission.after && !done.includes(mission.after)) return `First: ${missionById(mission.after).title}.`;
    if (rank) return `This job opens for ${rank === 'ensign' ? 'an ensign' : `a ${rank}`}.`;
  }
  return 'This job opens later.';
}

/* ------------------------------------------------------------------ bridge */

export function showBridge(shell) {
  const { progress } = shell;
  const { w, h } = shell.size();
  const time = bridgeTime(progress.rank);
  shell.showBack(`bridge:${time}:${w}x${h}`, () => paintBridge({ time, width: w, height: h, layer: 'back' }));
  const toys = el('div', 'sm-toylayer', paintBridge({ time, width: w, height: h, pins: progress.pins, doorOpen: progress.bridge, layer: 'toys' }));
  shell.scene.append(toys);
  const L = bridgeLayout(w, h);
  const door = shell.button('sm-door', progress.bridge ? 'Captain\'s deck' : 'Bridge door', '', () => {
    if (!progress.bridge) {
      shell.sounds.gentle();
      shell.say(LOCK_SAY.bridge);
      pulse(door, 'is-bump');
      return;
    }
    shell.openDeck();
  });
  Object.assign(door.style, { left: `${L.door.x}px`, top: `${L.door.y}px`, width: `${L.door.w}px`, height: `${L.door.h}px` });
  door.classList.toggle('is-open', progress.bridge);
  shell.scene.append(door);
  shell.fx.insertAdjacentHTML('beforeend', paintDrift({ time, width: w, height: h, box: L.window, reduced: shell.reduced }));
  const next = nextJob(progress.done);
  for (const station of STATIONS.filter((item) => item.id !== 'bridge')) {
    const open = progress.stations.includes(station.id);
    const button = shell.button('sm-station', station.label, icon(STATION_ICON[station.id]), () => {
      if (!open) {
        shell.sounds.gentle();
        shell.say(LOCK_SAY[station.id]);
        pulse(button, 'is-bump');
        return;
      }
      shell.openStation(station.id);
    });
    button.classList.toggle('is-locked', !open);
    if (next && missionById(next).station === station.id) button.classList.add('is-next');
    shell.tray.append(button);
  }
  const pair = shell.button('sm-station sm-pair', progress.pair ? 'Two crew' : 'One crew', pairIcon(progress.pair), () => shell.togglePair());
  pair.classList.toggle('is-on', progress.pair);
  pair.setAttribute('aria-pressed', progress.pair ? 'true' : 'false');
  shell.tray.append(pair);
}

/* ----------------------------------------------------------------- station */

function stationBack(shell, stationId, time, w, h) {
  // the job cards fill the room, so its decor keeps to the wall behind them
  const avoid = { x: 16, y: 16, w: w - 32, h: h - 32 };
  if (stationId === 'navigation') return () => paintRoom({ room: 'navigation', time, width: w, height: h, avoid });
  if (stationId === 'science') return () => paintRoom({ room: 'science', time, width: w, height: h, avoid });
  if (stationId === 'spacewalk') return () => paintHull({ time, width: w, height: h, layer: 'back' });
  if (stationId === 'docking') return () => paintWindow({ time, width: w, height: h, layout: 'open', limb: 0.8, id: 'tkbay', frame: 'edge' });
  return () => paintRoom({ room: 'engineering', time, width: w, height: h, avoid });
}

export function showStation(shell, stationId) {
  const { progress } = shell;
  const { w, h } = shell.size();
  const time = bridgeTime(progress.rank);
  shell.showBack(`station:${stationId}:${time}:${w}x${h}`, stationBack(shell, stationId, time, w, h));
  const jobs = stationMissions(stationId);
  const next = nextJob(progress.done, stationId);
  const panel = el('div', 'sm-jobs');
  const cols = Math.max(3, Math.min(5, Math.ceil(Math.sqrt((jobs.length * w) / h))));
  panel.style.setProperty('--cols', cols);
  panel.style.setProperty('--rows', Math.ceil(jobs.length / cols));
  for (const mission of jobs) {
    const done = progress.done.includes(mission.id);
    const open = done || isPlayable(progress.done, mission.id);
    const card = shell.button('sm-card', mission.title, `<span class="sm-cardpic">${jobIcon(mission)}</span><span class="sm-cardname">${mission.title}</span><span class="sm-chip">${hourChip(timeOf(mission))}</span>`, () => {
      if (!open) {
        shell.sounds.gentle();
        shell.say(lockReason(progress.done, mission));
        pulse(card, 'is-bump');
        return;
      }
      shell.openMission(mission.id);
    });
    if (mission.crew || mission.team) card.insertAdjacentHTML('beforeend', `<span class="sm-cardcrew">${crewPortrait(mission.crew?.id || mission.team[0].id)}</span>`);
    if (done) card.insertAdjacentHTML('beforeend', `<span class="sm-stamp">${stampSvg()}</span>`);
    else if (!open) card.insertAdjacentHTML('beforeend', `<span class="sm-stamp sm-lock">${icon('lock')}</span>`);
    card.classList.toggle('is-done', done);
    card.classList.toggle('is-locked', !open);
    card.classList.toggle('is-next', mission.id === next);
    panel.append(card);
  }
  shell.scene.append(panel);
  if (next) {
    const go = shell.button('sm-wide sm-go', 'Next job', `${icon('next')}<span>Next</span>`, () => shell.openMission(next));
    shell.tray.append(go);
  }
}

/* ------------------------------------------------------------ captain's deck */

export function showDeck(shell) {
  const { progress } = shell;
  const { w, h } = shell.size();
  const time = bridgeTime(progress.rank);
  const voyages = VOYAGES.map((voyage) => voyageDone(progress.done, voyage.id));
  shell.showBack(`deck:${time}:${w}x${h}`, () => paintDeck({ time, width: w, height: h, layer: 'back' }));
  shell.scene.append(el('div', 'sm-toylayer', paintDeck({ time, width: w, height: h, voyages, layer: 'toys' })));
  const L = deckLayout(w, h);
  const home = missionById('horizon-home');
  const chair = missionById('captains-chair');
  const homeDone = progress.done.includes(home.id);
  const chairDone = progress.done.includes(chair.id);
  const ready = isPlayable(progress.done, home.id) ? home : isPlayable(progress.done, chair.id) ? chair : null;
  const seat = shell.button('sm-chair', 'Captain\'s chair', '', () => {
    if (ready) shell.openMission(ready.id);
    else if (chairDone) shell.startWatch();
    else {
      shell.sounds.gentle();
      shell.say(moreJobsLine(progress.done));
      pulse(seat, 'is-bump');
    }
  });
  Object.assign(seat.style, { left: `${L.chair.x}px`, top: `${L.chair.y}px`, width: `${Math.max(120, L.chair.w)}px`, height: `${Math.max(120, L.chair.h)}px` });
  seat.classList.toggle('is-ready', Boolean(ready) || chairDone);
  shell.scene.append(seat);
  for (const post of L.posts) {
    const member = CREW[post.id];
    const button = shell.button('sm-post', member.name, crewPortrait(post.id), () => {
      shell.sounds.hello();
      shell.say(postLine(member, progress.log));
      pulse(button, 'is-pop');
    });
    button.style.left = `${post.x}px`;
    button.style.top = `${post.y}px`;
    button.style.setProperty('--ring', CREW_COLOR[post.id]);
    shell.scene.append(button);
  }
  shell.fx.insertAdjacentHTML('beforeend', paintDrift({ time, width: w, height: h, box: L.window, reduced: shell.reduced, seed: 45 }));
  const homeCard = shell.button('sm-wide sm-job', home.title, `${jobIcon(home)}<span>${homeDone ? 'Home' : jobsBeforeHome(progress.done) ? `${jobsBeforeHome(progress.done)} to go` : 'Home'}</span>`, () => {
    if (homeDone || isPlayable(progress.done, home.id)) shell.openMission(home.id);
    else {
      shell.sounds.gentle();
      shell.say(moreJobsLine(progress.done));
    }
  });
  homeCard.classList.toggle('is-next', ready === home);
  homeCard.classList.toggle('is-done', homeDone);
  const chairCard = shell.button('sm-wide sm-job', chair.title, `${icon('chair')}<span>Chair</span>`, () => {
    if (chairDone || isPlayable(progress.done, chair.id)) shell.openMission(chair.id);
    else {
      shell.sounds.gentle();
      shell.say(CHAIR_FIRST_SAY);
    }
  });
  chairCard.classList.toggle('is-next', ready === chair);
  chairCard.classList.toggle('is-done', chairDone);
  shell.tray.append(homeCard, chairCard);
  if (chairDone) shell.tray.append(shell.button('sm-wide sm-job is-next', 'Captain\'s watch', `${icon('watch')}<span>Watch</span>`, () => shell.startWatch()));
}

/* -------------------------------------------------------------- crew intro */

export function showCrew(shell, mission, onGo) {
  const member = mission.crew;
  const card = shell.button('sm-crew', member.name, `<span class="sm-crewbust">${crewPortrait(member.id, { frame: 'card' })}</span>`
    + `<span class="sm-nameplate"><b>${member.name}</b><span>${capital(member.job)}</span>${shell.progress.pair && hasLivePart(mission) ? `<em>The grown-up plays ${member.name}.</em>` : ''}</span>`, onGo);
  card.style.setProperty('--ring', CREW_COLOR[member.id]);
  shell.scene.append(card);
  shell.tray.append(shell.button('sm-wide sm-go', 'Start', `${icon('play')}<span>Start</span>`, onGo));
}

/* ------------------------------------------------------------------- merit */

function creditRows(credits, shell) {
  const list = el('div', 'sm-credits');
  for (const credit of credits) {
    const row = shell.button('sm-credit', credit.name, `<span class="sm-face">${crewPortrait(whoId(credit.name))}</span><span class="sm-words"><b>${credit.name}</b><span>${credit.work}</span></span>`, () => shell.say(creditLine(credit)));
    list.append(row);
  }
  return list;
}

/** A whole crew on one page: a row of faces, and the line of whoever was tapped (Audrey first). */
function creditFaces(credits, shell) {
  const box = el('div', 'sm-credits is-faces');
  const row = el('div', 'sm-facerow');
  const line = el('p', 'sm-creditline');
  const buttons = [];
  const pick = (credit, button) => {
    for (const other of buttons) other.classList.toggle('is-on', other === button);
    line.innerHTML = `<b>${credit.name}</b><span>${credit.work}</span>`;
  };
  for (const credit of credits) {
    const button = shell.button('sm-facebtn', credit.name, `<span class="sm-face">${crewPortrait(whoId(credit.name))}</span><span class="sm-firstname">${credit.name}</span>`, () => {
      pick(credit, button);
      shell.say(creditLine(credit));
    });
    buttons.push(button);
    row.append(button);
  }
  const audrey = credits.findIndex((credit) => whoId(credit.name) === AUDREY.id);
  const first = audrey >= 0 ? audrey : 0;
  if (credits[first]) pick(credits[first], buttons[first]);
  box.append(row, line);
  return box;
}

/** Where the sun or moon sits on a plain merit page: high, above the card, never under it. */
function meritLight(time) {
  if (time === 'dusk') return [0.8, 0.14];
  if (time === 'moon') return [0.2, 0.16];
  return [0.2, 0.14];
}

/**
 * The thank-you page: the sky at the job's hour, light breaking through onto a paper page that
 * names each person for their own work. A rank-up paints the new horizon high in the window
 * and crossfades to the new rank's hour (the captain's sunrise over the limb) above a low card.
 */
export function showMerit(shell, info) {
  const { w, h } = shell.size();
  const { mission } = info;
  const from = info.watch ? 'moon' : timeOf(mission);
  const to = info.rankedUp ? bridgeTime(shell.progress.rank) : null;
  const rank = Boolean(to);
  const sky = (time, id) => (rank
    ? paintWindow({ time, width: w, height: h, moon: [0.2, 0.14], limb: 0.3, id, frame: true, stationScale: 0.8 })
    : paintWindow({ time, width: w, height: h, moon: [0.2, 0.16], limb: 0.8, id, frame: true, light: meritLight(time) }));
  const shape = rank ? 'rank' : 'plain';
  shell.showBack(`merit:${from}:${shape}:${w}x${h}`, () => sky(from, 'mw1'));
  const lightTime = to || from;
  const [lx, ly] = rank ? lightFor(lightTime, [0.2, 0.14], 0.3) : meritLight(lightTime);
  if (to) {
    const dawn = el('div', `tk-dawn${shell.reduced ? ' tk-still' : ''}`);
    shell.scene.prepend(dawn);
    shell.backdrop.paint(`merit:${to}:${shape}:${w}x${h}`, w, h, () => sky(to, 'mw2')).then((canvas) => {
      if (dawn.isConnected) dawn.append(canvas.cloneNode ? copyCanvas(canvas) : canvas);
    });
  }
  const card = el('div', `sm-meritcard${rank ? ' is-rank' : ''}`);
  if (info.watch) {
    card.innerHTML = `<h2>${icon('watch')}<span>Night watch kept</span></h2>`;
    const faces = el('div', 'sm-crewrow', EVERYONE.map((id) => crewPortrait(id)).join(''));
    card.append(faces);
  } else {
    card.innerHTML = `<h2>${icon(STATION_ICON[mission.station])}<span>${mission.title}</span></h2>`;
    if (info.rankedUp) card.insertAdjacentHTML('beforeend', `<div class="sm-newpin">${pinSvg(shell.progress.rank, 'newpin')}<span>${RANK_NAME[shell.progress.rank]} ${AUDREY.name}</span></div>`);
    const entry = shell.progress.log.find((item) => item.id === mission.id);
    const credits = entry?.credits || [];
    card.append(credits.length > 3 ? creditFaces(credits, shell) : creditRows(credits, shell));
    if (info.voyage) card.insertAdjacentHTML('beforeend', `<div class="sm-voyagestamp">${hourChip(voyageById(info.voyage).time)}<span>${voyageById(info.voyage).title} complete</span></div>`);
  }
  shell.scene.append(card);
  // the light breaks through onto the page: the shaft ends in a pool on its top edge, laid
  // under the paper so the words stay walnut on paper
  const top = rank ? card.offsetTop : card.offsetTop - card.offsetHeight / 2;
  const beam = paintBeam({ time: lightTime, width: w, height: h, from: [lx * w, ly * h], to: [w * 0.5, top + 6], reduced: shell.reduced, id: 'tkmb' });
  card.insertAdjacentHTML('beforebegin', beam);
  shell.fx.insertAdjacentHTML('beforeend', paintComet({ width: w, height: h, y: h * 0.08, reduced: shell.reduced }));
  const next = nextJob(shell.progress.done);
  const nextLabel = info.voyage ? 'Voyage' : 'Next job';
  if (info.voyage || next) {
    const pic = info.voyage ? hourChip(voyageById(info.voyage).time) : icon(STATION_ICON[missionById(next).station]);
    shell.tray.append(shell.button('sm-wide sm-go is-next', nextLabel, `${pic}<span>Next</span>`, () => shell.afterMerit(info)));
  }
  shell.tray.append(shell.button('sm-wide sm-shipbtn', 'Back to the ship', `${icon('ship')}<span>Ship</span>`, () => shell.goBridge()));
}

function copyCanvas(canvas) {
  if (!(canvas instanceof HTMLCanvasElement)) return canvas.cloneNode(true);
  const copy = document.createElement('canvas');
  copy.className = canvas.className;
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext('2d').drawImage(canvas, 0, 0);
  return copy;
}

/* ------------------------------------------------------------------ voyage */

/** A voyage is done: Horizon crosses the planet's limb at that hour, with the whole crew. */
export function showVoyage(shell, voyageId) {
  const { w, h } = shell.size();
  const voyage = voyageById(voyageId);
  const following = nextVoyage(shell.progress.done);
  const time = voyageId === 'moon-watch' && shell.progress.rank === 'captain' ? 'sunrise' : voyage.time;
  shell.showBack(`voyage:${time}:${w}x${h}`, () => paintWindow({ time, width: w, height: h, layout: 'open', limb: 0.7, limbX: 0.5, id: 'tkvy', frame: true }));
  // Horizon crosses along the limb, below the card
  const crossing = el('div', `sm-crossing${shell.reduced ? ' tk-still' : ''}`, shipToy(AUDREY.id));
  crossing.style.top = `${h * 0.7 - 34}px`;
  shell.scene.append(crossing);
  const card = el('div', 'sm-meritcard is-voyage');
  card.innerHTML = `<h2>${hourChip(time)}<span>${voyage.title} complete</span></h2>`
    + `<div class="sm-crewrow">${EVERYONE.map((id) => crewPortrait(id)).join('')}</div>`
    + (following ? `<p class="sm-nextvoyage">${hourChip(following.time)}<span>Next voyage: ${following.title}</span></p>` : '<p class="sm-nextvoyage"><span>Every voyage is in the log.</span></p>');
  shell.scene.append(card);
  const next = nextJob(shell.progress.done);
  if (next) shell.tray.append(shell.button('sm-wide sm-go is-next', 'Next job', `${icon(STATION_ICON[missionById(next).station])}<span>Next</span>`, () => shell.openMission(next)));
  shell.tray.append(shell.button('sm-wide sm-shipbtn', 'Back to the ship', `${icon('ship')}<span>Ship</span>`, () => shell.goBridge()));
}

