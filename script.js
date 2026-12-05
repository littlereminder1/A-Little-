/* ============================================================
   A LITTLE ENERGY BOOST — script.js
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   STATE
   ---------------------------------------------------------- */
const state = {
  currentPage: 'page-1',
  envelopeOpened: false,
  transitioning: false,
};

/* ----------------------------------------------------------
   PAGE ORDER
   ---------------------------------------------------------- */
const PAGE_ORDER = ['page-1', 'page-2', 'page-3', 'page-4', 'page-5', 'page-6'];

/* ----------------------------------------------------------
   UTILITY
   ---------------------------------------------------------- */
function $(id) { return document.getElementById(id); }
function $$(sel, root = document) { return root.querySelectorAll(sel); }

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* ----------------------------------------------------------
   PAGE NAVIGATION
   ---------------------------------------------------------- */
async function navigateTo(targetId) {
  if (state.transitioning) return;
  if (targetId === state.currentPage) return;

  state.transitioning = true;

  const current = $(state.currentPage);
  const target  = $(targetId);

  if (!current || !target) {
    state.transitioning = false;
    return;
  }

  // Exit current page
  current.classList.add('page-exit');

  await wait(350);

  current.classList.remove('page-active', 'page-exit');

  // Enter target page
  target.classList.add('page-active');
  state.currentPage = targetId;

  // Update progress dots
  updateProgressDots(targetId);

  // Scroll target to top
  target.scrollTop = 0;

  await wait(650);
  state.transitioning = false;
}

/* ----------------------------------------------------------
   PROGRESS DOTS
   ---------------------------------------------------------- */
function updateProgressDots(activePageId) {
  $$('.prog-dot').forEach(dot => {
    dot.classList.toggle('active', dot.dataset.page === activePageId);
  });
}

function initProgressNav() {
  $$('.prog-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      navigateTo(dot.dataset.page);
    });
  });
}

/* ----------------------------------------------------------
   NEXT BUTTONS
   ---------------------------------------------------------- */
function initNextButtons() {
  $$('.btn-next').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target) navigateTo(target);
    });
  });
}

/* ----------------------------------------------------------
   ENVELOPE ANIMATION — PAGE 1
   ---------------------------------------------------------- */
function initEnvelope() {
  const btn        = $('openEnvelopeBtn');
  const envelope   = $('envelope');
  const wrapper    = $('envelopeWrapper');

  if (!btn || !envelope || !wrapper) return;

  // Clicking the envelope directly also works
  envelope.addEventListener('click', openEnvelope);
  btn.addEventListener('click', openEnvelope);

  async function openEnvelope() {
    if (state.envelopeOpened) return;
    state.envelopeOpened = true;

    // Disable button
    btn.disabled = true;
    btn.textContent = 'opening...';

    // Stop bob animation
    wrapper.classList.add('opening');

    // Brief pause then open
    await wait(150);

    envelope.classList.add('open');

    // Burst sparkles around envelope
    burstSparkles(wrapper);

    await wait(500);

    // More sparkles
    burstSparkles(wrapper, 10);

    await wait(900);

    // Navigate to page 2
    await navigateTo('page-2');

    // Reset for potential revisit
    await wait(600);
    state.envelopeOpened = false;
    envelope.classList.remove('open');
    wrapper.classList.remove('opening');
    btn.disabled = false;
    btn.textContent = 'OPEN IT!';
  }
}

/* ----------------------------------------------------------
   SPARKLES
   ---------------------------------------------------------- */
const SPARKLE_SYMBOLS = ['✦', '✧', '⭐', '🌟', '✨', '⋆', '❋', '🌿', '🍃', '💫'];

function burstSparkles(originEl, count = 14) {
  const container = $('sparklesContainer');
  if (!container) return;

  const rect = originEl.getBoundingClientRect();
  const cx   = rect.left + rect.width  / 2;
  const cy   = rect.top  + rect.height / 2;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = SPARKLE_SYMBOLS[randInt(0, SPARKLE_SYMBOLS.length - 1)];

    const angle  = rand(0, 360);
    const radius = rand(30, 130);
    const x = cx + Math.cos(angle * Math.PI / 180) * radius;
    const y = cy + Math.sin(angle * Math.PI / 180) * radius;

    el.style.left     = x + 'px';
    el.style.top      = y + 'px';
    el.style.fontSize = rand(0.9, 1.6) + 'rem';
    el.style.animationDelay    = rand(0, 0.3) + 's';
    el.style.animationDuration = rand(1.8, 2.8) + 's';

    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

/* ----------------------------------------------------------
   REMINDER CARDS — PAGE 3
   ---------------------------------------------------------- */
function initReminderCards() {
  const overlay    = $('reminderPopupOverlay');
  const popup      = $('reminderPopup');
  const closeBtn   = $('reminderPopupClose');
  const msgEl      = $('reminderPopupMsg');

  if (!overlay || !popup || !closeBtn || !msgEl) return;

  $$('.reminder-card').forEach(card => {
    card.addEventListener('click', () => {
      const msg = card.dataset.msg;
      if (!msg) return;

      msgEl.textContent = msg;
      overlay.classList.add('visible');

      // Trap focus on close button
      closeBtn.focus();
    });
  });

  function closePopup() {
    overlay.classList.remove('visible');
  }

  closeBtn.addEventListener('click', closePopup);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closePopup();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('visible')) {
      closePopup();
    }
  });
}

/* ----------------------------------------------------------
   KIT CARDS — PAGE 4 (flip on click)
   ---------------------------------------------------------- */
function initKitCards() {
  $$('.kit-card').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
    });

    // Keyboard support
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });
}

/* ----------------------------------------------------------
   REST MODE BUTTON + CONFETTI — PAGE 6
   ---------------------------------------------------------- */
function initRestMode() {
  const restBtn  = $('restModeBtn');
  const overlay  = $('restModeOverlay');
  const closeBtn = $('closeRestMode');

  if (!restBtn || !overlay || !closeBtn) return;

  restBtn.addEventListener('click', async () => {
    overlay.classList.add('visible');
    await wait(100);
    launchConfetti();
    launchFloatingEmojis();
  });

  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('visible');
    clearConfetti();
  });

  overlay.addEventListener('click', e => {
    if (e.target === overlay) {
      overlay.classList.remove('visible');
      clearConfetti();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('visible')) {
      overlay.classList.remove('visible');
      clearConfetti();
    }
  });
}

/* ----------------------------------------------------------
   CONFETTI
   ---------------------------------------------------------- */
const CONFETTI_PIECES = ['🌸', '✨', '🌿', '⭐', '🍃', '💚', '🌟', '🎉', '🌱', '💫', '❋', '✦'];

let confettiTimers = [];

function launchConfetti() {
  const container = $('confettiContainer');
  if (!container) return;

  container.innerHTML = '';
  confettiTimers.forEach(clearTimeout);
  confettiTimers = [];

  // Three waves of confetti
  launchConfettiWave(container, 0,    30);
  launchConfettiWave(container, 400,  25);
  launchConfettiWave(container, 900,  20);
  launchConfettiWave(container, 1600, 15);
}

function launchConfettiWave(container, delay, count) {
  const t = setTimeout(() => {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'confetti-piece';
      el.textContent = CONFETTI_PIECES[randInt(0, CONFETTI_PIECES.length - 1)];

      const x        = rand(0, 100);
      const duration = rand(2.5, 5);
      const size     = rand(1.0, 1.8);

      el.style.left              = x + 'vw';
      el.style.fontSize          = size + 'rem';
      el.style.animationDuration = duration + 's';
      el.style.animationDelay    = rand(0, 0.6) + 's';

      container.appendChild(el);

      const cleanup = setTimeout(() => el.remove(), (duration + 1) * 1000);
      confettiTimers.push(cleanup);
    }
  }, delay);
  confettiTimers.push(t);
}

function launchFloatingEmojis() {
  const container = $('confettiContainer');
  if (!container) return;

  const floaters = ['💚', '🌸', '🌿', '💫', '🌟'];
  floaters.forEach((emoji, i) => {
    const el = document.createElement('span');
    el.textContent = emoji;
    el.style.cssText = `
      position: fixed;
      font-size: ${rand(1.4, 2.4)}rem;
      left: ${rand(10, 90)}vw;
      top: ${rand(20, 80)}vh;
      pointer-events: none;
      animation: sparkleFloat ${rand(1.5, 3)}s ease-out ${i * 0.15}s forwards;
      z-index: 151;
    `;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  });
}

function clearConfetti() {
  confettiTimers.forEach(clearTimeout);
  confettiTimers = [];
  const container = $('confettiContainer');
  if (container) container.innerHTML = '';
}

/* ----------------------------------------------------------
   FLOATING BACKGROUND SPARKLES (ambient, page 1 only)
   ---------------------------------------------------------- */
function startAmbientSparkles() {
  const page1 = $('page-1');
  if (!page1) return;

  let running = true;

  async function loop() {
    while (running) {
      if (state.currentPage === 'page-1') {
        const container = $('sparklesContainer');
        if (container) {
          const el = document.createElement('span');
          el.className = 'sparkle';
          el.textContent = SPARKLE_SYMBOLS[randInt(0, SPARKLE_SYMBOLS.length - 1)];
          el.style.left   = rand(5, 95) + 'vw';
          el.style.top    = rand(10, 90) + 'vh';
          el.style.fontSize          = rand(0.6, 1.1) + 'rem';
          el.style.animationDuration = rand(2, 3.5) + 's';
          el.style.animationDelay    = '0s';
          container.appendChild(el);
          setTimeout(() => el.remove(), 4000);
        }
      }
      await wait(rand(600, 1400));
    }
  }

  loop();

  // Stop when leaving page 1 permanently — handled naturally since
  // the sparkles container is in page-1 and empties on navigation
}

/* ----------------------------------------------------------
   KEYBOARD NAVIGATION (arrow keys)
   ---------------------------------------------------------- */
function initKeyboardNav() {
  document.addEventListener('keydown', e => {
    if (state.transitioning) return;

    // Don't hijack if a modal/popup is open
    if (document.querySelector('.card-popup-overlay.visible') ||
        document.querySelector('.rest-mode-overlay.visible')) return;

    const idx = PAGE_ORDER.indexOf(state.currentPage);

    if ((e.key === 'ArrowRight' || e.key === 'ArrowDown') && idx < PAGE_ORDER.length - 1) {
      e.preventDefault();
      navigateTo(PAGE_ORDER[idx + 1]);
    }

    if ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') && idx > 0) {
      e.preventDefault();
      navigateTo(PAGE_ORDER[idx - 1]);
    }
  });
}

/* ----------------------------------------------------------
   TOUCH / SWIPE NAVIGATION
   ---------------------------------------------------------- */
function initSwipeNav() {
  let startX = 0;
  let startY = 0;
  let startTime = 0;

  document.addEventListener('touchstart', e => {
    startX    = e.touches[0].clientX;
    startY    = e.touches[0].clientY;
    startTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (state.transitioning) return;

    const dx   = e.changedTouches[0].clientX - startX;
    const dy   = e.changedTouches[0].clientY - startY;
    const dt   = Date.now() - startTime;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // Only react to predominantly horizontal swipes that are fast enough
    if (dt > 600) return;
    if (absDx < 60) return;
    if (absDy > absDx * 0.8) return;

    const idx = PAGE_ORDER.indexOf(state.currentPage);

    if (dx < 0 && idx < PAGE_ORDER.length - 1) {
      // Swipe left → next page
      navigateTo(PAGE_ORDER[idx + 1]);
    } else if (dx > 0 && idx > 0) {
      // Swipe right → previous page
      navigateTo(PAGE_ORDER[idx - 1]);
    }
  }, { passive: true });
}

/* ----------------------------------------------------------
   SCROLL WHEEL NAVIGATION (desktop)
   ---------------------------------------------------------- */
function initScrollNav() {
  let lastScroll = 0;

  document.addEventListener('wheel', e => {
    if (state.transitioning) return;

    const now = Date.now();
    if (now - lastScroll < 900) return; // throttle
    lastScroll = now;

    // Check if the current page content is scrollable
    const activePage = $(state.currentPage);
    if (activePage) {
      const scrollable = activePage.scrollHeight > activePage.clientHeight;
      if (scrollable) {
        // If not at top/bottom of scroll, let it scroll normally
        const atTop    = activePage.scrollTop <= 2;
        const atBottom = activePage.scrollTop + activePage.clientHeight >= activePage.scrollHeight - 2;

        if (e.deltaY > 0 && !atBottom) return;
        if (e.deltaY < 0 && !atTop)    return;
      }
    }

    const idx = PAGE_ORDER.indexOf(state.currentPage);

    if (e.deltaY > 0 && idx < PAGE_ORDER.length - 1) {
      navigateTo(PAGE_ORDER[idx + 1]);
    } else if (e.deltaY < 0 && idx > 0) {
      navigateTo(PAGE_ORDER[idx - 1]);
    }
  }, { passive: true });
}

/* ----------------------------------------------------------
   STAGGERED CARD ENTRY ANIMATION
   Triggers when a page becomes active so cards animate in
   ---------------------------------------------------------- */
function animateCardsIn(pageId) {
  const page = $(pageId);
  if (!page) return;

  const cards = page.querySelectorAll(
    '.reminder-card, .kit-card, .done-item, .letter-card'
  );

  cards.forEach((card, i) => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = `opacity 0.5s ease ${0.1 + i * 0.08}s, transform 0.5s ease ${0.1 + i * 0.08}s`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.style.opacity   = '1';
        card.style.transform = 'translateY(0)';
      });
    });
  });
}

/* ----------------------------------------------------------
   PAGE CHANGE OBSERVER
   Run side-effects whenever the active page changes
   ---------------------------------------------------------- */
const pageObserver = new MutationObserver(mutations => {
  mutations.forEach(m => {
    if (m.type === 'attributes' && m.attributeName === 'class') {
      const el = m.target;
      if (el.classList.contains('page-active')) {
        animateCardsIn(el.id);
      }
    }
  });
});

function initPageObserver() {
  $$('.page').forEach(page => {
    pageObserver.observe(page, { attributes: true, attributeFilter: ['class'] });
  });
}

/* ----------------------------------------------------------
   ENVELOPE HOVER EFFECT — subtle tilt on mouse move
   ---------------------------------------------------------- */
function initEnvelopeTilt() {
  const wrapper = $('envelopeWrapper');
  if (!wrapper) return;

  wrapper.addEventListener('mousemove', e => {
    if (state.envelopeOpened) return;

    const rect  = wrapper.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const dx    = (e.clientX - cx) / (rect.width  / 2);
    const dy    = (e.clientY - cy) / (rect.height / 2);
    const rotX  = clamp(-dy * 10, -12, 12);
    const rotY  = clamp(dx  * 10, -12, 12);

    wrapper.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px)`;
  });

  wrapper.addEventListener('mouseleave', () => {
    wrapper.style.transform = '';
    wrapper.style.transition = 'transform 0.4s ease';
    setTimeout(() => { wrapper.style.transition = ''; }, 400);
  });
}

/* ----------------------------------------------------------
   ACHIEVEMENT CARD — unlock animation on page enter
   ---------------------------------------------------------- */
function initAchievementPulse() {
  // Handled by the existing pageObserver → animateCardsIn
  // No additional observer needed
}

/* ----------------------------------------------------------
   STICKY NOTE RANDOM ROTATION POLISH
   ---------------------------------------------------------- */
function polishStickyNotes() {
  $$('.sticky-note').forEach(note => {
    const rot = rand(-6, 6);
    note.style.setProperty('--rot', rot + 'deg');
    note.style.transform = `rotate(${rot}deg)`;
  });
}

/* ----------------------------------------------------------
   RIPPLE EFFECT ON BUTTONS
   ---------------------------------------------------------- */
function initButtonRipple() {
  $$('.btn-primary, .btn-secondary').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect   = btn.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 1.5;
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;

      ripple.style.cssText = `
        position: absolute;
        width:  ${size}px;
        height: ${size}px;
        left:   ${x}px;
        top:    ${y}px;
        border-radius: 50%;
        background: rgba(255,255,255,0.3);
        transform: scale(0);
        animation: rippleAnim 0.55s ease-out forwards;
        pointer-events: none;
      `;

      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject ripple keyframe
  if (!document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-style';
    style.textContent = `
      @keyframes rippleAnim {
        to { transform: scale(1); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ----------------------------------------------------------
   PAGE TRANSITION SOUND (optional — silent by default)
   The website spec says no autoplay music, so this is a
   tiny click feedback using the Web Audio API (no files).
   ---------------------------------------------------------- */
let audioCtx = null;

function playClickTone() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.frequency.setValueAtTime(660, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.25);
  } catch (_) {
    // Audio not available — silent fallback
  }
}

function initButtonSounds() {
  $$('.btn-primary').forEach(btn => {
    btn.addEventListener('click', playClickTone);
  });
}

/* ----------------------------------------------------------
   KIT CARD — also play a softer tone on flip
   ---------------------------------------------------------- */
function initKitCardSound() {
  $$('.kit-card').forEach(card => {
    card.addEventListener('click', () => {
      try {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const osc  = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(card.classList.contains('flipped') ? 523 : 659, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.2);
      } catch (_) {}
    });
  });
}

/* ----------------------------------------------------------
   REST MODE — confetti burst from button position
   ---------------------------------------------------------- */
function initRestModeConfettiBurst() {
  const btn = $('restModeBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    // Extra sparkle burst from button
    burstSparkles(btn, 20);
  });
}

/* ----------------------------------------------------------
   INIT
   ---------------------------------------------------------- */
function init() {
  // Page system
  initPageObserver();
  initProgressNav();
  initNextButtons();

  // Page 1
  initEnvelope();
  initEnvelopeTilt();
  startAmbientSparkles();

  // Page 3
  initReminderCards();

  // Page 4
  initKitCards();
  initKitCardSound();

  // Page 5 — sticky notes
  polishStickyNotes();

  // Page 6
  initRestMode();
  initRestModeConfettiBurst();

  // Global UX
  initKeyboardNav();
  initSwipeNav();
  initScrollNav();
  initButtonRipple();
  initButtonSounds();
  initAchievementPulse();

  // Trigger entry animations for page 1 (already active)
  animateCardsIn('page-1');

  console.log('🌱 A Little Energy Boost — ready!');
}

/* ----------------------------------------------------------
   BOOT
   ---------------------------------------------------------- */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
