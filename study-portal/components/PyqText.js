import { tidyQuestion } from "@/lib/tidyQuestion";
const TAGS = { u: "u", b: "b", strong: "b", i: "i", em: "i", sup: "sup", sub: "sub" };

function inline(text, keyBase) {
  const out = [];
  const re = /<(u|b|strong|i|em|sup|sub)>([\s\S]*?)<\/\1>/gi;
  let last = 0, m, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const T = TAGS[m[1].toLowerCase()];
    out.push(<T key={`${keyBase}-${k++}`} style={T === "u" ? { textUnderlineOffset: 3 } : undefined}>{inline(m[2], `${keyBase}-${k}`)}</T>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (line) => {
  if (!/\s\|\s|^\|.*\|$/.test(line.trim())) return null;
  // the outer pipes are dropped only when the line opens with one ("Boys | 5 | | |" ends in empty cells)
  const t = line.trim();
  const c = (t.startsWith("|") ? t.slice(1).replace(/\|$/, "") : t).split("|").map((x) => x.trim());
  return c.length >= 2 ? c : null;
};
const isRule = (c) => c.every((x) => /^:?-{3,}:?$/.test(x));

// text → [{ type: "text", text } | { type: "table", head, rows }]
export function pyqBlocks(text) {
  const lines = String(text || "").replace(/\r/g, "").trim().split("\n");
  const blocks = [];
  let buf = [];
  const flush = () => { const t = buf.join("\n").trim(); if (t) blocks.push({ type: "text", text: t }); buf = []; };
  for (let i = 0; i < lines.length; ) {
    const first = cells(lines[i]);
    let j = i;
    const rows = [];
    while (first && j < lines.length) { const c = cells(lines[j]); if (!c || c.length !== first.length) break; rows.push(c); j++; }
    const ruled = rows.length > 1 && isRule(rows[1]);
    // two or more matching lines; a two-column run needs the |---| row so that "a | b" prose is never boxed
    if (rows.length >= 2 && (ruled || first.length >= 3)) {
      flush();
      blocks.push({ type: "table", head: rows[0], rows: rows.slice(1).filter((r) => !isRule(r)) });
      i = j;
    } else { buf.push(lines[i]); i++; }
  }
  flush();
  return blocks;
}

export default function PyqText({ text }) {
  // papers typed in the admin editor arrive as HTML, imported ones as plain text
  if (/<(p|div|table|br|ul|ol|h[1-6])\b/i.test(String(text || ""))) return <div className="qcontent qforce" style={{ overflowX: "auto" }} dangerouslySetInnerHTML={{ __html: tidyQuestion(text) }} />;
  const cell = { border: "1px solid var(--c-border-soft)", padding: "7px 12px", textAlign: "left", verticalAlign: "top" };
  return (
    <>
      {pyqBlocks(text).map((b, i) =>
        b.type === "text" ? (
          <div key={i} style={{ whiteSpace: "pre-line", margin: i ? "12px 0 0" : 0 }}>{inline(b.text, `t${i}`)}</div>
        ) : (
          <div key={i} style={{ overflowX: "auto", margin: "14px 0" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 14, lineHeight: 1.45, whiteSpace: "nowrap" }}>
              <thead><tr>{b.head.map((h, k) => <th key={k} style={{ ...cell, fontWeight: 600, background: "var(--c-surface-muted)" }}>{inline(h, `h${i}${k}`)}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, y) => <tr key={y}>{r.map((c, k) => <td key={k} style={{ ...cell, fontWeight: 400 }}>{inline(c, `c${i}${y}${k}`)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )
      )}
    </>
  );
}
