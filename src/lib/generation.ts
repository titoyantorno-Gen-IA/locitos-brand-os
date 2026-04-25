import { brandBrain } from '@/lib/brand-brain'
import { templatesByChannel } from '@/lib/templates'
import { generateWithProvider } from '@/lib/providers'
import type { GeneratePieceRequest, GeneratedPiece } from '@/types'

export async function buildPiece(input: GeneratePieceRequest): Promise<GeneratedPiece> {
  const template = templatesByChannel[input.channel][0]

  return generateWithProvider({
    input,
    template,
    brandBrain,
  })
}
