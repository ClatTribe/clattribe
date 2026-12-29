// ============================================================
// /mock/repair/[uid], the repair test itself (uid = the mock attempt).
// One question at a time, 90 seconds a question for the whole paper.
// Answers are kept in this browser until submission; marking is done on
// the server (/api/repair), which sends solutions only after that.
// ============================================================
import { BASE } from "@/lib/brand";
import HomeLogo from "@/components/HomeLogo";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Loader from "@/components/Loader";
import ThemeToggle from "@/components/ThemeToggle";
import { getAuthHeaders } from "@/utils/authHeaders";
import { repairCss, ChapterRows, paperLine } from "@/components/RepairTest";

const css = `
.rq{background:var(--c-bg);color:var(--c-text-primary);min-height:100vh;min-height:100dvh;text-align:left}
.rq-in{max-width:760px;margin:0 auto;padding:20px 24px 120px}
.rq-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:22px;font-size:13.5px}
.rq-head a{color:var(--c-text-secondary);text-decoration:none;padding:10px 0}
.rq-time{font-variant-numeric:tabular-nums;font-weight:600;font-size:16px;border:1px solid var(--c-border-soft);border-radius:999px;padding:8px 16px;background:var(--c-surface)}
.rq-time.low{color:var(--c-danger);border-color:var(--c-danger)}
.rq-nums{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:24px}
.rq-nums button{width:36px;height:36px;border-radius:10px;border:1px solid var(--c-border-soft);background:var(--c-surface);color:var(--c-text-secondary);font:500 13px inherit;font-family:inherit;cursor:pointer}
.rq-nums button.a{background:var(--c-brand-gold-tint);color:var(--c-brand-gold);border-color:transparent}
.rq-nums button.on{border:2px solid var(--c-brand-gold);color:var(--c-text-primary)}
.rq-ch{font-size:13px;color:var(--c-text-secondary);margin-bottom:10px}
.rq-q{font-size:16.5px;line-height:1.65;overflow-x:auto}
.rq-q p{margin:0 0 10px}.rq-q img,.rq-img{max-width:100%;height:auto}
.rq-opts{display:flex;flex-direction:column;gap:10px;margin-top:20px}
.rq-o{display:flex;gap:14px;align-items:flex-start;width:100%;min-height:52px;padding:13px 16px;border-radius:14px;border:1px solid var(--c-border-soft);background:var(--c-surface);color:var(--c-text-primary);font:400 15px/1.55 inherit;font-family:inherit;text-align:left;cursor:pointer}
.rq-o b{flex-shrink:0;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:13px;font-weight:600;background:var(--c-surface-muted,var(--c-bg));color:var(--c-text-secondary)}
.rq-o.on{border-color:var(--c-brand-gold);background:var(--c-brand-gold-tint)}.rq-o.on b{background:var(--c-brand-primary);color:#fff}
.rq-o.ok{border-color:var(--c-success);background:var(--c-success-soft)}.rq-o.no{border-color:var(--c-danger);background:var(--c-danger-soft)}
.rq-o span{overflow-wrap:anywhere;padding-top:1px}.rq-o img{max-width:100%;max-height:110px;background:#fff;border-radius:6px;padding:4px}
.rq-o:disabled{cursor:default;opacity:1}
.rq-sa{margin-top:20px;width:100%;max-width:340px;height:52px;padding:0 16px;font:400 17px inherit;font-family:inherit;border-radius:12px;border:1px solid var(--c-border-strong,var(--c-border-soft));background:var(--c-surface);color:var(--c-text-primary)}
.rq-bar{position:fixed;left:0;right:0;bottom:0;background:var(--c-surface);border-top:1px solid var(--c-border-faint);padding:12px 24px calc(12px + env(safe-area-inset-bottom))}
.rq-bar>div{max-width:712px;margin:0 auto;display:flex;justify-content:space-between;gap:10px}
.rq-b{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--c-border-soft);background:transparent;color:var(--c-text-primary);font:500 14px inherit;font-family:inherit;cursor:pointer}
.rq-b:disabled{opacity:.4;cursor:default}
.rq-rev{border-top:1px solid var(--c-border-faint);padding:26px 0}
.rq-sol{margin-top:18px;border-radius:14px;background:var(--c-surface);border:1px solid var(--c-border-faint);padding:16px 18px;font-size:15px;line-height:1.65;overflow-x:auto}
.rq-sol p{margin:0 0 9px}.rq-sol img{max-width:100%;height:auto}
.rq-in .rq-q img,.rq-img,.rq-sol img{cursor:zoom-in}
.rq-tip{font-size:12.5px;color:var(--c-text-secondary);margin-top:8px}
.rq-zoom{position:fixed;inset:0;z-index:60;background:var(--c-bg);overflow:auto;padding:64px 18px 24px;-webkit-overflow-scrolling:touch}
.rq-zoom img{display:block;max-width:none;background:#fff;padding:10px;border-radius:8px}
.rq-zoom button{position:fixed;top:12px;right:16px;background:var(--c-surface)}
.rq-ask{margin-top:24px;border-radius:14px;border:1px solid var(--c-brand-gold);background:var(--c-brand-gold-tint);padding:16px 18px;font-size:14.5px}
.rq-ask div{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
@media(max-width:640px){.rq-in{padding:12px 18px 120px}.rq-bar{padding-left:18px;padding-right:18px}.rq .rp-go{width:auto}.rq .rp .rp-go{width:100%}}
`;

const L = "ABCDEFGH";
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const draftKey = (uid) => `ct-repair-${uid}`;
const readDraft = (uid) => { try { return JSON.parse(localStorage.getItem(draftKey(uid)) || "{}") || {}; } catch (e) { return {}; } };

export function QuestionBody({ q, value, onPick, verdict, review }) {
  return (
    <>
      <div className="qcontent rq-q" dangerouslySetInnerHTML={{ __html: q.html }} />
      {q.image && <img className="rq-img" src={q.image} alt="Question figure" />}
      {q.type === "options" ? (
        <div className="rq-opts">
          {q.options.map((o, i) => {
            const v = String(i + 1), mine = String(value || "") === v;
            const cls = review ? (q.right === i + 1 ? "ok" : mine ? "no" : "") : mine ? "on" : "";
            return (
              <button type="button" key={v} className={`rq-o ${cls}`} disabled={review} aria-pressed={mine} onClick={() => onPick && onPick(mine ? "" : v)}>
                <b>{L[i]}</b><span>{o.image ? <img src={o.image} alt={`Option ${L[i]}`} /> : o.title}</span>
              </button>
            );
          })}
        </div>
      ) : review ? (
        <p style={{ marginTop: 14, fontSize: 15 }}>
          Your answer: <b style={{ color: verdict === true ? "var(--c-success)" : verdict === false ? "var(--c-danger)" : "inherit" }}>{value || "left"}</b>. Correct answer: <b>{q.right}</b>
        </p>
      ) : (
        <input className="rq-sa" inputMode="decimal" placeholder="Type your answer" aria-label="Your answer" value={value || ""} onChange={(e) => onPick && onPick(e.target.value)} />
      )}
    </>
  );
}

export default function RepairPage() {
  const router = useRouter();
  const uid = router.query && router.query.uid;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [answers, setAnswers] = useState({});
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(null);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(null); // a picture opened big: { src, w }
  const endRef = useRef(null);
  const ansRef = useRef({});
  const busyRef = useRef(false);

  const take = useCallback((j) => {
    if (j.state === "started") {
      endRef.current = Date.now() + (new Date(j.endsAt) - new Date(j.now)); // the server's clock, not the phone's
      ansRef.current = readDraft(uid);
      setAnswers(ansRef.current);
      setLeft(Math.max(0, Math.round((endRef.current - Date.now()) / 1000)));
    }
    setData(j);
  }, [uid]);

  const post = useCallback(async (body) => {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setErr("");
    try {
      const r = await fetch("/api/repair", { method: "POST", headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) }, body: JSON.stringify({ uid, ...body }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      take(j);
      if (j.state === "done") { try { localStorage.removeItem(draftKey(uid)); } catch (e) { /* fine */ } window.scrollTo(0, 0); }
    } catch (e) {
      setErr(body.action === "submit" ? "Not submitted yet. Your answers are safe on this device. Check your internet and press Submit again." : "Could not open the test. Please try again.");
    }
    busyRef.current = false; setBusy(false);
  }, [uid, take]);

  useEffect(() => {
    if (!uid) return undefined;
    let off = false;
    (async () => {
      try {
        const r = await fetch(`/api/repair?uid=${encodeURIComponent(uid)}&full=1`, { headers: await getAuthHeaders() });
        const j = await r.json();
        if (off) return;
        if (r.status === 401) { router.push(`/login?redirectTo=${encodeURIComponent(router.asPath)}`); return; }
        if (!r.ok) setErr(r.status === 403 ? "This repair test belongs to another student." : "Could not open the test. Please try again.");
        else take(j);
      } catch (e) { if (!off) setErr("Could not open the test. Please try again."); }
    })();
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const live = data && data.state === "started";
  useEffect(() => {
    if (!live) return undefined;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); post({ action: "submit", answers: ansRef.current }); }
    }, 1000);
    return () => clearInterval(t);
  }, [live, post]);

  const pick = (id, v) => {
    const n = { ...ansRef.current };
    if (v === "") delete n[id]; else n[id] = v;
    ansRef.current = n; setAnswers(n);
    try { localStorage.setItem(draftKey(uid), JSON.stringify(n)); } catch (e) { /* private window */ }
  };
  const go = (n) => { setI(n); setAsk(false); window.scrollTo(0, 0); };

  // Many older questions are pictures of text, too small on a phone: one tap opens them at a readable size.
  const onPic = (e) => {
    const t = e.target;
    if (!t || t.tagName !== "IMG" || t.closest("button") || !t.naturalWidth) return;
    setZoom({ src: t.currentSrc || t.src, w: t.naturalWidth > 3 * t.naturalHeight ? Math.max(t.naturalWidth, 700) : t.naturalWidth });
  };
  const hasPic = (h, img) => !!img || /<img/i.test(h || "");

  const back = `/mock/analytics/${uid}`;
  const qs = (data && data.questions) || [];
  const q = qs[i];
  const count = qs.filter((x) => answers[x.id]).length;

  return (
    <div className="rq font-sans">
      <Head><title>Repair test | CLATutor</title></Head>
      <style dangerouslySetInnerHTML={{ __html: repairCss + css }} />
      {zoom && (
        <div className="rq-zoom" role="dialog" aria-label="Picture" onClick={() => setZoom(null)}>
          <button type="button" className="rq-b">Close</button>
          <img src={zoom.src} alt="" style={{ width: zoom.w }} />
        </div>
      )}
      <div className="rq-in" onClick={onPic}>
        <div className="rq-head">
          {live ? <b className="ds-display" style={{ fontSize: 17 }}>Repair test</b> : <span style={{ display: "inline-flex", alignItems: "center", gap: 16 }}><HomeLogo><img src={BASE + "/logo.png"} alt="CLATutor" style={{ height: 28, width: "auto" }} /></HomeLogo><Link href={back}>Back to report</Link></span>}
          {live ? <span role="timer" className={`rq-time ${left != null && left <= 60 ? "low" : ""}`}>{clock(left || 0)}</span> : <ThemeToggle inline />}
        </div>
        {err && <div role="alert" className="rq-ask" style={{ marginTop: 0, marginBottom: 18, borderColor: "var(--c-danger)", background: "var(--c-danger-soft)" }}>{err}</div>}
        {!data && !err && <div style={{ display: "grid", placeItems: "center", padding: "90px 0" }}><Loader /></div>}
        {data && data.state === "none" && <p style={{ fontSize: 15, lineHeight: 1.6 }}>There is no repair test for this mock.</p>}
        {data && data.state === "locked" && <p style={{ fontSize: 15, lineHeight: 1.6 }}>Your repair test opens at 8:00 PM today, with the All-India ranks.</p>}

        {data && data.state === "ready" && (
          <div className="rp" style={{ marginTop: 0 }}>
            <h2 className="ds-display" style={{ fontSize: 24 }}>Your repair test</h2>
            <div className="rp-sub">{paperLine(data)} These are the chapters that cost you the most marks in this mock.</div>
            <ChapterRows data={data} />
            <div className="rp-sub" style={{ margin: "14px 0 18px" }}>The clock starts when you press Start and does not stop. You can write this test once. No negative marks.</div>
            <button type="button" className="rp-go" disabled={busy} onClick={() => post({ action: "start" })}>{busy ? "Opening" : "Start repair test"}</button>
          </div>
        )}

        {live && q && (
          <>
            <div className="rq-nums" aria-label="Questions">
              {qs.map((x, n) => <button type="button" key={x.id} aria-label={`Question ${n + 1}${answers[x.id] ? ", answered" : ""}`} className={`${answers[x.id] ? "a" : ""} ${n === i ? "on" : ""}`} onClick={() => go(n)}>{n + 1}</button>)}
            </div>
            <div className="rq-ch">Question {i + 1} of {qs.length}, {q.chapter}</div>
            <QuestionBody key={q.id} q={q} value={answers[q.id]} onPick={(v) => pick(q.id, v)} />
            {hasPic(q.html, q.image) && <div className="rq-tip">Tap the picture to see it bigger.</div>}
            {ask && (
              <div className="rq-ask">
                {count === qs.length ? "You have answered every question. Submit now?" : `You have answered ${count} of ${qs.length}. Submit now?`}
                <div>
                  <button type="button" className="rp-go" disabled={busy} onClick={() => post({ action: "submit", answers: ansRef.current })}>{busy ? "Submitting" : "Yes, submit"}</button>
                  <button type="button" className="rq-b" onClick={() => setAsk(false)}>Go back</button>
                </div>
              </div>
            )}
            <div className="rq-bar"><div>
              <button type="button" className="rq-b" disabled={i === 0} onClick={() => go(i - 1)}>Previous</button>
              <span style={{ display: "flex", gap: 10 }}>
                {i < qs.length - 1 && <button type="button" className="rq-b" onClick={() => { setAsk(true); setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 50); }}>Submit</button>}
                <button type="button" className="rp-go" onClick={() => { if (i < qs.length - 1) go(i + 1); else { setAsk(true); setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 50); } }}>{i < qs.length - 1 ? "Next" : "Submit"}</button>
              </span>
            </div></div>
          </>
        )}

        {data && data.state === "done" && (
          <>
            <div className="rp" style={{ marginTop: 0, marginBottom: 26 }}>
              <h2 className="ds-display" style={{ fontSize: 24 }}>{data.result.right} of {data.result.total} right</h2>
              <div className="rp-sub">{data.result.chapters.every((c) => c.fixed) ? "Every chapter is fixed. Take this into your next mock." : "Three or more right out of four means the chapter is fixed. Read the solutions below for the rest."}</div>
              <ChapterRows data={data} />
            </div>
            {qs.map((x, n) => {
              const v = data.verdicts[x.id];
              return (
                <div className="rq-rev" key={x.id}>
                  <div className="rq-ch">Question {n + 1}, {x.chapter}. <b style={{ color: v === true ? "var(--c-success)" : v === false ? "var(--c-danger)" : "var(--c-text-secondary)" }}>{v === true ? "Right" : v === false ? "Wrong" : "Left"}</b></div>
                  <QuestionBody q={x} value={data.answers[x.id]} verdict={v} review />
                  <div className="rq-sol qcontent">
                    <b>Solution</b>
                    {x.solution && <div style={{ marginTop: 8 }} dangerouslySetInnerHTML={{ __html: x.solution }} />}
                    {x.solutionImage && <img src={x.solutionImage} alt="Solution" style={{ marginTop: 8 }} />}
                    {hasPic(x.solution, x.solutionImage) && <div className="rq-tip">Tap a picture to see it bigger.</div>}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
