// Official NLU cut-offs for the "reality check" card after a past paper.
// Empty until figures from official NLU or Consortium pages are added. No card shows while it is empty.
const CATS = ["General", "EWS", "OBC-NCL", "SC", "ST", "PwD"];
// test id: { exam: "clat", year }
const PAPER_TESTS = {};
// year: { max: 120, colleges: [{ label, cut: { General: 0, ... }, source }] }
const CUTOFFS = {};
function realityCheck(testId, perSection, totalScore, maxMarks, category) {
  const meta = PAPER_TESTS[Number(testId)], y = meta && CUTOFFS[meta.year];
  if (!y || maxMarks !== y.max) return null;
  const cat = CATS.includes(category) ? category : "General";
  const rows = y.colleges.filter((c) => c.cut[cat] != null).map((c) => ({ label: c.label, need: c.cut[cat], got: totalScore, cleared: totalScore >= c.cut[cat] }));
  return rows.length ? { year: meta.year, category: cat, kind: "overall", rows, doors: [], categories: CATS } : null;
}
module.exports = { CATS, PAPER_TESTS, CUTOFFS, realityCheck };
