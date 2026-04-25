import { NextRequest, NextResponse } from 'next/server'
import { readPersistedMemory, appendMemoryEntry } from '@/lib/persistence'
import type { BrandMemoryEntry } from '@/types'

// GET /api/memory — retorna toda memória aprendida persistida
export async function GET() {
  const memory = await readPersistedMemory()
  return NextResponse.json(memory)
}

// POST /api/memory — persiste uma nova entrada de memória aprendida
// fixedRules são rejeitadas silenciosamente pelo persistence layer
export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<BrandMemoryEntry>

  if (!body.bucket || !body.content || !body.category) {
    return NextResponse.json(
      { error: 'bucket, category and content are required' },
      { status: 400 }
    )
  }

  if (body.bucket === 'fixedRules') {
    return NextResponse.json(
      { error: 'fixedRules cannot be persisted via this endpoint' },
      { status: 403 }
    )
  }

  const entry: BrandMemoryEntry = {
    id: body.id ?? `${body.bucket}-${Date.now()}`,
    bucket: body.bucket,
    category: body.category,
    content: body.content,
    source: body.source ?? 'Feedback usuario',
    learnedAt: body.learnedAt ?? Date.now(),
  }

  await appendMemoryEntry(entry)
  return NextResponse.json(entry, { status: 201 })
}
