"use client";

import { useEffect, useRef, useState } from "react";
import { cleanEmail, cleanPhone } from "@/pranab/lead";
import { saveLead } from "@/pranab/save";
import { site } from "@/site/data";
import type { FormRow } from "../data";

/** Asks for an email address and saves which dates to write about. */
export default function DateReminders({ rows, picked, onClose, onSaved }: {
  rows: FormRow[];
  picked: string[];
  onClose: () => void;
  onSaved: (ids: string[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"form" | "saving" | "saved" | "failed">("form");
  const [error, setError] = useState<{ field: "dates" | "phone" | "email"; text: string } | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const ids = data.getAll("dates").map(String);
    const wrong = (field: "dates" | "phone" | "email", text: string) => {
      setState("form");
      setError({ field, text });
      form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
    };
    if (!ids.length) return wrong("dates", "Pick at least one date.");
    if (!cleanPhone(get("phone"))) return wrong("phone", "Enter a 10-digit mobile number.");
    if (!cleanEmail(get("email"))) return wrong("email", "Check the email address.");
    setError(null);
    setState("saving");
    const result = await saveLead({
      name: get("name"), phone: get("phone"), email: get("email"), company: get("company"),
      form: "Exam date reminders", reminders: ids,
      question: `Wants reminders for: ${rows.filter((r) => ids.includes(r.id)).map((r) => r.title).join(", ")}`,
    });
    if (result === "rejected") return wrong("email", "Check the email address and mobile number.");
    setState(result);
    if (result === "saved") onSaved(ids);
  }

  const alert = (field: string) => error?.field === field && <p className="a-error" id={`a-remind-${field}`} role="alert">{error.text}</p>;
  const describe = (field: string) => (error?.field === field ? { "aria-invalid": true, "aria-describedby": `a-remind-${field}` } : {});
  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className="a-remind" aria-labelledby="a-remind-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && close()}>
      <div>
        <button type="button" className="a-remind-close" onClick={close} aria-label="Close">×</button>
        {state === "saved" ? (
          <>
            <h2 id="a-remind-title">Your reminders are on</h2>
            <p>We will email you a week before each last date, then three days before, the day before, and on the day. If we learn of a new date, we will tell you.</p>
            <button type="button" className="a-btn" onClick={close}>Back to the dates</button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="a-remind-title">Get an email before the last date</h2>
            <p>For a last date, we write a week before, three days before, the day before, and on the day. For a result or an exam, the day before.</p>
            <fieldset {...describe("dates")}>
              <legend>Remind me about</legend>
              {rows.map((row) => (
                <label key={row.id}><input type="checkbox" name="dates" value={row.id} defaultChecked={picked.includes(row.id)} /> {row.title}</label>
              ))}
            </fieldset>
            {alert("dates")}
            <label className="a-field"><span>Name</span><input name="name" autoComplete="name" maxLength={80} /></label>
            <label className="a-field"><span>Email</span><input name="email" type="email" autoComplete="email" maxLength={120} {...describe("email")} /></label>
            {alert("email")}
            <label className="a-field"><span>Mobile number</span><input name="phone" type="tel" autoComplete="tel" maxLength={20} {...describe("phone")} /></label>
            {alert("phone")}
            <input name="company" className="a-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {state === "failed" && <p className="a-error" role="alert">We couldn’t save this just now. Try again in a minute, or call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.</p>}
            <button className="a-btn" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Turn on reminders"}</button>
            <p className="a-small-print">CLATutor may also call, WhatsApp or email you about your CLAT preparation. Every email has a link to stop.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
