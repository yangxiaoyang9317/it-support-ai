import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()
    const licences = db.prepare('SELECT * FROM software_licences ORDER BY expiry_date ASC').all()
    return NextResponse.json(licences)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb()
    const body = await req.json()
    const { software_name, vendor, licence_type, total_licences, assigned_licences, expiry_date, cost_per_unit, currency, assigned_users, notes } = body

    const result = db.prepare(`
      INSERT INTO software_licences (software_name,vendor,licence_type,total_licences,assigned_licences,expiry_date,cost_per_unit,currency,assigned_users,notes)
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `).run(software_name, vendor||'', licence_type||'subscription', total_licences||0, assigned_licences||0, expiry_date||null, cost_per_unit||0, currency||'AUD', assigned_users ? JSON.stringify(assigned_users) : null, notes||'')

    return NextResponse.json(db.prepare('SELECT * FROM software_licences WHERE id = ?').get(result.lastInsertRowid), { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
