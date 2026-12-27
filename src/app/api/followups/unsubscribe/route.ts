import { rpc } from "@/followups/database";
import { site } from "@/site/data";

const token = (request: Request) => {
  const t = new URL(request.url).searchParams.get("t") ?? "";
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(t) ? t : null;
};

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="margin:0;background:#ffcc00;color:#0a0a0a;font:18px/1.6 Poppins,Arial,sans-serif"><main style="max-width:32rem;margin:0 auto;padding:4rem 1.5rem">
<p style="font-weight:800;font-size:1.25rem">CLATutor</p><h1 style="font:800 2.5rem/1.05 Archivo,Arial,sans-serif;letter-spacing:-.03em">${title}</h1>${body}</main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
const bad = () => page("This link doesn’t work", `<p>Call ${site.phoneDisplay} and we will take you off the list.</p>`, 400);

/* A button rather than an instant opt-out, because mail scanners open every link in an email. */
export function GET(request: Request) {
  const t = token(request);
  if (!t) return bad();
  return page(
    "Stop our emails?",
    `<p>You won’t get any more follow-up emails from CLATutor.</p><form method="post" action="?t=${t}"><button style="border:0;border-radius:99px;background:#0a0a0a;color:#fff;font:600 1rem Poppins,Arial,sans-serif;padding:1rem 1.75rem;cursor:pointer">Yes, stop them</button></form>`,
  );
}

/* Also used by the unsubscribe button that Gmail shows beside the sender. */
export async function POST(request: Request) {
  const t = token(request);
  if (!t) return bad();
  try {
    if (!(await rpc<boolean>("clatutor_unsubscribe", { link_token: t }))) return bad();
  } catch (error) {
    console.error("Unsubscribe failed:", error);
    return page("Please try again", "<p>We couldn’t save that just now. Try again in a minute.</p>", 503);
  }
  return page("Done", "<p>We won’t send you any more follow-up emails.</p>");
}
