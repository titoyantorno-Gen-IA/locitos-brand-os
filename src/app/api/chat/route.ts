import { NextRequest, NextResponse } from 'next/server'
import { orchestrateChat } from '@/lib/chat-orchestrator'
import { saveDraft } from '@/lib/persistence'
import type { ChatRequest, CampaignDraft } from '@/types'

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<ChatRequest>

  if (!body.message?.trim()) {
    return NextResponse.json({ error: 'message is required' }, { status: 400 })
  }

  // Memória client-owned: cliente lê localStorage e envia aqui.
  const response = await orchestrateChat(body.message, body.learnedMemory ?? [])

  // Auto-save draft quando há outputs gerados
  let draftId: string | undefined
  if (response.outputs.length > 0) {
    const now = Date.now()
    const draft: CampaignDraft = {
      id: `draft-${now}`,
      title: response.outputs[0].title,
      userMessage: body.message,
      outputs: response.outputs,
      agentChain: response.agentChain,
      createdAt: now,
      updatedAt: now,
      status: 'draft',
    }
    await saveDraft(draft)
    draftId = draft.id
  }

  return NextResponse.json({ ...response, draftId })
}
