import { CONFIG } from "../config.js";
import { pointSegmentDistance } from "./collision.js";

/**
 * Handle shot input and update shot state (cooldown, duration).
 * @param {Object} run
 * @param {Object} player
 * @param {Object} input
 * @param {number} dt
 * @param {number} d - difficulty
 */
export function updateShot(run, player, input, dt, d) {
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

    // opzionale: anti-stallo
    if (CONFIG.action.sizeRefundPerKill > 0 && killed > 0) {
      player.size = Math.max(player.minSize, player.size - killed * CONFIG.action.sizeRefundPerKill);
    }
  }

  if (shot.active) {
    shot.t -= dt;
    if (shot.t <= 0) shot.active = false;
  }
}

/**
 * Remove enemies intersecting a line segment.
 * @returns {number} number of killed enemies
 */
export function killEnemiesAlongLine(run, x1, y1, x2, y2, thickness = 0) {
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
