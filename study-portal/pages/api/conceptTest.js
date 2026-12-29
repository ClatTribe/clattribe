import { getAuthUser } from "@/lib/apiAuth";
import { serversupabase } from "@/utils/supabaseClient";
import { openConcept } from "@/lib/conceptAccess";
import { hideAnswers } from "@/lib/hideAnswers";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const uuid = String(req.query.uuid || "").trim();
  if (!uuid) return res.status(400).json({ error: "uuid is required" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });
  try {
    const { status, error, level, admin } = await openConcept(uuid, user);
    if (error) return res.status(status).json({ error });
    const { data, error: qErr } = await serversupabase.from("questions").select("*").eq("parent", level.id).order("seq", { ascending: true });
    if (qErr) throw new Error(qErr.message);
    const live = (data || []).filter((q) => q.isActive !== false);
    return res.status(200).json({ level, questions: admin ? live : live.map((q) => ({ ...hideAnswers(q), hint: q.hint })) });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Could not load test" });
  }
}
