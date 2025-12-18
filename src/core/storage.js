const KEY_BEST = "bestTime";
const KEY_BEST_KILL = "bestKill";

export function loadBestTime() {
  return Number(localStorage.getItem(KEY_BEST) || 0);
}

export function saveBestTime(v) {
  localStorage.setItem(KEY_BEST, String(v));
}

export function loadBestKills() {
  return Number(localStorage.getItem(KEY_BEST_KILL)||0);
}

export function saveBestKills(v) {
  localStorage.setItem(KEY_BEST_KILL, String(v));
}