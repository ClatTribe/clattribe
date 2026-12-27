import Anthropic from "@anthropic-ai/sdk";

/* An Anthropic key is used when the project has one. Without it, the call goes through Vercel's AI Gateway,
   which accepts the token Vercel gives each deployment but needs credit on the Vercel team. */
export function modelAccess(request: Request, timeout = 12_000) {
  const options = { timeout, maxRetries: 1 };
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) return { client: new Anthropic({ ...options, apiKey: key }), model: "claude-haiku-5-5" };
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return null;
  return {
    client: new Anthropic({ ...options, apiKey: null, authToken: token, baseURL: "https://ai-gateway.vercel.sh" }),
    model: "anthropic/claude-haiku-5.5",
  };
}
