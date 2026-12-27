"use client";
import { useState } from "react";
import { centres, site, whatsappLink } from "./data";

/* Opens WhatsApp with the details filled in. Nothing is stored: the site's old enquiry
   endpoint writes to the database behind the live CRM, so this form must not use it. */
export default function CounsellingForm() {
  const [sentLink, setSentLink] = useState<string | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const lines = [
      "Hello CLATutor, I would like a free counselling session.",
      `Name: ${get("name")}`,
      `Phone: ${get("phone")}`,
      `Class: ${get("stage")}`,
      `Prefers: ${get("centre")}`,
    ];
    if (get("question")) lines.push(`Question: ${get("question")}`);
    const link = whatsappLink(lines.join("\n"));
    window.open(link, "_blank", "noopener");
    setSentLink(link);
  }

  if (sentLink) {
    return (
      <div className="ct-form" role="status">
        <h3>Press send in WhatsApp to finish</h3>
        <p>
          We opened a message to CLATutor with your details filled in. If WhatsApp did not open,{" "}
          <a href={sentLink}>open it here</a> or call <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>.
        </p>
        <button type="button" className="ct-button ct-button-line" onClick={() => setSentLink(null)}>
          Change my details
        </button>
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
          pattern="[+0-9 ]{10,16}"
          title="Enter a phone number with at least 10 digits"
        />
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
        <button type="submit" className="ct-button">Continue in WhatsApp</button>
        <p className="ct-form-hint">This opens WhatsApp with your details filled in. You press send.</p>
      </div>
    </form>
  );
}
