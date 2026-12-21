# The Cartographer's Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jamesandis08-cell/cartographers-study-escape-room-entry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jamesandis08-cell/cartographers-study-escape-room-entry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original one-room escape-room game for the desktop browser. The old
mapmaker has locked you in his study — every clue you need is already in
plain sight on the walls.

![The study](screenshots/01-room.jpg)

## Play

No build step, no network, no dependencies. Either:

- open `game/index.html` directly in a desktop browser, or
- run the bundled static server (Node 22+): `node main.ts --serve`, then visit
  <http://localhost:8080>

## The room

One screen, mouse + keyboard. Three locks stand between you and the corridor:

1. **A keypad drawer** in the desk — four digits.
2. **A combination-dial safe** — three numbers, in the right order.
3. **The study door itself** — it wants a proper iron key.

Clues hide in plain sight: a stopped wall clock, three labelled paintings
(SKY / SEA / LAND), a pinned map with writing too small to read, and
something that only shows itself when the desk lamp goes out. Found items go
into your **inventory**; select an item, then click where to use it. A hint
button gives progressively stronger nudges, and the timer, click count and
hints used are scored on the escape screen.

All artwork is hand-drawn inline SVG and all sound is synthesised live with
WebAudio — the whole game is the single file `game/index.html`.

## Controls

| Input | Action |
|---|---|
| Mouse | Examine / use (hover highlights hotspots) |
| `0`–`9`, `Enter`, `Backspace` | Keypad lock |
| `←` `→`, `Enter`, digits | Safe dial |
| `Esc` | Step back from a close-up |
| `H` | Hint |
| `R` | Restart |

## Screenshots

| | |
|---|---|
| ![Keypad drawer](screenshots/02-keypad.png) | ![Dial safe](screenshots/03-dial-safe.png) |
| ![Escaped](screenshots/04-escaped.png) | |

## Verify

```sh
node main.ts --selftest   # checks the bundled files are intact
```

<details>
<summary>Walkthrough (spoilers)</summary>

1. The clock stopped at **7:25**; switching the lamp off reveals
   “hour, then minute…” on the wall. Drawer code: **0725**. Inside is a
   magnifying glass.
2. Select the magnifying glass and examine the pinned map: its tiny script
   reads **SKY → SEA → LAND**. Count the paintings — SKY has **8** stars,
   SEA has **5** rows of waves, LAND has **3** pines. Safe combination:
   **8-5-3**.
3. Take the iron key from the safe, select it in your inventory, and click
   the door.

</details>
