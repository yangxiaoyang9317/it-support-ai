import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()
    const reports = db.prepare('SELECT * FROM daily_reports ORDER BY date DESC LIMIT 30').all()
    return NextResponse.json(reports)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
