"use client";
import { useState } from "react";
import { site, whatsappLink } from "@/site/data";
import { cleanEmail, cleanPhone, type ChatLine } from "./lead";
import { saveLead } from "./save";

/** Name and number. Tells the visitor it is saved only when the database has confirmed it. */
export default function CallbackForm({ form, button, chat, onSaved }: {
  form: string;
  button: string;
  chat?: ChatLine[];
  onSaved: (name: string, phone: string) => void;
}) {
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = cleanPhone(String(data.get("phone") ?? ""));
    if (!phone) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    const typedEmail = String(data.get("email") ?? "").trim();
    const email = cleanEmail(typedEmail);
    if (typedEmail && !email) {
      setError("Check the email address, or leave it empty.");
      return;
    }
    setError("");
    setState("sending");
    const result = await saveLead({ name, phone, email: email ?? "", form, chat, company: String(data.get("company") ?? "") });
    if (result === "saved") return onSaved(name, phone);
    setLink(whatsappLink(`Hello CLATutor, please call me back.\nName: ${name}\nPhone: ${phone}`));
    setState("failed");
  }

  return (
    <form className="pr-form" onSubmit={submit} noValidate>
      <input name="name" placeholder="Name" aria-label="Name" autoComplete="name" maxLength={80} />
      <input
        name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20}
        placeholder="Mobile number" aria-label="Mobile number"
        aria-invalid={!!error} aria-describedby={error ? "pr-phone-error" : undefined}
      />
      <input name="email" type="email" autoComplete="email" maxLength={120} placeholder="Email (optional)" aria-label="Email (optional)" />
      <input name="company" className="pr-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {error && <p id="pr-phone-error" className="pr-error" role="alert">{error}</p>}
      {state === "failed" && (
        <p className="pr-error" role="alert">
          We couldn’t save your number just now. <a href={link} target="_blank" rel="noopener">Send it on WhatsApp</a> or call{" "}
          <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
        </p>
      )}
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Saving…" : state === "failed" ? "Try again" : button}
      </button>
      <p className="pr-small">CLATutor will call or WhatsApp you about your enquiry, and email you if you add an address. Under 18? A parent’s number is fine.</p>
    </form>
  );
}
