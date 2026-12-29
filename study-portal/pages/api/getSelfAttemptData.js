import { getAuthUser, isAdminEmail } from "@/lib/apiAuth";
import { serversupabase as sb } from "@/utils/supabaseClient";
import { hideAnswers } from "@/lib/hideAnswers";
import { scoreConceptPlay } from "@/lib/scoring";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  const { test_uid, report, finish } = req.body || {};
  if (!test_uid) return res.status(400).json({ error: "Missing test" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });
  try {
    const [tRes, enr, admin] = await Promise.all([
      sb.from("self_learning_tests").select("uuid, level_id(*)").eq("uuid", String(test_uid)).limit(1),
      sb.from("enrollments").select("course").eq("email", user.email).limit(1),
      isAdminEmail(user.email).catch(() => false),
    ]);
    if (tRes.error) throw new Error(tRes.error.message);
    const parent = tRes.data && tRes.data[0] && tRes.data[0].level_id;
    if (!parent) return res.status(404).json({ error: "Not found" });
    if (!admin && !(enr.data || []).length && parent.demo !== true) return res.status(403).json({ error: "Not available on your plan" });
    const { data, error } = await sb.from("questions").select("*").eq("parent", parent.id).order("seq", { ascending: true });
    if (error) throw new Error(error.message);
    const qs = (data || []).filter((q) => q.isActive !== false);
    if (!finish) return res.status(200).json({ parent, questions: qs.map((q) => ({ ...hideAnswers(q), hint: q.hint })) });

    const clean = (Array.isArray(report) ? report : []).slice(0, 300).map(({ isCorrect, ...r }) => r);
    const { verdictById } = scoreConceptPlay(qs, clean, null);
    const marked = clean.map((r) => (typeof verdictById[String(r.id)] === "boolean" ? { ...r, isCorrect: verdictById[String(r.id)] } : r));
    const saved = await sb.from("self_learning_attempts").insert({ user: user.email, test_uid, report: marked }).select("id");
    if (saved.error && saved.error.code !== "23505") throw new Error(saved.error.message);
    return res.status(200).json({ parent, questions: qs, report: marked, again: !!saved.error });
  } catch (e) {
    return res.status(500).json({ error: "Could not load the test" });
  }
}
