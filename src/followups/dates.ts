import { FORMS, type FormRow } from "@/app/air1/data";
import { dayOf, formStatus, indiaToday } from "@/app/air1/form-dates";
import { firstName, siteUrl, type Mail } from "./emails";
import { button, layout, list, p } from "./layout";

/* Emails before the law entrance dates that a student picked in the command centre. The dates are in src/app/air1/data.ts. */

const DAY = 86_400_000;

export type Reminder = {
  lead: string;
  name: string;
  email: string;
  token: string;
  /* sent holds "kind target" for each email that has gone out. */
  items: { form: string; seen: string; since: number; sent: string[] }[];
};
export type DueDate = { row: FormRow; kind: string; target: string; when: string; line: string };

/** A form's dates in one line, so that a later change to them can be noticed. */
export const datesOf = (row: FormRow) => [row.opens, row.deadline, row.nextEvent?.date].map((d) => d ?? "").join("/");

/** The dates to save for the forms a student picked. Unknown names are dropped. */
export const reminderItems = (ids: unknown) =>
  Array.isArray(ids) ? FORMS.filter((row) => ids.includes(row.id)).map((row) => ({ form: row.id, seen: datesOf(row) })) : [];

const fmt = (iso: string) => new Date(dayOf(iso)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
const small = (label: string) => label[0].toLowerCase() + label.slice(1);
const inDays = (n: number) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);

function linesFor(row: FormRow, item: Reminder["items"][number], now: number): DueDate[] {
  const today = indiaToday(now);
  const daysTo = (iso: string) => Math.round((dayOf(iso) - today) / DAY);
  const status = formStatus(row, today, now);
  const unsure = row.tentative ? " This date is not confirmed." : "";
  const due: DueDate[] = [];

  if (datesOf(row) !== item.seen) {
    const dates = [
      row.opens && daysTo(row.opens) > 0 && `opens ${fmt(row.opens)}`,
      row.deadline && status !== "closed" && `last date ${fmt(row.deadline)}`,
      row.nextEvent && daysTo(row.nextEvent.date) >= 0 && `${small(row.nextEvent.label)} ${fmt(row.nextEvent.date)}`,
    ].filter(Boolean);
    if (dates.length) due.push({ row, kind: "changed", target: datesOf(row), when: "new dates", line: `New dates: ${dates.join(", ")}.${unsure}` });
  }
  if (row.opens && daysTo(row.opens) <= 0 && daysTo(row.opens) > -4 && item.since < dayOf(row.opens) - 5.5 * 3_600_000 && status === "open") {
    due.push({ row, kind: "opens", target: row.opens, when: "now open", line: `Applications are open.${row.deadline ? ` The last date is ${fmt(row.deadline)}.` : ""}${unsure}` });
  }
  if (status === "open" && row.deadline) {
    const left = daysTo(row.deadline);
    // Somebody who signs up today has just seen the date, so only a very close one is worth an email.
    const kind = left <= 1 ? `last-${left}` : indiaToday(item.since) === today ? null : left <= 3 ? "last-3" : left <= 7 ? "last-7" : null;
    if (kind) due.push({ row, kind, target: row.deadline, when: `last date ${inDays(left)}`, line: `Last date ${inDays(left)}, ${fmt(row.deadline)}${row.deadlineTime ? `, ${row.deadlineTime}` : ""}.${unsure}` });
  }
  if (row.nextEvent) {
    const left = daysTo(row.nextEvent.date);
    if (left === 0 || left === 1) due.push({ row, kind: "event", target: row.nextEvent.date, when: `${small(row.nextEvent.label)} ${inDays(left)}`, line: `${row.nextEvent.label} ${inDays(left)}, ${fmt(row.nextEvent.date)}.${unsure}` });
  }
  return due.filter((d) => !item.sent.includes(`${d.kind} ${d.target}`));
}

/** What to tell this student now, soonest first. */
export function dueDates(reminder: Reminder, now: number): DueDate[] {
  return FORMS.flatMap((row) => {
    const item = reminder.items.find((i) => i.form === row.id);
    return item ? linesFor(row, item, now) : [];
  });
}

export function buildDateMail(reminder: Reminder, due: DueDate[]): Mail {
  const name = firstName(reminder.name);
  const titles = [...new Set(due.map((d) => d.row.title))];
  const unsubscribe = `${siteUrl}/api/followups/unsubscribe?t=${reminder.token}`;
  return {
    subject: titles.length === 1 ? `${titles[0]}: ${due[0].when}` : `${titles.length} law entrance dates you asked us to watch`,
    unsubscribe,
    ...layout({
      headline: titles.length === 1 ? "A date you asked us to watch." : "Dates you asked us to watch.",
      blocks: [
        p(name ? `Hi ${name},` : "Hello,"),
        p(titles.length === 1 ? "You asked us to watch this date:" : "You asked us to watch these dates:"),
        list(due.map((d) => `**${d.row.title}** (${d.row.colleges}). ${d.line} [Official site](${d.row.url})`)),
        p("Always confirm the date on the official site before you act, because colleges change them."),
        button("See all dates", `${siteUrl}/air1#forms`),
      ],
      unsubscribe,
    }),
  };
}
