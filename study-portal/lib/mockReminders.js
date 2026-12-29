const { SITE_URL } = require("./brand");
const { ALL_INDIA, startMs } = require("./allIndia");
const H = 3600 * 1000;

// Which reminder is due now? eve: 7 PM to 10 PM the day before; day: 10 AM to 10:55 AM
function dueNow(now) {
  const t = now == null ? Date.now() : new Date(now).getTime();
  for (const item of ALL_INDIA) {
    const s = startMs(item);
    if (t >= s - 16 * H && t < s - 13 * H) return { item, kind: "eve", key: `${item.no}e` };
    if (t >= s - H && t < s - 5 * 60 * 1000) return { item, kind: "day", key: `${item.no}d` };
  }
  return null;
}

function words(due) {
  const when = due.kind === "eve" ? "tomorrow at 11:00 AM" : "today at 11:00 AM";
  return {
    title: `All-India Mock ${due.item.no} is ${when}`,
    body: "CLAT pattern, 2 hours. Your first attempt gets an All-India rank.",
  };
}

function emailHtml(due, uid) {
  const w = words(due);
  const link = uid ? `${SITE_URL}/mock/${uid}` : `${SITE_URL}/mocks`;
  return `<div style="background:#F6F6F6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0A0A0A"><div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #FFF0A8;border-radius:14px;padding:26px 24px"><div style="font-size:13px;color:#7A5C00;font-weight:bold">CLATutor</div><h1 style="font-family:Poppins,Arial,sans-serif;font-size:23px;line-height:1.3;margin:10px 0 12px">${w.title}</h1><p style="font-size:15px;line-height:1.6;margin:0 0 14px">${w.body}</p><p style="font-size:15px;line-height:1.6;margin:0 0 20px">Keep two hours free, a good internet connection and rough paper ready. Ranks are out at 8:00 PM on Sunday.</p><a href="${link}" style="display:inline-block;background:#FFCC00;color:#fff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:999px">Open the mock</a><p style="font-size:12.5px;line-height:1.6;color:#746E64;margin:22px 0 0">You asked for this reminder. To stop it, open Mocks on the portal and turn off Email under Remind me.</p></div></div>`;
}

async function runMockReminders({ sb, now, sendMail, createAndPush, from, budgetMs = 45000, maxEmails = 30 }) {
  const due = dueNow(now);
  if (!due) return { ok: true, due: null };
  const { data: t } = await sb.from("mock_test_slim").select("id,uid,config").eq("id", due.item.testId).maybeSingle();
  if (!t || t.config?.coming_soon || t.config?.hidden) return { ok: false, due: due.key, error: "paper not ready, nothing sent" };
  const { data: rows, error } = await sb.from("mock_reminders").select("email,by_email,by_push,sent").or("by_email.eq.true,by_push.eq.true").limit(5000);
  if (error) return { ok: false, due: due.key, error: error.message };
  const w = words(due), t0 = Date.now(), out = { ok: true, due: due.key, emails: 0, alerts: 0, failed: 0, left: 0 };
  const todo = (rows || []).filter((r) => !(r.sent && r.sent[due.key]));
  for (let i = 0; i < todo.length; i += 5) {
    if (Date.now() - t0 > budgetMs || out.emails + out.failed >= maxEmails) { out.left = todo.length - i; break; }
    await Promise.all(todo.slice(i, i + 5).map(async (r) => {
      let fine = true;
      const sent = { ...(r.sent || {}) };
      if (r.by_push) {
        const p = await createAndPush({ ...w, email: r.email, url: `${SITE_URL}/mock/${t.uid}`, kind: "mock_reminder", dedupe_key: `ai:${due.key}:${r.email}` }).catch(() => null);
        if (p && (p.created || p.duplicate)) out.alerts += p.created ? 1 : 0; else fine = false;
      }
      if (r.by_email && !sent[due.key + "m"]) {
        try { await sendMail({ from, to: r.email, subject: w.title, html: emailHtml(due, t.uid) }); out.emails += 1; sent[due.key + "m"] = true; } catch (e) { fine = false; }
      }
      if (fine) sent[due.key] = true; else out.failed += 1;
      // an email that went out is remembered even if the alert failed, so it is never sent twice
      if (fine || sent[due.key + "m"]) await sb.from("mock_reminders").update({ sent }).eq("email", r.email);
    }));
  }
  return out;
}

module.exports = { dueNow, words, emailHtml, runMockReminders };
