
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, XCircle } from "lucide-react";
import { trainer } from "@/lib/trainerApi";
import LoadProblem from "./LoadProblem";

export default function DIPracticeArchive({ onBack, preset = null }) {
  const [openId, setOpenId] = useState(null); // set id being practised | null
  const [picked, setPicked] = useState({}); // qIndex -> option index
  const [checked, setChecked] = useState(false);
  const [list, setList] = useState(preset?.list || null); // [{ id, title, kind, count }]
  const [set, setSet] = useState(preset?.set || null); // the open set; answers arrive with "Check answers"
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(""); // list | open | check

  const loadList = () => {
    setFailed("");
    trainer({ op: "archive" }).then((r) => setList(r.list)).catch(() => setFailed("list"));
  };
  useEffect(() => {
    if (!preset) loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const open = async (id) => {
    if (busy) return;
    setBusy(true);
    setFailed("");
    try {
      const r = await trainer({ op: "archive", id });
      setSet(r.set);
      setPicked({});
      setChecked(false);
      setOpenId(id);
    } catch {
      setFailed("open");
    }
    setBusy(false);
  };
  const check = async () => {
    if (busy) return;
    setBusy(true);
    setFailed("");
    try {
      const r = await trainer({ op: "archive", id: openId, picks: picked });
      setSet(r.set);
      setChecked(true);
    } catch {
      setFailed("check");
    }
    setBusy(false);
  };

  // ── All hooks above this line, early returns start here ──
  const card = { background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 16, boxShadow: "var(--c-shadow-xs)" };
  const kicker = { fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-brand-gold)" };
  const goldBtn = { background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "11px 26px", border: "none", cursor: "pointer", fontFamily: "inherit" };
  const backBtn = (label, fn) => (
    <button type="button" onClick={fn} className="inline-flex items-center gap-1.5 mb-4" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", fontSize: 13, fontWeight: 600, padding: 0, fontFamily: "inherit" }}>
      <ArrowLeft size={15} /> {label}
    </button>
  );
  const shell = (children) => (
    <div className="w-full flex flex-col overflow-y-auto pr-0 md:pr-4" style={{ color: "var(--c-text-primary)", textAlign: "left" }}>
      <div className="mt-10 mb-16 max-w-[760px]">{children}</div>
    </div>
  );

  if (!openId || !set) {
    return shell(
      <>
        {backBtn("Back to Weekly DI", onBack)}
        <div className="p-6 md:p-7" style={card}>
          <div className="inline-flex items-center gap-2 mb-3" style={kicker}>
            <BarChart3 size={15} /> Weekly DI · practice archive
          </div>
          <h2 className="ds-display" style={{ fontSize: 24 }}>Earlier DI sets</h2>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", marginTop: 8 }}>
            The {list?.length || 30} sets used before the hard series began. Practise any of them as often as you like: answers are checked straight away, nothing is saved and no XP is given.
          </p>
          {failed && <div className="mt-4"><LoadProblem what={failed === "list" ? "the sets" : "this set"} onRetry={failed === "list" ? loadList : () => setFailed("")} /></div>}
          {!list && !failed && <p style={{ fontSize: 13.5, color: "var(--c-text-tertiary)", marginTop: 16 }}>Loading the sets…</p>}
          <div className="grid gap-2 mt-5">
            {(list || []).map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => open(s.id)}
                className="flex items-center justify-between gap-3"
                style={{ textAlign: "left", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--c-border-faint)", background: "var(--c-surface)", color: "var(--c-text-primary)", cursor: "pointer", fontFamily: "inherit" }}
              >
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  <span style={{ color: "var(--c-text-tertiary)", marginRight: 8 }}>{i + 1}.</span>
                  {s.title}
                </span>
                <span style={{ fontSize: 12, color: "var(--c-text-tertiary)", whiteSpace: "nowrap" }}>
                  {s.kind === "table" ? "Table" : "Caselet"} · {s.count} Qs
                </span>
              </button>
            ))}
          </div>
        </div>
      </>
    );
  }

  const total = set.questions.length;
  const answered = set.questions.filter((_, i) => picked[i] != null).length;
  const right = set.questions.reduce((n, q, i) => n + (picked[i] === q.a ? 1 : 0), 0);

  return shell(
    <>
      {backBtn("All archive sets", () => setOpenId(null))}
      <div className="p-6 md:p-7" style={card}>
        <div className="inline-flex items-center gap-2 mb-3" style={kicker}>
          <BarChart3 size={15} /> Practice · not saved
        </div>
        <h2 className="ds-display" style={{ fontSize: 24 }}>
          {set.title}
          {checked ? <span className="ds-grad-text">: {right}/{total}</span> : null}
        </h2>
        <div className="rounded-[12px] p-4 md:p-5 mt-4" style={{ background: "var(--c-surface-muted, var(--c-bg))", border: "1px solid var(--c-border-faint)" }}>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--c-text-secondary)", margin: 0 }}>{set.intro}</p>
          {set.table && (
            <div className="overflow-x-auto mt-4">
              <table style={{ borderCollapse: "collapse", fontSize: 13.5, minWidth: 320 }}>
                <thead>
                  <tr>
                    {set.table.head.map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 16px", borderBottom: "2px solid var(--c-border-faint)", color: "var(--c-text-primary)", fontWeight: 700, whiteSpace: "nowrap" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {set.table.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => (
                        <td key={ci} style={{ padding: "8px 16px", borderBottom: "1px solid var(--c-border-faint)", color: ci === 0 ? "var(--c-text-primary)" : "var(--c-text-secondary)", fontWeight: ci === 0 ? 600 : 400, whiteSpace: "nowrap" }}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {set.questions.map((q, i) => {
          const my = picked[i];
          const ok = my === q.a;
          return (
            <div key={i} className="mt-6">
              <div className="flex items-start gap-2" style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.6 }}>
                {checked && (ok ? <CheckCircle2 size={17} style={{ color: "var(--c-success)", marginTop: 3, flexShrink: 0 }} /> : <XCircle size={17} style={{ color: "var(--c-danger)", marginTop: 3, flexShrink: 0 }} />)}
                <span>
                  <span style={{ color: "var(--c-text-tertiary)", marginRight: 8 }}>Q{i + 1}.</span>
                  {q.q}
                </span>
              </div>
              <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
                {q.o.map((opt, oi) => {
                  const on = my === oi;
                  const isKey = checked && oi === q.a;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={checked}
                      onClick={() => setPicked((p) => ({ ...p, [i]: oi }))}
                      style={{ textAlign: "left", fontSize: 13.5, lineHeight: 1.5, padding: "10px 14px", borderRadius: 12, cursor: checked ? "default" : "pointer", fontFamily: "inherit", border: isKey ? "1.5px solid var(--c-success)" : on ? "1.5px solid var(--c-brand-gold)" : "1px solid var(--c-border-faint)", background: on ? "var(--c-brand-gold-tint)" : "var(--c-surface)", color: "var(--c-text-primary)", fontWeight: on || isKey ? 600 : 400 }}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </button>
                  );
                })}
              </div>
              {checked && <div style={{ fontSize: 13, marginTop: 8, lineHeight: 1.7, color: "var(--c-text-secondary)" }}>{q.e}</div>}
            </div>
          );
        })}
        <div className="mt-8 flex items-center gap-4 flex-wrap">
          {!checked ? (
            <>
              <button type="button" onClick={check} disabled={answered < total || busy} style={{ ...goldBtn, ...(answered < total ? { background: "var(--c-surface-sunken, var(--c-surface-muted))", color: "var(--c-text-tertiary)", cursor: "not-allowed" } : {}) }}>
                {busy ? "Checking…" : "Check answers"}
              </button>
              {answered < total && <span style={{ fontSize: 12.5, color: "var(--c-text-tertiary)" }}>{answered}/{total} answered</span>}
              {failed === "check" && <span style={{ fontSize: 12.5, color: "var(--c-danger)" }}>Could not check. Try again.</span>}
            </>
          ) : (
            <>
              <button type="button" onClick={() => { setPicked({}); setChecked(false); }} style={goldBtn}>
                Try again
              </button>
              <button type="button" onClick={() => setOpenId(null)} className="inline-flex items-center gap-2" style={{ ...goldBtn, background: "transparent", color: "var(--c-text-primary)", border: "1px solid var(--c-border-faint)" }}>
                Another set <ArrowRight size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
