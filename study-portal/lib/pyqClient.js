// lib/pyqClient.js, browser helper for /api/pyq (past papers). The answers of a
// question are fetched only when the student answers it or taps "Show answer".
import { getAuthHeaders } from "@/utils/authHeaders";
import { postJson } from "@/lib/trainerApi";

async function getJson(url) {
  let last;
  for (let n = 0; n < 2; n++) {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(url, { headers: await getAuthHeaders(), signal: ctl.signal });
      if (r.ok) return await r.json();
      last = new Error(`Error ${r.status}`);
    } catch (e) {
      last = e;
    } finally {
      clearTimeout(tm);
    }
  }
  throw last;
}

let _meta = null; // one light list (id, exam, year) per page visit
export function pyqMeta() {
  if (!_meta) {
    _meta = getJson("/api/pyq?meta=1").then((j) => j.rows || []);
    _meta.catch(() => { _meta = null; });
  }
  return _meta;
}
export const pyqList = async (exam) => (await getJson(`/api/pyq?exam=${encodeURIComponent(exam)}`)).questions || [];
export async function pyqOpen(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 20) out.push(...((await postJson("/api/pyq", { ids: ids.slice(i, i + 20) })).questions || []));
  return out;
}
