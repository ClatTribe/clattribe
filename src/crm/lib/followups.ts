import { EMAIL_DAYS, emailDays, WHATSAPP_DAYS } from '@/followups/schedule'
import type { FollowUpRecord, FollowUpSend, Lead } from './types'

const DAY = 86400000
const FINAL = ['Enrolled', 'Closed', 'Dead']

export interface Progress {
  /** One per step of the series */
  steps: Array<FollowUpSend['status'] | 'waiting'>
  done: number
  /** When the next one is due, or 0 */
  next: number
  /** Why nothing more will be sent, or an empty string */
  stopped: string
}

/** The same rules as the sender (src/followups/schedule.ts), so the CRM shows what will really happen. */
export function progress(lead: Lead, record: FollowUpRecord | undefined, channel: FollowUpSend['channel'], switchedOn: boolean): Progress {
  const days = channel === 'Email' ? emailDays({ class: lead.class, created_at: lead.createdAt }, Date.now()) : WHATSAPP_DAYS
  const series = (record?.sent ?? []).filter(s => s.channel === channel && s.step <= days.length)
  const steps = days.map((_, i) => series.find(s => s.step === i + 1)?.status ?? 'waiting')
  const last = series.reduce((a, b) => (b.step > a.step ? b : a), { step: 0, at: 0 })
  const start = (channel === 'Email' ? record?.email_start : record?.whatsapp_start) ?? 0
  const off = channel === 'Email' ? record?.email_off_at : record?.whatsapp_off_at

  let stopped = ''
  if (channel === 'Email' && !lead.email) stopped = 'No email address'
  else if (off) stopped = channel === 'Email' ? 'The student unsubscribed' : 'The student asked us to stop'
  else if (FINAL.includes(lead.stage)) stopped = `Stopped, because the stage is ${lead.stage}`
  else if (last.step >= days.length) stopped = 'All sent'
  else if (channel === 'WhatsApp' && record?.replied_at) stopped = 'Stopped, because the student replied'
  else if (start && start < Date.now() - (channel === 'Email' ? 60 : 14) * DAY) stopped = 'Ended, because the enquiry is old'
  else if (series.filter(s => s.status === 'failed').length > 1) stopped = channel === 'Email' ? 'Stopped, because this address does not work' : 'Stopped, because this number does not work'
  else if (!start && !lead.conversations.some(c => c.type === 'system' && c.channel === 'Web')) stopped = 'Not sent to students added by hand'
  else if (record?.paused_at) stopped = 'Paused for this student'
  else if (!switchedOn) stopped = 'Switched off for everyone'

  return {
    steps, stopped, done: series.filter(s => s.status === 'sent').length,
    next: stopped ? 0 : Math.max((start || lead.createdAt) + days[last.step] * DAY, last.at ? last.at + DAY : 0),
  }
}

/** "3 of 10", or the subject of a single reply outside the series. */
export function stepName(send: FollowUpSend): string {
  const total = (send.channel === 'Email' ? EMAIL_DAYS : WHATSAPP_DAYS).length
  return send.step <= total ? `${send.channel} ${send.step} of ${total}` : `${send.channel} reply`
}
