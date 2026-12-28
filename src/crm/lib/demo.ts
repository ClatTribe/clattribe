/**
 * Sample mode: a small stand-in for the Supabase client, backed by localStorage.
 * It covers only the calls page.tsx makes. All names are invented, emails use example.com and
 * phone numbers start with 00000, so no real person can be contacted from it.
 */
import { CENTRES } from './constants'
import { buildSample } from './demo-data'
import { rowToLead } from './db-mapper'
import { buildMessage, suggestNextStep } from './messages'
import type { CrmTools, FollowUpRecord } from './types'

const KEY = 'clatutor-crm-sample-v3'
const OUT = 'clatutor-crm-sample-signed-out'
type Row = Record<string, any>
type Store = { leads: Row[]; settings: Row[]; followUps: Record<string, FollowUpRecord> }

let memory: Store | null = null

function load(): Store {
  if (memory) return memory
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return (memory = JSON.parse(saved))
  } catch { /* storage unavailable: keep the sample in memory only */ }
  memory = buildSample(CENTRES)
  save()
  return memory
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch { /* storage unavailable */ }
}
export function clearDemoData() {
  memory = null
  try { localStorage.removeItem(KEY) } catch { /* storage unavailable */ }
}

const user = { id: 'sample', email: 'admin@example.com' }

function table(name: 'leads' | 'settings') {
  const ok = (data: any = null) => Promise.resolve({ data, error: null })
  return {
    select: () => ({
      order: (col: string) => ({
        range: (from: number, to: number) => ok([...load()[name]].sort((a, b) => a[col] - b[col]).slice(from, to + 1)),
      }),
      eq: (col: string, val: any) => ({ maybeSingle: () => ok(load()[name].find(r => r[col] === val) || null) }),
    }),
    upsert: (row: Row) => {
      const rows = load()[name], i = rows.findIndex(r => r.id === row.id)
      if (i >= 0) rows[i] = { ...rows[i], ...row }; else rows.push(row)
      save()
      return ok()
    },
    delete: () => ({
      eq: (col: string, val: any) => {
        const store = load()
        store[name] = store[name].filter(r => r[col] !== val)
        save()
        return ok()
      },
    }),
  }
}

const find = (id: string) => load().leads.find(l => l.id === id)!

/** Nothing here leaves the browser: no email, no WhatsApp and no AI. Suggestions are the ready-made ones. */
const tools: CrmTools = {
  followUps: async () => structuredClone(load().followUps),
  pause: async (id, paused) => {
    const all = load().followUps
    all[id] = { ...(all[id] ?? { email_start: null, whatsapp_start: null, replied_at: null, email_off_at: null, whatsapp_off_at: null, sent: [] }), paused_at: paused ? Date.now() : null }
    save()
  },
  saveSwitches: async (defaultAssignee, followUpsOn) => { Object.assign(load().settings[0], { default_assignee: defaultAssignee, follow_ups_on: followUpsOn }); save() },
  merge: async (keepId, dropId) => {
    const keep = find(keepId), drop = find(dropId)
    for (const [key, value] of Object.entries(drop)) {
      if (Array.isArray(value)) keep[key] = [...keep[key], ...value]
      else if (!keep[key]) keep[key] = value
    }
    load().leads = load().leads.filter(l => l.id !== dropId)
    save()
  },
  status: async () => ({ gmail: true, whatsapp: true }),
  testEmail: async () => { throw new Error('This is the sample, so no email was sent.') },
  sendEmail: async (id, subject, message) => {
    find(id).sent_messages.push({ day: 'Email', label: subject, message, channel: 'Email', sentAt: Date.now() })
    save()
    return { recorded: true }
  },
  assist: async ask => {
    if (ask.task === 'plan') return { plan: Object.fromEntries(ask.leadIds.map(id => [id, suggestNextStep(rowToLead(find(id)))])) }
    const lead = rowToLead(find(ask.leadId))
    return ask.task === 'next' ? { text: suggestNextStep(lead) } : { text: buildMessage(ask.purpose, lead), subject: `${lead.exam} at CLATutor` }
  },
}

export function createDemoClient() {
  const signedOut = () => { try { return localStorage.getItem(OUT) === '1' } catch { return false } }
  const channel: any = { on: () => channel, subscribe: () => channel }
  return {
    tools,
    from: table,
    channel: () => channel,
    removeChannel: () => {},
    auth: {
      getSession: async () => ({ data: { session: signedOut() ? null : { user } } }),
      signIn: async () => { try { localStorage.removeItem(OUT) } catch { /* ignore */ } return { data: { user }, error: null } },
      signOut: async () => { try { localStorage.setItem(OUT, '1') } catch { /* ignore */ } return { error: null } },
    },
  }
}
