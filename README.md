# IT Support AI — Intelligent Support System

AI-powered IT Support system built with Next.js + Claude AI. Designed for teams managing Microsoft 365, Intune, Defender and general corporate IT.

## Features

| Module | What it does |
|--------|-------------|
| **Dashboard** | Live stats — open tickets, resolved today, top categories |
| **Smart Tickets** | Create tickets → AI auto-classifies category + priority |
| **AI Troubleshoot** | One click → step-by-step fix guide for any ticket |
| **Knowledge Base** | Auto-saved from resolved tickets; searchable articles |
| **Daily Reports** | AI-generated summary: completed, pending, risks, follow-up |
| **Self-Service Portal** | Employees ask questions; streaming AI answers |

## Quick Start

### 1. Add your API key
```bash
# Edit .env.local
ANTHROPIC_API_KEY=sk-ant-...
```

### 2. Start the server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── tickets/              # Ticket list + create + detail
│   ├── knowledge/            # KB article list + detail
│   ├── reports/              # Daily report generator
│   ├── self-service/         # Employee Q&A portal
│   └── api/                  # REST + AI API routes
├── components/               # Sidebar, Badges
└── lib/
    ├── db.ts                 # SQLite via better-sqlite3
    ├── ai.ts                 # Anthropic Claude integration
    └── types.ts              # TypeScript types

data/
└── it-support.db             # Auto-created SQLite database
```

## AI Capabilities

All AI features use **Claude claude-sonnet-4-6** via the Anthropic API:

- **Ticket Classification** — Identifies category (Intune/Defender/M365/account/etc.) + priority
- **Troubleshooting Steps** — Root cause analysis + numbered steps + PowerShell commands
- **Knowledge Article Generation** — Converts resolved tickets into reusable KB articles  
- **Daily Report** — Executive summary with metrics, risks, and recommendations
- **Self-Service Q&A** — Streaming responses for employee questions

## Supported Issue Categories

`account` · `email` · `device` · `network` · `printer` · `mobile` · `m365` · `intune` · `defender` · `other`
