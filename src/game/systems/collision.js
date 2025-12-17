export function aabbHit(x1, y1, w1, h1, x2, y2, w2, h2) {
  const aL = x1 - w1 / 2, aR = x1 + w1 / 2;
  const aT = y1 - h1 / 2, aB = y1 + h1 / 2;
  const bL = x2 - w2 / 2, bR = x2 + w2 / 2;
  const bT = y2 - h2 / 2, bB = y2 + h2 / 2;
  return aL < bR && aR > bL && aT < bB && aB > bT;
}

export function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1;
  const wx = px - x1, wy = py - y1;

  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);

  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);

  const t = c1 / c2;
  const bx = x1 + t * vx;
  const by = y1 + t * vy;
  return Math.hypot(px - bx, py - by);
}

export function touchingBorder(player, w, h) {
  const half = player.size / 2;
  return (
    (player.x - half) <= 0 ||
    (player.y - half) <= 0 ||
    (player.x + half) >= w ||
    (player.y + half) >= h
  );
}
