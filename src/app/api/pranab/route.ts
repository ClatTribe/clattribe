import Anthropic from "@anthropic-ai/sdk";
import { after, NextResponse } from "next/server";
import { alertUnsaved } from "@/pranab/alert";
import { storeLead } from "@/pranab/database";
import { CALLBACK, needsTeacher, systemPrompt, writtenAnswer } from "@/pranab/knowledge";
import { cleanPhone, findEmail, findName, findPhone, hideContacts, type ChatLine, type Visit } from "@/pranab/lead";

export const maxDuration = 30;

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

/* An Anthropic key is used when the project has one. Without it, the call goes through Vercel's AI Gateway,
   which accepts the token Vercel gives each deployment but needs credit on the Vercel team. */
function modelAccess(request: Request) {
  const options = { timeout: 12_000, maxRetries: 1 };
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) return { client: new Anthropic({ ...options, apiKey: key }), model: "claude-haiku-5-5" };
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return null;
  return {
    client: new Anthropic({ ...options, apiKey: null, authToken: token, baseURL: "https://ai-gateway.vercel.sh" }),
    model: "anthropic/claude-haiku-5.5",
  };
}

async function askModel(request: Request, chat: ChatLine[], page: string, hasNumber: boolean) {
  const access = modelAccess(request);
  if (!access) return null;
  try {
    const message = await access.client.messages.create({
      model: access.model,
      max_tokens: 2000, // thinking counts towards this; the prompt keeps the reply short
      output_config: { effort: "low" },
      system: systemPrompt(page, hasNumber),
      messages: chat.map((m) => ({ role: m.role, content: hideContacts(m.content) })),
    });
    if (message.stop_reason !== "end_turn") {
      console.error("Pranab AI: no usable answer", message.stop_reason);
      return null;
    }
    const text = message.content.map((block) => (block.type === "text" ? block.text : "")).join("").trim();
    const reply = text.replaceAll(CALLBACK, "").replace(/\n{3,}/g, "\n\n").trim();
    return reply ? { reply, callback: text.includes(CALLBACK) || needsTeacher(reply) } : null;
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error("Pranab AI: model unavailable", error.status, error.message);
    else console.error("Pranab AI: model unavailable", error);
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

  const email = findEmail(last.content) ?? undefined;

  // A number typed in the chat is saved before anything else happens.
  let saved = false;
  if (typed) {
    const enquiry = { phone: typed.phone, email, form: "Pranab AI chat", page, visit, chat };
    saved = await storeLead(enquiry);
    if (!saved) after(() => alertUnsaved(enquiry));
  }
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
    after(() => storeLead({ phone: known, name, email, form: "Pranab AI chat, continued", page, chat: lines }));
  }
  return NextResponse.json({ ...answer, ...(typed && { typed: typed.phone, saved }) });
}
