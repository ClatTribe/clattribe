// ============================================================
// /api/repair, the repair test after a mock.
//   GET  ?uid=<play uid>   → state for that attempt
//   GET  ?latest=1         → newest attempt (14 days) whose repair test is waiting
//   POST { uid, action:"start" }            → questions, no answers
//   POST { uid, action:"submit", answers }  → marked here, then solutions
// Only the student who wrote the mock can write it; an admin can look.
// Tables repair_pool / repair_tests are service-role only (sql/repair-tests.sql).
// ============================================================
const { getAuthUser, isAdminEmail } = require("@/lib/apiAuth");
const { createClient } = require("@supabase/supabase-js");
const { loadStructure, score } = require("@/lib/mockPlays");
const { allIndiaFor, phaseOf, rankMs } = require("@/lib/allIndia");
const R = require("@/lib/repair");

const UID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const RETRY_MS = 6 * 3600 * 1000; // "nothing to repair" is looked at again after 6 hours (tags may have come in)
const chunk = (a, n) => a.reduce((o, x, i) => { if (i % n === 0) o.push([]); o[o.length - 1].push(x); return o; }, []);
const must = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };

async function topicsFor(sb, ids) {
  const out = {};
  for (const part of chunk(ids, 150)) {
    const links = must(await sb.from("qbank_links").select("row_id,bank_id").eq("source_table", "mock_questions").in("row_id", part)) || [];
    if (!links.length) continue;
    const bank = must(await sb.from("qbank_questions").select("id,topic_id").in("id", [...new Set(links.map((l) => l.bank_id))]).not("topic_id", "is", null)) || [];
    const t = new Map(bank.map((b) => [b.id, b.topic_id]));
    links.forEach((l) => { if (t.has(l.bank_id)) out[String(l.row_id)] = t.get(l.bank_id); });
  }
  return out;
}

async function plan(sb, play, testId) {
  const st = await loadStructure(sb, testId);
  if (!st) return { chapters: [], ids: [] };
  const topicById = await topicsFor(sb, st.questions.map((q) => q.id));
  if (!Object.keys(topicById).length) return { chapters: [], ids: [] };
  const s = score(st, play);
  const typeById = Object.fromEntries(st.questions.map((q) => [String(q.id), q.type]));
  const losses = R.lossByChapter({ verdictById: s.verdictById, perSection: s.perSection, where: st.where, typeById, topicById });
  if (!losses.length) return { chapters: [], ids: [] };
  const listed = must(await sb.from("repair_pool").select("question_id,chapter,difficulty").in("chapter", losses.slice(0, 5).map((l) => l.key)).limit(1000)) || [];
  // a question hidden later (isActive = false) is never put into a new repair test
  const hidden = new Set((must(await sb.from("questions").select("id").eq("isActive", false).limit(1000)) || []).map((x) => String(x.id)));
  const pool = listed.filter((x) => !hidden.has(String(x.question_id)));
  const seen = new Set((must(await sb.rpc("repair_seen", { p_email: play.user })) || []).map((x) => String(x && typeof x === "object" ? Object.values(x)[0] : x)));
  return R.pickTest({ losses, pool, seen, seed: play.uid });
}

async function rowFor(sb, play, testId, mayCreate) {
  const read = async () => must(await sb.from("repair_tests").select("*").eq("play_uid", play.uid).maybeSingle());
  const row = await read();
  if (row && (row.question_ids || []).length) return row;
  if (row && Date.now() - new Date(row.created_at).getTime() < RETRY_MS) return row;
  if (!mayCreate) return row;
  const p = await plan(sb, play, testId);
  const rec = { play_uid: play.uid, email: String(play.user).toLowerCase(), test_id: testId, chapters: p.chapters, question_ids: p.ids, created_at: new Date().toISOString() };
  // two tabs at once: the first paper stays
  must(row ? await sb.from("repair_tests").update(rec).eq("play_uid", play.uid).is("started_at", null) : await sb.from("repair_tests").upsert(rec, { onConflict: "play_uid", ignoreDuplicates: true }));
  return read();
}

async function questionsOf(sb, row) {
  const data = must(await sb.from("questions").select("id,type,question,questionimage,options,explanation,explanationimage").in("id", row.question_ids)) || [];
  const m = new Map(data.map((q) => [q.id, q]));
  return row.question_ids.map((id) => m.get(id)).filter(Boolean);
}
const nameOf = (row, id) => ((row.chapters || []).find((c) => (c.ids || []).includes(id)) || {}).name || "";

function summary(row) {
  if (!row || !(row.question_ids || []).length) return { state: "none" };
  const n = row.question_ids.length;
  const base = { count: n, minutes: R.minutesFor(n), chapters: row.chapters.map((c) => ({ name: c.name, lost: c.lost })) };
  if (row.submitted_at) return { state: "done", ...base, result: { right: row.result.right, total: row.result.total, chapters: row.result.chapters } };
  if (row.started_at) return { state: "started", ...base, endsAt: new Date(new Date(row.started_at).getTime() + n * R.SECONDS_PER_Q * 1000).toISOString() };
  return { state: "ready", ...base };
}
async function full(sb, row) {
  const s = summary(row);
  if (s.state !== "started" && s.state !== "done") return s;
  const done = s.state === "done";
  const qs = await questionsOf(sb, row);
  return { ...s, now: new Date().toISOString(), questions: qs.map((q) => R.publicQuestion(q, nameOf(row, q.id), done)), ...(done ? { answers: row.answers || {}, verdicts: row.result.verdicts || {} } : {}) };
}

export default async function handler(req, res) {
  const user = await getAuthUser(req);
  if (!user || !user.email) return res.status(401).json({ error: "Unauthorized" });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  const sb = createClient(url, key);
  const me = String(user.email).toLowerCase();
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET" && req.query.latest) {
      const since = new Date(Date.now() - 14 * 86400000).toISOString();
      const plays = must(await sb.from("mock_plays").select("uid,test_id").eq("user", user.email).gte("created_at", since).order("created_at", { ascending: false }).limit(3)) || [];
      for (const p of plays) {
        const ai = allIndiaFor(p.test_id);
        if (ai && phaseOf(ai) !== "done") continue;
        let row = must(await sb.from("repair_tests").select("*").eq("play_uid", p.uid).maybeSingle());
        if (!row || (!(row.question_ids || []).length && Date.now() - new Date(row.created_at).getTime() >= RETRY_MS)) {
          const play = must(await sb.from("mock_plays").select("uid,user,test_id,report,created_at").eq("uid", p.uid).limit(1))[0];
          if (!play || !Array.isArray(play.report) || !play.report.length) continue;
          row = await rowFor(sb, play, p.test_id, true);
        }
        const s = summary(row);
        if (s.state === "ready" || s.state === "started") {
          const t = must(await sb.from("mock_test_slim").select("title").eq("id", p.test_id).limit(1));
          return res.status(200).json({ ...s, uid: p.uid, mock: (t && t[0] && t[0].title) || "" });
        }
        if (s.state === "done") break; // the newest one is finished: nothing to nag about
      }
      return res.status(200).json({ state: "none" });
    }

    const b = req.method === "POST" ? req.body || {} : {};
    const uid = String((req.method === "POST" ? b.uid : req.query.uid) || "");
    if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    if (!UID.test(uid)) return res.status(400).json({ error: "Bad uid" });
    const play = (must(await sb.from("mock_plays").select("uid,user,test_id,report,created_at").eq("uid", uid).limit(1)) || [])[0];
    if (!play || !Array.isArray(play.report)) return res.status(404).json({ error: "Not found" });
    const mine = String(play.user || "").toLowerCase() === me;
    if (!mine && !(req.method === "GET" && (await isAdminEmail(me)))) return res.status(403).json({ error: "Not yours" });
    const ai = allIndiaFor(play.test_id);
    if (ai && phaseOf(ai) !== "done") return res.status(200).json({ state: "locked", opensAt: new Date(rankMs(ai)).toISOString() });

    let row = await rowFor(sb, play, play.test_id, mine);
    if (req.method === "GET") return res.status(200).json(req.query.full ? await full(sb, row) : summary(row));
    if (!row || !(row.question_ids || []).length) return res.status(409).json({ error: "No repair test for this mock" });

    if (b.action === "start") {
      if (!row.started_at) {
        must(await sb.from("repair_tests").update({ started_at: new Date().toISOString() }).eq("play_uid", uid).is("started_at", null));
        row = await rowFor(sb, play, play.test_id, false);
      }
      return res.status(200).json(await full(sb, row));
    }
    if (b.action === "submit") {
      if (!row.started_at) return res.status(409).json({ error: "Not started" });
      if (!row.submitted_at) {
        const answers = {};
        row.question_ids.forEach((id) => { const a = b.answers && b.answers[id]; if (a != null && String(a).trim() !== "") answers[id] = String(a).slice(0, 60); });
        const result = R.grade({ chapters: row.chapters, questions: await questionsOf(sb, row), answers });
        must(await sb.from("repair_tests").update({ answers, result, submitted_at: new Date().toISOString() }).eq("play_uid", uid).is("submitted_at", null));
        row = await rowFor(sb, play, play.test_id, false);
      }
      return res.status(200).json(await full(sb, row));
    }
    return res.status(400).json({ error: "Bad action" });
  } catch (err) {
    console.error("repair", err && err.message);
    return res.status(500).json({ error: "Could not load the repair test" });
  }
}
