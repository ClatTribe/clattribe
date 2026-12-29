// ============================================================
// /api/explain, server-side Gemini proxy for AI Doubts.
// The API key lives only in Vercel env (GEMINI_API_KEY), never
// in the browser. Client sends the question context; we return
// a short Hinglish explanation.
// ============================================================

import { getAuthUser } from "@/lib/apiAuth";
import { serversupabase as sb } from "@/utils/supabaseClient";

// Google rotates model availability per account generation, so we
// ask the API which models THIS key can use and pick a flash-family
// text model. Cached per warm lambda; env GEMINI_MODEL overrides.
let cachedModels = null;
async function candidateModels(key) {
  if (process.env.GEMINI_MODEL) return [process.env.GEMINI_MODEL];
  if (cachedModels) return cachedModels;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}&pageSize=100`);
    const j = await r.json();
    const names = (j.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => String(m.name).replace("models/", ""))
      .filter((n) => !/embed|image|video|audio|tts|live|thinking|exp|preview/i.test(n));
    // flash family first (cheap/fast), newest version first, then the rest
    const flash = names.filter((n) => /flash/i.test(n)).sort().reverse();
    const rest = names.filter((n) => !/flash/i.test(n)).sort().reverse();
    const picked = [...flash, ...rest].slice(0, 4);
    console.log("gemini models for this key:", picked.join(", ") || "(none)");
    if (picked.length) cachedModels = picked;
    return picked.length ? picked : ["gemini-2.0-flash"];
  } catch (e) {
    return ["gemini-2.0-flash"];
  }
}

const DAILY = 10;
const norm = (h) => String(h == null ? "" : h).replace(/<[^>]*>/g, " ").replace(/&[a-z]+;|&#\d+;/gi, " ").toLowerCase().replace(/[^a-z0-9]+/g, "");
const arr = (o) => { if (typeof o === "string") { try { o = JSON.parse(o); } catch (e) { return null; } } return o; };

// ids: concept = id, own mistake = -id, past paper = -(1000000 + id), mock = -(2000000 + id)
async function ourCopy(id, email) {
  const [table, rid] = id > 0 ? ["questions", id] : id <= -2000000 ? ["mock_questions", -id - 2000000] : id <= -1000000 ? ["pyq_questions", -id - 1000000] : ["user_mistakes", -id];
  let q = sb.from(table).select("*").eq("id", rid);
  if (table === "user_mistakes") q = q.eq("user", email);
  const { data } = await q.limit(1);
  const r = data && data[0];
  if (!r) return null;
  const o = arr(r.options);
  const right = Array.isArray(o) ? o.filter((x) => x && (x.isCorrect || x.is_correct)).map((x) => x.title || x.text).join(", ") : (o && o.answer);
  return { texts: [`${r.title || ""} ${r.question || ""}`, r.question || ""].map(norm), right: norm(right || r.answer), options: Array.isArray(o) ? o.map((x) => norm(x.title || x.text)) : [] };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const user = await getAuthUser(req);
  if (!user?.email) return res.status(401).json({ error: "Sign in required" });
  const key = process.env.GEMINI_API_KEY;

  const { question, options, correct, lang } = req.body || {};
  let { picked } = req.body || {};
  if (!question || typeof question !== "string" || question.length > 6000 || String(options || "").length > 4000 || String(correct || "").length > 1000 || String(picked || "").length > 1000) {
    return res.status(400).json({ error: "bad question" });
  }
  const id = Number.isSafeInteger(Number(req.body.question_id)) ? Number(req.body.question_id) : 0;
  let shared = false;
  if (id) {
    const own = await ourCopy(id, user.email).catch(() => null);
    const mine = norm(question);
    shared = !!own && mine.length >= 15 && !!own.right && norm(correct) === own.right && own.texts.some((t) => t === mine || (question.length >= 5800 && t.startsWith(mine)));
    if (shared) {
      const { data: got } = await sb.from("doubt_explanations").select("explanation").eq("question_id", id).limit(1);
      if (got && got[0] && got[0].explanation) return res.status(200).json({ explanation: got[0].explanation, cached: true });
      const sent = String(options || "").split(" | ").map((x) => norm(x.replace(/^[A-F]\. /, "")));
      if (own.options.length && sent.join("|") !== own.options.join("|")) shared = false;
      if (picked && own.options.length && !own.options.includes(norm(picked))) picked = null;
      if (picked && !own.options.length) picked = String(picked).slice(0, 40);
    }
  }
  const day = new Date(Math.floor((Date.now() + 19800000) / 86400000) * 86400000 - 19800000).toISOString(); // midnight IST
  const { count } = await sb.from("doubt_requests").select("id", { count: "exact", head: true }).eq("user", user.email).gte("created_at", day);
  if ((count || 0) >= DAILY) return res.status(429).json({ error: "limit" });
  if (!key) return res.status(503).json({ error: "off" }); // no GEMINI_API_KEY: only saved explanations work

  // Language follows the portal's हिं/EN toggle (client sends lang; default
  // stays Hinglish so older cached clients behave as before).
  const inEnglish = lang === "en";
  const prompt = [
    "You are a friendly CLAT coach at CLATutor explaining to a Class 11/12 student.",
    inEnglish
      ? "Explain in simple, everyday English why the correct answer is what it is."
      : "Explain in simple Hinglish (Hindi-English mix, Roman script) why the correct answer is what it is.",
    inEnglish
      ? "Structure: 1) one-line direct answer, 2) step-by-step solution in 3-6 short lines, 3) one 'thing to remember' (the trap or shortcut)."
      : "Structure: 1) one-line seedha jawab, 2) step-by-step solution in 3-6 short lines, 3) one 'yaad rakhne wali baat' (the trap or shortcut).",
    "Keep it under 180 words. No markdown headings, no LaTeX, plain text, simple language.",
    "Write like a real teacher talking, not like an AI. Hard rules: never use em dashes (-) or hyphens as sentence breaks, no bullet points, no dramatic one-liners, no phrases like 'let's dive in' or 'the key insight'. Use short plain sentences a teacher would actually say.",
    "",
    `QUESTION (may contain HTML, ignore tags): ${question}`,
    options ? `OPTIONS: ${options}` : "",
    correct ? `CORRECT ANSWER: ${correct}` : "",
    picked ? `STUDENT PICKED (wrong): ${picked}` : "",
  ].join("\n");

  try {
    const models = await candidateModels(key);
    for (const model of models) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
          }),
        }
      );
      const j = await r.json();
      const text = j?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
      if (r.ok && text) {
        console.log("gemini ok via", model);
        await sb.from("doubt_requests").insert({ user: user.email, question_id: id || null });
        if (shared) await sb.from("doubt_explanations").insert({ question_id: id, explanation: text.trim() });
        return res.status(200).json({ explanation: text.trim() });
      }
      // never pass upstream error text through, it can contain the key
      console.error("gemini error on", model, ":", j?.error?.status, j?.error?.message?.slice(0, 80));
    }
    return res.status(502).json({ error: "no explanation generated" });
  } catch (e) {
    return res.status(502).json({ error: "gemini unreachable" });
  }
}
