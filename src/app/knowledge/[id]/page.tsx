'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ThumbsUp, Eye, Tag, Ticket } from 'lucide-react'
import { CategoryBadge } from '@/components/Badges'
import { format } from 'date-fns'

interface Article {
  id: number
  title: string
  category: string
  content: string
  tags: string | null
  source_ticket_id: number | null
  views: number
  helpful: number
  created_at: string
  updated_at: string
}

function renderMarkdown(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<h2 class="text-base font-semibold mt-5 mb-2 text-gray-900">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-sm font-semibold mt-4 mb-1.5 text-gray-800">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-red-600 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono overflow-x-auto my-3 whitespace-pre"><code>$2</code></pre>')
    .replace(/^(\d+)\. (.+)$/gm, '<div class="flex gap-2 mb-1.5 text-sm"><span class="font-semibold text-gray-600">$1.</span><span>$2</span></div>')
    .replace(/^[•\-] (.+)$/gm, '<div class="flex gap-2 mb-1 text-sm"><span class="text-gray-400">•</span><span>$1</span></div>')
    .replace(/\n\n/g, '<div class="my-2"></div>')
}

export default function ArticleDetailPage() {
  const { id } = useParams()
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [markedHelpful, setMarkedHelpful] = useState(false)

  useEffect(() => {
    fetch(`/api/knowledge/${id}`).then(r => r.json()).then(data => {
      setArticle(data)
      setLoading(false)
    })
  }, [id])

  const markHelpful = async () => {
    if (markedHelpful || !article) return
    await fetch(`/api/knowledge/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'helpful' })
    })
    setArticle(a => a ? { ...a, helpful: a.helpful + 1 } : a)
    setMarkedHelpful(true)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )

  if (!article) return <div className="p-8 text-gray-500">Article not found.</div>

  const tags = article.tags ? JSON.parse(article.tags) as string[] : []

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/knowledge" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Knowledge Base</h1>
      </div>

      <div className="max-w-3xl">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <h2 className="text-xl font-bold text-gray-900">{article.title}</h2>
            <CategoryBadge category={article.category} />
          </div>

          {/* Meta */}
          <div className="flex items-center gap-5 text-xs text-gray-400 mb-5 pb-5 border-b border-gray-100">
            <span className="flex items-center gap-1"><Eye size={12} /> {article.views} views</span>
            <span className="flex items-center gap-1"><ThumbsUp size={12} /> {article.helpful} found helpful</span>
            <span>Created {format(new Date(article.created_at), 'PPP')}</span>
            {article.source_ticket_id && (
              <Link
                href={`/tickets/${article.source_ticket_id}`}
                className="flex items-center gap-1 text-blue-500 hover:text-blue-600"
              >
                <Ticket size={12} /> From ticket #{article.source_ticket_id}
              </Link>
            )}
          </div>

          {/* Content */}
          <div
            className="text-sm text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
          />

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-2 flex-wrap">
              <Tag size={14} className="text-gray-400" />
              {tags.map(tag => (
                <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          )}

          {/* Helpful button */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-3">Was this article helpful?</p>
            <button
              onClick={markHelpful}
              disabled={markedHelpful}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                markedHelpful
                  ? 'bg-green-100 text-green-700 cursor-default'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <ThumbsUp size={14} />
              {markedHelpful ? 'Thanks for your feedback!' : 'Yes, this helped'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
