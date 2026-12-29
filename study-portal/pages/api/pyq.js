import { getAuthUser } from "@/lib/apiAuth";
import { serversupabase as sb } from "@/utils/supabaseClient";

const parse = (o) => { if (typeof o !== "string") return o; try { return JSON.parse(o); } catch (e) { return null; } };
const has = (v) => String(v || "").replace(/<[^>]*>|&nbsp;/g, "").trim() !== "" || /<(img|iframe|video)/i.test(String(v || ""));
export const hidePyq = ({ answer, explanation, options, verified, ...q }) => {
  const o = parse(options);
  return { ...q, options: Array.isArray(o) ? o.map(({ is_correct, isCorrect, ...x }) => x) : null, locked: true, has_answer: has(answer), has_explanation: has(explanation) };
};
async function all(build) { // the database gives at most 1000 rows a time
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build().order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...data);
    if (data.length < 1000) return out;
  }
}

export default async function handler(req, res) {
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });
  try {
    if (req.method === "GET" && req.query.meta) {
      return res.status(200).json({ rows: await all(() => sb.from("pyq_questions").select("id,exam,year")) });
    }
    if (req.method === "GET" && req.query.exam) {
      const rows = await all(() => sb.from("pyq_questions").select("*").eq("exam", String(req.query.exam)));
      return res.status(200).json({ questions: rows.map(hidePyq) });
    }
    if (req.method === "POST") {
      const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter(Number.isFinite).slice(0, 20);
      if (!ids.length) return res.status(400).json({ error: "ids are required" });
      const { data, error } = await sb.from("pyq_questions").select("*").in("id", ids);
      if (error) throw new Error(error.message);
      return res.status(200).json({ questions: data });
    }
    return res.status(400).json({ error: "Unknown request" });
  } catch (e) {
    return res.status(500).json({ error: "Could not load past papers" });
  }
}
