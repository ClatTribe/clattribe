
// { no, testId, start: "2027-02-07T11:00:00+05:30" } once the owner approves the dates
const ALL_INDIA = [];
const RANK_AFTER_MS = 9 * 3600 * 1000; // 11 AM + 9 h = 8 PM

function startMs(item) { return new Date(item.start).getTime(); }
function rankMs(item) { return startMs(item) + RANK_AFTER_MS; }
function allIndiaFor(testId) {
  return ALL_INDIA.find((x) => String(x.testId) === String(testId)) || null;
}
// "before" → "open" (ranks not out yet) → "done" (ranks out, still open to write)
function phaseOf(item, now) {
  const t = now == null ? Date.now() : new Date(now).getTime();
  return t < startMs(item) ? "before" : t < rankMs(item) ? "open" : "done";
}
function nextItem(now) {
  return ALL_INDIA.find((x) => phaseOf(x, now) !== "done") || null;
}
// Rank = the student's FIRST attempt among everyone's first attempts since
// the mock opened. Equal scores share a rank. rows: [{ user, score, at }]
function rankRows(item, rows, email) {
  const lo = startMs(item);
  const first = new Map();
  [...(rows || [])]
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .forEach((r) => {
      const k = String(r.user || "").toLowerCase();
      if (k && !first.has(k)) first.set(k, r);
    });
  const list = [...first.values()].filter((r) => new Date(r.at).getTime() >= lo);
  const me = list.find((r) => String(r.user).toLowerCase() === String(email || "").toLowerCase());
  return {
    players: list.length,
    rank: me ? 1 + list.filter((r) => r.score > me.score).length : null,
    score: me ? me.score : null,
  };
}

module.exports = { ALL_INDIA, startMs, rankMs, allIndiaFor, phaseOf, nextItem, rankRows };
