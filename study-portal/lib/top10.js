const NEED = 10;

function buildTop10({ mine, mySecTimes, myQTimes, others, where }) {
  const list = (others || []).filter((o) => o && o.s && o.s.total);
  if (!mine || list.length < NEED) return { ready: false, have: list.length, need: NEED };
  const top = [...list].sort((a, b) => b.s.total.score - a.s.total.score).slice(0, NEED);
  const avg = (f) => { const v = top.map(f).filter((x) => Number.isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const pct = (c, a) => (a > 0 ? Math.round((100 * c) / a) : 0);
  const min = (s) => (Number.isFinite(s) && s >= 30 ? Math.max(1, Math.round(s / 60)) : null);

  const sections = mine.perSection.map((p) => {
    const find = (o) => o.s.perSection.find((x) => String(x.sec.id) === String(p.sec.id)) || {};
    const att = top.reduce((a, o) => a + (find(o).attempted || 0), 0);
    const cor = top.reduce((a, o) => a + (find(o).correct || 0), 0);
    const topScore = Math.round(avg((o) => find(o).score) || 0);
    const topTime = avg((o) => { const t = o.secTimes && o.secTimes.get(p.sec.id); return t >= 30 ? t : NaN; });
    return {
      title: p.title, max: p.max, total: p.total,
      you: { score: p.score, accuracy: pct(p.correct, p.attempted), attempted: p.attempted, minutes: min(mySecTimes && mySecTimes.get(p.sec.id)) },
      top: { score: topScore, accuracy: pct(cor, att), attempted: Math.round(att / NEED), minutes: min(topTime) },
      gap: topScore - p.score,
    };
  });
  const gap = sections.reduce((a, s) => a + s.gap, 0);
  const worst = [...sections].sort((a, b) => b.gap - a.gap)[0];

  const reach = [];
  (where || new Map()).forEach((w, id) => {
    if (w.no == null || mine.verdictById[id] === true) return; // no = null: a hidden question
    const hits = top.filter((o) => o.s.verdictById[id] === true).length;
    if (hits < 6) return;
    const sec = mine.perSection.find((x) => String(x.sec.id) === String(w.sec));
    const secs = myQTimes && myQTimes.get(id);
    reach.push({ id, no: w.no, section: sec ? sec.title : "", hits, state: mine.verdictById[id] === false ? "wrong" : "left", seconds: Number.isFinite(secs) ? Math.round(secs) : null });
  });
  reach.sort((a, b) => b.hits - a.hits || a.no - b.no);
  return { ready: true, gap, sections, worst: worst && worst.gap > 0 ? worst.title : null, reach: reach.slice(0, 3) };
}

module.exports = { buildTop10, NEED };
