export interface ConvEntry {
  type: 'incoming' | 'outgoing' | 'system'
  content: string
  channel: 'WhatsApp' | 'Email' | 'Call' | 'SMS' | 'Web'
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
}
