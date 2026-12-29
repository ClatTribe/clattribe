// components/MyBooks.js: the shelf (menu: Classes > My Books, address /ebooks). The open book: pages/book/[id].js
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { getAuthHeaders } from "@/utils/authHeaders";
import { bookmarks } from "@/lib/bookReader";
import { BOOKS } from "@/lib/books";
import { openUpsell } from "@/lib/demo";

const css = `
.mbs{max-width:1120px;width:100%;margin:0 auto;padding:34px 6px 60px;color:var(--c-text-primary);text-align:left}
.mbs h1{font-size:30px;font-weight:600;line-height:1.15;margin:0 0 4px}
.mbs .sub{font-size:16px;line-height:1.5;color:var(--c-text-secondary);margin:0 0 26px;max-width:56ch}
.mbs .row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:34px;padding:0 14px;margin-bottom:34px}
.mbs .row::after{content:"";grid-column:1/-1;grid-row:2;height:14px;margin:0 -14px;border-radius:2px;background:linear-gradient(#FFCC00,#7A5C00);box-shadow:0 12px 16px -8px rgba(40,25,5,.45)}
.mbs .bk{grid-row:1;border:0;background:none;padding:0;display:block;width:100%;text-align:left;position:relative;cursor:pointer;transition:transform .22s cubic-bezier(.2,.7,.3,1);align-self:end}
.mbs .bk:hover{transform:translateY(-10px)}.mbs .bk:focus-visible{outline:3px solid var(--c-brand-gold);outline-offset:4px}
.mbs .cv{display:block;position:relative;aspect-ratio:5/7;border-radius:2px 4px 4px 2px;overflow:visible;box-shadow:1px 0 0 #fffdf5,2px 1px 0 #FFF0A8,3px 1px 0 #fffdf5,4px 2px 0 #FFF0A8,5px 2px 0 #fffdf5,6px 3px 0 #FFDB4D,10px 6px 14px rgba(40,25,5,.32)}
.mbs .cv img{display:block;width:100%;height:100%;object-fit:cover;border-radius:2px 4px 4px 2px}
.mbs .cv::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.14) 2.2%,rgba(0,0,0,.02) 4%,rgba(0,0,0,.26) 6%,rgba(255,255,255,.1) 7.4%,transparent 11%)}
.mbs .rib{position:absolute;z-index:2;right:12%;top:-7px;width:15px;height:58px;background:#E23B2E;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)}
.mbs .cap{grid-row:3;padding-top:14px;font-size:15px;line-height:1.35}.mbs .cap b{display:block;font-weight:600}.mbs .cap span{color:var(--c-text-secondary);font-size:14px}
.mbs.shut .cv{filter:saturate(.45) brightness(.92)}.mbs.shut .bk:hover{transform:none}
.mbs .ask{display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:999px;border:0;background:var(--c-brand-primary);color:var(--c-text-on-brand);font-size:15px;font-weight:600;cursor:pointer;margin:0 0 30px}
@media(max-width:820px){.mbs{padding-top:58px}.mbs .row{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;padding:0 10px}.mbs .row::after{margin:0 -10px}}
@media(prefers-reduced-motion:reduce){.mbs .bk{transition:none}}
`;

export default function MyBooks({ email }) {
  const router = useRouter();
  const [s, setS] = useState(null);
  const [per, setPer] = useState(4);
  const [marks, setMarks] = useState({});
  const [going, setGoing] = useState("");
  useEffect(() => {
    const fit = () => setPer(window.innerWidth <= 820 ? 2 : 4);
    fit(); window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  useEffect(() => { setMarks(bookmarks(email)); }, [email]);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const r = await fetch("/api/books", { headers: await getAuthHeaders() });
        const j = await r.json();
        if (!off) setS(r.ok ? j : { error: j.error || "net" });
      } catch { if (!off) setS({ error: "net" }); }
    })();
    return () => { off = true; };
  }, []);

  const open = !!s?.open;
  const note = !BOOKS.length ? "The books are coming soon." : !s ? "Take a book from the shelf and open it."
    : s.error === "closed" ? "The books are coming soon."
    : s.error ? "Your books could not be loaded. Please check your internet and refresh the page."
    : open ? "Take a book from the shelf and open it. Pull a page by its corner to turn it. A red ribbon marks where you stopped."
    : "The books are part of the full CLAT course: theory, practice questions and solutions of every chapter.";
  const rows = [];
  for (let i = 0; i < BOOKS.length; i += per) rows.push(BOOKS.slice(i, i + per));
  function take(b) {
    if (!s || s.error || going) return;
    if (!open) { openUpsell("my-books"); return; }
    setGoing(b.id);
    router.push(`/book/${b.id}`).catch(() => setGoing(""));
  }
  return (
    <div className={"mbs" + (s && !open ? " shut" : "")}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h1 className="ds-display">My Books</h1>
      <p className="sub">{note}</p>
      {BOOKS.length && s && !s.error && !open ? <button type="button" className="ask" onClick={() => openUpsell("my-books")}>Get the full course</button> : null}
      {rows.map((r, k) => (
        <div className="row" key={k}>
          {r.map((b, i) => [
            <button type="button" className="bk" key={b.id} style={{ gridColumn: i + 1 }} onClick={() => take(b)} aria-label={`Open ${b.title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="cv"><img src={b.cover} alt="" draggable={false} /></span>
              {open && marks[b.id] ? <span className="rib" /> : null}
            </button>,
            <div className="cap" key={b.id + "c"} style={{ gridColumn: i + 1 }}>
              <b>{b.title}</b>
              {open ? <span>{going === b.id ? "Opening" : marks[b.id] ? `Bookmark: ${marks[b.id].t}` : "Not started yet"}</span> : null}
            </div>,
          ])}
        </div>
      ))}
    </div>
  );
}
