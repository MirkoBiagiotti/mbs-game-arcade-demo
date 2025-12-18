import { CONFIG } from "../config.js";
import { hitEntity } from "./collision.js";

/**
 * Handle collisions where player consumes enemies, increasing size.
 */
export function handlePlayerHits(player, run) {
  for (let i = run.enemies.length - 1; i >= 0; i--) {
    const en = run.enemies[i];

    const hit = hitEntity(player, en);
    if (hit) {
      player.size += (en.size * CONFIG.enemies.sizeStep);
      run.enemies.splice(i, 1);
    }

  }
}
