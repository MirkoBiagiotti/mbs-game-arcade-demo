const KEY_BEST = "bestTime";
const KEY_BEST_KILL = "bestKill";

/**
 * Load best time from localStorage.
 * @returns {number}
 */
export function loadBestTime() {
  return Number(localStorage.getItem(KEY_BEST) || 0);
}

/**
 * Save best time to localStorage.
 * @param {number} v
 */
export function saveBestTime(v) {
  localStorage.setItem(KEY_BEST, String(v));
}

/**
 * Load best kills count from localStorage.
 * @returns {number}
 */
export function loadBestKills() {
  return Number(localStorage.getItem(KEY_BEST_KILL)||0);
}

/**
 * Save best kills count to localStorage.
 * @param {number} v
 */
export function saveBestKills(v) {
  localStorage.setItem(KEY_BEST_KILL, String(v));
}