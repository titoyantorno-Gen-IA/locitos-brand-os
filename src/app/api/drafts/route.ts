import { NextRequest, NextResponse } from 'next/server'
import { readDrafts, saveDraft } from '@/lib/persistence'
import type { CampaignDraft } from '@/types'

// GET /api/drafts — retorna drafts recentes (máximo 20 para UI)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50)
  const drafts = await readDrafts()
  return NextResponse.json(drafts.slice(0, limit))
}

// POST /api/drafts — cria ou atualiza um draft
export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<CampaignDraft>

  if (!body.userMessage || !body.outputs?.length) {
    return NextResponse.json(
      { error: 'userMessage and outputs are required' },
      { status: 400 }
    )
  }

  const now = Date.now()
  const draft: CampaignDraft = {
    id: body.id ?? `draft-${now}`,
    title: body.title ?? body.outputs[0].title,
    userMessage: body.userMessage,
    outputs: body.outputs,
    agentChain: body.agentChain ?? [],
    createdAt: body.createdAt ?? now,
    updatedAt: now,
    status: body.status ?? 'draft',
  }

  await saveDraft(draft)
  return NextResponse.json(draft, { status: 201 })
}
