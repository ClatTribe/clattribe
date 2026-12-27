import { supabaseKey, supabaseUrl } from "@/pranab/database";
import { cleanEmail, cleanPhone } from "@/pranab/lead";

/* Leads from ad forms. Google Ads calls this address itself, with the key as google_key.
   Zapier, Make and Pabbly send Meta's lead forms here, with the key as "key" in the body or as an x-crm-key header.
   The key is in the CRM under Settings, and the database checks it. */

type Column = { column_id?: string; column_name?: string; string_value?: string };
const text = (value: unknown, max = 200) => (typeof value === "string" || typeof value === "number" ? String(value).trim().slice(0, max) : "");

function fromGoogle(columns: Column[]) {
  const get = (...ids: string[]) => text(columns.find((c) => ids.includes(String(c?.column_id).toUpperCase()))?.string_value);
  const asked = columns.filter((c) => c && !/^(FULL_NAME|FIRST_NAME|LAST_NAME|PHONE_NUMBER|EMAIL|CITY)$/i.test(String(c.column_id)));
  return {
    name: get("FULL_NAME") || `${get("FIRST_NAME")} ${get("LAST_NAME")}`.trim(),
    phone: get("PHONE_NUMBER"), email: get("EMAIL"), city: get("CITY"),
    answers: asked.map((c) => `${text(c.column_name) || text(c.column_id)}: ${text(c.string_value)}`).join(". "),
  };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return Response.json({ error: "Send the lead as JSON." }, { status: 400 });
  const google = Array.isArray(body.user_column_data);
  const pick = (...names: string[]) => names.map((n) => text(body[n])).find(Boolean) ?? "";
  const lead = google
    ? fromGoogle(body.user_column_data as Column[])
    : { name: pick("name", "full_name"), phone: pick("phone", "phone_number", "mobile"), email: pick("email"), city: pick("city"), answers: pick("question", "message") };
  const phone = cleanPhone(lead.phone);
  // Google's "Send test data" button uses a made-up number. Answering 200 lets the test pass without saving a lead.
  const test = body.is_test === true;
  if (!phone && !test) return Response.json({ error: "A phone number is needed." }, { status: 400 });

  const source = google ? "Google" : pick("source") || "Instagram";
  const campaign = text(body.campaign_id) || pick("campaign", "campaign_name", "form_name");
  const now = Date.now();
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/clatutor_inbound_lead`, {
    method: "POST",
    headers: { apikey: supabaseKey, "content-type": "application/json" },
    body: JSON.stringify({
      key: text(body.google_key) || text(body.key) || request.headers.get("x-crm-key") || "",
      lead: test ? null : {
        phone, name: lead.name, email: cleanEmail(lead.email) ?? "", class: pick("class"), centre: pick("centre"), source,
        conversations: [
          { type: "system", channel: "Web", timestamp: now, content: `${google ? "Google Ads" : source} lead form on /ad-form${campaign ? `. Came from ${campaign}` : ""}` },
          ...(lead.answers || lead.city ? [{ type: "incoming", channel: "Web", timestamp: now, content: [lead.city && `City: ${lead.city}`, lead.answers].filter(Boolean).join(". ").slice(0, 1000) }] : []),
        ],
      },
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (res?.status === 401 || res?.status === 403) return Response.json({ error: "Wrong key." }, { status: 401 });
  if (!res?.ok) {
    console.error("Ad lead not saved:", res?.status, await res?.text());
    return Response.json({ error: "Not saved. Please send it again." }, { status: 503 });
  }
  return Response.json({ saved: !test });
}
