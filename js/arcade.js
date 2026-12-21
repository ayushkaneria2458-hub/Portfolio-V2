// ===== 60+ FPS In-Portfolio Arcade Hub (5 Canvas Games + Echo Sequence) =====
(function () {
  window.initPortfolioArcade = function initPortfolioArcade({ playNote }) {
    const lobby = document.getElementById('arcadeLobby');
    const stage = document.getElementById('arcadeStage');
    const gamesWindow = document.getElementById('gamesWindow');
    const gamesBackdrop = document.getElementById('gamesModalBackdrop');
    const canvasWrap = document.getElementById('arcadeCanvasWrap');
    const canvas = document.getElementById('arcadeCanvas');
    const echoPanel = document.getElementById('echoGamePanel');
    const backBtn = document.getElementById('arcadeBackBtn');
    const restartBtn = document.getElementById('arcadeRestartBtn');
    const titleEl = document.getElementById('arcadeActiveTitle');
    const scoreEl = document.getElementById('arcadeScore');
    const bestEl = document.getElementById('arcadeBest');
    const fpsEl = document.getElementById('arcadeFps');
    const hintEl = document.getElementById('arcadeHint');
    const snakeControls = document.getElementById('snakeTouchControls');
    const snakePadBtns = snakeControls ? Array.from(snakeControls.querySelectorAll('[data-snake-dir]')) : [];
    const cardBtns = Array.from(document.querySelectorAll('[data-launch-game]'));

    if (!lobby || !stage || !canvas) return { stop: () => { } };

    const ctx = canvas.getContext('2d', { alpha: false });
    let W = 820;
    let H = 440;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function syncCanvasSize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (rect.width < rect.height) {
          W = 420;
          H = Math.max(420, Math.round(W * (rect.height / rect.width)));
        } else {
          H = 440;
          W = Math.max(440, Math.round(H * (rect.width / rect.height)));
        }
      }
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }

    syncCanvasSize();

    let rafId = null;
    let activeId = null;
    let lastTime = 0;
    let fpsFrames = 0;
    let fpsAccum = 0;
    let score = 0;
    let best = 0;

    // Shared input state
    const keys = new Set();
    let mouseX = W / 2;
    let mouseY = H / 2;
    let cachedRect = null;
    let pointerDown = false;
    let onCanvasClick = null;
    let onKeyPress = null;
    let onDirInput = null;
    let swipeOrigin = null;

    function updateCachedRect() {
      const rect = canvas.getBoundingClientRect();
      cachedRect = (rect.width > 0 && rect.height > 0) ? rect : null;
      return cachedRect;
    }

    function beep(freq, dur = 0.14) {
      if (typeof playNote === 'function') playNote(freq, dur, 0.14);
    }

    function loadBest(id) {
      try {
        return parseInt(localStorage.getItem(`ak_arcade_best_${id}`) || '0', 10) || 0;
      } catch (e) {
        return 0;
      }
    }

    function saveBest(id, val) {
      if (val > best) {
        best = val;
        if (bestEl) bestEl.textContent = String(best);
        try { localStorage.setItem(`ak_arcade_best_${id}`, String(best)); } catch (e) { }
      }
    }

    function setScore(val) {
      score = Math.max(0, Math.floor(val));
      if (scoreEl) scoreEl.textContent = String(score);
      if (activeId) saveBest(activeId, score);
    }

    // Shared lightweight particle pool (zero GC spikes)
    const particles = [];
    function spawnBurst(x, y, color, count = 10, speed = 170) {
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = speed * (0.4 + Math.random() * 0.7);
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.38 + Math.random() * 0.2,
          maxLife: 0.58,
          r: 2 + Math.random() * 2.4,
          color
        });
      }
    }

    function updateAndDrawParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawOverlayText(main, sub) {
      ctx.fillStyle = 'rgba(10, 10, 14, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      const titlePx = Math.max(20, Math.min(30, Math.round(W * 0.068)));
      const subPx = Math.max(11, Math.min(14, Math.round(W * 0.032)));
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${titlePx}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(main, W / 2, H / 2 - 12);
      ctx.fillStyle = '#c8f04d';
      ctx.font = `500 ${subPx}px "JetBrains Mono", monospace`;
      ctx.fillText(sub, W / 2, H / 2 + 22);
      ctx.textAlign = 'left';
    }

    // Preload Orbit Dodge sprites once for 60+ FPS drawing
    const spriteMango = new Image();
    spriteMango.src = './assets/orbit-mango.png';
    const spriteBomb = new Image();
    spriteBomb.src = './assets/orbit-bomb.png';
    const spriteKnife = new Image();
    spriteKnife.src = './assets/orbit-knife.png';
    const spriteShield = new Image();
    spriteShield.src = './assets/target-shield.png';

    // ================= GAME 1: ORBIT DODGE =================
    function createOrbitDodge() {
      let px = W / 2;
      let py = H / 2;
      let knifeAngle = 0;
      let meteors = [];
      let orbs = [];
      let spawnTimer = 0;
      let orbTimer = 0.6;
      let alive = true;
      let elapsed = 0;

      function spawnMeteor() {
        const side = Math.floor(Math.random() * 4);
        let x = 0, y = 0;
        if (side === 0) { x = Math.random() * W; y = -24; }
        else if (side === 1) { x = W + 24; y = Math.random() * H; }
        else if (side === 2) { x = Math.random() * W; y = H + 24; }
        else { x = -24; y = Math.random() * H; }
        const ang = Math.atan2(py - y, px - x) + (Math.random() - 0.5) * 0.45;
        const spd = 155 + Math.min(260, elapsed * 5.5) + Math.random() * 70;
        meteors.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 14 + Math.random() * 6, rot: Math.random() * Math.PI * 2 });
      }

      onCanvasClick = () => { if (!alive) start(); };
      onKeyPress = (k) => { if (k === ' ' && !alive) start(); };

      function start() {
        px = W / 2; py = H / 2;
        knifeAngle = 0;
        meteors = []; orbs = []; particles.length = 0;
        spawnTimer = 0; orbTimer = 0.4; elapsed = 0; alive = true;
        setScore(0);
      }
      start();

      return {
        title: 'Orbit Dodge',
        hint: 'Move the knife with Mouse or WASD / Arrows · Slice mangoes, dodge bombs',
        restart: start,
        tick(dt) {
          ctx.fillStyle = '#090a0f';
          ctx.fillRect(0, 0, W, H);

          // Subtle grid
          ctx.strokeStyle = 'rgba(255,255,255,0.035)';
          ctx.lineWidth = 1;
          for (let gx = 40; gx < W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
          for (let gy = 40; gy < H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

          if (alive) {
            elapsed += dt;
            setScore(score + dt * 12);

            const oldX = px;
            const oldY = py;
            const moveSpd = 340 * dt;
            if (keys.has('arrowleft') || keys.has('a')) px -= moveSpd;
            else if (keys.has('arrowright') || keys.has('d')) px += moveSpd;
            if (keys.has('arrowup') || keys.has('w')) py -= moveSpd;
            else if (keys.has('arrowdown') || keys.has('s')) py += moveSpd;

            if (!keys.size) {
              px += (mouseX - px) * Math.min(1, dt * 15);
              py += (mouseY - py) * Math.min(1, dt * 15);
            }
            px = Math.max(20, Math.min(W - 20, px));
            py = Math.max(20, Math.min(H - 20, py));

            const vx = px - oldX;
            const vy = py - oldY;
            if (Math.hypot(vx, vy) > 0.6) {
              knifeAngle = Math.atan2(vy, vx) + Math.PI / 2;
            }

            spawnTimer -= dt;
            if (spawnTimer <= 0) {
              spawnMeteor();
              spawnTimer = Math.max(0.18, 0.58 - elapsed * 0.008);
            }

            orbTimer -= dt;
            if (orbTimer <= 0 && orbs.length < 3) {
              orbs.push({ x: 46 + Math.random() * (W - 92), y: 46 + Math.random() * (H - 92), r: 16, pulse: 0 });
              orbTimer = 2.0;
            }

            for (let i = orbs.length - 1; i >= 0; i -= 1) {
              const o = orbs[i];
              o.pulse += dt * 5;
              if (Math.hypot(o.x - px, o.y - py) < o.r + 16) {
                setScore(score + 25);
                beep(659.25, 0.14);
                spawnBurst(o.x, o.y, '#facc15', 12, 160);
                orbs.splice(i, 1);
              }
            }

            for (let i = meteors.length - 1; i >= 0; i -= 1) {
              const m = meteors[i];
              m.x += m.vx * dt;
              m.y += m.vy * dt;
              m.rot += dt * 2.2;
              if (m.x < -50 || m.x > W + 50 || m.y < -50 || m.y > H + 50) {
                meteors.splice(i, 1);
                continue;
              }
              if (Math.hypot(m.x - px, m.y - py) < m.r + 11) {
                alive = false;
                beep(146.83, 0.28);
                spawnBurst(px, py, '#ff5f57', 22, 240);
              }
            }
          }

          // Draw Mangoes
          orbs.forEach((o) => {
            const size = (o.r + Math.sin(o.pulse) * 1.5) * 2.3;
            if (spriteMango.complete && spriteMango.naturalWidth > 0) {
              ctx.drawImage(spriteMango, o.x - size / 2, o.y - size / 2, size, size);
            } else {
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
            }
          });

          // Draw Bombs
          meteors.forEach((m) => {
            const size = m.r * 2.4;
            if (spriteBomb.complete && spriteBomb.naturalWidth > 0) {
              ctx.save();
              ctx.translate(m.x, m.y);
              ctx.rotate(Math.sin(m.rot) * 0.2);
              ctx.drawImage(spriteBomb, -size / 2, -size / 2, size, size);
              ctx.restore();
            } else {
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
            }
          });

          // Draw Player Knife
          if (alive) {
            if (spriteKnife.complete && spriteKnife.naturalWidth > 0) {
              const kSize = 46;
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(knifeAngle);
              ctx.drawImage(spriteKnife, -kSize / 2, -kSize / 2, kSize, kSize);
              ctx.restore();
            } else {
              ctx.fillStyle = '#c8f04d';
              ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
            }
          }

          updateAndDrawParticles(dt);
          if (!alive) drawOverlayText(`Score: ${score}`, 'Click or press Space to play again');
        }
      };
    }

    // ================= GAME 2: APPLE AND SNAKE =================
    function createNeonSnake() {
      const CELL = 20;
      let COLS = Math.max(8, Math.floor(W / CELL));
      let ROWS = Math.max(8, Math.floor(H / CELL));
      let ox = Math.floor((W - COLS * CELL) / 2);
      let oy = Math.floor((H - ROWS * CELL) / 2);
      let snake = [];
      let prevSnake = [];
      let pts = [];
      let dir = { x: 1, y: 0 };
      const dirQueue = [];
      let food = { x: 10, y: 10 };
      let stepTimer = 0;
      let alive = true;

      // Offscreen cached checkerboard canvas (1 drawImage/frame instead of 700-900 fillRects/frame)
      const bgCanvas = document.createElement('canvas');
      const bgCtx = bgCanvas.getContext('2d', { alpha: false });
      let bgW = 0;
      let bgH = 0;
      let bgCols = 0;
      let bgRows = 0;

      function rebuildBg() {
        if (bgW === W && bgH === H && bgCols === COLS && bgRows === ROWS) return;
        bgW = W;
        bgH = H;
        bgCols = COLS;
        bgRows = ROWS;
        bgCanvas.width = W;
        bgCanvas.height = H;
        bgCtx.fillStyle = '#090a0f';
        bgCtx.fillRect(0, 0, W, H);
        bgCtx.fillStyle = '#0a0c0e';
        bgCtx.fillRect(ox, oy, COLS * CELL, ROWS * CELL);
        bgCtx.fillStyle = '#0f1215';
        for (let r = 0; r < ROWS; r += 1) {
          for (let c = (r & 1) ? 0 : 1; c < COLS; c += 2) {
            bgCtx.fillRect(ox + c * CELL, oy + r * CELL, CELL, CELL);
          }
        }
        bgCtx.strokeStyle = '#00e5ff';
        bgCtx.lineWidth = 2;
        bgCtx.strokeRect(ox + 1, oy + 1, COLS * CELL - 2, ROWS * CELL - 2);
      }

      function syncGrid() {
        const nextCols = Math.max(8, Math.floor(W / CELL));
        const nextRows = Math.max(8, Math.floor(H / CELL));
        if (nextCols !== COLS || nextRows !== ROWS) {
          COLS = nextCols;
          ROWS = nextRows;
          if (food.x >= COLS - 1 || food.y >= ROWS - 1 || food.x < 1 || food.y < 1) {
            placeFood();
          }
        }
        ox = Math.floor((W - COLS * CELL) / 2);
        oy = Math.floor((H - ROWS * CELL) / 2);
        rebuildBg();
      }

      function copySegs(src, dst) {
        dst.length = src.length;
        for (let i = 0; i < src.length; i += 1) {
          if (dst[i]) {
            dst[i].x = src[i].x;
            dst[i].y = src[i].y;
          } else {
            dst[i] = { x: src[i].x, y: src[i].y };
          }
        }
      }

      function placeFood() {
        for (let tries = 0; tries < 200; tries += 1) {
          const fx = Math.floor(Math.random() * Math.max(1, COLS - 2)) + 1;
          const fy = Math.floor(Math.random() * Math.max(1, ROWS - 2)) + 1;
          let occupied = false;
          for (let i = 0; i < snake.length; i += 1) {
            if (snake[i].x === fx && snake[i].y === fy) { occupied = true; break; }
          }
          if (!occupied) {
            food.x = fx;
            food.y = fy;
            return;
          }
        }
        food.x = Math.min(COLS - 1, 1);
        food.y = Math.min(ROWS - 1, 1);
      }

      function queueDirection(name) {
        if (!alive) return;
        let cand = null;
        if (name === 'up') cand = { x: 0, y: -1 };
        else if (name === 'down') cand = { x: 0, y: 1 };
        else if (name === 'left') cand = { x: -1, y: 0 };
        else if (name === 'right') cand = { x: 1, y: 0 };
        if (!cand) return;

        const ref = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : dir;
        if (cand.x === ref.x && cand.y === ref.y) return;
        if (cand.x === -ref.x && cand.y === -ref.y) return;
        if (dirQueue.length < 2) {
          dirQueue.push(cand);
        } else {
          dirQueue[1] = cand;
        }
      }

      onCanvasClick = () => { if (!alive) start(); };
      onDirInput = queueDirection;
      onKeyPress = (k) => {
        if (k === ' ' && !alive) { start(); return; }
        if (k === 'arrowup' || k === 'w') queueDirection('up');
        else if (k === 'arrowdown' || k === 's') queueDirection('down');
        else if (k === 'arrowleft' || k === 'a') queueDirection('left');
        else if (k === 'arrowright' || k === 'd') queueDirection('right');
      };

      function start() {
        COLS = Math.max(8, Math.floor(W / CELL));
        ROWS = Math.max(8, Math.floor(H / CELL));
        ox = Math.floor((W - COLS * CELL) / 2);
        oy = Math.floor((H - ROWS * CELL) / 2);
        bgW = 0; // force clean bg rebuild on start
        rebuildBg();
        const startX = Math.max(4, Math.min(COLS - 4, Math.floor(COLS / 2)));
        const startY = Math.max(2, Math.min(ROWS - 3, Math.floor(ROWS / 2)));
        snake = [
          { x: startX, y: startY },
          { x: startX - 1, y: startY },
          { x: startX - 2, y: startY },
          { x: startX - 3, y: startY }
        ];
        copySegs(snake, prevSnake);
        dir = { x: 1, y: 0 };
        dirQueue.length = 0;
        stepTimer = 0;
        alive = true;
        particles.length = 0;
        placeFood();
        setScore(0);
      }
      start();

      return {
        title: 'Apple and Snake',
        hint: 'Swipe, use D-pad, Arrow keys, or WASD · Eat apples to grow',
        restart: start,
        tick(dt) {
          syncGrid();

          // 1. Single GPU blit for checkerboard arena + border
          ctx.drawImage(bgCanvas, 0, 0);

          const interval = Math.max(0.055, 0.1 - Math.min(0.042, snake.length * 0.001));
          if (alive) {
            stepTimer += dt;
            if (stepTimer >= interval) {
              stepTimer -= interval;
              copySegs(snake, prevSnake);
              if (dirQueue.length > 0) {
                dir = dirQueue.shift();
              }
              const headX = snake[0].x + dir.x;
              const headY = snake[0].y + dir.y;
              let hit = headX < 0 || headX >= COLS || headY < 0 || headY >= ROWS;
              if (!hit) {
                for (let i = 0; i < snake.length; i += 1) {
                  if (snake[i].x === headX && snake[i].y === headY) { hit = true; break; }
                }
              }
              if (hit) {
                alive = false;
                beep(130.81, 0.25);
                spawnBurst(ox + snake[0].x * CELL + 10, oy + snake[0].y * CELL + 10, '#ff1744', 18, 190);
              } else {
                const ate = headX === food.x && headY === food.y;
                if (ate) {
                  snake.unshift({ x: headX, y: headY });
                  setScore(score + 10);
                  beep(587.33, 0.12);
                  spawnBurst(ox + food.x * CELL + 10, oy + food.y * CELL + 10, '#ff1744', 12, 140);
                  placeFood();
                  const tailPrev = prevSnake[prevSnake.length - 1];
                  prevSnake.push({ x: tailPrev.x, y: tailPrev.y });
                } else {
                  const tail = snake.pop();
                  tail.x = headX;
                  tail.y = headY;
                  snake.unshift(tail);
                }
              }
            }
          }

          // 2. Realistic Apple Food
          const ax = ox + food.x * CELL + CELL / 2;
          const ay = oy + food.y * CELL + CELL / 2 + 1;
          ctx.fillStyle = '#ff1744';
          ctx.beginPath();
          ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(ax - 2.3, ay - 2.3, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.ellipse(ax + 1.5, ay - 8, 4, 2.2, -0.55, 0, Math.PI * 2);
          ctx.fill();

          // 3. Zero-alloc 60fps Interpolated Rounded Snake Body + Expressive Eyes
          const t = alive ? Math.min(1, stepTimer / interval) : 1;
          const len = snake.length;
          pts.length = len;
          for (let i = 0; i < len; i += 1) {
            const seg = snake[i];
            const p = prevSnake[i] || seg;
            const px = ox + (p.x + (seg.x - p.x) * t) * CELL + CELL / 2;
            const py = oy + (p.y + (seg.y - p.y) * t) * CELL + CELL / 2;
            if (pts[i]) {
              pts[i].x = px;
              pts[i].y = py;
            } else {
              pts[i] = { x: px, y: py };
            }
          }

          if (len >= 2) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = CELL - 3;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < len; i += 1) {
              ctx.lineTo(pts[i].x, pts[i].y);
            }
            ctx.stroke();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 4;
            ctx.stroke();
          }

          // Eyes on snake head looking in movement direction
          const headPt = pts[0];
          if (headPt) {
            const perpX = -dir.y;
            const perpY = dir.x;
            const eyeFwd = 3.5;
            const eyeSpread = 4.2;
            const e1x = headPt.x + dir.x * eyeFwd + perpX * eyeSpread;
            const e1y = headPt.y + dir.y * eyeFwd + perpY * eyeSpread;
            const e2x = headPt.x + dir.x * eyeFwd - perpX * eyeSpread;
            const e2y = headPt.y + dir.y * eyeFwd - perpY * eyeSpread;

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(e1x, e1y, 2.7, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(e2x, e2y, 2.7, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#090a0f';
            ctx.beginPath(); ctx.arc(e1x + dir.x * 0.9, e1y + dir.y * 0.9, 1.35, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(e2x + dir.x * 0.9, e2y + dir.y * 0.9, 1.35, 0, Math.PI * 2); ctx.fill();
          }

          updateAndDrawParticles(dt);
          if (!alive) drawOverlayText(`Score: ${score}`, 'Tap canvas or press Space to play again');
        }
      };
    }

    // ================= GAME 4: FLAPPY BIRD =================
    function createFlappyBird() {
      const isPortrait = W < H;
      const GROUND_H = Math.max(40, Math.round(H * 0.11));
      const PLAY_H = H - GROUND_H;
      const BIRD_X = Math.max(84, Math.round(W * (isPortrait ? 0.25 : 0.2)));
      const physScale = Math.max(1, PLAY_H / 406);
      const FLAP_VEL = -325 * Math.sqrt(physScale);
      const GRAVITY = 940 * physScale;
      const PIPE_SPEED = isPortrait ? 168 : 185;
      const SPAWN_SEC = isPortrait ? 1.56 : 1.48;
      const PIPE_W = isPortrait ? 52 : 54;
      const GAP_H = Math.round(124 * Math.min(1.42, Math.sqrt(physScale)));

      let py = PLAY_H * 0.45;
      let pvy = 0;
      let pipes = [];
      let spawnT = 0;
      let scrollX = 0;
      let wingT = 0;
      let alive = true;
      let started = false;

      function flap() {
        if (!alive) { start(); return; }
        started = true;
        pvy = FLAP_VEL;
        beep(523.25, 0.08);
      }

      onCanvasClick = flap;
      onKeyPress = (k) => { if (k === ' ' || k === 'arrowup' || k === 'w') flap(); };

      function start() {
        py = PLAY_H * 0.45;
        pvy = 0;
        pipes = [];
        spawnT = 0.25;
        alive = true;
        started = false;
        particles.length = 0;
        setScore(0);
      }
      start();

      function drawPipe(x, y, w, h, capAtBottom) {
        // Main pipe shaft with highlight & shadow strips
        ctx.fillStyle = '#73bf2e';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#9ce659';
        ctx.fillRect(x + 5, y, 8, h);
        ctx.fillStyle = '#558022';
        ctx.fillRect(x + w - 10, y, 10, h);
        ctx.strokeStyle = '#2d2d2d';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        // Pipe cap lip
        const capH = 22;
        const capY = capAtBottom ? y + h - capH : y;
        const capX = x - 4;
        const capW = w + 8;
        ctx.fillStyle = '#73bf2e';
        ctx.fillRect(capX, capY, capW, capH);
        ctx.fillStyle = '#9ce659';
        ctx.fillRect(capX + 5, capY + 2, 8, capH - 4);
        ctx.fillStyle = '#558022';
        ctx.fillRect(capX + capW - 10, capY + 2, 8, capH - 4);
        ctx.strokeRect(capX, capY, capW, capH);
      }

      return {
        title: 'Flappy Bird',
        hint: 'Tap, click, or press Space to fly through the green pipes',
        restart: start,
        tick(dt) {
          wingT += dt * 14;
          if (alive) scrollX = (scrollX + PIPE_SPEED * dt) % 24;

          if (alive && started) {
            pvy += GRAVITY * dt;
            py += pvy * dt;

            spawnT -= dt;
            if (spawnT <= 0) {
              const margin = Math.max(54, Math.round(PLAY_H * 0.11));
              const range = Math.max(20, PLAY_H - margin * 2 - GAP_H);
              const gapY = margin + Math.random() * range;
              pipes.push({ x: W + 30, w: PIPE_W, gapY, gapH: GAP_H, passed: false });
              spawnT = SPAWN_SEC;
            }

            for (let i = pipes.length - 1; i >= 0; i -= 1) {
              const g = pipes[i];
              g.x -= PIPE_SPEED * dt;
              if (!g.passed && g.x + g.w < BIRD_X) {
                g.passed = true;
                setScore(score + 1);
                beep(783.99, 0.1);
              }
              if (g.x + g.w < -20) {
                pipes.splice(i, 1);
                continue;
              }
              if (BIRD_X + 13 > g.x && BIRD_X - 13 < g.x + g.w) {
                if (py - 11 < g.gapY || py + 11 > g.gapY + g.gapH) {
                  alive = false;
                  beep(146.83, 0.26);
                  spawnBurst(BIRD_X, py, '#f7d02c', 18, 200);
                }
              }
            }

            if (py < 12 || py > PLAY_H - 12) {
              alive = false;
              py = Math.min(PLAY_H - 12, Math.max(12, py));
              beep(146.83, 0.26);
              spawnBurst(BIRD_X, py, '#f7d02c', 18, 200);
            }
          }

          // 1. Classic Flappy Bird sky
          ctx.fillStyle = '#70c5ce';
          ctx.fillRect(0, 0, W, PLAY_H);

          // 2. Soft clouds
          ctx.fillStyle = '#eff9f0';
          for (let cx = 0; cx < W + 120; cx += 120) {
            ctx.beginPath();
            ctx.arc(cx + 30, PLAY_H - 54, 34, 0, Math.PI * 2);
            ctx.arc(cx + 72, PLAY_H - 48, 28, 0, Math.PI * 2);
            ctx.arc(cx + 106, PLAY_H - 52, 32, 0, Math.PI * 2);
            ctx.fill();
          }

          // 3. Mint city skyline silhouettes
          ctx.fillStyle = '#b4e7df';
          for (let bx = 10; bx < W; bx += 68) {
            const bh = 36 + ((bx * 19) % 34);
            ctx.fillRect(bx, PLAY_H - 22 - bh, 26, bh);
            ctx.fillRect(bx + 30, PLAY_H - 22 - (bh * 0.7), 22, bh * 0.7);
          }

          // 4. Lush green bushes along horizon
          ctx.fillStyle = '#6ec95b';
          for (let gx = 0; gx < W + 80; gx += 72) {
            ctx.beginPath();
            ctx.arc(gx + 20, PLAY_H - 6, 26, 0, Math.PI * 2);
            ctx.arc(gx + 52, PLAY_H - 8, 22, 0, Math.PI * 2);
            ctx.fill();
          }

          // 5. Green Mario-style Pipes
          pipes.forEach((g) => {
            drawPipe(g.x, 0, g.w, g.gapY, true);
            drawPipe(g.x, g.gapY + g.gapH, g.w, PLAY_H - (g.gapY + g.gapH), false);
          });

          // 6. Scrolling grass & sand ground
          ctx.fillStyle = '#ded895';
          ctx.fillRect(0, PLAY_H, W, GROUND_H);
          ctx.fillStyle = '#73bf2e';
          ctx.fillRect(0, PLAY_H, W, 11);
          ctx.fillStyle = '#9ce659';
          for (let sx = -24; sx < W + 24; sx += 24) {
            const px = sx - scrollX;
            ctx.beginPath();
            ctx.moveTo(px, PLAY_H);
            ctx.lineTo(px + 12, PLAY_H);
            ctx.lineTo(px + 6, PLAY_H + 11);
            ctx.lineTo(px - 6, PLAY_H + 11);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = '#2d2d2d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, PLAY_H);
          ctx.lineTo(W, PLAY_H);
          ctx.stroke();

          // 7. Classic Flappy Bird sprite with tilt & flapping wing
          ctx.save();
          ctx.translate(BIRD_X, py);
          const tilt = started ? Math.max(-0.45, Math.min(1.05, pvy / (460 * Math.sqrt(physScale)))) : Math.sin(wingT * 0.25) * 0.08;
          ctx.rotate(tilt);

          // Body
          ctx.fillStyle = '#f7d02c';
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 12.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#2d2d2d';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Wing (flaps smoothly)
          const wingY = 2 + Math.sin(wingT) * 2.5;
          ctx.fillStyle = '#fff8dc';
          ctx.beginPath();
          ctx.ellipse(-4, wingY, 7.5, 4.8, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Eye
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(7, -3.5, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#18181b';
          ctx.beginPath();
          ctx.arc(9, -3.5, 2, 0, Math.PI * 2);
          ctx.fill();

          // Beak
          ctx.fillStyle = '#f4511e';
          ctx.beginPath();
          ctx.ellipse(14, 2, 6.5, 3.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          updateAndDrawParticles(dt);
          if (!started && alive) drawOverlayText('Flappy Bird', 'Tap, click, or press Space to fly');
          if (!alive) drawOverlayText(`Score: ${score}`, 'Tap, click, or press Space to fly again');
        }
      };
    }

    // ================= GAME 5: TARGET BLITZ =================
    function createTargetBlitz() {
      let targets = [];
      let timeLeft = 30;
      let streak = 0;
      let active = true;

      function spawnTarget() {
        const r = Math.max(18, 34 - Math.min(12, streak));
        targets.push({
          x: 50 + Math.random() * (W - 100),
          y: 50 + Math.random() * (H - 100),
          r,
          age: 0
        });
      }

      onCanvasClick = (cx, cy) => {
        if (!active) { start(); return; }
        let hit = false;
        for (let i = targets.length - 1; i >= 0; i -= 1) {
          const t = targets[i];
          const dist = Math.hypot(cx - t.x, cy - t.y);
          if (dist <= t.r + 4) {
            hit = true;
            streak += 1;
            const bullseye = dist < t.r * 0.42;
            const pts = (bullseye ? 20 : 10) + Math.min(15, streak * 2);
            setScore(score + pts);
            beep(bullseye ? 783.99 : 587.33, 0.12);
            spawnBurst(t.x, t.y, bullseye ? '#c8f04d' : '#a855f7', 14, 175);
            targets.splice(i, 1);
            spawnTarget();
            break;
          }
        }
        if (!hit) {
          streak = 0;
          beep(196, 0.08);
        }
      };

      onKeyPress = (k) => { if (k === ' ' && !active) start(); };

      function start() {
        targets = []; particles.length = 0;
        timeLeft = 30; streak = 0; active = true;
        setScore(0);
        spawnTarget();
        spawnTarget();
      }
      start();

      return {
        title: 'Target Blitz',
        hint: 'Click targets fast before 30s runs out · Center bullseyes score double',
        restart: start,
        tick(dt) {
          ctx.fillStyle = '#0c0914';
          ctx.fillRect(0, 0, W, H);

          if (active) {
            timeLeft -= dt;
            if (timeLeft <= 0) {
              timeLeft = 0;
              active = false;
              beep(261.63, 0.35);
            }
          }

          targets.forEach((t) => {
            t.age += dt;
            const scale = Math.min(1, t.age * 7);
            const r = t.r * scale;
            const size = r * 2.15;
            if (spriteShield.complete && spriteShield.naturalWidth > 0) {
              ctx.drawImage(spriteShield, t.x - size / 2, t.y - size / 2, size, size);
            } else {
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ededed';
              ctx.beginPath(); ctx.arc(t.x, t.y, r * 0.62, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#1d4ed8';
              ctx.beginPath(); ctx.arc(t.x, t.y, r * 0.28, 0, Math.PI * 2); ctx.fill();
            }
          });

          // Timer bar
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(0, 0, W, 4);
          ctx.fillStyle = timeLeft < 6 ? '#ef4444' : '#c8f04d';
          ctx.fillRect(0, 0, W * (timeLeft / 30), 4);

          // Crosshair
          if (active) {
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(mouseX, mouseY, 12, 0, Math.PI * 2);
            ctx.moveTo(mouseX - 18, mouseY); ctx.lineTo(mouseX + 18, mouseY);
            ctx.moveTo(mouseX, mouseY - 18); ctx.lineTo(mouseX, mouseY + 18);
            ctx.stroke();
          }

          updateAndDrawParticles(dt);
          if (!active) drawOverlayText(`Time Up · Score: ${score}`, 'Click or press Space to play again');
        }
      };
    }

    const GAMES = {
      orbit: createOrbitDodge,
      snake: createNeonSnake,
      flappy: createFlappyBird,
      blitz: createTargetBlitz
    };

    let currentEngine = null;

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      currentEngine = null;
      onCanvasClick = null;
      onKeyPress = null;
      onDirInput = null;
      swipeOrigin = null;
      if (snakeControls) snakeControls.hidden = true;
      keys.clear();
    }

    function loop(now) {
      if (!currentEngine) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      fpsFrames += 1;
      fpsAccum += dt;
      if (fpsAccum >= 0.4) {
        if (fpsEl) fpsEl.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
        fpsFrames = 0;
        fpsAccum = 0;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      currentEngine.tick(dt);
      rafId = requestAnimationFrame(loop);
    }

    function launchGame(id) {
      stopLoop();
      activeId = id;
      lobby.hidden = true;
      stage.hidden = false;

      if (id === 'echo') {
        if (gamesWindow) gamesWindow.classList.remove('is-playing-game');
        if (gamesBackdrop) gamesBackdrop.classList.remove('is-game-fullscreen');
        if (canvasWrap) canvasWrap.hidden = true;
        if (echoPanel) echoPanel.hidden = false;
        if (titleEl) titleEl.textContent = 'Echo Sequence';
        if (scoreEl) scoreEl.textContent = '—';
        if (bestEl) bestEl.textContent = document.getElementById('gameBest')?.textContent || '0';
        if (fpsEl) fpsEl.textContent = '60 FPS';
        if (restartBtn) restartBtn.hidden = true;
        if (hintEl) hintEl.textContent = 'Listen to the piano notes and repeat the sequence';
        return;
      }

      const factory = GAMES[id];
      if (!factory) return;

      if (canvasWrap) canvasWrap.hidden = false;
      if (echoPanel) echoPanel.hidden = true;
      if (restartBtn) restartBtn.hidden = false;
      if (snakeControls) snakeControls.hidden = id !== 'snake';
      if (gamesWindow) gamesWindow.classList.add('is-playing-game');
      if (gamesBackdrop) gamesBackdrop.classList.add('is-game-fullscreen');

      best = loadBest(id);
      if (bestEl) bestEl.textContent = String(best);

      syncCanvasSize();
      currentEngine = factory();
      if (titleEl) titleEl.textContent = currentEngine.title;
      if (hintEl) hintEl.textContent = currentEngine.hint;
      requestAnimationFrame(() => {
        if (!stage.hidden && activeId && activeId !== 'echo') syncCanvasSize();
      });

      lastTime = performance.now();
      fpsFrames = 0;
      fpsAccum = 0;
      rafId = requestAnimationFrame(loop);
    }

    function showLobby() {
      stopLoop();
      activeId = null;
      if (gamesWindow) gamesWindow.classList.remove('is-playing-game');
      if (gamesBackdrop) gamesBackdrop.classList.remove('is-game-fullscreen');
      stage.hidden = true;
      lobby.hidden = false;
    }

    cardBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-launch-game');
        if (id) launchGame(id);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const id = btn.getAttribute('data-launch-game');
          if (id) launchGame(id);
        }
      });
    });

    if (backBtn) backBtn.addEventListener('click', showLobby);
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        if (currentEngine && typeof currentEngine.restart === 'function') {
          currentEngine.restart();
        }
      });
    }

    // Canvas pointer, swipe & keyboard listeners
    canvas.addEventListener('pointermove', (e) => {
      const rect = cachedRect || updateCachedRect();
      if (rect) {
        mouseX = ((e.clientX - rect.left) / rect.width) * W;
        mouseY = ((e.clientY - rect.top) / rect.height) * H;
      }
      if (pointerDown && swipeOrigin && typeof onDirInput === 'function') {
        const dx = e.clientX - swipeOrigin.x;
        const dy = e.clientY - swipeOrigin.y;
        if (Math.abs(dx) >= 12 || Math.abs(dy) >= 12) {
          swipeOrigin.x = e.clientX;
          swipeOrigin.y = e.clientY;
          if (Math.abs(dx) > Math.abs(dy)) onDirInput(dx > 0 ? 'right' : 'left');
          else onDirInput(dy > 0 ? 'down' : 'up');
        }
      }
    }, { passive: true });

    canvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      swipeOrigin = { x: e.clientX, y: e.clientY };
      const rect = updateCachedRect();
      if (rect) {
        mouseX = ((e.clientX - rect.left) / rect.width) * W;
        mouseY = ((e.clientY - rect.top) / rect.height) * H;
      }
      if (typeof onCanvasClick === 'function') onCanvasClick(mouseX, mouseY);
    });

    snakePadBtns.forEach((btn) => {
      const dirName = btn.getAttribute('data-snake-dir');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (typeof onDirInput === 'function' && dirName) onDirInput(dirName);
        btn.classList.add('is-active');
      });
      const clearBtn = () => btn.classList.remove('is-active');
      btn.addEventListener('pointerup', clearBtn);
      btn.addEventListener('pointercancel', clearBtn);
      btn.addEventListener('pointerleave', clearBtn);
    });

    window.addEventListener('pointerup', () => {
      pointerDown = false;
      swipeOrigin = null;
    });
    window.addEventListener('pointercancel', () => {
      pointerDown = false;
      swipeOrigin = null;
    });
    window.addEventListener('resize', () => {
      if (!stage.hidden && activeId && activeId !== 'echo') {
        syncCanvasSize();
        updateCachedRect();
      }
    });

    if (typeof ResizeObserver === 'function' && canvasWrap) {
      const canvasRo = new ResizeObserver(() => {
        if (!stage.hidden && activeId && activeId !== 'echo') {
          syncCanvasSize();
          updateCachedRect();
        }
      });
      canvasRo.observe(canvasWrap);
    }

    document.addEventListener('keydown', (e) => {
      if (!document.body.classList.contains('is-modal-open') || stage.hidden || activeId === 'echo') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      keys.add(k);
      if (!e.repeat && typeof onKeyPress === 'function') onKeyPress(k);
    });

    document.addEventListener('keyup', (e) => {
      keys.delete(e.key.toLowerCase());
    });

    return {
      stop: showLobby
    };
  };
})();
