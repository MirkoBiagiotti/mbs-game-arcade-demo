export const CONFIG = {
  player: {
    minSize: 18,
    moveSpeed: 140,
  },

  enemies: {
    baseSizeMin: 9,
    baseSizeMax: 27,

    // opzionale: fai crescere leggermente la size col tempo, ma con cap
    sizeScalePerDifficulty: 0.15, // 0 = size fissa
    maxExtraSize: 9,

    baseSpeedMin: 55,
    baseSpeedMax: 110,
    speedPerDifficulty: 9.80665,
  },

  spawn: {
    baseInterval: 1.1,
    intervalMin: 0.22,
    intervalDecreasePerDifficulty: 0.08,
  },

  growthOnHit: {
    // ✅ nuova regola: crescita dipende dalla size del nemico
    // growth = enemy.size * factor * nonlinearScale(player.size)
    factor: 0.25,     // scala principale (0.12–0.25 tipico)
    exponent: 0.980665,   // curva sulla size nemico (1 = lineare; <1 attenua i grandi)
    k: 0.50,          // attenua crescita quando il player è già grande
    minAdd: 0.35,     // minimo per far “sentire” l’hit
    maxAdd: 9.80665,      // evita spike ingestibili
  },

  action: {
    // se già lo stai usando come fix anti-stallo, mettilo qui
    sizeRefundPerKill: 0.12,
  },
};
