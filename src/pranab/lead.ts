/* What the website saves about an enquiry. Shared by the browser and the server. */

export type LeadInput = {
  name?: string;
  phone: string;
  email?: string;
  /* Defaults to CLAT UG. */
  exam?: string;
  studentClass?: string;
  centre?: string;
  /* Which form or chat it came from, in words the team can read. */
  form: string;
  page?: string;
  question?: string;
  visit?: Visit;
  chat?: ChatLine[];
  /* Forms in the command centre whose dates they want by email. Needs an email address. */
  reminders?: string[];
  /* Wants the GK capsule by email every morning. Needs an email address. */
  dailyGk?: boolean;
  /* Hidden field that only bots fill in. */
  company?: string;
};

export type ChatLine = { role: "user" | "assistant"; content: string };

/* How the visitor first reached the site, so that advertising can be judged by enquiries. */
export type Visit = { source?: string; medium?: string; campaign?: string; referrer?: string; landing?: string };

/** Ten digits for an Indian mobile, or the full number with its country code. Null if it cannot be a phone number. */
export function cleanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (local.length === 10) return /^[6-9]/.test(local) ? local : null;
  return local.length > 10 && local.length <= 15 ? local : null;
}

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/i;

/** The address in lower case, or null if it cannot be one. */
export function cleanEmail(raw: string): string | null {
  const text = raw.trim().toLowerCase();
  return text.length <= 120 && text.match(EMAIL)?.[0] === text ? text : null;
}

/** The first email address inside a chat message. */
export const findEmail = (text: string) => cleanEmail(text.match(EMAIL)?.[0] ?? "");

/* Grouped the way people write numbers, so that a list of marks is not mistaken for one. */
const MOBILE = /(?<!\d)(?:\+?91[\s-]*|0)?[6-9](?:\d{4}[\s-]?\d{5}|\d{2}[\s-]?\d{3}[\s-]?\d{4}|\d{3}[\s-]?\d{3}[\s-]?\d{3})(?!\d)/;

/** The first Indian mobile number inside a chat message, and the message without it. */
export function findPhone(text: string): { phone: string; rest: string } | null {
  const hit = text.match(MOBILE);
  const phone = hit && cleanPhone(hit[0]);
  return phone ? { phone, rest: text.replace(hit[0], " ").trim() } : null;
}

export const hideContacts = (text: string) =>
  text.replace(new RegExp(EMAIL, "gi"), "[email address]").replace(new RegExp(MOBILE, "g"), "[phone number]");

export const ASK_NAME = "May I have your name too?";

/** The name in a short reply to ASK_NAME, or nothing if the reply is about something else. */
export function findName(chat: ChatLine[]): string | undefined {
  const [before, reply] = chat.slice(-2);
  if (before?.role !== "assistant" || !before.content.endsWith(ASK_NAME) || reply?.role !== "user") return;
  const name = reply.content.replace(/^\s*(hi|hello|yes|sure|ok(ay)?)?[\s,.]*(my name is|i am|i['’]m|this is|name is|name)?[\s:]*/i, "").trim();
  if (/\b(what|when|where|which|who|how|why|can|do|does|is|are|the|no|not|later|fees?|class|online|kya|kab|kitn[ai]|nahi)\b/i.test(name)) return;
  return /^\p{L}[\p{L}\p{M}.' ]{1,40}$/u.test(name) && name.split(/\s+/).length <= 4 ? name : undefined;
}
