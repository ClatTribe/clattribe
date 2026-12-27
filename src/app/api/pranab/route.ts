import { after, NextResponse } from "next/server";
import { storeLead } from "@/pranab/database";
import { CALLBACK, systemPrompt, writtenAnswer } from "@/pranab/knowledge";
import { cleanPhone, findName, findPhone, hidePhones, type ChatLine, type Visit } from "@/pranab/lead";

export const maxDuration = 30;

const MODEL = "anthropic/claude-haiku-5.5";

/* A light brake on scripts. Each server keeps its own count, so it is not a hard limit. */
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  times.push(now);
  if (recent.size > 5000) recent.clear();
  recent.set(ip, times);
  return times.length > 15;
}

/* Vercel gives each deployment its own token for its AI Gateway, so no key is stored in the code. */
async function askModel(request: Request, chat: ChatLine[], page: string, hasNumber: boolean) {
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        messages: [
          { role: "system", content: systemPrompt(page, hasNumber) },
          ...chat.map((m) => ({ role: m.role, content: hidePhones(m.content) })),
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      console.error("Pranab AI: model unavailable", res.status, (await res.text()).slice(0, 500));
      return null;
    }
    const text: string = (await res.json()).choices?.[0]?.message?.content?.trim() ?? "";
    const reply = text.replaceAll(CALLBACK, "").trim();
    return reply ? { reply, callback: text.includes(CALLBACK) } : null;
  } catch (error) {
    console.error("Pranab AI: model unavailable", error);
    return null;
  }
}

type Body = { messages?: ChatLine[]; page?: string; phone?: string; visit?: Visit };

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  const chat = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  while (chat.length && chat[0].role !== "user") chat.shift();
  const last = chat.at(-1);
  if (!last || last.role !== "user") return NextResponse.json({ error: "Nothing to answer" }, { status: 400 });

  const page = String(body?.page ?? "/").slice(0, 100);
  const visit = body?.visit;
  const typed = findPhone(last.content);

  // A number typed in the chat is saved before anything else happens.
  let saved = false;
  if (typed) saved = await storeLead({ phone: typed.phone, form: "Pranab AI chat", page, visit, chat });
  if (typed && !/[a-z]{3,}.*\s.*[a-z]{3,}.*\s.*[a-z]{3,}/i.test(typed.rest)) {
    return NextResponse.json({ typed: typed.phone, saved });
  }

  const known = typed?.phone ?? (body?.phone ? cleanPhone(body.phone) : null);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  const name = known ? findName(chat) : undefined;
  const answer =
    (tooMany(ip) ? null : await askModel(request, chat, page, !!known)) ??
    (name ? { reply: `Thanks, ${name.split(" ")[0]}. Which class are you in?`, callback: false } : writtenAnswer(last.content));

  // Once we have their number, the rest of the chat is added to their enquiry.
  if (known && (saved || !typed)) {
    const lines: ChatLine[] = [...(typed ? [] : [last]), { role: "assistant", content: answer.reply }];
    after(() => storeLead({ phone: known, name, form: "Pranab AI chat, continued", page, chat: lines }));
  }
  return NextResponse.json({ ...answer, ...(typed && { typed: typed.phone, saved }) });
}
