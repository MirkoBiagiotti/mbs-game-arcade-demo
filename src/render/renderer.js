import { STATES } from "../core/state.js";
import { CONFIG } from "../game/config.js";

/**
 * Render everything to the engine's offscreen canvas and blit to screen.
 * @param {Engine} engine
 * @param {Game} ctx
 */
export function renderAll(engine, ctx) {
  const g = engine.gctx;
  engine.clear(CONFIG.game.colors.bg);
  drawDeathBorder(g, engine.baseW, engine.baseH);

  // player
  drawEntity(g, ctx.player);
  // enemies
  for (const en of ctx.run.enemies) {
    drawEntity(g, en);
  }

  // shot
  if (ctx.run.shot.active) {
    g.save();
    g.globalAlpha = 0.9;
    g.strokeStyle = CONFIG.shot.colors.strokeStyle;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(Math.round(ctx.player.x), Math.round(ctx.player.y));
    g.lineTo(Math.round(ctx.run.shot.x2), Math.round(ctx.run.shot.y2));
    g.stroke();
    g.restore();
  }

  // UI
  g.fillStyle = CONFIG.ui.textColor;
  g.font = CONFIG.ui.font;

  g.textAlign = "left";
  g.fillText(`MODE: ${ctx.run.mode ?? "-"}`, 20, 30);
  
  
  if (ctx.state === STATES.RUN || ctx.state === STATES.PAUSED) {
    drawPauseButton(g, engine.baseW);
  }

  g.textAlign = "center";
  if (ctx.state === STATES.MENU) {
    g.fillText("TOUCH THE PLAYER", engine.baseW / 2, 30);
  } else if (ctx.state === STATES.CHOOSE) {
    g.fillText("TOUCH SX: MOVE GAME  |  TOUCH DX: ACTION GAME", engine.baseW / 2, 30);
    g.fillText(`BEST TIME: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 65);
    g.fillText(`BEST KILLS: ${ctx.bestKills}`, engine.baseW / 2, 85);
  } else if (ctx.state === STATES.RUN) {
    g.fillText(`TIME: ${ctx.run.time.toFixed(1)}s   BEST: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, 30);
    if (ctx.run.mode === "ACTION") {
      g.fillText(`KILLS: ${ctx.run.kills}`, engine.baseW / 2, 50);
    }
  } else if (ctx.state === STATES.GAMEOVER) {
    g.fillText(`GAME OVER  -  TIME: ${ctx.run.time.toFixed(1)}s`, engine.baseW / 2, (engine.baseH / 2));
    g.fillText(`BEST TIME: ${ctx.bestTime.toFixed(1)}s`, engine.baseW / 2, (engine.baseH / 2) + 15);
    g.fillText(`BEST KILLS: ${ctx.bestKills}`, engine.baseW / 2, (engine.baseH / 2) + 30);
  }

  if (ctx.state === STATES.PAUSED) {
    drawPauseOverlay(g, engine, ctx);
  }


  engine.blit();
}

/**
 * Draw a filled square.
 */
function drawSquare(g, x, y, size, fill, stroke = null) {
  const s = Math.round(size);
  const rx = Math.round(x - s / 2);
  const ry = Math.round(y - s / 2);

  g.fillStyle = fill;
  g.fillRect(rx, ry, s, s);

  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.strokeRect(rx, ry, s, s);
  }
}

/**
 * Draw a filled circle.
 */
function drawCircle(g, x, y, diameter, fill, stroke = null) {
  const r = Math.max(1, Math.round(diameter / 2));
  const cx = Math.round(x);
  const cy = Math.round(y);

  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.closePath();

  g.fillStyle = fill;
  g.fill();

  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
}

/**
 * Draw entity according to its shape.
 */
function drawEntity(g, e) {
  if (e.shape === "circle") {
    drawCircle(g, e.x, e.y, e.size, e.fill, e.stroke);
  } else if (e.shape === "rect") {
    drawSquare(g, e.x, e.y, e.size, e.fill, e.stroke);
  } else {
    // fallback: if you add a shape and forget the renderer
    drawSquare(g, e.x, e.y, e.size, e.fill, e.stroke);
  }
}

/**
 * Draw bounding death border.
 */
function drawDeathBorder(g, w, h) {
  const x = 0;
  const y = 0;
  const ww = Math.max(0, w);
  const hh = Math.max(0, h);

  g.save();
  g.strokeStyle = CONFIG.game.colors.deathBorder;
  g.globalAlpha = 0.35;
  g.lineWidth = 2;
  g.strokeRect(x, y, ww, hh);
  g.restore();
}

/**
 * Draw simple pause label (clickable area handled elsewhere).
 */
function drawPauseButton(g, w) {
  g.save();
  g.fillStyle = CONFIG.ui.textColor;
  g.textAlign = "right";
  g.fillText("PAUSE", w - 20, 30);
  g.restore();
}

/**
 * Draw the pause overlay and run info.
 */
function drawPauseOverlay(g, engine, ctx) {
  g.save();

  // semi-transparent veil
  g.globalAlpha = 0.85;
  g.fillStyle = CONFIG.game.colors.bg;
  g.fillRect(0, 0, engine.baseW, engine.baseH);

  g.globalAlpha = 1;
  g.fillStyle = CONFIG.ui.textColor;
  g.textAlign = "center";

  g.fillText("PAUSE", engine.baseW / 2, 70);

  // info run
  const mode = ctx.run.mode ?? "-";
  const time = ctx.run.time.toFixed(1);
  const best = ctx.bestTime.toFixed(1);
  const kills = ctx.run.kills ?? 0;
  const bestKills = ctx.bestKills ?? 0;

  g.fillText(`MODE: ${mode}`, engine.baseW / 2, 110);
  g.fillText(`TIME: ${time}s`, engine.baseW / 2, 130);
  g.fillText(`BEST TIME: ${best}s`, engine.baseW / 2, 150);

  if (mode === "ACTION") {
    g.fillText(`KILLS: ${kills}   BEST KILLS: ${bestKills}`, engine.baseW / 2, 170);
  }

  g.fillText("Click PAUSE to resume", engine.baseW / 2, 210);

  g.restore();
}
