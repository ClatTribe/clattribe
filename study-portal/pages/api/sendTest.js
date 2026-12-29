// /api/sendTest, the result email after a mock or sectional.
// Pinged by the database trigger send_to_api on every new mock_plays row.
// Only the uid in the body is used; see lib/resultEmail.js.
const { createClient } = require("@supabase/supabase-js");
const { getTransporter, getFromAddress } = require("@/lib/emailTransporter");
const { sendResultEmail } = require("@/lib/resultEmail");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(500).json({ error: "Server configuration error" });
  try {
    const b = req.body || {};
    const { status, ...out } = await sendResultEmail({
      sb: createClient(url, key),
      uid: b.uid || (b.record && b.record.uid),
      sendMail: (m) => getTransporter().sendMail(m),
      from: getFromAddress(),
    });
    if (out.error) console.error("result email:", out.error);
    return res.status(status).json(out);
  } catch (e) {
    console.error("result email:", e && e.message);
    return res.status(500).json({ error: "Email could not be sent" });
  }
}
