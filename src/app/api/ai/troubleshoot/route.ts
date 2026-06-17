import { NextRequest, NextResponse } from 'next/server'
import { generateTroubleshootingSteps } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { title, description, category } = await req.json()
    if (!title || !description) {
      return NextResponse.json({ error: 'title and description required' }, { status: 400 })
    }
    const result = await generateTroubleshootingSteps(title, description, category || 'other')
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
