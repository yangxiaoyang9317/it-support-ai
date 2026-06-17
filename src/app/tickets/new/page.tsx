'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Sparkles, Loader2, CheckCircle2, Laptop } from 'lucide-react'
import { PriorityBadge, CategoryBadge } from '@/components/Badges'

const CATEGORIES = ['account','email','device','network','printer','mobile','m365','intune','defender','other']
const PRIORITIES = ['low','medium','high','critical']

interface AIResult { category: string; priority: string; reasoning: string; estimated_time: string }
interface Asset { id: number; name: string; type: string; brand: string; model: string; assigned_to: string }

function NewTicketForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const presetAsset = searchParams.get('asset')

  const [form, setForm] = useState({
    title: '', description: '', category: '', priority: '',
    submitter: '', assigned_to: '', asset_id: presetAsset || ''
  })
  const [aiResult, setAiResult] = useState<AIResult | null>(null)
  const [assets, setAssets] = useState<Asset[]>([])
  const [classifying, setClassifying] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/assets').then(r => r.json()).then(d => setAssets(d))
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const classify = async () => {
    if (!form.title || !form.description) { setError('Please enter title and description first'); return }
    setClassifying(true); setError('')
    try {
      const res = await fetch('/api/ai/classify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, description: form.description })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setAiResult(data)
      setForm(f => ({ ...f, category: data.category, priority: data.priority }))
    } catch (e) { setError(`AI classification failed: ${e}`) }
    finally { setClassifying(false) }
  }

  const submit = async () => {
    if (!form.title || !form.description) { setError('Title and description are required'); return }
    setSaving(true); setError('')
    try {
      const body = { ...form, asset_id: form.asset_id ? parseInt(form.asset_id) : null }
      const res = await fetch('/api/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      router.push(`/tickets/${data.id}`)
    } catch (e) { setError(`Failed to create ticket: ${e}`); setSaving(false) }
  }

  const [saving, setSaving] = useState(false)
  const selectedAsset = assets.find(a => a.id === parseInt(form.asset_id))

  return (
    <div className="p-8 max-w-3xl bg-slate-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/tickets" className="text-gray-400 hover:text-gray-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold text-gray-900">New Ticket</h1>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Issue Title *</label>
          <input value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Word cached credentials expired"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={5}
            placeholder="Describe the issue in detail. Include error messages, affected devices, and what was already tried."
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>

        {/* AI Classify */}
        <button onClick={classify} disabled={classifying || !form.title || !form.description}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 disabled:text-gray-400 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
          {classifying ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {classifying ? 'AI is analysing...' : 'Auto-Classify with AI'}
        </button>

        {aiResult && (
          <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={16} className="text-violet-600" />
              <p className="text-sm font-semibold text-violet-800">AI Classification Result</p>
            </div>
            <div className="flex gap-3 mb-2">
              <CategoryBadge category={aiResult.category} />
              <PriorityBadge priority={aiResult.priority} />
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Est. {aiResult.estimated_time}</span>
            </div>
            <p className="text-xs text-violet-700 mt-2">{aiResult.reasoning}</p>
          </div>
        )}

        {/* Category & Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c === 'm365' ? 'M365' : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select value={form.priority} onChange={e => set('priority', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select priority</option>
              {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Submitter & Assignee */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Submitter</label>
            <input value={form.submitter} onChange={e => set('submitter', e.target.value)}
              placeholder="user@company.com"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
            <input value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)}
              placeholder="IT Support"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        {/* Link Device */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Link to Device (optional)</label>
          <select value={form.asset_id} onChange={e => set('asset_id', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">No device linked</option>
            {assets.filter(a => ['laptop','desktop','mobile'].includes(a.type)).map(a => (
              <option key={a.id} value={a.id}>{a.name} — {a.brand} {a.model} ({a.assigned_to || 'Unassigned'})</option>
            ))}
          </select>
          {selectedAsset && (
            <div className="mt-2 flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 text-xs text-blue-700">
              <Laptop size={13} />
              Linked: {selectedAsset.name} · {selectedAsset.brand} {selectedAsset.model}
            </div>
          )}
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="flex gap-3 pt-2">
          <button onClick={submit} disabled={saving || submitting}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">
            {(saving || submitting) && <Loader2 size={16} className="animate-spin" />}
            {saving || submitting ? 'Creating...' : 'Create Ticket'}
          </button>
          <Link href="/tickets" className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function NewTicketPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Loading...</div>}>
      <NewTicketForm />
    </Suspense>
  )
}
