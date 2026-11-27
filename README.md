[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/somanybaby/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/somanybaby/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — A Turkey Escape

A complete original turkey escape game for the make.fun bounty
**"Make the best turkey escape game"** (turkey-run-game-01).
Thanksgiving is coming and YOU are the main course: run 600 m from the
dinner table across the farmyard to the forest gate, chased by the
farmer, dodging hot ovens and sweeping carving knives, grabbing corn,
pumpkins and golden feathers on the way.

## Play

```sh
node serve.ts            # http://localhost:8080
```

Or open `game/index.html` straight from disk — the game is plain static
files (ES modules, no library, no network request) and plays offline in a
desktop browser.

- **Arrow keys / WASD** — waddle in any direction
- **Mouse click** — click anywhere and the turkey waddles there
- **Space / Enter** — start, or restart after an ending
- **P** pauses, **M** mutes, **R** restarts
- Click the on-screen **START THE ESCAPE** / **RUN AGAIN** buttons too
- `?seed=N` fixes the yard: the same ovens, knives and corn every time

Three lives. The farmer grabs you, an oven burns you or a knife nicks
you and you lose one — plus a knock forward and two seconds of
invulnerability. Lose all three and you are caught; reach the forest
gate and you escape with a 500-point bonus. Corn is 10 points, pumpkin
25, a golden feather 50, and every metre run is 1 point. The farmer
gets faster the further you run, so do not dawdle by the ovens.

## What's in the yard

A top-down farmyard with a dirt path, fences, hay bales, the
Thanksgiving table you just fled (roasting pan still on it) and the
forest gate at the far end. The HUD shows score, distance in metres,
lives as hearts and your best score, with a progress strip along the
bottom tracking you against the farmer. Every sound is synthesized live
with WebAudio: gobbles, pickup blips, a thud, an escape fanfare and a
caught sting. No audio files.

## Files

- `game/index.html` — the page, canvas and accessibility text
- `game/src/config.js` — the yard, the speeds, the scoring
- `game/src/random.js` — a seeded generator, so a seed replays the same yard
- `game/src/world.js` — the rules: the chase, the hazards, the pickups, the endings
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized sounds, no files
- `game/src/render.js` — every pixel: yard, table, gate, turkey, farmer, HUD, screens
- `game/src/shots.js` — the four screenshot scenes, staged from real game states
- `game/src/main.js` — boot and the one loop
- `serve.ts` — a tiny static server for local play
- `shots.json` — the four screenshot scenes and their seeds
- `main.ts` — the entry program: copies game/ and screenshots/ to /output
  and writes /output/dossier.json with the vendored make.fun library
- `vendor/makefun-game.ts` — the make.fun library, copied unchanged
  from the bounty kit

## Screenshots

Four staged frames, each a real state of the game (`?shot=…&seed=7`):
mid-run with the HUD, the title screen, the caught ending and the
escaped ending.

## License

MIT — see `LICENSE`. All art, sound and names are original to this game.
