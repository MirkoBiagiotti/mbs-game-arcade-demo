import { CONFIG } from "./config.js";

export function createPlayer(w, h) {
  return {
    x: w / 2,
    y: h / 2,
    size: CONFIG.player.minSize,    // hitbox size (onesta)
    minSize: CONFIG.player.minSize,
    speed: CONFIG.player.moveSpeed,
  };
}

export function createRunState() {
  return {
    time: 0,
    mode: null,         // "MOVE" | "ACTION"
    enemies: [],
    spawnT: 0,
    shot: {
      active: false,
      t: 0,
      cd: 0,
      x2: 0,
      y2: 0,
    },
  };
}

export function createEnemy({ x, y, size, speed, color }) {
  return { x, y, size, speed, color };
}
