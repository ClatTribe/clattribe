
import { supabase } from "@/utils/supabaseClient";
import { getAuthHeaders } from "@/utils/authHeaders";

const API_TIMEOUT_MS = 15000;

async function viaApi(uid) {
  const headers = await getAuthHeaders();
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), API_TIMEOUT_MS);
  try {
    const r = await fetch(`/api/playQuestions?uid=${encodeURIComponent(uid)}`, { headers, signal: ctl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.questions) ? j.questions : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(tm);
  }
}

async function viaBrowser(levelId) {
  if (!levelId) return null;
  try {
    const { data, error } = await supabase.from("questions").select("*").eq("parent", levelId).order("seq", { ascending: true });
    if (error || !Array.isArray(data)) return null;
    return data;
  } catch (e) {
    return null;
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Resolves to an array of questions, or null if every route failed.
export async function loadPlayQuestions(uid, levelId) {
  let qs = uid ? await viaApi(uid) : null;
  if (qs && qs.length) return qs;
  if (uid) {
    await wait(1500);
    qs = await viaApi(uid);
    if (qs && qs.length) return qs;
  }
  const b = await viaBrowser(levelId);
  if (b && b.length) return b;
  return qs || b || null;
}
