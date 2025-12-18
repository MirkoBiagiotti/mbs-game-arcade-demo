export const CONFIG = {
  game: {
    colors: {
      bg: "#000",
    }
  },

  player: {
    minSize: 18,
    moveSpeed: 140,
    colors: {
      fill: "#fff",
      stroke: null, // oppure "#000" se vuoi bordo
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
    sizeMax: 27,
    sizeStep: 0.0981,
    speedMin: 9.81,
    speedMax: 98.1,
    speedPerDifficulty: 0.981,
    colors: {
      fill: "#000",     // speculare del player
      stroke: "#fff",
      // opzionale: accento per differenziare “tier” senza cambiare il concetto
      tier1: "#2b0a0a",
      tier2: "#6c0c0cff",
      tier3: "#ff00d9",
    }
  },

  difficulty: {
    // cresce col tempo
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

  colors: {
    bg: "#000",

    player: {
      fill: "#fff",
      stroke: null,
    },

    enemy: {
      fill: "#000",     
      stroke: "#fff",
      // optional: accent to differentiate “tier” without changing the concept
      tier1: "#2b0a0a",
      tier2: "#6c0c0cff",
      tier3: "#ff00d9",
    },

    shot: {
      strokeStyle: "#ff0"
    },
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
