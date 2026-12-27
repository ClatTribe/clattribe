import { site } from "@/site/data";

/* The blocks that every email is made of. Tables and inline styles, because mail apps ignore most other CSS. */

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const FONT = "font-family:Poppins,Arial,Helvetica,sans-serif";
const HEAD = "font-family:Archivo,'Arial Black',Arial,sans-serif;font-weight:800;letter-spacing:-0.02em";

type Block = { html: string; text: string };

/** Plain text in, with **bold** and [label](https://link) allowed. */
function inline(text: string) {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, `<a href="$2" style="color:#0a0a0a;font-weight:600">$1</a>`)
    .replace(/\*\*([^*]+)\*\*/g, `<strong style="color:#0a0a0a">$1</strong>`);
}
const plain = (text: string) => text.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, "$1 ($2)").replace(/\*\*([^*]+)\*\*/g, "$1");

export const p = (text: string): Block => ({
  html: `<p style="margin:0 0 18px;${FONT};font-size:16px;line-height:26px;color:#333333">${inline(text)}</p>`,
  text: plain(text),
});

export const button = (label: string, href: string): Block => ({
  html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px"><tr><td bgcolor="#ffcc00" style="border-radius:99px"><a href="${escapeHtml(href)}" style="display:inline-block;padding:15px 28px;${FONT};font-size:16px;font-weight:600;color:#0a0a0a;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`,
  text: `${label}: ${href}`,
});

export const list = (rows: string[]): Block => ({
  html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px">${rows
    .map((row) => `<tr><td style="padding:12px 0;border-top:1px solid #e3e3e3;${FONT};font-size:16px;line-height:25px;color:#333333">${inline(row)}</td></tr>`)
    .join("")}</table>`,
  text: rows.map((row) => `- ${plain(row)}`).join("\n"),
});

export const pairs = (rows: [string, string][]): Block => ({
  html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px">${rows
    .map(([a, b]) => `<tr><td style="padding:11px 12px 11px 0;border-top:1px solid #e3e3e3;${FONT};font-size:15px;line-height:23px;color:#0a0a0a;font-weight:600">${escapeHtml(a)}</td><td align="right" style="padding:11px 0;border-top:1px solid #e3e3e3;${FONT};font-size:15px;line-height:23px;color:#333333">${escapeHtml(b)}</td></tr>`)
    .join("")}</table>`,
  text: rows.map(([a, b]) => `${a}: ${b}`).join("\n"),
});

/** The short lesson that gives each email a reason to be opened. */
export const lesson = (title: string, lines: string[]): Block => ({
  html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px"><tr><td bgcolor="#0a0a0a" style="border-radius:18px;padding:24px 24px 10px"><div style="${HEAD};font-size:20px;line-height:26px;color:#ffcc00;margin:0 0 12px">${escapeHtml(title)}</div>${lines
    .map((line) => `<p style="margin:0 0 14px;${FONT};font-size:15px;line-height:24px;color:#f2f2f2">${escapeHtml(line).replace(/\*\*([^*]+)\*\*/g, `<strong style="color:#ffcc00">$1</strong>`)}</p>`)
    .join("")}</td></tr></table>`,
  text: [title.toUpperCase(), ...lines.map(plain)].join("\n"),
});

export function layout({ preview, headline, blocks, unsubscribe }: { preview: string; headline: string; blocks: Block[]; unsubscribe: string }) {
  const small = `${FONT};font-size:13px;line-height:20px;color:#595959`;
  const why = "You are getting this because you gave CLATutor this address when you enquired about CLAT.";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(headline)}</title></head>
<body style="margin:0;padding:0;background:#f6f6f6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f6f6"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:22px;overflow:hidden">
<tr><td bgcolor="#ffcc00" style="padding:26px 30px 30px">
<div style="${HEAD};font-size:20px;line-height:24px;color:#0a0a0a">CLATutor</div>
<h1 style="margin:26px 0 0;${HEAD};font-size:32px;line-height:35px;color:#0a0a0a">${escapeHtml(headline)}</h1>
</td></tr>
<tr><td style="padding:30px 30px 8px">${blocks.map((b) => b.html).join("\n")}
<p style="margin:0 0 24px;${FONT};font-size:16px;line-height:26px;color:#333333">The CLATutor team<br><a href="tel:+91${site.phone}" style="color:#0a0a0a;font-weight:600">${site.phoneDisplay}</a></p>
</td></tr>
<tr><td style="padding:18px 30px 28px;border-top:1px solid #e3e3e3;${small}">CLATutor, CLAT coaching in Bangalore and online. ${why}<br><a href="${escapeHtml(unsubscribe)}" style="color:#595959">Stop these emails</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = [headline, ...blocks.map((b) => b.text), `The CLATutor team\n${site.phoneDisplay}`, `${why}\nStop these emails: ${unsubscribe}`].join("\n\n");
  return { html, text };
}
