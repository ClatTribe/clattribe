import { isAdminEmail } from "@/lib/apiAuth";
import { serversupabase } from "@/utils/supabaseClient";

export const notOpen = (t) => (t?.config?.coming_soon ? "coming_soon" : t?.start_time && Date.now() < Date.parse(t.start_time) ? "not_open_yet" : null);

// → { admin } when allowed, or { status, error }
export async function openMock(testId, email) {
  const [tRes, admin, enrRes, amRes] = await Promise.all([
    serversupabase.from("mock_test").select("id, course, config, start_time").eq("id", testId).limit(1),
    isAdminEmail(email).catch(() => false),
    serversupabase.from("enrollments").select("course").eq("email", email), // keys on email
    serversupabase.from("access_meta").select("course_id").eq("type", "mt").eq("content_id", testId),
  ]);
  if (tRes.error) throw new Error(tRes.error.message);
  const test = tRes.data && tRes.data[0];
  if (!test) return { status: 404, error: "Mock not found" };
  if (admin) return { admin: true };
  const shut = notOpen(test);
  if (shut) return { status: 403, error: shut };
  const cfg = test.config || {};
  if (cfg.public_access === true) return { admin: false };
  if (enrRes.error) throw new Error(enrRes.error.message);
  const grant = new Set([test.course, ...(Array.isArray(cfg.courses) ? cfg.courses : []), ...(amRes.data || []).map((a) => a.course_id)]);
  if (!(enrRes.data || []).some((e) => grant.has(e.course))) return { status: 403, error: "Not included in your plan" };
  return { admin: false };
}
