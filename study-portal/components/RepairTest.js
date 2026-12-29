import { useEffect, useState } from "react";
import Link from "next/link";
import { getAuthHeaders } from "@/utils/authHeaders";

export const repairCss = `
.rp{background:var(--c-surface);border:1px solid var(--c-border-faint);border-radius:16px;box-shadow:var(--c-shadow-xs);padding:22px 24px;margin-top:30px;color:var(--c-text-primary);text-align:left}
.rp-top{display:flex;justify-content:space-between;align-items:center;gap:18px}
.rp h2{font-size:18px;font-weight:600;margin:0;line-height:1.3}
.rp-sub{font-size:13.5px;color:var(--c-text-secondary);margin-top:3px;line-height:1.5}
.rp-go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:999px;border:0;background:var(--c-brand-primary);color:var(--c-text-on-brand);font:600 14px inherit;font-family:inherit;white-space:nowrap;text-decoration:none;cursor:pointer}
.rp-go:disabled{opacity:.5;cursor:default}
.rp-list{margin-top:14px}
.rp-row{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:11px 0;border-top:1px solid var(--c-border-faint);font-size:14px}
.rp-pill{font-size:12px;font-weight:600;border-radius:999px;padding:4px 11px;white-space:nowrap}
.rp-pill.bad{background:var(--c-danger-soft);color:var(--c-danger)}
.rp-pill.ok{background:var(--c-success-soft);color:var(--c-success)}
.rp-pill.g{background:var(--c-brand-gold-tint);color:var(--c-brand-gold)}
@media(max-width:640px){.rp{padding:18px}.rp-top{flex-direction:column;align-items:stretch}.rp-go{width:100%}}
@media print{.rp{display:none}}
`;

const WORDS = ["", "one chapter", "two chapters", "three chapters"];
export const paperLine = (d) => `${d.count} questions, ${d.minutes} minutes, from ${WORDS[d.chapters.length] || `${d.chapters.length} chapters`}.`;

export function ChapterRows({ data }) {
  const done = data.state === "done";
  return (
    <div className="rp-list">
      {(done ? data.result.chapters : data.chapters).map((c) => (
        <div className="rp-row" key={c.name}>
          <span>{c.name}</span>
          {done
            ? <span className={`rp-pill ${c.fixed ? "ok" : "g"}`}>{c.right} of {c.total}, {c.fixed ? "fixed" : "practise"}</span>
            : <span className="rp-pill bad">{c.lost} marks lost</span>}
        </div>
      ))}
    </div>
  );
}

export function RepairView({ data, uid, dashboard }) {
  if (!data || !data.state || data.state === "none") return null;
  if (dashboard && data.state !== "ready" && data.state !== "started") return null;
  if (data.state === "locked") {
    return (
      <div className="rp"><style>{repairCss}</style>
        <h2 className="ds-display">Your repair test</h2>
        <div className="rp-sub">This opens at 8:00 PM today, with the All-India ranks.</div>
      </div>
    );
  }
  const href = `/mock/repair/${uid}`;
  const done = data.state === "done";
  return (
    <div className="rp" style={dashboard ? { marginTop: 0, marginBottom: 16 } : undefined}>
      <style>{repairCss}</style>
      <div className="rp-top">
        <div>
          <h2 className="ds-display">{done ? "Repair test done" : data.state === "started" ? "Your repair test is still open" : "Your repair test is ready"}</h2>
          <div className="rp-sub">
            {done ? `${data.result.right} of ${data.result.total} right` : paperLine(data)}
            {!done && dashboard && data.mock ? ` Made from your mistakes in ${data.mock}.` : ""}
          </div>
        </div>
        <Link className="rp-go" href={href}>{done ? "See solutions" : data.state === "started" ? "Continue" : "Start repair test"}</Link>
      </div>
      <ChapterRows data={data} />
    </div>
  );
}

// uid → the report page. No uid → the Dashboard (newest waiting one).
export default function RepairTest({ uid, dashboard }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!uid && !dashboard) return undefined;
    let off = false;
    (async () => {
      try {
        const r = await fetch(`/api/repair?${uid ? `uid=${encodeURIComponent(uid)}` : "latest=1"}`, { headers: await getAuthHeaders() });
        if (r.ok) { const j = await r.json(); if (!off) setData(j); }
      } catch (e) { /* the card simply does not show */ }
    })();
    return () => { off = true; };
  }, [uid, dashboard]);
  return <RepairView data={data} uid={uid || (data && data.uid)} dashboard={dashboard} />;
}
