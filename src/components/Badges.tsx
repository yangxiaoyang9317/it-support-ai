'use client'

import clsx from 'clsx'

const PRIORITY_STYLES: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border border-red-200',
  high:     'bg-orange-100 text-orange-700 border border-orange-200',
  medium:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  low:      'bg-green-100 text-green-700 border border-green-200',
}

const STATUS_STYLES: Record<string, string> = {
  open:        'bg-blue-100 text-blue-700 border border-blue-200',
  in_progress: 'bg-purple-100 text-purple-700 border border-purple-200',
  resolved:    'bg-green-100 text-green-700 border border-green-200',
  closed:      'bg-gray-100 text-gray-500 border border-gray-200',
}

const CATEGORY_STYLES: Record<string, string> = {
  account:  'bg-indigo-100 text-indigo-700',
  email:    'bg-sky-100 text-sky-700',
  device:   'bg-teal-100 text-teal-700',
  network:  'bg-cyan-100 text-cyan-700',
  printer:  'bg-lime-100 text-lime-700',
  mobile:   'bg-pink-100 text-pink-700',
  m365:     'bg-blue-100 text-blue-700',
  intune:   'bg-violet-100 text-violet-700',
  defender: 'bg-red-100 text-red-700',
  other:    'bg-gray-100 text-gray-600',
}

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium)}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const label = status === 'in_progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', STATUS_STYLES[status] || STATUS_STYLES.open)}>
      {label}
    </span>
  )
}

export function CategoryBadge({ category }: { category: string }) {
  const label = category === 'm365' ? 'M365' : category === 'intune' ? 'Intune' : category === 'defender' ? 'Defender' : category.charAt(0).toUpperCase() + category.slice(1)
  return (
    <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', CATEGORY_STYLES[category] || CATEGORY_STYLES.other)}>
      {label}
    </span>
  )
}
