import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'IT Support AI — Intelligent Support System',
  description: 'AI-powered IT support system for M365, Intune, Defender and more',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Sidebar />
        <main className="ml-60 min-h-screen bg-gray-50">
          {children}
        </main>
      </body>
    </html>
  )
}
