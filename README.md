# LANTERNKEEPER — Relight the Gullrock Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Dedypol22/best-point-and-click-game-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Dedypol22/best-point-and-click-game-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

You are Wren, the new keeper of Gullrock Lighthouse. The lamp has been dark for three nights, and the supply ship arrives before dawn. Relight it.

A complete, original point-and-click adventure in the browser: 3 painted scenes (cliff path at dusk, lamp room, oil shed), 16 labelled hotspots, a 5-item inventory, a dialogue system, and an NPC who remembers what you did. The old keeper's logbook can be read again page by page, and a brass oil gauge in the lamp room (plus the HUD) shows the lamp's oil at a glance. Three story puzzles, solved from the story — never by combining everything with everything:

1. Pry the fallen beam off the shed door with the crowbar, and find the oil can inside.
2. Listen to Bram the old sailor twice and he shares his smoked fish; trade it to the gull for the flint it stole.
3. In the lamp room: pour oil into the reservoir, fit the wick, strike the flint, turn the focus crank — and the light comes back.

Walk by clicking, double-click to go straight there. The cursor names what answers back. Keyboard: Tab cycles hotspots, 1–6 selects inventory, M mutes, Esc closes dialogue, R restarts after the ending. All art is painted on canvas and all sound is synthesized WebAudio — no files, no network.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the [best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on make.fun.
