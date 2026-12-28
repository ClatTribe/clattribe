import { sendMail } from "@/followups/gmail";
import { cleanPhone, type LeadInput } from "./lead";

const TO = process.env.CLATUTOR_ALERTS_TO || "ctribeweb@gmail.com";

/* Everything here was typed by a visitor, so it stays plain text and on one line. */
const line = (text: unknown, max = 200) => String(text ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function unsavedAlert(lead: LeadInput) {
  const phone = cleanPhone(lead.phone) ?? "";
  const full = phone.length === 10 ? `91${phone}` : phone;
  const visit = lead.visit;
  const from = [visit?.source, visit?.medium, visit?.campaign].filter(Boolean).join(" / ") || visit?.referrer;
  const details: [string, unknown][] = [
    ["Name", lead.name],
    ["Phone", `+${full}`],
    ["Email", lead.email],
    ["Class", lead.studentClass],
    ["Centre", lead.centre],
    ["Question", lead.question],
    ["Form", lead.form],
    ["Page", lead.page],
    ["Came from", from],
    ["Time", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })],
  ];
  const chat = (lead.chat ?? []).slice(-12).map((m) => `${m.role === "user" ? "Visitor" : "Pranab AI"}: ${line(m.content, 600)}`);
  const text = [
    "The website could not save this enquiry. Unless the same number also shows in the leads list, please add it by hand.",
    "",
    ...details.filter(([, value]) => line(value)).map(([label, value]) => `${label}: ${line(value, 600)}`),
    "",
    `WhatsApp them: https://wa.me/${full}`,
    ...(chat.length ? ["", "Chat", ...chat] : []),
  ].join("\n");
  const subject = `Lead NOT SAVED: ${line(lead.name, 60) || "No name yet"}, ${phone}`;
  return { to: TO, subject, text };
}

/** The follow-up run emails the team about every saved lead. This covers one the database missed. Never throws. */
export async function alertUnsaved(lead: LeadInput): Promise<void> {
  try {
    if (!(await sendMail(unsavedAlert(lead)))) console.error("Unsaved lead alert not sent");
  } catch (error) {
    console.error("Unsaved lead alert not sent", error);
  }
}
