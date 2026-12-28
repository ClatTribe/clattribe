"use client";
import { useState } from "react";
import { cleanPhone } from "@/pranab/lead";
import { saveLead } from "@/pranab/save";
import { centres, site, whatsappLink } from "./data";

type State = { step: "form" | "saving" | "badPhone" } | { step: "saved" | "failed"; link: string };

/* Saves the enquiry first, so it reaches CLATutor even if the visitor never sends a WhatsApp message. */
export default function CounsellingForm() {
  const [state, setState] = useState<State>({ step: "form" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const phone = e.currentTarget.elements.namedItem("phone") as HTMLInputElement;
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const correctPhone = () => {
      setState({ step: "badPhone" });
      phone.focus();
    };
    if (!cleanPhone(get("phone"))) return correctPhone();
    const lines = [
      "Hello CLATutor, I would like a free counselling session.",
      `Name: ${get("name")}`,
      `Phone: ${get("phone")}`,
      `Class: ${get("stage")}`,
      `Prefers: ${get("centre")}`,
    ];
    if (get("question")) lines.push(`Question: ${get("question")}`);
    setState({ step: "saving" });
    const result = await saveLead({
      name: get("name"),
      phone: get("phone"),
      email: get("email"),
      studentClass: get("stage"),
      centre: get("centre") === "Malleshwaram" ? "Malleswaram" : get("centre"), // the CRM's spelling
      question: get("question"),
      company: get("company"),
      form: "Counselling form",
    });
    if (result === "rejected") return correctPhone();
    setState({ step: result === "saved" ? "saved" : "failed", link: whatsappLink(lines.join("\n")) });
  }

  if (state.step === "saved" || state.step === "failed") {
    const saved = state.step === "saved";
    return (
      <div className="ct-form" role="status">
        <h3>{saved ? "Your request is saved" : "One more step: send it on WhatsApp"}</h3>
        <p>
          {saved
            ? "CLATutor will call or WhatsApp you to fix a time. To talk sooner, message them now or call "
            : "We couldn’t save your request here. Send the same details on WhatsApp, or call "}
          <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
        </p>
        <a className="ct-button" href={state.link} target="_blank" rel="noopener">{saved ? "Message on WhatsApp" : "Send on WhatsApp"}</a>
      </div>
    );
  }

  return (
    <form className="ct-form" onSubmit={submit}>
      <label>
        Student’s name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Phone number
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          pattern="[+0-9 \-]{10,18}"
          title="Enter a phone number with at least 10 digits"
          aria-invalid={state.step === "badPhone"}
          aria-describedby={state.step === "badPhone" ? "ct-phone-error" : undefined}
        />
      </label>
      {state.step === "badPhone" && <p id="ct-phone-error" className="ct-form-wide ct-form-error" role="alert">Check this number. Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9.</p>}
      <label className="ct-form-wide">
        Email (optional, for study tips and course details)
        <input name="email" type="email" autoComplete="email" maxLength={120} />
      </label>
      <label>
        Class
        <select name="stage" defaultValue="Class 12">
          <option>Class 9 or 10</option>
          <option>Class 11</option>
          <option>Class 12</option>
          <option>Finished Class 12</option>
        </select>
      </label>
      <label>
        Where would you like to study?
        <select name="centre" defaultValue="Online">
          <option>Online</option>
          {centres.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </label>
      <label className="ct-form-wide">
        What would you like to ask? (optional)
        <textarea name="question" rows={3} />
      </label>
      <div className="ct-form-wide">
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
        <button type="submit" className="ct-button" disabled={state.step === "saving"}>
          {state.step === "saving" ? "Saving…" : "Request free counselling"}
        </button>
        <p className="ct-form-hint">CLATutor will call or WhatsApp you about your enquiry, and email you if you add an address. Under 18? A parent’s number is fine.</p>
      </div>
    </form>
  );
}
