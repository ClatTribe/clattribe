// /api/cron/mockReminders, called by the Supabase pg_cron job
// "mock-reminders" (header x-cron-token = app_secrets.cron_token), around
// 10 AM and 7 PM IST. Does nothing unless an All-India mock is near.
const crypto = require("crypto");
const { svc } = require("@/lib/webPush");
const { createAndPush } = require("@/lib/notify");
const { getTransporter, getFromAddress } = require("@/lib/emailTransporter");
const { runMockReminders } = require("@/lib/mockReminders");

function same(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const sb = svc();
  if (!sb) return res.status(500).json({ error: "Server not configured" });
  let ok = same(req.headers["x-health-key"], process.env.SUPABASE_SERVICE_KEY);
  if (!ok && req.headers["x-cron-token"]) {
    const { data } = await sb.from("app_secrets").select("value").eq("name", "cron_token").maybeSingle();
    ok = !!data && same(req.headers["x-cron-token"], data.value);
  }
  if (!ok) return res.status(401).json({ error: "Unauthorized" });
  try {
    const out = await runMockReminders({ sb, createAndPush, from: getFromAddress(), sendMail: (m) => getTransporter().sendMail(m) });
    return res.status(200).json(out);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 200) });
  }
}
