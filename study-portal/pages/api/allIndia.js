// /api/allIndia, the signed-in student's All-India rank for every mock of
// the calendar whose ranks are out (8 PM on its Sunday).
// → { results: { [no]: { players, rank, score } } }
const { getAuthUser } = require("@/lib/apiAuth");
const { createClient } = require("@supabase/supabase-js");
const { loadStructure, loadPlays, score } = require("@/lib/mockPlays");
const { ALL_INDIA, phaseOf, rankRows } = require("@/lib/allIndia");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const due = ALL_INDIA.filter((x) => phaseOf(x) === "done");
  if (!due.length) return res.status(200).json({ results: {} });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  const supabase = createClient(url, key);
  try {
    const results = {};
    await Promise.all(due.map(async (item) => {
      const st = await loadStructure(supabase, item.testId);
      if (!st) return;
      const rows = (await loadPlays(supabase, item.testId, "user,report,created_at")).map((p) => {
        try { return { user: p.user, at: p.created_at, score: score(st, p).total.score }; } catch (e) { return null; }
      }).filter(Boolean);
      results[item.no] = rankRows(item, rows, user.email);
    }));
    res.setHeader("Cache-Control", "private, max-age=300");
    return res.status(200).json({ results });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
