import { CONFIG } from "./config.js";

/**
 * Create a player entity.
 * @param {number} w - game width
 * @param {number} h - game height
 * @returns {Object}
 */
export function createPlayer(w, h) {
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

/**
 * Create the runtime state for a running game.
 * @returns {Object}
 */
export function createRunState() {
  return {
    time: 0,
    mode: null,
    enemies: [],
    spawnT: 0,
    kills: 0,
    shot: { active: false, t: 0, cd: 0, x2: 0, y2: 0, },
  };
}

/**
 * Create an enemy entity.
 * @param {Object} opts
 * @returns {Object}
 */
export function createEnemy({ x, y, size, speed, shape, fill, stroke }) {
  return { x, y, size, speed, shape, fill, stroke };
}


