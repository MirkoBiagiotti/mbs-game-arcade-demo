/**
 * Configuration constants for the game (colors, speeds, sizes, etc.).
 */
export const CONFIG = {
  game: {
    colors: {
      bg: "#000",
      deathBorder: "#ff0000"
    }
  },

  player: {
    minSize: 9,
    moveSpeed: 140,
    colors: {
      fill: "#fff",
      stroke: null,
    }
  },

  spawn: {
    baseInterval: 1,
    intervalMin: 0.10,
    intervalDecreasePerDifficulty: 0.08,
  },

  shot: {
    colors: { 
      strokeStyle: "#ff0" 
    }
  },

  enemies: {
    sizeMin: 9,
    sizeMax: 18,
    sizeStep: 0.25,
    speedMin: 9.81,
    speedMax: 98.1,
    speedPerDifficulty: 0.981,
    colors: {
      fill: "#000000",
      stroke: "#fff",
    }
  },

  difficulty: {
    k: 0.981,
    max: 10,
  },

  action: {
    cooldownBase: 0.25,
    cooldownMin: 0.08,
    cooldownDecreasePerDifficulty: 0.02,
    duration: 0.06,
    thicknessBase: 1,
    thicknessPerDifficulty: 1,
    sizeRefundPerKill: 0.0,
  },

  shapes: {
    player: "circle",
    enemyPool: ["rect"], // add more in the future eg: ["rect", "circle"]
  },

  ui: {
    textColor: "#ff0000",
    font: "12px monospace",
  },
};
