import { site } from "@/site/data";
import { firstName, siteUrl } from "./emails";

/* WhatsApp goes out through Bird from IPM Careers' number, on edu's choice, until CLATutor has its own.
   Every message carries the tag source:clatutor. IPM Careers' CRM looks for it and leaves those chats to us,
   so never send from here without it. */
const FROM = process.env.CLATUTOR_WHATSAPP_FROM || "+918303865139";
const key = () => process.env.CLATUTOR_BIRD_API_KEY?.trim() ?? "";
const TAGS = [{ name: "source", value: "clatutor" }];

export const whatsappReady = () => !!key();

type Message = {
  id: string;
  status: string;
  direction: string;
  created_at: string;
  from?: { phone_number?: string };
  tags?: { name: string; value: string }[];
  text?: { body?: string };
  button?: { text?: string };
  interactive_reply?: { title?: string };
};

async function bird<T>(path: string, body?: unknown, once?: string): Promise<T> {
  const host = process.env.CLATUTOR_BIRD_URL || `https://${key().startsWith("bk_eu1_") ? "eu1" : "us1"}.platform.bird.com`;
  const res = await fetch(`${host}/v1/whatsapp/${path}`, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${key()}`, "content-type": "application/json", ...(once && { "idempotency-key": once }) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Bird ${res.status}: ${text.slice(0, 250)}`);
  return JSON.parse(text) as T;
}

/** An Indian mobile in international form. Other numbers are left to the team. */
export const indianMobile = (phone: string) => (/^[6-9]\d{9}$/.test(phone) ? `+91${phone}` : null);

export const TEMPLATES = ["clatutor_first_enquiry", "clatutor_free_practice"];

export const sendTemplate = (to: string, step: number, name: string, once: string) =>
  bird("messages", {
    from: FROM,
    to,
    template: { slug: TEMPLATES[step - 1], language: "en", parameters: { name: firstName(name) || "there" } },
    tags: TAGS,
  }, once);

export const sendText = (to: string, body: string, once: string) => bird("messages", { from: FROM, to, text: { body }, tags: TAGS }, once);

const failed = (m: Message) => m.status === "failed" || m.status === "rejected";
const ours = (m: Message) => !!m.tags?.some((t) => t.name === "source" && t.value === "clatutor");

const outboundTo = async (phone: string) =>
  (await bird<{ data: Message[] }>(`messages?${new URLSearchParams({ direction: "outbound", to: phone, limit: "20" })}`)).data;

/** True if IPM Careers has written to this person in the last 30 days. We don't interrupt that chat. */
export const inAnotherChat = async (phone: string) => (await outboundTo(phone)).some((m) => !failed(m) && !ours(m));

/** Bird keeps the number's rating from WhatsApp. Anything below green means we stop, to protect IPM Careers' number. */
export async function numberHealthy() {
  const { data } = await bird<{ data: { phone_number: string; status: string; quality_rating?: string }[] }>(`numbers?${new URLSearchParams({ phone_number: FROM })}`);
  const number = data.find((n) => n.phone_number === FROM);
  return number?.status === "connected" && number.quality_rating === "green";
}

/** WhatsApp approves each message before it can be sent. Until then we wait, so that no lead's turn is used up. */
export async function templateApproved(step: number) {
  const { available_languages } = await bird<{ available_languages?: string[] }>(`templates/${TEMPLATES[step - 1]}`);
  return !!available_languages?.includes("en");
}

/** True if WhatsApp failed more than a third of our messages in the last day. */
export async function tooManyFailures() {
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { data } = await bird<{ data: Message[] }>(`messages?${new URLSearchParams({ tag: "source:clatutor", created_after: since, limit: "100" })}`);
  return data.length >= 6 && data.filter(failed).length / data.length > 0.35;
}

export type Reply = { id: string; phone: string; text: string; at: number };

/** Messages from people whose last message from this number was one of ours. */
export async function newReplies(sinceMs: number): Promise<Reply[]> {
  const { data } = await bird<{ data: Message[] }>(
    `messages?${new URLSearchParams({ direction: "inbound", to: FROM, created_after: new Date(Date.now() - sinceMs).toISOString(), limit: "100" })}`,
  );
  const chats = new Map<string, Promise<Message[]>>();
  const replies: Reply[] = [];
  for (const m of data.reverse()) {
    const phone = m.from?.phone_number;
    if (!phone) continue;
    if (!chats.has(phone)) chats.set(phone, outboundTo(phone));
    const before = (await chats.get(phone)!).find((o) => !failed(o) && o.created_at < m.created_at);
    if (!before || !ours(before)) continue;
    replies.push({ id: m.id, phone, at: Date.parse(m.created_at), text: m.text?.body ?? m.button?.text ?? m.interactive_reply?.title ?? "[photo, voice note or file: open it in Bird]" });
  }
  return replies;
}

/* "Stop" and its variants are answered by Bird itself, which also blocks further messages. */
export const birdStops = (text: string) => /^\s*(stop( all)?|stopall|unsubscribe|cancel|end|quit|revoke|optout)\s*$/i.test(text);
export const optsOut = (text: string) => birdStops(text) || /^\s*(not interested|don'?t message( me)?|band karo|mat bhejo)\s*[.!]*\s*$/i.test(text);

export const THANKS = `Thank you for your reply. This is CLATutor. A teacher will call or WhatsApp you from ${site.phoneDisplay}. To talk sooner, call that number, or read more at ${siteUrl}/counselling`;
export const GOODBYE = `No problem. CLATutor won't message you here again. If you need help with CLAT later, call ${site.phoneDisplay}.`;
