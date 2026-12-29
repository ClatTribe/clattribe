import { useEffect, useState } from "react";
import { getAuthHeaders } from "@/utils/authHeaders";

// Reports are private: only the student who took the test and the team may open one.
// Returns "wait", "yes" or "no".
export function useOwnReport(owner, userDetails) {
  const [admin, setAdmin] = useState(null);
  const me = String(userDetails?.email || "").toLowerCase();
  const own = !!me && me === String(owner || "").toLowerCase();
  useEffect(() => {
    if (!me || own) return undefined;
    let off = false;
    (async () => {
      try {
        const r = await fetch("/api/isAdmin", { method: "POST", headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) }, body: "{}" });
        const j = await r.json().catch(() => ({}));
        if (!off) setAdmin(!!j.success);
      } catch (e) { if (!off) setAdmin(false); }
    })();
    return () => { off = true; };
  }, [me, own]);
  if (own) return "yes";
  if (!me || admin === null) return "wait";
  return admin ? "yes" : "no";
}
