import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const db = getDb()
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '50')

    let query = 'SELECT * FROM tickets'
    const conditions: string[] = []
    const params: (string | number)[] = []

    if (status && status !== 'all') {
      conditions.push('status = ?')
      params.push(status)
    }
    if (category && category !== 'all') {
      conditions.push('category = ?')
      params.push(category)
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ')
    query += ' ORDER BY created_at DESC LIMIT ?'
    params.push(limit)

    const tickets = db.prepare(query).all(...params)
    return NextResponse.json(tickets)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb()
    const body = await req.json()
    const { title, description, category, priority, submitter, assigned_to, asset_id } = body

    const result = db.prepare(`
      INSERT INTO tickets (title, description, category, priority, submitter, assigned_to, asset_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, category || 'other', priority || 'medium', submitter || '', assigned_to || '', asset_id || null)

    const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(result.lastInsertRowid)
    return NextResponse.json(ticket, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
