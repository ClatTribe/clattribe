import { Lead } from './types'
import { DEFAULT_EXAM } from './constants'

const PHONE = '81508 84422'
const DAY = 86400000

/** Ready-made message text. Facts about CLATutor come from clatutor.com. */
export function buildMessage(key: string, lead: Lead): string {
  const name = (lead.name || '').trim().split(/\s+/)[0] || 'there'
  const exam = `${lead.exam || DEFAULT_EXAM}${lead.examYear ? ` ${lead.examYear}` : ''}`
  const place = lead.centre === 'Online' ? 'online' : lead.centre ? `at our ${lead.centre} centre` : 'at the centre nearest to you'
  const sign = `\n\nTeam CLATutor, Bangalore\n${PHONE}`
  const text: Record<string, string> = {
    first: `Hi ${name}, thanks for asking us about ${exam}. We have taught law entrance students in Bangalore since 2008.\n\nWhich class are you in, and have you started preparing yet? Once I know that, I can suggest the right batch for you.`,
    counselling: `Hi ${name}, would you like to meet one of our senior faculty for a free career counselling session? You can ask about subjects, the right time to start and how to plan for ${exam}.\n\nIt is by appointment, ${place}. Which day this week suits you?`,
    reminder: `Hi ${name}, a quick reminder about your counselling session with us ${place}. Please bring any mock scores you have, and a parent is welcome to join.\n\nIf the time no longer works, reply here and we will move it.`,
    demo: `Hi ${name}, the best way to judge a class is to sit in one. Would you like to attend a demo class ${place}?\n\nTell me which days you are free after school and I will book your seat.`,
    noanswer: `Hi ${name}, I tried calling you about ${exam} but could not get through. When is a good time to talk today or tomorrow? Five minutes is enough.`,
    fees: `Hi ${name}, you asked about fees. The amount depends on the course and how long you have before ${exam}, so I would like to understand that first and then give you the exact figure and the ways to pay.\n\nCan I call you this evening?`,
    time: `Hi ${name}, balancing school and ${exam} is a common worry. Send me your school timings and I will check which batch fits around them, ${place} or online.`,
    parent: `Hello${lead.parent ? ` ${lead.parent}` : ''}, this is CLATutor, Bangalore. ${name} has asked us about preparing for ${exam}.\n\nWe would be glad to explain the exam, the National Law Universities and our course to you, and answer your questions. Would you prefer a phone call or a visit?`,
    payment: `Hi ${name}, your seat for ${exam} is waiting for the fee payment to be completed. If you have a question, or need a different way to pay, reply here and I will help.`,
    winback: `Hi ${name}, we spoke a while ago about ${exam}. Are you still planning to write it?\n\nIf yes, I can tell you what to focus on with the time that is left. If your plans have changed, let me know and I will stop messaging.`,
    welcome: `Hi ${name}, welcome to CLATutor! Your enrolment for ${exam} is complete. We will share your timetable and study material before your first class. Save this number for any question.`,
  }
  return (text[key] || text.first) + sign
}

/** A plain rule-based prompt for the counsellor, from the stage, dates and objections on record. */
export function suggestNextStep(lead: Lead): string {
  const now = Date.now()
  const age = Math.floor((now - (lead.createdAt || now)) / DAY)
  const overdue = lead.followUpAt > 0 && lead.followUpAt < now ? Math.floor((now - lead.followUpAt) / DAY) : -1
  const calls = lead.callTranscripts || []
  const objections = calls.length ? calls[calls.length - 1].objections || [] : []
  const late = overdue >= 1 ? `The follow-up is ${overdue} day${overdue > 1 ? 's' : ''} late, so call first. ` : ''

  if (objections.includes('price')) return `${late}Fees came up on the last call. Explain what the course includes, then offer to speak to ${lead.parent || 'the parent'} about payment.`
  if (objections.includes('time')) return `${late}School timings are the worry. Ask for the timetable and suggest one batch that fits.`
  if (objections.includes('competitor')) return `${late}Another institute is being considered. Offer a demo class so they can compare for themselves.`
  switch (lead.stage) {
    case 'New Lead': return age < 1 ? 'New today. Call now, while the enquiry is fresh, and ask which class they are in.' : `${late}Waiting ${age} day${age > 1 ? 's' : ''} for a first call. Call today, then send the "First reply" message.`
    case 'Not Connected': return `${late}Send the "Missed call" message and try again at a different time of day, ideally after school.`
    case 'Contacted': return `${late}Invite them to a free counselling session${lead.centre ? lead.centre === 'Online' ? ' online' : ` at ${lead.centre}` : ''} and fix a day.`
    case 'Engaged': return `${late}They are interested. Book the counselling session and ask a parent to join.`
    case 'Counselling Done': return `${late}Book a demo class within the next few days, while the session is still fresh.`
    case 'Demo Class Attended': return `${late}Ask what they thought of the class, then share the exact fee and batch date.`
    case 'Payment Pending': return `${late}Call ${lead.parent || 'the parent'} to check whether anything is holding up the payment.`
    default: return `${late}Set the next follow-up date.`
  }
}
