const { svc } = require("./webPush");
const { createAndPush } = require("./notify");

const SOURCE_URL = process.env.FORMS_SOURCE_URL || ""; // our own forms page, once there is one
const MAIN_RE = /^(CLAT|AILET|SLAT|NLU|NLSIU)/i;

function decode(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, "&").replace(/&rarr;/g, "→").replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}

function slugify(s) {
  return String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

// Parse the master table. Returns [] if the page layout changed.
function parseFormsPage(html) {
  const start = html.indexOf('id="all-deadlines"');
  if (start < 0) return [];
  const end = html.indexOf("</table>", start);
  const table = html.slice(start, end > 0 ? end : undefined);
  const out = [];
  const rowRe = /<tr([^>]*)>([\s\S]*?)<\/tr>/g;
  let m;
  while ((m = rowRe.exec(table))) {
    const attrs = m[1];
    const cells = {};
    const cellRe = /<td data-l="([^"]+)">([\s\S]*?)<\/td>/g;
    let c;
    while ((c = cellRe.exec(m[2]))) cells[c[1]] = c[2];
    if (!cells.Institute) continue;
    const instHtml = cells.Institute;
    const institute = decode((instHtml.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || instHtml);
    const program = decode((instHtml.match(/<span>([\s\S]*?)<\/span>/) || [])[1] || "");
    const href = ((cells.Link || "").match(/href="([^"]+)"/) || [])[1];
    const endIso = ((attrs.match(/data-end="([^"]*)"/) || [])[1] || "").trim();
    out.push({
      key: slugify(institute),
      institute,
      program,
      exam: decode(cells.Exam),
      last_date: decode(cells["Last date"]),
      deadline_at: endIso ? new Date(endIso).toISOString() : null,
      status: decode(cells.Status),
      apply_url: href ? href.replace(/&amp;/g, "&") : null,
      tier: MAIN_RE.test(institute) ? "main" : "more",
    });
  }
  // de-duplicate keys (same institute twice) by suffixing
  const seen = {};
  out.forEach((r, i) => {
    if (seen[r.key]) r.key = (r.key + "-" + slugify(r.program || String(i))).slice(0, 80);
    seen[r.key] = true;
    r.sort = i;
  });
  return out;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function roundDeadline(text, endIso, now = Date.now()) {
  const m = String(text || "").match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3})[a-z]*\.?\s+(20\d\d)(?:,?\s*(\d{1,2})(?::(\d\d))?\s*(AM|PM))?/i);
  const mo = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (mo < 0) return endIso;
  const h = m[4] ? (Number(m[4]) % 12) + (/pm/i.test(m[6]) ? 12 : 0) : 23, mi = m[4] ? Number(m[5] || 0) : 59;
  const t = Date.UTC(Number(m[3]), mo, Number(m[1]), h, mi, m[4] ? 0 : 59) - 5.5 * 3600e3;
  if (!endIso) return new Date(t).toISOString();
  // a round that is over: the form is still open till the last round
  return t < now || t > new Date(endIso).getTime() ? endIso : new Date(t).toISOString();
}

const isOpen = (s) => /open now/i.test(String(s || ""));
const tbd = (s) => !s || /to be announced/i.test(s);

// Whole IST calendar days from today to the deadline (0 = closes today).
function daysLeftIST(deadlineIso, now = Date.now()) {
  const IST = 5.5 * 3600e3;
  const day = (t) => Math.floor((t + IST) / 864e5);
  return day(new Date(deadlineIso).getTime()) - day(now);
}

function closesText(d) {
  return d <= 0 ? "closes today" : d === 1 ? "closes tomorrow" : `closes in ${d} days`;
}

async function fetchPage() {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(SOURCE_URL, { signal: ctrl.signal, headers: { "User-Agent": "CLATutor-Portal-FormsRobot/1.0" } });
    if (!r.ok) throw new Error("forms page HTTP " + r.status);
    return await r.text();
  } finally {
    clearTimeout(t);
  }
}

async function runFormsSync({ now = Date.now(), html = null, push = true } = {}) {
  const sb = svc();
  if (!sb) return { ok: false, error: "no database" };
  const page = html || (await fetchPage());
  const rows = parseFormsPage(page);
  rows.forEach((r) => { if (isOpen(r.status)) r.deadline_at = roundDeadline(r.last_date, r.deadline_at, now); });
  if (rows.length < 10) return { ok: false, error: `forms page parsed only ${rows.length} rows (layout changed?)` };

  const { data: existing } = await sb.from("forms_catalog").select("*");
  const byKey = {};
  (existing || []).forEach((r) => { byKey[r.key] = r; });
  const firstRun = !(existing || []).length;
  const nowIso = new Date(now).toISOString();
  const summary = { ok: true, rows: rows.length, added: 0, opened: [], dateChanged: [], reminders: [], firstRun };
  const alerts = [];

  for (const r of rows) {
    const old = byKey[r.key];
    const changed = !old || ["institute", "program", "exam", "last_date", "status", "apply_url", "tier", "sort"].some((k) => String(old[k] ?? "") !== String(r[k] ?? ""))
      || String(old.deadline_at ? new Date(old.deadline_at).toISOString() : "") !== String(r.deadline_at || "") || !old.active;
    if (changed) {
      await sb.from("forms_catalog").upsert({ ...r, active: true, updated_at: nowIso, synced_at: nowIso });
    }
    if (!old) summary.added++;
    if (firstRun) continue;
    const nowOpen = isOpen(r.status);
    const wasOpen = old && isOpen(old.status);
    if (nowOpen && !wasOpen) {
      summary.opened.push(r.institute);
      alerts.push({
        kind: "form_open",
        title: `${r.institute} form is open`,
        body: `${r.exam}${tbd(r.last_date) ? "" : ". Last date: " + r.last_date}. Apply, then mark it in My Forms.`,
        url: r.apply_url, slug: "myforms",
        dedupe_key: `open:${r.key}:${r.last_date}`,
      });
    } else if (old && r.tier === "main" && !tbd(r.last_date) && old.last_date !== r.last_date && nowOpen) {
      summary.dateChanged.push(r.institute);
      alerts.push({
        kind: "form_date",
        title: `${r.institute}: last date ${r.last_date}`,
        body: `${r.exam}. Note the date and mark the form in My Forms once you apply.`,
        url: r.apply_url, slug: "myforms",
        dedupe_key: `date:${r.key}:${r.last_date}`,
      });
    }
  }
  // rows that vanished from the page
  const live = new Set(rows.map((r) => r.key));
  const gone = (existing || []).filter((r) => r.active && !live.has(r.key)).map((r) => r.key);
  if (gone.length) await sb.from("forms_catalog").update({ active: false, updated_at: nowIso }).in("key", gone);
  await sb.from("forms_catalog").update({ synced_at: nowIso }).in("key", rows.map((r) => r.key));

  // deadline reminders (7 / 3 / 1 days)
  if (!firstRun) {
    for (const r of rows) {
      if (!isOpen(r.status) || !r.deadline_at) continue;
      const d = daysLeftIST(r.deadline_at, now);
      if (d < 0 || d > 7) continue;
      const t = [1, 3, 7].find((x) => d <= x);
      const base = {
        kind: "form_reminder",
        title: `${r.institute} form ${closesText(d)}`,
        body: `Last date: ${r.last_date}. Already applied? Mark it as filled in My Forms.`,
        url: r.apply_url, slug: "myforms", form_key: r.key,
      };
      const dk = `remind:${r.key}:${r.deadline_at.slice(0, 10)}:${t}`;
      if (r.tier === "main") {
        alerts.push({ ...base, exclude_statuses: ["filled", "not_applying"], dedupe_key: dk });
        summary.reminders.push(`${r.institute} (${t}d)`);
      } else {
        const { data: applying } = await sb.from("student_forms").select("email").eq("form_key", r.key).eq("status", "applying");
        for (const a of applying || []) alerts.push({ ...base, email: a.email, dedupe_key: dk + ":" + a.email });
        if ((applying || []).length) summary.reminders.push(`${r.institute} (${t}d, ${applying.length} students)`);
      }
    }
  }

  summary.pushed = 0;
  summary.alerts = 0;
  for (const a of alerts) {
    const res = await createAndPush({ ...a, created_by: "forms-robot" }, { push });
    if (res.created) { summary.alerts++; summary.pushed += res.pushed?.sent || 0; }
  }
  return summary;
}

module.exports = { runFormsSync, parseFormsPage, roundDeadline, daysLeftIST, SOURCE_URL };
