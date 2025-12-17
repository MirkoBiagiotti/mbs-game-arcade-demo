export const STATES = {
  MENU: "MENU",
  CHOOSE: "CHOOSE",
  RUN: "RUN",
  GAMEOVER: "GAMEOVER",
};

export function setState(ctx, next) {
  ctx.state = next;
}
