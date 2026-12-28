import { NotAllowed, rpc, type Candidates, type Channel, type NewLead } from "./database";
import { alreadySent, buildCapsuleMail, capsuleClaim, capsuleToSend, waitingFor } from "./capsule";
import { buildDateMail, dueDates, type Reminder } from "./dates";
import { askedWith, buildEmail, buildReply, newLeadAlert } from "./emails";
import { gmailReady, openGmail } from "./gmail";
import { dueStep, emailDays, emailHour, REPLY_STEP, WHATSAPP_DAYS, whatsappHour, wroteToday } from "./schedule";
import * as wa from "./whatsapp";

/* Gmail allows about 500 a day. The WhatsApp limit is low on purpose: IPM Careers keeps its own to 25 a day,
   so that WhatsApp does not restrict a new number. */
const EMAILS_A_DAY = 300;
const EMAILS_A_RUN = 15;
const CAPSULES_A_DAY = 200; // on top of the 300, and still inside what Gmail allows
const WHATSAPPS_A_DAY = 10;

const short = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 250);

async function sendEmails(key: string, now: number, stopAt: number) {
  const fresh = await rpc<NewLead[]>("clatutor_new_leads", { key });
  const { leads, last_day } = await rpc<Candidates>("clatutor_follow_up_candidates", { key, channel: "Email" });
  const asked = new Map(fresh.map((lead) => [lead.id, lead]));
  // Someone who enquires again gets an answer to that, unless we have already written to them today.
  const reply = (lead: Candidates["leads"][number]) => {
    const again = asked.get(lead.id);
    return again && again.enquiries > 1 && lead.history.length && !wroteToday(lead, now) ? REPLY_STEP + again.enquiries : null;
  };
  const due = leads
    .map((lead) => ({ lead, step: reply(lead) ?? dueStep(lead, emailDays(lead, now), now) }))
    .filter((d): d is { lead: typeof d.lead; step: number } => d.step !== null && (d.step > REPLY_STEP || emailHour(d.step, now)))
    .sort((a, b) => (a.step % REPLY_STEP) - (b.step % REPLY_STEP)) // welcomes and answers first
    .slice(0, Math.max(0, Math.min(EMAILS_A_RUN, EMAILS_A_DAY - last_day)));
  if (!due.length && !fresh.length) return { alerts: 0, due: 0, sent: 0, failed: 0 };

  const gmail = openGmail();
  let sent = 0;
  let failed = 0;
  try {
    await gmail.check(); // a wrong password stops here, before any step is used up
    for (const lead of fresh) {
      if (!(await claim(key, lead.id, "Alert", lead.enquiries, "New enquiry"))) continue;
      const error = await gmail.alert(newLeadAlert(lead)).then(() => "", short);
      if (error) console.error("New lead alert failed:", error);
      await result(key, lead.id, "Alert", lead.enquiries, error ? "failed" : "sent", error);
    }
    for (const { lead, step } of due) {
      if (Date.now() > stopAt) break;
      const form = askedWith(asked.get(lead.id));
      const mail = step > REPLY_STEP ? buildReply(lead, form) : buildEmail(lead, step, now, form);
      if (!(await claim(key, lead.id, "Email", step, mail.subject))) continue;
      try {
        await gmail.send(lead.email, mail);
        await result(key, lead.id, "Email", step, "sent");
        sent++;
      } catch (error) {
        console.error("Follow-up email failed:", short(error));
        await result(key, lead.id, "Email", step, "failed", short(error));
        failed++;
        if (failed >= 3) break;
      }
    }
  } finally {
    gmail.close();
  }
  return { alerts: fresh.length, due: due.length, sent, failed };
}

/** Emails before the dates that students picked in the command centre. */
async function sendDates(key: string, now: number, stopAt: number) {
  if (!emailHour(2, now)) return { sent: 0 };
  const due = (await rpc<Reminder[]>("clatutor_date_reminders", { key }))
    .map((reminder) => ({ reminder, dates: dueDates(reminder, now) }))
    .filter((d) => d.dates.length)
    .slice(0, EMAILS_A_RUN);
  if (!due.length) return { sent: 0 };

  const gmail = openGmail();
  let sent = 0;
  let failed = 0;
  try {
    await gmail.check();
    for (const { reminder, dates } of due) {
      if (Date.now() > stopAt || failed >= 3) break;
      const taken = [];
      for (const date of dates) {
        const id = { key, lead: reminder.lead, form: date.row.id, kind: date.kind, target: date.target };
        if (await rpc<boolean>("clatutor_date_reminder_claim", id)) taken.push({ id, date });
      }
      if (!taken.length) continue;
      const error = await gmail.send(reminder.email, buildDateMail(reminder, taken.map((t) => t.date))).then(() => "", short);
      if (error) console.error("Date reminder failed:", error);
      for (const { id } of taken) await rpc<null>("clatutor_date_reminder_result", { ...id, status: error ? "failed" : "sent", error });
      if (error) failed++;
      else sent++;
    }
  } finally {
    gmail.close();
  }
  return { sent, failed };
}

/** The day's GK capsule, in the morning, to students who asked for it. */
async function sendCapsules(key: string, now: number, stopAt: number) {
  const edition = capsuleToSend(now);
  if (!edition) return { sent: 0 };
  const reminders = await rpc<Reminder[]>("clatutor_date_reminders", { key });
  const room = CAPSULES_A_DAY - alreadySent(edition, reminders);
  const waiting = waitingFor(edition, reminders, now);
  if (waiting.length > room) console.error(`GK capsule: ${waiting.length - Math.max(0, room)} students will miss today's email. Gmail's daily limit is too low for this list.`);
  const due = waiting.slice(0, Math.max(0, Math.min(EMAILS_A_RUN, room)));
  if (!due.length) return { sent: 0 };

  const gmail = openGmail();
  let sent = 0;
  let failed = 0;
  try {
    await gmail.check();
    for (const reminder of due) {
      if (Date.now() > stopAt || failed >= 3) break;
      const id = capsuleClaim(key, reminder, edition);
      if (!(await rpc<boolean>("clatutor_date_reminder_claim", id))) continue;
      const error = await gmail.send(reminder.email, buildCapsuleMail(reminder, edition)).then(() => "", short);
      if (error) console.error("GK capsule email failed:", error);
      await rpc<null>("clatutor_date_reminder_result", { ...id, status: error ? "failed" : "sent", error });
      if (error) failed++;
      else sent++;
    }
  } finally {
    gmail.close();
  }
  return { sent, failed };
}

async function sendWhatsApps(key: string, now: number) {
  const { leads, last_day, last_month } = await rpc<Candidates>("clatutor_follow_up_candidates", { key, channel: "WhatsApp" });
  const replies = last_month || last_day ? await handleReplies(key) : 0;
  const next = leads.find((lead) => wa.indianMobile(lead.phone) && dueStep(lead, WHATSAPP_DAYS, now));
  if (!next || !whatsappHour(now) || last_day >= WHATSAPPS_A_DAY) return { replies, sent: 0 };
  if (!(await wa.numberHealthy()) || (await wa.tooManyFailures())) return { replies, sent: 0, paused: "The WhatsApp number needs a rest" };

  // One message a run, so there is never a burst from the shared number.
  const step = dueStep(next, WHATSAPP_DAYS, now)!;
  if (!(await wa.templateApproved(step))) return { replies, sent: 0, paused: "Waiting for WhatsApp to approve the message" };
  const phone = wa.indianMobile(next.phone)!;
  const busy = await wa.inAnotherChat(phone);
  if (!(await claim(key, next.id, "WhatsApp", step, wa.TEMPLATES[step - 1]))) return { replies, sent: 0 };
  if (busy) {
    await result(key, next.id, "WhatsApp", step, "skipped", "Already chatting with IPM Careers on this number");
    return { replies, sent: 0, skipped: 1 };
  }
  try {
    await wa.sendTemplate(phone, step, next.name, `clatutor-${next.id}-${step}`);
    await result(key, next.id, "WhatsApp", step, "sent");
    return { replies, sent: 1 };
  } catch (error) {
    console.error("Follow-up WhatsApp failed:", short(error));
    await result(key, next.id, "WhatsApp", step, "failed", short(error));
    return { replies, sent: 0, failed: 1 };
  }
}

async function handleReplies(key: string) {
  let saved = 0;
  for (const reply of await wa.newReplies(30 * 60_000)) {
    const optOut = wa.optsOut(reply.text);
    const state = await rpc<string>("clatutor_follow_up_reply", {
      key, phone: reply.phone, message_id: reply.id, body: reply.text, at: reply.at, opt_out: optOut,
    });
    if (state !== "new" && state !== "again") continue;
    saved++;
    const answer = optOut ? (wa.birdStops(reply.text) ? null : wa.GOODBYE) : state === "new" ? wa.THANKS : null;
    if (answer) await wa.sendText(reply.phone, answer, `clatutor-reply-${reply.id}`).catch((error) => console.error("Reply not sent:", short(error)));
  }
  return saved;
}

const claim = (key: string, lead: string, channel: Channel, step: number, subject: string) =>
  rpc<boolean>("clatutor_follow_up_claim", { key, lead, channel, step, subject });
const result = (key: string, lead: string, channel: Channel, step: number, status: "sent" | "failed" | "skipped", error = "") =>
  rpc<null>("clatutor_follow_up_result", { key, lead, channel, step, status, error });

/** One run. A channel does nothing until its password or key is set, and trouble in one never stops the other. */
export async function runFollowUps(key: string, now = Date.now()) {
  const stopAt = Date.now() + 40_000;
  const guard = (work: Promise<object>) => work.catch((error) => {
    if (error instanceof NotAllowed) throw error;
    console.error("Follow-ups:", short(error));
    return { error: short(error) };
  });
  const [email, dates, capsule, whatsapp] = await Promise.all([
    gmailReady() ? guard(sendEmails(key, now, stopAt)) : "off",
    gmailReady() ? guard(sendDates(key, now, stopAt)) : "off",
    gmailReady() ? guard(sendCapsules(key, now, stopAt)) : "off",
    wa.whatsappReady() ? guard(sendWhatsApps(key, now)) : "off",
  ]);
  return { email, dates, capsule, whatsapp };
}
