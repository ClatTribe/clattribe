import { supabaseKey, supabaseUrl } from "@/pranab/database";

/* Every CRM route acts as the person who is signed in. The database decides who is on the team and which leads
   they may see (supabase/clatutor/crm.sql), so these routes hold no key of their own. */

export class Refused extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Calls a CRM database function as the person who sent this request. */
export async function asStaff<T>(request: Request, name: string, args: Record<string, unknown> = {}): Promise<T> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Refused("Please sign in again.", 401);
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: supabaseKey, authorization, "content-type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text();
  if (!res.ok) {
    const { message } = text.startsWith("{") ? JSON.parse(text) : { message: "" };
    if (res.status === 401) throw new Refused("Please sign in again.", 401);
    if (res.status < 500) throw new Refused(message || "Not allowed.", 403);
    throw new Error(`${name}: ${res.status} ${text.slice(0, 200)}`);
  }
  return (text ? JSON.parse(text) : null) as T;
}

/** Runs a route and turns any error into a short message the CRM can show. */
export async function answer(work: () => Promise<object>): Promise<Response> {
  try {
    return Response.json(await work());
  } catch (error) {
    if (error instanceof Refused) return Response.json({ error: error.message }, { status: error.status });
    console.error("CRM:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
