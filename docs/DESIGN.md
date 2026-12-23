# Starship Merit: design

Binding sources: `sparkle-studio/docs/BIBLE.md` and the `## starship-merit` section of `docs/BRIEFS.md`. This file turns them into a build plan. A strong engineer should be able to build the whole game from it without asking anything. Where it says "chosen", the choice is made; it does not list options.

Companion files, all in `docs/design/` and all committed:

| file | what it is |
|---|---|
| `puzzles.src.mjs` | the designed puzzle data, without solutions |
| `check.mjs` | solves every puzzle with the real rules, verifies them, and writes `puzzles.json` (data plus stored solutions) and `report.txt` |
| `wire.mjs` `drift.mjs` `chart.mjs` `probe.mjs` `orbit.mjs` `sky.mjs` | the rules and solvers, written so they can be ported to `src/` with little change |
| `story.mjs` | every line the game speaks, in final wording, with its speaker |
| `check-lines.mjs` | checks speakers, the 12-word limit and plain punctuation on all 314 lines |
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

All lines are in `docs/design/story.mjs`, keyed as `chapter.puzzle.field`, and `check-lines.mjs` verifies them: 314 lines, every speaker one of `narrator, audrey, mommy, daddy, mia, luke`, **12 words at most (the longest is 12)**, no ellipsis. Prompts are shown as text at 26 px or more and spoken; tapping the text or the speaker key repeats it. A line with `{leg}`, `{route}` or `{name}` is filled in by the game.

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

