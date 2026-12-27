'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { EMAIL_DAYS, WHATSAPP_DAYS } from '@/followups/schedule'
import { progress, stepName } from './lib/followups'
import { callsToday, duplicateGroups } from './lib/plan'
import { suggestNextStep } from './lib/messages'
import type { CrmTools, FollowUpRecord, FollowUpSend, Lead, Settings } from './lib/types'

type Notify = (message: string, type?: string) => void
type Records = Record<string, FollowUpRecord>

const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Please try again.')
const when = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const dayOnly = (t: number) => {
  const days = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000)
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `on ${new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
}
const STATUS: Record<FollowUpSend['status'], string> = { sent: 'Sent', failed: 'Failed', skipped: 'Skipped', sending: 'Sending' }

function Dots({ steps }: { steps: string[] }) {
  return <span className="fup-dots" aria-hidden="true">{steps.map((s, i) => <i key={i} className={s} />)}</span>
}

/** One line under a student in the list: how many follow-ups have gone. */
export function FollowUpDots({ record }: { record?: FollowUpRecord }) {
  const emails = record?.sent.filter(s => s.channel === 'Email' && s.step <= EMAIL_DAYS.length) ?? []
  if (!emails.length) return null
  const steps = EMAIL_DAYS.map((_, i) => emails.find(s => s.step === i + 1)?.status ?? 'waiting')
  return <div className="fup-mini"><Dots steps={steps} /> {emails.filter(s => s.status === 'sent').length} of {EMAIL_DAYS.length} emails</div>
}

/** On a student's page: what has been sent, what comes next, and the pause button. */
export function FollowUpCard({ lead, record, settings, tools, onChanged, notify }: {
  lead: Lead; record?: FollowUpRecord; settings: Settings; tools: CrmTools; onChanged: () => Promise<void>; notify: Notify
}) {
  const [busy, setBusy] = useState(false)
  const paused = !!record?.paused_at
  const sent = [...(record?.sent ?? [])].reverse()

  const toggle = async () => {
    setBusy(true)
    try {
      await tools.pause(lead.id, !paused)
      await onChanged()
      notify(paused ? 'Automatic messages will continue' : 'Automatic messages paused for this student', 'success')
    } catch (error) { notify(messageOf(error), 'error') }
    setBusy(false)
  }

  return (
    <div className="pipeline-section">
      <div className="fup-head">
        <div className="section-title">Automatic emails and WhatsApp</div>
        <button className="lead-action-btn" disabled={busy} onClick={toggle}>{paused ? 'Resume' : 'Pause'}</button>
      </div>
      {(['Email', 'WhatsApp'] as const).map(channel => {
        const p = progress(lead, record, channel, settings.followUpsOn)
        return (
          <div key={channel} className="fup-row">
            <b>{channel}</b>
            <Dots steps={p.steps} />
            <span>{p.done} of {p.steps.length} sent</span>
            <span className="lt-muted">{p.stopped || `Next one due ${dayOnly(p.next)}`}</span>
          </div>
        )
      })}
      {record?.replied_at && <div className="fup-note">Replied on WhatsApp, {when(record.replied_at)}</div>}
      {sent.length > 0 && (
        <details className="fup-history">
          <summary>See everything sent ({sent.length})</summary>
          {sent.map((s, i) => (
            <div key={i} className="fup-sent">
              <span className={`fup-status ${s.status}`}>{STATUS[s.status]}</span>
              <span>{stepName(s)}: {s.subject}{s.error && <em> ({s.error})</em>}</span>
              <span className="lt-muted">{when(s.at)}</span>
            </div>
          ))}
        </details>
      )}
    </div>
  )
}

/** The page for all automatic messages: the switch, the numbers, the latest sends and the emails themselves. */
export function AutomationView({ leads, records, settings, isAdmin, sample, tools, onOpen, onSwitch, notify }: {
  leads: Lead[]; records: Records; settings: Settings; isAdmin: boolean; sample: boolean; tools: CrmTools
  onOpen: (id: string) => void; onSwitch: (on: boolean) => Promise<void>; notify: Notify
}) {
  const [status, setStatus] = useState<{ gmail: boolean; whatsapp: boolean } | null>(null)
  const [subjects, setSubjects] = useState<string[]>([])
  const [preview, setPreview] = useState<{ step: number; subject: string; html: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    tools.status().then(setStatus, error => notify(messageOf(error), 'error'))
    fetch('/api/crm/automation?preview=all').then(r => r.json()).then(r => setSubjects(r.subjects ?? []), () => {})
  }, [tools, notify])

  const { sends, week } = useMemo(() => {
    const byId = new Map(leads.map(l => [l.id, l]))
    const sends = Object.entries(records).flatMap(([id, r]) => (byId.has(id) ? r.sent.map(s => ({ ...s, lead: byId.get(id)! })) : [])).sort((a, b) => b.at - a.at)
    const since = Date.now() - 7 * 86400000
    const recent = sends.filter(s => s.at >= since)
    const count = (test: (r: FollowUpRecord) => unknown) => Object.entries(records).filter(([id, r]) => byId.has(id) && test(r)).length
    return {
      sends,
      week: [
        ['Emails sent', recent.filter(s => s.channel === 'Email' && s.status === 'sent').length, 'Last 7 days'],
        ['WhatsApp sent', recent.filter(s => s.channel === 'WhatsApp' && s.status === 'sent').length, 'Last 7 days'],
        ['Not delivered', recent.filter(s => s.status === 'failed').length, 'Last 7 days'],
        ['Replied', count(r => r.replied_at), 'On WhatsApp, all time'],
        ['Unsubscribed', count(r => r.email_off_at), 'From emails, all time'],
      ] as [string, number, string][],
    }
  }, [leads, records])

  const run = async (work: () => Promise<void>) => {
    setBusy(true)
    try { await work() } catch (error) { notify(messageOf(error), 'error') }
    setBusy(false)
  }
  const open = (step: number) => run(async () => {
    const res = await fetch(`/api/crm/automation?preview=${step}`)
    if (!res.ok) throw new Error('This email could not be shown. Please try again.')
    setPreview({ step, ...(await res.json()) })
  })

  return (
    <div className="leads-detail">
      <div className="leads-head">
        <div className="section-title" style={{ margin: 0 }}>Automatic emails and WhatsApp</div>
        {isAdmin && (
          <button className={settings.followUpsOn ? 'lead-action-btn' : 'send-btn'} disabled={busy}
            onClick={() => { if (!settings.followUpsOn || confirm('Stop all automatic emails and WhatsApp messages to students?')) run(() => onSwitch(!settings.followUpsOn)) }}>
            {settings.followUpsOn ? 'Switch off for everyone' : 'Switch on'}
          </button>
        )}
      </div>

      <div className="fup-connections">
        <span className={settings.followUpsOn ? 'on' : 'off'}>{settings.followUpsOn ? 'Follow-ups are on' : 'Follow-ups are switched off'}</span>
        {status && <span className={status.gmail ? 'on' : 'off'}>{status.gmail ? 'Gmail connected' : 'Gmail not connected yet, so no email goes out'}</span>}
        {status && <span className={status.whatsapp ? 'on' : 'off'}>{status.whatsapp ? 'WhatsApp connected' : 'WhatsApp not connected yet, so no message goes out'}</span>}
      </div>

      <div className="stats-row">
        {week.map(([label, value, sub]) => (
          <div key={label} className="stat-card"><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-subtext">{sub}</div></div>
        ))}
      </div>

      <div className="pipeline-section">
        <div className="section-title">The ten emails</div>
        <p className="fup-explain">They start when a student fills in a form on the website, and stop when the student unsubscribes or the stage becomes Enrolled, Closed or Dead. The wording changes with the student’s class. These are for a student in Class 11. Students in Class 12 or repeating get theirs faster, within 21 days.</p>
        {EMAIL_DAYS.map((day, i) => (
          <div key={day} className="fup-email">
            <span className="lt-muted">{day ? `Day ${day}` : 'At once'}</span>
            <span>{subjects[i] ?? `Email ${i + 1}`}</span>
            <button className="lead-action-btn" disabled={busy} onClick={() => open(i + 1)}>Read</button>
          </div>
        ))}
        <p className="fup-explain">WhatsApp sends {WHATSAPP_DAYS.length} messages: a hello on the first day and free practice on day {WHATSAPP_DAYS[1]}.</p>
      </div>

      <div className="pipeline-section">
        <div className="section-title">Latest messages</div>
        {sends.length === 0 && <div className="lt-muted">Nothing has been sent yet.</div>}
        {sends.slice(0, 30).map((s, i) => (
          <button key={i} className="fup-sent" onClick={() => onOpen(s.lead.id)}>
            <span className={`fup-status ${s.status}`}>{STATUS[s.status]}</span>
            <span><b>{s.lead.name || s.lead.phone}</b> {stepName(s)}: {s.subject}{s.error && <em> ({s.error})</em>}</span>
            <span className="lt-muted">{when(s.at)}</span>
          </button>
        ))}
      </div>

      {preview && (
        <div className="modal active">
          <div className="modal-content fup-preview">
            <div className="modal-header"><div>{preview.subject}</div><button className="modal-close" aria-label="Close" onClick={() => setPreview(null)}>x</button></div>
            <iframe title={preview.subject} sandbox="" srcDoc={preview.html} />
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => setPreview(null)}>Close</button>
              {!sample && <button className="modal-btn primary" disabled={busy} onClick={() => run(async () => { const { sentTo } = await tools.testEmail(preview.step); notify(`Test sent to ${sentTo}`, 'success') })}>Send it to me as a test</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** On the dashboard: whom to call today, in order. The AI adds what to say when asked. */
export function CallPlan({ leads, tools, onOpen, notify }: { leads: Lead[]; tools: CrmTools; onOpen: (id: string) => void; notify: Notify }) {
  const [plan, setPlan] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const calls = useMemo(() => callsToday(leads), [leads])

  const write = async () => {
    setBusy(true)
    try { setPlan((await tools.assist({ task: 'plan', leadIds: calls.map(l => l.id) })).plan ?? {}) }
    catch (error) { notify(messageOf(error), 'error') }
    setBusy(false)
  }

  return (
    <div className="action-items">
      <div className="fup-head">
        <div className="action-items-title">Calls to make today</div>
        {calls.length > 0 && <button className="lead-action-btn" disabled={busy} onClick={write}>{busy ? 'Reading the records...' : 'Ask AI what to say'}</button>}
      </div>
      {calls.length === 0 && <div className="lt-muted">No calls are due today.</div>}
      {calls.map((lead, i) => (
        <button key={lead.id} className="plan-row" onClick={() => onOpen(lead.id)}>
          <span className="plan-no">{i + 1}</span>
          <span>
            <span className="plan-name"><b>{lead.name || lead.phone}</b> <span className="lt-muted">{lead.stage}{lead.assignedTo && ` · ${lead.assignedTo}`}{lead.followUpNote && ` · ${lead.followUpNote}`}</span></span>
            <span>{plan[lead.id] ?? suggestNextStep(lead)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

/** On a student's page: the rule-based suggestion, replaced by the AI's when asked. */
export function NextStep({ lead, tools, notify }: { lead: Lead; tools: CrmTools; notify: Notify }) {
  const [ai, setAi] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => setAi(''), [lead.id])

  const ask = async () => {
    const id = lead.id
    setBusy(true)
    try {
      const { text } = await tools.assist({ task: 'next', leadId: id })
      setAi(text ?? '')
    } catch (error) { notify(messageOf(error), 'error') }
    setBusy(false)
  }

  return (
    <div className="next-step">
      <div className="fup-head">
        <div className="next-step-label">{ai ? 'Next step, suggested by AI' : 'Suggested next step'}</div>
        <button className="lead-action-btn" disabled={busy} onClick={ask}>{busy ? 'Reading the record...' : 'Ask AI'}</button>
      </div>
      <div style={{ whiteSpace: 'pre-line' }}>{ai || suggestNextStep(lead)}</div>
    </div>
  )
}

/** In Settings: students who appear more than once. Merging deletes the extra entries, so it always asks first. */
export function Duplicates({ leads, tools, onChanged, notify }: { leads: Lead[]; tools: CrmTools; onChanged: () => Promise<void>; notify: Notify }) {
  const [busy, setBusy] = useState(false)
  const groups = useMemo(() => duplicateGroups(leads), [leads])

  const merge = async (keep: Lead, others: Lead[]) => {
    const names = others.map(l => l.name || l.phone).join(', ')
    if (!confirm(`Merge ${names} into ${keep.name || keep.phone}?\n\nThe history of all of them is kept in one place, and the other ${others.length > 1 ? 'entries are' : 'entry is'} deleted. This cannot be undone.`)) return
    setBusy(true)
    try {
      for (const other of others) await tools.merge(keep.id, other.id)
      notify('Merged into one student', 'success')
    } catch (error) { notify(messageOf(error), 'error') }
    await onChanged()
    setBusy(false)
  }

  return (
    <div className="pipeline-section">
      <div className="section-title">Students entered twice</div>
      <p className="fup-explain">These share a phone number or an email address. Brothers and sisters can share one too, so check the names before you merge.</p>
      {groups.length === 0 && <div className="lt-muted">None found.</div>}
      {groups.map(group => (
        <div key={group[0].id} className="dup-group">
          {group.map(lead => (
            <div key={lead.id} className="dup-row">
              <span><b>{lead.name || 'No name'}</b> <span className="lt-muted">{lead.phone}{lead.email && ` · ${lead.email}`} · {lead.stage} · added {when(lead.createdAt)}</span></span>
              <button className="lead-action-btn" disabled={busy} onClick={() => merge(lead, group.filter(l => l !== lead))}>Keep this one</button>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** In Settings: the address that Google Ads and Meta forms send leads to. */
export function AdForms({ inboundKey, notify }: { inboundKey: string; notify: Notify }) {
  const [shown, setShown] = useState(false)
  const address = typeof location === 'undefined' ? '' : `${location.origin}/api/crm/inbound`
  const copy = (value: string, what: string) => navigator.clipboard.writeText(value).then(() => notify(`${what} copied`, 'success'), () => notify('Could not copy. Please select it and copy.', 'error'))

  return (
    <div className="pipeline-section">
      <div className="section-title">Leads from ad forms</div>
      <p className="fup-explain">Google Ads: open the lead form, choose “Other data integration options”, then “Webhook”, and paste both. Instagram and Facebook: use Zapier or Pabbly to send each new lead to the address, with name, phone, email and key.</p>
      <div className="ad-row"><span>Address</span><code>{address}</code><button className="lead-action-btn" onClick={() => copy(address, 'Address')}>Copy</button></div>
      <div className="ad-row"><span>Key</span><code>{shown ? inboundKey : '••••••••••••'}</code><button className="lead-action-btn" onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button><button className="lead-action-btn" onClick={() => copy(inboundKey, 'Key')}>Copy</button></div>
    </div>
  )
}

const GROUP_LIMIT = 100

/** One email to each of the ticked students. They go one by one, so nobody sees another address. */
export function GroupEmail({ leads, sample, tools, onClose, notify }: { leads: Lead[]; sample: boolean; tools: CrmTools; onClose: (sent: number) => void; notify: Notify }) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('Hi {name},\n\n\n\nTeam CLATutor, Bangalore\n81508 84422')
  const [result, setResult] = useState<{ sent: number; refused: string[] } | null>(null)
  const [sending, setSending] = useState(false)
  const stop = React.useRef(false)
  // Chosen once, when the window opens, so a refresh of the leads while it sends changes nothing.
  const [list] = useState(() => {
    const seen = new Set<string>()
    return leads.filter(l => {
      const email = l.email.trim().toLowerCase()
      if (!email || ['Closed', 'Dead'].includes(l.stage) || seen.has(email)) return false
      return seen.add(email)
    }).slice(0, GROUP_LIMIT)
  })

  const send = async () => {
    if (!confirm(`Send this email to ${list.length} student${list.length === 1 ? '' : 's'} now?`)) return
    stop.current = false
    setSending(true)
    const refused: string[] = []
    let sent = 0
    for (const lead of list) {
      if (stop.current) break
      const fill = (text: string) => text.replaceAll('{name}', lead.name.trim().split(/\s+/)[0] || 'there')
      try { await tools.sendEmail(lead.id, fill(subject), fill(message)); sent++ }
      catch (error) {
        refused.push(`${lead.name || lead.email}: ${messageOf(error)}`)
        if (sent === 0 && refused.length === 3) break // probably not about these students
      }
      setResult({ sent, refused: [...refused] })
    }
    setResult({ sent, refused })
    setSending(false)
    notify(sample ? `Sample CRM: ${sent} logged, nothing was sent` : `Sent to ${sent} of ${list.length}`, refused.length ? 'error' : 'success')
  }

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-header"><div>Email {list.length} student{list.length === 1 ? '' : 's'}</div></div>
        <div className="modal-body">
          <p className="fup-explain">{leads.length} ticked. Students without an email address, with a repeated address, or at stage Closed or Dead are left out, and anyone who unsubscribed is skipped. At most {GROUP_LIMIT} go at a time, because Gmail limits how many it sends in a day.</p>
          <div className="form-group"><label className="form-label" htmlFor="group-subject">Subject</label><input id="group-subject" className="form-input" value={subject} onChange={e => setSubject(e.target.value)} disabled={sending || !!result} /></div>
          <div className="form-group"><label className="form-label" htmlFor="group-message">Message. {'{name}'} becomes the first name.</label><textarea id="group-message" className="form-input" rows={10} value={message} onChange={e => setMessage(e.target.value)} disabled={sending || !!result} style={{ width: '100%', fontFamily: 'inherit', lineHeight: 1.5 }} /></div>
          {result && <div role="status"><b>{result.sent} of {list.length} sent.</b>{result.refused.map(r => <div key={r} className="lt-muted">{r}</div>)}</div>}
        </div>
        <div className="modal-footer">
          {sending
            ? <button className="modal-btn secondary" onClick={() => { stop.current = true }}>Stop</button>
            : <button className="modal-btn secondary" onClick={() => onClose(result?.sent ?? 0)}>Close</button>}
          {!result && <button className="modal-btn primary" disabled={sending || !subject.trim() || !message.trim() || !list.length} onClick={send}>{sending ? 'Sending...' : 'Send'}</button>}
        </div>
      </div>
    </div>
  )
}
