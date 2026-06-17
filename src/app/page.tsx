'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Ticket, BookOpen, CheckCircle2, Clock,
  AlertTriangle, TrendingUp, Plus, ArrowRight
} from 'lucide-react'
import { PriorityBadge, StatusBadge, CategoryBadge } from '@/components/Badges'
import { formatDistanceToNow } from 'date-fns'

interface Stats {
  total_tickets: number
  open_tickets: number
  in_progress_tickets: number
  resolved_today: number
  avg_resolution_hours: number
  top_categories: { category: string; count: number }[]
  recent_tickets: TicketRow[]
  knowledge_articles: number
}

interface TicketRow {
  id: number
  title: string
  category: string
  priority: string
  status: string
  submitter: string
  created_at: string
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(data => {
      setStats(data)
      setLoading(false)
    })
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )

  if (!stats) return null

  const statCards = [
    {
      label: 'Open Tickets',
      value: stats.open_tickets,
      icon: Ticket,
      bg: 'bg-blue-600',
      light: 'bg-blue-50',
      text: 'text-blue-600',
    },
    {
      label: 'In Progress',
      value: stats.in_progress_tickets,
      icon: Clock,
      bg: 'bg-violet-600',
      light: 'bg-violet-50',
      text: 'text-violet-600',
    },
    {
      label: 'Resolved Today',
      value: stats.resolved_today,
      icon: CheckCircle2,
      bg: 'bg-emerald-500',
      light: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
    {
      label: 'Avg. Resolution',
      value: `${stats.avg_resolution_hours}h`,
      icon: TrendingUp,
      bg: 'bg-amber-500',
      light: 'bg-amber-50',
      text: 'text-amber-600',
    },
  ]

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            {new Date().toLocaleDateString('en-AU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={16} />
          New Ticket
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
            <div className={`${card.bg} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
              <card.icon size={22} className="text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">{card.label}</p>
              <p className={`text-2xl font-bold ${card.text}`}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Recent Tickets */}
        <div className="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Tickets</h2>
            <Link href="/tickets" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recent_tickets.map(ticket => (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{ticket.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {ticket.submitter || 'Unknown'} · {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <CategoryBadge category={ticket.category} />
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Top Categories */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Top Issue Categories</h2>
            <div className="space-y-3">
              {stats.top_categories.map(({ category, count }) => {
                const pct = Math.round((count / stats.total_tickets) * 100)
                return (
                  <div key={category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize text-gray-700">{category === 'm365' ? 'M365' : category}</span>
                      <span className="text-gray-500">{count} tickets</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full">
                      <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { href: '/tickets/new', label: 'Create New Ticket', icon: Plus },
                { href: '/knowledge', label: `Knowledge Base (${stats.knowledge_articles} articles)`, icon: BookOpen },
                { href: '/reports', label: 'Generate Daily Report', icon: TrendingUp },
                { href: '/self-service', label: 'Employee Self-Service', icon: AlertTriangle },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 text-sm text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <Icon size={14} className="text-gray-400" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* AI Status */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-5 text-white">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <p className="text-sm font-semibold">AI Assistant Active</p>
            </div>
            <p className="text-xs text-blue-200 mb-3">
              Claude AI is ready to classify tickets, generate troubleshooting steps, and build knowledge articles.
            </p>
            <Link
              href="/self-service"
              className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg inline-block transition-colors"
            >
              Ask a question
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
