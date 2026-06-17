import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const db = getDb()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')

    let query = 'SELECT * FROM knowledge_articles'
    const conditions: string[] = []
    const params: string[] = []

    if (category && category !== 'all') {
      conditions.push('category = ?')
      params.push(category)
    }
    if (search) {
      conditions.push('(title LIKE ? OR content LIKE ? OR tags LIKE ?)')
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ')
    query += ' ORDER BY views DESC, created_at DESC'

    const articles = db.prepare(query).all(...params)
    return NextResponse.json(articles)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb()
    const body = await req.json()
    const { title, category, content, tags, source_ticket_id } = body

    const result = db.prepare(`
      INSERT INTO knowledge_articles (title, category, content, tags, source_ticket_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      title, category || 'other', content,
      tags ? JSON.stringify(tags) : null,
      source_ticket_id || null
    )

    const article = db.prepare('SELECT * FROM knowledge_articles WHERE id = ?').get(result.lastInsertRowid)
    return NextResponse.json(article, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
