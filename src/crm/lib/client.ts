import { createDemoClient } from './demo'
import { createLiveClient } from './live'

/**
 * /crm is the team's CRM, with real leads behind a staff sign-in. /crm/sample has made-up students.
 * Neither uses NEXT_PUBLIC_SUPABASE_URL: on this site that is the database of another CRM still in use.
 */
export function createClient(sample: boolean): any {
  return sample ? createDemoClient() : createLiveClient()
}
