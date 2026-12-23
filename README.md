# Starship Merit

A calm space adventure for a young cadet, built as an iPad home-screen web game (PWA). Audrey serves aboard the survey ship *Horizon*, bound for Saturn's rings and home again. There are five chapters and 17 puzzles: circuits, day and night, the Moon's faces, scale, drifting without friction, grid coordinates, sorting by evidence and falling around a planet. Every chapter ends with a quiet night round, and the log says exactly what she signed.

The look is glossy mid-century space-age enamel on deep space: orange, cyan and cream, chunky backlit keys, planets painted in code and drawn with three.js. Everything is drawn in code; there are no images, and nothing leaves the origin.

## What a child does

- **Begin, Continue, New game** on the title. Free play (the Sky workshop) is open from the first minute: build a star family, name it, keep it on the shelf.
- Tap or drag everywhere; every placing puzzle works with taps alone. Undo and Again are always safe. Pip's key gives three kinds of help (look here, a clue from the crewmate, show me one step) and costs nothing.
- Every line is spoken and written; the voice and the sound can be switched off and the game is fully playable silent.

## The three virtue moments

- **Doing the job when no one looks.** In the night round she checks three things nobody asked about; the crew find out kindly if she skipped one.
- **Telling the truth in the log.** She signs what happened. If she writes a line that is not true, the crew help her cross it out and write what really happened; the struck line stays readable.
- **Sharing the credit.** Crewmates who helped have blank stamps she can ink, and on the Ring Report she can ink any crewmate's name.

There are no scores, stars, streaks, timers, buzzers or locked rooms.

## Develop

```bash
npm install
npm run dev        # dev server
npm test           # unit tests (rules, save, migration, layout, art, hints)
npm run build      # production build and service-worker stamp
npm run icons      # redraw the icons from scripts/make-icons.mjs
```

The design is in `docs/DESIGN.md`. The puzzle data and every solver are in `docs/design/` (`node docs/design/check.mjs` proves every puzzle solvable); the game imports the verified `puzzles.json` and the lines in `src/games/starship-merit/story.js`.

Acceptance gate (from the studio repo): `npm run build && node qa/gate.mjs starship-merit`.

## Credits

Fonts: Orbitron and Space Grotesk, SIL Open Font Licence (licences in `public/fonts`). The voices are made by a computer (Supertonic 3). Planet sizes and distances are rounded from published NASA figures.
