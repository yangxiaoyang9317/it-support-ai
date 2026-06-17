import { NextRequest, NextResponse } from 'next/server'
import { generateKnowledgeArticle } from '@/lib/ai'
import { getDb } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { ticket_id, title, description, category, resolution } = await req.json()

    let ticketData = { title, description, category, resolution }

    if (ticket_id) {
      const db = getDb()
      const t = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticket_id) as Record<string, string> | undefined
      if (t) {
        ticketData = {
          title: t.title,
          description: t.description,
          category: t.category,
          resolution: t.resolution || resolution || '',
        }
      }
    }

    if (!ticketData.resolution) {
      return NextResponse.json({ error: 'Resolution is required to generate an article' }, { status: 400 })
    }

    const article = await generateKnowledgeArticle(ticketData)
    return NextResponse.json(article)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
