import { BASE } from "@/lib/brand";
import { useEffect, useState } from "react";
import { getAuthHeaders } from "@/utils/authHeaders";
import { shortSectionName as shortName } from "@/lib/labels";

// "Quantitative Ability, MCQ" reads better as "Quant MCQ" in a small card
const shortSectionName = (t) => shortName(t).replace(/^Quantitative Ability\s*[\u2014\u2013-]\s*/i, "Quant ").replace(/\s*[\u2014\u2013]\s*/g, ", ");

const css = `
.t10{background:var(--c-surface);border:1px solid var(--c-border-faint);border-radius:16px;box-shadow:var(--c-shadow-xs);padding:22px 24px;margin-top:30px}
.t10-h{font-size:19px;font-weight:600;margin:0 0 16px;line-height:1.25}
.t10-g{display:grid;grid-template-columns:minmax(210px,280px) 1fr;gap:28px}
.t10-l{border-right:1px solid var(--c-border-faint);padding-right:24px;font-size:13.5px;line-height:1.5;color:var(--c-text-secondary)}
.t10-big{font-size:46px;line-height:1.1;margin:4px 0 8px}
.t10-key{display:flex;gap:16px;margin-top:14px;font-size:12px}
.t10-key i{display:inline-block;width:14px;height:8px;border-radius:4px;margin-right:6px;background:var(--c-brand-primary)}
.t10-key i.o{background:var(--c-text-tertiary);opacity:.55}
.t10-s{padding:13px 0;border-top:1px solid var(--c-border-faint)}.t10-s:first-child{border-top:0;padding-top:0}
.t10-s header{display:flex;justify-content:space-between;gap:12px;font-size:13.5px;font-weight:600;margin-bottom:6px}
.t10-s header span{font-weight:600;white-space:nowrap}
.t10-b{display:grid;grid-template-columns:1fr 38px;gap:10px;align-items:center;font-size:12.5px;margin-top:3px}
.t10-b b{display:block;height:8px;border-radius:4px;background:var(--c-brand-primary);min-width:3px}
.t10-b.o b{background:var(--c-text-tertiary);opacity:.55}
.t10-b span{text-align:right;font-variant-numeric:tabular-nums}
.t10-f{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12px;color:var(--c-text-secondary);margin-top:6px}
.t10-r{margin-top:18px;border-top:1px solid var(--c-border-faint);padding-top:14px;font-size:13.5px}
.t10-r small{font-size:12px;color:var(--c-text-secondary)}
.t10-q{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:10px 0;border-top:1px solid var(--c-border-faint)}
.t10-r .t10-n{margin-bottom:6px}
.t10-q a{color:var(--c-brand-gold);font-weight:600;white-space:nowrap;text-decoration:none;padding:8px 0}
@media(max-width:760px){.t10{padding:18px}.t10-g{grid-template-columns:1fr;gap:20px}.t10-l{border-right:0;padding-right:0}}
@media print{.t10{break-inside:avoid}}
`;

const marks = (n) => `${n} mark${n === 1 ? "" : "s"}`;

function stateLine(q) {
  if (q.state === "left") return "You left it.";
  if (q.seconds != null && q.seconds >= 180) return `You spent ${Math.round(q.seconds / 60)} minutes on it.`;
  return "Your answer was wrong.";
}

export function Top10View({ data, uid }) {
  if (!data) return null;
  if (!data.ready) {
    // All-India mocks: say when it opens. Others: stay quiet until 10 students have finished.
    if (!data.opensAt) return null;
    return (
      <div className="t10">
        <style>{css}</style>
        <h2 className="ds-display t10-h">You and the top 10</h2>
        <div style={{ fontSize: 13.5, color: "var(--c-text-secondary)" }}>This opens at 8:00 PM today, with the All-India ranks.</div>
      </div>
    );
  }
  const { gap, sections, worst, reach } = data;
  const w = sections.find((s) => s.title === worst);
  const width = (v, m) => `${Math.max(0, Math.min(100, (100 * v) / Math.max(1, m)))}%`;
  return (
    <div className="t10">
      <style>{css}</style>
      <h2 className="ds-display t10-h">You and the top 10</h2>
      <div className="t10-g">
        <div className="t10-l">
          <div>{gap > 0 ? "Marks between you and the top 10 average" : gap < 0 ? "Marks you are ahead of the top 10 average" : "You are level with the top 10 average"}</div>
          <div className="ds-display ds-grad-text t10-big">{Math.abs(gap)}</div>
          {w && (
            <div>
              {gap > 0 ? "Most of the gap is in " : "Your one section to lift is "}
              <b style={{ color: "var(--c-text-primary)" }}>{shortSectionName(w.title)}</b>. You attempted {w.you.attempted} of {w.total}; they attempted {w.top.attempted}.
            </div>
          )}
          <div className="t10-key"><span><i />You</span><span><i className="o" />Top 10 average</span></div>
        </div>
        <div>
          {sections.map((s) => (
            <div className="t10-s" key={s.title}>
              <header>
                {shortSectionName(s.title)}
                <span style={{ color: s.gap > 0 ? "var(--c-danger)" : "var(--c-success)" }}>
                  {s.gap > 0 ? `${marks(s.gap)} behind` : s.gap < 0 ? `${marks(-s.gap)} ahead` : "level"}
                </span>
              </header>
              <div className="t10-b"><b style={{ width: width(s.you.score, s.max) }} /><span>{s.you.score}</span></div>
              <div className="t10-b o"><b style={{ width: width(s.top.score, s.max) }} /><span>{s.top.score}</span></div>
              <div className="t10-f">
                <span>Accuracy {s.you.accuracy}% vs {s.top.accuracy}%</span>
                <span>Attempts {s.you.attempted} vs {s.top.attempted}</span>
                {s.you.minutes != null && s.top.minutes != null && <span>Time {s.you.minutes} vs {s.top.minutes} min</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {reach.length > 0 && (
        <div className="t10-r">
          <b>Marks within reach</b>
          <div className="t10-n"><small>Questions most of the top 10 got right and you did not.</small></div>
          {reach.map((q) => (
            <div className="t10-q" key={q.id}>
              <span>Q{q.no}, {shortSectionName(q.section)}<br /><small>{q.hits} of 10 got it right. {stateLine(q)}</small></span>
              <a href={`${BASE}/mock/result/${uid}#qcard-${q.id}`}>See solution</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Top10Compare({ uid }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!uid) return undefined;
    let off = false;
    (async () => {
      try {
        const r = await fetch(`/api/mockTop10?uid=${encodeURIComponent(uid)}`, { headers: await getAuthHeaders() });
        if (r.ok) { const j = await r.json(); if (!off) setData(j); }
      } catch (e) { /* the card simply does not show */ }
    })();
    return () => { off = true; };
  }, [uid]);
  return <Top10View data={data} uid={uid} />;
}
