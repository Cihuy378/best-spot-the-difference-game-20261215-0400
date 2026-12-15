# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Cihuy378/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Cihuy378/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Postcard Pairs** — a spot-the-difference game about two postcards of the
same place that don't quite agree. Six hand-drawn illustrated scenes
(Bramble Lane Morning, The Glasshouse at Noon, Harbor Dusk, Night Market
Corner, Observatory Hill, Snowy Village Square) hide 7 to 10 differences
each: a bakery sign that changes its mind, a cat that leaves its wall, a
planet that loses its ring, a snowman in the wrong hat. Every scene is
procedural canvas art — no images, no libraries, no network requests.

## How to play

- Click (or tap) a difference on **either** postcard. Found differences get
  a ring and a tick on both panels; the counter always shows how many
  remain. Wrong clicks cost points, and in Timed mode they cost seconds.
- **Keyboard:** arrow keys move the crosshair (Tab switches postcard),
  Enter marks, `H` spends a hint, `P` pauses, `R` restarts, `L` opens the
  postcard shelf, `M` mutes.
- Hold **Shift** (or toggle the Loupe button) for a magnifying glass.
- Three hints per postcard pulse a golden ring around a hidden change.
- Zen mode is untimed; Timed mode gives you 4:00 and five misses.
- Finishing a postcard earns 1–3 stars and unlocks the next; progress,
  stars and best scores persist in `localStorage`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server works too — `game/index.html` is the whole game.
The hand-in program copies `game/` and `screenshots/` to `/output` and
writes the judge's `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it's built

- `game/src/painters.js` — one painter per scene, drawing both postcards
  from the same code; the second panel is painted with the scene's set of
  difference ids switched on, so the pictures differ exactly where the
  scene definition says and nowhere else.
- `game/src/scenes.js` — the six postcards and every difference's position,
  click radius and friendly name.
- `game/src/engine.js` — the hunt: scoring, streaks, misses, hints, the
  clock, stars and saved progress.
- `game/src/overlay.js` — found rings, miss marks, hint pulses, the
  keyboard cursor, the loupe and the completion confetti.
- `game/src/input.js` / `game/src/audio.js` — mouse, touch and keyboard
  input; synthesized WebAudio chimes (no audio files).
- `game/src/main.js` — page wiring, HUD, level shelf with live painted
  thumbnails, and deterministic `?shot=…` states used for the screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?ref=j2gtjb1k&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
