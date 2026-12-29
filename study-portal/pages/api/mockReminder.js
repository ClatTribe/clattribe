// /api/mockReminder, "Remind me" on the All-India mock calendar.
// GET → { email, by_email, by_push }   POST { by_email?, by_push? } → same
// One choice per student, for every All-India mock. Sent by /api/cron/mockReminders.
const { getAuthUser } = require("@/lib/apiAuth");
const { svc } = require("@/lib/webPush");

export default async function handler(req, res) {
  const user = await getAuthUser(req);
  if (!user?.email) return res.status(401).json({ error: "Unauthorized" });
  const sb = svc();
  if (!sb) return res.status(500).json({ error: "Server not configured" });
  const email = user.email.toLowerCase();
  res.setHeader("Cache-Control", "no-store");
  try {
    const { data: row, error } = await sb.from("mock_reminders").select("by_email,by_push").eq("email", email).maybeSingle();
    if (error) return res.status(500).json({ error: "Could not read" });
    const cur = { by_email: !!row?.by_email, by_push: !!row?.by_push };
    if (req.method === "GET") return res.status(200).json({ email, ...cur });
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const b = req.body || {};
    if (typeof b.by_email === "boolean") cur.by_email = b.by_email;
    if (typeof b.by_push === "boolean") cur.by_push = b.by_push;
    const { error: e2 } = await sb.from("mock_reminders").upsert({ email, ...cur, updated_at: new Date().toISOString() });
    if (e2) return res.status(500).json({ error: "Could not save" });
    return res.status(200).json({ email, ...cur });
  } catch (e) {
    return res.status(500).json({ error: "Could not save" });
  }
}
