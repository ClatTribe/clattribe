// ============================================================
// POST /api/test-generator/from-bank  { sections, difficulty }  (admin only)
// Fills a new test from the question bank. Nothing is written by AI here and
// nothing is saved: it returns the questions and says how many are missing.
// Never used: hidden questions, questions of hidden, coming-soon or not yet
// opened tests, and All-India papers whose ranks are not out.
// ============================================================
const { requireAdmin } = require("@/lib/apiAuth");
const { createClient } = require("@supabase/supabase-js");
const { allIndiaFor, phaseOf } = require("@/lib/allIndia");
const B = require("@/lib/bankPicker");

const { MADE } = B;
export const config = { maxDuration: 60 };
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const must = (r) => { if (r.error) throw new Error(r.error.message); return r.data || []; };
const COLS = { mock_questions: "id,parent,question,questionimage,options,explanation,explanationimage,isActive", questions: "id,parent,question,questionimage,options,explanation,explanationimage,isActive", pyq_questions: "id,question,options,answer,answer_type,file_url,file_type,explanation,exam,year" };
const TRY_AT_MOST = 400;

async function candidates(sb, ids) {
  // one read per topic, side by side; no topic holds 1,000 questions except reading comprehension
  const page = async (id, from) => must(await sb.from("qbank_questions").select("id,topic_id,difficulty,source_type,qbank_links(source_table,row_id,context)").eq("topic_id", id).eq("status", "review").order("id").range(from, from + 999));
  const out = (await Promise.all(ids.map(async (id) => { const a = await page(id, 0); return a.length < 1000 ? a : a.concat(await page(id, 1000)); }))).flat();
  return out.map((r) => {
    const links = r.qbank_links || [];
    return { id: r.id, topic_id: r.topic_id, difficulty: r.difficulty, source_type: r.source_type, used: links.filter((l) => String(l.context || "").startsWith(MADE)).length, links: links.filter((l) => !String(l.context || "").startsWith(MADE)) };
  });
}

// module (mock.id) → { title } of an open test, "later" when its test opens in future, null when hidden
async function openModules(sb, modules) {
  const ok = new Map();
  for (const part of chunk([...new Set(modules)], 150)) {
    const g = must(await sb.from("mock_groups").select("module,parent_sub").in("module", part));
    const s = must(await sb.from("mock_groups").select("id,test").in("id", [...new Set(g.map((x) => x.parent_sub).filter(Boolean))]));
    const t = must(await sb.from("mock_test").select("id,title,config,start_time").in("id", [...new Set(s.map((x) => x.test).filter(Boolean))]));
    const testOf = new Map(s.map((x) => [x.id, x.test])), T = new Map(t.map((x) => [x.id, x]));
    g.forEach((x) => {
      const test = T.get(testOf.get(x.parent_sub));
      if (!test) return;
      const c = test.config || {}, on = (v) => v === true || v === "true", ai = allIndiaFor(test.id);
      const later = on(c.coming_soon) || (test.start_time && new Date(test.start_time) > new Date()) || (ai && phaseOf(ai) !== "done");
      if (later) ok.set(x.module, "later");
      else if (!ok.get(x.module)) ok.set(x.module, on(c.hidden) ? null : { title: test.title });
    });
  }
  return ok;
}

async function load(sb, cands) {
  const ORDER = { questions: 0, pyq_questions: 1, mock_questions: 2 };
  const rows = { mock_questions: new Map(), questions: new Map(), pyq_questions: new Map() };
  const want = { mock_questions: [], questions: [], pyq_questions: [] };
  cands.forEach((c) => c.links.forEach((l) => { if (want[l.source_table]) want[l.source_table].push(l.row_id); }));
  await Promise.all(Object.keys(want).flatMap((t) => chunk([...new Set(want[t])], 100).map(async (part) => must(await sb.from(t).select(COLS[t]).in("id", part)).forEach((r) => rows[t].set(r.id, r)))));
  const mods = await openModules(sb, [...rows.mock_questions.values()].map((r) => r.parent).filter(Boolean));
  const out = [];
  for (const c of cands) {
    // a question that also sits in a test nobody has seen yet stays out, whichever copy we would use
    const modOf = (l) => (l.source_table === "mock_questions" && rows.mock_questions.has(l.row_id) ? mods.get(rows.mock_questions.get(l.row_id).parent) : null);
    if (c.links.some((l) => modOf(l) === "later")) continue;
    for (const l of [...c.links].sort((a, b) => ORDER[a.source_table] - ORDER[b.source_table])) {
      const row = rows[l.source_table].get(l.row_id);
      if (l.source_table === "mock_questions" && !(row && modOf(l))) continue;
      const q = B.toQuestion(row, l.source_table);
      if (!q || (c.topic_id === 64 && B.plain(q.question).length < 500 && !/<img/i.test(q.question) && !q.questionimage)) continue; // a passage question must carry its passage
      const source = l.source_table === "questions" ? String(l.context || "Concept test").replace(/^concept: /, "Concept: ") : l.source_table === "pyq_questions" ? B.paperName(row) : modOf(l).title;
      out.push({ ...q, bankId: c.id, topic_id: c.topic_id, difficulty: c.difficulty ? B.DIFF_NAME[c.difficulty] : "", source });
      break;
    }
  }
  return out;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await requireAdmin(req))) return res.status(401).json({ error: "Unauthorized" });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  const sb = createClient(url, key);
  try {
    const { sections, difficulty } = req.body || {};
    if (!Array.isArray(sections) || !sections.length) return res.status(400).json({ error: "sections is required" });
    const asks = sections.flatMap((s) => (s.topics || []).map((t) => ({ sectionTitle: s.subjectTitle, topicName: t.topicName, mcq: Math.min(100, parseInt(t.mcqCount, 10) || 0), sa: Math.min(100, parseInt(t.saCount, 10) || 0) }))).filter((a) => a.mcq + a.sa > 0);
    if (!asks.length || asks.length > 60) return res.status(400).json({ error: asks.length ? "Too many topics" : "No questions requested" });

    const ids = [...new Set(asks.flatMap((a) => (B.topicRule(a.topicName) || { ids: [] }).ids))];
    const all = ids.length ? await candidates(sb, ids) : [];
    // two asks that share a bank topic must not meet: the ones after the first wait for it
    const used = new Set(), results = new Array(asks.length), busy = new Map();
    const fill = async (a, i) => {
      const rule = B.topicRule(a.topicName);
      let got = { picked: [], shortMcq: a.mcq, shortSa: a.sa };
      if (rule) {
        const line = B.orderCandidates(all.filter((c) => rule.ids.includes(c.topic_id) && !used.has(c.id)), difficulty).slice(0, TRY_AT_MOST);
        const usable = [];
        const setTopic = rule.ids.some((x) => B.SET_TOPICS.has(x));
        for (const part of chunk(line, setTopic ? 100 : Math.max(24, (a.mcq + a.sa) * 4))) {
          usable.push(...(await load(sb, part)).filter((q) => !rule.words || rule.words.test(B.plain(q.question))));
          got = B.choose(usable, a.mcq, a.sa);
          if (!got.shortMcq && !got.shortSa) break;
        }
      }
      got.picked.forEach((q) => used.add(q.bankId));
      results[i] = got;
    };
    await Promise.all(asks.map((a, i) => {
      const mine = (B.topicRule(a.topicName) || { ids: [] }).ids;
      const run = Promise.all(mine.map((x) => busy.get(x)).filter(Boolean)).then(() => fill(a, i));
      mine.forEach((x) => busy.set(x, run));
      return run;
    }));
    const questions = [], short = [], stamp = Date.now();
    asks.forEach((a, i) => {
      const got = results[i];
      got.picked.forEach(({ topic_id, ...rest }) => questions.push({ ...rest, sectionTitle: a.sectionTitle, topicName: a.topicName, tempId: `bank_${stamp}_${questions.length}` }));
      if (got.shortMcq || got.shortSa) short.push({ sectionTitle: a.sectionTitle, topicName: a.topicName, mcq: got.shortMcq, sa: got.shortSa });
    });
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ success: true, questions, short });
  } catch (e) {
    console.error("from-bank:", e.message);
    return res.status(500).json({ error: "Could not read the question bank" });
  }
}
