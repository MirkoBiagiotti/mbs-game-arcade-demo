/**
 * Game states constants.
 * @enum {string}
 */
export const STATES = {
  MENU: "MENU",
  CHOOSE: "CHOOSE",
  RUN: "RUN",
  PAUSED: "PAUSED",
  GAMEOVER: "GAMEOVER",
};

/**
 * Set the next state on a context (game instance).
 * @param {Object} ctx
 * @param {string} next
 */
export function setState(ctx, next) {
  ctx.state = next;
}
