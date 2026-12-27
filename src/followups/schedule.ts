import type { FollowUpLead } from "./database";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/* Days after the first message. The same ten slots as IPM Careers' series. */
export const EMAIL_DAYS = [0, 1, 3, 5, 7, 10, 14, 18, 25, 35];
/* Students in Class 12 or repeating decide within weeks, so theirs is shorter, as at IPM Careers. */
export const FAST_EMAIL_DAYS = [0, 1, 2, 4, 6, 8, 10, 13, 17, 21];
export const WHATSAPP_DAYS = [0, 4];

const indiaHour = (now: number) => new Date(now + 5.5 * HOUR).getUTCHours();
const indiaDay = (time: number) => Math.floor((time + 5.5 * HOUR) / DAY);

/** Emails above this number answer a repeat enquiry and are not part of the series. */
export const REPLY_STEP = 100;

/** The step to send now, counted from 1, or null. Steps go in order, and never two on one day. */
export function dueStep(lead: FollowUpLead, days: number[], now: number): number | null {
  const done = Math.max(0, ...lead.history.filter((h) => h.step <= REPLY_STEP).map((h) => h.step));
  if (lead.history.filter((h) => h.status === "failed").length > 1) return null; // the address or number doesn't work
  const step = done + 1;
  if (step > days.length) return null;
  if (wroteToday(lead, now)) return null;
  return indiaDay(now) >= indiaDay(lead.start) + days[step - 1] ? step : null;
}

/** True if they have had a message on this channel today. */
export const wroteToday = (lead: FollowUpLead, now: number) => lead.history.some((h) => indiaDay(h.at) >= indiaDay(now));

export function emailDays(lead: Pick<FollowUpLead, "class" | "created_at">, now: number): number[] {
  const { stage } = examPlan(lead.class, lead.created_at, now);
  return stage === "now" || stage === "retake" ? FAST_EMAIL_DAYS : EMAIL_DAYS;
}

/** The welcome email answers an enquiry, so it goes at any hour. The rest wait for the day. */
export const emailHour = (step: number, now: number) => step === 1 || (indiaHour(now) >= 10 && indiaHour(now) < 20);
export const whatsappHour = (now: number) => indiaHour(now) >= 9 && indiaHour(now) < 20;

export type Stage = "early" | "ready" | "now" | "retake" | "unknown";

/** Which December the student sits CLAT, from the class they gave when they enquired. */
export function examPlan(studentClass: string, enquiredAt: number, now: number): { stage: Stage; year: number | null } {
  const enquired = new Date(enquiredAt + 5.5 * HOUR);
  // The school year begins in April. CLAT is held in December of Class 12.
  const schoolYear = enquired.getUTCFullYear() - (enquired.getUTCMonth() < 3 ? 1 : 0);
  const text = studentClass.toLowerCase();
  const today = new Date(now + 5.5 * HOUR);
  const nextExam = today.getUTCMonth() === 11 && today.getUTCDate() > 5 ? today.getUTCFullYear() + 1 : today.getUTCFullYear();

  if (/finish|pass|drop|repeat/.test(text)) return { stage: "retake", year: nextExam };
  if (/\b(9|10)(th)?\b/.test(text)) return { stage: "early", year: null };
  if (/\b11(th)?\b/.test(text)) return { stage: "ready", year: schoolYear + 1 };
  if (/\b12(th)?\b/.test(text)) return schoolYear >= nextExam ? { stage: "now", year: schoolYear } : { stage: "retake", year: nextExam };
  return { stage: "unknown", year: null };
}

/** Whole months from now to 5 December of that year, a planning date until the Consortium announces one. */
export function monthsTo(year: number, now: number): number {
  return Math.max(0, Math.round((Date.UTC(year, 11, 5) - now) / (30.44 * DAY)));
}
