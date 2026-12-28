/**
 * Converts between JavaScript camelCase (Lead interface) and
 * PostgreSQL snake_case (Supabase DB columns).
 */
import { Lead, Settings } from './types'
import { DEFAULT_SOURCES } from './constants'

// ─── Lead: JS → DB ──────────────────────────────────────
export function leadToRow(lead: Lead, userId: string): Record<string, any> {
  return {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    exam: lead.exam,
    class: lead.class,
    city: lead.city,
    source: lead.source,
    parent: lead.parent,
    stage: lead.stage,
    score: lead.score,
    score_label: lead.scoreLabel,
    score_reason: lead.scoreReason,
    notes: lead.notes,
    assigned_to: lead.assignedTo,
    created_at: lead.createdAt,
    follow_up_at: lead.followUpAt,
    follow_up_note: lead.followUpNote,
    fee_amount: lead.feeAmount,
    payment_link: lead.paymentLink,
    payment_pending_at: lead.paymentPendingAt,
    enrolled_at: lead.enrolledAt,
    conversations: lead.conversations,
    sent_messages: lead.sentMessages,
    call_transcripts: lead.callTranscripts,
    centre: lead.centre,
    exam_year: lead.examYear,
    state: lead.state,
    zombie_resurrected: lead.zombieResurrected,
    zombie_attempts: lead.zombieAttempts,
    last_zombie_at: lead.lastZombieAt,
    remarks: lead.remarks,
    user_id: userId,
  }
}

// ─── Lead: DB → JS ──────────────────────────────────────
export function rowToLead(row: Record<string, any>): Lead {
  return {
    id: row.id ?? '',
    name: row.name ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    exam: row.exam ?? '',
    class: row.class ?? '',
    city: row.city ?? '',
    source: row.source ?? '',
    parent: row.parent ?? '',
    stage: row.stage ?? 'New Lead',
    score: row.score ?? 0,
    scoreLabel: row.score_label ?? '',
    scoreReason: row.score_reason ?? '',
    notes: row.notes ?? '',
    assignedTo: row.assigned_to ?? '',
    createdAt: row.created_at ?? 0,
    followUpAt: row.follow_up_at ?? 0,
    followUpNote: row.follow_up_note ?? '',
    feeAmount: row.fee_amount ?? 0,
    paymentLink: row.payment_link ?? '',
    paymentPendingAt: row.payment_pending_at ?? 0,
    enrolledAt: row.enrolled_at ?? 0,
    conversations: row.conversations ?? [],
    sentMessages: row.sent_messages ?? [],
    callTranscripts: row.call_transcripts ?? [],
    centre: row.centre ?? '',
    examYear: row.exam_year ?? '',
    state: row.state ?? '',
    zombieResurrected: row.zombie_resurrected ?? false,
    zombieAttempts: row.zombie_attempts ?? 0,
    lastZombieAt: row.last_zombie_at ?? 0,
    remarks: row.remarks ?? [],
  }
}

// ─── Settings (one row shared by the whole team) ────────
export function settingsToRow(settings: Settings, userId: string): Record<string, any> {
  return { id: 'global', team: settings.team, sources: settings.sources, theme: settings.theme, default_assignee: settings.defaultAssignee, follow_ups_on: settings.followUpsOn, updated_by: userId }
}

export function rowToSettings(row: Record<string, any>): Settings {
  return {
    team: row.team ?? [],
    sources: row.sources ?? DEFAULT_SOURCES,
    theme: row.theme ?? 'light',
    defaultAssignee: row.default_assignee ?? '',
    followUpsOn: row.follow_ups_on ?? true,
    inboundKey: row.inbound_key ?? '',
  }
}
