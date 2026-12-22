import { CREW_COLOR } from '../crew.js';
import {
  activeGap,
  binLoad,
  choosePattern,
  crewSamples,
  dropSample,
  hintPattern,
  hintSort,
  orderNext,
  orderSequence,
  ownerOfSample,
  patternStart,
  ruleOf,
  sortStart,
  tapOdd,
  tapOrder,
} from '../science.js';
import { crewPortrait } from '../faces.js';
import { dotsSvg, paintRoom, roomLight, shapeSvg, swatchSvg } from '../painting.js';
import { centerOf, el, markHint, pulse } from './common.js';
import { createDrag } from './drag.js';

function sampleArt(sample) {
  const scale = 0.55 + (sample.size || 2) * 0.15;
  return `<span class="sm-pebble" style="transform:scale(${scale})">${shapeSvg(sample.shape, sample.color)}</span>`;
}

function ruleArt(bin, kind) {
  if (kind === 'count') return dotsSvg(bin.count);
  const rule = ruleOf(bin);
  if (rule.shape && rule.color) return shapeSvg(rule.shape, rule.color);
  if (rule.color) return swatchSvg(rule.color);
  return shapeSvg(rule.shape, 'plain');
}

/**
 * Science on the lab bench: trays with a rule plate (shape, colour, or dots to count), a size
 * shelf, odd-one-out rows, and sensor rows to finish. Samples can be dragged or tapped then
 * placed; a wrong tray floats the sample home.
 */
export function createScienceView(ctx) {
  const { mission, pair } = ctx;
  const kind = mission.kind;
  const bench = el('div', `sm-bench is-${kind}`);
  ctx.scene.append(bench);
  let drag = null;
  let solved = false;
  const api = {
    kind,
    backdrop,
    light,
    hint: () => false,
    resize() {},
    pause() {
      drag?.cancelAll();
    },
    resume() {},
    destroy() {
      drag?.destroy();
    },
  };

  function backdrop() {
    const { w, h } = ctx.size();
    return { key: `lab:${ctx.time}:${w}x${h}`, paint: () => paintRoom({ room: 'science', time: ctx.time, width: w, height: h }) };
  }

  function light() {
    const { w, h } = ctx.size();
    return roomLight({ room: 'science', width: w, height: h });
  }

  function finish(node) {
    if (solved) return;
    solved = true;
    ctx.solved(centerOf(node || bench, ctx.stage));
  }

  if (kind === 'sort' || kind === 'count') {
    let { placed } = sortStart(mission, { pair });
    let selected = null;
    const bins = {};
    const samples = {};
    const row = el('div', 'sm-bins');
    bench.append(row);
    for (const bin of mission.bins) {
      const button = ctx.button('sm-bin', 'Tray', `<span class="sm-rule">${ruleArt(bin, kind)}</span><span class="sm-seated"></span>`, () => onBin(bin.id));
      button.dataset.drop = bin.id;
      row.append(button);
      bins[bin.id] = button;
    }
    const crewTray = pair && crewSamples(mission).length ? el('div', 'sm-crewtray') : null;
    if (crewTray) {
      crewTray.style.setProperty('--ring', CREW_COLOR[mission.crew.id]);
      crewTray.innerHTML = `<span class="sm-crewface">${crewPortrait(mission.crew.id)}</span>`;
      bench.prepend(crewTray);
    }
    drag = createDrag({
      layer: ctx.stage.parentNode,
      onTap: (id, node) => {
        ctx.acted();
        selected = selected === id ? null : id;
        ctx.sounds.lift();
        paint();
        if (selected) pulse(node, 'is-pop');
      },
      onDrop: (id, binId) => place(id, binId),
    });
    for (const sample of mission.samples) {
      const node = el('button', 'sm-sample', sampleArt(sample));
      node.type = 'button';
      node.dataset.id = sample.id;
      node.setAttribute('aria-label', 'Sample');
      const owner = ownerOfSample(mission, sample.id);
      if (owner !== 'audrey' && crewTray) {
        node.classList.add('is-crew');
        node.style.setProperty('--ring', CREW_COLOR[owner]);
        crewTray.append(node);
      } else {
        ctx.tray.append(node);
      }
      drag.add(node);
      samples[sample.id] = node;
    }
    paint();

    function place(id, binId) {
      ctx.acted();
      const step = dropSample(mission, placed, id, binId);
      if (step.returned) {
        pulse(bins[binId], 'is-bump');
        pulse(samples[id], 'is-bump');
        ctx.sounds.gentle();
        return false;
      }
      placed = step.placed;
      selected = null;
      ctx.sounds.tock();
      paint();
      pulse(bins[binId], 'is-pop');
      if (step.solved) finish(bins[binId]);
      return true;
    }

    function onBin(binId) {
      if (!selected) {
        const loose = mission.samples.filter((sample) => !placed[sample.id]);
        if (loose.length) pulse(samples[loose[0].id], 'is-call');
        ctx.sounds.gentle();
        return;
      }
      place(selected, binId);
    }

    function paint() {
      for (const bin of mission.bins) {
        const seat = bins[bin.id].querySelector('.sm-seated');
        const here = mission.samples.filter((sample) => placed[sample.id] === bin.id);
        let html = here.map((sample) => `<i><span style="transform:scale(${0.7 + (sample.size || 2) * 0.1})">${shapeSvg(sample.shape, sample.color)}</span></i>`).join('');
        if (kind === 'count') html += Array.from({ length: Math.max(0, bin.count - binLoad(placed, bin.id)) }, () => '<i class="is-empty"></i>').join('');
        seat.innerHTML = html;
        bins[bin.id].classList.toggle('is-full', kind === 'count' && binLoad(placed, bin.id) >= bin.count);
      }
      for (const sample of mission.samples) {
        const node = samples[sample.id];
        node.classList.toggle('is-gone', Boolean(placed[sample.id]));
        node.classList.toggle('is-picked', selected === sample.id);
      }
    }

    api.hint = () => {
      const hint = hintSort(mission, placed, selected, { pair });
      if (!hint) return false;
      markHint([hint.bin ? bins[hint.bin] : samples[hint.sample]]);
      return true;
    };
    return api;
  }

  if (kind === 'order') {
    let placed = [];
    const shelf = el('div', 'sm-shelf');
    shelf.dataset.drop = 'shelf';
    bench.append(shelf);
    const sizes = orderSequence(mission).map((id) => mission.samples.find((sample) => sample.id === id));
    const slots = sizes.map((sample) => {
      const slot = el('div', 'sm-slot', `<span class="sm-pebble is-ghost" style="transform:scale(${0.55 + sample.size * 0.15})">${shapeSvg(sample.shape, 'plain')}</span>`);
      shelf.append(slot);
      return slot;
    });
    const samples = {};
    drag = createDrag({
      layer: ctx.stage.parentNode,
      onTap: (id) => try_(id),
      onDrop: (id, target) => (target === 'shelf' ? try_(id) : false),
    });
    for (const sample of mission.samples) {
      const node = el('button', 'sm-sample', sampleArt(sample));
      node.type = 'button';
      node.dataset.id = sample.id;
      node.setAttribute('aria-label', 'Pebble');
      ctx.tray.append(node);
      drag.add(node);
      samples[sample.id] = node;
    }

    function try_(id) {
      ctx.acted();
      const step = tapOrder(mission, placed, id);
      if (step.returned) {
        pulse(samples[id], 'is-bump');
        ctx.sounds.gentle();
        return false;
      }
      placed = step.placed;
      const slot = slots[placed.length - 1];
      const sample = mission.samples.find((item) => item.id === id);
      slot.innerHTML = sampleArt(sample);
      slot.classList.add('is-full');
      samples[id].classList.add('is-gone');
      ctx.sounds.star(placed.length);
      if (step.solved) finish(shelf);
      return true;
    }

    api.hint = () => {
      const next = orderNext(mission, placed);
      if (!next) return false;
      markHint([samples[next]]);
      return true;
    };
    return api;
  }

  if (kind === 'odd') {
    let state = { round: 0 };
    let turning = false;
    const dots = el('div', 'sm-rounddots');
    const row = el('div', 'sm-oddrow');
    const group = el('div', 'sm-oddgroup');
    group.append(dots, row);
    bench.append(group);
    let items = {};
    paint();

    function paint() {
      turning = false;
      dots.innerHTML = mission.rounds.map((_, i) => `<i class="${i < state.round ? 'is-done' : i === state.round ? 'is-now' : ''}"></i>`).join('');
      row.replaceChildren();
      items = {};
      const round = mission.rounds[state.round];
      if (!round) return;
      for (const item of round.items) {
        const button = ctx.button('sm-odd', 'Sample', sampleArt(item), () => onItem(item.id));
        row.append(button);
        items[item.id] = button;
      }
    }

    function onItem(id) {
      if (turning) return;
      ctx.acted();
      const step = tapOdd(mission, state, id);
      if (step.gentle) {
        pulse(items[id], 'is-bump');
        ctx.sounds.gentle();
        return;
      }
      const node = items[id];
      node.classList.add('is-found');
      ctx.sounds.lantern();
      state = step.state;
      if (step.solved) {
        finish(node);
        return;
      }
      turning = true;
      ctx.later(() => {
        ctx.sounds.page();
        paint();
      }, ctx.reduced ? 250 : 750);
    }

    api.hint = () => {
      const round = mission.rounds[state.round];
      if (turning || !round || !items[round.odd]) return false;
      markHint([items[round.odd]]);
      return true;
    };
    return api;
  }

  // pattern rows: the lit row is the one the tray's marks belong to
  let filled = patternStart(mission);
  const rows = el('div', 'sm-rows');
  bench.append(rows);
  const rowEls = {};
  for (const gap of mission.gaps) {
    const strip = el('div', 'sm-row');
    strip.innerHTML = gap.shown.map((shape) => `<i>${shapeSvg(shape)}</i>`).join('') + '<i class="sm-blank"></i>';
    rows.append(strip);
    rowEls[gap.id] = strip;
  }
  let choices = {};
  paintPattern();

  function paintPattern() {
    const gap = activeGap(mission, filled);
    for (const item of mission.gaps) {
      const strip = rowEls[item.id];
      strip.classList.toggle('is-active', gap?.id === item.id);
      strip.classList.toggle('is-done', filled[item.id] === item.answer);
      const blank = strip.querySelector('.sm-blank');
      blank.innerHTML = filled[item.id] ? shapeSvg(filled[item.id]) : '';
      blank.classList.toggle('is-filled', Boolean(filled[item.id]));
    }
    for (const node of Object.values(choices)) node.remove();
    choices = {};
    if (!gap) return;
    for (const choice of gap.choices) {
      choices[choice] = ctx.button('sm-choice', 'Mark', shapeSvg(choice), () => onChoice(gap.id, choice));
    }
    ctx.tray.prepend(...Object.values(choices));
  }

  function onChoice(gapId, choice) {
    ctx.acted();
    const step = choosePattern(mission, filled, gapId, choice);
    if (step.gentle) {
      pulse(choices[choice], 'is-bump');
      pulse(rowEls[gapId].querySelector('.sm-blank'), 'is-bump');
      ctx.sounds.gentle();
      return;
    }
    filled = step.filled;
    ctx.sounds.click();
    paintPattern();
    if (step.solved) finish(rowEls[gapId]);
  }

  api.hint = () => {
    const hint = hintPattern(mission, filled);
    if (!hint) return false;
    markHint([choices[hint.choice], rowEls[hint.gapId].querySelector('.sm-blank')]);
    return true;
  };
  return api;
}
