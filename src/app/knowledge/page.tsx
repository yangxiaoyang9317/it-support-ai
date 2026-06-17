'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Search, Eye, ThumbsUp, Plus, BookOpen } from 'lucide-react'
import { CategoryBadge } from '@/components/Badges'
import { formatDistanceToNow } from 'date-fns'

interface Article {
  id: number
  title: string
  category: string
  tags: string | null
  views: number
  helpful: number
  created_at: string
}

const CATEGORIES = ['all', 'account', 'email', 'device', 'network', 'printer', 'mobile', 'm365', 'intune', 'defender', 'other']

function KnowledgeContent() {
  const searchParams = useSearchParams()
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState('all')

  const loadArticles = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== 'all') params.set('category', category)
    if (search) params.set('search', search)
    fetch(`/api/knowledge?${params}`).then(r => r.json()).then(data => {
      setArticles(data)
      setLoading(false)
    })
  }

  useEffect(() => { loadArticles() }, [category])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    loadArticles()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-gray-500 text-sm mt-1">{articles.length} article{articles.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/tickets/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          New Ticket (auto-saves to KB on resolve)
        </Link>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex gap-4">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>
        <button
          onClick={loadArticles}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
        >
          Search
        </button>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="border border-gray-200 rounded-lg text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c === 'all' ? 'All Categories' : c === 'm365' ? 'M365' : c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-lg mb-1">No articles found</p>
          <p className="text-sm">Articles are automatically generated when you resolve tickets</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {articles.map(article => {
            const tags = article.tags ? JSON.parse(article.tags) as string[] : []
            return (
              <Link
                key={article.id}
                href={`/knowledge/${article.id}`}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:border-blue-200 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-sm font-semibold text-gray-900 leading-tight">{article.title}</h3>
                  <CategoryBadge category={article.category} />
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {tags.slice(0, 4).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Eye size={12} /> {article.views}</span>
                  <span className="flex items-center gap-1"><ThumbsUp size={12} /> {article.helpful}</span>
                  <span>{formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function KnowledgePage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Loading...</div>}>
      <KnowledgeContent />
    </Suspense>
  )
}
