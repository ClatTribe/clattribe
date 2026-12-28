import type { FormRow } from "./data";

/** Calendar day in India as a UTC midnight timestamp, so day arithmetic never depends on the visitor's zone. */
export const dayOf = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const indiaToday = (now = Date.now()) =>
  dayOf(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now)));

/** True once a time of day such as "11:00 AM" has passed in India today. */
function timePassed(time: string | undefined, at: number) {
  const [, hour, minute, half] = time?.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  if (!half) return false;
  const now = new Date(at + 5.5 * 3_600_000);
  return now.getUTCHours() * 60 + now.getUTCMinutes() >= ((+hour % 12) + (half === "PM" ? 12 : 0)) * 60 + +minute;
}

export type FormStatus = "open" | "soon" | "hold" | "closed";
export function formStatus(row: FormRow, today: number, now = Date.now()): FormStatus {
  if (row.fixed) return row.fixed;
  if (row.opens && today < dayOf(row.opens)) return "soon";
  if (row.deadline && (today > dayOf(row.deadline) || (today === dayOf(row.deadline) && timePassed(row.deadlineTime, now)))) return "closed";
  return "open";
}
