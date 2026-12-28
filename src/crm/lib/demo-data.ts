import { EMAIL_DAYS } from '@/followups/schedule'
import { DEFAULT_SOURCES } from './constants'
import type { FollowUpRecord, FollowUpSend } from './types'

// Repeats weight the mix, so the charts are not flat
const SOURCES = ['Website', 'Instagram', 'Website', 'Walk-in', 'Referral', 'Website', 'WhatsApp', 'YouTube', 'Walk-in', 'School workshop', 'Instagram', 'Google', 'Phone call']
const CENTRE_MIX = [0, 0, 1, 3, 4, 0, 5, 3, 2, 1, 3]

const DAY = 86400000, HOUR = 3600000

const NAMES = ['Aarav Hegde', 'Diya Shenoy', 'Vihaan Rao', 'Ananya Kulkarni', 'Aditya Menon', 'Ishita Bhat', 'Kabir Nair', 'Saanvi Gowda', 'Rohan Pai', 'Meghna Iyer', 'Arjun Shetty', 'Tara Krishnan', 'Nikhil Reddy', 'Pooja Murthy', 'Dev Prabhu', 'Kavya Acharya', 'Yash Kamath', 'Riya Thomas', 'Siddharth Joshi', 'Nandini Das', 'Aryan Patil', 'Sneha Bose', 'Pranav Kini', 'Aisha Khan', 'Varun Naik', 'Lakshmi Suresh', 'Harsh Agarwal', 'Zoya Fernandes', 'Tejas Urs', 'Mira Chandran', 'Ishaan Verma', 'Bhavana Raju', 'Neil D’Souza', 'Shreya Pillai', 'Om Deshpande', 'Anika Sethi', 'Rahul Mallya', 'Gauri Ballal', 'Samar Singh', 'Trisha Poonacha', 'Karan Bhandari', 'Vidya Holla']
const STAGE_PLAN = ['New Lead', 'New Lead', 'Contacted', 'Engaged', 'Not Connected', 'Counselling Done', 'Demo Class Attended', 'Enrolled', 'Payment Pending', 'New Lead', 'Contacted', 'Engaged', 'Enrolled', 'Not Connected', 'Counselling Done', 'Enrolled', 'Contacted', 'Demo Class Attended', 'Closed', 'Engaged', 'Dead']
const PAGES = ['/courses-online.html', '/offline-centers.html', '/html_files/admission.html', '/blog.html']
const TEAM = [
  { name: 'Counsellor A', branch: 'Jayanagar', email: 'a@example.com', role: 'admin' },
  { name: 'Counsellor B', branch: 'Indiranagar', email: 'b@example.com', role: 'member' },
  { name: 'Counsellor C', branch: 'Whitefield', email: 'c@example.com', role: 'member' },
]
const REMARKS: Record<string, string> = {
  'Not Connected': 'Rang twice, no answer.',
  'Contacted': 'Spoke briefly. Wants details of batch timings.',
  'Engaged': 'Keen on NLSIU. Comfortable with English, unsure about Logical Reasoning.',
  'Counselling Done': 'Came in with a parent. Asked for a demo class.',
  'Demo Class Attended': 'Liked the Legal Reasoning class. Deciding with family.',
  'Payment Pending': 'Agreed to join. Parent will pay this week.',
  'Enrolled': 'Paid and added to the batch.',
  'Closed': 'Chose engineering instead.',
  'Dead': 'Wrong number.',
}
const DONE = ['Enrolled', 'Closed', 'Dead']

/** 42 invented students, dated relative to today so the follow-up lists always look alive. */
export function buildSample(centres: string[]) {
  const now = Date.now()
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const leads = NAMES.map((name, i) => {
    const stage = STAGE_PLAN[i % STAGE_PLAN.length]
    const isNew = stage === 'New Lead'
    const createdAt = now - (isNew ? (i % 4) * 9 * HOUR + HOUR : (3 + (i * 7) % 48) * DAY + (i % 9) * HOUR)
    const owner = TEAM[i % 3].name
    const source = SOURCES[(i * 5) % SOURCES.length]
    const enrolledAt = stage === 'Enrolled' ? Math.min(now - DAY, createdAt + 9 * DAY) : 0
    // Spread follow-ups over the past two days, today and the coming week; every ninth lead has gone quiet
    const quiet = i % 9 === 4 && !DONE.includes(stage) && !isNew
    const followUpAt = DONE.includes(stage) || quiet ? 0 : isNew ? (i % 2 ? 0 : createdAt + 26 * HOUR) : today.getTime() + ((i % 6) - 1) * DAY + (10 + (i % 8)) * HOUR
    const conversations: any[] = [{ type: 'incoming', channel: source === 'WhatsApp' ? 'WhatsApp' : 'Web', timestamp: createdAt, content: source === 'Website' ? `Enquiry from the website. page: ${PAGES[i % PAGES.length]}` : `Enquiry through ${source}.` }]
    if (!isNew) conversations.push({ type: 'outgoing', channel: 'WhatsApp', timestamp: createdAt + 3 * HOUR, content: 'Sent the first reply and asked which class they are in.' })
    const hasCall = ['Engaged', 'Counselling Done', 'Demo Class Attended', 'Payment Pending', 'Enrolled'].includes(stage)
    const objections = !hasCall || stage === 'Enrolled' ? [] : [['price'], [], ['time'], []][i % 4]
    const depth = ['New Lead', 'Not Connected', 'Contacted', 'Engaged', 'Counselling Done', 'Demo Class Attended', 'Payment Pending', 'Enrolled'].indexOf(stage)
    const score = DONE.slice(1).includes(stage) ? 10 : 30 + depth * 8 + (i % 5)
    return {
      id: `sample-${i + 1}`,
      name,
      phone: `00000${String(10001 + i * 37)}`,
      email: `student${i + 1}@example.com`,
      exam: i % 7 === 3 ? 'AILET' : i % 11 === 5 ? 'CLAT PG' : 'CLAT UG',
      exam_year: i % 5 === 4 ? '2029' : '2028',
      class: i % 11 === 5 ? 'Graduate' : i % 5 === 4 ? '11th' : i % 6 === 0 ? '12th Pass' : '12th',
      city: 'Bangalore', state: 'Karnataka',
      centre: centres[CENTRE_MIX[(i * 3) % CENTRE_MIX.length]],
      source, stage, score,
      score_label: score >= 80 ? 'Hot' : score >= 50 ? 'Warm' : score >= 25 ? 'Cool' : 'Cold',
      score_reason: 'Sample', notes: '',
      parent: i % 3 ? `${i % 2 ? 'Mr' : 'Ms'} ${name.split(' ').slice(1).join(' ')}` : '',
      assigned_to: isNew && i % 2 ? '' : owner,
      created_at: createdAt, follow_up_at: followUpAt,
      follow_up_note: followUpAt ? (stage === 'Payment Pending' ? 'Check payment' : stage === 'Counselling Done' ? 'Book demo class' : 'Call back') : '',
      fee_amount: enrolledAt ? 50000 : 0, payment_link: '', payment_pending_at: stage === 'Payment Pending' ? now - 2 * DAY : 0, enrolled_at: enrolledAt,
      conversations, sent_messages: [],
      call_transcripts: hasCall ? [{ date: createdAt + 2 * DAY, duration: 6 + (i % 9), transcript: '', summary: 'Talked through the exam, target NLUs and batch options.', emotions: [], objections, extractedFields: {} }] : [],
      remarks: REMARKS[stage] ? [{ text: REMARKS[stage], by: owner, date: i % 8 === 2 ? now - HOUR : createdAt + 2 * DAY }] : [],
      zombie_resurrected: false, zombie_attempts: 0, last_zombie_at: 0,
    }
  })
  const followUps = Object.fromEntries(leads.map((lead, i) => [lead.id, sampleFollowUps(lead, i, now)]))
  return { leads, followUps, settings: [{ id: 'global', team: TEAM, sources: DEFAULT_SOURCES, theme: 'light', default_assignee: '', follow_ups_on: true, inbound_key: 'shown-to-admins-only' }] }
}

// Short names for the sample's history. The real subjects are in src/followups/emails.ts.
const SAMPLE_SUBJECTS = ['Thanks for asking about CLAT', 'What CLAT tests, section by section', 'A legal reasoning question to try', 'Reading for CLAT', 'Your free counselling session', 'Current affairs in ten minutes a day', 'Which law universities to aim for', 'A sample week of study', 'Questions parents ask us', 'Shall we keep in touch?']

function sampleFollowUps(lead: { created_at: number; stage: string }, i: number, now: number): FollowUpRecord {
  const stopped = DONE.includes(lead.stage) ? lead.created_at + 6 * DAY : i % 13 === 6 ? lead.created_at + 4 * DAY : now
  const sent: FollowUpSend[] = EMAIL_DAYS.map((day, n) => ({ channel: 'Email' as const, step: n + 1, subject: SAMPLE_SUBJECTS[n], status: 'sent' as const, error: '', at: lead.created_at + day * DAY + (n ? HOUR : 120_000) }))
    .filter(s => s.at <= Math.min(now, stopped))
  for (const [n, day] of [0, 4].entries()) {
    const at = lead.created_at + day * DAY + 2 * HOUR
    if (at <= Math.min(now, stopped)) sent.push({ channel: 'WhatsApp', step: n + 1, subject: n ? 'Free practice' : 'First enquiry', status: i % 17 === 8 ? 'failed' : 'sent', error: i % 17 === 8 ? 'This number is not on WhatsApp' : '', at })
  }
  return {
    email_start: lead.created_at, whatsapp_start: lead.created_at, paused_at: null, whatsapp_off_at: null,
    replied_at: i % 8 === 3 ? lead.created_at + 3 * HOUR : null, email_off_at: i % 13 === 6 ? stopped : null, sent,
  }
}
