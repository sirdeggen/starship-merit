# Starship Merit: design

Binding sources: `sparkle-studio/docs/BIBLE.md` and the `## starship-merit` section of `docs/BRIEFS.md`. This file turns them into a build plan. A strong engineer should be able to build the whole game from it without asking anything. Where it says "chosen", the choice is made; it does not list options.

Companion files, all in `docs/design/` and all committed:

| file | what it is |
|---|---|
| `puzzles.src.mjs` | the designed puzzle data, without solutions |
| `check.mjs` | solves every puzzle with the real rules, verifies them, and writes `puzzles.json` (data plus stored solutions) and `report.txt` |
| `wire.mjs` `drift.mjs` `chart.mjs` `probe.mjs` `orbit.mjs` `sky.mjs` | the rules and solvers, written so they can be ported to `src/` with little change |
| `story.mjs` | every line the game speaks, in final wording, with its speaker |
| `check-lines.mjs` | checks speakers, the 12-word limit and plain punctuation on all 342 lines |
| `render.mjs`, `render-story.mjs` | print the tables pasted into this file |

Run `node docs/design/check.mjs && node docs/design/check-lines.mjs` after any change to a puzzle or a line. Both must end clean.

## 0. The game in one paragraph

*Horizon* is a survey ship leaving Earth orbit for Saturn's rings and home again. Audrey is its cadet. She is not given a rank. She is given a log, a book that says what she writes, and a captain who reads it. Over five chapters (Deck Four, Moonlight, Red Dust, Giants, Rings; 17 designed puzzles) she builds circuits, turns the Earth, measures the sky in Earths, makes the Moon's faces, drifts through Phobos, plots stars on a grid, finds a lost probe by echoes, sorts ring samples by evidence, throws a probe round Saturn and bends its path home. At the end of every chapter the crew goes to bed and the **night round** is hers: three checks, nobody looking. What she signs in the log is what she did, and a crewmate finds out kindly if it was not. The room she has worked in stays lit, with her own work on its walls.

What the six sources of delight are, so that nothing gets cut for time:

1. **Tactile hardware**: chunky backlit keys, wire tiles you rotate with a tap, golden-bead style place value, a slingshot you pull back.
2. **True planets** drawn with three.js: Earth with cloud and city lights, a cratered Moon with phases, rusty Mars, banded Jupiter, ringed Saturn with shadows.
3. **Discovery in every puzzle**: lamps that glow dimmer when you wire them in a row; a pumice stone that floats; two different ways round Saturn.
4. **A ship that fills with her work**: five rooms, seventeen objects, and a log of honest entries.
5. **A story of small true things**: the night round, the log, the stamps.
6. **A look nobody else in the studio has**: glossy mid-century enamel and backlight on deep space, hard-edged and lit from inside.

## 1. Audit of the current build

### 1.1 What I played

I built the repo and played it in Chrome at 1024x768 (the bridge, Day One, Debris Field, Aurora Station, Sample Sort, Antenna Walk, the captain's deck), read all of `src/games/starship-merit/`, ran `npm test` (187 pass) and read the gate.

- **No title scene.** The page opens straight on a bridge with six cream keys. No name lettering, no Begin, Continue or New game.
- **Look.** Cream, walnut and brass "steampunk cabin". A pink-beige page. Rounded cream buttons with a brown lower edge. A 740x640 rounded picture box with 280 px of empty beige column at its right in landscape. Space appears only through a porthole. The crew are round heads from `kit/wood.js` (dot eyes, peg style). This is the look the bible says to leave, and it is not the mid-century space age of the brief.
- **Content.** 60 jobs: 14 valve reachability boards, 13 star-graph routes, 12 shape and colour tray tasks, 10 three.js dockings steered with six arrow keys, 9 spacewalk panel jobs, 2 finale jobs. Facts taught: almost none. Of the LEARN list (planets and real facts, scale, orbit and gravity, grid coordinates, circuits, sorting by evidence, day and night, Moon phases) it touches none properly: the valve boards are "close the valve by the drip", which is reachability, not a closed loop (a circuit needs a return path); the chart has no coordinates; the sort trays sort by shape and colour, which is looks, not evidence.
- **Structure against the bible.**

| what the code does | rule it breaks |
|---|---|
| Rank ladder cadet to captain, pins, "Captain Audrey" | brief: "earns trust, not rank" |
| `LOCK_SAY`: "The docking bay opens after two deck jobs"; stations greyed | bible: no locked-thing teasing |
| Five star medals on the captain's deck | bible: no star ratings |
| `watch` counter and "captain's watch" replays | bible: no streaks or counters |
| `afterMerit` opens the next job by itself | bible: no autoplay, "do not start the next chapter automatically" |
| One-step hint; idle hint after 14 s | bible: three-step ladder, about 25 s |
| "Two crew" pair mode where a grown-up plays a crewmate | not asked for; costs every puzzle a second code path; dropped |
| Wooden kit faces, cream rounded keys | bible: no peg people, no shared cream buttons |
| No Continue or New game, no free play, no grown-ups note, no `__sparkleTest` | bible structure list and technical rules |
| Fredoka font, `theme-color` `#E6D5B8`, wood icons | bible: replace; brief: Orbitron and Space Grotesk |

### 1.2 What stays, what is adapted, what goes

| area | files | verdict | why |
|---|---|---|---|
| Storage key and save robustness | `progress.js` (key `sparkle-games:starship-merit`, try/catch on storage) | **keep the key and the habit**, rewrite the payload as v3 (section 8) | the bible says keep the key |
| Voice pipeline | `speech.js` (`createSpeech`, `RESPELL`, speaker chaining), `src/voice/**` | **keep**, extend `RESPELL`; narrator entry `starship-merit` stays M5 | works, tested, not ours to touch |
| Line plumbing | `lines.js` (`partsOf`, `textOf`, `{ text, who }` parts) | **adapt**: keep the part model, replace the content with `docs/design/story.mjs` | the model is right |
| Name migration | `legacy.js` (`renameOld`, `jobIdNow`) | **keep** and extend with the id map in 8.4 | old saves still load |
| Press handling | `press.js` (`bindPress`, `hushPointers`) | **keep** | ghost-click protection earns its place |
| Frame loop and drag helpers | `kit/motion.js` (`loop`, `clampFrame`, `ease`), `kit/touch.js` (`trackDrag`, `FINGER`) | **keep** | generic |
| Wheel maths | `spin.js` (`pointerAngle`, `dragWheel`, inertia, quarter snap) | **adapt**: add a free mode with no quarter snap; reuse for Earth, the Moon's dial, the mend wheel | tested angle maths |
| Valve flow | `flow.js` (reachability, valves, levers) | **drop** | not a circuit; replaced by `wire.js` (closed loop, series, parallel, switches, short) |
| Star-graph chart | `chart.js`, `views/chart-view.js` | **drop** | replaced by coordinate chart (`grid.js`) |
| Docking | `dock*.js`, `dock-view.js`, `views/dock-mission.js`, `drift.js` | **drop**; the idea "never a miss, ease back to the last good place" survives in the orbit sim's tether | six arrow keys were fiddly; replaced by the slingshot launch in `orbit.js` |
| Sorting trays | `science.js`, `views/science-view.js` | **drop** | replaced by evidence tests (`evidence.js`) |
| Spacewalk panels | `walk.js`, `views/walk-view.js`, `views/hands.js` | **drop** | replaced by drift walk (`drift.js`) |
| Painting | `painting.js` (1917 lines), `art.js`, `faces.js`, `views/backdrop.js`, `views/ship.js`, `views/log.js` | **drop** | brass and cream; the new art is drawn fresh (section 6) |
| Styles | `game.css` (2186 lines), `src/style.css` (Fredoka, wooden tokens) | **drop**, rewrite | new world |
| Catalog and progress rules | `catalog.js`, `crew.js` ranks and pins | **drop**; `crew.js` keeps `member()` from `cast.js` | ranks and padlocks are out |
| Wood kit | `kit/wood.js`, `test/kit-wood.test.js` | **drop** | peg people |
| Hub leftovers | `src/hub.js`, `src/games/registry.js` | `hub.js` unused by `main.js`: **delete**; keep `registry.js` and `meta.js` only if the studio hub imports `meta.js` (it needs the 160x150 tile) | standalone repo |
| three.js | `three@^0.186.1` | **keep as the only runtime dependency**, now for planets, not docking | brief: "three.js where present" |
| Tests | `test/voice-*`, `audio-session`, `press`, `kit-motion`, `kit-touch` | **keep** | not ours |
| Tests | all `starship-merit-*.test.js`, `kit-wood.test.js` | **delete** with the code they test; replace per section 9 | dead tests |
| Voice, audio, gesture, guards, pwa, sound.js, vercel.json | | **do not touch** | bible |

Bundle note: three costs about 130 kB gzipped (the old dock chunk was 132 kB), allowed because this is a three game. Keep the rest under 300 kB gzip. Import only what is used (`WebGLRenderer`, `Scene`, `PerspectiveCamera`, `OrthographicCamera`, `Mesh`, `SphereGeometry`, `RingGeometry`, `ShaderMaterial`, `CanvasTexture`, `Points`, `Sprite`, `Color`, `Vector3`); no `three/examples`.

### 1.3 Gate facts that shape the design

Read from `qa/gate.mjs`, not guessed:

- Five cells: Chrome 1024x768, Chrome 768x1024, WebKit 1024x768, WebKit 768x1024 and a Chrome cell with `reducedMotion: 'reduce'`. All five run `scripts/play.mjs` and need `{ solved >= 2, continued: true, reset: true }`. **Every puzzle must finish in the reduced cell.** So no solve may wait for an animation or a spoken line; motion is decoration over an already-final state. Under reduced motion all glides are instant, loops stop, and transitions are 150 ms fades.
- The gate aborts `.onnx` and `.wasm`, so the voice model never loads in it. **No flow may wait for speech to finish.**
- Any request to another origin fails the cell, so **`play.mjs` never taps Home** (it navigates to the hub URL).
- WebGL works in the gate's WebKit (checked: WebGL 2, 16384 textures), but the game still needs a 2D fallback (6.7).
- The late-stylesheet check loads WebKit under reduced motion with CSS delayed 500 ms and compares the sizes of the first 80 `button, [role=button], canvas, svg` elements. **The title DOM must be deterministic**: fixed element count and order, nothing random, nothing that appears on a timer. Start through `whenStyled` (copy `shared/ready.js` to `src/ready.js` and `shared/ready.test.js` to `test/`), and relayout from a `ResizeObserver` on the stage.
- The broken-save probe writes `{"v":99,"x":[1,` and then `{"v":2,"chapter":"zz","done":7,"progress":null}` under every `'sparkle-...'` string it finds in `src/games/starship-merit/**/*.js`. Version 2 is the **old shape**, so the v2 to v3 migration is exactly what receives that garbage. It must return a fresh save, not throw. There must be exactly one such key literal (8.1).
- Buttons smaller than 60 px are reported as warnings; off-screen buttons likewise. The page must never scroll.

## 2. Story bible

### 2.1 The crew and the voices

| who | role | voice (`who`) | look in one line |
|---|---|---|---|
| Horizon | the ship's own calm voice; narrates | `narrator` (preset M5, speed 0.78, already registered) | none; speaks over the scene |
| Audrey | cadet, the player; her log lines are read in her voice | `audrey` | golden blonde ponytail, cream coverall |
| Mommy | the captain and navigator | `mommy` | long light-brown hair, navy jacket over the coverall |
| Daddy | chief engineer | `daddy` | short blond hair, orange vest |
| Mia | science officer | `mia` | long black hair, cyan scarf-collar |
| Luke | spacewalker | `luke` | dark swept hair, orange sleeves |
| Pip | a round helper the size of a grapefruit; **mute, speaks in lights and little hops** | none | cream sphere, orange belt, one cyan lens eye |

Names, pronouns and hair colours come from `src/cast.js` only (`CAST.mommy` and so on). No ages, surnames or real-life details are added. The crew's roles are the ones the game already had. Pip never speaks, so it needs no voice, and nothing is lost when the voice is off.

### 2.2 The virtue in play: three moments, each with both branches and a mend

The brief asks for a cadet who "does the job when no one looks, tells the truth in the log, shares the credit". Each is a thing she **does** with her hands, never a lecture. All three are safe: nothing is lost, nobody is cross, every branch can be mended, and mending is the best entry in the log.

#### A. The night round (the job when no one looks): at the end of every chapter

The chapter's last puzzle ends. The room goes to night light (deep blue, a few amber lamps). The crewmate of the chapter yawns and goes to bed (`round.leave`). The narrator says `round.start`: "Nobody will look. The log will say what you write."

Three **check tabs** glow amber on the room's walls (names and readings in `story.mjs`, section 2.5). Tapping one plays a short reading (a needle settles, a lamp turns green) and lights one of three green lamps on the **round plate** at the bottom. **Exactly one tab per round has a fault.** Which one is fixed in the data (`fault: true`), the same every time, and the tabs look identical until tapped, so she cannot see it from outside. Tapping the faulty tab shows the fault and gives her a one-gesture mend right there (`mend.gesture`): she turns a wheel, wipes a lens, clips a tether, taps a chart square, flips a switch. When she has mended it, the plate lamp lights green and the log line reads as in branch 1.

The **Sign the round** key (84 px, a big stamp) is always live. It never asks her to finish.

- **Branch 1, she checks all three.** Sign. Log line (in her voice): `logAll`, for example "Night round: all three checked. I tightened the loose coolant wheel." The next chapter has no fallout.
- **Branch 2, she signs with some unchecked.** A card opens: "What goes in the log?" (`ROUND_CARDS.ask`). **Two picture cards of equal size**, each read aloud in Audrey's voice when tapped once and chosen on the second tap (so she hears it first):
  - claim: three green lamps, "All three checked."
  - truth: two green lamps and one dark, "Two checked. One still to do."
  The truthful card always matches the lamps on the round plate behind it: that is the control of error, the material shows what is true. The truthful card sits on the left in rounds 1, 3, 5 and on the right in rounds 2, 4 (`truthSide`) so position teaches nothing.
  - **2a, she chooses truth.** Pip points at the dark tab: "Check the last one now?" (`again`) with two equal keys, **Check it** and **Leave it**. If she checks, the plate completes and the entry becomes branch 1's. If she leaves it, the log says `logTruth` ("Night round: two checked. The coolant wheel is still to do.") and the fault waits. At the start of the next chapter the crewmate says `falloutTruth` ("Thanks for writing it down. Let us fix it together.") and the mend gesture plays with the crewmate's hand beside hers. Their stamp is offered automatically (they helped).
  - **2b, she chooses the claim.** The log says `logClaim` in plain ink: "Night round: all three checked." Nothing happens now. At the start of the next chapter the fault shows (`fallout`, for example Daddy: "The coolant wheel is loose, and it drips."). Nobody scolds, no sound turns sour, no colour turns red. The crewmate looks at the log page and then at her. She does the mend gesture. Then the **correction ritual**: the book opens at the old line; the narrator says `correct.strike` ("Cross out the line. Then write what really happened."); she drags a pen across the line (a gold line draws along her finger); a new line writes itself in gold ink in her voice (`newLine`: "I did not check the wheel. Now it is fixed."); the crewmate says "That is a good log." The old line stays visible under the strike, because a true log keeps its history. A small gold underline marks the entry for ever (`corrected: true`).
- **The last round (chapter 5)** works the same way, with the fallout in the ending, not a next chapter (2.7).

The fault is real in the story world in all branches: it is the thing the chapter's room needs. A child who checks everything meets the fault and fixes it in the moment, and gets the same warm line from the crew. There is no penalty path and no reward path; there is a true log and a corrected one, and the crew trusts both.

#### B. The honest log (telling the truth)

The log is a book (section 5.3). Every puzzle writes one first-person line into it at once (`log` lines in 2.5), in her voice, from what really happened. The log is never edited behind her back and never hides history. Its **only** moment of choice is the round card above. Its only moment of repair is the correction ritual. Together these are the whole "tells the truth in the log" beat, and the ending reads them (2.7).

#### C. Credit stamps (sharing the credit)

Every puzzle has a **hint ladder** (3.3). Rung 2 and rung 3 are the crewmate's own help ("Daddy says...", "Watch, I will do one step"). Using either marks the puzzle `helped: [crewId]`.

At the end of a chapter, after the round, the log opens on **the credit page**. For each puzzle in which a crewmate helped, the page shows the puzzle's log line with that crewmate's **blank stamp**: a dashed round outline holding their small portrait. She presses the stamp pad (an enamel key, 84 px) and drags it onto the outline, or taps pad then outline. The stamp prints their name in ink with a soft thump, the crewmate's portrait does a glad state, and the narrator says `STAMPS.inked`. She cannot get this wrong and nothing is mandatory.

If she leaves a stamp blank, nothing is lost. The outline stays on the page. Once, in the chapter's resting scene, the narrator says `STAMPS.late` ("Mia's stamp is still blank on these jobs."), and the same outline waits in the Log for ever and can be inked at any time. In the ending the Ring Report page shows every blank outline, and the final stamp board (2.7) lets her ink them all in one place. Mending is one press.

There are also stamps for puzzles she did without help: her own stamp prints automatically, so the page looks complete and the blanks are only ever somebody else's.

### 2.3 How the five chapters go (place, light, new idea)

| # | chapter | place and light | one new idea | crewmate | the puzzles | how it ends |
|---|---|---|---|---|---|---|
| 1 | **Deck Four** | engineering deck in low Earth orbit; sunrise through a long window: orange rim light, Earth's blue-green limb | a circuit is a closed loop | Daddy | lamp-on, two-lamps, bright-lamps | round 1 in engineering; rest scene: the lit deck |
| 2 | **Moonlight** | the observatory dome, in orbit round the Moon; cold silver earthlight, Earth a blue lamp in black sky | light and shadow in Earth, Moon, Sun | Mia | spin-earth, pea-seed, moon-faces, moon-window | round 2 in the dome; rest scene: Moon-face lanterns |
| 3 | **Red Dust** | the airlock bay and Phobos's surface; butterscotch Mars-glow, long violet shadows, dust haze | nothing slows you in space | Luke | push-off, handrails, buddy-line | round 3 in the airlock; rest scene: route cards on the wall |
| 4 | **Giants** | the chart room, in the asteroid belt with Jupiter glowing amber; indigo shadows | every place has a name (coordinates) | Mommy | which-square, safe-lane, lost-probe | round 4 in the chart room; rest scene: her W of stars |
| 5 | **Rings** | the bridge and the lab at Saturn's rings; pale gold ring-shine, the planet's long blue shadow | evidence, and falling around | Mia and Mommy | ring-samples, falling-around, mystery-trays, slingshot-home | last round on the bridge; the ending |

Difficulty ramp (designed 1 to 10, section 4): 1, 3, 5 | 2, 3, 4, 6 | 3, 5, 7 | 3, 5, 8 | 5, 6, 9, 10. Each chapter starts easier than the last one ended, because it starts a new material. The last two puzzles (mystery-trays 9, slingshot-home 10) are the ones an adult will stop and think about.

Each chapter has its own place, hour, weather and palette bias (6.3), so no two backdrops are a recolour of each other.

### 2.4 Chapter flow (what happens in what order)

1. **Hall.** She taps the glowing room. If a fallout is waiting (2.2 A), it plays first: the crewmate's line, the mend gesture, and (if she claimed) the correction ritual.
2. **Opening.** Three or four illustrated panels (6.9). Tap anywhere or the arrow key to go on; each panel's line is spoken once and can be repeated. The first chapter has the prologue panels first. Panels can be skipped with a key, and are skipped automatically the second time she enters the chapter.
3. **Puzzles.** The chapter board shows the chapter's puzzles as numbered lamp keys in a row. **All of the chapter's puzzles are open from the start** (self-chosen work, no padlocks); the suggested next one glows. Entering a puzzle plays its crew `hello` line once, then the `prompt`.
4. After each puzzle: **the log writes its line** (page turn sound), the **Discovery card** slides in (a fact with a picture, read by the crewmate), and she chooses with two equal keys: **Next job** and **Ship** (back to the chapter board). Nothing starts by itself.
5. When the last puzzle of the chapter is solved: **the night round**, then **the credit page**, then **the rest scene**.
6. **Rest scene.** Full-bleed picture of the room with everything she made in it. One narrator line (`rest`). **Three equal keys**: **Look around** (visit the room), **Next voyage** (the next chapter's name on the key, not a promise), **Sky workshop** (free play). After her third finished chapter in one sitting (a counter in memory, not saved) the rest scene also plays `title.pause` once, and the lamps dim a little. The keys do not change. After the last chapter there is no Next voyage key (the ending replaces it).

### 2.5 Every line (final wording)

All lines are in `docs/design/story.mjs`, keyed as `chapter.puzzle.field`, and `check-lines.mjs` verifies them: 342 lines, every speaker one of `narrator, audrey, mommy, daddy, mia, luke`, **12 words at most (the longest is 12)**, no ellipsis. Prompts are shown as text at 26 px or more and spoken; tapping the text or the speaker key repeats it. A line with `{leg}`, `{route}` or `{name}` is filled in by the game.

Notes on fields:

- `hello` is said once per puzzle the first time it opens (by the chapter's crewmate; it also names the idea). `prompt` is the standing instruction in the plate. Puzzles with several rounds use `prompts[i]` for round `i`.
- `h1` is hint rung 1 (narrator, with Pip pointing); `h2` / `h2s[i]` is rung 2 (the crewmate's clue). Rung 3 is `HINTS.show`, said by the helping crewmate, then they do one step.
- `solved`, `solvedEach[i]`, `solvedStages[i]` say what the **effect** is ("The pin has seen a whole day"), never that she is clever.
- `facts` are the Discovery cards, spoken by the crewmate and filed in the Log's Discoveries tab. `facts[].when` picks the fact by what happened (series or parallel).
- `log` is the first-person entry written when the puzzle is solved.

**Title, new game, pause**

| key | who | line |
|---|---|---|
| `title.title` | narrator | Starship Merit. A ship, a crew, and one cadet's log. |
| `title.new-ask` | narrator | Start a new log? The old one will be replaced. |
| `title.new-done` | narrator | A clean log is open. The voyage begins again. |
| `title.pause` | narrator | Horizon is quiet. A good time to rest your eyes. |

**Prologue (first panels of chapter 1)**

| key | who | line |
|---|---|---|
| `prologue.pro-1` | narrator | Horizon circles Earth every ninety minutes. |
| `prologue.pro-2` | narrator | That is sixteen sunrises every day. |
| `prologue.pro-3` | mommy | Welcome aboard, Audrey. I am the captain. |
| `prologue.pro-4` | mommy | This is the ship's log. It says what you write. |
| `prologue.pro-5` | narrator | Pip rides on her shoulder, and speaks in lights. |
| `prologue.pro-6` | daddy | Deck four first. The lamps need a cadet. |

### Chapter lines: Deck Four

**Deck Four: opening panels and rest scene**

| key | who | line |
|---|---|---|
| `deck-four.rest.rest-1` | narrator | The engineering deck glows with her lamps. |

**Deck Four / lamp-on**

| key | who | line |
|---|---|---|
| `deck-four.lamp-on.hello` | daddy | A lamp needs a loop. Power goes out, then comes home. |
| `deck-four.lamp-on.prompt` | narrator | Build a loop from the battery, through the lamp, and back. |
| `deck-four.lamp-on.h1` | narrator | Start at the plus end of the battery. |
| `deck-four.lamp-on.h2` | daddy | Out of plus, round the lamp, back into minus. |
| `deck-four.lamp-on.solved` | narrator | The loop is closed. The lamp is lit. |
| `deck-four.lamp-on.facts.0` | daddy | Power only flows in a closed loop. A gap stops it. |
| `deck-four.lamp-on.log` | audrey | I made a closed loop. The lamp lit. |

**Deck Four / two-lamps**

| key | who | line |
|---|---|---|
| `deck-four.two-lamps.hello` | daddy | Two lamps, one battery. Can they both shine? |
| `deck-four.two-lamps.prompt` | narrator | Light both lamps with one battery. |
| `deck-four.two-lamps.h1` | narrator | Every lamp needs a way round to the battery. |
| `deck-four.two-lamps.h2` | daddy | Send the wire through one lamp, then the next. |
| `deck-four.two-lamps.solved` | narrator | Both lamps glow. |
| `deck-four.two-lamps.solvedDim` | narrator | Both lamps glow, but dim. They share one push. |
| `deck-four.two-lamps.solvedBright` | narrator | Both lamps glow bright. Each has its own way round. |
| `deck-four.two-lamps.facts.series` | daddy | Lamps in a row share the push, so each glows dimmer. |
| `deck-four.two-lamps.facts.parallel` | daddy | Side by side, each lamp gets the full push. |
| `deck-four.two-lamps.log` | audrey | I lit two lamps with one battery. |

**Deck Four / bright-lamps**

| key | who | line |
|---|---|---|
| `deck-four.bright-lamps.hello` | daddy | Bright, this time. And the second lamp gets a switch. |
| `deck-four.bright-lamps.prompt` | narrator | Both lamps bright. The switch turns off only the second. |
| `deck-four.bright-lamps.h1` | narrator | Give each lamp its own path from the battery. |
| `deck-four.bright-lamps.h2` | daddy | A T-piece splits the wire. Lamps side by side stay bright. |
| `deck-four.bright-lamps.solved` | narrator | Lamp one stays lit. The switch rules lamp two. |
| `deck-four.bright-lamps.facts.0` | daddy | A switch is a gap you can close. Open means no power. |
| `deck-four.bright-lamps.log` | audrey | I made both lamps bright. The switch turns one off. |

**Deck Four: night round**

| key | who | line |
|---|---|---|
| `deck-four.round.leave` | mommy | I am off watch. The night round is yours. |
| `deck-four.round.start` | narrator | Nobody will look. The log will say what you write. |
| `deck-four.round.tabs.lamp.ok` | narrator | Steady and green. |
| `deck-four.round.tabs.wheel.found` | narrator | The wheel is loose. Turn it snug. |
| `deck-four.round.tabs.wheel.fixed` | narrator | Snug now. No more drips. |
| `deck-four.round.tabs.cell.ok` | narrator | Full and green. |
| `deck-four.round.logAll` | narrator | Night round: all three checked. I tightened the loose coolant wheel. |
| `deck-four.round.logAllClean` | narrator | Night round: all three checked. |
| `deck-four.round.logTruth` | narrator | Night round: two checked. The coolant wheel is still to do. |
| `deck-four.round.logClaim` | narrator | Night round: all three checked. |
| `deck-four.round.fallout` | daddy | The coolant wheel is loose, and it drips. |
| `deck-four.round.falloutTruth` | daddy | Thanks for writing it down. Let us fix it together. |
| `deck-four.round.mend.say` | narrator | Turn the wheel until it is snug. |
| `deck-four.round.mend.done` | daddy | Snug. Thank you for fixing it. |
| `deck-four.round.correct.strike` | narrator | Cross out the line. Then write what really happened. |
| `deck-four.round.correct.newLine` | narrator | I did not check the wheel. Now it is fixed. |
| `deck-four.round.correct.done` | daddy | That is a good log. |

### Chapter lines: Moonlight

**Moonlight: opening panels and rest scene**

| key | who | line |
|---|---|---|
| `moonlight.intro.moon-1` | narrator | Horizon swings round the Moon. |
| `moonlight.intro.moon-2` | narrator | Earth hangs in the black sky like a blue lamp. |
| `moonlight.intro.moon-3` | mia | This is the observatory. I watch the sky from here. |
| `moonlight.intro.moon-4` | mia | Today we learn how Earth, Moon, and Sun dance. |
| `moonlight.rest.rest-2` | narrator | The observatory holds her Moon faces, one by one. |

**Moonlight / spin-earth**

| key | who | line |
|---|---|---|
| `moonlight.spin-earth.hello` | mia | Earth turns once a day. Let us watch it turn. |
| `moonlight.spin-earth.prompt` | narrator | Turn Earth. Show the pin its noon. |
| `moonlight.spin-earth.prompts.0` | narrator | Turn Earth. Show noon at the pin. |
| `moonlight.spin-earth.prompts.1` | narrator | Now show sunset. |
| `moonlight.spin-earth.prompts.2` | narrator | Now show midnight. |
| `moonlight.spin-earth.prompts.3` | narrator | Now show sunrise. |
| `moonlight.spin-earth.h1` | narrator | Noon is when the pin faces the Sun. |
| `moonlight.spin-earth.h2s.0` | mia | At noon, the pin points straight at the Sun. |
| `moonlight.spin-earth.h2s.1` | mia | At sunset, the pin sits on the edge of the light. |
| `moonlight.spin-earth.h2s.2` | mia | At midnight, the pin faces away from the Sun. |
| `moonlight.spin-earth.h2s.3` | mia | At sunrise, the pin is just coming into the light. |
| `moonlight.spin-earth.solved` | narrator | The pin has seen a whole day. |
| `moonlight.spin-earth.facts.0` | mia | Earth turns once a day. That makes day and night. |
| `moonlight.spin-earth.facts.1` | mia | Earth turns toward the east, so the Sun rises there. |
| `moonlight.spin-earth.log` | audrey | I turned Earth. I saw noon, sunset, midnight, sunrise. |

**Moonlight / pea-seed**

| key | who | line |
|---|---|---|
| `moonlight.pea-seed.hello` | mia | Let us shrink the sky. Earth becomes a pea. |
| `moonlight.pea-seed.prompts.0` | narrator | How many Earths fit between? Fill the gap. |
| `moonlight.pea-seed.prompts.1` | narrator | The Sun is one hundred nine Earths wide. Build that. |
| `moonlight.pea-seed.h1` | narrator | Lay the ten-bars end to end. |
| `moonlight.pea-seed.h2` | mia | Ten ones make a ten-bar. Ten bars make a hundred. |
| `moonlight.pea-seed.solvedStages.0` | narrator | The gap is full. It is thirty Earths. |
| `moonlight.pea-seed.solvedStages.1` | narrator | One hundred nine Earths fit across the Sun. |
| `moonlight.pea-seed.solved` | narrator | The sky is measured in Earths. |
| `moonlight.pea-seed.facts.0` | mia | Earth as a pea puts the Moon a ruler away. |
| `moonlight.pea-seed.facts.1` | mia | The Sun would be wider than a door, far down the street. |
| `moonlight.pea-seed.log` | audrey | I measured the sky in Earths. The Moon is thirty away. |

**Moonlight / moon-faces**

| key | who | line |
|---|---|---|
| `moonlight.moon-faces.hello` | mia | The Moon makes no light. The Sun lights half of it. |
| `moonlight.moon-faces.prompts.0` | narrator | Make a full Moon. |
| `moonlight.moon-faces.prompts.1` | narrator | Make a new Moon. |
| `moonlight.moon-faces.prompts.2` | narrator | Make a first quarter. |
| `moonlight.moon-faces.prompts.3` | narrator | Make a last quarter. |
| `moonlight.moon-faces.prompts.4` | narrator | Make a waxing crescent. |
| `moonlight.moon-faces.prompts.5` | narrator | Make a waning gibbous. |
| `moonlight.moon-faces.notes.0` | narrator | All of the lit half faces us. |
| `moonlight.moon-faces.notes.1` | narrator | The lit half faces away from us. |
| `moonlight.moon-faces.notes.2` | narrator | Half is lit, on the right. |
| `moonlight.moon-faces.notes.3` | narrator | Half is lit, on the left. |
| `moonlight.moon-faces.notes.4` | narrator | Waxing means growing. A thin sliver is lit. |
| `moonlight.moon-faces.notes.5` | narrator | Waning means shrinking. Gibbous means more than half lit. |
| `moonlight.moon-faces.h1` | narrator | The Sun is on the right. The lit half faces it. |
| `moonlight.moon-faces.h2` | mia | Look at the little window. Match the picture. |
| `moonlight.moon-faces.solvedEach.0` | narrator | A full Moon. |
| `moonlight.moon-faces.solvedEach.1` | narrator | A new Moon. We cannot see it. |
| `moonlight.moon-faces.solvedEach.2` | narrator | A first quarter. |
| `moonlight.moon-faces.solvedEach.3` | narrator | A last quarter. |
| `moonlight.moon-faces.solvedEach.4` | narrator | A waxing crescent. |
| `moonlight.moon-faces.solvedEach.5` | narrator | A waning gibbous. |
| `moonlight.moon-faces.solved` | narrator | The Moon changes shape as it circles Earth. |
| `moonlight.moon-faces.facts.0` | mia | The Sun always lights half of the Moon. |
| `moonlight.moon-faces.facts.1` | mia | The Moon takes about a month to circle Earth. |
| `moonlight.moon-faces.facts.2` | mia | We always see the same face of the Moon. |
| `moonlight.moon-faces.log` | audrey | I made six faces of the Moon. |

**Moonlight / moon-window**

| key | who | line |
|---|---|---|
| `moonlight.moon-window.hello` | mia | Now the pin's window. Match each sky picture. |
| `moonlight.moon-window.prompts.0` | narrator | Full Moon, high at midnight. |
| `moonlight.moon-window.prompts.1` | narrator | Half Moon, overhead at sunset. |
| `moonlight.moon-window.prompts.2` | narrator | Full Moon, rising as the Sun sets. |
| `moonlight.moon-window.prompts.3` | narrator | A thin crescent, low in the west. |
| `moonlight.moon-window.h1` | narrator | Turn Earth for the time. Move the Moon for its shape. |
| `moonlight.moon-window.h2s.0` | mia | At midnight, the pin faces away from the Sun. |
| `moonlight.moon-window.h2s.1` | mia | At sunset, the pin sits on the edge of the light. |
| `moonlight.moon-window.h2s.2` | mia | A full Moon sits opposite the Sun. |
| `moonlight.moon-window.h2s.3` | mia | Just after sunset, a young Moon is near the Sun. |
| `moonlight.moon-window.solved` | narrator | The window matches the picture. |
| `moonlight.moon-window.facts.0` | mia | A full Moon rises when the Sun sets. |
| `moonlight.moon-window.facts.1` | mia | A half Moon is high up at sunset. |
| `moonlight.moon-window.log` | audrey | I matched four skies by time and Moon. |

**Moonlight: night round**

| key | who | line |
|---|---|---|
| `moonlight.round.leave` | mia | I am off to bed. The dome is yours tonight. |
| `moonlight.round.start` | narrator | Nobody will look. The log will say what you write. |
| `moonlight.round.tabs.cap.ok` | narrator | Off, and clean. |
| `moonlight.round.tabs.clock.ok` | narrator | Ticking true. |
| `moonlight.round.tabs.seal.found` | narrator | Damp is creeping in. Wipe the dew away. |
| `moonlight.round.tabs.seal.fixed` | narrator | Clear again. The seal holds. |
| `moonlight.round.logAll` | narrator | Night round: all three checked. I wiped the dew off the dome. |
| `moonlight.round.logAllClean` | narrator | Night round: all three checked. |
| `moonlight.round.logTruth` | narrator | Night round: two checked. The dome seal is still to do. |
| `moonlight.round.logClaim` | narrator | Night round: all three checked. |
| `moonlight.round.fallout` | mia | Dew on the telescope. The dome seal let damp in. |
| `moonlight.round.falloutTruth` | mia | Thanks for writing it down. Let us wipe it together. |
| `moonlight.round.mend.say` | narrator | Rub the glass until it is clear. |
| `moonlight.round.mend.done` | mia | Clear. Thank you for fixing it. |
| `moonlight.round.correct.strike` | narrator | Cross out the line. Then write what really happened. |
| `moonlight.round.correct.newLine` | narrator | I did not check the dome seal. Now it is fixed. |
| `moonlight.round.correct.done` | mia | That is a good log. |

### Chapter lines: Red Dust

**Red Dust: opening panels and rest scene**

| key | who | line |
|---|---|---|
| `red-dust.intro.dust-1` | narrator | Mars is rusty red, dusty, and cold. |
| `red-dust.intro.dust-2` | narrator | Its tallest volcano is two and a half Everests high. |
| `red-dust.intro.dust-3` | narrator | Phobos is a lumpy little moon, as wide as a town. |
| `red-dust.intro.dust-4` | luke | Its pull is so soft, a jump takes minutes. |
| `red-dust.rest.rest-3` | narrator | The airlock bay holds her tracks across Phobos. |

**Red Dust / push-off**

| key | who | line |
|---|---|---|
| `red-dust.push-off.hello` | luke | Push off, and you keep going. Nothing slows you. |
| `red-dust.push-off.prompt` | narrator | Drag to push Audrey. Get her to the hatch. |
| `red-dust.push-off.h1` | narrator | A wall will stop her. Use it. |
| `red-dust.push-off.h2` | luke | Push right. The wall will stop her. |
| `red-dust.push-off.solved` | narrator | Audrey reached the hatch. |
| `red-dust.push-off.facts.0` | luke | In space nothing rubs you, so you keep drifting. |
| `red-dust.push-off.log` | audrey | I pushed off and stopped at the wall. |

**Red Dust / handrails**

| key | who | line |
|---|---|---|
| `red-dust.handrails.hello` | luke | Handrails help. Grab one as you pass. |
| `red-dust.handrails.prompt` | narrator | Reach the hatch. A rail stops you as you pass. |
| `red-dust.handrails.h1` | narrator | Look for a rail along the way. |
| `red-dust.handrails.h2` | luke | A rail is a brake. Use one to turn a corner. |
| `red-dust.handrails.solved` | narrator | The hatch, one grab at a time. |
| `red-dust.handrails.facts.0` | luke | Astronauts clip to rails so they cannot drift away. |
| `red-dust.handrails.log` | audrey | I grabbed a rail to turn the corner. |

**Red Dust / buddy-line**

| key | who | line |
|---|---|---|
| `red-dust.buddy-line.hello` | luke | Two of us now. We can stop each other. |
| `red-dust.buddy-line.prompt` | narrator | Audrey and Luke each reach their own hatch. |
| `red-dust.buddy-line.h1` | narrator | A friend in your way is a brake. |
| `red-dust.buddy-line.h2` | luke | Move one of us so the other can stop. |
| `red-dust.buddy-line.solved` | narrator | Both at their hatches. They stopped each other. |
| `red-dust.buddy-line.facts.0` | luke | Phobos circles Mars more than three times a day. |
| `red-dust.buddy-line.log` | audrey | Luke and I used each other to stop. |

**Red Dust: night round**

| key | who | line |
|---|---|---|
| `red-dust.round.leave` | luke | I am off to bed. The airlock is yours tonight. |
| `red-dust.round.start` | narrator | Nobody will look. The log will say what you write. |
| `red-dust.round.tabs.clip.found` | narrator | The clip is open. Fasten it to the ring. |
| `red-dust.round.tabs.clip.fixed` | narrator | Clipped. The tether is safe. |
| `red-dust.round.tabs.helmet.ok` | narrator | Tight and green. |
| `red-dust.round.tabs.air.ok` | narrator | Full and green. |
| `red-dust.round.logAll` | narrator | Night round: all three checked. I clipped the open tether. |
| `red-dust.round.logAllClean` | narrator | Night round: all three checked. |
| `red-dust.round.logTruth` | narrator | Night round: two checked. The tether clip is still to do. |
| `red-dust.round.logClaim` | narrator | Night round: all three checked. |
| `red-dust.round.fallout` | luke | My tether is floating loose. The clip is open. |
| `red-dust.round.falloutTruth` | luke | Thanks for writing it down. Let us clip it together. |
| `red-dust.round.mend.say` | narrator | Drag the clip onto the ring. |
| `red-dust.round.mend.done` | luke | Clipped. Thank you for fixing it. |
| `red-dust.round.correct.strike` | narrator | Cross out the line. Then write what really happened. |
| `red-dust.round.correct.newLine` | narrator | I did not check the tether clip. Now it is clipped. |
| `red-dust.round.correct.done` | luke | That is a good log. |

### Chapter lines: Giants

**Giants: opening panels and rest scene**

| key | who | line |
|---|---|---|
| `giants.intro.gi-1` | narrator | Between Mars and Jupiter lies the asteroid belt. |
| `giants.intro.gi-2` | narrator | It looks crowded. It is mostly empty space. |
| `giants.intro.gi-3` | narrator | Jupiter is the biggest planet, and it glows amber. |
| `giants.intro.gi-4` | mommy | A good map names every square. Letter first, then number. |
| `giants.rest.rest-4` | narrator | The chart room shows her stars, square by square. |

**Giants / which-square**

| key | who | line |
|---|---|---|
| `giants.which-square.hello` | mommy | Each square has a name: a letter, then a number. |
| `giants.which-square.prompts.0` | narrator | Put a beacon on A3. |
| `giants.which-square.prompts.1` | narrator | Put a beacon on B1. |
| `giants.which-square.prompts.2` | narrator | Put a beacon on C3. |
| `giants.which-square.prompts.3` | narrator | Put a beacon on D1. |
| `giants.which-square.prompts.4` | narrator | Put a beacon on E3. |
| `giants.which-square.h1` | narrator | Go along to the letter. Then up to the number. |
| `giants.which-square.h2s.0` | mommy | A is the first column. Go up three. |
| `giants.which-square.h2s.1` | mommy | B is the second column. Go up one. |
| `giants.which-square.h2s.2` | mommy | C is the third column. Go up three. |
| `giants.which-square.h2s.3` | mommy | D is the fourth column. Go up one. |
| `giants.which-square.h2s.4` | mommy | E is the fifth column. Go up three. |
| `giants.which-square.solvedEach.0` | narrator | Beacon one is lit. |
| `giants.which-square.solvedEach.1` | narrator | Beacon two is lit. |
| `giants.which-square.solvedEach.2` | narrator | Beacon three is lit. |
| `giants.which-square.solvedEach.3` | narrator | Beacon four is lit. |
| `giants.which-square.solvedEach.4` | narrator | Beacon five is lit. |
| `giants.which-square.solved` | narrator | The beacons draw a W. That is Cassiopeia. |
| `giants.which-square.facts.0` | mommy | Cassiopeia is five stars in the shape of a W. |
| `giants.which-square.log` | audrey | I plotted five stars. They made a W. |

**Giants / safe-lane**

| key | who | line |
|---|---|---|
| `giants.safe-lane.hello` | mommy | Fly straight lines. Pick up both buoys, then reach port. |
| `giants.safe-lane.prompt` | narrator | Tap a square in line with the ship. Rocks block the way. |
| `giants.safe-lane.h1` | narrator | Rocks block straight lines. Find a way round them. |
| `giants.safe-lane.h2` | mommy | Try flying to {leg}. |
| `giants.safe-lane.solved` | narrator | Port reached. The log holds every leg. |
| `giants.safe-lane.facts.0` | mommy | The asteroid belt is mostly empty. Ships pass through safely. |
| `giants.safe-lane.log` | audrey | I flew a safe lane: {route}. |

**Giants / lost-probe**

| key | who | line |
|---|---|---|
| `giants.lost-probe.hello` | mommy | A probe is lost. A ping tells how far it is. |
| `giants.lost-probe.prompt` | narrator | Find the probe. A ping counts the steps to it. |
| `giants.lost-probe.h1` | narrator | Look where the two rings cross. |
| `giants.lost-probe.h2` | mommy | Ping a square at a different distance from each. |
| `giants.lost-probe.solved` | narrator | Found it. The probe answers. |
| `giants.lost-probe.facts.0` | mommy | Radar finds things from the echo of a ping. |
| `giants.lost-probe.facts.1` | narrator | Jupiter's Great Red Spot is a storm wider than Earth. |
| `giants.lost-probe.log` | audrey | I found the lost probe at G4. |

**Giants: night round**

| key | who | line |
|---|---|---|
| `giants.round.leave` | mommy | I am off to bed. The chart room is yours tonight. |
| `giants.round.start` | narrator | Nobody will look. The log will say what you write. |
| `giants.round.tabs.lamp.ok` | narrator | Warm and green. |
| `giants.round.tabs.list.found` | narrator | A beacon is missing. Tap square D5. |
| `giants.round.tabs.list.fixed` | narrator | Beacon D5 is on the chart. |
| `giants.round.tabs.ring.ok` | narrator | True north, green. |
| `giants.round.logAll` | narrator | Night round: all three checked. I added beacon D5 to the chart. |
| `giants.round.logAllClean` | narrator | Night round: all three checked. |
| `giants.round.logTruth` | narrator | Night round: two checked. The beacon list is still to do. |
| `giants.round.logClaim` | narrator | Night round: all three checked. |
| `giants.round.fallout` | mommy | Beacon D5 is missing from the chart. |
| `giants.round.falloutTruth` | mommy | Thanks for writing it down. Let us add it together. |
| `giants.round.mend.say` | narrator | Tap square D5 to add the beacon. |
| `giants.round.mend.done` | mommy | Added. Thank you for fixing it. |
| `giants.round.correct.strike` | narrator | Cross out the line. Then write what really happened. |
| `giants.round.correct.newLine` | narrator | I did not check the beacon list. Now D5 is added. |
| `giants.round.correct.done` | mommy | That is a good log. |

### Chapter lines: Rings

**Rings: opening panels and rest scene**

| key | who | line |
|---|---|---|
| `rings.intro.ri-1` | narrator | Saturn's rings are wider than twenty Earths. |
| `rings.intro.ri-2` | narrator | Yet they are only about ten metres thick. |
| `rings.intro.ri-3` | mia | Let us find out what they are made of. |
| `rings.rest.rest-5` | narrator | The lab shelf holds the ring samples, labelled. |

**Rings / ring-samples**

| key | who | line |
|---|---|---|
| `rings.ring-samples.hello` | mia | Test each sample. Evidence beats looks. |
| `rings.ring-samples.prompt` | narrator | Test the samples. Sort them: ice, rock, or iron. |
| `rings.ring-samples.h1` | narrator | Dip, warm, and try the magnet on one sample. |
| `rings.ring-samples.h2` | mia | Ice floats and melts. Iron sticks to the magnet. |
| `rings.ring-samples.solved` | narrator | Every sample sits in its proper tray. |
| `rings.ring-samples.facts.0` | mia | Saturn's rings are mostly water ice. |
| `rings.ring-samples.facts.1` | mia | Ice floats, rock sinks, and iron sticks to a magnet. |
| `rings.ring-samples.log` | audrey | I sorted six samples by tests, not looks. |

**Rings / falling-around**

| key | who | line |
|---|---|---|
| `rings.falling-around.hello` | mommy | Throw the probe sideways. Fast enough, and it keeps falling around. |
| `rings.falling-around.prompt` | narrator | Launch the probe to pass all three beacons. |
| `rings.falling-around.h1` | narrator | Too slow, it falls in. Too fast, it flies off. |
| `rings.falling-around.h2` | mommy | Aim sideways. Try the middle power. |
| `rings.falling-around.solved` | narrator | The probe circles Saturn. It never lands. |
| `rings.falling-around.facts.0` | mommy | An orbit is falling around something, and always missing. |
| `rings.falling-around.facts.1` | mommy | The Cassini probe circled Saturn for thirteen years. |
| `rings.falling-around.log` | audrey | I made a probe fall around Saturn. |

**Rings / mystery-trays**

| key | who | line |
|---|---|---|
| `rings.mystery-trays.hello` | mia | Two trays, one secret rule. Which test sorts them? |
| `rings.mystery-trays.prompt` | narrator | Work out the rule. Then sort the new samples. |
| `rings.mystery-trays.h1` | narrator | Test the samples already in the trays. |
| `rings.mystery-trays.h2` | mia | Does one test match every sample in a tray? |
| `rings.mystery-trays.solved` | narrator | The rule was floating. Pumice floats too. |
| `rings.mystery-trays.facts.0` | mia | Pumice is rock full of bubbles. It floats. |
| `rings.mystery-trays.facts.1` | mia | Looks can fool us. Tests tell the truth. |
| `rings.mystery-trays.log` | audrey | I found the rule: floating. |

**Rings / slingshot-home**

| key | who | line |
|---|---|---|
| `rings.slingshot-home.hello` | mommy | Saturn is in the way home. Bend the path round it. |
| `rings.slingshot-home.prompt` | narrator | Launch the probe to the home beacon. Gravity bends its path. |
| `rings.slingshot-home.h1` | narrator | The straight line hits Saturn. Go round it. |
| `rings.slingshot-home.h2` | mommy | Two ways home: over the top, or under past Titan. |
| `rings.slingshot-home.solved` | narrator | Home beacon reached. Gravity did the steering. |
| `rings.slingshot-home.facts.0` | mommy | Spacecraft swing past planets to change direction. |
| `rings.slingshot-home.facts.1` | mommy | Voyager 2 swung past four planets. |
| `rings.slingshot-home.log` | audrey | I bent a path round Saturn. |

**Rings: night round**

| key | who | line |
|---|---|---|
| `rings.round.leave` | mommy | We are all off watch. The last round is yours. |
| `rings.round.start` | narrator | Nobody will look. The log will say what you write. |
| `rings.round.tabs.latch.ok` | narrator | Locked and green. |
| `rings.round.tabs.log.ok` | narrator | Shut and green. |
| `rings.round.tabs.bow.found` | narrator | The bow lamp is off. Flip the switch. |
| `rings.round.tabs.bow.fixed` | narrator | Lit. Horizon can be seen. |
| `rings.round.logAll` | narrator | Last round: all three checked. I switched on the bow lamp. |
| `rings.round.logAllClean` | narrator | Last round: all three checked. |
| `rings.round.logTruth` | narrator | Last round: two checked. The bow lamp is still to do. |
| `rings.round.logClaim` | narrator | Last round: all three checked. |
| `rings.round.fallout` | mommy | The bow lamp is dark. Ships could not see us. |
| `rings.round.falloutTruth` | mommy | Thanks for writing it down. Let us light it together. |
| `rings.round.mend.say` | narrator | Flip the switch to light the lamp. |
| `rings.round.mend.done` | mommy | Lit. Thank you for fixing it. |
| `rings.round.correct.strike` | narrator | Cross out the line. Then write what really happened. |
| `rings.round.correct.newLine` | narrator | I did not check the bow lamp. Now it is lit. |
| `rings.round.correct.done` | mommy | That is a good log. |

**Round sign-off card**

| key | who | line |
|---|---|---|
| `round-card.ask` | narrator | What goes in the log? |
| `round-card.claim` | audrey | All three checked. |
| `round-card.truth` | audrey | Two checked. One still to do. |
| `round-card.again` | narrator | Check the last one now? |
| `round-card.stamp` | narrator | Sign the round |
| `round-card.checking` | narrator | Tap each glowing tab. |

**Credit stamps**

| key | who | line |
|---|---|---|
| `stamps.ask` | narrator | Whose name goes on this page? |
| `stamps.blank` | narrator | The stamp is still blank. |
| `stamps.inked` | narrator | Stamped. Their name is in the log. |
| `stamps.late` | narrator | {name}'s stamp is still blank on these jobs. |

**Ending**

| key | who | line |
|---|---|---|
| `ending.end-1` | narrator | Horizon turns for home, with Saturn behind her. |
| `ending.end-2` | mommy | The Ring Report is ready. Whose names go on it? |
| `ending.end-trust-clean` | mommy | I read every line of this log. I trust it. |
| `ending.end-trust-truth` | mommy | You wrote down what was missing. I trust this log. |
| `ending.end-trust-fix` | mommy | You corrected this log yourself. I trust it. |
| `ending.end-5` | narrator | Earth is a blue lamp again, and Audrey keeps the log. |

**Free play**

| key | who | line |
|---|---|---|
| `freeplay.fp-1` | narrator | The sky workshop. Make a star family of your own. |
| `freeplay.fp-2` | narrator | Drag a world out from the star, then let it go. |
| `freeplay.fp-3` | narrator | Your system is saved. Name it, and it stays. |

**Hints**

| key | who | line |
|---|---|---|
| `hint.look` | narrator | Look where Pip points. |
| `hint.show` | any | Watch. I will do one step. |

**Hall**

| key | who | line |
|---|---|---|
| `hall.hall-first` | narrator | Horizon rests. Tap a room to look inside. |
| `hall.hall-next` | narrator | The next room is glowing. |

**Sky workshop: one line per kind of world**

| key | who | line |
|---|---|---|
| `world.rocky` | mia | A rocky world has a hard ground to stand on. |
| `world.ocean` | mia | An ocean world is wet, and its clouds are white. |
| `world.desert` | mia | Mars is a desert world, red with rusty dust. |
| `world.ice` | mia | An ice world is cold, and its ground is frozen. |
| `world.gas` | mia | A gas giant has no ground to stand on. |
| `world.ringed` | mia | Saturn's rings are made of ice, rock and dust. |
| `world.moon` | mia | A moon is a small world that circles a bigger one. |

**Plate notes (feedback, not instructions; text always, voice on tap)**

| key | who | line |
|---|---|---|
| `note.wireShort` | narrator | The power found a shortcut round the lamp. |
| `note.wireGap` | narrator | The loop has a gap. The power stops there. |
| `note.plotWrong` | narrator | That square is {label}. Try the called one. |
| `note.routeBlocked` | narrator | A rock is in the way. |
| `note.routeOff` | narrator | Pick a square in line with the ship. |
| `note.probeEmpty` | narrator | Nothing at {label}. The rings will help. |
| `note.beadsOver` | narrator | Too many. Take one back. |
| `note.beadsShort` | narrator | Not full yet. |
| `note.untested` | narrator | Not enough evidence yet. Test it first. |
| `note.wrongTray` | narrator | The tests say it belongs elsewhere. |
| `note.orbitLanded` | narrator | It landed on Saturn. The tether brings it back. |
| `note.orbitLost` | narrator | It flew away. The tether brings it back. |
| `note.orbitClose` | narrator | Close. Try a little different. |
| `note.driftNo` | narrator | Something is right in the way. |

**Chapter names** (said once when the chapter board opens): `deck-four` Deck Four, `moonlight` Moonlight, `red-dust` Red Dust, `giants` Giants, `rings` Rings.


### 2.6 Facts checked

Every fact shown to her, with the figure it rests on. Moon counts and other numbers that change are not used.

| line | check |
|---|---|
| Horizon circles Earth every ninety minutes; sixteen sunrises a day | the International Space Station orbits in about 92 minutes, 15 to 16 sunrises a day; Horizon is a made-up ship in a similar orbit, and the grown-ups' note says so |
| Earth turns once a day; the Sun rises in the east | rotation 23 h 56 min (24 h Sun to Sun), eastward |
| the Moon is a ruler away if Earth is a pea; the Sun is wider than a door | Earth 12 742 km, Moon distance 384 400 km = 30.2 Earths; Sun 1 391 400 km = 109.2 Earths wide and 149.6 million km = 11 741 Earths away, so at 1 cm per Earth: 30 cm, 109 cm (a doorway is about 90 cm), 117 m (a street) |
| the Sun always lights half of the Moon; about a month round Earth; same face always | 27.3 days round Earth, 29.5 days new Moon to new Moon; tidally locked |
| a full Moon rises when the Sun sets; a half Moon is high at sunset | the first quarter Moon is highest near sunset; the full Moon is opposite the Sun |
| Mars is rusty red from iron-rich dust; its tallest volcano is two and a half Everests | Olympus Mons about 21.9 km, Everest 8.85 km = 2.5 times |
| Phobos is as wide as a town; its pull is so soft a jump takes minutes; it circles Mars more than three times a day | Phobos is 27 x 22 x 18 km; surface gravity about 1/1700 of Earth's; period 7 h 39 min against a Mars day of 24 h 40 min = 3.2 laps |
| in space nothing rubs you, so you keep drifting | Newton's first law, no friction |
| the asteroid belt is mostly empty and ships pass through | spacecraft have crossed it many times unharmed |
| Cassiopeia is five stars in a W | true; it is also a famous northern constellation |
| radar finds things from the echo of a ping | true |
| Jupiter is the biggest planet; the Great Red Spot is a storm wider than Earth | true (about 1.3 Earth widths now) |
| Saturn's rings wider than twenty Earths, about ten metres thick, mostly water ice | the main rings span about 270 000 km = 21 Earths; typical thickness about 10 m; 95 to 99 percent water ice |
| ice floats, rock sinks, iron sticks to a magnet; pumice floats | density of ice 0.92, pumice below 1 because of bubbles; iron-nickel meteorites are magnetic |
| an orbit is falling around something and missing it; Cassini circled Saturn thirteen years; Voyager 2 swung past four planets | Cassini 2004 to 2017; Voyager 2 flew past Jupiter, Saturn, Uranus and Neptune using gravity assists |

New words, each explained in one short line where it first appears: orbit (falling around something), circuit and closed loop (the lamp lines), series and parallel (shown as "in a row" and "side by side"), crescent, gibbous, waxing, waning (`moon-faces.notes`), coordinates (the name of a square), pumice, radar, Cassiopeia.

**Words the voice must be checked on** (the studio's Whisper round-trip, as `speech.js` documents): Phobos, Cassiopeia, Cassini, pumice, gibbous, crescent, waxing, waning, Titan, Voyager, Saturn's, "Mia" (already respelled), "bow" (already respelled), and numerals "109". Add respellings to `RESPELL` only for the ones that fail.

### 2.7 The ending

After the last round (and any mend) the bridge window shows Saturn small behind Horizon, and Earth a blue crescent ahead. `ending.end-1`. Then the **Ring Report page**: the log opens at a wide two-page spread. On the left, the five Discovery cards of the chapter in a row; on the right, the **stamp board**: five round stamps (Daddy, Mia, Luke, Mommy, Audrey), each already inked if it was earned and given, otherwise a dashed outline she can ink now with one press each. Mommy says `end-2`: "The Ring Report is ready. Whose names go on it?" The stamps do not block anything. The report is complete whatever she does.

Then Mommy reads the log (the book opens, pages turn) and says exactly one line, chosen by this order: if any entry is `corrected` she says `end-trust-fix`, "You corrected this log yourself. I trust it."; else if any round was signed with the truth and left to the crew (branch 2a) she says `end-trust-truth`, "You wrote down what was missing. I trust this log."; else `end-trust-clean`, "I read every line of this log. I trust it."

A false claim in an earlier round can never still be standing here: its fallout plays when the next chapter is entered and cannot be left except by finishing it (about twenty seconds, no way to fail; if she goes Home or reloads in the middle, Continue returns to it). Only the last round's fallout belongs to the ending: if she signed round 5 with the claim, the ending first shows the dark bow lamp, Mommy says `rings.round.fallout` ("The bow lamp is dark. Ships could not see us."), the mend gesture and the correction ritual play, and the trust line is `end-trust-fix`. With branch 2a in round 5, Mommy says `falloutTruth` and the two of them flip the switch together.

Last narrator line: `end-5`, "Earth is a blue lamp again, and Audrey keeps the log." Pip does a glad hop. The final picture is the Hall with all five rooms lit. Then the three keys of a rest scene: **Look around**, **Start the voyage again** (same as a New game confirm), **Sky workshop**.


## 3. Core interaction

### 3.1 One hand for everything

Every puzzle uses the same three verbs and the same feel, so she learns the hand once.

- **Grab and drag.** `pointerdown` on a piece lifts it 8 px (enamel "pops" up with a soft shadow), it follows the finger with a 1-frame lag-free transform, `pointerup` over a target drops it. Drag starts after 10 px of movement; under that it is a tap. `touch-action: none` on boards; pointer capture; two fingers never fight (the second pointer is ignored while one is down).
- **Tap, then tap.** Tap a piece: it lifts and glows (selected). Tap a target: it goes there. Tap the piece again, or empty space, to put it down. Every placing puzzle works with taps alone, because a five-year-old's drag often slips. The hit area of every piece is at least 64 px square and extends 12 px past its drawing (`SLOP` from `kit/touch.js` raised to 12); targets are generous: a drop counts within 0.7 of a cell of the nearest legal target.
- **Snap.** Snaps ease in over 90 ms (instant under reduced motion), with a soft click.
- **Undo.** The Undo key (72 px, a curved arrow) steps back one action in every building puzzle: wire, beads, drift, route, plot. Sim puzzles (orbit, sky) need none: she just launches or turns again. Restart is a second small key in the same cluster (64 px) and is always safe.
- **Nothing ever fails.** There is no wrong state that locks anything, no lives, no counters. Every board can always be moved on from.
- **No waiting.** Nothing in play waits for speech, an animation or a timer before it accepts the next touch. When a puzzle becomes solved the state flips at once; the celebration is a layer over it.
- **Keyboard and switch use.** Tab order follows the visual order; Enter and Space press; arrow keys move a selection on grids. Every control has an accessible name (3.7).

### 3.2 The puzzle chrome

Every puzzle screen is **one full-bleed scene** with a **console** laid over it. The console is part of the illustration (enamel panels bolted to the scene), not a separate page.

- Top left: **Home** (72 px, always the same corner, a small house with a rocket-fin roof). Top right, right to left: **Log book** (72), **Sound** (64, a speaker with waves; off = crossed by a bar, not just a colour), **Read aloud** (72, speaker with a sound bar; repeats the plate line). Top centre: the chapter's **job lamps**, one 64 px lamp key per puzzle of the chapter (lit = done, ring = this one, dim = not yet), each opens its puzzle.
- Bottom plate: a cream enamel **instruction plate** with the current prompt at 26 px Space Grotesk 500, two lines (three on a 390 px phone), with a small speaker mark at its left. **The plate grows before the type shrinks**: its height is `max(96, lines x 34 + 28)`. Tapping the plate repeats the line.
- Bottom left: **Pip key** (84 px), the hint button. Bottom right: **Undo** (72) and **Restart** (64), and where a puzzle has a primary action, **its key (84 px)**: Launch, Sign, Rescue.
- The **board** is the rectangle left between the top bar and the plate. Each puzzle fits its content to the board rectangle with margins of 16 px, in both orientations. Pure function `consoleLayout(w, h, insets)` returns all of these rectangles, tested at every size in 9.5.

### 3.3 Feedback and control of error: what the material shows

Nothing buzzes. Nothing is red. When something is not yet right, **the thing itself shows what is missing**, in light, shape or motion.

| puzzle | what she does | what the material shows |
|---|---|---|
| wire | places a tile | current runs as cyan dashes out of the battery's plus and along every connected conduit; **it stops at a break and the open end pulses amber**; a lamp's glow grows with its current (dim lamp is visibly dim); a row of lamps glows less than lamps side by side; a short circuit makes the wire glow orange-white and the battery sweat, and the lamps stay dark |
| spin-earth | turns the globe | the **pin's own sky window** changes: blue day, orange sunset, stars at night, pink sunrise; the clock on the base ticks |
| pea-seed | lays beads | the lane fills; a bead past the Moon pokes out and pulses; a shortfall leaves a gap in the lane; the counter shows the number live |
| moon-faces | drags the Moon | the porthole shows exactly the Moon as seen from Earth, lit from the Sun's side; the target card's picture glows when it matches |
| moon-window | turns Earth and drags the Moon | the pin's window shows the real sky for that time and phase; it is compared with the target picture; matching parts glow |
| drift | pushes a walker | she glides in a straight line at a steady speed, nothing slows her, and she stops only on a grab or a bump; a dotted trail stays; every stop leaves a small mark |
| plot | taps a square | the square's name appears beside her finger; a wrong square glows amber, shows its name, and fades without placing anything |
| route | taps a square | the ship flies there; a blocked square pulses the rock in the way and the ship nudges toward it and returns |
| probe | taps a square | a ring of tinted squares shows every square at that many steps from the probe, with the number on the ping square; overlapping rings show where they cross |
| evidence | dips, warms, tries a magnet | the sample floats or sinks, sweats or stays dry, jumps to the magnet or not, and keeps a **chip** with the result; a tray refuses a sample it cannot yet prove and lights the rows of its rule card that need a test |
| orbit | launches | the probe's whole trail stays drawn; the last two trails stay as ghosts; a probe that lands or flies off is drawn back to the pad on a tether, never "lost" |
| round card | picks what to write | the card whose lamps match the board's lamps is the truthful one |

### 3.4 The hint ladder (always free, never scolds)

One **Pip key** per puzzle, same place everywhere. Pressing it climbs three rungs; after she acts, the next press starts from rung 1 again.

| rung | name | what happens | who speaks | marks help? |
|---|---|---|---|---|
| 1 | look here | Pip glides to the place that matters and a soft glow ring pulses there. The plate shows `h1`. | narrator reads `h1` | no |
| 2 | a clue | the chapter's crewmate pops up in a porthole bubble and says `h2` (or `h2s[i]` for the current round); the exact piece or square is outlined | crewmate | **yes**: `helped` gets that crewmate |
| 3 | show me | the same crewmate says `HINTS.show` ("Watch. I will do one step.") and **does exactly one step**: one tile placed, one push made, one leg flown, one test run, the aim set (she still presses Launch) | crewmate | yes |

**Hints come from where she is, not from a stored answer.** Each family has a pure function `nextStep(state)` that finds the nearest solution to her current state, so a hint never fights a child who took a different valid path:

- wire: `enumerate()` all tidy solving layouts once when the puzzle opens (under 5 ms on every board here), then pick the one with the fewest differing cells from her layout; the step is the first differing cell in row-major order (a missing tile to place or a tile to turn or take back).
- drift: breadth-first search from her current positions to a solved state; the step is the first push.
- route: breadth-first search from the ship's position and collected buoys; the step is the first leg, and `h2` says it ("Try flying to D4.").
- probe: the third ping is the separating ping nearest the middle of the board, chosen from the candidate set that her pings so far leave.
- evidence: the first untested sample that matters, or the first sample she can already place.
- orbit: the nearest solving window (stored by `check.mjs` with all windows) by power then angle.
- sky puzzles and beads: the nearest target; beads fill the largest unit first.

**Idle.** After about 25 s without a touch on a puzzle, Pip does one small wiggle toward the spot rung 1 would show (no sound, no text). At most once per 60 s and three times per puzzle, never after a solve, and never while the book or a card is open. It never repeats on its own after she has pressed the key.

### 3.5 What each family feels like in the hand

**Wire boards** (`wire.js`): the board is an enamel panel with a faint grid; fixed parts (battery, lamps, switches, rock-solid "bulkheads" in later boards) are bolted down. The **tray** is a strip of three bins (straight, corner, tee) with count badges; a piece in the tray shows its current turn. Tap a tray piece to turn it, drag or tap-tap to place, tap a placed piece to turn it 90 degrees clockwise, drag a placed piece back to the tray to take it back. Switches toggle by tap and click like a toggle. All simulation is the pure function in `docs/design/wire.mjs`.

**Earth and Moon puzzles** (`sky.js`): one top-down diagram shared by three puzzles: Earth in the middle seen from above the North Pole, the Sun at the right (a mid-century sunburst, rays parallel), the Moon's ring. Earth is turned by a **circular drag around its centre** (`spin.js` `pointerAngle`; drag counter-clockwise is the way Earth turns, so time moves forward), or by two 72 px **turn keys** that step 15 degrees and repeat while held. The Moon is dragged around its ring the same way. A pin (a little flag) stands on Earth at 40 degrees north. Judging is **on release**, so nothing needs a timer.

**Beads** (`beads.js`): golden-bead material: a unit is one pea-sized bead (warm gold), a ten-bar is ten beads strung (a rod), a hundred is a square slab of ten rods. Tokens in the tray are 64 px or more; on the lane or mat they take their true scaled size. Tap or drag a token to append it; tap the last placed token to take it back; Undo too.

**Drift** (`drift.js`): drag out of a walker in a direction (a rubber arrow shows the push; a minimum of 24 px), or tap a walker and then one of four chevron keys around it. The push is the same size every time: a drift is a straight line at a steady speed, so the **only** decisions are where to start and which way to go. Speed 3.2 cells per second; one grab or bump ends it with a small settle.

**Chart** (`grid.js`): a starfield grid with letters along the bottom and numbers up the left in 28 px Orbitron on cream plates; the tapped square's name is a floating label near the finger. Three modes: plot, route, probe.

**Evidence bench** (`evidence.js`): three tools and three trays. Samples are drag-and-drop or tap-tap onto a tool or a tray. Chips accumulate on each sample: a chip is a small enamel disc with an icon and a word (floats, sinks, melts, stays, sticks, falls away), colour never the only cue.

**Orbit** (`orbit.js`): a slingshot. Press on the probe and **pull back** (like a catapult); an angle ring with 15 degree ticks and a power ring of ten notch lamps show the aim; the first second of the path is drawn as a dotted arc; letting go launches. Alternatively the **Aim keys**: angle -5, angle +5, power -1, power +1 (all 64 px) and the **Launch** key (84). The sim runs at a fixed step of 0.02 s on every device (`docs/design/orbit.mjs`) and is drawn 4 times faster than real; reduced motion draws the whole trail at once.

### 3.6 Pace

A typical puzzle is 40 to 180 seconds for her. A chapter is about 15 minutes with the round and stamps. The whole game is about 90 minutes of first play, and free play is endless. There is no second pace of "just one more": between puzzles she sees her log write itself and chooses.

### 3.7 Accessible names and live regions

- Every control carries `aria-label` text equal to its visible label or purpose ("Home", "Log book", "Sound on", "Read aloud", "Hint from Pip", "Undo", "Restart", "Launch", "Turn Earth later", "Turn Earth earlier", "Straight tile, 3 left", "Square B3", "Sign the round").
- The plate is `role="status" aria-live="polite"` and holds the current line, so a screen reader hears it even with the voice off.
- Meaning never rests on colour alone: wire states have shape and motion (dashes, spark gap), lamp states have glow size, tests have chip words and icons, Moon phases have names on cards, the sound key has a bar when off.
- `prefers-reduced-motion`: described in 1.3 and 6.10.
- Page hidden: all loops pause (`visibilitychange`); the sim and the audio drone stop.

## 4. The puzzles

Seventeen designed puzzles in five chapters. All data is in `docs/design/puzzles.src.mjs`; `check.mjs` solved every one with the real rules and wrote `puzzles.json` (the file `src/` imports) and `report.txt` (pasted at the end of this section). **Do not retype the data**: import `puzzles.json`.

### 4.1 The list

| # | id | chapter | family | diff | the one new idea | what she must do | solutions |
|---|---|---|---|---|---|---|---|
| 1 | `lamp-on` | Deck Four | wire | 1 | a circuit is a closed loop | wire a loop from the battery through the lamp and back | 1 tidy layout, 6 tiles |
| 2 | `two-lamps` | Deck Four | wire | 3 | lamps in a row share the push; there is a brighter way | light two lamps from one battery | 12 tidy layouts; 11 light them dimly (in a row), 1 brightly (side by side) |
| 3 | `bright-lamps` | Deck Four | wire | 5 | a T-piece splits a wire; a switch is a gap you can close | both lamps bright, and a switch that turns off only the second | 9 tidy layouts (the same shape wiggled), 9 tiles, found by solver |
| 4 | `spin-earth` | Moonlight | earth | 2 | turning toward the Sun is day, away is night | show noon, sunset, midnight, sunrise at the pin | 4 rounds, +-20 degrees |
| 5 | `pea-seed` | Moonlight | beads | 3 | scale, and ten ones make a ten | fill the Earth-Moon gap with Earths (30), build the Sun's width (109) | 2 exact ways each |
| 6 | `moon-faces` | Moonlight | phases | 4 | the Sun lights half the Moon; we see more or less of that half | make six Moon faces by moving the Moon | 6 rounds, +-15 degrees |
| 7 | `moon-window` | Moonlight | window | 6 | the Moon's shape and where it sits depend on the time as well | match four sky pictures with time and Moon | 4 rounds, both +-15 degrees |
| 8 | `push-off` | Red Dust | drift | 3 | you keep going until something stops you | get Audrey to the hatch | 2 pushes, 1 shortest; 2 solutions within 3 pushes |
| 9 | `handrails` | Red Dust | drift | 5 | a rail is a brake you meet on the way | reach the hatch with rocks about | 5 pushes, 6 shortest; 28 within 6 |
| 10 | `buddy-line` | Red Dust | drift | 7 | a friend in the way is a brake | both reach their own hatch | 8 pushes, 4 shortest; 102 within 9 |
| 11 | `which-square` | Giants | chart | 3 | a square's name is a letter then a number | plot five beacons that draw Cassiopeia | 1 (unique by calls) |
| 12 | `safe-lane` | Giants | chart | 5 | fly in straight lines; plan with names | fly a route, pick up two buoys, reach port | 6 legs, 6 shortest |
| 13 | `lost-probe` | Giants | chart | 8 | two measurements are not always enough | find a probe from echo distances | 2 given pings leave 4 squares; 18 third pings separate them |
| 14 | `ring-samples` | Rings | evidence | 5 | evidence, not looks | test six samples and sort them into ice, rock, iron | unique sorting, every colour in two materials |
| 15 | `falling-around` | Rings | orbit | 6 | fast enough sideways and you keep falling around | launch a probe past three beacons round Saturn | notch 6 only; windows 79-101 and 259-281 degrees |
| 16 | `mystery-trays` | Rings | evidence | 9 | a rule found from evidence, not guessed | work out which test sorts two trays, sort six new samples | exactly 1 single test fits the examples (floats); 2 of the 6 samples punish the wrong guess (melts) |
| 17 | `slingshot-home` | Rings | orbit | 10 | gravity bends a path; there is more than one way | bend a launch round Saturn to the home beacon | straight shot fails; two route families, widest windows 302-331 and 131-150 degrees at power 4 |

The difficulty column is my design estimate, set by: number of ideas to combine, the length of the shortest solution, and whether the first obvious attempt works. The ramp restarts lower in each chapter because each chapter introduces a different material.

Why these are interesting and not just a worksheet:

- `two-lamps` has an easy answer that is **visibly worse** (dim), and a better one to discover. Her first success is the start of the next question.
- `bright-lamps` can be solved only by splitting the wire; the game proves the switch works by flipping it in both states itself.
- `handrails` and `buddy-line` are sliding puzzles with real physics behind them (inertia); the buddy line has 102 near-shortest routes, so there are many paths and many mistakes that are only detours.
- `lost-probe` stops being guessing as soon as she reads two rings and sees a diagonal of four squares: she then has to choose the **best** third ping.
- `mystery-trays` is a small scientific method: observe, test, find the one test that splits the trays, apply it. The pumice is the trap: "melts" fits two of three examples and fails the third.
- `slingshot-home` has two different, equally good answers: over the top of Saturn, or underneath and round Titan.

### 4.2 Rules, by family (the engineer's contract)

- **wire** (`wire.mjs`, port as `src/games/starship-merit/wire.js`). Sides N=0, E=1, S=2, W=3. Straight `S` opens N and S at turn 0; corner `C` opens N and E; tee `T` opens E, S, W. A turn rotates openings clockwise. Fixed parts: battery (opens at its plus side and the opposite side), lamp and switch (open along their axis). Wire tiles in one cell are one electrical node; a part's two ends are two nodes joined by the part. Lamps are 1 ohm, wire and a closed switch 0 ohm, battery 1 volt; solve the resistor network. A lamp lights when its current exceeds 0.05, is **bright at 0.9 or more** and **dim** between. If plus and minus are one node (**short circuit**) every lamp is dark and the conduits of that node glow hot. Goal states are checked for every listed switch position by the game itself.
- **earth** (`sky.js`). `phi` is the angle of the pin's zenith from the Sun, counter-clockwise seen from above the North Pole: 0 noon, 90 sunset, 180 midnight, 270 sunrise. Clock hour is `12 + phi/15` mod 24. A round is judged on release.
- **beads** (`beads.js`). Sum of tokens equals the stage's target. The lane's length is the target in Earths; overfilling is allowed and visible. Tray counts as in the table; ten ones can be exchanged by removing and adding a ten-bar.
- **phases** (`sky.js`). `mu` is the angle of the Moon from the Sun direction: 0 new, 90 first quarter, 180 full, 270 last quarter. Lit share is `(1 - cos mu) / 2`. The lit side, seen from Earth looking at the Moon with north up, is right when `sin mu > 0`.
- **window** (`sky.js`). With the pin on the equator at the equinox, the sky is a half-circle: a body at angle `theta` is `90 - |wrap(theta - phi)|` degrees above the horizon (visible if above 0), in the east (left) if `wrap(theta - phi)` is positive and in the west (right) if negative. Its Moon is lit on the right if `sin mu > 0`. (The note for grown-ups says the picture is simplified.)
- **drift** (`drift.mjs`). A push moves one walker one square at a time in a direction until the next square is a rock or the rim or the other walker (stop before it), or the walker has entered a square with a rail or a hatch (stop on it). Solved when each walker rests on its own hatch (`H` for one walker; `a` for Audrey and `b` for Luke). The first listed walker is Audrey.
- **chart** (`chart.mjs`, `probe.mjs`). Columns A... left to right, rows 1... bottom to top. Route mode: a leg goes from the ship to any square in its row or column with no rock between; buoys are collected by passing or landing; solved when every buoy is collected and the ship is at the port. Probe mode: a ping reports the taxi distance (steps along squares, no diagonals) to the probe; solved when the rescue buoy is sent to the probe's square. Plot mode: a tap on the called square places a beacon.
- **evidence** (`evidence.js`). Tests: floats (ice, pumice), melts (ice), sticks to a magnet (iron). Ring samples are placed by proof: ice needs `floats` or `melts` shown, iron needs `sticks` shown, rock needs `sinks` and `not sticks` shown. In mystery trays, a new sample is accepted by the tray its splitting test chip says (the chip must be known).
- **orbit** (`orbit.mjs`, port as `orbit.js`). World 1000 x 1000. Step 0.02 s, velocity Verlet, acceleration `mu / r^2` from each body, no drag, no randomness, 60 s limit. Launch speed is `15 x notch` units per second; angle is compass degrees (0 up, 90 right, clockwise). A body hit is a landing; leaving the box by 300 units is a loss; beacons are passed within their radius. The same inputs give the same flight on every device.

### 4.3 Data, solutions and solver output

Everything below is generated by `node docs/design/render.mjs` from `puzzles.json`.

#### lamp-on
Board 3x3; B? = battery with + on that side; L = lamp (v/h); X = switch. Tray {"C":4,"S":2,"T":0}.
```
start            stored solution (6 pieces)
 ·  ·  ·            ┌  ─  ┐ 
BN  · Lv           BN  · Lv 
 ·  ·  ·            └  ─  ┘ 
```
Stored placements (c, r, type, rot): (0,0,C,1) (1,0,S,1) (2,0,C,2) (0,2,C,0) (1,2,S,1) (2,2,C,3)

#### two-lamps
Board 5x4; B? = battery with + on that side; L = lamp (v/h); X = switch. Tray {"C":5,"S":6,"T":2}.
```
start            stored solution (7 pieces)
 ·  ·  ·  ·  ·      ·  ·  ·  ·  · 
 ·  · Lh  ·  ·      ┌  ─ Lh  ┐  · 
BS  ·  ·  ·  ·     BS  ·  ·  │  · 
 ·  · Lh  ·  ·      └  ─ Lh  ┘  · 
```
Stored placements (c, r, type, rot): (0,1,C,1) (1,1,S,1) (3,1,C,2) (3,2,S,0) (0,3,C,0) (1,3,S,1) (3,3,C,3)

#### bright-lamps
Board 6x4; B? = battery with + on that side; L = lamp (v/h); X = switch. Tray {"C":6,"S":6,"T":2}.
```
start            stored solution (9 pieces)
 ·  ·  · Xh  ·  ·   ┌  ─  ┬ Xh  ┐  · 
BS  · Lv  ·  ·  ·  BS  · Lv  ·  │  · 
 ·  ·  · Lh  ·  ·   └  ─  ┴ Lh  ┘  · 
 ·  ·  ·  ·  ·  ·   ·  ·  ·  ·  ·  · 
```
Stored placements (c, r, type, rot): (0,0,C,1) (1,0,S,1) (2,0,T,0) (4,0,C,2) (4,1,S,0) (0,2,C,0) (1,2,S,1) (2,2,T,2) (4,2,C,3)

#### push-off
```
......
.....H
A.....
```
. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes 2, 1 shortest solution(s). Stored: 0R 0U (walker index then direction).

#### handrails
```
...#.H.
.A.#...
r.r....
.#....r
......#
```
. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes 5, 6 shortest solution(s). Stored: 0R 0D 0R 0U 0L (walker index then direction).

#### buddy-line
```
.....A.
...b#..
.....##
.a....L
.rr.#..
```
. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes 8, 4 shortest solution(s). Stored: 0L 0D 0R 0U 1L 1D 1R 1U (walker index then direction).

#### safe-lane
```
6 ...#.P
5 .#....
4 ...b#.
3 .#b...
2 .#.###
1 S..##.
  ABCDEF
```
S ship, P port, b buoy, # rock. Fewest legs 6, 6 shortest routes. Stored: A4 D4 C4 C3 F3 F6.

#### lost-probe
```
8 ........
7 ........
6 ....c..P
5 .....c..
4 ......X.
3 .......c
2 ...P....
1 ........
  ABCDEFGH
```
P given pings (D2 reads 5, H6 reads 3), c candidates left, X the probe. Stored third ping: A6.


#### spin-earth
Start: pin at phi 300. Targets in order, tolerance +-20 degrees, judged when she lets go:

| round | card | phi | clock |
|---|---|---|---|
| 1 | noon | 0 | 12:00 |
| 2 | sunset | 90 | 18:00 |
| 3 | midnight | 180 | 0:00 |
| 4 | sunrise | 270 | 6:00 |

#### pea-seed
| stage | make | tray (ones U, ten-bars T, hundred slab H) | exact ways |
|---|---|---|---|
| moon | 30 | U 12, T 4, H 0 | 0H 2T 10U or 0H 3T 0U |
| sun | 109 | U 12, T 12, H 1 | 0H 10T 9U or 1H 0T 9U |

#### moon-faces
Start: Moon at mu 135. Tolerance +-15 degrees, judged on release.

| round | card | mu | lit share | lit side |
|---|---|---|---|---|
| 1 | full | 180 | 100% | - |
| 2 | new | 0 | 0% | - |
| 3 | first quarter | 90 | 50% | right |
| 4 | last quarter | 270 | 50% | left |
| 5 | waxing crescent | 45 | 15% | right |
| 6 | waning gibbous | 225 | 85% | left |

#### moon-window
Start: pin phi 300, Moon mu 135. Tolerance +-15 on each, judged when she lets go of either.

| round | card | phi | mu |
|---|---|---|---|
| 1 | full moon high at midnight | 180 | 180 |
| 2 | half moon overhead at sunset | 90 | 90 |
| 3 | full moon rising as the sun sets | 90 | 180 |
| 4 | thin crescent low in the west after sunset | 110 | 40 |

#### ring-samples
| id | material | looks | shape |
|---|---|---|---|
| s1 | ice | white | chunk |
| s2 | ice | grey | flake |
| s3 | rock | white | pebble |
| s4 | rock | brown | chunk |
| s5 | iron | grey | pebble |
| s6 | iron | brown | flake |

#### mystery-trays
Examples already in the trays: A: ice (white chunk), pumice (grey pebble), ice (grey flake). B: rock (brown chunk), iron (grey pebble), rock (white flake).

New samples, with the tray each belongs in (secret rule: floats):

| id | material | looks | tray |
|---|---|---|---|
| n1 | pumice | white chunk | A |
| n2 | iron | white chunk | B |
| n3 | ice | brown pebble | A |
| n4 | rock | grey flake | B |
| n5 | pumice | brown flake | A |
| n6 | iron | brown chunk | B |

#### falling-around
World 1000 x 1000 units. Pad [500,300]. Bodies: Saturn at (500, 500) radius 90 mu 1610000. Beacons: [[700,500],[500,700],[300,500]] radius 40, any order. Stored solutions (compass angle, power notch): 90 deg at notch 6 and 270 deg at notch 6.

#### slingshot-home
World 1000 x 1000 units. Pad [110,880]. Bodies: Saturn at (480, 520) radius 100 mu 1610000; Titan at (790, 610) radius 34 mu 320000. Beacons: [[880,130]] radius 60. Stored solutions (compass angle, power notch): 317 deg at notch 4 and 141 deg at notch 4.


#### Solver output (`docs/design/report.txt`, verbatim)

```
wire lamp-on: board 3x3, tray {"C":4,"S":2,"T":0}; 1 tidy solving layout(s), fewest pieces 6; 1 tidy layouts light every lamp when all switches are closed
  tidy layouts that short the battery (wires glow hot, lamps dark): 0
wire two-lamps: board 5x4, tray {"C":5,"S":6,"T":2}; 12 tidy solving layout(s), fewest pieces 7; 12 tidy layouts light every lamp when all switches are closed
  tidy layouts that short the battery (wires glow hot, lamps dark): 4
wire bright-lamps: board 6x4, tray {"C":6,"S":6,"T":2}; 9 tidy solving layout(s), fewest pieces 9; 9 tidy layouts light every lamp when all switches are closed
  tidy layouts that short the battery (wires glow hot, lamps dark): 6
earth spin-earth: targets noon phi 0 (clock 12:00), sunset phi 90 (clock 18:00), midnight phi 180 (clock 0:00), sunrise phi 270 (clock 6:00); tolerance +-20; start phi 300 is 30 deg from nearest target
phases moon-faces (+-15): full: mu 180, lit 100%; new: mu 0, lit 0%; first quarter: mu 90, lit 50% on the right; last quarter: mu 270, lit 50% on the left; waxing crescent: mu 45, lit 15% on the right; waning gibbous: mu 225, lit 85% on the left
window moon-window:
  full moon high at midnight: phi 180 mu 180 -> sun -90 deg west, moon 90 deg east, 100% lit on the right
  half moon overhead at sunset: phi 90 mu 90 -> sun 0 deg west, moon 90 deg east, 50% lit on the right
  full moon rising as the sun sets: phi 90 mu 180 -> sun 0 deg west, moon 0 deg east, 100% lit on the right
  thin crescent low in the west after sunset: phi 110 mu 40 -> sun -20 deg west, moon 20 deg west, 12% lit on the right
beads pea-seed:
  moon: make 30 with tray {"U":12,"T":4,"H":0}: 2 way(s): 0H 2T 10U | 0H 3T 0U
  sun: make 109 with tray {"U":12,"T":12,"H":1}: 2 way(s): 0H 10T 9U | 1H 0T 9U
  checks: Earth-Moon 384400 km / Earth width 12742 km = 30.17; Sun width 1391400 / 12742 = 109.2; Moon width 3474 / 12742 = 0.273; Sun distance 149.6e6 / 12742 = 11741 Earth widths = 117 m at 1 cm per Earth
drift push-off: 6x3, 1 walker(s); fewest pushes 2; 1 shortest solution(s); 2 solution(s) of at most 3 pushes; stored 0R 0U
drift handrails: 7x5, 1 walker(s); fewest pushes 5; 6 shortest solution(s); 28 solution(s) of at most 6 pushes; stored 0R 0D 0R 0U 0L
drift buddy-line: 7x5, 2 walker(s); fewest pushes 8; 4 shortest solution(s); 102 solution(s) of at most 9 pushes; stored 0L 0D 0R 0U 1L 1D 1R 1U
chart which-square: 5x4, calls A3 B1 C3 D1 E3 (heights 3-1-3-1-3 draw the W of Cassiopeia)
chart safe-lane: 6x6, 10 rocks, 2 buoys (D4 C3); fewest legs 6; 6 shortest route(s); stored A4 D4 C4 C3 F3 F6
chart lost-probe: 8x8, probe G4; two given pings leave 4 candidates E6 F5 G4 H3; 18 third pings separate them all (A6 A7 A8 B6 B7 B8 C6 C7...)
evidence ring-samples: bin signatures ice[floats:1 melts:1 magnet:0] rock[floats:0 melts:0 magnet:0] iron[floats:0 melts:0 magnet:1]; colours: white=ice/rock grey=ice/iron brown=rock/iron (looks never decide)
evidence mystery-trays: single tests that split the examples: [floats] (want exactly one: floats); no colour or shape splits them: true
  new samples: 6; 2 would be put in the wrong tray by the "melts" rule, so the pumice teaches the real rule
orbit falling-around: all solving windows by power notch {"6":[[79,101],[259,281]]}
  stored: notch 6 angle 90 | notch 6 angle 270; widest windows: n6 79-101 (23 deg), n6 259-281 (23 deg)
orbit slingshot-home: all solving windows by power notch {"3":[[110,112],[115,115],[177,177],[180,181]],"4":[[92,94],[131,150],[302,331]],"5":[[83,85],[105,107],[352,356]],"6":[[3,6],[77,79],[95,96]],"7":[[10,13],[73,75],[89,89]],"8":[[15,18],[70,72]],"9":[[19,21],[67,69]],"10":[[22,24],[65,67]]}
  straight shot (bearing 46 deg, notch 10): landed
  stored: notch 4 angle 317 | notch 4 angle 141; widest windows: n4 302-331 (30 deg), n4 131-150 (20 deg)

ALL PUZZLES VERIFIED
```

### 4.4 Stored solutions for the play script

`puzzles.json` holds `solution` (and `solutions` for the orbit puzzles) for every puzzle. `window.__sparkleTest.next()` (9.4) turns them into screen points. A stored solution is **never** used as a hint (3.4), only by tests and the play script.

## 5. What she builds, how it is kept and visited

### 5.1 The Hall: Horizon in cutaway

The Hall is the hub she returns to between jobs. It is **a cutaway drawing of Horizon**, in the style of a 1950s illustrated rocket-liner poster: a long cream and orange hull with swept fins, windows lit, the **five rooms** drawn as lit compartments, a small Earth, Moon and Saturn in the sky behind, Pip bobbing above the ship. In landscape the ship lies horizontally across the lower two thirds; in portrait it stands nose-up filling the board, rooms stacked (6.8).

- Rooms are **dark and blue-grey (dust sheets over the furniture, dim windows) until their chapter has begun**, and **lit, warm, with her objects** once its first puzzle is solved. A room that has not been reached is drawn as a dark compartment with no padlock and no label teasing: it is simply the unlit part of the ship.
- The next chapter's room **breathes** a soft glow (a slow 4 s lamp pulse) and Pip hovers at its door. Any room she has reached can be tapped to **visit** it.
- The Hall also shows the **chapter board** for a tapped room: the room's name plate and its puzzle lamps (3.2) to enter a job, and a **Visit** key.
- Free play is a **key on the Hall's console** ("Sky workshop"), and the Log book key is in the corner everywhere.

### 5.2 The rooms and what is in them

Each room is a full-bleed illustration (6.8) with a **fixed place for each of her objects**. Objects are drawn **from her own saved work** (stored in `solved[id].made`, 8.1), so the room holds exactly what she built.

| room | puzzle | the object, and what it shows of hers | tap it |
|---|---|---|---|
| Engineering deck | lamp-on | a framed brass-free panel showing her loop as she wired it, the lamp glowing | reads her log line |
| | two-lamps | her two lamps on a rail, **glowing dim if she wired them in a row, bright if side by side** | reads the fact she earned |
| | bright-lamps | her switch board, the switch clicking; lamp two follows it | flips the switch |
| Observatory | spin-earth | a small globe on the bench, resting at the last angle she set | spins it a little |
| | pea-seed | a ruler with a pea-Earth and a seed-Moon at 30, and the number 109 on a slate | reads the fact |
| | moon-faces | six Moon lanterns on a rail, each lit as she made it | each lantern says its name |
| | moon-window | the last sky she matched, framed on the wall | reads the fact |
| Airlock bay | push-off | a route card: her pushes drawn as a path on a tiny Phobos map | replays her path (animation only) |
| | handrails | the same, her path with the rails she grabbed highlighted | same |
| | buddy-line | the two-walker card: Audrey's path in orange, Luke's in cyan | same |
| Chart room | which-square | the Cassiopeia W pinned on the big chart with her five beacons labelled | reads the five names |
| | safe-lane | her flight route drawn on the chart | reads the route (`A4 D4 C4 C3 F3 F6`) |
| | lost-probe | a model probe on the table, its square label "G4" | reads the fact |
| Bridge and lab | ring-samples | three jars labelled ICE, ROCK, IRON holding the samples she sorted | reads the fact |
| | falling-around | a glowing orbit trail picture framed beside the window | reads the fact |
| | mystery-trays | two trays with the rule card "FLOATS" | reads the fact |
| | slingshot-home | the path she bent round Saturn, drawn on the window | reads the fact |
| | the last round | the bow lamp, lit | switches it |

Visiting is quiet: she can tap objects to hear their line, and each object has a small **Do it again** key (a circular arrow) that opens that puzzle in a fresh state. Her saved object is **never replaced** by a replay (the first solution is the one she made, and the replay's solution is simply discarded).

Rooms also change **with the round**: the night version of the room (blue, few amber lamps) is used for the round and fallout; the lit version for everything else. They are the same illustration with a different light recipe (6.4).

### 5.3 The Log book (and the Discoveries)

A two-page book, opened from the Log key anywhere (it pauses the puzzle and closes back to it). Pages 72 px page-turn keys at the lower corners; a tab key at top for each of its two sections.

- **Log** (merit entries). One entry per solved puzzle, in solving order, each with the puzzle's small drawing of her work on the left and, on the right, her first-person line (spoken in her voice when tapped), the **stamps** that belong to it (her own, always printed; crewmates' blank outlines or inked) and, for night rounds, the entry for the round with its gold underline if it was corrected and the struck-out line still readable beneath. A crewmate's blank stamp is a dashed circle with their small portrait; tapping it opens the pad key to ink it.
- **Discoveries** (facts). One card per fact she has earned, grouped by chapter, with a picture of the planet or thing and the line read in the crewmate's voice. **Facts she has not earned yet are not shown and not teased**: no empty slots.
- **Earlier voyages**: a page appears at the front only for a migrated save (8.4), a plain page: "Earlier entries: N jobs kept." No detail is invented.

### 5.4 Free play: the Sky workshop

Open from the title (a key), the Hall and every rest scene, **from the first minute**, with nothing to earn. It is a maker mode, not a puzzle.

**What it is.** She builds **a star family**: a star in the middle of a dark sky with orbit lanes, and worlds that circle it. The sky is the same three.js stage (one shared renderer, 6.7) as the planets elsewhere.

**Steps and controls** (all 64 px or more):

1. A **star picker** across the top: four enamel star keys (a yellow star, an orange star, a red dwarf, a blue-white star). The star's light colour and size change at once.
2. A **tray of worlds** along the bottom or side: rocky (grey-brown), ocean (blue-green), desert (rust), ice (white-blue), gas giant (banded), ringed giant (banded with rings), small moon (grey). Drag a world out of the tray into the sky and let go. It **joins the nearest orbit lane** (five lanes at radii 18, 30, 44, 60, 78 percent of the half-board) and circles the star with period proportional to `radius^1.5` (the lane nearest the star takes 12 s, the outermost about 70 s: real Kepler spacing, shown at a calm speed).
3. **Tap a world**: it gets a ring and a small panel with three size keys, a **Name** key and a bin key (take it away). Moving a world to another lane is a drag.
4. **Flick** (optional, discoverable by Pip): a quick flick of a world gives it a push and it follows a stretched orbit (the same sim as `orbit.js`, star gravity only, worlds do not pull each other). A world that wanders off the sky **fades and returns to the tray**; nothing is ever lost. The Pip key shows a ring "Steady orbit" key that returns every world to a circle.
5. Up to **8 worlds** (a 9th drag puts a ring round the full tray; no message).
6. **Name the system**: the Name key opens a two-column picker of eight describing words and eight nouns (Silver, Amber, Quiet, Bright, Little, Golden, Blue, Dancing x Garden, Harbour, Lantern, Meadow, Orchard, Pond, Lighthouse, Kite), each a 72 px picture key; pairing them names the system ("Amber Lantern"). The name is spoken. No typing.
7. **The shelf**: every named system sits on a mid-century shelf as a small snow-globe-like model (a tiny lit disc with its worlds circling) and can be opened, changed and saved again; up to 8 systems (a new one when full asks which to replace, with the models side by side). The current unnamed sketch autosaves.

The facts of each world are there for the asking: tapping a world's panel shows its kind name and one true line ("A gas giant has no ground to stand on.") in Mia's voice, the 7 lines `WORLDS` in `story.mjs`.

### 5.5 What persists (all in the one save, 8.1)

Solved puzzles with their `made` objects, helped-by lists, the log entries and stamps, the rounds, discoveries, the current puzzle with its state, the shelf of systems, the sound and voice settings. Nothing is cleared by finishing: she can start any puzzle again.
