import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()

    const devices = db.prepare(`
      SELECT dc.*, a.name as asset_name, a.type, a.brand, a.model,
             a.assigned_to, a.department, a.status as asset_status
      FROM device_compliance dc
      JOIN assets a ON a.id = dc.asset_id
      ORDER BY dc.intune_status DESC, dc.last_sync ASC
    `).all()

    type Row = { intune_status: string; defender_status: string; bitlocker_status: string }
    const rows = devices as Row[]
    const total = rows.length
    const compliant = rows.filter(d => d.intune_status === 'compliant').length
    const nonCompliant = rows.filter(d => d.intune_status === 'non_compliant').length
    const unknown = rows.filter(d => d.intune_status === 'unknown').length
    const defenderIssues = rows.filter(d => d.defender_status !== 'active').length
    const bitlockerOff = rows.filter(d => d.bitlocker_status === 'disabled').length

    return NextResponse.json({ devices, stats: { total, compliant, nonCompliant, unknown, defenderIssues, bitlockerOff } })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
