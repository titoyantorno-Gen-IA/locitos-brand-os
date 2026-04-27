import { NextRequest, NextResponse } from 'next/server'
import { getDraftById, updateDraftStatus } from '@/lib/persistence'
import type { DraftStatus } from '@/types'

// GET /api/drafts/[id] — retorna draft específico para reabrir
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const draft = await getDraftById(id)
  if (!draft) {
    return NextResponse.json({ error: 'Draft not found' }, { status: 404 })
  }
  return NextResponse.json(draft)
}

// PATCH /api/drafts/[id] — atualiza status do draft
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = (await request.json()) as { status?: DraftStatus }

  if (!body.status) {
    return NextResponse.json({ error: 'status is required' }, { status: 400 })
  }

  await updateDraftStatus(id, body.status)
  return NextResponse.json({ ok: true })
}
