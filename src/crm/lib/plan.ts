import type { Lead } from './types'

const DAY = 86400000
const FINAL = ['Enrolled', 'Closed', 'Dead']

/** How much a call today would help. Money and people who have met us come first, then late calls, then new enquiries. */
function urgency(lead: Lead, now: number): number {
  const stage: Record<string, number> = { 'Payment Pending': 60, 'Demo Class Attended': 45, 'Counselling Done': 38, 'New Lead': 30, 'Engaged': 24, 'Contacted': 12, 'Not Connected': 8 }
  const late = lead.followUpAt > 0 ? (now - lead.followUpAt) / DAY : -1
  const age = (now - lead.createdAt) / DAY
  return (stage[lead.stage] ?? 0)
    + (late >= 0 ? 40 + Math.min(late, 10) : 0)
    + (lead.stage === 'New Lead' && age < 1 ? 25 : 0)
    + (/^asked again/i.test(lead.followUpNote) ? 20 : 0)
    + Math.min((lead.score || 0) / 10, 10)
}

/** The ten calls that matter most today: whatever is due by tonight, and new students nobody has called. */
export function callsToday(leads: Lead[], now = Date.now()): Lead[] {
  const tonight = new Date(now).setHours(23, 59, 59, 999)
  return leads
    .filter(l => !FINAL.includes(l.stage) && (l.followUpAt > 0 ? l.followUpAt <= tonight : ['New Lead', 'Payment Pending', 'Demo Class Attended', 'Counselling Done'].includes(l.stage)))
    .sort((a, b) => urgency(b, now) - urgency(a, now))
    .slice(0, 10)
}

const digits = (phone: string) => phone.replace(/\D/g, '').slice(-10)

/** Groups of leads that share a phone number or an email address, oldest first. */
export function duplicateGroups(leads: Lead[]): Lead[][] {
  const group = new Map<string, Lead[]>() // lead id to its group
  const seen = new Map<string, Lead>()    // phone or email to the first lead with it
  for (const lead of [...leads].sort((a, b) => a.createdAt - b.createdAt)) {
    const phone = digits(lead.phone), email = lead.email.trim().toLowerCase()
    let mine = [lead]
    for (const key of [phone.length === 10 ? phone : '', email]) {
      if (!key) continue
      const match = seen.get(key)
      if (!match) { seen.set(key, lead); continue }
      const theirs = group.get(match.id)!
      if (theirs !== mine) mine = [...theirs, ...mine]
      for (const member of mine) group.set(member.id, mine)
    }
    group.set(lead.id, mine)
  }
  return [...new Set(group.values())].filter(g => g.length > 1)
}
