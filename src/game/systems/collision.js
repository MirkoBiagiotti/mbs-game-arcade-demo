/**
 * Axis-aligned bounding box intersection test.
 */
export function aabbHit(x1, y1, w1, h1, x2, y2, w2, h2) {
  const aL = x1 - w1 / 2, aR = x1 + w1 / 2;
  const aT = y1 - h1 / 2, aB = y1 + h1 / 2;
  const bL = x2 - w2 / 2, bR = x2 + w2 / 2;
  const bT = y2 - h2 / 2, bB = y2 + h2 / 2;
  return aL <= bR && aR >= bL && aT <= bB && aB >= bT;
}

/**
 * Distance from a point to a line segment.
 */
export function pointSegmentDistance(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1;
  const wx = px - x1, wy = py - y1;

  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);

  const c2 = vx * vx + vy * vy; // |v|^2
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);

  const t = c1 / c2; // 0..1
  const bx = x1 + t * vx;
  const by = y1 + t * vy;
  return Math.hypot(px - bx, py - by);
}

/**
 * Check whether an entity touches screen border.
 */
export function touchingBorder(player, w, h) {
  const half = player.size / 2;
  return (
    (player.x - half) <= 0 ||
    (player.y - half) <= 0 ||
    (player.x + half) >= w ||
    (player.y + half) >= h
  );
}

/**
 * Generic collision test between two entities, dispatches by shape.
 */
export function hitEntity(a, b) {
  const sa = a.shape, sb = b.shape;

  if (sa === "circle" && sb === "circle") {
    return hitCircleCircle(a, b);
  }
  if (sa === "rect" && sb === "rect") {
    return hitRectRect(a, b);
  }
  // circle-rect (in entrambe le direzioni)
  if (sa === "circle" && sb === "rect") {
    return hitCircleRect(a, b);
  }
  if (sa === "rect" && sb === "circle") {
    return hitCircleRect(b, a);
  }

  // fallback: use AABB
  return aabbHit(a.x, a.y, a.size, a.size, b.x, b.y, b.size, b.size);
}

/**
 * Rect-rect hit using AABB.
 */
export function hitRectRect(a, b) {
  return aabbHit(a.x, a.y, a.size, a.size, b.x, b.y, b.size, b.size);
}

/**
 * Circle-circle collision.
 */
export function hitCircleCircle(a, b) {
  const ra = a.size / 2;
  const rb = b.size / 2;
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const r = ra + rb;
  return (dx * dx + dy * dy) <= (r * r);
}

/**
 * Circle-rect collision test.
 */
export function hitCircleRect(circle, rect) {
  const r = circle.size / 2;
  const half = rect.size / 2;

  const closestX = clamp(circle.x, rect.x - half, rect.x + half);
  const closestY = clamp(circle.y, rect.y - half, rect.y + half);

  const dx = circle.x - closestX;
  const dy = circle.y - closestY;

  return (dx * dx + dy * dy) <= (r * r);
}

// internal
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
