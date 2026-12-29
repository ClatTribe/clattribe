// lib/conceptAccess.js, server only: may this student open this concept test?
// One rule for loading a test (/api/conceptTest) and handing it in (/api/submitConcept).
// Mirrors the `levels` read rule in the database.
import { isAdminEmail } from "@/lib/apiAuth";
import { serversupabase } from "@/utils/supabaseClient";

// → { status, error } or { level, admin }
export async function openConcept(uuid, user) {
  // enrollments keys on `email` (not `user`). No is_expired filter: the levels rule has none either.
  const [lvRes, admin, enrRes, lvlGrants] = await Promise.all([
    serversupabase.from("levels").select("*").eq("uuid", uuid).limit(1),
    isAdminEmail(user.email).catch(() => false),
    serversupabase.from("enrollments").select("course").eq("email", user.email),
    serversupabase.from("access_meta").select("course_id,value").eq("type", "lvl"),
  ]);
  if (lvRes.error) throw new Error(lvRes.error.message);
  const level = lvRes.data && lvRes.data[0];
  if (!level) return { status: 404, error: "Test not found" };
  let allowed = !!admin;
  if (!allowed) {
    if (enrRes.error) throw new Error(enrRes.error.message);
    const courses = (enrRes.data || []).map((e) => e.course);
    if (courses.length === 0) {
      allowed = level.demo === true; // demo account: only demo-flagged levels
    } else {
      if (lvlGrants.error) throw new Error(lvlGrants.error.message);
      const mine = new Set(courses);
      allowed = (lvlGrants.data || []).some(
        (g) => mine.has(g.course_id) && (g.value === "all" || g.value === String(level.difficulty)),
      );
    }
  }
  if (!allowed) return { status: 403, error: "Not available on your plan" };
  return { level, admin: !!admin };
}
