import { site } from "@/site/data";

/* The blocks that every email is made of. Tables and inline styles, because mail apps ignore most other CSS. */

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const FONT = "font-family:Poppins,Arial,Helvetica,sans-serif";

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
  html: `<p style="margin:0 0 18px;${FONT};font-size:16px;line-height:26px"><a href="${escapeHtml(href)}" style="color:#0a0a0a;font-weight:600">${escapeHtml(label)}</a></p>`,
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
  html: `<div style="margin:6px 0 24px;border-left:4px solid #ffcc00;padding:2px 0 2px 16px"><p style="margin:0 0 10px;${FONT};font-size:17px;line-height:25px;font-weight:600;color:#0a0a0a">${escapeHtml(title)}</p>${lines
    .map((line) => `<p style="margin:0 0 10px;${FONT};font-size:16px;line-height:25px;color:#333333">${inline(line)}</p>`)
    .join("")}</div>`,
  text: [title.toUpperCase(), ...lines.map(plain)].join("\n"),
});

/* Looks like a letter from a person, on purpose. Gmail sent the designed version (banner, buttons, many links,
   a hidden preview line) to spam. Google's sender rules warn against hidden text. Keep links to one or two. */
export function layout({ headline, blocks, unsubscribe }: { headline: string; blocks: Block[]; unsubscribe: string }) {
  const why = "You are getting this because you gave CLATutor this address when you enquired about CLAT.";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(headline)}</title></head>
<body style="margin:0;padding:16px;background:#ffffff">
<div style="max-width:600px">
${blocks.map((b) => b.html).join("\n")}
<p style="margin:24px 0;${FONT};font-size:16px;line-height:26px;color:#333333">The CLATutor team<br>${site.phoneDisplay}</p>
<p style="margin:0;padding:14px 0 0;border-top:1px solid #e3e3e3;${FONT};font-size:13px;line-height:20px;color:#595959">CLATutor, CLAT coaching in Bangalore and online. ${why} <a href="${escapeHtml(unsubscribe)}" style="color:#595959">Stop these emails</a></p>
</div></body></html>`;
  const text = [...blocks.map((b) => b.text), `The CLATutor team\n${site.phoneDisplay}`, `${why}\nStop these emails: ${unsubscribe}`].join("\n\n");
  return { html, text };
}
