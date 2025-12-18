export const STATES = {
  MENU: "MENU",
  CHOOSE: "CHOOSE",
  RUN: "RUN",
  PAUSED: "PAUSED",
  GAMEOVER: "GAMEOVER",
};

export function setState(ctx, next) {
  ctx.state = next;
}
