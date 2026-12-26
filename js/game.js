/**
 * NEXUS BREACH — Game Engine v5
 *
 * NEW in v5:
 *  ── DRAG-TO-MOVE ────────────────────────────────────────────────────
 *  • Mouse: hold left button and drag anywhere on canvas → ship chases pointer
 *  • Touch: single finger drag anywhere on canvas → ship chases finger
 *  • WASD/Arrow keys still work as a secondary control scheme
 *  • Ship angle always faces the drag/cursor direction
 *
 *  ── POWER PROGRESSION ───────────────────────────────────────────────
 *  • powerLevel 1→10, gained every 60 s of survival
 *  • Each level increases: speed, fire rate, bullet count, bullet damage
 *  • Visual: engine glow radius grows, trail density increases
 *  • HUD bar shows power level and progress to next level
 *
 *  ── REWARD / BONUS SYSTEM ───────────────────────────────────────────
 *  Five new pickup types (drop from killed enemies, random world spawns):
 *    💥 bombPickup   — screen-clear: destroys ALL visible enemies
 *    ⭐ starBonus    — ×3 score multiplier for 10 s
 *    💰 creditDrop   — instant +2000 points
 *    🔋 energyCrystal— full shield restore + 5 s invincibility
 *    🎁 mysteryBox   — random reward (any above + rare: extra shield slot)
 *
 *  Timed bonuses:
 *    • Wave-clear bonus  : wave × 500 (×2 if no damage taken)
 *    • Survival bonus    : +100 pts every 10 s alive (scales with wave)
 *    • Chain kill bonus  : already-existing combo ×, now also displayed in HUD
 *    • Perfect-aim bonus : 5-kill streak without missing = +500 pts
 */

const GameEngine = (() => {
  'use strict';

  /* ─── FSM ───────────────────────────────────────────────────────── */
  const State = Object.freeze({
    IDLE: 'IDLE', PLAYING: 'PLAYING', PAUSED: 'PAUSED',
    WAVE_TRANS: 'WAVE_TRANS', ENDING: 'ENDING',
  });
  let gameState = State.IDLE;

  function setState(next) {
    const ok = {
      [State.IDLE]:       [State.PLAYING],
      [State.PLAYING]:    [State.PAUSED, State.WAVE_TRANS, State.ENDING],
      [State.PAUSED]:     [State.PLAYING, State.IDLE],
      [State.WAVE_TRANS]: [State.PLAYING, State.ENDING, State.IDLE],
      [State.ENDING]:     [State.IDLE],
    };
    if (!ok[gameState] || !ok[gameState].includes(next)) {
      console.warn('[GameEngine] Invalid transition', gameState, '->', next);
      return false;
    }
    gameState = next;
    return true;
  }

  /* ─── GAME CONSTANTS ────────────────────────────────────────────── */
  const TOTAL_WAVES   = 10;
  const BASE_ENEMY_HP = { drone: 1, speeder: 1, tank: 4, boss: 25 };
  const SCORE_VALUES  = { drone: 100, speeder: 150, tank: 300, boss: 2000 };
  const POWERUP_DUR   = 7000;
  const STAR_BONUS_DUR = 10000;

  // All pickup types (original 3 + 5 new rewards)
  const ALL_PICKUPS = ['rapidFire', 'shield', 'invincible', 'bomb', 'star', 'credit', 'energy', 'mystery'];

  // Power level progression — ship gets stronger over time
  const POWER_LEVELS = [
    // { maxSpeed, boostSpeed, accel, bulletCount, bulletDmg, fireCooldown, trailSize }
    { maxSpeed:6.5,  boostSpeed:10,   accel:0.55, bulletCount:1, bulletDmg:1, fireCooldown:220, trailSize:1.0 },
    { maxSpeed:7.0,  boostSpeed:11,   accel:0.58, bulletCount:1, bulletDmg:1, fireCooldown:200, trailSize:1.1 },
    { maxSpeed:7.5,  boostSpeed:12,   accel:0.60, bulletCount:2, bulletDmg:1, fireCooldown:185, trailSize:1.2 },
    { maxSpeed:8.0,  boostSpeed:12.5, accel:0.63, bulletCount:2, bulletDmg:1, fireCooldown:170, trailSize:1.3 },
    { maxSpeed:8.5,  boostSpeed:13,   accel:0.65, bulletCount:3, bulletDmg:1, fireCooldown:155, trailSize:1.5 },
    { maxSpeed:9.0,  boostSpeed:13.5, accel:0.68, bulletCount:3, bulletDmg:2, fireCooldown:140, trailSize:1.7 },
    { maxSpeed:9.5,  boostSpeed:14,   accel:0.70, bulletCount:4, bulletDmg:2, fireCooldown:125, trailSize:1.9 },
    { maxSpeed:10.0, boostSpeed:14.5, accel:0.73, bulletCount:4, bulletDmg:2, fireCooldown:110, trailSize:2.1 },
    { maxSpeed:10.5, boostSpeed:15,   accel:0.75, bulletCount:5, bulletDmg:3, fireCooldown:95,  trailSize:2.3 },
    { maxSpeed:11.5, boostSpeed:16,   accel:0.80, bulletCount:5, bulletDmg:3, fireCooldown:80,  trailSize:2.6 },
  ];
  const POWER_UP_INTERVAL = 60000; // ms per level
  const MAX_POWER_LEVEL   = POWER_LEVELS.length - 1; // 0-indexed so 9 = level 10

  const SHIP_BASE = {
    friction:      0.84,
    dashSpeed:     16,
    dashDuration:  180,
    dashCooldown:  1200,
    shieldRegen:   8000,
    maxShields:    3,
    comboDecay:    2200,
    comboMax:      5,
    survivalBonus: 10000, // ms between survival bonus
    aimRadius:     60,    // px — drag dead zone radius
  };

  /* ─── COLOUR MAP ────────────────────────────────────────────────── */
  const C = {
    purple: '#8B5CF6', cyan: '#06B6D4', blue: '#3B82F6',
    pink:   '#EC4899', green: '#22C55E', yellow: '#FBBF24',
    cyanFill: 'rgba(6,182,212,.15)', cyanCockpit: 'rgba(6,182,212,.70)',
    bgGrad0: '#020408', bgGrad1: '#050815', bgGrid: 'rgba(139,92,246,.04)',
  };

  /* ─── ENGINE STATE ──────────────────────────────────────────────── */
  let canvas, ctx;
  let W = 800, H = 600;
  let animId = null, lastTime = 0;

  let wave = 1, score = 0, kills = 0;
  let difficulty = 'normal';
  let firstWave = 1, lastWave = TOTAL_WAVES;
  let loadout = { health: 3, speed: 1, damage: 1, weapon: { damage: 1, cooldown: 1, projectiles: 1, speed: 1 }, upgrades: { hull: 0, weapons: 0, shields: 0, special: 0 } };
  let runOptions = null;
  let particlesEnabled = true;

  // Ship power progression
  let powerLevel     = 0;
  let powerTimer     = 0;   // ms toward next level
  let survivalTimer  = 0;   // ms toward survival bonus
  let noDamageThisWave = true;

  // Score multiplier (from star bonus)
  let scoreMult    = 1;
  let scoreMultTimer = 0;

  // Perfect aim streak
  let aimStreak      = 0;
  let bulletsFired   = 0;
  let bulletsHit     = 0;

  // Total pause time accumulated this session
  let pauseTimer   = 0;
  let _pauseStart  = 0;

  let player       = null;
  let bullets      = [];
  let eBullets     = [];
  let enemies      = [];
  let particles    = [];
  let trail        = [];
  let pickups      = [];   // all pickup drops (replaces powerupDrops)
  let stars        = [];

  // ── DRAG CONTROL STATE ──
  // isDragging: true while mouse/touch is held
  // dragX/Y: current pointer canvas-relative position
  // dragActive: true if pointer has moved far enough to start following
  let isDragging   = false;
  let dragX        = 0;
  let dragY        = 0;

  const keys = {};
  let joystickActive = false, joystickDX = 0, joystickDY = 0;
  let shootCooldown = 0;

  const activePowerup = { rapidFire: 0, invincible: 0 };

  let combo = 1, comboTimer = 0;

  let waveActive = false, spawnQueue = [], spawnTimer = 0, waveEndingGuard = false;
  let CB = {};
  let _resizeBound = null, _visibilityBound = null;

  /* ─── PUBLIC API ────────────────────────────────────────────────── */
  function init(callbacks, diff, options) {
    if (gameState !== State.IDLE) stop();
    canvas     = document.getElementById('gameCanvas');
    if (!canvas) { console.error('[GameEngine] #gameCanvas not found'); return; }
    ctx        = canvas.getContext('2d');
    difficulty = diff || 'normal';
    const requestedLoadout = (options && options.loadout) || {};
    loadout = {
      health: 3, speed: 1, damage: 1,
      weapon: { damage: 1, cooldown: 1, projectiles: 1, speed: 1, ...(requestedLoadout.weapon || {}) },
      ...requestedLoadout,
      upgrades: { hull: 0, weapons: 0, shields: 0, special: 0, ...(requestedLoadout.upgrades || {}) },
    };
    runOptions = options || null;
    firstWave = Math.max(1, Math.min(TOTAL_WAVES, (runOptions && runOptions.startWave) || 1));
    lastWave = Math.max(firstWave, Math.min(TOTAL_WAVES, (runOptions && runOptions.endWave) || TOTAL_WAVES));
    CB         = callbacks || {};
    _resizeBound     = resize;
    _visibilityBound = onVisibilityChange;
    resize();
    window.addEventListener('resize', _resizeBound);
    document.addEventListener('visibilitychange', _visibilityBound);
    bindInput();
    reset();
  }

  function start() {
    if (!setState(State.PLAYING)) return;
    lastTime = performance.now();
    scheduleWave(wave);
    loop(lastTime);
  }

  function pause() {
    if (gameState !== State.PLAYING) return;
    setState(State.PAUSED);
    _pauseStart = performance.now();
    if (animId) { cancelAnimationFrame(animId); animId = null; }
  }

  function resume() {
    if (gameState !== State.PAUSED) return;
    if (_pauseStart > 0) { pauseTimer += performance.now() - _pauseStart; _pauseStart = 0; }
    setState(State.PLAYING);
    lastTime = performance.now();
    if (!animId) loop(lastTime);
  }

  function stop() {
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    if (_resizeBound)     window.removeEventListener('resize', _resizeBound);
    if (_visibilityBound) document.removeEventListener('visibilitychange', _visibilityBound);
    unbindInput();
    gameState = State.IDLE;
    CB = {};
  }

  /* Complete a run without losing the UI callback. `stop()` deliberately
     clears callbacks to prevent stale game instances from updating the UI,
     so terminal callbacks must be captured before teardown. */
  function finishRun(callbackName, result, delay) {
    const callbacks = CB;
    setTimeout(() => {
      // A user may have returned to the menu or started another run while
      // the defeat/victory animation was playing.
      if (gameState === State.IDLE) return;
      stop();
      const callback = callbacks[callbackName];
      if (typeof callback === 'function') callback(result);
    }, delay);
  }

  function restart(diff) {
    const callbacks = CB;
    const options = runOptions;
    stop();
    if (diff) difficulty = diff;
    setTimeout(() => { init(callbacks, difficulty, options); start(); }, 50);
  }

  /* ─── RESIZE ────────────────────────────────────────────────────── */
  function resize() {
    if (!canvas) return;
    const gs  = document.getElementById('gameScreen');
    const hud = document.querySelector('.hud');
    const hudH = hud ? hud.offsetHeight : 56;
    const gsW = gs ? gs.clientWidth  : 0;
    const gsH = gs ? gs.clientHeight : 0;
    W = canvas.width  = gsW  > 0 ? gsW  : window.innerWidth;
    H = canvas.height = Math.max((gsH > 0 ? gsH : window.innerHeight) - hudH - 2, 300);
    if (player) {
      player.x = Math.max(player.w, Math.min(W - player.w, player.x));
      player.y = Math.max(player.h, Math.min(H - player.h, player.y));
    }
  }

  function onVisibilityChange() {
    if (document.hidden && gameState === State.PLAYING) {
      pause();
      if (CB.onAutoPause) CB.onAutoPause();
    }
  }

  /* ─── RESET ─────────────────────────────────────────────────────── */
  function reset() {
    wave = firstWave; score = 0; kills = 0;
    combo = 1; comboTimer = 0;
    powerLevel = 0; powerTimer = 0;
    survivalTimer = 0; noDamageThisWave = true;
    scoreMult = 1; scoreMultTimer = 0;
    aimStreak = 0; bulletsFired = 0; bulletsHit = 0;
    pauseTimer = 0; _pauseStart = 0;
    bullets = []; eBullets = []; enemies = []; particles = []; trail = []; pickups = [];
    worldPickupTimer = 0;
    activePowerup.rapidFire = 0; activePowerup.invincible = 0;
    shootCooldown = 0;
    spawnQueue = []; spawnTimer = 0; waveActive = false; waveEndingGuard = false;
    isDragging = false; dragX = 0; dragY = 0;
    spawnStars();
    createPlayer();
    if (CB.onShieldUpdate)  CB.onShieldUpdate(player.shields);
    if (CB.onShieldReset)   CB.onShieldReset(player.shields, player.maxShields);
    if (CB.onScoreUpdate)   CB.onScoreUpdate(score);
    if (CB.onWaveUpdate)    CB.onWaveUpdate(wave);
    if (CB.onPowerupEnd)    CB.onPowerupEnd();
    if (CB.onComboUpdate)   CB.onComboUpdate(combo);
    if (CB.onPowerLevel)    CB.onPowerLevel(powerLevel + 1, 0);
  }

  /* ─── STARS ─────────────────────────────────────────────────────── */
  function spawnStars() {
    stars = Array.from({ length: 150 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      a: Math.random() * 0.7 + 0.1,
      vy: Math.random() * 0.5 + 0.1,
      layer: Math.floor(Math.random() * 3),
    }));
  }

  /* ─── PLAYER ────────────────────────────────────────────────────── */
  function createPlayer() {
    const maxShields = Math.max(1, Math.round((loadout.health || SHIP_BASE.maxShields) +
      (loadout.upgrades.hull || 0) + (loadout.upgrades.shields || 0)));
    player = {
      x: W / 2, y: H - 90,
      w: 36, h: 44,
      vx: 0, vy: 0,
      angle: 0, bankAngle: 0,
      shields: maxShields,
      maxShields,
      invincible: false, iframes: 0, thrustAnim: 0,
      boosting: false, boostGlow: 0,
      dashing: false, dashTimer: 0, dashCooldown: 0, dashDX: 0, dashDY: 0,
      lastDirKey: '', lastDirTime: 0,
      shieldRegenTimer: 0,
    };
    // Set drag position to player start
    dragX = player.x; dragY = player.y;
  }

  /* ─── WAVE SYSTEM ───────────────────────────────────────────────── */
  function scheduleWave(waveNum) {
    waveActive = false; waveEndingGuard = false;
    noDamageThisWave = true;
    if (CB.onWaveStart) CB.onWaveStart(waveNum);
    setTimeout(() => {
      if (gameState === State.IDLE) return;
      buildWave(waveNum);
      waveActive = true;
      if (gameState === State.WAVE_TRANS) setState(State.PLAYING);
    }, 2000);
  }

  function buildWave(waveNum) {
    spawnQueue = []; spawnTimer = 0;
    const missionEnemies = Array.isArray(runOptions && runOptions.enemyTypes)
      ? runOptions.enemyTypes.filter(type => ['drone', 'speeder', 'tank'].includes(type))
      : null;
    const enemyTypes = missionEnemies && missionEnemies.length ? missionEnemies : ['drone', 'speeder', 'tank'];
    const isBossWave = runOptions ? Boolean(runOptions.bossName) : waveNum % 5 === 0;
    if (isBossWave) {
      spawnQueue.push({ type: 'boss', delay: 0 });
      const flank = 4 + Math.floor(waveNum / 5);
      for (let i = 0; i < flank; i++) {
        spawnQueue.push({ type: enemyTypes[i % enemyTypes.length], delay: i * 400 + 1500 });
      }
      AudioEngine.playBossAlarm();
    } else {
      const droneCnt   = enemyTypes.includes('drone') ? 4 + waveNum * 2 : 0;
      const speederCnt = enemyTypes.includes('speeder') ? Math.max(2, waveNum - 1) : 0;
      const tankCnt    = enemyTypes.includes('tank') ? Math.max(1, Math.floor((waveNum + 1) / 3)) : 0;
      let delay = 0;
      for (let i = 0; i < droneCnt; i++)   { spawnQueue.push({ type: 'drone',   delay }); delay += 300; }
      for (let i = 0; i < speederCnt; i++) { spawnQueue.push({ type: 'speeder', delay }); delay += 350; }
      for (let i = 0; i < tankCnt; i++)    { spawnQueue.push({ type: 'tank',    delay }); delay += 600; }
    }
  }

  /* ─── ENEMY FACTORY ─────────────────────────────────────────────── */
  function createEnemy(type) {
    const dm = { easy: .75, normal: 1, hard: 1.4, nightmare: 2, extreme: 2 }[difficulty] || 1;
    const hp = Math.ceil((BASE_ENEMY_HP[type] || 1) * (1 + (wave - 1) * 0.15 * dm));
    const base = { type, hp, maxHp: hp, hitTimer: 0, active: true, scoreVal: SCORE_VALUES[type] || 100 };
    switch (type) {
      case 'drone':
        return { ...base, x: Math.random() * (W - 60) + 30, y: -40, w: 28, h: 28,
          vx: (Math.random() - 0.5) * 1.5, vy: 1.5 + wave * 0.12 * dm,
          shootInterval: 3000 + Math.random() * 2000, shootTimer: Math.random() * 2000, col: C.purple };
      case 'speeder':
        return { ...base, x: Math.random() < 0.5 ? -20 : W + 20, y: Math.random() * (H * 0.4) + 30,
          w: 24, h: 20, vx: (Math.random() < 0.5 ? 1 : -1) * (2.5 + wave * 0.15 * dm),
          vy: 0.5 + Math.random() * 0.5, shootInterval: 1800, shootTimer: Math.random() * 1000, col: C.pink };
      case 'tank':
        return { ...base, x: Math.random() * (W - 80) + 40, y: -60, w: 44, h: 44,
          vx: (Math.random() - 0.5) * 0.6, vy: 0.6 + wave * 0.07 * dm,
          shootInterval: 1400, shootTimer: 500, col: C.blue };
      case 'boss':
        return { ...base, x: W / 2, y: -80, w: 70, h: 70, vx: 1.2 + wave * 0.05 * dm, vy: 0.4,
          phase: 0, shootInterval: 800, shootTimer: 1000, targetY: 90, col: C.pink,
          name: (runOptions && runOptions.bossName) || 'NEXUS CORE' };
    }
  }

  /* ─── PICKUP SYSTEM ─────────────────────────────────────────────── */
  const PICKUP_DATA = {
    rapidFire:  { icon: '⚡', col: '#FBBF24', label: 'RAPID FIRE',   r: 14 },
    shield:     { icon: '💚', col: '#22C55E', label: '+SHIELD',       r: 14 },
    invincible: { icon: '🛡', col: '#06B6D4', label: 'INVINCIBLE',   r: 14 },
    bomb:       { icon: '💥', col: '#EF4444', label: 'SCREEN CLEAR', r: 16 },
    star:       { icon: '⭐', col: '#F59E0B', label: '×3 SCORE',     r: 16 },
    credit:     { icon: '💰', col: '#10B981', label: '+2000 PTS',    r: 14 },
    energy:     { icon: '🔋', col: '#8B5CF6', label: 'FULL RESTORE', r: 16 },
    mystery:    { icon: '🎁', col: '#EC4899', label: 'MYSTERY!',     r: 16 },
  };

  function maybeDropPickup(enemy) {
    const chance = enemy.type === 'boss' ? 1.0
                 : enemy.type === 'tank' ? 0.5
                 : enemy.type === 'speeder' ? 0.12
                 : 0.08;
    if (Math.random() > chance) return;

    // Weighted pickup pool — rarer items appear less
    const pool = [
      'rapidFire','rapidFire','rapidFire',   // common
      'shield','shield','shield',
      'credit','credit',
      'invincible','invincible',
      'star','star',
      'bomb',
      'energy',
      'mystery',
    ];
    // Boss always drops a reward pickup
    const type = enemy.type === 'boss'
      ? ['bomb','star','energy','mystery'][Math.floor(Math.random() * 4)]
      : pool[Math.floor(Math.random() * pool.length)];

    const pd = PICKUP_DATA[type];
    if (pickups.length >= 20) return;
    pickups.push({
      x: enemy.x, y: enemy.y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -1 - Math.random(),           // launch upward, gravity pulls back
      gravity: 0.06,
      vy_max: 2.5,
      type, col: pd.col, icon: pd.icon,
      r: pd.r, pulseT: Math.random() * Math.PI * 2,
      active: true,
      label: pd.label,
    });
  }

  // Also randomly spawn world pickups during long lulls
  let worldPickupTimer = 0;
  function maybeSpawnWorldPickup(dt) {
    worldPickupTimer += dt;
    if (worldPickupTimer < 15000) return; // at most one every 15 s
    if (enemies.length > 0) return;        // only during quiet moments
    worldPickupTimer = 0;
    const type = ['credit','star','energy'][Math.floor(Math.random() * 3)];
    const pd   = PICKUP_DATA[type];
    if (pickups.length >= 20) return;
    pickups.push({
      x: Math.random() * (W - 100) + 50,
      y: -20,
      vx: (Math.random() - 0.5) * 0.5,
      vy: 1.2, gravity: 0, vy_max: 2,
      type, col: pd.col, icon: pd.icon,
      r: pd.r, pulseT: 0, active: true, label: pd.label,
    });
  }

  function applyPickup(type) {
    const pow = POWER_LEVELS[powerLevel];
    AudioEngine.playPowerup();

    switch (type) {
      case 'rapidFire':
        activePowerup.rapidFire = POWERUP_DUR;
        if (CB.onPowerupStart) CB.onPowerupStart('rapidFire', POWERUP_DUR);
        break;

      case 'shield':
        player.shields = Math.min(player.shields + 1, player.maxShields);
        if (CB.onShieldUpdate) CB.onShieldUpdate(player.shields);
        break;

      case 'invincible':
        activePowerup.invincible = POWERUP_DUR;
        player.invincible = true;
        if (CB.onPowerupStart) CB.onPowerupStart('invincible', POWERUP_DUR);
        break;

      case 'bomb':
        // Destroy ALL active enemies instantly with score
        enemies.forEach(e => {
          if (!e.active) return;
          e.active = false;
          kills++;
          const gained = Math.round(e.scoreVal * scoreMult);
          score += gained;
          spawnExplosion(e.x, e.y, e.type === 'boss' ? 60 : 20, e.col);
          const rect = canvas.getBoundingClientRect();
          Effects.scorePop(rect.left + e.x, rect.top + e.y, '+' + gained.toLocaleString(), C.yellow);
        });
        enemies = [];
        if (CB.onScoreUpdate) CB.onScoreUpdate(score);
        Effects.shake(18, 600);
        Effects.hitFlash('rgba(239,68,68,.5)', 300);
        // Show "SCREEN CLEAR!" bonus text in centre
        spawnBonusText('💥 SCREEN CLEAR!', C.pink);
        break;

      case 'star':
        scoreMult = 3;
        scoreMultTimer = STAR_BONUS_DUR;
        spawnBonusText('⭐ ×3 SCORE BONUS', C.yellow);
        if (CB.onScoreMultiplier) CB.onScoreMultiplier(3, STAR_BONUS_DUR);
        break;

      case 'credit':
        score += 2000;
        if (CB.onScoreUpdate) CB.onScoreUpdate(score);
        spawnBonusText('💰 +2000 PTS', C.green);
        break;

      case 'energy':
        player.shields = player.maxShields;
        activePowerup.invincible = 5000;
        player.invincible = true;
        player.shieldRegenTimer = 0;
        if (CB.onShieldUpdate) CB.onShieldUpdate(player.shields);
        if (CB.onPowerupStart) CB.onPowerupStart('invincible', 5000);
        spawnBonusText('🔋 FULL RESTORE', C.purple);
        spawnExplosion(player.x, player.y, 20, C.green);
        break;

      case 'mystery': {
        // Random from: credit, star, energy, bomb, rapidFire, or RARE: power level up
        const rng = Math.random();
        if (rng < 0.1 && powerLevel < MAX_POWER_LEVEL) {
          // Rare: immediate power level
          powerLevel = Math.min(powerLevel + 1, MAX_POWER_LEVEL);
          powerTimer = 0;
          if (CB.onPowerLevel) CB.onPowerLevel(powerLevel + 1, 0);
          spawnBonusText('🚀 POWER LEVEL UP!', C.cyan);
        } else {
          const pool = ['credit','star','energy','bomb','rapidFire'];
          applyPickup(pool[Math.floor(Math.random() * pool.length)]);
        }
        break;
      }
    }
  }

  /* ─── BONUS TEXT (floating announcement) ───────────────────────── */
  function spawnBonusText(text, color) {
    if (CB.onBonusText) CB.onBonusText(text, color);
  }

  /* ─── MAIN LOOP ─────────────────────────────────────────────────── */
  function loop(timestamp) {
    if (gameState !== State.PLAYING && gameState !== State.WAVE_TRANS) return;
    const dt = Math.min(timestamp - lastTime, 50);
    lastTime = timestamp;
    update(dt);
    render();
    animId = requestAnimationFrame(loop);
  }

  /* ─── UPDATE ────────────────────────────────────────────────────── */
  function update(dt) {
    updateProgression(dt);
    updateStars(dt);
    updatePlayer(dt);
    updateSpawning(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updateEBullets(dt);
    updatePickups(dt);
    updateActivePowerups(dt);
    updateParticles(dt);
    updateTrail(dt);
    updateCombo(dt);
    maybeSpawnWorldPickup(dt);
    checkWaveComplete();
  }

  /* ─── POWER PROGRESSION ─────────────────────────────────────────── */
  function updateProgression(dt) {
    // Power level timer
    if (powerLevel < MAX_POWER_LEVEL) {
      powerTimer += dt;
      if (powerTimer >= POWER_UP_INTERVAL) {
        powerTimer -= POWER_UP_INTERVAL;
        powerLevel = Math.min(powerLevel + 1, MAX_POWER_LEVEL);
        if (CB.onPowerLevel) CB.onPowerLevel(powerLevel + 1, 0);
        spawnBonusText('🚀 POWER LEVEL ' + (powerLevel + 1) + '!', C.cyan);
        spawnExplosion(player ? player.x : W/2, player ? player.y : H/2, 15, C.cyan);
        AudioEngine.playLevelUp();
      } else {
        const progress = powerTimer / POWER_UP_INTERVAL;
        if (CB.onPowerLevel) CB.onPowerLevel(powerLevel + 1, progress);
      }
    }

    // Survival bonus
    survivalTimer += dt;
    if (survivalTimer >= SHIP_BASE.survivalBonus) {
      survivalTimer -= SHIP_BASE.survivalBonus;
      const bonus = 100 * wave * (powerLevel + 1);
      score += bonus;
      if (CB.onScoreUpdate) CB.onScoreUpdate(score);
      spawnBonusText('⏱ SURVIVAL +'  + bonus, C.blue);
    }

    // Star multiplier timer
    if (scoreMultTimer > 0) {
      scoreMultTimer -= dt;
      if (scoreMultTimer <= 0) {
        scoreMultTimer = 0;
        scoreMult = 1;
        if (CB.onScoreMultiplier) CB.onScoreMultiplier(1, 0);
      } else {
        if (CB.onScoreMultiplier) CB.onScoreMultiplier(scoreMult, scoreMultTimer);
      }
    }
  }

  /* ─── STARS ─────────────────────────────────────────────────────── */
  function updateStars(dt) {
    const f = dt / 16.7;
    const speedMult = player && player.boosting ? 2.8 : 1;
    for (const s of stars) {
      const layerSpeed = [0.3, 0.7, 1.4][s.layer] * speedMult;
      s.y += s.vy * layerSpeed * f;
      if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     PLAYER UPDATE — DRAG-TO-MOVE
     ───────────────────────────────────────────────────────────────────
     Control model (identical on mouse and touch):
       • Hold + drag on canvas  → ship chases pointer with physics
       • Release                → ship decelerates via friction
       • WASD / Arrow keys      → alternative input (additive)
       • Joystick               → mobile alternative input
       • Auto-fire              → fires continuously toward drag point
         (player can also press Space / fire button to shoot while stationary)
  ═══════════════════════════════════════════════════════════════════ */
  function updatePlayer(dt) {
    if (!player) return;
    const f   = dt / 16.7;
    const pow = POWER_LEVELS[powerLevel];

    /* ── Dash ── */
    if (player.dashing) {
      player.dashTimer -= dt;
      player.x += player.dashDX * SHIP_BASE.dashSpeed * f;
      player.y += player.dashDY * SHIP_BASE.dashSpeed * f;
      if (player.dashTimer <= 0) {
        player.dashing = false;
        player.iframes = Math.max(player.iframes, 100);
      }
      spawnTrailParticle(player.x, player.y, 0.9, true);
      wrapPlayer();
      return;
    }
    if (player.dashCooldown > 0) player.dashCooldown -= dt;

    /* ── Keyboard input ── */
    let inputX = 0, inputY = 0;
    if (keys['ArrowLeft']  || keys['KeyA']) inputX -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) inputX += 1;
    if (keys['ArrowUp']    || keys['KeyW']) inputY -= 1;
    if (keys['ArrowDown']  || keys['KeyS']) inputY += 1;
    if (joystickActive) { inputX += joystickDX * 1.2; inputY += joystickDY * 1.2; }

    /* ── Drag-to-move ──
       When isDragging, treat dragX/dragY as a "magnet" target.
       Compute direction from player to target and add to input velocity.
       Dead-zone: if distance < aimRadius, coast without added input.
    */
    if (isDragging) {
      const tdx = dragX - player.x;
      const tdy = dragY - player.y;
      const dist = Math.sqrt(tdx * tdx + tdy * tdy);
      if (dist > SHIP_BASE.aimRadius * 0.3) {
        // Scale input by distance — close = slow, far = fast
        const strength = Math.min(dist / 100, 1);
        inputX += (tdx / dist) * strength;
        inputY += (tdy / dist) * strength;
      }
    }

    /* ── Normalize combined input ── */
    const ilen = Math.sqrt(inputX * inputX + inputY * inputY);
    if (ilen > 1) { inputX /= ilen; inputY /= ilen; }

    /* ── Afterburner ── */
    player.boosting = !!(keys['ShiftLeft'] || keys['ShiftRight']) && ilen > 0.1;
    const shipSpeed = loadout.speed || 1;
    const topSpeed = (player.boosting ? pow.boostSpeed : pow.maxSpeed) * shipSpeed;
    player.boostGlow = player.boosting
      ? Math.min(player.boostGlow + dt * 0.006, 1)
      : Math.max(player.boostGlow - dt * 0.004, 0);

    /* ── Physics ── */
    player.vx += inputX * pow.accel * shipSpeed * f;
    player.vy += inputY * pow.accel * shipSpeed * f;
    const spd = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
    if (spd > topSpeed) { player.vx = (player.vx / spd) * topSpeed; player.vy = (player.vy / spd) * topSpeed; }
    player.vx *= Math.pow(SHIP_BASE.friction, f);
    player.vy *= Math.pow(SHIP_BASE.friction, f);
    player.x  += player.vx * f;
    player.y  += player.vy * f;
    wrapPlayer();

    /* ── Ship rotation — always faces drag/cursor point ── */
    let targetAngle = player.angle;
    if (isDragging) {
      const dx = dragX - player.x, dy = dragY - player.y;
      if (Math.sqrt(dx*dx+dy*dy) > 10) targetAngle = Math.atan2(dy, dx) + Math.PI / 2;
    } else if (ilen > 0.1) {
      targetAngle = Math.atan2(inputY, inputX) + Math.PI / 2;
    }
    let da = targetAngle - player.angle;
    while (da > Math.PI)  da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    player.angle += da * 0.18 * f;

    /* ── Banking ── */
    const targetBank = -player.vx * 0.06;
    player.bankAngle += (targetBank - player.bankAngle) * 0.12 * f;
    player.bankAngle = Math.max(-0.45, Math.min(0.45, player.bankAngle));

    /* ── Auto-shoot ──
       When dragging: automatically fires toward drag target while held.
       Keyboard: Space or fireBtn held.
    */
    shootCooldown -= dt;
    const weaponCooldown = Number(loadout.weapon && loadout.weapon.cooldown) || 1;
    const coreCooling = Math.max(.65, 1 - (loadout.upgrades.special || 0) * .04);
    const cooldown = (activePowerup.rapidFire > 0 ? 90 : pow.fireCooldown) * weaponCooldown * coreCooling;
    if ((isDragging || keys['Space']) && shootCooldown <= 0) {
      fireBullet(pow);
      shootCooldown = cooldown;
    }

    /* ── Exhaust trail ── */
    if (ilen > 0.05 || spd > 0.5) {
      spawnTrailParticle(player.x, player.y, player.boosting ? 0.7 : 0.35, false);
    }

    player.thrustAnim = (player.thrustAnim + dt * 0.015) % (Math.PI * 2);
    if (player.iframes > 0) player.iframes -= dt;

    /* ── Shield recharge ── */
    if (player.shields < player.maxShields) {
      player.shieldRegenTimer += dt;
      if (player.shieldRegenTimer >= SHIP_BASE.shieldRegen) {
        player.shieldRegenTimer = 0;
        player.shields = Math.min(player.shields + 1, player.maxShields);
        if (CB.onShieldUpdate) CB.onShieldUpdate(player.shields);
        spawnExplosion(player.x, player.y, 8, C.green);
      }
    } else {
      player.shieldRegenTimer = 0;
    }

    /* ── Dash (X key / double-tap) ── */
    if (keys['KeyX'] && !player.dashing && player.dashCooldown <= 0) {
      triggerDash(inputX || 0, inputY || -1);
    }

    /* ── Mobile dash button cooldown visual ── */
    const dashBtn = document.getElementById('dashBtn');
    if (dashBtn) {
      dashBtn.classList.toggle('cooldown', player.dashCooldown > 0);
    }
  }

  function wrapPlayer() {
    const pad = 10;
    if (player.x < -pad) player.x = W + pad;
    if (player.x > W + pad) player.x = -pad;
    if (player.y < -pad) player.y = H + pad;
    if (player.y > H + pad) player.y = -pad;
  }

  function triggerDash(dx, dy) {
    if (!player) return;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    player.dashing      = true;
    player.dashTimer    = SHIP_BASE.dashDuration;
    player.dashCooldown = SHIP_BASE.dashCooldown;
    player.dashDX = dx / len; player.dashDY = dy / len;
    player.iframes = SHIP_BASE.dashDuration + 100;
    AudioEngine.playClick();
    spawnExplosion(player.x, player.y, 10, C.cyan);
  }

  /* ─── TRAIL PARTICLES ───────────────────────────────────────────── */
  function spawnTrailParticle(x, y, alpha, isDash) {
    if (!particlesEnabled) return;
    if (trail.length >= 200) return;
    const pow = POWER_LEVELS[powerLevel];
    const ang = player.angle - Math.PI + (Math.random() - 0.5) * 0.4;
    const spd = 0.5 + Math.random() * 1;
    trail.push({
      x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6,
      vx: Math.sin(ang) * spd, vy: -Math.cos(ang) * spd,
      a: alpha * Math.min(1, 0.5 + powerLevel * 0.08),
      r: (isDash ? 4 + Math.random() * 3 : 2 + Math.random() * 2) * pow.trailSize,
      fade: isDash ? 0.03 : 0.045,
      col: isDash ? C.cyan : (player.boosting ? C.yellow : C.purple),
    });
  }

  function updateTrail(dt) {
    const f = dt / 16.7;
    for (let i = trail.length - 1; i >= 0; i--) {
      const p = trail[i];
      p.x += p.vx * f; p.y += p.vy * f;
      p.a -= p.fade * f; p.r *= 0.96;
      if (p.a <= 0.02 || p.r < 0.3) trail.splice(i, 1);
    }
  }

  /* ─── COMBO ─────────────────────────────────────────────────────── */
  function updateCombo(dt) {
    if (combo > 1) {
      comboTimer += dt;
      if (comboTimer >= SHIP_BASE.comboDecay) {
        combo = 1; comboTimer = 0;
        if (CB.onComboUpdate) CB.onComboUpdate(combo);
      }
    }
  }

  function incrementCombo() {
    comboTimer = 0;
    combo = Math.min(combo + 1, SHIP_BASE.comboMax);
    if (CB.onComboUpdate) CB.onComboUpdate(combo);
  }

  /* ─── SPAWNING ──────────────────────────────────────────────────── */
  function updateSpawning(dt) {
    if (!waveActive || spawnQueue.length === 0) return;
    spawnTimer += dt;
    while (spawnQueue.length > 0 && spawnTimer >= spawnQueue[0].delay) {
      enemies.push(createEnemy(spawnQueue.shift().type));
    }
  }

  /* ─── ENEMIES ───────────────────────────────────────────────────── */
  function updateEnemies(dt) {
    const f = dt / 16.7;
    for (let ei = enemies.length - 1; ei >= 0; ei--) {
      const e = enemies[ei];
      if (!e.active) { enemies.splice(ei, 1); continue; }
      if (e.hitTimer > 0) e.hitTimer -= dt;

      switch (e.type) {
        case 'drone':
          e.x += e.vx * f; e.y += e.vy * f;
          if (e.x < e.w / 2 || e.x > W - e.w / 2) e.vx *= -1;
          if (e.y > H + 50) { e.active = false; damagePlayer(1); continue; }
          break;
        case 'speeder':
          e.x += e.vx * f; e.y += e.vy * f;
          if (e.x < -60 || e.x > W + 60) { e.active = false; continue; }
          break;
        case 'tank':
          e.x += e.vx * f; e.y += e.vy * f;
          if (e.x < e.w / 2 || e.x > W - e.w / 2) e.vx *= -1;
          if (e.y > H + 60) { e.active = false; damagePlayer(1); continue; }
          break;
        case 'boss': updateBoss(e, dt); break;
      }

      if (e.type !== 'boss') {
        e.shootTimer += dt;
        if (e.shootTimer >= e.shootInterval) { e.shootTimer = 0; enemyShoot(e, e.type === 'tank' ? 3 : 1); }
      }

      // Bullet → enemy
      for (let bi = bullets.length - 1; bi >= 0; bi--) {
        const b = bullets[bi];
        if (!b.active) continue;
        if (circleRect(b.x, b.y, 5, e.x - e.w/2, e.y - e.h/2, e.w, e.h)) {
          b.active = false;
          bulletsHit++;
          e.hp -= b.dmg;
          e.hitTimer = 150;
          AudioEngine.playEnemyHit();
          if (e.type === 'boss') AudioEngine.playBossHit();

          if (e.hp <= 0) {
            e.active = false;
            kills++;
            incrementCombo();

            // Aim streak check
            aimStreak++;
            if (aimStreak >= 5) {
              const bonus = 500;
              score += bonus;
              spawnBonusText('🎯 PERFECT AIM! +500', C.yellow);
              aimStreak = 0;
            }

            const baseVal  = e.scoreVal * (wave >= 5 ? 2 : 1);
            const gained   = Math.round(baseVal * combo * scoreMult);
            score += gained;
            if (CB.onScoreUpdate) CB.onScoreUpdate(score);

            spawnExplosion(e.x, e.y, e.type === 'boss' ? 60 : (e.type === 'tank' ? 35 : 20), e.col);
            AudioEngine.playEnemyDestroy();
            Effects.shake(e.type === 'boss' ? 14 : 5, e.type === 'boss' ? 500 : 200);

            const rect = canvas.getBoundingClientRect();
            let popLabel = '+' + gained.toLocaleString();
            if (combo > 1 && scoreMult > 1) popLabel += ' ×' + combo + ' ⭐×' + scoreMult;
            else if (combo > 1)             popLabel += ' ×' + combo;
            else if (scoreMult > 1)         popLabel += ' ⭐×' + scoreMult;
            Effects.scorePop(rect.left + e.x, rect.top + e.y, popLabel,
              scoreMult > 1 ? C.yellow : (combo >= 3 ? C.pink : C.cyan));

            maybeDropPickup(e);
            if (e.type === 'boss') { if (CB.onBossKill) CB.onBossKill(); AudioEngine.playLevelUp(); }
            if (CB.onEnemyKilled) CB.onEnemyKilled(kills);
          }
        }
      }

      // Player body collision
      if (e.active && player && player.iframes <= 0 && !player.invincible && !player.dashing) {
        if (circleRect(player.x, player.y, 14, e.x - e.w/2, e.y - e.h/2, e.w, e.h)) {
          e.active = false;
          spawnExplosion(e.x, e.y, 20, e.col);
          damagePlayer(e.type === 'boss' ? 2 : 1);
        }
      }
    }
  }

  function updateBoss(e, dt) {
    if (e.phase === 0) {
      e.y += 1.2 * (dt / 16.7);
      if (e.y >= e.targetY) { e.y = e.targetY; e.phase = 1; }
      return;
    }
    if (e.phase === 1 && e.hp < e.maxHp / 2) {
      e.phase = 2; e.vx *= 1.6; e.shootInterval = 500;
      AudioEngine.playBossAlarm();
      Effects.hitFlash('rgba(236,72,153,.5)', 300);
    }
    e.x += e.vx * (dt / 16.7);
    if (e.x < e.w/2 + 20 || e.x > W - e.w/2 - 20) {
      e.vx *= -1; e.y = Math.min(e.y + 15, 180);
    }
    e.shootTimer += dt;
    if (e.shootTimer >= e.shootInterval) { e.shootTimer = 0; bossShoot(e, e.phase === 2 ? 7 : 5); }
  }

  /* ─── BULLETS ───────────────────────────────────────────────────── */
  function updateBullets(dt) {
    const f = dt / 16.7;
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * f; b.y += b.vy * f;
      if (b.y < -20 || b.y > H + 20 || b.x < -20 || b.x > W + 20) {
        // Missed — reset aim streak
        aimStreak = 0;
        bullets.splice(i, 1);
      } else if (!b.active) {
        // Deactivated by collision in updateEnemies
        bullets.splice(i, 1);
      }
    }
  }

  function updateEBullets(dt) {
    const f = dt / 16.7;
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i];
      b.x += b.vx * f; b.y += b.vy * f;
      if (b.y > H + 20 || b.y < -20 || b.x < -20 || b.x > W + 20) { eBullets.splice(i, 1); continue; }
      if (player && player.iframes <= 0 && !player.invincible && !player.dashing) {
        const dx = b.x - player.x, dy = b.y - player.y;
        if (dx * dx + dy * dy < 14 * 14) { eBullets.splice(i, 1); damagePlayer(1); }
      }
    }
  }

  /* ─── PICKUPS ───────────────────────────────────────────────────── */
  function updatePickups(dt) {
    const f = dt / 16.7;
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      if (!p.active) { pickups.splice(i, 1); continue; }
      p.vy = Math.min(p.vy + p.gravity * f, p.vy_max);
      p.x += p.vx * f;
      p.y += p.vy * f;
      p.pulseT += dt * 0.005;
      // Bounce off walls
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); }
      if (p.x > W - p.r) { p.x = W - p.r; p.vx = -Math.abs(p.vx); }
      // Remove if off bottom
      if (p.y > H + 40) { pickups.splice(i, 1); continue; }
      // Collect
      if (player) {
        const dx = p.x - player.x, dy = p.y - player.y;
        if (dx * dx + dy * dy < (24 + p.r) * (24 + p.r)) {
          p.active = false;
          applyPickup(p.type);
          spawnExplosion(p.x, p.y, 6, p.col);
        }
      }
    }
  }

  /* ─── ACTIVE POWERUPS ───────────────────────────────────────────── */
  function updateActivePowerups(dt) {
    if (activePowerup.rapidFire > 0) {
      activePowerup.rapidFire -= dt;
      if (activePowerup.rapidFire <= 0) {
        activePowerup.rapidFire = 0;
        if (CB.onPowerupEnd) CB.onPowerupEnd('rapidFire');
      } else {
        if (CB.onPowerupTick) CB.onPowerupTick(1 - activePowerup.rapidFire / POWERUP_DUR, 'rapidFire');
      }
    }
    if (activePowerup.invincible > 0) {
      activePowerup.invincible -= dt;
      if (activePowerup.invincible <= 0) {
        activePowerup.invincible = 0;
        if (player) player.invincible = false;
        if (CB.onPowerupEnd) CB.onPowerupEnd('invincible');
      } else {
        if (CB.onPowerupTick) CB.onPowerupTick(1 - activePowerup.invincible / POWERUP_DUR, 'invincible');
      }
    }
  }

  /* ─── PARTICLES ─────────────────────────────────────────────────── */
  function updateParticles(dt) {
    const f = dt / 16.7;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * f; p.y += p.vy * f; p.vy += 0.08 * f;
      p.a -= p.fade * f; p.r *= 0.985;
      if (p.a <= 0.01 || p.r <= 0.3) particles.splice(i, 1);
    }
  }

  /* ─── WAVE COMPLETE ─────────────────────────────────────────────── */
  function checkWaveComplete() {
    if (!waveActive || waveEndingGuard) return;
    if (spawnQueue.length === 0 && enemies.length === 0) {
      waveEndingGuard = true; waveActive = false;

      // Wave clear bonus
      const baseBonus = wave * 500;
      const bonus     = noDamageThisWave ? baseBonus * 2 : baseBonus;
      score += bonus;
      if (CB.onScoreUpdate) CB.onScoreUpdate(score);
      const bonusMsg = noDamageThisWave
        ? '🏆 PERFECT WAVE! +' + bonus
        : '✓ WAVE CLEAR +' + bonus;
      spawnBonusText(bonusMsg, noDamageThisWave ? C.yellow : C.green);

      if (CB.onWaveComplete) CB.onWaveComplete();

      if (wave >= lastWave) {
        setState(State.ENDING);
        finishRun('onVictory', {
          score, wave, kills, powerLevel: powerLevel + 1,
          maxShields: player ? player.maxShields : 0,
        }, 1500);
      } else {
        setState(State.WAVE_TRANS);
        wave++;
        if (CB.onWaveUpdate) CB.onWaveUpdate(wave);
        AudioEngine.playLevelUp();
        scheduleWave(wave);
      }
    }
  }

  /* ─── SHOOTING ──────────────────────────────────────────────────── */
  function fireBullet(pow) {
    if (!player) return;
    pow = pow || POWER_LEVELS[powerLevel];
    AudioEngine.playShoot();
    bulletsFired++;

    // Aim toward drag point (or straight up if not dragging)
    let angle;
    if (isDragging) {
      const dx = dragX - player.x, dy = dragY - player.y;
      const dist = Math.sqrt(dx*dx+dy*dy);
      angle = dist > 10 ? Math.atan2(dy, dx) : player.angle - Math.PI / 2;
    } else {
      angle = player.angle - Math.PI / 2;
    }

    const weapon = loadout.weapon || {};
    const bulletSpeed = (11 + powerLevel * 0.3) * (Number(weapon.speed) || 1);
    const muzzleX = player.x + Math.cos(angle) * 22;
    const muzzleY = player.y + Math.sin(angle) * 22;
    const dmg     = pow.bulletDmg * (loadout.damage || 1) * (Number(weapon.damage) || 1) * (1 + (loadout.upgrades.weapons || 0) * .1);
    const baseCount = Math.min(pow.bulletCount + Math.max(0, (Number(weapon.projectiles) || 1) - 1), 5);
    const count   = activePowerup.rapidFire > 0 ? Math.min(baseCount + 2, 5) : baseCount;

    if (count === 1) {
      bullets.push({ x: muzzleX, y: muzzleY, vx: Math.cos(angle) * bulletSpeed, vy: Math.sin(angle) * bulletSpeed, active: true, dmg, col: C.cyan });
    } else {
      const spread = count <= 2 ? 0.12 : 0.18;
      for (let i = 0; i < count; i++) {
        const a = angle + (i - (count - 1) / 2) * spread;
        bullets.push({ x: muzzleX, y: muzzleY, vx: Math.cos(a) * bulletSpeed, vy: Math.sin(a) * bulletSpeed, active: true, dmg, col: C.cyan });
      }
      spawnExplosion(muzzleX, muzzleY, 2, C.cyan);
    }
  }

  function enemyShoot(enemy, count) {
    if (!player) return;
    if (eBullets.length >= 150) return;
    const ang = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    const spd = 3.5 + wave * 0.1;
    if (count === 1) {
      eBullets.push({ x: enemy.x, y: enemy.y + enemy.h/2, vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd, active: true, col: enemy.col });
    } else {
      const spread = Math.PI / (count * 2);
      for (let i = 0; i < count; i++) {
        const a = ang - (count-1)*spread/2 + i*spread;
        eBullets.push({ x: enemy.x, y: enemy.y + enemy.h/2, vx: Math.cos(a)*spd, vy: Math.sin(a)*spd, active: true, col: enemy.col });
      }
    }
  }

  function bossShoot(boss, count) {
    if (eBullets.length >= 150) return;
    const baseAng = Math.PI / 2, spread = Math.PI / 5;
    for (let i = 0; i < count; i++) {
      const a = baseAng - (count-1)*spread/2 + i*spread;
      eBullets.push({ x: boss.x, y: boss.y+boss.h/2, vx: Math.cos(a)*4, vy: Math.sin(a)*4, active: true, col: C.pink });
    }
    if (player) {
      const atp = Math.atan2(player.y-boss.y, player.x-boss.x);
      eBullets.push({ x: boss.x, y: boss.y, vx: Math.cos(atp)*5, vy: Math.sin(atp)*5, active: true, col: C.yellow });
    }
  }

  /* ─── DAMAGE ────────────────────────────────────────────────────── */
  function damagePlayer(amount) {
    if (!player || player.iframes > 0 || player.invincible || player.dashing) return;
    combo = 1; comboTimer = 0; aimStreak = 0;
    noDamageThisWave = false;
    if (CB.onComboUpdate) CB.onComboUpdate(combo);
    player.shields -= amount;
    player.iframes  = 1200;
    player.shieldRegenTimer = 0;
    AudioEngine.playPlayerHit();
    Effects.hitFlash('rgba(236,72,153,.4)', 180);
    Effects.shake(10, 350);
    if (CB.onShieldUpdate) CB.onShieldUpdate(Math.max(0, player.shields));
    if (player.shields <= 0) { player.shields = 0; triggerGameOver(); }
  }

  function triggerGameOver() {
    if (!setState(State.ENDING)) return;
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    AudioEngine.playGameOver();
    if (player) spawnExplosion(player.x, player.y, 55, C.pink);
    finishRun('onGameOver', {
      score, wave, kills, powerLevel: powerLevel + 1,
      maxShields: player ? player.maxShields : 0,
    }, 800);
  }

  /* ─── EXPLOSIONS ────────────────────────────────────────────────── */
  function spawnExplosion(x, y, count, col) {
    if (!particlesEnabled) return;
    for (let i = 0; i < count; i++) {
      if (particles.length >= 500) break;
      const ang = Math.random() * Math.PI * 2, spd = Math.random() * 5 + 1;
      particles.push({ x, y, vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd, r: Math.random()*4+1, a:1, fade:0.025+Math.random()*0.02, col });
    }
    for (let i = 0; i < 8; i++) {
      if (particles.length >= 500) break;
      const ang = (i/8) * Math.PI * 2;
      particles.push({ x, y, vx: Math.cos(ang)*(3+Math.random()*3), vy: Math.sin(ang)*(3+Math.random()*3), r:1.5, a:1, fade:0.03, col: C.yellow });
    }
  }

  function circleRect(cx, cy, cr, rx, ry, rw, rh) {
    const nx = Math.max(rx, Math.min(cx, rx + rw));
    const ny = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy < cr * cr;
  }

  /* ═══════════════════════════════════════════════════════════════════
     RENDER
  ═══════════════════════════════════════════════════════════════════ */
  function render() {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    drawDragTarget();
    drawStars();
    drawTrail();
    drawParticles();
    drawPickups();
    drawEBullets();
    drawBullets();
    drawEnemies();
    if (player) drawPlayer();
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, C.bgGrad0); grad.addColorStop(1, C.bgGrad1);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.bgGrid; ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  }

  /* Returns true when the background colour indicates a light theme */
  function _isLightMode() {
    const c = C.bgGrad0;
    return typeof c === 'string' && (c[1] === 'E' || c[1] === 'D' || c[1] === 'e' || c[1] === 'd' ||
      c[1] === 'F' || c[1] === 'f' || c[1] === 'C' || c[1] === 'c');
  }

  /* ── Drag target indicator ── */
  function drawDragTarget() {
    if (!isDragging || !player) return;
    const dx = dragX - player.x, dy = dragY - player.y;
    const dist = Math.sqrt(dx*dx+dy*dy);
    if (dist < 10) return;
    const t = performance.now() * 0.003;
    // Animated crosshair at drag point
    ctx.save();
    ctx.translate(dragX, dragY);
    ctx.rotate(t);
    ctx.strokeStyle = C.cyan;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.55;
    const r = 10;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r + 6, 0); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    // Dotted line from ship to drag point
    ctx.save();
    ctx.setLineDash([4, 8]);
    ctx.strokeStyle = C.cyan;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.18;
    ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(dragX, dragY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawStars() {
    const alphaScale = _isLightMode() ? 0.25 : 1;
    for (const s of stars) {
      const r = s.r * (s.layer + 1) * 0.5;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + (s.a * alphaScale) + ')'; ctx.fill();
    }
  }

  function drawTrail() {
    for (const p of trail) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col; ctx.globalAlpha = p.a; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col; ctx.globalAlpha = p.a; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ── Pickups (all types) ── */
  function drawPickups() {
    const now = performance.now();
    for (const p of pickups) {
      if (!p.active) continue;
      const pulse = 1 + Math.sin(p.pulseT) * 0.15;
      const hover = Math.sin(now * 0.003 + p.pulseT) * 3; // floating up/down
      ctx.save();
      ctx.translate(p.x, p.y + hover);
      ctx.scale(pulse, pulse);

      // Glow halo
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r + 8);
      glow.addColorStop(0, p.col + '44');
      glow.addColorStop(1, p.col + '00');
      ctx.beginPath(); ctx.arc(0, 0, p.r + 8, 0, Math.PI * 2);
      ctx.fillStyle = glow; ctx.fill();

      // Outer ring
      ctx.beginPath(); ctx.arc(0, 0, p.r + 3, 0, Math.PI * 2);
      ctx.strokeStyle = p.col; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.5; ctx.stroke();
      ctx.globalAlpha = 1;

      // Core disc
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + '33'; ctx.fill();
      ctx.strokeStyle = p.col; ctx.lineWidth = 2; ctx.stroke();

      // Icon
      ctx.font = (p.r > 14 ? '15px' : '13px') + ' serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.shadowBlur = 6; ctx.shadowColor = p.col;
      ctx.fillText(p.icon, 0, 0);
      ctx.shadowBlur = 0;

      ctx.restore();
    }
  }

  function drawBullets() {
    for (const b of bullets) {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(ang + Math.PI / 2);
      ctx.shadowBlur = 14 + powerLevel * 1.5; ctx.shadowColor = b.col;
      const grad = ctx.createLinearGradient(0, -10, 0, 10);
      grad.addColorStop(0, b.col); grad.addColorStop(1, b.col + '44');
      ctx.fillStyle = grad;
      const w = 2 + (b.dmg > 1 ? b.dmg * 0.5 : 0);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-w, -9, w * 2, 18, 3);
      else { ctx.rect(-w, -9, w * 2, 18); }
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEBullets() {
    for (const b of eBullets) {
      ctx.save();
      ctx.shadowBlur = 10; ctx.shadowColor = b.col; ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemies() {
    for (const e of enemies) {
      if (!e.active) continue;
      ctx.save(); ctx.translate(e.x, e.y);
      if (e.hitTimer > 0) ctx.globalAlpha = 0.7 + Math.sin(e.hitTimer * 0.1) * 0.3;
      switch (e.type) {
        case 'drone':   drawDrone(e);   break;
        case 'speeder': drawSpeeder(e); break;
        case 'tank':    drawTank(e);    break;
        case 'boss':    drawBoss(e);    break;
      }
      ctx.restore();
    }
  }

  function drawDrone(e) {
    const c = e.col;
    ctx.shadowBlur = 14; ctx.shadowColor = c; ctx.strokeStyle = c; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i/6)*Math.PI*2 - Math.PI/6;
      i===0 ? ctx.moveTo(Math.cos(a)*13, Math.sin(a)*13) : ctx.lineTo(Math.cos(a)*13, Math.sin(a)*13);
    }
    ctx.closePath(); ctx.fillStyle = c+'22'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI*2); ctx.fillStyle = c; ctx.fill();
    drawHpBar(e, -13, 17, 26);
  }

  function drawSpeeder(e) {
    const c = e.col;
    ctx.shadowBlur = 12; ctx.shadowColor = c; ctx.strokeStyle = c; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0,10); ctx.lineTo(-11,-10); ctx.lineTo(-5,-5); ctx.lineTo(0,-12); ctx.lineTo(5,-5); ctx.lineTo(11,-10);
    ctx.closePath(); ctx.fillStyle = c+'22'; ctx.fill(); ctx.stroke();
    drawHpBar(e, -11, 14, 22);
  }

  function drawTank(e) {
    const c = e.col;
    ctx.shadowBlur = 16; ctx.shadowColor = c; ctx.strokeStyle = c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(-18,-18,36,36); ctx.fillStyle = c+'22'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = c+'88';
    ctx.strokeRect(-12,-12,24,8); ctx.strokeRect(-12,4,24,8);
    ctx.lineWidth = 3; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(0,-6); ctx.lineTo(0,-24); ctx.stroke();
    drawHpBar(e, -18, 22, 36);
  }

  function drawBoss(e) {
    const t = performance.now() * 0.002;
    const c = e.phase === 2 ? C.pink : C.purple;
    ctx.shadowBlur = 30; ctx.shadowColor = c;
    ctx.beginPath(); ctx.arc(0,0,36,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
    ctx.save(); ctx.rotate(t);
    for (let i = 0; i < 6; i++) {
      const a = (i/6)*Math.PI*2;
      ctx.beginPath(); ctx.arc(Math.cos(a)*28,Math.sin(a)*28,6,0,Math.PI*2);
      ctx.fillStyle=c; ctx.globalAlpha=0.7; ctx.fill(); ctx.globalAlpha=1;
    }
    ctx.restore();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i/6)*Math.PI*2 + t*0.5;
      i===0 ? ctx.moveTo(Math.cos(a)*20,Math.sin(a)*20) : ctx.lineTo(Math.cos(a)*20,Math.sin(a)*20);
    }
    ctx.closePath(); ctx.fillStyle=c+'33'; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
    const cg = ctx.createRadialGradient(0,0,0,0,0,12);
    cg.addColorStop(0,'#fff'); cg.addColorStop(0.5,c); cg.addColorStop(1,c+'00');
    ctx.beginPath(); ctx.arc(0,0,12,0,Math.PI*2); ctx.fillStyle=cg; ctx.fill();
    ctx.shadowBlur=0;
    const pct=e.hp/e.maxHp, bw=70, bh=8;
    ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(-bw/2,42,bw,bh);
    ctx.fillStyle = pct>0.5 ? C.green : (pct>0.25 ? C.yellow : C.pink);
    ctx.fillRect(-bw/2,42,bw*pct,bh);
    ctx.strokeStyle='rgba(255,255,255,.2)'; ctx.lineWidth=1; ctx.strokeRect(-bw/2,42,bw,bh);
    ctx.font="bold 9px 'Orbitron',monospace"; ctx.fillStyle=c; ctx.textAlign='center';
    ctx.fillText(e.name || 'NEXUS CORE', 0, 58);
  }

  function drawHpBar(e, x, y, w) {
    const pct = e.hp / e.maxHp;
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = pct > 0.5 ? C.green : (pct > 0.25 ? C.yellow : C.pink);
    ctx.fillRect(x, y, w * pct, 3);
  }

  /* ── PLAYER DRAWING ── */
  function drawPlayer() {
    const now = performance.now();
    const pow = POWER_LEVELS[powerLevel];
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.rotate(player.bankAngle);

    // Iframe flicker
    if (player.iframes > 0 && !player.invincible && !player.dashing) {
      if (Math.floor(player.iframes / 80) % 2 === 0) ctx.globalAlpha = 0.25;
    }
    if (player.dashing) ctx.globalAlpha = 0.5 + Math.sin(now * 0.08) * 0.3;

    // Power level glow ring
    if (powerLevel > 0) {
      const ringR = 28 + powerLevel * 1.5;
      const glowGrad = ctx.createRadialGradient(0, 0, ringR - 4, 0, 0, ringR + 6);
      glowGrad.addColorStop(0, C.cyan + '55');
      glowGrad.addColorStop(1, C.cyan + '00');
      ctx.beginPath(); ctx.arc(0, 0, ringR + 6, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad; ctx.fill();
    }

    // Invincible shield bubble
    if (player.invincible && activePowerup.invincible > 0) {
      const shieldR = 32 + Math.sin(now * 0.008) * 4;
      ctx.beginPath(); ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.55; ctx.shadowBlur = 24; ctx.shadowColor = C.cyan; ctx.stroke();
      ctx.save(); ctx.rotate(now * 0.003);
      for (let i = 0; i < 4; i++) {
        const a = (i/4) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a)*shieldR, Math.sin(a)*shieldR, 3, 0, Math.PI*2);
        ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.8; ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }

    // Engine flames — size scales with powerLevel
    const flameScale = pow.trailSize;
    const engineFlare = (0.5 + Math.sin(player.thrustAnim * 2) * 0.3 + player.boostGlow * 0.5) * flameScale;
    const engineCol   = player.boosting ? C.yellow : C.purple;
    ctx.beginPath(); ctx.arc(-12, 10, (5 + engineFlare * 3), 0, Math.PI*2);
    ctx.fillStyle = engineCol; ctx.globalAlpha = 0.35 * engineFlare; ctx.fill();
    ctx.beginPath(); ctx.arc(12, 10, (5 + engineFlare * 3), 0, Math.PI*2);
    ctx.fillStyle = engineCol; ctx.globalAlpha = 0.35 * engineFlare; ctx.fill();
    ctx.globalAlpha = 1;

    const flameLen = (14 + Math.sin(player.thrustAnim) * 8 + player.boostGlow * 20) * flameScale;
    const flameWid = (5 + player.boostGlow * 4) * flameScale;
    drawFlame(ctx, -12, 10, flameLen, flameWid, engineCol);
    drawFlame(ctx, 12, 10, flameLen, flameWid, engineCol);
    if (player.boostGlow > 0.1) drawFlame(ctx, 0, 12, flameLen * 0.7 * player.boostGlow, flameWid * 0.6, C.cyan);

    // Hull
    const glowIntensity = 20 + powerLevel * 3 + player.boostGlow * 15;
    ctx.shadowBlur = glowIntensity; ctx.shadowColor = C.cyan;
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0,-22); ctx.lineTo(-8,-8); ctx.lineTo(-16,8); ctx.lineTo(-10,14);
    ctx.lineTo(-6,10); ctx.lineTo(0,12); ctx.lineTo(6,10); ctx.lineTo(10,14);
    ctx.lineTo(16,8);  ctx.lineTo(8,-8);
    ctx.closePath();
    ctx.fillStyle = C.cyanFill; ctx.fill(); ctx.stroke();

    // Wing detail
    ctx.lineWidth = 1; ctx.strokeStyle = C.purple;
    ctx.beginPath();
    ctx.moveTo(-8,-8); ctx.lineTo(-16,8);
    ctx.moveTo(8,-8);  ctx.lineTo(16,8);
    ctx.stroke();

    // Cockpit
    const cockpitGrad = ctx.createRadialGradient(0,-12,0,0,-12,7);
    cockpitGrad.addColorStop(0,'#fff'); cockpitGrad.addColorStop(0.4,C.cyanCockpit); cockpitGrad.addColorStop(1,C.cyan+'44');
    ctx.beginPath(); ctx.ellipse(0,-12,5,7,0,0,Math.PI*2);
    ctx.fillStyle = cockpitGrad; ctx.shadowColor = C.cyan; ctx.shadowBlur = 10; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-1.5,-15,2,3,-0.3,0,Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.shadowBlur=0; ctx.fill();

    // Power level indicator dots below cockpit
    if (powerLevel > 0) {
      const dotR = 2;
      const totalW = powerLevel * (dotR * 2 + 2) - 2;
      for (let i = 0; i < powerLevel; i++) {
        const dx = -totalW/2 + i * (dotR*2+2) + dotR;
        ctx.beginPath(); ctx.arc(dx, 18, dotR, 0, Math.PI*2);
        ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.8; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Dash ring
    if (!player.dashing && player.dashCooldown <= 0) {
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI*2);
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 1;
      ctx.globalAlpha = 0.18 + Math.sin(now * 0.005) * 0.08;
      ctx.setLineDash([4, 8]); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }

    // Combo indicator
    if (combo > 1) {
      ctx.shadowBlur = 0;
      ctx.font = "bold 10px 'Orbitron',monospace"; ctx.textAlign='center'; ctx.textBaseline='bottom';
      const comboColor = combo >= 4 ? C.yellow : (combo >= 3 ? C.pink : C.cyan);
      ctx.fillStyle = comboColor; ctx.globalAlpha = 0.9;
      ctx.fillText('×' + combo, 0, -30);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawFlame(ctx, ex, ey, len, wid, col) {
    const fg = ctx.createLinearGradient(ex, ey, ex, ey + len);
    fg.addColorStop(0, col); fg.addColorStop(0.4, col+'aa'); fg.addColorStop(1,'transparent');
    ctx.beginPath();
    ctx.moveTo(ex - wid/2, ey); ctx.lineTo(ex, ey + len); ctx.lineTo(ex + wid/2, ey);
    ctx.fillStyle = fg; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
  }

  /* ─── INPUT BINDING ─────────────────────────────────────────────── */
  let _keyDown, _keyUp, _mouseDown, _mouseUp, _mouseMove;
  let _touchStart, _touchMove, _touchEnd;
  let _joyStart, _joyMove, _joyEnd;
  let _fireTouchStart, _fireTouchEnd;
  let joyBaseX = 0, joyBaseY = 0;

  function bindInput() {
    _keyDown = e => {
      if (!keys[e.code] && player && !player.dashing && player.dashCooldown <= 0) {
        const dirMap = { ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1] };
        if (dirMap[e.code]) {
          const now = performance.now();
          if (player.lastDirKey === e.code && now - player.lastDirTime < 280) {
            const [dx,dy] = dirMap[e.code];
            triggerDash(dx, dy);
            player.lastDirKey = ''; player.lastDirTime = 0;
          } else { player.lastDirKey = e.code; player.lastDirTime = now; }
        }
      }
      keys[e.code] = true;
      if (e.code === 'Space') e.preventDefault();
    };
    _keyUp = e => { keys[e.code] = false; };

    /* ── MOUSE: drag-to-move ──
       mousedown → starts drag, sets isDragging=true
       mousemove → updates dragX/dragY while button held
       mouseup   → stops drag
    */
    _mouseDown = e => {
      // Only handle left button (0)
      if (e.button !== 0) return;
      isDragging = true;
      const rect = canvas.getBoundingClientRect();
      dragX = (e.clientX - rect.left) * (W / rect.width);
      dragY = (e.clientY - rect.top)  * (H / rect.height);
    };
    _mouseMove = e => {
      const rect = canvas.getBoundingClientRect();
      const cx = (e.clientX - rect.left) * (W / rect.width);
      const cy = (e.clientY - rect.top)  * (H / rect.height);
      // Only update aim when pointer is within canvas bounds
      if (cx >= 0 && cx <= W && cy >= 0 && cy <= H) {
        if (isDragging) { dragX = cx; dragY = cy; }
      }
    };
    _mouseUp = () => { isDragging = false; };

    /* ── TOUCH: single finger drag on canvas = move + aim ──
       joystick zone has its own handlers and overrides this
    */
    _touchStart = e => {
      e.preventDefault();
      if (e.touches.length > 0) {
        isDragging = true;
        const rect = canvas.getBoundingClientRect();
        dragX = (e.touches[0].clientX - rect.left) * (W / rect.width);
        dragY = (e.touches[0].clientY - rect.top)  * (H / rect.height);
      }
    };
    _touchMove = e => {
      e.preventDefault();
      if (isDragging && e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        dragX = (e.touches[0].clientX - rect.left) * (W / rect.width);
        dragY = (e.touches[0].clientY - rect.top)  * (H / rect.height);
      }
    };
    _touchEnd = e => {
      e.preventDefault();
      if (e.touches.length === 0) isDragging = false;
    };

    window.addEventListener('keydown', _keyDown);
    window.addEventListener('keyup',   _keyUp);
    if (canvas) {
      canvas.addEventListener('mousedown',  _mouseDown);
      canvas.addEventListener('mousemove',  _mouseMove);
      canvas.addEventListener('mouseup',    _mouseUp);
      window.addEventListener('mouseup',    _mouseUp); // catch release outside canvas
      canvas.addEventListener('touchstart', _touchStart, { passive: false });
      canvas.addEventListener('touchmove',  _touchMove,  { passive: false });
      canvas.addEventListener('touchend',   _touchEnd,   { passive: false });
    }

    /* ── Joystick (overrides canvas touch on its zone) ── */
    const jz = document.getElementById('joystickZone');
    if (jz) {
      _joyStart = e => {
        e.preventDefault(); joystickActive = true;
        isDragging = false; // joystick takes over movement
        const r = jz.getBoundingClientRect();
        joyBaseX = r.left + r.width / 2; joyBaseY = r.top + r.height / 2;
      };
      _joyMove = e => {
        e.preventDefault(); if (!joystickActive) return;
        const t = e.touches[0];
        const dx = t.clientX - joyBaseX, dy = t.clientY - joyBaseY;
        const dist = Math.sqrt(dx*dx+dy*dy) || 1, max = 30;
        joystickDX = (dx/dist) * Math.min(dist,max)/max;
        joystickDY = (dy/dist) * Math.min(dist,max)/max;
        const thumb = document.getElementById('joystickThumb');
        if (thumb) {
          const lim = Math.min(dist,max);
          thumb.style.transform = 'translate(' + (dx/dist)*lim + 'px,' + (dy/dist)*lim + 'px)';
        }
        // Update drag target in direction of joystick for ship rotation
        if (canvas && player && dist > 5) {
          const rect = canvas.getBoundingClientRect();
          dragX = player.x + (dx/dist) * 80;
          dragY = player.y + (dy/dist) * 80;
        }
      };
      _joyEnd = e => {
        e.preventDefault(); joystickActive = false; joystickDX = 0; joystickDY = 0;
        isDragging = false;
        const thumb = document.getElementById('joystickThumb');
        if (thumb) thumb.style.transform = '';
      };
      jz.addEventListener('touchstart', _joyStart, { passive: false });
      jz.addEventListener('touchmove',  _joyMove,  { passive: false });
      jz.addEventListener('touchend',   _joyEnd,   { passive: false });
    }

    /* ── Fire button (auto-fires when held) ── */
    const fb = document.getElementById('fireBtn');
    if (fb) {
      _fireTouchStart = e => {
        e.preventDefault();
        keys['Space'] = true;
        fb.classList.add('firing');
      };
      _fireTouchEnd = e => {
        e.preventDefault();
        keys['Space'] = false;
        fb.classList.remove('firing');
      };
      fb.addEventListener('touchstart', _fireTouchStart, { passive: false });
      fb.addEventListener('touchend',   _fireTouchEnd,   { passive: false });
      fb.addEventListener('touchcancel', () => { keys['Space'] = false; isDragging = false; fb.classList.remove('firing'); });
    }

    /* ── Boost button ── */
    const boostBtn = document.getElementById('boostBtn');
    if (boostBtn) {
      boostBtn.addEventListener('touchstart', e => { e.preventDefault(); keys['ShiftLeft'] = true; boostBtn.classList.add('active'); }, { passive: false });
      boostBtn.addEventListener('touchend',   e => { e.preventDefault(); keys['ShiftLeft'] = false; boostBtn.classList.remove('active'); }, { passive: false });
      boostBtn.addEventListener('touchcancel', () => { keys['ShiftLeft'] = false; boostBtn.classList.remove('active'); });
    }

    /* ── Dash button ── */
    const dashBtn = document.getElementById('dashBtn');
    if (dashBtn) {
      dashBtn.addEventListener('touchstart', e => {
        e.preventDefault();
        if (player && !player.dashing && player.dashCooldown <= 0) {
          const dx = joystickActive ? joystickDX : 0;
          const dy = joystickActive ? joystickDY : -1;
          triggerDash(dx, dy);
          dashBtn.classList.add('active');
          setTimeout(() => dashBtn.classList.remove('active'), 200);
        }
      }, { passive: false });
    }
  }

  function unbindInput() {
    window.removeEventListener('keydown', _keyDown);
    window.removeEventListener('keyup',   _keyUp);
    window.removeEventListener('mouseup', _mouseUp);
    if (canvas) {
      canvas.removeEventListener('mousedown',  _mouseDown);
      canvas.removeEventListener('mousemove',  _mouseMove);
      canvas.removeEventListener('mouseup',    _mouseUp);
      canvas.removeEventListener('touchstart', _touchStart);
      canvas.removeEventListener('touchmove',  _touchMove);
      canvas.removeEventListener('touchend',   _touchEnd);
    }
    const jz = document.getElementById('joystickZone');
    if (jz && _joyStart) {
      jz.removeEventListener('touchstart', _joyStart);
      jz.removeEventListener('touchmove',  _joyMove);
      jz.removeEventListener('touchend',   _joyEnd);
    }
    const fb = document.getElementById('fireBtn');
    if (fb && _fireTouchStart) {
      fb.removeEventListener('touchstart', _fireTouchStart);
      fb.removeEventListener('touchend',   _fireTouchEnd);
    }
    for (const k in keys) delete keys[k];
    isDragging = false; joystickActive = false; joystickDX = joystickDY = 0;
  }

  /* ─── PUBLIC API ────────────────────────────────────────────────── */
  function getStats() {
    return {
      score, wave, kills, combo,
      powerLevel: powerLevel + 1,
      shields: player ? Math.max(0, player.shields) : 0,
      maxShields: player ? player.maxShields : 0,
      state: gameState,
      pauseTime: Math.round(pauseTimer),
    };
  }

  function setParticles(val) { particlesEnabled = !!val; }

  function setColors(newColors) {
    if (!newColors || typeof newColors !== 'object') return;
    Object.assign(C, newColors);
    C.cyanFill    = hexToRgba(C.cyan, 0.15);
    C.cyanCockpit = hexToRgba(C.cyan, 0.70);
  }

  function setBgColors(grad0, grad1, grid) {
    C.bgGrad0 = grad0; C.bgGrad1 = grad1; C.bgGrid = grid;
  }

  function hexToRgba(hex, alpha) {
    if (!hex || hex.length < 7) return 'rgba(6,182,212,' + alpha + ')';
    return 'rgba(' + parseInt(hex.slice(1,3),16) + ',' + parseInt(hex.slice(3,5),16) + ',' + parseInt(hex.slice(5,7),16) + ',' + alpha + ')';
  }

  function isActive() {
    return gameState === State.PLAYING || gameState === State.PAUSED || gameState === State.WAVE_TRANS;
  }

  function getBounds() { return { W, H }; }
  function getLevel()  { return wave; }

  return { init, start, pause, resume, stop, restart, getStats, getBounds, getLevel, setParticles, setColors, setBgColors, isActive, State };
})();
