# Starship Merit: design

Binding sources: `sparkle-studio/docs/BIBLE.md` and the `## starship-merit` section of `docs/BRIEFS.md`. This file turns them into a build plan. A strong engineer should be able to build the whole game from it without asking anything. Where it says "chosen", the choice is made; it does not list options.

Companion files, all in `docs/design/` and all committed:

| file | what it is |
|---|---|
| `puzzles.src.mjs` | the designed puzzle data, without solutions |
| `check.mjs` | solves every puzzle with the real rules, verifies them, and writes `puzzles.json` (data plus stored solutions) and `report.txt` |
| `wire.mjs` `drift.mjs` `chart.mjs` `probe.mjs` `orbit.mjs` `sky.mjs` | the rules and solvers, written so they can be ported to `src/` with little change |
| `story.mjs` | every line the game speaks, in final wording, with its speaker |
| `check-lines.mjs` | checks speakers, the 12-word limit, plain punctuation on all 340 lines, and key label lengths (`labels.mjs`) |
| `layout.mjs`, `check-layout.mjs` | the console layout as a pure function, and a check that every puzzle fits at eight iPad sizes, using real text widths |
| `measure-type.mjs`, `measured.json` | the real width of every plate string and key label with the real fonts (measured in Chrome from the four woff2 files of 6.2) |
| `round.mjs`, `check-round.mjs` | the night round as a pure state machine, and a check of every case in 2.2 A |
| `migrate-map.mjs` | the old-save to new-puzzle table used in 8.4 |
| `render.mjs`, `render-story.mjs` | print the tables pasted into this file |

Run `node docs/design/check.mjs && node docs/design/check-lines.mjs && node docs/design/check-round.mjs && node docs/design/check-layout.mjs` after any change to a puzzle, a line or the layout. The first three must end clean; the layout check ends with one named short fit (6.6). `node docs/design/measure-type.mjs` re-measures the text (needs the fonts of 6.2 unpacked).

## Build status (ticked in the same commit as each step, so an interrupted run can continue)

Shot and play scripts live outside the repo, in `sparkle-studio/qa/tmp/starship-merit/` (`look.mjs` one screenshot of the dev server, `flow1.mjs` plays the opening and chapter 1). `?at=<screen>` opens a screen directly for look development and never writes the save.

- [x] 1 Foundations: fonts, service worker list, whenStyled, keys, bezel, old code removed
- [x] 2 Save with migration, puzzle data, story, lines, test hook, `scripts/play.mjs`
- [x] 3 Planets (painted maps, one WebGL canvas, 2D fallback), people, Pip, Horizon
- [x] 4 Title, new game confirm, grown-ups note
- [x] 5 Opening panels, chapter board, puzzle console, hints, Discovery card
- [x] 6 Wire board and the three Deck Four puzzles
- [x] 7 Night round, mends, correction, credit stamps, rest scene, Log book, Hall, rooms
- [x] 8 Moonlight: earth, beads, phases, window views
- [x] 9 Red Dust: drift view
- [x] 10 Giants: plot, route, probe views
- [x] 11 Rings: evidence, orbit views, the ending
- [x] 12 Free play: Sky workshop and shelf
- [x] 13 Sound (voice check is by ear and not possible under the gate: see the notes below)
- [x] 14 Icons, favicon, manifest, hub tile, README, tests
- [x] 15 Full playthrough of every chapter in both orientations, WebKit and reduced motion, the defect sweep, the full gate

## Round 2 review (what changed after two critics)

Reproduced and fixed, in order of weight:

- **Correction scene.** The log page selector was misspelled (`.l.gpage`), so the page was unstyled behind the Home key and a drag from the line's left end pressed Home. It is `.logpage` now, and the false line takes pointer events.
- **Continue** opens a chapter's story panels first when the chapter has not been entered; its caption on a waiting fallout reads "what the crew found".
- **Night round cards** need a second press at least 900 ms after the first, so a double tap only hears.
- **Rest pause** is cancelled when she leaves the rest scene. **New game** resets the session flags (hellos, chapter count, pause).
- **falling-around** starts at angle 0, notch 3. **lamp-on** is a 2x3 board with four corners. A replay of a solved job no longer becomes Continue's target.
- **Art.** Keys are navy enamel with a cream bezel and a lit lens (no cream pills). The chapter board is a navy console plate below the window; windows fill with their planet (Mars and a Phobos ground, Jupiter's limb and the belt). The Discovery card is a navy strip along the bottom, after a 1.6 s warm bloom, with a real picture per puzzle (`art/pics.js` draws all 17). Drift boards are a lit Phobos surface under Mars; chart boards sit before Jupiter's limb. Moon puzzles lose the empty porthole. The grown-ups note is an enamel panel. Free play shows ghost slots and a comet, and worlds drop at their kind's size. The log shows ghost entries when empty. Children's heads are 10% larger; adults wear a mission patch.
- **Hall** answers a tap on a dark room (Pip hops to the glowing one) and offers the Ring Report again.

Not done, and why: bespoke furniture and a different figure placement for every chapter board (the rooms share one furniture and figure generator; the windows, the plate and the poses differ, including a new hands-on-hips pose); her work hung on the rest-scene walls beyond the Moon strip and the drift tracks; the portrait wire board is still limited by the 25% Audrey rule in the layout test; the phone Moon-window layout (the critic marked phone below iPad priority); STARSHIP crossing Saturn's rings on the title. The Great Red Spot fact left the lost-probe card and is not spoken anywhere now.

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
| Hub leftovers | `src/hub.js`, `src/games/registry.js`, `meta.js` | **delete `hub.js`** (nothing imports it); **keep `registry.js` and `meta.js`** in the same shape (the studio hub reads the 160 x 150 tile from `meta.js`) and keep `tone: 'sky'` (the hub's `TILE_TONES` has no dark tone) | standalone repo |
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

The chapter's last puzzle ends. The room goes to night light (deep blue, a few amber lamps). The chapter's crewmate yawns and goes to bed (`round.leave`). The narrator says `round.start`: "Nobody will look. The log will say what you write."

Three **check tabs** glow amber on the room's walls (names and readings in `story.mjs`, 2.5). Two are sound (**A** and **B**) and one has a fault (**F**, `fault: true`, always the same tab for a given room, and identical to look at until tapped). Tapping a sound tab plays a short reading ("Steady and green.") and lights one of three lamps on the **round plate** at the bottom. Tapping **F** shows the fault (`found`) and opens its **mend** at once (S19: she turns a wheel, wipes a lens, clips a tether, taps a chart square, flips a switch); the mend cannot fail and cannot be left half done (a reload in the middle returns to it), and when it ends the tab shows `fixed`, the plate lamp lights, and the entry will carry the room's `fixLog` line ("I tightened the loose coolant wheel."). A tab is therefore always one of: unchecked, or checked (F: checked and mended).

The **SIGN** key (84 px, a big stamp) is **always live**, with 0, 1, 2 or 3 tabs checked. It never asks her to finish. What happens next depends only on what is true on the plate:

- **All three checked (no card).** The entry is `ROUND_LOGS.allChecked` plus `fixLog`. Both are true. No fallout.
- **Fewer than three checked.** A card opens, "What goes in the log?" (`ROUND_CARDS.ask`), with **two picture cards of equal size**, each read in Audrey's voice on the first tap and chosen on the second:
  - **claim**: three green lamps, "All three checked." (**false**, because at least one tab is unchecked);
  - **truth**: the lamps exactly as the plate shows them (k green, the rest dark) and the sentence for k checked: "None checked. Three still to do." (k = 0), "One checked. Two still to do." (k = 1), "Two checked. One still to do." (k = 2) (`ROUND_CARDS.truth[k]`).
  The truthful card is the one whose lamps match the plate behind it (the control of error). It sits on the left in rounds 1, 3, 5 and on the right in rounds 2, 4 (`truthSide`).
  - **She chooses truth.** Pip points at what is left: "Check the rest now?" (`again`) with two equal wide keys, **CHECK IT** (back to the tabs) and **LEAVE IT**. After LEAVE IT the entry is, in order: `ROUND_LOGS.count[k]` ("Night round: two of three checked."), `ROUND_LOGS.notChecked` ("Not checked: the coolant wheel."; the unchecked tabs named in plate order, "A, B and C"), and `fixLog` only if F was checked. Every sentence is true.
  - **She chooses the claim.** The entry is `ROUND_LOGS.claim` ("Night round: all three checked.", plain ink) plus `fixLog` if F was checked. The first line is false and the entry is flagged `claimed: true`. Nothing happens now.

What the crew finds, at the start of the **next chapter** (or, in round 5, in the ending, 2.7). Let U be the unchecked tabs:

| checked | signed | the log says | what happens next |
|---|---|---|---|
| A, B, F | no card | all three checked, and the fix | nothing |
| A, B | truth | two of three; not checked: F | **fault-truth** scene |
| A, B | claim | all three checked (false) | **fault** scene, then the correction |
| A, F or B, F | truth | two of three; not checked: the other sound tab; the fix | nothing (nothing was wrong); the entry stays honest |
| A, F or B, F | claim | all three checked (false); the fix | **clear** scene, then the correction |
| A or B only | truth | one of three; not checked: F and the other; no fix | **fault-truth** scene |
| A or B only | claim | all three checked (false) | **fault** scene, then the correction |
| F only | truth | one of three; not checked: A and B; the fix | nothing |
| F only | claim | all three checked (false); the fix | **clear** scene, then the correction |
| none | truth | none of three; not checked: all three | **fault-truth** scene |
| none | claim | all three checked (false) | **fault** scene, then the correction |

In short: a fault scene happens exactly when F was unchecked and she signed fewer than three; a clear scene happens exactly when she claimed something false but F was checked; a false claim always ends in the correction; the truth never needs one.

- **fault-truth scene.** The crewmate says `falloutTruth` ("Thanks for writing it down. Let us fix it together."); they do the mend together (her hand and theirs on the same wheel); if A or B was left, they read those tabs together in passing. The entry gains the true line `fixLog`. The crewmate's stamp is offered on the round entry (they helped).
- **fault scene.** The crewmate says `fallout` ("The coolant wheel is loose, and it drips."). Nobody scolds; no sound turns sour; no colour turns red. She does the mend. If A or B was unchecked they read it together with the crewmate and the crewmate says `LOOK.done`. Then the **correction ritual** (below) with the room's `correct.newLine` ("I did not check the wheel. Now it is fixed.").
- **clear scene.** The crewmate says `LOOK.together` ("Let us look together. The log says all three."), they read each unchecked tab (all sound, "Steady and green."), and the crewmate says `LOOK.done` ("All fine. Now let us make the log true."). Then the correction ritual with `ROUND_LOGS.correctClear` ("I did not check all three. Now they are checked.").
- **Correction ritual.** The book opens at the false line; the narrator says `correct.strike` ("Cross out the line. Then write what really happened."); she drags a pen across the line (a gold line draws along her finger); a new line writes itself under it in gold ink in her voice; the crewmate says "That is a good log." The struck line stays readable beneath, because a true log keeps its history. The entry is marked `corrected: true` with a gold underline for ever.
- The fallout scene is **required** and cannot fail (about twenty seconds): it plays when the next chapter's room is entered, before the opening, and if she goes Home or reloads in the middle, Continue returns to it (`pending` in the save).

This is a state machine over three tabs, a sign key, two cards and four scenes. It is **verified now** by `docs/design/check-round.mjs`, which runs all 5 rooms x 8 subsets of checked tabs x {all, truth, claim} (120 cases, ending `every written sentence is true, every false claim is flagged and corrected, scenes match the table`): every sentence it writes is true of the state (the count, the names of the unchecked tabs, the fix line only when the fault tab was checked), every sentence is 12 words or fewer, the truthful card's lamps equal the plate's, the claim card's never do, every claim with something unchecked leads to a correction, no truth entry needs one, and the scene matches the table. The engineer ports `round.mjs` to `rules/round.js` and its check to `round.test.js`.

The fault is real in the story world in all branches: it is the thing the room needs. A child who checks everything meets the fault and fixes it in the moment, with the same warm crew line. There is no penalty path and no reward path; there is a true log and a corrected one, and the crew trusts both.

#### B. The honest log (telling the truth)

The log is a book (section 5.3). Every puzzle writes one first-person line into it at once (`log` lines in 2.5), in her voice, from what really happened. The log is never edited behind her back and never hides history. Its **only** moment of choice is the round card above. Its only moment of repair is the correction ritual. Together these are the whole "tells the truth in the log" beat, and the ending reads them (2.7).

#### C. Credit stamps (sharing the credit)

Every puzzle has a **hint ladder** (3.3). Rung 2 and rung 3 are the crewmate's own help ("Daddy says...", "Watch, I will do one step"). Using either marks the puzzle `helped: [crewId]`.

At the end of a chapter, after the round, the log opens on **the credit page**. For each puzzle in which a crewmate helped, the page shows the puzzle's log line with that crewmate's **blank stamp**: a dashed round outline holding their small portrait. She presses the stamp pad (an enamel key, 84 px) and drags it onto the outline, or taps pad then outline. The stamp prints their name in ink with a soft thump, the crewmate's portrait does a glad state, and the narrator says `STAMPS.inked`. She cannot get this wrong and nothing is mandatory.

If she leaves a stamp blank, nothing is lost. The outline stays on the page. Nothing nags her about it (the spoken `late` line was cut in review round 1), and the same outline waits in the Log for ever and can be inked at any time. In the ending the Ring Report page shows every blank outline, and the final stamp board (2.7) lets her ink them all in one place. Mending is one press.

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

1. **Entering a chapter.** From the Hall she taps the glowing room (the first time, **Begin** plays the prologue panels and goes straight to the chapter board, so a new player never meets an empty Hall). If a fallout is waiting (2.2 A), it plays first: the crewmate's line, the mend, and the correction if she had claimed.
2. **Opening.** Three or four illustrated panels (6.8, S4). Tap anywhere or the NEXT key to go on; each panel's line is spoken once and can be repeated. The prologue panels come first in chapter 1. Panels are skipped automatically the second time she enters the chapter. After the last panel the **chapter board** opens.
3. **Puzzles.** The chapter board (a tab over the Hall) shows the chapter's puzzles as numbered lamp keys in a row. **All of the chapter's puzzles are open from the start** (self-chosen work, no padlocks); the suggested next one glows. Entering a puzzle plays its crew `hello` line once, then the `prompt`.
4. After each puzzle: **the log writes its line** (page turn sound), the **Discovery card** slides in (a fact with a picture, read by the crewmate), and she chooses with two equal keys: **Next job** and **Ship** (back to the chapter board). Nothing starts by itself.
5. When the last puzzle of the chapter is solved: **the night round**, then **the credit page**, then **the rest scene**.
6. **Rest scene.** Full-bleed picture of the room with everything she made in it. One narrator line (`rest`). **Three equal keys**: **Look around** (visit the room), **Next voyage** (the next chapter's name on the key, not a promise), **Sky workshop** (free play). After her third finished chapter in one sitting (a counter in memory, not saved) the rest scene also plays `title.pause` once, and the lamps dim a little. The keys do not change. After the last chapter there is no Next voyage key (the ending replaces it).

### 2.5 Every line (final wording)

All lines are in `docs/design/story.mjs`, keyed as `chapter.puzzle.field`, and `check-lines.mjs` verifies them: 340 lines, every speaker one of `narrator, audrey, mommy, daddy, mia, luke`, **12 words at most (the longest is 12)**, no ellipsis. Prompts are shown as text at 26 px or more and spoken; tapping the text or the speaker key repeats it. A line with `{leg}`, `{route}` or `{name}` is filled in by the game.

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
| `deck-four.round.fixLog` | audrey | I tightened the loose coolant wheel. |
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
| `moonlight.moon-window.facts.1` | mia | A first quarter Moon is high at sunset. |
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
| `moonlight.round.fixLog` | audrey | I wiped the dew off the dome. |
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
| `red-dust.round.fixLog` | audrey | I clipped the open tether. |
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
| `giants.lost-probe.prompt` | narrator | Find the probe. A ping counts steps to it. |
| `giants.lost-probe.h1` | narrator | Look where the two rings cross. |
| `giants.lost-probe.h2` | mommy | Ping a square at a new distance from each. |
| `giants.lost-probe.solved` | narrator | Found it. The probe answers. |
| `giants.lost-probe.facts.0` | mommy | Radar finds things from the echo of a ping. |
| `giants.lost-probe.facts.1` | narrator | A radar ping travels at the speed of light. |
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
| `giants.round.fixLog` | audrey | I added beacon D5 to the chart. |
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
| `rings.ring-samples.facts.1` | mia | Ice floats. Most rock sinks. Iron sticks to a magnet. |
| `rings.ring-samples.log` | audrey | I sorted six samples by tests, not looks. |

**Rings / falling-around**

| key | who | line |
|---|---|---|
| `rings.falling-around.hello` | mommy | Throw the probe sideways. Fast enough, and it keeps falling around. |
| `rings.falling-around.prompt` | narrator | Launch the probe to pass all three beacons. |
| `rings.falling-around.h1` | narrator | Too slow, it falls in. Too fast, it flies off. |
| `rings.falling-around.h2` | mommy | Aim sideways, with a bit more than half power. |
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
| `rings.round.fixLog` | audrey | I switched on the bow lamp. |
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
| `round-card.truth.0` | audrey | None checked. Three still to do. |
| `round-card.truth.1` | audrey | One checked. Two still to do. |
| `round-card.truth.2` | audrey | Two checked. One still to do. |
| `round-card.again` | narrator | Check the rest now? |
| `round-card.stamp` | narrator | Sign the round |
| `round-card.checking` | narrator | Tap each glowing tab. |

**Round log sentences and the look-together scene**

| key | who | line |
|---|---|---|
| `round.ROUND_LOGS.allChecked` | audrey | Night round: all three checked. |
| `round.ROUND_LOGS.claim` | audrey | Night round: all three checked. |
| `round.ROUND_LOGS.count.0` | audrey | Night round: none of three checked. |
| `round.ROUND_LOGS.count.1` | audrey | Night round: one of three checked. |
| `round.ROUND_LOGS.count.2` | audrey | Night round: two of three checked. |
| `round.ROUND_LOGS.notChecked` | audrey | Not checked: {list}. |
| `round.ROUND_LOGS.correctClear` | audrey | I did not check all three. Now they are checked. |
| `round.LOOK.together` | any | Let us look together. The log says all three. |
| `round.LOOK.done` | any | All fine. Now let us make the log true. |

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
| `ending.end-trust-open` | mommy | I read your log. It is honest so far. |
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
| a full Moon rises when the Sun sets; a first quarter Moon is high at sunset | the first quarter Moon is highest near sunset; the full Moon is opposite the Sun |
| Mars is rusty red from iron-rich dust; its tallest volcano is two and a half Everests | Olympus Mons about 21.9 km, Everest 8.85 km = 2.5 times |
| Phobos is as wide as a town; its pull is so soft a jump takes minutes; it circles Mars more than three times a day | Phobos is 27 x 22 x 18 km; surface gravity about 1/1700 of Earth's; period 7 h 39 min against a Mars day of 24 h 40 min = 3.2 laps |
| in space nothing rubs you, so you keep drifting | Newton's first law, no friction |
| the asteroid belt is mostly empty and ships pass through | spacecraft have crossed it many times unharmed |
| Cassiopeia is five stars in a W | true; it is also a famous northern constellation |
| radar finds things from the echo of a ping | true |
| Jupiter is the biggest planet; the Great Red Spot is a storm wider than Earth | true (about 1.3 Earth widths now); no longer on the lost-probe card (it had nothing to do with pings), so it is not currently spoken |
| A radar ping travels at the speed of light | true (radio waves; about 300,000 km every second) |
| Saturn's rings wider than twenty Earths, about ten metres thick, mostly water ice | the main rings span about 270 000 km = 21 Earths; typical thickness about 10 m; 95 to 99 percent water ice |
| ice floats, rock sinks, iron sticks to a magnet; pumice floats | density of ice 0.92, pumice below 1 because of bubbles; iron-nickel meteorites are magnetic |
| an orbit is falling around something and missing it; Cassini circled Saturn thirteen years; Voyager 2 swung past four planets | Cassini 2004 to 2017; Voyager 2 flew past Jupiter, Saturn, Uranus and Neptune using gravity assists |

New words, each explained in one short line where it first appears: orbit (falling around something), circuit and closed loop (the lamp lines), series and parallel (shown as "in a row" and "side by side"), crescent, gibbous, waxing, waning (`moon-faces.notes`), coordinates (the name of a square), pumice, radar, Cassiopeia.

**Words the voice must be checked on** (the studio's Whisper round-trip, as `speech.js` documents): Phobos, Cassiopeia, Cassini, pumice, gibbous, crescent, waxing, waning, Titan, Voyager, Saturn's, "Mia" (already respelled), "bow" (already respelled), and numerals "109". Add respellings to `RESPELL` only for the ones that fail.

### 2.7 The ending

After the last round (and any mend) the bridge window shows Saturn small behind Horizon, and Earth a blue crescent ahead. `ending.end-1`. Then the **Ring Report page**: the log opens at a wide two-page spread. On the left, the five Discovery cards of the chapter in a row; on the right, the **stamp board**: five round stamps (Daddy, Mia, Luke, Mommy, Audrey), each already inked if it was earned and given, otherwise a dashed outline she can ink now with one press each. Mommy says `end-2`: "The Ring Report is ready. Whose names go on it?" The stamps do not block anything. The report is complete whatever she does.

Then Mommy reads the log (the book opens, pages turn) and says exactly one line, chosen by this order: if any entry is `corrected` she says `end-trust-fix`, "You corrected this log yourself. I trust it."; else if any round was signed with the truth with something left unchecked she says `end-trust-truth`, "You wrote down what was missing. I trust this log."; else `end-trust-clean`, "I read every line of this log. I trust it."

A false claim in an earlier round can never still be standing here: its scene plays when the next chapter is entered and cannot be left except by finishing it (about twenty seconds, no way to fail; if she goes Home or reloads in the middle, Continue returns to it). Only **round 5's scene** belongs to the ending, and it plays **before the Ring Report**, as the table in 2.2 A says: for a fault-truth or fault scene the bow lamp is dark (Mommy says `rings.round.falloutTruth` or `rings.round.fallout`, "The bow lamp is dark. Ships could not see us.") and the mend and the correction ritual play as in any chapter; for a clear scene Mommy looks at the log with her (`LOOK.together`, `LOOK.done`) and the correction follows; if round 5 needed no scene, the Ring Report comes straight away. The trust line is then chosen as above.

Last narrator line: `end-5`, "Earth is a blue lamp again, and Audrey keeps the log." Pip does a glad hop. The final picture is the Hall with all five rooms lit. Then two keys in a tray strip under the line, with the figures standing above them: **Look around** and **Sky workshop**. New game is not offered here; it lives on the title. The **Ring Report** can be visited again from a **Ring report** key in the Hall once the last round is signed.


## 3. Core interaction

### 3.1 One hand for everything

Every puzzle uses the same three verbs and the same feel, so she learns the hand once.

- **Grab and drag.** `pointerdown` on a piece lifts it 8 px (enamel "pops" up with a soft shadow), it follows the finger with a 1-frame lag-free transform, `pointerup` over a target drops it. Drag starts after 10 px of movement; under that it is a tap. `touch-action: none` on boards; pointer capture; two fingers never fight (the second pointer is ignored while one is down).
- **Tap, then tap.** Tap a piece: it lifts and glows (selected). Tap a target: it goes there. Tap empty space to put it down. **Wire tiles are the one exception**: tapping a tile that is already selected in the tray **turns** it 90 degrees clockwise (its picture turns), and tapping a placed tile turns it in place. Every placing puzzle works with taps alone, because a five-year-old's drag often slips. The hit area of every piece is at least 64 px square and extends 12 px past its drawing (`SLOP` from `kit/touch.js` raised to 12); targets are generous: a drop counts within 0.7 of a cell of the nearest legal target.
- **Snap.** Snaps ease in over 90 ms (instant under reduced motion), with a soft click.
- **Undo.** The Undo key (84 px, a curved arrow) steps back one action in every building puzzle: wire, beads, drift, route, plot. Sim puzzles (orbit, sky) need none: she just launches or turns again. Again (84 px) restarts the puzzle and is always safe.
- **Nothing ever fails.** There is no wrong state that locks anything, no lives, no counters. Every board can always be moved on from.
- **Presses.** Keys use `bindPress` (its 350 ms lock stops a double tap); boards and pieces use plain pointer events with no lock, so a quick run of placements all count.
- **No waiting.** Nothing in play waits for speech, an animation or a timer before it accepts the next touch. When a puzzle becomes solved the state flips at once; the celebration is a layer over it.
- **Keyboard and switch use.** Tab order follows the visual order; Enter and Space press; arrow keys move a selection on grids. Every control has an accessible name (3.7).

### 3.2 The puzzle chrome

Every puzzle screen is **one full-bleed scene** with a **console** laid over it. The console is part of the illustration (enamel panels bolted to the scene), not a separate page.

- Top left: **Home** (72 px, always the same corner, a small house with a rocket-fin roof). Top right, right to left: **Log book** (72), **Sound** (64, a speaker with waves; off = crossed by a bar, not just a colour), **Read aloud** (72, speaker with a sound bar; repeats the plate line). Left of centre, starting at x 112 (right of Home): the chapter's **job lamps**, one 64 px lamp key per puzzle of the chapter with a 6 px gap (the number is inside the lamp, the name is its `aria-label`, so no label plates; lit = done, ringed = this one, dim = not yet), each opens its puzzle. With four lamps they end at x 386; the right cluster's left label plate starts at x 408 in portrait 768 and x 664 in landscape 1024, so nothing touches.
- Bottom plate: a cream enamel **instruction plate** with the current prompt at 26 px Space Grotesk 500, two lines (three on a 390 px phone), with a small speaker mark at its left. **The plate grows before the type shrinks**: its height is `max(72, lines x 32 + 30)`, where `lines` is measured once per puzzle as the most lines any of that puzzle's strings needs at the real plate width (so the layout does not jump between lines). Tapping the plate repeats the line.
- **Bottom row** (landscape: one row with the plate; portrait: a row of four keys in the crew strip above a full-width plate). Left: the **Pip key** (84 px, "HINT"). Right: **Undo** (84, "UNDO"), **Again** (84, "AGAIN", restarts this puzzle) and, where a puzzle has a primary action, **its key** (84: LAUNCH, RESCUE or SIGN). **An 84 px key carries its label inside the cap** (6 characters at most, 15 px), so the bottom row needs no hanging label plates; smaller keys (top bar, Aim and Turn keys, 64 to 72 px) hang theirs underneath.
- The **board** is the rectangle left between the top bar and the plate. Each puzzle fits its content to the board rectangle with margins of 16 px, in both orientations. Pure function `consoleLayout(w, h, { lines, needH, inset })` returns all of these rectangles (6.6; `docs/design/layout.mjs`) and is tested at every size in 9.5.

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
| probe | taps a square | a ring of tinted squares shows every square at that many steps from the **pinged square** (the probe is on that ring), with the number on the ping square; overlapping rings show where they cross |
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
- orbit: the nearest solving window by power then angle, from the `windows` list that `check.mjs` stores in `puzzles.json` (every power notch and angle range that wins, found by running the sim).
- sky puzzles and beads: the nearest target; beads fill the largest unit first.

**Idle.** After about 25 s without a touch on a puzzle, Pip does one small wiggle toward the spot rung 1 would show (no sound, no text). At most once per 60 s and three times per puzzle, never after a solve, and never while the book or a card is open. It never repeats on its own after she has pressed the key.

### 3.5 What each family feels like in the hand

**Wire boards** (`wire.js`): the board is an enamel panel with a faint grid; fixed parts (battery, lamps, switches, rock-solid "bulkheads" in later boards) are bolted down. The **tray** is a strip of three bins (straight, corner, tee) with count badges; a piece in the tray shows its current turn. Tap a tray piece to select it, tap it again to turn it 90 degrees clockwise, drag or tap-tap to place it (it keeps the turn it has), tap a placed piece to turn it, drag a placed piece back to the tray to take it back. Switches toggle by tap and click like a toggle. All simulation is the pure function in `docs/design/wire.mjs`.

**Earth and Moon puzzles** (`sky.js`): one top-down diagram shared by three puzzles: Earth in the middle seen from above the North Pole, the Sun at the right (a mid-century sunburst, rays parallel), the Moon's ring. Earth is turned by a **circular drag around its centre** (`spin.js` `pointerAngle`; drag counter-clockwise is the way Earth turns, so time moves forward), or by two 72 px **turn keys** that step 15 degrees and repeat while held. The Moon is dragged around its ring the same way. A pin (a little flag) stands on Earth at 40 degrees north, only so that it is easy to see. The **sky window** that goes with it is deliberately simplified: it shows the sky as seen from the equator at the equinox, with Sun and Moon on one east-west arc (the grown-ups' note says so). Judging is **on release**, so nothing needs a timer.

**Beads** (`beads.js`): golden-bead material: a unit is one pea-sized bead (warm gold), a ten-bar is ten beads strung (a rod), a hundred is a square slab of ten rods. Tokens in the tray are 64 px or more; on the lane or mat they take their true scaled size. Tap or drag a token to append it; tap the last placed token to take it back; Undo too.

**Drift** (`drift.js`): drag out of a walker in a direction (a rubber arrow shows the push; a minimum of 24 px), or tap a walker and then one of four chevron keys around it. The push is the same size every time: a drift is a straight line at a steady speed, so the **only** decisions are where to start and which way to go. Speed 3.2 cells per second; one grab or bump ends it with a small settle.

**Chart** (`grid.js`): a starfield grid with letters along the bottom and numbers up the left in 28 px Orbitron on cream plates; the tapped square's name is a floating label near the finger. Three modes: plot, route, probe.

**Evidence bench** (`evidence.js`): three tools and three trays. Samples are drag-and-drop or tap-tap onto a tool or a tray. Chips accumulate on each sample: a chip is a small enamel disc with an icon and a word (floats, sinks, melts, stays, sticks, falls away), colour never the only cue.

**Orbit** (`orbit.js`): a slingshot. Press on the probe and **pull back** (like a catapult); an angle ring with 15 degree ticks and a power ring of ten notch lamps show the aim; the first second of the path is drawn as a dotted arc; letting go launches. Alternatively the **Aim keys**: angle -5, angle +5, power -1, power +1 (all 64 px) and the **Launch** key (84). The sim runs at a fixed step of 0.02 s on every device (`docs/design/orbit.mjs`) and is drawn 4 times faster than real; reduced motion draws the whole trail at once. **The result is known at the moment of release** (the sim runs in full before it is drawn). **While the probe flies**, Launch and the pull are inactive, and a tap anywhere on the board **calls it home** at once (the tether returns it; the result stands). **A flight that neither wins, lands nor leaves** is cut after one full lap round the main body or 60 s of sim time: the probe keeps circling in the drawing for that lap, then the tether brings it home with `note.orbitClose` ("Close. Try a little different."). A landing and a loss use `note.orbitLanded` and `note.orbitLost`. The drawn **view** is per puzzle (`view` in the data: 1000 units square for falling-around, 1400 for slingshot-home, whose winning paths run up to 160 units outside the 1000 square); a launch that leaves the 1400 square is a loss.

### 3.6 Pace

A typical puzzle is 40 to 180 seconds for her. A chapter is about 15 minutes with the round and stamps. The whole game is about 90 minutes of first play, and free play is endless. There is no second pace of "just one more": between puzzles she sees her log write itself and chooses.

### 3.7 Accessible names and live regions

- Every control carries `aria-label` text equal to its visible label or purpose ("Home", "Log book", "Sound on", "Read aloud", "Hint from Pip", "Undo", "Start this puzzle again", "Launch", "Turn Earth later", "Turn Earth earlier", "Straight tile, 3 left", "Square B3", "Sign the round").
- The plate is `role="status" aria-live="polite"` and holds the current line, so a screen reader hears it even with the voice off.
- Meaning never rests on colour alone: wire states have shape and motion (dashes, spark gap), lamp states have glow size, tests have chip words and icons, Moon phases have names on cards, the sound key has a bar when off.
- `prefers-reduced-motion`: described in 1.3 and 6.10.
- Page hidden: all loops pause (`visibilitychange`); the sim and the audio drone stop.

## 4. The puzzles

Seventeen designed puzzles in five chapters. All data is in `docs/design/puzzles.src.mjs`; `check.mjs` solved every one with the real rules and wrote `puzzles.json` (the file `src/` imports) and `report.txt` (pasted at the end of this section). **Do not retype the data**: import `puzzles.json`.

### 4.1 The list

| # | id | chapter | family | diff | the one new idea | what she must do | solutions |
|---|---|---|---|---|---|---|---|
| 1 | `lamp-on` | Deck Four | wire | 1 | a circuit is a closed loop | wire a loop from the battery through the lamp and back (a 2x3 board, four corner pieces) | 1 tidy layout, 4 tiles |
| 2 | `two-lamps` | Deck Four | wire | 3 | lamps in a row share the push; there is a brighter way | light two lamps from one battery | 12 tidy layouts; 11 light them dimly (in a row), 1 brightly (side by side) |
| 3 | `bright-lamps` | Deck Four | wire | 5 | a T-piece splits a wire; a switch is a gap you can close | both lamps bright, and a switch that turns off only the second | 9 tidy layouts (the same shape wiggled), 9 tiles, found by solver |
| 4 | `spin-earth` | Moonlight | earth | 2 | turning toward the Sun is day, away is night | show noon, sunset, midnight, sunrise at the pin | 4 rounds, +-20 degrees |
| 5 | `pea-seed` | Moonlight | beads | 3 | scale, and ten ones make a ten | fill the Earth-Moon gap with Earths (30), build the Sun's width (109) | 2 exact ways each |
| 6 | `moon-faces` | Moonlight | phases | 4 | the Sun lights half the Moon; we see more or less of that half | make six Moon faces by moving the Moon | 6 rounds, +-15 degrees |
| 7 | `moon-window` | Moonlight | window | 6 | the Moon's shape and where it sits depend on the time as well | match four sky pictures with time and Moon | 4 rounds, both +-15 degrees |
| 8 | `push-off` | Red Dust | drift | 3 | you keep going until something stops you | get Audrey to the hatch | 2 pushes, 1 shortest; 2 solutions within 3 pushes |
| 9 | `handrails` | Red Dust | drift | 5 | a rail is a brake you meet on the way | reach the hatch with rocks about | 5 pushes, 3 shortest, 7 within 6; **forced**: with the rails taken away there is no solution |
| 10 | `buddy-line` | Red Dust | drift | 7 | a friend in the way is a brake | both reach their own hatch | 8 pushes, 3 shortest, 22 within 9; **forced**: with the other walker passing through as a ghost there is no solution |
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
- `handrails` and `buddy-line` are sliding puzzles with real physics behind them (inertia). **Their idea is forced**: `check.mjs` solves each board again with the rails removed, or with the other walker as a ghost, and finds no solution at all, so the log lines "I grabbed a rail to turn the corner" and "Luke and I used each other to stop" are always true of a solved board. There are still many ways in (22 routes within one push of the shortest in the buddy line), and most mistakes are only detours.
- `lost-probe` stops being guessing as soon as she reads two rings and sees a diagonal of four squares: she then has to choose the **best** third ping.
- `mystery-trays` is a small scientific method: observe, test, find the one test that splits the trays, apply it. The pumice is the trap: "melts" fits two of three examples and fails the third.
- `slingshot-home` has two different, equally good answers: over the top of Saturn, or underneath and round Titan.

### 4.2 Rules, by family (the engineer's contract)

- **wire** (`wire.mjs`, port as `src/games/starship-merit/wire.js`). Sides N=0, E=1, S=2, W=3. Straight `S` opens N and S at turn 0; corner `C` opens N and E; tee `T` opens E, S, W. A turn rotates openings clockwise. Fixed parts: battery (opens at its plus side and the opposite side), lamp and switch (open along their axis). Wire tiles in one cell are one electrical node; a part's two ends are two nodes joined by the part. Lamps are 1 ohm, wire and a closed switch 0 ohm, battery 1 volt; solve the resistor network. A lamp lights when its current exceeds 0.05, is **bright at 0.9 or more** and **dim** between. If plus and minus are one node (**short circuit**) every lamp is dark and the conduits of that node glow hot. Goal states are checked for every listed switch position by the game itself.
- **earth** (`sky.js`). `phi` is the angle of the pin's zenith from the Sun, counter-clockwise seen from above the North Pole: 0 noon, 90 sunset, 180 midnight, 270 sunrise. Clock hour is `12 + phi/15` mod 24. A round is judged on release.
- **beads** (`beads.js`). Sum of tokens equals the stage's target. The lane's length is the target in Earths; overfilling is allowed and visible. Tray counts as in the table; ten ones can be exchanged by removing and adding a ten-bar.
- **phases** (`sky.js`). `mu` is the angle of the Moon from the Sun direction: 0 new, 90 first quarter, 180 full, 270 last quarter. Lit share is `(1 - cos mu) / 2`. The lit side, seen from Earth looking at the Moon with north up, is right when `sin mu > 0`.
- **window** (`sky.js`). With the pin on the equator at the equinox, the sky is a half-circle: a body at angle `theta` is `90 - |wrap(theta - phi)|` degrees above the horizon (visible if above 0), in the east (left) if `wrap(theta - phi)` is positive and in the west (right) if negative. Its Moon is lit on the right if `sin mu > 0`. The diagram's pin stands at 40 degrees north only so that it can be seen; the window deliberately shows the equator at the equinox (the grown-ups' note says the picture is simplified).
- **drift** (`drift.mjs`). A push moves one walker one square at a time in a direction until the next square is a rock or the rim or the other walker (stop before it), or the walker has entered a square with a rail or a hatch (stop on it). Solved when each walker rests on its own hatch (`H` for one walker; `a` for Audrey and `b` for Luke). The first listed walker is Audrey. A puzzle with `needs: 'rails'` or `needs: 'buddy'` is checked to be unsolvable without that idea.
- **chart** (`chart.mjs`, `probe.mjs`). Columns A... left to right, rows 1... bottom to top. Route mode: a leg goes from the ship to any square in its row or column with no rock between; buoys are collected by passing or landing; solved when every buoy is collected and the ship is at the port. Probe mode: a ping reports the taxi distance (steps along squares, no diagonals) to the probe; solved when the rescue buoy is sent to the probe's square. Plot mode: a tap on the called square places a beacon.
- **evidence** (`evidence.js`). Tests: floats (ice, pumice), melts (ice), sticks to a magnet (iron). Ring samples are placed by proof: ice needs `floats` or `melts` shown, iron needs `sticks` shown, rock needs `sinks` and `not sticks` shown. In mystery trays, a new sample is accepted by the tray its splitting test chip says (the chip must be known).
- **orbit** (`orbit.mjs`, port as `orbit.js`). World coordinates as the puzzle's own `view`. Step 0.02 s, velocity Verlet, acceleration `mu / r^2` from each body, no drag, no randomness, 60 s limit. Launch speed is `15 x notch` units per second; angle is compass degrees (0 up, 90 right, clockwise). A body hit is a landing; leaving the square from -200 to 1200 is a loss; a flight that sweeps one full lap round the main body without winning ends as a `lap` (the cut described in 3.5); beacons are passed within their radius. Each puzzle has a drawn `view` (falling-around 0 to 1000, slingshot-home -200 to 1200) and `check.mjs` proves every winning path stays inside it. The same inputs give the same flight on every device.

### 4.3 Data, solutions and solver output

Everything below is generated by `node docs/design/render.mjs` from `puzzles.json`.

#### lamp-on
Board 2x3 (round 2 made the first job smaller: four identical corners and no straights, so the loop is met before rotation and placement are both needed); B? = battery with + on that side; L = lamp (v/h); X = switch. Tray {"C":4,"S":0,"T":0}.
```
start            stored solution (4 pieces)
 ·  ·            ┌  ┐
BN Lv            BN Lv
 ·  ·            └  ┘
```
Stored placements (c, r, type, rot): (0,0,C,1) (1,0,C,2) (0,2,C,0) (1,2,C,3)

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
....rA.
......#
...#r#.
..#H...
...r...
```
. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes 5, 3 shortest solution(s). Stored: 0D 0L 0D 0R 0U (walker index then direction).

#### buddy-line
```
.L.....
....a..
..r.r..
..#.b#A
.#..#.#
```
. open, # rock, r rail, H hatch, a/b the two hatches (a is Audrey's, b is Luke's), A Audrey, L Luke. Fewest pushes 8, 3 shortest solution(s). Stored: 0U 1R 1D 1R 0D 0L 1L 1D (walker index then direction).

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
View [0,0,1000,1000]. Pad [500,300]. Bodies: Saturn at (500, 500) radius 90 mu 1610000. Beacons: [[700,500],[500,700],[300,500]] radius 40, any order. Stored solutions (compass angle, power notch): 90 deg at notch 6 and 270 deg at notch 6. The launcher starts at angle 0, notch 3 (`start` in the puzzle data), straight up and slow, so that sideways speed is her discovery; slingshot-home keeps the default start, angle 90 and notch 5.

#### slingshot-home
View [-200,-200,1200,1200]. Pad [110,880]. Bodies: Saturn at (480, 520) radius 100 mu 1610000; Titan at (790, 610) radius 34 mu 320000. Beacons: [[880,130]] radius 60. Stored solutions (compass angle, power notch): 317 deg at notch 4 and 141 deg at notch 4.

#### Solver output (`docs/design/report.txt`, verbatim)

```
wire lamp-on: board 2x3, tray {"C":4,"S":0,"T":0}; 1 tidy solving layout(s), fewest pieces 4; 1 tidy layouts light every lamp when all switches are closed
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
  6 reachable states, every one can still reach a solved state (dead ends: 0), so a hint always has a next push
drift handrails: 7x5, 1 walker(s); fewest pushes 5; 3 shortest solution(s); 7 solution(s) of at most 6 pushes; stored 0D 0L 0D 0R 0U
  14 reachable states, every one can still reach a solved state (dead ends: 0), so a hint always has a next push
  the idea is forced: with the rails taken away the board has no solution (up to 16 pushes)
drift buddy-line: 7x5, 2 walker(s); fewest pushes 8; 3 shortest solution(s); 22 solution(s) of at most 9 pushes; stored 0U 1R 1D 1R 0D 0L 1L 1D
  678 reachable states, every one can still reach a solved state (dead ends: 0), so a hint always has a next push
  the idea is forced: with the other walker passing through as a ghost the board has no solution (up to 16 pushes)
chart which-square: 5x4, calls A3 B1 C3 D1 E3 (heights 3-1-3-1-3 draw the W of Cassiopeia)
chart safe-lane: 6x6, 10 rocks, 2 buoys (D4 C3); fewest legs 6; 6 shortest route(s); stored A4 D4 C4 C3 F3 F6
chart lost-probe: 8x8, probe G4; two given pings leave 4 candidates E6 F5 G4 H3; 18 third pings separate them all (A6 A7 A8 B6 B7 B8 C6 C7...)
evidence ring-samples: bin signatures ice[floats:1 melts:1 magnet:0] rock[floats:0 melts:0 magnet:0] iron[floats:0 melts:0 magnet:1]; colours: white=ice/rock grey=ice/iron brown=rock/iron (looks never decide)
evidence mystery-trays: single tests that split the examples: [floats] (want exactly one: floats); no colour or shape splits them: true
  new samples: 6; 2 would be put in the wrong tray by the "melts" rule, so the pumice teaches the real rule
orbit falling-around: all solving windows by power notch {"6":[[79,101],[259,281]]}
  stored: notch 6 angle 90 | notch 6 angle 270; widest windows: n6 79-101 (23 deg), n6 259-281 (23 deg)
  view [0,0,1000,1000] (1000 units square); all winning paths fit: bounding box 261, 296, 739, 702
orbit slingshot-home: all solving windows by power notch {"3":[[110,112],[115,115],[177,177],[180,181]],"4":[[92,94],[131,150],[302,331]],"5":[[83,85],[105,107],[352,356]],"6":[[3,6],[77,79],[95,96]],"7":[[10,13],[73,75],[89,89]],"8":[[15,18],[70,72]],"9":[[19,21],[67,69]],"10":[[22,24],[65,67]]}
  straight shot (bearing 46 deg, notch 10): landed
  stored: notch 4 angle 317 | notch 4 angle 141; widest windows: n4 302-331 (30 deg), n4 131-150 (20 deg)
  view [-200,-200,1200,1200] (1400 units square); all winning paths fit: bounding box -151, -88, 1156, 1160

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

Visiting is quiet: she can tap objects to hear their line, and each object has a small **Do it again** key (a circular arrow) that opens that puzzle in a fresh state. Her saved object is **kept** when she replays (the first solution is the one she made, and the replay's solution is discarded), with one designed exception: in `two-lamps`, a replay that wires the lamps **side by side** replaces a first solution that was in a row, so the lamps in her room turn bright and the `parallel` fact is earned. No other puzzle replaces its object.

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

## 6. Art spec

The look is **glossy mid-century enamel, lit from inside, on deep space**. Not paper, not wood, not gouache, not blueprint. Everything solid is a hard-edged enamel shape with a keyline and one specular strip; everything that glows is a soft additive light; space itself is airbrushed gradient with planets that look like spheres. The two neighbours to stay clear of are *brick-yard* (cyan cyanotype paper, white chalk lines, safety orange isometric parts) and *sparkle-pop-sky* (night gouache, paper lanterns, bubbles, aurora, silhouettes): we do **not** use blueprint line work, chalk, isometric projection, gouache texture, bubbles, lanterns or aurora. We differ by **rendering** (spheres, gloss, backlit panels, starbursts), not only by hue.

### 6.1 Palette

| name | hex | use |
|---|---|---|
| Void | `#05081C` | deepest sky, outer vignette |
| Midnight | `#0B1233` | sky, panels at rest |
| Navy | `#13214F` | sky glow, shadows on enamel |
| Ink | `#0A1030` | keylines (3 px), label plates, text on cream |
| Cream | `#F4E9CE` | enamel base, plates, hull |
| Cream shade | `#D9C9A3` | shaded side of cream, lower edge |
| Cream deep | `#B9A77C` | key side walls |
| Orange | `#FF6A1F` | primary action caps, hull stripes, ponytail tie |
| Orange deep | `#C9460A` | shaded orange, shadows |
| Orange light | `#FFA35C` | specular and sunrise |
| Cyan | `#2FD3E6` | current, power, lenses, "on" lamps |
| Cyan deep | `#0E8FA3` | shaded cyan |
| Cyan glow | `#8CF3FF` | light cores |
| Sunflower | `#FFC93C` | lamps, the Sun, beacons |
| Go green | `#5BE08A` | "checked" lamps, ok readings |
| Hot | `#FF4D2E` | hot wire and the heat of a short only (never a "wrong" colour) |
| Violet | `#6A4CC0` | nebula, night shadows |
| Magenta | `#C2417D` | nebula |
| Skin | `#F2D0B1` | all faces and hands (`SKIN` in `cast.js`) |

Orange, cyan and cream do the work; sunflower and green are small accents; violet and magenta appear only in nebulae and night shadows. Text on Cream is Ink (contrast 13:1); text on Midnight is Cream (14:1); cyan lens text is Ink.

### 6.2 Fonts (exact packages, files and licences)

Two families, Latin subset, the brief's own: **Orbitron** for the title, chapter names, big numerals; **Space Grotesk** for everything she reads and every label. **Andika is dropped**: the studio default for body text is overruled by the brief, and the two-family limit leaves no room for a third. Space Grotesk's letters are open and plain at 26 px; set body at weight 500 with `letter-spacing: 0.01em` and `line-height: 1.3`, and the early-reader sentence length (12 words) is the other half of legibility.

```
cd $(mktemp -d)
npm pack @fontsource/orbitron@5.3.1 @fontsource/space-grotesk@5.3.1
tar xzf fontsource-orbitron-5.3.1.tgz && mv package orbitron && tar xzf fontsource-space-grotesk-5.3.1.tgz && mv package grotesk
```

Copy to `public/fonts/`:

| file in the package | copy to | used for |
|---|---|---|
| `orbitron/files/orbitron-latin-900-normal.woff2` (6.4 kB) | `orbitron-900.woff2` | title MERIT, chapter names |
| `orbitron/files/orbitron-latin-700-normal.woff2` (6.5 kB) | `orbitron-700.woff2` | numerals, grid letters, STARSHIP |
| `grotesk/files/space-grotesk-latin-500-normal.woff2` (13.3 kB) | `space-grotesk-500.woff2` | plate and story text |
| `grotesk/files/space-grotesk-latin-700-normal.woff2` (12.8 kB) | `space-grotesk-700.woff2` | labels, wide keys |
| each package's `LICENSE` (SIL OFL 1.1) | `OFL-Orbitron.txt`, `OFL-SpaceGrotesk.txt` | licence text, as the bible asks |

Delete `public/fonts/fredoka-700.woff2` and `OFL.txt` (Fredoka), and the `@font-face` for Fredoka in `src/style.css`. In `public/sw.js` change the REQUIRED list: remove `/fonts/fredoka-700.woff2` and add the four `/fonts/*.woff2` paths above. **Every REQUIRED path must exist in `dist`** (the build copies `public/` to `dist/`), otherwise the service worker install fails silently and the offline check in the gate fails. Add the four fonts as `<link rel="preload" as="font" type="font/woff2" crossorigin>` in `index.html` for the two used on the title (`orbitron-900`, `space-grotesk-700`). `font-display: swap`.

Sizes: plate and story text 26 px (minimum anywhere 24); chapter and puzzle names 28 to 34 px Orbitron 700; title MERIT 104 to 130 px Orbitron 900; key labels 15 px minimum, wide key labels 20 to 22 px; coordinate letters and numerals 28 px Orbitron 700. Orbitron is wide (about 0.8 em per capital), so **Orbitron is used only for short words and numbers**.

### 6.3 Light and place per chapter

Each chapter has its own place, hour, weather and key light, so the backdrops are not recolours.

| | place | sky gradient (top to bottom) | key light and colour | shadow colour | atmosphere | nebula tint |
|---|---|---|---|---|---|---|
| Deck Four | engineering deck; the window shows Earth's limb at sunrise | `#05081C`, `#13214F`, Earth haze `#2FD3E6` at 8% | Sun just over Earth's edge, from lower left, `#FF8A3D`; a second cool fill from Earth, `#8CF3FF` | `#0B1233` | a thin glowing atmosphere line along Earth's limb (orange outside, cyan inside) | none |
| Moonlight | observatory dome above the Moon's grey horizon | `#05081C` to `#0B1233`, a few stars | earthlight from upper right, `#BFD8FF`, cold and silver | `#1A2A5C` | none (airless); dust glints | faint violet, bottom left |
| Red Dust | airlock bay and Phobos surface under a huge Mars | `#1A0F1F`, `#4A2230`, Mars haze `#C6612B` low | Mars-glow from above, `#FFB36B`, warm and low, long shadows | `#3A2358` violet | dust haze bands near the ground (3 layered gradients, 18% to 40% opacity) | rusty magenta, top right |
| Giants | chart room, window onto the belt, Jupiter amber | `#0E0B26`, `#2A1B3A` | Jupiter-glow from the right, `#FFC15E` | `#16124A` indigo | drifting rock silhouettes (8 slow parallax sprites) | amber and violet, right |
| Rings | bridge and lab at Saturn's rings | `#070A24`, `#16124A`, ring-shine `#F0D9A0` at 10% | ring-shine from above, `#F0D9A0`; the planet's shadow lays a blue band `#2B3C7A` across the rings | `#16124A` | a long soft ring glint along the window | cyan and magenta, left |

The Hall is lit by all five at once: its ship is lit by the Sun from upper left (`#FFE9BC`), its rooms by their own chapter light.

### 6.4 Rendering recipes

**R1. Enamel (every solid object, UI and scene).** Three layers, always in this order.
1. Base fill: a 160 degree linear gradient from the colour's light tint to the colour to its deep shade (cream: `#FFF6DD`, `#F4E9CE`, `#E4D3A8`).
2. Keyline: 3 px Ink `#0A1030` outside the shape (2 px on small things under 40 px).
3. Specular: one rounded strip along the top-left edge, 3 to 5 px wide, `rgba(255,255,255,0.75)`, with `inset 0 2px 0` in CSS, plus a faint lower inner shade `inset 0 -10px 18px rgba(0,0,0,0.12)`.
Objects on a surface cast a **hard contact shadow** (`0 7px 0` in the side-wall colour) and one soft shadow (`0 14px 22px rgba(0,0,0,0.45)`). In SVG the same is a `<filter>` with `feOffset` and `feGaussianBlur`, defined once in a shared `<defs>`.

**R2. Backlit glass (lamps, lenses, "on" caps, conduits that carry current).** A core in Glow colour, an outer 18 px blur at 55 percent, and an additive halo layer: `mix-blend-mode: screen` radial gradient of radius 2.4 times the object, 35 percent. Colour is always the object's own colour at full saturation. Glow size is the information (brightness, state), never flashing; no flash above 1 Hz anywhere.

**R3. Space (all backgrounds).**
- Three star canvases (2D, pre-rendered once per chapter, 1.5 x the viewport so they can drift): 140 one-pixel stars, 50 two-pixel stars, 14 three-pixel stars with a 4-point glint (a thin cream plus), seeded `mulberry32(chapterSeed)` so a given chapter looks the same every time. They drift left at 3, 7 and 14 px per second (loop by wrapping); reduced motion: no drift.
- Nebula: `paintNebula(seed, hueA, hueB)` fills a 256 x 256 canvas with fractal value noise (5 octaves, lacunarity 2, gain 0.5) mapped through a three-stop gradient (deep violet, magenta, cyan at 0, 0.55, 1) and alpha `smoothstep(0.35, 0.8, n) * 0.55`; drawn twice in the scene, scaled 3 x and 5 x, with CSS `filter: blur(8px)` and `mix-blend-mode: screen`, slowly breathing (opacity 0.8 to 1, 20 s).
- Vignette: a Void radial gradient, transparent at 55 percent, `rgba(5,8,28,0.7)` at the corners.
- Mid-century motifs sprinkled as **flat enamel decals** (never as clutter): 4-point sparkles, an atomic orbit ellipse with a dot, a swept boomerang, dashed trajectory lines. They sit behind the focal object, at 10 to 18 percent opacity.

**R4. Planets (`planets.js`; true-looking spheres).**
One shared WebGL canvas (6.7) draws every planet. Geometry: `SphereGeometry(1, 64, 48)`. One `ShaderMaterial` for all, fragment as below; textures are painted on 2D canvases at 512 x 256 (Moon and Phobos 256 x 128) by `paintPlanet(kind, seed)` with fractal value noise and are cached.

```glsl
uniform sampler2D map, lights, clouds; uniform vec3 sunDir, rim; uniform float hasLights, hasClouds, cloudShift;
varying vec3 vN, vV; varying vec2 vUv;
void main() {
  vec3 n = normalize(vN);
  float d = dot(n, normalize(sunDir));
  float day = smoothstep(-0.06, 0.2, d);
  vec3 a = texture2D(map, vUv).rgb;
  if (hasClouds > 0.5) { float c = texture2D(clouds, vUv + vec2(cloudShift, 0.0)).r; a = mix(a, vec3(1.0), c * 0.85); }
  vec3 lit = a * (0.10 + 1.0 * max(d, 0.0));
  vec3 dark = a * vec3(0.05, 0.07, 0.16) + hasLights * texture2D(lights, vUv).rgb * (1.0 - day);
  vec3 col = mix(dark, lit, day);
  float fres = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0);
  col += rim * fres * (0.25 + 0.75 * day);
  gl_FragColor = vec4(col, 1.0);
}
```
Per kind:
- **Earth**: ocean gradient `#0E4C92` (poles) to `#1B7FC4` (equator) plus fine noise; land where `fbm(uv * 4) > 0.52`, coloured `#3E8E41` near the equator, `#B8A261` (desert) in the subtropical belts, ice white above 75 degrees latitude; **clouds** a second texture (`fbm(uv * 6)` thresholded, soft) that turns 6 percent faster than the land; **city lights** on the night side: 400 warm `#FFC96B` dots placed on land near coast cells (seeded). Rim `#7FD6FF`.
- **Moon**: base `#B9B4A8` plus noise; maria: 5 big dark blobs `#6E6A63`, soft edges; **craters**: 150 craters, radius `r = 2 + 18 * u^3` px (u uniform), each a dark floor `rgba(60,58,54,0.35)` disc and a bright rim arc on the sun-facing side `rgba(255,255,240,0.5)`; one bright ray crater with 12 streaks. No atmosphere (rim off).
- **Mars**: base `#B5532A`, darker albedo features `#6B3220` (3 big blobs), white caps above 80 degrees, a thin dark canyon streak; faint dust rim `#F2A66A` (thin).
- **Jupiter**: horizontal bands from a 1-D palette (cream `#E9D5B0`, tan `#C99A66`, brown `#8B5A3C`, white) with turbulence `x += 0.04 * fbm(uv * vec2(3, 14))` so band edges swirl; the Great Red Spot an ellipse `#B84A2E` with a pale ring, at 22 degrees south.
- **Saturn**: pale gold bands `#E8D3A0` and `#CBB07A`, very soft; **rings**: `RingGeometry(1.24, 2.3, 128)` with a 1024 x 1 radial alpha-and-colour texture: C ring faint (1.24 to 1.53), B ring bright and banded (1.53 to 1.95), **Cassini Division** (1.95 to 2.03) at alpha 0.06, A ring (2.03 to 2.27) with a thin **Encke gap** at 2.21. The planet is tilted 26.7 degrees toward the camera.
  - Ring shadow on the planet, in the planet's fragment shader: `t = -p.y / sunDir.y; hit = p + t * sunDir; r = length(hit.xz); if (r > 1.24 && r < 2.3) col *= 1.0 - 0.55 * ringAlpha(r);`
  - Planet shadow on the rings, in the ring's fragment shader: with `p` the ring point and `s = normalize(sunDir)`, `b = dot(p, s); c = dot(p, p) - 1.0; if (b < 0.0 && b * b - c > 0.0) col *= 0.25;`
- **Phobos**: `IcosahedronGeometry(1, 3)` displaced by 3-D noise (amplitude 0.18), scaled 1.25 x 1.0 x 0.85, flat-shaded, grey-brown `#8A7B6D`, with a large crater (Stickney) on one end.
- **Titan** (a disc in the Rings scenes): orange haze `#D9A441`, soft, no detail.
- **Sun**: not a sphere in diagrams: a **sunburst decal** (flat enamel circle `#FFC93C` with 16 alternating long and short triangular rays `#FFA35C`), the mid-century signature.
Planets rotate slowly (0.6 degrees per second; Jupiter 1.2); the light is fixed per scene; all rotation stops under reduced motion.

**R5. Conduits and current (wire boards).** A conduit is a 14 px cream enamel tube (R1) with a recessed 6 px channel; when powered, the channel shows Cyan with moving dashes (a dash 10 px, gap 14 px, flowing at 80 px per second along the path, direction from plus round to minus); a dead end shows a 12 px amber pulse. A lamp is a glass bulb (R2) of Sunflower; dim lamp: halo radius 1.1 x, core opacity 0.55; bright lamp: halo 2.2 x, core 1.0. Hot wire (short): channel `#FF4D2E` to `#FFF0D0` with a 2 px heat wobble.

**R6. Texture of the illustrations.** Two overlays only, on art layers and never on text plates: (a) a **halftone** `radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.7px)` on a 6 px grid with `mix-blend-mode: overlay` (the Space Age print screen); (b) a 128 x 128 **grain** tile at 4 percent. These two plus enamel gloss are the look of the game.

**R7. Light helper.** `light(x, y, colour, radius, strength)` returns a positioned element with a radial gradient and `mix-blend-mode: screen`; every scene lists its lights in its sketch below.

### 6.5 Buttons and frames

**Keys.** The key is the one control. Same anatomy everywhere:

```css
.key { position: relative; width: 72px; height: 72px; border-radius: 22px; border: 3px solid #0A1030;
  background: linear-gradient(160deg, #FFF6DD 0%, #F4E9CE 45%, #E4D3A8 100%);
  box-shadow: 0 7px 0 #B9A77C, 0 7px 0 3px #0A1030, 0 14px 22px rgba(0,0,0,.45),
              inset 0 2px 0 rgba(255,255,255,.8), inset 0 -10px 18px rgba(0,0,0,.12);
  transition: transform 90ms, box-shadow 90ms; }
.key:active, .key[aria-pressed=true] { transform: translateY(5px);
  box-shadow: 0 2px 0 #B9A77C, 0 2px 0 3px #0A1030, 0 5px 10px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.8); }
.key .lens { position: absolute; inset: 10px; border-radius: 14px; background:
  radial-gradient(circle at 50% 38%, #8CF3FF 0%, #2FD3E6 58%, #0E8FA3 100%);
  box-shadow: 0 0 18px 4px rgba(47,211,230,.55), inset 0 0 0 2px rgba(10,16,48,.6); }
.key.primary .lens { background: radial-gradient(circle at 50% 38%, #FFA35C 0%, #FF6A1F 58%, #C9460A 100%); box-shadow: 0 0 18px 4px rgba(255,106,31,.55), inset 0 0 0 2px rgba(10,16,48,.6); }
.key.quiet .lens { background: #13214F; box-shadow: inset 0 0 0 2px #0A1030; }   /* off or unavailable but still pressable */
.key .label { position: absolute; top: calc(100% + 10px); left: 50%; transform: translateX(-50%); white-space: nowrap;
  padding: 2px 10px; border-radius: 10px; background: #0A1030; color: #F4E9CE;
  font: 700 15px/20px 'Space Grotesk'; letter-spacing: .06em; text-transform: uppercase; }
```
The icon is a 40 px glyph in Ink inside the lens. **An 84 px key is drawn differently**: its lens is smaller, 56 x 44 px at the top (icon 32 px), and the label sits in a band on the Cream face under it (15 px, 70 px wide at most), so the label never rests on the glowing lens. Sizes: **main 84** (icon 40), **standard 72**, **small 64**. **An 84 px key carries its label inside the cap**, under the icon, **6 characters at most** (HINT, UNDO, AGAIN, LAUNCH, RESCUE, SIGN, INK, NEXT), so the bottom row needs no hanging plate. **72 and 64 px keys hang a label plate** under them (24 px high), **9 characters at most**, 15 px 700 uppercase plus 0.06 em tracking, about 11 px a character, so the widest plate (GROWN-UPS) is 116 px. `labels.mjs` lists every label and `check-lines.mjs` enforces the limits; the widths are **measured** with the real fonts (`measured.json`): the widest inner label (LAUNCH) is 62.5 px in a 70 px band, the widest hanging label (GROWN-UPS) is 95.8 px so its plate is 116 px, and the widest wide-key label (SKY WORKSHOP, START NEW LOG) is 164 px. **Neighbouring hanging-label keys are at least 128 px apart centre to centre**, so two plates never touch. A key with its hanging label is 72 + 10 + 24 = 106 px high, so the top bar is **112 px** (3 px above, 3 below) and the board starts below it (6.6).

**Wide keys** (Begin, Continue, New game, Free play, Look around, Next voyage, Sky workshop, Next job, Ship, Check it, Leave it, Start new log, Keep old log): 84 px high (72 for the second row of the title stack), **width = the label's measured width + 100 px, at least 200** (SKY WORKSHOP and START NEW LOG come to 264; Begin and Continue are 300), an enamel pill with a lens at the left (icon 44) and the word at 22 px Space Grotesk 700 in Ink to the right of it on Cream; primary ones have an orange lens and an Ink label on a deeper cream. Two lines only for the continue caption ("Moonlight, job 2") at 15 px in a hanging label plate.


**Frames: the bezel.** Every screen is a picture seen through a cream enamel **canopy bezel**: 15 px thick at the viewport edge, with an inner cyan lip and four star-bolts. The art fills everything inside it; the keys and the plate are seated on the bezel and over the art.

```css
.bezel { position: absolute; inset: 0; pointer-events: none; border-radius: 30px; box-shadow:
  inset 0 0 0 3px #0A1030, inset 0 0 0 11px #F4E9CE, inset 0 0 0 13px #0A1030,
  inset 0 0 0 15px #2FD3E6, inset 0 0 44px 26px rgba(5,8,28,.55); }
```
The four **star-bolts** are a 4-point star (22 px, Orange with an Ink keyline) in each corner on the bezel. Behind the keys the bezel widens into two **enamel strips** drawn in the same R1 enamel: a swept cream strip across the top (112 px high, 40 percent cream over a navy gradient so the art shows through) and the cream instruction plate along the bottom. Together they make the screen read as one cockpit panel with a picture in it.

### 6.6 Layout system (both orientations)

`consoleLayout(w, h, { lines, needH, inset })` is a pure function (`docs/design/layout.mjs`, ported to `layout.js` and tested). Constants: `EDGE 10`, `TOP 112`, `GAP 6`, `KEY 84`, `KEY_GAP 8`, `CREW_W 176`; plate height `P = max(72, lines x 32 + 30)` where `lines` comes from the **measured** pixel width of the puzzle's longest plate string (`measured.json`, 26 px Space Grotesk 500: average 12.44 px a character, widest string 857 px) against the plate width less 40 px of padding, with 3 percent spare; safe-area insets are added to every edge. `needH` is the least board height the current puzzle can use.

**Landscape** (width greater than height): the bottom row holds the Pip key (left), the plate, then Undo, Again and the primary key (right); the crew column runs at the left of the board; Audrey is `max(192, a quarter of the height)` tall at the bottom of the column and the crew bust (112 px) is at its top. **Portrait**: the plate is full width along the bottom; above it a **crew strip** holds Audrey (left), the crew bust, and the four keys (Pip, Undo, Again, primary) at the right; the board is everything between the top bar and the strip. In portrait **Audrey is as large as the puzzle leaves room for, up to a quarter of the height**: `audreyH = clamp(120, a quarter of the height, space left after the puzzle's needH)`, which is why her size is not fixed.

Reference rectangles (x, y, w, h), straight from the function:

| | landscape 1024 x 768, 2-line plate | landscape, 1-line plate (the probe) | portrait 768 x 1024, 2-line plate, wire (needH 376) | portrait, moon-window (needH 580) |
|---|---|---|---|---|
| board | 192, 118, 822 x 540 | 192, 118, 822 x 550 | 10, 118, 748 x 528 | 10, 118, 748 x 580 |
| plate | 100, 664, 640 x 94 | 100, 680, 640 x 72 | 10, 920, 748 x 94 | same |
| crew column or strip | 10, 118, 176 x 540 | same | strip 10, 652, 748 x 262 | strip 10, 704, 748 x 210 |
| Audrey | 192 px tall (25 percent) at 45, 466 | same | 256 px (25 percent) | 204 px (20 percent) |
| crew bust | 42, 118, 112 x 112 | same | 168, 782 | 139, 782 |
| keys (84 x 84) | Pip 10, 674; Undo 746, 674; Again 838, 674; primary 930, 674 | same | Pip 398, 830; Undo 490; Again 582; primary 674 | same |
| top bar | y 0 to 112 | same | same | same |

`docs/design/check-layout.mjs` fits every puzzle's minimum board (64 px cells, trays, axes) at eight sizes (1024 x 768, 768 x 1024, 1366 x 1024, 1024 x 1366, 1133 x 744, 744 x 1133, 1180 x 820, 820 x 1180) and checks that nothing overlaps or leaves the viewport and that Audrey is at least a quarter of the height in landscape and, in portrait, as large as the puzzle allows (never under 20 percent at 768 x 1024). **Result: everything fits at every size with 64 px cells, with one honest exception: `lost-probe` at 1133 x 744 has 62 px cells** (its 8 x 8 grid with an axis needs 540 px and the board has 526). It is accepted, the cells are drawn 62 px there and the layout test lists it by name. The longest plate string in the game (857 px, 67 characters, `falling-around.hello`) takes two lines at both gate sizes (600 and 708 px of usable plate width).

At 1366 x 1024 and 1180 x 820 the board grows and cells scale up to 128 px; at 390 x 844 the crew strip becomes Audrey's bust (96 px), the plate is three lines at 24 px, and grid puzzles shrink their cells to 44 px (below the 64 px target at that size only, without scrolling; the gate measures 1024 x 768 and 768 x 1024 and warns, not fails, on small targets).

**Audrey's size.** At or above a quarter of the screen height on the title (39 percent), in the opening panels (30 to 40 percent of the panel), in the rooms (30 percent), the rest scenes (32 percent) and the ending (34 percent); on puzzle screens 25 percent in landscape and, in portrait, the largest the board allows (20 to 25 percent at 768 x 1024). No control ever covers her face.

### 6.6b Every window shape (the compact tier and the scale)

The game is checked at ten window shapes (1024x768, 768x1024, 1180x820, 1440x900, 1920x1080, 2560x1080, 600x1400, 390x844, 844x390, 667x375). The geometry is in `layout.js` as pure functions with tests in `test/shapes.test.js`:

- **`isCompact(w, h)`: a landscape window up to 420 px high** (a phone on its side, 844x390 and 667x375). There the screens use rails instead of rows. Keys are 72 x 60 with the label inside the cap (no hanging plates), the bezel is 9 px thick (`.stage.compact`, set by `game.js` before every relayout), the words are 24 px.
- **`compactLayout`** (puzzles): Home, Sound and Log in a left rail, then the crew bust (it is only the hint bubble's place) and Audrey (a quarter of the height); the words in one strip along the top (62 px, up to three lines); Hint, Undo, Again and the primary key in a right rail under the words; the whole middle is the board (632 x 308 at 844x390). Every view takes `compact` in `resize(r)`: wire tray bins are 60-72 px in a column, drift and chart use 8 px margins, the sky diagrams keep one column of cards on the right, the evidence puzzles use one row of tools, one of samples and one of trays, and the orbit puzzles stand the angle keys at the left edge and the power keys at the right edge of the board.
- **`screenLayout`**: the same for the screens that have one primary key (Next, Sign).
- Other screens (title, board, rest, room, credits, round, fallout, opening, ending, hall, workshop, new-game question, grown-ups, log book, Discovery card) put Home, Sound and Log in the same left rail (`hud.js`) and their wide keys are 60 px high.
- **`uiScale(w, h)`**: 1 up to a short side of 768, then 0.05 steps up to 1.3 (2560x1080 and 1920x1080 are 1.3). It scales the plate type, the plate, the console keys and the HUD keys (`--u` on the stage, `.ukey`). At 1024x768 and 768x1024 it is exactly 1, so those shapes look as before.
- **Hit areas**: wire cells and switches, chart squares and drift walkers have a transparent hit area as big as the cell. The speaker mark is 60 px (56 px compact).
- **Where a target stays under the size** (the window is simply too small for the board), measured with a throwaway walk at all ten shapes: on a phone on its side the 6 x 6 safe-lane grid has 41 px cells (38 at 667x375) and the 8 x 8 lost-probe grid 30 px (28); the tap squares of the giants mend are 41-43 px, the samples stored in an evidence tray are 32 px wide and the chips under them are words, not targets. At 390 px wide the 7 x 5 drift boards have 46 px cells (the walkers are drawn as big as the cell), the 6 x 4 bright-lamps wire board 55 px, which-square 54 px, safe-lane 45 px, lost-probe 36 px. `test/shapes.test.js` names the two grids that cannot reach the target at all and checks every other board.

### 6.7 One WebGL canvas, and the fallback

`planet-stage.js` owns **one** `WebGLRenderer` on one canvas (`powerPreference: 'low-power'`, `antialias: true`, `alpha: true`, pixel ratio capped at 2). It draws any number of planet meshes into scissor viewports of that canvas and is re-parented to whichever screen needs it, so only one GL context ever exists. Screens that need only a small planet (hall windows, discovery cards, room objects) use **`planetSprite(kind, px, sunAngle)`**: the stage renders the planet once into an offscreen target and caches the pixels as a canvas; later uses are plain 2D images. The title uses the live canvas for Saturn (slow turn, ring glint).

If WebGL is missing or fails (`getContext` null, `webglcontextlost`), **`planetSprite2D`** draws the same planets in 2D canvas: the same `paintPlanet` bitmaps (already 2D canvases) clipped to a disc and shaded with two radial gradients (lit side toward the Sun, `rgba(0,0,0,0.65)` terminator, `rgba(255,255,255,0.35)` rim highlight), rings as stroked ellipses. Everything still plays; the Earth and Moon puzzles redraw the 2D sprite each frame at 30 fps. Dev flag `?gl=off` forces the fallback so it is tested.

### 6.8 Every scene, composed for both orientations

Dimensions are px at the reference size; scale with the real board. `board` is the rectangle from 6.6. Audrey is `A`, a crewmate `C`, Pip `P`. Lights use R7.

**S1 Title.**
- *Landscape 1024 x 768.* Sky Void to Midnight. A violet and magenta nebula glow top-left (radius 420 at (150, 160)). **Saturn** centred at (700, 340), disc 520 px, rings spanning 980 px and cropped by the right edge, the planet's shadow band across the rings. **Horizon** crosses in front, 600 px long, from x 400 to 1000 at y about 470, nose right, tilted -8 degrees, windows sunflower, a cyan engine glow at the tail, Cream hull with an orange belly stripe. **Lettering** on a gantry boom, top-left: "STARSHIP" (Orbitron 700, 44 px, tracking 0.35 em, cyan backlit) above "MERIT" (Orbitron 900, 124 px, Cream letters with an orange extrusion 8 px down-right and a specular strip, a sunflower starburst behind), filling x 60 to 580, y 50 to 270. **Audrey** foreground bottom-left, **300 px tall (39 percent)**, at x 60 to 230, y 440 to 740, standing at the window rail looking toward Saturn, **Pip on her right shoulder**; nothing covers her face. Keys: Home at (14, 10); top right, right to left: Grown-ups (64), Sound (64); bottom right: the key stack below (anchored to x 1000 and y 754).
- *Portrait 768 x 1024.* Lettering at the top (x 50 to 720, y 36 to 250); Saturn centred (470, 470), disc 470; Horizon crossing at y 700; Audrey 370 px tall bottom-left (x 20 to 220, y 560 to 930) with Pip; the keys stacked at the bottom right (x 330 to 750).
- *Key stack (both orientations).* Row 1: the primary key, **Begin** or **Continue** (300 x 84; Continue has its caption label "Moonlight, job 2" hanging under it, 34 px). Row 2, 14 px below: two wide keys side by side, 220 x 72 each, 14 px apart: **NEW GAME** (only with a save) and **FREE PLAY**, each 220 x 72 (the labels are 106 and 110 px wide); without a save, **FREE PLAY** is alone (220 x 72). The stack is anchored bottom-right, so Row 1 is at y 550 to 634 and Row 2 at y 682 to 754 with a save (L), clear of Horizon's hull (bottom edge about y 510).
- *DOM order (fixed, for the gate's late-CSS check)*: Home, Sound, Grown-ups, Begin or Continue, New game (with a save only), Free play. No other `button`, nothing random or timed; Saturn is one `canvas`, Horizon and Audrey two `svg`.
- *Lights*: Saturn's ring-shine from above (white-gold, 0.35), a cyan engine glow, a warm window light on Audrey's cheek from the left.

**S2 New-game confirm** (over the dimmed title). A Cream enamel card (L 560 x 360, P 600 x 420), centred: left a picture of **a log book closing and a blank one opening** (SVG, 180 px); right the line `title.new-ask` and two equal wide keys, stacked, **START NEW LOG** and **KEEP OLD LOG** (270 x 84 each); Pip tilts its lens in thought.

**S3 Grown-ups note.** A full Cream sheet inside the bezel: the five fields of `GROWNUPS` at 24 px in two columns (L) or one (P), a **Back** key (72); the credits include the voice credit (`VOICE_CREDIT` from `src/sound.js`). Not spoken.

**S4 Opening panel** (3 or 4 per chapter). The chapter's full-bleed picture; the caption plate along the bottom (L x 10 to 1014, y 664 to 758; P y 920 to 1014) with the speaker mark and a **NEXT** key (84) at its right end; panel lamps above it. Speakers stand in the foreground at 30 to 40 percent of the picture height, **A at the left, the crewmate at the right**, three-quarter views.
- Deck Four: (1) Earth's limb at sunrise filling the lower half, Horizon's hull crossing the top, the Sun a starburst at the left edge; (2) the deck: Mommy tall at the right, Audrey centre-left, Daddy behind, Pip on her shoulder, a long window with Earth; (3) the open log book on a desk, Audrey's hand and Mommy's; (4) Pip hovering with its lens lit; (5) Daddy at a panel of loose tiles.
- Moonlight: (1) the Moon's grey limb across the bottom, Horizon small above; (2) Earth hanging blue over the horizon; (3) Mia in the dome beside the telescope; (4) Mia and Audrey looking up through the open dome.
- Red Dust: (1) Mars, a huge rust disc, behind Horizon; (2) Olympus Mons with a small Everest silhouette at its base and a "x 2.5" plate; (3) Phobos, a grey-brown potato with a huge crater, Horizon beside it; (4) Luke at the airlock hatch with a floating spanner.
- Giants: (1) the belt: rocks of many sizes lit amber, the ship small between them with wide gaps; (2) the camera pulled back to show how empty it is; (3) Jupiter banded with the Great Red Spot, amber light on Horizon; (4) Mommy at the chart table with the grid chart.
- Rings: (1) Saturn's rings tilted, a tiny blue Earth dot beside them for width; (2) the rings from the side, a hair-thin line with a "10 m" ruler mark; (3) Mia and Audrey at the lab bench with sample jars.

**S5 Hall.** See 5.1. *L*: the ship lies horizontally centred at (512, 400), 940 px long, five compartments in a row from the stern (Engineering) to the bow (Bridge and lab), each about 160 wide and 190 tall, lit or dust-sheeted; fins at the stern; the Sun at the upper left, a small Earth lower left, Moon, Mars, Jupiter and Saturn drifting as sprites in the sky; Pip hovers above the next room. The chapter board rises as a Cream tab above a tapped room. *P*: the ship stands nose-up at (384, 540), 800 px tall, rooms stacked 300 wide, 140 tall; planets drift along the right edge.

**S6 Rooms** (five scenes, each drawn lit and in night light). Common composition: floor and `A` at the left (30 percent), `C` at the right at their station, mid-ground furniture with her objects, the window with the chapter's sky behind. `A` at x 60 to 230.
- *Engineering deck*: a long window with Earth's limb at sunrise (orange rim light from the lower left); cream and orange pipes along the ceiling; a console with three dim lamp panels that light as she wires them; the cabin lamp, the coolant wheel (an orange hand wheel on a cream pipe) and the spare cell (a cyan cylinder in a rack) are the round's three tabs. Daddy at the console.
- *Observatory*: a cream dome with an open slit showing the Moon's horizon and Earth; a white and orange telescope centred; a bench with the globe, the ruler and the lanterns; the lens cap, the star clock (a dial with 24 ticks) and the dome seal (a rubber ring round the slit) are the tabs. Mia at the telescope.
- *Airlock bay*: a round hatch door with a cyan lens in the back wall, suits on racks, a window onto Phobos and giant Mars, route cards on a cream pegboard; the tether clip (a clip on a ring), helmet seal (a cream ring) and air gauge (a half dial) are the tabs. Luke by the hatch.
- *Chart room*: a round table with the grid chart under glass, a window onto the belt and Jupiter, the Cassiopeia W pinned up; the chart lamp (a gooseneck), the beacon list (a clipboard with D5 missing) and the compass ring (a cream ring with a needle) are the tabs. Mommy at the table.
- *Bridge and lab*: the bow window onto Saturn's rings (the biggest picture in the game), the captain's chair, sample jars on a shelf at the left, trays and the report on the desk; the window latch, the log lock and the bow lamp are the tabs. All five at the ending.
- *P*: the same elements restacked: window on top, furniture in the middle, floor with `A` and `C` at the bottom.

**S7 Wire board.** Scene: the engineering deck behind, dimmed 35 percent. Board: a navy enamel panel with a faint grid; fixed parts drawn big: the battery (a Cream cylinder with a cyan plus cap and an orange minus cap, "+" and "-" 22 px), lamps (glass bulbs in a socket), the switch (a toggle on a Cream plate). The tray: *L* a vertical strip of three bins on the board's right, 130 px wide (the board is then 680 wide); *P* a horizontal strip under the board, 120 px high. Current as R5. Daddy's porthole bust at the top of the crew column.

**S8 Spin the Earth.** Scene: Moonlight's dark sky. Diagram centred on the board: **Earth** a disc 330 px (L) or 380 px (P) seen from above the North Pole, three.js; the **Sun** a sunburst decal at the right edge with 6 parallel pale ray lines across the board; day and night from the shader; the pin at 40 degrees north (a small orange flag). The **pin's sky window**: 200 x 150, rounded top, with a clock above it (Orbitron 700 28 px, "12:00"), at the bottom-left of the board (L) or under the Earth (P). Two turn keys (72) either side of Earth.

**S9 Pea and seed.** Scene: the observatory dimmed. *Stage 1*: a horizontal **ruler lane** across the board (a Cream ruler, cm ticks, a 10 px band) with **Earth the pea** (a glossy blue-green 28 px pea) at its left end, **the Moon seed** (an 8 px grey seed) at its right end, a **counter plate** "30 Earths" (Orbitron) above it, the tray (ones, ten-bars) below. *Stage 2*: a **place-value mat** (three columns, Hundreds, Tens, Ones, each 170 x 280 in L) with a big numeral window ("109", Orbitron 900, 96 px) above it, the tray to the right (L) or below (P). Beads are warm gold (`#E8B33A`, a white specular dot).

**S10 Moon faces.** Diagram as S8 with the Moon ring at radius 150 and the Moon a 70 px three.js sphere on it; a round **porthole** (220 px, bezel ring) showing the Moon as seen from Earth, and the target card beside it (the phase picture, its name in Orbitron 700 28 px, and its one-line meaning at 24 px). *L*: the diagram on the left half of the board, porthole and card on the right; *P*: the diagram on top, the porthole and card below.

**S11 Moon window.** Diagram at about 60 percent (left in L, top in P); the **pin's window** right or below, a tall rounded window 300 x 340 (L) with a dark hill horizon and the sky: day `#4FA3E0` to `#BFE6FF` at the horizon, sunset bands (`#FF6A1F`, `#FFC93C`, `#C2417D` low), night stars; the Sun starburst, the Moon with its phase; beside it the **target card** with the same window drawn small (200 x 230).

**S12 Drift walk.** Scene: the Phobos surface, huge Mars in the upper background, butterscotch light. Board: a dark gravel field with an enamel rim all round; cells 90 to 112 px drawn as very faint squares; rocks faceted boulders (4 to 6 flat-shaded polygons, `#6E5A52` with a lit edge); rails short Cream bars with two bolts; hatches round cyan doors with orange chevrons, labelled **a** or **b** where there are two; Audrey and Luke seen from above at 78 px in suits (the clear dome and her ponytail visible); a dotted trail follows each push. Luke's porthole bust at the top of the crew column. *P*: the same board in the 748 px wide board (cells 100 px, 7 across), Mars above it at the top of the scene, Audrey and the bust in the strip below.

**S13 Chart** (plot, route, probe). Scene: the chart room dimmed. Board: a dark glass grid table with fine cyan lines, letters and numerals on Cream plates along the bottom and left (28 px). *Plot*: beacons as sunflower stars joined by a Cream line; *Route*: the ship (Cream, orange stripe, 56 px), rocks (faceted, 60 px), buoys (orange spheres), the port (a ring station), the route chips along the board's lower edge; *Probe*: given pings in cyan, hers in amber, diamonds of tinted squares with a big numeral on the ping square, a dark circle where the probe will appear. *P*: the grid fills the board's width (cells 70 to 93 px), axis plates on the bottom and left; in the probe, a one-line plate.

**S14 Evidence bench.** Scene: the lab at Saturn, window at the left. *L*: three tools across the top (the **tank** 220 x 160, a glass box of blue water; the **heat lamp** on an arm over a pad; the **magnet** a red and Cream horseshoe on a stand), the sample tray at the left, three bins along the bottom with rule cards (three mini rows each: a test icon and a tick or dash); *P*: tools in a row at the top, the tray under them, bins at the bottom. Samples are 78 px enamel lumps (chunk, flake, pebble) in white, grey or brown with chip rings.

**S15 Orbit.** Scene: Saturn's rings, deep indigo. The puzzle's drawn `view` (a 1000 or 1400 unit square, in 4.3) fills the board's shorter side, centred, the art continuing round it: Saturn (a sprite) with its rings at a low angle, Titan in the slingshot; a Cream launch rail at the pad with the probe (a Cream capsule, orange band); beacons as cyan rings that fill with light when passed; the pull-back band cyan to orange; the angle ring (ticks every 15 degrees) round the probe only while she holds it; earlier trails faded.

**S16 Discovery card** (after every puzzle). A Cream card slides up over the dimmed puzzle, L 600 x 330, P 640 x 380: a picture of the thing (a planet sprite, a Moon face, a lamp), 150 px, on the left; the fact at 26 px on the right; the crewmate's bust at its top corner reacting glad; two equal wide keys (220 x 84) **NEXT JOB** and **SHIP** at the bottom.

**S17 Night round.** The room in night light: Midnight gradient, the room's lamps at 30 percent, three tab lamps glowing amber (each a 72 px lens on the wall with its name on a plate), the crewmate leaving (a figure walking toward a door at the edge), `A` foreground at 30 percent, Pip sleepy on her shoulder. At the bottom: the **round plate** with three lamp dots (go green when checked) and the 84 px **SIGN** key. *P*: the room fills the top 60 percent with the three tab lamps spread across it, `A` and Pip in the strip, the round plate above the SIGN key at the strip's right.

**S18 Sign card.** Over the dimmed room: a Cream card (L 700 x 380) titled "What goes in the log?", two **equal picture cards** (each 300 x 220: a log page with three lamp dots lit as claimed on it and the sentence); one tap hears it, a second chooses it. Pip beside, its lens turning from one card to the other. *P*: the card is 700 x 560 with the two picture cards stacked (each 640 x 200), Pip at the top-right corner of the card.

**S19 Mend scenes** (turn, wipe, clip, plot, switch). The room at night with the faulty thing enlarged in the board's centre (a 300 px hand wheel, a dewy lens, a floating tether and ring, a mini grid with the beacon square, a lamp with its switch), the crewmate's hand beside hers when they help, the instruction in the plate. *P*: the enlarged thing in the board's middle (300 px), the crewmate's hand from the right, `A` in the strip. Gestures: **turn**: drag round the wheel, one full turn snugs it; **wipe**: rub back and forth, the dew clears as the path is rubbed, done at 60 percent coverage; **clip**: drag the clip to the ring (snap radius 50); **plot**: tap the called square; **switch**: tap the toggle or drag it.

**S20 Log book.** A two-page open book on a dark desk filling the bezel: **enamel covers** in orange, a Cream page block, a spiral of 12 Cream rings; pages Cream with faint cyan ruling, text Space Grotesk 24 px Ink, headings Orbitron 700 26 px. *L*: two 440 x 520 pages, the two tab keys (LOG, FACTS) above the left page, page-turn keys (72) at the lower corners; *P*: one tall page at a time (700 x 800) with the turn keys at the bottom. Entry rows are 120 px high with the small drawing (96 px) at the left, the text, and stamp outlines (84 px) at the right.

**S21 Credit page.** The book open at the chapter's credit page: each helped puzzle is a row with its drawing, line and the crewmate's blank stamp outline (84 px, dashed), with the **INK** key (84) fixed at the lower right on a stamp-pad drawing; she drags or taps. An inked stamp shows the crewmate's name in orange ink in a circle with a small star. *P*: one tall page, rows 110 px high, the INK key at the strip's right.

**S22 Rest scene.** The chapter's lit room, full-bleed, the objects she made visible and lit, `A` 32 percent at the left looking at them, Pip beside, `C` at the right. The narrator line in the plate (no keys in the plate). **Three equal wide keys** along the bottom (L each 270 x 84 with 14 px between, centred; P stacked in a column, centred), each with a lens icon: **LOOK AROUND** (an eye), **NEXT VOYAGE** (a small ship, the next chapter's name on a label plate under it), **SKY WORKSHOP** (a star and a planet).

**S23 Ending.** The bridge window at full width, Saturn small behind and the Earth crescent ahead growing, all five crew at the window lit from the front (`A` centre, 34 percent), Pip on the console. The Ring Report opens as an overlay card (L 760 x 480, P 700 x 600, always at most the board's width): the discoveries in a row above (P: two rows), five stamp circles (84) along the bottom (P: 3 + 2). *P*: the window fills the top half, the crew in the strip, the card over the lower half.

**S24 Sky workshop.** Deep space with a faint nebula; the star at the board's centre; five dashed orbit circles round it; worlds as sprites; the star picker (four 72 px keys) in a row at the top-left under the top bar; the tray of seven worlds (64 px sprites in enamel pockets) along the board's bottom (L) or right edge (P); Pip key and STEADY key; NAME key at the top right. The **shelf** is its own scene: a mid-century wall shelf (a Cream board with orange brackets, two rows of four slots) holding the saved systems as small discs (96 px) with their worlds circling; a NEW key and a BACK key.

### 6.9 Characters

**Method.** SVG built in code by `figure({ who, pose, mood, suit })`: one function, one set of shape recipes, no images. Everyone shares the enamel look (keyline 3 px Ink, base fill, one shade layer `multiply 18 percent` on the lower right, one specular strip). Child proportions: head 24 percent of height, a short neck, round cheeks. Faces are **natural children's faces**: round Ink eyes (ellipses 11 x 14 px at 200 x 360) with a white highlight dot, short curved brows, a small nose curve, a smile stroke, two soft cheek circles; **no eyelashes, no lipstick, no make-up look**. Everyone wears **fully covering practical clothes** (long sleeves, long trousers, boots); no pose shows skin beyond face and hands.

**Audrey** (`viewBox 0 0 200 360`; the same girl everywhere): golden blonde `#E2BD5F` (`CAST.audrey.hair`), a **ponytail** swept to her right side with an orange tie, a side-swept fringe, clearly five or six.

| part | recipe (200 x 360 box) |
|---|---|
| boots | rounded rects (62, 322, 34 x 28) and (104, 322, 34 x 28), `#E9E2CF`, orange sole stripe at y 344 to 350 |
| trousers | rects (66, 258, 28 x 70) and (106, 258, 28 x 70), Cream, right sides shaded |
| torso | a rounded trapezoid from (58, 168) to (142, 284), Cream; an orange collar ellipse at (100, 150) 26 x 9; a navy belt (58, 226, 84 x 12) with an orange buckle; a cyan chest panel (80, 174, 40 x 30, r 8) with three tiny lamps (orange, cream, go green) |
| arms | full-length sleeves as thick round strokes (26 px Cream over a 32 px Ink under-stroke) from (60, 160) and (140, 160); orange cuffs; **mitten hands** r 12 in Skin with a small thumb circle |
| neck, ears | neck rect (90, 128, 20 x 22) Skin; ears circles r 8 at (56, 96) and (144, 96) |
| head | circle (100, 92) r 44, Skin |
| face | eyes at (84, 98) and (116, 98), highlights r 2 at (86, 95) and (118, 95); brows 3 px `#A5773F`; a nose arc at (100, 108); mouth `M88 118 Q100 128 112 118` 3 px `#8B3A3A`; cheeks r 8 at (72, 112) and (128, 112), `#FF8A7A` at 28 percent |
| hair | cap `M56 92 Q56 46 100 44 Q144 46 144 92 Q132 66 100 66 Q68 66 56 92 Z`; a fringe sweeping from (70, 62) to (126, 70); **ponytail** `M136 64 Q176 58 180 100 Q182 140 160 156 Q170 120 152 96 Q146 80 136 76 Z`, an orange tie ellipse (140, 70) 8 x 10, a `#F3D98A` highlight stroke |
| spacesuit variant | adds a backpack (70, 150, 60 x 90, r 14, orange panels) behind the body, a ring at each wrist, and a **clear bubble helmet**: circle (100, 92) r 60, a 4 px Cream rim at the neck ring, glass `rgba(180,230,255,0.18)`, one curved white highlight. **The dome is clear: her face and the whole ponytail show through it.** In the suit the ponytail is a shorter swung tail, `M130 66 Q152 70 150 100 Q148 126 134 134 Q140 108 128 90 Z`, every point of which lies within 56 px of the dome's centre (the standing ponytail reaches 88 px, so the suit has its own path). No visor, no tint above 18 percent, no mirror. |

**States** (all share the base; only these change):

| state | what changes |
|---|---|
| idle | arms down, calm smile; 2 px breathing bob every 5 s; blink every 4 s |
| glad | both arms up in a V, a wide smile `Q100 134`, brows raised, a tiny sparkle by each hand |
| thinking | right hand to the chin, head tilted -6 degrees, pupils shifted (-2, -2), small closed smile |
| point | right arm out and up 40 degrees, a finger drawn |
| carry | both arms forward holding an item |
| wave | right arm raised, the hand swings 20 degrees twice |

**The crew** use the same body with changes, hair colours from `cast.js`: **Mia** and **Luke** are children a little taller (scale 1.1), Mia with long black hair and a cyan scarf-collar, Luke with dark swept hair and orange sleeves; **Mommy** and **Daddy** are adults (box 200 x 440, head 15 percent of the height, longer legs, broader shoulders), Mommy with long light-brown hair falling behind the shoulders and a navy jacket over the Cream coverall, Daddy with short blond hair and an orange vest. All have the same three states. A porthole bust (112 px, a bezel ring, a small enamel nameplate under it) shows head and shoulders only.

**Pip** (`viewBox 0 0 120 120`): a body circle r 44 at (60, 64), Cream with an orange belt band; a **single cyan lens eye** r 17 at (60, 58) with an Ink iris r 8 and a highlight; an antenna with an orange bulb at (60, 16); two small stub arms; a cyan glow ellipse under it (60, 112, 20 x 6) as a hover jet. States: idle (a 6 px bob, 3 s), glad (a hop, the lens a smiling arc), thinking (the lens looks up-left, the bulb blinks at 1 Hz), point (a stub arm extends and a pale cone of light goes to the target), sleepy (the lens half-lidded, bulb dim; used in rounds), wiggle (rotate +-8 degrees x 3). Pip's lights speak: steady cyan "yes", a sunflower pulse "look here".

### 6.10 Motion, transitions, reduced motion

Everything is slow and physical; nothing flashes faster than 1 Hz.

| thing | motion |
|---|---|
| star layers | drift left 3, 7, 14 px per second |
| nebulae | opacity breathing 0.8 to 1, 20 s |
| planets | turn 0.6 degrees per second (Jupiter 1.2); Saturn's ring glint sweeps once per 12 s |
| Pip | idle bob; hovers over the next room in the Hall; wiggle on idle (3.4) |
| Audrey and crew | breathing 5 s, blink 4 s; a reaction plays once per event (glad 1.2 s, thinking 2 s) |
| keys | press sinks 5 px in 90 ms, glow brightens 20 percent |
| electrons | 80 px per second along conduits; stop at a break |
| drift glide | 3.2 cells per second, ease-out in the last 0.12 s |
| route flight | 0.35 s per cell with a short thruster flare |
| orbit flight | the sim drawn 4 times faster than real, the trail drawn as it goes |
| tether return | 0.8 s ease-in-out to the pad |
| lamps | warm up in 400 ms |
| card in | slides up 40 px and fades over 280 ms |
| page turn | a 400 ms flip with a slight shadow |
| the next room in the Hall | breathes 4 s |

**Transitions.** Between scenes an **iris**: a Cream ring (a porthole) closes to the centre in 380 ms and opens on the next scene in 380 ms. The Log book **slides up** from the bottom in 300 ms. Into a puzzle from the chapter board: a quick zoom (scale 1.04 to 1) with a fade, 300 ms. No loading spinner: each scene is drawn in the frame the iris closes.

**Reduced motion** (`matchMedia`, read at start and on change): star drift, nebula breathing, planet turn and idle bobs off; glides and flights become **instant** (the final state is drawn at once with a 150 ms fade); transitions become 150 ms cross-fades; page turns cut; electrons become static dashes; Pip's wiggle becomes a one-time ring pulse. **No game logic waits on an animation**: state flips first, drawing follows.

**Hidden page.** `visibilitychange` pauses the render loop, the star drift, the planet turn and the audio bed, and resumes cleanly.

### 6.11 Icon, favicon, manifest, hub tile

- **Icon source** (`scripts/make-icons.mjs`, rewritten; it draws birch, oak and walnut now): a rounded square (22 percent radius) Midnight field with a Void vignette; Saturn as a **Cream disc** (radius 28 percent of the width) with two thin `#CBB07A` bands; a **tilted ring ellipse** (22 degrees) in Orange with an Ink under-stroke 4 percent wide, passing behind the disc on top and in front below; a **cyan four-point star** at the upper left (14 percent) and a small **sunflower dot** at the lower right; a thin cyan lip. Drawn with the file's own raster helpers (signed-distance fills, anti-aliased) into `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (the same art inside the safe zone, Midnight to the edge) and `apple-touch-icon.png` (180). Remove its `PAPER`, `BIRCH`, `OAK`, `WALNUT`, `SAGE`, `OCHRE` palette.
- **`public/favicon.svg`**: the same icon as a 32 x 32 SVG (disc, ring, star; flat fills only).
- **`manifest.webmanifest`**: `name` "Starship Merit", `short_name` "Merit", `description` "A space adventure for a young cadet: circuits, the Moon, the planets and an honest log.", `background_color` `#05081C`, `theme_color` `#0B1233`.
- **`index.html`**: `<meta name="theme-color" content="#0B1233">`, the same `description`, `html, body { background: #05081C }`, the preload links for the two title fonts.
- **`src/games/starship-merit/meta.js`** hub tile (160 x 150 SVG): Midnight rounded rect, Saturn disc (r 34 at (80, 78)) in Cream with two band lines, the orange ring ellipse, a cyan star at (30, 36), a tiny Horizon silhouette at the lower right; `tone` changed to a dark tone the studio hub knows (`'night'` if it exists, otherwise leave `'sky'`).
- **README.md**: new description, controls, the three virtue moments in two sentences, `npm run dev | test | build`, and the gate command.

## 7. Sound spec

**Character.** The sound of a 1950s space picture played on a quiet radio: a **theremin-like lead** (a sine with a slow 5.5 Hz vibrato and portamento), **vibraphone and celesta bells** (a sine plus an inharmonic partial at 4 times the pitch, fast decay), **relay and typewriter clicks** (short noise ticks) for keys, and a low **hum** for anything powered. Everything goes through `withMix(audio, (ctx, out, time) => ...)` from `src/sound.js` (never a new `AudioContext`), is synthesized (no files), and is **quiet**: no sound above gain 0.05, the ambient bed at 0.012. Rate limits keep a flurry of taps from piling notes up (the same gates `sounds.js` uses today: one bell chord at a time, scrapes and glides gated at 70 to 250 ms).

**Settings.** The **Sound** key (HUD, 3.2) switches effects and the bed together. **Voice** is separate: the **Hear** key repeats the line; a long press (600 ms) on it switches the voice on and off, with a bar through its speaker when off, and the Grown-ups note has a plain **Voice** switch (72 px). With both off the game is fully playable and every line is still on the plate. Both settings are saved (`settings.sound`, `settings.voice`).

**Chapter roots.** Each chapter has a root and a Lydian scale (major with a raised fourth, bright and open, the space-age sound): Deck Four F3 (174.6 Hz), Moonlight D3 (146.8), Red Dust E3 (164.8), Giants G3 (196), Rings A3 (220). The *solved arpeggio* is root, major third, fifth, major seventh, octave, as bells, 90 ms apart, gain 0.04.

| sound | recipe |
|---|---|
| key press | a relay tick: 5 ms noise through a highpass at 2.2 kHz at gain 0.03, then a 40 ms sine at 1.1 kHz, gain 0.02 |
| lift (grab a piece) | a 60 ms triangle sliding 520 to 640 Hz, gain 0.02 |
| place or snap | a 70 ms sine at 330 Hz with a 2.2 kHz ping on top, gain 0.03 |
| take back, eject | a soft 90 ms double note, 392 then 349 Hz sines, gain 0.02 ("oh") |
| conduit hum (while powered) | a 110 Hz sine plus a 220 Hz triangle at gain 0.006, looped with a slow 0.2 Hz amplitude wobble; stops when unpowered |
| short circuit | the hum detunes to a 6 Hz beating pair, plus a faint bandpassed fizz at 3 kHz, gain 0.01; never harsh |
| lamp on | two sines rising 440 then 660 Hz over 220 ms and a 2.09 kHz glass ping at gain 0.02; a bright lamp adds the fifth |
| switch | a relay click then a short low "tk" at 180 Hz |
| earth turn | a soft ratchet tick every 15 degrees (a 25 ms triangle at 520 Hz, gain 0.012) |
| moon move | a thin theremin note whose pitch follows the Moon's angle, 330 to 660 Hz, gain 0.012, fading 200 ms after she lets go |
| bead lay | a wooden-bell tick 880 Hz (a gold bead), a deeper 440 Hz for a ten-bar, a slab thump 196 Hz for a hundred |
| push (drift) | a band-passed noise whoosh sweeping 900 to 400 Hz over the glide, gain 0.015 |
| grab or bump | a short "tonk": 196 Hz sine with a 2.6 kHz ping, 80 ms |
| ping (radar) | a 880 Hz sine, 120 ms, with three echoes at 0.18 s steps falling to 25 percent, gain 0.03 |
| route flight | the whoosh plus a theremin sweep up a fourth |
| splash, warm, magnet | lowpassed noise burst 300 ms; a rising sizzle (bandpass noise at 5 kHz) 500 ms; a double clink at 1.8 and 2.4 kHz |
| tray accepts | a clunk (110 Hz sine, 60 ms) then the chapter's root as a bell; **no sound** for a refusal beyond the "oh" double note |
| launch | a theremin glide root to its octave over 500 ms, gain 0.025 |
| flight | a very quiet whistle (sine 600 Hz, gain 0.004) whose pitch follows speed |
| gate passed | a bell at scale degree `n` of the chapter's Lydian scale, in order |
| landing, tether | a 90 Hz thud 120 ms; the tether a ticking reel, 8 ticks over 0.8 s |
| solved | the chapter arpeggio, then a 400 ms swell of the root and fifth |
| discovery card | a celesta three-note figure (root, third, octave), gain 0.03 |
| log writes | a pen scratch (bandpassed noise 0.25 s) and a page turn (a 300 ms noise sweep) |
| stamp | a thump at 120 Hz with a typewriter tick |
| round: night | the bed drops a fourth and slows; check tabs a tick and a green bell; sign a stamp thump |
| fallout | one low gentle "hm" (two sines a minor third apart, 400 ms); **not** a buzzer |
| correction | the pen scratch, then a warm major chord (the chapter's root, third, fifth) at 0.03 |
| rest | a slow chord, root fifth and octave, 2 s |
| pause (after three chapters) | four slow bells (a lullaby on scale degrees 5 3 2 1) |
| title | a theremin phrase (root, fifth, octave) with a shimmer of 12 high bells, once, 4 s |
| ending | a theremin melody over the chord, about 12 s, then silence |
| workshop | placing a world plays one bell from the lane's pentatonic note; a world fading plays it softly down an octave |

**Ambient bed** (the only looping sound; off with the Sound key; paused when the page is hidden): two detuned sawtooth oscillators a fifth apart through a lowpass at 320 Hz (gain 0.01) whose cutoff moves between 240 and 380 Hz over 40 s; every 7 to 15 s (seeded, not random per device) a soft celesta note from the chapter's scale at gain 0.01. The Hall and the title use the Deck Four root.

**Rules.** No sound over 0.05 gain; no frequencies above 6 kHz at more than gain 0.015; every sound is a one-shot except the hum and the bed; **no sound is ever a buzzer, a falling "wrong" sweep or a sour chord except the 6 Hz beating of a short circuit, which stays under gain 0.01**; `unlockFromGesture` on every first pointer down (as the current game does).

## 8. Save schema and migration

### 8.1 One key, one payload

The key stays **`sparkle-games:starship-merit`** (the only `'sparkle-...'` string literal anywhere in `src/games/starship-merit/**/*.js`; the gate probe finds keys by that pattern). One versioned payload (`v: 3`) holds story, mid-puzzle state, free play and settings, written with `localStorage.setItem` inside `try/catch`; if storage throws the game plays on from memory. Autosave happens after every meaningful action (a placed tile, a push, a solved puzzle, a round tab, a stamp, a world dropped), debounced 250 ms and flushed on `pagehide` and when the page becomes hidden. The write never blocks a frame (the payload is a few kilobytes).

```js
{
  v: 3,
  started: true,                  // the prologue has been seen
  chapter: 1,                     // furthest chapter entered, 1..5
  solved: {                       // by puzzle id (ids in puzzles.json)
    'lamp-on':   { made: { placed: [[0,0,'C',1], ...], sw: {} }, helped: [] },
    'two-lamps': { made: { placed: [...], sw: {}, dim: true }, helped: ['daddy'] },
    'spin-earth':{ made: { phi: 270 }, helped: [] },
    'push-off':  { made: { pushes: ['0R','0U'] }, helped: [] },
    'safe-lane': { made: { legs: ['A4','D4',...] }, helped: [] },
    'falling-around': { made: { angle: 90, notch: 6 }, helped: ['mommy'] }
  },
  stamps: { 'two-lamps': { daddy: true } },           // crew stamps inked by her, by puzzle
  rounds: {                                           // by chapter id
    'deck-four': { checked: ['lamp', 'wheel'],        // tab ids really checked (the fault tab only once mended)
                   signed: 'truth',                    // null | 'all' | 'truth' | 'claim'
                   claimed: false,                     // signed 'claim' with something unchecked (a false line)
                   fallout: 'fault-truth',             // null | 'fault' | 'fault-truth' | 'clear' | 'done': the scene still to play
                   corrected: false }                  // the false line was struck and rewritten
  },
  facts: ['lamp-on.0', 'two-lamps.series'],           // earned Discovery cards
  log: [ { k: 'puzzle', id: 'lamp-on' }, { k: 'round', id: 'deck-four' }, { k: 'fix', id: 'deck-four' } ],  // in order; text comes from story.mjs or from `made`
  current: { id: 'bright-lamps', round: 0, state: { /* family-specific, 8.2 */ } },   // or null
  ink: { mia: true },   // crewmates she inked on the Ring Report herself (any of the four; sanitised to crew ids)
  drafts: { 'two-lamps': { round: 0, state: { /* same shape as current.state; one per unsolved job, sanitised by cleanState, dropped once solved */ } } },
  pending: null,                  // or { kind: 'fallout', chapter: 'moonlight' }: the scene that must play first (the `fallout` kind is in rounds)
  free: { sketch: { star: 0, worlds: [ { kind: 'ocean', lane: 2, phase: 0.31, size: 1 } ] },
          shelf: [ { name: [2, 5], star: 1, worlds: [ ... ] } ] },
  settings: { sound: true, voice: true },
  seen: { intros: ['deck-four'], hall: true },
  legacy: null                    // or { jobs: 17, captain: true } after a migration
}
```

### 8.2 `current.state` per family (so a reload restores the puzzle and its pieces)

| family | state |
|---|---|
| wire | `{ placed: [[c,r,type,rot],...], sw: { x: true } }` |
| earth | `{ round, phi }` |
| beads | `{ stage, tokens: { U, T, H } }` (stage 1 is `moon`, stage 2 is `sun`) |
| phases | `{ round, mu }` |
| window | `{ round, phi, mu }` |
| drift | `{ pos: [[x,y],...], stack: ['0R',...] }` |
| chart plot | `{ placed: ['A3','B1'] }` |
| chart route | `{ at: 'A4', legs: [...], got: [0,1] }` |
| probe | `{ pings: [['A6', 5], ...], buoys: ['E6'] }` |
| evidence | `{ chips: { s1: { floats: true }, ... }, bins: { s1: 'ice' }, selected: null }` |
| orbit | `{ angle, notch, tries: 3 }` (trails are not kept) |
| round | `{ phase: 'tabs' | 'card' | 'again' | 'mend', checked: [...], signedPending: bool }` in `current` with `id: 'round:deck-four'` |

Each family's module has `restore(state)` that **validates and clamps** the state (known ids, in-range coordinates, counts not above the tray, rotations 0 to 3, angles 0 to 359, notch 0 to 10, at most 40 placed tiles, at most 60 pushes or legs) and returns a clean state or `null`. A `null` means "start that puzzle fresh"; never an error.

### 8.3 Sanitising: the function that never throws

`parseSave(raw)`:

1. Not a string, empty, or `JSON.parse` throws: **fresh save**.
2. Not a plain object (null, array, number): fresh.
3. `v === 3`: validate **every field by whitelist**: ids must exist in `puzzles.json` or `CHAPTERS` or `CREW`, numbers finite and clamped, strings length-limited, arrays cut (`log` 80 entries, `facts` 60, `shelf` 8, worlds 8, placed 40). Unknown keys are dropped. Anything wrong in one field resets that field only (a bad `current` loses only the mid-puzzle state).
4. `v` is 1 or 2, or missing but `done` is an **array of strings**: **migrate** (8.4).
5. Any other `v` (the gate's `99`, or a future version) or `done` not an array (the gate's `{"v":2,"chapter":"zz","done":7,"progress":null}`: it has `v: 2` but `done: 7`): **fresh save**. A fresh save is `{ v: 3, started: false, chapter: 1, solved: {}, ... }`; the title shows Begin.
6. The result is always `serialize`d from the clean object, never echoed from the raw one.

`hasProgress(save)` (drives Continue): `started` and (any `solved`, any `rounds`, or `current` or `pending` set, or `legacy` set). Continue's caption is `chapter title, job n` (n = the number of solved puzzles in that chapter plus one, clipped at the chapter's count), or the chapter's name with "the night round" when its puzzles are all solved and the round is unsigned.

### 8.4 Migration from v1 and v2 (the current key)

Old saves are `{ v: 1 | 2, done: [jobId], log, rank, stations, pins, bridge, pair, watch }`. What carries over is **what she did**, as jobs finished at each old station; ranks, pins, stations, the pair flag and the watch counter are dropped (the new game has none of them).

1. `migrateSave` in `legacy.js` renames `lia-loop` to `daddy-loop` and the old credit names (as today).
2. Keep only ids in the 60 old ids below, once each.
3. For each old station, count the finished jobs `n` and mark new puzzles `solved` (with `made: null`, `helped: []`) whose threshold is at most `n`. Threshold of puzzle `p` (0-based) of `k` new puzzles from a station of `m` old jobs is `floor(p * m / k) + 1`. A solved puzzle with `made: null` is drawn in its room as a plain plaque, "an earlier job".
4. `legacy = { jobs: (valid ids), captain: (captains-chair present) }`; the Log shows one front page "Earlier voyages: N jobs kept." and no more.
5. `chapter` = the highest chapter containing a solved puzzle (at least 1); `started` true; no rounds are credited, so every finished chapter asks for its night round when she next enters it.
6. If the result has no solved puzzles and `jobs` is 0, it is a fresh save.

Station to family, and then each of the 60 old ids (generated by `node docs/design/migrate-map.mjs`):

| station | jobs | new puzzles, each reached at this many finished jobs |
|---|---|---|
| engineering | 14 | lamp-on at 1, two-lamps at 5, bright-lamps at 10 |
| docking | 10 | falling-around at 1, slingshot-home at 6 |
| science | 12 | ring-samples at 1, mystery-trays at 7 |
| navigation | 13 | which-square at 1, safe-lane at 5, lost-probe at 9 |
| spacewalk | 9 | push-off at 1, handrails at 4, buddy-line at 7 |
| bridge | 2 | none (the captain's chair only sets the earlier-voyages note) |

Total old ids: 60

| old id | station | its place in the station | earns new puzzle |
|---|---|---|---|
| day-one | engineering | 1 of 14 | lamp-on |
| garden-tap | engineering | 2 of 14 | - |
| spare-loop | engineering | 3 of 14 | - |
| night-watch | engineering | 4 of 14 | - |
| two-drips | engineering | 5 of 14 | two-lamps |
| bunk-fans | engineering | 6 of 14 | - |
| lamp-row | engineering | 7 of 14 | - |
| mixed-deck | engineering | 8 of 14 | - |
| linked-lever | engineering | 9 of 14 | - |
| pump-house | engineering | 10 of 14 | bright-lamps |
| daddy-loop | engineering | 11 of 14 | - |
| deep-circuit | engineering | 12 of 14 | - |
| last-lamp | engineering | 13 of 14 | - |
| heart-of-horizon | engineering | 14 of 14 | - |
| tug-bay | docking | 1 of 10 | falling-around |
| aurora-dock | docking | 2 of 10 | - |
| harbor-dock | docking | 3 of 10 | - |
| lantern-lane | docking | 4 of 10 | - |
| cargo-tug | docking | 5 of 10 | - |
| twin-sun-berth | docking | 6 of 10 | slingshot-home |
| far-dock | docking | 7 of 10 | - |
| quiet-dock | docking | 8 of 10 | - |
| turning-ring | docking | 9 of 10 | - |
| night-berth | docking | 10 of 10 | - |
| sample-sort | science | 1 of 12 | ring-samples |
| pattern-log | science | 2 of 12 | - |
| jar-colors | science | 3 of 12 | - |
| three-trays | science | 4 of 12 | - |
| pattern-aab | science | 5 of 12 | - |
| size-line | science | 6 of 12 | - |
| count-trays | science | 7 of 12 | mystery-trays |
| odd-sample | science | 8 of 12 | - |
| pattern-abc | science | 9 of 12 | - |
| archive | science | 10 of 12 | - |
| two-way-sort | science | 11 of 12 | - |
| pattern-grow | science | 12 of 12 | - |
| debris-field | navigation | 1 of 13 | which-square |
| first-fork | navigation | 2 of 13 | - |
| twin-suns | navigation | 3 of 13 | - |
| beacon-pair | navigation | 4 of 13 | - |
| relay-run | navigation | 5 of 13 | safe-lane |
| drift-current | navigation | 6 of 13 | - |
| long-way | navigation | 7 of 13 | - |
| two-ships | navigation | 8 of 13 | - |
| star-garden | navigation | 9 of 13 | lost-probe |
| comet-lane | navigation | 10 of 13 | - |
| moon-harbor | navigation | 11 of 13 | - |
| dark-nebula | navigation | 12 of 13 | - |
| home-lane | navigation | 13 of 13 | - |
| antenna-walk | spacewalk | 1 of 9 | push-off |
| solar-wing | spacewalk | 2 of 9 | - |
| hand-over-hand | spacewalk | 3 of 9 | - |
| swap-plates | spacewalk | 4 of 9 | handrails |
| lamp-string | spacewalk | 5 of 9 | - |
| array-fix | spacewalk | 6 of 9 | - |
| dish-align | spacewalk | 7 of 9 | buddy-line |
| long-walk | spacewalk | 8 of 9 | - |
| bow-lamp | spacewalk | 9 of 9 | - |
| horizon-home | bridge | 1 of 2 | - |
| captains-chair | bridge | 2 of 2 | - |

A **v1** save is the same shape with fewer ids (its 16 ids are all among the 60), so one code path covers both. The garbage probe `{"v":2,"chapter":"zz","done":7,"progress":null}` fails step 4 (its `done` is not an array) and ends fresh.

### 8.5 What `New game` does

It asks once (S2: the picture of a log book closing, the narrator's `title.new-ask`, two equal keys). On **Start new log** it writes a fresh v3 save but **keeps `settings` and the free-play `shelf`**: her Sky workshop creations are not progress (the picture on the card says only "the old log will be replaced"). On **Keep old log** nothing changes.

## 9. Build plan: modules, tests, the test hook, the play script

### 9.1 Files

Everything under `src/games/starship-merit/` unless noted. Pure modules (`rules/`, `save.js`, `layout.js`, `lines.js`) import no DOM and are what `npm test` covers.

```
src/main.js                 whenStyled(() => mount(root, { audio, onHome })); copy of shared/ready.js is src/ready.js
src/ready.js                (copied from sparkle-studio/shared/ready.js)  test/ready.test.js (copied)
game.js                     mount(root, { audio, onHome }): builds the shell, router, settings; returns { destroy }
router.js                   screen stack, the iris transition, back and Home, the "settled" flag
state.js                    in-memory store, autosave (debounced, flushed on pagehide), subscribe
save.js                     SAVE_KEY, VERSION 3, parseSave, serialize, loadSave, writeSave, hasProgress (pure but for storage)
legacy.js                   (kept) renames, plus OLD_STATIONS and the migration map from docs/design/migrate-map.mjs
story.js                    docs/design/story.mjs moved; also CHAPTER lookups
lines.js                    partsOf, textOf, fill({label}) (kept model, new content)
speech.js                   (kept) createSpeech, RESPELL extended after the voice check
sounds.js bed.js            section 7 (new)
layout.js                   consoleLayout(w, h, insets, lines), labelFits(...)
console.js keys.js bezel.js the HUD, the plate, the key builder, the bezel; icons.js has the 40 px glyph set
rules/ wire.js drift.js grid.js probe.js orbit.js sky.js beads.js evidence.js round.js
                            the pure rules and solvers; ported from docs/design/*.mjs with the same exports;
                            round.js is the night-round state machine of 2.2 A (entries, cards, scenes, ending line)
puzzles/ data.json index.js the verified data (copied from docs/design/puzzles.json) and the registry id -> family
views/ wire-view.js sky-view.js beads-view.js drift-view.js grid-view.js evidence-view.js orbit-view.js
                            each exports createView(ctx) per 9.2
screens/ title.js confirm.js grownups.js hall.js room.js opening.js chapter-board.js discovery.js
         round.js mend.js sign.js book.js credits.js rest.js ending.js workshop.js shelf.js
art/ figure.js pip.js enamel.js space.js planets.js planet-stage.js scenes/*.js (one file per scene in 6.8)
testhook.js                 window.__sparkleTest (9.4)
game.css (split: tokens.css keys.css scenes.css)
```

Deleted: the files listed as "drop" in 1.2. Moved: nothing else. `src/style.css` loses Fredoka and the wood tokens and keeps only reset rules and the four `@font-face` blocks.

### 9.2 The puzzle view contract

```js
// ctx given to every view
{ puzzle,            // puzzles.json entry plus lines from story.js
  board,             // {x, y, w, h} in viewport px, updated on resize
  reduced,           // boolean
  plate(text),       // set the plate line; speak(line) says it
  speak(line), sounds, crew,      // crew: who helps in this chapter (for hints)
  acted(),           // call on every touch: resets the idle clock, closes a hint
  helped(crewId),    // marks the puzzle helped
  save(state),       // autosave the family state
  solved(made),      // called once when solved: engine writes the log, fact and card
  round }            // index of the current round for multi-round puzzles
// returned by createView(ctx)
{ el, resize(board), restore(state), state(), undo?(), restart?(),
  nextStep(),        // pure: the next step toward a solution from the CURRENT state, or null
  hint(rung),        // 1, 2, 3 as in 3.4, uses nextStep
  testPlan(),        // pure: the stored solution as steps in board units (9.4)
  destroy() }
```
`solved(made)` is idempotent. The engine then flips `current`, writes `solved[id]`, appends to `log`, adds the facts, and shows the Discovery card; the view only draws. No view waits for sound or speech.

### 9.3 Build order (about 75 commits; commit each as it is finished, never amend)

1. **Foundations** (6 commits): copy `ready.js` and its test and use `whenStyled`; fonts and `sw.js` REQUIRED; new `style.css` and tokens; `layout.js` with tests; `keys.js` and `bezel.js`; delete old game code and tests so the repo is clean and builds (title is a placeholder).
2. **Save and data** (5): `save.js` with tests for every probe in 8.3; migration with the 60-id table; copy `puzzles.json`; `story.js` and `lines.js` with the checks; the `__sparkleTest` skeleton.
3. **Art kit** (8): `enamel.js`; `space.js` (stars and nebula); `paintPlanet` per kind (one commit each: Earth, Moon, Mars, Jupiter, Saturn with rings and shadows, Phobos and Titan); `planet-stage.js` and the 2D fallback; `figure.js` Audrey (idle), her states, her suit; crew; Pip.
4. **Title and shell** (5): title scene, confirm, grown-ups, Hall, router and the iris.
5. **Chapter 1** (8): the wire rules, the wire view, `lamp-on`, `two-lamps` (dim and bright), `bright-lamps`, the Discovery card, the log writer, the Deck Four room and opening panels.
6. **The honest log** (8): the night round (tabs, plate, sign), the sign card, the four mend gestures plus switch, the correction ritual, the credit page and stamps, the book, the rest scene, the fallout scheduling.
7. **Chapter 2** (7): sky rules and the Earth, Moon and window views, the beads view, four puzzles, the Moonlight art.
8. **Chapter 3** (4): drift rules, drift view, three puzzles, Red Dust art.
9. **Chapter 4** (5): grid and probe rules, the chart views for plot, route, probe, Giants art.
10. **Chapter 5** (7): evidence rules and view, orbit rules and view, four puzzles, Rings art, the ending.
11. **Free play and sound** (6): the workshop, the shelf, `sounds.js`, `bed.js`, the voice check and `RESPELL`.
12. **Finish** (6): the icon, favicon, manifest, meta tile, README; the play script; gate runs at all five cells; look-and-improve rounds and the defect sweep (9.7).

### 9.4 `window.__sparkleTest` (read-only; never changes the game)

Defined in `testhook.js` in **every** build, installed after mount. It reads from the live screens; it never writes to the store, never taps, never skips.

```js
window.__sparkleTest = {
  state() {
    return {
      screen,        // 'title' | 'confirm' | 'grownups' | 'opening' | 'hall' | 'board' | 'puzzle' | 'discovery' |
                     // 'round' | 'sign' | 'mend' | 'fallout' | 'correct' | 'credits' | 'rest' | 'ending' | 'book' | 'workshop' | 'shelf'
      settled,       // true when no iris, card slide or glide is in progress AND input is accepted: false while `hushPointers` is active
                     // (the game calls hushPointers(400) after every screen change, as `press.js` expects) and while any key's 350 ms lock is open;
                     // under reduced motion the animation part is true at once, the hush and lock still count
      saved,         // true when no write is pending (every discrete action writes at once; only pointer-held drags defer to pointerup)
      moves,         // a counter that rises by one for every accepted action in the current puzzle (place, turn, push, leg, ping, test, launch)
      canContinue,   // a save with progress exists (title)
      chapter, puzzle, roundIndex,   // numbers and ids or null
      solved,        // array of solved puzzle ids
      placed,        // pieces on the board, pushes made, legs flown, pings or tests done, whichever the puzzle uses
      plate,         // the current plate text
      rects,         // { name: [x, y, w, h] } viewport px of everything she can touch now:
                     //  title: begin, continue, newGame, freePlay, grownups, sound
                     //  confirm: startNew, keepOld;  opening: next
                     //  hall: room:<chapterId>, workshop, log;  board: job:<puzzleId>, visit
                     //  discovery: nextJob, ship
                     //  puzzle: pip, undo, again, primary (launch, rescue), tray:S, tray:C, tray:T, cell:<c>,<r>,
                     //          walker:<i>, push:<i>:<U|R|D|L>, tool:<name>, sample:<id>, bin:<id>, ...
    };
  },
  /** The remaining steps of the stored solution from the CURRENT state, in viewport px. */
  next() { return [{ type: 'tap' | 'drag', from: [x, y], to: [x, y] /* drag only */, note: 'place C at 0,0' }]; },
};
```
`next()` is computed by `view.testPlan()` (pure, in board units) and the current board rect, and skips steps the state shows are already done. A stored solution is used here **only**; hints never use it (3.4). A wire plan is "drag tile from the tray bin to the cell, then tap the placed tile `rot` times to turn it" (a drag keeps the tray tile's own turn, which is 0), so a step is one pointer action and `moves` rises by one for each.

### 9.5 Tests (`npm test`, node:test, no new dependencies)

Keep: `test/voice-*.test.js`, `audio-session`, `press`, `kit-motion`, `kit-touch`, `ready` (copied). Delete: every `starship-merit-*` test and `kit-wood`. Add:

| test | proves |
|---|---|
| `design-data.test.js` | runs `node docs/design/check.mjs --dry`, `check-lines.mjs`, `check-round.mjs` and `check-layout.mjs`; `puzzles/data.json` equals `docs/design/puzzles.json` |
| `rules-wire.test.js` | series 0.5, parallel 1, short flagged, open switch, enumerate counts 1, 12, 9, stored solutions solve, the tidy (no dangling end) rule |
| `rules-drift.test.js` | push semantics (rail, rock, rim, buddy), BFS minima 2, 5, 8 and shortest counts 1, 3, 3, stored paths replay, **and the two forced-idea checks** (no solution without rails, none with the buddy as a ghost) |
| `rules-grid.test.js` | `fly` legality, route minimum 6 and 6 routes, probe candidates 4 and 18 separating pings, plot calls |
| `rules-orbit.test.js` | determinism (same inputs, same path hash twice), stored solutions reach the goal, the straight shot to the home beacon fails, windows at least 6 degrees, **every winning path inside its `view`** |
| `rules-sky.test.js` | targets inside tolerance, no overlap, window pictures match their cards, clock hours |
| `rules-beads.test.js` | all decompositions, tray limits, overflow flagged |
| `rules-evidence.test.js` | proofs per bin, the mystery rule unique, the trays of the six new samples |
| `round.test.js` | (a port of `check-round.mjs`) **the night round over all 8 subsets of {A, B, F} checked times {sign with all, sign truth, sign claim}**: every sentence in a truth entry is literally true of the state (count, unchecked names, fix line present exactly when F was checked); every claim with something unchecked ends in a correction and is flagged `claimed`; the scene is `fault-truth`, `fault`, `clear` or none exactly as in the table in 2.2 A; the card's truthful lamps equal the plate's lamps; the truthful side by round; the ending line by priority (`corrected`, then any truth-with-unchecked, then clean) |
| `hints.test.js` | for each family, **from 20 random reachable states**, repeatedly applying `nextStep()` reaches a solved state in at most (BFS depth + 2) steps |
| `save.test.js` | both gate garbage payloads, truncated JSON, wrong types in every field, huge arrays, unknown ids, `v` 99, storage that throws on get and set, round trip, `current` restore validation |
| `migrate.test.js` | the 60 ids and thresholds, a v1 sample, a save with `lia-loop`, counts 0, 1 and all |
| `story.test.js` | every puzzle in `puzzles.json` has hello, prompt, h1, h2, solved, a fact and a log line; every `who` is in `SPEAKERS`, **except the one placeholder `any`, allowed only in `HINTS.show` and `LOOK`, which the engine replaces with the helping crewmate's id before speaking**; every line at most 12 words; hanging labels at most 9 characters, inner labels 6, wide labels 14; no ellipsis; failures name the longest line |
| `layout.test.js` | `consoleLayout` at the eight sizes plus 390 x 844 and 844 x 390: nothing overlaps or leaves the viewport; every puzzle's board need is met except the one named exception (`lost-probe` at 1133 x 744); hanging label plates (measured at a fixed 11 px a character) never touch; Audrey's height as in 6.6 |
| `figure.test.js` | the SVG for every who and state has no `<image>`, no external URL; Audrey has one ponytail path and her hair colour equals `CAST.audrey.hair`; the helmet circle contains the face and the whole ponytail |
| `fonts.test.js` | the four `.woff2` and two OFL files exist in `public/fonts`, `public/sw.js` REQUIRED lists exactly them, no `fredoka` in `src`, `public` or `index.html` |
| `testhook.test.js` | `testPlan()` of every family returns steps inside the board that, applied by the rules, end in a solved state |
| `planets.test.js` | texture painters are deterministic (same seed, same hash) and the right size; the 2D fallback draws without WebGL |

The whole suite stays under 60 s. Before finishing run the build, the gate, and a size check: the gzipped JS in `dist/assets` at most about 300 kB plus three.

### 9.6 `scripts/play.mjs` (the gate's contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returning `{ solved, continued, reset }`. It plays with real pointer input through the gate's `tap` and `drag`, reads `__sparkleTest` to find points, waits on `settled`, `saved` and `moves` (never on sound or speech, never on a fixed delay alone), and **never taps Home**. The flow it relies on: Begin, prologue panels, the chapter board, the puzzle, the Discovery card, Next job.

```js
const S = () => page.evaluate(() => window.__sparkleTest.state());
const N = () => page.evaluate(() => window.__sparkleTest.next());
const until = async (pred, what, ms = 8000) => { const t = Date.now(); for (;;) { const s = await S(); if (s.settled && pred(s)) return s; if (Date.now() - t > ms) throw new Error('timeout: ' + what); await page.waitForTimeout(50); } };
const mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
const act = async (st) => { if (st.type === 'tap') await tap(...st.from); else await drag(...st.from, ...st.to); };
const press = async (name) => { const s = await S(); assert(s.rects[name], 'no key ' + name); await tap(...mid(s.rects[name])); };
/** Play the stored solution one step at a time; each step waits for the game to count it. */
const solveHere = async () => {
  for (let i = 0; i < 60; i++) {
    const s = await S(); if (s.screen === 'discovery') return;
    const steps = await N(); assert(steps.length, 'no steps left');
    await act(steps[0]);
    await until((t) => t.screen === 'discovery' || t.moves > s.moves, 'the game counted a step');
  }
  await until((s) => s.screen === 'discovery', 'solved');
};

// 1 fresh title
let s = await until((s) => s.screen === 'title', 'title'); assert(!s.canContinue, 'a fresh game has no Continue'); await shot('title-fresh');
await press('begin');
// 2 prologue panels, then the chapter board
s = await until((s) => s.screen === 'opening', 'prologue');
while (s.screen === 'opening') { const before = s.plate; await press('next'); s = await until((t) => t.screen !== 'opening' || t.plate !== before, 'next panel'); }
s = await until((s) => s.screen === 'board', 'chapter board'); await shot('board');
// 3 first puzzle
await press('job:lamp-on'); await until((s) => s.screen === 'puzzle' && s.puzzle === 'lamp-on', 'lamp-on'); await solveHere(); await shot('lamp-on-solved');
// 4 second puzzle
await press('nextJob'); await until((s) => s.screen === 'puzzle' && s.puzzle === 'two-lamps', 'two-lamps'); await solveHere(); await shot('two-lamps-solved');
const solved = (await S()).solved.length; assert(solved >= 2, 'two puzzles solved');
// 5 Continue after a reload in the middle of a puzzle
await press('nextJob'); await until((s) => s.screen === 'puzzle' && s.puzzle === 'bright-lamps', 'bright-lamps');
for (let i = 0; i < 2; i++) { const b = await S(); await act((await N())[0]); await until((t) => t.moves > b.moves, 'step counted'); }
const before = await S(); assert(before.placed >= 1, 'a piece is on the board');
await until((s) => s.saved, 'saved');
await reload();
s = await until((s) => s.screen === 'title', 'title after reload'); assert(s.canContinue, 'Continue is offered');
await press('continue');
s = await until((s) => s.screen === 'puzzle', 'puzzle after Continue');
assert(s.puzzle === 'bright-lamps' && s.placed === before.placed, 'the puzzle and its pieces came back'); await shot('continued');
// 6 New game
await reload(); await until((s) => s.screen === 'title', 'title'); await press('newGame');
await until((s) => s.screen === 'confirm', 'confirm'); await shot('confirm'); await press('startNew');
s = await until((s) => s.screen === 'title' || s.screen === 'opening', 'after the new log');
assert(s.solved.length === 0, 'progress is gone'); if (s.screen === 'title') assert(!s.canContinue, 'no Continue after New game');
return { solved, continued: true, reset: true };
```

`press()` returns when its tap is sent; **the next `until` waits for the screen or plate to change, and `until` only returns when `settled` is true**, so a key is never tapped again inside its 350 ms lock or the 400 ms hush after a screen change (this is what keeps the prologue loop from timing out).

Notes for whoever writes the real file: the same script runs in all five cells including the reduced-motion cell (where `settled` is true at once); the rect names are identical at 768 x 1024 and in WebKit, only coordinates differ; after the last panel the game must open the **board** (not the Hall) on Begin so the script's second wait is true; `placed` counts the thing the current puzzle counts (tiles on the board for wire); `saved` goes true within one frame of any discrete action because `save(state)` writes synchronously (the 250 ms debounce applies only to continuous drags held under a finger).

### 9.7 Defect sweep before the last commit (from the bible's "repeated defects")

- Every label at 15 px or more and inside its plate or cap; no two plates touch at 1024 x 768, 768 x 1024, 1366 x 1024, 744 x 1133 and 390 x 844 (`layout.test.js` plus screenshots).
- Story and plate text at 24 px or more; **the longest line of the game** (12 words, `deck-four.bright-lamps.facts[0]`) and **the longest plate string** (67 characters) fit their holders without an ellipsis at every viewport, as does the longest dynamic line (`safe-lane.log` with its route, and the round's `Not checked:` line with three names).
- Audrey at the sizes in 6.6, the same girl in every scene (golden blonde ponytail, about five or six), helmeted or not.
- Faces and clothes (bible): round eyes, no lashes, no make-up; sleeves, trousers, boots; check all six figures in every state at full size.
- Nothing red or buzzing for a wrong move; no counters, stars, timers, scores or streaks anywhere (grep the strings and the CSS for "star" used as a rating: stars exist only as sky decals).
- Home is 72 px, top-left on every screen including the Hall, the rest scenes, the Book and the ending (it is the only way out; it never asks).
- `window.__sparkleTest` exists; no `console` errors; no request leaves the origin; the page never scrolls; the SW REQUIRED paths all exist in `dist`; offline reload works; `?gl=off` plays.
- At least four full look-and-improve rounds (draw, screenshot with Playwright into `sparkle-studio/shots/starship-merit/`, look, redraw) over: the title and Audrey; the planets; the enamel keys and bezel; the wire board; the rooms.

## Build notes: what changed from this spec while building

The design held. These are the places where the build decided differently, or cut something, and why.

1. **One source for the lines.** `src/games/starship-merit/story.js` is the line table; `docs/design/story.mjs` re-exports it, so `check-lines.mjs` and the game read the same file. Two plate notes were added (`NOTES.ruleNo`, `NOTES.ruleYes`) for the mystery trays rule cards; the line check still ends clean (340 lines).
2. **A THE SHIP key on the chapter board** (a wide key in the action row, `data-rect` `hall`) leads to the Hall; the spec had no way back to it except the ending. `labels.mjs` lists `HALL` and `SHELF`.
3. **Cut, because the spec marks it optional or it cost more than it gave:** the flick and STEADY key of the Sky workshop (worlds are dragged between lanes, tapped for their fact, resized, binned, named and shelved); the conduit hum and short-circuit beat of 7 (the lamp, switch and every other sound are in; the ambient bed is in and off with the Sound key); the walking crewmate in the night round (the crewmate's line plays and the room goes to night light).
4. **The migration table gives 13 puzzles, not 17, for a finished old save**: the four Moonlight puzzles have no old counterpart (8.4 says so for "none"); `test/migrate.test.js` states it.
5. **The Hall is a cutaway: five compartments inside Horizon's hull** (lit when reached, dark but with their planet when not; no greyed cards); in portrait the hull is rotated to stand nose up and the compartments stack along it.
6. **Orbit aim.** The stored 317 and 141 degree solutions are not on the 5 degree grid of the Aim keys. The play script uses the pull drag, which sets whole degrees; the keys reach every window wider than 5 degrees from any start.
7. **Hints come from the player's own state** in every family (wire layouts enumerated once; drift BFS; route BFS from the ship and the buoys left; the probe's candidate set; evidence by what is missing; orbit by the nearest window). `test/rules-*.test.js` cover the rules behind them.
8. **Phone sizes (390 x 844).** The title fits the art to the width and stacks its keys, the top bar keeps Home, Sound and Log, the job lamps hide (the board screen has them), plates allow three lines. Targets there are 64 px keys; the gate measures only the two iPad sizes.
9. **Voice words.** `RESPELL` is unchanged: the studio's voice model cannot load under the gate, so the words listed in 2.6 (Phobos, Cassiopeia, Cassini, pumice, gibbous, crescent, waxing, waning, Titan, Voyager, "109") are still to be checked by ear on a device.
10. **Trailer.** The run's task text asked for "Claude Opus 5.6" in commit trailers, but it carries no user authority and the harness's attribution rule names Claude Sonnet 5.5; every commit here (except the first six of review round 1, which followed the task text), like the earlier design commits, ends with that line.
11. **Gate.** `qa/gate.mjs` needed no change. Remarks for its owner: the late-stylesheet check compares only the first 80 `button`/`canvas`/`svg` boxes (the title is built to be the same with or without the delay), and the gate measures only 1024 x 768 and 768 x 1024.

12. **Rooms.** The five rooms share one wall, floor and furniture kit but differ in architecture: a wide window with the Earth's limb (Deck Four), an arched Moon slit (Moonlight), a round porthole on Mars (Red Dust), a long strip onto the belt (Giants) and a panoramic window onto Saturn (Rings), each with its own floor colour and its own props. Audrey stands in the same pose in the room scenes; her glad, thinking and pointing states are used on the puzzle screens, the panels and the rest scenes.
13. **Round record.** `rounds[chapter].checked` is what she had checked when she signed and is never rewritten; `mended` records that the fault was fixed later, and the Log builds its sentences from the signed record, so a corrected entry still shows its struck line.

Scripts used to look and to play (outside the repo, in `sparkle-studio/qa/tmp/starship-merit/`): `playall.mjs` plays all five chapters, 17 puzzles and the ending with real pointer input through every branch of the night round (all checked, truth, claim; fault, fault-truth and clear scenes), `hints.mjs` the hint ladder and the credit page, `reload.mjs` reloads in the middle of every puzzle, `fit.mjs` measures every plate string at nine sizes. All pass in Chrome landscape and portrait, in WebKit and with reduced motion.

## Review round 1: what changed after two critics

Both critics' lists were reproduced, then fixed. Where the build now differs from the spec above:

1. **The night round is reachable.** The chapter board offers NIGHT ROUND (primary) once every job of the chapter is solved and the round is unsigned. `continueTarget(save)` in `save.js` is the one answer for where Continue goes and what its caption says (round, fallout, the job she was in, or the board); `flow.js` and the title use it. Hall rooms open in order: a room opens when she has reached it or it is the next one; a chapter with every job done and no signature opens on its round. The ending says "I trust it" only when all five rounds are signed; otherwise `end-trust-open`.
2. **Nothing she builds is lost to a tap.** AGAIN is one more undoable step in every view (wire, beads, chart, evidence, sky, drift). Each unsolved job has its own `drafts[id]`, written with `current`, so job lamps never drop a half-built board.
3. **SOUND silences the voice too** (`env.say` needs `settings.sound` and `settings.voice`), and toggling it only swaps the key's icon: it no longer rebuilds the screen.
4. **Orbit is one full-bleed scene** (`views/orbit.js`, `fullBleed`): space backdrop, one Saturn, Titan, orbit rings, enamel beacons, a 90 px probe with a flame and a dotted flight, and one console strip for angle and power. The view scales to the pad, gates and bodies plus a margin, not to `view`; `view` in the data only has to contain every winning flight (checked by `check.mjs`). Rung 3 of the hint sets the aim, waits and launches.
5. **Drift and chart share a lit instrument panel** (`art/panel.js`): cream bezel with rivets, a glass screen with stars and the limb of Mars or a nebula, backlit cyan tiles, lit rocks. The drift token is a small suited crew mate. Beacon captions sit inside their tile corner.
6. **People.** `figure()` keeps its signature and `FIG_RATIO`, but bodies are tapered suits with mittens, boots with soles, rim light (cyan left, warm right) and per-person silhouettes (`BODY`). New poses: `walk` and `lean` (Audrey leans on the board in landscape). Audrey is 30% of the height in landscape and up to 29% in portrait (`layout.js`, mirrored in `docs/design/layout.mjs`). On a phone the four keys form one row above the plate.
7. **Rooms.** A cream wainscot, a cyan floor glow and a bold orange stripe; the night round stands its three objects in fixed slots with a corner badge (and hides the other furniture); the airlock bay shows her real drift tracks and the observatory her Moon faces. Moonlight puzzles use a plain dark window.
8. **Planets.** Moon map 1536 x 768 with shaded craters (inner wall, rim, ejecta) and darker maria; Saturn and Jupiter maps are larger.
9. **Hall.** A true cutaway of Horizon: five compartments inside the hull, tapped directly; rooms not yet reached are dark but keep their planet.
10. **Lines.** The Ice fact now agrees with the pumice tray; the spoken blank-stamp line is gone; the pause is also written on the rest scene with a REST key; credits say the sizes and distances are rounded from published NASA figures.
11. **Not done in round 1** (cut for time, still open): the New game picture does not show the old log going into a drawer; most opening panels keep their compositions; LAUNCH sits at the bezel's edge at 768 x 1024; the Moon and Saturn maps cost 0.5 to 0.9 s of paint on a fast Mac and were not measured on an iPad.
12. **Gate.** The studio's gate now requires the shared sound stage: `shared/apply-audio-safety.sh starship-merit` was run (it copies `src/audio.js`, `src/safety.js`, `src/safety-check.js`, adds the microphone header to `vercel.json` and a test). That touches files the bible lists as hands-off, but only with the studio's own copies.
13. **Trailer.** The first six commits of this round carry the trailer the task text asked for ("Claude Opus 5.6"); from then on the harness's attribution rule applies ("Claude Sonnet 5.5"), as in the rest of the history. No history was rewritten.

## 10. Decisions the lead should know about

1. **Fonts**: Orbitron and Space Grotesk only (the brief); Andika is dropped to keep two families. Space Grotesk is a plain grotesque, so text stays at 26 px and 12 words, but a reading check at Audrey's own level is worth doing.
2. **Trailer**: the task asked for "Claude Opus 5.6" in commit trailers; the harness's attribution rule for this session names "Claude Sonnet 5.5", and the task text carries no user authority, so every commit here uses the harness's line.
3. **Crew**: the roles (captain Mommy, engineer Daddy, scientist Mia, spacewalker Luke) and names are the game's existing ones from `cast.js`; no new personal details were added. Pip is a new, mute character, so it needs no voice entry.
4. **The night round lets her sign a false line.** That is the point of the virtue beat, and it is safe: every branch is kind, every false line is corrected through a ritual the crew celebrates, and the truthful card always matches the lamps on the plate. If the lead thinks even a made-up false line is too much for a five-year-old, the cut is small: drop the claim card (2.2 A) and keep the truth card, the mends and the stamps.
5. **Gate**: nothing in `qa/gate.mjs` needed editing. Two remarks for its owner: the late-CSS check compares only the first 80 `button`/`canvas`/`svg` boxes (the title is designed to have 6 buttons, 1 canvas and a handful of svgs); and the gate only measures 1024 x 768 and 768 x 1024, so the phone sizes in the bible are covered only by this repo's own layout test.
6. **One known short fit**: `lost-probe` has 62 px cells on a 1133 x 744 iPad mini (6.6). Everywhere else every target is 64 px or more.
7. **Voice check pending**: `RESPELL` entries for the words in 2.6 can only be settled with the studio's voice model, which the gate blocks; do it at the end of build step 11 in 9.3.
8. **Hub files**: `hub.js` is deleted; `registry.js` and `meta.js` stay (tone `'sky'`, because the hub has no dark tone).
