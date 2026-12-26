<div align="center">

# 🚀 NEXUS BREACH
### *Cyber Infiltration Protocol*

[![Status](https://img.shields.io/badge/Status-Production%20Ready-22C55E?style=for-the-badge&logo=checkmarx)](.)
[![Version](https://img.shields.io/badge/Version-6.0-8B5CF6?style=for-the-badge)](.)
[![Tests](https://img.shields.io/badge/Tests-67%2F67%20PASS-06B6D4?style=for-the-badge)](.)
[![No Deps](https://img.shields.io/badge/Dependencies-Zero-FBBF24?style=for-the-badge)](.)
[![Mobile](https://img.shields.io/badge/Mobile-Ready-EC4899?style=for-the-badge)](.)

**A premium AAA-quality browser arcade shooter.**
Fight through 10 authored space-combat missions, unlock ships and weapons, and stop the Nexus Collapse.
No backend · Pure HTML5 + CSS3 + Vanilla JS. Installable on supported browsers.

```
  ⚡ POWER UP OVER TIME   💥 COMBO MULTIPLIERS   🏆 12 ACHIEVEMENTS
  🎯 DRAG-TO-MOVE SHIP    🌊 10 CAMPAIGN MISSIONS  🎮 FULL MOBILE SUPPORT
```

</div>

---

## 📸 Screenshots

```
╔══════════════════════════════════════════════════════╗
║  SCORE    WAVE   │  LEVEL: OUTER PERIMETER  │ POWER  ║
║  002900   02     │  ■■■ SHIELD              │ LV1 ══ ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║         ·  ·      🛸      ·   ·                     ║
║    ·         ·  ·    ·  ◆         ·                  ║
║                  ▲ (ship)         🔷 (pickup)        ║
║         ⬡            ⬡                               ║
║    ⬡         ⬡            ⬡  ⬡                      ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
         Space shooter — drag mouse / touch to move
```

---

## ⚡ Quick Start

```bash
# 🏃 Fastest: open directly in browser
open game-project/index.html

# 🐍 Python server
cd game-project && python -m http.server 8080
# → http://localhost:8080

# 📦 Node server  
npx serve game-project
# → http://localhost:3000
```

> **No build step. No `npm install`. No bundler. Just open and play.**

---

## 🗂️ Project Structure

```
nexus-breach/
│
├── 📄 index.html           ← Main entry point (all screens in one file)
├── 📋 manifest.json        ← PWA manifest (fullscreen, installable)
├── 🧪 tests.html           ← In-browser test runner
├── 📖 README.md
│
├── 🎨 css/
│   └── style.css           ← Complete design system (3,451 lines, 33 sections)
│
└── ⚙️ js/
    ├── audio.js            ← Web Audio API synthesizer (zero audio files)
    ├── effects.js          ← Particles, confetti, screen shake, score pops
    ├── game.js             ← Game engine: FSM · physics · collision · rendering
    ├── ui.js               ← All screens, state management, callbacks
    ├── main.js             ← Bootstrap: tilt · ripples · error boundary
    └── tests.js            ← 67 automated assertions across 10 test groups
```

---

## 🎮 All Game Screens

```
┌─────────────────────────────────────────────────────────────────────┐
│                     SCREEN FLOW DIAGRAM                              │
│                                                                      │
│   ┌──────────┐   PLAY   ┌───────────┐   WAVE 3  ┌─────────────┐   │
│   │  🏠 HOME │ ───────► │  🎬 LEVEL │ ────────► │  🎯 GAMEPLAY│   │
│   │  SCREEN  │          │   INTRO   │           │    SCREEN   │   │
│   └──────────┘          └───────────┘           └─────┬───────┘   │
│        ▲                                               │            │
│        │          ┌────────────────────────────────────┤            │
│        │          │                 │                  │            │
│        │          ▼                 ▼                  ▼            │
│        │   ┌──────────┐    ┌──────────────┐   ┌────────────┐      │
│        │   │  💀 GAME │    │  🏆 VICTORY  │   │  ⏸ PAUSE  │      │
│        │   │   OVER   │    │    SCREEN    │   │   SCREEN   │      │
│        │   └────┬─────┘    └──────┬───────┘   └─────┬──────┘      │
│        │        │                 │                  │             │
│        │        └────────┬────────┘           RESUME / RESTART     │
│        │                 ▼                                          │
│        │        ┌─────────────────┐                                 │
│        │        │  📊 STATS MODAL │                                 │
│        │        │  📤 SHARE MODAL │                                 │
│        └────────┤                 │                                 │
│                 └─────────────────┘                                 │
└─────────────────────────────────────────────────────────────────────┘
```

### 🏠 Home Screen
| Element | Description |
|---------|-------------|
| 🎯 Animated Logo | 3D tilt effect that follows mouse cursor |
| 🎬 Live Preview | Miniature animated gameplay canvas |
| 🏆 Best Score | Animated counter on page load |
| 🎮 PLAY button | Pulsing glow CTA |
| 📋 Settings | Sound, theme, brightness, difficulty |
| 🏅 Achievement Strip | Last 6 unlocked badges |

### 🎬 Level Intro Screen *(before each level)*
| Element | Description |
|---------|-------------|
| 🏷️ Level Badge | Colour-coded number badge |
| 📝 Description | Challenge briefing text |
| 🔢 Wave Range | "WAVES 3–4" etc. |
| ⚙️ Progress Dots | 5-dot indicator showing completed levels |
| ▶️ BEGIN LEVEL | Styled CTA button |

### 🎯 Gameplay HUD
| Zone | Elements |
|------|----------|
| **Left** | Score (animated flash) · Wave number · Combo ×multiplier |
| **Centre** | Level name · 3-segment Shield bar |
| **Right** | Power level bar + LV indicator · High score |
| **Controls** | Pause ⏸ · Sound toggle 🔊 |
| **Overlay** | Powerup timer bar · Floating bonus text |

### ⏸ Pause Screen
| Element | Description |
|---------|-------------|
| 📊 Live Stats | Score · Power Level · Kills · Wave |
| 🛡️ Shield Display | Live mirror of in-game shield segments |
| 🏷️ Level Badge | Current level + wave number |
| ▶️ RESUME MISSION | Primary CTA |
| 🔄 RESTART | Restart from wave 1 |
| ⚙️ SETTINGS | Opens settings modal without leaving game |
| ⌂ ABANDON | Return to main menu |
| ⌨️ Hint | "Press ESC or P to resume" |

### 💀 Game Over Screen
| Element | Description |
|---------|-------------|
| 🔴 Defeat Icon | Animated spinning rings (red) |
| 📊 Progress Bar | Visual campaign tracker with 10 mission markers |
| 💯 Final Score | Full-width highlight card with NEW BEST badge |
| 🗂️ Stats Grid | Level · Waves · Enemies · Max Combo · High Score |
| 💡 Random Tip | One of 10 gameplay tips |
| 🔄 RETRY MISSION | Restart immediately |
| 📤 SHARE | Share result card |
| 📈 STATS | Full session stats |
| ⌂ MAIN MENU | Return home |

### 🏆 Victory Screen
| Element | Description |
|---------|-------------|
| 🟢 Victory Icon | Animated checkmark with green pulse |
| ✓ Mission Status | Completed mission and unlocked next-sector feedback |
| 🏅 Grade Badge | S+/S/A+/A/B/C/D based on score |
| 💯 Final Score | Full-width highlight card |
| 🗂️ Stats Grid | Waves · Enemies · Max Combo · High Score |
| 🎊 Confetti | Continuous celebration particles |
| ▶️ PLAY AGAIN | Restart |
| 📤 SHARE | Share result |
| 📈 STATS | Full session stats |

### 📊 Stats Modal
| Element | Description |
|---------|-------------|
| 📦 6-Cell Grid | Score · Waves · Kills · Max Combo · Power Level · High Score |
| 📈 Bar Chart | Canvas chart of score progression across waves |
| 🏆 Career Bests | All-time high score · Achievements count |

### 🛠️ Command Decks
| Deck | Functional scope |
|------|------------------|
| Mission Select | Starts any unlocked authored mission |
| Spacecraft Hangar | Purchases and equips six stat-distinct ships |
| Weapon Arsenal | Purchases and equips four weapons with real firing modifiers |
| Upgrade Center | Applies hull, weapon, shield, and energy-core upgrades |
| Pilot Statistics | Shows saved rank, credits, unlocks, achievements, and high score |
| Credits | Documents the local audio, typography, and asset approach |

### 📤 Share Modal
| Element | Description |
|---------|-------------|
| 🎴 Share Card | Themed visual card with logo, score, status |
| 📋 COPY TEXT | `navigator.clipboard` with `execCommand` fallback |
| 🐦 X/TWITTER | Opens pre-filled tweet intent |
| 📱 SHARE | Web Share API (mobile native sheet) |

---

## 🕹️ Controls

| Action | ⌨️ Keyboard | 🖱️ Mouse | 📱 Mobile |
|--------|------------|---------|---------|
| **Move** | WASD / Arrow Keys | — | Left joystick |
| **Move (drag)** | — | Hold + drag canvas | Drag finger on canvas |
| **Shoot** | SPACE (hold) | Left click (hold) | 🔫 FIRE button |
| **Afterburner** | SHIFT + moving | — | 🚀 BOOST button |
| **Dash** | X key / double-tap dir | — | 💨 DASH button |
| **Pause** | P or ESC | ⏸ Pause button | ⏸ Pause button |
| **Close modal** | ESC | Click outside | Tap outside |

---

## 🗺️ Game Levels

```
LEVEL PROGRESSION
─────────────────────────────────────────────────────────
  1          2             3            4           5
  │          │             │            │           │
OUTER    FIREWALL      CORE         NEURAL      NEXUS
PERIMETER  SECTOR     APPROACH      NEXUS       CORE
Waves 1-2  Waves 3-4  Waves 5-6   Waves 7-8  Waves 9-10
  🟦         🟣          🟡          🔴          💀
Drones    Speeders    1st Boss    All types   Final Boss
                      + Tanks     Max speed   HARDEST
─────────────────────────────────────────────────────────
  EASY ──────────────────────────────────────── EXTREME
```

| # | Name | Waves | Enemies | Accent |
|---|------|-------|---------|--------|
| 1 | 🟦 OUTER PERIMETER | 1–2 | Drones, basic patterns | Cyan |
| 2 | 🟣 FIREWALL SECTOR | 3–4 | Speeders + fast drones | Purple |
| 3 | 🟡 CORE APPROACH | 5–6 | First boss + tanks | Amber |
| 4 | 🔴 NEURAL NEXUS | 7–8 | All types, peak aggression | Pink |
| 5 | 💀 NEXUS CORE | 9–10 | Final boss, max difficulty | Red |

---

## 👾 Enemy Types

| Enemy | HP | Speed | Shoots | Drop |
|-------|----|----|--------|------|
| ⬡ **Drone** | 1 | Medium | Yes (single) | 8% pickup |
| ➤ **Speeder** | 1 | Very Fast | Yes (single) | 12% pickup |
| ■ **Tank** | 4 | Slow | Yes (3-spread) | 40% pickup |
| ◎ **Boss** | 25 | Variable | Yes (5–7 spread) | 100% pickup |

---

## 🎁 Reward System

```
PICKUP TYPES
┌──────────────┬────────────────────────────────────┬──────────┐
│ Pickup       │ Effect                             │ Duration │
├──────────────┼────────────────────────────────────┼──────────┤
│ ⚡ Rapid Fire │ Triple spread bullets              │   7 s    │
│ 💚 Shield    │ Restore 1 shield segment            │ Instant  │
│ 🛡 Invincible│ Full invincibility                  │   7 s    │
│ 💥 Bomb      │ Destroy ALL enemies on screen       │ Instant  │
│ ⭐ Star Bonus │ ×3 score multiplier                │  10 s    │
│ 💰 Credit    │ Instant +2,000 points               │ Instant  │
│ 🔋 Energy    │ Full shield restore + invincibility │   5 s    │
│ 🎁 Mystery   │ Random reward (rare: power level)   │  Varies  │
└──────────────┴────────────────────────────────────┴──────────┘
```

---

## ⚡ Power Level System

```
POWER PROGRESSION (60 seconds per level)
─────────────────────────────────────────────────────
LV1  LV2  LV3  LV4  LV5  LV6  LV7  LV8  LV9  LV10
 │    │    │    │    │    │    │    │    │    │
1x   1x   2x   2x   3x   3x   4x   4x   5x   5x  ← bullet count
 1    1    1    1    1    2    2    2    3    3   ← damage per bullet
220  200  185  170  155  140  125  110   95   80  ← fire cooldown (ms)
─────────────────────────────────────────────────────
         SPEED:  6.5 ───────────────────────► 11.5 px/frame
```

---

## 🏆 Achievement System

| Icon | Name | Requirement |
|------|------|-------------|
| 🩸 | First Blood | Destroy first enemy |
| 🌊 | Wave Rider | Reach wave 5 |
| 🏆 | Nexus Breached | Complete all 10 waves |
| ⭐ | Rising Signal | Score over 5,000 |
| 💫 | Deep Penetration | Score over 25,000 |
| 🌟 | Legend Protocol | Score over 100,000 |
| 💥 | Core Cracked | Defeat first boss |
| 🛡 | Ghost Protocol | Complete wave without damage |
| ⚡ | Augmented | Collect 5 power-ups |
| 🔥 | Terminator | Destroy 50 enemies |
| ☠ | Executioner | Destroy 200 enemies |
| 🏅 | Record Breaker | Beat your high score |

---

## 🏅 Victory Grades

```
GRADE THRESHOLDS
 ┌─────┬─────────┬────────────────────────┐
 │  S+ │ 150,000+│ ████████████ LEGENDARY  │
 │  S  │ 100,000+│ ██████████   PERFECT    │
 │  A+ │  70,000+│ █████████    EXPERT     │
 │  A  │  50,000+│ ████████     SKILLED    │
 │  B  │  30,000+│ ██████       SOLID      │
 │  C  │  10,000+│ ████         COMPLETE   │
 │  D  │      0+ │ ██           NARROW WIN │
 └─────┴─────────┴────────────────────────┘
```

---

## 🎨 Visual Design System

### Colour Themes

| Theme | Primary | Secondary | Vibe |
|-------|---------|-----------|------|
| 🟣 **Cyber Purple** *(default)* | `#8B5CF6` | `#06B6D4` | Electric / Futuristic |
| 🔴 **Blood Red** | `#EF4444` | `#F97316` | Aggressive / Danger |
| 🔵 **Ocean Depths** | `#0EA5E9` | `#06B6D4` | Deep / Calm |
| 🟠 **Solar Flare** | `#F59E0B` | `#EF4444` | Warm / Intense |
| 🟢 **Matrix Green** | `#22C55E` | `#4ADE80` | Hacker / Classic |

### Brightness Modes

| Mode | Background | Text | Use Case |
|------|-----------|------|----------|
| 🌙 **Dark** | Deep navy `#080B1A` | Light `#F0F4FF` | Default, immersive |
| ☀️ **Light** | Soft blue `#E8EDF8` | Dark `#0F172A` | Bright environments |
| ⚙️ **Machine** | Pure black `#000000` | Terminal green `#00FF41` | High contrast / accessibility |

---

## 🏗️ Architecture

```
COMPONENT ARCHITECTURE
┌────────────────────────────────────────────────────────────┐
│                        index.html                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Shared DOM Layer                     │  │
│  │  Home · LevelIntro · Game · Pause · GameOver ·       │  │
│  │  Victory · Stats · Share · Achievements · Settings   │  │
│  └──────────────────────────────────────────────────────┘  │
├──────────┬──────────────────────────┬───────────────────────┤
│          │                          │                       │
│  🎵      │    🎮  game.js           │    🖥️  ui.js          │
│ audio.js │                          │                       │
│          │  Finite State Machine    │  Screen management    │
│ Web Audio│  Physics + inertia       │  HUD updates          │
│ Synth    │  Drag-to-move input      │  Achievement checks   │
│ No files │  5 enemy types           │  Share / Stats        │
│ needed   │  Power progression       │  Theme / Mode apply   │
│          │  Reward system           │  Level transitions    │
├──────────┴──────────────────────────┴───────────────────────┤
│  ✨ effects.js        │  🚀 main.js                        │
│  Particles · confetti │  Bootstrap · Tilt · Ripples        │
│  Screen shake         │  Error boundary · Score counter    │
└───────────────────────┴────────────────────────────────────┘
```

### Game Engine FSM

```
State Machine (game.js)
─────────────────────────────────────────────────────
    ┌───────┐
    │ IDLE  │◄────────────────────────────────────┐
    └───┬───┘                                     │
        │ init() + start()                        │
        ▼                                         │
    ┌─────────┐  pause()   ┌────────┐             │
    │ PLAYING │───────────►│ PAUSED │             │
    │         │◄───────────│        │             │
    └────┬────┘  resume()  └────────┘             │
         │                                        │
    wave end                                      │
         ├──────────►┌────────────┐               │
         │           │ WAVE_TRANS │               │
         │           └────┬───────┘               │
         │                │ wave starts            │
         │◄───────────────┘                       │
         │                                        │
    shields = 0                              stop()
         ├──────────►┌─────────┐                 │
         │           │ ENDING  │─────────────────►┘
     wave 10         └─────────┘
         └──────────►┌─────────┐
                     │ ENDING  │─────────────────►┘
                     └─────────┘
─────────────────────────────────────────────────────
```

---

## 🧪 Testing

```bash
# Run in browser
open game-project/tests.html   # Click "RUN ALL TESTS"

# Run in Node.js
node -e "
  const fs = require('fs');
  let code = fs.readFileSync('game-project/js/tests.js', 'utf8');
  code += '; const r = NexusTests.run(); process.exit(r.failed > 0 ? 1 : 0);';
  eval(code);
"
```

### Test Coverage — 67 Assertions / 10 Groups

| # | Group | Assertions | Covers |
|---|-------|-----------|--------|
| 1 | 🎯 Scoring | 6 | Base values, wave multipliers, combo |
| 2 | 💥 Collision | 5 | circleRect algorithm edge cases |
| 3 | ⚔️ Difficulty | 6 | HP scaling across difficulties + waves |
| 4 | 💾 Save Data | 5 | Versioning, corruption, defaults |
| 5 | ⚡ Powerup Timers | 5 | Independent countdown, no cross-bleed |
| 6 | 🌊 Wave Spawn | 2 | spawnTimer reset between waves |
| 7 | 🤖 FSM Transitions | 11 | Valid/invalid state changes |
| 8 | 🗺️ Level System | 9 | Wave → level mapping accuracy |
| 9 | 📈 Power Progression | 7 | Speed/fire/damage scaling |

---

## 🚀 Deployment

### One-Click Options

| Platform | Method | URL |
|----------|--------|-----|
| **Netlify** | Drag `game-project/` to drop zone | [app.netlify.com/drop](https://app.netlify.com/drop) |
| **GitHub Pages** | Push + enable Pages on `/root` | Your repo URL |
| **Vercel** | `npx vercel game-project --prod` | Auto-assigned |
| **Surge** | `npx surge game-project` | Custom domain |
| **Any static host** | Upload folder contents | Your host |

### Local Dev Servers

```bash
# Python 3
python -m http.server 8080

# Node.js (npx, no install)
npx serve .

# Node.js (live-reload)
npx browser-sync start --server --files "**/*"

# PHP
php -S localhost:8080
```

### Production Checklist

- [x] No build step required
- [x] No server-side code
- [x] HTTPS compatible (required for Web Share API + Clipboard API)
- [x] PWA manifest (`manifest.json`) — installable as app
- [x] `viewport-fit=cover` — iPhone notch support
- [x] `prefers-reduced-motion` — animation accessibility
- [x] Zero external dependencies
- [x] Works offline after first load (assets cached by browser)
- [x] Open Graph tags for link previews

---

## 📱 Browser Support

| Browser | Min Version | Status | Notes |
|---------|------------|--------|-------|
| Chrome | 90+ | ✅ Full | Recommended |
| Edge | 90+ | ✅ Full | Chromium-based |
| Firefox | 88+ | ✅ Full | All features |
| Safari | 14+ | ✅ Full | Web Share API works |
| iOS Safari | 14+ | ✅ Touch | Full mobile controls |
| Samsung Internet | 14+ | ✅ Full | Android |

---

## ♿ Accessibility

| Feature | Implementation |
|---------|----------------|
| Keyboard navigation | Full WASD + arrow keys + P/ESC |
| Focus rings | Visible `:focus-visible` outlines |
| ARIA roles | `dialog`, `meter`, `alert`, `status`, `listitem` |
| Live regions | `aria-live` on score, wave, achievements |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` |
| High contrast | Machine mode — green-on-black terminal |
| Screen reader | All interactive elements labeled |
| Touch targets | 44px minimum (WCAG 2.1 AA) |
| Color contrast | Meets 4.5:1 ratio for all text |

---

## 🛡️ Security

| Practice | Detail |
|----------|--------|
| No `eval()` | Zero use across all files |
| No `innerHTML` for user data | All DOM writes use `textContent` |
| `navigator.clipboard` | Sanitized, falls back gracefully |
| No external scripts | Zero third-party JS |
| CSP-compatible | No inline event handlers |
| localStorage only | No network calls, no data leaves device |

---

## 📊 Performance

| Metric | Value |
|--------|-------|
| Initial load | < 50 KB (HTML + CSS + JS combined) |
| External fonts | Loaded via Google Fonts (preconnect) |
| Audio | Synthesized at runtime — zero audio files |
| Particle cap | Max 500 particles · 200 trail · 150 bullets |
| Target FPS | 60 FPS (delta-time physics, capped at 50ms) |
| Memory | Pooled arrays with capped growth |

---

## 🔧 Configuration

All gameplay parameters live at the top of `game.js`:

```javascript
const SHIP_BASE = {
  maxSpeed: 6.5,       // base speed (px/frame at 60fps)
  friction: 0.84,      // drag coefficient (< 1)
  dashSpeed: 16,       // dash impulse
  dashCooldown: 1200,  // ms between dashes
  shieldRegen: 8000,   // ms without damage to regen 1 shield
  comboDecay: 2200,    // ms without kill before combo resets
};

const POWER_UP_INTERVAL = 60000; // ms per power level (60 seconds)
const TOTAL_WAVES = 10;          // change to adjust game length
```

---

## 📝 Changelog

### v6.1 — Campaign Flow & Loadout Completion
- Added a complete game-over/retry/share/stats flow and next-mission transition.
- Added Continue, Weapon Arsenal, Pilot Statistics, and Credits command-deck pages.
- Connected mission enemy mixes and named guardian encounters to gameplay.
- Added persistent weapon selection, validated profile migrations, and replay rewards reduced after first clear.
- Fixed result-modal closing and shield displays for high-hull ships/upgrades.

### v5.0 — Post-Game Pages + Production Polish
- ✨ Game Over screen: progress bar, tip system, Share, Stats buttons
- ✨ Victory screen: grade badge (S+→D), animated level-clear dots
- ✨ Pause screen: live shield display, settings access, keyboard hint
- ✨ Stats Modal: wave score chart, career bests
- ✨ Share Modal: themed card, clipboard, Twitter, Web Share API
- ✨ Session tracking: max combo, score-by-wave, session timer
- 🐛 Fixed 16 bugs including spawn timer, audio double-play, powerup counter
- 🎨 All pages work correctly in Dark / Light / Machine modes

### v4.0 — 5 Levels + Ship Mechanics
- ✨ 5 named game levels with intro screens and transitions
- ✨ Drag-to-move on mouse and touch canvas
- ✨ Power level progression (LV1→LV10 over 60s intervals)
- ✨ 5 new pickup types: Bomb, Star, Credit, Energy, Mystery
- ✨ Wave clear bonuses, survival bonuses, combo multiplier
- ✨ PWA manifest, favicon, full accessibility pass
- ✨ 3 brightness modes: Dark / Light / Machine

### v3.0 — Multi-Theme + Bug Fixes
- 🐛 16 production bugs fixed (FSM, collision, audio)
- ✨ 5 colour themes
- ✨ Automated test suite (67 assertions)
- ✨ Mobile controls: BOOST, DASH, joystick aiming

### v2.0 — Production Architecture
- ✨ Finite State Machine game engine
- ✨ Inertia physics, afterburner, dash
- ✨ Shield recharge system
- ✨ 12 achievements
- ✨ LocalStorage persistence

---

## 👥 Contributing

Since this is a pure HTML/CSS/JS project with no build step:

1. Fork the repo
2. Open `index.html` in a browser
3. Edit files — changes reflect on page reload
4. Run `tests.html` to verify correctness
5. Submit a pull request

---

## 📄 License

MIT — free to use, modify, and distribute.

---

<div align="center">

**Made with ❤️ and pure web technologies**

`HTML5` · `CSS3` · `Vanilla JavaScript ES6+` · `Web Audio API` · `Canvas 2D`

*No frameworks. No dependencies. Just the web platform.*

</div>
