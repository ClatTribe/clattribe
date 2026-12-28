'use client'
import { fetchAllRows } from '@/crm/lib/fetch-all'

import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react'
import Link from 'next/link'
import { createClient } from '@/crm/lib/client'
import { clearDemoData } from '@/crm/lib/demo'
import { Brand } from '@/crm/Brand'
import { AdForms, AutomationView, CallPlan, Duplicates, FollowUpCard, FollowUpDots, GroupEmail, NextStep } from '@/crm/Automation'
import { stepName } from '@/crm/lib/followups'
import { buildMessage } from '@/crm/lib/messages'
import { parseCsv, toCsv } from '@/crm/lib/csv'
import {
  Lead,
  Settings,
  TeamMember,
  ConvEntry,
  SentMessage,
  CallTranscript,
  CrmTools,
  FollowUpRecord,
} from '@/crm/lib/types'
import { CENTRES, EXAMS, EXAM_YEARS, DEFAULT_EXAM, DEFAULT_SOURCES, STAGES, STAGE_COLORS, OBJECTIONS, CSV_FIELDS, MESSAGE_TYPES } from '@/crm/lib/constants'
import { leadToRow, rowToLead, settingsToRow, rowToSettings } from '@/crm/lib/db-mapper'

// ────────────────── Utility functions ──────────────────
function daysSince(timestamp: number): number {
  if (!timestamp) return 999
  return Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24))
}

function getHeat(lead: Lead): 'hot' | 'warm' | 'cold' | 'enrolled' {
  if (lead.stage === 'Enrolled') return 'enrolled'
  const days = daysSince(lead.followUpAt || lead.createdAt)
  if (days <= 3) return 'hot'
  if (days <= 7) return 'warm'
  return 'cold'
}

function formatTime(ms: number): string {
  if (!ms) return ''
  const d = new Date(ms)
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(ms: number): string {
  if (!ms) return ''
  const d = new Date(ms)
  return d.toLocaleDateString('en-IN')
}

// "31 Oct" (adds the year when it is not this year)
/** Enrolled, Closed and Dead leads have no follow-up to chase, so no due or overdue label is shown for them. */
const FINAL_STAGES = ['Enrolled', 'Closed', 'Dead']
const hasOpenFollowUp = (l: { stage: string; followUpAt: number }) => l.followUpAt > 0 && !FINAL_STAGES.includes(l.stage)

function shortDate(ms: number): string {
  if (!ms) return ''
  const d = new Date(ms)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString('en-IN', sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' })
}

// "just now", "3h ago", "2d ago"
function timeAgo(ms: number): string {
  if (!ms) return ''
  const diff = Date.now() - ms
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  if (diff < 86400000 * 60) return `${Math.floor(diff / 86400000)}d ago`
  return shortDate(ms)
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// ────────────────── Lead Scoring Engine ──────────────────
function calculateLeadScore(lead: Lead): { score: number; label: string; reason: string } {
  let score = 0
  const reasons: string[] = []

  // Profile completeness (0-20)
  if (lead.name) { score += 4; }
  if (lead.phone) { score += 4; }
  if (lead.email) { score += 4; }
  if (lead.city) { score += 4; }
  if (lead.parent) { score += 4; }
  if (score < 20) reasons.push(`Profile ${score}/20`)
  else reasons.push('Full profile')

  // Engagement signals (0-30)
  const convCount = lead.conversations?.length || 0
  const sentCount = lead.sentMessages?.length || 0
  if (convCount > 5) { score += 15; reasons.push('High engagement') }
  else if (convCount > 2) { score += 10; reasons.push('Some engagement') }
  else if (convCount > 0) { score += 5; reasons.push('Low engagement') }
  if (sentCount > 3) score += 15
  else if (sentCount > 0) score += 8

  // Stage progression (0-25)
  const stageIndex = STAGES.indexOf(lead.stage)
  if (stageIndex >= 6) { score += 25; reasons.push('Payment stage') }
  else if (stageIndex >= 4) { score += 20; reasons.push('Demo or fee stage') }
  else if (stageIndex >= 2) { score += 12; reasons.push('Engaged') }
  else if (stageIndex >= 1) { score += 5; reasons.push('Contacted') }

  // Recency (0-15)
  const daysSinceCreated = daysSince(lead.createdAt)
  if (daysSinceCreated <= 3) { score += 15; reasons.push('Fresh lead') }
  else if (daysSinceCreated <= 7) { score += 10 }
  else if (daysSinceCreated <= 14) { score += 5 }

  // Call transcripts (0-10)
  if ((lead.callTranscripts?.length || 0) > 0) { score += 10; reasons.push('Had calls') }

  score = Math.min(100, score)
  const label = score >= 80 ? 'Hot' : score >= 50 ? 'Warm' : score >= 25 ? 'Cool' : 'Cold'

  return { score, label, reason: reasons.join(' | ') }
}

// ────────────────── City → State Auto-Detect ──────────────────
const CITY_STATE_MAP: Record<string, string> = {
  // Maharashtra
  mumbai:'Maharashtra',pune:'Maharashtra',nagpur:'Maharashtra',nashik:'Maharashtra',aurangabad:'Maharashtra',thane:'Maharashtra',navi_mumbai:'Maharashtra',solapur:'Maharashtra',kolhapur:'Maharashtra',amravati:'Maharashtra',sangli:'Maharashtra',jalgaon:'Maharashtra',akola:'Maharashtra',latur:'Maharashtra',ahmednagar:'Maharashtra',chandrapur:'Maharashtra',parbhani:'Maharashtra',ratnagiri:'Maharashtra',nanded:'Maharashtra',
  // Delhi
  delhi:'Delhi',new_delhi:'Delhi',noida:'Uttar Pradesh',gurgaon:'Haryana',gurugram:'Haryana',faridabad:'Haryana',ghaziabad:'Uttar Pradesh',greater_noida:'Uttar Pradesh',
  // Karnataka
  bangalore:'Karnataka',bengaluru:'Karnataka',mysore:'Karnataka',mysuru:'Karnataka',hubli:'Karnataka',mangalore:'Karnataka',mangaluru:'Karnataka',belgaum:'Karnataka',belagavi:'Karnataka',davangere:'Karnataka',bellary:'Karnataka',gulbarga:'Karnataka',shimoga:'Karnataka',tumkur:'Karnataka',udupi:'Karnataka',
  // Tamil Nadu
  chennai:'Tamil Nadu',coimbatore:'Tamil Nadu',madurai:'Tamil Nadu',tiruchirappalli:'Tamil Nadu',trichy:'Tamil Nadu',salem:'Tamil Nadu',tirunelveli:'Tamil Nadu',erode:'Tamil Nadu',vellore:'Tamil Nadu',thanjavur:'Tamil Nadu',dindigul:'Tamil Nadu',tiruppur:'Tamil Nadu',
  // Telangana
  hyderabad:'Telangana',warangal:'Telangana',nizamabad:'Telangana',karimnagar:'Telangana',khammam:'Telangana',secunderabad:'Telangana',
  // Andhra Pradesh
  visakhapatnam:'Andhra Pradesh',vizag:'Andhra Pradesh',vijayawada:'Andhra Pradesh',guntur:'Andhra Pradesh',nellore:'Andhra Pradesh',kurnool:'Andhra Pradesh',tirupati:'Andhra Pradesh',rajahmundry:'Andhra Pradesh',kakinada:'Andhra Pradesh',anantapur:'Andhra Pradesh',kadapa:'Andhra Pradesh',
  // Kerala
  kochi:'Kerala',cochin:'Kerala',thiruvananthapuram:'Kerala',trivandrum:'Kerala',kozhikode:'Kerala',calicut:'Kerala',thrissur:'Kerala',kollam:'Kerala',palakkad:'Kerala',alappuzha:'Kerala',kannur:'Kerala',malappuram:'Kerala',kottayam:'Kerala',
  // Uttar Pradesh
  lucknow:'Uttar Pradesh',kanpur:'Uttar Pradesh',agra:'Uttar Pradesh',varanasi:'Uttar Pradesh',prayagraj:'Uttar Pradesh',allahabad:'Uttar Pradesh',meerut:'Uttar Pradesh',bareilly:'Uttar Pradesh',aligarh:'Uttar Pradesh',moradabad:'Uttar Pradesh',gorakhpur:'Uttar Pradesh',mathura:'Uttar Pradesh',jhansi:'Uttar Pradesh',saharanpur:'Uttar Pradesh',firozabad:'Uttar Pradesh',muzaffarnagar:'Uttar Pradesh',
  // Gujarat
  ahmedabad:'Gujarat',surat:'Gujarat',vadodara:'Gujarat',rajkot:'Gujarat',bhavnagar:'Gujarat',jamnagar:'Gujarat',junagadh:'Gujarat',gandhinagar:'Gujarat',anand:'Gujarat',navsari:'Gujarat',bharuch:'Gujarat',mehsana:'Gujarat',
  // Rajasthan
  jaipur:'Rajasthan',jodhpur:'Rajasthan',udaipur:'Rajasthan',kota:'Rajasthan',bikaner:'Rajasthan',ajmer:'Rajasthan',bhilwara:'Rajasthan',alwar:'Rajasthan',sikar:'Rajasthan',pali:'Rajasthan',
  // West Bengal
  kolkata:'West Bengal',howrah:'West Bengal',durgapur:'West Bengal',asansol:'West Bengal',siliguri:'West Bengal',bardhaman:'West Bengal',kharagpur:'West Bengal',
  // Madhya Pradesh
  bhopal:'Madhya Pradesh',indore:'Madhya Pradesh',gwalior:'Madhya Pradesh',jabalpur:'Madhya Pradesh',ujjain:'Madhya Pradesh',sagar:'Madhya Pradesh',dewas:'Madhya Pradesh',rewa:'Madhya Pradesh',
  // Bihar
  patna:'Bihar',gaya:'Bihar',muzaffarpur:'Bihar',bhagalpur:'Bihar',darbhanga:'Bihar',purnia:'Bihar',arrah:'Bihar',begusarai:'Bihar',
  // Punjab
  ludhiana:'Punjab',amritsar:'Punjab',jalandhar:'Punjab',patiala:'Punjab',bathinda:'Punjab',mohali:'Punjab',
  // Haryana
  chandigarh:'Chandigarh',ambala:'Haryana',karnal:'Haryana',panipat:'Haryana',hisar:'Haryana',rohtak:'Haryana',sonipat:'Haryana',
  // Jharkhand
  ranchi:'Jharkhand',jamshedpur:'Jharkhand',dhanbad:'Jharkhand',bokaro:'Jharkhand',deoghar:'Jharkhand',hazaribagh:'Jharkhand',
  // Chhattisgarh
  raipur:'Chhattisgarh',bhilai:'Chhattisgarh',bilaspur:'Chhattisgarh',korba:'Chhattisgarh',durg:'Chhattisgarh',
  // Odisha
  bhubaneswar:'Odisha',cuttack:'Odisha',rourkela:'Odisha',berhampur:'Odisha',sambalpur:'Odisha',
  // Assam
  guwahati:'Assam',silchar:'Assam',dibrugarh:'Assam',jorhat:'Assam',tezpur:'Assam',
  // Uttarakhand
  dehradun:'Uttarakhand',haridwar:'Uttarakhand',rishikesh:'Uttarakhand',haldwani:'Uttarakhand',roorkee:'Uttarakhand',nainital:'Uttarakhand',
  // Himachal Pradesh
  shimla:'Himachal Pradesh',dharamshala:'Himachal Pradesh',manali:'Himachal Pradesh',solan:'Himachal Pradesh',mandi:'Himachal Pradesh',
  // Goa
  panaji:'Goa',margao:'Goa',vasco:'Goa',mapusa:'Goa',
  // Jammu & Kashmir
  srinagar:'Jammu & Kashmir',jammu:'Jammu & Kashmir',
  // Manipur / Meghalaya / Mizoram / Nagaland / Tripura / Sikkim / Arunachal
  imphal:'Manipur',shillong:'Meghalaya',aizawl:'Mizoram',kohima:'Nagaland',dimapur:'Nagaland',agartala:'Tripura',gangtok:'Sikkim',itanagar:'Arunachal Pradesh',
  // Puducherry / Ladakh
  pondicherry:'Puducherry',puducherry:'Puducherry',leh:'Ladakh',
}

function detectStateFromCity(city: string): string {
  if (!city) return ''
  const key = city.trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (CITY_STATE_MAP[key]) return CITY_STATE_MAP[key]
  // Also try without underscores (single word match)
  const simple = city.trim().toLowerCase().replace(/[\s-]+/g, '')
  for (const [k, v] of Object.entries(CITY_STATE_MAP)) {
    if (k.replace(/_/g, '') === simple) return v
  }
  return ''
}

// ────────────────── Duplicate Detection ──────────────────
function findDuplicates(newLead: Partial<Lead>, existingLeads: Lead[]): Lead[] {
  return existingLeads.filter(existing => {
    if (newLead.phone && existing.phone) {
      const cleanNew = newLead.phone.replace(/\D/g, '').slice(-10)
      const cleanExisting = existing.phone.replace(/\D/g, '').slice(-10)
      if (cleanNew === cleanExisting && cleanNew.length === 10) return true
    }
    if (newLead.email && existing.email) {
      if (newLead.email.toLowerCase().trim() === existing.email.toLowerCase().trim()) return true
    }
    return false
  })
}

const DEFAULT_SETTINGS: Settings = {
  team: [{ name: 'You', branch: 'HQ' }],
  sources: DEFAULT_SOURCES,
  theme: 'light',
  defaultAssignee: '',
  followUpsOn: true,
  inboundKey: '',
}

// ═══════════════════════════════════════════════════════════
// MEMOIZED SIDEBAR LEAD ITEM (avoids re-rendering all 176 items)
// ═══════════════════════════════════════════════════════════
const SidebarLeadItem = memo(function SidebarLeadItem({ lead, record, isSelected, isChecked, onSelect, onToggle }: {
  lead: Lead; record?: FollowUpRecord; isSelected: boolean; isChecked: boolean; onSelect: () => void; onToggle: () => void
}) {
  const lastConv = lead.conversations?.length > 0 ? lead.conversations[lead.conversations.length - 1] : null
  const totalRemarks = (lead.conversations?.length || 0) + (lead.sentMessages?.length || 0) + (lead.callTranscripts?.length || 0)
  return (
    <div className={`lead-item ${isSelected ? 'selected' : ''}`} onClick={onSelect}
      style={{ flexDirection: 'column', alignItems: 'stretch', gap: '4px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <input type="checkbox" checked={isChecked}
            onChange={e => { e.stopPropagation(); onToggle() }}
            onClick={e => e.stopPropagation()} style={{ accentColor: 'var(--c-green)' }} />
          <div>
            <div className="lead-item-name">{lead.name}</div>
            <div className="lead-item-meta">
              {lead.city} {lead.phone && `• ${lead.phone}`}
              {lead.assignedTo && <span style={{ color: 'var(--c-blue)' }}> [{lead.assignedTo}]</span>}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
          <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '8px', background: STAGE_COLORS[lead.stage] || '#666', color: '#000' }}>{lead.stage}</span>
        </div>
      </div>
      <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', paddingLeft: '28px', display: 'flex', gap: '8px' }}>
        <span>{lead.createdAt ? formatDate(lead.createdAt) : 'No date'}</span>
        {totalRemarks > 0 && <span style={{ color: 'var(--c-blue)' }}>{totalRemarks} interactions</span>}
      </div>
      {hasOpenFollowUp(lead) && (
        <div style={{ fontSize: '10px', paddingLeft: '28px', color: lead.followUpAt < Date.now() ? 'var(--c-red)' : 'var(--c-green)' }}>
          Follow-up: {formatDate(lead.followUpAt)} {lead.followUpNote ? `— ${lead.followUpNote.substring(0, 40)}` : ''}
        </div>
      )}
      <FollowUpDots record={record} />
      {lead.notes && (
        <div style={{ fontSize: '10px', paddingLeft: '28px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Notes: {lead.notes.substring(0, 50)}{lead.notes.length > 50 ? '...' : ''}
        </div>
      )}
      {lastConv && (
        <div style={{ fontSize: '10px', paddingLeft: '28px', color: 'var(--c-yellow)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Last: {lastConv.type === 'incoming' ? '📥' : '📤'} {lastConv.content.substring(0, 45)}{lastConv.content.length > 45 ? '...' : ''}
        </div>
      )}
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// MEMOIZED GRID LEAD CARD (avoids re-rendering all cards)
// ═══════════════════════════════════════════════════════════
const GridLeadCard = memo(function GridLeadCard({ lead, onSelect }: { lead: Lead; onSelect: () => void }) {
  const lastConv = lead.conversations?.length > 0 ? lead.conversations[lead.conversations.length - 1] : null
  const overdue = hasOpenFollowUp(lead) && lead.followUpAt < Date.now()
  return (
    <div className="lead-card" onClick={onSelect}>
      <div className="lead-card-top">
        <div className="lt-name">{lead.name || 'No name'}<ReEnquiredTag lead={lead} /></div>
        <span className="stage-pill" style={{ background: STAGE_COLORS[lead.stage] || '#DADDE3' }}>{lead.stage}</span>
      </div>
      <div className="lt-sub">{[lead.phone, lead.centre || lead.city].filter(Boolean).join(' · ')}</div>
      {hasOpenFollowUp(lead) && (
        <div className={overdue ? 'lt-due overdue' : 'lt-due'} style={{ marginTop: '6px' }}>
          {overdue ? 'Overdue · ' : 'Follow-up · '}{shortDate(lead.followUpAt)}, {formatTime(lead.followUpAt)}
          {lead.followUpNote && <span className="lt-muted"> · {lead.followUpNote.substring(0, 40)}{lead.followUpNote.length > 40 ? '...' : ''}</span>}
        </div>
      )}
      <div className="lead-card-foot">
        <span>{lead.assignedTo || 'Unassigned'}</span>
        {lastConv && <span>Last contact {timeAgo(lastConv.timestamp)}</span>}
      </div>
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// LEADS TABLE ROW (laptop view of the same details as GridLeadCard)
// ═══════════════════════════════════════════════════════════
/** Latest time this existing lead enquired again on the website (0 if never). */
function lastEnquiryAt(lead: Lead): number {
  let t = 0
  for (const c of lead.conversations || []) {
    // The website adds "<form> on /<page>" to the history each time someone enquires.
    if (c?.type === 'system' && / on \//.test(String(c.content || '')) && c.timestamp > lead.createdAt + 60000 && c.timestamp > t) t = c.timestamp
  }
  return t
}
/** For sorting and date filters: a re-enquiry counts as fresh as a new lead. */
const activityAt = (lead: Lead) => Math.max(lead.createdAt || 0, lastEnquiryAt(lead))
function ReEnquiredTag({ lead }: { lead: Lead }) {
  const t = lastEnquiryAt(lead)
  if (!t || Date.now() - t > 7 * 86400000) return null
  const today = t >= startOfDay(Date.now())
  return <span className="lt-flag reenq" title={`Enquired again on ${shortDate(t)}, ${formatTime(t)}`}>{today ? 'Re-enquired today' : `Re-enquired ${shortDate(t)}`}</span>
}

/** The website page a lead enquired from ("... on /page" in its first notes), as a readable title. */
const PAGE_WORDS: Record<string, string> = { clat: 'CLAT', ailet: 'AILET', nlu: 'NLU', nlsiu: 'NLSIU', gk: 'GK', ca: 'CA', pyq: 'PYQ', pyqs: 'PYQs', pdf: 'PDF', slat: 'SLAT', cet: 'CET', pg: 'PG' }
function leadPage(lead: Lead): { title: string; path: string } | null {
  for (const c of lead.conversations || []) {
    const m = String(c?.content || '').match(/(?:page: | on (?=\/))([^\s,]+?)\.?(?=\s|,|$)/)
    if (!m) continue
    const path = m[1].replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0]
    const slug = path.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '')
    if (!slug) return { title: 'Home page', path: path || '/' }
    const last = slug.split('/').pop() || slug
    const title = last.split('-').filter(Boolean).map(w => PAGE_WORDS[w] || (/^\d+$/.test(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ')
    return { title: slug.startsWith('courses/') ? `Course: ${title}` : title, path }
  }
  return null
}

const LeadTableRow = memo(function LeadTableRow({ lead, isChecked, onToggle, onSelect }: { lead: Lead; isChecked: boolean; onToggle: () => void; onSelect: () => void }) {
  const page = leadPage(lead)
  const overdue = hasOpenFollowUp(lead) && lead.followUpAt < Date.now()
  const details = [lead.email, lead.exam, lead.notes ? `Notes: ${lead.notes}` : ''].filter(Boolean).join('\n')
  return (
    <tr onClick={onSelect} className={isChecked ? 'is-checked' : ''}>
      <td className="lt-check" onClick={e => e.stopPropagation()}>
        <input type="checkbox" checked={isChecked} onChange={onToggle} aria-label={`Select ${lead.name}`} />
      </td>
      <td title={details}>
        <div className="lt-name">{lead.name || 'No name'}<ReEnquiredTag lead={lead} />{lead.notes && <span className="lt-flag" title={lead.notes}>Note</span>}</div>
        <div className="lt-sub">{[lead.phone, lead.centre || lead.city].filter(Boolean).join(' · ')}</div>
      </td>
      <td><span className="stage-pill" style={{ background: STAGE_COLORS[lead.stage] || '#DADDE3' }}>{lead.stage}</span></td>
      <td className="lt-owner">{lead.assignedTo || <span className="lt-muted">Unassigned</span>}</td>
      <td title={lead.followUpNote || ''}>
        {FINAL_STAGES.includes(lead.stage) ? <span className="lt-muted">Not needed</span> : lead.followUpAt > 0 ? (
          <span className={overdue ? 'lt-due overdue' : 'lt-due'}>
            {overdue ? 'Overdue · ' : ''}{shortDate(lead.followUpAt)}, {formatTime(lead.followUpAt)}
          </span>
        ) : <span className="lt-muted">Not set</span>}
      </td>
      <td title={page ? `${page.title}\n${page.path}` : lead.source || ''}>
        {page ? <div className="lt-page">{page.title}</div> : <div className="lt-muted">No page</div>}
        <div className="lt-sub">{lead.source || 'Unknown source'}</div>
      </td>
      <td className="lt-added">
        {lead.createdAt ? <><div>{shortDate(lead.createdAt)}</div><div className="lt-sub">{formatTime(lead.createdAt)}</div></> : ''}
      </td>
    </tr>
  )
})

// ═══════════════════════════════════════════════════════════
// SIDE MENU: tabs and icons
// ═══════════════════════════════════════════════════════════
const NAV_TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'leads', label: 'Leads' },
  { key: 'followups', label: 'Follow-ups' },
  { key: 'teamactivity', label: 'Team Activity' },
  { key: 'ghost', label: 'Gone quiet' },
  { key: 'messages', label: 'Messages' },
  { key: 'automation', label: 'Automatic messages' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'settings', label: 'Settings' },
]

function NavIcon({ name }: { name: string }) {
  const p = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const
  switch (name) {
    case 'dashboard': return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
    case 'leads': return <svg {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.2 2.6 3.5 5.5" /></svg>
    case 'followups': return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
    case 'teamactivity': return <svg {...p}><path d="M3 12h4l3-7 4 14 3-7h4" /></svg>
    case 'ghost': return <svg {...p}><path d="M5 21V10a7 7 0 0 1 14 0v11l-3-2-2.5 2-1.5-2-1.5 2L8 19z" /><circle cx="9.5" cy="10" r=".8" /><circle cx="14.5" cy="10" r=".8" /></svg>
    case 'messages': return <svg {...p}><path d="M4 5h16v11H9l-5 4z" /></svg>
    case 'automation': return <svg {...p}><path d="M3 6h13v10H3zM3 7l6.5 5L16 7" /><path d="M19 9.5a6 6 0 0 1-3 10.5M21 12l-2-2.5L16.5 11" /></svg>
    case 'analytics': return <svg {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
    default: return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></svg>
  }
}

// ═══════════════════════════════════════════════════════════
// MAIN CRM COMPONENT
// ═══════════════════════════════════════════════════════════
export default function CRMApp({ sample: isDemo = false }: { sample?: boolean }) {
  const supabase = useMemo(() => createClient(isDemo), [isDemo])

  // Auth state
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [loginError, setLoginError] = useState('')

  // CRM state
  const [leads, setLeads] = useState<Lead[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [followUps, setFollowUps] = useState<Record<string, FollowUpRecord>>({})
  const tools: CrmTools = supabase.tools
  const loadFollowUps = useCallback(async () => {
    try { setFollowUps(await tools.followUps()) } catch (error) { console.error('Failed to load follow-ups:', error) }
  }, [tools])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const contentScrollRef = useRef<number>(0)

  // On phones the whole main area scrolls; on laptops only the content column does
  const scrollerEl = () => document.querySelector(window.innerWidth <= 900 ? '.main-content' : '.content-area')

  const [currentView, setCurrentView] = useState('dashboard')
  // The page a lead was opened from (Follow-ups, Team Activity, Gone quiet), so closing returns there
  const returnViewRef = useRef<string | null>(null)

  const selectLead = useCallback((id: string) => {
    const el = scrollerEl()
    if (el) contentScrollRef.current = el.scrollTop
    setSelectedId(id)
    if (window.innerWidth <= 900) setTimeout(() => { const s = scrollerEl(); if (s) s.scrollTop = 0 }, 30)
  }, [])

  const closeLead = useCallback(() => {
    const back = returnViewRef.current
    returnViewRef.current = null
    setSelectedId(null)
    if (back) setCurrentView(back)
    setTimeout(() => {
      const el = scrollerEl()
      if (el) el.scrollTop = contentScrollRef.current
    }, back ? 80 : 50)
  }, [])

  // Open a lead from another page and remember to come back to it
  const openLeadFrom = useCallback((id: string, from: string) => {
    returnViewRef.current = from
    selectLead(id)
    setCurrentView('leads')
  }, [selectLead])


  // Search (with debounce)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Filters & sorting
  const [activeStageFilter, setActiveStageFilter] = useState('all')
  const [activeSort, setActiveSort] = useState('date')
  const [showDueOnly, setShowDueOnly] = useState(false)
  const [dateFilter, setDateFilter] = useState('all')
  const [customDateFrom, setCustomDateFrom] = useState('')
  const [customDateTo, setCustomDateTo] = useState('')
  const [teamFilter, setTeamFilter] = useState('all')
  const [examYearFilter, setExamYearFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [centreFilter, setCentreFilter] = useState('all')

  // Message composer
  const [generatedMessage, setGeneratedMessage] = useState('')

  // Pagination
  const [sidebarPage, setSidebarPage] = useState(0)
  const [gridPage, setGridPage] = useState(0)
  const SIDEBAR_PAGE_SIZE = 30
  const GRID_PAGE_SIZE = 24

  // Modal states
  const [showAddLeadModal, setShowAddLeadModal] = useState(false)
  const [showEnrollModal, setShowEnrollModal] = useState(false)
  const [showCSVModal, setShowCSVModal] = useState(false)
  const [showCallAssistantModal, setShowCallAssistantModal] = useState(false)
  const [showAddSourceModal, setShowAddSourceModal] = useState(false)

  // Bulk selection
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set())
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [showGroupEmail, setShowGroupEmail] = useState(false)

  // Form state
  const [formData, setFormData] = useState<Partial<Lead>>({})
  const [csvFile, setCSVFile] = useState<File | null>(null)

  // Notifications
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; type: string; leadId?: string; leadName?: string; phone?: string; stage?: string; assignedTo?: string; overdueText?: string; persistent?: boolean }>>([])

  // Theme (light = black on brand yellow, dark = night version). Remembered per browser.
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    try { if (localStorage.getItem('crm-theme') === 'dark') setTheme('dark') } catch (e) { /* storage unavailable */ }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try { localStorage.setItem('crm-theme', theme) } catch (e) { /* storage unavailable */ }
  }, [theme])
  // The rest of the site has no night version, so leave it as it was.
  useEffect(() => () => document.documentElement.classList.remove('dark'), [])

  // Side menu (phone) and follow-up bell
  const [navOpen, setNavOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!bellOpen) return
    const onDown = (e: MouseEvent) => { if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setBellOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [bellOpen])

  const activeFilterCount = [activeStageFilter, teamFilter, examYearFilter, sourceFilter, centreFilter, dateFilter].filter(v => v !== 'all').length
  const clearFilters = () => {
    setActiveStageFilter('all'); setTeamFilter('all'); setExamYearFilter('all'); setSourceFilter('all'); setCentreFilter('all')
    setDateFilter('all'); setCustomDateFrom(''); setCustomDateTo('')
  }

  // Overdue follow-ups shown on the bell badge (same rule the follow-up alerts use)
  const overdueCount = useMemo(() => {
    const now = Date.now()
    return leads.filter(l => l.followUpAt > 0 && l.followUpAt < now && l.stage !== 'Enrolled' && l.stage !== 'Dead' && l.stage !== 'Closed').length
  }, [leads])

  // Role-based access
  const userEmail = user?.email || ''
  const isAdmin = isDemo || settings.team?.some(m => m.email?.toLowerCase() === userEmail.toLowerCase() && m.role === 'admin')
  // The team member who is logged in ("You" for the owner account)
  const currentMemberName = (settings.team?.find(m => m.email && m.email === userEmail)?.name || 'You').trim()

  // Debounce search input → searchQuery
  const handleSearchChange = useCallback((val: string) => {
    setSearchInput(val)
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => { setSearchQuery(val); setSidebarPage(0); setGridPage(0) }, 250)
  }, [])

  // Reset pagination when filters change
  useEffect(() => { setSidebarPage(0); setGridPage(0) }, [activeStageFilter, teamFilter, examYearFilter, sourceFilter, centreFilter, dateFilter, customDateFrom, customDateTo, showDueOnly])

  // ────────────────── Auth check on mount ──────────────────
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) setLoginError(error.message)
        if (data.session?.user) {
          setUser(data.session.user)
          const leadsData = await fetchAllRows((a, b) => supabase.from('leads').select('*').order('created_at', { ascending: true }).range(a, b))
          setLeads(leadsData.map(rowToLead))
          loadFollowUps()

          const { data: settingsData } = await supabase
            .from('settings')
            .select('*')
            .eq('id', 'global')
            .maybeSingle()
          if (settingsData) setSettings(rowToSettings(settingsData))
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        setLoginError('The CRM could not be reached. Please reload the page.')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  // Real-time subscription
  useEffect(() => {
    if (!user) return
    const channel = supabase
      .channel('leads-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => { loadLeads() })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user])

  // Keep a ref to leads so the notification interval doesn't re-subscribe on every leads change
  const leadsRef = useRef(leads)
  useEffect(() => { leadsRef.current = leads }, [leads])

  // Track which leads have already shown a follow-up notification (prevent duplicates)
  const notifiedLeadsRef = useRef<Set<string>>(new Set())
  const initialFollowUpCheckDone = useRef(false)

  // Play a short alert tone using Web Audio API (no external file needed)
  const playAlertSound = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      // Two-tone alert: 880Hz then 1047Hz
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.setValueAtTime(1047, ctx.currentTime + 0.15)
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.4)
    } catch (e) { /* Audio not available — fail silently */ }
  }, [])

  // Dismiss a notification by id
  const dismissNotification = useCallback((notifId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notifId))
  }, [])

  // Ask only signed-in staff for permission to show follow-up alerts
  useEffect(() => {
    if (user && !isDemo && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission()
  }, [user, isDemo])

  // Check for due follow-ups (stable interval)
  useEffect(() => {
    const checkFollowUps = () => {
      const now = Date.now()
      const isInitial = !initialFollowUpCheckDone.current

      // Collect all due/overdue leads that haven't been notified yet
      const dueLeads = leadsRef.current
        .filter(lead => {
          if (!lead.followUpAt || lead.followUpAt <= 0) return false
          if (lead.stage === 'Enrolled' || lead.stage === 'Dead' || lead.stage === 'Closed') return false
          if (notifiedLeadsRef.current.has(lead.id)) return false
          const diff = lead.followUpAt - now
          // Initial load: show any overdue follow-up. Subsequent: only within 4-hour window
          if (isInitial) return diff < 60000
          return diff < 60000 && diff > -14400000
        })
        .sort((a, b) => b.followUpAt! - a.followUpAt!) // Most recently overdue first
        .slice(0, isInitial ? 5 : 3) // Cap: 5 on load, 3 on interval

      dueLeads.forEach(lead => {
        notifiedLeadsRef.current.add(lead.id)
        const overdueMs = now - lead.followUpAt!
        // Only play sound + browser notification for recently due (< 1 hour)
        if (overdueMs < 3600000) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('CLATutor: follow-up due', { body: `Follow up with ${lead.name}: ${lead.followUpNote || 'No note'}` })
          }
          playAlertSound()
        }
        // Compute overdue text
        let overdueText = 'Due now'
        if (overdueMs > 60000 && overdueMs < 3600000) overdueText = `Due ${Math.floor(overdueMs / 60000)} min ago`
        else if (overdueMs >= 3600000 && overdueMs < 86400000) overdueText = `Due ${Math.floor(overdueMs / 3600000)}h ago`
        else if (overdueMs >= 86400000) overdueText = `Due ${Math.floor(overdueMs / 86400000)}d ago`
        const isOverdue = overdueMs > 60000
        // Add persistent follow-up notification
        const id = generateId()
        setNotifications(prev => [...prev, {
          id,
          message: `Follow-up due: ${lead.name}`,
          type: isOverdue ? 'followup-overdue' : 'followup',
          leadId: lead.id,
          leadName: lead.name || 'Unknown',
          phone: lead.phone || '',
          stage: lead.stage || '',
          assignedTo: lead.assignedTo || '',
          overdueText,
          persistent: true
        }])
      })

      // Clear notified status for future follow-ups so they fire when due
      leadsRef.current.forEach(lead => {
        if (hasOpenFollowUp(lead) && lead.followUpAt - now >= 60000) {
          notifiedLeadsRef.current.delete(lead.id)
        }
      })

      initialFollowUpCheckDone.current = true
    }
    // Initial check after leads load
    const initialTimeout = setTimeout(checkFollowUps, 3000)
    const interval = setInterval(checkFollowUps, 30000)
    return () => { clearTimeout(initialTimeout); clearInterval(interval) }
  }, [])

  // ────────────────── Helper functions ──────────────────
  const addNotification = useCallback((message: string, type: string = 'info') => {
    const id = generateId()
    setNotifications(prev => [...prev, { id, message, type, persistent: false }])
    setTimeout(() => { setNotifications(prev => prev.filter(n => n.id !== id)) }, 4000)
  }, [])

  const loadLeads = useCallback(async () => {
    try {
      const data = await fetchAllRows((a, b) => supabase.from('leads').select('*').order('created_at', { ascending: true }).range(a, b))
      setLeads(data.map(rowToLead))
      await loadFollowUps()
    } catch (error) {
      console.error('Failed to load leads:', error)
    }
  }, [supabase, loadFollowUps])

  /** Saves one lead without reloading the list, and says whether it worked. */
  const writeLead = useCallback(async (lead: Lead) => {
    const { error } = await supabase.from('leads').upsert(leadToRow(lead, user?.id), { onConflict: 'id' })
    if (error) console.error('Failed to save lead:', error)
    return !error
  }, [supabase, user?.id])

  const saveLeadToDb = useCallback(async (input: Lead) => {
    try {
      // Follow-up history for the "By date" view: when a follow-up date changes, record which follow-up
      // was dealt with (on the remark added in this save) or, with no remark, a "moved" entry.
      let lead = input
      const prev = leadsRef.current.find(l => l.id === input.id)
      if (prev && prev.followUpAt > 0 && prev.followUpAt !== input.followUpAt) {
        const added = (input.remarks || []).slice((prev.remarks || []).length)
        if (added.length) {
          if (!added.some(r => r.due)) {
            const last = { ...added[added.length - 1], due: prev.followUpAt }
            lead = { ...input, remarks: [...input.remarks.slice(0, -1), last] }
          }
        } else {
          const to = input.followUpAt ? `${shortDate(input.followUpAt)}, ${formatTime(input.followUpAt)}` : 'no date'
          lead = { ...input, conversations: [...(input.conversations || []), {
            type: 'system', channel: 'Web', timestamp: Date.now(), due: prev.followUpAt, by: currentMemberName,
            content: `Follow-up of ${shortDate(prev.followUpAt)}, ${formatTime(prev.followUpAt)} moved to ${to} by ${currentMemberName}`,
          }] }
        }
      }
      if (!user?.id) {
        addNotification('Not authenticated', 'error')
        return
      }
      const row = leadToRow(lead, user.id)
      const { error } = await supabase.from('leads').upsert(row, { onConflict: 'id' })
      if (error) throw error
      addNotification('Lead saved', 'success')
      await loadLeads()
    } catch (error: any) {
      console.error('Failed to save lead:', error)
      addNotification(`Failed to save: ${error?.message || error}`, 'error')
    }
  }, [user?.id, supabase, addNotification, loadLeads, currentMemberName])

  const deleteLeadFromDb = async (id: string) => {
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id)
      if (error) throw error
      addNotification('Lead deleted', 'success')
      await loadLeads()
      setSelectedId(null)
    } catch (error) {
      console.error('Failed to delete lead:', error)
      addNotification('Failed to delete lead', 'error')
    }
  }

  /** Runs one change on every ticked lead. Any that fail stay ticked. */
  const bulkApply = async (did: string, change: (id: string) => Promise<boolean>) => {
    const failed = new Set<string>()
    for (const id of selectedLeadIds) if (!(await change(id))) failed.add(id)
    const done = selectedLeadIds.size - failed.size
    setSelectedLeadIds(failed)
    await loadLeads()
    if (done) addNotification(did.replace('#', `${done} lead${done === 1 ? '' : 's'}`), 'success')
    if (failed.size) addNotification(`${failed.size} could not be changed. Please try again.`, 'error')
  }

  const bulkDeleteLeads = async () => {
    if (!confirm(`Delete ${selectedLeadIds.size} leads?`)) return
    await bulkApply('Deleted #', async id => !(await supabase.from('leads').delete().eq('id', id)).error)
  }

  const bulkUpdate = (did: string, patch: Partial<Lead>) => bulkApply(did, async id => {
    const lead = leads.find(l => l.id === id)
    return !!lead && writeLead({ ...lead, ...patch })
  })
  const bulkChangeStage = (stage: string) => bulkUpdate(`Moved # to ${stage}`, { stage })
  const bulkAssign = (assignee: string) => bulkUpdate(assignee ? `Assigned # to ${assignee}` : 'Unassigned #', { assignedTo: assignee })

  const saveSettingsToDb = async (newSettings: Settings) => {
    try {
      if (!user?.id) return
      const row = settingsToRow(newSettings, user.id)
      const { error } = await supabase.from('settings').upsert(row, { onConflict: 'id' })
      if (error) throw error
      setSettings(newSettings)
      addNotification('Settings saved', 'success')
    } catch (error: any) {
      console.error('Failed to save settings:', error)
      addNotification(`Settings not saved: ${error?.message || 'please try again'}`, 'error')
    }
  }

  // ────────────────── Filter & sort leads (memoized result) ──────────────────
  const filteredLeads = useMemo(() => {
    let filtered = [...leads]

    // Role-based filtering: team members see their own leads and those nobody has taken yet
    if (!isAdmin && userEmail) {
      const teamMember = settings.team?.find(m => m.email === userEmail)
      if (teamMember) {
        filtered = filtered.filter(l => !l.assignedTo || l.assignedTo === teamMember.name)
      }
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(l =>
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q) ||
        l.notes.toLowerCase().includes(q) ||
        l.exam.toLowerCase().includes(q) ||
        l.centre.toLowerCase().includes(q) ||
        l.examYear.includes(q) ||
        l.assignedTo.toLowerCase().includes(q) ||
        l.parent.toLowerCase().includes(q) ||
        (l.remarks || []).some(r => r.text.toLowerCase().includes(q))
      )
    }

    // Stage filter
    if (activeStageFilter !== 'all') {
      filtered = filtered.filter(l => l.stage === activeStageFilter)
    }

    // Team member filter
    if (teamFilter !== 'all') {
      if (teamFilter === 'unassigned') {
        filtered = filtered.filter(l => !l.assignedTo)
      } else {
        filtered = filtered.filter(l => l.assignedTo === teamFilter)
      }
    }

    // Exam year filter
    if (examYearFilter !== 'all') {
      filtered = filtered.filter(l => l.examYear === examYearFilter)
    }

    // Source filter
    if (sourceFilter !== 'all') {
      filtered = filtered.filter(l => l.source === sourceFilter)
    }

    // Centre filter
    if (centreFilter !== 'all') {
      filtered = filtered.filter(l => l.centre === centreFilter)
    }

    // Due only filter
    if (showDueOnly) {
      filtered = filtered.filter(l => daysSince(l.followUpAt || l.createdAt) > 0)
    }

    // Date filter
    if (dateFilter === 'custom') {
      if (customDateFrom) {
        const from = new Date(`${customDateFrom}T00:00`).getTime()
        filtered = filtered.filter(l => l.createdAt >= from)
      }
      if (customDateTo) {
        const to = new Date(`${customDateTo}T00:00`).getTime() + 86400000 // end of that day
        filtered = filtered.filter(l => l.createdAt <= to)
      }
    } else if (dateFilter !== 'all') {
      const now = new Date()
      let cutoff = 0
      if (dateFilter === 'today') cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      else if (dateFilter === 'week') cutoff = Date.now() - 7 * 86400000
      else if (dateFilter === 'month') cutoff = Date.now() - 30 * 86400000
      filtered = filtered.filter(l => activityAt(l) >= cutoff)
    }

    // Sort
    filtered.sort((a, b) => {
      switch (activeSort) {
        case 'date': return activityAt(b) - activityAt(a)
        case 'heat':
          const heatOrder: Record<string, number> = { hot: 0, warm: 1, cold: 2, enrolled: 3 }
          return heatOrder[getHeat(a)] - heatOrder[getHeat(b)]
        case 'score': return b.score - a.score
        case 'name': return a.name.localeCompare(b.name)
        default: return 0
      }
    })

    return filtered
  }, [leads, searchQuery, activeStageFilter, showDueOnly, teamFilter, examYearFilter, sourceFilter, centreFilter, dateFilter, customDateFrom, customDateTo, activeSort, isAdmin, userEmail, settings.team])

  const selectedLead = useMemo(() => selectedId ? leads.find(l => l.id === selectedId) || null : null, [selectedId, leads])

  // Paginated slices — render only what's visible
  const sidebarLeads = useMemo(() => filteredLeads.slice(0, (sidebarPage + 1) * SIDEBAR_PAGE_SIZE), [filteredLeads, sidebarPage])
  const gridLeads = useMemo(() => filteredLeads.slice(0, (gridPage + 1) * GRID_PAGE_SIZE), [filteredLeads, gridPage])

  // ────────────────── Auth handlers ──────────────────
  const handleLogin = async () => {
    setLoginError('')
    // The sample opens at once. The team's CRM goes to Google and comes back to this page.
    const { error } = await supabase.auth.signIn()
    if (error) setLoginError(error.message)
    else if (isDemo) window.location.reload()
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setLeads([])
    setSettings(DEFAULT_SETTINGS)
    setSelectedId(null)
  }

  // ────────────────── Save lead (Add/Edit) ──────────────────
  const handleSaveLead = async (skipDupeCheck = false) => {
    if (!formData.phone) {
      addNotification('Phone number is required', 'error')
      return
    }
    if (!formData.source) {
      addNotification('Please select the lead source', 'error')
      return
    }

    // Duplicate detection
    if (!skipDupeCheck && !selectedId) {
      const dupes = findDuplicates(formData, leads)
      if (dupes.length > 0) {
        const dupeNames = dupes.map(d => d.name).join(', ')
        if (!confirm(`Possible duplicate found: ${dupeNames}. Add anyway?`)) return
      }
    }

    const lead: Lead = {
      id: selectedId || generateId(),
      name: formData.name || '',
      phone: formData.phone || '',
      email: formData.email || '',
      exam: formData.exam || DEFAULT_EXAM,
      class: formData.class || '',
      city: formData.city || '',
      source: formData.source || 'Direct',
      parent: formData.parent || '',
      stage: formData.stage || 'New Lead',
      score: formData.score || 50,
      scoreLabel: formData.scoreLabel || 'Interested',
      scoreReason: formData.scoreReason || '',
      notes: formData.notes || '',
      assignedTo: formData.assignedTo || '',
      createdAt: formData.createdAt || Date.now(),
      followUpAt: formData.followUpAt || 0,
      followUpNote: formData.followUpNote || '',
      feeAmount: formData.feeAmount || 0,
      paymentLink: formData.paymentLink || '',
      paymentPendingAt: formData.paymentPendingAt || 0,
      enrolledAt: formData.enrolledAt || 0,
      conversations: formData.conversations || [],
      sentMessages: formData.sentMessages || [],
      callTranscripts: formData.callTranscripts || [],
      centre: formData.centre || '',
      examYear: formData.examYear || '',
      state: formData.state || detectStateFromCity(formData.city || ''),
      zombieResurrected: formData.zombieResurrected || false,
      zombieAttempts: formData.zombieAttempts || 0,
      lastZombieAt: formData.lastZombieAt || 0,
      remarks: formData.remarks || [],
    }

    // Auto-score the lead
    const scoreResult = calculateLeadScore(lead)
    lead.score = scoreResult.score
    lead.scoreLabel = scoreResult.label
    lead.scoreReason = scoreResult.reason

    await saveLeadToDb(lead)
    setShowAddLeadModal(false)
    setFormData({})
    setSelectedId(lead.id)

  }

  // ────────────────── CSV Import ──────────────────
  const handleCSVImport = async () => {
    if (!csvFile) {
      addNotification('Select a CSV file', 'error')
      return
    }
    const reader = new FileReader()
    reader.onerror = () => { addNotification('Failed to read CSV file', 'error') }
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string
        const [headers = [], ...rows] = parseCsv(text)
        const known = [...leads]
        let imported = 0
        let skipped = 0
        let failed = 0
        let noPhone = 0

        for (const values of rows) {
          const leadData: Partial<Lead> = { id: generateId() }

          CSV_FIELDS.forEach(field => {
            const colIndex = headers.findIndex(h => field.header.test(h.trim()))
            if (colIndex >= 0) {
              (leadData as any)[field.key] = values[colIndex]?.trim() || ''
            }
          })

          // Duplicate check
          const dupes = findDuplicates(leadData, known)
          if (dupes.length > 0) { skipped++; continue }
          if (!leadData.phone) { noPhone++; continue }

          const lead: Lead = {
            id: leadData.id || generateId(),
            name: leadData.name || '', phone: leadData.phone || '', email: leadData.email || '',
            exam: leadData.exam || DEFAULT_EXAM, class: leadData.class || '', city: leadData.city || '',
            source: leadData.source || 'CSV Import', parent: leadData.parent || '',
            stage: leadData.stage || 'New Lead', score: 50, scoreLabel: 'Pending',
            scoreReason: '', notes: leadData.notes || '', assignedTo: '',
            createdAt: Date.now(), followUpAt: 0, followUpNote: '',
            feeAmount: 0, paymentLink: '', paymentPendingAt: 0, enrolledAt: 0,
            centre: leadData.centre || '', examYear: '', state: detectStateFromCity(leadData.city || ''),
            conversations: [], sentMessages: [], callTranscripts: [],
            zombieResurrected: false, zombieAttempts: 0, lastZombieAt: 0,
            remarks: [],
          }

          const scoreResult = calculateLeadScore(lead)
          lead.score = scoreResult.score
          lead.scoreLabel = scoreResult.label
          lead.scoreReason = scoreResult.reason

          if (await writeLead(lead)) { imported++; known.push(lead) }
          else failed++
        }

        await loadLeads()
        addNotification(`Imported ${imported} leads${skipped > 0 ? `, skipped ${skipped} duplicates` : ''}`, 'success')
        if (noPhone) addNotification(`${noPhone} had no phone number and were left out.`, 'error')
        if (failed) addNotification(`${failed} could not be saved. Import the file again to retry them.`, 'error')
        setShowCSVModal(false)
        setCSVFile(null)
      } catch (error) {
        console.error('CSV import failed:', error)
        addNotification('CSV import failed', 'error')
      }
    }
    reader.readAsText(csvFile)
  }

  // ────────────────── CSV Export ──────────────────
  const handleCSVExport = () => {
    const headers = ['Name', 'Phone', 'Email', 'Exam', 'Class', 'City', 'Centre', 'Source', 'Parent', 'Stage', 'Notes', 'Assigned To', 'Created']
    const rows = filteredLeads.map(l => [
      l.name, l.phone, l.email, l.exam, l.class, l.city, l.centre, l.source, l.parent,
      l.stage, l.notes, l.assignedTo, formatDate(l.createdAt)
    ])
    // The mark at the start tells Excel that the file is UTF-8.
    const blob = new Blob(['\uFEFF' + toCsv([headers, ...rows])], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clatutor-leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    addNotification('CSV exported', 'success')
  }

  // ────────────────── Enroll Lead ──────────────────
  const handleEnroll = async (feeAmount: number, paymentLink: string) => {
    if (!selectedLead) return
    const updated: Lead = {
      ...selectedLead,
      stage: 'Enrolled',
      feeAmount,
      paymentLink,
      enrolledAt: Date.now(),
    }
    const scoreResult = calculateLeadScore(updated)
    updated.score = scoreResult.score
    updated.scoreLabel = scoreResult.label
    updated.scoreReason = scoreResult.reason
    await saveLeadToDb(updated)
    setShowEnrollModal(false)
  }

  // ────────────────── Send message ──────────────────
  const handleSendMessage = async (channel: string) => {
    if (!selectedLead || !generatedMessage) {
      addNotification('No message to send', 'error')
      return
    }
    const phone = selectedLead.phone.replace(/\D/g, '').slice(-10)
    if (channel === 'email' && !selectedLead.email) { addNotification('This student has no email address', 'error'); return }
    if (channel !== 'email' && phone.length !== 10) { addNotification('This student has no valid phone number', 'error'); return }
    // Nothing is sent automatically: the counsellor's own WhatsApp or email app opens with the text filled in.
    if (isDemo) {
      addNotification('Sample CRM: logged on the timeline, nothing was sent', 'info')
    } else if (channel === 'email') {
      window.location.href = `mailto:${encodeURIComponent(selectedLead.email)}?subject=${encodeURIComponent('Message from CLATutor')}&body=${encodeURIComponent(generatedMessage)}`
    } else {
      window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(generatedMessage)}`, '_blank', 'noopener')
    }
    await saveLeadToDb({
      ...selectedLead,
      conversations: [...(selectedLead.conversations || []), { type: 'outgoing', channel: channel === 'email' ? 'Email' : 'WhatsApp', content: generatedMessage, timestamp: Date.now(), by: currentMemberName }],
    })
    setGeneratedMessage('')
  }

  /** Sends the written email from the CLATutor Gmail. The server records it on the student. */
  const handleSendEmail = async (subject: string) => {
    if (!selectedLead) return
    try {
      const { recorded } = await tools.sendEmail(selectedLead.id, subject, generatedMessage)
      addNotification(isDemo ? 'Sample CRM: logged on the student, nothing was sent' : recorded ? 'Email sent' : 'Email sent, but it could not be saved on the student. Please add a remark.', recorded ? 'success' : 'error')
      setGeneratedMessage('')
      await loadLeads()
    } catch (error) {
      addNotification(error instanceof Error ? error.message : 'The email was not sent', 'error')
    }
  }

  // Theme toggle
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    const newSettings = { ...settings, theme: newTheme as 'dark' | 'light' }
    setSettings(newSettings)
  }

  // Toggle bulk select
  const toggleLeadSelection = (id: string) => {
    setSelectedLeadIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAllFiltered = () => {
    setSelectedLeadIds(new Set(filteredLeads.map(l => l.id)))
  }

  const deselectAll = () => {
    setSelectedLeadIds(new Set())
  }

  // ────────────────── RENDER ──────────────────
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <div className="loading-text">Loading CRM...</div>
      </div>
    )
  }

  if (!user) return <LoginScreen sample={isDemo} error={loginError} onLogin={handleLogin} />

  // Search and filter bar shared by the Leads and Follow-ups pages
  const filtersToolbar = (
    <div className="leads-toolbar">
      <input type="text" placeholder="Search name, phone, city..." className="search-box tb-search" value={searchInput} onChange={e => handleSearchChange(e.target.value)} aria-label="Search leads" />
      <select className="tb-select" value={activeStageFilter} onChange={e => setActiveStageFilter(e.target.value)} aria-label="Stage">
        <option value="all">All stages</option>
        {STAGES.map(st => <option key={st} value={st}>{st}</option>)}
      </select>
      <select className="tb-select" value={teamFilter} onChange={e => setTeamFilter(e.target.value)} aria-label="Owner">
        <option value="all">All owners</option>
        {settings.team?.map((m: TeamMember) => <option key={m.name} value={m.name}>{m.name}</option>)}
        <option value="unassigned">Unassigned</option>
      </select>
      <select className="tb-select" value={centreFilter} onChange={e => setCentreFilter(e.target.value)} aria-label="Centre">
        <option value="all">All centres</option>
        {CENTRES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <select className="tb-select" value={examYearFilter} onChange={e => setExamYearFilter(e.target.value)} aria-label="Exam year">
        <option value="all">All exam years</option>
        {EXAM_YEARS.map(yr => <option key={yr} value={yr}>{yr}</option>)}
      </select>
      <select className="tb-select" value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} aria-label="Source">
        <option value="all">All sources</option>
        {(settings.sources || []).map(src => <option key={src} value={src}>{src}</option>)}
      </select>
      <select className="tb-select" value={dateFilter} onChange={e => { setDateFilter(e.target.value); if (e.target.value !== 'custom') { setCustomDateFrom(''); setCustomDateTo('') } }} aria-label="Date added">
        <option value="all">Any date</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="custom">Custom...</option>
      </select>
      {dateFilter === 'custom' && (
        <div className="tb-dates">
          <input type="date" className="tb-select" value={customDateFrom} onChange={e => setCustomDateFrom(e.target.value)} aria-label="From date" />
          <span className="lt-muted">to</span>
          <input type="date" className="tb-select" value={customDateTo} onChange={e => setCustomDateTo(e.target.value)} aria-label="To date" />
        </div>
      )}
      {activeFilterCount > 0 && <button className="tb-clear" onClick={clearFilters}>Clear filters</button>}
    </div>
  )

  const followUpAlerts = notifications.filter(n => n.leadId)
  const toastNotifications = notifications.filter(n => !n.leadId)
  const themeIcon = theme === 'dark' ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" /></svg>
  )

  return (
    <div className="app">
      {navOpen && <div className="nav-overlay" onClick={() => setNavOpen(false)} />}

      {/* Side menu */}
      <nav className={`side-nav ${navOpen ? 'open' : ''}`} aria-label="Main">
        <div className="side-nav-brand">
          <Brand />
        </div>
        <div className="nav-tabs">
          {NAV_TABS.filter(tab => isAdmin || tab.key !== 'settings').map(tab => (
            <button
              key={tab.key}
              className={`nav-tab ${currentView === tab.key ? 'active' : ''}`}
              onClick={() => { returnViewRef.current = null; setCurrentView(tab.key); setNavOpen(false) }}
            >
              <NavIcon name={tab.key} />
              {tab.label}
              {tab.key === 'leads' && <span className="nav-count">{leads.length.toLocaleString('en-IN')}</span>}
            </button>
          ))}
        </div>
        <div className="nav-mobile-actions">
          <button className="csv-import-btn" onClick={() => { setShowCSVModal(true); setNavOpen(false) }}>Import CSV</button>
          <button className="csv-import-btn" onClick={handleCSVExport}>Export CSV</button>
          <button className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>{themeIcon}</button>
        </div>
        <div className="side-nav-footer">
          <div className="avatar" aria-hidden="true">{(user.email || '?').charAt(0)}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="user-badge">{user.email}</div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </nav>

      <div className="app-main">
      {/* Top bar */}
      <div className="topbar">
        <div className="topbar-left">
          <button className="nav-toggle" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="page-title">{NAV_TABS.find(t => t.key === currentView)?.label || ''}</div>
        </div>

        <div className="topbar-right">
          <button className="csv-import-btn" onClick={() => setShowCSVModal(true)}>Import CSV</button>
          <button className="csv-import-btn" onClick={handleCSVExport}>Export CSV</button>
          <button className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>{themeIcon}</button>
          <div className="bell-wrap" ref={bellRef}>
            <button className="bell-btn" onClick={() => setBellOpen(o => !o)} aria-expanded={bellOpen}
              aria-label={`Follow-ups: ${overdueCount} overdue${followUpAlerts.length ? `, ${followUpAlerts.length} new alerts` : ''}`}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" /></svg>
              {overdueCount > 0 && <span className="bell-badge">{overdueCount > 999 ? '999+' : overdueCount}</span>}
            </button>
            {bellOpen && (
              <div className="bell-panel" role="dialog" aria-label="Follow-up alerts">
                <div className="bell-panel-head">
                  <span className="bell-panel-title">Follow-ups</span>
                  <span style={{ fontSize: '12px', color: 'var(--c-red)', fontWeight: 600 }}>{overdueCount} overdue</span>
                  <button className="bell-panel-link" onClick={() => { setCurrentView('followups'); setBellOpen(false) }}>Open all</button>
                </div>
                <div className="bell-panel-list">
                  {followUpAlerts.length === 0 && (
                    <div className="bell-empty">No new alerts right now. Open all to see every follow-up.</div>
                  )}
                  {followUpAlerts.map(notif => (
                    <div key={notif.id} className="bell-item"
                      onClick={() => { if (currentView !== 'leads') openLeadFrom(notif.leadId!, currentView); else selectLead(notif.leadId!); dismissNotification(notif.id); setBellOpen(false) }}>
                      <span className="bell-dot" style={{ background: notif.type === 'followup-overdue' ? '#F04438' : '#3B82F6' }} />
                      <div style={{ minWidth: 0 }}>
                        <div className="notif-header">{notif.type === 'followup-overdue' ? 'Follow-up overdue' : 'Follow-up due'}</div>
                        <div className="notif-lead-name">{notif.leadName}</div>
                        <div className="notif-meta">
                          {notif.phone && <span>{notif.phone}</span>}
                          {notif.stage && <span> · {notif.stage}</span>}
                          {notif.assignedTo && <span style={{ color: 'var(--c-blue)' }}> · {notif.assignedTo}</span>}
                        </div>
                        <div className="notif-overdue">{notif.overdueText} · Click to open</div>
                      </div>
                      <button className="notif-close" aria-label="Dismiss" onClick={(e) => { e.stopPropagation(); dismissNotification(notif.id) }}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isDemo && (
        <div className="demo-bar">
          <span><b>Sample CRM.</b> Every student and counsellor here is made up. Changes stay in this browser only.</span>
          <button onClick={() => { clearDemoData(); window.location.reload() }}>Reset sample</button>
        </div>
      )}

      {/* Main Content */}
      <div className={`main-content view-${currentView} ${selectedLead ? 'has-selection' : 'no-selection'}`}>
        {/* Sidebar */}
        {currentView !== 'dashboard' && currentView !== 'analytics' && currentView !== 'ghost' && !(currentView === 'leads' && !selectedLead) && currentView !== 'followups' && (
          <div className="sidebar">
            <input
              type="text"
              placeholder="Search leads..."
              className="search-box"
              value={searchInput}
              onChange={e => handleSearchChange(e.target.value)}
            />

            <button className={`filters-toggle ${filtersOpen ? 'open' : ''}`} onClick={() => setFiltersOpen(o => !o)} aria-expanded={filtersOpen}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 5h18M6 12h12M10 19h4" /></svg>
              Filters{activeFilterCount > 0 && <span className="filters-count">{activeFilterCount}</span>}
              <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {filtersOpen && (
            <div className="filters-body">
            <div className="filter-group">
              <label className="filter-label">Stage</label>
              <div className="filter-options">
                <button className={`filter-option ${activeStageFilter === 'all' ? 'active' : ''}`} onClick={() => setActiveStageFilter('all')}>All</button>
                {STAGES.map(stage => (
                  <button key={stage} className={`filter-option ${activeStageFilter === stage ? 'active' : ''}`} onClick={() => setActiveStageFilter(stage)}>
                    {stage}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Team</label>
              <div className="filter-options">
                <button className={`filter-option ${teamFilter === 'all' ? 'active' : ''}`} onClick={() => setTeamFilter('all')}>All</button>
                {settings.team?.map((m: TeamMember) => (
                  <button key={m.name} className={`filter-option ${teamFilter === m.name ? 'active' : ''}`} onClick={() => setTeamFilter(m.name)}>
                    {m.name}
                  </button>
                ))}
                <button className={`filter-option ${teamFilter === 'unassigned' ? 'active' : ''}`} onClick={() => setTeamFilter('unassigned')}>Unassigned</button>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Exam Year</label>
              <div className="filter-options">
                <button className={`filter-option ${examYearFilter === 'all' ? 'active' : ''}`} onClick={() => setExamYearFilter('all')}>All</button>
                {EXAM_YEARS.map(yr => (
                  <button key={yr} className={`filter-option ${examYearFilter === yr ? 'active' : ''}`} onClick={() => setExamYearFilter(yr)}>
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Source</label>
              <div className="filter-options">
                <button className={`filter-option ${sourceFilter === 'all' ? 'active' : ''}`} onClick={() => setSourceFilter('all')}>All</button>
                {(settings.sources || []).map(src => (
                  <button key={src} className={`filter-option ${sourceFilter === src ? 'active' : ''}`} onClick={() => setSourceFilter(src)}>
                    {src}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Date</label>
              <div className="filter-options">
                {[{ key: 'all', label: 'All' }, { key: 'today', label: 'Today' }, { key: 'week', label: 'This Week' }, { key: 'month', label: 'This Month' }, { key: 'custom', label: 'Custom' }].map(df => (
                  <button key={df.key} className={`filter-option ${dateFilter === df.key ? 'active' : ''}`} onClick={() => { setDateFilter(df.key); if (df.key !== 'custom') { setCustomDateFrom(''); setCustomDateTo('') } }}>
                    {df.label}
                  </button>
                ))}
              </div>
              {dateFilter === 'custom' && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', alignItems: 'center' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>From</label>
                  <input type="date" className="form-input" value={customDateFrom} onChange={e => setCustomDateFrom(e.target.value)} style={{ padding: '4px 6px', fontSize: '11px', width: '130px' }} />
                  <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>To</label>
                  <input type="date" className="form-input" value={customDateTo} onChange={e => setCustomDateTo(e.target.value)} style={{ padding: '4px 6px', fontSize: '11px', width: '130px' }} />
                  {(customDateFrom || customDateTo) && (
                    <button className="filter-option" onClick={() => { setCustomDateFrom(''); setCustomDateTo('') }} style={{ fontSize: '10px', padding: '2px 6px' }}>Clear</button>
                  )}
                </div>
              )}
            </div>

            </div>
            )}

            {/* Bulk select controls */}
            {filteredLeads.length > 0 && (
              <div style={{ display: 'flex', gap: '4px', padding: '0 8px', marginBottom: '6px' }}>
                <button className="filter-option" onClick={selectAllFiltered} style={{ fontSize: '11px' }}>Select All</button>
                {selectedLeadIds.size > 0 && (
                  <>
                    <button className="filter-option" onClick={deselectAll} style={{ fontSize: '11px' }}>Clear ({selectedLeadIds.size})</button>
                    <button className="filter-option active" onClick={() => setShowBulkActions(true)} style={{ fontSize: '11px' }}>Bulk Actions</button>
                  </>
                )}
              </div>
            )}

            <div className="lead-list">
              {sidebarLeads.map(lead => (
                <SidebarLeadItem
                  key={lead.id}
                  lead={lead}
                  record={followUps[lead.id]}
                  isSelected={selectedId === lead.id}
                  isChecked={selectedLeadIds.has(lead.id)}
                  onSelect={() => { if (currentView === 'followups' || currentView === 'automation') openLeadFrom(lead.id, currentView); else selectLead(lead.id) }}
                  onToggle={() => toggleLeadSelection(lead.id)}
                />
              ))}
              {sidebarLeads.length < filteredLeads.length && (
                <button
                  onClick={() => setSidebarPage(p => p + 1)}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px', marginTop: '4px' }}
                >
                  Load more ({filteredLeads.length - sidebarLeads.length} remaining)
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="content-area">
          {currentView === 'dashboard' && (
            <DashboardView
              leads={leads}
              settings={settings}
              tools={tools}
              notify={addNotification}
              onOpenLead={id => openLeadFrom(id, 'dashboard')}
              onNewLead={() => { setFormData({}); setSelectedId(null); setShowAddLeadModal(true) }}
              onViewLeads={() => setCurrentView('leads')}
            />
          )}

          {currentView === 'leads' && selectedLead && (
            <LeadsDetailView
              lead={selectedLead}
              settings={settings}
              record={followUps[selectedLead.id]}
              tools={tools}
              onFollowUpsChanged={loadFollowUps}
              onWrite={() => setCurrentView('messages')}
              onUpdateLead={saveLeadToDb}
              me={isDemo && selectedLead.assignedTo ? selectedLead.assignedTo : currentMemberName}
              onDeleteLead={isAdmin ? () => deleteLeadFromDb(selectedLead.id) : undefined}
              onEditLeadClick={() => {
                setFormData(selectedLead)
                setShowAddLeadModal(true)
              }}
              onEnrollClick={() => setShowEnrollModal(true)}
              onShowCallAssistant={() => setShowCallAssistantModal(true)}
              onClose={closeLead}
              addNotification={addNotification}
            />
          )}

          {currentView === 'leads' && !selectedLead && (
            <div>
              <div className="leads-head">
                <div className="leads-title">All Leads <span>({filteredLeads.length})</span></div>
                <button className="send-btn" onClick={() => { setFormData({}); setSelectedId(null); setShowAddLeadModal(true) }}>+ Add New Lead</button>
              </div>

              {/* Search and filters */}
              {filtersToolbar}

              {/* Bulk actions appear only when leads are ticked */}
              {selectedLeadIds.size > 0 && (
                <div className="bulk-bar">
                  <span><b>{selectedLeadIds.size}</b> selected</span>
                  <button className="tb-clear" onClick={selectAllFiltered}>Select all {filteredLeads.length}</button>
                  <button className="tb-clear" onClick={deselectAll}>Clear</button>
                  <button className="send-btn" style={{ marginLeft: 'auto' }} onClick={() => setShowBulkActions(true)}>Bulk Actions</button>
                </div>
              )}

              {/* Laptop: table */}
              <div className="leads-table-wrap">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th className="lt-check">
                        <input type="checkbox" aria-label="Select all shown leads"
                          checked={gridLeads.length > 0 && gridLeads.every(l => selectedLeadIds.has(l.id))}
                          onChange={e => setSelectedLeadIds(prev => { const next = new Set(prev); gridLeads.forEach(l => e.target.checked ? next.add(l.id) : next.delete(l.id)); return next })} />
                      </th>
                      <th style={{ width: '25%' }}>Student</th>
                      <th style={{ width: '15%' }}>Stage</th>
                      <th style={{ width: '13%' }}>Owner</th>
                      <th style={{ width: '17%' }}>Next follow-up</th>
                      <th>Came from</th>
                      <th style={{ width: '84px' }}>Added</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gridLeads.map(lead => (
                      <LeadTableRow key={lead.id} lead={lead} isChecked={selectedLeadIds.has(lead.id)} onToggle={() => toggleLeadSelection(lead.id)} onSelect={() => selectLead(lead.id)} />
                    ))}
                  </tbody>
                </table>
                {filteredLeads.length === 0 && <div className="bell-empty">No leads match these filters.</div>}
              </div>
              {/* Phone: cards */}
              <div className="lead-cards">
                {gridLeads.map(lead => (
                  <GridLeadCard key={lead.id} lead={lead} onSelect={() => selectLead(lead.id)} />
                ))}
              </div>
              {gridLeads.length < filteredLeads.length && (
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                  <button className="load-more-btn" onClick={() => setGridPage(p => p + 1)}>
                    Load more ({filteredLeads.length - gridLeads.length} remaining)
                  </button>
                </div>
              )}
            </div>
          )}

          {currentView === 'followups' && (
            <>
            {filtersToolbar}
            <FollowUpsView
              leads={filteredLeads}
              allLeads={leads}
              settings={settings}
              me={currentMemberName}
              defaultMine={!!settings.team?.find(m => m.email === userEmail)}
              onSelectLead={id => openLeadFrom(id, 'followups')}
              onSaveLead={saveLeadToDb}
            />
            </>
          )}

          {currentView === 'teamactivity' && (
            <TeamActivityView
              leads={leads}
              settings={settings}
              onSelectLead={id => openLeadFrom(id, 'teamactivity')}
            />
          )}

          {currentView === 'ghost' && (
            <GhostLeadsView
              leads={leads}
              onSelectLead={id => openLeadFrom(id, 'ghost')}
              onResurrect={async (lead: Lead) => {
                const updated: Lead = {
                  ...lead,
                  zombieResurrected: true,
                  zombieAttempts: (lead.zombieAttempts || 0) + 1,
                  lastZombieAt: Date.now(),
                  followUpAt: Date.now(),
                  followUpNote: `Win-back attempt #${(lead.zombieAttempts || 0) + 1}`,
                }
                const scoreResult = calculateLeadScore(updated)
                updated.score = scoreResult.score
                updated.scoreLabel = scoreResult.label
                updated.scoreReason = scoreResult.reason
                await saveLeadToDb(updated)
                addNotification(`${lead.name} added back to today’s follow-ups`, 'success')
              }}
              onBulkResurrect={async (ghostLeads: Lead[]) => {
                for (const lead of ghostLeads) {
                  const updated: Lead = {
                    ...lead,
                    zombieResurrected: true,
                    zombieAttempts: (lead.zombieAttempts || 0) + 1,
                    lastZombieAt: Date.now(),
                    followUpAt: Date.now(),
                    followUpNote: `Win-back attempt #${(lead.zombieAttempts || 0) + 1}`,
                  }
                  const scoreResult = calculateLeadScore(updated)
                  updated.score = scoreResult.score
                  updated.scoreLabel = scoreResult.label
                  updated.scoreReason = scoreResult.reason
                  await saveLeadToDb(updated)
                }
                addNotification(`${ghostLeads.length} leads added back to today’s follow-ups`, 'success')
              }}
            />
          )}

          {currentView === 'messages' && (
            <MessagesView
              lead={selectedLead}
              message={generatedMessage}
              onPick={(key: string) => selectedLead && setGeneratedMessage(buildMessage(key, selectedLead))}
              onSendMessage={handleSendMessage}
              onSendEmail={handleSendEmail}
              onChangeStudent={() => setSelectedId(null)}
              onMessageChange={setGeneratedMessage}
              tools={tools}
              notify={addNotification}
            />
          )}

          {currentView === 'automation' && (
            <AutomationView
              leads={leads}
              records={followUps}
              settings={settings}
              isAdmin={isAdmin}
              sample={isDemo}
              tools={tools}
              onOpen={id => openLeadFrom(id, 'automation')}
              onSwitch={async on => {
                await tools.saveSwitches(settings.defaultAssignee, on)
                setSettings(s => ({ ...s, followUpsOn: on }))
                addNotification(on ? 'Automatic messages are on' : 'Automatic messages are switched off', 'success')
              }}
              notify={addNotification}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsView leads={leads} settings={settings} />
          )}

          {currentView === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={saveSettingsToDb}
              leads={leads}
              tools={tools}
              onChanged={loadLeads}
              notify={addNotification}
            />
          )}
        </div>
      </div>
      </div>

      {/* ────── MODALS ────── */}

      {showAddLeadModal && (
        <AddLeadModal
          lead={selectedLead}
          settings={settings}
          onClose={() => { setShowAddLeadModal(false); setFormData({}) }}
          onSave={() => handleSaveLead()}
          onFormChange={setFormData}
          formData={formData}
        />
      )}

      {showCSVModal && (
        <CSVImportModal
          onClose={() => setShowCSVModal(false)}
          onImport={handleCSVImport}
          onFileSelect={setCSVFile}
        />
      )}

      {showEnrollModal && selectedLead && (
        <EnrollModal
          lead={selectedLead}
          onClose={() => setShowEnrollModal(false)}
          onEnroll={handleEnroll}
        />
      )}

      {showAddSourceModal && (
        <AddSourceModal
          settings={settings}
          onClose={() => setShowAddSourceModal(false)}
          onSave={async (source: string) => {
            const newSettings = { ...settings, sources: [...(settings.sources || []), source] }
            await saveSettingsToDb(newSettings)
            setShowAddSourceModal(false)
          }}
        />
      )}

      {showCallAssistantModal && selectedLead && (
        <CallAssistantModal
          lead={selectedLead}
          onClose={() => setShowCallAssistantModal(false)}
          onSaveTranscript={async (transcript: CallTranscript) => {
            const updated = {
              ...selectedLead,
              callTranscripts: [...(selectedLead.callTranscripts || []), transcript],
            }
            const scoreResult = calculateLeadScore(updated)
            updated.score = scoreResult.score
            updated.scoreLabel = scoreResult.label
            updated.scoreReason = scoreResult.reason
            await saveLeadToDb(updated)
            setShowCallAssistantModal(false)
          }}
        />
      )}

      {showBulkActions && (
        <BulkActionsModal
          count={selectedLeadIds.size}
          settings={settings}
          onClose={() => setShowBulkActions(false)}
          onChangeStage={bulkChangeStage}
          onDelete={isAdmin ? bulkDeleteLeads : undefined}
          onAssign={bulkAssign}
          onEmail={isAdmin ? () => setShowGroupEmail(true) : undefined}
        />
      )}

      {showGroupEmail && (
        <GroupEmail
          leads={leads.filter(l => selectedLeadIds.has(l.id))}
          sample={isDemo}
          tools={tools}
          onClose={sent => { setShowGroupEmail(false); if (sent) loadLeads() }}
          notify={addNotification}
        />
      )}

      {/* Action feedback toasts (follow-up alerts live in the bell) */}
      <div className="toast-stack">
        {toastNotifications.map(notif => (
          <div key={notif.id} className={`notif-toast ${notif.type}`} style={{ pointerEvents: 'auto' }}>
            <button className="notif-close" aria-label="Dismiss" onClick={() => dismissNotification(notif.id)}>✕</button>
            {notif.message}
          </div>
        ))}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// LOGIN SCREEN
// ═══════════════════════════════════════════════════════════
const LoginScreen = memo(function LoginScreen({ sample, error, onLogin }: { sample: boolean; error: string; onLogin: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const signIn = async () => { setBusy(true); await onLogin(); setBusy(false) }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo"><Brand tagline /></div>
        <div className="login-title">Sign in to the CRM</div>
        <div className="login-subtitle">{sample ? 'This is a sample with made-up students, so no password is needed.' : 'For the CLATutor team only.'}</div>
        {error && <div role="alert" style={{ color: 'var(--c-red)', fontSize: '14px', marginBottom: '12px' }}>{error}</div>}
        <button className="login-btn" style={{ width: '100%' }} onClick={signIn} disabled={busy}>
          {sample ? 'Open the sample CRM' : busy ? 'Opening Google...' : 'Sign in with Google'}
        </button>
        {!sample && <p style={{ marginTop: '16px', fontSize: '13px', textAlign: 'center' }}><Link href="/crm/sample" style={{ textDecoration: 'underline' }}>See a sample with made-up students</Link></p>}
      </div>
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// DASHBOARD VIEW
// ═══════════════════════════════════════════════════════════
const DashboardView = memo(function DashboardView({ leads, settings, tools, notify, onOpenLead, onNewLead, onViewLeads }: {
  leads: Lead[]; settings: Settings; tools: CrmTools; notify: (message: string, type?: string) => void
  onOpenLead: (id: string) => void; onNewLead: () => void; onViewLeads: () => void
}) {
  const [dashDateFilter, setDashDateFilter] = useState('all')
  const [dashDateFrom, setDashDateFrom] = useState('')
  const [dashDateTo, setDashDateTo] = useState('')

  // Filter leads based on dashboard date filter
  const filtered = useMemo(() => {
    if (dashDateFilter === 'all') return leads
    let result = [...leads]
    if (dashDateFilter === 'custom') {
      if (dashDateFrom) {
        const from = new Date(dashDateFrom).getTime()
        result = result.filter(l => l.createdAt >= from)
      }
      if (dashDateTo) {
        const to = new Date(dashDateTo).getTime() + 86400000
        result = result.filter(l => l.createdAt <= to)
      }
    } else {
      const now = new Date()
      let cutoff = 0
      if (dashDateFilter === 'today') cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      else if (dashDateFilter === 'week') cutoff = Date.now() - 7 * 86400000
      else if (dashDateFilter === 'month') cutoff = Date.now() - 30 * 86400000
      else if (dashDateFilter === '3months') cutoff = Date.now() - 90 * 86400000
      result = result.filter(l => l.createdAt >= cutoff)
    }
    return result
  }, [leads, dashDateFilter, dashDateFrom, dashDateTo])

  const dateLabel = dashDateFilter === 'all' ? 'All time' : dashDateFilter === 'today' ? 'Today' : dashDateFilter === 'week' ? 'This week' : dashDateFilter === 'month' ? 'Last 30 days' : dashDateFilter === '3months' ? 'Last 90 days' : dashDateFrom || dashDateTo ? `${dashDateFrom || '...'} → ${dashDateTo || '...'}` : 'Custom range'

  const { stats, stageCounts, sourceCounts } = useMemo(() => {
    const sc: Record<string, number> = {}
    const src: Record<string, number> = {}
    let hot = 0, enrolled = 0, feeCollected = 0, feePending = 0

    STAGES.forEach(s => { sc[s] = 0 })
    filtered.forEach(l => {
      sc[l.stage] = (sc[l.stage] || 0) + 1
      src[l.source] = (src[l.source] || 0) + 1
      if (l.stage === 'Enrolled') { enrolled++; if (l.feeAmount > 0) feeCollected += l.feeAmount }
      if (l.stage === 'Payment Pending') feePending++
      if (l.stage !== 'Enrolled' && daysSince(l.followUpAt || l.createdAt) <= 3) hot++
    })

    return {
      stats: {
        total: filtered.length,
        hot, enrolled,
        feeCollected, feePending,
      },
      stageCounts: sc,
      sourceCounts: src,
    }
  }, [filtered])

  return (
    <div className="dashboard">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <div className="greeting">Welcome back!</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {[{ key: 'all', label: 'All' }, { key: 'today', label: 'Today' }, { key: 'week', label: 'Week' }, { key: 'month', label: '30d' }, { key: '3months', label: '90d' }, { key: 'custom', label: 'Custom' }].map(df => (
                <button key={df.key} className={`filter-option ${dashDateFilter === df.key ? 'active' : ''}`} onClick={() => { setDashDateFilter(df.key); if (df.key !== 'custom') { setDashDateFrom(''); setDashDateTo('') } }}
                  style={{ fontSize: '11px', padding: '3px 8px' }}>
                  {df.label}
                </button>
              ))}
            </div>
            {dashDateFilter === 'custom' && (
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>From</label>
                <input type="date" className="form-input" value={dashDateFrom} onChange={e => setDashDateFrom(e.target.value)} style={{ padding: '3px 6px', fontSize: '11px', width: '130px' }} />
                <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>To</label>
                <input type="date" className="form-input" value={dashDateTo} onChange={e => setDashDateTo(e.target.value)} style={{ padding: '3px 6px', fontSize: '11px', width: '130px' }} />
                {(dashDateFrom || dashDateTo) && (
                  <button className="filter-option" onClick={() => { setDashDateFrom(''); setDashDateTo('') }} style={{ fontSize: '10px', padding: '2px 6px' }}>Clear</button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-card"><div className="stat-label">Total Leads</div><div className="stat-value">{stats.total}</div><div className="stat-subtext">{dateLabel}</div></div>
          <div className="stat-card"><div className="stat-label">Hot Leads</div><div className="stat-value">{stats.hot}</div><div className="stat-subtext">Due within 3 days</div></div>
          <div className="stat-card"><div className="stat-label">Enrolled</div><div className="stat-value">{stats.enrolled}</div><div className="stat-subtext">Converted</div></div>
          <div className="stat-card"><div className="stat-label">Fee Collected</div><div className="stat-value" style={{ color: 'var(--c-green)' }}>₹{stats.feeCollected.toLocaleString('en-IN')}</div><div className="stat-subtext">From enrolled leads</div></div>
          <div className="stat-card"><div className="stat-label">Payment Pending</div><div className="stat-value" style={{ color: 'var(--c-orange)' }}>{stats.feePending}</div><div className="stat-subtext">Awaiting payment</div></div>
        </div>
      </div>

      <CallPlan leads={leads} tools={tools} onOpen={onOpenLead} notify={notify} />

      <div className="funnel">
        <div className="funnel-title">Pipeline Funnel {dashDateFilter !== 'all' && <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: 400 }}>({dateLabel})</span>}</div>
        <div className="funnel-stages">
          {STAGES.map(stage => (
            <div key={stage} className="funnel-stage">
              <div className="funnel-stage-name">{stage}</div>
              <div className="funnel-stage-count">{stageCounts[stage] || 0}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="pipeline-section">
        <div className="section-title">Top Sources {dashDateFilter !== 'all' && <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: 400 }}>({dateLabel})</span>}</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([src, count]) => (
            <div key={src} style={{ background: 'var(--card-bg)', padding: '8px 14px', borderRadius: '8px', fontSize: '13px' }}>
              {src}: <strong>{count}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="pipeline-section">
        <div className="section-title">By centre</div>
        <div className="centre-table" role="table">
          <div className="centre-row centre-head" role="row"><span>Centre</span><span>Leads</span><span>Enrolled</span><span>Fees</span></div>
          {CENTRES.map(c => {
            const at = filtered.filter(l => l.centre === c), won = at.filter(l => l.stage === 'Enrolled')
            return <div key={c} className="centre-row" role="row"><span>{c}</span><span>{at.length}</span><span>{won.length}</span><span>₹{won.reduce((t, l) => t + (l.feeAmount || 0), 0).toLocaleString('en-IN')}</span></div>
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button className="lead-action-btn" onClick={onNewLead}>Add New Lead</button>
        <button className="lead-action-btn" onClick={onViewLeads}>View All Leads</button>
      </div>
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// LEADS DETAIL VIEW
// ═══════════════════════════════════════════════════════════
function LeadsDetailView({
  lead, me, settings, record, tools, onFollowUpsChanged, onWrite, onUpdateLead, onDeleteLead, onEditLeadClick, onEnrollClick,
  onShowCallAssistant, onClose, addNotification,
}: any) {
  const [followUpDate, setFollowUpDate] = useState('')
  const [followUpTime, setFollowUpTime] = useState('')
  const [followUpNote, setFollowUpNote] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [showAddConv, setShowAddConv] = useState(false)
  const [newRemark, setNewRemark] = useState('')
  const [newConvType, setNewConvType] = useState<'incoming' | 'outgoing' | 'system'>('incoming')
  const [newConvChannel, setNewConvChannel] = useState<'WhatsApp' | 'Email' | 'Call' | 'SMS' | 'Web'>('WhatsApp')
  const [newConvContent, setNewConvContent] = useState('')

  return (
    <div className="leads-detail">
      <div className="lead-header">
        <div>
          <div className="lead-name">{lead.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            {lead.assignedTo ? `Assigned: ${lead.assignedTo}` : 'Unassigned'}
          </div>
        </div>
        <div className="lead-actions">
          <button className="lead-action-btn" onClick={onEditLeadClick}>Edit</button>
          <button className="lead-action-btn" onClick={onEnrollClick}>Enroll</button>
          <button className="lead-action-btn" onClick={onShowCallAssistant}>Call</button>
          <button className="lead-action-btn" onClick={onWrite}>Message</button>
          {onDeleteLead && <button className="lead-action-btn" onClick={() => { if (confirm('Delete this lead?')) onDeleteLead() }}>Delete</button>}
          <button onClick={onClose} style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '16px', fontWeight: 700, lineHeight: 1 }} title="Close" aria-label="Close lead">✕</button>
        </div>
      </div>

      <div className="lead-info-card">
        <div className="info-row">
          <div className="info-field"><div className="info-label">Phone</div><div className="info-value">{lead.phone}</div></div>
          <div className="info-field"><div className="info-label">Email</div><div className="info-value">{lead.email}</div></div>
          <div className="info-field"><div className="info-label">City</div><div className="info-value">{lead.city}</div></div>
        </div>
        <div className="info-row">
          <div className="info-field"><div className="info-label">State</div><div className="info-value">{lead.state || '-'}</div></div>
          <div className="info-field"><div className="info-label">Exam</div><div className="info-value">{lead.exam} {lead.examYear}</div></div>
          <div className="info-field"><div className="info-label">Source</div><div className="info-value">{lead.source}</div></div>
          <div className="info-field"><div className="info-label">Class</div><div className="info-value">{lead.class || '-'}</div></div>
        </div>
        <div className="info-row">
          <div className="info-field"><div className="info-label">Parent</div><div className="info-value">{lead.parent || '-'}</div></div>
          <div className="info-field"><div className="info-label">Centre</div><div className="info-value">{lead.centre || '-'}</div></div>
          <div className="info-field"><div className="info-label">Assigned To</div>
            <select
              className="form-input"
              value={lead.assignedTo || ''}
              onChange={async e => await onUpdateLead({ ...lead, assignedTo: e.target.value })}
              style={{ padding: '4px', fontSize: '13px' }}
            >
              <option value="">Unassigned</option>
              {settings.team?.map((m: TeamMember) => <option key={m.name} value={m.name}>{m.name}</option>)}
            </select>
          </div>
        </div>
        {lead.feeAmount > 0 && (
          <div className="info-row">
            <div className="info-field"><div className="info-label">Fee Amount</div><div className="info-value">Rs. {lead.feeAmount}</div></div>
            <div className="info-field"><div className="info-label">Payment Link</div><div className="info-value"><a href={lead.paymentLink} target="_blank" rel="noreferrer" style={{ color: 'var(--c-blue)' }}>{lead.paymentLink || '-'}</a></div></div>
            <div className="info-field"><div className="info-label">Enrolled</div><div className="info-value">{lead.enrolledAt ? formatDate(lead.enrolledAt) : '-'}</div></div>
          </div>
        )}
        {lead.notes && <div style={{ padding: '8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Notes: {lead.notes}</div>}
      </div>

      {!FINAL_STAGES.includes(lead.stage) && (
        <NextStep lead={lead} tools={tools} notify={addNotification} />
      )}

      <FollowUpCard lead={lead} record={record} settings={settings} tools={tools} onChanged={onFollowUpsChanged} notify={addNotification} />

      {/* Remarks Section */}
      <div className="pipeline-section">
        <div className="section-title">Remarks ({lead.remarks?.length || 0})</div>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Add a remark after talking to the lead..."
            value={newRemark}
            onChange={e => setNewRemark(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newRemark.trim()) {
                const entry = { text: newRemark.trim(), by: me, date: Date.now() }
                onUpdateLead({ ...lead, remarks: [...(lead.remarks || []), entry] })
                setNewRemark('')
                addNotification('Remark added', 'success')
              }
            }}
            style={{ flex: 1, minWidth: 0 }}
          />
          <button className="lead-action-btn" onClick={() => {
            if (!newRemark.trim()) return
            const entry = { text: newRemark.trim(), by: me, date: Date.now() }
            onUpdateLead({ ...lead, remarks: [...(lead.remarks || []), entry] })
            setNewRemark('')
            addNotification('Remark added', 'success')
          }}>Add Remark</button>
        </div>
        {lead.remarks?.length > 0 ? (
          [...lead.remarks].reverse().map((r: any, idx: number) => (
            <div key={idx} style={{ padding: '10px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '6px', borderLeft: '3px solid var(--c-yellow)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, color: 'var(--c-yellow)' }}>{r.by || 'Team'}</span>
                <span>{r.date ? new Date(r.date).toLocaleDateString('en-IN') + ' ' + new Date(r.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text)' }}>{r.text}</div>
            </div>
          ))
        ) : (
          <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>No remarks yet. Add one after talking to this lead.</div>
        )}
      </div>

      {/* Pipeline Stage */}
      <div className="pipeline-section">
        <div className="section-title">Pipeline Stage</div>
        <div className="stage-buttons">
          {STAGES.map(stage => (
            <button key={stage} className={`stage-btn ${lead.stage === stage ? 'active' : ''}`}
              onClick={async () => {
                if (stage === 'Enrolled') { onEnrollClick(); return }
                await onUpdateLead({ ...lead, stage })
              }}>
              {stage}
            </button>
          ))}
        </div>
      </div>

      {/* Follow-up Scheduler */}
      <div className="pipeline-section">
        <div className="section-title">Schedule Follow-up</div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="date" className="form-input" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} style={{ width: '160px' }} />
          <input type="time" className="form-input" value={followUpTime} onChange={e => setFollowUpTime(e.target.value)} style={{ width: '120px' }} />
          <input type="text" className="form-input" placeholder="Follow-up note..." value={followUpNote} onChange={e => setFollowUpNote(e.target.value)} style={{ flex: 1, minWidth: '150px' }} />
          <button className="lead-action-btn" onClick={async () => {
            if (!followUpDate) return
            // Without a time, the call is due when the day starts at 10 am.
            const timestamp = new Date(`${followUpDate}T${followUpTime || '10:00'}`).getTime()
            await onUpdateLead({ ...lead, followUpAt: timestamp, followUpNote: followUpNote || lead.followUpNote })
            setFollowUpDate('')
            setFollowUpTime('')
            setFollowUpNote('')
            // Browser notification
            if ('Notification' in window && Notification.permission === 'granted') {
              const delay = timestamp - Date.now()
              if (delay > 0 && delay < 86400000) {
                setTimeout(() => {
                  new Notification('CLATutor: follow-up due', { body: `Follow up with ${lead.name}: ${followUpNote || 'No note'}` })
                }, delay)
              }
            }
            addNotification(`Follow-up scheduled for ${followUpDate} at ${followUpTime || '10:00'}`, 'success')
          }}>Schedule</button>
        </div>
        {lead.followUpAt > 0 && <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Current: {formatDate(lead.followUpAt)} {formatTime(lead.followUpAt)} - {lead.followUpNote}</div>}
      </div>

      {/* Activity Timeline */}
      <div className="pipeline-section">
        <div className="section-title">Activity Timeline</div>
        {(() => {
          const events: Array<{time: number; type: string; content: string; channel?: string}> = []
          lead.conversations?.forEach((c: ConvEntry) => {
            events.push({ time: c.timestamp, type: c.type === 'incoming' ? '📥 Incoming' : c.type === 'outgoing' ? '📤 Outgoing' : '⚙️ System', content: c.content, channel: c.channel })
          })
          lead.sentMessages?.forEach((m: SentMessage) => {
            events.push({ time: m.sentAt || m.timestamp || 0, type: '📨 Sent', content: `${m.day} - ${m.label}: ${(m.message || m.text || '').substring(0, 100)}...`, channel: m.channel })
          })
          lead.callTranscripts?.forEach((ct: CallTranscript) => {
            events.push({ time: ct.date, type: '📞 Call', content: `${ct.duration}min - ${ct.summary}`, channel: 'Call' })
          })
          record?.sent.forEach((s: FollowUpRecord['sent'][number]) => {
            events.push({ time: s.at, type: s.status === 'failed' ? '⚠️ Not delivered' : '🤖 Automatic', content: `${stepName(s)}: ${s.subject}`, channel: s.channel })
          })
          events.sort((a, b) => b.time - a.time)
          if (events.length === 0) return <div style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>No activity yet</div>
          return events.slice(0, 20).map((ev, idx) => (
            <div key={idx} style={{ padding: '10px', borderLeft: '3px solid var(--amber)', background: 'var(--card-bg)', borderRadius: '0 8px 8px 0', marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ fontWeight: 600, color: 'var(--amber)' }}>{ev.type}</span>
                <span style={{ color: 'var(--text-tertiary)' }}>
                  {ev.time ? new Date(ev.time).toLocaleDateString('en-IN') + ' ' + new Date(ev.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
              {ev.channel && <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{ev.channel}</div>}
              <div style={{ fontSize: '13px', marginTop: '4px', color: 'var(--text)' }}>{ev.content}</div>
            </div>
          ))
        })()}
      </div>

      {/* Conversation Log */}
      <div className="conversation-log">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="section-title">Conversations ({lead.conversations?.length || 0})</div>
          <button className="lead-action-btn" onClick={() => setShowAddConv(true)} style={{ fontSize: '11px' }}>+ Add Entry</button>
        </div>
        {showAddConv && (
          <div style={{ padding: '10px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
              <select className="form-input" value={newConvType} onChange={e => setNewConvType(e.target.value as any)} style={{ width: '120px' }}>
                <option value="incoming">Incoming</option><option value="outgoing">Outgoing</option><option value="system">System</option>
              </select>
              <select className="form-input" value={newConvChannel} onChange={e => setNewConvChannel(e.target.value as any)} style={{ width: '120px' }}>
                <option value="WhatsApp">WhatsApp</option><option value="Email">Email</option><option value="Call">Call</option><option value="SMS">SMS</option><option value="Web">Web</option>
              </select>
            </div>
            <textarea className="form-input" placeholder="Message content..." value={newConvContent} onChange={e => setNewConvContent(e.target.value)} rows={2} style={{ width: '100%', marginBottom: '6px' }} />
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="lead-action-btn" onClick={async () => {
                if (!newConvContent.trim()) return
                const entry: ConvEntry = { type: newConvType, content: newConvContent, channel: newConvChannel, timestamp: Date.now() }
                await onUpdateLead({ ...lead, conversations: [...(lead.conversations || []), entry] })
                setNewConvContent('')
                setShowAddConv(false)
                addNotification('Conversation entry added', 'success')
              }}>Save</button>
              <button className="lead-action-btn" onClick={() => setShowAddConv(false)}>Cancel</button>
            </div>
          </div>
        )}
        {lead.conversations?.length > 0 ? (
          lead.conversations.map((conv: ConvEntry, idx: number) => (
            <div key={idx} className={`conversation-entry ${conv.type === 'outgoing' ? 'outgoing' : ''}`}>
              <div className="entry-header">
                <span className="entry-type">{conv.type}</span>
                <span className="entry-channel">{conv.channel}</span>
                <span className="entry-time">{formatTime(conv.timestamp)}</span>
              </div>
              <div className="entry-content">{conv.content}</div>
            </div>
          ))
        ) : <div style={{ color: 'var(--text-tertiary)' }}>No conversations yet</div>}
      </div>

      {/* Sent Messages Log */}
      {lead.sentMessages?.length > 0 && (
        <div className="pipeline-section">
          <div className="section-title">Sent Messages ({lead.sentMessages.length})</div>
          {lead.sentMessages.map((msg: SentMessage, idx: number) => (
            <div key={idx} style={{ padding: '8px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '6px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{msg.day} - {msg.label}</span>
                <span style={{ color: 'var(--text-tertiary)' }}>{msg.channel} | {msg.sentAt ? formatDate(msg.sentAt) : ''}</span>
              </div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{(msg.message || msg.text || '').substring(0, 120)}...</div>
            </div>
          ))}
        </div>
      )}

      {/* Call Transcripts */}
      {lead.callTranscripts?.length > 0 && (
        <div className="pipeline-section">
          <div className="section-title">Call Transcripts ({lead.callTranscripts.length})</div>
          {lead.callTranscripts.map((ct: CallTranscript, idx: number) => (
            <div key={idx} style={{ padding: '8px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '6px', fontSize: '13px' }}>
              <div>{formatDate(ct.date)} | {ct.duration} min</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{ct.summary}</div>
              {ct.objections?.length > 0 && <div style={{ color: 'var(--c-orange)', marginTop: '2px' }}>Objections: {ct.objections.join(', ')}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// FOLLOW-UPS VIEW
// ═══════════════════════════════════════════════════════════
const CLOSE_REASONS = ['Not interested', 'Joined another institute', 'Fees too high', 'Wants offline classes only', 'Not reachable after many tries', 'Wrong number', 'Other']

const DAY = 86400000
const startOfDay = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
const atHour = (dayOffset: number, hour: number) => { const d = new Date(); d.setDate(d.getDate() + dayOffset); d.setHours(hour, 0, 0, 0); return d.getTime() }

function dueLabel(t: number): { text: string; tone: 'red' | 'orange' | 'normal' } {
  const now = Date.now()
  if (t < now) {
    const diff = now - t
    const ago = diff < 3600000 ? `${Math.max(1, Math.floor(diff / 60000))}m` : diff < DAY ? `${Math.floor(diff / 3600000)}h` : `${Math.floor(diff / DAY)}d`
    return { text: `Overdue ${ago}`, tone: 'red' }
  }
  if (t < startOfDay(now) + DAY) return { text: `Today, ${formatTime(t)}`, tone: 'orange' }
  if (t < startOfDay(now) + 2 * DAY) return { text: `Tomorrow, ${formatTime(t)}`, tone: 'normal' }
  return { text: `${shortDate(t)}, ${formatTime(t)}`, tone: 'normal' }
}

function waNumber(phone: string): string {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.length === 10) return '91' + d
  if (d.length === 11 && d.startsWith('0')) return '91' + d.slice(1)
  return d
}

function FollowUpRow({ lead, me, onOpen, onSave }: { lead: Lead; me: string; onOpen: () => void; onSave: (l: Lead) => Promise<void> | void }) {
  const [panel, setPanel] = useState<null | 'done' | 'pick'>(null)
  const [notes, setNotes] = useState('')
  const [next, setNext] = useState<number>(0)
  const [nextLabel, setNextLabel] = useState('')
  const [pickValue, setPickValue] = useState('')
  const [closeReason, setCloseReason] = useState('')
  const [busy, setBusy] = useState(false)

  const due = lead.followUpAt > 0 ? dueLabel(lead.followUpAt) : null
  const lastRemark = (lead.remarks || []).length ? lead.remarks[lead.remarks.length - 1] : null
  const phoneDigits = String(lead.phone || '').replace(/\D/g, '')

  const quick = [
    { label: '+2 hours', at: () => Date.now() + 2 * 3600000 },
    { label: 'Tomorrow', at: () => atHour(1, 11) },
    { label: '+3 days', at: () => atHour(3, 11) },
  ]

  const save = async (patch: Partial<Lead>, remarkText: string) => {
    setBusy(true)
    try {
      await onSave({ ...lead, ...patch, remarks: [...(lead.remarks || []), { text: remarkText, by: me, date: Date.now(), ...(lead.followUpAt > 0 ? { due: lead.followUpAt } : {}) }] })
      setPanel(null); setNotes(''); setNext(0); setNextLabel(''); setCloseReason(''); setPickValue('')
    } finally { setBusy(false) }
  }

  // Reschedule straight from the row (no call logged)
  const reschedule = (at: number, label: string) =>
    save({ followUpAt: at }, `Follow-up rescheduled to ${shortDate(at)}, ${formatTime(at)} (${label})`)

  const canSave = !!closeReason || next > 0
  const submitDone = () => {
    if (!canSave) return
    const n = notes.trim()
    if (closeReason) {
      return save({ stage: 'Closed', followUpAt: 0 }, `Follow-up done. Lead closed: ${closeReason}.${n ? ' Notes: ' + n : ''}`)
    }
    return save({ followUpAt: next, followUpNote: n || lead.followUpNote }, `Follow-up done.${n ? ' Notes: ' + n + '.' : ''} Next follow-up: ${shortDate(next)}, ${formatTime(next)}`)
  }

  return (
    <div className="fu-row">
      <div className="fu-main">
        <div className="fu-info" onClick={onOpen} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') onOpen() }}>
          <div className="fu-name-line">
            <span className="lt-name">{lead.name || 'No name'}</span>
            <span className="stage-pill" style={{ background: STAGE_COLORS[lead.stage] || '#DADDE3' }}>{lead.stage}</span>
          </div>
          <div className="lt-sub">{[lead.phone, lead.assignedTo || 'Unassigned', lead.centre || lead.city].filter(Boolean).join(' · ')}</div>
          {(lead.followUpNote || lastRemark) && (
            <div className="fu-note">{lead.followUpNote || `Last remark: ${lastRemark!.text}`}</div>
          )}
        </div>
        <div className="fu-side">
          {due ? <span className={`fu-due ${due.tone}`}>{due.text}</span> : <span className="fu-due">No date set</span>}
          <div className="fu-actions">
            {phoneDigits && (
              <a className="icon-action" href={`tel:+${waNumber(lead.phone)}`} aria-label={`Call ${lead.name}`} title="Call">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
              </a>
            )}
            {phoneDigits && (
              <a className="icon-action wa" href={`https://wa.me/${waNumber(lead.phone)}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.name}`} title="WhatsApp">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.5z" /><path d="M9 9.5c.3 2 2.3 4.3 4.5 5l1.2-1.3 1.8.8-.4 1.6c-3.6.3-7.4-3.4-7.3-7l1.6-.4.8 1.8z" /></svg>
              </a>
            )}
            <button className="send-btn fu-done-btn" onClick={() => setPanel(panel === 'done' ? null : 'done')} aria-expanded={panel === 'done'}>
              {panel === 'done' ? 'Cancel' : 'Mark done'}
            </button>
          </div>
        </div>
      </div>

      {panel !== 'done' && (
        <div className="fu-chips">
          <span className="fu-chips-label">Reschedule</span>
          {quick.map(q => (
            <button key={q.label} className="chip" disabled={busy} onClick={() => reschedule(q.at(), q.label)}>{q.label}</button>
          ))}
          {panel === 'pick' ? (
            <span className="fu-pick">
              <input type="datetime-local" className="tb-select" value={pickValue} onChange={e => setPickValue(e.target.value)} aria-label="Pick date and time" />
              <button className="chip active" disabled={!pickValue || busy} onClick={() => reschedule(new Date(pickValue).getTime(), 'picked date')}>Save</button>
              <button className="chip" onClick={() => setPanel(null)}>Cancel</button>
            </span>
          ) : (
            <button className="chip" onClick={() => setPanel('pick')}>Pick date</button>
          )}
        </div>
      )}

      {panel === 'done' && (
        <div className="fu-done-panel">
          <textarea className="form-input" rows={2} placeholder="What happened on the call? (optional)" value={notes} onChange={e => setNotes(e.target.value)} />
          <div className="fu-step">
            <div className="fu-step-label">Next follow-up</div>
            <div className="fu-chips" style={{ padding: 0, border: 0 }}>
              {quick.map(q => {
                const active = nextLabel === q.label
                return <button key={q.label} className={`chip ${active ? 'active' : ''}`} onClick={() => { setNext(q.at()); setNextLabel(q.label); setCloseReason('') }}>{q.label}</button>
              })}
              <input type="datetime-local" className={`tb-select ${nextLabel === 'pick' ? 'picked' : ''}`} value={pickValue}
                onChange={e => { setPickValue(e.target.value); const t = new Date(e.target.value).getTime(); if (t) { setNext(t); setNextLabel('pick'); setCloseReason('') } }}
                aria-label="Pick next follow-up date" />
            </div>
          </div>
          <div className="fu-step">
            <div className="fu-step-label">or close the lead</div>
            <select className="tb-select" value={closeReason} onChange={e => { setCloseReason(e.target.value); if (e.target.value) { setNext(0); setNextLabel('') } }} aria-label="Reason for closing">
              <option value="">Choose a reason...</option>
              {CLOSE_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="fu-done-foot">
            <span className="lt-muted">{canSave ? (closeReason ? `Lead will be closed: ${closeReason}` : `Next follow-up: ${shortDate(next)}, ${formatTime(next)}`) : 'Set the next follow-up or close the lead to save'}</span>
            <button className="send-btn" disabled={!canSave || busy} onClick={submitDone}>{busy ? 'Saving...' : 'Save'}</button>
          </div>
        </div>
      )}
    </div>
  )
}

const FollowUpsView = memo(function FollowUpsView({ leads, allLeads, settings, me, defaultMine, onSelectLead, onSaveLead }: {
  leads: Lead[]; allLeads: Lead[]; settings: Settings; me: string; defaultMine: boolean
  onSelectLead: (id: string) => void; onSaveLead: (l: Lead) => Promise<void> | void
}) {
  const [tab, setTab] = useState<'queue' | 'overdue' | 'today' | 'upcoming' | 'none' | 'bydate'>('queue')
  const [mine, setMine] = useState(defaultMine)
  const [day, setDay] = useState(() => startOfDay(Date.now()))
  const [limit, setLimit] = useState(40)
  useEffect(() => { setLimit(40) }, [tab, mine])

  const excluded = ['Enrolled', 'Closed', 'Dead']
  const now = Date.now()
  const todayStart = startOfDay(now)
  const todayEnd = todayStart + DAY

  const scope = leads.filter(l => !excluded.includes(l.stage) && (!mine || (l.assignedTo || '').trim() === me))
  const byDueAsc = (a: Lead, b: Lead) => a.followUpAt - b.followUpAt
  const lists = {
    queue: [
      ...scope.filter(l => l.followUpAt > 0 && l.followUpAt < now && l.followUpAt >= now - 2 * DAY).sort(byDueAsc),
      ...scope.filter(l => l.followUpAt >= now && l.followUpAt < todayEnd).sort(byDueAsc),
    ],
    overdue: scope.filter(l => l.followUpAt > 0 && l.followUpAt < now).sort((a, b) => b.followUpAt - a.followUpAt),
    today: scope.filter(l => l.followUpAt >= todayStart && l.followUpAt < todayEnd).sort(byDueAsc),
    upcoming: scope.filter(l => l.followUpAt >= todayEnd).sort(byDueAsc),
    none: scope.filter(l => !l.followUpAt).sort((a, b) => b.createdAt - a.createdAt),
    bydate: [] as Lead[],
  }
  const dayRows = useMemo(() => followUpsOnDay(allLeads, day), [allLeads, day])
  const dayScoped = dayRows.filter(r => !mine || r.owner === me)

  // Scorecard: done today = leads with a remark logged today by that person; due today = still due + done
  const score = useMemo(() => {
    const names = (settings.team || []).map(m => m.name.trim())
    const rows = names.map(name => {
      const done = new Set<string>()
      allLeads.forEach(l => (l.remarks || []).forEach(r => { if (r.date >= todayStart && (r.by || '').trim() === name) done.add(l.id) }))
      const stillDue = allLeads.filter(l => !excluded.includes(l.stage) && (l.assignedTo || '').trim() === name && l.followUpAt > 0 && l.followUpAt < todayEnd && l.followUpAt >= now - 2 * DAY && !done.has(l.id)).length
      return { name, done: done.size, due: stillDue + done.size }
    })
    return rows.filter(r => r.due > 0 || r.done > 0)
  }, [allLeads, settings.team, todayStart])

  const tabs: Array<{ key: typeof tab; label: string }> = [
    { key: 'queue', label: 'Calls today' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'today', label: 'Today' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'none', label: 'No follow-up' },
    { key: 'bydate', label: 'By date' },
  ]
  const list = lists[tab]

  return (
    <div className="fu-page">
      {score.length > 0 && (
        <div className="fu-score" aria-label="Done today out of due today, per counsellor">
          {score.map(r => (
            <div key={r.name} className="fu-score-item">
              <div className="fu-score-top"><span>{r.name}</span><b>{r.done}/{r.due}</b></div>
              <div className="fu-bar"><span style={{ width: `${r.due ? Math.min(100, Math.round(100 * r.done / r.due)) : 100}%` }} /></div>
            </div>
          ))}
        </div>
      )}

      <div className="fu-controls">
        <div className="fu-tabs" role="tablist">
          {tabs.map(t => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} className={`fu-tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}{t.key !== 'bydate' && <span className="fu-count">{lists[t.key].length}</span>}
            </button>
          ))}
        </div>
        <div className="fu-seg" role="group" aria-label="Whose follow-ups">
          <button className={mine ? 'active' : ''} onClick={() => setMine(true)}>Mine</button>
          <button className={!mine ? 'active' : ''} onClick={() => setMine(false)}>Everyone</button>
        </div>
      </div>

      {tab === 'queue' && <div className="fu-hint">Overdue from the last 48 hours first, then everything due later today.</div>}

      {tab === 'bydate' && <FollowUpDayView rows={dayScoped} day={day} setDay={setDay} onOpen={onSelectLead} />}

      {tab !== 'bydate' && <div className="fu-list">
        {list.slice(0, limit).map(lead => (
          <FollowUpRow key={lead.id} lead={lead} me={me} onOpen={() => onSelectLead(lead.id)} onSave={onSaveLead} />
        ))}
        {list.length === 0 && (
          <div className="bell-empty" style={{ textAlign: 'center', padding: '32px 16px' }}>
            {tab === 'queue' ? 'All caught up. No calls pending for today.' : 'Nothing here.'}
          </div>
        )}
        {list.length > limit && (
          <div style={{ textAlign: 'center', marginTop: '8px' }}>
            <button className="load-more-btn" onClick={() => setLimit(l => l + 40)}>Show more ({list.length - limit} remaining)</button>
          </div>
        )}
      </div>}
    </div>
  )
})

// ── Follow-ups "By date": what was due on a day, and what happened to it ──
type DayStatus = 'done' | 'moved' | 'pending' | 'missed'
type DayRow = { lead: Lead; owner: string; due: number; status: DayStatus; by: string; at: number; note: string }
/** History is exact from 10 Nov 2026 (follow-up times recorded on remarks); before that, a remark on the day counts as the follow-up. */
const FU_HISTORY_FROM = new Date('2026-11-10T00:00:00+05:30').getTime()

function followUpsOnDay(allLeads: Lead[], dayStart: number): DayRow[] {
  const dayEnd = dayStart + DAY
  const now = Date.now()
  const inDay = (t?: number) => !!t && t >= dayStart && t < dayEnd
  const rows: DayRow[] = []
  for (const l of allLeads) {
    const remarks = l.remarks || []
    const handled = remarks.filter(r => inDay(r.due))
    const moved = (l.conversations || []).filter(c => c.type === 'system' && inDay(c.due))
    const pendingNow = inDay(l.followUpAt) && !['Enrolled', 'Closed', 'Dead'].includes(l.stage)
    // Before exact history, a remark logged that day stands in for "the follow-up was done"
    const legacy = dayStart < FU_HISTORY_FROM ? remarks.filter(r => inDay(r.date) && !r.due) : []
    if (!handled.length && !moved.length && !pendingNow && !legacy.length) continue
    const owner = (l.assignedTo || 'Unassigned').trim()
    const doneBy = handled[0] || legacy[0]
    if (doneBy) {
      rows.push({ lead: l, owner, due: doneBy.due || doneBy.date, status: 'done', by: (doneBy.by || '').trim(), at: doneBy.date, note: doneBy.text })
    } else if (moved.length) {
      const m = moved[0]
      rows.push({ lead: l, owner, due: m.due!, status: 'moved', by: (m.by || '').trim(), at: m.timestamp, note: m.content })
    } else {
      // Still pending on that day: a remark logged on the day after the due time also counts as done
      const late = remarks.find(r => inDay(r.date) && r.date >= l.followUpAt - DAY)
      if (late) rows.push({ lead: l, owner, due: l.followUpAt, status: 'done', by: (late.by || '').trim(), at: late.date, note: late.text })
      else rows.push({ lead: l, owner, due: l.followUpAt, status: dayEnd <= now ? 'missed' : 'pending', by: '', at: 0, note: (remarks[remarks.length - 1]?.text) || l.followUpNote || '' })
    }
  }
  return rows.sort((a, b) => a.due - b.due)
}

function FollowUpDayView({ rows, day, setDay, onOpen }: { rows: DayRow[]; day: number; setDay: (d: number) => void; onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<'all' | DayStatus>('all')
  const today = startOfDay(Date.now())
  const ymd = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
  const isPast = day < today
  const isFuture = day > today
  const owners = Array.from(new Set(rows.map(r => r.owner))).sort()
  const count = (rs: DayRow[], st: DayStatus) => rs.filter(r => r.status === st).length
  const shown = filter === 'all' ? rows : rows.filter(r => r.status === filter)
  const LABEL: Record<DayStatus, string> = { done: 'Done', moved: 'Moved, no call', pending: 'Pending', missed: 'Not done' }
  const TONE: Record<DayStatus, string> = { done: 'var(--c-green)', moved: 'var(--c-orange)', pending: 'var(--text-secondary)', missed: 'var(--c-red)' }
  return (
    <div className="fu-day">
      <div className="fu-chips" style={{ border: 0, paddingLeft: 0 }}>
        {[['Yesterday', today - DAY], ['Today', today], ['Tomorrow', today + DAY]].map(([label, t]) => (
          <button key={label as string} className={`chip ${day === t ? 'active' : ''}`} onClick={() => setDay(t as number)}>{label as string}</button>
        ))}
        <input type="date" className="tb-select" value={ymd(day)} onChange={e => { if (e.target.value) setDay(startOfDay(new Date(e.target.value + 'T00:00:00').getTime())) }} aria-label="Pick a date" />
      </div>

      <div className="fu-day-summary" style={{ overflowX: 'auto' }}>
        <table className="leads-table" style={{ minWidth: 0 }}>
          <thead><tr><th>Counsellor</th><th>Due</th><th>{isFuture ? 'Already done' : 'Done'}</th><th>Moved, no call</th><th>{isPast ? 'Not done' : 'Pending'}</th></tr></thead>
          <tbody>
            {owners.map(o => {
              const rs = rows.filter(r => r.owner === o)
              return <tr key={o}><td>{o}</td><td>{rs.length}</td><td style={{ color: 'var(--c-green)', fontWeight: 600 }}>{count(rs, 'done')}</td><td>{count(rs, 'moved')}</td><td style={{ color: isPast ? 'var(--c-red)' : undefined, fontWeight: 600 }}>{count(rs, isPast ? 'missed' : 'pending')}</td></tr>
            })}
            {owners.length > 1 && <tr style={{ fontWeight: 700 }}><td>Total</td><td>{rows.length}</td><td>{count(rows, 'done')}</td><td>{count(rows, 'moved')}</td><td>{count(rows, isPast ? 'missed' : 'pending')}</td></tr>}
            {owners.length === 0 && <tr><td colSpan={5} className="lt-muted">No follow-ups on this date.</td></tr>}
          </tbody>
        </table>
      </div>
      {day < FU_HISTORY_FROM && <div className="fu-hint">Before 10 Nov the CRM did not record which follow-up a call was for, so these numbers are approximate: any remark logged that day counts as done.</div>}

      {rows.length > 0 && (
        <div className="fu-chips" style={{ border: 0, paddingLeft: 0 }}>
          {(['all', 'done', 'moved', isPast ? 'missed' : 'pending'] as const).map(f => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? `All ${rows.length}` : `${LABEL[f]} ${count(rows, f)}`}
            </button>
          ))}
        </div>
      )}

      <div className="fu-list">
        {shown.map(r => (
          <div key={r.lead.id + r.status} className="fu-row" onClick={() => onOpen(r.lead.id)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') onOpen(r.lead.id) }} style={{ cursor: 'pointer' }}>
            <div className="fu-main">
              <div className="fu-info">
                <div className="fu-name-line">
                  <span className="lt-name">{r.lead.name || 'No name'}</span>
                  <span className="stage-pill" style={{ background: STAGE_COLORS[r.lead.stage] || '#DADDE3' }}>{r.lead.stage}</span>
                </div>
                <div className="lt-sub">{[r.lead.phone, r.owner, `due ${formatTime(r.due)}`].filter(Boolean).join(' · ')}</div>
                {r.note && <div className="fu-note">{r.note}</div>}
              </div>
              <div className="fu-side">
                <span className="fu-due" style={{ color: TONE[r.status], fontWeight: 600 }}>{LABEL[r.status]}</span>
                {r.at > 0 && <span className="lt-muted" style={{ fontSize: 12 }}>{[r.by, `${shortDate(r.at)}, ${formatTime(r.at)}`].filter(Boolean).join(' · ')}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// TEAM ACTIVITY VIEW
// ═══════════════════════════════════════════════════════════
const TeamActivityView = memo(function TeamActivityView({ leads, settings, onSelectLead }: { leads: Lead[]; settings: Settings; onSelectLead: (id: string) => void }) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  })
  const [expandedMember, setExpandedMember] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<string>('remarks')

  // Get start and end of selected date in ms
  const dayStart = new Date(selectedDate + 'T00:00:00').getTime()
  const dayEnd = new Date(selectedDate + 'T23:59:59').getTime()

  // Get all team member names from settings + any assignedTo values in leads
  const teamNames = useMemo(() => {
    const names = new Set<string>()
    settings.team?.forEach(m => names.add(m.name))
    leads.forEach(l => { if (l.assignedTo) names.add(l.assignedTo) })
    names.delete('')
    return Array.from(names).sort()
  }, [leads, settings])

  // Compute per-member stats
  const memberStats = useMemo(() => {
    return teamNames.map(name => {
      const memberLeads = leads.filter(l => l.assignedTo === name)

      // Remarks added on selected date
      const remarksToday = memberLeads.flatMap(l =>
        (l.remarks || []).filter(r => r.date >= dayStart && r.date <= dayEnd).map(r => ({ ...r, leadName: l.name, leadId: l.id }))
      )

      // Conversations logged on selected date
      const convsToday = memberLeads.flatMap(l =>
        (l.conversations || []).filter(c => c.timestamp >= dayStart && c.timestamp <= dayEnd && c.type !== 'system' && !String(c.content || '').startsWith('[Auto')).map(c => ({ ...c, leadName: l.name, leadId: l.id }))
      )

      // Calls logged on selected date
      const callsToday = memberLeads.flatMap(l =>
        (l.callTranscripts || []).filter(c => c.date >= dayStart && c.date <= dayEnd).map(c => ({ ...c, leadName: l.name, leadId: l.id }))
      )

      // Messages sent on selected date
      const msgsToday = memberLeads.flatMap(l =>
        (l.sentMessages || []).filter(m => {
          const ts = m.sentAt || m.timestamp || 0
          return ts >= dayStart && ts <= dayEnd
        }).map(m => ({ ...m, leadName: l.name, leadId: l.id }))
      )

      // Follow-ups completed (leads where followUpAt was set/updated on selected date AND is in the future or today)
      const followUpsDone = memberLeads.filter(l => {
        // If any remark or conversation on this date mentions follow-up, or follow-up was set to a future date
        const hasActivityToday = (l.remarks || []).some(r => r.date >= dayStart && r.date <= dayEnd) ||
          (l.conversations || []).some(c => c.timestamp >= dayStart && c.timestamp <= dayEnd) ||
          (l.callTranscripts || []).some(c => c.date >= dayStart && c.date <= dayEnd)
        const hadOverdueFollowUp = l.followUpAt > 0 && l.followUpAt <= dayEnd
        return hasActivityToday && hadOverdueFollowUp
      })

      // Overdue follow-ups NOT acted on
      const followUpsPending = memberLeads.filter(l => {
        if (!l.followUpAt || l.followUpAt <= 0 || l.followUpAt > dayEnd) return false
        if (['Enrolled', 'Closed', 'Dead'].includes(l.stage)) return false
        const hasActivityToday = (l.remarks || []).some(r => r.date >= dayStart && r.date <= dayEnd) ||
          (l.conversations || []).some(c => c.timestamp >= dayStart && c.timestamp <= dayEnd) ||
          (l.callTranscripts || []).some(c => c.date >= dayStart && c.date <= dayEnd)
        return !hasActivityToday && l.followUpAt < dayEnd
      })

      const totalActivity = remarksToday.length + convsToday.length + callsToday.length + msgsToday.length

      return {
        name,
        totalLeads: memberLeads.length,
        remarksToday,
        convsToday,
        callsToday,
        msgsToday,
        followUpsDone,
        followUpsPending,
        totalActivity,
      }
    })
  }, [teamNames, leads, dayStart, dayEnd])

  // Unassigned leads with overdue follow-ups
  const unassignedOverdue = useMemo(() => {
    return leads.filter(l => !l.assignedTo && l.followUpAt > 0 && l.followUpAt < dayEnd && !['Enrolled', 'Closed', 'Dead'].includes(l.stage))
  }, [leads, dayEnd])

  const totalAllActivity = memberStats.reduce((s, m) => s + m.totalActivity, 0)
  const totalFollowUpsDone = memberStats.reduce((s, m) => s + m.followUpsDone.length, 0)
  const totalPending = memberStats.reduce((s, m) => s + m.followUpsPending.length, 0)

  return (
    <div className="leads-detail" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div className="section-title" style={{ margin: 0 }}>Team Activity</div>
        <input type="date" className="form-input" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          style={{ width: '160px', fontSize: '13px' }} />
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '20px' }}>
        <div style={{ background: 'var(--card-bg)', borderRadius: '10px', padding: '14px', textAlign: 'center', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Team Members</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--c-blue)', marginTop: '4px' }}>{teamNames.length}</div>
        </div>
        <div style={{ background: 'var(--card-bg)', borderRadius: '10px', padding: '14px', textAlign: 'center', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Activity</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--c-green)', marginTop: '4px' }}>{totalAllActivity}</div>
        </div>
        <div style={{ background: 'var(--card-bg)', borderRadius: '10px', padding: '14px', textAlign: 'center', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Follow-ups Done</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--c-orange)', marginTop: '4px' }}>{totalFollowUpsDone}</div>
        </div>
        <div style={{ background: 'var(--card-bg)', borderRadius: '10px', padding: '14px', textAlign: 'center', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Still Pending</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--c-red)', marginTop: '4px' }}>{totalPending}</div>
        </div>
      </div>

      {/* Per-member table */}
      <div style={{ background: 'var(--card-bg)', borderRadius: '10px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: 'var(--text-secondary)' }}>Counsellor</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Leads</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Remarks</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Calls</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Messages</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Conversations</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--c-green)' }}>FU Done</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--c-red)' }}>FU Pending</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {memberStats.map(m => (
              <React.Fragment key={m.name}>
                <tr
                  onClick={() => setExpandedMember(expandedMember === m.name ? null : m.name)}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--c-blue)' }}>
                    {expandedMember === m.name ? '▾' : '▸'} {m.name}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}>{m.totalLeads}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', color: m.remarksToday.length > 0 ? 'var(--c-green)' : 'var(--text-tertiary)' }}>
                    {m.remarksToday.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', color: m.callsToday.length > 0 ? 'var(--c-green)' : 'var(--text-tertiary)' }}>
                    {m.callsToday.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', color: m.msgsToday.length > 0 ? 'var(--c-green)' : 'var(--text-tertiary)' }}>
                    {m.msgsToday.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', color: m.convsToday.length > 0 ? 'var(--c-green)' : 'var(--text-tertiary)' }}>
                    {m.convsToday.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: m.followUpsDone.length > 0 ? 'var(--c-green)' : 'var(--text-tertiary)' }}>
                    {m.followUpsDone.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: m.followUpsPending.length > 0 ? 'var(--c-red)' : 'var(--text-tertiary)' }}>
                    {m.followUpsPending.length}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 700, color: m.totalActivity > 0 ? 'var(--c-orange)' : 'var(--text-tertiary)' }}>
                    {m.totalActivity}
                  </td>
                </tr>
                {expandedMember === m.name && (
                  <tr>
                    <td colSpan={9} style={{ padding: '0 14px 14px', background: 'rgba(255,255,255,0.02)' }}>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '10px', marginBottom: '10px' }}>
                        {[
                          { key: 'remarks', label: `Remarks (${m.remarksToday.length})` },
                          { key: 'calls', label: `Calls (${m.callsToday.length})` },
                          { key: 'convs', label: `Conversations (${m.convsToday.length})` },
                          { key: 'msgs', label: `Messages (${m.msgsToday.length})` },
                          { key: 'fupending', label: `FU Pending (${m.followUpsPending.length})` },
                        ].map(t => (
                          <button key={t.key} className={`filter-option ${detailTab === t.key ? 'active' : ''}`}
                            onClick={(e) => { e.stopPropagation(); setDetailTab(t.key) }}
                            style={{ fontSize: '11px' }}>{t.label}</button>
                        ))}
                      </div>
                      <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        {detailTab === 'remarks' && (m.remarksToday.length > 0 ? m.remarksToday.map((r, i) => (
                          <div key={i} onClick={(e) => { e.stopPropagation(); onSelectLead((r as any).leadId) }}
                            style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--card-bg)', marginBottom: '6px', cursor: 'pointer', fontSize: '12px', borderLeft: '3px solid var(--c-blue)' }}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>{(r as any).leadName}</div>
                            <div style={{ color: 'var(--text-secondary)' }}>{r.text}</div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '11px', marginTop: '2px' }}>{new Date(r.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        )) : <div style={{ color: 'var(--text-tertiary)', fontSize: '12px', padding: '8px' }}>No remarks on this date</div>)}

                        {detailTab === 'calls' && (m.callsToday.length > 0 ? m.callsToday.map((c, i) => (
                          <div key={i} onClick={(e) => { e.stopPropagation(); onSelectLead((c as any).leadId) }}
                            style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--card-bg)', marginBottom: '6px', cursor: 'pointer', fontSize: '12px', borderLeft: '3px solid var(--c-orange)' }}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>{(c as any).leadName}</div>
                            <div style={{ color: 'var(--text-secondary)' }}>{c.summary || 'No summary'}</div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '11px', marginTop: '2px' }}>{Math.round(c.duration / 60)} min · {new Date(c.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        )) : <div style={{ color: 'var(--text-tertiary)', fontSize: '12px', padding: '8px' }}>No calls on this date</div>)}

                        {detailTab === 'convs' && (m.convsToday.length > 0 ? m.convsToday.map((c, i) => (
                          <div key={i} onClick={(e) => { e.stopPropagation(); onSelectLead((c as any).leadId) }}
                            style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--card-bg)', marginBottom: '6px', cursor: 'pointer', fontSize: '12px', borderLeft: `3px solid ${c.type === 'outgoing' ? 'var(--c-green)' : '#2196f3'}` }}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>{(c as any).leadName} <span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>· {c.channel} · {c.type}</span></div>
                            <div style={{ color: 'var(--text-secondary)' }}>{c.content.substring(0, 120)}{c.content.length > 120 ? '...' : ''}</div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '11px', marginTop: '2px' }}>{new Date(c.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        )) : <div style={{ color: 'var(--text-tertiary)', fontSize: '12px', padding: '8px' }}>No conversations on this date</div>)}

                        {detailTab === 'msgs' && (m.msgsToday.length > 0 ? m.msgsToday.map((msg, i) => (
                          <div key={i} onClick={(e) => { e.stopPropagation(); onSelectLead((msg as any).leadId) }}
                            style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--card-bg)', marginBottom: '6px', cursor: 'pointer', fontSize: '12px', borderLeft: '3px solid #9c27b0' }}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>{(msg as any).leadName} <span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>· {msg.channel}</span></div>
                            <div style={{ color: 'var(--text-secondary)' }}>{msg.label || msg.day}</div>
                          </div>
                        )) : <div style={{ color: 'var(--text-tertiary)', fontSize: '12px', padding: '8px' }}>No messages on this date</div>)}

                        {detailTab === 'fupending' && (m.followUpsPending.length > 0 ? m.followUpsPending.map(l => (
                          <div key={l.id} onClick={(e) => { e.stopPropagation(); onSelectLead(l.id) }}
                            style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--card-bg)', marginBottom: '6px', cursor: 'pointer', fontSize: '12px', borderLeft: '3px solid var(--c-red)' }}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>{l.name} <span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>· {l.stage}</span></div>
                            <div style={{ color: 'var(--text-secondary)' }}>{l.followUpNote || 'No note'}</div>
                            <div style={{ color: 'var(--c-red)', fontSize: '11px', marginTop: '2px' }}>Due: {formatDate(l.followUpAt)} · {l.phone}</div>
                          </div>
                        )) : <div style={{ color: 'var(--text-tertiary)', fontSize: '12px', padding: '8px' }}>All follow-ups done!</div>)}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Unassigned overdue */}
      {unassignedOverdue.length > 0 && (
        <div style={{ marginTop: '16px', background: 'var(--card-bg)', borderRadius: '10px', padding: '14px', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--c-orange)', marginBottom: '8px' }}>Unassigned Leads with Overdue Follow-ups ({unassignedOverdue.length})</div>
          {unassignedOverdue.slice(0, 10).map(l => (
            <div key={l.id} onClick={() => onSelectLead(l.id)}
              style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,152,0,0.06)', marginBottom: '4px', cursor: 'pointer', fontSize: '12px' }}>
              <span style={{ fontWeight: 600 }}>{l.name}</span> · {l.phone} · {l.stage} · Due: {formatDate(l.followUpAt)}
            </div>
          ))}
          {unassignedOverdue.length > 10 && <div style={{ color: 'var(--text-tertiary)', fontSize: '11px', marginTop: '4px' }}>+{unassignedOverdue.length - 10} more</div>}
        </div>
      )}
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// COMMS AI VIEW
// ═══════════════════════════════════════════════════════════
function MessagesView({ lead, message, onChangeStudent, onPick, onSendMessage, onSendEmail, onMessageChange, tools, notify }: {
  lead: Lead | null; message: string; onChangeStudent: () => void; onPick: (key: string) => void; onSendMessage: (channel: string) => void
  onSendEmail: (subject: string) => Promise<void>; onMessageChange: (m: string) => void
  tools: CrmTools; notify: (message: string, type?: string) => void
}) {
  const [active, setActive] = useState('')
  const [channel, setChannel] = useState<'WhatsApp' | 'Email'>('WhatsApp')
  const [tone, setTone] = useState('friendly')
  const [extra, setExtra] = useState('')
  const [subject, setSubject] = useState('')
  const [busy, setBusy] = useState('')
  const current = useRef('')
  current.current = lead?.id ?? ''
  useEffect(() => { setActive(''); setExtra(''); setSubject(''); onMessageChange('') }, [lead?.id])

  const write = async () => {
    if (!lead) return
    setBusy('write')
    try {
      const written = await tools.assist({ task: 'message', leadId: lead.id, channel, purpose: active, tone, extra })
      if (current.current !== lead.id) return // another student is open now
      onMessageChange(written.text ?? '')
      if (written.subject) setSubject(written.subject)
    } catch (error) { notify(error instanceof Error ? error.message : 'Please try again', 'error') }
    finally { setBusy('') }
  }

  return (
    <div className="leads-detail">
      <div className="section-title">Messages</div>
      {!lead ? (
        <div style={{ color: 'var(--text-tertiary)' }}>Pick a student from the list to write to them.</div>
      ) : (
        <>
          <div style={{ padding: '10px 12px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            <strong>{lead.name}</strong> · {lead.exam} {lead.examYear} · {lead.stage}{lead.centre && ` · ${lead.centre}`}
            <button className="msg-change" onClick={onChangeStudent}>Change student</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
            {(['WhatsApp', 'Email'] as const).map(c => (
              <button key={c} className={`filter-option ${channel === c ? 'active' : ''}`} onClick={() => setChannel(c)}>{c}</button>
            ))}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>What is this message for?</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {MESSAGE_TYPES.map(t => (
              <button key={t.key} className={`filter-option ${active === t.key ? 'active' : ''}`} onClick={() => { setActive(t.key); if (!subject) setSubject(`${lead.exam || DEFAULT_EXAM} at CLATutor`); onPick(t.key) }}>{t.label}</button>
            ))}
          </div>
          {active && (
            <>
              <div className="ai-row">
                <select className="form-input" aria-label="Tone" value={tone} onChange={e => setTone(e.target.value)}>
                  <option value="friendly">Friendly</option><option value="formal">Formal</option><option value="short">Short</option><option value="Hinglish">Hinglish</option>
                </select>
                <input className="form-input" aria-label="Anything to add" placeholder="Anything to add? (optional)" value={extra} onChange={e => setExtra(e.target.value)} />
                <button className="lead-action-btn" disabled={!!busy} onClick={write}>{busy === 'write' ? 'Writing...' : 'Write with AI'}</button>
              </div>
              {channel === 'Email' && <input className="form-input" aria-label="Subject" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} style={{ width: '100%', marginBottom: '8px' }} />}
              <textarea className="form-input" aria-label="Message" value={message} onChange={e => onMessageChange(e.target.value)} rows={channel === 'Email' ? 13 : 9} style={{ width: '100%', fontFamily: 'inherit', lineHeight: 1.55 }} />
              <div className="output-buttons">
                {channel === 'WhatsApp'
                  ? <button className="send-btn" onClick={() => onSendMessage('whatsapp')}>Open in WhatsApp</button>
                  : <>
                    <button className="send-btn" disabled={!!busy || !subject.trim() || !message.trim()} onClick={async () => { setBusy('send'); await onSendEmail(subject); setBusy('') }}>{busy === 'send' ? 'Sending...' : 'Send email'}</button>
                    <button className="copy-btn" onClick={() => onSendMessage('email')}>Open in my email app</button>
                  </>}
                <button className="copy-btn" onClick={() => navigator.clipboard.writeText(message)}>Copy</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// ANALYTICS VIEW
// ═══════════════════════════════════════════════════════════
const AnalyticsView = memo(function AnalyticsView({ leads, settings }: { leads: Lead[]; settings: Settings }) {
  const [analyticsDateFilter, setAnalyticsDateFilter] = useState('all')
  const [analyticsDateFrom, setAnalyticsDateFrom] = useState('')
  const [analyticsDateTo, setAnalyticsDateTo] = useState('')

  // Filter leads by date
  const filtered = useMemo(() => {
    if (analyticsDateFilter === 'all') return leads
    let result = [...leads]
    if (analyticsDateFilter === 'custom') {
      if (analyticsDateFrom) {
        const from = new Date(analyticsDateFrom).getTime()
        result = result.filter(l => l.createdAt >= from)
      }
      if (analyticsDateTo) {
        const to = new Date(analyticsDateTo).getTime() + 86400000
        result = result.filter(l => l.createdAt <= to)
      }
    } else {
      const now = new Date()
      let cutoff = 0
      if (analyticsDateFilter === 'today') cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      else if (analyticsDateFilter === 'week') cutoff = Date.now() - 7 * 86400000
      else if (analyticsDateFilter === 'month') cutoff = Date.now() - 30 * 86400000
      else if (analyticsDateFilter === '3months') cutoff = Date.now() - 90 * 86400000
      result = result.filter(l => l.createdAt >= cutoff)
    }
    return result
  }, [leads, analyticsDateFilter, analyticsDateFrom, analyticsDateTo])

  const dateLabel = analyticsDateFilter === 'all' ? 'All time' : analyticsDateFilter === 'today' ? 'Today' : analyticsDateFilter === 'week' ? 'This week' : analyticsDateFilter === 'month' ? 'Last 30 days' : analyticsDateFilter === '3months' ? 'Last 90 days' : analyticsDateFrom || analyticsDateTo ? `${analyticsDateFrom || '...'} → ${analyticsDateTo || '...'}` : 'Custom range'

  // Stage distribution
  const stageCounts = STAGES.map(s => ({ stage: s, count: filtered.filter(l => l.stage === s).length }))
  const maxStageCount = Math.max(...stageCounts.map(s => s.count), 1)

  // Source performance
  const sourceCounts: Record<string, { total: number; enrolled: number }> = {}
  filtered.forEach(l => {
    if (!sourceCounts[l.source]) sourceCounts[l.source] = { total: 0, enrolled: 0 }
    sourceCounts[l.source].total++
    if (l.stage === 'Enrolled') sourceCounts[l.source].enrolled++
  })
  const sourceData = Object.entries(sourceCounts).sort((a, b) => b[1].total - a[1].total)

  // Team performance
  const teamCounts: Record<string, { total: number; enrolled: number }> = {}
  filtered.forEach(l => {
    const assignee = l.assignedTo || 'Unassigned'
    if (!teamCounts[assignee]) teamCounts[assignee] = { total: 0, enrolled: 0 }
    teamCounts[assignee].total++
    if (l.stage === 'Enrolled') teamCounts[assignee].enrolled++
  })

  // Exam year distribution
  const examYearCounts: Record<string, { total: number; enrolled: number }> = {}
  filtered.forEach(l => {
    const yr = l.examYear || 'Not Set'
    if (!examYearCounts[yr]) examYearCounts[yr] = { total: 0, enrolled: 0 }
    examYearCounts[yr].total++
    if (l.stage === 'Enrolled') examYearCounts[yr].enrolled++
  })
  const examYearData = Object.entries(examYearCounts).sort((a, b) => a[0].localeCompare(b[0]))
  const maxExamYear = Math.max(...examYearData.map(([, d]) => d.total), 1)

  // State-wise distribution
  const stateCounts: Record<string, { total: number; enrolled: number }> = {}
  filtered.forEach(l => {
    const st = l.state || 'Not Set'
    if (!stateCounts[st]) stateCounts[st] = { total: 0, enrolled: 0 }
    stateCounts[st].total++
    if (l.stage === 'Enrolled') stateCounts[st].enrolled++
  })
  const stateData = Object.entries(stateCounts).sort((a, b) => b[1].total - a[1].total)
  const maxState = Math.max(...stateData.map(([, d]) => d.total), 1)

  // Conversion rate
  const totalLeads = filtered.length
  const enrolledLeads = filtered.filter(l => l.stage === 'Enrolled').length
  const conversionRate = totalLeads > 0 ? ((enrolledLeads / totalLeads) * 100).toFixed(1) : '0'

  // Weekly trend (last 8 weeks)
  const weeklyData: { week: string; count: number }[] = []
  for (let i = 7; i >= 0; i--) {
    const weekStart = Date.now() - (i + 1) * 7 * 86400000
    const weekEnd = Date.now() - i * 7 * 86400000
    const count = filtered.filter(l => l.createdAt >= weekStart && l.createdAt < weekEnd).length
    weeklyData.push({ week: `W-${i}`, count })
  }
  const maxWeekly = Math.max(...weeklyData.map(w => w.count), 1)

  return (
    <div className="leads-detail" style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
        <div className="section-title" style={{ marginBottom: 0 }}>Analytics & Reports</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {[{ key: 'all', label: 'All' }, { key: 'today', label: 'Today' }, { key: 'week', label: 'Week' }, { key: 'month', label: '30d' }, { key: '3months', label: '90d' }, { key: 'custom', label: 'Custom' }].map(df => (
              <button key={df.key} className={`filter-option ${analyticsDateFilter === df.key ? 'active' : ''}`} onClick={() => { setAnalyticsDateFilter(df.key); if (df.key !== 'custom') { setAnalyticsDateFrom(''); setAnalyticsDateTo('') } }}
                style={{ fontSize: '11px', padding: '3px 8px' }}>
                {df.label}
              </button>
            ))}
          </div>
          {analyticsDateFilter === 'custom' && (
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>From</label>
              <input type="date" className="form-input" value={analyticsDateFrom} onChange={e => setAnalyticsDateFrom(e.target.value)} style={{ padding: '3px 6px', fontSize: '11px', width: '130px' }} />
              <label style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>To</label>
              <input type="date" className="form-input" value={analyticsDateTo} onChange={e => setAnalyticsDateTo(e.target.value)} style={{ padding: '3px 6px', fontSize: '11px', width: '130px' }} />
              {(analyticsDateFrom || analyticsDateTo) && (
                <button className="filter-option" onClick={() => { setAnalyticsDateFrom(''); setAnalyticsDateTo('') }} style={{ fontSize: '10px', padding: '2px 6px' }}>Clear</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="stats-row">
        <div className="stat-card"><div className="stat-label">Total Leads</div><div className="stat-value">{totalLeads}</div>{analyticsDateFilter !== 'all' && <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>{dateLabel}</div>}</div>
        <div className="stat-card"><div className="stat-label">Enrolled</div><div className="stat-value">{enrolledLeads}</div></div>
        <div className="stat-card"><div className="stat-label">Conversion</div><div className="stat-value">{conversionRate}%</div></div>
      </div>

      {/* Pipeline Chart */}
      <div className="pipeline-section">
        <div className="section-title">Pipeline Distribution</div>
        {stageCounts.map(({ stage, count }) => (
          <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '140px', fontSize: '12px', textAlign: 'right' }}>{stage}</div>
            <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '4px', height: '24px', position: 'relative' }}>
              <div style={{
                width: `${(count / maxStageCount) * 100}%`, height: '100%', borderRadius: '4px',
                background: STAGE_COLORS[stage] || '#666', minWidth: count > 0 ? '20px' : '0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#000', fontWeight: 600
              }}>{count > 0 ? count : ''}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Trend */}
      <div className="pipeline-section">
        <div className="section-title">Weekly New Leads (last 8 weeks)</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '100px', padding: '8px 0' }}>
          {weeklyData.map((w, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: '10px', marginBottom: '2px' }}>{w.count}</div>
              <div style={{
                width: '100%', background: 'var(--c-green)', borderRadius: '3px 3px 0 0',
                height: `${(w.count / maxWeekly) * 80}px`, minHeight: w.count > 0 ? '4px' : '0'
              }} />
              <div style={{ fontSize: '9px', color: 'var(--text-tertiary)', marginTop: '2px' }}>{w.week}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Source Performance */}
      <div className="pipeline-section">
        <div className="section-title">Source Performance</div>
        <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
          <thead><tr style={{ borderBottom: '1px solid var(--border)' }}>
            <th style={{ textAlign: 'left', padding: '6px' }}>Source</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Total</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Enrolled</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Conv %</th>
          </tr></thead>
          <tbody>{sourceData.map(([src, data]) => (
            <tr key={src} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '6px' }}>{src}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.total}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.enrolled}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.total > 0 ? ((data.enrolled / data.total) * 100).toFixed(0) : 0}%</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* Team Performance */}
      <div className="pipeline-section">
        <div className="section-title">Team Performance</div>
        <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
          <thead><tr style={{ borderBottom: '1px solid var(--border)' }}>
            <th style={{ textAlign: 'left', padding: '6px' }}>Member</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Leads</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Enrolled</th>
            <th style={{ textAlign: 'right', padding: '6px' }}>Conv %</th>
          </tr></thead>
          <tbody>{Object.entries(teamCounts).sort((a, b) => b[1].total - a[1].total).map(([member, data]) => (
            <tr key={member} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '6px' }}>{member}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.total}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.enrolled}</td>
              <td style={{ textAlign: 'right', padding: '6px' }}>{data.total > 0 ? ((data.enrolled / data.total) * 100).toFixed(0) : 0}%</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* Exam Year Breakdown */}
      <div className="pipeline-section">
        <div className="section-title">Exam Year Breakdown</div>
        {examYearData.map(([yr, data]) => (
          <div key={yr} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '100px', fontSize: '12px', textAlign: 'right' }}>{yr}</div>
            <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '4px', height: '24px', position: 'relative' }}>
              <div style={{
                width: `${(data.total / maxExamYear) * 100}%`, height: '100%', borderRadius: '4px',
                background: 'var(--c-blue)', minWidth: data.total > 0 ? '20px' : '0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#000', fontWeight: 600
              }}>{data.total > 0 ? data.total : ''}</div>
            </div>
            <div style={{ width: '80px', fontSize: '11px', color: 'var(--text-tertiary)', textAlign: 'right' }}>
              {data.enrolled} enrolled ({data.total > 0 ? ((data.enrolled / data.total) * 100).toFixed(0) : 0}%)
            </div>
          </div>
        ))}
      </div>

      {/* State-wise Enquiries vs Enrollments */}
      <div className="pipeline-section">
        <div className="section-title">State-wise Enquiries vs Enrollments</div>
        {stateData.length === 0 ? (
          <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>No data yet — add State when creating leads</div>
        ) : (
          stateData.map(([st, data]) => (
            <div key={st} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <div style={{ width: '140px', fontSize: '12px', textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{st}</div>
              <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '4px', height: '24px', position: 'relative' }}>
                {/* Enquiries bar (full width) */}
                <div style={{
                  width: `${(data.total / maxState) * 100}%`, height: '100%', borderRadius: '4px',
                  background: 'var(--c-blue)', minWidth: data.total > 0 ? '20px' : '0',
                  position: 'absolute', top: 0, left: 0,
                }} />
                {/* Enrolled bar (overlay, darker) */}
                {data.enrolled > 0 && (
                  <div style={{
                    width: `${(data.enrolled / maxState) * 100}%`, height: '100%', borderRadius: '4px',
                    background: 'var(--c-green)', minWidth: '12px',
                    position: 'absolute', top: 0, left: 0,
                  }} />
                )}
                <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#000', fontWeight: 600 }}>
                  {data.total}
                </div>
              </div>
              <div style={{ width: '90px', fontSize: '11px', color: 'var(--text-tertiary)', textAlign: 'right' }}>
                {data.enrolled > 0 ? <span style={{ color: 'var(--c-green)' }}>{data.enrolled} enrolled</span> : '0 enrolled'}
              </div>
            </div>
          ))
        )}
        {stateData.length > 0 && (
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '11px', color: 'var(--text-tertiary)' }}>
            <span><span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: 'var(--c-blue)', marginRight: '4px', verticalAlign: 'middle' }} />Enquiries</span>
            <span><span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: 'var(--c-green)', marginRight: '4px', verticalAlign: 'middle' }} />Enrolled</span>
          </div>
        )}
      </div>
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// GHOST / ZOMBIE LEADS VIEW
// ═══════════════════════════════════════════════════════════
const GhostLeadsView = memo(function GhostLeadsView({ leads, onSelectLead, onResurrect, onBulkResurrect }: {
  leads: Lead[]; onSelectLead: (id: string) => void
  onResurrect: (lead: Lead) => void; onBulkResurrect: (leads: Lead[]) => void
}) {
  const [resurrecting, setResurrecting] = useState<Set<string>>(new Set())

  // Ghost leads: no response for 14+ days, not enrolled
  const ghostLeads = leads.filter(l => {
    if (FINAL_STAGES.includes(l.stage)) return false
    const lastActivity = Math.max(l.followUpAt || 0, l.createdAt || 0, l.lastZombieAt || 0)
    return daysSince(lastActivity) >= 14
  }).sort((a, b) => {
    const aLast = Math.max(a.followUpAt || 0, a.createdAt || 0, a.lastZombieAt || 0)
    const bLast = Math.max(b.followUpAt || 0, b.createdAt || 0, b.lastZombieAt || 0)
    return aLast - bLast // oldest first
  })

  // Zombie leads: previously resurrected
  const zombieLeads = leads.filter(l => l.zombieResurrected && l.stage !== 'Enrolled')

  // Leads that went cold fast (within 7 days of creation, no engagement)
  const coldFast = leads.filter(l => {
    if (FINAL_STAGES.includes(l.stage)) return false
    const daysSinceCreation = daysSince(l.createdAt)
    return daysSinceCreation >= 7 && daysSinceCreation < 14 &&
      (l.conversations?.length || 0) === 0 && (l.sentMessages?.length || 0) <= 1
  })

  const stats = {
    total: ghostLeads.length,
    zombies: zombieLeads.length,
    coldFast: coldFast.length,
    avgDaysSilent: ghostLeads.length > 0
      ? Math.round(ghostLeads.reduce((sum, l) => sum + daysSince(Math.max(l.followUpAt || 0, l.createdAt || 0, l.lastZombieAt || 0)), 0) / ghostLeads.length)
      : 0,
  }

  const handleResurrect = async (lead: Lead) => {
    setResurrecting(prev => new Set([...prev, lead.id]))
    await onResurrect(lead)
    setResurrecting(prev => { const next = new Set(prev); next.delete(lead.id); return next })
  }

  const renderLeadCard = (lead: Lead, showResurrect = true) => {
    const lastActivity = Math.max(lead.followUpAt || 0, lead.createdAt || 0, lead.lastZombieAt || 0)
    const silentDays = daysSince(lastActivity)

    return (
      <div key={lead.id} style={{ padding: '12px', background: 'var(--card-bg)', borderRadius: '8px', marginBottom: '8px', borderLeft: `3px solid ${silentDays > 30 ? 'var(--c-red)' : silentDays > 21 ? 'var(--c-orange)' : 'var(--c-yellow)'}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ cursor: 'pointer' }} onClick={() => onSelectLead(lead.id)}>
            <div style={{ fontWeight: 600, fontSize: '14px' }}>{lead.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
              {lead.phone} | {lead.email} | {lead.city || 'N/A'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
              Stage: {lead.stage} | Source: {lead.source}
            </div>
            <div style={{ fontSize: '11px', color: silentDays > 30 ? 'var(--c-red)' : 'var(--c-orange)', marginTop: '4px', fontWeight: 600 }}>
              Silent for {silentDays} days
              {lead.zombieAttempts > 0 && ` | ${lead.zombieAttempts} win-back attempt${lead.zombieAttempts > 1 ? 's' : ''}`}
            </div>
          </div>
          {showResurrect && (
            <button
              className="lead-action-btn"
              onClick={() => handleResurrect(lead)}
              disabled={resurrecting.has(lead.id)}
              style={{ fontSize: '11px', whiteSpace: 'nowrap', background: resurrecting.has(lead.id) ? 'var(--border)' : 'var(--accent)', color: resurrecting.has(lead.id) ? 'var(--text)' : 'var(--on-accent)' }}
            >
              {resurrecting.has(lead.id) ? 'Adding...' : 'Win back'}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="leads-detail" style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div className="section-title" style={{ margin: 0 }}>Gone quiet</div>
        {ghostLeads.length > 0 && (
          <button className="lead-action-btn" onClick={() => onBulkResurrect(ghostLeads)} style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
            Win back all ({ghostLeads.length})
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card"><div className="stat-label">Gone quiet</div><div className="stat-value" style={{ color: 'var(--c-red)' }}>{stats.total}</div><div className="stat-subtext">14+ days silent</div></div>
        <div className="stat-card"><div className="stat-label">Win-backs tried</div><div className="stat-value" style={{ color: 'var(--c-orange)' }}>{stats.zombies}</div><div className="stat-subtext">Contacted again</div></div>
        <div className="stat-card"><div className="stat-label">Going Cold</div><div className="stat-value" style={{ color: 'var(--c-yellow)' }}>{stats.coldFast}</div><div className="stat-subtext">7-14 days, no engagement</div></div>
        <div className="stat-card"><div className="stat-label">Avg Silent Days</div><div className="stat-value">{stats.avgDaysSilent}</div><div className="stat-subtext">Leads gone quiet</div></div>
      </div>

      {/* Going Cold - Warning Section */}
      {coldFast.length > 0 && (
        <div className="pipeline-section" style={{ borderLeft: '3px solid var(--c-yellow)' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-yellow)', marginBottom: '8px' }}>
            Going Cold ({coldFast.length}) - call them this week
          </div>
          {coldFast.slice(0, 5).map(lead => renderLeadCard(lead, true))}
          {coldFast.length > 5 && <div style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>+ {coldFast.length - 5} more</div>}
        </div>
      )}

      {/* Gone quiet */}
      <div className="pipeline-section">
        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-red)', marginBottom: '8px' }}>
          Gone quiet ({ghostLeads.length}) - No activity for 14+ days
        </div>
        {ghostLeads.length > 0 ? (
          ghostLeads.map(lead => renderLeadCard(lead))
        ) : (
          <div style={{ color: 'var(--text-tertiary)', fontSize: '13px', padding: '12px' }}>
            Nobody has gone quiet. Every lead has recent activity.
          </div>
        )}
      </div>

      {/* Win-backs tried */}
      {zombieLeads.length > 0 && (
        <div className="pipeline-section">
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-orange)', marginBottom: '8px' }}>
            Win-back history ({zombieLeads.length}) - contacted again
          </div>
          {zombieLeads.map(lead => renderLeadCard(lead, false))}
        </div>
      )}
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// SETTINGS VIEW
// ═══════════════════════════════════════════════════════════
const SettingsView = memo(function SettingsView({ settings, onSaveSettings, leads, tools, onChanged, notify }: {
  settings: Settings; onSaveSettings: (s: Settings) => void
  leads: Lead[]; tools: CrmTools; onChanged: () => Promise<void>; notify: (message: string, type?: string) => void
}) {
  const [localSettings, setLocalSettings] = useState(settings)
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberBranch, setNewMemberBranch] = useState('')
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newMemberRole, setNewMemberRole] = useState<'admin' | 'member'>('member')
  const [newSource, setNewSource] = useState('')

  useEffect(() => {
    setLocalSettings(settings)
  }, [settings])

  return (
    <div className="leads-detail">
      <div className="leads-head">
        <div className="section-title" style={{ margin: 0 }}>Settings</div>
        <button className="send-btn" onClick={() => onSaveSettings(localSettings)}>Save settings</button>
      </div>

      <div className="pipeline-section">
        <div className="section-title">Team Members</div>
        {localSettings.team?.map((member, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <span style={{ fontWeight: 600 }}>{member.name}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginLeft: '8px' }}>({member.branch})</span>
              {member.email && <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginLeft: '8px' }}>{member.email}</span>}
              {member.role && <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', marginLeft: '8px', background: member.role === 'admin' ? 'var(--brand-yellow)' : 'var(--bg-tertiary)', color: member.role === 'admin' ? '#000' : 'var(--text)' }}>{member.role}</span>}
            </div>
            <button style={{ background: 'none', border: 'none', color: 'var(--c-red)', cursor: 'pointer' }} onClick={() => {
              const updated = { ...localSettings, team: localSettings.team.filter((_, i) => i !== idx) }
              setLocalSettings(updated)
            }}>Remove</button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
          <input type="text" className="form-input" placeholder="Name" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} style={{ flex: 1, minWidth: '120px' }} />
          <input type="text" className="form-input" placeholder="Centre" value={newMemberBranch} onChange={e => setNewMemberBranch(e.target.value)} style={{ flex: 1, minWidth: '100px' }} />
          <input type="email" className="form-input" placeholder="Email (for login)" value={newMemberEmail} onChange={e => setNewMemberEmail(e.target.value)} style={{ flex: 1, minWidth: '150px' }} />
          <select className="form-input" value={newMemberRole} onChange={e => setNewMemberRole(e.target.value as 'admin' | 'member')} style={{ width: '100px' }}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <button className="lead-action-btn" onClick={() => {
            if (!newMemberName) return
            setLocalSettings({ ...localSettings, team: [...(localSettings.team || []), { name: newMemberName, branch: newMemberBranch || 'HQ', email: newMemberEmail, role: newMemberRole }] })
            setNewMemberName('')
            setNewMemberBranch('')
            setNewMemberEmail('')
            setNewMemberRole('member')
          }}>Add</button>
        </div>
      </div>

      <div className="pipeline-section">
        <div className="section-title">New enquiries</div>
        <p className="fup-explain">Each new enquiry from the website or an ad gets a first call time: 15 minutes later between 9 am and 8 pm, otherwise 10 am. If a Closed or Dead student enquires again, they reopen as a New Lead.</p>
        <label style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', fontSize: '13px' }}>
          Give them to
          <select className="form-input" value={localSettings.defaultAssignee} onChange={e => setLocalSettings({ ...localSettings, defaultAssignee: e.target.value })} style={{ width: '280px' }}>
            <option value="">Nobody, anyone can take them</option>
            {localSettings.team?.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
          </select>
        </label>
      </div>

      <div className="pipeline-section">
        <div className="section-title">Lead Sources</div>
        <div className="filter-options">
          {localSettings.sources?.map((source, idx) => (
            <div key={source} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px' }}>
              <span>{source}</span>
              <button style={{ background: 'none', border: 'none', color: 'var(--c-red)', cursor: 'pointer', fontSize: '12px' }} onClick={() => {
                setLocalSettings({ ...localSettings, sources: localSettings.sources.filter((_, i) => i !== idx) })
              }}>x</button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <input type="text" className="form-input" placeholder="e.g. Instagram, YouTube" value={newSource} onChange={e => setNewSource(e.target.value)} style={{ flex: 1 }} onKeyDown={e => {
            if (e.key === 'Enter' && newSource.trim()) {
              setLocalSettings({ ...localSettings, sources: [...(localSettings.sources || []), newSource.trim()] })
              setNewSource('')
            }
          }} />
          <button className="lead-action-btn" onClick={() => {
            if (!newSource.trim()) return
            setLocalSettings({ ...localSettings, sources: [...(localSettings.sources || []), newSource.trim()] })
            setNewSource('')
          }}>Add</button>
        </div>
      </div>

      <AdForms inboundKey={settings.inboundKey} notify={notify} />
      <Duplicates leads={leads} tools={tools} onChanged={onChanged} notify={notify} />
    </div>
  )
})

// ═══════════════════════════════════════════════════════════
// MODAL: ADD/EDIT LEAD (EXPANDED)
// ═══════════════════════════════════════════════════════════
function AddLeadModal({ lead, settings, onClose, onSave, onFormChange, formData }: {
  lead?: Lead | null; settings: Settings; onClose: () => void; onSave: () => void; onFormChange: (d: Partial<Lead>) => void; formData: Partial<Lead>
}) {
  const isEdit = !!lead

  return (
    <div className="modal active">
      <div className="modal-content" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div>{isEdit ? 'Edit Lead' : 'Add New Lead'}</div>
          <button className="modal-close" onClick={onClose}>x</button>
        </div>
        <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '12px' }}>
            <div className="form-group">
              <div className="form-label">Name</div>
              <input type="text" value={formData.name || ''} onChange={e => onFormChange({ ...formData, name: e.target.value })} className="form-input" placeholder="Full name" />
            </div>
            <div className="form-group">
              <div className="form-label">Phone *</div>
              <input type="tel" value={formData.phone || ''} onChange={e => onFormChange({ ...formData, phone: e.target.value })} className="form-input" placeholder="10-digit number" />
            </div>
            <div className="form-group">
              <div className="form-label">Email</div>
              <input type="email" value={formData.email || ''} onChange={e => onFormChange({ ...formData, email: e.target.value })} className="form-input" placeholder="Email" />
            </div>
            <div className="form-group">
              <div className="form-label">City</div>
              <input type="text" value={formData.city || ''} onChange={e => onFormChange({ ...formData, city: e.target.value })} className="form-input" placeholder="City" />
            </div>
            <div className="form-group">
              <div className="form-label">State <span style={{fontSize:'0.7rem',opacity:0.6}}>(auto from city)</span></div>
              <select className="form-input" value={formData.state || detectStateFromCity(formData.city || '')} onChange={e => onFormChange({ ...formData, state: e.target.value })}>
                <option value="">{detectStateFromCity(formData.city || '') || 'Auto-detect / Select'}</option>
                {['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu & Kashmir','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Chandigarh','Ladakh','Puducherry'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Parent</div>
              <input type="text" value={formData.parent || ''} onChange={e => onFormChange({ ...formData, parent: e.target.value })} className="form-input" placeholder="Parent name" />
            </div>
            <div className="form-group">
              <div className="form-label">Target exam</div>
              <select className="form-input" value={formData.exam || DEFAULT_EXAM} onChange={e => onFormChange({ ...formData, exam: e.target.value })}>
                {EXAMS.map(x => <option key={x} value={x}>{x}</option>)}
                {formData.exam && !EXAMS.includes(formData.exam) && <option value={formData.exam}>{formData.exam}</option>}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Centre</div>
              <select className="form-input" value={formData.centre || ''} onChange={e => onFormChange({ ...formData, centre: e.target.value })}>
                <option value="">Select</option>{CENTRES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Class / Year</div>
              <select className="form-input" value={formData.class || ''} onChange={e => onFormChange({ ...formData, class: e.target.value })}>
                <option value="">Select</option><option value="10th">10th</option><option value="11th">11th</option><option value="12th">12th</option>
                <option value="12th Pass">12th Pass</option><option value="Dropper">Dropper</option>
                <option value="Graduate">Graduate</option>
                {/* The website's own wording, such as "Class 12" */}
                {formData.class && !['10th', '11th', '12th', '12th Pass', 'Dropper', 'Graduate'].includes(formData.class) && <option value={formData.class}>{formData.class}</option>}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Source *</div>
              <select className="form-input" value={formData.source || ''} onChange={e => onFormChange({ ...formData, source: e.target.value })}>
                <option value="">Select source</option>
                {(settings.sources || DEFAULT_SOURCES).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
                {/* Keep an old lead's source visible when editing, even if it is no longer in Settings */}
                {formData.source && !(settings.sources || []).includes(formData.source) && (
                  <option value={formData.source}>{formData.source}</option>
                )}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Stage</div>
              <select className="form-input" value={formData.stage || 'New Lead'} onChange={e => onFormChange({ ...formData, stage: e.target.value })}>
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Exam Year</div>
              <select className="form-input" value={formData.examYear || ''} onChange={e => onFormChange({ ...formData, examYear: e.target.value })}>
                <option value="">Select</option>{EXAM_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="form-group">
              <div className="form-label">Assigned To</div>
              <select className="form-input" value={formData.assignedTo || ''} onChange={e => onFormChange({ ...formData, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {settings.team?.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
              </select>
            </div>
          </div>
          {/* Notes field removed — use Remarks on the lead detail view instead */}
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          <button className="modal-btn primary" onClick={onSave}>{isEdit ? 'Update' : 'Add'} Lead</button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// MODAL: ENROLL
// ═══════════════════════════════════════════════════════════
function EnrollModal({ lead, onClose, onEnroll }: { lead: Lead; onClose: () => void; onEnroll: (fee: number, link: string) => void }) {
  const [fee, setFee] = useState(lead.feeAmount || 0)
  const [link, setLink] = useState(lead.paymentLink || '')

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-header"><div>Enroll: {lead.name}</div><button className="modal-close" onClick={onClose}>x</button></div>
        <div className="modal-body">
          <div className="form-group">
            <div className="form-label">Fee Amount (Rs.)</div>
            <input type="number" value={fee} onChange={e => setFee(Number(e.target.value))} className="form-input" placeholder="e.g. 25000" />
          </div>
          <div className="form-group">
            <div className="form-label">Payment Link (optional)</div>
            <input type="text" value={link} onChange={e => setLink(e.target.value)} className="form-input" placeholder="https://..." />
          </div>
          <div style={{ padding: '8px', background: 'rgba(76,175,80,0.1)', borderRadius: '8px', fontSize: '13px', color: 'var(--c-green)' }}>
            This will move {lead.name} to "Enrolled" stage and record enrollment date.
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          <button className="modal-btn primary" onClick={() => onEnroll(fee, link)}>Confirm Enrollment</button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// MODAL: ADD SOURCE
// ═══════════════════════════════════════════════════════════
function AddSourceModal({ settings, onClose, onSave }: { settings: Settings; onClose: () => void; onSave: (source: string) => void }) {
  const [source, setSource] = useState('')

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-header"><div>Add Lead Source</div><button className="modal-close" onClick={onClose}>x</button></div>
        <div className="modal-body">
          <div className="form-group">
            <div className="form-label">Source Name</div>
            <input type="text" value={source} onChange={e => setSource(e.target.value)} className="form-input" placeholder="e.g. Instagram, YouTube" />
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            Current sources: {settings.sources?.join(', ')}
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          <button className="modal-btn primary" onClick={() => { if (source.trim()) onSave(source.trim()) }}>Add Source</button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// MODAL: CALL ASSISTANT
// ═══════════════════════════════════════════════════════════
function CallAssistantModal({ lead, onClose, onSaveTranscript }: {
  lead: Lead; onClose: () => void; onSaveTranscript: (t: CallTranscript) => void
}) {
  const [duration, setDuration] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')
  const [emotions, setEmotions] = useState('')
  const [objections, setObjections] = useState<string[]>([])

  const exam = `${lead.exam || DEFAULT_EXAM}${lead.examYear ? ` ${lead.examYear}` : ''}`
  const callScript = `CALL SCRIPT FOR: ${lead.name}
---
1. GREETING: "Hi ${lead.name}, this is [your name] from CLATutor, Bangalore. Is this a good time for five minutes?"

2. WHY THEY ENQUIRED: "You asked us about ${exam}. What made you look at law?"

3. FIND OUT:
   - "Which NLUs do you have in mind?"
   - "Have you started preparing, or taken a mock yet?"
   - "Which section worries you most: English, GK, Legal, Logical or Quant?"
   - "What do your school timings look like?"

4. HOW WE HELP:
   - "CLATutor has taught law entrance students since 2008."
   - "We have centres in Jayanagar, Malleswaram, Yelahanka, Indiranagar and Whitefield, and online classes."
   - "You can meet a senior faculty member for free career counselling, by appointment."

5. IF THEY HESITATE:
   - Fees: explain what the course includes first, then the fee and how it can be paid.
   - Time: ask for their school timetable and match a batch to it.
   - Self-study: ask how they review their mocks, and offer to go through one with them.
   - Parents: offer a call with the parent and a faculty member.

6. NEXT STEP: "Shall I book your counselling session this week? Which day suits you?"${lead.parent ? `

7. PARENT: "Could ${lead.parent} join us for that session?"` : ''}`

  return (
    <div className="modal active">
      <div className="modal-content" style={{ maxWidth: '700px' }}>
        <div className="modal-header"><div>Call Assistant: {lead.name}</div><button className="modal-close" onClick={onClose}>x</button></div>
        <div className="modal-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
          <div style={{ background: 'var(--card-bg)', padding: '12px', borderRadius: '8px', fontSize: '12px', whiteSpace: 'pre-wrap', marginBottom: '12px', maxHeight: '200px', overflowY: 'auto' }}>
            {callScript}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '12px' }}>
            <div className="form-group">
              <div className="form-label">Call Duration (minutes)</div>
              <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} className="form-input" placeholder="Minutes" />
            </div>
            <div className="form-group">
              <div className="form-label">Emotions Detected</div>
              <input type="text" value={emotions} onChange={e => setEmotions(e.target.value)} className="form-input" placeholder="e.g. interested, hesitant" />
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">Objections Raised</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {OBJECTIONS.map(obj => (
                <button key={obj.key}
                  className={`filter-option ${objections.includes(obj.key) ? 'active' : ''}`}
                  onClick={() => setObjections(prev => prev.includes(obj.key) ? prev.filter(o => o !== obj.key) : [...prev, obj.key])}
                >
                  {obj.icon} {obj.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">Call Summary</div>
            <textarea value={summary} onChange={e => setSummary(e.target.value)} className="form-input" rows={2} placeholder="Brief summary of the call..." />
          </div>

          <div className="form-group">
            <div className="form-label">Transcript / Key Notes</div>
            <textarea value={transcript} onChange={e => setTranscript(e.target.value)} className="form-input" rows={4} placeholder="Paste call transcript or type key notes..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          <button className="modal-btn primary" onClick={() => {
            onSaveTranscript({
              date: Date.now(), duration,
              transcript, summary,
              emotions: emotions.split(',').map(e => e.trim()).filter(Boolean),
              objections,
              extractedFields: {},
            })
          }}>Save Call Log</button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// MODAL: BULK SEQUENCE
// ═══════════════════════════════════════════════════════════

function BulkActionsModal({ count, settings, onClose, onChangeStage, onDelete, onAssign, onEmail }: {
  count: number; settings: Settings; onClose: () => void; onChangeStage: (s: string) => void
  onDelete?: () => void; onAssign: (a: string) => void; onEmail?: () => void
}) {
  const [selectedStage, setSelectedStage] = useState('')
  const [selectedAssignee, setSelectedAssignee] = useState('')

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-header"><div>Bulk Actions ({count} selected)</div><button className="modal-close" onClick={onClose}>x</button></div>
        <div className="modal-body">
          <div className="form-group">
            <div className="form-label">Change Stage</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <select className="form-input" value={selectedStage} onChange={e => setSelectedStage(e.target.value)} style={{ flex: 1 }}>
                <option value="">Select stage</option>
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button className="lead-action-btn" onClick={() => { if (selectedStage) { onChangeStage(selectedStage); onClose() } }}>Apply</button>
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">Assign To</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <select className="form-input" value={selectedAssignee} onChange={e => setSelectedAssignee(e.target.value)} style={{ flex: 1 }}>
                <option value="">Select member</option>
                {settings.team?.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
              </select>
              <button className="lead-action-btn" onClick={() => { if (selectedAssignee) { onAssign(selectedAssignee); onClose() } }}>Apply</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            {onEmail && <button className="lead-action-btn" onClick={() => { onEmail(); onClose() }}>Email them</button>}
            {onDelete && <button className="lead-action-btn" style={{ background: 'var(--c-red)' }} onClick={() => { onDelete(); onClose() }}>Delete Selected</button>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// MODAL: CSV IMPORT
// ═══════════════════════════════════════════════════════════
function CSVImportModal({ onClose, onImport, onFileSelect }: {
  onClose: () => void; onImport: () => void; onFileSelect: (file: File) => void
}) {
  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-header"><div>Import CSV</div><button className="modal-close" onClick={onClose}>x</button></div>
        <div className="modal-body">
          <div className="form-group">
            <div className="form-label">Select CSV file</div>
            <input type="file" accept=".csv" onChange={e => { if (e.target.files?.[0]) onFileSelect(e.target.files[0]) }} className="form-input" />
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
            CSV should have columns: Name, Phone, Email, Exam, Class, City, Centre, Source, Parent, Stage, Notes.
            Duplicates (by phone or email) will be automatically skipped.
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          <button className="modal-btn primary" onClick={onImport}>Import</button>
        </div>
      </div>
    </div>
  )
}
