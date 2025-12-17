import { aabbHit } from "./collision.js";

// Qui dentro mettiamo tutte le regole "quando tocchi cosa succede".
// Per ora: crescita = size del nemico (la baseline in test).
export function handlePlayerHits(player, run) {
  for (let i = run.enemies.length - 1; i >= 0; i--) {
    const en = run.enemies[i];

    const hit = aabbHit(
      player.x, player.y, player.size, player.size,
      en.x, en.y, en.size, en.size
    );

    if (hit) {
      player.size += en.size;      // ✅ regola attuale
      run.enemies.splice(i, 1);
    }
  }
}
