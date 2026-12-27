export interface ConvEntry {
  type: 'incoming' | 'outgoing' | 'system'
  content: string
  channel: 'WhatsApp' | 'Email' | 'Call' | 'SMS' | 'Web' | 'CRM'
  timestamp: number
  /** Set on "follow-up moved" system entries: the follow-up time that was moved, and who moved it */
  due?: number
  by?: string
}

export interface SentMessage {
  day: string
  label: string
  message?: string
  text?: string
  preview?: string
  channel: string
  sentAt?: number
  timestamp?: number
  sent?: boolean
}

export interface CallTranscript {
  date: number
  duration: number
  transcript: string
  summary: string
  emotions: string[]
  objections: string[]
  extractedFields: Record<string, string>
}

export interface RemarkEntry {
  text: string
  by: string
  date: number
  /** The follow-up time this remark dealt with for the Follow-ups "By date" view */
  due?: number
}

export interface Lead {
  id: string
  name: string
  phone: string
  email: string
  exam: string
  class: string
  city: string
  source: string
  parent: string
  stage: string
  score: number
  scoreLabel: string
  scoreReason: string
  notes: string
  assignedTo: string
  createdAt: number
  followUpAt: number
  followUpNote: string
  feeAmount: number
  paymentLink: string
  paymentPendingAt: number
  enrolledAt: number
  conversations: ConvEntry[]
  sentMessages: SentMessage[]
  callTranscripts: CallTranscript[]
  centre: string
  examYear: string
  state: string
  zombieResurrected: boolean
  zombieAttempts: number
  lastZombieAt: number
  remarks: RemarkEntry[]
}

export interface TeamMember {
  name: string
  branch: string
  email?: string
  role?: 'admin' | 'member'
}

export interface Settings {
  team: TeamMember[]
  sources: string[]
  theme: 'dark' | 'light'
  /** Who gets each new enquiry. Empty means nobody, so any counsellor can take it */
  defaultAssignee: string
  /** The switch for all automatic emails and WhatsApp messages to students */
  followUpsOn: boolean
  /** Lets ad forms add leads. Only admins receive it */
  inboundKey: string
}

export interface FollowUpSend {
  channel: 'Email' | 'WhatsApp'
  /** 1 to 10 for the email series, 1 to 2 for WhatsApp. Higher numbers are single replies outside the series */
  step: number
  subject: string
  status: 'sending' | 'sent' | 'failed' | 'skipped'
  error: string
  at: number
}

/** What the automatic follow-ups have done for one student (table clatutor.follow_up_prefs and follow_ups) */
export interface FollowUpRecord {
  email_start: number | null
  whatsapp_start: number | null
  paused_at: number | null
  replied_at: number | null
  email_off_at: number | null
  whatsapp_off_at: number | null
  sent: FollowUpSend[]
}

export type Assist =
  | { task: 'next'; leadId: string }
  | { task: 'plan'; leadIds: string[] }
  | { task: 'message'; leadId: string; channel: 'WhatsApp' | 'Email'; purpose: string; tone: string; extra: string }

/** What the CRM can do besides reading and saving leads. Each call rejects with a message that can be shown. */
export interface CrmTools {
  followUps: () => Promise<Record<string, FollowUpRecord>>
  pause: (leadId: string, paused: boolean) => Promise<unknown>
  saveSwitches: (defaultAssignee: string, followUpsOn: boolean) => Promise<unknown>
  merge: (keepId: string, dropId: string) => Promise<unknown>
  status: () => Promise<{ gmail: boolean; whatsapp: boolean }>
  testEmail: (step: number) => Promise<{ sentTo: string }>
  sendEmail: (leadId: string, subject: string, message: string) => Promise<{ recorded: boolean }>
  assist: (ask: Assist) => Promise<{ text?: string; subject?: string; plan?: Record<string, string> }>
}
