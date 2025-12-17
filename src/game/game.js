import { CONFIG } from "./config.js";

export class Game {
  constructor(engine) {
    this.e = engine;

    this.state = "MENU";  // MENU -> CHOOSE -> RUN -> GAMEOVER
    this.mode = null;

    this.bestTime = Number(localStorage.getItem("bestTime") || 0);

    this.player = {
      x: engine.baseW / 2,
      y: engine.baseH / 2,
      size: CONFIG.player.minSize,
      minSize: CONFIG.player.minSize,
      speed: CONFIG.player.moveSpeed,
    };


    this.enemies = [];
    this.spawn = {
      t: 0,
      interval: 1.1,   // base, poi scende con difficoltà
    };

    // per ACTION: linea
    this.shot = {
      cooldown: 0.25,
      cd: 0,
      duration: 0.06,  // quanto resta visibile
      t: 0,
      active: false,
      x2: 0,
      y2: 0
    };

    this.time = 0;
  }

  // ---------- LOOP ----------
  update(dt) {
    if (this.state === "MENU") {
      if (this.e.pointer.pressed && this._hitPlayer(this.e.pointer.x, this.e.pointer.y)) {
        this.state = "CHOOSE";
      }
      return;
    }

    if (this.state === "CHOOSE") {
      if (this.e.pointer.pressed) {
        this.mode = this.e.pointer.x < this.e.baseW / 2 ? "MOVE" : "ACTION";
        this._startRun();
      }
      return;
    }

    if (this.state === "GAMEOVER") {
      // restart al click/tap
      if (this.e.pointer.pressed) {
        this.state = "CHOOSE";
      }
      return;
    }

    // RUN
    this.time += dt;

    // difficoltà (semplice ma efficace)
    const d = this._difficulty(this.time);

    // spawn nemici
    this.spawn.t += dt;
    const spawnInterval = Math.max(0.22, this.spawn.interval - d * 0.08);
    while (this.spawn.t >= spawnInterval) {
      this.spawn.t -= spawnInterval;
      this._spawnEnemy(d);
    }

    // player control
    if (this.mode === "MOVE") {
      this._updatePlayerMove(dt, d);
    } else {
      // ACTION: player fermo
      // (volendo potresti permettere micro-spostamento, ma tu hai detto no)
    }

    // sparo linea (solo ACTION)
    this._updateShot(dt, d);

    // nemici update
    this._updateEnemies(dt, d);

    // collisioni nemici->player
    this._handlePlayerHits();

    // gameover: player tocca bordo
    if (this._touchingBorder()) {
      this._gameOver();
    }
  }

  render() {
    const ctx = this.e.gctx;
    this.e.clear("#000");

    // --- player ---
    ctx.fillStyle = "#fff";
    ctx.fillRect(
      Math.round(this.player.x - this.player.size / 2),
      Math.round(this.player.y - this.player.size / 2),
      Math.round(this.player.size),
      Math.round(this.player.size)
    );

    // --- enemies ---
    for (const en of this.enemies) {
      ctx.fillStyle = en.color;
      ctx.fillRect(
        Math.round(en.x - en.size / 2),
        Math.round(en.y - en.size / 2),
        Math.round(en.size),
        Math.round(en.size)
      );
    }

    // --- shot line (ACTION) ---
    if (this.shot.active) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "#7ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.round(this.player.x), Math.round(this.player.y));
      ctx.lineTo(Math.round(this.shot.x2), Math.round(this.shot.y2));
      ctx.stroke();
      ctx.restore();
    }

    // --- UI ---
    ctx.fillStyle = "#aaa";
    ctx.font = "12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`MODE: ${this.mode ?? "-"}`, 8, 16);

    ctx.textAlign = "center";
    if (this.state === "MENU") {
      ctx.fillText("TOCCA IL PLAYER", this.e.baseW / 2, 40);
    } else if (this.state === "CHOOSE") {
      ctx.fillText("SX: MOVIMENTO  |  DX: AZIONE", this.e.baseW / 2, 40);
      ctx.fillText(`BEST: ${this.bestTime.toFixed(1)}s`, this.e.baseW / 2, 60);
    } else if (this.state === "RUN") {
      ctx.fillText(`TIME: ${this.time.toFixed(1)}s   BEST: ${this.bestTime.toFixed(1)}s`, this.e.baseW / 2, 16);
    } else if (this.state === "GAMEOVER") {
      ctx.fillText(`GAME OVER  -  TIME: ${this.time.toFixed(1)}s`, this.e.baseW / 2, 50);
      ctx.fillText(`BEST: ${this.bestTime.toFixed(1)}s  (tocca per continuare)`, this.e.baseW / 2, 70);
    }

    this.e.blit();
  }

  // ---------- RUN CONTROL ----------
  _startRun() {
    this.state = "RUN";
    this.time = 0;

    // reset player
    this.player.x = this.e.baseW / 2;
    this.player.y = this.e.baseH / 2;
    this.player.size = CONFIG.player.minSize;

    // reset enemies
    this.enemies.length = 0;
    this.spawn.t = 0;

    // reset shot
    this.shot.cd = 0;
    this.shot.t = 0;
    this.shot.active = false;
  }

  _gameOver() {
    this.state = "GAMEOVER";
    if (this.time > this.bestTime) {
      this.bestTime = this.time;
      localStorage.setItem("bestTime", String(this.bestTime));
    }
  }

  // ---------- PLAYER ----------
  _updatePlayerMove(dt, d) {
    if (!Number.isFinite(this.player.speed)) {
      console.log("BAD speed:", this.player.speed, CONFIG.player);
    }
    const p = this.player;

    // input da tastiera
    let ax = 0, ay = 0;
    if (this.e.keys.left) ax -= 1;
    if (this.e.keys.right) ax += 1;
    if (this.e.keys.up) ay -= 1;
    if (this.e.keys.down) ay += 1;

    // input touch: se tieni premuto, il player “segue” il dito (ma limitato)
    // (così è giocabile su mobile)
    if (this.e.pointer.down) {
      const dx = this.e.pointer.x - p.x;
      const dy = this.e.pointer.y - p.y;
      const len = Math.hypot(dx, dy) || 1;
      // se il dito è lontano, spingi verso quella direzione
      if (len > 4) {
        ax += dx / len;
        ay += dy / len;
      }
    }

    const len = Math.hypot(ax, ay) || 1;
    ax /= len; ay /= len;

    const baseSpeed = CONFIG.player.moveSpeed;
    const speed = baseSpeed * (1 + d * 0.18);
    p.x += ax * speed * dt;
    p.y += ay * speed * dt;

    // clamp nel campo (così non esce “di colpo”; il gameover lo fa la size)
    p.x = Math.max(0, Math.min(this.e.baseW, p.x));
    p.y = Math.max(0, Math.min(this.e.baseH, p.y));
  }

  // ---------- SHOT (ACTION) ----------
  _updateShot(dt, d) {
    if (this.mode !== "ACTION") return;

    this.shot.cd = Math.max(0, this.shot.cd - dt);

    // click/tap per sparare verso il puntatore
    if (this.e.pointer.pressed && this.shot.cd === 0) {
      this.shot.cd = Math.max(0.08, this.shot.cooldown - d * 0.02);

      this.shot.active = true;
      this.shot.t = this.shot.duration;

      this.shot.x2 = this.e.pointer.x;
      this.shot.y2 = this.e.pointer.y;

      // colpisci e distruggi nemici vicini alla linea
      this._killEnemiesAlongLine(
        this.player.x, this.player.y,
        this.shot.x2, this.shot.y2,
        10 + d * 2 // spessore "laser"
      );
    }

    if (this.shot.active) {
      this.shot.t -= dt;
      if (this.shot.t <= 0) this.shot.active = false;
    }
  }

  _killEnemiesAlongLine(x1, y1, x2, y2, thickness) {
    // distanza punto-segmento, elimina se entro thickness
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      const dist = pointSegmentDistance(en.x, en.y, x1, y1, x2, y2);
      if (dist <= thickness + en.size * 0.5) {
        this.enemies.splice(i, 1);

        this.player.size = Math.max(
          this.player.minSize,
          this.player.size - CONFIG.action.sizeRefundPerKill
        );
      }
    }
  }

  // ---------- ENEMIES ----------
  _spawnEnemy(d) {
    const sMin = CONFIG.enemies.baseSizeMin;
    const sMax = CONFIG.enemies.baseSizeMax;

    const extra = Math.min(CONFIG.enemies.maxExtraSize, d * CONFIG.enemies.sizeScalePerDifficulty);
    const size = (sMin + Math.random() * (sMax - sMin)) + extra;

    const vMin = CONFIG.enemies.baseSpeedMin;
    const vMax = CONFIG.enemies.baseSpeedMax;
    const speed = (vMin + Math.random() * (vMax - vMin)) + d * CONFIG.enemies.speedPerDifficulty;

    // spawn dai bordi (come avevi)
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = -20; y = Math.random() * this.e.baseH; }
    if (side === 1) { x = this.e.baseW + 20; y = Math.random() * this.e.baseH; }
    if (side === 2) { x = Math.random() * this.e.baseW; y = -20; }
    if (side === 3) { x = Math.random() * this.e.baseW; y = this.e.baseH + 20; }

    this.enemies.push({
      x, y,
      size,
      speed,
      color: d > 6 ? "#ff8" : (d > 3 ? "#f84" : "#f33")
    });
  }



  _updateEnemies(dt, d) {
    const p = this.player;
    for (const en of this.enemies) {
      const dx = p.x - en.x;
      const dy = p.y - en.y;
      const len = Math.hypot(dx, dy) || 1;

      // inseguimento
      const vx = (dx / len) * en.speed;
      const vy = (dy / len) * en.speed;

      en.x += vx * dt;
      en.y += vy * dt;
    }
  }

  _handlePlayerHits() {
    const p = this.player;

    const { factor, exponent, k, minAdd, maxAdd } = CONFIG.growthOnHit;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];

      const hit = aabbHit(
        p.x, p.y, p.size, p.size,
        en.x, en.y, en.size, en.size
      );

      if (hit) {
        // crescita legata al nemico, ma controllata
        const enemyTerm = Math.pow(en.size, exponent);

        // attenua se il player è già grande (evita “morte inevitabile”)
        const scale = Math.pow(p.minSize / Math.max(p.minSize, p.size), k);

        let growth = enemyTerm * factor * scale;

        // clamp per stabilità di design
        growth = Math.max(minAdd, Math.min(maxAdd, growth));

        p.size += growth;
        this.enemies.splice(i, 1);
      }
    }
  }



  _touchingBorder() {
    const p = this.player;
    const half = p.size / 2;
    return (
      (p.x - half) <= 0 ||
      (p.y - half) <= 0 ||
      (p.x + half) >= this.e.baseW ||
      (p.y + half) >= this.e.baseH
    );
  }

  // ---------- UTILS ----------
  _hitPlayer(x, y) {
    const p = this.player;
    const half = p.size / 2;
    return x >= p.x - half && x <= p.x + half && y >= p.y - half && y <= p.y + half;
  }

  _difficulty(t) {
    // cresce con il tempo: 0..~10
    return Math.min(10, t * 0.18);
  }
}

// --- geometria ---
function aabbHit(x1, y1, w1, h1, x2, y2, w2, h2) {
  const aL = x1 - w1 / 2, aR = x1 + w1 / 2;
  const aT = y1 - h1 / 2, aB = y1 + h1 / 2;
  const bL = x2 - w2 / 2, bR = x2 + w2 / 2;
  const bT = y2 - h2 / 2, bB = y2 + h2 / 2;
  return aL < bR && aR > bL && aT < bB && aB > bT;
}

function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1;
  const wx = px - x1, wy = py - y1;

  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);

  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);

  const t = c1 / c2;
  const bx = x1 + t * vx;
  const by = y1 + t * vy;
  return Math.hypot(px - bx, py - by);
}
