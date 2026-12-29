"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { site, whatsappLink } from "@/site/data";
import { isUnder } from "@/site/routes";
import SiteLink from "@/site/SiteLink";
import CallbackForm from "./CallbackForm";
import { ASK_NAME, type ChatLine } from "./lead";
import { hasSavedLead, LEAD_SAVED, markSaved, OPEN_PRANAB, saveLead, visitDetails } from "./save";

const HELLO = "Hi, I’m Pranab AI, CLATutor’s AI assistant. Ask me about CLAT, our courses, fees or centres.";
const STORE = "pranab_chat";

const STARTERS: [route: string, nudge: string, questions: string[]][] = [
  ["/courses", "Not sure which course fits you?", ["Which course suits me?", "What is the online fee?", "When does the next batch start?"]],
  ["/centres", "Which centre is nearest to you?", ["Which centre is nearest to me?", "Can I study online instead?", "Can I visit a centre?"]],
  ["/air1", "Questions about your rank or a form date?", ["What rank do I need for NLSIU?", "Is CLAT 2027 counselling on hold?", "Which exams are still open?"]],
  ["/portal", "", ["How should I plan my week?", "How do I improve in legal reasoning?", "Can a teacher guide me?"]],
  ["/gk-capsule", "", ["How much GK does CLAT ask?", "How do I revise current affairs?", "Can a teacher guide me?"]],
  ["/", "Questions about CLAT? Ask me.", ["When is CLAT 2028?", "What is the online fee?", "Which course suits me?"]],
];
const startersFor = (path: string) => STARTERS.find(([route]) => route !== "/" && isUnder(path, route)) ?? STARTERS[STARTERS.length - 1];

/* Links, bold text and line breaks from the assistant's reply. Everything else stays plain text. */
function rich(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]{1,120})\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)|(https:\/\/[^\s)]+)|\*\*([^*]{1,200})\*\*/g;
  const clean = text.replace(/^\s*[-*] /gm, "• ").replace(/^#+ /gm, "");
  let from = 0;
  for (const m of clean.matchAll(pattern)) {
    parts.push(clean.slice(from, m.index));
    const href = m[2] ?? m[3];
    if (m[4]) parts.push(<strong key={m.index}>{m[4]}</strong>);
    else if (href.startsWith("/") && !href.startsWith("//")) parts.push(<SiteLink key={m.index} href={href}>{m[1]}</SiteLink>);
    else parts.push(<a key={m.index} href={href} target="_blank" rel="noopener noreferrer">{m[1] ?? href.replace(/^https:\/\/(www\.)?|\/$/g, "")}</a>);
    from = m.index + m[0].length;
  }
  parts.push(clean.slice(from));
  return parts;
}

type Stored = { chat: ChatLine[]; open: boolean; phone: string; nudged: boolean };

export default function PranabChat({ path, quiet }: { path: string; quiet: boolean }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState("");
  const [asking, setAsking] = useState(false);
  const [declinedAt, setDeclinedAt] = useState<number | null>(null);
  const [nudged, setNudged] = useState(false);
  const [nudge, setNudge] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [, nudgeText, questions] = startersFor(path);

  // The chat survives a reload, but not the end of the visit.
  useEffect(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Stored | null;
      if (kept) {
        setChat(kept.chat);
        setPhone(kept.phone);
        setNudged(kept.nudged);
        setOpen(kept.open);
      }
    } catch {
      /* Start fresh. */
    }
    setReady(true);
    const show = () => setOpen(true);
    addEventListener(OPEN_PRANAB, show);
    return () => removeEventListener(OPEN_PRANAB, show);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ chat: chat.slice(-30), open, phone, nudged } satisfies Stored));
    } catch {
      /* Storage can be full or refused. */
    }
  }, [ready, chat, open, phone, nudged]);

  useEffect(() => {
    if (!ready || open || nudged || quiet || !nudgeText) return;
    const timer = setTimeout(() => {
      if (hasSavedLead() || document.querySelector("dialog[open]")) return;
      setNudge(true);
      setNudged(true);
    }, 20_000);
    return () => clearTimeout(timer);
  }, [ready, open, nudged, quiet, nudgeText]);

  useEffect(() => {
    const stop = () => setNudge(false);
    addEventListener(LEAD_SAVED, stop);
    return () => removeEventListener(LEAD_SAVED, stop);
  }, []);

  useEffect(() => {
    if (!open) return;
    setNudge(false);
    // On a phone, focusing at once would cover the chat with the keyboard.
    if (!matchMedia("(pointer: coarse)").matches) input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [chat, busy, asking, open]);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  }, []);

  const thanks = (name: string, number: string, byForm: boolean) => {
    setPhone(number);
    setAsking(false);
    return `Thank you${name ? `, ${name.split(" ")[0]}` : ""}. Your number ${number} is saved, and CLATutor will call or WhatsApp you. ${byForm ? "Which class are you in?" : ASK_NAME}`;
  };

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const next: ChatLine[] = [...chat, { role: "user", content: question }];
    setChat(next);
    setDraft("");
    setBusy(true);
    const say = (content: string) => setChat([...next, { role: "assistant", content }]);
    try {
      const res = await fetch("/api/pranab", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12), phone: phone || undefined, ...visitDetails() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const answer = (await res.json()) as { reply?: string; callback?: boolean; typed?: string; saved?: boolean };

      let numberNote = "";
      if (answer.typed && answer.saved) {
        markSaved("Pranab AI chat");
        numberNote = thanks("", answer.typed, false);
      } else if (answer.typed) {
        // The server could not save it. Try once more, and keep it in this browser if that fails too.
        const retry = await saveLead({ phone: answer.typed, form: "Pranab AI chat", chat: next });
        numberNote = retry === "saved"
          ? thanks("", answer.typed, false)
          : `I couldn’t save your number just now. Please [send it on WhatsApp](${whatsappLink(`Hello CLATutor, please call me back on ${answer.typed}.`)}) or call ${site.phoneDisplay}.`;
      }
      say([answer.reply, numberNote].filter(Boolean).join("\n\n"));

      const asked = next.filter((m) => m.role === "user").length;
      const wanted = answer.callback || asked === 2;
      const rested = declinedAt === null || asked - declinedAt >= 3;
      if (!phone && !answer.typed && !hasSavedLead() && wanted && rested) setAsking(true);
    } catch {
      say("I couldn’t connect. Leave your number here, or message CLATutor on WhatsApp.");
      if (!phone) setAsking(true);
    } finally {
      setBusy(false);
    }
  }

  const lastQuestion = chat.findLast((m) => m.role === "user")?.content;
  const whatsapp = whatsappLink(
    lastQuestion ? `Hello CLATutor, I was chatting with Pranab AI on your website about: "${lastQuestion.slice(0, 200)}"` : "Hello CLATutor, I have a question about CLAT coaching.",
  );
  if (!ready) return null;

  const place = isUnder(path, "/portal") ? "nav" : isUnder(path, "/air1") || isUnder(path, "/gk-capsule") ? "corner" : "beside";
  if (!open) {
    return (
      <div className="pr-dock" data-place={place}>
        {nudge && (
          <div className="pr-nudge" role="status">
            <button type="button" onClick={() => setOpen(true)}>{nudgeText}</button>
            <button type="button" className="pr-nudge-close" onClick={() => setNudge(false)} aria-label="Dismiss">×</button>
          </div>
        )}
        <button type="button" ref={opener} className="pr-open" onClick={() => setOpen(true)} aria-label="Ask Pranab AI">
          <Image src="/brand/clatutor-mark.svg" alt="" width={36} height={36} unoptimized />
          <span><span className="pr-open-long">Ask Pranab </span>AI</span>
        </button>
      </div>
    );
  }

  return (
    <section className="pr-panel" role="dialog" aria-label="Chat with Pranab AI" onKeyDown={(e) => e.key === "Escape" && close()}>
      <header className="pr-head">
        <div>
          <h2>Pranab AI</h2>
          <p>CLATutor’s AI assistant, not a person</p>
        </div>
        <button type="button" className="pr-close" onClick={close} aria-label="Close chat">×</button>
      </header>
      <div className="pr-list" ref={list} aria-live="polite">
        <p className="pr-msg">{HELLO}</p>
        {chat.map((m, i) => <div key={i} className="pr-msg" data-me={m.role === "user" || undefined}>{m.role === "user" ? m.content : rich(m.content)}</div>)}
        {busy && <p className="pr-msg pr-typing"><span className="pr-hidden">Pranab AI is typing</span><i /><i /><i /></p>}
        {!chat.length && (
          <div className="pr-starters">
            {questions.map((q) => <button type="button" key={q} onClick={() => send(q)}>{q}</button>)}
            {!phone && <button type="button" className="pr-callme" onClick={() => setAsking(true)}>Get a free call back</button>}
          </div>
        )}
        {asking && !busy && (
          <div className="pr-ask">
            <h3>Want a teacher to call you?</h3>
            <CallbackForm
              form="Pranab AI chat" button="Call me back" chat={chat}
              onSaved={(name, number) => setChat((c) => [...c, { role: "assistant", content: thanks(name, number, true) }])}
            />
            <button type="button" className="pr-later" onClick={() => { setAsking(false); setDeclinedAt(chat.filter((m) => m.role === "user").length); }}>Not now</button>
          </div>
        )}
      </div>
      <footer className="pr-foot">
        <form onSubmit={(e) => { e.preventDefault(); send(draft); }}>
          <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder="Type your question" aria-label="Your question" enterKeyHint="send" />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
          </button>
        </form>
        <p className="pr-small">
          AI can be wrong, so confirm dates on official sites. If you share your number, this chat is saved with it.{" "}
          <a href={whatsapp} target="_blank" rel="noopener">Chat on WhatsApp</a>
        </p>
      </footer>
    </section>
  );
}
