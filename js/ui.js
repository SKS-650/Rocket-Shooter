/**
 * NEXUS BREACH — UI Manager v4
 * Adds: 5-level system, bonus text overlay, power level HUD,
 *       score multiplier HUD, level intro screen, goLevel stat.
 * Screenshots matched: achievement grid 2-col with large icons,
 *   instruction cards with colored titles, settings layout.
 */

const UI = (() => {
  'use strict';

  /* ─── ACHIEVEMENTS ──────────────────────────────────────────────── */
  const ACHIEVEMENTS = [
    { id: 'firstBlood', icon: '🩸', name: 'First Blood',     desc: 'Destroy your first enemy' },
    { id: 'wave5',      icon: '🌊', name: 'Wave Rider',       desc: 'Reach wave 5' },
    { id: 'wave10',     icon: '🏆', name: 'Nexus Breached',   desc: 'Complete all 10 waves' },
    { id: 'score5k',    icon: '⭐', name: 'Rising Signal',    desc: 'Score over 5,000' },
    { id: 'score25k',   icon: '💫', name: 'Deep Penetration', desc: 'Score over 25,000' },
    { id: 'score100k',  icon: '🌟', name: 'Legend Protocol',  desc: 'Score over 100,000' },
    { id: 'bossKill',   icon: '💥', name: 'Core Cracked',     desc: 'Defeat your first boss' },
    { id: 'noDamage',   icon: '🛡', name: 'Ghost Protocol',   desc: 'Survive a wave without damage' },
    { id: 'powerup5',   icon: '⚡', name: 'Augmented',        desc: 'Collect 5 power-ups' },
    { id: 'kills50',    icon: '🔥', name: 'Terminator',       desc: 'Destroy 50 enemies' },
    { id: 'kills200',   icon: '☠',  name: 'Executioner',      desc: 'Destroy 200 enemies' },
    { id: 'newRecord',  icon: '🏅', name: 'Record Breaker',   desc: 'Beat your high score' },
  ];

  /* ─── 5 GAME LEVELS ─────────────────────────────────────────────── */
  const GAME_LEVELS = [
    {
      id: 1, name: 'OUTER PERIMETER', waves: [1, 2],
      desc: 'First line of defense. Drone patrols and basic enemy formations.',
      col: '#06B6D4', bgGrid: 'rgba(6,182,212,.05)',
    },
    {
      id: 2, name: 'FIREWALL SECTOR', waves: [3, 4],
      desc: 'Automated defense grid activates. Faster drones and speeder ambushes.',
      col: '#8B5CF6', bgGrid: 'rgba(139,92,246,.05)',
    },
    {
      id: 3, name: 'CORE APPROACH', waves: [5, 6],
      desc: 'Boss guardian blocks the path. Heavy tanks reinforce the front line.',
      col: '#F59E0B', bgGrid: 'rgba(245,158,11,.05)',
    },
    {
      id: 4, name: 'NEURAL NEXUS', waves: [7, 8],
      desc: 'Deep in the network. All enemy types at peak aggression.',
      col: '#EC4899', bgGrid: 'rgba(236,72,153,.05)',
    },
    {
      id: 5, name: 'NEXUS CORE', waves: [9, 10],
      desc: 'Final stand. The core defends itself — destroy it to complete the breach.',
      col: '#EF4444', bgGrid: 'rgba(239,68,68,.06)',
    },
  ];

  function getLevelForWave(wave) {
    return GAME_LEVELS.find(l => wave >= l.waves[0] && wave <= l.waves[1]) || GAME_LEVELS[0];
  }

  /* ─── SAVE SCHEMA ───────────────────────────────────────────────── */
  const SAVE_VERSION = 4;
  const DEFAULT_SETTINGS = {
    masterVolume: 70, musicVolume: 50, sfxVolume: 80,
    difficulty: 'normal', particles: true, screenShake: true,
    reducedMotion: false, theme: 'cyber', colorMode: 'dark',
  };

  let unlockedAchs      = {};
  let powerupCount      = 0;
  let noDamageThisWave  = true;
  let shieldsAtWaveStart = 3;
  let currentDifficulty  = 'normal';
  let currentLevelId     = 1;
  let settings = { ...DEFAULT_SETTINGS };

  /* ─── CONFIRM DIALOG ────────────────────────────────────────────── */
  function showConfirm(message, onYes) {
    const dlg = document.getElementById('confirmDialog');
    const msg = document.getElementById('confirmMsg');
    if (!dlg) { onYes(); return; }
    msg.textContent = message;
    dlg.style.display = 'flex';
    const yes = document.getElementById('confirmYes');
    const no  = document.getElementById('confirmNo');
    const nY  = yes.cloneNode(true), nN = no.cloneNode(true);
    yes.parentNode.replaceChild(nY, yes);
    no.parentNode.replaceChild(nN, no);
    nY.addEventListener('click', () => { dlg.style.display = 'none'; AudioEngine.playClick(); onYes(); }, { once: true });
    nN.addEventListener('click', () => { dlg.style.display = 'none'; AudioEngine.playClick(); }, { once: true });
  }

  /* ─── INIT ──────────────────────────────────────────────────────── */
  function init() {
    loadProgress();
    renderAchievementBadges();
    renderAchievementGrid();
    updateHomeHighScore();
    bindButtons();
    bindSettingsControls();
    bindThemeSelector();
    bindColorModeSelector();
    applyTheme(settings.theme || 'cyber');
    applyColorMode(settings.colorMode || 'dark');
    syncSoundIcons(AudioEngine.getMute());
  }

  /* ─── PERSISTENCE ───────────────────────────────────────────────── */
  function loadProgress() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem('nexusBreach_save') || 'null'); } catch (e) {}
    if (!raw || typeof raw !== 'object' || (raw.version !== SAVE_VERSION && raw.version !== 3 && raw.version !== 2)) {
      const hs = safeGetHighScore();
      raw = { version: SAVE_VERSION, achievements: {}, powerups: 0, settings: { ...DEFAULT_SETTINGS } };
      safeSetHighScore(hs);
    }
    unlockedAchs = (typeof raw.achievements === 'object' && raw.achievements) ? raw.achievements : {};
    powerupCount = Number.isFinite(raw.powerups) ? raw.powerups : 0;
    if (raw.settings && typeof raw.settings === 'object') {
      Object.keys(DEFAULT_SETTINGS).forEach(k => { if (k in raw.settings) settings[k] = raw.settings[k]; });
    }
    currentDifficulty = settings.difficulty;
    applySettings();
  }

  function saveProgress() {
    try {
      localStorage.setItem('nexusBreach_save', JSON.stringify({
        version: SAVE_VERSION, achievements: unlockedAchs, powerups: powerupCount, settings,
      }));
    } catch (e) { console.warn('[UI] localStorage write failed:', e); }
  }

  function saveSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem('nexusBreach_save') || '{}');
      raw.version = SAVE_VERSION; raw.settings = settings;
      localStorage.setItem('nexusBreach_save', JSON.stringify(raw));
    } catch (e) {}
  }

  function applySettings() {
    AudioEngine.setMasterVolume(settings.masterVolume);
    AudioEngine.setMusicVolume(settings.musicVolume);
    AudioEngine.setSfxVolume(settings.sfxVolume);
    Effects.setShake(settings.screenShake);
    currentDifficulty = settings.difficulty;
    if (GameEngine.setParticles) GameEngine.setParticles(settings.particles);
    if (settings.reducedMotion) {
      document.documentElement.style.setProperty('--transition', '0s');
    } else {
      document.documentElement.style.removeProperty('--transition');
    }
  }

  /* ─── HIGH SCORE ────────────────────────────────────────────────── */
  function safeGetHighScore() {
    try { return Math.max(0, parseInt(localStorage.getItem('nexusBreach_hs') || '0', 10)); } catch (e) { return 0; }
  }
  function safeSetHighScore(val) {
    try { localStorage.setItem('nexusBreach_hs', String(Math.max(0, val | 0))); } catch (e) {}
  }
  function updateHomeHighScore() {
    const el = document.getElementById('homeHighScore');
    if (el) el.textContent = String(safeGetHighScore()).padStart(6, '0');
  }

  /* ─── SCREENS ───────────────────────────────────────────────────── */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => { s.style.display = 'none'; s.classList.remove('active'); });
    const el = document.getElementById(id);
    if (el) { el.style.display = 'flex'; requestAnimationFrame(() => el.classList.add('active')); }
  }
  function showOverlay(id) {
    hideOverlays();
    const el = document.getElementById(id);
    if (el) { el.style.display = 'flex'; const btn = el.querySelector('button'); if (btn) setTimeout(() => btn.focus(), 50); }
  }
  function hideOverlays() {
    document.querySelectorAll('.overlay-screen').forEach(s => s.style.display = 'none');
  }
  function showModal(id) {
    const el = document.getElementById(id);
    if (el) { el.style.display = 'flex'; const btn = el.querySelector('button'); if (btn) setTimeout(() => btn.focus(), 50); }
  }

  /* ─── LEVEL INTRO ───────────────────────────────────────────────── */
  function showLevelIntro(levelId, onStart) {
    const lvl  = GAME_LEVELS.find(l => l.id === levelId) || GAME_LEVELS[0];
    currentLevelId = levelId;

    document.getElementById('levelIntroBadge').textContent  = 'LEVEL ' + lvl.id;
    document.getElementById('levelIntroTitle').textContent  = lvl.name;
    document.getElementById('levelIntroDesc').textContent   = lvl.desc;
    document.getElementById('levelIntroWaves').textContent  = 'WAVES ' + lvl.waves[0] + '–' + lvl.waves[1];

    // Update badge colour
    const badge = document.getElementById('levelIntroBadge');
    badge.style.background = lvl.col + '22';
    badge.style.borderColor = lvl.col + '88';
    badge.style.color = lvl.col;

    // Level progress dots
    const dots = document.getElementById('levelIntroDots');
    if (dots) {
      dots.innerHTML = '';
      GAME_LEVELS.forEach(l => {
        const d = document.createElement('div');
        d.className = 'level-dot' + (l.id === levelId ? ' active' : '') + (l.id < levelId ? ' done' : '');
        d.setAttribute('aria-label', 'Level ' + l.id + (l.id < levelId ? ' complete' : (l.id === levelId ? ' current' : '')));
        d.textContent = l.id < levelId ? '✓' : l.id;
        dots.appendChild(d);
      });
    }

    // Update HUD level name
    const hudName = document.getElementById('hudLevelName');
    if (hudName) hudName.textContent = lvl.name;

    showOverlay('levelIntroScreen');

    // Wire start button
    const btn = document.getElementById('levelIntroStartBtn');
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      AudioEngine.playClick();
      hideOverlays();
      if (onStart) onStart();
    }, { once: true });
  }

  /* ─── HUD ───────────────────────────────────────────────────────── */
  let _scoreFlashTimer = null;

  function updateScore(val) {
    const el = document.getElementById('scoreDisplay');
    if (!el) return;
    el.textContent = String(val).padStart(6, '0');
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
    if (_scoreFlashTimer) clearTimeout(_scoreFlashTimer);
    _scoreFlashTimer = setTimeout(() => { el.classList.remove('flash'); _scoreFlashTimer = null; }, 300);
    const hs = safeGetHighScore();
    if (val > hs) {
      safeSetHighScore(val);
      const best = document.getElementById('bestDisplay');
      if (best) best.textContent = String(val).padStart(6, '0');
    }
    checkScoreAchievements(val);
  }

  function updateWave(val) {
    const el = document.getElementById('waveDisplay');
    if (el) el.textContent = String(val).padStart(2, '0');
    if (val >= 5) checkAchievement('wave5');
    noDamageThisWave = true;

    // Update HUD level name when wave changes
    const lvl = getLevelForWave(val);
    if (lvl) {
      const hudName = document.getElementById('hudLevelName');
      if (hudName) hudName.textContent = lvl.name;
      currentLevelId = lvl.id;
    }
  }

  function updateShields(val) {
    document.querySelectorAll('.shield-segment').forEach((seg, i) => seg.classList.toggle('active', i < val));
    const bar = document.getElementById('shieldBar');
    if (bar) bar.setAttribute('aria-valuenow', String(val));
    if (val < shieldsAtWaveStart) noDamageThisWave = false;
    shieldsAtWaveStart = Math.max(shieldsAtWaveStart, val);
  }

  function resetShieldBaseline(val) {
    shieldsAtWaveStart = val; noDamageThisWave = true; updateShields(val);
  }

  function updateBest() {
    const el = document.getElementById('bestDisplay');
    if (el) el.textContent = String(safeGetHighScore()).padStart(6, '0');
  }

  /* ─── POWER LEVEL HUD ───────────────────────────────────────────── */
  function updatePowerLevel(level, progress) {
    const lvlEl  = document.getElementById('hudPowerLevel');
    const fill   = document.getElementById('hudPowerFill');
    if (lvlEl) lvlEl.textContent = 'LV' + level;
    if (fill)  fill.style.width = (progress * 100) + '%';
    // Colour shifts from cyan → yellow → red with level
    if (fill) {
      const col = level >= 9 ? '#EF4444' : (level >= 6 ? '#F59E0B' : '#06B6D4');
      fill.style.background = 'linear-gradient(90deg, ' + col + ', ' + col + 'aa)';
    }
  }

  /* ─── SCORE MULTIPLIER HUD ──────────────────────────────────────── */
  function updateScoreMultiplier(mult, timeLeft) {
    const block = document.getElementById('comboBlock');
    if (!block) return;
    if (mult > 1 && timeLeft > 0) {
      // Only show multiplier badge when no kill-combo is active (combo === 1).
      // When a kill-combo is running, updateCombo() already owns the display.
      const el = document.getElementById('comboDisplay');
      if (el && el.textContent === '×1') {
        block.style.opacity = '1';
        el.textContent = '⭐×' + mult;
        el.style.color = 'var(--accent-gold)';
      }
    } else {
      // Multiplier expired — if we were showing a star badge, clear it back to hidden.
      // updateCombo() will re-show the block if a kill-combo is still active.
      const el = document.getElementById('comboDisplay');
      if (el && el.textContent.startsWith('⭐')) {
        el.textContent = '×1';
        el.style.color = '';
        block.style.opacity = '0';
      }
    }
  }

  /* ─── WAVE ANNOUNCEMENT ─────────────────────────────────────────── */
  function announceWave(num) {
    const ann   = document.getElementById('waveAnnounce');
    const numEl = document.getElementById('waveAnnounceNum');
    const subEl = document.getElementById('waveAnnounceSub');
    if (!ann || !numEl || !subEl) return;
    numEl.textContent = num;
    const isBoss = num % 5 === 0;
    subEl.textContent = isBoss ? '⚠ BOSS INCOMING' : 'INITIATING...';
    subEl.style.color = isBoss ? 'var(--accent-hit)' : '';
    ann.style.display = 'flex';
    clearTimeout(ann._timer);
    ann._timer = setTimeout(() => { ann.style.display = 'none'; }, 2500);
  }

  /* ─── BONUS TEXT OVERLAY ────────────────────────────────────────── */
  function showBonusText(text, color) {
    const container = document.getElementById('bonusTextContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'bonus-text-item';
    el.textContent = text;
    el.style.color = color || 'var(--accent-gold)';
    el.style.textShadow = '0 0 12px ' + (color || '#FBBF24');
    container.appendChild(el);
    // Animate up and fade
    requestAnimationFrame(() => { el.classList.add('bonus-text-show'); });
    setTimeout(() => {
      el.classList.add('bonus-text-hide');
      setTimeout(() => { if (el.parentNode) el.remove(); }, 500);
    }, 2000);
  }

  /* ─── POWERUP HUD ───────────────────────────────────────────────── */
  let displayedPowerupType = null;

  function showPowerup(type) {
    powerupCount++;
    if (powerupCount >= 5) checkAchievement('powerup5');
    saveProgress();
    const data = {
      rapidFire:  { icon: '⚡', name: 'RAPID FIRE',  col: 'var(--accent-gold)' },
      invincible: { icon: '🛡', name: 'INVINCIBLE',  col: 'var(--accent-2)' },
    };
    if (!data[type]) return;
    displayedPowerupType = type;
    const iconEl = document.getElementById('powerupIcon');
    const nameEl = document.getElementById('powerupName');
    const fill   = document.getElementById('powerupTimerFill');
    const bar    = document.getElementById('powerupBar');
    if (!bar) return;
    if (iconEl) iconEl.textContent = data[type].icon;
    if (nameEl) { nameEl.textContent = data[type].name; nameEl.style.color = data[type].col; }
    if (fill)   fill.style.width = '100%';
    bar.style.display = 'flex';
  }

  function tickPowerup(progress, type) {
    if (type !== displayedPowerupType) return;
    const fill = document.getElementById('powerupTimerFill');
    if (fill) fill.style.width = (100 - progress * 100) + '%';
  }

  function hidePowerup(type) {
    if (type && type !== displayedPowerupType) return;
    displayedPowerupType = null;
    const bar = document.getElementById('powerupBar');
    if (bar) bar.style.display = 'none';
  }

  /* ─── PAUSE ─────────────────────────────────────────────────────── */
  function showPause() {
    const stats = GameEngine.getStats();
    const lvl   = getLevelForWave(stats.wave);

    // Populate stats
    document.getElementById('pauseScore').textContent    = stats.score.toLocaleString();
    document.getElementById('pauseWave').textContent     = stats.wave;
    document.getElementById('pauseKills').textContent    = stats.kills;
    document.getElementById('pauseWaveBadge').textContent = String(stats.wave).padStart(2,'0');
    document.getElementById('pausePower').textContent    = 'LV' + (stats.powerLevel || 1);

    // Level name in subtitle
    const sub = document.getElementById('pauseCurrentLevel');
    if (sub && lvl) sub.textContent = lvl.name;

    // Shield segments
    const segsEl = document.getElementById('pauseShieldSegs');
    if (segsEl) {
      segsEl.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const seg = document.createElement('div');
        seg.className = 'pause-shield-seg' + (i < stats.shields ? ' active' : '');
        segsEl.appendChild(seg);
      }
    }

    showOverlay('pauseScreen');
  }

  /* ─── GAME OVER ─────────────────────────────────────────────────── */
  // Gameplay tips shown on game over
  const GO_TIPS = [
    '💡 Drag and hold the mouse to steer your ship toward any point.',
    '💡 Double-tap a direction key to trigger a dash — brief invincibility!',
    '💡 Hold SHIFT while moving to activate the afterburner.',
    '💡 Collect 🎁 Mystery Boxes — they can instant-upgrade your power level.',
    '💡 Perfect waves (no damage) give a ×2 wave-clear bonus.',
    '💡 Kill streak combos multiply your score. Keep the chain alive!',
    '💡 💥 Bomb pickups instantly destroy every enemy on screen.',
    '💡 Your ship automatically recharges 1 shield after 8 seconds of no damage.',
    '💡 Power level increases every 60 seconds. Survive longer to get stronger.',
    '💡 Boss waves are every 5 waves. Aim at the core to maximize damage.',
  ];

  // Session tracking
  let _sessionMaxCombo = 1;
  let _sessionScoreByWave = [];
  let _sessionStartTime = 0;

  function recordSessionStart() { _sessionStartTime = Date.now(); _sessionScoreByWave = []; _sessionMaxCombo = 1; }
  function recordWaveScore(wave, score) { _sessionScoreByWave[wave] = score; }
  function recordCombo(c) { if (c > _sessionMaxCombo) _sessionMaxCombo = c; }

  function showGameOver(result) {
    const hs    = safeGetHighScore();
    const isNew = result.score > 0 && result.score >= hs;
    const lvl   = getLevelForWave(result.wave);

    // Populate stats
    document.getElementById('goScore').textContent     = result.score.toLocaleString();
    document.getElementById('goLevel').textContent     = lvl ? lvl.name : '—';
    document.getElementById('goWaves').textContent     = result.wave;
    document.getElementById('goKills').textContent     = result.kills;
    document.getElementById('goHighScore').textContent = hs.toLocaleString();
    document.getElementById('goMaxCombo').textContent  = '×' + _sessionMaxCombo;

    // New record
    document.getElementById('newRecordBanner').style.display = isNew ? 'block' : 'none';

    // Score change indicator
    const changeEl = document.getElementById('goScoreChange');
    if (changeEl) {
      if (isNew) {
        changeEl.textContent = '▲ NEW BEST';
        changeEl.className   = 'rsc-score-change new';
      } else if (result.score === hs && hs > 0) {
        changeEl.textContent = '= MATCHED';
        changeEl.className   = 'rsc-score-change tied';
      } else {
        changeEl.textContent = '';
        changeEl.className   = 'rsc-score-change';
      }
    }

    // Progress bar: how far through 10 waves
    const pct = Math.min(result.wave / 10, 1);
    const fillEl   = document.getElementById('goProgressFill');
    const markerEl = document.getElementById('goProgressMarker');
    const lvlEl    = document.getElementById('goProgressLvl');
    const waveEl   = document.getElementById('goProgressWave');
    if (fillEl)   setTimeout(() => { fillEl.style.width = (pct * 100) + '%'; }, 100);
    if (markerEl) setTimeout(() => { markerEl.style.left = (pct * 100) + '%'; }, 100);
    if (lvlEl && lvl)  lvlEl.textContent  = 'LEVEL ' + lvl.id;
    if (waveEl)        waveEl.textContent = 'WAVE ' + result.wave + ' OF 10';

    // Random tip
    const tipEl = document.getElementById('goTip');
    if (tipEl) tipEl.textContent = GO_TIPS[Math.floor(Math.random() * GO_TIPS.length)];

    if (isNew) checkAchievement('newRecord');
    checkKillAchievements(result.kills);

    // Store result for share/stats
    _lastResult = { ...result, isVictory: false, maxCombo: _sessionMaxCombo };

    hideOverlays();
    showOverlay('gameOverScreen');
    saveProgress();
    updateHomeHighScore();
  }

  /* ─── VICTORY ───────────────────────────────────────────────────── */
  // Grade system based on score + no-damage performance
  const GRADES = [
    { min: 150000, grade: 'S+', title: 'LEGENDARY RUN',      desc: 'Unmatched skill. The network has fallen.' },
    { min: 100000, grade: 'S',  title: 'PERFECT RUN',        desc: 'Elite infiltration agent.' },
    { min: 70000,  grade: 'A+', title: 'EXPERT BREACH',      desc: 'Precision and power combined.' },
    { min: 50000,  grade: 'A',  title: 'SKILLED OPERATOR',   desc: 'The Nexus Core stands no chance.' },
    { min: 30000,  grade: 'B',  title: 'SOLID MISSION',      desc: 'Competent infiltration.' },
    { min: 10000,  grade: 'C',  title: 'BREACH COMPLETE',    desc: 'Mission accomplished.' },
    { min: 0,      grade: 'D',  title: 'NARROW VICTORY',     desc: 'Barely made it through.' },
  ];

  function getGrade(score) {
    return GRADES.find(g => score >= g.min) || GRADES[GRADES.length - 1];
  }

  function showVictory(result) {
    const hs    = safeGetHighScore();
    const isNew = result.score > 0 && result.score >= hs;
    const grade = getGrade(result.score);

    // Populate stats
    document.getElementById('vicScore').textContent    = result.score.toLocaleString();
    document.getElementById('vicMaxCombo').textContent = '×' + _sessionMaxCombo;
    document.getElementById('vicKills').textContent    = result.kills;
    const vicWavesEl = document.getElementById('vicWaves');
    if (vicWavesEl) vicWavesEl.textContent = result.wave || 10;
    document.getElementById('vicHighScore').textContent = hs.toLocaleString();
    document.getElementById('vicNewRecordBanner').style.display = isNew ? 'block' : 'none';

    // Score change
    const changeEl = document.getElementById('vicScoreChange');
    if (changeEl) {
      changeEl.textContent = isNew ? '▲ NEW BEST' : '';
      changeEl.className   = isNew ? 'rsc-score-change new' : 'rsc-score-change';
    }

    // Grade badge
    const gradeEl    = document.getElementById('vicGradeBadge');
    const gradeTitleEl = document.getElementById('vicGradeTitle');
    const gradeDescEl  = document.getElementById('vicGradeDesc');
    if (gradeEl)     { gradeEl.textContent = grade.grade; gradeEl.setAttribute('data-grade', grade.grade); }
    if (gradeTitleEl){ gradeTitleEl.textContent = grade.title; }
    if (gradeDescEl) { gradeDescEl.textContent  = grade.desc; }

    if (isNew) checkAchievement('newRecord');
    checkAchievement('wave10');
    checkKillAchievements(result.kills);

    _lastResult = { ...result, isVictory: true, maxCombo: _sessionMaxCombo, grade: grade.grade };

    hideOverlays();
    showOverlay('victoryScreen');
    Effects.startConfetti();
    saveProgress();
    updateHomeHighScore();
  }

  /* ─── ACHIEVEMENTS ──────────────────────────────────────────────── */
  function checkAchievement(id) {
    if (unlockedAchs[id]) return;
    unlockedAchs[id] = Date.now();
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (def) showAchievementToast(def);
    renderAchievementBadges();
    renderAchievementGrid();
    saveProgress();
  }

  function checkScoreAchievements(score) {
    if (score >= 5000)   checkAchievement('score5k');
    if (score >= 25000)  checkAchievement('score25k');
    if (score >= 100000) checkAchievement('score100k');
  }

  function checkKillAchievements(kills) {
    if (kills >= 1)   checkAchievement('firstBlood');
    if (kills >= 50)  checkAchievement('kills50');
    if (kills >= 200) checkAchievement('kills200');
  }

  function showAchievementToast(def) {
    const toast = document.getElementById('achievementToast');
    if (!toast) return;
    document.getElementById('toastIcon').textContent = def.icon;
    document.getElementById('toastName').textContent = def.name;
    toast.style.display    = 'flex';
    toast.style.opacity    = '';
    toast.style.transition = '';
    toast.style.animation  = 'none';
    void toast.offsetWidth;
    toast.style.animation  = 'toastIn .4s cubic-bezier(.4,0,.2,1) both';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.transition = 'opacity .4s';
      toast.style.opacity    = '0';
      setTimeout(() => { toast.style.display = 'none'; toast.style.opacity = ''; toast.style.transition = ''; }, 420);
    }, 3500);
  }

  function renderAchievementBadges() {
    const row = document.getElementById('achievementsRow');
    if (!row) return;
    const frag = document.createDocumentFragment();
    ACHIEVEMENTS.slice(0, 6).forEach(a => {
      const div = document.createElement('div');
      div.className = 'ach-badge ' + (unlockedAchs[a.id] ? 'unlocked' : 'locked');
      div.setAttribute('role', 'listitem');
      div.setAttribute('aria-label', a.name + (unlockedAchs[a.id] ? ' (unlocked)' : ' (locked)'));
      const iSpan = document.createElement('span');
      iSpan.className = 'ach-badge-icon'; iSpan.textContent = a.icon; iSpan.setAttribute('aria-hidden', 'true');
      const nSpan = document.createElement('span');
      nSpan.className = 'ach-badge-name'; nSpan.textContent = a.name;
      div.appendChild(iSpan); div.appendChild(nSpan); frag.appendChild(div);
    });
    row.innerHTML = '';
    row.appendChild(frag);
  }

  function renderAchievementGrid() {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;
    const frag = document.createDocumentFragment();
    ACHIEVEMENTS.forEach(a => {
      const isUnlocked = !!unlockedAchs[a.id];
      const div = document.createElement('div');
      div.className = 'ach-card ' + (isUnlocked ? 'unlocked' : 'locked');
      div.setAttribute('role', 'listitem');
      div.setAttribute('aria-label', a.name + ': ' + a.desc + (isUnlocked ? ' (unlocked)' : ' (locked)'));

      // Large icon cell
      const iconDiv = document.createElement('div');
      iconDiv.className = 'ach-card-icon';
      iconDiv.textContent = a.icon;
      iconDiv.setAttribute('aria-hidden', 'true');

      // Text info
      const infoDiv = document.createElement('div');
      infoDiv.className = 'ach-card-info';
      const nDiv = document.createElement('div');
      nDiv.className = 'ach-card-name'; nDiv.textContent = a.name;
      const dDiv = document.createElement('div');
      dDiv.className = 'ach-card-desc'; dDiv.textContent = a.desc;
      infoDiv.appendChild(nDiv); infoDiv.appendChild(dDiv);

      div.appendChild(iconDiv); div.appendChild(infoDiv);
      frag.appendChild(div);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);
  }

  /* ─── LAST RESULT STATE (for stats/share) ──────────────────────── */
  let _lastResult = null;

  /* ─── STATS MODAL ───────────────────────────────────────────────── */
  function showStats(result) {
    const r = result || _lastResult;
    if (!r) return;

    // Build stats grid
    const grid = document.getElementById('statsGrid');
    if (grid) {
      const items = [
        { icon: '⭐', label: 'SCORE',       val: r.score.toLocaleString() },
        { icon: '🌊', label: 'WAVES',       val: String(r.wave) + ' / 10' },
        { icon: '💥', label: 'KILLS',       val: String(r.kills) },
        { icon: '🔥', label: 'MAX COMBO',   val: '×' + (r.maxCombo || _sessionMaxCombo) },
        { icon: '⚡', label: 'POWER LEVEL', val: 'LV' + (r.powerLevel || '?') },
        { icon: '🏆', label: 'HIGH SCORE',  val: safeGetHighScore().toLocaleString() },
      ];
      grid.innerHTML = '';
      items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'stats-item';
        div.innerHTML = '<span class="stats-item-icon">' + item.icon + '</span>' +
          '<span class="stats-item-label">' + item.label + '</span>' +
          '<span class="stats-item-val">' + item.val + '</span>';
        grid.appendChild(div);
      });
    }

    // Career bests
    const careerGrid = document.getElementById('careerGrid');
    if (careerGrid) {
      const career = [
        { label: 'BEST SCORE',  val: safeGetHighScore().toLocaleString() },
        { label: 'ACHIEVEMENTS',val: Object.keys(unlockedAchs).length + ' / 12' },
      ];
      careerGrid.innerHTML = '';
      career.forEach(c => {
        const div = document.createElement('div');
        div.className = 'career-item';
        div.innerHTML = '<span class="career-label">' + c.label + '</span><span class="career-val">' + c.val + '</span>';
        careerGrid.appendChild(div);
      });
    }

    // Simple bar chart for score by wave
    _drawStatsChart();

    showModal('statsModal');
  }

  function _drawStatsChart() {
    const canvas = document.getElementById('statsChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth || 400;
    canvas.width = W;
    const H = 80;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);

    const data = _sessionScoreByWave.filter(Boolean);
    if (data.length < 2) {
      ctx.fillStyle = 'rgba(255,255,255,.1)';
      ctx.fillRect(0, H/2 - 1, W, 2);
      return;
    }

    const maxVal = Math.max(...data);
    const barW   = W / data.length;

    data.forEach((val, i) => {
      const barH = (val / maxVal) * (H - 10);
      const x    = i * barW + barW * 0.1;
      const y    = H - barH - 5;
      const grad = ctx.createLinearGradient(0, y, 0, H);
      grad.addColorStop(0, 'rgba(6,182,212,.7)');
      grad.addColorStop(1, 'rgba(139,92,246,.3)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, barW * 0.8, barH, 2);
      else ctx.rect(x, y, barW * 0.8, barH);
      ctx.fill();
    });
  }

  /* ─── SHARE MODAL ───────────────────────────────────────────────── */
  function showShare(result) {
    const r = result || _lastResult;
    if (!r) return;
    const hs  = safeGetHighScore();
    const lvl = getLevelForWave(r.wave);

    // Fill card
    const statusEl = document.getElementById('shareCardStatus');
    if (statusEl) {
      statusEl.textContent = r.isVictory ? 'BREACH SUCCESSFUL' : 'BREACH FAILED';
      statusEl.className   = 'share-card-status ' + (r.isVictory ? 'victory' : 'defeat');
    }
    const scoreEl = document.getElementById('shareCardScore');
    if (scoreEl) scoreEl.textContent = String(r.score).padStart(6, '0');
    const levelEl = document.getElementById('shareCardLevel');
    if (levelEl) levelEl.textContent = lvl ? lvl.name : 'LEVEL 1';
    const waveEl  = document.getElementById('shareCardWave');
    if (waveEl)  waveEl.textContent = 'WAVE ' + r.wave;
    const killsEl = document.getElementById('shareCardKills');
    if (killsEl) killsEl.textContent = r.kills + ' KILLS';

    // Share text
    const status = r.isVictory ? '✅ BREACH SUCCESSFUL!' : '💀 BREACH FAILED';
    const text = status + '\n' +
      'Score: ' + r.score.toLocaleString() + (r.grade ? ' [' + r.grade + ']' : '') + '\n' +
      (r.isVictory ? 'All 5 levels cleared!' : 'Reached ' + (lvl ? lvl.name : 'Level 1') + ' — Wave ' + r.wave) + '\n' +
      'Enemies: ' + r.kills + '  Max Combo: ×' + (r.maxCombo || 1) + '\n' +
      'High Score: ' + hs.toLocaleString() + '\n' +
      '#NexusBreach #BrowserGame';

    const textArea = document.getElementById('shareText');
    if (textArea) textArea.value = text;

    // Reset confirm
    const confirmEl = document.getElementById('shareCopyConfirm');
    if (confirmEl) confirmEl.style.display = 'none';

    showModal('shareModal');
  }

  /* ─── SOUND ICONS ───────────────────────────────────────────────── */
  function syncSoundIcons(muted) {
    ['soundIconOn','soundIconOff','hudSoundOn','hudSoundOff'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.display = (muted ? id.includes('Off') : !id.includes('Off')) ? 'block' : 'none';
    });
    ['soundToggleBtn','hudSoundBtn'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('aria-pressed', muted ? 'true' : 'false');
    });
  }

  /* ─── COMBO HUD ─────────────────────────────────────────────────── */
  function updateCombo(val) {
    recordCombo(val); // track session max
    const block = document.getElementById('comboBlock');
    const el    = document.getElementById('comboDisplay');
    if (!block || !el) return;
    if (val <= 1) {
      block.style.opacity = '0';
      el.textContent = '×1';
    } else {
      block.style.opacity = '1';
      el.textContent = '×' + val;
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
      setTimeout(() => el.classList.remove('bump'), 180);
    }
    el.style.color = val >= 5 ? 'var(--accent-hit)' : (val >= 3 ? 'var(--accent-gold)' : '');
  }

  /* ─── BUTTON BINDINGS ───────────────────────────────────────────── */
  function bindButtons() {
    getEl('playBtn').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playClick(); startGame(); });
    getEl('howToPlayBtn').addEventListener('click', () => { AudioEngine.playClick(); showModal('howToPlayModal'); });
    getEl('achievementsBtn').addEventListener('click', () => { AudioEngine.playClick(); renderAchievementGrid(); showModal('achievementsModal'); });
    getEl('settingsBtn').addEventListener('click', () => { AudioEngine.playClick(); showModal('settingsModal'); });
    getEl('soundToggleBtn').addEventListener('click', () => { AudioEngine.init(); syncSoundIcons(AudioEngine.toggleMute()); });

    ['closeSettingsBtn','closeHowToBtn','closeAchievementsBtn'].forEach(id => {
      getEl(id).addEventListener('click', () => {
        AudioEngine.playClick();
        const btn = document.getElementById(id);
        const overlay = btn ? btn.closest('.modal-overlay') : null;
        if (overlay) overlay.style.display = 'none';
      });
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target !== overlay) return;
        if (overlay.id === 'confirmDialog' || overlay.id === 'levelIntroScreen') return;
        overlay.style.display = 'none';
        AudioEngine.playClick();
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal-overlay[style*="flex"]');
        if (openModal && openModal.id !== 'confirmDialog' && openModal.id !== 'levelIntroScreen') {
          e.preventDefault(); openModal.style.display = 'none'; return;
        }
        if (GameEngine.isActive()) { e.preventDefault(); _togglePause(); }
      }
      if (e.code === 'KeyP' && GameEngine.isActive()) { e.preventDefault(); _togglePause(); }
    });

    getEl('pauseBtn').addEventListener('click', () => { AudioEngine.playClick(); GameEngine.pause(); showPause(); });
    getEl('resumeBtn').addEventListener('click', () => { AudioEngine.playClick(); hideOverlays(); GameEngine.resume(); });
    getEl('restartFromPauseBtn').addEventListener('click', () => { AudioEngine.playClick(); hideOverlays(); restartGame(); });
    getEl('mainMenuFromPauseBtn').addEventListener('click', () => { AudioEngine.playClick(); goToMainMenu(); });
    getEl('hudSoundBtn').addEventListener('click', () => { AudioEngine.init(); syncSoundIcons(AudioEngine.toggleMute()); });

    // Settings from pause
    getEl('settingsFromPauseBtn').addEventListener('click', () => { AudioEngine.playClick(); showModal('settingsModal'); });

    // Game over buttons
    getEl('goRetryBtn').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playClick(); Effects.stopConfetti(); hideOverlays(); restartGame(); });
    getEl('goMenuBtn').addEventListener('click', () => { AudioEngine.playClick(); goToMainMenu(); });
    getEl('goShareBtn').addEventListener('click', () => { AudioEngine.playClick(); showShare(_lastResult); });
    getEl('goStatsBtn').addEventListener('click', () => { AudioEngine.playClick(); showStats(_lastResult); });

    // Victory buttons
    getEl('vicRetryBtn').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playClick(); Effects.stopConfetti(); hideOverlays(); restartGame(); });
    getEl('vicMenuBtn').addEventListener('click', () => { AudioEngine.playClick(); goToMainMenu(); });
    getEl('vicShareBtn').addEventListener('click', () => { AudioEngine.playClick(); showShare(_lastResult); });
    getEl('vicStatsBtn').addEventListener('click', () => { AudioEngine.playClick(); showStats(_lastResult); });

    // Stats modal close
    getEl('closeStatsBtn').addEventListener('click', () => { AudioEngine.playClick(); hideModal('statsModal'); });

    // Share modal close + actions
    getEl('closeShareBtn').addEventListener('click', () => { AudioEngine.playClick(); hideModal('shareModal'); });
    getEl('shareCopyBtn').addEventListener('click', () => {
      AudioEngine.playClick();
      const text = document.getElementById('shareText').value;
      navigator.clipboard.writeText(text).then(() => {
        const el = document.getElementById('shareCopyConfirm');
        if (el) {
          el.style.display = 'block';
          el.style.animation = 'none';
          void el.offsetWidth;
          el.style.animation = 'fadeInUp .3s ease both';
          setTimeout(() => { el.style.display = 'none'; }, 2500);
        }
      }).catch(() => {
        // Fallback: select the textarea
        const ta = document.getElementById('shareText');
        if (ta) { ta.select(); document.execCommand('copy'); }
      });
    });
    getEl('shareTwitterBtn').addEventListener('click', () => {
      AudioEngine.playClick();
      const text = encodeURIComponent(document.getElementById('shareText').value);
      window.open('https://twitter.com/intent/tweet?text=' + text, '_blank', 'noopener');
    });
    getEl('shareNativeBtn').addEventListener('click', () => {
      AudioEngine.playClick();
      const text = document.getElementById('shareText').value;
      if (navigator.share) {
        navigator.share({ title: 'NEXUS BREACH', text }).catch(() => {});
      } else {
        // Fallback to copy
        document.getElementById('shareCopyBtn').click();
      }
    });
  }

  function _togglePause() {
    if (document.getElementById('pauseScreen').style.display === 'flex') {
      hideOverlays(); GameEngine.resume();
    } else { GameEngine.pause(); showPause(); }
  }

  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) console.warn('[UI] Element not found:', id);
    return el || document.createElement('button');
  }

  /* ─── SETTINGS CONTROLS ─────────────────────────────────────────── */
  function bindSettingsControls() {
    bindSlider('masterVolume', 'masterVolumeVal', v => { settings.masterVolume = v; AudioEngine.setMasterVolume(v); });
    bindSlider('musicVolume',  'musicVolumeVal',  v => { settings.musicVolume  = v; AudioEngine.setMusicVolume(v); });
    bindSlider('sfxVolume',    'sfxVolumeVal',    v => { settings.sfxVolume    = v; AudioEngine.setSfxVolume(v); });
    setSliderValue('masterVolume', 'masterVolumeVal', settings.masterVolume);
    setSliderValue('musicVolume',  'musicVolumeVal',  settings.musicVolume);
    setSliderValue('sfxVolume',    'sfxVolumeVal',    settings.sfxVolume);

    document.querySelectorAll('#difficultyGroup .toggle-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === settings.difficulty);
      btn.setAttribute('aria-checked', btn.dataset.val === settings.difficulty ? 'true' : 'false');
      btn.addEventListener('click', () => {
        document.querySelectorAll('#difficultyGroup .toggle-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-checked','false'); });
        btn.classList.add('active'); btn.setAttribute('aria-checked','true');
        settings.difficulty = btn.dataset.val; currentDifficulty = btn.dataset.val;
        AudioEngine.playClick(); saveSettings();
      });
    });

    bindToggle('particlesToggle',    settings.particles,     v => { settings.particles    = v; if (GameEngine.setParticles) GameEngine.setParticles(v); saveSettings(); });
    bindToggle('shakeToggle',        settings.screenShake,   v => { settings.screenShake  = v; Effects.setShake(v); saveSettings(); });
    bindToggle('reducedMotionToggle',settings.reducedMotion, v => { settings.reducedMotion = v; applySettings(); saveSettings(); });

    getEl('resetScoreBtn').addEventListener('click', () => {
      AudioEngine.playClick();
      showConfirm('Reset your high score? This cannot be undone.', () => { safeSetHighScore(0); updateHomeHighScore(); updateBest(); });
    });
  }

  function bindSlider(id, valId, onChange) {
    const el = document.getElementById(id), val = document.getElementById(valId);
    if (!el) return;
    el.addEventListener('input', () => { const v = parseInt(el.value, 10); if (val) val.textContent = v; onChange(v); saveSettings(); });
  }
  function setSliderValue(sliderId, valId, value) {
    const el = document.getElementById(sliderId), val = document.getElementById(valId);
    if (el) el.value = value; if (val) val.textContent = value;
  }
  function bindToggle(id, initial, onChange) {
    const el = document.getElementById(id);
    if (!el) return;
    el.checked = initial;
    el.addEventListener('change', () => onChange(el.checked));
  }

  /* ─── THEME ENGINE ──────────────────────────────────────────────── */
  const THEMES = ['cyber','blood','ocean','solar','matrix'];
  const THEME_PALETTES = {
    cyber:  { purple:'#8B5CF6', cyan:'#06B6D4', blue:'#3B82F6', pink:'#EC4899', green:'#22C55E', yellow:'#FBBF24' },
    blood:  { purple:'#EF4444', cyan:'#F97316', blue:'#DC2626', pink:'#EC4899', green:'#22C55E', yellow:'#FBBF24' },
    ocean:  { purple:'#0EA5E9', cyan:'#06B6D4', blue:'#0284C7', pink:'#818CF8', green:'#34D399', yellow:'#F59E0B' },
    solar:  { purple:'#F59E0B', cyan:'#EF4444', blue:'#F97316', pink:'#EC4899', green:'#22C55E', yellow:'#FDE68A' },
    matrix: { purple:'#22C55E', cyan:'#4ADE80', blue:'#16A34A', pink:'#EF4444', green:'#86EFAC', yellow:'#BEF264' },
  };

  function applyTheme(theme) {
    if (!THEMES.includes(theme)) theme = 'cyber';
    document.documentElement.setAttribute('data-theme', theme);
    settings.theme = theme;
    document.querySelectorAll('.theme-swatch').forEach(sw => {
      const a = sw.dataset.theme === theme;
      sw.classList.toggle('active', a);
      sw.setAttribute('aria-checked', a ? 'true' : 'false');
    });
    if (GameEngine.setColors) GameEngine.setColors(THEME_PALETTES[theme] || THEME_PALETTES.cyber);
  }

  function bindThemeSelector() {
    document.querySelectorAll('.theme-swatch').forEach(sw => {
      sw.addEventListener('click', () => { AudioEngine.playClick(); applyTheme(sw.dataset.theme); saveSettings(); });
    });
  }

  /* ─── BRIGHTNESS MODE ───────────────────────────────────────────── */
  const COLOR_MODES = ['dark','light','machine'];
  const MODE_BG_COLORS = {
    dark:    { grad0:'#020408', grad1:'#050815', grid:'rgba(139,92,246,.04)' },
    light:   { grad0:'#E8EDF8', grad1:'#D0D8F0', grid:'rgba(59,130,246,.06)' },
    machine: { grad0:'#000000', grad1:'#000500', grid:'rgba(0,255,0,.06)' },
  };

  function applyColorMode(mode) {
    if (!COLOR_MODES.includes(mode)) mode = 'dark';
    document.documentElement.setAttribute('data-mode', mode);
    settings.colorMode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
      const a = btn.dataset.mode === mode;
      btn.classList.toggle('active', a);
      btn.setAttribute('aria-checked', a ? 'true' : 'false');
    });
    const bg = MODE_BG_COLORS[mode];
    if (GameEngine.setBgColors) GameEngine.setBgColors(bg.grad0, bg.grad1, bg.grid);
  }

  function bindColorModeSelector() {
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => { AudioEngine.playClick(); applyColorMode(btn.dataset.mode); saveSettings(); });
    });
    applyColorMode(settings.colorMode || 'dark');
  }

  /* ─── GAME FLOW ─────────────────────────────────────────────────── */
  function startGame() {
    Effects.stopHomeParticles();
    Effects.stopPreview();
    recordSessionStart();
    _initGameEngine();
    showScreen('gameScreen');
    setTimeout(() => { if (GameEngine.isActive) window.dispatchEvent(new Event('resize')); }, 10);
    document.getElementById('bestDisplay').textContent = String(safeGetHighScore()).padStart(6, '0');

    // Show level 1 intro first, then start
    _applyLevelAccent(GAME_LEVELS[0]);
    showLevelIntro(1, () => {
      AudioEngine.startBg();
      GameEngine.start();
    });
  }

  function _initGameEngine() {
    GameEngine.init({
      onScoreUpdate:     updateScore,
      onShieldUpdate:    updateShields,
      onShieldReset:     resetShieldBaseline,
      onWaveUpdate:      waveNum => { updateWave(waveNum); _checkLevelTransition(waveNum); },
      onWaveStart:       waveNum => {
        announceWave(waveNum);
        if (_needsLevelIntroOnStart && waveNum === 1) {
          _needsLevelIntroOnStart = false;
          GameEngine.pause();
          showLevelIntro(1, () => { GameEngine.resume(); });
        }
      },
      onWaveComplete:    () => {
        if (noDamageThisWave) checkAchievement('noDamage');
        // Record score at this wave boundary for the stats chart
        const stats = GameEngine.getStats ? GameEngine.getStats() : null;
        if (stats) recordWaveScore(stats.wave, stats.score);
      },
      onGameOver:        result => { showGameOver(result); },
      onVictory:         result => { showVictory(result); },
      onPowerupStart:    showPowerup,
      onPowerupEnd:      hidePowerup,
      onPowerupTick:     tickPowerup,
      onBossKill:        () => { checkAchievement('bossKill'); },
      onEnemyKilled:     kills => { checkKillAchievements(kills); },
      onAutoPause:       () => {},
      onComboUpdate:     updateCombo,
      onPowerLevel:      updatePowerLevel,
      onBonusText:       showBonusText,
      onScoreMultiplier: updateScoreMultiplier,
    }, currentDifficulty);
    GameEngine.setParticles(settings.particles);
    if (GameEngine.setColors) GameEngine.setColors(THEME_PALETTES[settings.theme] || THEME_PALETTES.cyber);
    const bg = MODE_BG_COLORS[settings.colorMode] || MODE_BG_COLORS.dark;
    if (GameEngine.setBgColors) GameEngine.setBgColors(bg.grad0, bg.grad1, bg.grid);
  }

  /* Show level intro when transitioning to a new level (new pair of waves) */
  function _checkLevelTransition(waveNum) {
    const lvl = getLevelForWave(waveNum);
    if (!lvl || lvl.id === currentLevelId) return;
    // Only show intro for the first wave of a new level
    if (waveNum !== lvl.waves[0]) return;
    // Guard: only interrupt the game if it is actively running
    if (!GameEngine.isActive()) return;
    const stats = GameEngine.getStats ? GameEngine.getStats() : null;
    if (stats && stats.state && stats.state !== 'PLAYING') return;
    currentLevelId = lvl.id;
    // Update HUD accent colour for the new level
    _applyLevelAccent(lvl);
    GameEngine.pause();
    showLevelIntro(lvl.id, () => {
      GameEngine.resume();
    });
  }

  /* Apply the level's accent colour to the HUD level badge */
  function _applyLevelAccent(lvl) {
    const badge = document.getElementById('hudLevelBadge');
    if (badge && lvl && lvl.col) {
      badge.style.setProperty('--level-accent', lvl.col);
    }
  }

  let _needsLevelIntroOnStart = false;

  function restartGame() {
    recordSessionStart();
    Effects.stopConfetti();
    hidePowerup();
    noDamageThisWave = true;
    currentLevelId = 1;
    _needsLevelIntroOnStart = true;
    AudioEngine.stopBg();
    GameEngine.restart(currentDifficulty);
    setTimeout(() => AudioEngine.startBg(), 100);
  }

  function goToMainMenu() {
    GameEngine.stop();
    AudioEngine.stopBg();
    Effects.stopConfetti();
    hideOverlays();
    hidePowerup();
    currentLevelId = 1;
    showScreen('homeScreen');
    updateHomeHighScore();
    Effects.initHomeParticles();
    Effects.startPreview();
  }

  /* ─── PUBLIC ────────────────────────────────────────────────────── */
  return { init };
})();
