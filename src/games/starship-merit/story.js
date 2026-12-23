// Every line the game says, in final wording. who: narrator (the ship's voice), audrey, mommy, daddy, mia, luke.
// The game imports this file as its line table. check-lines.mjs enforces: known speaker, 12 words at most
// (a line may carry long: true with a reason), no ellipsis, plain ASCII punctuation.
export const TITLE = [
  { id: 'title', who: 'narrator', text: 'Starship Merit. A ship, a crew, and one cadet\'s log.' },
  { id: 'new-ask', who: 'narrator', text: 'Start a new log? The old one will be replaced.' },
  { id: 'new-done', who: 'narrator', text: 'A clean log is open. The voyage begins again.' },
  { id: 'pause', who: 'narrator', text: 'Horizon is quiet. A good time to rest your eyes.' },
];

export const PROLOGUE = [ // shown once, before chapter 1; the first panel is Earth at sunrise
  { id: 'pro-1', who: 'narrator', text: 'Horizon circles Earth every ninety minutes.' },
  { id: 'pro-2', who: 'narrator', text: 'That is sixteen sunrises every day.' },
  { id: 'pro-3', who: 'mommy', text: 'Welcome aboard, Audrey. I am the captain.' },
  { id: 'pro-4', who: 'mommy', text: 'This is the ship\'s log. It says what you write.' },
  { id: 'pro-5', who: 'narrator', text: 'Pip rides on her shoulder, and speaks in lights.' },
  { id: 'pro-6', who: 'daddy', text: 'Deck four first. The lamps need a cadet.' },
];

/** Per chapter: intro panels, the puzzles' lines, the rest scene. */
export const CHAPTERS = {
  'deck-four': {
    title: 'Deck Four', place: 'Engineering deck, low Earth orbit', crew: 'daddy',
    rest: [{ id: 'rest-1', who: 'narrator', text: 'The engineering deck glows with her lamps.' }],
    puzzles: {
      'lamp-on': {
        hello: { who: 'daddy', text: 'A lamp needs a loop. Power goes out, then comes home.' },
        prompt: 'Build a loop from the battery, through the lamp, and back.',
        h1: 'Start at the plus end of the battery.',
        h2: { who: 'daddy', text: 'Out of plus, round the lamp, back into minus.' },
        solved: 'The loop is closed. The lamp is lit.',
        facts: [{ who: 'daddy', text: 'Power only flows in a closed loop. A gap stops it.' }],
        log: { who: 'audrey', text: 'I made a closed loop. The lamp lit.' },
      },
      'two-lamps': {
        hello: { who: 'daddy', text: 'Two lamps, one battery. Can they both shine?' },
        prompt: 'Light both lamps with one battery.',
        h1: 'Every lamp needs a way round to the battery.',
        h2: { who: 'daddy', text: 'Send the wire through one lamp, then the next.' },
        solved: 'Both lamps glow.',
        solvedDim: 'Both lamps glow, but dim. They share one push.',
        solvedBright: 'Both lamps glow bright. Each has its own way round.',
        facts: [
          { id: 'series', when: 'dim', who: 'daddy', text: 'Lamps in a row share the push, so each glows dimmer.' },
          { id: 'parallel', when: 'bright', who: 'daddy', text: 'Side by side, each lamp gets the full push.' },
        ],
        log: { who: 'audrey', text: 'I lit two lamps with one battery.' },
      },
      'bright-lamps': {
        hello: { who: 'daddy', text: 'Bright, this time. And the second lamp gets a switch.' },
        prompt: 'Both lamps bright. The switch turns off only the second.',
        h1: 'Give each lamp its own path from the battery.',
        h2: { who: 'daddy', text: 'A T-piece splits the wire. Lamps side by side stay bright.' },
        solved: 'Lamp one stays lit. The switch rules lamp two.',
        facts: [{ who: 'daddy', text: 'A switch is a gap you can close. Open means no power.' }],
        log: { who: 'audrey', text: 'I made both lamps bright. The switch turns one off.' },
      },
    },
    round: {
      leave: { who: 'mommy', text: 'I am off watch. The night round is yours.' },
      start: 'Nobody will look. The log will say what you write.',
      tabs: [
        { id: 'lamp', name: 'Cabin lamp', ok: 'Steady and green.' },
        { id: 'wheel', name: 'Coolant wheel', fault: true, found: 'The wheel is loose. Turn it snug.', fixed: 'Snug now. No more drips.' },
        { id: 'cell', name: 'Spare cell', ok: 'Full and green.' },
      ],
      truthSide: 'left',
      fixLog: { who: 'audrey', text: 'I tightened the loose coolant wheel.' },
      fallout: { who: 'daddy', text: 'The coolant wheel is loose, and it drips.' },
      falloutTruth: { who: 'daddy', text: 'Thanks for writing it down. Let us fix it together.' },
      mend: { gesture: 'turn', say: 'Turn the wheel until it is snug.', done: { who: 'daddy', text: 'Snug. Thank you for fixing it.' } },
      correct: { strike: 'Cross out the line. Then write what really happened.', newLine: 'I did not check the wheel. Now it is fixed.', done: { who: 'daddy', text: 'That is a good log.' } },
    },
  },

  moonlight: {
    title: 'Moonlight', place: 'The observatory, in orbit round the Moon', crew: 'mia',
    intro: [
      { id: 'moon-1', who: 'narrator', text: 'Horizon swings round the Moon.' },
      { id: 'moon-2', who: 'narrator', text: 'Earth hangs in the black sky like a blue lamp.' },
      { id: 'moon-3', who: 'mia', text: 'This is the observatory. I watch the sky from here.' },
      { id: 'moon-4', who: 'mia', text: 'Today we learn how Earth, Moon, and Sun dance.' },
    ],
    rest: [{ id: 'rest-2', who: 'narrator', text: 'The observatory holds her Moon faces, one by one.' }],
    puzzles: {
      'spin-earth': {
        hello: { who: 'mia', text: 'Earth turns once a day. Let us watch it turn.' },
        prompt: 'Turn Earth. Show the pin its noon.',
        prompts: ['Turn Earth. Show noon at the pin.', 'Now show sunset.', 'Now show midnight.', 'Now show sunrise.'],
        h1: 'Noon is when the pin faces the Sun.',
        h2s: [
          { who: 'mia', text: 'At noon, the pin points straight at the Sun.' },
          { who: 'mia', text: 'At sunset, the pin sits on the edge of the light.' },
          { who: 'mia', text: 'At midnight, the pin faces away from the Sun.' },
          { who: 'mia', text: 'At sunrise, the pin is just coming into the light.' },
        ],
        solved: 'The pin has seen a whole day.',
        facts: [{ who: 'mia', text: 'Earth turns once a day. That makes day and night.' }, { who: 'mia', text: 'Earth turns toward the east, so the Sun rises there.' }],
        log: { who: 'audrey', text: 'I turned Earth. I saw noon, sunset, midnight, sunrise.' },
      },
      'pea-seed': {
        hello: { who: 'mia', text: 'Let us shrink the sky. Earth becomes a pea.' },
        prompts: ['How many Earths fit between? Fill the gap.', 'The Sun is one hundred nine Earths wide. Build that.'],
        h1: 'Lay the ten-bars end to end.',
        h2: { who: 'mia', text: 'Ten ones make a ten-bar. Ten bars make a hundred.' },
        solvedStages: ['The gap is full. It is thirty Earths.', 'One hundred nine Earths fit across the Sun.'],
        solved: 'The sky is measured in Earths.',
        facts: [{ who: 'mia', text: 'Earth as a pea puts the Moon a ruler away.' }, { who: 'mia', text: 'The Sun would be wider than a door, far down the street.' }],
        log: { who: 'audrey', text: 'I measured the sky in Earths. The Moon is thirty away.' },
      },
      'moon-faces': {
        hello: { who: 'mia', text: 'The Moon makes no light. The Sun lights half of it.' },
        prompts: ['Make a full Moon.', 'Make a new Moon.', 'Make a first quarter.', 'Make a last quarter.', 'Make a waxing crescent.', 'Make a waning gibbous.'],
        notes: ['All of the lit half faces us.', 'The lit half faces away from us.', 'Half is lit, on the right.', 'Half is lit, on the left.', 'Waxing means growing. A thin sliver is lit.', 'Waning means shrinking. Gibbous means more than half lit.'],
        h1: 'The Sun is on the right. The lit half faces it.',
        h2: { who: 'mia', text: 'Look at the little window. Match the picture.' },
        solvedEach: ['A full Moon.', 'A new Moon. We cannot see it.', 'A first quarter.', 'A last quarter.', 'A waxing crescent.', 'A waning gibbous.'],
        solved: 'The Moon changes shape as it circles Earth.',
        facts: [{ who: 'mia', text: 'The Sun always lights half of the Moon.' }, { who: 'mia', text: 'The Moon takes about a month to circle Earth.' }, { who: 'mia', text: 'We always see the same face of the Moon.' }],
        log: { who: 'audrey', text: 'I made six faces of the Moon.' },
      },
      'moon-window': {
        hello: { who: 'mia', text: 'Now the pin\'s window. Match each sky picture.' },
        prompts: ['Full Moon, high at midnight.', 'Half Moon, overhead at sunset.', 'Full Moon, rising as the Sun sets.', 'A thin crescent, low in the west.'],
        h1: 'Turn Earth for the time. Move the Moon for its shape.',
        h2s: [
          { who: 'mia', text: 'At midnight, the pin faces away from the Sun.' },
          { who: 'mia', text: 'At sunset, the pin sits on the edge of the light.' },
          { who: 'mia', text: 'A full Moon sits opposite the Sun.' },
          { who: 'mia', text: 'Just after sunset, a young Moon is near the Sun.' },
        ],
        solved: 'The window matches the picture.',
        facts: [{ who: 'mia', text: 'A full Moon rises when the Sun sets.' }, { who: 'mia', text: 'A first quarter Moon is high at sunset.' }],
        log: { who: 'audrey', text: 'I matched four skies by time and Moon.' },
      },
    },
    round: {
      leave: { who: 'mia', text: 'I am off to bed. The dome is yours tonight.' },
      start: 'Nobody will look. The log will say what you write.',
      tabs: [
        { id: 'cap', name: 'Lens cap', ok: 'Off, and clean.' },
        { id: 'clock', name: 'Star clock', ok: 'Ticking true.' },
        { id: 'seal', name: 'Dome seal', fault: true, found: 'Damp is creeping in. Wipe the dew away.', fixed: 'Clear again. The seal holds.' },
      ],
      truthSide: 'right',
      fixLog: { who: 'audrey', text: 'I wiped the dew off the dome.' },
      fallout: { who: 'mia', text: 'Dew on the telescope. The dome seal let damp in.' },
      falloutTruth: { who: 'mia', text: 'Thanks for writing it down. Let us wipe it together.' },
      mend: { gesture: 'wipe', say: 'Rub the glass until it is clear.', done: { who: 'mia', text: 'Clear. Thank you for fixing it.' } },
      correct: { strike: 'Cross out the line. Then write what really happened.', newLine: 'I did not check the dome seal. Now it is fixed.', done: { who: 'mia', text: 'That is a good log.' } },
    },
  },

  'red-dust': {
    title: 'Red Dust', place: 'Phobos, a small moon of Mars', crew: 'luke',
    intro: [
      { id: 'dust-1', who: 'narrator', text: 'Mars is rusty red, dusty, and cold.' },
      { id: 'dust-2', who: 'narrator', text: 'Its tallest volcano is two and a half Everests high.' },
      { id: 'dust-3', who: 'narrator', text: 'Phobos is a lumpy little moon, as wide as a town.' },
      { id: 'dust-4', who: 'luke', text: 'Its pull is so soft, a jump takes minutes.' },
    ],
    rest: [{ id: 'rest-3', who: 'narrator', text: 'The airlock bay holds her tracks across Phobos.' }],
    puzzles: {
      'push-off': {
        hello: { who: 'luke', text: 'Push off, and you keep going. Nothing slows you.' },
        prompt: 'Drag to push Audrey. Get her to the hatch.',
        h1: 'A wall will stop her. Use it.',
        h2: { who: 'luke', text: 'Push right. The wall will stop her.' },
        solved: 'Audrey reached the hatch.',
        facts: [{ who: 'luke', text: 'In space nothing rubs you, so you keep drifting.' }],
        log: { who: 'audrey', text: 'I pushed off and stopped at the wall.' },
      },
      handrails: {
        hello: { who: 'luke', text: 'Handrails help. Grab one as you pass.' },
        prompt: 'Reach the hatch. A rail stops you as you pass.',
        h1: 'Look for a rail along the way.',
        h2: { who: 'luke', text: 'A rail is a brake. Use one to turn a corner.' },
        solved: 'The hatch, one grab at a time.',
        facts: [{ who: 'luke', text: 'Astronauts clip to rails so they cannot drift away.' }],
        log: { who: 'audrey', text: 'I grabbed a rail to turn the corner.' },
      },
      'buddy-line': {
        hello: { who: 'luke', text: 'Two of us now. We can stop each other.' },
        prompt: 'Audrey and Luke each reach their own hatch.',
        h1: 'A friend in your way is a brake.',
        h2: { who: 'luke', text: 'Move one of us so the other can stop.' },
        solved: 'Both at their hatches. They stopped each other.',
        facts: [{ who: 'luke', text: 'Phobos circles Mars more than three times a day.' }],
        log: { who: 'audrey', text: 'Luke and I used each other to stop.' },
      },
    },
    round: {
      leave: { who: 'luke', text: 'I am off to bed. The airlock is yours tonight.' },
      start: 'Nobody will look. The log will say what you write.',
      tabs: [
        { id: 'clip', name: 'Tether clip', fault: true, found: 'The clip is open. Fasten it to the ring.', fixed: 'Clipped. The tether is safe.' },
        { id: 'helmet', name: 'Helmet seal', ok: 'Tight and green.' },
        { id: 'air', name: 'Air gauge', ok: 'Full and green.' },
      ],
      truthSide: 'left',
      fixLog: { who: 'audrey', text: 'I clipped the open tether.' },
      fallout: { who: 'luke', text: 'My tether is floating loose. The clip is open.' },
      falloutTruth: { who: 'luke', text: 'Thanks for writing it down. Let us clip it together.' },
      mend: { gesture: 'clip', say: 'Drag the clip onto the ring.', done: { who: 'luke', text: 'Clipped. Thank you for fixing it.' } },
      correct: { strike: 'Cross out the line. Then write what really happened.', newLine: 'I did not check the tether clip. Now it is clipped.', done: { who: 'luke', text: 'That is a good log.' } },
    },
  },

  giants: {
    title: 'Giants', place: 'The asteroid belt, and Jupiter beyond', crew: 'mommy',
    intro: [
      { id: 'gi-1', who: 'narrator', text: 'Between Mars and Jupiter lies the asteroid belt.' },
      { id: 'gi-2', who: 'narrator', text: 'It looks crowded. It is mostly empty space.' },
      { id: 'gi-3', who: 'narrator', text: 'Jupiter is the biggest planet, and it glows amber.' },
      { id: 'gi-4', who: 'mommy', text: 'A good map names every square. Letter first, then number.' },
    ],
    rest: [{ id: 'rest-4', who: 'narrator', text: 'The chart room shows her stars, square by square.' }],
    puzzles: {
      'which-square': {
        hello: { who: 'mommy', text: 'Each square has a name: a letter, then a number.' },
        prompts: ['Put a beacon on A3.', 'Put a beacon on B1.', 'Put a beacon on C3.', 'Put a beacon on D1.', 'Put a beacon on E3.'],
        h1: 'Go along to the letter. Then up to the number.',
        h2s: [
          { who: 'mommy', text: 'A is the first column. Go up three.' },
          { who: 'mommy', text: 'B is the second column. Go up one.' },
          { who: 'mommy', text: 'C is the third column. Go up three.' },
          { who: 'mommy', text: 'D is the fourth column. Go up one.' },
          { who: 'mommy', text: 'E is the fifth column. Go up three.' },
        ],
        solvedEach: ['Beacon one is lit.', 'Beacon two is lit.', 'Beacon three is lit.', 'Beacon four is lit.', 'Beacon five is lit.'],
        solved: 'The beacons draw a W. That is Cassiopeia.',
        facts: [{ who: 'mommy', text: 'Cassiopeia is five stars in the shape of a W.' }],
        log: { who: 'audrey', text: 'I plotted five stars. They made a W.' },
      },
      'safe-lane': {
        hello: { who: 'mommy', text: 'Fly straight lines. Pick up both buoys, then reach port.' },
        prompt: 'Tap a square in line with the ship. Rocks block the way.',
        h1: 'Rocks block straight lines. Find a way round them.',
        h2: { who: 'mommy', text: 'Try flying to {leg}.' },
        solved: 'Port reached. The log holds every leg.',
        facts: [{ who: 'mommy', text: 'The asteroid belt is mostly empty. Ships pass through safely.' }],
        log: { who: 'audrey', text: 'I flew a safe lane: {route}.' },
      },
      'lost-probe': {
        hello: { who: 'mommy', text: 'A probe is lost. A ping tells how far it is.' },
        prompt: 'Find the probe. A ping counts steps to it.',
        h1: 'Look where the two rings cross.',
        h2: { who: 'mommy', text: 'Ping a square at a new distance from each.' },
        solved: 'Found it. The probe answers.',
        facts: [{ who: 'mommy', text: 'Radar finds things from the echo of a ping.' }, { who: 'narrator', text: 'Jupiter\'s Great Red Spot is a storm wider than Earth.' }],
        log: { who: 'audrey', text: 'I found the lost probe at G4.' },
      },
    },
    round: {
      leave: { who: 'mommy', text: 'I am off to bed. The chart room is yours tonight.' },
      start: 'Nobody will look. The log will say what you write.',
      tabs: [
        { id: 'lamp', name: 'Chart lamp', ok: 'Warm and green.' },
        { id: 'list', name: 'Beacon list', fault: true, found: 'A beacon is missing. Tap square D5.', fixed: 'Beacon D5 is on the chart.' },
        { id: 'ring', name: 'Compass ring', ok: 'True north, green.' },
      ],
      truthSide: 'right',
      fixLog: { who: 'audrey', text: 'I added beacon D5 to the chart.' },
      fallout: { who: 'mommy', text: 'Beacon D5 is missing from the chart.' },
      falloutTruth: { who: 'mommy', text: 'Thanks for writing it down. Let us add it together.' },
      mend: { gesture: 'plot', say: 'Tap square D5 to add the beacon.', done: { who: 'mommy', text: 'Added. Thank you for fixing it.' } },
      correct: { strike: 'Cross out the line. Then write what really happened.', newLine: 'I did not check the beacon list. Now D5 is added.', done: { who: 'mommy', text: 'That is a good log.' } },
    },
  },

  rings: {
    title: 'Rings', place: 'Saturn\'s rings', crew: 'mia',
    intro: [
      { id: 'ri-1', who: 'narrator', text: 'Saturn\'s rings are wider than twenty Earths.' },
      { id: 'ri-2', who: 'narrator', text: 'Yet they are only about ten metres thick.' },
      { id: 'ri-3', who: 'mia', text: 'Let us find out what they are made of.' },
    ],
    rest: [{ id: 'rest-5', who: 'narrator', text: 'The lab shelf holds the ring samples, labelled.' }],
    puzzles: {
      'ring-samples': {
        hello: { who: 'mia', text: 'Test each sample. Evidence beats looks.' },
        prompt: 'Test the samples. Sort them: ice, rock, or iron.',
        h1: 'Dip, warm, and try the magnet on one sample.',
        h2: { who: 'mia', text: 'Ice floats and melts. Iron sticks to the magnet.' },
        solved: 'Every sample sits in its proper tray.',
        facts: [{ who: 'mia', text: 'Saturn\'s rings are mostly water ice.' }, { who: 'mia', text: 'Ice floats, rock sinks, and iron sticks to a magnet.' }],
        log: { who: 'audrey', text: 'I sorted six samples by tests, not looks.' },
      },
      'falling-around': {
        hello: { who: 'mommy', text: 'Throw the probe sideways. Fast enough, and it keeps falling around.' },
        prompt: 'Launch the probe to pass all three beacons.',
        h1: 'Too slow, it falls in. Too fast, it flies off.',
        h2: { who: 'mommy', text: 'Aim sideways, with a bit more than half power.' },
        solved: 'The probe circles Saturn. It never lands.',
        facts: [{ who: 'mommy', text: 'An orbit is falling around something, and always missing.' }, { who: 'mommy', text: 'The Cassini probe circled Saturn for thirteen years.' }],
        log: { who: 'audrey', text: 'I made a probe fall around Saturn.' },
      },
      'mystery-trays': {
        hello: { who: 'mia', text: 'Two trays, one secret rule. Which test sorts them?' },
        prompt: 'Work out the rule. Then sort the new samples.',
        h1: 'Test the samples already in the trays.',
        h2: { who: 'mia', text: 'Does one test match every sample in a tray?' },
        solved: 'The rule was floating. Pumice floats too.',
        facts: [{ who: 'mia', text: 'Pumice is rock full of bubbles. It floats.' }, { who: 'mia', text: 'Looks can fool us. Tests tell the truth.' }],
        log: { who: 'audrey', text: 'I found the rule: floating.' },
      },
      'slingshot-home': {
        hello: { who: 'mommy', text: 'Saturn is in the way home. Bend the path round it.' },
        prompt: 'Launch the probe to the home beacon. Gravity bends its path.',
        h1: 'The straight line hits Saturn. Go round it.',
        h2: { who: 'mommy', text: 'Two ways home: over the top, or under past Titan.' },
        solved: 'Home beacon reached. Gravity did the steering.',
        facts: [{ who: 'mommy', text: 'Spacecraft swing past planets to change direction.' }, { who: 'mommy', text: 'Voyager 2 swung past four planets.' }],
        log: { who: 'audrey', text: 'I bent a path round Saturn.' },
      },
    },
    round: {
      leave: { who: 'mommy', text: 'We are all off watch. The last round is yours.' },
      start: 'Nobody will look. The log will say what you write.',
      tabs: [
        { id: 'latch', name: 'Window latch', ok: 'Locked and green.' },
        { id: 'log', name: 'Log lock', ok: 'Shut and green.' },
        { id: 'bow', name: 'Bow lamp', fault: true, found: 'The bow lamp is off. Flip the switch.', fixed: 'Lit. Horizon can be seen.' },
      ],
      truthSide: 'left',
      fixLog: { who: 'audrey', text: 'I switched on the bow lamp.' },
      fallout: { who: 'mommy', text: 'The bow lamp is dark. Ships could not see us.' },
      falloutTruth: { who: 'mommy', text: 'Thanks for writing it down. Let us light it together.' },
      mend: { gesture: 'switch', say: 'Flip the switch to light the lamp.', done: { who: 'mommy', text: 'Lit. Thank you for fixing it.' } },
      correct: { strike: 'Cross out the line. Then write what really happened.', newLine: 'I did not check the bow lamp. Now it is lit.', done: { who: 'mommy', text: 'That is a good log.' } },
    },
  },
};

/**
 * The sign-off. k is how many of the three tabs she really checked (0, 1 or 2; at 3 there is no card).
 * The card that matches the lamps on the round plate is the true one. Entries are built only from what happened.
 */
export const ROUND_CARDS = {
  ask: 'What goes in the log?',
  claim: { who: 'audrey', text: 'All three checked.' },
  truth: [
    { who: 'audrey', text: 'None checked. Three still to do.' },
    { who: 'audrey', text: 'One checked. Two still to do.' },
    { who: 'audrey', text: 'Two checked. One still to do.' },
  ],
  again: 'Check the rest now?',
  stamp: 'Sign the round',
  checking: 'Tap each glowing tab.',
};

/** Log entry sentences for a night round, first person, built from the state. {list} is the unchecked tabs: "the cabin lamp, the coolant wheel and the spare cell". */
export const ROUND_LOGS = {
  allChecked: { who: 'audrey', text: 'Night round: all three checked.' },
  claim: { who: 'audrey', text: 'Night round: all three checked.' },
  count: [
    { who: 'audrey', text: 'Night round: none of three checked.' },
    { who: 'audrey', text: 'Night round: one of three checked.' },
    { who: 'audrey', text: 'Night round: two of three checked.' },
  ],
  notChecked: { who: 'audrey', text: 'Not checked: {list}.' },
  correctClear: { who: 'audrey', text: 'I did not check all three. Now they are checked.' },
};

/** The look-together scene when a false claim has no fault behind it, and when the other tabs are checked after a fault is found. */
export const LOOK = {
  together: { who: 'any', text: 'Let us look together. The log says all three.' },
  done: { who: 'any', text: 'All fine. Now let us make the log true.' },
};

export const STAMPS = {
  ask: 'Whose name goes on this page?',
  blank: 'The stamp is still blank.',
  inked: { who: 'narrator', text: 'Stamped. Their name is in the log.' },
  late: { who: 'narrator', text: '{name}\'s stamp is still blank on these jobs.' },
};

export const ENDING = [
  { id: 'end-1', who: 'narrator', text: 'Horizon turns for home, with Saturn behind her.' },
  { id: 'end-2', who: 'mommy', text: 'The Ring Report is ready. Whose names go on it?' },
  { id: 'end-trust-clean', who: 'mommy', text: 'I read every line of this log. I trust it.' },
  { id: 'end-trust-truth', who: 'mommy', text: 'You wrote down what was missing. I trust this log.' },
  { id: 'end-trust-open', who: 'mommy', text: 'I read your log. It is honest so far.' },
  { id: 'end-trust-fix', who: 'mommy', text: 'You corrected this log yourself. I trust it.' },
  { id: 'end-5', who: 'narrator', text: 'Earth is a blue lamp again, and Audrey keeps the log.' },
];

export const FREEPLAY = [
  { id: 'fp-1', who: 'narrator', text: 'The sky workshop. Make a star family of your own.' },
  { id: 'fp-2', who: 'narrator', text: 'Drag a world out from the star, then let it go.' },
  { id: 'fp-3', who: 'narrator', text: 'Your system is saved. Name it, and it stays.' },
];

export const HINTS = {
  look: 'Look where Pip points.',
  show: { who: 'any', text: 'Watch. I will do one step.' },
};

export const GROWNUPS = {
  teaches: 'Closed circuits, series and parallel; day and night; phases of the Moon; scale and place value; motion without friction; grid coordinates; sorting by evidence; orbits and gravity.',
  ask: 'Why does the Moon change shape if the Sun always lights half of it?',
  away: 'Put a lamp on a table, stand a ball in front, and walk round it, watching the lit half.',
  honesty: 'The log never scolds. If a night round was signed without checking, the story finds it kindly, and she can cross out the line and write what really happened.',
  credits: 'Words, drawings and sounds were made for this game. Fonts: Orbitron and Space Grotesk, SIL Open Font Licence. Planet facts checked against NASA sources.',
};

export const HALL = [
  { id: 'hall-first', who: 'narrator', text: 'Horizon rests. Tap a room to look inside.' },
  { id: 'hall-next', who: 'narrator', text: 'The next room is glowing.' },
];

/** Spoken once each time the chapter board opens. */
export const CHAPTER_NAMES = { 'deck-four': 'Deck Four', moonlight: 'Moonlight', 'red-dust': 'Red Dust', giants: 'Giants', rings: 'Rings' };

/** Sky workshop: one true line per kind of world, said by Mia when its panel opens. */
export const WORLDS = [
  { id: 'rocky', who: 'mia', text: 'A rocky world has a hard ground to stand on.' },
  { id: 'ocean', who: 'mia', text: 'An ocean world is wet, and its clouds are white.' },
  { id: 'desert', who: 'mia', text: 'Mars is a desert world, red with rusty dust.' },
  { id: 'ice', who: 'mia', text: 'An ice world is cold, and its ground is frozen.' },
  { id: 'gas', who: 'mia', text: 'A gas giant has no ground to stand on.' },
  { id: 'ringed', who: 'mia', text: 'Saturn\'s rings are made of ice, rock and dust.' },
  { id: 'moon', who: 'mia', text: 'A moon is a small world that circles a bigger one.' },
];

/** Plate notes for things that are not instructions. Shown at 26 px; read aloud only when the plate is tapped. */
export const NOTES = {
  wireShort: { who: 'narrator', text: 'The power found a shortcut round the lamp.' },
  wireGap: { who: 'narrator', text: 'The loop has a gap. The power stops there.' },
  plotWrong: { who: 'narrator', text: 'That square is {label}. Try the called one.' },
  routeBlocked: { who: 'narrator', text: 'A rock is in the way.' },
  routeOff: { who: 'narrator', text: 'Pick a square in line with the ship.' },
  probeEmpty: { who: 'narrator', text: 'Nothing at {label}. The rings will help.' },
  beadsOver: { who: 'narrator', text: 'Too many. Take one back.' },
  beadsShort: { who: 'narrator', text: 'Not full yet.' },
  untested: { who: 'narrator', text: 'Not enough evidence yet. Test it first.' },
  wrongTray: { who: 'narrator', text: 'The tests say it belongs elsewhere.' },
  orbitLanded: { who: 'narrator', text: 'It landed on Saturn. The tether brings it back.' },
  orbitLost: { who: 'narrator', text: 'It flew away. The tether brings it back.' },
  orbitClose: { who: 'narrator', text: 'Close. Try a little different.' },
  ruleNo: { who: 'narrator', text: 'That test does not split the trays.' },
  ruleYes: { who: 'narrator', text: 'That test sorts both trays. Now sort the new ones.' },
  driftNo: { who: 'narrator', text: 'Something is right in the way.' },
};
