
const MAX_Q = 7200; // ignore absurd single deltas (stale tab etc.)

function timeline(entries, key) {
  const sorted = entries.slice().sort((a, b) => a[key] - b[key]);
  const out = new Map();
  let prev = 0;
  for (const r of sorted) {
    const t = r[key] - prev;
    if (t >= 0 && t < MAX_Q) out.set(String(r.id), t);
    prev = r[key];
  }
  return out;
}

// `sections` (optional): ordered [{ id, time }], lets a LOCKED legacy
// play be placed on a true test-wide timeline: a locked section only ends
// when its timer does, so section k starts at the sum of earlier limits.
// `globalAt` (Map qid → seconds since test start) feeds timeline insights
// (accuracy by quarter, late wrongs) that must not use raw per-section `at`.
function computePlayTimes({ report, sectionOfQ, sections, locked, durationSec, timeoutSec, orderHistory, playAt }) {
  const qTimes = new Map();
  const secTimes = new Map();
  const globalAt = new Map();
  const rows = (Array.isArray(report) ? report : []).filter(
    (r) => r && r.id != null && (typeof r.ts === "number" || typeof r.at === "number"),
  );
  const secOf = (id) => (sectionOfQ ? sectionOfQ.get(String(id)) : undefined);
  const dur = Number.isFinite(Number(durationSec)) && Number(durationSec) > 0 ? Number(durationSec) : 0;

  const withTs = rows.filter((r) => typeof r.ts === "number");
  const allTs = withTs.length > 0 && withTs.length === rows.length;
  if (locked && sectionOfQ && Array.isArray(sections) && sections.length > 1) {
    const firstTs = new Map();
    if (allTs) rows.forEach((r) => {
      const s = secOf(r.id);
      if (s != null && (!firstTs.has(s) || r.ts < firstTs.get(s))) firstTs.set(s, r.ts);
    });
    const hist = Array.isArray(orderHistory) && playAt
      ? orderHistory
          .filter((h) => h && h.until && Array.isArray(h.subjects) && new Date(playAt) < new Date(h.until))
          .sort((a, b) => new Date(a.until) - new Date(b.until))[0]
      : null;
    if (firstTs.size) {
      const idx = new Map(sections.map((s, i) => [s.id, i]));
      sections = sections.slice().sort((a, b) => {
        const ta = firstTs.has(a.id) ? firstTs.get(a.id) : Infinity;
        const tb = firstTs.has(b.id) ? firstTs.get(b.id) : Infinity;
        return ta !== tb ? ta - tb : idx.get(a.id) - idx.get(b.id);
      });
    } else if (hist) {
      const pos = (s) => { const i = hist.subjects.indexOf(s.subject); return i < 0 ? 99 : i; };
      sections = sections.slice().sort((a, b) => pos(a) - pos(b));
    }
  }
  if (locked && sectionOfQ) {
    const groups = new Map();
    for (const r of rows) {
      if (typeof r.at !== "number") continue;
      const s = secOf(r.id);
      if (s == null) continue;
      if (!groups.has(s)) groups.set(s, []);
      groups.get(s).push(r);
    }
    groups.forEach((list) => timeline(list, "at").forEach((v, k) => qTimes.set(k, v)));
  } else if (allTs) {
    timeline(withTs, "ts").forEach((v, k) => qTimes.set(k, v));
  } else {
    timeline(rows.filter((r) => typeof r.at === "number"), "at").forEach((v, k) => qTimes.set(k, v));
  }

  qTimes.forEach((t, qid) => {
    const s = secOf(qid);
    if (s == null) return;
    secTimes.set(s, (secTimes.get(s) || 0) + t);
  });

  // test-wide position of every answer
  const lockedLegacy = !allTs && locked && sectionOfQ;
  const offsets = new Map();
  if (lockedLegacy && Array.isArray(sections)) {
    let acc = 0;
    for (const s of sections) {
      offsets.set(s.id, acc);
      acc += Number(s.time) > 0 ? Number(s.time) : 0;
    }
  }
  for (const r of rows) {
    if (typeof r.ts === "number" && !lockedLegacy) globalAt.set(String(r.id), r.ts);
    else if (typeof r.at === "number") {
      const off = lockedLegacy ? offsets.get(secOf(r.id)) : 0;
      if (lockedLegacy && off == null) continue;
      globalAt.set(String(r.id), (off || 0) + r.at);
    }
  }

  const lockedSecs = locked && sectionOfQ && Array.isArray(sections) && sections.length > 0 &&
    sections.every((s) => Number(s.time) > 0);
  if (lockedSecs) {
    const answeredSecs = new Set();
    rows.forEach((r) => { const s = secOf(r.id); if (s != null) answeredSecs.add(s); });
    const limitCap = Number(timeoutSec) > 0 ? Number(timeoutSec) : Infinity;
    if (dur > 0) {
      let remainingT = Math.min(dur, limitCap);
      sections.forEach((s) => {
        const t = Math.max(0, Math.min(Number(s.time), remainingT));
        secTimes.set(s.id, t);
        remainingT -= t;
      });
    } else {
      let lastIdx = -1;
      sections.forEach((s, i) => { if (answeredSecs.has(s.id)) lastIdx = i; });
      sections.forEach((s, i) => {
        if (i < lastIdx) secTimes.set(s.id, Number(s.time));
        else if (i === lastIdx) {
          let mx = 0;
          rows.forEach((r) => { if (secOf(r.id) === s.id && typeof r.at === "number") mx = Math.max(mx, r.at); });
          secTimes.set(s.id, Math.min(Number(s.time), Math.max(mx, secTimes.get(s.id) || 0)));
        } else secTimes.set(s.id, 0);
      });
    }
  }

  let tracked = 0;
  secTimes.forEach((t) => (tracked += t));
  if (!sectionOfQ) qTimes.forEach((t) => (tracked += t));
  let lastAt = 0;
  globalAt.forEach((v) => (lastAt = v > lastAt ? v : lastAt));
  // locked legacy: earlier sections ran to their full limit, so the last
  // answer's test-wide position is the honest elapsed time
  const totalSec = dur || (allTs ? Math.max(lastAt, tracked) : lockedLegacy && offsets.size ? Math.max(lastAt, tracked) : tracked);
  const limit = Number(timeoutSec);
  const cappedTotal = Number.isFinite(limit) && limit > 0 && totalSec > limit ? limit : totalSec;
  return { qTimes, secTimes, totalSec: cappedTotal, globalAt };
}

module.exports = { computePlayTimes };
