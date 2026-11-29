# ganindraraka/lontar-duel-of-two-winds

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ganindraraka/lontar-duel-of-two-winds/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ganindraraka/lontar-duel-of-two-winds/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**LONTAR: Duel of Two Winds** — an original two-player fighting game that runs in a desktop
browser from its own files: two fighters on one screen, health bars, three strikes with
different reach and recovery, best of three rounds, and a round that ends with a winner.

BAYU is the wind of the valley: quick, with an 86 px jab and a 118 px whirl kick. RANU is the
wind of the mountain: slow, with a 70 px jab, a 132 px avalanche kick and a root sweep that
knocks down. Blocking costs chip damage; a clean hit freezes both fighters for seven frames.

## Run it

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080 — player one: A D W S, F jab, G kick, H sweep, J block
#                             player two: arrow keys, K jab, L kick, ; sweep, ' block
```

To produce the hand-in folder the way the grader does it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
