import { buildEmail } from "@/followups/emails";
import { gmailReady, openGmail } from "@/followups/gmail";
import { EMAIL_DAYS } from "@/followups/schedule";
import { whatsappReady } from "@/followups/whatsapp";
import { answer, asStaff, Refused } from "@/crm/server/staff";

export const maxDuration = 30;

/* What a Class 11 student who enquired today would get. The token is not a real one. */
function sampleEmail(step: number) {
  if (!Number.isInteger(step) || step < 1 || step > EMAIL_DAYS.length) throw new Refused("There is no such email.", 404);
  const now = Date.now();
  return buildEmail({
    id: "sample", name: "Ananya", phone: "", email: "", class: "Class 11", centre: "", created_at: now, start: now, history: [],
    token: "00000000-0000-0000-0000-000000000000",
  }, step, now);
}

/** With ?preview=all, the ten subjects. With ?preview=3, email 3 as a student would see it. Otherwise, whether Gmail and WhatsApp are connected. */
export const GET = (request: Request) =>
  answer(async () => {
    const preview = new URL(request.url).searchParams.get("preview");
    if (preview === "all") return { subjects: EMAIL_DAYS.map((_, i) => sampleEmail(i + 1).subject) };
    if (preview) {
      const { subject, html } = sampleEmail(Number(preview));
      return { subject, html };
    }
    await asStaff(request, "clatutor_crm_session");
    return { gmail: gmailReady(), whatsapp: whatsappReady() };
  });

/** Sends one of the automatic emails to the person who is signed in, and to nobody else. */
export const POST = (request: Request) =>
  answer(async () => {
    const me = await asStaff<{ email: string }>(request, "clatutor_crm_session");
    const { step } = (await request.json().catch(() => ({}))) as { step?: number };
    const mail = sampleEmail(Number(step));
    if (!gmailReady()) throw new Refused("The CLATutor Gmail is not connected yet, so nothing was sent.", 503);
    const gmail = openGmail();
    try {
      await gmail.send(me.email, { ...mail, subject: `[Test] ${mail.subject}` });
    } catch (error) {
      console.error("CRM test email failed:", error instanceof Error ? error.message : error);
      throw new Refused("Gmail refused the test email.", 502);
    } finally {
      gmail.close();
    }
    return { sentTo: me.email };
  });
