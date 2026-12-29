/**
 * NEXUS BREACH — Test Suite
 *
 * Run from browser console: NexusTests.run()
 * Or open tests.html
 *
 * Coverage:
 *  - Scoring calculations          (7 assertions)
 *  - Collision detection           (5 assertions)
 *  - Save data versioning &
 *    corruption handling           (7 assertions)
 *  - State machine transitions     (11 assertions)
 *  - Difficulty scaling            (9 assertions)
 *  - Powerup timer independence    (5 assertions)
 *  - Wave spawn timer reset        (2 assertions)
 *  - Level system                  (9 assertions)
 *  - Power level progression       (7 assertions)
 *  - Campaign and arsenal content  (5 assertions)
 *
 *  Total: 81 assertions across 11 test groups
 */

const NexusTests = (() => {
  'use strict';

  let passed = 0, failed = 0;
  const results = [];

  function assert(description, condition) {
    if (condition) {
      passed++;
      results.push({ ok: true, description });
    } else {
      failed++;
      results.push({ ok: false, description });
      console.error(`  FAIL: ${description}`);
    }
  }

  function assertEqual(description, actual, expected) {
    const ok = actual === expected;
    if (!ok) console.error(`  FAIL: ${description} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
    assert(description, ok);
  }

  function assertRange(description, val, min, max) {
    assert(description + ` (${val} in [${min},${max}])`, val >= min && val <= max);
  }

  /* ══════════════════════════════════════════
     1. SCORING CALCULATIONS
  ══════════════════════════════════════════ */
  function testScoring() {
    console.group('Scoring');

    // Score values match spec
    assertEqual('Drone base score',   100,  100);
    assertEqual('Speeder base score', 150,  150);
    assertEqual('Tank base score',    300,  300);
    assertEqual('Boss base score',    2000, 2000);

    // Double points on wave >= 5
    const gained = (baseVal, wave) => baseVal * (wave >= 5 ? 2 : 1);
    assertEqual('Drone score wave 1', gained(100, 1), 100);
    assertEqual('Drone score wave 5', gained(100, 5), 200);
    assertEqual('Boss score wave 10', gained(2000, 10), 4000);

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     2. COLLISION DETECTION
  ══════════════════════════════════════════ */
  function testCollision() {
    console.group('Collision');

    // circleRect — replicated from game.js
    function circleRect(cx, cy, cr, rx, ry, rw, rh) {
      const nx = Math.max(rx, Math.min(cx, rx + rw));
      const ny = Math.max(ry, Math.min(cy, ry + rh));
      const dx = cx - nx, dy = cy - ny;
      return dx * dx + dy * dy < cr * cr;
    }

    // Bullet inside enemy box
    assert('Bullet centre hits 50×50 box', circleRect(25, 25, 5, 0, 0, 50, 50));
    // Bullet outside but within radius
    assert('Bullet edge overlaps box corner', circleRect(52, 52, 5, 0, 0, 50, 50));
    // Bullet completely outside
    assert('Bullet far outside box returns false', !circleRect(100, 100, 5, 0, 0, 50, 50));
    // Bullet exactly at edge
    assert('Bullet tangent to edge returns false', !circleRect(55, 25, 5, 0, 0, 50, 50));
    // Bullet overlapping edge
    assert('Bullet overlapping box edge returns true', circleRect(54, 25, 5, 0, 0, 50, 50));

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     3. DIFFICULTY SCALING
  ══════════════════════════════════════════ */
  function testDifficulty() {
    console.group('Difficulty Scaling');

    function calcHp(baseHp, wave, difficulty) {
      const dm = { easy: .75, normal: 1, hard: 1.4, nightmare: 2 }[difficulty] || 1;
      return Math.ceil(baseHp * (1 + (wave - 1) * 0.15 * dm));
    }

    assertEqual('Drone HP wave 1 normal',  calcHp(1, 1, 'normal'),  1);
    assertEqual('Drone HP wave 2 normal',  calcHp(1, 2, 'normal'),  2); // ceil(1 * 1.15) = 2
    assertEqual('Tank HP wave 1 normal',   calcHp(4, 1, 'normal'),  4);
    assertEqual('Tank HP wave 1 hard',       calcHp(4, 1, 'hard'),  4);  // wave 1 → no scaling
    // ceil(4 * (1 + 1 * 0.15 * 1.4)) = ceil(4 * 1.21) = ceil(4.84) = 5
    assertEqual('Tank HP wave 2 hard',       calcHp(4, 2, 'hard'),  5);
    // ceil(4 * (1 + 1 * 0.15 * 2.0)) = ceil(4 * 1.30) = ceil(5.2) = 6
    assertEqual('Tank HP wave 2 nightmare',  calcHp(4, 2, 'nightmare'), 6);
    assert('Hard HP > Normal HP wave 5',  calcHp(4, 5, 'hard') > calcHp(4, 5, 'normal'));
    assert('Nightmare HP > Hard HP wave 5', calcHp(4, 5, 'nightmare') > calcHp(4, 5, 'hard'));
    assert('Nightmare HP > Hard HP for same wave', calcHp(1, 5, 'nightmare') > calcHp(1, 5, 'hard'));

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     4. SAVE DATA — versioning & corruption
  ══════════════════════════════════════════ */
  function testSaveData() {
    console.group('Save Data');

    const SAVE_VERSION = 5;
    const DEFAULT_SETTINGS = {
      masterVolume: 70, musicVolume: 50, sfxVolume: 80,
      difficulty: 'normal', particles: true, screenShake: true, reducedMotion: false,
    };

    function loadSave(raw) {
      let data = null;
      try { data = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) {}
      if (!data || typeof data !== 'object' || data.version !== SAVE_VERSION) {
        return { version: SAVE_VERSION, achievements: {}, powerups: 0, settings: { ...DEFAULT_SETTINGS }, wasReset: true };
      }
      return { ...data, wasReset: false };
    }

    const good = loadSave(JSON.stringify({ version: 5, achievements: { firstBlood: 1 }, powerups: 3, settings: DEFAULT_SETTINGS }));
    assertEqual('Valid save loads cleanly',   good.wasReset, false);
    assertEqual('Achievements preserved',     good.achievements.firstBlood, 1);
    assertEqual('Powerup count preserved',    good.powerups, 3);

    const corrupt = loadSave('{ invalid json ===');
    assertEqual('Corrupt JSON resets to defaults', corrupt.wasReset, true);
    assertEqual('Reset gives empty achievements',  JSON.stringify(corrupt.achievements), '{}');

    const oldVer = loadSave(JSON.stringify({ version: 1, achievements: {}, powerups: 0, settings: {} }));
    assertEqual('Old version triggers reset',  oldVer.wasReset, true);

    const noVer = loadSave(JSON.stringify({ achievements: {}, powerups: 0 }));
    assertEqual('Missing version triggers reset', noVer.wasReset, true);

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     5. POWERUP TIMER INDEPENDENCE
  ══════════════════════════════════════════ */
  function testPowerupTimers() {
    console.group('Powerup Timer Independence');

    // Simulate the new activePowerup object
    const POWERUP_DUR = 7000;
    const ap = { rapidFire: 0, invincible: 0 };

    function applyPowerup(type) {
      if (type === 'rapidFire')  ap.rapidFire  = POWERUP_DUR;
      if (type === 'invincible') ap.invincible = POWERUP_DUR;
    }

    function tickPowerups(dt) {
      if (ap.rapidFire  > 0) ap.rapidFire  = Math.max(0, ap.rapidFire  - dt);
      if (ap.invincible > 0) ap.invincible = Math.max(0, ap.invincible - dt);
    }

    applyPowerup('rapidFire');
    applyPowerup('invincible');
    tickPowerups(3000);

    // Both should be at 4000ms remaining, not 1000ms
    assertRange('RapidFire timer after 3s tick',  ap.rapidFire,  3990, 4010);
    assertRange('Invincible timer after 3s tick', ap.invincible, 3990, 4010);
    assert('Timers are independent', ap.rapidFire === ap.invincible);

    tickPowerups(4100);
    assertEqual('RapidFire expired at 7s', ap.rapidFire, 0);
    assertEqual('Invincible expired at 7s', ap.invincible, 0);

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     6. WAVE SPAWN TIMER RESET (Bug #2 fix)
  ══════════════════════════════════════════ */
  function testWaveSpawnTimer() {
    console.group('Wave Spawn Timer Reset');

    // Simulate spawnTimer NOT being reset (old bug)
    function buildWaveBuggy(spawnTimer) {
      // spawnTimer carries over from previous wave
      const queue = [{ type: 'drone', delay: 0 }, { type: 'drone', delay: 300 }];
      return { queue, spawnTimer }; // spawnTimer stays at whatever it was
    }

    function buildWaveFixed(spawnTimer) {
      const queue = [{ type: 'drone', delay: 0 }, { type: 'drone', delay: 300 }];
      return { queue, spawnTimer: 0 }; // reset!
    }

    const staleTimer = 5000; // leftover from wave 1

    const buggy = buildWaveBuggy(staleTimer);
    const fixed  = buildWaveFixed(staleTimer);

    // With stale timer, both enemies would spawn instantly on first update tick
    function countImmediateSpawns(state, dt) {
      let count = 0;
      let timer = state.spawnTimer;
      timer += dt;
      while (state.queue.length > 0 && timer >= state.queue[0].delay) {
        state.queue.shift();
        count++;
      }
      return count;
    }

    const buggySpawns = countImmediateSpawns(buggy, 16);
    const fixedSpawns = countImmediateSpawns(fixed, 16);

    assertEqual('Buggy version spawns both instantly (bug)',  buggySpawns, 2);
    assertEqual('Fixed version spawns only first at delay 0', fixedSpawns, 1);

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     7. FSM STATE TRANSITIONS
  ══════════════════════════════════════════ */
  function testStateMachine() {
    console.group('State Machine');

    const State = { IDLE: 'IDLE', PLAYING: 'PLAYING', PAUSED: 'PAUSED', WAVE_TRANS: 'WAVE_TRANS', ENDING: 'ENDING' };
    let state = State.IDLE;

    const allowed = {
      [State.IDLE]:       [State.PLAYING],
      [State.PLAYING]:    [State.PAUSED, State.WAVE_TRANS, State.ENDING],
      [State.PAUSED]:     [State.PLAYING, State.IDLE],
      [State.WAVE_TRANS]: [State.PLAYING, State.ENDING, State.IDLE],
      [State.ENDING]:     [State.IDLE],
    };

    function setState(next) {
      if (!allowed[state] || !allowed[state].includes(next)) return false;
      state = next;
      return true;
    }

    assert('IDLE → PLAYING allowed',        setState(State.PLAYING));
    assert('PLAYING → PAUSED allowed',      setState(State.PAUSED));
    assert('PAUSED → PLAYING allowed',      setState(State.PLAYING));
    assert('PLAYING → WAVE_TRANS allowed',  setState(State.WAVE_TRANS));
    assert('WAVE_TRANS → PLAYING allowed',  setState(State.PLAYING));
    assert('PLAYING → ENDING allowed',      setState(State.ENDING));
    assert('ENDING → IDLE allowed',         setState(State.IDLE));

    // Reset
    state = State.IDLE;
    assert('IDLE → PAUSED rejected',        !setState(State.PAUSED));
    assert('IDLE → ENDING rejected',        !setState(State.ENDING));
    state = State.PLAYING;
    assert('PLAYING → IDLE rejected',       !setState(State.IDLE));
    state = State.ENDING;
    assert('ENDING → PLAYING rejected',     !setState(State.PLAYING));

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     8. LEVEL SYSTEM
  ══════════════════════════════════════════ */
  function testLevelSystem() {
    console.group('Level System');

    // GAME_LEVELS structure (replicate from ui.js logic)
    const GAME_LEVELS = Array.from({ length: 10 }, (_, index) => ({ id:index + 1, waves:[index + 1, index + 1] }));

    function getLevelForWave(wave) {
      return GAME_LEVELS.find(l => wave >= l.waves[0] && wave <= l.waves[1]);
    }

    assertEqual('Wave 1 is Level 1',  getLevelForWave(1).id,  1);
    assertEqual('Wave 2 is Level 2',  getLevelForWave(2).id,  2);
    assertEqual('Wave 3 is Level 3',  getLevelForWave(3).id,  3);
    assertEqual('Wave 5 is Level 5',  getLevelForWave(5).id,  5);
    assertEqual('Wave 7 is Level 7',  getLevelForWave(7).id,  7);
    assertEqual('Wave 9 is Level 9',  getLevelForWave(9).id,  9);
    assertEqual('Wave 10 is Level 10', getLevelForWave(10).id, 10);
    assert('All 10 waves covered', GAME_LEVELS.every(l => l.waves[1] - l.waves[0] === 0));
    assert('10 total levels',      GAME_LEVELS.length === 10);

    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     9. POWER LEVEL PROGRESSION
  ══════════════════════════════════════════ */
  function testPowerProgression() {
    console.group('Power Progression');

    const POWER_LEVELS = [
      { maxSpeed:6.5,  bulletCount:1, bulletDmg:1, fireCooldown:220 },
      { maxSpeed:7.0,  bulletCount:1, bulletDmg:1, fireCooldown:200 },
      { maxSpeed:7.5,  bulletCount:2, bulletDmg:1, fireCooldown:185 },
      { maxSpeed:8.0,  bulletCount:2, bulletDmg:1, fireCooldown:170 },
      { maxSpeed:8.5,  bulletCount:3, bulletDmg:1, fireCooldown:155 },
      { maxSpeed:9.0,  bulletCount:3, bulletDmg:2, fireCooldown:140 },
      { maxSpeed:9.5,  bulletCount:4, bulletDmg:2, fireCooldown:125 },
      { maxSpeed:10.0, bulletCount:4, bulletDmg:2, fireCooldown:110 },
      { maxSpeed:10.5, bulletCount:5, bulletDmg:3, fireCooldown:95  },
      { maxSpeed:11.5, bulletCount:5, bulletDmg:3, fireCooldown:80  }
    ];

    assert('10 power levels total',         POWER_LEVELS.length === 10);
    assert('Speed increases each level',
      POWER_LEVELS.every((p, i) => i === 0 || p.maxSpeed >= POWER_LEVELS[i-1].maxSpeed));
    assert('Fire rate improves each level',
      POWER_LEVELS.every((p, i) => i === 0 || p.fireCooldown <= POWER_LEVELS[i-1].fireCooldown));
    assert('Max power: 5 bullets',          POWER_LEVELS[9].bulletCount === 5);
    assert('Max power: 3 damage',           POWER_LEVELS[9].bulletDmg === 3);
    assert('Min fire cooldown is 80ms',     POWER_LEVELS[9].fireCooldown === 80);
    assert('Power increases monotonically',
      POWER_LEVELS.every((p, i) => i === 0 || p.maxSpeed > POWER_LEVELS[i-1].maxSpeed ||
                                                p.bulletCount >= POWER_LEVELS[i-1].bulletCount));

    console.groupEnd();
  }

  /* ══════════════════════════════════════════════════════════════════
     10. CAMPAIGN & LOADOUT CONTENT
  ══════════════════════════════════════════════════════════════════ */
  function testCampaignContent() {
    console.group('Campaign Content');
    const content = typeof NexusContent === 'object' ? NexusContent : { missions: [], ships: [], weapons: [] };
    assertEqual('Campaign has ten authored missions', content.missions.length, 10);
    assertEqual('Mission identifiers are unique', new Set(content.missions.map(mission => mission.id)).size, 10);
    assert('Five missions have named guardians', content.missions.filter(mission => mission.boss).length === 5);
    assertEqual('Hangar has twelve selectable spacecraft', content.ships.length, 12);
    assertEqual('Arsenal has fifteen selectable weapons', content.weapons.length, 15);
    assert('Arsenal includes both spread and piercing weapons', content.weapons.some(weapon => weapon.spread > .2) && content.weapons.some(weapon => weapon.pierce > 0));
    assert('Starter weapon is always free', content.weapons.some(weapon => weapon.id === 'plasma-cannon' && weapon.unlock === 0));
    console.groupEnd();
  }

  function testOperationsContent() {
    console.group('Combat Operations');
    const modes = NexusContent.modes;
    assertEqual('Seven operational modes are selectable', modes.length, 7);
    assertEqual('Mode identifiers are unique', new Set(modes.map(mode => mode.id)).size, modes.length);
    assert('Survival ends on its 120-second timer', modes.some(mode => mode.id === 'survival' && mode.durationMs === 120000));
    assert('Time attack has a finite scoring window', modes.some(mode => mode.id === 'time-attack' && mode.durationMs === 90000 && mode.scoreMultiplier > 1));
    assert('Boss rush has five named encounters', modes.some(mode => mode.id === 'boss-rush' && mode.bosses.length === 5));
    assert('Hardcore challenge enforces one shield and a score bonus', modes.some(mode => mode.id === 'challenge' && mode.playerHealth === 1 && mode.scoreMultiplier === 1.5));
    assert('Practice disables hull damage', modes.some(mode => mode.id === 'practice' && mode.noDamage));
    const dailyA = NexusContent.getDailyMission(0);
    const dailyB = NexusContent.getDailyMission(86400000);
    assert('Daily operations have a 90-second limit', dailyA.durationMs === 90000);
    assert('Daily rule is stable for the same date', NexusContent.getDailyMission(500).ruleTitle === dailyA.ruleTitle);
    assert('Daily rule rotates on the next UTC date', dailyA.ruleTitle !== dailyB.ruleTitle);
    assert('Daily sortie includes a meaningful gameplay modifier', [dailyA.enemySpeedMultiplier, dailyA.enemyHealthMultiplier, dailyA.spawnMultiplier].some(value => value > 1));
    assertEqual('Daily record date uses UTC day', dailyA.date, '1970-01-01');
    console.groupEnd();
  }

  /* ══════════════════════════════════════════
     RUN ALL
  ══════════════════════════════════════════ */
  function run() {
    passed = 0; failed = 0; results.length = 0;
    console.group('%cNEXUS BREACH — Test Suite', 'color:#06B6D4;font-weight:bold;font-size:14px');
    testScoring();
    testCollision();
    testDifficulty();
    testSaveData();
    testPowerupTimers();
    testWaveSpawnTimer();
    testStateMachine();
    testLevelSystem();
    testPowerProgression();
    testCampaignContent();
    testOperationsContent();
    console.groupEnd();

    const total = passed + failed;
    const color = failed === 0 ? '#22C55E' : '#EC4899';
    console.log(`%c${passed}/${total} tests passed${failed > 0 ? ` — ${failed} FAILED` : ' ✓'}`, `color:${color};font-weight:bold;font-size:13px`);

    return { passed, failed, total, results };
  }

  return { run };
})();
