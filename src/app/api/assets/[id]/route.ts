import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const asset = db.prepare(`
      SELECT a.*, dc.intune_status, dc.defender_status, dc.bitlocker_status,
             dc.os_version, dc.os_compliant, dc.compliance_issues, dc.last_sync
      FROM assets a
      LEFT JOIN device_compliance dc ON dc.asset_id = a.id
      WHERE a.id = ?
    `).get(params.id)
    if (!asset) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const tickets = db.prepare(`
      SELECT id, title, category, priority, status, created_at, resolved_at
      FROM tickets WHERE asset_id = ? ORDER BY created_at DESC LIMIT 10
    `).all(params.id)

    return NextResponse.json({ ...asset as object, tickets })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const body = await req.json()
    const existing = db.prepare('SELECT * FROM assets WHERE id = ?').get(params.id) as Record<string, unknown> | undefined
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const fields = ['name','type','brand','model','serial_number','asset_tag','status','assigned_to','department','location','purchase_date','warranty_expiry','lifecycle_stage','notes']
    const sets = fields.map(f => `${f} = ?`).join(', ')
    const vals = fields.map(f => body[f] ?? existing[f])

    db.prepare(`UPDATE assets SET ${sets}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...vals, params.id)
    return NextResponse.json(db.prepare('SELECT * FROM assets WHERE id = ?').get(params.id))
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
