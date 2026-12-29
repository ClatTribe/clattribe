// ============================================================
// lib/gulpPending.js: today's Gulp read, waiting for the Daily RC answers.
// Gulp (GulpProtocol.js) and Daily RC (DailyRCTrainer.js) share one passage.
// The reading speed is kept on this device until the questions are
// submitted (or midnight). Storage can be blocked, so every call is safe.
// ============================================================
import { todayKey } from "@/lib/trainerReport";

const key = (email) => `gulp_pending_${email || "anon"}_${todayKey()}`;

// Pure: effective reading rate = average WPM x share of right answers.
export function effectiveRate(avgWpm, right, total) {
  if (!total) return 0;
  return Math.round(avgWpm * (right / total));
}

export function savePendingGulp(email, run) {
  try {
    window.localStorage.setItem(key(email), JSON.stringify(run));
  } catch {
    /* storage blocked: the hand-over still works while the page stays open */
  }
}

export function loadPendingGulp(email, rcId) {
  try {
    const v = JSON.parse(window.localStorage.getItem(key(email)) || "null");
    return v && v.rc_id === rcId && v.avg_wpm > 0 ? v : null;
  } catch {
    return null;
  }
}

export function clearPendingGulp(email) {
  try {
    window.localStorage.removeItem(key(email));
  } catch {
    /* nothing to clear */
  }
}
