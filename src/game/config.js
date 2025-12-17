export const CONFIG = {
  player: {
    minSize: 18,
    moveSpeed: 140,
  },

  spawn: {
    baseInterval: 1.1,
    intervalMin: 0.22,
    intervalDecreasePerDifficulty: 0.08,
  },

  enemies: {
    sizeMin: 12,
    sizeMax: 22,
    speedMin: 55,
    speedMax: 110,
    speedPerDifficulty: 22,
  },

  difficulty: {
    // come avevi: cresce col tempo
    k: 0.18,
    max: 10,
  },

  action: {
    cooldownBase: 0.25,
    cooldownMin: 0.08,
    cooldownDecreasePerDifficulty: 0.02,
    duration: 0.06,
    thicknessBase: 10,
    thicknessPerDifficulty: 2,
    // se lo usi come anti-stallo
    sizeRefundPerKill: 0.0, // tienilo 0 per ora se vuoi solo fix strutturali
  },

  ui: {
    font: "12px monospace",
    color: "#aaa",
  },
};
