import { escapeHtml } from "@/followups/layout";
import { gmailReady, openGmail } from "@/followups/gmail";
import { siteUrl } from "@/followups/emails";
import { answer, asStaff, Refused } from "@/crm/server/staff";

export const maxDuration = 30;

type Target = { email: string; token: string; opted_out: boolean };

/** Sends one email that a counsellor wrote, and records it on the student. */
export const POST = (request: Request) =>
  answer(async () => {
    const body = (await request.json().catch(() => ({}))) as { leadId?: string; subject?: string; message?: string };
    const subject = String(body.subject ?? "").replace(/\s+/g, " ").trim().slice(0, 150);
    const message = String(body.message ?? "").trim().slice(0, 10_000);
    if (!subject || !message) throw new Refused("Write a subject and a message first.", 400);

    const target = await asStaff<Target>(request, "clatutor_crm_email_target", { lead_id: String(body.leadId ?? "") });
    if (!target.email) throw new Refused("This student has no email address.", 400);
    if (target.opted_out) throw new Refused("This student has unsubscribed from emails.", 400);
    if (!gmailReady()) throw new Refused("The CLATutor Gmail is not connected yet, so nothing was sent.", 503);

    const unsubscribe = `${siteUrl}/api/followups/unsubscribe?t=${target.token}`;
    const style = "font-family:Poppins,Arial,sans-serif;font-size:16px;line-height:26px;color:#222222";
    const paragraphs = message.split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
    const gmail = openGmail();
    try {
      await gmail.send(target.email, {
        subject,
        html: `<div style="max-width:600px;${style}">${paragraphs}<p style="margin:28px 0 0;font-size:13px;line-height:20px;color:#666666">CLATutor, CLAT coaching in Bangalore and online. <a href="${unsubscribe}" style="color:#666666">Stop these emails</a></p></div>`,
        text: `${message}\n\nCLATutor, CLAT coaching in Bangalore and online.\nStop these emails: ${unsubscribe}`,
        unsubscribe,
      });
    } catch (error) {
      console.error("CRM email failed:", error instanceof Error ? error.message : error);
      throw new Refused("Gmail refused this email, so it was not sent.", 502);
    } finally {
      gmail.close();
    }

    const entry = { day: "Email", label: subject, message, channel: "Email", sentAt: Date.now() };
    // The email has gone, so a failure to record it must not look like a failure to send.
    const recorded = await asStaff(request, "clatutor_crm_save_lead", { lead_id: body.leadId, changes: {}, additions: { sent_messages: [entry] } })
      .then(() => true, (error) => (console.error("CRM email not recorded:", error), false));
    return { sent: true, recorded };
  });
