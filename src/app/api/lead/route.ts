import { after, NextResponse } from "next/server";
import { alertUnsaved } from "@/pranab/alert";
import { storeLead } from "@/pranab/database";
import { cleanEmail, cleanPhone, type LeadInput } from "@/pranab/lead";

export async function POST(request: Request) {
  const lead = (await request.json().catch(() => null)) as LeadInput | null;
  if (!lead || typeof lead.phone !== "string" || !cleanPhone(lead.phone) || typeof lead.form !== "string") {
    return NextResponse.json({ error: "Enter a phone number with at least 10 digits." }, { status: 400 });
  }
  if ((lead.reminders || lead.dailyGk) && !cleanEmail(String(lead.email ?? ""))) {
    return NextResponse.json({ error: "Enter an email address." }, { status: 400 });
  }
  if (lead.company) return NextResponse.json({ saved: true });
  const enquiry = { ...lead, chat: Array.isArray(lead.chat) ? lead.chat : [] };
  const saved = await storeLead(enquiry);
  if (!saved) after(() => alertUnsaved(enquiry));
  return NextResponse.json({ saved }, { status: saved ? 200 : 503 });
}
