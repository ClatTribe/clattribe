// ============================================================
// /my-test/[id], a student's own test: instructions, the exam screen (same
// as the mocks), then result, analysis and solutions. Marked on the server.
// Answers are kept in this browser until submission, the clock on the server.
// ============================================================
import { BASE } from "@/lib/brand";
import HomeLogo from "@/components/HomeLogo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Loader from "@/components/Loader";
import ThemeToggle from "@/components/ThemeToggle";
import UpsellModal from "@/components/UpsellModal";
import ExamPlayer from "@/components/ExamPlayer";
import MyTestResult, { resCss, pictureTap, Zoom } from "@/components/MyTestResult";
import { mmtCss } from "@/components/MakeMyTest";
import { getAuthHeaders } from "@/utils/authHeaders";
import { supabase } from "@/utils/supabaseClient";
import M from "@/lib/myTest";

const keyOf = (id) => `ct-mytest-${id}`;
const readDraft = (id) => { try { return JSON.parse(localStorage.getItem(keyOf(id)) || "{}") || {}; } catch (e) { return {}; } };

// questions → the exam screen's sections (each question id appears once)
export function sectionsOf(questions, marks) {
  const organized = [], subjectSections = [];
  M.SECTIONS.forEach(([sec, title]) => {
    const child = (questions || []).filter((q) => q.section === sec).map((q) => ({ id: q.id }));
    if (child.length) { organized.push({ title, child }); subjectSections.push({ pos: marks.pos, neg: marks.neg, time: 0 }); }
  });
  return { organized, subjectSections };
}

export default function MyTestPage() {
  const router = useRouter();
  const id = router.query && router.query.id;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [user, setUser] = useState(null);
  const [gender, setGender] = useState(null);
  const [answered, setAnswered] = useState([]);
  const [misc, setMisc] = useState([]);
  const [sec, setSec] = useState(0);
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pic, setPic] = useState(null); // a picture opened big
  const endRef = useRef(null), ansRef = useRef([]), miscRef = useRef([]), timesRef = useRef({}), curRef = useRef(null), busyRef = useRef(false);

  const keep = useCallback(() => { try { localStorage.setItem(keyOf(id), JSON.stringify({ a: ansRef.current, m: miscRef.current, t: timesRef.current })); } catch (e) { /* private window */ } }, [id]);
  const take = useCallback((j) => {
    if (j.state === "started") {
      endRef.current = j.endsAt ? Date.now() + (new Date(j.endsAt) - new Date(j.now)) : null; // the server's clock
      setLeft(endRef.current ? Math.max(0, Math.round((endRef.current - Date.now()) / 1000)) : null);
      const d = readDraft(id), first = sectionsOf(j.questions, j.marks).organized[0].child[0].id;
      ansRef.current = Array.isArray(d.a) ? d.a : []; miscRef.current = Array.isArray(d.m) && d.m.length ? d.m : [{ id: first, status: "pending" }]; timesRef.current = d.t || {};
      setAnswered(ansRef.current); setMisc(miscRef.current); setSec(0); setCur(Math.max(0, j.questions.findIndex((q) => q.id === first)));
    }
    setData(j);
  }, [id]);

  const post = useCallback(async (body) => {
    if (busyRef.current) return null;
    busyRef.current = true; setBusy(true); setErr("");
    let j = null;
    try {
      const r = await fetch("/api/my-test", { method: "POST", headers: { "Content-Type": "application/json", ...(await getAuthHeaders()) }, body: JSON.stringify({ id, ...body }) });
      j = await r.json();
      if (!r.ok) throw new Error(j.error);
      if (body.action !== "again") take(j);
      if (j.state === "done") { try { localStorage.removeItem(keyOf(id)); } catch (e) { /* fine */ } window.scrollTo(0, 0); }
    } catch (e) {
      j = null;
      setErr(e.message === "limit" ? "Today's free test is done. Your next one opens tomorrow." : body.action === "submit" ? "Not submitted yet. Your answers are safe on this device. Check your internet and press Submit again." : "Could not open the test. Please try again.");
    }
    busyRef.current = false; setBusy(false);
    return j;
  }, [id, take]);
  const submit = useCallback(() => {
    const answers = {};
    ansRef.current.forEach((a) => { if (a.value != null && String(a.value) !== "") answers[a.id] = String(a.value); });
    return post({ action: "submit", answers, times: timesRef.current });
  }, [post]);

  useEffect(() => {
    if (!id) return undefined;
    let off = false;
    setData(null); setErr("");
    (async () => {
      try {
        const [h, u] = [await getAuthHeaders(), await supabase.auth.getUser().catch(() => null)];
        const usr = u && u.data && u.data.user;
        if (!off && usr) { setUser(usr); setGender((usr.user_metadata || {}).gender || null); }
        const r = await fetch(`/api/my-test?id=${encodeURIComponent(id)}`, { headers: h });
        if (off) return;
        if (r.status === 401) { router.push(`/login?redirectTo=${encodeURIComponent(router.asPath)}`); return; }
        const j = await r.json();
        if (!r.ok) setErr(r.status === 404 ? "This test was not found in your account." : "Could not open the test. Please try again."); else take(j);
      } catch (e) { if (!off) setErr("Could not open the test. Please try again."); }
    })();
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const live = !!data && data.state === "started";
  useEffect(() => { curRef.current = live && data.questions[cur] ? data.questions[cur].id : null; }, [live, cur, data]);
  useEffect(() => {
    if (!live) return undefined;
    let n = 0;
    const t = setInterval(() => {
      if (document.visibilityState === "visible" && curRef.current) timesRef.current[curRef.current] = (timesRef.current[curRef.current] || 0) + 1;
      n += 1;
      if (n % 5 === 0) keep();
      if (endRef.current) {
        const s = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
        setLeft(s);
        // time is over: submit, and try again every 15 seconds if the internet is away
        if (s === 0 && (n % 15 === 0 || !endRef.tried)) { endRef.tried = true; submit(); }
      }
    }, 1000);
    return () => { clearInterval(t); endRef.tried = false; };
  }, [live, keep, submit]);

  const parts = useMemo(() => (data && data.state !== "done" ? sectionsOf(data.questions, data.marks) : null), [data]);
  const again = async () => { const j = await post({ action: "again" }); if (j && j.id) router.push(`/my-test/${j.id}?go=1`); };
  // "Start test" was already pressed on the last screen: go straight into the test
  const go = !!(router.query && router.query.go), wait = !!data && data.state === "ready" && go && !err;
  useEffect(() => { if (wait) post({ action: "start" }); }, [wait, post]);

  return (
    <div className="font-sans" style={{ background: "var(--c-bg)", minHeight: "100dvh", textAlign: "left" }} onClick={(e) => pictureTap(e, setPic)}>
      <Zoom pic={pic} onClose={() => setPic(null)} />
      <Head><title>My test | CLATutor</title></Head>
      <style dangerouslySetInnerHTML={{ __html: mmtCss + resCss }} />
      {wait && <div style={{ display: "grid", placeItems: "center", minHeight: "80vh" }}><Loader /></div>}
      {parts && !wait && (
        <ExamPlayer
          noun="test" watchTabs={false} busy={busy} testTitle={data.title} cfg={{ timeout: data.seconds || 0, switch_section: true }}
          organized={parts.organized} subjectSections={parts.subjectSections} questions={data.questions}
          currentSection={sec} setCurrentSection={setSec} currentQ={cur} setCurrentQ={setCur}
          answered={answered} miscData={misc}
          addMiscItem={(x) => { const i = miscRef.current.findIndex((m) => m.id === x.id); if (i >= 0 && x.status === "pending") return; miscRef.current = i < 0 ? [...miscRef.current, x] : miscRef.current.map((m, k) => (k === i ? x : m)); setMisc(miscRef.current); keep(); }}
          recordAnswer={(a) => { ansRef.current = [...ansRef.current.filter((x) => x.id !== a.id), { id: a.id, value: a.value }]; setAnswered(ansRef.current); keep(); }}
          clearResponse={(q) => { ansRef.current = ansRef.current.filter((x) => x.id !== q); setAnswered(ansRef.current); keep(); }}
          gamestate={live ? 1 : 0} remaining={left} userDetails={user} gender={gender}
          onSetGender={(g) => { setGender(g); supabase.auth.updateUser({ data: { gender: g } }).catch(() => {}); }}
          onStart={() => post({ action: "start" })} onSubmit={submit}
        />
      )}
      {parts && err && <div role="alert" className="mt" style={{ position: "fixed", left: 16, right: 16, bottom: 150, zIndex: 90, maxWidth: 560, margin: "0 auto" }}><p className="mt-warn" style={{ background: "#fbe3e3", color: "#0A0A0A", margin: 0 }}>{err}</p></div>}
      {!parts && (
        <div className="mt"><div className="mr-in">
          <div className="mr-top"><span style={{ display: "inline-flex", alignItems: "center", gap: 16 }}><HomeLogo><img src={BASE + "/logo.png"} alt="CLATutor" style={{ height: 28, width: "auto" }} /></HomeLogo><Link className="mt-txt" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }} href="/make-test">Back to Make My Test</Link></span><ThemeToggle inline /></div>
          {!data && !err && <div style={{ display: "grid", placeItems: "center", padding: "90px 0" }}><Loader /></div>}
          {!data && err && <div className="mt-card" role="alert">{err}</div>}
          {data && data.state === "done" && <MyTestResult data={data} email={user && user.email} onAgain={again} busy={busy} err={err} />}
        </div></div>
      )}
      <UpsellModal />
    </div>
  );
}
