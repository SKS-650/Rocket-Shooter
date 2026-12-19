# NEXUS BREACH — Cyber Infiltration Protocol

A premium browser-based arcade shooter. No download, no install, no dependencies.

---

## Quick Start

```bash
# Option A — open directly in browser (Chrome / Edge / Firefox / Safari)
open game-project/index.html

# Option B — local dev server (Python)
cd game-project
python -m http.server 8080
# → http://localhost:8080

# Option C — local dev server (Node)
npx serve game-project
# → http://localhost:3000
```

---

## Project Structure

```
game-project/
├── index.html          Main entry point
├── tests.html          In-browser test runner
├── css/
│   └── style.css       Complete design system (~800 lines)
├── js/
│   ├── audio.js        Web Audio API synthesizer (no audio files needed)
│   ├── effects.js      Particles, confetti, screen shake, score pops
│   ├── game.js         Game engine — FSM, physics, collision, rendering
│   ├── ui.js           UI manager — screens, HUD, achievements, settings
│   ├── main.js         Bootstrap — tilt, ripples, error boundary
│   └── tests.js        Automated test suite (run from browser console)
└── assets/             (reserved for future custom fonts/sounds)
```

---

## Running the Test Suite

```
# In browser console (any page):
NexusTests.run()

# Or open the visual runner:
http://localhost:8080/tests.html
```

**Tests cover:**
- Scoring calculations
- Collision detection (circleRect algorithm)
- Difficulty HP scaling
- Save data versioning & corruption handling
- Powerup timer independence (bug fix verification)
- Wave spawn timer reset (bug fix verification)
- Finite state machine valid/invalid transitions
- Level system (wave-to-level mapping)
- Power level progression (speed, fire rate, bullet stats)

---

## Deployment

### GitHub Pages
```bash
git init && git add . && git commit -m "Initial release"
gh repo create nexus-breach --public --push
# Enable Pages: Settings → Pages → Deploy from branch → main → /root
```

### Netlify (drag-and-drop)
Drag the `game-project/` folder to [app.netlify.com/drop](https://app.netlify.com/drop).

### Netlify CLI
```bash
npm i -g netlify-cli
netlify deploy --dir=game-project --prod
```

### Vercel
```bash
npm i -g vercel
cd game-project && vercel --prod
```

### Standard static host (Apache/Nginx/CDN)
Upload the contents of `game-project/` to your web root. No server-side code required.

#### Recommended Nginx config
```nginx
location / {
    root /var/www/nexus-breach;
    index index.html;
    gzip on;
    gzip_types text/html text/css application/javascript;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options SAMEORIGIN;
}
```

---

## Controls

| Action | Keyboard | Mouse | Mobile |
|--------|----------|-------|--------|
| Move   | WASD / Arrow Keys | — | Left joystick |
| Move (drag) | Hold + drag mouse anywhere on canvas | Drag finger on canvas | — |
| Shoot  | SPACE (hold) | Left click (hold) | FIRE button |
| Afterburner | Hold SHIFT + moving | — | BOOST button |
| Dash | X key or double-tap direction | — | DASH button |
| Pause  | P or ESC | Pause button | Pause button |

---

## Game Mechanics

| Feature | Detail |
|---------|--------|
| Waves | 10 waves to victory |
| Enemy types | Drone · Speeder · Tank · Boss |
| Boss waves | Waves 5 and 10 |
| Power-ups | ⚡ Rapid Fire · 💚 Shield Restore · 🛡 Invincibility |
| Difficulty | Normal / Hard / Extreme (affects HP, speed, projectile velocity) |
| Scoring | Double points on wave ≥ 5 |
| Shields | 3 segments; enemies deal 1 damage (boss: 2) |
| Post-hit iframes | 1.2 seconds of invincibility after taking damage |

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
| ⚡ Rapid Fire | Triple spread bullets for 7s |
| 💚 Shield | Restore 1 shield segment |
| 🛡 Invincible | Full invincibility for 7s |
| 💥 Bomb | Destroy all enemies on screen |
| ⭐ Star Bonus | ×3 score multiplier for 10s |
| 💰 Credit | Instant +2000 points |
| 🔋 Energy Crystal | Full shield restore + 5s invincibility |
| 🎁 Mystery Box | Random reward (rare: power level up) |

---

## Power Level System

Ship gains a power level every 60 seconds of survival (max level 10).
Each level increases speed, fire rate, bullet count (1→5), and bullet damage (1→3).

---

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+     | ✅ Full support |
| Edge    | 90+     | ✅ Full support |
| Firefox | 88+     | ✅ Full support |
| Safari  | 14+     | ✅ Full support |
| iOS Safari | 14+ | ✅ Touch controls |

---

## Architecture Notes

- **No frameworks, no build step, no bundler.** Pure HTML5/CSS3/ES6 Vanilla JS.
- **Audio is entirely synthesised** via the Web Audio API — no audio file assets.
- **Save system** uses `localStorage` with schema versioning (`SAVE_VERSION = 2`). Corrupt or old-version saves are reset gracefully without throwing.
- **Finite State Machine** in `game.js` prevents invalid state transitions (e.g. resuming a game that was never paused).
- **Tab visibility** (`visibilitychange`) automatically pauses the game when the tab is hidden.
- **O(n) particle connection** via spatial grid bucketing replaces the original O(n²) algorithm.

---

## Known Limitations

- Audio requires a user interaction to initialise (browser autoplay policy). The first click on any button unlocks audio — no manual step needed from the player.
- On iOS, audio may be quieter due to system-level media volume settings.
- The game does not support multiplayer or server-side leaderboards (by design — fully client-side).

---

## Changelog

### v2.0 (Production Release)
- Fixed: `Object.assign` dead code in `game.js:init()` (callbacks were silently dropped)
- Fixed: `spawnTimer` never reset between waves — caused all wave 2+ enemies to spawn instantly
- Fixed: Powerup elapsed timer double-decremented when two powerups were active simultaneously
- Fixed: `powerupDrops.splice` inside `forEach` caused index corruption on multi-drop
- Fixed: `checkWaveComplete` could fire multiple times via race condition
- Fixed: `hitFlash` created unbounded DOM elements under rapid fire hits
- Fixed: `initHomeParticles` stacked multiple `resize` listeners on menu re-entry
- Fixed: O(n²) particle connection loop replaced with O(n) spatial grid
- Fixed: `confirm()` replaced with non-blocking custom dialog
- Fixed: `restartGame` could stack bg oscillators (stopBg now synchronous before restart)
- Fixed: `notifyBossKill` / `notifyNoDamageWave` were exported but never called — now wired to game callbacks
- Added: Separate music volume control (bg music was previously unaffected by sfxVolume slider)
- Added: `visibilitychange` auto-pause
- Added: Finite State Machine for game states
- Added: Save data versioning (v2 schema)
- Added: Custom confirm dialog
- Added: `aria-*` accessibility attributes throughout
- Added: Visible `:focus-visible` keyboard focus rings
- Added: `prefers-reduced-motion` support
- Added: Global error boundary
- Added: Automated test suite (62 assertions across 9 test groups)
- Added: `README.md` and deployment instructions
- Added: Open Graph meta tags
