import { NextRequest, NextResponse } from 'next/server'
import {
  readPendingInferences,
  savePendingInference,
  confirmPendingInference,
  discardPendingInference,
} from '@/lib/persistence'
import type { PendingInference } from '@/lib/repository'

// GET /api/inferences — lista inferências pendentes
export async function GET() {
  const inferences = await readPendingInferences()
  return NextResponse.json(inferences)
}

// POST /api/inferences — cria nova inferência pendente
export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<PendingInference>
  if (!body.description) {
    return NextResponse.json({ error: 'description is required' }, { status: 400 })
  }
  const inference: PendingInference = {
    id: body.id ?? `inference-${Date.now()}`,
    description: body.description,
    sourceFeedback: body.sourceFeedback ?? '',
    createdAt: Date.now(),
  }
  await savePendingInference(inference)
  return NextResponse.json(inference, { status: 201 })
}

// PATCH /api/inferences?action=confirm|discard&id=xxx
export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const id = searchParams.get('id')

  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

  if (action === 'confirm') {
    const entry = await confirmPendingInference(id)
    if (!entry) return NextResponse.json({ error: 'Inference not found' }, { status: 404 })
    return NextResponse.json(entry)
  }

  if (action === 'discard') {
    await discardPendingInference(id)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'action must be confirm or discard' }, { status: 400 })
}
