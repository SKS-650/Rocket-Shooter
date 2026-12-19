/**
 * NEXUS BREACH — Visual Effects Engine v2
 *
 * Bug fixes from v1:
 *  - O(n²) particle connection loop replaced with spatial grid bucketing
 *  - resize listener deduplication (only added once)
 *  - hitFlash uses a reused single overlay element, not unbounded DOM creation
 *  - stopHomeParticles removes the resize listener it added
 *  - scorePop sanitizes text content (no innerHTML)
 */

const Effects = (() => {
  'use strict';

  /* ═══════════════════════════════════════════════════
     HOME PARTICLE FIELD
  ═══════════════════════════════════════════════════ */
  let homeParticles = [];
  let hpCanvas = null, hpCtx = null;
  let hpAnimId = null;
  let hpResizeBound = null; // keep reference for removeEventListener

  function initHomeParticles() {
    hpCanvas = document.getElementById('particleCanvas');
    if (!hpCanvas) return;
    hpCtx = hpCanvas.getContext('2d');

    // Only register resize once
    if (!hpResizeBound) {
      hpResizeBound = () => {
        hpCanvas.width  = window.innerWidth;
        hpCanvas.height = window.innerHeight;
        spawnHomeParticles(); // respawn at correct density
      };
    }
    window.addEventListener('resize', hpResizeBound, { passive: true });

    hpCanvas.width  = window.innerWidth;
    hpCanvas.height = window.innerHeight;
    spawnHomeParticles();

    if (hpAnimId) cancelAnimationFrame(hpAnimId);
    animateHomeParticles();
  }

  function spawnHomeParticles() {
    if (!hpCanvas) return;
    const count  = Math.min(120, Math.floor((window.innerWidth * window.innerHeight) / 10000));
    // Pull colors from active CSS theme tokens
    const root   = document.documentElement;
    const getCol = v => getComputedStyle(root).getPropertyValue(v).trim();
    const colors = [
      getCol('--accent-1') || '#8B5CF6',
      getCol('--accent-2') || '#06B6D4',
      getCol('--accent-3') || '#3B82F6',
      getCol('--accent-hit') || '#EC4899',
      getCol('--accent-ok')  || '#22C55E',
    ].filter(Boolean);
    homeParticles = Array.from({ length: count }, () => ({
      x:       Math.random() * hpCanvas.width,
      y:       Math.random() * hpCanvas.height,
      vx:      (Math.random() - 0.5) * 0.4,
      vy:      (Math.random() - 0.5) * 0.4 - 0.15,
      r:       Math.random() * 1.4 + 0.5,
      a:       Math.random(),
      fade:    Math.random() * 0.008 + 0.003,
      col:     colors[Math.floor(Math.random() * colors.length)],
      life:    Math.random(),
      maxLife: Math.random() * 0.5 + 0.5,
    }));
  }

  function animateHomeParticles() {
    hpAnimId = requestAnimationFrame(animateHomeParticles);
    if (!hpCtx || !hpCanvas) return;
    hpCtx.clearRect(0, 0, hpCanvas.width, hpCanvas.height);

    const W = hpCanvas.width, H = hpCanvas.height;
    const CONNECT_DIST = 90;
    const CELL = CONNECT_DIST; // grid cell = connection distance

    // Update positions & draw dots
    homeParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life += p.fade;
      p.a = Math.sin(p.life * Math.PI);

      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      if (p.life >= p.maxLife) {
        p.life = 0;
        p.x = Math.random() * W;
        p.y = Math.random() * H;
      }

      hpCtx.beginPath();
      hpCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      hpCtx.fillStyle = p.col;
      hpCtx.globalAlpha = p.a * 0.6;
      hpCtx.fill();
    });
    hpCtx.globalAlpha = 1;

    // Connection lines — spatial grid bucketing (O(n) instead of O(n²))
    const cols = Math.ceil(W / CELL) + 1;
    const rows = Math.ceil(H / CELL) + 1;
    const grid = new Array(cols * rows);
    for (let i = 0; i < grid.length; i++) grid[i] = [];

    homeParticles.forEach((p, idx) => {
      const cx = Math.floor(p.x / CELL);
      const cy = Math.floor(p.y / CELL);
      grid[cy * cols + cx].push(idx);
    });

    hpCtx.lineWidth = 0.5;
    homeParticles.forEach((a, ai) => {
      const cx = Math.floor(a.x / CELL);
      const cy = Math.floor(a.y / CELL);
      // Check only the 9 surrounding cells
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ncx = cx + dx, ncy = cy + dy;
          if (ncx < 0 || ncy < 0 || ncx >= cols || ncy >= rows) continue;
          const cell = grid[ncy * cols + ncx];
          for (let k = 0; k < cell.length; k++) {
            const bi = cell[k];
            if (bi <= ai) continue; // avoid duplicates
            const b    = homeParticles[bi];
            const ddx  = a.x - b.x, ddy = a.y - b.y;
            const dist = Math.sqrt(ddx * ddx + ddy * ddy);
            if (dist < CONNECT_DIST) {
              hpCtx.beginPath();
              hpCtx.moveTo(a.x, a.y);
              hpCtx.lineTo(b.x, b.y);
              hpCtx.strokeStyle = a.col;
              hpCtx.globalAlpha = (1 - dist / CONNECT_DIST) * 0.12;
              hpCtx.stroke();
            }
          }
        }
      }
    });
    hpCtx.globalAlpha = 1;
  }

  function stopHomeParticles() {
    if (hpAnimId) { cancelAnimationFrame(hpAnimId); hpAnimId = null; }
    if (hpResizeBound) {
      window.removeEventListener('resize', hpResizeBound);
      // Keep hpResizeBound reference so re-init won't double-add
    }
    if (hpCtx && hpCanvas) hpCtx.clearRect(0, 0, hpCanvas.width, hpCanvas.height);
  }

  /* ═══════════════════════════════════════════════════
     HOME PREVIEW CANVAS
  ═══════════════════════════════════════════════════ */
  let previewAnim = null;
  let previewT    = 0;

  function startPreview() {
    const c = document.getElementById('previewCanvas');
    if (!c) return;
    if (previewAnim) cancelAnimationFrame(previewAnim); // prevent duplicate loops

    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;

    const root   = document.documentElement;
    const getC   = v => getComputedStyle(root).getPropertyValue(v).trim();
    const ships = Array.from({ length: 5 }, (_, i) => ({
      x:   40 + i * 60,
      y:   30,
      vy:  0.4 + i * 0.1,
      col: [
        getC('--accent-1') || '#8B5CF6',
        getC('--accent-2') || '#06B6D4',
        getC('--accent-hit') || '#EC4899',
        getC('--accent-ok')  || '#22C55E',
        getC('--accent-gold') || '#FBBF24',
      ][i],
    }));
    const bullets = [];
    let bTimer = 0;

    function frame() {
      previewAnim = requestAnimationFrame(frame);
      previewT += 0.016;

      ctx.fillStyle = '#020408';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(139,92,246,.08)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
      for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

      const px = W / 2 + Math.sin(previewT * 1.5) * 20;
      const py = H - 22;
      drawPreviewShip(ctx, px, py, '#06B6D4', 1, false);

      bTimer++;
      if (bTimer % 18 === 0) bullets.push({ x: px, y: py - 12, vy: -4 });

      // Filter expired bullets first to avoid splice-in-loop
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y += bullets[i].vy;
        if (bullets[i].y < -10) { bullets.splice(i, 1); continue; }
        ctx.shadowBlur = 8; ctx.shadowColor = '#06B6D4';
        ctx.fillStyle = '#06B6D4';
        ctx.fillRect(bullets[i].x - 1.5, bullets[i].y - 6, 3, 12);
        ctx.shadowBlur = 0;
      }

      ships.forEach((s, i) => {
        s.y += s.vy;
        s.x = 40 + i * 58 + Math.sin(previewT + i) * 15;
        if (s.y > H + 20) s.y = -20;
        drawPreviewShip(ctx, s.x, s.y, s.col, 0.7, true);
      });

      ctx.fillStyle = 'rgba(0,0,0,.03)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
    }
    frame();
  }

  function drawPreviewShip(ctx, x, y, col, scale, isEnemy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (isEnemy) ctx.rotate(Math.PI);
    ctx.shadowBlur = 10; ctx.shadowColor = col;
    ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(-7, 8); ctx.lineTo(0, 4); ctx.lineTo(7, 8);
    ctx.closePath();
    ctx.stroke();
    ctx.shadowBlur = 20; ctx.fillStyle = col; ctx.globalAlpha = 0.3;
    ctx.fill(); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    ctx.restore();
  }

  function stopPreview() {
    if (previewAnim) { cancelAnimationFrame(previewAnim); previewAnim = null; }
  }

  /* ═══════════════════════════════════════════════════
     CONFETTI
  ═══════════════════════════════════════════════════ */
  let confettiPieces = [];
  let confettiAnim   = null;

  function startConfetti() {
    const c = document.getElementById('confettiCanvas');
    if (!c) return;
    if (confettiAnim) cancelAnimationFrame(confettiAnim);

    c.width  = window.innerWidth;
    c.height = window.innerHeight;
    const ctx    = c.getContext('2d');
    const colors = ['#8B5CF6','#06B6D4','#3B82F6','#EC4899','#22C55E','#FBBF24'];

    confettiPieces = Array.from({ length: 120 }, () => ({
      x:   Math.random() * c.width,
      y:   Math.random() * c.height - c.height,
      w:   Math.random() * 10 + 5,
      h:   Math.random() * 6 + 3,
      vx:  (Math.random() - 0.5) * 2,
      vy:  Math.random() * 3 + 2,
      rot: Math.random() * Math.PI * 2,
      vr:  (Math.random() - 0.5) * 0.15,
      col: colors[Math.floor(Math.random() * colors.length)],
    }));

    function loop() {
      confettiAnim = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, c.width, c.height);
      confettiPieces.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.05;
        if (p.y > c.height + 20) { p.y = -20; p.x = Math.random() * c.width; }
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
    }
    loop();
  }

  function stopConfetti() {
    if (confettiAnim) { cancelAnimationFrame(confettiAnim); confettiAnim = null; }
  }

  /* ═══════════════════════════════════════════════════
     SCREEN SHAKE
  ═══════════════════════════════════════════════════ */
  let shakeEnabled = true;
  let shakeAnimId  = null;

  function shake(intensity = 8, duration = 300) {
    if (!shakeEnabled) return;
    // Respect prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    if (shakeAnimId) cancelAnimationFrame(shakeAnimId);
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      if (elapsed >= duration) { canvas.style.transform = ''; return; }
      const t = 1 - elapsed / duration;
      const x = (Math.random() - 0.5) * intensity * t;
      const y = (Math.random() - 0.5) * intensity * t;
      canvas.style.transform = `translate(${x}px,${y}px)`;
      shakeAnimId = requestAnimationFrame(step);
    }
    shakeAnimId = requestAnimationFrame(step);
  }

  function setShake(val) { shakeEnabled = val; }

  /* ═══════════════════════════════════════════════════
     HIT FLASH — single reused overlay (Bug #6 fix)
  ═══════════════════════════════════════════════════ */
  let flashOverlay = null;
  let flashTimer   = null;

  function hitFlash(col = 'rgba(236,72,153,.35)', duration = 120) {
    if (!flashOverlay) {
      flashOverlay = document.createElement('div');
      flashOverlay.style.cssText =
        'position:fixed;inset:0;z-index:999;pointer-events:none;transition:opacity .08s ease;';
      document.body.appendChild(flashOverlay);
    }
    // Clear pending hide
    if (flashTimer) clearTimeout(flashTimer);
    flashOverlay.style.opacity    = '1';
    flashOverlay.style.background = col; // col comes from internal game code, not user input
    flashOverlay.style.display    = 'block';
    flashTimer = setTimeout(() => {
      flashOverlay.style.opacity = '0';
      setTimeout(() => { if (flashOverlay) flashOverlay.style.display = 'none'; }, 90);
    }, duration);
  }

  /* ═══════════════════════════════════════════════════
     SCORE POP
  ═══════════════════════════════════════════════════ */
  // Inject keyframe once
  if (!document.getElementById('effectsStyle')) {
    const s = document.createElement('style');
    s.id = 'effectsStyle';
    s.textContent = `
      @keyframes scorePop {
        0%   { opacity:1; transform:translate(-50%,-50%) scale(1); }
        60%  { opacity:1; transform:translate(-50%,-120%) scale(1.3); }
        100% { opacity:0; transform:translate(-50%,-180%) scale(.8); }
      }
    `;
    document.head.appendChild(s);
  }

  function scorePop(x, y, text, color) {
    const el = document.createElement('div');
    el.textContent = text; // textContent — safe, no innerHTML
    el.style.cssText = [
      'position:fixed',
      `left:${x}px`,
      `top:${y}px`,
      "font-family:'Orbitron',monospace",
      'font-size:.75rem',
      'font-weight:700',
      `color:${color}`,
      'pointer-events:none',
      'z-index:300',
      'transform:translate(-50%,-50%)',
      'animation:scorePop .9s cubic-bezier(.4,0,.2,1) both',
    ].join(';');
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 950);
  }

  /* ═══════════════════════════════════════════════════
     PUBLIC API
  ═══════════════════════════════════════════════════ */
  return {
    initHomeParticles,
    stopHomeParticles,
    startPreview,
    stopPreview,
    startConfetti,
    stopConfetti,
    shake,
    setShake,
    hitFlash,
    scorePop,
  };
})();
