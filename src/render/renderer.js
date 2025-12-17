import { STATES } from "../core/state.js";
import { CONFIG } from "../game/config.js";

export function renderAll(engine, ctx) {
  const g = engine.gctx;
  engine.clear("#000");

  // player
  drawSquare(g, ctx.player.x, ctx.player.y, ctx.player.size, "#fff");

  // enemies
  for (const en of ctx.run.enemies) {
    drawSquare(g, en.x, en.y, en.size, en.color);
  }

  // shot
  if (ctx.run.shot.active) {
    g.save();
    g.globalAlpha = 0.9;
    g.strokeStyle = "#7ff";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(Math.round(ctx.player.x), Math.round(ctx.player.y));
    g.lineTo(Math.round(ctx.run.shot.x2), Math.round(ctx.run.shot.y2));
    g.stroke();
    g.restore();
  }

  // UI
  g.fillStyle = CONFIG.ui.color;
  g.font = CONFIG.ui.font;

  g.textAlign = "left";
  g.fillText(`MODE: ${ctx.run.mode ?? "-"}`, 8, 16);

  g.textAlign = "center";
  if (ctx.state === STATES.MENU) {
    g.fillText("TOCCA IL PLAYER", engine.baseW / 2, 40);
  } else if (ctx.state === STATES.CHOOSE) {
    g.fillText("SX: MOVIMENTO  |  DX: AZIONE", engine.baseW / 2, 40);
    g.fillText(`BEST: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 60);
  } else if (ctx.state === STATES.RUN) {
    g.fillText(`TIME: ${ctx.run.time.toFixed(1)}s   BEST: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 16);
  } else if (ctx.state === STATES.GAMEOVER) {
    g.fillText(`GAME OVER  -  TIME: ${ctx.run.time.toFixed(1)}s`, engine.baseW / 2, 50);
    g.fillText(`BEST: ${ctx.bestTime.toFixed(1)}s  (tocca per continuare)`, engine.baseW / 2, 70);
  }

  engine.blit();
}

function drawSquare(g, x, y, size, color) {
  const s = Math.round(size);
  g.fillStyle = color;
  g.fillRect(
    Math.round(x - s / 2),
    Math.round(y - s / 2),
    s,
    s
  );
}
