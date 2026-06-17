import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const ticket = db.prepare(`
      SELECT t.*,
             a.name as asset_name, a.type as asset_type, a.brand as asset_brand,
             a.model as asset_model, a.serial_number as asset_serial,
             a.status as asset_status, a.assigned_to as asset_assigned_to,
             dc.intune_status, dc.defender_status, dc.bitlocker_status, dc.os_version, dc.last_sync
      FROM tickets t
      LEFT JOIN assets a ON a.id = t.asset_id
      LEFT JOIN device_compliance dc ON dc.asset_id = t.asset_id
      WHERE t.id = ?
    `).get(params.id)
    if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(ticket)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const body = await req.json()
    const {
      title, description, category, priority, status,
      assigned_to, resolution, ai_classification, troubleshoot_steps
    } = body

    const existing = db.prepare('SELECT * FROM tickets WHERE id = ?').get(params.id) as Record<string, unknown> | undefined
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const resolvedAt = status === 'resolved' && existing.status !== 'resolved'
      ? new Date().toISOString()
      : existing.resolved_at

    db.prepare(`
      UPDATE tickets SET
        title = ?, description = ?, category = ?, priority = ?, status = ?,
        assigned_to = ?, resolution = ?, ai_classification = ?, troubleshoot_steps = ?,
        updated_at = CURRENT_TIMESTAMP, resolved_at = ?
      WHERE id = ?
    `).run(
      title ?? existing.title,
      description ?? existing.description,
      category ?? existing.category,
      priority ?? existing.priority,
      status ?? existing.status,
      assigned_to ?? existing.assigned_to,
      resolution ?? existing.resolution,
      ai_classification ?? existing.ai_classification,
      troubleshoot_steps ?? existing.troubleshoot_steps,
      resolvedAt,
      params.id
    )

    const updated = db.prepare('SELECT * FROM tickets WHERE id = ?').get(params.id)
    return NextResponse.json(updated)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    db.prepare('DELETE FROM tickets WHERE id = ?').run(params.id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
