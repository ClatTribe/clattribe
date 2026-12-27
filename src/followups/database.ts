import { supabaseKey, supabaseUrl } from "@/pranab/database";

export type Channel = "Email" | "WhatsApp" | "Alert";

export type FollowUpLead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  class: string;
  centre: string;
  created_at: number;
  token: string;
  start: number;
  history: { step: number; at: number; status: string }[];
};

export type NewLead = {
  id: string; name: string; phone: string; email: string; class: string; centre: string; source: string; exam: string;
  enquiries: number;
  asked_at: number;
  conversations: { type: string; content: string }[];
};

export type Candidates = { leads: FollowUpLead[]; last_day: number; last_month: number };

export class NotAllowed extends Error {}

/** Calls one of the functions in supabase/clatutor/follow_ups.sql. */
export async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: supabaseKey, "content-type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text();
  if (res.status === 401 || res.status === 403) throw new NotAllowed(name);
  if (!res.ok) throw new Error(`${name}: ${res.status} ${text.slice(0, 200)}`);
  return (text ? JSON.parse(text) : null) as T;
}
