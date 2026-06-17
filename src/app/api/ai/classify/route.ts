import { NextRequest, NextResponse } from 'next/server'
import { classifyTicket } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { title, description } = await req.json()
    if (!title || !description) {
      return NextResponse.json({ error: 'title and description required' }, { status: 400 })
    }
    const result = await classifyTicket(title, description)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
