'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Monitor, Laptop, Smartphone, Printer, Package, Filter, Wifi, WifiOff, HelpCircle } from 'lucide-react'
import { formatDistanceToNow, differenceInDays } from 'date-fns'
import clsx from 'clsx'

interface Asset {
  id: number
  name: string
  type: string
  brand: string
  model: string
  serial_number: string
  asset_tag: string
  status: string
  assigned_to: string
  department: string
  location: string
  warranty_expiry: string | null
  lifecycle_stage: string
  intune_status: string | null
  defender_status: string | null
  last_sync: string | null
  created_at: string
}

const TYPE_ICON: Record<string, React.ElementType> = {
  laptop: Laptop, desktop: Monitor, mobile: Smartphone,
  monitor: Monitor, printer: Printer, dock: Package, other: Package,
}

const TYPE_COLORS: Record<string, string> = {
  laptop: 'bg-blue-100 text-blue-700',
  desktop: 'bg-indigo-100 text-indigo-700',
  mobile: 'bg-pink-100 text-pink-700',
  monitor: 'bg-cyan-100 text-cyan-700',
  printer: 'bg-lime-100 text-lime-700',
  dock: 'bg-orange-100 text-orange-700',
  other: 'bg-gray-100 text-gray-600',
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-500',
  in_repair: 'bg-amber-100 text-amber-700',
  retired: 'bg-red-100 text-red-600',
  lost: 'bg-red-100 text-red-700',
}

const LIFECYCLE_COLORS: Record<string, string> = {
  new: 'text-blue-600',
  active: 'text-green-600',
  aging: 'text-amber-600',
  end_of_life: 'text-red-600',
}

const TYPES = ['all','laptop','desktop','mobile','monitor','printer','dock','other']
const STATUSES = ['all','active','inactive','in_repair','retired','lost']

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    setLoading(true)
    const p = new URLSearchParams()
    if (type !== 'all') p.set('type', type)
    if (status !== 'all') p.set('status', status)
    if (search) p.set('search', search)
    fetch(`/api/assets?${p}`).then(r => r.json()).then(d => { setAssets(d); setLoading(false) })
  }, [type, status])

  const filtered = assets.filter(a =>
    !search || a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.assigned_to.toLowerCase().includes(search.toLowerCase()) ||
    a.model.toLowerCase().includes(search.toLowerCase()) ||
    a.serial_number.toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total: assets.length,
    active: assets.filter(a => a.status === 'active').length,
    inRepair: assets.filter(a => a.status === 'in_repair').length,
    warrantyExpiring: assets.filter(a => {
      if (!a.warranty_expiry) return false
      return differenceInDays(new Date(a.warranty_expiry), new Date()) <= 90
    }).length,
    nonCompliant: assets.filter(a => a.intune_status === 'non_compliant').length,
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asset Management</h1>
          <p className="text-gray-400 text-sm mt-1">Centralised IT asset inventory</p>
        </div>
        <Link href="/assets/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Add Asset
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total Assets', value: stats.total, color: 'text-gray-800', bg: 'bg-white' },
          { label: 'Active', value: stats.active, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'In Repair', value: stats.inRepair, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Non-Compliant', value: stats.nonCompliant, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Warranty < 90d', value: stats.warrantyExpiring, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-100 shadow-sm p-4`}>
            <p className="text-xs text-gray-400 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, user, model, serial..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          <select value={type} onChange={e => setType(e.target.value)}
            className="border border-gray-200 rounded-xl text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500">
            {TYPES.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="border border-gray-200 rounded-xl text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500">
            {STATUSES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s === 'in_repair' ? 'In Repair' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <p className="text-sm text-gray-400 self-center">{filtered.length} assets</p>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package size={36} className="mx-auto mb-3 opacity-30" />
            <p>No assets found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {['Asset Tag','Type','Name / Model','Assigned To','Status','Intune','Warranty','Lifecycle'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(asset => {
                const Icon = TYPE_ICON[asset.type] || Package
                const warrantyDays = asset.warranty_expiry ? differenceInDays(new Date(asset.warranty_expiry), new Date()) : null
                const warrantyColor = warrantyDays === null ? 'text-gray-400' : warrantyDays < 0 ? 'text-red-600 font-medium' : warrantyDays < 90 ? 'text-amber-600 font-medium' : 'text-gray-600'

                return (
                  <tr key={asset.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-gray-500">{asset.asset_tag || '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full', TYPE_COLORS[asset.type] || TYPE_COLORS.other)}>
                        <Icon size={11} />
                        {asset.type.charAt(0).toUpperCase() + asset.type.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/assets/${asset.id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors block">
                        {asset.name}
                      </Link>
                      <p className="text-xs text-gray-400 mt-0.5">{asset.brand} {asset.model}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">{asset.assigned_to || <span className="text-gray-300">Unassigned</span>}</p>
                      {asset.department && <p className="text-xs text-gray-400">{asset.department}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', STATUS_COLORS[asset.status] || STATUS_COLORS.active)}>
                        {asset.status === 'in_repair' ? 'In Repair' : asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {asset.intune_status === 'compliant' && <span className="flex items-center gap-1 text-xs text-green-600"><Wifi size={12} /> Compliant</span>}
                      {asset.intune_status === 'non_compliant' && <span className="flex items-center gap-1 text-xs text-red-600 font-medium"><WifiOff size={12} /> Non-compliant</span>}
                      {(!asset.intune_status || asset.intune_status === 'unknown') && <span className="flex items-center gap-1 text-xs text-gray-400"><HelpCircle size={12} /> Unknown</span>}
                      {asset.last_sync && <p className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(new Date(asset.last_sync), { addSuffix: true })}</p>}
                    </td>
                    <td className={clsx('px-5 py-4 text-xs', warrantyColor)}>
                      {warrantyDays === null ? '—' : warrantyDays < 0 ? 'Expired' : `${warrantyDays}d left`}
                    </td>
                    <td className={clsx('px-5 py-4 text-xs font-medium capitalize', LIFECYCLE_COLORS[asset.lifecycle_stage] || 'text-gray-500')}>
                      {asset.lifecycle_stage.replace('_', ' ')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
