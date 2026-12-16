# Midnight Clockmaker's Workshop

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/zairzuab/midnight-clockmakers-workshop/bounty.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/zairzuab/midnight-clockmakers-workshop/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/zairzuab/midnight-clockmakers-workshop/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Midnight Clockmaker's Workshop is an original spot-the-difference game
in the browser. Two pictures of a clockmaker's workshop at midnight —
brass gears, a great wall clock, candlelight, a sleeping cat — sit side
by side, and one of them lies. Thirty-three differences hide across
three levels: a moon that turned around, an owl that fell asleep, a
candle that went out. Click either picture to ring a find on both
panels, chain finds for combo points, spend one of three hints per
level when you are stuck, and mind the clock — every misclick costs
ten seconds, and at twelve the great bell rings. Canvas 2D,
synthesized music-box chimes, no libraries, no network.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

- Mouse: click a difference in either picture
- `H`: hint (three per level, −50 points)
- `R`: restart · `M`: sound on/off · `Space`: continue

## Layout

- `game/` — the static game (index.html + src modules)
- `screenshots/` — dossier screenshots of real game states
- `main.ts` — hand-in program: copies game + screenshots, writes dossier
- `vendor/makefun-game.ts` — the make.fun kit's dossier builder
