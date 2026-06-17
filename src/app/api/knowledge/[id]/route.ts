import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const article = db.prepare('SELECT * FROM knowledge_articles WHERE id = ?').get(params.id)
    if (!article) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    db.prepare('UPDATE knowledge_articles SET views = views + 1 WHERE id = ?').run(params.id)
    return NextResponse.json({ ...(article as object), views: (article as { views: number }).views + 1 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb()
    const body = await req.json()
    const { title, category, content, tags } = body

    const existing = db.prepare('SELECT * FROM knowledge_articles WHERE id = ?').get(params.id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    db.prepare(`
      UPDATE knowledge_articles SET title=?, category=?, content=?, tags=?, updated_at=CURRENT_TIMESTAMP
      WHERE id=?
    `).run(
      title ?? (existing as { title: string }).title,
      category ?? (existing as { category: string }).category,
      content ?? (existing as { content: string }).content,
      tags ? JSON.stringify(tags) : (existing as { tags: string | null }).tags,
      params.id
    )

    return NextResponse.json(db.prepare('SELECT * FROM knowledge_articles WHERE id = ?').get(params.id))
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // PATCH-like: mark helpful
  try {
    const db = getDb()
    const { action } = await req.json()
    if (action === 'helpful') {
      db.prepare('UPDATE knowledge_articles SET helpful = helpful + 1 WHERE id = ?').run(params.id)
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
