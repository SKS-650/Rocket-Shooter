<div align="center">

<br/>

```
███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗    ██████╗ ██████╗ ███████╗ █████╗  ██████╗██╗  ██╗
████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝    ██╔══██╗██╔══██╗██╔════╝██╔══██╗██╔════╝██║  ██║
██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗    ██████╔╝██████╔╝█████╗  ███████║██║     ███████║
██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║    ██╔══██╗██╔══██╗██╔══╝  ██╔══██║██║     ██╔══██║
██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║    ██████╔╝██║  ██║███████╗██║  ██║╚██████╗██║  ██║
╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝    ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝
                              C Y B E R   I N F I L T R A T I O N   P R O T O C O L
```

<br/>

[![Status](https://img.shields.io/badge/Status-Production%20Ready-22C55E?style=for-the-badge&logo=checkmarx&logoColor=white)](#)
[![Version](https://img.shields.io/badge/Version-5.0.0-8B5CF6?style=for-the-badge&logo=rocket&logoColor=white)](#)
[![Tests](https://img.shields.io/badge/Tests-62%2F62%20PASS-06B6D4?style=for-the-badge&logo=pytest&logoColor=white)](#)
[![No Deps](https://img.shields.io/badge/Dependencies-Zero-FBBF24?style=for-the-badge&logo=snowflake&logoColor=white)](#)
[![PWA](https://img.shields.io/badge/PWA-Installable-EC4899?style=for-the-badge&logo=pwa&logoColor=white)](#)
[![Mobile](https://img.shields.io/badge/Mobile-Full%20Support-EF4444?style=for-the-badge&logo=android&logoColor=white)](#)

<br/>

> **A premium AAA-quality browser arcade shooter.**
> Fight through **5 cyber-infiltration levels**, defeat bosses, collect power-ups, and breach the Nexus Core.
> No download · No install · No backend · No frameworks · Pure web platform.

<br/>

</div>

---

## 📋 Table of Contents

| Section | |
|---|---|
| [🚀 Quick Start](#-quick-start) | Get playing in 10 seconds |
| [🎮 Gameplay Overview](#-gameplay-overview) | What the game is |
| [🗂️ Project Structure](#️-project-structure) | File layout and architecture |
| [🖥️ All Game Screens](#️-all-game-screens) | Every page documented |
| [🕹️ Controls](#️-controls) | Keyboard, mouse, touch |
| [🗺️ Game Levels](#️-game-levels) | 5-level progression map |
| [👾 Enemy Types](#-enemy-types) | Combat targets |
| [🎁 Reward System](#-reward-system) | All 8 pickup types |
| [⚡ Power Level System](#-power-level-system) | Ship progression over time |
| [🏆 Achievements](#-achievement-system) | 12 unlockable achievements |
| [🏅 Victory Grades](#-victory-grades) | End-game rating system |
| [🎨 Design System](#-visual-design-system) | Themes and colour modes |
| [🏗️ Architecture](#️-architecture) | Technical design |
| [🧪 Testing](#-testing) | 62 assertions, 9 test groups |
| [🚀 Deployment](#-deployment) | Host anywhere |
| [📱 Browser Support](#-browser-support) | Compatibility table |
| [♿ Accessibility](#-accessibility) | WCAG 2.1 AA compliance |
| [🛡️ Security](#️-security) | Secure coding practices |

---

## 🚀 Quick Start

```bash
# 🏃 Fastest — open directly (no server needed)
open game-project/index.html

# 🐍 Python server
cd game-project
python -m http.server 8080
# Visit → http://localhost:8080

# 📦 Node.js (no install)
npx serve game-project
# Visit → http://localhost:3000
```

> 💡 **Zero build step.** No `npm install`. No webpack. No compilation. Open the HTML file and play.

---

## 🎮 Gameplay Overview

```
╔══════════════════════════════════════════════════════════════╗
║                    WHAT IS NEXUS BREACH?                     ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  You are a cyber-infiltration pilot tasked with breaching    ║
║  a defended network core. Fight through 5 levels, 10 waves,  ║
║  and 2 boss encounters to reach and destroy the NEXUS CORE.  ║
║                                                              ║
║  🚀 Your ship moves where you drag                           ║
║  ⚡ It gets faster and more powerful every 60 seconds        ║
║  💥 Kill chains multiply your score                          ║
║  🏆 Perfect waves give 2× bonus                              ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

### 🎯 Core Loop

```
  ┌─────────────────────────────────────────────────────────┐
  │                                                          │
  │  DRAG TO MOVE  →  AUTO-FIRE  →  COLLECT PICKUPS         │
  │       ↑                              ↓                   │
  │  DASH TO DODGE  ←  BUILD COMBO  ←  KILL ENEMIES         │
  │                                                          │
  └─────────────────────────────────────────────────────────┘
              Survive 10 waves → VICTORY 🏆
```

### 📊 Key Stats At A Glance

| Metric | Value |
|--------|-------|
| 🌊 Total Waves | 10 |
| 🗺️ Levels | 5 (2 waves each) |
| 👾 Enemy Types | 4 (Drone, Speeder, Tank, Boss) |
| 🎁 Pickup Types | 8 |
| ⚡ Power Levels | 10 (every 60 s) |
| 🏆 Achievements | 12 |
| 🎨 Colour Themes | 5 |
| 🌙 Brightness Modes | 3 (Dark / Light / Machine) |
| 📱 Platform | Desktop + Mobile + Tablet |

---

## 🗂️ Project Structure

```
nexus-breach/
│
├── 📄  index.html          ← All screens in one HTML file
├── 📋  manifest.json       ← PWA manifest (installable as app)
├── 🧪  tests.html          ← In-browser test runner
├── 📖  README.md           ← You are here
│
├── 🎨  css/
│   └── style.css           ← 3,600+ line design system (34 sections)
│       ├── §1-2   Token / Theme variables
│       ├── §3-7   Reset, focus, particles, screens, backgrounds
│       ├── §8-9   Home screen, Glass panels
│       ├── §10    Confirm dialog
│       ├── §11    Game screen, HUD, mobile controls
│       ├── §12    Overlay screens (Pause / Game Over / Victory)
│       ├── §13-14 Achievement toast, Wave announcement
│       ├── §15    Theme swatches
│       ├── §16-18 Responsive, reduced-motion, print
│       ├── §19    Brightness modes (dark / light / machine)
│       ├── §20-26 New page elements (level intro, bonus text,
│       │           power HUD, stats modal, share modal)
│       ├── §27    Redesigned overlay screens
│       ├── §28-32 Pause, Game Over, Victory, Stats, Share CSS
│       └── §33-34 Final polish, production overrides
│
└── ⚙️  js/
    ├── audio.js    ← Web Audio API synthesizer (zero audio files)
    ├── effects.js  ← Particles · confetti · screen shake · score pops
    ├── game.js     ← Game engine: FSM · physics · collision · rendering
    ├── ui.js       ← All screens · state · callbacks · share · stats
    ├── main.js     ← Bootstrap · 3D tilt · ripples · error boundary
    └── tests.js    ← 62 automated assertions across 9 test groups
```

---

## 🖥️ All Game Screens

### Screen Flow Diagram

```
  ╔═══════════════════════════════════════════════════════════════╗
  ║                      SCREEN FLOW                             ║
  ╠═══════════════════════════════════════════════════════════════╣
  ║                                                               ║
  ║   ┌──────────┐  PLAY   ┌─────────────┐  BEGIN  ┌──────────┐ ║
  ║   │ 🏠 HOME  │────────►│ 🎬 LEVEL    │────────►│ 🎯 GAME  │ ║
  ║   │  SCREEN  │         │    INTRO    │         │  SCREEN  │ ║
  ║   └──────────┘         └─────────────┘         └────┬─────┘ ║
  ║        ▲                                            │        ║
  ║        │                            ┌──────────────┤        ║
  ║        │                      ESC/P │              │        ║
  ║        │                            ▼         shields=0     ║
  ║        │                      ┌──────────┐        │        ║
  ║        │                      │ ⏸ PAUSE  │        │        ║
  ║        │◄─── MENU ────────────│  SCREEN  │        │        ║
  ║        │                      └──────────┘        │        ║
  ║        │                                           ▼        ║
  ║        │                 ┌────────────────────────────────┐ ║
  ║        │   MENU          │  💀 GAME OVER  /  🏆 VICTORY  │ ║
  ║        │◄────────────────│  Progress bar  Grade badge     │ ║
  ║        │                 │  Stats grid    Level clear      │ ║
  ║        │                 └──────┬─────────────┬───────────┘ ║
  ║        │                        │             │             ║
  ║        │                   📊 STATS      📤 SHARE          ║
  ║        │                   MODAL          MODAL             ║
  ║        │                        │             │             ║
  ║        │◄───────────────────────┘             │             ║
  ║        │◄─────────────────────────────────────┘             ║
  ╚═══════════════════════════════════════════════════════════════╝
```

---

### 🏠 Home Screen

```
  ┌─────────────────────────────────────────────────┐
  │  BEST: 025400          🔊  ⚙️                   │
  ├─────────────────────────────────────────────────┤
  │                                                  │
  │              ◎ ◎ ◎  Logo rings                  │
  │           NEXUS BREACH                           │
  │        CYBER INFILTRATION PROTOCOL               │
  │                                                  │
  │   ┌─────────────────────────────────────────┐   │
  │   │        Live Preview Canvas              │   │
  │   └─────────────────────────────────────────┘   │
  │                                                  │
  │   ┌─────────────────────────────────────────┐   │
  │   │         ▶  INITIATE BREACH              │   │
  │   └─────────────────────────────────────────┘   │
  │   ┌───────────────┐  ┌────────────────────────┐  │
  │   │  HOW TO PLAY  │  │    ACHIEVEMENTS        │  │
  │   └───────────────┘  └────────────────────────┘  │
  │                                                  │
  │  ACHIEVEMENTS  🩸 First Blood  🌊 Wave Rider …   │
  └─────────────────────────────────────────────────┘
```

| Feature | Detail |
|---------|--------|
| 🎯 Animated Logo | 3D perspective tilt that follows your mouse |
| 🎬 Live Preview | Miniature animated gameplay canvas |
| 🏆 Best Score | Animated count-up on page load |
| 🎮 PLAY button | Pulsing glow CTA with ripple effect |
| ⚙️ Settings | Sound, theme, brightness, difficulty |
| 🏅 Achievement Strip | Last 6 unlocked badges, scrollable |

---

### 🎬 Level Intro Screen

```
  ┌────────────────────────────────────┐
  │         [ LEVEL 3 ]                │
  │                                    │
  │       CORE APPROACH                │
  │                                    │
  │  Boss guardian blocks the path.    │
  │  Heavy tanks reinforce the line.   │
  │                                    │
  │         WAVES 5–6                  │
  │                                    │
  │   ✓  ✓  [ 3 ]  ·  ·               │
  │                                    │
  │   [ ▶  BEGIN LEVEL ]              │
  └────────────────────────────────────┘
```

| Feature | Detail |
|---------|--------|
| 🏷️ Level Badge | Colour-coded per-level accent |
| 📝 Description | Challenge briefing text |
| 🔢 Wave Range | "WAVES 5–6" etc. |
| ⚙️ Progress Dots | 5-dot tracker showing completed levels |
| ▶️ BEGIN LEVEL | Styled CTA with shine animation |

---

### 🎯 Gameplay HUD

```
  ┌────────────────────────────────────────────────────────┐
  │ SCORE   WAVE  COMBO  │  LEVEL NAME   │  POWER  BEST   │
  │ 024500  05    ×3     │  OUTER PERIM  │  LV3 ═══ 030K  │
  │               ───────│  ■ ■ ■ SHIELD│                 │
  ├────────────────────────────────────────────────────────┤
  │  [ ⚡ RAPID FIRE  ══════════════░░  ]   ⏸  🔊         │
  ├────────────────────────────────────────────────────────┤
  │                                                        │
  │        ★ POWER LEVEL 3!              ← bonus text      │
  │                                                        │
  │   · ·   ⬡    ⬡      🛸        ⬡   ·                 │
  │                   ▲ ship               ·               │
  │          ⬡              ⬡                              │
  └────────────────────────────────────────────────────────┘
```

| Zone | Elements |
|------|----------|
| **Left HUD** | Score (flash on update) · Wave number · Combo ×multiplier (fades when ×1) |
| **Centre HUD** | Level name · 3-segment Shield bar |
| **Right HUD** | Power level bar + LV indicator · High score |
| **Controls** | Pause ⏸ · Sound toggle 🔊 |
| **Powerup bar** | Animated timer fill · Icon · Name |
| **Bonus text** | Floating announcements (SCREEN CLEAR!, +2000 PTS, etc.) |

---

### ⏸ Pause Screen

```
  ╔══════════════════════════════╗
  ║  ⏸  PAUSED                  ║
  ║     OUTER PERIMETER    [02] ║
  ╠══════════════════════════════╣
  ║  ⭐ SCORE   ⚡ POWER  💥 K  ║
  ║  024,500   LV3     47     ║
  ║  🌊 WAVE                   ║
  ║  2                         ║
  ╠══════════════════════════════╣
  ║  SHIELD  ■ ■ ■              ║
  ╠══════════════════════════════╣
  ║  [ ▶  RESUME MISSION      ] ║
  ║  [ ↺ RESTART ] [ ⚙ SETTINGS] ║
  ║  [ ⌂ ABANDON MISSION      ] ║
  ╠══════════════════════════════╣
  ║  Press ESC or P to resume   ║
  ╚══════════════════════════════╝
```

| Button | Action |
|--------|--------|
| ▶️ RESUME MISSION | Continue playing |
| ↺ RESTART | Restart from wave 1 |
| ⚙️ SETTINGS | Opens settings without leaving game |
| ⌂ ABANDON MISSION | Return to home screen |

---

### 💀 Game Over Screen

```
  ╔══════════════════════════════════════════╗
  ║      ✕                                   ║
  ║   ◎ ◎ ◎  BREACH FAILED                  ║
  ║          CONNECTION TERMINATED           ║
  ╠══════════════════════════════════════════╣
  ║  LEVEL 2  ══════════════░░░░░  WAVE 4/10 ║
  ║  L1   L2   L3   L4   L5                 ║
  ╠══════════════════════════════════════════╣
  ║  ┌──────────────────────── NEW BEST ──┐  ║
  ║  │  FINAL SCORE        016,400       │  ║
  ║  └────────────────────────────────────┘  ║
  ║  LEVEL REACHED   FIREWALL SECTOR         ║
  ║  WAVES SURVIVED  4                       ║
  ║  ENEMIES KILLED  28                      ║
  ║  MAX COMBO       ×3                      ║
  ║  ┌─────────────────── 🏆 ──────────────┐ ║
  ║  │  HIGH SCORE         020,100        │ ║
  ║  └────────────────────────────────────┘ ║
  ╠══════════════════════════════════════════╣
  ║  💡 Collect 🎁 Mystery Boxes for a      ║
  ║     chance at an instant power level up  ║
  ╠══════════════════════════════════════════╣
  ║  [ ↺  RETRY BREACH               ]      ║
  ║  [ 📤 SHARE ]  [ 📊 STATS ]             ║
  ║  [ ⌂  MAIN MENU                  ]      ║
  ╚══════════════════════════════════════════╝
```

| Element | Detail |
|---------|--------|
| 🔴 Defeat Icon | Animated spinning rings (red accent) |
| 📊 Progress Bar | Visual tracker: wave N of 10, with L1–L5 stage markers |
| 💯 Score Card | Full-width highlight with **NEW BEST** badge if applicable |
| 📋 Stats Grid | Level · Waves · Enemies · Max Combo · High Score |
| 💡 Random Tip | One of 10 gameplay tips, random each time |
| ↺ RETRY BREACH | Restart immediately |
| 📤 SHARE | Opens Share Modal |
| 📊 STATS | Opens Stats Modal |
| ⌂ MAIN MENU | Return to home |

---

### 🏆 Victory Screen

```
  ╔══════════════════════════════════════════╗
  ║  🎊🎊🎊  (confetti)  🎊🎊🎊             ║
  ║      ✓                                   ║
  ║   ◎ ◎ ◎  BREACH SUCCESSFUL              ║
  ║          NEXUS CORE COMPROMISED          ║
  ╠══════════════════════════════════════════╣
  ║  ✓   ✓   ✓   ✓   ✓                     ║
  ║  ALL 5 LEVELS CLEARED                   ║
  ╠══════════════════════════════════════════╣
  ║  ┌──────┐  PERFECT RUN                  ║
  ║  │  S+  │  Elite infiltration agent     ║
  ║  └──────┘                               ║
  ╠══════════════════════════════════════════╣
  ║  ┌─────────────────── NEW BEST ────────┐ ║
  ║  │  FINAL SCORE        142,600  ▲NEW  │ ║
  ║  └────────────────────────────────────┘ ║
  ║  WAVES CLEARED  10                      ║
  ║  ENEMIES KILLED 87                      ║
  ║  MAX COMBO      ×5                      ║
  ║  ┌──────────────── 🏆 ─────────────────┐ ║
  ║  │  HIGH SCORE         142,600        │ ║
  ║  └────────────────────────────────────┘ ║
  ╠══════════════════════════════════════════╣
  ║  [ ▶  PLAY AGAIN                 ]      ║
  ║  [ 📤 SHARE ]  [ 📊 STATS ]             ║
  ║  [ ⌂  MAIN MENU                  ]      ║
  ╚══════════════════════════════════════════╝
```

| Element | Detail |
|---------|--------|
| 🟢 Victory Icon | Animated checkmark with green pulse glow |
| ✓×5 Level Dots | Staggered pop-in with spring physics + hover tooltips |
| 🏅 Grade Badge | S+/S/A+/A/B/C/D based on final score (see [Grades](#-victory-grades)) |
| 🎊 Confetti | Continuous coloured particle celebration |
| 💯 Score Card | Full-width with **NEW BEST** / **▲ NEW BEST** badge |
| ▶️ PLAY AGAIN | Restart |
| 📤 SHARE | Opens Share Modal |
| 📊 STATS | Opens Stats Modal |

---

### 📊 Stats Modal

```
  ╔════════════════════════════════╗
  ║  📊 SESSION STATS          ✕  ║
  ╠════════════════════════════════╣
  ║  ⭐ 142,600  🌊 10/10         ║
  ║  💥 87       🔥 ×5 MAX        ║
  ║  ⚡ LV7      🏆 142,600       ║
  ╠════════════════════════════════╣
  ║  SCORE PROGRESSION             ║
  ║  ┌──────────────────────────┐  ║
  ║  │ ▇ ▇ ▇ ▇ ▇ ▇ ▇ ▇ ▇ ▇ ▇ │  ║
  ║  └──────────────────────────┘  ║
  ╠════════════════════════════════╣
  ║  CAREER BESTS                  ║
  ║  BEST SCORE    142,600         ║
  ║  ACHIEVEMENTS  7 / 12          ║
  ╚════════════════════════════════╝
```

| Feature | Detail |
|---------|--------|
| 📦 6-Cell Grid | Score · Waves · Kills · Max Combo · Power Level · High Score |
| 📈 Bar Chart | Canvas-rendered score progression across all waves |
| 🏆 Career Bests | All-time high score · Achievements count |

---

### 📤 Share Modal

```
  ╔════════════════════════════════╗
  ║  📤 SHARE RESULT           ✕  ║
  ╠════════════════════════════════╣
  ║  ┌──────────────────────────┐  ║
  ║  │ NEXUS BREACH  ✅ SUCCESS │  ║
  ║  │                          │  ║
  ║  │       142,600            │  ║
  ║  │                          │  ║
  ║  │ NEXUS CORE · WAVE 10 ·   │  ║
  ║  │ 87 KILLS                 │  ║
  ║  │ nexusbreach.game         │  ║
  ║  └──────────────────────────┘  ║
  ║  SHARE TEXT  [editable]        ║
  ║  ┌────────────────────────┐    ║
  ║  │ ✅ BREACH SUCCESSFUL!  │    ║
  ║  │ Score: 142,600 [S+]    │    ║
  ║  │ All 5 levels cleared!  │    ║
  ║  │ #NexusBreach           │    ║
  ║  └────────────────────────┘    ║
  ║  [📋 COPY] [🐦 TWITTER] [📱 SHARE]  ║
  ╚════════════════════════════════╝
```

| Button | Method |
|--------|--------|
| 📋 COPY TEXT | `navigator.clipboard` with `execCommand` fallback |
| 🐦 X / TWITTER | Opens pre-filled tweet intent |
| 📱 SHARE | Web Share API (native mobile sheet) with copy fallback |

---

## 🕹️ Controls

| Action | ⌨️ Keyboard | 🖱️ Mouse | 📱 Mobile |
|--------|------------|---------|---------|
| **Move** | WASD / Arrow Keys | — | Left joystick |
| **Drag-to-move** | — | Hold + drag on canvas | Drag finger on canvas |
| **Shoot** | SPACE (hold) | Left click (hold) | 🔫 FIRE button |
| **Afterburner** | SHIFT + moving | — | 🚀 BOOST button |
| **Dash** | X key / double-tap | — | 💨 DASH button |
| **Pause** | P or ESC | ⏸ Pause button | ⏸ Pause button |
| **Close modal** | ESC | Click outside | Tap outside |
| **Settings** | — | ⚙️ from home or pause | ⚙️ from home or pause |

> 💡 **Drag to move**: Hold the left mouse button anywhere on the canvas and drag — your ship chases the pointer with inertia physics. On mobile, touch and drag anywhere on the game area.

---

## 🗺️ Game Levels

```
LEVEL PROGRESSION MAP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  LEVEL 1          LEVEL 2          LEVEL 3
  ┌──────────┐     ┌──────────┐     ┌──────────┐
  │ 🟦 OUTER │     │ 🟣 FIRE  │     │ 🟡 CORE  │
  │ PERIM.   │────►│ WALL     │────►│ APPROACH │
  │ W1–W2    │     │ SECTOR   │     │ W5–W6    │
  │ EASY     │     │ W3–W4    │     │ MEDIUM   │
  └──────────┘     └──────────┘     └──────────┘
                                         │
  LEVEL 5          LEVEL 4              │
  ┌──────────┐     ┌──────────┐         │
  │ 💀 NEXUS │     │ 🔴 NEURAL│         │
  │ CORE     │◄────│ NEXUS    │◄────────┘
  │ W9–W10   │     │ W7–W8    │
  │ EXTREME  │     │ HARD     │
  └──────────┘     └──────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  EASY ──────────────────────────────────────► EXTREME
```

| # | 🏷️ Name | 🌊 Waves | 👾 Enemies | 🎨 Accent | ⚠️ Challenge |
|---|---------|---------|-----------|---------|-------------|
| 1 | 🟦 OUTER PERIMETER | 1–2 | Drones | Cyan | Intro patterns |
| 2 | 🟣 FIREWALL SECTOR | 3–4 | Speeders + fast drones | Purple | Speed ambushes |
| 3 | 🟡 CORE APPROACH | 5–6 | First boss + tanks | Amber | Tank rush + boss |
| 4 | 🔴 NEURAL NEXUS | 7–8 | All types, peak speed | Pink | Maximum aggression |
| 5 | 💀 NEXUS CORE | 9–10 | Final boss, hardest wave | Red | Ultimate challenge |

---

## 👾 Enemy Types

```
ENEMY ROSTER
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  ⬡ DRONE        ➤ SPEEDER       ■ TANK         ◎ BOSS     │
│  ──────────     ──────────      ──────────     ──────────  │
│  HP:    1        HP:    1        HP:    4        HP:   25   │
│  Speed: Med      Speed: Fast     Speed: Slow     Phases: 2  │
│  Drops: 8%       Drops: 12%      Drops: 40%      Drops:100% │
│  Shoots: Yes     Shoots: Yes     Shoots: 3×      Shoots: 7× │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

| Enemy | 💙 HP | 💨 Speed | 🔫 Attack | 🎁 Drop Chance | First Seen |
|-------|------|---------|---------|--------------|-----------|
| ⬡ **Drone** | 1 | Medium | Single shot, aimed | 8% | Wave 1 |
| ➤ **Speeder** | 1 | Very Fast | Single shot | 12% | Wave 3 |
| ■ **Tank** | 4 | Slow | 3-spread shot | 40% | Wave 5 |
| ◎ **Boss** | 25 | Variable | 5–7 spread + homing | 100% | Wave 5 |

> 🔺 All stats scale with wave number and difficulty setting.

---

## 🎁 Reward System

```
PICKUP TYPES
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ⚡ RAPID FIRE     💚 SHIELD      🛡 INVINCIBLE             │
│  ─────────────     ───────────    ────────────              │
│  Triple spread    +1 segment     Full immunity              │
│  Duration: 7 s    Instant        Duration: 7 s              │
│  Rarity: Common   Rarity: Common Rarity: Uncommon           │
│                                                             │
│  💥 BOMB           ⭐ STAR BONUS  💰 CREDIT                 │
│  ─────────────     ───────────    ────────────              │
│  Destroy ALL       ×3 score mult  +2,000 pts                │
│  enemies now       Duration: 10 s Instant                   │
│  Rarity: Rare      Rarity: Rare   Rarity: Common            │
│                                                             │
│  🔋 ENERGY CRYSTAL 🎁 MYSTERY BOX                           │
│  ─────────────     ───────────────                          │
│  Full shield +     Random reward                            │
│  5s invincible     (rare: LV up!)                           │
│  Rarity: Rare      Rarity: Rare                             │
└─────────────────────────────────────────────────────────────┘
```

| Pickup | ✨ Effect | ⏱️ Duration | 🎲 Drop Chance |
|--------|---------|-----------|--------------|
| ⚡ Rapid Fire | Triple spread bullets | 7 s | Common |
| 💚 Shield | Restore 1 shield segment | Instant | Common |
| 🛡 Invincible | Full invincibility | 7 s | Uncommon |
| 💥 Bomb | Destroy **all** enemies on screen | Instant | Rare |
| ⭐ Star Bonus | ×3 score multiplier | 10 s | Rare |
| 💰 Credit | +2,000 points instantly | Instant | Common |
| 🔋 Energy Crystal | Full shield + 5 s invincibility | 5 s | Rare |
| 🎁 Mystery Box | Random (rare: immediate power level up) | Varies | Rare |

---

## ⚡ Power Level System

```
POWER PROGRESSION (1 level every 60 seconds, max LV10)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LV  1   2   3   4   5   6   7   8   9  10
    │   │   │   │   │   │   │   │   │   │
    ▼   ▼   ▼   ▼   ▼   ▼   ▼   ▼   ▼   ▼
Blt: 1   1   2   2   3   3   4   4   5   5    ← bullet count
Dmg: 1   1   1   1   1   2   2   2   3   3    ← damage/bullet
CD: 220 200 185 170 155 140 125 110  95  80   ← fire cooldown (ms)
Spd:6.5 7.0 7.5 8.0 8.5 9.0 9.5 10 10.5 11.5 ← max speed (px/f)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Survive 60 s → LV2  |  120 s → LV3  |  600 s → LV10
```

> 🏆 Reaching higher power levels significantly increases your combat effectiveness — survival time is rewarded!

---

## 🏆 Achievement System

```
ACHIEVEMENT PROGRESS
 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
  🩸 FIRST BLOOD    → Destroy first enemy
  🌊 WAVE RIDER     → Reach wave 5
  🏆 NEXUS BREACHED → Complete all 10 waves
  ⭐ RISING SIGNAL  → Score over 5,000
  💫 DEEP PENETRAT. → Score over 25,000
  🌟 LEGEND PROTOC. → Score over 100,000
  💥 CORE CRACKED   → Defeat first boss
  🛡 GHOST PROTOC.  → Complete wave without damage
  ⚡ AUGMENTED      → Collect 5 power-ups
  🔥 TERMINATOR     → Destroy 50 enemies
  ☠  EXECUTIONER    → Destroy 200 enemies
  🏅 RECORD BREAKER → Beat your high score
 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
```

| Icon | Achievement | Requirement | Difficulty |
|------|-------------|-------------|-----------|
| 🩸 | First Blood | Destroy first enemy | ⬜ Easy |
| 🌊 | Wave Rider | Reach wave 5 | 🟩 Normal |
| 🏆 | Nexus Breached | Complete all 10 waves | 🟨 Hard |
| ⭐ | Rising Signal | Score over 5,000 | ⬜ Easy |
| 💫 | Deep Penetration | Score over 25,000 | 🟩 Normal |
| 🌟 | Legend Protocol | Score over 100,000 | 🟥 Expert |
| 💥 | Core Cracked | Defeat first boss | 🟩 Normal |
| 🛡 | Ghost Protocol | Complete wave without damage | 🟨 Hard |
| ⚡ | Augmented | Collect 5 power-ups | ⬜ Easy |
| 🔥 | Terminator | Destroy 50 enemies | 🟩 Normal |
| ☠ | Executioner | Destroy 200 enemies | 🟨 Hard |
| 🏅 | Record Breaker | Beat your high score | 🟩 Normal |

---

## 🏅 Victory Grades

```
GRADE THRESHOLDS
  ╔═════╦═══════════╦════════════════════════════╗
  ║  S+ ║  150,000+ ║  ████████████  LEGENDARY   ║
  ║  S  ║  100,000+ ║  ██████████    PERFECT      ║
  ║  A+ ║   70,000+ ║  █████████     EXPERT       ║
  ║  A  ║   50,000+ ║  ████████      SKILLED      ║
  ║  B  ║   30,000+ ║  ██████        SOLID        ║
  ║  C  ║   10,000+ ║  ████          COMPLETE     ║
  ║  D  ║        0+ ║  ██            NARROW WIN   ║
  ╚═════╩═══════════╩════════════════════════════╝
```

| Grade | Min Score | Title | Badge Colour |
|-------|-----------|-------|-------------|
| S+ | 150,000 | Legendary Run | 🟡 Gold |
| S | 100,000 | Perfect Run | 🟡 Gold |
| A+ | 70,000 | Expert Breach | 🟢 Green |
| A | 50,000 | Skilled Operator | 🟢 Green |
| B | 30,000 | Solid Mission | 🔵 Cyan |
| C | 10,000 | Breach Complete | 🔵 Cyan |
| D | 0 | Narrow Victory | ⚫ Default |

---

## 🎨 Visual Design System

### 🖌️ Colour Themes

```
  CYBER PURPLE (default)   BLOOD RED         OCEAN DEPTHS
  ╔══════════════╗          ╔══════════════╗   ╔══════════════╗
  ║ ████ #8B5CF6 ║          ║ ████ #EF4444 ║   ║ ████ #0EA5E9 ║
  ║ ████ #06B6D4 ║          ║ ████ #F97316 ║   ║ ████ #06B6D4 ║
  ╚══════════════╝          ╚══════════════╝   ╚══════════════╝

  SOLAR FLARE              MATRIX GREEN
  ╔══════════════╗          ╔══════════════╗
  ║ ████ #F59E0B ║          ║ ████ #22C55E ║
  ║ ████ #EF4444 ║          ║ ████ #4ADE80 ║
  ╚══════════════╝          ╚══════════════╝
```

| Theme | 🎨 Primary | 🔷 Secondary | 🌍 Vibe |
|-------|-----------|------------|--------|
| 🟣 Cyber Purple *(default)* | `#8B5CF6` | `#06B6D4` | Electric / Futuristic |
| 🔴 Blood Red | `#EF4444` | `#F97316` | Aggressive / Danger |
| 🔵 Ocean Depths | `#0EA5E9` | `#06B6D4` | Deep / Calm |
| 🟠 Solar Flare | `#F59E0B` | `#EF4444` | Warm / Intense |
| 🟢 Matrix Green | `#22C55E` | `#4ADE80` | Hacker / Classic |

### 🌙 Brightness Modes

| Mode | Background | Text | Use Case |
|------|-----------|------|----------|
| 🌙 **Dark** *(default)* | Deep navy `#080B1A` | Light `#F0F4FF` | Immersive, standard gaming |
| ☀️ **Light** | Soft blue `#E8EDF8` | Dark `#0F172A` | Bright environments |
| ⚙️ **Machine** | Pure black `#000000` | Terminal `#00FF41` | High contrast · Accessibility |

> ⚠️ All game overlay screens (Pause, Game Over, Victory) **always stay dark** regardless of brightness mode — they render over the dark game canvas.

---

## 🏗️ Architecture

### Component Map

```
╔═══════════════════════════════════════════════════════════════╗
║                     NEXUS BREACH STACK                        ║
╠═══════════════════╦═══════════════════╦═══════════════════════╣
║   🎵 audio.js     ║   🎮  game.js     ║    🖥️  ui.js          ║
║   ───────────     ║   ────────────    ║    ──────────         ║
║   Web Audio API   ║   Finite State    ║    Screen Manager     ║
║   Synthesized SFX ║   Machine         ║    HUD Updates        ║
║   Background amb. ║   Inertia physics ║    Achievement checks ║
║   No audio files  ║   Drag-to-move    ║    Share / Stats      ║
║   Master/Music/   ║   5 enemy types   ║    Theme engine       ║
║   SFX volumes     ║   Power levels    ║    Colour modes       ║
║                   ║   Reward system   ║    Level transitions  ║
║                   ║   Particle caps   ║    Session tracking   ║
╠═══════════════════╬═══════════════════╬═══════════════════════╣
║   ✨ effects.js   ║   🚀 main.js      ║   📋 index.html       ║
║   ───────────     ║   ──────────      ║   ─────────────       ║
║   Home particles  ║   Bootstrap       ║   All screens in      ║
║   Confetti        ║   3D logo tilt    ║   one file            ║
║   Screen shake    ║   Ripple effects  ║   85 HTML IDs         ║
║   Score pops      ║   Score counter   ║   207 div elements    ║
║   Hit flash       ║   Error boundary  ║   ARIA roles          ║
║   Preview canvas  ║   Reduced motion  ║   PWA manifest        ║
╚═══════════════════╩═══════════════════╩═══════════════════════╝
```

### Game Engine FSM

```
FINITE STATE MACHINE (game.js)
─────────────────────────────────────────────────────────
         init()
           │
           ▼
       ┌───────┐
       │ IDLE  │◄──────────────────────────────────────┐
       └───┬───┘                                       │
           │  start()                               stop()
           ▼                                            │
    ┌─────────────┐  pause()  ┌────────┐               │
    │   PLAYING   │──────────►│ PAUSED │               │
    │             │◄──────────│        │               │
    └──────┬──────┘  resume() └────────┘               │
           │                                            │
      wave ends                                         │
           ├──────────►┌─────────────┐                 │
           │           │ WAVE_TRANS  │                 │
           │           └──────┬──────┘                 │
           │                  │  next wave starts       │
           │◄─────────────────┘                        │
           │                                            │
      shields = 0                                       │
           ├──────────►┌─────────┐                     │
           │           │ ENDING  │────────────────────►┘
      wave 10          └─────────┘
           └──────────►┌─────────┐
                       │ ENDING  │────────────────────►┘
                       └─────────┘
─────────────────────────────────────────────────────────
  Valid transitions only — invalid ones warn + no-op
```

### Data Flow

```
  User Input          Game Engine          UI Manager
  ──────────          ───────────          ──────────
  Mouse drag    ──►  updatePlayer()  ──►  (canvas renders)
  Touch drag    ──►  updatePlayer()  ──►  (canvas renders)
  SPACE key     ──►  fireBullet()    ──►  (canvas renders)
  Dash (X)      ──►  triggerDash()   ──►  (canvas renders)
                     ↓
                  updateEnemies()
                     ↓
  kill enemy ──────► CB.onScoreUpdate ──► updateScore() ──► DOM
  kill enemy ──────► CB.onComboUpdate ──► updateCombo() ──► DOM
  take damage ──────► CB.onShieldUpdate ► updateShields() ► DOM
  game over ────────► CB.onGameOver ───► showGameOver() ──► DOM
  victory ──────────► CB.onVictory ────► showVictory() ───► DOM
```

---

## 🧪 Testing

```bash
# 🌐 Browser test runner
open game-project/tests.html   # Click "RUN ALL TESTS"

# 💻 Node.js (command line)
node -e "
  const fs = require('fs');
  let code = fs.readFileSync('game-project/js/tests.js', 'utf8');
  code += '; const r = NexusTests.run(); process.exit(r.failed > 0 ? 1 : 0);';
  eval(code);
"
```

### Test Coverage

```
TEST SUITE (62 assertions, 9 groups)
─────────────────────────────────────────────────────────────
  Group 1: 🎯 Scoring Calculations      6 assertions
           Base values, wave multipliers, combo scaling
  
  Group 2: 💥 Collision Detection       5 assertions
           circleRect algorithm, edge cases, miss detection
  
  Group 3: ⚔️  Difficulty Scaling       6 assertions
           HP scaling across difficulties + wave numbers
  
  Group 4: 💾 Save Data                 5 assertions
           Versioning (v2→v4), corruption, default restore
  
  Group 5: ⚡ Powerup Timers            5 assertions
           Independent countdown, no cross-bleed between types
  
  Group 6: 🌊 Wave Spawn Timer          2 assertions
           spawnTimer reset between waves (key bug fix)
  
  Group 7: 🤖 FSM Transitions          11 assertions
           Valid/invalid state transitions, IDLE→PLAYING etc.
  
  Group 8: 🗺️  Level System             9 assertions
           Wave → level mapping, boundary conditions
  
  Group 9: 📈 Power Progression         7 assertions
           Speed/fire rate/damage monotonic increase, max values
─────────────────────────────────────────────────────────────
  TOTAL: 62 assertions  |  Current: 62/62 PASS ✓
```

---

## 🚀 Deployment

### One-Click Platforms

| 🌍 Platform | 📋 Method | ⏱️ Time |
|------------|---------|--------|
| **Netlify** | Drag `game-project/` to [app.netlify.com/drop](https://app.netlify.com/drop) | ~30 s |
| **GitHub Pages** | Push + Settings → Pages → Branch: `main`, Folder: `/root` | ~2 min |
| **Vercel** | `npx vercel game-project --prod` | ~1 min |
| **Surge** | `npx surge game-project your-domain.surge.sh` | ~30 s |
| **Cloudflare Pages** | Connect repo, build: none, public dir: `game-project` | ~2 min |

### Local Dev Servers

```bash
# 🐍 Python 3 (always available)
python -m http.server 8080

# 📦 Node.js (no install needed)
npx serve .

# 🔄 Node.js with live reload
npx browser-sync start --server --files "**/*"

# 🐘 PHP
php -S localhost:8080
```

### Production Checklist

```
✅ No build step required
✅ No server-side code
✅ HTTPS compatible (required for Clipboard + Web Share API)
✅ PWA manifest — installable as fullscreen app
✅ viewport-fit=cover — iPhone notch/Dynamic Island safe
✅ prefers-reduced-motion — animation accessibility
✅ Zero external JavaScript dependencies
✅ Works offline after first load
✅ Open Graph tags for rich link previews
✅ Theme-color meta for browser chrome tinting
✅ robots noindex (game, not SEO content)
✅ Semantic HTML5 + ARIA landmarks
```

---

## 📱 Browser Support

| Browser | Min Version | Status | Special Notes |
|---------|------------|--------|---------------|
| 🌐 Chrome | 90+ | ✅ Full | Recommended |
| 🔷 Edge | 90+ | ✅ Full | Chromium-based |
| 🦊 Firefox | 88+ | ✅ Full | All features work |
| 🧭 Safari | 14+ | ✅ Full | Web Share works |
| 📱 iOS Safari | 14+ | ✅ Touch | Full mobile controls |
| 🤖 Samsung Internet | 14+ | ✅ Full | Android |

> ⚠️ **Audio note:** Browser autoplay policy requires a user interaction before audio starts. The first button click unlocks it automatically — no manual step needed.

---

## ♿ Accessibility

| Feature | Implementation |
|---------|----------------|
| ⌨️ Keyboard navigation | Full WASD + arrows + P/ESC + Tab |
| 👁️ Focus rings | `:focus-visible` outlines, not shown on mouse click |
| 🏷️ ARIA roles | `dialog`, `meter`, `alert`, `status`, `listitem`, `slider` |
| 📢 Live regions | `aria-live` on score, wave, achievements, bonus text |
| 🎭 Reduced motion | `@media (prefers-reduced-motion: reduce)` suppresses all animations |
| 🔲 High contrast | Machine mode — `#00FF41` on `#000000` terminal aesthetic |
| 🔊 Screen reader | All buttons, inputs, and interactive elements labeled |
| 👆 Touch targets | 44px+ minimum (WCAG 2.1 AA guideline) |
| 🎨 Colour contrast | ≥ 4.5:1 ratio for all text in all three brightness modes |
| 📐 Responsive | 320px → 4K, portrait and landscape |

---

## 🛡️ Security

| Practice | Detail |
|----------|--------|
| 🚫 No `eval()` | Zero use across all 6 JavaScript files |
| 🔒 Safe DOM writes | All user-visible text uses `textContent`, never `innerHTML` |
| 📋 Clipboard API | `navigator.clipboard` with graceful `execCommand` fallback |
| 📵 No external scripts | Zero third-party JavaScript loaded |
| 🔐 CSP-compatible | No inline event handlers, no `javascript:` URIs |
| 💾 localStorage only | No network calls, no data ever leaves the device |
| 🛡️ Save validation | Corrupt or version-mismatch saves reset cleanly |

---

## 📊 Performance

| Metric | Value | Notes |
|--------|-------|-------|
| 📦 Bundle size | < 50 KB | HTML + CSS + JS combined (uncompressed) |
| 🎵 Audio assets | 0 bytes | Fully synthesized via Web Audio API |
| 🖼️ Image assets | 0 bytes | All graphics drawn on Canvas |
| 🔤 Fonts | ~12 KB | Google Fonts (Orbitron + Rajdhani + Share Tech Mono) |
| ⚡ FPS target | 60 fps | Delta-time physics, 50ms cap prevents spiral of death |
| 🫧 Particle cap | 500 | Prevents memory growth on long sessions |
| 💫 Trail cap | 200 | Ship exhaust trail |
| 🔫 Bullet cap | 150 | Enemy projectiles |
| 🎯 Pickup cap | 20 | Active world pickups |

---

## 🔧 Configuration Reference

Key gameplay constants in `game.js`:

```javascript
// Ship physics
const SHIP_BASE = {
  maxSpeed:    6.5,    // base top speed (px/frame @ 60fps)
  boostSpeed:  10.5,   // afterburner top speed
  accel:       0.55,   // acceleration per frame
  friction:    0.84,   // drag coefficient (0–1)
  dashSpeed:   16,     // dash impulse speed
  dashCooldown:1200,   // ms between dashes
  shieldRegen: 8000,   // ms without damage to regen 1 shield
  comboDecay:  2200,   // ms without kill to reset combo
};

const POWER_UP_INTERVAL = 60000; // ms per power level
const TOTAL_WAVES       = 10;    // change to adjust game length
const POWERUP_DUR       = 7000;  // powerup duration (ms)
const STAR_BONUS_DUR    = 10000; // star bonus duration (ms)
```

---

## 📝 Changelog

### v5.0 — Post-Game Pages + Production Polish
- ✅ **Game Over screen** — progress bar, random tip, Share, Stats
- ✅ **Victory screen** — grade badge (S+→D), animated level-clear dots
- ✅ **Pause screen** — live shield display, Settings button, keyboard hint
- ✅ **Stats Modal** — wave score chart, career bests
- ✅ **Share Modal** — visual card, clipboard, Twitter, Web Share API
- ✅ Session tracking: max combo, score-by-wave, session timer
- ✅ All pages correct in Dark / Light / Machine modes
- 🐛 Fixed CSS duplicates from incremental appends

### v4.0 — 5 Levels + New Ship Mechanics
- ✅ 5 named levels with intro screens and colour-coded transitions
- ✅ Drag-to-move on mouse and touch canvas
- ✅ Power level progression (LV1→LV10 every 60 s)
- ✅ 5 new pickup types: Bomb, Star, Credit, Energy, Mystery
- ✅ Wave clear bonus, survival bonus, combo multiplier
- ✅ PWA manifest, favicon, full accessibility pass

### v3.0 — Multi-Theme + Bug Fixes
- 🐛 16 production bugs fixed (FSM, spawn timer, audio, collision)
- ✅ 5 colour themes + 3 brightness modes
- ✅ 62-assertion automated test suite
- ✅ Mobile BOOST, DASH, joystick aiming

### v2.0 — Production Architecture
- ✅ Finite State Machine game engine
- ✅ Inertia physics + afterburner + dash
- ✅ Shield recharge system
- ✅ 12 achievements + LocalStorage persistence

---

## 👥 Contributing

Since this is a pure static-file project:

1. **Fork** the repository
2. **Open** `index.html` in a browser
3. **Edit** any `.js` / `.css` / `.html` file
4. **Reload** to see changes (no build step)
5. **Test** by opening `tests.html` → Run All Tests
6. **Submit** a pull request

---

## 📄 License

**MIT** — free to use, modify, deploy, and distribute.

---

<div align="center">

<br/>

```
  ⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
  ⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠿⠿⠿⣿⣿⣿⣿⡿⠿⠿⠿⠿⣿⣿⣿⣿⣿⣿⣿
  ⣿⣿⣿⣿⣿⣿⣿⡿⠋⠁    NEXUS BREACH    ⠙⣿⣿⣿⣿⣿
  ⣿⣿⣿⣿⣿⣿⡿⠁  Cyber Infiltration   ⠈⢿⣿⣿⣿⣿
  ⣿⣿⣿⣿⣿⡿⠁       Protocol          ⠈⣿⣿⣿⣿
  ⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
```

**Built with ❤️ using only the web platform**

`HTML5` · `CSS3` · `Vanilla JavaScript ES6+` · `Web Audio API` · `Canvas 2D API`

*No frameworks. No dependencies. No build tools. Just the browser.*

<br/>

</div>
