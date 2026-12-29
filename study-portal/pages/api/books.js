// ============================================================
// GET /api/books           → { books, open }                the shelf of this student
// GET /api/books?b=qa      → { book, chapters, open }       chapter names only
// GET /api/books?b=qa&c=8  → { chapter }                    ONE chapter, only for a student whose course has the books
// Every call checks the login and the course again. Nothing is cached on the way.
// ============================================================
import { getAuthUser, isAdminEmail } from "@/lib/apiAuth";
import { serversupabase } from "@/utils/supabaseClient";
import { OPEN_FOR_STUDENTS, BOOK_COURSES, BOOKS, bookOf } from "@/lib/books";
import { chapterList, chapter, mayRead } from "@/lib/bookStore";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  res.setHeader("Cache-Control", "private, no-store");
  const user = await getAuthUser(req);
  if (!user?.email) return res.status(401).json({ error: "auth" });
  const email = String(user.email).toLowerCase();
  try {
    const [admin, mine] = await Promise.all([
      isAdminEmail(email).catch(() => false),
      serversupabase.from("enrollments").select("course").eq("email", email).eq("is_expired", false),
    ]);
    if (!admin && !OPEN_FOR_STUDENTS) return res.status(403).json({ error: "closed" });
    if (!admin && mine.error) throw new Error(mine.error.message);
    const ok = !!admin || (mine.data || []).some((e) => !BOOK_COURSES.length || BOOK_COURSES.includes(Number(e.course)));
    if (req.query.b == null) return res.status(200).json({ books: BOOKS, open: ok });
    const book = bookOf(String(req.query.b));
    if (!book) return res.status(404).json({ error: "none" });
    if (!ok) return res.status(403).json({ error: "not_in_plan" });
    if (req.query.c == null) return res.status(200).json({ book, chapters: await chapterList(book.id), open: ok });
    const n = Number(req.query.c);
    if (!Number.isInteger(n) || n < 1 || n > 99) return res.status(400).json({ error: "none" });
    if (!admin && !(await mayRead(email, book.id, n))) return res.status(429).json({ error: "limit" });
    const c = await chapter(book.id, n);
    if (!c) return res.status(404).json({ error: "none" });
    return res.status(200).json({ chapter: c });
  } catch (e) {
    return res.status(500).json({ error: "net" });
  }
}
