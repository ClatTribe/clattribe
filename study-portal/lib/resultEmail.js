const { SITE_URL } = require("./brand");
const { allIndiaFor, phaseOf } = require("./allIndia");

const WINDOW_MS = 30 * 60 * 1000, HOURLY_CAP = 100;
const DEMO = "demo@example.com"; // lib/demo.js
const UID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const done = new Set();

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function resultMail({ play, title, ranksTonight }) {
  const mock = String(title || "your mock").replace(/\s+/g, " ").trim();
  const full = String(play.name || "").trim();
  const first = full && !full.includes("@") ? full.split(/\s+/)[0].slice(0, 30) : "";
  const hasScore = Number.isFinite(play.score) && Number(play.max_marks) > 0;
  const line = hasScore
    ? `<p style="font-size:15px;line-height:1.6;margin:0 0 6px">Your score</p><p style="font-family:Poppins,Arial,sans-serif;font-size:34px;line-height:1.1;color:#7A5C00;margin:0 0 8px">${play.score} <span style="font-size:18px;color:#746E64">of ${play.max_marks}</span></p>${Number.isFinite(play.correct) && Number.isFinite(play.attempted) ? `<p style="font-size:15px;line-height:1.6;margin:0 0 14px">${play.correct} right out of ${play.attempted} attempted.</p>` : ""}`
    : "";
  return {
    subject: `Your result: ${mock}`,
    html: `<div style="background:#F6F6F6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0A0A0A"><div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #FFF0A8;border-radius:14px;padding:26px 24px"><div style="font-size:13px;color:#7A5C00;font-weight:bold">CLATutor</div><h1 style="font-family:Poppins,Arial,sans-serif;font-size:23px;line-height:1.3;margin:10px 0 14px">${first ? `${esc(first)}, your` : "Your"} result for ${esc(mock)} is ready</h1>${line}<p style="font-size:15px;line-height:1.6;margin:0 0 20px">${ranksTonight ? "Your report, the solutions and All-India ranks open at 8:00 PM today, and stay open after that." : "Your report shows where the marks went, with a solution for every question."}</p><a href="${SITE_URL}/mock/analytics/${play.uid}" style="display:inline-block;background:#FFCC00;color:#fff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:999px">See my report</a><p style="font-size:12.5px;line-height:1.6;color:#746E64;margin:22px 0 0">You are getting this because you finished this test on CLATutor study portal.</p></div></div>`,
  };
}

async function sendResultEmail({ sb, uid, sendMail, from, now }) {
  const t = now == null ? Date.now() : new Date(now).getTime();
  const id = String(uid || "").toLowerCase();
  if (!UID.test(id)) return { status: 400, error: "Bad uid" };
  if (done.has(id)) return { status: 200, skipped: "already sent" };
  const { data: play, error } = await sb.from("mock_plays").select("uid,user,name,test_id,score,max_marks,correct,attempted,created_at").eq("uid", id).maybeSingle();
  if (error) return { status: 500, error: "Could not read the attempt" };
  if (!play) return { status: 404, error: "Not found" };
  if (t - new Date(play.created_at).getTime() > WINDOW_MS) return { status: 200, skipped: "old attempt" };
  const to = String(play.user || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || to === DEMO || to.endsWith("@example.com")) return { status: 200, skipped: "no mail for this account" };
  const { count } = await sb.from("mock_plays").select("id", { count: "exact", head: true }).gte("created_at", new Date(t - 3600 * 1000).toISOString());
  if (count > HOURLY_CAP) return { status: 200, skipped: "hourly limit" };
  const { data: test } = await sb.from("mock_test_slim").select("title").eq("id", play.test_id).maybeSingle();
  const ai = allIndiaFor(play.test_id);
  done.add(id);
  try {
    await sendMail({ from, to, ...resultMail({ play, title: test && test.title, ranksTonight: !!ai && phaseOf(ai, t) === "open" }) });
    return { status: 200, sent: true };
  } catch (e) {
    done.delete(id);
    return { status: 500, error: "Email could not be sent" };
  }
}

module.exports = { sendResultEmail, resultMail, HOURLY_CAP };
