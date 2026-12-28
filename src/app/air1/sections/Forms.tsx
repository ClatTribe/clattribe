"use client";

import { useState } from "react";
import { FORMS } from "../data";
import { dayOf, daysBetween, downloadReminder, fmtDate, formStatus, keyDate, useStored, type FormStatus } from "../lib";
import DateReminders from "./DateReminders";
import Head from "./Head";

const LABEL: Record<FormStatus, string> = { open: "Open now", soon: "Coming up", hold: "On hold", closed: "Closed" };

const countdown = (d: number) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);

export default function Forms({ today }: { today: number }) {
  const [filter, setFilter] = useState<"all" | FormStatus>("all");
  const [asking, setAsking] = useState<string[] | null>(null);
  const [reminders, setReminders] = useStored<string[]>("reminders", []);
  const rows = FORMS.map((row) => ({ row, status: formStatus(row, today), key: keyDate(row, today) }))
    .sort((a, b) => (a.key ? dayOf(a.key.date) : Infinity) - (b.key ? dayOf(b.key.date) : Infinity));
  const shown = rows.filter((r) => filter === "all" || r.status === filter);
  const upcoming = rows.filter((r) => r.key).map((r) => r.row);
  const count = (s: FormStatus) => rows.filter((r) => r.status === s).length;

  return (
    <section>
      <Head title="Law entrance forms and dates" lead="Sorted by what needs you first. Pick a date and we will email you before it arrives." people={[6, 1]} />
      <p className="a-notice"><strong>CLAT 2027 counselling is on hold.</strong> The Consortium will not go ahead until the answer key case is decided.</p>
      <button className="a-btn a-remind-all" onClick={() => setAsking(rows.filter((r) => r.key && r.status === "open").map((r) => r.row.id))}>Email me before every last date</button>
      <div className="a-filters" role="group" aria-label="Filter by status">
        <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All {rows.length}</button>
        {(Object.keys(LABEL) as FormStatus[]).filter((s) => count(s) > 0).map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{LABEL[s]} {count(s)}</button>
        ))}
      </div>
      <ul className="a-forms a-panel" data-lead={filter === "all" || undefined}>
        {shown.map(({ row, status, key }) => {
          const left = key ? daysBetween(today, key.date) : null;
          return (
            <li key={row.id}>
              <div className="a-when">
                {key && left !== null ? (
                  <>
                    <b>{fmtDate(key.date, false)}</b>
                    <span>{key.label}{row.tentative ? ", tentative" : ""}</span>
                    <span data-urgent={left <= 10 || undefined}>{countdown(left)}{status === "open" && row.deadlineTime ? `, ${row.deadlineTime}` : ""}</span>
                  </>
                ) : <span>No date yet</span>}
              </div>
              <div className="a-what">
                <h2>{row.title} <span className="a-tag" data-status={status}>{LABEL[status]}</span></h2>
                <p className="a-sub">{row.colleges}</p>
                <p>{row.detail}</p>
              </div>
              <div className="a-acts">
                <a className="a-btn a-btn-2" href={row.url} target="_blank" rel="noopener noreferrer">
                  {status === "open" ? row.action : "Official site"}
                </a>
                {key && (reminders.includes(row.id)
                  ? <span className="a-yes">Email reminder on</span>
                  : <button className="a-link" onClick={() => setAsking([row.id])} aria-label={`Email me about ${row.title}`}>Email me before this</button>)}
                {key && <button className="a-link" onClick={() => downloadReminder(row, key)}>Add to calendar</button>}
              </div>
            </li>
          );
        })}
      </ul>
      {asking && (
        <DateReminders rows={upcoming} picked={asking} onClose={() => setAsking(null)}
          onSaved={(ids) => setReminders([...new Set([...reminders, ...ids])])} />
      )}
    </section>
  );
}
