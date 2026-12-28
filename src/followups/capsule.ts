import { readEdition, type Edition } from "@/app/gk-capsule/editions";
import { indiaToday } from "@/app/air1/form-dates";
import type { Reminder } from "./dates";
import { firstName, siteUrl, type Mail } from "./emails";
import { button, layout, lesson, list, p } from "./layout";

/* The day's GK capsule by email, for students who asked for it at /gk-capsule. The request is kept with the
   exam date reminders, under this name, so one unsubscribe link covers both. */
export const DAILY_GK = "gk-daily";
const KIND = "capsule";

const iso = (day: number) => new Date(day).toISOString().slice(0, 10);
const indiaHour = (now: number) => new Date(now + 5.5 * 3_600_000).getUTCHours();

/** Today's capsule, if it is out and it is still morning. */
export const capsuleToSend = (now: number) => (indiaHour(now) >= 7 && indiaHour(now) < 12 ? readEdition(iso(indiaToday(now))) : null);

const wants = (reminder: Reminder) => reminder.items.find((i) => i.form === DAILY_GK);

/** Students who have not had this capsule. Somebody who signed up today has just read it on the page. */
export const waitingFor = (edition: Edition, reminders: Reminder[], now: number) =>
  reminders.filter((r) => {
    const item = wants(r);
    return item && indiaToday(item.since) < indiaToday(now) && !item.sent.includes(`${KIND} ${edition.date}`);
  });

export const alreadySent = (edition: Edition, reminders: Reminder[]) =>
  reminders.filter((r) => wants(r)?.sent.includes(`${KIND} ${edition.date}`)).length;

export const capsuleClaim = (key: string, reminder: Reminder, edition: Edition) =>
  ({ key, lead: reminder.lead, form: DAILY_GK, kind: KIND, target: edition.date });

export function buildCapsuleMail(reminder: Reminder, edition: Edition): Mail {
  const name = firstName(reminder.name);
  const unsubscribe = `${siteUrl}/api/followups/unsubscribe?t=${reminder.token}`;
  const [first, ...rest] = edition.stories;
  const question = edition.passage.questions[0];
  return {
    subject: `GK capsule: ${first.title}`,
    unsubscribe,
    ...layout({
      preview: `Also today: ${rest.map((s) => s.title).join(". ")}`,
      headline: "Your GK capsule for today.",
      blocks: [
        p(name ? `Good morning, ${name}.` : "Good morning."),
        list(edition.stories.map((s) => `**${s.title}**. ${s.what}`)),
        lesson("Try this before you open the capsule", [question.q, ...question.options.map((o, i) => `**${"ABCD"[i]}.** ${o}`)]),
        p("The answer, the law behind each story and four more questions are in the capsule."),
        button("Open today’s capsule", `${siteUrl}/gk-capsule`),
      ],
      unsubscribe,
    }),
  };
}
