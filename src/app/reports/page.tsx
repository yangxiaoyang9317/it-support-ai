'use client'

import { useState, useEffect } from 'react'
import {
  FileText, Sparkles, Loader2, CheckCircle2,
  AlertTriangle, Clock, TrendingUp, Calendar
} from 'lucide-react'

interface Report {
  date: string
  summary: string
  completed: string[]
  pending: string[]
  risks: string[]
  follow_up: string[]
  escalations_needed: string[]
  metrics: { total_handled: number; resolved: number; in_progress: number; open: number }
  recommendations: string
}

export default function ReportsPage() {
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(false)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [error, setError] = useState('')

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/ai/daily-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setReport(data)
    } catch (e) {
      setError(`Failed to generate report: ${e}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daily Reports</h1>
          <p className="text-gray-500 text-sm mt-1">AI-generated work summaries</p>
        </div>
      </div>

      {/* Generate controls */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Report Date</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
              <Calendar size={16} className="text-gray-400" />
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="text-sm focus:outline-none"
              />
            </div>
          </div>
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 disabled:text-gray-400 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? 'Generating report...' : 'Generate Daily Report'}
          </button>
        </div>
        {error && (
          <div className="mt-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>
        )}
      </div>

      {!report && !loading && (
        <div className="text-center py-24 text-gray-400">
          <FileText size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg mb-1">No report generated yet</p>
          <p className="text-sm">Select a date and click "Generate Daily Report" to create an AI-powered work summary</p>
        </div>
      )}

      {report && (
        <div className="space-y-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <FileText size={18} />
              <p className="font-semibold text-lg">IT Support Daily Report</p>
            </div>
            <p className="text-blue-200 text-sm mb-4">{report.date}</p>
            <p className="text-sm leading-relaxed">{report.summary}</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Handled', value: report.metrics.total_handled, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Resolved', value: report.metrics.resolved, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'In Progress', value: report.metrics.in_progress, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Still Open', value: report.metrics.open, color: 'text-orange-600', bg: 'bg-orange-50' },
            ].map(m => (
              <div key={m.label} className={`${m.bg} rounded-2xl p-4`}>
                <p className="text-xs text-gray-500 mb-1">{m.label}</p>
                <p className={`text-3xl font-bold ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-5">
            {/* Completed */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={16} className="text-green-500" />
                <h3 className="font-semibold text-gray-900">Completed Today</h3>
              </div>
              <ul className="space-y-2">
                {report.completed.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pending */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={16} className="text-orange-500" />
                <h3 className="font-semibold text-gray-900">Pending / Not Resolved</h3>
              </div>
              <ul className="space-y-2">
                {report.pending.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-orange-400 mt-0.5">⏳</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Risks */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-red-500" />
                <h3 className="font-semibold text-gray-900">Risk Points</h3>
              </div>
              <ul className="space-y-2">
                {report.risks.length === 0 ? (
                  <li className="text-sm text-gray-400">No risks identified today</li>
                ) : report.risks.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-red-400 mt-0.5">⚠</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Follow-up */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={16} className="text-blue-500" />
                <h3 className="font-semibold text-gray-900">Follow-up Actions</h3>
              </div>
              <ul className="space-y-2">
                {report.follow_up.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-blue-400 mt-0.5">→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Escalations */}
          {report.escalations_needed?.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
              <h3 className="font-semibold text-red-800 mb-3">Items Requiring Escalation / Manager Approval</h3>
              <ul className="space-y-1.5">
                {report.escalations_needed.map((item, i) => (
                  <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                    <span className="mt-0.5">!</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Recommendations */}
          <div className="bg-violet-50 border border-violet-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-violet-600" />
              <h3 className="font-semibold text-violet-800">AI Recommendations</h3>
            </div>
            <p className="text-sm text-violet-700 leading-relaxed">{report.recommendations}</p>
          </div>
        </div>
      )}
    </div>
  )
}
