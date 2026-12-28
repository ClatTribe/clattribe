import { DAILY_GK } from "@/followups/capsule";
import { reminderItems } from "@/followups/dates";
import { cleanEmail, cleanPhone, hideContacts, type LeadInput, type Visit } from "./lead";

/* CLATutor's leads have their own schema in IPM Careers' Supabase project, never the database behind
   the old site and its CRM. This is Supabase's publishable key: it can add an enquiry through
   clatutor_capture_lead and cannot read any back. See supabase/clatutor/leads.sql. */
export const supabaseUrl = process.env.CLATUTOR_SUPABASE_URL || "https://wogsqzpjwhwkodmaeevr.supabase.co";
export const supabaseKey = process.env.CLATUTOR_SUPABASE_KEY || "sb_publishable_p2QMgoxJ0YIF2tdO7uQVLw_b1FyKntP";

const cut = (text: unknown, max: number) => String(text ?? "").trim().slice(0, max);

/* The names used by the source filter in the CLATutor CRM. */
function sourceName(visit?: Visit) {
  const from = `${visit?.source ?? ""} ${visit?.referrer ?? ""}`.toLowerCase();
  if (/insta/.test(from)) return "Instagram";
  if (/youtu/.test(from)) return "YouTube";
  if (/google/.test(from)) return "Google";
  return "Website";
}

function arrival(visit?: Visit) {
  const ad = [visit?.source, visit?.medium, visit?.campaign].filter(Boolean).join(" / ");
  return [ad || visit?.referrer, visit?.landing && `first page ${visit.landing}`].filter(Boolean).join(", ");
}

/** True only when the database has confirmed the enquiry. */
export async function storeLead(lead: LeadInput): Promise<boolean> {
  const phone = cleanPhone(cut(lead.phone, 40));
  if (!phone) return false;
  const email = cleanEmail(cut(lead.email, 200)) ?? "";
  const dates = [...reminderItems(lead.reminders), ...(lead.dailyGk ? [{ form: DAILY_GK, seen: "" }] : [])];
  const now = Date.now();
  const from = arrival(lead.visit);
  const entries = [
    { type: "system", channel: "Web", timestamp: now, content: cut(`${lead.form} on ${lead.page ?? "the website"}${from ? `. Came from ${from}` : ""}`, 400) },
    ...(lead.question ? [{ type: "incoming", channel: "Web", timestamp: now, content: cut(lead.question, 1000) }] : []),
    ...(lead.chat ?? []).slice(-20).map((line, i) => ({
      type: line.role === "user" ? "incoming" : "outgoing",
      channel: "Web",
      timestamp: now + i + 1,
      content: cut(line.role === "user" ? hideContacts(line.content) : `Pranab AI: ${line.content}`, 1000),
    })),
  ];
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${dates.length && email ? "clatutor_save_date_reminders" : "clatutor_capture_lead"}`, {
      method: "POST",
      headers: { apikey: supabaseKey, "content-type": "application/json" },
      body: JSON.stringify({
        lead: {
          phone,
          name: cut(lead.name, 80),
          email,
          exam: cut(lead.exam, 40),
          class: cut(lead.studentClass, 40),
          centre: cut(lead.centre, 40),
          source: sourceName(lead.visit),
          conversations: entries,
        },
        ...(dates.length && email && { address: email, items: dates }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Lead not saved:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("Lead not saved:", error);
    return false;
  }
}
