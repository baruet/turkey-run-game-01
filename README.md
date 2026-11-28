[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/baruet/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/baruet/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# GOBBLE & GO — The Great Thanksgiving Escape

A make.fun entry for **turkey-run-game-01** ($250, Top 20): a complete,
original turkey escape game that plays offline in desktop Chrome from its
own static files — no network, no build step, no library.

## The game

Giblet the turkey is on the menu tonight. Run 2,400 metres from the
farmyard, through the kitchen, to the freedom gate in the woods — while
Farmer Bramwell chases you from behind, the oven blasts heat from its open
door, and carving knives fly (thrown by the farmer, or waiting on racks).

- **Run / jump / dash / hide:** SPACE or click jumps, SHIFT dashes,
  ↓ hides in a haystack (Bramwell loses your trail and starts searching).
- **Three stages:** The Farmyard → The Kitchen → The Woods, each with its
  own hazards, scenery and palette.
- **HUD:** score, distance to the woods, lives, stage, and a Farmer danger
  meter. Title screen, ESCAPED and CAUGHT end screens, restart.
- **Sound:** every cue is synthesized with WebAudio (gobbles, jumps, corn,
  oven roar, alarm, win/lose jingles) — no audio files.

## Play it

```sh
node serve.ts            # http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — the page; `game/src/` is the game, one job per file:
  `config.js` (tuning), `turkey.js` (player), `farmer.js` (chase AI),
  `hazards.js` (oven, knives, fences), `world.js` (stages, spawning),
  `render.js` (all art, canvas paths), `hud.js` (HUD, title/end screens),
  `audio.js` (synthesized sound), `input.js` (keyboard + mouse),
  `main.js` (loop, state machine), `shots.js` (screenshot staging).
- `screenshots/` — 4 real renders of this game's own code in a browser.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `LICENSE` — MIT.

## Screenshots

`?shot=title|play|escape|caught` stages a real run of the game into that
frame (autopilot plays the real rules forward), for reproducible shots.
