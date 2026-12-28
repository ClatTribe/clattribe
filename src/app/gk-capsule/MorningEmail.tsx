"use client";

import { useEffect, useRef, useState } from "react";
import { cleanEmail, cleanPhone } from "@/pranab/lead";
import { saveLead } from "@/pranab/save";
import { site } from "@/site/data";

/** Asks for an email address, so that each new capsule arrives in the morning. */
export default function MorningEmail({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"form" | "saving" | "saved" | "failed">("form");
  const [error, setError] = useState<{ field: "phone" | "email"; text: string } | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const wrong = (field: "phone" | "email", text: string) => {
      setState("form");
      setError({ field, text });
      form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
    };
    if (!cleanEmail(get("email"))) return wrong("email", "Check the email address.");
    if (!cleanPhone(get("phone"))) return wrong("phone", "Enter a 10-digit mobile number.");
    setError(null);
    setState("saving");
    const result = await saveLead({
      name: get("name"), phone: get("phone"), email: get("email"), company: get("company"),
      form: "GK capsule by email", dailyGk: true, question: "Wants the GK capsule by email every morning",
    });
    if (result === "rejected") return wrong("email", "Check the email address and mobile number.");
    setState(result);
    if (result === "saved") onSaved();
  }

  const alert = (field: string) => error?.field === field && <p className="a-error" id={`gk-mail-${field}`} role="alert">{error.text}</p>;
  const describe = (field: string) => (error?.field === field ? { "aria-invalid": true, "aria-describedby": `gk-mail-${field}` } : {});
  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className="a-remind" aria-labelledby="gk-mail-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && close()}>
      <div>
        <button type="button" className="a-remind-close" onClick={close} aria-label="Close">×</button>
        {state === "saved" ? (
          <>
            <h2 id="gk-mail-title">You’re on the list</h2>
            <p>Your first capsule comes tomorrow morning. If you don’t see it, look in your spam folder and mark it as safe.</p>
            <button type="button" className="a-btn" onClick={close}>Back to the capsule</button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="gk-mail-title">Get the capsule every morning</h2>
            <p>The day’s stories in your inbox from 7 am, with a link to the passage. It’s free.</p>
            <label className="a-field"><span>Name</span><input name="name" autoComplete="name" maxLength={80} /></label>
            <label className="a-field"><span>Email</span><input name="email" type="email" autoComplete="email" maxLength={120} {...describe("email")} /></label>
            {alert("email")}
            <label className="a-field"><span>Mobile number</span><input name="phone" type="tel" autoComplete="tel" maxLength={20} {...describe("phone")} /></label>
            {alert("phone")}
            <input name="company" className="a-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {state === "failed" && <p className="a-error" role="alert">We couldn’t save this just now. Try again in a minute, or call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.</p>}
            <button className="a-btn" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Send it to me"}</button>
            <p className="a-small-print">CLATutor may also call, WhatsApp or email you about your CLAT preparation. Every email has a link to stop.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
