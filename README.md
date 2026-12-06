# Nebula Cartographer

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/X3070968507/makefun-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200) [![make.fun reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/X3070968507/makefun-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game: fly the survey ship SSV Wayfinder across a nebula star map, scan uncharted signals, land on planets and derelict sites, manage fuel and credits, and fill the discovery log — then bring the charts home to Port Lumen.

## Play

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No network requests; all code is local.

- **WASD / arrow keys** — fly · **mouse click** — set course to a planet or point
- **SHIFT** — boost (burns fuel faster) · **SPACE** — scan nearest signal
- **E** — land / dock · **P** — pause · **R** — restart

Chart all 8 wonders: Velis Prime, Emberfall, Halo Reach, Mossgarden, Frostveil, The Long Silence, the Spire of Tides and the Cradle Nebula Gate. Landing earns credits (and sometimes fuel); docking at Port Lumen refuels, repairs and sells your charts. Run dry between stars and a tug tows you home.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

---

Entered on [make.fun](https://make.fun/bounty/best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards
