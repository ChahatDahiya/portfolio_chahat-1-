/* =====================================================================
 * CHAHAT — Vanilla JS Interactions, Navigation & Scroll Choreography
 * Zero React, zero GSAP, zero Framer Motion.
 * =================================================================== */
(function () {
  'use strict';

  const SECTION_IDS = [
    'home',
    'about',
    'projects',
    'experience',
    'mun',
    'achievements',
    'skills',
    'contact',
  ];

  const state = window.sceneState;
  const thresholds = window.LIGHTNING_THRESHOLDS || [0.09, 0.20, 0.43, 0.55, 0.68, 0.81, 0.93];

  // DOM references
  const loaderEl = document.getElementById('blue-sun-loader');
  const loaderBarEl = document.getElementById('loader-bar');
  const loaderPctEl = document.getElementById('loader-pct');
  const loaderParticlesEl = document.getElementById('loader-particles');
  const heroContentEl = document.getElementById('hero-content');

  const universeContainerEl = document.getElementById('universe-container');
  const graphLabelsEl = document.getElementById('graph-labels-layer');
  const cosmicFallbackEl = document.getElementById('cosmic-fallback');

  const progressFillEl = document.getElementById('progress-bar-fill');
  const navPctEl = document.getElementById('nav-progress-pct');
  const navActivePillEl = document.getElementById('nav-active-pill');
  const desktopNavListEl = document.getElementById('desktop-nav-list');
  const backToTopEl = document.getElementById('back-to-top');

  const mobileMenuBtnEl = document.getElementById('mobile-menu-btn');
  const mobileDrawerEl = document.getElementById('mobile-drawer');

  const desktopNavBtns = Array.prototype.slice.call(document.querySelectorAll('.nav-link[data-nav]'));
  const mobileNavBtns = Array.prototype.slice.call(document.querySelectorAll('.mobile-nav-link[data-nav]'));
  const depthDotBtns = Array.prototype.slice.call(document.querySelectorAll('.depth-dot-btn[data-nav]'));
  const allNavTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

  const projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card[data-project]'));
  const projectRows = Array.prototype.slice.call(document.querySelectorAll('.project-row[data-project-row]'));

  const filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn[data-cluster]'));
  const skillCards = Array.prototype.slice.call(document.querySelectorAll('.skill-card[data-cluster-card]'));

  const copyBtnEl = document.getElementById('copy-email-btn');
  const copyLabelEl = document.getElementById('copy-email-label');

  // -------------------------------------------------------------------
  // 1. Reduced-motion & mobile viewport detection
  // -------------------------------------------------------------------
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  state.reducedMotion = reducedMotionMq.matches;
  if (reducedMotionMq.addEventListener) {
    reducedMotionMq.addEventListener('change', (e) => {
      state.reducedMotion = e.matches;
    });
  }
  state.isMobile = window.innerWidth < 768;
  window.addEventListener('resize', () => {
    state.isMobile = window.innerWidth < 768;
    positionActivePill(state.activeSection);
  });

  // -------------------------------------------------------------------
  // 2. Blue Nuclear Sun loader particles & progress
  // -------------------------------------------------------------------
  if (loaderParticlesEl) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 18; i++) {
      const sp = document.createElement('span');
      const size = i % 3 === 0 ? 3.5 : 2.2;
      sp.className = 'particle-fission';
      sp.style.width = size + 'px';
      sp.style.height = size + 'px';
      sp.style.setProperty('--angle', (i * 360) / 18 + 'deg');
      sp.style.setProperty('--radius', 92 + (i % 4) * 20 + 'px');
      sp.style.setProperty('--duration', (1.9 + (i % 5) * 0.28).toFixed(2) + 's');
      sp.style.setProperty('--delay', (-(i * 0.19)).toFixed(2) + 's');
      frag.appendChild(sp);
    }
    loaderParticlesEl.appendChild(frag);
  }

  let loaderProgress = 18;
  let sceneReady = false;
  let loaderDismissed = false;

  function renderLoaderProgress(val) {
    const clamped = Math.min(100, Math.max(0, Math.round(val)));
    if (loaderBarEl) loaderBarEl.style.width = clamped + '%';
    if (loaderPctEl) loaderPctEl.textContent = clamped + '%';
  }

  function dismissLoader() {
    if (loaderDismissed) return;
    loaderDismissed = true;
    sceneReady = true;
    loaderProgress = 100;
    renderLoaderProgress(100);

    setTimeout(() => {
      if (loaderEl) loaderEl.classList.add('is-hiding');
      if (heroContentEl) heroContentEl.classList.add('is-ready');
      setTimeout(() => {
        if (loaderEl) loaderEl.classList.add('is-hidden');
      }, 780);
    }, 340);
  }

  function tickLoader() {
    if (sceneReady || loaderDismissed) return;
    loaderProgress += (92 - loaderProgress) * 0.08;
    renderLoaderProgress(Math.min(92, loaderProgress));
    requestAnimationFrame(tickLoader);
  }
  requestAnimationFrame(tickLoader);

  // Fallback timeout so loader never hangs on slow/no-WebGL devices
  setTimeout(dismissLoader, 2400);

  // -------------------------------------------------------------------
  // 3. Initialise 3D Universe Scene (with graceful fallback)
  // -------------------------------------------------------------------
  function enableFallback() {
    if (universeContainerEl) universeContainerEl.style.display = 'none';
    if (graphLabelsEl) graphLabelsEl.style.display = 'none';
    if (cosmicFallbackEl) cosmicFallbackEl.hidden = false;
    dismissLoader();
  }

  try {
    if (typeof window.initUniverseScene === 'function') {
      const result = window.initUniverseScene(dismissLoader, enableFallback);
      if (!result) enableFallback();
    } else {
      enableFallback();
    }
  } catch (e) {
    enableFallback();
  }

  // -------------------------------------------------------------------
  // 4. Pointer parallax tracking
  // -------------------------------------------------------------------
  window.addEventListener(
    'pointermove',
    (e) => {
      state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  // -------------------------------------------------------------------
  // 5. Smooth cubic-in-out scroll navigation
  // -------------------------------------------------------------------
  let scrollAnimId = null;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function cancelScrollAnim() {
    if (scrollAnimId !== null) {
      cancelAnimationFrame(scrollAnimId);
      scrollAnimId = null;
    }
  }

  window.addEventListener('wheel', cancelScrollAnim, { passive: true });
  window.addEventListener('touchstart', cancelScrollAnim, { passive: true });

  function navigateToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    closeMobileMenu();

    if (state.reducedMotion) {
      target.scrollIntoView({ behavior: 'auto' });
      return;
    }

    cancelScrollAnim();
    const startY = window.scrollY || window.pageYOffset;
    const endY = Math.max(0, target.getBoundingClientRect().top + startY);
    const distance = endY - startY;
    if (Math.abs(distance) < 2) return;

    const duration = 1050;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (progress < 1) {
        scrollAnimId = requestAnimationFrame(step);
      } else {
        scrollAnimId = null;
      }
    }
    scrollAnimId = requestAnimationFrame(step);
  }

  allNavTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-nav');
      if (targetId) navigateToSection(targetId);
    });
  });

  // -------------------------------------------------------------------
  // 6. Mobile glass drawer toggle
  // -------------------------------------------------------------------
  let mobileOpen = false;

  function setMobileMenu(open) {
    mobileOpen = open;
    if (mobileMenuBtnEl) {
      mobileMenuBtnEl.classList.toggle('is-open', open);
      mobileMenuBtnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileMenuBtnEl.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }
    if (mobileDrawerEl) {
      mobileDrawerEl.classList.toggle('is-open', open);
      mobileDrawerEl.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
  }

  function closeMobileMenu() {
    if (mobileOpen) setMobileMenu(false);
  }

  if (mobileMenuBtnEl) {
    mobileMenuBtnEl.addEventListener('click', () => setMobileMenu(!mobileOpen));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileOpen) closeMobileMenu();
  });

  // -------------------------------------------------------------------
  // 7. Active section tracking + sliding nav pill + scroll progress
  // -------------------------------------------------------------------
  function positionActivePill(activeId) {
    if (!navActivePillEl || !desktopNavListEl) return;
    const activeBtn = desktopNavListEl.querySelector('.nav-link[data-nav="' + activeId + '"]');
    if (!activeBtn) {
      navActivePillEl.style.opacity = '0';
      return;
    }
    const listRect = desktopNavListEl.getBoundingClientRect();
    if (listRect.width === 0) return;
    const btnRect = activeBtn.getBoundingClientRect();
    const x = btnRect.left - listRect.left;
    navActivePillEl.style.width = btnRect.width + 'px';
    navActivePillEl.style.transform = 'translateX(' + x + 'px)';
    navActivePillEl.style.opacity = '1';
  }

  function setActiveSection(id) {
    if (state.activeSection === id && navActivePillEl && navActivePillEl.style.width) return;
    state.activeSection = id;

    desktopNavBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-nav') === id);
    });
    mobileNavBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-nav') === id);
    });
    depthDotBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-nav') === id);
    });

    positionActivePill(id);
  }

  let lastProgress = 0;
  let scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, (window.scrollY || window.pageYOffset) / maxScroll));

    state.scrollProgress = p;
    state.scrollVelocity = p - lastProgress;

    // Trigger delicate blue lightning pulse when crossing transition thresholds
    if (!state.reducedMotion && Math.abs(p - lastProgress) > 0.0005) {
      thresholds.forEach((th, idx) => {
        const crossed = (lastProgress < th && p >= th) || (lastProgress > th && p <= th);
        if (crossed) {
          state.lightningPulse = 1.0;
          state.lightningZoneIndex = idx + 1;
        }
      });
    }
    lastProgress = p;

    // Sync top progress bar & percentage readout
    const pct = p * 100;
    if (progressFillEl) progressFillEl.style.width = pct.toFixed(2) + '%';
    if (navPctEl) navPctEl.textContent = String(Math.round(pct)).padStart(2, '0') + '%';

    // Back-to-top button visibility
    if (backToTopEl) {
      backToTopEl.classList.toggle('is-visible', p > 0.14);
    }

    // Active section detection (midpoint line at 48% viewport height)
    const probeY = window.innerHeight * 0.48;
    let current = SECTION_IDS[0];
    for (let i = 0; i < SECTION_IDS.length; i++) {
      const el = document.getElementById(SECTION_IDS[i]);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        current = SECTION_IDS[i];
        break;
      }
      if (rect.top <= probeY) {
        current = SECTION_IDS[i];
      }
    }
    setActiveSection(current);

    // Sync active 3D project organically while scrolling through Projects
    if (p > 0.24 && p < 0.36) {
      setActiveProject('nudge-ai', true);
    } else if (p >= 0.36 && p < 0.5) {
      setActiveProject('margsync', true);
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );

  // Initial sync after layout & webfonts settle
  window.addEventListener('load', () => {
    positionActivePill(state.activeSection);
    updateScrollState();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => positionActivePill(state.activeSection));
  }
  setTimeout(() => {
    positionActivePill(state.activeSection);
    updateScrollState();
  }, 60);

  // -------------------------------------------------------------------
  // 8. Projects interactive focus sync (with 3D scene)
  // -------------------------------------------------------------------
  function setActiveProject(id, silentIfSame) {
    if (silentIfSame && state.activeProject === id) return;
    state.activeProject = id;
    projectCards.forEach((card) => {
      card.classList.toggle('is-active', card.getAttribute('data-project') === id);
    });
  }

  projectRows.forEach((row) => {
    const id = row.getAttribute('data-project-row');
    row.addEventListener('mouseenter', () => setActiveProject(id));
    row.addEventListener('click', () => setActiveProject(id));
  });

  document.querySelectorAll('.source-pill-link').forEach((link) => {
    link.addEventListener('click', (e) => e.stopPropagation());
  });

  // -------------------------------------------------------------------
  // 9. Skills cluster interactive filter (synced with 3D constellation)
  // -------------------------------------------------------------------
  function selectSkillCluster(id) {
    const normalized = id === 'all' ? null : state.activeSkillCluster === id ? null : id;
    state.activeSkillCluster = normalized;

    filterBtns.forEach((btn) => {
      const c = btn.getAttribute('data-cluster');
      const active = (normalized === null && c === 'all') || c === normalized;
      btn.classList.toggle('is-active', active);
    });

    skillCards.forEach((card) => {
      const c = card.getAttribute('data-cluster-card');
      const isSelected = normalized !== null && c === normalized;
      const isDimmed = normalized !== null && c !== normalized;
      card.classList.toggle('is-selected', isSelected);
      card.classList.toggle('is-dimmed', isDimmed);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectSkillCluster(btn.getAttribute('data-cluster')));
  });

  skillCards.forEach((card) => {
    card.addEventListener('click', () => selectSkillCluster(card.getAttribute('data-cluster-card')));
  });

  // -------------------------------------------------------------------
  // 10. Copy email button (with non-HTTPS file:// fallback)
  // -------------------------------------------------------------------
  let copyTimer = null;

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function showCopiedFeedback() {
    if (!copyBtnEl || !copyLabelEl) return;
    copyBtnEl.classList.add('is-copied');
    copyLabelEl.textContent = 'Copied';
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtnEl.classList.remove('is-copied');
      copyLabelEl.textContent = 'Copy';
    }, 2000);
  }

  if (copyBtnEl) {
    copyBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const email = copyBtnEl.getAttribute('data-email') || 'official.chahat21@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(showCopiedFeedback)
          .catch(() => {
            if (fallbackCopyText(email)) showCopiedFeedback();
          });
      } else if (fallbackCopyText(email)) {
        showCopiedFeedback();
      }
    });
  }

  // -------------------------------------------------------------------
  // 11. Scroll reveal animations (IntersectionObserver)
  // -------------------------------------------------------------------
  const revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function revealVisibleElements() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.add('is-revealed');
      }
    });
  }

  if (state.reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -2% 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', revealVisibleElements, { passive: true });
    setTimeout(revealVisibleElements, 120);
  }
})();
