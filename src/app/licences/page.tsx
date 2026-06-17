'use client'

import { useEffect, useState } from 'react'
import { Plus, AlertTriangle, CheckCircle2, Key, TrendingDown } from 'lucide-react'
import { format, differenceInDays, isPast } from 'date-fns'
import clsx from 'clsx'

interface Licence {
  id: number; software_name: string; vendor: string; licence_type: string
  total_licences: number; assigned_licences: number; expiry_date: string | null
  cost_per_unit: number; currency: string; assigned_users: string | null
  notes: string; created_at: string
}

export default function LicencesPage() {
  const [licences, setLicences] = useState<Licence[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/licences').then(r => r.json()).then(d => { setLicences(d); setLoading(false) })
  }, [])

  const totalCost = licences.reduce((sum, l) => sum + l.cost_per_unit * l.total_licences, 0)
  const expiringSoon = licences.filter(l => {
    if (!l.expiry_date) return false
    const days = differenceInDays(new Date(l.expiry_date), new Date())
    return days >= 0 && days <= 90
  }).length
  const expired = licences.filter(l => l.expiry_date && isPast(new Date(l.expiry_date))).length
  const overAssigned = licences.filter(l => l.assigned_licences > l.total_licences).length

  const getExpiryInfo = (expiry: string | null) => {
    if (!expiry) return { label: 'No expiry', color: 'text-gray-400' }
    const days = differenceInDays(new Date(expiry), new Date())
    if (days < 0) return { label: 'Expired', color: 'text-red-600 font-semibold' }
    if (days <= 30) return { label: `${days}d left`, color: 'text-red-600 font-medium' }
    if (days <= 90) return { label: `${days}d left`, color: 'text-amber-600 font-medium' }
    return { label: format(new Date(expiry), 'dd MMM yyyy'), color: 'text-gray-600' }
  }

  const getUsageColor = (assigned: number, total: number) => {
    if (total === 0) return 'bg-gray-200'
    const pct = assigned / total
    if (pct >= 1) return 'bg-red-500'
    if (pct >= 0.9) return 'bg-amber-500'
    return 'bg-green-500'
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Software Licences</h1>
          <p className="text-gray-400 text-sm mt-1">Track assignments, renewals and usage</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Add Licence
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Monthly Cost (est.)', value: `$${totalCost.toFixed(0)} AUD`, color: 'text-blue-600', bg: 'bg-blue-50', icon: Key },
          { label: 'Expiring in 90 days', value: expiringSoon, color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle },
          { label: 'Already Expired', value: expired, color: 'text-red-600', bg: 'bg-red-50', icon: TrendingDown },
          { label: 'Over-assigned', value: overAssigned, color: 'text-orange-600', bg: 'bg-orange-50', icon: AlertTriangle },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4`}>
            <div className={`w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm`}>
              <s.icon size={18} className={s.color} />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Licences grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5">
          {licences.map(l => {
            const expiry = getExpiryInfo(l.expiry_date)
            const usagePct = l.total_licences > 0 ? Math.min(l.assigned_licences / l.total_licences, 1) : 0
            const isExpired = l.expiry_date ? isPast(new Date(l.expiry_date)) : false
            const isExpiringSoon = l.expiry_date ? differenceInDays(new Date(l.expiry_date), new Date()) <= 90 && !isExpired : false
            const isOverAssigned = l.assigned_licences > l.total_licences

            return (
              <div key={l.id} className={clsx(
                'bg-white rounded-2xl border shadow-sm p-5 transition-all hover:shadow-md',
                isExpired ? 'border-red-200' : isExpiringSoon ? 'border-amber-200' : isOverAssigned ? 'border-orange-200' : 'border-gray-100'
              )}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{l.software_name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{l.vendor} · {l.licence_type.replace('_', ' ')}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {isExpired && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">Expired</span>}
                    {isExpiringSoon && !isExpired && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Expiring Soon</span>}
                    {isOverAssigned && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Over-assigned</span>}
                    {!isExpired && !isExpiringSoon && !isOverAssigned && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full"><CheckCircle2 size={11} className="inline mr-0.5" />OK</span>}
                  </div>
                </div>

                {/* Usage bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span>Usage</span>
                    <span className={clsx('font-semibold', isOverAssigned ? 'text-red-600' : 'text-gray-700')}>
                      {l.assigned_licences} / {l.total_licences} seats
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={clsx('h-full rounded-full transition-all', getUsageColor(l.assigned_licences, l.total_licences))}
                      style={{ width: `${usagePct * 100}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={expiry.color}>Expires: {expiry.label}</span>
                  {l.cost_per_unit > 0 && (
                    <span className="text-gray-400">${l.cost_per_unit}/seat/mo · ${(l.cost_per_unit * l.total_licences).toFixed(0)}/mo total</span>
                  )}
                </div>

                {l.notes && <p className="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">{l.notes}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
