const KEY_BEST = "bestTime";

export function loadBestTime() {
  return Number(localStorage.getItem(KEY_BEST) || 0);
}

export function saveBestTime(v) {
  localStorage.setItem(KEY_BEST, String(v));
}
