# The Cartographer's Study

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600) [![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jamesandis08-cell/cartographers-study-escape-room-entry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard) [![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jamesandis08-cell/cartographers-study-escape-room-entry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A self-contained, single-screen escape room game built with inline SVG, vanilla JavaScript, and WebAudio. No network, no external assets — play entirely offline in any desktop browser.

## How to Play

You wake in the cartographer's study. The door is locked. Explore the room by clicking hotspots on objects, solve three locks, and escape.

1. **Desk drawer** — 4-digit keypad. The stopped wall clock reads **7:25**, so try `0725`. Switching the lamp off reveals phosphorescent wall text: *"hour, then minute…"* Hint: hour, then minute.
2. **Dial safe** — three dials 0–9. Examine the paintings: SKY has **8 stars**, SEA has **5 waves**, LAND has **3 pines**. Combination: **8-5-3**. Use the magnifying glass (found in the drawer) on the map to confirm tiny text: *"sky, then sea, then land."*
3. **Door** — select the **iron key** from your inventory bar, then click the door to escape.

Your final score is based on time, clicks, and hints used, with a rating from Good to Excellent.

## Controls

- **Mouse**: Click objects to inspect them. Click inventory items to select/deselect them. Click hotspot overlays for close-up modals.
- **Keyboard**:
  - `Esc` — close any open modal
  - `0–9` — type digits into the keypad modal
  - `Enter` — submit the keypad code
- **UI**: Timer, click counter, and remaining hints are in the top HUD. Use the **Hint** button for graded clues. **Reset** restarts the game.

## Screenshots

![Room overview](screenshots/01-room.jpg)
![Keypad close-up](screenshots/02-keypad.png)
![Dial safe close-up](screenshots/03-dial-safe.png)
![Escape win screen](screenshots/04-escaped.png)

<details>
<summary>Walkthrough (spoilers)</summary>

1. Look at the wall clock — the hands are frozen at 7:25.
2. Turn off the lamp; green phosphorescent text appears: *"hour, then minute…"*
3. Open the desk drawer with code **0725** and take the magnifying glass.
4. Inspect the paintings: SKY (8 stars), SEA (5 waves), LAND (3 pines).
5. Use the magnifying glass on the map to reveal: *"sky, then sea, then land."*
6. Set the dial safe to **8-5-3** and take the iron key.
7. Select the iron key in your inventory bar, then click the door.
8. Escape! Check your time, clicks, hints used, and rating.

</details>

## Tech Notes

- **Single file**: `game/index.html` contains inline HTML, CSS, SVG, and JavaScript. Zero external dependencies or network requests.
- **Graphics**: Inline SVG with gradients (wood, wall, lamp glow, moon), detailed objects, and invisible hotspot overlays with hover highlights and tooltips.
- **Audio**: WebAudio-synthesised sound effects — click, unlock, error buzz, and a win arpeggio — no audio files required.
- **State**: Inventory bar with item selection, graded hint system (3 levels), wrong-code shake animation, persistent open locks, and a win screen with rating.
- **Tooling**: `main.ts` (Node 22, zero deps) copies game assets, builds the make.fun dossier via `vendor/makefun-game.ts`, serves the game locally on port 8080 with path-traversal protection, and runs a self-test that checks for the three lock codes and win logic.

## Running

```bash
# Build dossier to /output (or $MAKEFUN_OUTPUT_DIR)
npx tsx main.ts

# Serve locally on http://localhost:8080
npx tsx main.ts --serve

# Run self-checks
npx tsx main.ts --selftest
```