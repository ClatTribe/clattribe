// Centres as listed on clatutor.com
export const CENTRES = ['Jayanagar', 'Malleswaram', 'Yelahanka', 'Indiranagar', 'Whitefield', 'Online']

export const DEFAULT_EXAM = 'CLAT UG'
export const EXAMS = ['CLAT UG', 'CLAT PG', 'AILET', 'SLAT', 'MH CET Law', 'Other law entrance']
// Named by admission year: CLAT 2028 is held in December 2027
export const EXAM_YEARS = ['2028', '2029', '2030']

export const DEFAULT_SOURCES = ['Website', 'Walk-in', 'WhatsApp', 'Phone call', 'Instagram', 'YouTube', 'Google', 'School workshop', 'Referral']

export const STAGES = [
  'New Lead',
  'Not Connected',
  'Contacted',
  'Engaged',
  'Counselling Done',
  'Demo Class Attended',
  'Payment Pending',
  'Enrolled',
  'Closed',
  'Dead'
]

export const STAGE_COLORS: Record<string, string> = {
  'New Lead': '#FBE08A',
  'Not Connected': '#DADDE3',
  'Contacted': '#F9C48E',
  'Engaged': '#F6AE72',
  'Counselling Done': '#DCC0F2',
  'Demo Class Attended': '#B2D1F7',
  'Payment Pending': '#F7B3A4',
  'Enrolled': '#93DDB7',
  'Closed': '#F3A9A6',
  'Dead': '#C4C8CF'
}

export const OBJECTIONS = [
  { key: 'price', label: 'Too expensive', icon: '💰' },
  { key: 'time', label: 'No time', icon: '⏰' },
  { key: 'doubt', label: 'Exam doubt', icon: '🤔' },
  { key: 'competitor', label: 'Competitor offer', icon: '🎯' },
  { key: 'later', label: 'Decide later', icon: '📅' }
]

export const CSV_FIELDS = [
  { key: 'name', header: /^(full |student(['’]?s)? )?name\b/i, label: 'Full Name *', required: true },
  { key: 'phone', header: /^(phone|mobile|contact|whatsapp)/i, label: 'Phone (10 digits) *', required: true },
  { key: 'email', header: /^e-?mail/i, label: 'Email *', required: true },
  { key: 'exam', header: /^(target )?exam( \*)?$/i, label: 'Target Exam', required: false },
  { key: 'class', header: /^class/i, label: 'Class / Year', required: false },
  { key: 'city', header: /^city/i, label: 'City', required: false },
  { key: 'centre', header: /^cent(re|er)/i, label: 'Centre', required: false },
  { key: 'source', header: /^source/i, label: 'Source', required: false },
  { key: 'parent', header: /^parent/i, label: 'Parent Name', required: false },
  { key: 'stage', header: /^stage/i, label: 'Stage', required: false },
  { key: 'notes', header: /^notes?/i, label: 'Notes', required: false }
]

// Ready-made messages (text in messages.ts)
export const MESSAGE_TYPES = [
  { key: 'first', label: 'First reply' },
  { key: 'counselling', label: 'Invite to counselling' },
  { key: 'reminder', label: 'Counselling reminder' },
  { key: 'demo', label: 'Demo class' },
  { key: 'noanswer', label: 'Missed call' },
  { key: 'fees', label: 'Fees question' },
  { key: 'time', label: 'No time with school' },
  { key: 'parent', label: 'To the parent' },
  { key: 'payment', label: 'Payment pending' },
  { key: 'winback', label: 'Gone quiet' },
  { key: 'welcome', label: 'Enrolled: welcome' },
]
