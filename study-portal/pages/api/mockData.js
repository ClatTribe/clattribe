
import { getAuthUser } from "@/lib/apiAuth";
import { openMock } from "@/lib/mockAccess";
import { getContent } from "@/lib/mockContent";
import { hideAnswers } from "@/lib/hideAnswers";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const testId = Number(req.query.test);
  if (!Number.isFinite(testId)) return res.status(400).json({ error: "test is required" });

  // start the paper while the login is being checked
  const contentP = getContent(testId, false);
  contentP.catch(() => {});

  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Sign in required" });

  try {
    const { admin, status, error } = await openMock(testId, user.email);
    if (error) return res.status(status).json({ error });

    // admins always get the live paper (so their edits show immediately)
    const content = admin ? await getContent(testId, true) : await contentP;
    const live = (content.questions || []).filter((q) => q.isActive !== false);
    return res.status(200).json({ ...content, questions: admin ? live : live.map(hideAnswers) });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Could not load mock" });
  }
}
