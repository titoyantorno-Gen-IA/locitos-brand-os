import type { BrandBrain, GeneratePieceRequest, TemplateDefinition } from '@/types'

export type GenerationContext = {
  input: GeneratePieceRequest
  template: TemplateDefinition
  brandBrain: BrandBrain
}

export type GeneratedPiece = {
  provider: string
  channel: GeneratePieceRequest['channel']
  title: string
  primaryCopy: string
  secondaryCopy: string
  cta: string
  visualDirection: string
  exportNotes: string
  variants: string[]
}

export type GenerationProvider = {
  name: string
  generate: (context: GenerationContext) => Promise<GeneratedPiece>
}
