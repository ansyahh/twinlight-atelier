# Twinlight Atelier — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ansyahh/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ansyahh/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Two near-identical pictures sit side by side; click either one where
something quietly changed, before the clock runs out.

## The three scenes

1. **Harbor at Dusk** — 8 differences, 2:30 on the clock. A lighthouse, a
   sailboat, bunting, and a cat whose tail has ideas of its own.
2. **The Clockmaker's Desk** — 9 differences, 3:00. Wall-clock hands, a
   calendar that moved on a day, marbles that changed colour.
3. **Night Market in the Rain** — 11 differences, 3:30. Lantern strings,
   wet-stone reflections, and one umbrella that lost its dots.

Clearing a scene unlocks the next. Wrong guesses cost five seconds; streaks
of finds pay bonus points and climb a musical ladder; three hints per scene
ring one hiding difference; a 2× magnifier lens (M) helps with the small
lies. Keyboard play is fully supported: arrows move the reticle, Enter
marks, Tab switches picture, H hints, P pauses, R restarts.

Every picture is painted in code on a canvas — the game ships no image or
audio files, and all sound is synthesised with WebAudio. Both pictures come
from the same painter; the twin is the same scene with a listed set of
differences altered, so decoration can never drift between them.

## Run it

Open `game/index.html` in a desktop browser — it plays from static files
with no network requests and no build step.

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
kit's `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/src/levels.js` — the scenes and every hidden difference
- `game/src/paint-*.js` — one painter per scene, plus shared canvas helpers
- `game/src/game.js` — rules: guessing, hints, score, streaks, the clock
- `game/src/render.js` — frame, counter, markers, hint ring, lens, overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised chimes, thuds and fanfares
- `screenshots/` — real renders of the game, cover first

MIT licensed; see `LICENSE`.
