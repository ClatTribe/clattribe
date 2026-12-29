const EMPTY = /<(p|div|h[1-6])\b[^>]*>(?:\s|&nbsp;|\u00a0|\ufeff|<br\s*\/?>|<\/?(?:span|strong|b|em|i|u|font)\b[^>]*>)*<\/\1>/gi;
const TAGS = "(?:\\s|&nbsp;|<\\/?(?:span|strong|b|em|i|u|font)\\b[^>]*>)*";
const ITEM = (n) => `<p\\b[^>]*>${TAGS}${n}[.)](?:(?!<\\/?(?:p|div|table|img|ul|ol)\\b)[\\s\\S]){1,400}?<\\/p>\\s*`;
const LISTS = new RegExp(`(${ITEM("A")}${ITEM("B")}${ITEM("C")}(?:${ITEM("D")})?)(${ITEM("1")}${ITEM("2")}${ITEM("3")}(?:${ITEM("4")}|4[.)][^<]{1,60})?)`);
const tight = (l) => l.replace(/(<\/p>\s*)(4[.)][^<]+)$/, "$1<p>$2</p>").replace(/<p\b[^>]*>/gi, '<p style="margin:0 0 6px">').replace(/>(\s|&nbsp;)*([A-D1-4][.)])\s*/g, ">$2 ");

function tidyQuestion(html) {
  let h = String(html == null ? "" : html);
  if (h.indexOf("<") < 0) return h;
  for (let i = 0; i < 3; i++) { const n = h.replace(EMPTY, ""); if (n === h) break; h = n; }
  h = h.replace(/(?:<br\s*\/?>\s*){3,}/gi, "<br><br>")
    .replace(/(<\/(?:p|div|table|ul|ol|h[1-6])>)\s*(?:<br\s*\/?>\s*)+/gi, "$1").replace(/(?:<br\s*\/?>\s*)+(<(?:p|div|table|ul|ol|h[1-6])\b)/gi, "$1")
    .replace(/^\s*(?:<br\s*\/?>\s*)+/i, "").replace(/(?:\s*<br\s*\/?>)+\s*$/i, "");
  return h.replace(LISTS, (m, a, b) => {
    const col = (title, l) => `<div><p style="margin:0 0 6px"><strong>${title}</strong></p>${tight(l)}</div>`;
    return `<div style="display:flex;flex-wrap:wrap;gap:4px 64px;margin:0 0 10px">${col("First blank", a)}${col("Second blank", b)}</div>`;
  }).trim();
}
module.exports = { tidyQuestion };
