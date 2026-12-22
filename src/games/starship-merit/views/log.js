import { STATION_ICON, hourChip, icon, jobIcon, stampSvg } from '../art.js';
import { missionById, pinsFor, timeOf, voyageOf } from '../catalog.js';
import { AUDREY, whoId } from '../crew.js';
import { EMPTY_LOG_SAY, creditLine, logLine } from '../lines.js';
import { crewPortrait } from '../faces.js';
import { paintRoom, paintWindow, pinSvg } from '../painting.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { el } from './common.js';

/**
 * The merit log: a leather book laid over the stage. Left page, a small painting of the job at
 * its voyage's hour; right page, the job and a line for each person who worked on it.
 * The job underneath waits, untouched, until the book closes.
 */
export function createLog(shell) {
  let index = 0;
  let layer = null;
  let trayKeep = null;

  function entries() {
    return shell.progress.log;
  }

  function line() {
    return logLine(entries()[index]);
  }

  /** The pages either side, which the arrows read next. */
  function around() {
    const list = entries();
    if (list.length < 2) return [];
    return [1, -1].map((step) => logLine(list[(index + step + list.length) % list.length]));
  }

  function page() {
    const list = entries();
    const entry = list[index];
    const book = el('div', 'sm-logbook');
    const left = el('div', 'sm-page is-left');
    const right = el('div', 'sm-page is-right');
    book.append(left, right);
    // The voice model's license asks that computer-made speech says so: a printer's line under
    // the picture on every page.
    const credit = `<p class="sm-voicecredit">${VOICE_CREDIT}</p>`;
    if (!entry) {
      left.innerHTML = `<div class="sm-vignette is-empty">${crewPortrait(AUDREY.id, { frame: 'card' })}</div>${credit}`;
      right.innerHTML = `<p class="sm-empty">${EMPTY_LOG_SAY}</p>`;
      return book;
    }
    const mission = missionById(entry.id);
    const time = timeOf(mission);
    left.innerHTML = `<div class="sm-vignette">${paintWindow({ time, width: 240, height: 300, stars: 24, detail: 0.5, limb: 0.72, id: `tklv${index}`, seed: 3 + (index % 7) })}<span class="sm-vigpic">${jobIcon(mission)}</span></div>${credit}`;
    right.innerHTML = `<div class="sm-pagehead"><span class="sm-stationstamp">${icon(STATION_ICON[mission.station])}</span><h3>${mission.title}</h3></div>`
      + `<p class="sm-voyageline">${hourChip(time)}<span>${voyageOf(mission).title}</span></p>`;
    const rows = el('div', 'sm-credits is-log');
    for (const credit of entry.credits) {
      rows.append(shell.button('sm-credit', credit.name, `<span class="sm-face">${crewPortrait(whoId(credit.name))}</span><span class="sm-words"><b>${credit.name}</b><span>${credit.work}</span></span>`, () => shell.say(creditLine(credit))));
    }
    right.append(rows);
    const done = shell.progress.done;
    const before = pinsFor(done.slice(0, index));
    const after = pinsFor(done.slice(0, index + 1));
    const pins = el('div', 'sm-logpins', after.map((rank) => `<span class="${before.includes(rank) ? '' : 'is-new'}">${pinSvg(rank, 'logpin')}</span>`).join(''));
    if (after.length) right.append(pins);
    const foot = el('div', 'sm-pagefoot', `<span class="sm-stamp">${stampSvg()}</span><span>${index + 1} of ${list.length}</span>`
      + (shell.progress.watch ? `<span class="sm-watches">${icon('watch')}${shell.progress.watch}</span>` : ''));
    right.append(foot);
    return book;
  }

  function paint() {
    if (!layer) return;
    const { w, h } = shell.size();
    layer.querySelector('.sm-logbook')?.remove();
    layer.append(page());
    shell.backdrop.paint(`logroom:${w}x${h}`, w, h, () => paintRoom({ room: 'log', time: 'golden', width: w, height: h })).then((canvas) => {
      const host = layer?.querySelector('.sm-logback');
      if (host && canvas.parentNode !== host) host.replaceChildren(canvas);
    });
  }

  function turn(step) {
    const list = entries();
    if (!list.length) return;
    index = (index + step + list.length) % list.length;
    shell.sounds.page();
    paint();
    shell.speak(line());
    shell.prepareAhead();
  }

  return {
    get open() {
      return Boolean(layer);
    },
    line,
    around,
    show(at = entries().length - 1) {
      index = Math.max(0, at);
      layer = el('div', 'sm-loglayer', '<div class="sm-logback"></div>');
      shell.stage.append(layer);
      trayKeep = document.createDocumentFragment();
      trayKeep.append(...shell.tray.childNodes);
      shell.tray.classList.add('is-log');
      shell.tray.append(
        shell.button('sm-tap', 'Previous page', icon('prev'), () => turn(-1), { repeat: true }),
        shell.button('sm-tap', 'Next page', icon('forward'), () => turn(1), { repeat: true }),
        shell.button('sm-tap', 'Close the log', icon('close'), () => shell.closeLog()),
      );
      paint();
    },
    hide() {
      layer?.remove();
      layer = null;
      shell.tray.classList.remove('is-log');
      shell.tray.replaceChildren();
      if (trayKeep) shell.tray.append(trayKeep);
      trayKeep = null;
    },
    resize() {
      paint();
    },
    get index() {
      return index;
    },
  };
}
