import { NextRequest, NextResponse } from 'next/server'
import { buildPiece } from '@/lib/generation'
import type { GeneratePieceRequest } from '@/types'

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<GeneratePieceRequest>

  if (!body.channel || !body.objective || !body.product) {
    return NextResponse.json(
      { error: 'channel, objective and product are required' },
      { status: 400 }
    )
  }

  const piece = await buildPiece({
    channel: body.channel,
    objective: body.objective,
    product: body.product,
    promo: body.promo ?? '',
    campaign: body.campaign ?? '',
    tone: body.tone ?? 'calido',
  })

  return NextResponse.json(piece)
}
