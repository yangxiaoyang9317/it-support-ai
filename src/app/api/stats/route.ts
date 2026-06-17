import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()

    const total = (db.prepare('SELECT COUNT(*) as c FROM tickets').get() as { c: number }).c
    const open = (db.prepare("SELECT COUNT(*) as c FROM tickets WHERE status = 'open'").get() as { c: number }).c
    const inProgress = (db.prepare("SELECT COUNT(*) as c FROM tickets WHERE status = 'in_progress'").get() as { c: number }).c
    const resolvedToday = (db.prepare(`
      SELECT COUNT(*) as c FROM tickets
      WHERE status = 'resolved' AND DATE(resolved_at) = DATE('now')
    `).get() as { c: number }).c

    const avgRow = db.prepare(`
      SELECT AVG((JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24) as avg_hours
      FROM tickets WHERE resolved_at IS NOT NULL
    `).get() as { avg_hours: number | null }

    const topCategories = db.prepare(`
      SELECT category, COUNT(*) as count FROM tickets
      GROUP BY category ORDER BY count DESC LIMIT 5
    `).all() as { category: string; count: number }[]

    const recentTickets = db.prepare(`
      SELECT * FROM tickets ORDER BY created_at DESC LIMIT 5
    `).all()

    const knowledgeCount = (db.prepare('SELECT COUNT(*) as c FROM knowledge_articles').get() as { c: number }).c

    return NextResponse.json({
      total_tickets: total,
      open_tickets: open,
      in_progress_tickets: inProgress,
      resolved_today: resolvedToday,
      avg_resolution_hours: avgRow.avg_hours ? Math.round(avgRow.avg_hours * 10) / 10 : 0,
      top_categories: topCategories,
      recent_tickets: recentTickets,
      knowledge_articles: knowledgeCount,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
