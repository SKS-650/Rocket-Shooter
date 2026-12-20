# NEXUS BREACH — Cyber Infiltration Protocol

A premium browser-based arcade shooter. No download, no install, no dependencies.

---

## Quick Start

```bash
# Open directly in browser (Chrome / Edge / Firefox / Safari)
open game-project/index.html

# Local dev server — Python
cd game-project && python -m http.server 8080
# → http://localhost:8080

# Local dev server — Node
npx serve game-project
# → http://localhost:3000
```

---

## Project Structure

```
game-project/
├── index.html          Main entry point
├── tests.html          In-browser test runner
├── manifest.json       PWA manifest (fullscreen, installable)
├── README.md
├── css/
│   └── style.css       Complete design system (~3400 lines, 33 sections)
└── js/
    ├── audio.js        Web Audio API synthesizer (zero audio files)
    ├── effects.js      Particles, confetti, screen shake, score pops
    ├── game.js         Game engine — FSM, physics, collision, rendering
    ├── ui.js           UI manager — all screens, state, callbacks
    ├── main.js         Bootstrap — tilt, ripples, error boundary
    └── tests.js        Automated test suite (62 assertions, 9 groups)
```

---

## All Game Pages

### Home Screen
- Animated logo with 3D tilt effect (follows mouse)
- Live gameplay preview canvas
- Best score display with animated counter
- PLAY / HOW TO PLAY / ACHIEVEMENTS buttons
- Achievement strip (last 6 unlocked)
- Settings (sound, theme, brightness, difficulty)

### Level Intro Screen *(before each level)*
- Level number badge with accent colour
- Level name and description
- Wave range (e.g. "WAVES 3–4")
- 5-dot progress indicator showing completed levels
- **BEGIN LEVEL** button

### HUD (during gameplay)
- Score, Wave, Combo ×multiplier (left)
- Level name + Shield bar (centre)
- Power level bar + High score (right)
- Pause button, Sound toggle
- Powerup timer bar (Rapid Fire / Invincibility)
- Floating bonus text (SCREEN CLEAR!, POWER LEVEL UP!, etc.)

### Pause Screen
- Current level name and wave badge
- Live stats: Score, Power Level, Kills, Wave
- Shield segment display (mirrors in-game)
- **RESUME MISSION** / **RESTART** / **SETTINGS** / **ABANDON MISSION**
- Keyboard hint (ESC / P)

### Game Over Screen
- Animated spinning rings (defeat colours)
- **Progress bar** — shows exactly how far through 10 waves
- Stage markers (L1–L5) on the bar
- Stats grid: Final Score, Level Reached, Waves Survived, Enemies Destroyed, Max Combo, High Score
- New high score banner (animated)
- Random gameplay tip
- **RETRY BREACH** / **SHARE** / **STATS** / **MAIN MENU**

### Victory Screen
- Animated checkmark with pulsing glow
- 5 animated level-clear checkmark dots (staggered pop-in)
- **Grade badge** (D → C → B → A → A+ → S → S+) based on final score
- Stats: Final Score, Waves Cleared, Enemies Destroyed, Max Combo, High Score
- **PLAY AGAIN** / **SHARE** / **STATS** / **MAIN MENU**

### Stats Modal *(accessible from Game Over and Victory)*
- 6-cell stats grid: Score, Waves, Kills, Max Combo, Power Level, High Score
- Bar chart of score progression across waves
- Career bests: Best Score, Achievements unlocked

### Share Modal *(accessible from Game Over and Victory)*
- Visual share card preview (themed, shows score/status/meta)
- Editable share text with hashtags
- **COPY TEXT** (clipboard API with fallback)
- **X / TWITTER** (opens tweet intent)
- **SHARE** (Web Share API with copy fallback)

### Achievement Toast *(non-blocking notification)*
- Slides in from top-right on achievement unlock
- Shows icon + name + "ACHIEVEMENT UNLOCKED" label
- Auto-dismisses after 3.5 seconds

### Wave Announcement
- Full-screen overlay, animates in/out
- Shows wave number; boss waves show "⚠ BOSS INCOMING" in pink

---

## Controls

| Action | Keyboard | Mouse | Mobile |
|--------|----------|-------|--------|
| Move | WASD / Arrow Keys | — | Left joystick |
| Move (drag) | — | Hold + drag anywhere on canvas | Drag finger on canvas |
| Shoot | SPACE (hold) | Left click (hold) | FIRE button |
| Afterburner | Hold SHIFT + moving | — | BOOST button |
| Dash | X key or double-tap direction | — | DASH button |
| Pause | P or ESC | Pause button | Pause button |

---

## Game Levels

| Level | Name | Waves | Challenge |
|-------|------|-------|-----------|
| 1 | OUTER PERIMETER | 1–2 | Drones, basic patterns |
| 2 | FIREWALL SECTOR | 3–4 | Speeders + faster drones |
| 3 | CORE APPROACH | 5–6 | First boss + tanks |
| 4 | NEURAL NEXUS | 7–8 | All types, peak aggression |
| 5 | NEXUS CORE | 9–10 | Final boss, hardest wave |

---

## Reward System

| Pickup | Effect |
|--------|--------|
| ⚡ Rapid Fire | Triple spread bullets for 7 s |
| 💚 Shield | Restore 1 shield segment |
| 🛡 Invincible | Full invincibility for 7 s |
| 💥 Bomb | Destroy all enemies on screen instantly |
| ⭐ Star Bonus | ×3 score multiplier for 10 s |
| 💰 Credit | Instant +2,000 points |
| 🔋 Energy Crystal | Full shield restore + 5 s invincibility |
| 🎁 Mystery Box | Random reward (rare: immediate power level up) |

---

## Power Level System

Ship gains a power level every 60 seconds of survival (max level 10). Each level increases speed, fire rate, bullet count (1→5), and bullet damage (1→3). The HUD power bar shows progress toward the next level.

---

## Victory Grades

| Score | Grade | Title |
|-------|-------|-------|
| 150,000+ | S+ | Legendary Run |
| 100,000+ | S  | Perfect Run |
| 70,000+  | A+ | Expert Breach |
| 50,000+  | A  | Skilled Operator |
| 30,000+  | B  | Solid Mission |
| 10,000+  | C  | Breach Complete |
| 0+       | D  | Narrow Victory |

---

## Themes & Brightness

**5 colour themes** — Cyber Purple, Blood Red, Ocean Depths, Solar Flare, Matrix Green  
**3 brightness modes** — 🌙 Dark (default) · ☀️ Light · ⚙️ Machine (high-contrast green-on-black)

All settings persist via `localStorage`.

---

## Running the Test Suite

```bash
# Browser — open tests.html and click "RUN ALL TESTS"
open game-project/tests.html

# Node.js
node -e "const fs=require('fs');let c=fs.readFileSync('game-project/js/tests.js','utf8');c+=';const r=NexusTests.run();process.exit(r.failed>0?1:0);';eval(c);"
```

**Tests cover (62 assertions, 9 groups):**
- Scoring calculations
- Collision detection (circleRect)
- Difficulty HP scaling
- Save data versioning & corruption handling
- Powerup timer independence
- Wave spawn timer reset
- FSM state transitions
- Level system (wave→level mapping)
- Power level progression

---

## Deployment

| Platform | Command |
|----------|---------|
| **GitHub Pages** | Push to `main`, enable Pages on `/root` |
| **Netlify** | Drag `game-project/` to [app.netlify.com/drop](https://app.netlify.com/drop) |
| **Vercel** | `cd game-project && vercel --prod` |
| **Static host** | Upload `game-project/` contents to web root |

No build step. No bundler. No server required.

---

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+ | ✅ Full |
| Edge    | 90+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Safari  | 14+ | ✅ Full |
| iOS Safari | 14+ | ✅ Touch |

---

## Known Limitations

- Audio requires a first user interaction (browser autoplay policy). The first button click unlocks it automatically.
- `Web Share API` only available in secure contexts (HTTPS or localhost).
- `navigator.clipboard` requires HTTPS in most browsers; falls back to `execCommand('copy')`.

---

## Changelog

### v5.0 (Current)
- Added fully operational **Game Over page** with progress bar, tip, Share button, Stats button, max combo
- Added fully operational **Victory page** with grade badge (S+/S/A+/A/B/C/D), level clear dots, Share, Stats
- Added fully operational **Pause page** with shield display, power level, settings access, keyboard hint
- Added **Stats Modal** with 6-stat grid, wave score chart, career bests
- Added **Share Modal** with visual card preview, copy, Twitter/X, Web Share API
- Added session tracking: max combo, score-by-wave for chart, session start time
- Victory grades computed from final score
- Game Over progress bar shows wave/10 position with level stage markers
- Random gameplay tips on game over
- Grade badge colour-coded (gold=S, green=A, cyan=default)
- All pages work in Dark / Light / Machine brightness modes

### v4.0
- 5 game levels with intros and transitions
- Drag-to-move on mouse and touch
- Power level progression (1→10 over 60 s intervals)
- 5 new pickup types (Bomb, Star, Credit, Energy, Mystery)
- Wave clear bonuses, survival bonuses, combo multiplier
- PWA manifest, favicon, full accessibility pass

### v3.0
- Production bug fixes (16 bugs fixed)
- Multi-theme system (5 themes), 3 brightness modes
- CSS brightness modes (dark/light/machine)
- Automated test suite (62 assertions)
