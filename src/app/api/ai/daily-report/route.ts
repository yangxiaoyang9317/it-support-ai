import { NextRequest, NextResponse } from 'next/server'
import { generateDailyReport } from '@/lib/ai'
import { getDb } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { date } = await req.json()
    const targetDate = date || new Date().toISOString().split('T')[0]

    const db = getDb()
    const tickets = db.prepare(`
      SELECT title, category, priority, status, submitter, resolution, created_at
      FROM tickets
      WHERE DATE(created_at) = ? OR DATE(updated_at) = ?
      ORDER BY created_at DESC
    `).all(targetDate, targetDate) as Array<{
      title: string; category: string; priority: string; status: string;
      submitter: string; resolution: string | null; created_at: string
    }>

    if (tickets.length === 0) {
      // Use all recent tickets for demo
      const allTickets = db.prepare(`
        SELECT title, category, priority, status, submitter, resolution, created_at
        FROM tickets ORDER BY created_at DESC LIMIT 10
      `).all() as typeof tickets
      const report = await generateDailyReport(allTickets)

      // Save report
      db.prepare(`
        INSERT INTO daily_reports (date, content) VALUES (?, ?)
        ON CONFLICT(date) DO UPDATE SET content = excluded.content
      `).run(targetDate, JSON.stringify(report))

      return NextResponse.json(report)
    }

    const report = await generateDailyReport(tickets)
    db.prepare(`
      INSERT INTO daily_reports (date, content) VALUES (?, ?)
      ON CONFLICT(date) DO UPDATE SET content = excluded.content
    `).run(targetDate, JSON.stringify(report))

    return NextResponse.json(report)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
