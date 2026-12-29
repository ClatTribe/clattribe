// lib/bookStore.js: SERVER ONLY. Reads the books with the service key; nothing here may reach a browser bundle.
import { serversupabase } from "@/utils/supabaseClient";
import { CHAPTERS_A_DAY } from "@/lib/books";

let kept = { v: null, till: 0 }; // chapter names of all books, ten minutes
export async function chapterList(id) {
  if (!kept.v || kept.till < Date.now()) {
    const { data, error } = await serversupabase.from("book_chapters").select("book,n,title,parts").order("n");
    if (error || !data?.length) { if (!kept.v) throw new Error("chapters"); } else {
      const v = {};
      for (const r of data) (v[r.book] = v[r.book] || []).push({ n: r.n, title: r.title, parts: r.parts });
      kept = { v, till: Date.now() + 600000 };
    }
  }
  return kept.v[id] || [];
}

export async function chapter(id, n) {
  const { data, error } = await serversupabase.from("book_chapters").select("data").eq("book", id).eq("n", n).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const c = data.data, blocks = [...c.theory, ...c.ex.flatMap((e) => e.b)].filter((x) => x.img);
  if (blocks.length) { // pictures: links that stop working after six hours
    const names = [...new Set(blocks.map((x) => x.img))];
    const { data: urls, error: e2 } = await serversupabase.storage.from("books").createSignedUrls(names, 6 * 3600);
    if (e2) throw new Error("pictures");
    const by = Object.fromEntries((urls || []).map((u, i) => [u.path || names[i], u.signedUrl]));
    for (const x of blocks) x.img = by[x.img] || "";
  }
  return c;
}

// the day changes at midnight in India. Opening the same chapter again is free.
export async function mayRead(email, book, n) {
  const day = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const { data, error } = await serversupabase.from("book_reads").select("book,n").eq("email", email).eq("day", day).limit(CHAPTERS_A_DAY + 5);
  if (error) throw new Error(error.message);
  if ((data || []).some((r) => r.book === book && r.n === n)) return true;
  if ((data || []).length >= CHAPTERS_A_DAY) return false;
  const { error: e2 } = await serversupabase.from("book_reads").upsert({ email, day, book, n }, { onConflict: "email,day,book,n" });
  if (e2) throw new Error(e2.message);
  return true;
}
