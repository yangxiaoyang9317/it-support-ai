'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, XCircle, AlertTriangle, Shield, ShieldOff, Lock, Unlock, RefreshCw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'

interface DeviceRow {
  id: number; asset_id: number; device_name: string; last_sync: string | null
  intune_status: string; defender_status: string; bitlocker_status: string
  os_version: string; os_compliant: number; compliance_issues: string | null
  asset_name: string; type: string; brand: string; model: string
  assigned_to: string; department: string; asset_status: string
}

interface ComplianceData {
  devices: DeviceRow[]
  stats: { total: number; compliant: number; nonCompliant: number; unknown: number; defenderIssues: number; bitlockerOff: number }
}

const INTUNE_COLOR: Record<string, string> = {
  compliant: 'text-green-700 bg-green-50',
  non_compliant: 'text-red-700 bg-red-50',
  unknown: 'text-gray-500 bg-gray-100',
  not_enrolled: 'text-amber-600 bg-amber-50',
}

const INTUNE_ICON: Record<string, React.ElementType> = {
  compliant: CheckCircle2, non_compliant: XCircle,
  unknown: AlertTriangle, not_enrolled: AlertTriangle,
}

export default function CompliancePage() {
  const [data, setData] = useState<ComplianceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = () => {
    setLoading(true)
    fetch('/api/compliance').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const devices = data?.devices.filter(d => {
    if (filter === 'non_compliant') return d.intune_status === 'non_compliant'
    if (filter === 'compliant') return d.intune_status === 'compliant'
    if (filter === 'defender') return d.defender_status !== 'active'
    if (filter === 'bitlocker') return d.bitlocker_status === 'disabled'
    return true
  }) || []

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Device Compliance Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Intune · Defender · BitLocker · OS Version</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {data && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-6 gap-4 mb-6">
            {[
              { label: 'Total Managed', value: data.stats.total, color: 'text-gray-800', bg: 'bg-white', action: 'all' },
              { label: 'Compliant', value: data.stats.compliant, color: 'text-green-600', bg: 'bg-green-50', action: 'compliant' },
              { label: 'Non-Compliant', value: data.stats.nonCompliant, color: 'text-red-600', bg: 'bg-red-50', action: 'non_compliant' },
              { label: 'Unknown', value: data.stats.unknown, color: 'text-gray-500', bg: 'bg-gray-100', action: 'all' },
              { label: 'Defender Issues', value: data.stats.defenderIssues, color: 'text-amber-600', bg: 'bg-amber-50', action: 'defender' },
              { label: 'BitLocker Off', value: data.stats.bitlockerOff, color: 'text-orange-600', bg: 'bg-orange-50', action: 'bitlocker' },
            ].map(s => (
              <button key={s.label} onClick={() => setFilter(s.action)}
                className={clsx('rounded-2xl border shadow-sm p-4 text-left transition-all', s.bg, filter === s.action && s.action !== 'all' ? 'ring-2 ring-blue-400 border-transparent' : 'border-gray-100 hover:shadow-md')}>
                <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </button>
            ))}
          </div>

          {/* Compliance rate bar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-gray-700">Overall Compliance Rate</p>
              <p className="text-sm font-bold text-gray-900">
                {data.stats.total > 0 ? Math.round(data.stats.compliant / data.stats.total * 100) : 0}%
              </p>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex">
              <div className="h-full bg-green-500 transition-all" style={{ width: `${data.stats.total > 0 ? data.stats.compliant / data.stats.total * 100 : 0}%` }} />
              <div className="h-full bg-red-400 transition-all" style={{ width: `${data.stats.total > 0 ? data.stats.nonCompliant / data.stats.total * 100 : 0}%` }} />
              <div className="h-full bg-gray-300 flex-1" />
            </div>
            <div className="flex gap-4 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block" /> Compliant</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-400 rounded-full inline-block" /> Non-compliant</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-gray-300 rounded-full inline-block" /> Unknown</span>
            </div>
          </div>
        </>
      )}

      {/* Devices table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : devices.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No devices match the selected filter</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {['Device / Asset','User','Intune','Defender','BitLocker','OS','Last Sync','Issues'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {devices.map(d => {
                const issues = d.compliance_issues ? JSON.parse(d.compliance_issues) as string[] : []
                const IntuneIcon = INTUNE_ICON[d.intune_status] || AlertTriangle
                return (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <Link href={`/assets/${d.asset_id}`} className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                        {d.device_name}
                      </Link>
                      <p className="text-xs text-gray-400 mt-0.5">{d.brand} {d.model}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">{d.assigned_to || '—'}</p>
                      {d.department && <p className="text-xs text-gray-400">{d.department}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full', INTUNE_COLOR[d.intune_status] || INTUNE_COLOR.unknown)}>
                        <IntuneIcon size={11} />
                        {d.intune_status === 'non_compliant' ? 'Non-Compliant' : d.intune_status.charAt(0).toUpperCase() + d.intune_status.slice(1).replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('inline-flex items-center gap-1 text-xs font-medium', d.defender_status === 'active' ? 'text-green-600' : 'text-red-600')}>
                        {d.defender_status === 'active' ? <Shield size={13} /> : <ShieldOff size={13} />}
                        {d.defender_status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('inline-flex items-center gap-1 text-xs font-medium', d.bitlocker_status === 'enabled' ? 'text-green-600' : d.bitlocker_status === 'disabled' ? 'text-red-600' : 'text-gray-400')}>
                        {d.bitlocker_status === 'enabled' ? <Lock size={13} /> : <Unlock size={13} />}
                        {d.bitlocker_status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx('text-xs font-medium', d.os_compliant ? 'text-green-600' : 'text-red-600')}>
                        {d.os_version || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-400">
                      {d.last_sync ? formatDistanceToNow(new Date(d.last_sync), { addSuffix: true }) : '—'}
                    </td>
                    <td className="px-5 py-4">
                      {issues.length === 0 ? (
                        <span className="text-xs text-green-600">✓ Clean</span>
                      ) : (
                        <div className="space-y-1">
                          {issues.slice(0, 2).map((issue, i) => (
                            <p key={i} className="text-xs text-red-600 leading-tight">• {issue}</p>
                          ))}
                          {issues.length > 2 && <p className="text-xs text-red-400">+{issues.length - 2} more</p>}
                        </div>
                      )}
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
