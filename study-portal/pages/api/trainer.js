import { getAuthUser } from "@/lib/apiAuth";
import { serversupabase as sb } from "@/utils/supabaseClient";
import { istDay, istDayStartISO, istDateKey } from "@/lib/rotation";
import { setFor, sosForDay, hideSet, hideDeck, markSet, archiveSet, archiveList } from "@/lib/trainerSets";
import { hideAnswers } from "@/lib/hideAnswers";
import { effectiveRate } from "@/lib/gulpPending";

const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const lastRun = async (email, trainer, fromDay, toDay) => {
  const rows = must(await sb.from("trainer_runs").select("id, created_at, score, details").eq("user", email).eq("trainer", trainer)
    .gte("created_at", istDayStartISO(fromDay)).lt("created_at", istDayStartISO(toDay + 1)).order("created_at", { ascending: false }).limit(1));
  return rows && rows[0] ? rows[0] : null;
};
const save = async (email, trainer, score, details, report, at) =>
  must(await sb.from("trainer_runs").insert({ user: email, trainer, score, details: { ...details, report }, ...(at ? { created_at: at } : {}) }).select("id, created_at, score, details"))[0];
const usable = (rows) => (rows || []).filter((q) => Array.isArray(q.options) && q.options.length >= 2 && (q.title || q.question));
const fullQ = (q) => ({ ...hideAnswers(q), options: q.options.map((o) => ({ title: o.title, image: o.image || undefined, isCorrect: !!o.isCorrect })), explanation: q.explanation });
const quizFor = async (day, today) => {
  if (day === today) return usable(must(await sb.rpc("get_daily_quiz"))).slice(0, 10);
  const rows = must(await sb.from("daily_quiz_calendar").select("question_id, slot").eq("day", istDateKey(day)).order("slot"));
  const qs = must(await sb.from("questions").select("*").in("id", rows.map((r) => r.question_id)));
  return usable(rows.map((r) => qs.find((q) => q.id === r.question_id)).filter((q) => q && q.isActive !== false)).slice(0, 10);
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });
  res.setHeader("Cache-Control", "no-store");
  const email = user.email, b = req.body || {}, kind = String(b.kind || ""), today = istDay();
  // opened before midnight, handed in after it (up to 3 hours): it still counts for the day it was opened
  const late = b.op !== "open" && Number(b.day) === today - 1 && Date.now() - Date.parse(istDayStartISO(today)) < 3 * 3600 * 1000;
  const day = late ? today - 1 : today, at = late ? new Date(Date.parse(istDayStartISO(today)) - 1000).toISOString() : null;
  const secs = Math.min(86400, Math.max(0, Math.round(Number(b.seconds) || 0)));
  const picks = b.picks && typeof b.picks === "object" ? b.picks : {};
  try {
    if (kind === "daily-quiz" && (b.op === "open" || b.op === "finish")) {
      const [qs, old] = await Promise.all([quizFor(day, today), lastRun(email, "daily-quiz", day, day)]);
      if (b.op === "open" || old) return res.status(200).json({ day, set: { questions: old ? qs.map(fullQ) : qs.map(hideAnswers) }, run: old });
      if (qs.length < 3) return res.status(503).json({ error: "Quiz not ready" });
      const items = qs.map((q, i) => ({ id: q.id, picked: Number.isInteger(picks[i]) ? picks[i] : null }));
      const score = items.reduce((n, it, i) => n + (it.picked != null && qs[i].options[it.picked] && qs[i].options[it.picked].isCorrect ? 1 : 0), 0);
      const run = await save(email, "daily-quiz", score, { total: qs.length }, { v: 1, date: istDateKey(day), score, total: qs.length, items }, at);
      return res.status(200).json({ day, set: { questions: qs.map(fullQ) }, run });
    }

    if ((kind === "daily-rc" || kind === "weekly-di") && (b.op === "open" || b.op === "finish")) {
      const { set, from, week } = setFor(kind, day);
      if (!set) return res.status(503).json({ error: "Coming soon" }); // no batch loaded yet
      const old = await lastRun(email, kind, from, day);
      if (b.op === "open" || old) return res.status(200).json({ day, set: old ? set : hideSet(set), run: old });
      const score = markSet(set, picks), total = set.questions.length;
      const items = set.questions.map((_, i) => ({ i, picked: picks[i] == null ? null : picks[i] }));
      const rc = kind === "daily-rc";
      const run = await save(email, kind, score, { [rc ? "rc_id" : "set_id"]: set.id, seconds: secs },
        { v: 1, ...(rc ? { day, rc_id: set.id } : { week, set_id: set.id }), score, seconds: secs, items }, at);
      // Gulp Protocol reads the same passage: one set of answers saves both runs, once a day
      const wpm = Math.round(Number(b.gulp && b.gulp.avg_wpm) || 0);
      if (rc && wpm > 0 && wpm <= 1000 && !(await lastRun(email, "gulp-protocol", day, day))) {
        const eff = effectiveRate(wpm, score, total), d = { rc_id: set.id, avg_wpm: wpm, comprehension: Math.round((100 * score) / total) };
        await save(email, "gulp-protocol", eff, d, { v: 2, date: istDateKey(day), ...d, score: eff }, at);
      }
      return res.status(200).json({ day, set, run });
    }

    if (b.op === "open" && kind === "skip-or-solve") {
      if (!sosForDay(day).length) return res.status(503).json({ error: "Coming soon" });
      const deck = sosForDay(day), old = await lastRun(email, kind, day, day);
      return res.status(200).json({ day, set: { items: old ? deck : hideDeck(deck) }, run: old });
    }
    if (b.op === "call") {
      const item = [...sosForDay(today), ...sosForDay(today - 1)].find((x) => x.id === b.id);
      if (!item) return res.status(404).json({ error: "Not in today's run" });
      return res.status(200).json({ kind: item.kind, why: item.why });
    }

    if (b.op === "archive") {
      if (!b.id) return res.status(200).json({ list: archiveList() });
      const s = archiveSet(String(b.id));
      if (!s) return res.status(404).json({ error: "Set not found" });
      return res.status(200).json({ day, set: b.picks ? s : hideSet(s) });
    }

    return res.status(400).json({ error: "Unknown request" });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Could not load" });
  }
}
