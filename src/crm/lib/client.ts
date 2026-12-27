import { createDemoClient, clearDemoData } from './demo'

/**
 * The CRM runs on made-up students kept in the visitor's own browser.
 * Do not point it at NEXT_PUBLIC_SUPABASE_URL: on this site that is the database of a CRM still in use.
 */
export const isDemo = true

export const resetDemo = clearDemoData

export function createClient(): any {
  return createDemoClient()
}
