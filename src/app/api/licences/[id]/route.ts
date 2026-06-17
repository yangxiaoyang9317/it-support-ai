import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const body = await req.json()
    const existing = db.prepare('SELECT * FROM software_licences WHERE id = ?').get(params.id) as Record<string, unknown> | undefined
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const fields = ['software_name','vendor','licence_type','total_licences','assigned_licences','expiry_date','cost_per_unit','currency','notes']
    const sets = fields.map(f => `${f} = ?`).join(', ')
    const vals = fields.map(f => body[f] ?? existing[f])

    db.prepare(`UPDATE software_licences SET ${sets}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...vals, params.id)
    return NextResponse.json(db.prepare('SELECT * FROM software_licences WHERE id = ?').get(params.id))
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    db.prepare('DELETE FROM software_licences WHERE id = ?').run(params.id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
