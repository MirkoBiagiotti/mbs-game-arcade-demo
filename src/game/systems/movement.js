/**
 * Update player position from input (keys/pointer).
 * @param {Object} player
 * @param {Object} input
 * @param {number} dt
 * @param {number} speed
 */
export function updatePlayerMove(player, input, dt, speed) {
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

/**
 * Clamp player position inside bounds.
 */
export function clampPlayer(player, w, h) {
  player.x = Math.max(0, Math.min(w, player.x));
  player.y = Math.max(0, Math.min(h, player.y));
}

/**
 * Move enemies towards player.
 */
export function updateEnemies(enemies, player, dt) {
  for (const en of enemies) {
    const dx = player.x - en.x;
    const dy = player.y - en.y;
    const len = Math.hypot(dx, dy) || 1;
    en.x += (dx / len) * en.speed * dt;
    en.y += (dy / len) * en.speed * dt;
  }
}
