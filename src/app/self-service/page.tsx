'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, HelpCircle, Loader2, User, Bot } from 'lucide-react'

const QUICK_QUESTIONS = [
  'How do I reset my Windows login password?',
  'My OneDrive is not syncing. What should I do?',
  'How do I set up my work email on my iPhone?',
  'Teams keeps crashing when I try to join a meeting.',
  'How do I connect to the office Wi-Fi?',
  'My laptop keeps showing "device not compliant" in Company Portal.',
  'I cannot open Word – it keeps asking me to sign in.',
  'How do I enable Microsoft Authenticator on my new phone?',
  'Outlook is asking for my password every few minutes.',
  'How do I download large files from WhatsApp on my work computer?',
]

interface Message {
  role: 'user' | 'assistant'
  content: string
  id: number
}

export default function SelfServicePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'assistant',
      content: "Hi! I'm your IT Self-Service assistant. I can help you with common IT issues like password resets, email setup, Wi-Fi connection, OneDrive sync, and more.\n\nDescribe your issue or pick a quick question below, and I'll guide you step by step."
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(1)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (question?: string) => {
    const q = question || input.trim()
    if (!q || loading) return

    const userMsg: Message = { id: idRef.current++, role: 'user', content: q }
    setMessages(m => [...m, userMsg])
    setInput('')
    setLoading(true)

    const assistantId = idRef.current++
    setMessages(m => [...m, { id: assistantId, role: 'assistant', content: '' }])

    try {
      const res = await fetch('/api/ai/self-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      })

      if (!res.ok) throw new Error('Request failed')

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value)
          setMessages(m => m.map(msg =>
            msg.id === assistantId
              ? { ...msg, content: msg.content + chunk }
              : msg
          ))
        }
      }
    } catch {
      setMessages(m => m.map(msg =>
        msg.id === assistantId
          ? { ...msg, content: 'Sorry, I encountered an error. Please try again or contact IT Support directly.' }
          : msg
      ))
    } finally {
      setLoading(false)
    }
  }

  const formatContent = (text: string) => {
    if (!text) return ''
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-red-600 px-1 rounded text-xs font-mono">$1</code>')
      .replace(/^(\d+)\. /gm, '<br/><strong>$1.</strong> ')
      .replace(/^[•\-] /gm, '<br/>• ')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-8 py-5 flex items-center gap-3">
        <div className="w-9 h-9 bg-blue-100 rounded-2xl flex items-center justify-center">
          <HelpCircle size={18} className="text-blue-600" />
        </div>
        <div>
          <h1 className="font-bold text-gray-900">Employee Self-Service Portal</h1>
          <p className="text-xs text-gray-400">AI-powered IT help — available 24/7</p>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs text-green-600 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          AI Assistant Online
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-5 scrollbar-thin">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Bot size={16} className="text-white" />
              </div>
            )}
            <div className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-tr-sm'
                : 'bg-white border border-gray-100 shadow-sm text-gray-700 rounded-tl-sm'
            }`}>
              {msg.role === 'assistant' && !msg.content && (
                <div className="flex items-center gap-2 text-gray-400">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}
              {msg.content && (
                <div
                  dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
                />
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <User size={16} className="text-gray-600" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick questions */}
      <div className="px-8 pb-3">
        <p className="text-xs text-gray-400 mb-2">Quick questions:</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.slice(0, 5).map(q => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={loading}
              className="text-xs bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-600 hover:text-blue-700 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-100 px-8 py-4">
        <div className="flex gap-3">
          <div className="flex-1 flex items-center gap-3 border border-gray-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <Sparkles size={16} className="text-blue-400 flex-shrink-0" />
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Describe your IT issue..."
              disabled={loading}
              className="flex-1 text-sm focus:outline-none bg-transparent text-gray-700 placeholder-gray-400"
            />
          </div>
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-2xl px-4 py-3 transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          For urgent issues, contact IT Support directly. This assistant handles common questions only.
        </p>
      </div>
    </div>
  )
}
