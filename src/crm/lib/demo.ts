/**
 * Sample mode: a small stand-in for the Supabase client, backed by localStorage.
 * It covers only the calls page.tsx makes. All names are invented, emails use example.com and
 * phone numbers start with 00000, so no real person can be contacted from it.
 */
import { CENTRES } from './constants'
import { buildSample } from './demo-data'

const KEY = 'clatutor-crm-sample-v2'
const OUT = 'clatutor-crm-sample-signed-out'
type Row = Record<string, any>
type Store = { leads: Row[]; settings: Row[] }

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

function table(name: keyof Store) {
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

export function createDemoClient() {
  const signedOut = () => { try { return localStorage.getItem(OUT) === '1' } catch { return false } }
  const channel: any = { on: () => channel, subscribe: () => channel }
  return {
    from: table,
    channel: () => channel,
    removeChannel: () => {},
    auth: {
      getSession: async () => ({ data: { session: signedOut() ? null : { user } } }),
      signInWithPassword: async () => { try { localStorage.removeItem(OUT) } catch { /* ignore */ } return { data: { user }, error: null } },
      signOut: async () => { try { localStorage.setItem(OUT, '1') } catch { /* ignore */ } return { error: null } },
    },
  }
}
