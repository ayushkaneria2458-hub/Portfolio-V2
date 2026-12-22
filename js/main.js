// ===== Portfolio Boot Sequence Loader Controller =====
document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('frontLoader');
  const main = document.getElementById('portfolioMain');
  const dock = document.getElementById('sideDock');
  const themeBtn = document.getElementById('themeToggleBtn');
  const dockToast = document.getElementById('dockToast');

  let toastTimer = null;
  function showDockToast(text) {
    if (!dockToast) return;
    dockToast.textContent = text;
    dockToast.classList.add('is-shown');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dockToast.classList.remove('is-shown'), 2400);
  }

  if (themeBtn) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const themeVeil = document.getElementById('themeVeil');
    let dissolveTimer = null;

    themeBtn.addEventListener('click', () => {
      const isLight = document.body.classList.toggle('theme-light');
      document.documentElement.classList.toggle('theme-light', isLight);
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('data-tooltip', isLight ? 'Dark mode' : 'Light mode');
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      if (typeof redrawHeroDots === 'function') redrawHeroDots();

      if (prefersReducedMotion) return;

      if (dissolveTimer) clearTimeout(dissolveTimer);

      if (themeVeil) {
        themeVeil.classList.remove('is-pulsing-light', 'is-pulsing-dark');
        void themeVeil.offsetWidth;
        themeVeil.classList.add(isLight ? 'is-pulsing-light' : 'is-pulsing-dark');
      }

      if (main) {
        main.classList.remove('is-theme-dissolving');
        void main.offsetWidth;
        main.classList.add('is-theme-dissolving');
      }

      themeBtn.classList.remove('is-pulsing');
      void themeBtn.offsetWidth;
      themeBtn.classList.add('is-pulsing');

      dissolveTimer = setTimeout(() => {
        if (themeVeil) themeVeil.classList.remove('is-pulsing-light', 'is-pulsing-dark');
        if (main) main.classList.remove('is-theme-dissolving');
        themeBtn.classList.remove('is-pulsing');
      }, 850);
    });
  }

  const emailLink = document.getElementById('dockEmailLink');
  if (emailLink) {
    emailLink.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('ayushkaneria2458@gmail.com').then(() => {
          showDockToast('Copied ayushkaneria2458@gmail.com');
        }).catch(() => { });
      }
    });
  }

  document.querySelectorAll('.dock-item.dock-placeholder').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const label = item.getAttribute('data-label') || 'Link';
      showDockToast(`${label} link ready to configure`);
    });
  });

  // ===== Dock Cursor Expand & Pop-Up Physics =====
  if (dock) {
    const items = Array.from(dock.querySelectorAll('.dock-item'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MAX_EXTRA_SCALE = 0.36; // circular icon & badge grow 1x -> 1.36x
    const MAX_POP = 10;           // hovered icon pops out cleanly 10px
    const MAX_PAD = 7;            // subtle breathing margin along dock axis only
    const RADIUS = 74;

    const state = items.map(() => ({
      scale: 1,
      pop: 0,
      pad: 0,
      targetScale: 1,
      targetPop: 0,
      targetPad: 0
    }));

    let rafId = null;

    function isMobileHorizontal() {
      return window.innerWidth <= 768;
    }

    function applyTargetsFromPointer(clientX, clientY) {
      const mobile = isMobileHorizontal();
      const compactMobile = window.innerWidth <= 520;
      const pointerPos = mobile ? clientX : clientY;

      items.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const center = mobile ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
        const dist = Math.abs(pointerPos - center);
        const ratio = Math.max(0, 1 - dist / RADIUS);
        const weight = ratio > 0 ? 0.5 * (1 - Math.cos(Math.PI * ratio)) : 0;
        const popWeight = Math.pow(weight, 2.4);

        state[i].targetScale = 1 + (compactMobile ? 0.18 : MAX_EXTRA_SCALE) * weight;
        state[i].targetPop = (mobile ? (compactMobile ? -5 : -9) : MAX_POP) * popWeight;
        state[i].targetPad = (compactMobile ? 1.5 : MAX_PAD) * weight;
      });
    }

    function resetTargets() {
      state.forEach((s) => {
        s.targetScale = 1;
        s.targetPop = 0;
        s.targetPad = 0;
      });
    }

    function tick() {
      let moving = false;
      const ease = prefersReducedMotion ? 1 : 0.24;

      items.forEach((item, i) => {
        const s = state[i];
        s.scale += (s.targetScale - s.scale) * ease;
        s.pop += (s.targetPop - s.pop) * ease;
        s.pad += (s.targetPad - s.pad) * ease;

        if (
          Math.abs(s.targetScale - s.scale) > 0.002 ||
          Math.abs(s.targetPop - s.pop) > 0.08 ||
          Math.abs(s.targetPad - s.pad) > 0.06
        ) {
          moving = true;
        } else {
          s.scale = s.targetScale;
          s.pop = s.targetPop;
          s.pad = s.targetPad;
        }

        item.style.setProperty('--dock-scale', s.scale.toFixed(3));
        item.style.setProperty('--dock-pop', `${s.pop.toFixed(2)}px`);
        item.style.setProperty('--dock-pad', `${s.pad.toFixed(2)}px`);
      });

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    let isPointerOverDock = false;
    let isFocusInsideDock = false;
    let collapseTimer = null;
    let dockReady = false;

    function expandDock() {
      if (!dockReady || isMobileHorizontal()) return;
      if (collapseTimer) {
        clearTimeout(collapseTimer);
        collapseTimer = null;
      }
      dock.classList.remove('is-collapsed');
    }

    function scheduleCollapse(delayMs = 1100) {
      if (!dockReady || isMobileHorizontal()) return;
      if (isPointerOverDock || isFocusInsideDock) return;
      if (collapseTimer) clearTimeout(collapseTimer);
      collapseTimer = setTimeout(() => {
        collapseTimer = null;
        if (!isPointerOverDock && !isFocusInsideDock && !isMobileHorizontal()) {
          dock.classList.remove('is-hovered');
          resetTargets();
          startLoop();
          dock.classList.add('is-collapsed');
        }
      }, delayMs);
    }

    window.__revealPortfolioDock = () => {
      dockReady = true;
      dock.classList.add('is-visible');
      scheduleCollapse(2000);
    };

    dock.addEventListener('pointerenter', (e) => {
      isPointerOverDock = true;
      expandDock();
      dock.classList.add('is-hovered');
      applyTargetsFromPointer(e.clientX, e.clientY);
      startLoop();
    });

    dock.addEventListener('pointermove', (e) => {
      expandDock();
      applyTargetsFromPointer(e.clientX, e.clientY);
      startLoop();
    });

    dock.addEventListener('pointerleave', () => {
      isPointerOverDock = false;
      dock.classList.remove('is-hovered');
      resetTargets();
      startLoop();
      scheduleCollapse(950);
    });

    dock.addEventListener('focusin', () => {
      isFocusInsideDock = true;
      expandDock();
    });

    dock.addEventListener('focusout', () => {
      isFocusInsideDock = dock.contains(document.activeElement);
      if (!isFocusInsideDock) scheduleCollapse(950);
    });

    document.addEventListener('pointermove', (e) => {
      if (!dockReady || isMobileHorizontal()) return;
      const rect = dock.getBoundingClientRect();
      const inLeftEdge = e.clientX <= 36;
      const inDockCorridor =
        e.clientX <= 92 &&
        e.clientY >= rect.top - 48 &&
        e.clientY <= rect.bottom + 48;

      if (inLeftEdge || inDockCorridor) {
        expandDock();
      } else if (!dock.classList.contains('is-collapsed') && !isPointerOverDock && !isFocusInsideDock) {
        if (!collapseTimer) scheduleCollapse(1100);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      isPointerOverDock = false;
      scheduleCollapse(850);
    });

    window.addEventListener('resize', () => {
      if (isMobileHorizontal()) {
        if (collapseTimer) {
          clearTimeout(collapseTimer);
          collapseTimer = null;
        }
        dock.classList.remove('is-collapsed');
      } else if (dockReady && !isPointerOverDock && !isFocusInsideDock) {
        scheduleCollapse(1200);
      }
    });
  }

  function showDock() {
    if (typeof window.__revealPortfolioDock === 'function') {
      window.__revealPortfolioDock();
    } else if (dock) {
      dock.classList.add('is-visible');
    }
  }

  // 0. Interactive High-Density Dot-Matrix Hero Wordmark ("AYUSH / KANERIA")
  // Samples bold condensed Antonio typography into circular dots with post-loader assembly + cursor repulsion
  const heroDotCanvas = document.getElementById('heroDotCanvas');
  let triggerDotAssembly = () => { };
  let redrawHeroDots = () => { };
  let startThemeAfterLoader = () => { };

  if (heroDotCanvas) {
    const ctx = heroDotCanvas.getContext('2d');
    const LOGICAL_W = 780;
    const LOGICAL_H = 420;
    const PITCH = 8;
    const DOT_R = 2.65;
    const REPULSE_R = 96;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroDotCanvas.width = LOGICAL_W * dpr;
    heroDotCanvas.height = LOGICAL_H * dpr;

    let dots = [];
    let hasAssembled = false;
    let assemblyStart = 0;
    let dotRafId = null;
    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;

    function buildDotMatrix() {
      const off = document.createElement('canvas');
      off.width = LOGICAL_W;
      off.height = LOGICAL_H;
      const octx = off.getContext('2d');
      octx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      octx.fillStyle = '#ffffff';
      octx.textBaseline = 'alphabetic';
      octx.font = '700 202px "Antonio", "Oswald", "Arial Narrow", Impact, sans-serif';
      octx.fillText('AYUSH', 4, 178);
      octx.fillText('KANERIA', 4, 384);

      const imgData = octx.getImageData(0, 0, LOGICAL_W, LOGICAL_H).data;
      const nextDots = [];
      for (let y = 4; y < LOGICAL_H; y += PITCH) {
        for (let x = 4; x < LOGICAL_W; x += PITCH) {
          const alpha = imgData[(y * LOGICAL_W + x) * 4 + 3];
          if (alpha > 110) {
            const angle = ((x * 13 + y * 7) % 360) * (Math.PI / 180);
            const dist = 56 + ((x * 31 + y * 17) % 130);
            nextDots.push({
              ox: x,
              oy: y,
              x: hasAssembled ? x : x + Math.cos(angle) * dist,
              y: hasAssembled ? y : y + Math.sin(angle) * dist,
              vx: 0,
              vy: 0,
              delay: (x / LOGICAL_W) * 160 + ((y % 40) * 1.2),
              alpha: hasAssembled ? 1 : 0
            });
          }
        }
      }
      dots = nextDots;
    }

    function drawDotsFrame(now) {
      if (!ctx) return;
      const isLight = document.body.classList.contains('theme-light');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.fillStyle = isLight ? '#171717' : '#f2f2f2';

      if (!hasAssembled) {
        dotRafId = null;
        return;
      }

      let stillMoving = false;
      const elapsed = now - assemblyStart;
      const motionAllowed = !document.body.classList.contains('motion-reduced');
      const partialDots = [];

      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];

        if (d.alpha < 1) {
          if (elapsed >= d.delay) {
            d.alpha = Math.min(1, d.alpha + 0.16);
            stillMoving = true;
          } else {
            stillMoving = true;
            continue;
          }
        }

        if (!motionAllowed) {
          d.x = d.ox;
          d.y = d.oy;
          d.vx = 0;
          d.vy = 0;
          d.alpha = 1;
        } else {
          if (pointerActive) {
            const dx = d.x - pointerX;
            const dy = d.y - pointerY;
            const dist = Math.hypot(dx, dy);
            if (dist < REPULSE_R && dist > 0.01) {
              const push = Math.pow(1 - dist / REPULSE_R, 1.3) * 19;
              d.vx += (dx / dist) * push;
              d.vy += (dy / dist) * push;
            }
          }

          d.vx += (d.ox - d.x) * 0.12;
          d.vy += (d.oy - d.y) * 0.12;
          d.vx *= 0.78;
          d.vy *= 0.78;
          d.x += d.vx;
          d.y += d.vy;

          if (
            Math.abs(d.ox - d.x) > 0.08 ||
            Math.abs(d.oy - d.y) > 0.08 ||
            Math.abs(d.vx) > 0.08 ||
            Math.abs(d.vy) > 0.08
          ) {
            stillMoving = true;
          } else {
            d.x = d.ox;
            d.y = d.oy;
            d.vx = 0;
            d.vy = 0;
          }
        }

        if (d.alpha >= 1) {
          ctx.moveTo(d.x + DOT_R, d.y);
          ctx.arc(d.x, d.y, DOT_R, 0, Math.PI * 2);
        } else {
          partialDots.push(d);
        }
      }
      ctx.fill();

      for (let i = 0; i < partialDots.length; i += 1) {
        const d = partialDots[i];
        ctx.globalAlpha = d.alpha;
        ctx.beginPath();
        ctx.arc(d.x, d.y, DOT_R, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (stillMoving || pointerActive) {
        dotRafId = requestAnimationFrame(drawDotsFrame);
      } else {
        dotRafId = null;
      }
    }

    redrawHeroDots = () => {
      if (!dotRafId) dotRafId = requestAnimationFrame(drawDotsFrame);
    };

    triggerDotAssembly = () => {
      if (hasAssembled) return;
      if (dots.length === 0) buildDotMatrix();
      hasAssembled = true;
      assemblyStart = performance.now();
      redrawHeroDots();
    };

    let matrixBuiltWithAntonio = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!matrixBuiltWithAntonio) {
          matrixBuiltWithAntonio = true;
          buildDotMatrix();
          redrawHeroDots();
        }
      });
    } else {
      buildDotMatrix();
    }

    const heroElForDots = document.getElementById('top');
    let touchReleaseTimer = null;

    function updateDotPointer(clientX, clientY) {
      if (document.body.classList.contains('is-loading')) return false;
      const rect = heroDotCanvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerX = ((clientX - rect.left) / rect.width) * LOGICAL_W;
      pointerY = ((clientY - rect.top) / rect.height) * LOGICAL_H;
      pointerActive = true;
      redrawHeroDots();
      return true;
    }

    function releaseTouchDots(delayMs = 240) {
      if (touchReleaseTimer) clearTimeout(touchReleaseTimer);
      touchReleaseTimer = setTimeout(() => {
        touchReleaseTimer = null;
        pointerActive = false;
        redrawHeroDots();
      }, delayMs);
    }

    heroDotCanvas.addEventListener('pointerdown', (e) => {
      if (touchReleaseTimer) {
        clearTimeout(touchReleaseTimer);
        touchReleaseTimer = null;
      }
      updateDotPointer(e.clientX, e.clientY);
    }, { passive: true });

    heroDotCanvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && !pointerActive) return;
      if (touchReleaseTimer) {
        clearTimeout(touchReleaseTimer);
        touchReleaseTimer = null;
      }
      updateDotPointer(e.clientX, e.clientY);
    }, { passive: true });

    heroDotCanvas.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      if (touchReleaseTimer) {
        clearTimeout(touchReleaseTimer);
        touchReleaseTimer = null;
      }
      updateDotPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    heroDotCanvas.addEventListener('touchmove', (e) => {
      if (!e.touches || !e.touches[0]) return;
      if (touchReleaseTimer) {
        clearTimeout(touchReleaseTimer);
        touchReleaseTimer = null;
      }
      updateDotPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch' && pointerActive) releaseTouchDots(240);
    }, { passive: true });

    window.addEventListener('pointercancel', (e) => {
      if (e.pointerType === 'touch' && pointerActive) releaseTouchDots(120);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      if (pointerActive) releaseTouchDots(240);
    }, { passive: true });

    if (heroElForDots) {
      heroElForDots.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        const rect = heroDotCanvas.getBoundingClientRect();
        if (e.clientX >= rect.left - 36 && e.clientX <= rect.right + 36 && e.clientY >= rect.top - 36 && e.clientY <= rect.bottom + 36) {
          if (touchReleaseTimer) {
            clearTimeout(touchReleaseTimer);
            touchReleaseTimer = null;
          }
          updateDotPointer(e.clientX, e.clientY);
        }
      }, { passive: true });

      heroElForDots.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        updateDotPointer(e.clientX, e.clientY);
      }, { passive: true });

      heroElForDots.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        pointerActive = false;
        redrawHeroDots();
      });
    }
  }

  // ===== Editorial Motion, Smooth Scroll, Work Showcase & Interactions =====
  // 1. Selected Work Interactive Index & Preview Stage
  const workRows = Array.from(document.querySelectorAll('.work-row'));
  const workDetails = Array.from(document.querySelectorAll('.work-detail'));

  function selectWorkProject(row) {
    if (!row) return;
    const key = row.getAttribute('data-project');
    if (!key) return;

    workRows.forEach((btn) => {
      const active = btn === row;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    workDetails.forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `work-${key}`);
    });
  }

  workRows.forEach((row, idx) => {
    row.addEventListener('click', () => selectWorkProject(row));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = workRows[(idx + 1) % workRows.length];
        selectWorkProject(next);
        next.focus();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = workRows[(idx - 1 + workRows.length) % workRows.length];
        selectWorkProject(prev);
        prev.focus();
      }
    });
  });

  // 2. Scroll Progress, Hero Scrub Parallax, Reveal Choreography & Smooth Wheel Scroll
  const scrollProgressEl = document.getElementById('scrollProgress');
  const heroPillNav = document.getElementById('heroPillNav');
  const heroEl = document.getElementById('top');
  const heroStageEl = document.getElementById('heroStage');
  const heroPortraitEl = document.getElementById('heroPortrait');
  const heroNameEl = document.getElementById('heroName');
  const revealBlocks = Array.from(document.querySelectorAll('.reveal-block'));

  const motionEnabled = true;

  let smoothCurrentY = window.scrollY || 0;
  let smoothTargetY = smoothCurrentY;
  let smoothRafId = null;
  let lastScrollY = smoothCurrentY;

  const timelineSpineEl = document.querySelector('.timeline-spine');
  const timelineNodes = Array.from(document.querySelectorAll('.timeline-node'));

  function applyScrollVisuals(yPos) {
    const scrollY = Number.isFinite(yPos) ? yPos : (window.scrollY || 0);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (timelineSpineEl) {
      const spineRect = timelineSpineEl.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.68;
      const progress = Math.min(1, Math.max(0, (triggerY - spineRect.top) / Math.max(1, spineRect.height)));
      timelineSpineEl.style.setProperty('--timeline-progress', progress.toFixed(4));
      timelineNodes.forEach((node) => {
        const nr = node.getBoundingClientRect();
        node.classList.toggle('is-lit', nr.top + nr.height * 0.5 <= triggerY);
      });
    }

    if (scrollProgressEl) {
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (heroPillNav) {
      const delta = scrollY - lastScrollY;
      heroPillNav.classList.toggle('is-scrolled', scrollY > 120);

      if (scrollY <= 120) {
        heroPillNav.classList.add('is-hidden');
      } else if (delta > 3) {
        heroPillNav.classList.add('is-hidden');
      } else if (delta < -2) {
        heroPillNav.classList.remove('is-hidden');
      }
    }
    lastScrollY = scrollY;

    if (heroEl && heroStageEl && heroPortraitEl && heroNameEl) {
      if (!motionEnabled) {
        heroPortraitEl.style.setProperty('--p-scroll-y', '0px');
        heroPortraitEl.style.setProperty('--p-scroll-scale', '1');
        heroPortraitEl.style.opacity = '';
        heroNameEl.style.transform = '';
        heroStageEl.style.opacity = '';
      } else {
        const range = Math.max(380, heroEl.offsetHeight * 0.85);
        const t = Math.min(1, Math.max(0, scrollY / range));
        heroPortraitEl.style.setProperty('--p-scroll-y', `${(t * -28).toFixed(1)}px`);
        heroPortraitEl.style.setProperty('--p-scroll-scale', (1 - t * 0.07).toFixed(4));
        heroPortraitEl.style.opacity = String(Math.max(0.12, 1 - t * 1.15).toFixed(3));
        heroNameEl.style.transform = `translate3d(0, ${(t * 22).toFixed(1)}px, 0)`;
        heroStageEl.style.opacity = String(Math.max(0, 1 - t * 1.25).toFixed(3));
      }
    }
  }

  function syncMotionState() {
    document.body.classList.remove('motion-reduced');
    applyScrollVisuals(window.scrollY || 0);
  }

  if ('IntersectionObserver' in window && revealBlocks.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealBlocks.forEach((block) => revealObserver.observe(block));
  } else {
    revealBlocks.forEach((block) => block.classList.add('is-revealed'));
  }

  function setInstantScroll(topY) {
    try {
      window.scrollTo({ top: topY, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, topY);
    }
  }

  function tickSmoothScroll() {
    const diff = smoothTargetY - smoothCurrentY;
    if (Math.abs(diff) < 0.6) {
      smoothCurrentY = smoothTargetY;
      setInstantScroll(smoothCurrentY);
      applyScrollVisuals(smoothCurrentY);
      smoothRafId = null;
      return;
    }

    smoothCurrentY += diff * 0.14;
    setInstantScroll(smoothCurrentY);
    applyScrollVisuals(smoothCurrentY);
    smoothRafId = requestAnimationFrame(tickSmoothScroll);
  }

  window.addEventListener('wheel', (e) => {
    if (!motionEnabled || document.body.classList.contains('is-loading') || document.body.classList.contains('is-modal-open')) return;
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('#akChatWidget')) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (!Number.isFinite(e.deltaY) || e.deltaY === 0) return;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScroll <= 0) return;

    if (!smoothRafId) {
      smoothCurrentY = window.scrollY || 0;
      smoothTargetY = smoothCurrentY;
    }

    const deltaPx = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    smoothTargetY = Math.min(maxScroll, Math.max(0, smoothTargetY + deltaPx));
    e.preventDefault();

    if (!smoothRafId) {
      smoothRafId = requestAnimationFrame(tickSmoothScroll);
    }
  }, { passive: false });

  window.addEventListener('scroll', () => {
    if (!smoothRafId) {
      smoothCurrentY = window.scrollY || 0;
      smoothTargetY = smoothCurrentY;
    }
    applyScrollVisuals(window.scrollY || 0);
  }, { passive: true });

  // Mobile Navigation Drawer Controller (<=768px)
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const mobileMenuToggles = Array.from(document.querySelectorAll('[data-mobile-menu-toggle]'));
  let mobileMenuOpen = false;

  function setMobileMenu(open) {
    if (!mobileDrawer) return;
    mobileMenuOpen = Boolean(open);
    mobileDrawer.classList.toggle('is-open', mobileMenuOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!mobileMenuOpen));
    mobileMenuToggles.forEach((btn) => {
      btn.classList.toggle('is-open', mobileMenuOpen);
      btn.setAttribute('aria-expanded', String(mobileMenuOpen));
    });
  }

  if (mobileDrawer && mobileMenuToggles.length > 0) {
    mobileMenuToggles.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileMenu(!mobileMenuOpen);
      });
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (e) => {
      if (!mobileMenuOpen) return;
      if (mobileDrawer.contains(e.target)) return;
      if (mobileMenuToggles.some((btn) => btn.contains(e.target))) return;
      setMobileMenu(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) setMobileMenu(false);
    });

    window.addEventListener('resize', () => {
      if (mobileMenuOpen && window.innerWidth > 768) setMobileMenu(false);
    });
  }

  // Cancel momentum wheel animation if an internal hash anchor is clicked
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      if (smoothRafId) {
        cancelAnimationFrame(smoothRafId);
        smoothRafId = null;
      }
    });
  });

  syncMotionState();

  // 2. Shared In-Portfolio Dock Window Controller (Projects P: 3D Portal + Games VI: Dimension Split)
  const dockModals = [];
  const portalClone = document.getElementById('portalClone');
  const dimensionStage = document.getElementById('dimensionStage');
  const spatialFxCanvas = document.getElementById('spatialFxCanvas');
  const spatialFxCtx = spatialFxCanvas ? spatialFxCanvas.getContext('2d') : null;
  let spatialFxRaf = null;

  function resizeSpatialCanvas() {
    if (!spatialFxCanvas) return;
    spatialFxCanvas.width = window.innerWidth;
    spatialFxCanvas.height = window.innerHeight;
  }
  if (spatialFxCanvas) {
    resizeSpatialCanvas();
    window.addEventListener('resize', resizeSpatialCanvas);
  }

  function runSpatialParticleBurst(x, y, accent = '#c8f04d') {
    if (!spatialFxCanvas || !spatialFxCtx) return;
    if (spatialFxRaf) cancelAnimationFrame(spatialFxRaf);
    const particles = Array.from({ length: 42 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 16;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 3,
        color: Math.random() > 0.35 ? accent : '#ffffff'
      };
    });

    const start = performance.now();
    const duration = 620;

    function draw(now) {
      const t = Math.max(0, (now - start) / duration);
      spatialFxCtx.clearRect(0, 0, spatialFxCanvas.width, spatialFxCanvas.height);
      if (t >= 1) return;

      const r = Math.max(0, t * Math.max(spatialFxCanvas.width, spatialFxCanvas.height) * 0.65);
      spatialFxCtx.beginPath();
      spatialFxCtx.arc(x, y, r, 0, Math.PI * 2);
      spatialFxCtx.strokeStyle = accent;
      spatialFxCtx.lineWidth = Math.max(0.5, 4 * (1 - t));
      spatialFxCtx.globalAlpha = (1 - t) * 0.75;
      spatialFxCtx.stroke();

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        spatialFxCtx.beginPath();
        spatialFxCtx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
        spatialFxCtx.fillStyle = p.color;
        spatialFxCtx.globalAlpha = 1 - t;
        spatialFxCtx.fill();
      });

      spatialFxCtx.globalAlpha = 1;
      spatialFxRaf = requestAnimationFrame(draw);
    }

    spatialFxRaf = requestAnimationFrame(draw);
  }

  function createDockWindowModal({ triggerSelector, dockBtn, backdrop, winEl, closeBtn, minBtn, onClose, animMode = 'portal' }) {
    if (!backdrop || !winEl) return null;
    let isOpen = false;
    let isAnimating = false;
    let animTimers = [];

    function clearTimers() {
      animTimers.forEach(clearTimeout);
      animTimers = [];
    }

    function getSourceRect() {
      if (dockBtn) {
        const r = dockBtn.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return r;
      }
      return {
        left: 24,
        top: window.innerHeight * 0.5 - 22,
        width: 44,
        height: 44
      };
    }

    function open() {
      if (isOpen || isAnimating) return;
      dockModals.forEach((other) => {
        if (other !== controller && other.isOpen()) other.close();
      });
      clearTimers();

      isOpen = true;
      document.body.classList.add('is-modal-open');
      if (dockBtn) {
        dockBtn.classList.add('is-active');
        dockBtn.setAttribute('aria-expanded', 'true');
      }

      if (!motionEnabled) {
        backdrop.classList.add('is-open');
        backdrop.setAttribute('aria-hidden', 'false');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
        return;
      }

      isAnimating = true;

      // Mode 1: 3D Portal FLIP + Particle Burst (Projects)
      if (animMode === 'portal' && portalClone) {
        const srcRect = getSourceRect();
        backdrop.classList.add('is-open');
        backdrop.setAttribute('aria-hidden', 'false');
        winEl.style.opacity = '0';
        const targetRect = winEl.getBoundingClientRect();

        portalClone.style.display = 'block';
        portalClone.style.transition = 'none';
        portalClone.style.left = `${srcRect.left}px`;
        portalClone.style.top = `${srcRect.top}px`;
        portalClone.style.width = `${srcRect.width}px`;
        portalClone.style.height = `${srcRect.height}px`;
        portalClone.style.borderRadius = '24px';
        portalClone.style.opacity = '1';
        portalClone.style.transform = 'perspective(1200px) rotateX(10deg) rotateY(-8deg) scale(1.03)';

        void portalClone.offsetWidth;
        runSpatialParticleBurst(srcRect.left + srcRect.width / 2, srcRect.top + srcRect.height / 2, '#c8f04d');

        portalClone.style.transition =
          'left 0.58s cubic-bezier(0.16, 1, 0.3, 1), top 0.58s cubic-bezier(0.16, 1, 0.3, 1), width 0.58s cubic-bezier(0.16, 1, 0.3, 1), height 0.58s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.5s ease, transform 0.58s cubic-bezier(0.16, 1, 0.3, 1)';
        portalClone.style.left = `${targetRect.left}px`;
        portalClone.style.top = `${targetRect.top}px`;
        portalClone.style.width = `${targetRect.width}px`;
        portalClone.style.height = `${targetRect.height}px`;
        portalClone.style.borderRadius = '0px';
        portalClone.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)';

        animTimers.push(setTimeout(() => {
          winEl.style.transition = 'opacity 0.28s ease';
          winEl.style.opacity = '1';
          portalClone.style.transition = 'opacity 0.28s ease';
          portalClone.style.opacity = '0';
        }, 420));

        animTimers.push(setTimeout(() => {
          portalClone.style.display = 'none';
          winEl.style.transition = '';
          winEl.style.opacity = '';
          isAnimating = false;
          if (closeBtn) closeBtn.focus({ preventScroll: true });
        }, 720));
        return;
      }

      // Mode 2: Dimension Split 3D Hinged Doors + Z-Space Zoom (Games)
      if (animMode === 'split' && dimensionStage) {
        dimensionStage.classList.add('active');
        dimensionStage.classList.remove('doors-open');
        void dimensionStage.offsetWidth;

        winEl.style.transition = 'none';
        winEl.style.transform = 'scale(0.65)';
        winEl.style.filter = 'blur(14px)';
        winEl.style.opacity = '0';
        backdrop.classList.add('is-open');
        backdrop.setAttribute('aria-hidden', 'false');
        void winEl.offsetWidth;

        requestAnimationFrame(() => {
          dimensionStage.classList.add('doors-open');
          winEl.style.transition = 'transform 0.68s cubic-bezier(0.16, 1, 0.3, 1), filter 0.58s ease, opacity 0.4s ease';
          winEl.style.transform = 'scale(1)';
          winEl.style.filter = 'blur(0px)';
          winEl.style.opacity = '1';
        });

        animTimers.push(setTimeout(() => {
          dimensionStage.classList.remove('active', 'doors-open');
          winEl.style.transition = '';
          winEl.style.transform = '';
          winEl.style.filter = '';
          winEl.style.opacity = '';
          isAnimating = false;
          if (closeBtn) closeBtn.focus({ preventScroll: true });
        }, 760));
        return;
      }

      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      isAnimating = false;
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (!isOpen || isAnimating) return;
      clearTimers();

      const finishClose = () => {
        isOpen = false;
        isAnimating = false;
        backdrop.classList.remove('is-open');
        backdrop.setAttribute('aria-hidden', 'true');
        backdrop.style.opacity = '';
        winEl.style.transition = '';
        winEl.style.transform = '';
        winEl.style.filter = '';
        winEl.style.opacity = '';
        if (portalClone) portalClone.style.display = 'none';
        if (dimensionStage) {
          dimensionStage.classList.remove('active', 'doors-open');
          dimensionStage.style.opacity = '';
          dimensionStage.style.transition = '';
        }
        if (typeof onClose === 'function') onClose();
        if (!dockModals.some((m) => m.isOpen())) {
          document.body.classList.remove('is-modal-open');
        }
        if (dockBtn) {
          dockBtn.classList.remove('is-active');
          dockBtn.setAttribute('aria-expanded', 'false');
        }
      };

      if (!motionEnabled) {
        finishClose();
        return;
      }

      isAnimating = true;

      // Reverse Mode 1: 3D Portal Shrink back to Projects icon
      if (animMode === 'portal' && portalClone) {
        const currentRect = winEl.getBoundingClientRect();
        const targetRect = getSourceRect();
        portalClone.style.display = 'block';
        portalClone.style.transition = 'none';
        portalClone.style.left = `${currentRect.left}px`;
        portalClone.style.top = `${currentRect.top}px`;
        portalClone.style.width = `${currentRect.width}px`;
        portalClone.style.height = `${currentRect.height}px`;
        portalClone.style.borderRadius = '0px';
        portalClone.style.opacity = '1';
        portalClone.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
        void portalClone.offsetWidth;

        backdrop.classList.remove('is-open');

        portalClone.style.transition =
          'left 0.54s cubic-bezier(0.16, 1, 0.3, 1), top 0.54s cubic-bezier(0.16, 1, 0.3, 1), width 0.54s cubic-bezier(0.16, 1, 0.3, 1), height 0.54s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.5s ease, transform 0.54s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease 0.36s';
        portalClone.style.left = `${targetRect.left}px`;
        portalClone.style.top = `${targetRect.top}px`;
        portalClone.style.width = `${targetRect.width}px`;
        portalClone.style.height = `${targetRect.height}px`;
        portalClone.style.borderRadius = '24px';
        portalClone.style.transform = 'perspective(1200px) rotateX(-8deg) rotateY(6deg) scale(0.98)';
        portalClone.style.opacity = '0';

        animTimers.push(setTimeout(finishClose, 620));
        return;
      }

      // Reverse Mode 2: Dimension Doors Slam Shut for Games
      if (animMode === 'split' && dimensionStage) {
        dimensionStage.classList.add('active', 'doors-open');
        void dimensionStage.offsetWidth;

        winEl.style.transition = 'transform 0.45s ease-in, filter 0.45s ease-in, opacity 0.35s ease';
        winEl.style.transform = 'scale(0.68)';
        winEl.style.filter = 'blur(12px)';
        winEl.style.opacity = '0';

        requestAnimationFrame(() => {
          dimensionStage.classList.remove('doors-open');
        });

        animTimers.push(setTimeout(() => {
          backdrop.classList.remove('is-open');
          dimensionStage.style.transition = 'opacity 0.25s ease';
          dimensionStage.style.opacity = '0';
        }, 480));

        animTimers.push(setTimeout(finishClose, 740));
        return;
      }

      finishClose();
    }

    document.querySelectorAll(triggerSelector).forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        if (isOpen) close();
        else open();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (minBtn) minBtn.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    const controller = { isOpen: () => isOpen, open, close };
    dockModals.push(controller);
    return controller;
  }

  createDockWindowModal({
    triggerSelector: 'a[href="#project"]',
    dockBtn: document.getElementById('dockProjectBtn'),
    backdrop: document.getElementById('projectsModalBackdrop'),
    winEl: document.getElementById('projectsWindow'),
    closeBtn: document.getElementById('projectsCloseBtn'),
    minBtn: document.getElementById('projectsMinimizeBtn'),
    animMode: 'portal'
  });

  let arcadeController = null;

  createDockWindowModal({
    triggerSelector: 'a[href="#games"]',
    dockBtn: document.getElementById('dockGamesBtn'),
    backdrop: document.getElementById('gamesModalBackdrop'),
    winEl: document.getElementById('gamesWindow'),
    closeBtn: document.getElementById('gamesCloseBtn'),
    minBtn: null,
    animMode: 'split',
    onClose: () => {
      if (arcadeController && typeof arcadeController.stop === 'function') {
        arcadeController.stop();
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dockModals.forEach((m) => {
        if (m.isOpen()) m.close();
      });
    }
  });

  // 3. Connect Card Email Copy
  const connectEmailBtn = document.getElementById('connectEmailBtn');
  if (connectEmailBtn) {
    connectEmailBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('ayushkaneria2458@gmail.com').then(() => {
          showDockToast('Copied ayushkaneria2458@gmail.com');
        }).catch(() => { });
      }
    });
  }

  // 4. Dock Active Section Highlight on Scroll
  const sectionNavLinks = [
    { el: document.querySelector('.dock-home'), sec: document.getElementById('top') }
  ].filter((entry) => entry.el && entry.sec);

  if (sectionNavLinks.length > 0 && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionNavLinks.forEach((item) => {
          item.el.classList.toggle('is-active', item.sec === entry.target);
        });
      });
    }, { rootMargin: '-35% 0px -50% 0px' });

    sectionNavLinks.forEach((item) => spy.observe(item.sec));
  }

  // 4. Shared Acoustic Piano Web Audio Engine (Piano-Only Timbre)
  let audioCtx = null;
  let pianoReverbNode = null;
  let pianoNoiseBuf = null;

  function ensurePianoBus(ctx) {
    if (!pianoReverbNode && typeof ctx.createConvolver === 'function') {
      const len = Math.floor(ctx.sampleRate * 1.9);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch += 1) {
        const data = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i += 1) {
          const decay = Math.pow(1 - i / len, 2.5);
          // Smooth one-pole lowpass on IR for velvety Lo-Fi room warmth
          lp = lp * 0.78 + (Math.random() * 2 - 1) * 0.22;
          data[i] = lp * decay * 0.32;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;
      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1400;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.36;
      convolver.connect(wetFilter);
      wetFilter.connect(wetGain);
      wetGain.connect(ctx.destination);
      pianoReverbNode = convolver;
    }
  }

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => { });
    }
    return audioCtx;
  }

  function playPianoNote(freq, durationSec = 2.4, gainPeak = 0.24) {
    const ctx = getAudioContext();
    if (!ctx) return;
    ensurePianoBus(ctx);

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    const lofiFilter = ctx.createBiquadFilter();

    // Warm, velvety Lo-Fi lowpass (zero harshness)
    lofiFilter.type = 'lowpass';
    lofiFilter.Q.setValueAtTime(0.45, now);
    lofiFilter.frequency.setValueAtTime(Math.min(1950, freq * 3.1), now);
    lofiFilter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.35), now + 0.75);

    // Soft 18ms rounded Lo-Fi attack -> warm singing sustain -> dreamy fade
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
    masterGain.gain.exponentialRampToValueAtTime(gainPeak * 0.64, now + 0.26);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    lofiFilter.connect(masterGain);
    masterGain.connect(ctx.destination);
    if (pianoReverbNode) masterGain.connect(pianoReverbNode);

    // Subtle Lo-Fi tape wow/flutter LFO
    const wowLfo = ctx.createOscillator();
    const wowDepth = ctx.createGain();
    wowLfo.type = 'sine';
    wowLfo.frequency.setValueAtTime(0.9, now);
    wowDepth.gain.setValueAtTime(4.5, now);
    wowLfo.connect(wowDepth);
    wowLfo.start(now);
    wowLfo.stop(now + durationSec + 0.06);

    // Sweet Lo-Fi Rhodes/felt harmonic stack
    const partials = [
      { n: 1, detune: -2.2, amp: 0.46, decay: 1.0 },
      { n: 1, detune: 0, amp: 0.56, decay: 1.0 },
      { n: 1, detune: 2.4, amp: 0.44, decay: 0.96 },
      { n: 2, detune: -0.7, amp: 0.19, decay: 0.72 },
      { n: 3, detune: 0.5, amp: 0.055, decay: 0.44 }
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      const partialDur = Math.max(0.28, durationSec * p.decay);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.n, now);
      if (p.detune) osc.detune.setValueAtTime(p.detune, now);
      wowDepth.connect(osc.detune);

      pGain.gain.setValueAtTime(p.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + partialDur);

      osc.connect(pGain);
      pGain.connect(lofiFilter);
      osc.start(now);
      osc.stop(now + partialDur + 0.05);
    });
  }

  // Interactive Acoustic Piano Keyboard
  const synthDisplay = document.getElementById('synthDisplay');
  const synthKeys = Array.from(document.querySelectorAll('.synth-key'));

  let pauseThemeForPiano = () => { };

  function triggerSynthKey(keyEl) {
    if (!keyEl) return;
    const freq = parseFloat(keyEl.getAttribute('data-freq'));
    const note = keyEl.getAttribute('data-note');
    if (!Number.isFinite(freq)) return;

    pauseThemeForPiano();
    playPianoNote(freq, 2.35, 0.22);
    if (synthDisplay && note) {
      synthDisplay.textContent = `${note} \u00B7 ${freq.toFixed(2)} Hz`;
    }
    keyEl.classList.add('is-pressed');
    setTimeout(() => keyEl.classList.remove('is-pressed'), 180);
  }

  const keyByKbd = new Map();
  synthKeys.forEach((keyEl) => {
    const kbd = keyEl.getAttribute('data-kbd');
    if (kbd) keyByKbd.set(kbd.toLowerCase(), keyEl);
    keyEl.addEventListener('pointerdown', () => triggerSynthKey(keyEl));
  });

  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.body.classList.contains('is-modal-open')) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const matched = keyByKbd.get(e.key.toLowerCase());
    if (matched) triggerSynthKey(matched);
  });

  // Portfolio Ambient Piano Track Toggle (Auto-start on load or first interaction)
  const pianoThemeBtn = document.getElementById('pianoThemeBtn');
  const pianoThemeAudio = document.getElementById('pianoThemeAudio');
  if (pianoThemeBtn && pianoThemeAudio) {
    pianoThemeAudio.volume = 0.55;
    let userPausedTheme = false;
    let pausedByPiano = false;
    let pianoResumeTimer = null;

    function syncThemeBtn(playing) {
      pianoThemeBtn.textContent = playing ? 'â¸ Pause Track' : 'â–¶ Listen Track';
      pianoThemeBtn.classList.toggle('is-playing', playing);
      pianoThemeBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }

    function ensureAudioSrc() {
      if (!pianoThemeAudio.getAttribute('src') && pianoThemeAudio.dataset.src) {
        pianoThemeAudio.src = pianoThemeAudio.dataset.src;
      }
    }

    function tryStartTheme() {
      if (userPausedTheme || pausedByPiano || !pianoThemeAudio.paused) return;
      ensureAudioSrc();
      pianoThemeAudio.play().then(() => {
        syncThemeBtn(true);
        document.removeEventListener('pointerdown', onFirstGesture);
        document.removeEventListener('touchstart', onFirstGesture);
        document.removeEventListener('keydown', onFirstGesture);
        window.removeEventListener('wheel', onFirstGesture);
        window.removeEventListener('load', tryStartTheme);
      }).catch(() => { });
    }

    pauseThemeForPiano = () => {
      if (!pianoThemeAudio.paused) {
        pianoThemeAudio.pause();
        pausedByPiano = true;
        syncThemeBtn(false);
      }
      if (pausedByPiano) {
        if (pianoResumeTimer) clearTimeout(pianoResumeTimer);
        pianoResumeTimer = setTimeout(() => {
          if (pausedByPiano && !userPausedTheme) {
            pausedByPiano = false;
            pianoThemeAudio.play().then(() => syncThemeBtn(true)).catch(() => { });
          }
        }, 2400);
      }
    };

    function onFirstGesture(e) {
      if (e && e.target === pianoThemeBtn) return;
      if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('#synthKeyboard')) return;
      if (e && e.key && keyByKbd.has(e.key.toLowerCase())) return;
      tryStartTheme();
    }

    // Wait for first interaction before fetching the 3.7 MB MP3 so initial page load stays fast
    startThemeAfterLoader = () => {
      document.addEventListener('pointerdown', onFirstGesture, { passive: true });
      document.addEventListener('touchstart', onFirstGesture, { passive: true });
      document.addEventListener('keydown', onFirstGesture, { passive: true });
      window.addEventListener('wheel', onFirstGesture, { passive: true });
    };

    pianoThemeBtn.addEventListener('click', () => {
      if (pianoResumeTimer) clearTimeout(pianoResumeTimer);
      pausedByPiano = false;
      if (pianoThemeAudio.paused) {
        userPausedTheme = false;
        ensureAudioSrc();
        pianoThemeAudio.play().then(() => syncThemeBtn(true)).catch(() => { });
      } else {
        userPausedTheme = true;
        pianoThemeAudio.pause();
        syncThemeBtn(false);
      }
    });
  }

  // 5. Echo Sequence Mini-Game
  const gamePads = Array.from(document.querySelectorAll('.game-pad'));
  const gameStartBtn = document.getElementById('gameStartBtn');
  const gameRoundEl = document.getElementById('gameRound');
  const gameBestEl = document.getElementById('gameBest');
  const gameStatusEl = document.getElementById('gameStatus');

  if (gamePads.length === 4 && gameStartBtn) {
    let sequence = [];
    let playerStep = 0;
    let isPlayingBack = false;
    let gameActive = false;
    let bestScore = 0;
    let playbackTimers = [];

    try {
      bestScore = parseInt(localStorage.getItem('ak_echo_best') || '0', 10) || 0;
    } catch (e) {
      bestScore = 0;
    }
    if (gameBestEl) gameBestEl.textContent = String(bestScore);

    function clearPlaybackTimers() {
      playbackTimers.forEach((id) => clearTimeout(id));
      playbackTimers = [];
    }

    function flashPad(padIdx, isError = false) {
      const pad = gamePads[padIdx];
      if (!pad) return;
      const freq = parseFloat(pad.getAttribute('data-freq'));
      if (!isError && Number.isFinite(freq)) {
        playPianoNote(freq, 0.65, 0.2);
      } else if (isError) {
        playPianoNote(110.0, 0.45, 0.18);
      }
      const cls = isError ? 'is-error' : 'is-lit';
      pad.classList.add(cls);
      setTimeout(() => pad.classList.remove(cls), 260);
    }

    function playNextRound() {
      clearPlaybackTimers();
      isPlayingBack = true;
      playerStep = 0;
      sequence.push(Math.floor(Math.random() * 4));
      if (gameRoundEl) gameRoundEl.textContent = String(sequence.length);
      if (gameStatusEl) gameStatusEl.textContent = 'Watch the sequence';

      sequence.forEach((padIdx, idx) => {
        const t = setTimeout(() => {
          flashPad(padIdx);
          if (idx === sequence.length - 1) {
            const unlock = setTimeout(() => {
              isPlayingBack = false;
              if (gameStatusEl) gameStatusEl.textContent = 'Your turn';
            }, 340);
            playbackTimers.push(unlock);
          }
        }, 460 * (idx + 1));
        playbackTimers.push(t);
      });
    }

    gameStartBtn.addEventListener('click', () => {
      clearPlaybackTimers();
      sequence = [];
      gameActive = true;
      gameStartBtn.textContent = 'Restart';
      playNextRound();
    });

    gamePads.forEach((pad, idx) => {
      pad.addEventListener('click', () => {
        if (!gameActive || isPlayingBack) return;
        const expected = sequence[playerStep];
        if (idx === expected) {
          flashPad(idx);
          playerStep += 1;
          if (playerStep >= sequence.length) {
            const completed = sequence.length;
            if (completed > bestScore) {
              bestScore = completed;
              if (gameBestEl) gameBestEl.textContent = String(bestScore);
              try { localStorage.setItem('ak_echo_best', String(bestScore)); } catch (e) { }
            }
            if (gameStatusEl) gameStatusEl.textContent = 'Clean match Ã¢â‚¬â€ next round';
            isPlayingBack = true;
            const t = setTimeout(playNextRound, 650);
            playbackTimers.push(t);
          }
        } else {
          flashPad(idx, true);
          gameActive = false;
          if (gameStatusEl) gameStatusEl.textContent = `Missed on round ${sequence.length}`;
          gameStartBtn.textContent = 'Play again';
        }
      });
    });
  }

  // 6. Initialize 60+ FPS Arcade Hub
  if (typeof window.initPortfolioArcade === 'function') {
    arcadeController = window.initPortfolioArcade({ playNote: playPianoNote });
  }

  if (!loader) {
    showDock();
    triggerDotAssembly();
    startThemeAfterLoader();
    return;
  }

  const preTitleEl = document.getElementById('loaderPreTitle');
  const typedTextEl = document.getElementById('loaderTypedText');
  const statusWrapEl = document.getElementById('loaderStatusWrap');
  const statusMsgEl = document.getElementById('loaderStatusMsg');
  const percentEl = document.getElementById('loaderPercent');
  const progressBarEl = document.getElementById('loaderProgressBar');
  const terminalLogsEl = document.getElementById('loaderTerminalLogs');

  if (!preTitleEl || !typedTextEl || !statusWrapEl || !statusMsgEl || !percentEl || !progressBarEl || !terminalLogsEl) {
    showDock();
    triggerDotAssembly();
    startThemeAfterLoader();
    return;
  }

  document.body.classList.add('is-loading');

  let dismissed = false;
  let fallbackTimer = null;
  let progressInterval = null;
  const loaderTimers = [];

  function scheduleLoaderTimeout(fn, delay) {
    const id = setTimeout(fn, delay);
    loaderTimers.push(id);
    return id;
  }

  function dismissLoader() {
    if (dismissed) return;
    dismissed = true;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (progressInterval) clearInterval(progressInterval);
    loaderTimers.forEach(clearTimeout);

    loader.classList.add('is-fading');
    document.body.classList.remove('is-loading');
    if (main) main.setAttribute('aria-hidden', 'false');
    showDock();
    triggerDotAssembly();
    startThemeAfterLoader();

    const cleanup = () => {
      loader.classList.add('is-done');
    };

    loader.addEventListener('transitionend', cleanup, { once: true });
    setTimeout(cleanup, 700);
  }

  const PRE_TITLE_TEXT = 'INITIALIZING NEURAL INTERFACE //';
  const MAIN_TITLE_TEXT = 'JARVIS INITIALIZED.';
  const BOOT_LOGS = [
    '[OK] INITIALIZING AI KERNEL...',
    '[OK] CONNECTING JARVIS CORE...',
    '[OK] TESTING TELEMETRY & AUDIO NODES...',
    '[OK] MOUNTING PORTFOLIO MODULES...',
    '[OK] RETRIEVING REPOSITORIES & ASSETS...',
    '[OK] BOOT SEQUENCE COMPLETE // READY'
  ];

  function startBootLogs() {
    let logIndex = 0;
    function appendNext() {
      if (logIndex < BOOT_LOGS.length && !dismissed) {
        const line = document.createElement('div');
        line.className = 'loader-log-line';
        line.textContent = BOOT_LOGS[logIndex];
        terminalLogsEl.appendChild(line);
        if (terminalLogsEl.children.length > 3) {
          terminalLogsEl.removeChild(terminalLogsEl.firstChild);
        }
        logIndex += 1;
        scheduleLoaderTimeout(appendNext, 420);
      }
    }
    appendNext();
  }

  function startProgress() {
    statusWrapEl.classList.add('is-visible');
    startBootLogs();
    let progress = 0;
    progressInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 3) + 1;
      if (progress >= 100) {
        progress = 100;
        clearInterval(progressInterval);
        progressInterval = null;
        statusMsgEl.textContent = 'BOOT SEQUENCE COMPLETE. 100%';
        statusMsgEl.classList.add('is-complete');
        scheduleLoaderTimeout(dismissLoader, 750);
      }
      progressBarEl.style.transform = `scaleX(${(progress / 100).toFixed(3)})`;
      percentEl.textContent = `${progress}%`;
    }, 35);
  }

  function typeMainTitle() {
    let i = 0;
    function step() {
      if (i < MAIN_TITLE_TEXT.length) {
        typedTextEl.textContent += MAIN_TITLE_TEXT.charAt(i);
        i += 1;
        scheduleLoaderTimeout(step, 82);
      } else {
        scheduleLoaderTimeout(startProgress, 280);
      }
    }
    step();
  }

  function typePreTitle() {
    let i = 0;
    function step() {
      if (i < PRE_TITLE_TEXT.length) {
        preTitleEl.textContent += PRE_TITLE_TEXT.charAt(i);
        i += 1;
        scheduleLoaderTimeout(step, 43);
      } else {
        scheduleLoaderTimeout(typeMainTitle, 200);
      }
    }
    step();
  }

  fallbackTimer = setTimeout(dismissLoader, 10000);
  scheduleLoaderTimeout(typePreTitle, 300);
});

// ===== Mobile-Only Expanding Glass Pill Dock Controller =====
(function initMobilePillDock() {
  const wrap = document.getElementById('mobileDockWrap');
  const backdrop = document.getElementById('mobileDockBackdrop');
  const menu = document.getElementById('mobileDockMenu');
  const plusBtn = document.getElementById('mobileDockPlus');
  const themeLabel = document.getElementById('mdThemeLabel');
  if (!wrap || !plusBtn || !menu) return;

  let isOpen = false;

  function syncThemeLabel() {
    if (!themeLabel) return;
    themeLabel.textContent = document.body.classList.contains('theme-light') ? 'Dark' : 'Light';
  }

  function setOpen(next) {
    isOpen = Boolean(next);
    wrap.classList.toggle('is-open', isOpen);
    if (backdrop) backdrop.classList.toggle('is-open', isOpen);
    plusBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    plusBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'More options');
    menu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  plusBtn.addEventListener('click', () => setOpen(!isOpen));
  if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });

  // Delegate triggers to the existing desktop dock buttons so all animations/modals stay identical
  wrap.querySelectorAll('[data-md-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-md-trigger');
      setOpen(false);
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) target.click();
      if (targetId === 'themeToggleBtn') requestAnimationFrame(syncThemeLabel);
    });
  });

  // Close expanded menu after tapping any section/social link
  wrap.querySelectorAll('a.md-tile, a.md-btn').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Collapse automatically if viewport resizes above mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && isOpen) setOpen(false);
  }, { passive: true });

  syncThemeLabel();
})();
