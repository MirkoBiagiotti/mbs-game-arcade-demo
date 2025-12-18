import { CONFIG } from "../config.js";
import { createEnemy } from "../entities.js";

/**
 * Compute difficulty factor from elapsed time.
 * @param {number} time
 */
export function difficulty(time) {
  return Math.min(CONFIG.difficulty.max, time * CONFIG.difficulty.k);
}

/**
 * Update spawn timer and spawn enemies as needed.
 */
export function updateSpawn(run, dt, d, w, h) {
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

// internal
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
