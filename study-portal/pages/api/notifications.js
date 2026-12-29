const { getAuthUser } = require("@/lib/apiAuth");
const { listForUser, markSeen } = require("@/lib/notify");

export default async function handler(req, res) {
  const user = await getAuthUser(req);
  if (!user?.email) return res.status(401).json({ error: "Unauthorized" });
  try {
    if (req.method === "GET") {
      const out = await listForUser(user.email, 30);
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json(out);
    }
    if (req.method === "POST") {
      await markSeen(user.email);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "Could not load notifications" });
  }
}
