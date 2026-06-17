'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Ticket, BookOpen, FileText,
  HelpCircle, Shield, ChevronRight, Laptop, ShieldCheck, Key
} from 'lucide-react'
import clsx from 'clsx'

const navSections = [
  {
    label: 'Main',
    items: [
      { href: '/',            label: 'Dashboard',    icon: LayoutDashboard },
      { href: '/tickets',     label: 'Tickets',      icon: Ticket },
    ]
  },
  {
    label: 'Asset & Compliance',
    items: [
      { href: '/assets',      label: 'Assets',               icon: Laptop },
      { href: '/compliance',  label: 'Compliance Dashboard', icon: ShieldCheck },
      { href: '/licences',    label: 'Software Licences',    icon: Key },
    ]
  },
  {
    label: 'Knowledge & Reports',
    items: [
      { href: '/knowledge',     label: 'Knowledge Base', icon: BookOpen },
      { href: '/reports',       label: 'Daily Reports',  icon: FileText },
      { href: '/self-service',  label: 'Self-Service',   icon: HelpCircle },
    ]
  },
]

export default function Sidebar() {
  const path = usePathname()

  const isActive = (href: string) => href === '/' ? path === '/' : path.startsWith(href)

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-white border-r border-gray-200 flex flex-col z-30">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight text-gray-900">IT Support AI</p>
            <p className="text-xs text-gray-400">Intelligent Platform</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navSections.map(section => (
          <div key={section.label} className="mb-1">
            <p className="px-5 pt-3 pb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {section.label}
            </p>
            <ul className="space-y-0.5 px-3">
              {section.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(href)
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={clsx(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                        active
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                      )}
                    >
                      <Icon size={16} className={active ? 'text-blue-600' : 'text-gray-400'} />
                      <span className="flex-1">{label}</span>
                      {active && <ChevronRight size={13} className="text-blue-400" />}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
          <p className="text-xs text-gray-400">Powered by Claude AI</p>
        </div>
        <p className="text-xs text-gray-300 mt-0.5 pl-3.5">v2.0.0</p>
      </div>
    </aside>
  )
}
