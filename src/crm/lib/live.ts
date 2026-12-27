/**
 * The team's CRM: real leads, kept in the clatutor schema of IPM Careers' Supabase project.
 * Every call goes through a database function that checks the person is on the CRM team (supabase/clatutor/crm.sql).
 * It offers the same few calls as the sample in demo.ts, so Crm.tsx does not need to know which one it has.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { CrmTools } from './types'

// Supabase's publishable key: it is meant to be public and gives no access to leads without a staff sign-in.
const URL = 'https://wogsqzpjwhwkodmaeevr.supabase.co'
const KEY = 'sb_publishable_p2QMgoxJ0YIF2tdO7uQVLw_b1FyKntP'

const LISTS = ['conversations', 'sent_messages', 'call_transcripts', 'remarks']
const REFRESH = 60_000
type Row = Record<string, any>

let shared: SupabaseClient | null = null
// Made on first use, in the browser. The storage key keeps it apart from the study site's own sign-in.
const db = () => (shared ??= createClient(URL, KEY, { auth: { storageKey: 'clatutor-crm-auth', flowType: 'pkce' } }))

/** What a save should send: the fields that differ from what was loaded, and the new history entries. */
export function changesTo(loaded: Row | undefined, row: Row) {
  const changes: Row = {}, additions: Row = {}
  for (const [key, value] of Object.entries(row)) {
    if (key === 'id' || key === 'user_id') continue
    if (LISTS.includes(key)) {
      const known = new Set((loaded?.[key] ?? []).map((entry: any) => JSON.stringify(entry)))
      const added = (value ?? []).filter((entry: any) => !known.has(JSON.stringify(entry)))
      if (added.length) additions[key] = added
    } else if (!loaded || loaded[key] !== value) changes[key] = value
  }
  return { changes, additions }
}

async function call(name: string, args: Row = {}): Promise<any> {
  const { data, error } = await db().rpc(name, args)
  if (error) throw new Error(error.message)
  return data
}

/** Calls one of this site's own CRM routes as the person who is signed in. */
async function route(path: string, body?: Row): Promise<any> {
  const { data } = await db().auth.getSession()
  const res = await fetch(`/api/crm/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${data.session?.access_token ?? ''}`, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('No connection. Please try again.') })
  const answer = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(answer.error || 'Something went wrong. Please try again.')
  return answer
}

const tools: CrmTools = {
  followUps: () => call('clatutor_crm_follow_ups'),
  pause: (leadId, paused) => call('clatutor_crm_pause', { lead_id: leadId, paused }),
  saveSwitches: (defaultAssignee, followUpsOn) => call('clatutor_crm_save_switches', { default_assignee: defaultAssignee, follow_ups_on: followUpsOn }),
  merge: (keepId, dropId) => call('clatutor_crm_merge_leads', { keep_id: keepId, drop_id: dropId }),
  status: () => route('automation'),
  testEmail: step => route('automation', { step }),
  sendEmail: (leadId, subject, message) => route('email', { leadId, subject, message }),
  assist: ask => route('assist', ask),
}

export function createLiveClient() {
  const loaded = new Map<string, Row>()
  let timer: ReturnType<typeof setInterval> | undefined
  let refresh = () => {}
  const whenVisible = () => { if (document.visibilityState === 'visible') refresh() }

  const leads = {
    select: () => ({
      order: () => ({
        range: async (from: number, to: number) => {
          const { data, error } = await db().rpc('clatutor_crm_leads', { first: from, how_many: to - from + 1 })
          if (from === 0 && !error) loaded.clear()
          for (const row of data ?? []) loaded.set(row.id, row)
          return { data, error }
        },
      }),
    }),
    upsert: (row: Row) => db().rpc('clatutor_crm_save_lead', { lead_id: row.id, ...changesTo(loaded.get(row.id), row) }),
    delete: () => ({ eq: (_: string, id: string) => db().rpc('clatutor_crm_delete_lead', { lead_id: id }) }),
  }
  const settings = {
    select: () => ({ eq: () => ({ maybeSingle: () => db().rpc('clatutor_crm_settings') }) }),
    upsert: async (row: Row) => {
      const saved = await db().rpc('clatutor_crm_save_settings', { team: row.team, sources: row.sources })
      return saved.error ? saved : db().rpc('clatutor_crm_save_switches', { default_assignee: row.default_assignee, follow_ups_on: row.follow_ups_on })
    },
  }
  const channel: any = {
    on: (_event: string, _filter: unknown, onChange: () => void) => { refresh = onChange; return channel },
    // New enquiries appear within a minute, and straight away on coming back to the tab.
    subscribe: () => {
      timer = setInterval(whenVisible, REFRESH)
      document.addEventListener('visibilitychange', whenVisible)
      return channel
    },
  }

  return {
    tools,
    from: (name: string): any => (name === 'leads' ? leads : settings),
    channel: () => channel,
    removeChannel: () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', whenVisible)
    },
    auth: {
      getSession: async () => {
        const failed = new URLSearchParams(location.search).get('error_description')
        const { data } = await db().auth.getSession()
        const user = data.session?.user
        if (!user) return { data: { session: null }, error: failed ? { message: failed } : null }
        const { data: staff, error } = await db().rpc('clatutor_crm_session')
        if (!error) return { data: { session: { user: { id: user.id, email: staff.email } } }, error: null }
        if (error.code !== '42501') return { data: { session: null }, error: { message: 'The CRM could not be reached. Please reload the page.' } }
        await db().auth.signOut({ scope: 'local' })
        return { data: { session: null }, error: { message: `${user.email} is not on the CRM team. Ask an admin to add it, or use another account.` } }
      },
      // Leaves the page for Google, then comes back to /crm.
      signIn: async () => {
        const { error } = await db().auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${location.origin}/crm`, queryParams: { prompt: 'select_account' } },
        })
        return { error }
      },
      signOut: () => { loaded.clear(); return db().auth.signOut({ scope: 'local' }) },
    },
  }
}
