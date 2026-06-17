'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Sparkles, BookOpen, CheckCircle2,
  Loader2, Copy, Check, AlertCircle, Laptop, Shield, Lock, Wifi, WifiOff
} from 'lucide-react'
import { PriorityBadge, StatusBadge, CategoryBadge } from '@/components/Badges'
import { formatDistanceToNow, format } from 'date-fns'
import clsx from 'clsx'

interface Ticket {
  id: number
  title: string
  description: string
  category: string
  priority: string
  status: string
  submitter: string
  assigned_to: string
  asset_id: number | null
  asset_name: string | null
  asset_type: string | null
  asset_brand: string | null
  asset_model: string | null
  asset_serial: string | null
  asset_status: string | null
  intune_status: string | null
  defender_status: string | null
  bitlocker_status: string | null
  os_version: string | null
  last_sync: string | null
  ai_classification: string | null
  troubleshoot_steps: string | null
  resolution: string | null
  created_at: string
  updated_at: string
  resolved_at: string | null
}

interface TroubleshootData {
  steps: { step: number; title: string; description: string; command?: string; expected_result?: string }[]
  root_causes: string[]
  escalation_notes: string
}

const STATUSES = ['open', 'in_progress', 'resolved', 'closed']
const PRIORITIES = ['low', 'medium', 'high', 'critical']

export default function TicketDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [troubleshoot, setTroubleshoot] = useState<TroubleshootData | null>(null)
  const [generating, setGenerating] = useState(false)
  const [savingArticle, setSavingArticle] = useState(false)
  const [articleSaved, setArticleSaved] = useState(false)
  const [resolution, setResolution] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)

  useEffect(() => {
    fetch(`/api/tickets/${id}`).then(r => r.json()).then(data => {
      setTicket(data)
      setResolution(data.resolution || '')
      setStatus(data.status)
      setPriority(data.priority)
      if (data.troubleshoot_steps) {
        try { setTroubleshoot(JSON.parse(data.troubleshoot_steps)) } catch {}
      }
      setLoading(false)
    })
  }, [id])

  const generateTroubleshoot = async () => {
    if (!ticket) return
    setGenerating(true)
    try {
      const res = await fetch('/api/ai/troubleshoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: ticket.title, description: ticket.description, category: ticket.category })
      })
      const data = await res.json()
      setTroubleshoot(data)
      await fetch(`/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ troubleshoot_steps: JSON.stringify(data) })
      })
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  const saveTicket = async () => {
    setSaving(true)
    const res = await fetch(`/api/tickets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, priority, resolution })
    })
    const updated = await res.json()
    setTicket(updated)
    setSaving(false)
  }

  const generateAndSaveArticle = async () => {
    if (!ticket || !resolution) return
    setSavingArticle(true)
    try {
      const articleRes = await fetch('/api/ai/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticket.id,
          title: ticket.title,
          description: ticket.description,
          category: ticket.category,
          resolution
        })
      })
      const article = await articleRes.json()
      await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...article, source_ticket_id: ticket.id })
      })
      setArticleSaved(true)
    } catch (e) {
      console.error(e)
    } finally {
      setSavingArticle(false)
    }
  }

  const copyCommand = (cmd: string, step: number) => {
    navigator.clipboard.writeText(cmd)
    setCopied(step)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )

  if (!ticket) return <div className="p-8 text-gray-500">Ticket not found.</div>

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/tickets" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Ticket #{ticket.id}</h1>
        <div className="flex items-center gap-2 ml-2">
          <CategoryBadge category={ticket.category} />
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 space-y-5">
          {/* Ticket detail */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{ticket.title}</h2>
            <p className="text-sm text-gray-500 mb-4">
              Submitted by {ticket.submitter || 'Unknown'} · {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
            </p>
            <div className="bg-slate-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {ticket.description}
            </div>
          </div>

          {/* Troubleshooting Steps */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">AI Troubleshooting Steps</h3>
              <button
                onClick={generateTroubleshoot}
                disabled={generating}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
              >
                {generating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                {generating ? 'Generating...' : troubleshoot ? 'Regenerate' : 'Generate Steps'}
              </button>
            </div>
            <div className="p-6">
              {!troubleshoot ? (
                <div className="text-center py-8 text-gray-400">
                  <Sparkles size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Click "Generate Steps" to get AI-powered troubleshooting guidance</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {troubleshoot.root_causes?.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                      <p className="text-xs font-semibold text-amber-800 mb-1.5">Possible Root Causes</p>
                      <ul className="space-y-0.5">
                        {troubleshoot.root_causes.map((cause, i) => (
                          <li key={i} className="text-xs text-amber-700 flex items-start gap-1.5">
                            <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                            {cause}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {troubleshoot.steps.map(step => (
                    <div key={step.step} className="flex gap-4">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {step.step}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{step.title}</p>
                        <p className="text-sm text-gray-600 mt-0.5">{step.description}</p>
                        {step.command && (
                          <div className="mt-2 bg-gray-900 rounded-lg p-3 flex items-center justify-between gap-3">
                            <code className="text-green-400 text-xs font-mono flex-1 break-all">{step.command}</code>
                            <button onClick={() => copyCommand(step.command!, step.step)} className="text-gray-400 hover:text-white transition-colors flex-shrink-0">
                              {copied === step.step ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                            </button>
                          </div>
                        )}
                        {step.expected_result && (
                          <p className="text-xs text-gray-400 mt-1.5 italic">Expected: {step.expected_result}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  {troubleshoot.escalation_notes && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-2">
                      <p className="text-xs font-semibold text-red-800 mb-1">Escalation Notes</p>
                      <p className="text-xs text-red-700">{troubleshoot.escalation_notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Resolution */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Resolution Notes</h3>
            <textarea
              value={resolution}
              onChange={e => setResolution(e.target.value)}
              rows={4}
              placeholder="Document how the issue was resolved..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
            />
            <div className="flex gap-2">
              <button
                onClick={saveTicket}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm px-4 py-2 rounded-lg transition-colors"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                Save Changes
              </button>
              <button
                onClick={generateAndSaveArticle}
                disabled={savingArticle || !resolution || articleSaved}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm px-4 py-2 rounded-lg transition-colors"
              >
                {savingArticle ? <Loader2 size={14} className="animate-spin" /> : articleSaved ? <CheckCircle2 size={14} /> : <BookOpen size={14} />}
                {articleSaved ? 'Saved to KB' : savingArticle ? 'Generating...' : 'Save to Knowledge Base'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Edit Status/Priority */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Ticket Details</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUSES.map(s => (
                    <option key={s} value={s}>{s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Assigned To</label>
                <p className="text-sm text-gray-700">{ticket.assigned_to || 'Unassigned'}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Created</label>
                <p className="text-sm text-gray-700">{format(new Date(ticket.created_at), 'PPp')}</p>
              </div>
              {ticket.resolved_at && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Resolved</label>
                  <p className="text-sm text-gray-700">{format(new Date(ticket.resolved_at), 'PPp')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Linked Device */}
          {ticket.asset_id && ticket.asset_name && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Laptop size={15} className="text-gray-400" />
                <h3 className="font-semibold text-gray-900">Linked Device</h3>
              </div>
              <Link href={`/assets/${ticket.asset_id}`} className="block hover:opacity-80 transition-opacity">
                <p className="text-sm font-semibold text-blue-600">{ticket.asset_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{ticket.asset_brand} {ticket.asset_model}</p>
                {ticket.asset_serial && <p className="text-xs text-gray-400 font-mono">{ticket.asset_serial}</p>}
              </Link>
              <div className="mt-3 space-y-1.5">
                {ticket.intune_status && (
                  <div className={clsx('flex items-center gap-1.5 text-xs font-medium', ticket.intune_status === 'compliant' ? 'text-green-600' : 'text-red-600')}>
                    {ticket.intune_status === 'compliant' ? <Wifi size={12} /> : <WifiOff size={12} />}
                    Intune: {ticket.intune_status}
                  </div>
                )}
                {ticket.defender_status && (
                  <div className={clsx('flex items-center gap-1.5 text-xs font-medium', ticket.defender_status === 'active' ? 'text-green-600' : 'text-amber-600')}>
                    <Shield size={12} /> Defender: {ticket.defender_status}
                  </div>
                )}
                {ticket.bitlocker_status && (
                  <div className={clsx('flex items-center gap-1.5 text-xs font-medium', ticket.bitlocker_status === 'enabled' ? 'text-green-600' : 'text-red-600')}>
                    <Lock size={12} /> BitLocker: {ticket.bitlocker_status}
                  </div>
                )}
                {ticket.os_version && <p className="text-xs text-gray-400">OS: {ticket.os_version}</p>}
                {ticket.last_sync && <p className="text-xs text-gray-400">Sync: {formatDistanceToNow(new Date(ticket.last_sync), { addSuffix: true })}</p>}
              </div>
            </div>
          )}

          {/* Quick KB Search */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Related Resources</h3>
            <Link
              href={`/knowledge?search=${encodeURIComponent(ticket.category)}`}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
            >
              <BookOpen size={14} />
              Search KB for "{ticket.category}" articles
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
