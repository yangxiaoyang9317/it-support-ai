'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2 } from 'lucide-react'

const TYPES = ['laptop','desktop','mobile','monitor','printer','dock','other']
const STATUSES = ['active','inactive','in_repair','retired','lost']
const LIFECYCLES = ['new','active','aging','end_of_life']

export default function NewAssetPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', type: 'laptop', brand: '', model: '', serial_number: '', asset_tag: '',
    status: 'active', assigned_to: '', department: '', location: '',
    purchase_date: '', warranty_expiry: '', lifecycle_stage: 'active', notes: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.name) { setError('Asset name is required'); return }
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/assets', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      router.push(`/assets/${data.id}`)
    } catch (e) {
      setError(String(e))
      setSaving(false)
    }
  }

  const field = (label: string, key: string, props?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        value={(form as Record<string, string>)[key]}
        onChange={e => set(key, e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        {...props}
      />
    </div>
  )

  return (
    <div className="p-8 max-w-3xl bg-slate-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/assets" className="text-gray-400 hover:text-gray-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold text-gray-900">Add New Asset</h1>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 space-y-6">
        {/* Identification */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Identification</h3>
          <div className="grid grid-cols-2 gap-4">
            {field('Asset Name *', 'name', { placeholder: 'e.g. LAPTOP-013' })}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            {field('Brand', 'brand', { placeholder: 'Apple / Dell / HP...' })}
            {field('Model', 'model', { placeholder: 'MacBook Pro 14" M3' })}
            {field('Serial Number', 'serial_number', { placeholder: 'C02XG1JXJG5H' })}
            {field('Asset Tag', 'asset_tag', { placeholder: 'IT-013' })}
          </div>
        </div>

        {/* Assignment */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Assignment</h3>
          <div className="grid grid-cols-2 gap-4">
            {field('Assigned To', 'assigned_to', { placeholder: 'user@company.com' })}
            {field('Department', 'department', { placeholder: 'IT / Finance / Marketing...' })}
            {field('Location', 'location', { placeholder: 'Level 2 / Server Room...' })}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUSES.map(s => <option key={s} value={s}>{s === 'in_repair' ? 'In Repair' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Lifecycle */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Lifecycle &amp; Warranty</h3>
          <div className="grid grid-cols-2 gap-4">
            {field('Purchase Date', 'purchase_date', { type: 'date' })}
            {field('Warranty Expiry', 'warranty_expiry', { type: 'date' })}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lifecycle Stage</label>
              <select value={form.lifecycle_stage} onChange={e => set('lifecycle_stage', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {LIFECYCLES.map(l => <option key={l} value={l}>{l === 'end_of_life' ? 'End of Life' : l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3}
            placeholder="Any additional notes..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="flex gap-3 pt-2">
          <button onClick={submit} disabled={saving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? 'Saving...' : 'Save Asset'}
          </button>
          <Link href="/assets" className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </div>
    </div>
  )
}
