
import { getAuthUser, isAdminEmail } from "@/lib/apiAuth";
import { serversupabase } from "@/utils/supabaseClient";
import { notOpen } from "@/lib/mockAccess";
import { getContent } from "@/lib/mockContent";
import { allIndiaFor, phaseOf, rankMs } from "@/lib/allIndia";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const uid = String(req.query.uid || "");
  if (!uid) return res.status(400).json({ error: "uid is required" });

  const playP = serversupabase.from("mock_plays").select("id, user, test_id, report").eq("uid", uid).limit(1);
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });

  try {
    const { data, error } = await playP;
    if (error) throw new Error(error.message);
    const play = data && data[0];
    if (!play) return res.status(404).json({ error: "Result not found" });
    const own = String(play.user || "").toLowerCase() === String(user.email || "").toLowerCase();
    const admin = own ? false : await isAdminEmail(user.email).catch(() => false);
    if (!own && !admin) return res.status(403).json({ error: "Not your result" });
    if (!admin) {
      const { data: t } = await serversupabase.from("mock_test").select("config, start_time").eq("id", play.test_id).limit(1);
      if (t && t[0] && notOpen(t[0]) && !(await isAdminEmail(user.email).catch(() => false))) return res.status(403).json({ error: "This mock is not open yet" });
    }
    const ai = allIndiaFor(play.test_id);
    if (!admin && ai && phaseOf(ai) !== "done" && !(await isAdminEmail(user.email).catch(() => false))) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ held: true, opensAt: new Date(rankMs(ai)).toISOString() });
    }
    const content = await getContent(Number(play.test_id), !!admin);
    const answered = new Set((Array.isArray(play.report) ? play.report : []).map((r) => String(r && r.id)));
    return res.status(200).json({ ...content, questions: (content.questions || []).filter((q) => q.isActive !== false || answered.has(String(q.id))) });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Could not load result" });
  }
}
