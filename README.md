# NEXUS BREACH: GALACTIC WARFARE

A no-dependency HTML5 Canvas space shooter. It runs as a static site and saves pilot progress in browser storage.

## Run locally

```powershell
python -m http.server 4173
```

Open `http://localhost:4173`. No package installation or build step is required.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD / arrow keys, or hold and drag on the game field | Left virtual joystick or drag on the game field |
| Fire primary weapon | Hold Space or hold the left mouse button | FIRE button |
| Afterburner | Hold Shift while moving | BOOST button |
| Dash | X, or double-tap a movement key | DASH button |
| Launch homing rocket | E | ROCKET button |
| Pause | P or Escape | Pause control in the HUD |

Mouse and touch dragging move the ship and fire toward the pointer. Keyboard movement supports direct steering.

## Game content

- **Campaign:** ten authored missions with distinct briefings, enemy mixes, environments, named guardians, unlock progression, and replayable sectors.
- **Combat operations:** Survival (120 seconds), Time Attack (90 seconds with a score bonus), rotating Daily Operations, Endless, five-boss Boss Rush, one-shield Hardcore Challenge, and Practice with hull damage disabled.
- **Loadouts:** twelve spacecraft with different hull, speed, acceleration, fire rate, volley, and hull artwork; fifteen weapons with different damage, cadence, spread, speed, color, and piercing behavior; four upgrade paths.
- **Combat:** three standard enemy classes, multi-phase bosses, shield damage and regeneration, pickups, scoring combos, difficulty scaling, homing rockets, area damage, and guided boss threats.
- **Progression:** local credits, experience, mission unlocks, daily and mode records, achievements, settings, and high scores.
- **Presentation:** procedural Canvas spacecraft and effects, layered star motion, synth audio, HUD feedback, pause and result screens, and responsive touch controls.

Rockets acquire the nearest live hostile, steer during flight, and deal area damage. Three rockets are available at deployment; one rocket recharges every 6.5 seconds. Bosses add guided attacks in later phases, with an on-screen warning while those threats are active. Daily Operations rotates its enemy speed, armor, or wave-count rule each UTC day. Railgun and Plasma Lance shots pierce through one additional target.

## Project layout

```text
index.html              Screens and game HUD
css/style.css           Visual system and responsive layouts
js/content.js           Missions, loadouts, difficulties, and modes
js/game.js              Canvas game loop, movement, AI, weapons, and collisions
js/ui.js                Menus, progression, persistence, and HUD callbacks
js/audio.js             Procedural Web Audio effects and ambience
js/effects.js           Particles, transitions, and score feedback
js/tests.js             Browser-safe gameplay and content checks
tests.html              In-browser test runner
scripts/verify-release.js  Static release checks
```

## Verify

```powershell
node scripts/verify-release.js
```

The release script parses all JavaScript modules, checks required UI bindings and game systems, and runs the in-repo assertions. The current suite has 81 assertions across 11 groups.

## Deploy to Vercel

Deploy the repository as a static site with the project root set to this directory. The app needs no server functions or environment variables. Use `vercel --prod` from the project directory when the Vercel CLI is installed and authenticated.

## Current scope

This is a playable browser arcade shooter with local progression. It does not yet include the full campaign chapter structure, ten environments with unique hazards, fifteen enemy classes, ten bespoke boss models, cloud accounts or leaderboards, or a recorded adaptive soundtrack. Online scores would need a trusted server before being treated as competitive results.
