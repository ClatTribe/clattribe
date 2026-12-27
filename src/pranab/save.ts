"use client";
import type { LeadInput, Visit } from "./lead";

const QUEUE = "clatutor_unsent_leads";
const VISIT = "clatutor_visit";
const DONE = "clatutor_lead_saved";
export const LEAD_SAVED = "clatutor:lead-saved";
export const OPEN_PRANAB = "clatutor:open-pranab";

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private browsing can refuse storage. */
  }
}

/** For a month after an enquiry, the site stops asking for a number. */
export const hasSavedLead = () => Date.now() - read<number>(DONE, 0) < 30 * 86_400_000;

/** Remembers how this visitor first arrived. Call once on every page load. */
export function rememberVisit() {
  if (read<Visit | null>(VISIT, null)) return;
  const q = new URLSearchParams(location.search);
  const outside = document.referrer && new URL(document.referrer).host !== location.host;
  write(VISIT, {
    source: q.get("utm_source") ?? (q.has("gclid") ? "google" : q.has("fbclid") ? "facebook" : undefined),
    medium: q.get("utm_medium") ?? (q.has("gclid") ? "ads" : undefined),
    campaign: q.get("utm_campaign") ?? undefined,
    referrer: outside ? new URL(document.referrer).host : undefined,
    landing: location.pathname,
  } satisfies Visit);
}

export function markSaved(form: string) {
  write(DONE, Date.now());
  const w = window as typeof window & { dataLayer?: unknown[] };
  w.dataLayer?.push({ event: "generate_lead", form_name: form, page: location.pathname });
  window.dispatchEvent(new Event(LEAD_SAVED));
}

export const visitDetails = () => ({ page: location.pathname, visit: read<Visit | undefined>(VISIT, undefined) });

/* "rejected" means the details need correcting. "failed" means the site could not save them. */
type Result = "saved" | "rejected" | "failed";

async function post(lead: LeadInput): Promise<Result> {
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
      keepalive: true,
    });
    return res.ok ? "saved" : res.status === 400 ? "rejected" : "failed";
  } catch {
    return "failed";
  }
}

/** Saves an enquiry. If the site cannot, the enquiry is kept in this browser and sent on a later page. */
export async function saveLead(input: LeadInput): Promise<Result> {
  const lead = { ...visitDetails(), ...input };
  const result = await post(lead);
  if (result === "saved") markSaved(lead.form);
  if (result === "failed") write(QUEUE, [...read<LeadInput[]>(QUEUE, []), lead].slice(-5));
  return result;
}

export async function sendUnsentLeads() {
  const waiting = read<LeadInput[]>(QUEUE, []);
  if (!waiting.length) return;
  write(QUEUE, []);
  const kept: LeadInput[] = [];
  for (const lead of waiting) {
    const result = await post(lead);
    if (result === "saved") markSaved(lead.form);
    if (result === "failed") kept.push(lead);
  }
  if (kept.length) write(QUEUE, [...kept, ...read<LeadInput[]>(QUEUE, [])].slice(-5));
}
