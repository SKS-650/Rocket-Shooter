/**
 * NEXUS BREACH — Entry Point v3
 *
 * Bug fixes:
 *  BUG-12  Logo tilt checked .style.display which is empty when element is
 *          shown via CSS class (.active). Now uses offsetParent !== null.
 */

(function () {
  'use strict';

  window.addEventListener('error', e => {
    console.error('[NEXUS BREACH] Uncaught error:', e.message, e.filename, e.lineno);
  });
  window.addEventListener('unhandledrejection', e => {
    console.error('[NEXUS BREACH] Unhandled rejection:', e.reason);
  });

  document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    UI.init();
    Effects.initHomeParticles();
    Effects.startPreview();
    initLogoTilt();
    if (!prefersReducedMotion) initRippleEffects();
    animateHomeScore();
    registerServiceWorker();
  });

  /* File previews remain supported. Offline installation needs a secure
     origin (HTTPS or localhost), which is required by service workers. */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
      console.warn('[NEXUS BREACH] Offline cache registration failed:', error);
    });
  }

  /* ─── 3D LOGO TILT ──────────────────────────────────────────────── */
  function initLogoTilt() {
    const logo     = document.querySelector('.logo-glitch-container');
    const homeScr  = document.getElementById('homeScreen');
    if (!logo || !homeScr) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.addEventListener('mousemove', e => {
      // BUG-12: offsetParent is null when element is hidden, not null when visible
      if (homeScr.offsetParent === null && !homeScr.classList.contains('active')) return;
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      logo.style.transform  = 'perspective(600px) rotateY(' + (dx * 12) + 'deg) rotateX(' + (-dy * 10) + 'deg) translateZ(10px)';
      logo.style.transition = 'transform .05s linear';
    });

    document.addEventListener('mouseleave', () => {
      logo.style.transform  = 'perspective(600px) rotateY(0deg) rotateX(0deg) translateZ(0)';
      logo.style.transition = 'transform .6s cubic-bezier(.4,0,.2,1)';
    });
  }

  /* ─── RIPPLE EFFECTS ────────────────────────────────────────────── */
  function initRippleEffects() {
    if (!document.getElementById('rippleStyle')) {
      const s = document.createElement('style');
      s.id = 'rippleStyle';
      s.textContent = '@keyframes rippleAnim { to { transform:scale(1); opacity:0; } }';
      document.head.appendChild(s);
    }
    document.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const r    = document.createElement('span');
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.5;
      r.style.cssText = [
        'position:absolute', 'border-radius:50%', 'pointer-events:none',
        'background:rgba(255,255,255,.18)',
        'width:' + size + 'px', 'height:' + size + 'px',
        'left:' + (e.clientX - rect.left - size / 2) + 'px',
        'top:'  + (e.clientY - rect.top  - size / 2) + 'px',
        'transform:scale(0)',
        'animation:rippleAnim .6s cubic-bezier(.4,0,.2,1) both',
        'z-index:999',
      ].join(';');
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(r);
      setTimeout(() => { if (r.parentNode) r.remove(); }, 650);
    });
  }

  /* ─── HOME SCORE COUNTER ────────────────────────────────────────── */
  function animateHomeScore() {
    const el = document.getElementById('homeHighScore');
    if (!el) return;
    let target = 0;
    try { target = Math.max(0, parseInt(localStorage.getItem('nexusBreach_hs') || '0', 10)); }
    catch (e) {}
    if (target === 0 || !Number.isFinite(target)) return;

    const duration = 1200, start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target)).padStart(6, '0');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

})();
