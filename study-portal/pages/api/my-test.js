// ============================================================
// /api/my-test, "Make My Test", the student's own test.
//   GET  ?home=1            → topics, limits and past tests
//   GET  ?stats=1           → right and total by topic, weakest topics
//   GET  ?list=1            → past tests only (History page)
//   GET  ?id=<test>         → one test: ready / started / done
//   POST { action:"create", config }        → new test
//   POST { action:"again", id }             → new test from the wrong and left ones
//   POST { action:"start", id }             → questions, never the answers
//   POST { action:"submit", id, answers, times } → marked here, then solutions
// On submit, wrong answers reach the Mistake Vault: past paper ones through
// pyq_attempts, concept ones through get_my_mistakes (sql/my-tests.sql).
// Tables practice_pool / practice_tests are service-role only.
// ============================================================
const { getAuthUser, isAdminEmail } = require("@/lib/apiAuth");
const { createClient } = require("@supabase/supabase-js");
const { isDemoEmail } = require("@/lib/demo");
const B = require("@/lib/bankPicker");
const R = require("@/lib/repair");
const M = require("@/lib/myTest");

const UID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const must = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
const COLS = { c: ["questions", "id,question,questionimage,options,explanation,explanationimage,isActive"], p: ["pyq_questions", "id,question,options,answer,answer_type,file_url,file_type,explanation,exam,year"] };
const istDay = (d = new Date()) => new Date(d.getTime() + 19800000).toISOString().slice(0, 10);
const dayStart = () => new Date(`${istDay()}T00:00:00+05:30`).toISOString();

let topicCache = { at: 0, rows: [] };
async function topicList(sb) {
  if (Date.now() - topicCache.at > 600000 || !topicCache.rows.length) topicCache = { at: Date.now(), rows: must(await sb.rpc("practice_counts")) || [] };
  return topicCache.rows;
}
const nameMap = async (sb) => new Map((await topicList(sb)).map((t) => [Number(t.id), M.shortName(t)]));

async function isPaid(sb, email) {
  if (isDemoEmail(email)) return false;
  const r = await sb.from("enrollments").select("id", { count: "exact", head: true }).eq("email", email).or("is_expired.is.null,is_expired.eq.false"); // an ended course = free
  if (r.error) throw new Error(r.error.message);
  return (r.count || 0) > 0 || (await isAdminEmail(email));
}

// live text of the questions, key → checked shape
async function load(sb, items) {
  const out = new Map();
  await Promise.all(["c", "p"].map(async (s) => {
    const ids = items.filter((i) => i.k[0] === s).map((i) => Number(i.k.slice(1)));
    if (!ids.length) return;
    (must(await sb.from(COLS[s][0]).select(COLS[s][1]).in("id", ids)) || []).forEach((row) => {
      const q = B.toQuestion(row, COLS[s][0]);
      if (q) out.set(s + row.id, { ...q, source: s === "p" ? B.paperName(row) : "Concept question" });
    });
  }));
  return out;
}
const opts = (q) => (q.type === "options" ? q.options.map((o) => ({ title: M.plainOption(o.title), ...(o.image ? { image: o.image } : {}) })) : null);

const summary = (t) => {
  const r = t.result || {};
  return {
    id: t.id, title: t.title, at: t.submitted_at || t.started_at || t.created_at, count: (t.items || []).length, seconds: t.seconds,
    state: t.submitted_at ? "done" : t.started_at ? "started" : "ready",
    ...(t.submitted_at ? { score: r.score, max: r.max, right: r.right, wrong: r.wrong, left: r.left, spent: r.spent || null } : {}),
  };
};
async function myTests(sb, email, n = 60) {
  return (must(await sb.from("practice_tests").select("id,title,items,seconds,started_at,submitted_at,created_at,result").eq("email", email).not("started_at", "is", null).order("created_at", { ascending: false }).limit(n)) || []).map(summary);
}

async function full(sb, t, paid) {
  const names = await nameMap(sb);
  const s = summary(t), marks = M.marksFor(t.config);
  const base = { ...s, marks, exam: t.config.time === "exam" ? (M.EXAMS[t.config.exam] || {}).name : null, free: t.free };
  const shell = t.items.map((i) => ({ id: i.k, type: i.y, section: M.sectionOf(i.t), topic: names.get(Number(i.t)) || "", level: M.LEVEL_NAME[i.l] || "" }));
  if (s.state === "ready") return { ...base, questions: shell };
  const qs = await load(sb, t.items);
  if (s.state === "started") {
    return {
      ...base, now: new Date().toISOString(), endsAt: t.seconds ? new Date(new Date(t.started_at).getTime() + t.seconds * 1000).toISOString() : null, startedAt: t.started_at,
      questions: shell.filter((x) => qs.has(x.id)).map((x) => { const q = qs.get(x.id); return { ...x, question: x.id[0] === "c" ? R.cleanHtml(q.question) : q.question, questionimage: q.questionimage || null, options: opts(q) }; }),
    };
  }
  const v = (t.result || {}).verdicts || {};
  // a free test opens the solutions of the first few questions that went wrong or were left
  const locked = t.free && !paid;
  const open = new Set([...shell.filter((x) => v[x.id] !== true), ...shell].slice(0, M.FREE.solutions).map((x) => x.id));
  const res = t.result || {};
  const row = (id, r, name) => ({ id, name, right: r.right, wrong: r.wrong, total: r.total, secs: r.secs });
  return {
    ...base, added: t.config.added || null, locked, openSolutions: locked ? M.FREE.solutions : null,
    topics: Object.entries(res.topics || {}).map(([id, r]) => ({ ...row(Number(id), r, names.get(Number(id)) || "Topic") })).sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total),
    levels: ["easy", "moderate", "hard"].filter((l) => (res.levels || {})[l]).map((l) => row(l, res.levels[l], M.LEVEL_NAME[l])),
    questions: shell.map((x) => {
      const q = qs.get(x.id), show = !locked || open.has(x.id), a = (t.answers || {})[x.id] ?? null;
      if (!q) return { ...x, gone: true, verdict: v[x.id] ?? null };
      return {
        ...x, source: q.source, question: x.id[0] === "c" ? R.cleanHtml(q.question) : q.question, questionimage: q.questionimage || null, options: opts(q), answer: a, verdict: v[x.id] ?? null, secs: Number((t.times || {})[x.id]) || 0,
        ...(show ? { right: q.type === "options" ? q.options.findIndex((o) => o.isCorrect) + 1 : q.options.answer, solution: x.id[0] === "c" ? R.cleanHtml(q.explanation) : B.pyqHtml(q.explanation), solutionimage: q.explanationimage || null } : { closed: true }),
      };
    }),
  };
}

async function save(sb, email, cfg, items, free, title) {
  return must(await sb.from("practice_tests").insert({ email, title, config: cfg, items, seconds: M.timeFor(cfg, items), free }).select("id").single()).id;
}

export default async function handler(req, res) {
  const user = await getAuthUser(req);
  if (!user || !user.email) return res.status(401).json({ error: "Unauthorized" });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  const sb = createClient(url, key), me = String(user.email).toLowerCase();
  res.setHeader("Cache-Control", "no-store");
  if (!M.OPEN_FOR_STUDENTS && !(await isAdminEmail(me))) return res.status(req.query.list ? 200 : 403).json(req.query.list ? { tests: [] } : { error: "closed" });
  const mine = async (id) => (UID.test(String(id || "")) ? must(await sb.from("practice_tests").select("*").eq("id", id).eq("email", me).maybeSingle()) : null);
  const usedToday = async () => (must(await sb.from("practice_tests").select("id").eq("email", me).gte("started_at", dayStart()).limit(M.FREE.perDay)) || []).length >= M.FREE.perDay;
  try {
    if (req.method === "GET") {
      if (req.query.list) return res.status(200).json({ tests: await myTests(sb, me) });
      if (req.query.stats) {
        const [rows, list] = [must(await sb.rpc("practice_topic_stats", { p_email: me })) || [], await topicList(sb)];
        return res.status(200).json({ stats: rows.map((r) => ({ id: Number(r.topic_id), att: Number(r.attempted), ok: Number(r.correct) })), weak: M.weakTopics(rows, list.map((t) => t.id)) });
      }
      if (req.query.home) {
        const [paid, topics, tests] = await Promise.all([isPaid(sb, me), topicList(sb), myTests(sb, me)]);
        return res.status(200).json({ paid, limits: M.FREE, usedToday: paid ? false : await usedToday(), topics: topics.map((t) => ({ id: Number(t.id), sec: t.sec, name: M.shortName(t), group: M.groupOf(t.id) })), tests });
      }
      const t = await mine(req.query.id);
      if (!t) return res.status(404).json({ error: "Not found" });
      return res.status(200).json(await full(sb, t, t.free && t.submitted_at ? await isPaid(sb, me) : true));
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const b = req.body || {};

    if (b.action === "create" || b.action === "again") {
      const paid = await isPaid(sb, me);
      if (!paid && (await usedToday())) return res.status(403).json({ error: "limit" });
      const names = await nameMap(sb);
      if (b.action === "again") {
        const old = await mine(b.id);
        if (!old || !old.submitted_at) return res.status(404).json({ error: "Not found" });
        if (!paid) return res.status(403).json({ error: "paid" });
        const v = (old.result || {}).verdicts || {}, items = old.items.filter((i) => v[i.k] !== true);
        if (!items.length) return res.status(409).json({ error: "none" });
        return res.status(200).json({ id: await save(sb, me, { ...old.config, added: null }, items, false, `Mistakes: ${String(old.title).replace(/^Mistakes: /, "").slice(0, 80)}`), count: items.length });
      }
      const cfg = M.cleanConfig(b.config, { paid }), ids = [...names.keys()];
      cfg.topics = cfg.topics.filter((t) => names.has(t));
      const asked = M.askedTopics(cfg, ids), seed = `${me}${Date.now()}${Math.random()}`;
      const read = async (list) => must(await sb.rpc("practice_candidates", { p_email: me, p_topics: list, p_past: false })) || [];
      let cands = await read(asked);
      // the test is always full: with too few new questions, the other topics of the same subjects help out
      if (cands.filter((c) => !c.s).length < cfg.count + 5) { const secs = new Set(asked.map(M.sectionOf)), more = ids.filter((t) => secs.has(M.sectionOf(t)) && !asked.includes(t)); if (more.length) cands = [...cands, ...(await read(more))]; }
      // a question that was hidden or lost its solution since the pool was made is replaced here
      let p = M.pick(cands, cfg, seed, asked);
      const okay = new Map();
      for (let n = 0; n < 3; n += 1) {
        const fresh = p.items.filter((i) => !okay.has(i.k)), got = await load(sb, fresh), gone = new Set(fresh.filter((i) => !got.has(i.k)).map((i) => i.k));
        got.forEach((q, k) => okay.set(k, q));
        if (!gone.size) break;
        cands = cands.filter((c) => !gone.has(c.k)); p = M.pick(cands, cfg, seed, asked);
      }
      const items = p.items.filter((i) => okay.has(i.k));
      if (!items.length) throw new Error("no questions in the pool");
      return res.status(200).json({ id: await save(sb, me, { ...cfg, added: p.added }, items, !paid, M.titleFor(M.partNames(cfg, (t) => names.get(Number(t))))), count: items.length });
    }

    let t = await mine(b.id);
    if (!t) return res.status(404).json({ error: "Not found" });
    if (b.action === "start") {
      if (!t.started_at) {
        if (t.free && !(await isPaid(sb, me)) && (await usedToday())) return res.status(403).json({ error: "limit" });
        must(await sb.from("practice_tests").update({ started_at: new Date().toISOString() }).eq("id", t.id).is("started_at", null));
        t = await mine(b.id);
      }
      return res.status(200).json(await full(sb, t, true));
    }
    if (b.action === "submit") {
      if (!t.started_at) return res.status(409).json({ error: "Not started" });
      if (!t.submitted_at) {
        const answers = {}, times = {}, now = Date.now(), began = new Date(t.started_at).getTime();
        const spent = Math.max(0, Math.round(Math.min(now - began, t.seconds ? t.seconds * 1000 : now - began) / 1000));
        t.items.forEach(({ k }) => {
          const a = b.answers && b.answers[k], s = Number(b.times && b.times[k]);
          if (a != null && String(a).trim() !== "") answers[k] = String(a).slice(0, 40);
          if (s > 0) times[k] = Math.min(Math.round(s), 3600);
        });
        const result = { ...M.grade({ items: t.items, questions: await load(sb, t.items), answers, times, marks: M.marksFor(t.config) }), spent };
        const won = must(await sb.from("practice_tests").update({ answers, times, result, submitted_at: new Date(now).toISOString() }).eq("id", t.id).is("submitted_at", null).select("id")) || [];
        if (won.length) {
          // the marks are safe; what follows must never fail the submit
          try {
            const pyq = t.items.filter((i) => i.k[0] === "p" && result.verdicts[i.k] !== null).map((i) => ({ user: me, question_id: Number(i.k.slice(1)), created_at: new Date(now).toISOString(), result: result.verdicts[i.k] ? "right" : "wrong" }));
            if (pyq.length) must(await sb.from("pyq_attempts").insert(pyq));
          } catch (e) { console.error("my-test vault:", e.message); }
          try {
            // XP like any other practice, twice a day at most and only for an honest try
            if (result.total >= 10 && (result.right + result.wrong) / result.total >= 0.6) {
              const today = must(await sb.from("trainer_runs").select("id").eq("user", me).eq("trainer", "my-test").gte("created_at", dayStart()).limit(2)) || [];
              if (today.length < 2) must(await sb.from("trainer_runs").insert({ user: me, trainer: "my-test", score: result.right, details: { test: t.id, total: result.total } }));
            }
          } catch (e) { console.error("my-test xp:", e.message); }
        }
        t = await mine(b.id);
      }
      return res.status(200).json(await full(sb, t, t.free ? await isPaid(sb, me) : true));
    }
    return res.status(400).json({ error: "Bad action" });
  } catch (err) {
    console.error("my-test", err && err.message);
    return res.status(500).json({ error: "Could not open the test" });
  }
}
