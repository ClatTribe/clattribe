// lib/trainerApi.js, browser helper for /api/trainer, /api/pyq and friends.
// Time-boxed, one quiet retry, throws an Error the screen can show.
import { getAuthHeaders } from "@/utils/authHeaders";

export async function postJson(url, body, { timeout = 15000, tries = 2 } = {}) {
  let last;
  for (let n = 0; n < tries; n++) {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), timeout);
    try {
      const headers = { "Content-Type": "application/json", ...(await getAuthHeaders()) };
      const r = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: ctl.signal });
      const j = await r.json().catch(() => ({}));
      if (r.ok) return j;
      last = Object.assign(new Error(j.error || `Error ${r.status}`), { status: r.status });
      if (r.status < 500) break; // asking again will not change the answer
    } catch (e) {
      last = e;
    } finally {
      clearTimeout(tm);
    }
    if (n + 1 < tries) await new Promise((r) => setTimeout(r, 800));
  }
  throw last;
}
export const trainer = (body, opt) => postJson("/api/trainer", body, opt);
// AI explanation. Saved ones come back free; the server counts the daily 10 → { explanation, cached } or status 429
export const explainIt = (body) => postJson("/api/explain", body, { timeout: 45000, tries: 1 });
