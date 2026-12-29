import { getAuthUser } from "@/lib/apiAuth";
import { serversupabase as sb } from "@/utils/supabaseClient";
import { openConcept } from "@/lib/conceptAccess";
import { scoreConceptPlay, chosenIndex, parseOptions, normType } from "@/lib/scoring";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { uuid, report, duration } = req.body || {};
  if (!uuid || !Array.isArray(report)) return res.status(400).json({ error: "uuid and report are required" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });
  try {
    const { status, error, level } = await openConcept(String(uuid), user);
    if (error) return res.status(status).json({ error });
    const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
    const [qRes, old] = await Promise.all([
      sb.from("questions").select("id,type,options,isActive").eq("parent", level.id),
      sb.from("plays").select("uid").eq("user", user.email).eq("test_uuid", level.uuid).gte("created_at", since).order("created_at", { ascending: false }).limit(1),
    ]);
    if (qRes.error) throw new Error(qRes.error.message);
    if (old.data && old.data[0]) return res.status(200).json({ uid: old.data[0].uid, duplicate: true });

    const byId = new Map((qRes.data || []).map((q) => [String(q.id), q]));
    const clean = report.slice(0, 500).filter((r) => r && byId.has(String(r.id))).map(({ isCorrect, ...r }) => r);
    const scored = scoreConceptPlay((qRes.data || []).filter((q) => q.isActive !== false), clean, null);
    const marked = clean.map((r) => {
      const v = scored.verdictById[String(r.id)];
      if (v !== true && v !== false) return r;
      const q = byId.get(String(r.id));
      const i = normType(q.type) === "input" ? null : chosenIndex(q, r);
      const opts = parseOptions(q.options);
      return { ...r, isCorrect: v, ...(i != null && opts[i] ? { answer: opts[i].title || "" } : {}) };
    });
    const row = { user: user.email, name: user.user_metadata?.full_name || null, test_uuid: level.uuid, report: marked, score: scored.score, duration: Number.isFinite(Number(duration)) && duration != null ? Math.round(Number(duration)) : null };
    const { data, error: insErr } = await sb.from("plays").insert(row).select("uid");
    if (insErr) throw new Error(insErr.message);
    return res.status(200).json({ uid: data[0].uid });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Could not save the test" });
  }
}
