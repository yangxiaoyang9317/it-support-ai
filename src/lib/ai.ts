import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const MODEL = 'claude-sonnet-4-6'

const IT_SYSTEM_PROMPT = `You are an expert IT Support AI assistant specialising in Microsoft 365 (M365), Intune MDM, Microsoft Defender, Azure AD, Teams, SharePoint, OneDrive, Outlook, and general corporate IT support. You have deep knowledge of:

- Microsoft Intune device compliance, policy deployment, and MDM troubleshooting
- Microsoft Defender for Endpoint — real-time protection, tamper protection, policy conflicts
- Azure AD / Entra ID — conditional access, MFA, account issues, cached credentials
- Microsoft 365 apps — Outlook, Word, Excel, Teams, OneDrive sync issues
- Windows and macOS device management
- Mobile device configuration (iOS/Android) for corporate email, Teams, Authenticator
- Network connectivity, Wi-Fi authentication, VPN
- Printer setup and network printing
- Common end-user issues in a corporate environment

Always be precise, professional, and give actionable guidance. Format responses clearly with numbered steps where appropriate.`

export async function classifyTicket(title: string, description: string) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 500,
    system: IT_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Classify this IT support ticket and respond with ONLY valid JSON (no markdown, no code blocks):

Title: ${title}
Description: ${description}

Return this exact JSON structure:
{
  "category": "<one of: account|email|device|network|printer|mobile|m365|intune|defender|other>",
  "priority": "<one of: low|medium|high|critical>",
  "reasoning": "<1-2 sentences explaining the classification>",
  "estimated_time": "<e.g. 15 minutes, 1 hour, 2-4 hours>"
}`
    }]
  })

  const text = (response.content[0] as { type: string; text: string }).text.trim()
  return JSON.parse(text)
}

export async function generateTroubleshootingSteps(title: string, description: string, category: string) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: IT_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Generate detailed troubleshooting steps for this IT support issue. Respond with ONLY valid JSON (no markdown, no code blocks):

Title: ${title}
Description: ${description}
Category: ${category}

Return this exact JSON structure:
{
  "steps": [
    {
      "step": 1,
      "title": "<short action title>",
      "description": "<detailed explanation>",
      "command": "<PowerShell/terminal command if applicable, or null>",
      "expected_result": "<what success looks like, or null>"
    }
  ],
  "root_causes": ["<possible cause 1>", "<possible cause 2>"],
  "escalation_notes": "<when to escalate and to whom>"
}`
    }]
  })

  const text = (response.content[0] as { type: string; text: string }).text.trim()
  return JSON.parse(text)
}

export async function generateKnowledgeArticle(ticket: {
  title: string; description: string; category: string; resolution: string
}) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 3000,
    system: IT_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Create a structured IT knowledge base article from this resolved ticket. Respond with ONLY valid JSON (no markdown, no code blocks):

Title: ${ticket.title}
Description: ${ticket.description}
Category: ${ticket.category}
Resolution: ${ticket.resolution}

Return this exact JSON structure:
{
  "title": "<clear, searchable article title>",
  "content": "<full markdown article with sections: ## Problem, ## Root Cause, ## Resolution Steps (numbered), ## Notes>",
  "tags": ["<tag1>", "<tag2>", "<tag3>"]
}`
    }]
  })

  const text = (response.content[0] as { type: string; text: string }).text.trim()
  return JSON.parse(text)
}

export async function generateDailyReport(tickets: Array<{
  title: string; category: string; priority: string; status: string;
  submitter: string; resolution?: string | null; created_at: string
}>) {
  const today = new Date().toLocaleDateString('en-AU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 3000,
    system: IT_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Generate a professional IT Support daily report for ${today}. Respond with ONLY valid JSON (no markdown, no code blocks):

Tickets handled today:
${JSON.stringify(tickets, null, 2)}

Return this exact JSON structure:
{
  "date": "${today}",
  "summary": "<2-3 sentence executive summary>",
  "completed": ["<item 1>", "<item 2>"],
  "pending": ["<item 1>", "<item 2>"],
  "risks": ["<risk 1>", "<risk 2>"],
  "follow_up": ["<action 1>", "<action 2>"],
  "escalations_needed": ["<item if any, or empty array>"],
  "metrics": {
    "total_handled": <number>,
    "resolved": <number>,
    "in_progress": <number>,
    "open": <number>
  },
  "recommendations": "<1-2 strategic recommendations based on today's patterns>"
}`
    }]
  })

  const text = (response.content[0] as { type: string; text: string }).text.trim()
  return JSON.parse(text)
}

export async function selfServiceAnswer(question: string): Promise<ReadableStream> {
  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: 1500,
    system: `${IT_SYSTEM_PROMPT}

You are helping an end user (non-technical employee) solve their own IT problem. Use simple, friendly language. Avoid jargon. Give clear step-by-step instructions. If the issue seems complex or risky, advise them to contact IT Support. Keep your response concise and practical.`,
    messages: [{
      role: 'user',
      content: question
    }]
  })

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(new TextEncoder().encode(chunk.delta.text))
        }
      }
      controller.close()
    }
  })
}
