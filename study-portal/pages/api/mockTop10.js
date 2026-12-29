const { getAuthUser, isAdminEmail } = require("@/lib/apiAuth");
const { createClient } = require("@supabase/supabase-js");
const { loadStructure, loadPlays, score, times } = require("@/lib/mockPlays");
const { buildTop10 } = require("@/lib/top10");
const { allIndiaFor, phaseOf, rankMs } = require("@/lib/allIndia");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const uid = String((req.query && req.query.uid) || "");
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return res.status(400).json({ error: "Bad uid" });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  const supabase = createClient(url, key);
  try {
    const { data: rows } = await supabase.from("mock_plays").select("uid,user,test_id,report,duration,created_at").eq("uid", uid).limit(1);
    const play = rows && rows[0];
    if (!play || !Array.isArray(play.report)) return res.status(404).json({ error: "Not found" });
    const owner = String(play.user || "").toLowerCase(), me = String(user.email || "").toLowerCase();
    if (owner !== me && !(await isAdminEmail(me))) return res.status(403).json({ error: "Not yours" });

    const testId = play.test_id && typeof play.test_id === "object" ? play.test_id.id : play.test_id;
    const ai = allIndiaFor(testId);
    if (ai && phaseOf(ai) !== "done") return res.status(200).json({ ready: false, opensAt: new Date(rankMs(ai)).toISOString() });

    const [{ data: tests }, st, plays] = await Promise.all([
      supabase.from("mock_test_slim").select("id,config").eq("id", testId).limit(1),
      loadStructure(supabase, testId),
      loadPlays(supabase, testId),
    ]);
    if (tests?.[0]?.config?.no_leaderboard) return res.status(200).json({ ready: false, hidden: true, have: 0 });
    if (!st) return res.status(200).json({ ready: false, have: 0 });
    const test = tests && tests[0];
    const best = new Map();
    for (const p of plays) {
      const k = String(p.user || "").toLowerCase();
      if (!k || k === owner) continue;
      let s; try { s = score(st, p); } catch (e) { continue; }
      const prev = best.get(k);
      if (!prev || s.total.score > prev.s.total.score) best.set(k, { user: k, s, p });
    }
    const others = [...best.values()].sort((a, b) => b.s.total.score - a.s.total.score);
    others.slice(0, 10).forEach((o) => { try { o.secTimes = times(st, o.p, test).secTimes; } catch (e) { /* no time shown */ } });
    let mt = null; try { mt = times(st, play, test); } catch (e) { /* no time shown */ }
    const out = buildTop10({ mine: score(st, play), mySecTimes: mt && mt.secTimes, myQTimes: mt && mt.qTimes, others, where: st.where });
    res.setHeader("Cache-Control", "private, max-age=120");
    return res.status(200).json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
