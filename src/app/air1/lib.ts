import { useEffect, useState, useSyncExternalStore } from "react";
import { DATA_CHECKED, MARKS_TO_RANK, type Category, type FormRow, type Seat } from "./data";

const DAY = 86_400_000;

/** Calendar day in India as a UTC midnight timestamp, so day arithmetic never depends on the visitor's zone. */
export const dayOf = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const indiaToday = () =>
  dayOf(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));

/** The page is prerendered, so start from the date the data was checked and switch to today after load. */
export function useToday() {
  return useSyncExternalStore(() => () => {}, indiaToday, () => dayOf(DATA_CHECKED));
}

export const daysBetween = (from: number, iso: string) => Math.round((dayOf(iso) - from) / DAY);
export const fmtDate = (d: string | number, withYear = true) =>
  new Date(typeof d === "string" ? dayOf(d) : d).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear && { year: "numeric" }), timeZone: "UTC" });
export const fmtRank = (n: number) => n.toLocaleString("en-IN");

/** State kept in this browser only. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`air1:${key}`);
      if (raw) setValue(JSON.parse(raw));
    } catch { /* private mode or damaged value: keep the default */ }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(`air1:${key}`, JSON.stringify(value)); } catch { /* storage unavailable */ }
  }, [key, value, loaded]);
  return [value, setValue] as const;
}

export type Band = "inside" | "edge" | "stretch" | "out";
export const BAND_LABEL: Record<Band, string> = { inside: "Inside", edge: "On the edge", stretch: "Just missed", out: "Out of reach" };

export function bandFor(rank: number, closing: number): Band {
  if (rank <= closing * 0.9) return "inside";
  if (rank <= closing) return "edge";
  if (rank <= closing * 1.15) return "stretch";
  return "out";
}

export function closingFor(seat: Seat, category: Category) {
  return seat.closing[category];
}

export function rankFromMarks(marks: number): { rank: number; bound?: "better" | "worse" } {
  const t = MARKS_TO_RANK;
  if (marks > t[0][0]) return { rank: t[0][1], bound: "better" };
  const last = t[t.length - 1];
  if (marks < last[0]) return { rank: last[1], bound: "worse" };
  for (let i = 0; i < t.length - 1; i++) {
    const [m1, r1] = t[i], [m2, r2] = t[i + 1];
    if (marks <= m1 && marks >= m2) {
      const f = (m1 - marks) / (m1 - m2);
      const r = Math.exp(Math.log(r1) + f * (Math.log(r2) - Math.log(r1)));
      const step = r < 1000 ? 10 : 100;
      return { rank: Math.round(r / step) * step };
    }
  }
  return { rank: last[1] };
}

/** True once a time of day such as "11:00 AM" has passed in India today. */
function timePassed(time?: string) {
  const [, hour, minute, half] = time?.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  if (!half) return false;
  const now = new Date(Date.now() + 5.5 * 3_600_000);
  return now.getUTCHours() * 60 + now.getUTCMinutes() >= ((+hour % 12) + (half === "PM" ? 12 : 0)) * 60 + +minute;
}

export type FormStatus = "open" | "soon" | "hold" | "closed";
export function formStatus(row: FormRow, today: number): FormStatus {
  if (row.fixed) return row.fixed;
  if (row.opens && today < dayOf(row.opens)) return "soon";
  if (row.deadline && (today > dayOf(row.deadline) || (today === dayOf(row.deadline) && timePassed(row.deadlineTime)))) return "closed";
  return "open";
}

/** Date that matters next for a row: its deadline while open, otherwise its next event. */
export function keyDate(row: FormRow, today: number): { label: string; date: string } | null {
  const s = formStatus(row, today);
  if (s === "open" && row.deadline) return { label: "Last date", date: row.deadline };
  if (s === "soon" && row.opens) return { label: "Opens", date: row.opens };
  if (row.nextEvent && dayOf(row.nextEvent.date) >= today) return row.nextEvent;
  return null;
}

const icsDay = (t: number) => new Date(t).toISOString().slice(0, 10).replace(/-/g, "");
const icsText = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");

export function downloadReminder(row: FormRow, key: { label: string; date: string }) {
  const start = dayOf(key.date);
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CLATutor//AIR 1 Command Centre//EN", "BEGIN:VEVENT",
    `UID:air1-${row.id}-${key.date}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${icsDay(start)}`, `DTEND;VALUE=DATE:${icsDay(start + DAY)}`,
    `SUMMARY:${icsText(`${row.title}: ${key.label.toLowerCase()}`)}`,
    `DESCRIPTION:${icsText(`Confirm on the official site: ${row.url}`)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", `DESCRIPTION:${icsText(row.title)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `${row.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
