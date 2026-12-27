import nodemailer from "nodemailer";
import type { Mail } from "./emails";

/* Gmail with an app password. CLATUTOR_SMTP_URL replaces Gmail in tests. */
export const gmailUser = () => process.env.CLATUTOR_GMAIL_USER?.trim() ?? "";
const password = () => process.env.CLATUTOR_GMAIL_APP_PASSWORD?.replace(/\s/g, "") ?? "";
export const gmailReady = () => !!gmailUser() && !!password();

function createTransport() {
  if (process.env.CLATUTOR_SMTP_URL) return nodemailer.createTransport(process.env.CLATUTOR_SMTP_URL);
  return nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true, auth: { user: gmailUser(), pass: password() },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15_000,
  });
}

export function openGmail() {
  const transport = createTransport();
  return {
    check: () => transport.verify(),
    send: (to: string, mail: Mail) =>
      transport.sendMail({
        from: { name: "CLATutor", address: gmailUser() },
        to,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        headers: { "List-Unsubscribe": `<${mail.unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      }),
    alert: (mail: Pick<Mail, "subject" | "html" | "text">) =>
      transport.sendMail({ from: { name: "CLATutor website", address: gmailUser() }, to: process.env.CLATUTOR_ALERTS_TO || gmailUser(), ...mail }),
    close: () => transport.close(),
  };
}

/** One plain email from the CLATutor Gmail. False, never an error, if Gmail isn't set up or refuses it. */
export async function sendMail({ to, subject, text, html, replyTo }: { to: string; subject: string; text: string; html?: string; replyTo?: string }): Promise<boolean> {
  if (!gmailReady()) return false;
  const transport = createTransport();
  try {
    await transport.sendMail({ from: { name: "CLATutor website", address: gmailUser() }, to, subject, text, html, replyTo });
    return true;
  } catch (error) {
    console.error("Email not sent:", error instanceof Error ? error.message : error);
    return false;
  } finally {
    transport.close();
  }
}
