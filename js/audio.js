/**
 * NEXUS BREACH — Audio Engine v2
 *
 * Changes from v1:
 *  - Separate masterGain / musicGain / sfxGain chains (fixes bug: sfxVolume was
 *    never actually controlling the bg music)
 *  - Guard against double startBg() calls without stopBg() in between
 *  - AudioContext resume on every ensureCtx() call (Safari partial unlock)
 *  - All oscillator/buffer nodes disconnected on stop to allow GC
 *  - setMute respects the actual target volume, not a stale snapshot
 */

const AudioEngine = (() => {
  'use strict';

  // ── State ──────────────────────────────────────────
  let ctx         = null;
  let masterGain  = null;   // master volume
  let musicGain   = null;   // background music branch
  let sfxGain     = null;   // sound effects branch
  let bgOscNodes  = [];     // {osc, gain} pairs for bg music
  let bgRunning   = false;
  let isMuted     = false;

  // Volumes stored as 0-1 floats
  const vol = { master: 0.70, music: 0.50, sfx: 0.80 };

  // ── Init ───────────────────────────────────────────
  function init() {
    if (ctx) return true;
    try {
      ctx        = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      musicGain  = ctx.createGain();
      sfxGain    = ctx.createGain();

      masterGain.gain.value = vol.master;
      musicGain.gain.value  = vol.music;
      sfxGain.gain.value    = vol.sfx;

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      return true;
    } catch (e) {
      console.warn('[AudioEngine] AudioContext unavailable:', e);
      return false;
    }
  }

  function ensureCtx() {
    if (!ctx) init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {}); // async, best-effort
    }
    return ctx !== null;
  }

  // ── Mute ──────────────────────────────────────────
  function setMute(muted) {
    isMuted = muted;
    if (!masterGain || !ctx) return;
    const target = muted ? 0 : vol.master;
    masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.05);
  }
  function getMute() { return isMuted; }
  function toggleMute() { setMute(!isMuted); return isMuted; }

  // ── Volume setters ─────────────────────────────────
  function setMasterVolume(pct) {
    vol.master = Math.max(0, Math.min(1, pct / 100));
    if (!masterGain || !ctx) return;
    if (!isMuted) masterGain.gain.setTargetAtTime(vol.master, ctx.currentTime, 0.05);
  }
  function setMusicVolume(pct) {
    vol.music = Math.max(0, Math.min(1, pct / 100));
    if (!musicGain || !ctx) return;
    musicGain.gain.setTargetAtTime(vol.music, ctx.currentTime, 0.05);
  }
  function setSfxVolume(pct) {
    vol.sfx = Math.max(0, Math.min(1, pct / 100));
    if (!sfxGain || !ctx) return;
    sfxGain.gain.setTargetAtTime(vol.sfx, ctx.currentTime, 0.05);
  }

  // ── Low-level helpers ──────────────────────────────
  /**
   * Create and schedule a one-shot oscillator.
   * @returns {OscillatorNode|null}
   */
  function osc(freq, type, startTime, duration, peakGain, dest) {
    if (!ctx || isMuted) return null;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    o.connect(g);
    g.connect(dest || sfxGain);
    o.start(startTime);
    o.stop(startTime + duration + 0.02);
    o.onended = () => { try { g.disconnect(); } catch (_) {} };
    return o;
  }

  /** Create and play a white noise burst. */
  function noiseBurst(duration, peakGain, dest) {
    if (!ctx || isMuted) return;
    const bufSize = Math.ceil(ctx.sampleRate * duration);
    const buf     = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data    = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const src    = ctx.createBufferSource();
    const g      = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type            = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value         = 0.5;

    src.buffer = buf;
    g.gain.setValueAtTime(peakGain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest || sfxGain);
    src.start(ctx.currentTime);
    src.onended = () => { try { g.disconnect(); filter.disconnect(); } catch (_) {} };
  }

  // ── SFX Library ───────────────────────────────────
  function playShoot() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(1200, t);
    o.frequency.exponentialRampToValueAtTime(300, t + 0.12);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g);
    g.connect(sfxGain);
    o.start(t);
    o.stop(t + 0.15);
    o.onended = () => { try { g.disconnect(); } catch (_) {} };
  }

  function playMissile() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(85, t + 0.38);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, t);
    filter.frequency.exponentialRampToValueAtTime(260, t + 0.38);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    o.start(t);
    o.stop(t + 0.42);
    o.onended = () => { try { g.disconnect(); filter.disconnect(); } catch (_) {} };
  }

  function playEnemyHit() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    osc(400, 'square',   t,      0.08, 0.3);
    osc(600, 'sawtooth', t,      0.06, 0.2);
  }

  function playEnemyDestroy() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    noiseBurst(0.25, 0.4);
    osc(180, 'sawtooth', t,        0.30, 0.3);
    osc(90,  'square',   t + 0.05, 0.25, 0.25);
  }

  function playPlayerHit() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    noiseBurst(0.4, 0.5);
    osc(80, 'square',   t,       0.50, 0.4);
    osc(50, 'sawtooth', t + 0.1, 0.40, 0.3);
  }

  function playPowerup() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => osc(f, 'sine', t + i * 0.07, 0.25, 0.3));
  }

  function playLevelUp() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    [523, 659, 784, 1047, 1319].forEach((f, i) => osc(f, 'sine', t + i * 0.09, 0.4, 0.4));
  }

  function playGameOver() {
    if (!ensureCtx()) return;
    stopBg();
    const t = ctx.currentTime;
    [440, 370, 311, 220].forEach((f, i) => osc(f, 'sawtooth', t + i * 0.2, 0.6, 0.35));
    noiseBurst(1.2, 0.2);
  }

  function playVictory() {
    if (!ensureCtx()) return;
    stopBg();
    const t = ctx.currentTime;
    const melody = [523, 659, 784, 1047, 784, 1047, 1319, 1047, 784, 659, 523];
    melody.forEach((f, i) => {
      osc(f,     'sine',     t + i * 0.12, 0.35, 0.5);
      osc(f * 2, 'triangle', t + i * 0.12, 0.30, 0.2);
    });
  }

  function playClick() {
    if (!ensureCtx()) return;
    osc(880, 'sine', ctx.currentTime, 0.06, 0.2);
  }

  function playBossAlarm() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      osc(220, 'sawtooth', t + i * 0.25,         0.20, 0.4);
      osc(440, 'square',   t + i * 0.25 + 0.12,  0.10, 0.2);
    }
  }

  function playBossHit() {
    if (!ensureCtx()) return;
    const t = ctx.currentTime;
    osc(150, 'sawtooth', t, 0.2, 0.5);
    noiseBurst(0.15, 0.3);
  }

  // ── Background Ambience ────────────────────────────
  function startBg() {
    if (!ensureCtx()) return;
    if (bgRunning) return; // prevent stacking oscillators (Bug #23 fix)
    bgRunning = true;

    const now = ctx.currentTime;

    // Deep drone (slight detuning for chorus)
    [55, 55.07, 110].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.4, now + 2);
      o.connect(g);
      g.connect(musicGain);
      o.start(now);
      bgOscNodes.push({ o, g });
    });

    // LFO-modulated pad
    const pad    = ctx.createOscillator();
    const padG   = ctx.createGain();
    const lfo    = ctx.createOscillator();
    const lfoG   = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    pad.type           = 'sawtooth';
    pad.frequency.value = 220;
    lfo.type           = 'sine';
    lfo.frequency.value = 0.4;
    lfoG.gain.value    = 0.08;
    padG.gain.value    = 0.15;
    filter.type        = 'lowpass';
    filter.frequency.value = 600;
    lfo.connect(lfoG);
    lfoG.connect(padG.gain);
    pad.connect(filter);
    filter.connect(padG);
    padG.connect(musicGain);
    pad.start(now);
    lfo.start(now);
    bgOscNodes.push({ o: pad, g: padG }, { o: lfo, g: lfoG });

    // High shimmer
    const shimmer = ctx.createOscillator();
    const shimG   = ctx.createGain();
    shimmer.type           = 'sine';
    shimmer.frequency.value = 2200;
    shimG.gain.setValueAtTime(0, now);
    shimG.gain.linearRampToValueAtTime(0.04, now + 3);
    shimmer.connect(shimG);
    shimG.connect(musicGain);
    shimmer.start(now);
    bgOscNodes.push({ o: shimmer, g: shimG });
  }

  function stopBg() {
    if (!bgRunning || !ctx) return;
    bgRunning = false;
    bgOscNodes.forEach(({ o, g }) => {
      try {
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        o.stop(ctx.currentTime + 1.0);
        o.onended = () => { try { g.disconnect(); } catch (_) {} };
      } catch (_) {}
    });
    bgOscNodes = [];
  }

  // Public API
  return {
    init,
    getMute,
    setMute,
    toggleMute,
    setMasterVolume,
    setMusicVolume,
    setSfxVolume,
    playShoot,
    playMissile,
    playEnemyHit,
    playEnemyDestroy,
    playPlayerHit,
    playPowerup,
    playLevelUp,
    playGameOver,
    playVictory,
    playClick,
    playBossAlarm,
    playBossHit,
    startBg,
    stopBg,
  };
})();
