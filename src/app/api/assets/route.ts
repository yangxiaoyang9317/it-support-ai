import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const db = getDb()
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let query = 'SELECT a.*, dc.intune_status, dc.defender_status, dc.last_sync FROM assets a LEFT JOIN device_compliance dc ON dc.asset_id = a.id'
    const conds: string[] = []
    const params: string[] = []

    if (type && type !== 'all') { conds.push('a.type = ?'); params.push(type) }
    if (status && status !== 'all') { conds.push('a.status = ?'); params.push(status) }
    if (search) {
      conds.push('(a.name LIKE ? OR a.assigned_to LIKE ? OR a.serial_number LIKE ? OR a.model LIKE ?)')
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`)
    }
    if (conds.length) query += ' WHERE ' + conds.join(' AND ')
    query += ' ORDER BY a.created_at DESC'

    return NextResponse.json(db.prepare(query).all(...params))
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb()
    const body = await req.json()
    const { name, type, brand, model, serial_number, asset_tag, status, assigned_to, department, location, purchase_date, warranty_expiry, lifecycle_stage, notes } = body

    const result = db.prepare(`
      INSERT INTO assets (name,type,brand,model,serial_number,asset_tag,status,assigned_to,department,location,purchase_date,warranty_expiry,lifecycle_stage,notes)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(name, type||'other', brand||'', model||'', serial_number||'', asset_tag||'', status||'active', assigned_to||'', department||'', location||'', purchase_date||null, warranty_expiry||null, lifecycle_stage||'active', notes||'')

    return NextResponse.json(db.prepare('SELECT * FROM assets WHERE id = ?').get(result.lastInsertRowid), { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
