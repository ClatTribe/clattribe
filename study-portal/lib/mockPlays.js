// ============================================================
// lib/mockPlays.js, server helper: the structure of ONE mock and its
// attempts, re-scored with the canonical rule (lib/scoring).
// Used by /api/mockTop10 and /api/allIndia. Never import in the browser.
// ============================================================
const scoring = require("@/lib/scoring");
const { computePlayTimes } = require("@/lib/playTiming");

async function loadStructure(supabase, testId) {
  const { data: g } = await supabase.from("mock_groups").select("*,subject(*)").eq("test", testId).order("seq", { ascending: true });
  const secRows = (g || []).filter((s) => s.type === "subject" || (s.subject != null && s.module == null));
  if (!secRows.length) return null;
  const { data: m } = await supabase.from("mock_groups").select("*,module(*)").in("parent_sub", secRows.map((s) => s.id));
  const modules = (m || []).filter((x) => x && x.module);
  if (!modules.length) return null;
  const { data: q } = await supabase.from("mock_questions").select("id,parent,type,options,seq,isActive").in("parent", modules.map((x) => x.module.id)).order("seq", { ascending: true });
  const questions = q || [];
  if (!questions.length) return null;
  const where = new Map(); // question id → { sec, no } as the exam screen numbers them
  secRows.forEach((s) => {
    let n = 0;
    modules.filter((x) => x.parent_sub === s.id).forEach((x) =>
      questions.filter((y) => y.parent === x.module.id).forEach((y) => where.set(String(y.id), { sec: s.id, no: y.isActive === false ? null : ++n })));
  });
  return { secRows, modules, questions, where };
}

async function loadPlays(supabase, testId, cols) {
  const out = [];
  for (let from = 0; from < 5000; from += 500) {
    const { data, error } = await supabase.from("mock_plays").select(cols || "uid,user,report,duration,created_at").eq("test_id", testId).order("id", { ascending: true }).range(from, from + 499);
    if (error) throw new Error(error.message);
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out.filter((p) => p && Array.isArray(p.report) && p.report.length > 0);
}

function score(st, play) {
  return scoring.scoreMockPlay(st.secRows, st.modules, st.questions, play.report);
}

function times(st, play, test) {
  const sectionOfQ = new Map();
  st.where.forEach((v, k) => sectionOfQ.set(k, v.sec));
  const c = (test && test.config) || {};
  return computePlayTimes({
    report: play.report, sectionOfQ,
    sections: st.secRows.map((s) => ({ id: s.id, time: s.time, subject: s.subject && s.subject.id != null ? s.subject.id : s.subject })),
    locked: c.switch_section === false, durationSec: play.duration, timeoutSec: Number(c.timeout) || null,
    orderHistory: c.section_order_history, playAt: play.created_at,
  });
}

module.exports = { loadStructure, loadPlays, score, times };
