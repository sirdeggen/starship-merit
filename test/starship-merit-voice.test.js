import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fakeAudio, fakeCaches, memoryStorage, tick } from './voice-fakes.js';

// A browser with a voice worker answered by hand, and an iPad voice that records what it says.
const spoken = [];
globalThis.speechSynthesis = {
  getVoices: () => [],
  addEventListener() {},
  cancel() {},
  speak(utterance) {
    spoken.push(utterance);
  },
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
const workers = [];
globalThis.Worker = class {
  constructor() {
    this.sent = [];
    workers.push(this);
  }
  postMessage(message) {
    this.sent.push(message);
  }
  terminate() {
    this.terminated = true;
  }
};
globalThis.localStorage = memoryStorage();
globalThis.caches = fakeCaches();

const { BETWEEN_SPEAKERS_MS, RESPELL, createSpeech } = await import('../src/games/starship-merit/speech.js');
const lines = await import('../src/games/starship-merit/lines.js');
const { LOCK_SAY, MISSIONS, RANK_SAY, creditsFor, missionById, nextJob, voyageDone } = await import('../src/games/starship-merit/catalog.js');
const { completeMission, emptyProgress, setPair } = await import('../src/games/starship-merit/progress.js');
const { SPEAKERS } = await import('../src/voice/index.js');
const { voiceFor } = await import('../src/voice/speakers.js');
const { planChunks, respell, spokenText } = await import('../src/voice/text.js');

const { allLines, crewLine, currentLine, hasLivePart, linesAhead, partsOf, textOf } = lines;
const GAME = new URL('../src/games/starship-merit/', import.meta.url);
const gameSource = readFileSync(new URL('game.js', GAME), 'utf8');

async function until(check, label, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`waited for ${label}`);
}

/** Long enough for a second speaker to have started, had anyone let it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, BETWEEN_SPEAKERS_MS + 150));

/** Answer every synth request the worker has not answered yet, oldest first. */
function makeAll(worker) {
  const made = [];
  for (;;) {
    const job = worker.sent.find((m) => m.type === 'synth' && !m.answered);
    if (!job) return made;
    job.answered = true;
    made.push({ text: job.text, voice: job.voice, speed: job.speed });
    worker.onmessage({ data: { type: 'done', id: job.id, samples: new Float32Array(2205).fill(0.1), sampleRate: 44100, ms: 5 } });
  }
}

/** The chunks the model is asked for, for one part in one preset. */
function chunksOf({ text, who }) {
  const { voice, speed } = voiceFor('starship-merit', who);
  return planChunks(spokenText(text, RESPELL)).map((chunk) => ({ text: chunk, voice, speed }));
}

const spare = missionById('spare-loop');
const shared = missionById('daddy-loop');
const audio = fakeAudio();
const speech = createSpeech(audio);

test('crewmates say their own hello; the ship says everything else', () => {
  const all = allLines();
  assert.ok(all.length > 300, 'every job, credit and rank line is listed');
  for (const part of all) {
    assert.ok(SPEAKERS.includes(part.who), part.who);
    assert.ok(part.text.trim(), 'no blank line');
  }
  const crewSays = new Set(MISSIONS.filter((mission) => mission.crew).map((mission) => `${mission.crew.id}|${mission.crew.say}`));
  for (const part of all.filter((item) => item.who !== 'narrator')) assert.ok(crewSays.has(`${part.who}|${part.text}`), part.text);
  assert.equal(all.filter((item) => item.who !== 'narrator').length, crewSays.size);
  assert.deepEqual(new Set(all.map((item) => item.who)), new Set(['narrator', 'daddy', 'mommy', 'mia', 'luke']));

  // The ship's voice is deep and no crewmate has it; each crewmate sounds like themself.
  const ship = voiceFor('starship-merit');
  assert.equal(ship.voice, 'M5');
  for (const who of ['daddy', 'mommy', 'mia', 'luke']) assert.notEqual(voiceFor('starship-merit', who).voice, ship.voice, who);

  // The hello keeps the words of the old one-voice line; only who says each part changed.
  assert.deepEqual(crewLine(spare, true), [{ text: spare.crew.say, who: 'daddy' }]);
  assert.ok(hasLivePart(shared));
  assert.deepEqual(crewLine(shared, true), [{ text: shared.crew.say, who: 'daddy' }, { text: 'The grown-up plays Daddy.', who: 'narrator' }]);
  assert.equal(textOf(crewLine(shared, true)), `${shared.crew.say} The grown-up plays Daddy.`);
  assert.deepEqual(crewLine(shared, false), [{ text: shared.crew.say, who: 'daddy' }]);
  assert.deepEqual(partsOf('Docking.'), [{ text: 'Docking.', who: 'narrator' }]);
  assert.deepEqual(partsOf([{ text: ' ' }, null, { text: 'Hi.', who: 'mia' }]), [{ text: 'Hi.', who: 'mia' }]);
  assert.deepEqual(partsOf(''), []);
});

test('each screen says what it said before, and the captain\'s chair posts stay the ship\'s', () => {
  const progress = emptyProgress();
  assert.equal(currentLine({ view: 'bridge', progress }), RANK_SAY.cadet);
  assert.equal(currentLine({ view: 'bridge', progress: setPair(progress, true) }), `${RANK_SAY.cadet} Two crew are aboard.`);
  assert.equal(currentLine({ view: 'station', progress, stationId: 'docking' }), lines.STATION_SAY.docking);
  assert.equal(currentLine({ view: 'deck', progress }), 'The captain\'s deck. 44 more jobs, then Horizon can go home.');
  assert.deepEqual(currentLine({ view: 'mission', progress, mission: spare, crewDone: false, step: 0 }), crewLine(spare));
  assert.equal(currentLine({ view: 'mission', progress, mission: spare, crewDone: true, step: 0 }), spare.say);
  const chair = missionById('captains-chair');
  assert.equal(currentLine({ view: 'mission', progress, mission: chair, crewDone: true, step: 2 }), chair.steps[2].say);
  const aurora = missionById('aurora-dock');
  assert.equal(currentLine({ view: 'merit', progress, merit: { mission: aurora, rankedUp: true } }), `${aurora.doneSay} ${RANK_SAY.cadet}`);
  assert.equal(currentLine({ view: 'merit', progress, merit: { watch: true } }), lines.WATCH_SAY);
  assert.equal(currentLine({ view: 'voyage', progress, voyageShown: 'deck-four' }), 'Deck Four is complete. Every crewmate signed the log. Next comes Deck Four.');
  assert.equal(currentLine({ view: 'bridge', progress, log: { open: true, line: lines.EMPTY_LOG_SAY } }), lines.EMPTY_LOG_SAY);
});

test('the lines made ahead are the ones the next screen says, over the whole game, one crew or two', () => {
  const key = (line) => JSON.stringify(partsOf(line));
  let checked = 0;
  const check = (before, after, label) => {
    const ahead = linesAhead(before);
    assert.equal(key(ahead[0]), key(currentLine(before)), `${label}: the screen's own line first`);
    assert.ok(ahead.length <= 10, `${label}: ${ahead.length} lines`);
    assert.equal(new Set(ahead.map(key)).size, ahead.length, `${label}: no repeats`);
    assert.ok(ahead.every((line) => partsOf(line).length), `${label}: no blanks`);
    assert.ok(ahead.map(key).includes(key(currentLine(after))), `${label}: ${textOf(currentLine(after))}`);
    checked += 1;
  };
  for (const pair of [false, true]) {
    let progress = setPair(emptyProgress(), pair);
    let state = { view: 'bridge', progress };
    for (let turn = 0; nextJob(progress.done); turn += 1) {
      const mission = missionById(nextJob(progress.done));
      if (state.view === 'bridge') {
        const next = mission.station === 'bridge' ? { view: 'deck', progress } : { view: 'station', progress, stationId: mission.station };
        check(state, next, `bridge to ${mission.id}`);
        state = next;
      }
      let job = { view: 'mission', progress, mission, crewDone: !mission.crew, step: 0 };
      check(state, job, `open ${mission.id}`);
      if (!job.crewDone) {
        const started = { ...job, crewDone: true };
        check(job, started, `start ${mission.id}`);
        job = started;
      }
      for (let step = 1; step < (mission.steps?.length || 0); step += 1) {
        const post = { ...job, step };
        check(job, post, `${mission.id} post ${step}`);
        job = post;
      }
      const before = progress;
      const result = completeMission(progress, mission.id);
      progress = result.progress;
      const voyage = !voyageDone(before.done, mission.voyage) && voyageDone(progress.done, mission.voyage) ? mission.voyage : null;
      const merit = { view: 'merit', progress, merit: { mission, rankedUp: result.rankedUp, voyage } };
      check(job, merit, `solve ${mission.id}`);
      // The merit log opens on the page just written.
      const book = { ...merit, log: { open: true, line: lines.logLine(progress.log.at(-1)), around: [] } };
      check(merit, book, `log after ${mission.id}`);
      for (const credit of creditsFor(mission)) assert.ok(linesAhead(job).includes(lines.creditLine(credit)), `${mission.id} credit ${credit.name}`);
      state = merit;
      if (voyage) {
        const card = { view: 'voyage', progress, voyageShown: voyage };
        check(state, card, `voyage ${voyage}`);
        state = card;
      }
      // Now and then she goes back to the ship instead of pressing Next.
      if (turn % 3 === 0) {
        const bridge = { view: 'bridge', progress };
        check(state, bridge, `ship after ${mission.id}`);
        state = bridge;
      }
    }
  }
  assert.ok(checked > 300, `${checked} steps`);

  // A captain's watch: each job leads to the next, and the last to the night-watch page.
  const captain = emptyProgress();
  const watchRun = { ids: ['day-one', 'aurora-dock'], index: 0 };
  const first = { view: 'mission', progress: captain, mission: missionById('day-one'), crewDone: true, step: 0, watchRun };
  assert.ok(linesAhead(first).includes(missionById('aurora-dock').say));
  const last = { ...first, mission: missionById('aurora-dock'), watchRun: { ...watchRun, index: 1 } };
  assert.ok(linesAhead(last).includes(lines.WATCH_SAY));

  // A locked station, the bridge door, the other crew setting and the book show up on the bridge.
  const bridgeAhead = linesAhead({ view: 'bridge', progress: emptyProgress() });
  for (const line of [LOCK_SAY.docking, LOCK_SAY.bridge, lines.PAIR_SAY.on, lines.EMPTY_LOG_SAY]) assert.ok(bridgeAhead.includes(line), line);
  // The merit log reads the pages either side next.
  assert.deepEqual(linesAhead({ view: 'bridge', progress: captain, log: { open: true, line: 'A.', around: ['B.', 'C.'] } }), ['A.', 'B.', 'C.']);
});

test('the model makes the ship\'s lines in its voice and each hello in the crewmate\'s, with the respellings', async () => {
  const hello = crewLine(shared, true);
  speech.prepare([hello, lines.STATION_SAY.engineering]);
  await until(() => workers[0]?.sent.some((m) => m.type === 'init'), 'the model to start loading');
  const worker = workers[0];
  worker.onmessage({ data: { type: 'ready' } });
  const made = [];
  for (let i = 0; i < 5; i += 1) {
    made.push(...makeAll(worker));
    await tick();
  }
  assert.deepEqual(made, [...hello, { text: lines.STATION_SAY.engineering, who: 'narrator' }].flatMap(chunksOf));
  assert.equal(made[0].voice, 'M4', 'Daddy');
  assert.equal(made.at(-1).voice, 'M5', 'the ship');
});

test('a made line plays at once through the shared audio: the crewmate, a breath, then the ship', async () => {
  const [daddy, ship] = crewLine(shared, true).map((part) => chunksOf(part).length);
  assert.deepEqual([daddy, ship], [2, 1], 'two sentences from Daddy, one from the ship');
  const said = speech.speak(crewLine(shared, true));
  assert.equal(audio.started.length, daddy, 'Daddy starts inside the tap, both sentences queued');
  const ended = Date.now();
  audio.started.at(-1).onended();
  await until(() => audio.started.length === daddy + ship, 'the ship to follow');
  assert.ok(Date.now() - ended >= BETWEEN_SPEAKERS_MS - 20, 'a breath between speakers');
  audio.started.at(-1).onended();
  assert.deepEqual(await said, { how: 'model', done: true });
  assert.equal(spoken.length, 0, 'the iPad voice never spoke');
});

test('rapid taps never stack voices: a newer line or cancel cuts the old one, and its next speaker never starts', async () => {
  const daddy = chunksOf(crewLine(shared)[0]).length;
  const station = chunksOf({ text: lines.STATION_SAY.engineering, who: 'narrator' }).length;
  let base = audio.started.length;
  const first = speech.speak(crewLine(shared, true));
  const second = speech.speak(lines.STATION_SAY.engineering);
  assert.deepEqual(await first, { how: 'model', done: false });
  assert.ok(audio.started.slice(base, base + daddy).every((source) => source.stopped), 'Daddy stopped');
  assert.equal(audio.started.length, base + daddy + station, 'the station line started at once');
  audio.started.at(-1).onended();
  assert.deepEqual(await second, { how: 'model', done: true });
  await settle();
  assert.equal(audio.started.length, base + daddy + station, 'the ship never said Daddy\'s second part');

  // Cut in the breath between Daddy and the ship: the ship never starts.
  base = audio.started.length;
  const third = speech.speak(crewLine(shared, true));
  audio.started.at(-1).onended();
  await tick();
  speech.cancel();
  assert.deepEqual(await third, { how: 'model', done: false });
  await settle();
  assert.equal(audio.started.length, base + daddy, 'nothing more started after cancel');
});

test('with the model gone, the iPad voice says every line inside the tap, part by part', async () => {
  workers[0].onerror({ preventDefault() {} });
  assert.equal(speech.status().model, 'failed');
  const line = speech.speak(LOCK_SAY.docking);
  assert.deepEqual([spoken.at(-1).text, spoken.at(-1).pitch], [LOCK_SAY.docking, 0.9], 'spoken inside the tap, a little low');
  spoken.at(-1).onend();
  assert.deepEqual(await line, { how: 'system', done: true });

  const hello = speech.speak(crewLine(missionById('debris-field'), false));
  assert.deepEqual([spoken.at(-1).text, spoken.at(-1).pitch], [missionById('debris-field').crew.say, 1], 'Mommy');
  const cut = speech.speak(lines.STATION_SAY.navigation);
  assert.deepEqual(await hello, { how: 'system', done: false });
  spoken.at(-1).onend();
  assert.deepEqual(await cut, { how: 'system', done: true });
  await settle();
  assert.deepEqual(spoken.slice(-2).map((u) => u.text), [missionById('debris-field').crew.say, lines.STATION_SAY.navigation]);
});

test('Home and destroy stop the voice for good', async () => {
  const line = speech.speak(lines.STATION_SAY.science);
  speech.destroy();
  assert.deepEqual(await line, { how: 'system', done: false });
  assert.deepEqual(await speech.speak(lines.STATION_SAY.docking), { how: 'none', done: false });
  assert.doesNotThrow(() => speech.prepare([lines.STATION_SAY.docking]));
  assert.doesNotThrow(() => speech.cancel());
  const { sharedEngine } = await import('../src/voice/engine.js');
  assert.equal(sharedEngine().status().mounted, 0);
  sharedEngine().destroy();
});

test('respellings are for the voice only, and each one is a word the ship really says', () => {
  const said = allLines().map((part) => part.text).join('\n');
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [word, spokenForm] of Object.entries(RESPELL)) {
    assert.match(said, new RegExp(`(?<![\\p{L}])${escape(word)}(?![\\p{L}])`, 'iu'), `${word} is in a line`);
    assert.equal(respell(word, RESPELL), spokenForm);
  }
  // Mia is respelled only where she was misheard: alone, and in "Mia's post".
  assert.equal(respell('Mia. Labeled the sample trays.', RESPELL), 'Meea. Labeled the sample trays.');
  assert.equal(respell('The grown-up plays Mia.', RESPELL), 'The grown-up plays Meea.');
  assert.equal(respell('Mia\'s post. Sort the last samples by shape.', RESPELL), 'Mee-ah\'s post. Sort the last samples by shape.');
  assert.equal(respell('Mia and Audrey sorted the bench together.', RESPELL), 'Mia and Audrey sorted the bench together.');
  assert.equal(respell('Berthed in the glow of two suns.', RESPELL), 'Burthed in the glow of two suns.');
  assert.equal(respell('Chart the debris field.', RESPELL), 'Chart the duh-bree field.');
  // The words on screen are the missions' own, untouched.
  const bow = MISSIONS.find((mission) => /\bbow\b/.test(mission.say));
  assert.match(bow.say, /bow/);
  assert.match(spokenText(bow.say, RESPELL), /\bbao\b/);
  assert.doesNotMatch(spokenText(bow.say, RESPELL), /\bbow\b/);
});

test('the game speaks only through the shared voice, makes lines ahead, and lets it go on destroy', () => {
  for (const file of readdirSync(GAME, { recursive: true }).filter((name) => String(name).endsWith('.js'))) {
    const source = readFileSync(new URL(file, GAME), 'utf8');
    assert.doesNotMatch(source, /speechSynthesis|SpeechSynthesisUtterance|new (webkit)?AudioContext/, file);
  }
  assert.match(gameSource, /const speech = createSpeech\(audio\);/);
  assert.match(gameSource, /destroy\(\) \{\n\s+alive = false;\n\s+speech\.destroy\(\);/);
  assert.match(gameSource, /speakIfNew\(\);\n\s+prepareAhead\(\);\n\s+exposeDev\(\);/);
  assert.match(gameSource, /speech\.cancel\(\);\n\s+onHome\(\);/);
});

test('in Node with no browser at all, the game voice says nothing and never throws', () => {
  const url = new URL('speech.js', GAME).href;
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', `
    const { createSpeech } = await import(${JSON.stringify(url)});
    const speech = createSpeech(null);
    const said = await speech.speak([{ text: 'Hello.', who: 'daddy' }, { text: 'Go.' }]);
    speech.prepare(['Engineering.']);
    speech.cancel();
    speech.destroy();
    console.log(JSON.stringify(said));
  `], { encoding: 'utf8', timeout: 10000 });
  assert.deepEqual(JSON.parse(out.trim()), { how: 'none', done: false });
});

test('every merit log page says the voices are made by a computer (the voice license asks for it)', () => {
  const log = readFileSync(new URL('views/log.js', GAME), 'utf8');
  assert.match(log, /import \{ VOICE_CREDIT \} from '\.\.\/\.\.\/\.\.\/sound\.js';/);
  assert.equal((log.match(/\$\{credit\}/g) || []).length, 2, 'on the empty log and on each page');
});
