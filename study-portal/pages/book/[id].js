// pages/book/[id].js: one open book. The pages themselves are drawn by lib/bookReader.js.
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import { supabase } from "@/utils/supabaseClient";
import { getAuthHeaders } from "@/utils/authHeaders";
import { bookOf } from "@/lib/books";

async function get(q) {
  let r;
  try { r = await fetch(`/api/books?${q}`, { headers: await getAuthHeaders() }); } catch { throw new Error("net"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "net");
  return j;
}

export default function BookPage() {
  const router = useRouter();
  const host = useRef(null);
  const id = String(router.query.id || "");
  const book = bookOf(id);
  useEffect(() => {
    if (!router.isReady) return undefined;
    if (!book) { router.replace("/ebooks"); return undefined; }
    let stop = null, off = false;
    (async () => {
      const [{ mountBook }, who, list] = await Promise.all([
        import("@/lib/bookReader"),
        supabase.auth.getSession().then((r) => r?.data?.session?.user?.email || "").catch(() => ""),
        get(`b=${encodeURIComponent(id)}`).catch((e) => ({ error: e.message })),
      ]);
      if (off || !host.current) return;
      const home = () => router.push("/ebooks");
      stop = mountBook(host.current, {
        book, email: who, chapters: list.chapters || [], error: list.error || "",
        load: async (n) => (await get(`b=${encodeURIComponent(id)}&c=${n}`)).chapter, onHome: home,
      });
    })();
    return () => { off = true; if (stop) stop(); };
  }, [router.isReady, id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <Head>
        <title>{book ? `${book.title} | CLATutor` : "My Books | CLATutor"}</title>
        <style>{"@media print{body{display:none!important}}"}</style>
      </Head>
      <div ref={host} style={{ minHeight: "100vh", background: "var(--c-bg)" }} />
    </>
  );
}
