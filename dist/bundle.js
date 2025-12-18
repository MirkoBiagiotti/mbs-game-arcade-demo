(function () {
  'use strict';

  // Bundled (non-module) build of mbs-game-arcade
  // Files concatenated in dependency order.

  /* ----- core/engine.js ----- */
  class Engine {
    constructor({ screen, baseW = 480, baseH = 270 }) {
      this.screen = screen;
      this.sctx = screen.getContext("2d");

      this.baseW = baseW;
      this.baseH = baseH;

      this.gameCanvas = document.createElement("canvas");
      this.gameCanvas.width = baseW;
      this.gameCanvas.height = baseH;
      this.gctx = this.gameCanvas.getContext("2d");

      this.pointer = { x: 0, y: 0, down: false, pressed: false };

      this.keys = { up: false, down: false, left: false, right: false };
      window.addEventListener("keydown", (e) => this._onKey(e, true));
      window.addEventListener("keyup", (e) => this._onKey(e, false));

      this._tPrev = 0;
      this._scale = 1;
      this._offsetX = 0;
      this._offsetY = 0;

      this._bindInput();
      this._resize();
      window.addEventListener("resize", () => this._resize());
    }

    _onKey(e, down) {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") this.keys.up = down;
      if (k === "s" || k === "arrowdown") this.keys.down = down;
      if (k === "a" || k === "arrowleft") this.keys.left = down;
      if (k === "d" || k === "arrowright") this.keys.right = down;
    }


    _bindInput() {
      const onDown = (e) => {
        this.pointer.down = true;
        this.pointer.pressed = true;
        this._updatePointer(e);
      };
      const onMove = (e) => this._updatePointer(e);
      const onUp = () => (this.pointer.down = false);

      this.screen.addEventListener("pointerdown", onDown);
      this.screen.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }

    _updatePointer(e) {
      const rect = this.screen.getBoundingClientRect();
      const dpr = this._dpr || (window.devicePixelRatio || 1);
      const sx = (e.clientX - rect.left) * dpr;
      const sy = (e.clientY - rect.top) * dpr;
      const x = (sx - this._offsetX) / this._scale;
      const y = (sy - this._offsetY) / this._scale;

      this.pointer.x = x;
      this.pointer.y = y;
    }

    _resize() {
      const dpr = window.devicePixelRatio || 1;
      this._dpr = dpr;
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      this.screen.width = w;
      this.screen.height = h;

      const scale = Math.floor(Math.min(w / this.baseW, h / this.baseH));
      this._scale = Math.max(1, scale);

      const drawW = this.baseW * this._scale;
      const drawH = this.baseH * this._scale;
      this._offsetX = Math.floor((w - drawW) / 2);
      this._offsetY = Math.floor((h - drawH) / 2);

      this.sctx.imageSmoothingEnabled = false;
      this.gctx.imageSmoothingEnabled = false;
    }

    start(stepFn) {
      const tick = (t) => {
        const now = t / 1000;
        const dt = Math.min(0.033, now - (this._tPrev || now)); // clamp ~30ms
        this._tPrev = now;

        stepFn(dt);

        // reset “pressed” each frame
        this.pointer.pressed = false;

        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    clear(color = "#000") {
      this.gctx.fillStyle = color;
      this.gctx.fillRect(0, 0, this.baseW, this.baseH);
    }

    blit() {
      const { sctx, gameCanvas } = this;
      sctx.clearRect(0, 0, this.screen.width, this.screen.height);

      sctx.imageSmoothingEnabled = false;
      sctx.drawImage(
        gameCanvas,
        this._offsetX,
        this._offsetY,
        this.baseW * this._scale,
        this.baseH * this._scale
      );
    }
  }

  /* ----- core/state.js ----- */
  const STATES = {
    MENU: "MENU",
    CHOOSE: "CHOOSE",
    RUN: "RUN",
    PAUSED: "PAUSED",
    GAMEOVER: "GAMEOVER",
  };

  function setState(ctx, next) {
    ctx.state = next;
  }

  /* ----- core/storage.js ----- */
  const KEY_BEST = "bestTime";
  const KEY_BEST_KILL = "bestKill";

  function loadBestTime() {
    return Number(localStorage.getItem(KEY_BEST) || 0);
  }

  function saveBestTime(v) {
    localStorage.setItem(KEY_BEST, String(v));
  }

  function loadBestKills() {
    return Number(localStorage.getItem(KEY_BEST_KILL) || 0);
  }

  function saveBestKills(v) {
    localStorage.setItem(KEY_BEST_KILL, String(v));
  }

  /* ----- game/config.js ----- */
  const CONFIG = {
    game: {
      colors: {
        bg: "#000",
        deathBorder: "#ff0000"
      }
    },

    player: {
      minSize: 9,
      moveSpeed: 140,
      colors: {
        fill: "#fff",
        stroke: null,
      }
    },

    spawn: {
      baseInterval: 1,
      intervalMin: 0.10,
      intervalDecreasePerDifficulty: 0.08,
    },

    shot: {
      colors: {
        strokeStyle: "#ff0"
      }
    },

    enemies: {
      sizeMin: 9,
      sizeMax: 18,
      sizeStep: 0.25,
      speedMin: 9.81,
      speedMax: 98.1,
      speedPerDifficulty: 0.981,
      colors: {
        fill: "#000000",
        stroke: "#fff",
      }
    },

    difficulty: {
      k: 0.981,
      max: 10,
    },

    action: {
      cooldownBase: 0.25,
      cooldownMin: 0.08,
      cooldownDecreasePerDifficulty: 0.02,
      duration: 0.06,
      thicknessBase: 1,
      thicknessPerDifficulty: 1,
      sizeRefundPerKill: 0.0,
    },

    shapes: {
      player: "circle",
      enemyPool: ["rect"],
    },

    ui: {
      textColor: "#ff0000",
      font: "12px monospace",
    },
  };

  /* ----- game/entities.js ----- */
  function createPlayer(w, h) {
    return {
      x: w / 2,
      y: h / 2,
      size: CONFIG.player.minSize,
      minSize: CONFIG.player.minSize,
      speed: CONFIG.player.moveSpeed,
      shape: CONFIG.shapes.player,
      fill: CONFIG.player.colors.fill,
      stroke: CONFIG.player.colors.stroke,
    };
  }

  function createRunState() {
    return {
      time: 0,
      mode: null,
      enemies: [],
      spawnT: 0,
      kills: 0,
      shot: { active: false, t: 0, cd: 0, x2: 0, y2: 0, },
    };
  }

  function createEnemy({ x, y, size, speed, shape, fill, stroke }) {
    return { x, y, size, speed, shape, fill, stroke };
  }

  /* ----- game/systems/movement.js ----- */
  function updatePlayerMove(player, input, dt, speed) {
    let ax = 0, ay = 0;

    if (input.keys.left) ax -= 1;
    if (input.keys.right) ax += 1;
    if (input.keys.up) ay -= 1;
    if (input.keys.down) ay += 1;

    if (input.pointer.down) {
      const dx = input.pointer.x - player.x;
      const dy = input.pointer.y - player.y;
      const len = Math.hypot(dx, dy) || 1;
      if (len > 4) {
        ax += dx / len;
        ay += dy / len;
      }
    }

    const len = Math.hypot(ax, ay) || 1;
    ax /= len; ay /= len;

    player.x += ax * speed * dt;
    player.y += ay * speed * dt;
  }

  function clampPlayer(player, w, h) {
    player.x = Math.max(0, Math.min(w, player.x));
    player.y = Math.max(0, Math.min(h, player.y));
  }

  function updateEnemies(enemies, player, dt) {
    for (const en of enemies) {
      const dx = player.x - en.x;
      const dy = player.y - en.y;
      const len = Math.hypot(dx, dy) || 1;
      en.x += (dx / len) * en.speed * dt;
      en.y += (dy / len) * en.speed * dt;
    }
  }

  /* ----- game/systems/collision.js ----- */
  function aabbHit(x1, y1, w1, h1, x2, y2, w2, h2) {
    const aL = x1 - w1 / 2, aR = x1 + w1 / 2;
    const aT = y1 - h1 / 2, aB = y1 + h1 / 2;
    const bL = x2 - w2 / 2, bR = x2 + w2 / 2;
    const bT = y2 - h2 / 2, bB = y2 + h2 / 2;
    return aL <= bR && aR >= bL && aT <= bB && aB >= bT;
  }

  function pointSegmentDistance(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const wx = px - x1, wy = py - y1;

    const c1 = wx * vx + wy * vy;
    if (c1 <= 0) return Math.hypot(px - x1, py - y1);

    const c2 = vx * vx + vy * vy; // |v|^2
    if (c2 <= c1) return Math.hypot(px - x2, py - y2);

    const t = c1 / c2; // 0..1
    const bx = x1 + t * vx;
    const by = y1 + t * vy;
    return Math.hypot(px - bx, py - by);
  }

  function touchingBorder(player, w, h) {
    const half = player.size / 2;
    return (
      (player.x - half) <= 0 ||
      (player.y - half) <= 0 ||
      (player.x + half) >= w ||
      (player.y + half) >= h
    );
  }

  function hitEntity(a, b) {
    const sa = a.shape, sb = b.shape;

    if (sa === "circle" && sb === "circle") {
      return hitCircleCircle(a, b);
    }
    if (sa === "rect" && sb === "rect") {
      return hitRectRect(a, b);
    }
    if (sa === "circle" && sb === "rect") {
      return hitCircleRect(a, b);
    }
    if (sa === "rect" && sb === "circle") {
      return hitCircleRect(b, a);
    }

    return aabbHit(a.x, a.y, a.size, a.size, b.x, b.y, b.size, b.size);
  }

  function hitRectRect(a, b) {
    return aabbHit(a.x, a.y, a.size, a.size, b.x, b.y, b.size, b.size);
  }

  function hitCircleCircle(a, b) {
    const ra = a.size / 2;
    const rb = b.size / 2;
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const r = ra + rb;
    return (dx * dx + dy * dy) <= (r * r);
  }

  function hitCircleRect(circle, rect) {
    const r = circle.size / 2;
    const half = rect.size / 2;

    const closestX = clamp(circle.x, rect.x - half, rect.x + half);
    const closestY = clamp(circle.y, rect.y - half, rect.y + half);

    const dx = circle.x - closestX;
    const dy = circle.y - closestY;

    return (dx * dx + dy * dy) <= (r * r);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /* ----- game/systems/combat.js ----- */
  function updateShot(run, player, input, dt, d) {
    const shot = run.shot;

    shot.cd = Math.max(0, shot.cd - dt);

    if (input.pointer.pressed && shot.cd === 0) {
      const cd = Math.max(
        CONFIG.action.cooldownMin,
        CONFIG.action.cooldownBase - d * CONFIG.action.cooldownDecreasePerDifficulty
      );

      shot.cd = cd;
      shot.active = true;
      shot.t = CONFIG.action.duration;
      shot.x2 = input.pointer.x;
      shot.y2 = input.pointer.y;

      const thickness = CONFIG.action.thicknessBase + d * CONFIG.action.thicknessPerDifficulty;
      const killed = killEnemiesAlongLine(run, player.x, player.y, shot.x2, shot.y2, thickness);
      run.kills += killed;

      if (CONFIG.action.sizeRefundPerKill > 0 && killed > 0) {
        player.size = Math.max(player.minSize, player.size - killed * CONFIG.action.sizeRefundPerKill);
      }
    }

    if (shot.active) {
      shot.t -= dt;
      if (shot.t <= 0) shot.active = false;
    }
  }

  function killEnemiesAlongLine(run, x1, y1, x2, y2, thickness = 0) {
    let killed = 0;
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const en = run.enemies[i];
      const dist = pointSegmentDistance(en.x, en.y, x1, y1, x2, y2);
      if (dist <= en.size + thickness) {
        run.enemies.splice(i, 1);
        killed++;
      }
    }
    return killed;
  }

  /* ----- game/systems/growth.js ----- */
  function handlePlayerHits(player, run) {
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const en = run.enemies[i];

      const hit = hitEntity(player, en);
      if (hit) {
        player.size += (en.size * CONFIG.enemies.sizeStep);
        run.enemies.splice(i, 1);
      }

    }
  }

  /* ----- game/systems/spawner.js ----- */
  function difficulty(time) {
    return Math.min(CONFIG.difficulty.max, time * CONFIG.difficulty.k);
  }

  function updateSpawn(run, dt, d, w, h) {
    run.spawnT += dt;

    const interval = Math.max(
      CONFIG.spawn.intervalMin,
      CONFIG.spawn.baseInterval - d * CONFIG.spawn.intervalDecreasePerDifficulty
    );

    while (run.spawnT >= interval) {
      run.spawnT -= interval;
      run.enemies.push(spawnOne(d, w, h));
    }
  }

  function spawnOne(d, w, h) {
    const size = CONFIG.enemies.sizeMin + Math.random() * (CONFIG.enemies.sizeMax - CONFIG.enemies.sizeMin);
    const speed = (CONFIG.enemies.speedMin + Math.random() * (CONFIG.enemies.speedMax - CONFIG.enemies.speedMin))
      + d * CONFIG.enemies.speedPerDifficulty;

    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = -20; y = Math.random() * h; }
    if (side === 1) { x = w + 20; y = Math.random() * h; }
    if (side === 2) { x = Math.random() * w; y = -20; }
    if (side === 3) { x = Math.random() * w; y = h + 20; }

    const pool = CONFIG.shapes.enemyPool;
    const shape = pool[Math.floor(Math.random() * pool.length)];

    const fill = CONFIG.enemies.colors.fill;
    const stroke = CONFIG.enemies.colors.stroke;

    return createEnemy({ x, y, size, speed, shape, fill, stroke });
  }

  /* ----- game/systems/upgrades.js (placeholder) ----- */
  function applyUpgrade(state, opts) {
    return state;
  }

  /* ----- render/renderer.js ----- */
  function renderAll(engine, ctx) {
    const g = engine.gctx;
    engine.clear(CONFIG.game.colors.bg);
    drawDeathBorder(g, engine.baseW, engine.baseH);

    drawEntity(g, ctx.player);
    for (const en of ctx.run.enemies) {
      drawEntity(g, en);
    }

    if (ctx.run.shot.active) {
      g.save();
      g.globalAlpha = 0.9;
      g.strokeStyle = CONFIG.shot.colors.strokeStyle;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(Math.round(ctx.player.x), Math.round(ctx.player.y));
      g.lineTo(Math.round(ctx.run.shot.x2), Math.round(ctx.run.shot.y2));
      g.stroke();
      g.restore();
    }

    g.fillStyle = CONFIG.ui.textColor;
    g.font = CONFIG.ui.font;

    g.textAlign = "left";
    g.fillText(`MODE: ${ctx.run.mode ?? "-"}`, 20, 30);

    if (ctx.state === STATES.RUN || ctx.state === STATES.PAUSED) {
      drawPauseButton(g, engine.baseW);
    }

    g.textAlign = "center";
    if (ctx.state === STATES.MENU) {
      g.fillText("TOUCH THE PLAYER", engine.baseW / 2, 30);
    } else if (ctx.state === STATES.CHOOSE) {
      g.fillText("TOUCH SX: MOVE GAME  |  TOUCH DX: ACTION GAME", engine.baseW / 2, 30);
      g.fillText(`BEST TIME: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 65);
      g.fillText(`BEST KILLS: ${ctx.bestKills}`, engine.baseW / 2, 85);
    } else if (ctx.state === STATES.RUN) {
      g.fillText(`TIME: ${ctx.run.time.toFixed(1)}s   BEST: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 30);
      if (ctx.run.mode === "ACTION") {
        g.fillText(`KILLS: ${ctx.run.kills}`, engine.baseW / 2, 50);
      }
    } else if (ctx.state === STATES.GAMEOVER) {
      g.fillText(`GAME OVER  -  TIME: ${ctx.run.time.toFixed(1)}s`, engine.baseW / 2, (engine.baseH / 2));
      g.fillText(`BEST TIME: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, (engine.baseH / 2) + 15);
      g.fillText(`BEST KILLS: ${ctx.bestKills}`, engine.baseW / 2, (engine.baseH / 2) + 30);
    }

    if (ctx.state === STATES.PAUSED) {
      drawPauseOverlay(g, engine, ctx);
    }

    engine.blit();
  }

  function drawSquare(g, x, y, size, fill, stroke = null) {
    const s = Math.round(size);
    const rx = Math.round(x - s / 2);
    const ry = Math.round(y - s / 2);

    g.fillStyle = fill;
    g.fillRect(rx, ry, s, s);

    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = 2;
      g.strokeRect(rx, ry, s, s);
    }
  }

  function drawCircle(g, x, y, diameter, fill, stroke = null) {
    const r = Math.max(1, Math.round(diameter / 2));
    const cx = Math.round(x);
    const cy = Math.round(y);

    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.closePath();

    g.fillStyle = fill;
    g.fill();

    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = 2;
      g.stroke();
    }
  }

  function drawEntity(g, e) {
    if (e.shape === "circle") {
      drawCircle(g, e.x, e.y, e.size, e.fill, e.stroke);
    } else if (e.shape === "rect") {
      drawSquare(g, e.x, e.y, e.size, e.fill, e.stroke);
    } else {
      drawSquare(g, e.x, e.y, e.size, e.fill, e.stroke);
    }
  }

  function drawDeathBorder(g, w, h) {
    const x = 0;
    const y = 0;
    const ww = Math.max(0, w);
    const hh = Math.max(0, h);

    g.save();
    g.strokeStyle = CONFIG.game.colors.deathBorder;
    g.globalAlpha = 0.35;
    g.lineWidth = 2;
    g.strokeRect(x, y, ww, hh);
    g.restore();
  }

  function drawPauseButton(g, w) {
    g.save();
    g.fillStyle = CONFIG.ui.textColor;
    g.textAlign = "right";
    g.fillText("PAUSE", w - 20, 30);
    g.restore();
  }

  function drawPauseOverlay(g, engine, ctx) {
    g.save();

    g.globalAlpha = 0.85;
    g.fillStyle = CONFIG.game.colors.bg;
    g.fillRect(0, 0, engine.baseW, engine.baseH);

    g.globalAlpha = 1;
    g.fillStyle = CONFIG.ui.textColor;
    g.textAlign = "center";

    g.fillText("PAUSE", engine.baseW / 2, 70);

    const mode = ctx.run.mode ?? "-";
    const time = ctx.run.time.toFixed(1);
    const best = ctx.bestTime.toFixed(1);
    const kills = ctx.run.kills ?? 0;
    const bestKills = ctx.bestKills ?? 0;

    g.fillText(`MODE: ${mode}`, engine.baseW / 2, 110);
    g.fillText(`TIME: ${time}s`, engine.baseW / 2, 130);
    g.fillText(`BEST TIME: ${best}s`, engine.baseW / 2, 150);

    if (mode === "ACTION") {
      g.fillText(`KILLS: ${kills}   BEST KILLS: ${bestKills}`, engine.baseW / 2, 170);
    }

    g.fillText("Click PAUSE to resume", engine.baseW / 2, 210);

    g.restore();
  }

  /* ----- game/game.js ----- */
  class Game {
    constructor(engine) {
      this.e = engine;

      this.state = STATES.MENU;
      this.bestTime = loadBestTime();
      this.bestKills = loadBestKills();

      this.player = createPlayer(engine.baseW, engine.baseH);
      this.run = createRunState();
    }

    update(dt) {
      const input = { pointer: this.e.pointer, keys: this.e.keys };
      if ((this.state === STATES.RUN || this.state === STATES.PAUSED) && input.pointer.pressed) {
        if (hitPauseButton(input.pointer.x, input.pointer.y, this.e.baseW)) {
          this.state = (this.state === STATES.RUN) ? STATES.PAUSED : STATES.RUN;
          return;
        }
      }

      if (this.state === STATES.MENU) {
        if (input.pointer.pressed && hitPlayer(this.player, input.pointer.x, input.pointer.y)) {
          setState(this, STATES.CHOOSE);
        }
        return;
      }

      if (this.state === STATES.CHOOSE) {
        if (input.pointer.pressed) {
          this.run.mode = input.pointer.x < this.e.baseW / 2 ? "MOVE" : "ACTION";
          this._startRun();
          setState(this, STATES.RUN);
        }
        return;
      }

      if (this.state === STATES.GAMEOVER) {
        if (input.pointer.pressed) setState(this, STATES.CHOOSE);
        return;
      }

      if (this.state === STATES.PAUSED) {
        return;
      }

      this.run.time += dt;
      const d = difficulty(this.run.time);

      updateSpawn(this.run, dt, d, this.e.baseW, this.e.baseH);

      if (this.run.mode === "MOVE") {
        const speed = CONFIG.player.moveSpeed * (1 + d * 0.18);
        updatePlayerMove(this.player, input, dt, speed);
        clampPlayer(this.player, this.e.baseW, this.e.baseH);
      }

      if (this.run.mode === "ACTION") {
        updateShot(this.run, this.player, input, dt, d);
      }

      updateEnemies(this.run.enemies, this.player, dt);

      handlePlayerHits(this.player, this.run);
      if (touchingBorder(this.player, this.e.baseW, this.e.baseH)) {
        this._gameOver();
        setState(this, STATES.GAMEOVER);
      }
    }

    render() {
      renderAll(this.e, this);
    }

    _startRun() {
      this.run.time = 0;
      this.run.enemies.length = 0;
      this.run.spawnT = 0;
      this.run.shot.active = false;
      this.run.shot.t = 0;
      this.run.shot.cd = 0;
      this.run.kills = 0;

      this.player.x = this.e.baseW / 2;
      this.player.y = this.e.baseH / 2;
      this.player.size = CONFIG.player.minSize;
    }

    _gameOver() {
      if (this.run.time > this.bestTime) {
        this.bestTime = this.run.time;
        saveBestTime(this.bestTime);
      }
      if (this.run.kills > this.bestKills) {
        this.bestKills = this.run.kills;
        saveBestKills(this.bestKills);
      }
    }
  }

  function hitPlayer(p, x, y) {
    const half = p.size / 2;
    return x >= p.x - half && x <= p.x + half && y >= p.y - half && y <= p.y + half;
  }

  function hitPauseButton(px, py, w) {
    const pad = 20;
    const bw = 90;
    const bh = 20;
    const x = w - bw - pad;
    const y = pad;

    return px >= x && px <= x + bw && py >= y && py <= y + bh;
  }

  /* ----- entry (main.js) ----- */
  (function main() {
    const screen = document.getElementById("screen");
    const engine = new Engine({ screen, baseW: 480, baseH: 270 });
    const game = new Game(engine);

    engine.start((dt) => {
      game.update(dt);
      game.render();
    });
  })();

})();