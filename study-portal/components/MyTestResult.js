// ============================================================
// components/MyTestResult.js, result, analysis and solutions of a student's
// own test. Opens again any time from Make My Test, History or its link.
// ============================================================
import { explainIt } from "@/lib/trainerApi";
import { useState } from "react";
import { tidyQuestion } from "@/lib/tidyQuestion";
import Link from "next/link";
import { Lock } from "lucide-react";
import { supabase } from "@/utils/supabaseClient";
import { openUpsell } from "@/lib/demo";
import { getLang } from "@/lib/lang";
import ReportIssue from "./ReportIssue";
import { DAILY_DOUBTS, PYQ_ID_OFFSET } from "./MistakeVault";
import { plural } from "./MakeMyTest";

export const resCss = `
.mr-in{max-width:860px;margin:0 auto;padding:20px 20px 80px}
.mr-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
.mr-big{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-top:12px}.mr-big b{font-size:50px;font-weight:600;line-height:1;color:var(--c-brand-gold);font-variant-numeric:tabular-nums}
.mr-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:18px;border-top:1px solid var(--c-border-faint);padding-top:16px}.mr-facts b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.mr-facts span{font-size:13.5px;color:var(--c-text-secondary)}
.mr-tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 14px;padding:12px 0;border-top:1px solid var(--c-border-faint)}.mr-tr small{color:var(--c-text-secondary);font-size:13px;margin-left:8px}
.mr-tr i{grid-column:1/-1;height:7px;border-radius:4px;background:var(--c-surface-sunken);overflow:hidden}.mr-tr i u{display:block;height:100%;background:var(--c-success)}
.mr-vault{display:flex;justify-content:space-between;align-items:center;gap:14px;background:var(--c-brand-gold-tint);border-radius:14px;padding:14px 18px;margin-bottom:20px}
.mr-acts{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 20px}
.mr-q{font-size:16px;line-height:1.65;overflow-x:auto}.mr-q p{margin:0 0 10px}.mr-q img,.mr-pic{max-width:100%;height:auto;background:#fff;border-radius:6px}
.mr-clip{max-height:230px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.mr-q img,.mr-pic,.mr-sol img{cursor:zoom-in}
.mr-zoom{position:fixed;inset:0;z-index:95;background:var(--c-bg);overflow:auto;padding:64px 18px 24px}.mr-zoom img{display:block;max-width:none;background:#fff;padding:10px;border-radius:8px}.mr-zoom button{position:fixed;top:12px;right:16px;background:var(--c-surface)}
.mr-meta{font-size:13.5px;color:var(--c-text-secondary);margin-bottom:10px}
.mr-o{display:flex;gap:12px;align-items:center;min-height:46px;border:1px solid var(--c-border-soft);border-radius:12px;padding:8px 14px;margin-top:9px;overflow-wrap:anywhere}.mr-o img{max-height:90px;max-width:100%;background:#fff;border-radius:6px;padding:4px}
.mr-o.y{background:var(--c-success-soft);border-color:var(--c-success)}.mr-o.x{background:var(--c-danger-soft);border-color:var(--c-danger)}.mr-o em{margin-left:auto;font-style:normal;font-size:13px;font-weight:600;white-space:nowrap}
.mr-sol{margin-top:16px;border-top:1px solid var(--c-border-faint);padding-top:14px;overflow-x:auto;line-height:1.65}.mr-sol p{margin:0 0 9px}.mr-sol img{max-width:100%;height:auto;background:#fff}
.mr-ai{background:var(--c-surface-sunken);border-radius:12px;padding:12px 14px;margin-top:12px;white-space:pre-wrap;font-size:14.5px}
.mr-shut{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-top:16px;background:var(--c-brand-gold-tint);border-radius:12px;padding:13px 16px}
@media(max-width:560px){.mr-facts{grid-template-columns:repeat(2,minmax(0,1fr))}.mr-in{padding:14px 14px 70px}.mr-vault,.mr-shut{flex-direction:column;align-items:stretch;text-align:left}.mr-acts>*{flex:1 1 100%}}
`;
export const clockText = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim() : `${s} s`);
const L = "ABCDEFGH";
// the id the vault, doubts and guesses use for this question
export const vaultId = (key) => (key[0] === "p" ? -(PYQ_ID_OFFSET + Number(key.slice(1))) : Number(key.slice(1)));
const words = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// the question itself, which stands last under a long passage
export function lastBlock(html) {
  const b = String(html || "").match(/<p[\s\S]*?<\/p>/gi);
  const t = (b || []).filter((x) => words(x)).pop() || "";
  return words(t).length < 400 ? t : "";
}
// Many older questions are pictures of text, too small on a phone: one tap opens them big.
export function pictureTap(e, open) {
  const t = e.target;
  if (!t || t.tagName !== "IMG" || t.closest("button") || !t.naturalWidth) return;
  open({ src: t.currentSrc || t.src, w: t.naturalWidth > 3 * t.naturalHeight ? Math.max(t.naturalWidth, 700) : t.naturalWidth });
}
export function Zoom({ pic, onClose }) {
  if (!pic) return null;
  return <div className="mr-zoom" role="dialog" aria-label="Picture" onClick={onClose}><button type="button" className="mt-line">Close</button><img src={pic.src} alt="" style={{ width: pic.w }} /></div>;
}

function Bars({ title, rows }) {
  if (!rows || !rows.length) return null;
  return (
    <section className="mt-card"><h2 className="ds-display" style={{ marginBottom: 8 }}>{title}</h2>
      {rows.map((r) => (
        <div className="mr-tr" key={r.id}><span>{r.name}{r.secs >= r.total && <small>{clockText(Math.round(r.secs / r.total))} a question</small>}</span><b>{r.right} of {r.total}</b><i><u style={{ width: `${Math.round((100 * r.right) / r.total)}%` }} /></i></div>
      ))}
    </section>
  );
}

export function Question({ q, n, email }) {
  const [ai, setAi] = useState(null);
  const [guess, setGuess] = useState(false);
  const [whole, setWhole] = useState(false);
  const long = words(q.question).length > 700, tail = long ? lastBlock(q.question) : "";
  const word = q.verdict === true ? "Right" : q.verdict === false ? "Wrong" : "Left";
  const tone = q.verdict === true ? "var(--c-success)" : q.verdict === false ? "var(--c-danger)" : "var(--c-text-secondary)";
  const ask = async () => {
    setAi({ wait: true });
    const id = vaultId(q.id);
    try {
      const j = await explainIt({ question_id: id,
        question: words(q.question).slice(0, 5900), lang: getLang(), options: q.options ? q.options.map((o, i) => `${L[i]}. ${o.title}`).join(" | ") : "",
        correct: q.options ? (q.options[q.right - 1] || {}).title : String(q.right), picked: q.verdict === false && q.options ? (q.options[Number(q.answer) - 1] || {}).title || null : null,
      });
      setAi({ text: j.explanation });
    } catch (e) { setAi({ text: e.status === 429 ? `You have used today's ${DAILY_DOUBTS} explanations. More tomorrow, or ask a mentor from the Doubts page.` : "This is not available right now. Please try again in a while." }); }
  };
  const flag = async () => {
    const { error } = await supabase.from("user_lucky_guesses").insert({ user: email, question_id: vaultId(q.id), source: "test" });
    if (!error || /duplicate|unique/i.test(error.message || "")) setGuess(true);
  };
  if (q.gone) return <section className="mt-card"><div className="mr-meta">Question {n}, {q.topic}. <b style={{ color: tone }}>{word}</b></div>This question is being corrected by our team.</section>;
  return (
    <section className="mt-card" id={`q${n}`}>
      <div className="mr-meta">Question {n}, {q.topic}, {q.level}. <b style={{ color: tone }}>{word}</b>{q.secs > 0 ? `, ${clockText(q.secs)}` : ""}. {q.source}</div>
      <div className={`mr-q qcontent ${long && !whole ? "mr-clip" : ""}`} dangerouslySetInnerHTML={{ __html: tidyQuestion(q.question) }} />
      {long && !whole && <><button type="button" className="mt-txt" onClick={() => setWhole(true)}>Show the full passage</button>{tail && <div className="mr-q qcontent" dangerouslySetInnerHTML={{ __html: tail }} />}</>}
      {(q.questionimage || /<img/i.test(q.question)) && <div className="mr-meta" style={{ margin: "6px 0" }}>Tap the picture to see it bigger.</div>}
      {q.questionimage && <img className="mr-pic" src={q.questionimage} alt="Question figure" />}
      {q.options ? q.options.map((o, i) => {
        const mine = String(q.answer || "") === String(i + 1), right = q.right === i + 1;
        return <div key={i} className={`mr-o ${right ? "y" : mine && q.verdict === false ? "x" : ""}`}><b>{L[i]}</b><span>{o.image ? <img src={o.image} alt={`Option ${L[i]}`} /> : o.title}</span>{(mine || right) && <em>{mine ? "Your answer" : "Correct"}</em>}</div>;
      }) : (
        <>
          {!q.closed && <div className="mr-o y"><span>Correct answer: <b>{q.right}</b></span></div>}
          {q.answer != null && q.verdict !== true && <div className="mr-o x"><span>Your answer: <b>{q.answer}</b></span></div>}
        </>
      )}
      {q.closed ? (
        <div className="mr-shut"><span><Lock size={14} style={{ display: "inline", verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />The answer and full solution are in the full version.</span><button type="button" className="mt-line" onClick={() => openUpsell("my-test-solution")}>Unlock</button></div>
      ) : (
        <>
          <div className="mr-sol qcontent"><b>Solution</b>
            {q.solution && <div style={{ marginTop: 6 }} dangerouslySetInnerHTML={{ __html: q.solution }} />}
            {q.solutionimage && <img src={q.solutionimage} alt="Solution" />}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {!ai && <button type="button" className="mt-txt" onClick={ask}>Still not clear? Explain it simply</button>}
            {q.verdict === true && (guess ? <span className="mr-meta" style={{ margin: "10px 0" }}>Added to your vault as a lucky guess</span> : <button type="button" className="mt-txt" onClick={flag}>I guessed this one</button>)}
          </div>
          {ai && <div className="mr-ai" role="status">{ai.wait ? "Writing a simple explanation" : ai.text}</div>}
          <ReportIssue source={q.id[0] === "c" ? "bank" : "pyq"} questionId={Number(q.id.slice(1))} user={email} />
        </>
      )}
    </section>
  );
}

// says plainly what was added when the bank had too few questions of the exact choice
export function addedNote({ added }) {
  if (!added) return "";
  const bits = [added.level > 0 && `${added.level} from the nearest level`, added.topic > 0 && `${added.topic} from nearby topics`, added.solved > 0 && `${added.solved} you had solved before`].filter(Boolean);
  return bits.length ? `To make your test complete we added ${bits.join(", ")}.` : "";
}

export default function MyTestResult({ data, email, onAgain, busy, err }) {
  const [show, setShow] = useState("all");
  const qs = data.questions, wrong = qs.filter((q) => q.verdict === false).length, left = qs.filter((q) => q.verdict == null).length;
  const list = qs.map((q, i) => ({ q, n: i + 1 })).filter(({ q }) => show === "all" || (show === "wrong" ? q.verdict === false : q.verdict == null));
  const done = data.right + data.wrong, weakest = data.topics.find((t) => t.right < t.total);
  return (
    <>
      <section className="mt-card">
        <h1 className="ds-display" style={{ fontSize: 24 }}>{data.title}</h1>
        <div className="mr-big"><b className="ds-display">{data.score}</b><span>out of {data.max} marks{data.exam ? `, ${data.exam} speed` : ""}</span></div>
        <div className="mr-facts">
          <div><b>{data.right}</b><span>right</span></div><div><b>{data.wrong}</b><span>wrong</span></div><div><b>{data.left}</b><span>left</span></div>
          <div><b>{done ? `${Math.round((100 * data.right) / done)}%` : "0%"}</b><span>accuracy{data.spent ? `, in ${clockText(data.spent)}` : ""}</span></div>
        </div>
      </section>
      {wrong > 0 && <div className="mr-vault"><span><b>{plural(wrong, "mistake")} added to your Mistake Vault.</b> You will see {wrong === 1 ? "it" : "them"} again in 3 days, until {wrong === 1 ? "it is" : "they are"} fixed.</span><Link className="mt-line" href="/vault">Open vault</Link></div>}
      {err && <p className="mt-warn" role="alert" style={{ marginBottom: 16 }}>{err}</p>}
      <div className="mr-acts">
        <Link className="mt-go" href="/make-test">Make another test</Link>
        {wrong + left > 0 && <button type="button" className="mt-line" disabled={busy} onClick={() => (data.locked ? openUpsell("my-test-again") : onAgain())}>{data.locked && <Lock size={13} style={{ marginRight: 6 }} aria-hidden="true" />}{busy ? "Making your test" : `Try the ${wrong + left} wrong and left again`}</button>}
      </div>
      {addedNote(data) && <p className="mt-lead">{addedNote(data)}</p>}
      <Bars title="By topic, weakest first" rows={data.topics} />
      {data.levels.length > 1 && <Bars title="By level" rows={data.levels} />}
      {data.locked && (
        <div className="mt-free"><div><b>{weakest ? `${weakest.name} needs work` : "Good start"}</b>{weakest ? "In the full version you can make a test on just this topic, at any level, and see every solution." : "In the full version you can go for the hard level and longer tests."}</div><button type="button" className="mt-go" onClick={() => openUpsell("my-test-result")}>Unlock everything</button></div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", margin: "28px 0 14px" }}>
        <h2 className="ds-display">Solutions</h2>
        <div className="mt-seg">{[["all", `All ${qs.length}`], ["wrong", `Wrong ${wrong}`], ["left", `Left ${left}`]].map(([v, l]) => <button type="button" key={v} aria-pressed={show === v} onClick={() => setShow(v)}>{l}</button>)}</div>
      </div>
      {data.locked && <p className="mt-lead">Your free test opens {data.openSolutions} full solutions.</p>}
      {list.map(({ q, n }) => <Question key={q.id} q={q} n={n} email={email} />)}
      {!list.length && <p className="mt-lead">Nothing here. Well done.</p>}
    </>
  );
}
