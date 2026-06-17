'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Wifi, WifiOff, Shield, ShieldOff, Lock, Unlock, Monitor, Laptop, Smartphone, Printer, Package, CheckCircle2, XCircle, Ticket } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { StatusBadge, PriorityBadge, CategoryBadge } from '@/components/Badges'
import clsx from 'clsx'

interface Asset {
  id: number; name: string; type: string; brand: string; model: string
  serial_number: string; asset_tag: string; status: string; assigned_to: string
  department: string; location: string; purchase_date: string | null
  warranty_expiry: string | null; lifecycle_stage: string; notes: string
  intune_status: string | null; defender_status: string | null
  bitlocker_status: string | null; os_version: string | null
  os_compliant: number; compliance_issues: string | null; last_sync: string | null
  tickets: { id: number; title: string; category: string; priority: string; status: string; created_at: string }[]
}

const TYPE_ICON: Record<string, React.ElementType> = {
  laptop: Laptop, desktop: Monitor, mobile: Smartphone, monitor: Monitor,
  printer: Printer, dock: Package, other: Package,
}

function CompliancePill({ status, label, good, bad }: { status: string | null; label: string; good: string; bad: string }) {
  const isGood = status === good
  const isBad = status === bad
  return (
    <div className={clsx('flex items-center gap-2 px-3 py-2 rounded-xl text-sm', isGood ? 'bg-green-50 text-green-700' : isBad ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-500')}>
      {isGood ? <CheckCircle2 size={15} /> : isBad ? <XCircle size={15} /> : <span className="w-3.5 h-3.5 rounded-full border-2 border-gray-400 inline-block" />}
      <span className="font-medium">{label}</span>
      <span className="text-xs opacity-75">{status || 'unknown'}</span>
    </div>
  )
}

export default function AssetDetailPage() {
  const { id } = useParams()
  const [asset, setAsset] = useState<Asset | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/assets/${id}`).then(r => r.json()).then(d => { setAsset(d); setLoading(false) })
  }, [id])

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>
  if (!asset) return <div className="p-8 text-gray-500">Asset not found.</div>

  const Icon = TYPE_ICON[asset.type] || Package
  const warrantyDays = asset.warranty_expiry ? differenceInDays(new Date(asset.warranty_expiry), new Date()) : null
  const issues = asset.compliance_issues ? JSON.parse(asset.compliance_issues) as string[] : []

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/assets" className="text-gray-400 hover:text-gray-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-xl font-bold text-gray-900">{asset.name}</h1>
        <span className="text-sm text-gray-400 font-mono">{asset.asset_tag}</span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          {/* Overview */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-5 mb-5">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                <Icon size={26} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{asset.brand} {asset.model}</h2>
                <p className="text-sm text-gray-400">S/N: {asset.serial_number || '—'}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              {[
                { label: 'Assigned To', value: asset.assigned_to || 'Unassigned' },
                { label: 'Department', value: asset.department || '—' },
                { label: 'Location', value: asset.location || '—' },
                { label: 'Status', value: asset.status === 'in_repair' ? 'In Repair' : asset.status.charAt(0).toUpperCase() + asset.status.slice(1) },
                { label: 'Lifecycle', value: asset.lifecycle_stage.replace('_', ' ') },
                { label: 'Purchase Date', value: asset.purchase_date ? format(new Date(asset.purchase_date), 'dd MMM yyyy') : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-gray-800 font-medium capitalize">{value}</p>
                </div>
              ))}
            </div>
            {asset.notes && <p className="mt-4 text-sm text-gray-500 bg-amber-50 border border-amber-100 rounded-xl p-3">{asset.notes}</p>}
          </div>

          {/* Compliance */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Device Compliance</h3>
              {asset.last_sync && <p className="text-xs text-gray-400">Last sync: {format(new Date(asset.last_sync), 'dd MMM yyyy HH:mm')}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <CompliancePill status={asset.intune_status} label="Intune" good="compliant" bad="non_compliant" />
              <CompliancePill status={asset.defender_status} label="Defender" good="active" bad="inactive" />
              <CompliancePill status={asset.bitlocker_status} label="BitLocker" good="enabled" bad="disabled" />
              <div className={clsx('flex items-center gap-2 px-3 py-2 rounded-xl text-sm', asset.os_compliant ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700')}>
                {asset.os_compliant ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                <span className="font-medium">OS Version</span>
                <span className="text-xs opacity-75">{asset.os_version || 'unknown'}</span>
              </div>
            </div>
            {issues.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-red-800 mb-2">Compliance Issues ({issues.length})</p>
                <ul className="space-y-1.5">
                  {issues.map((issue, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-red-700">
                      <XCircle size={12} className="mt-0.5 flex-shrink-0" />{issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {issues.length === 0 && asset.intune_status && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700 flex items-center gap-2">
                <CheckCircle2 size={15} /> All compliance checks passed
              </div>
            )}
          </div>

          {/* Ticket History */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
              <Ticket size={15} className="text-gray-400" />
              <h3 className="font-semibold text-gray-900">Support Ticket History</h3>
            </div>
            {asset.tickets.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm">No tickets linked to this asset</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {asset.tickets.map(t => (
                  <Link key={t.id} href={`/tickets/${t.id}`} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{t.title}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <CategoryBadge category={t.category} />
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Warranty</h3>
            {asset.warranty_expiry ? (
              <div>
                <p className="text-sm text-gray-500 mb-1">Expires</p>
                <p className="text-sm font-semibold text-gray-900 mb-2">{format(new Date(asset.warranty_expiry), 'dd MMM yyyy')}</p>
                {warrantyDays !== null && (
                  <div className={clsx('text-sm font-medium px-3 py-2 rounded-xl', warrantyDays < 0 ? 'bg-red-50 text-red-700' : warrantyDays < 90 ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700')}>
                    {warrantyDays < 0 ? `Expired ${Math.abs(warrantyDays)} days ago` : `${warrantyDays} days remaining`}
                  </div>
                )}
              </div>
            ) : <p className="text-sm text-gray-400">No warranty data</p>}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Link href={`/tickets/new?asset=${asset.id}`} className="block text-sm text-blue-600 hover:text-blue-700 py-1.5">
                + Create ticket for this device
              </Link>
              <Link href="/compliance" className="block text-sm text-blue-600 hover:text-blue-700 py-1.5">
                View compliance dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
