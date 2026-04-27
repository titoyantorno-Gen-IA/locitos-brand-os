import type { BrandBrain, GeneratePieceRequest, TemplateDefinition } from '@/types'

export type GenerationContext = {
  input: GeneratePieceRequest
  template: TemplateDefinition
  brandBrain: BrandBrain
  memorySummary?: string[]   // fixed rules + learned memory para incluir no prompt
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
