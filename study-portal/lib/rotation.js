
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pure: the shuffled order of [0..n) for a given cycle, seeded
// Fisher–Yates, so every device computes the identical permutation.
export function cycleOrder(n, cycle) {
  const rnd = mulberry32((cycle + 1) * 2654435761 + n * 97);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function plannedIndices(dayNumber, plan, per = 1) {
  const mod = (a, b) => ((a % b) + b) % b;
  const rotate = (list, k) => list.slice(k).concat(list.slice(0, k));
  const day = Math.floor(dayNumber);
  const days0 = Math.max(1, Math.ceil(plan[0].size / per));
  let ring = rotate(
    cycleOrder(plan[0].size, Math.floor(plan[0].from / days0)),
    mod(mod(plan[0].from, days0) * per, plan[0].size)
  );
  let k = 0;
  while (k + 1 < plan.length && day >= plan[k + 1].from) {
    const fresh = Array.from({ length: plan[k + 1].size - plan[k].size }, (_, i) => plan[k].size + i);
    ring = fresh.concat(rotate(ring, mod((plan[k + 1].from - plan[k].from) * per, ring.length)));
    // a SMALLER size = the tail of the bank was removed; the rest keep their order
    const size = plan[k + 1].size;
    ring = ring.filter((i) => i < size);
    k += 1;
  }
  const at = (day - plan[k].from) * per;
  return Array.from({ length: Math.min(per, ring.length) }, (_, i) => ring[mod(at + i, ring.length)]);
}

// Calendar date → stable day number (UTC days of the local date).
export function dayNumberFor(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
// The same number for "today in India", on any computer (the server runs in UTC).
const IST_MS = 5.5 * 3600 * 1000;
export const istDay = (ms = Date.now()) => Math.floor((ms + IST_MS) / 86400000);
export const istDayStartISO = (day) => new Date(day * 86400000 - IST_MS).toISOString();
export const istDateKey = (day) => new Date(day * 86400000).toISOString().slice(0, 10);

export const weekOfDay = (day) => Math.floor((day + 3) / 7);
export const weekNumberFor = (date = new Date()) => weekOfDay(dayNumberFor(date));
export const weekStartDay = (week) => week * 7 - 3; // Monday
// Monday 00:00 IST of the current week, for the "already ran this week?" question.
export const startOfWeekISO = () => istDayStartISO(weekStartDay(weekOfDay(istDay())));
export function setIndexForWeek(weekNumber, n) {
  if (!n) return 0;
  const w = Math.floor(weekNumber);
  const cycle = Math.floor(w / n);
  const step = ((w % n) + n) % n;
  return cycleOrder(n, cycle)[step];
}
export const HARD_START_WEEK = weekNumberFor(new Date(2027, 0, 4));

// ── Daily RC ────────────────────────────────────────────────────
export const RC_START = dayNumberFor(new Date(2026, 11, 28));
export function rcIndexForDay(day, n) {
  if (!n) return 0;
  const d = Math.floor(day) - RC_START;
  return ((d % n) + n) % n;
}

// ── Skip or Solve ───────────────────────────────────────────────
export const SOS_RUN_LENGTH = 10;
// add one { from, size } line at the END for every new batch; never edit an old line
export const SOS_PLAN = [
  { from: dayNumberFor(new Date(2026, 11, 28)), size: 40 },
];
// Same 10 for every student; no item comes back until every other item has been shown.
export function deckIndicesForDay(dayNumber, n, per = SOS_RUN_LENGTH, plan = SOS_PLAN) {
  if (!n) return [];
  return plannedIndices(dayNumber, plan, per).filter((i) => i < n);
}

// ── Marking shared by the server and the review screens ─────────
const normAns = (v) => String(v == null ? "" : v).replace(/[\s,₹%]/g, "").toLowerCase();
export function isRightAnswer(qq, v) {
  if (qq.type === "input") return v != null && normAns(v) !== "" && normAns(v) === normAns(qq.ans);
  return v != null && qq.a != null && v === qq.a;
}
