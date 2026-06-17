export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical'
export type TicketCategory =
  | 'account'
  | 'email'
  | 'device'
  | 'network'
  | 'printer'
  | 'mobile'
  | 'm365'
  | 'intune'
  | 'defender'
  | 'other'

export interface Ticket {
  id: number
  title: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  submitter: string
  assigned_to: string
  ai_classification: string | null
  troubleshoot_steps: string | null
  resolution: string | null
  created_at: string
  updated_at: string
  resolved_at: string | null
}

export interface KnowledgeArticle {
  id: number
  title: string
  category: TicketCategory
  content: string
  tags: string | null
  source_ticket_id: number | null
  views: number
  helpful: number
  created_at: string
  updated_at: string
}

export interface DailyReport {
  id: number
  date: string
  content: string
  created_at: string
}

export interface AIClassification {
  category: TicketCategory
  priority: TicketPriority
  reasoning: string
  estimated_time: string
}

export interface TroubleshootStep {
  step: number
  title: string
  description: string
  command?: string
  expected_result?: string
}

export interface Stats {
  total_tickets: number
  open_tickets: number
  resolved_today: number
  avg_resolution_hours: number
  top_categories: { category: string; count: number }[]
}
