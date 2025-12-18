import { CONFIG } from "./config.js";
import { STATES, setState } from "../core/state.js";
import { loadBestTime, saveBestTime, loadBestKills, saveBestKills } from "../core/storage.js";
import { createPlayer, createRunState } from "./entities.js";
import { difficulty, updateSpawn } from "./systems/spawner.js";
import { updatePlayerMove, clampPlayer, updateEnemies } from "./systems/movement.js";
import { touchingBorder } from "./systems/collision.js";
import { updateShot } from "./systems/combat.js";
import { renderAll } from "../render/renderer.js";
import { handlePlayerHits } from "./systems/growth.js";


/**
 * Game: manages game state, update and render flow.
 */
export class Game {
  constructor(engine) {
    this.e = engine;

    this.state = STATES.MENU;
    this.bestTime = loadBestTime();
    this.bestKills = loadBestKills();

    this.player = createPlayer(engine.baseW, engine.baseH);
    this.run = createRunState();
  }

  /**
   * Advance game state by dt seconds.
   * @param {number} dt
   */
  update(dt) {
    const input = { pointer: this.e.pointer, keys: this.e.keys };
    // --- pause: text button on top dx ---
    if ((this.state === STATES.RUN || this.state === STATES.PAUSED) && input.pointer.pressed) {
      if (hitPauseButton(input.pointer.x, input.pointer.y, this.e.baseW)) {
        this.state = (this.state === STATES.RUN) ? STATES.PAUSED : STATES.RUN;
        return; // prevent the same click from doing anything else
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

    // RUN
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

  /**
   * Render current game state.
   */
  render() {
    renderAll(this.e, this);
  }

  /**
   * Reset run-specific data to start a new run.
   * @private
   */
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

  /**
   * Handle end-of-run bookkeeping (best scores).
   * @private
   */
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

/**
 * Check if a point hits the player bounding box.
 * @param {Object} p
 * @param {number} x
 * @param {number} y
 */
function hitPlayer(p, x, y) {
  const half = p.size / 2;
  return x >= p.x - half && x <= p.x + half && y >= p.y - half && y <= p.y + half;
}

/**
 * Check if pause button was clicked.
 * @param {number} px
 * @param {number} py
 * @param {number} w
 */
function hitPauseButton(px, py, w) {
  // "Simple" clickable area (top right text)
  // Tuning: If the UI changes, it updates only here and in the renderer
  const pad = 20;
  const bw = 90;  // click box width
  const bh = 20;  // click box height
  const x = w - bw - pad;
  const y = pad;

  return px >= x && px <= x + bw && py >= y && py <= y + bh;
}

