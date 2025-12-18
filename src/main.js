/**
 * Entry point: initialize engine and game, start main loop.
 */
import { Engine } from "./core/engine.js";
import { Game } from "./game/game.js";

const screen = document.getElementById("screen");
const engine = new Engine({ screen, baseW: 480, baseH: 270 });
const game = new Game(engine);

engine.start((dt) => {
  game.update(dt);
  game.render();
});
