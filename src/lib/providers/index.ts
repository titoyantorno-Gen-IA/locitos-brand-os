import type {
  GeneratedPiece,
  GenerationContext,
  GenerationProvider,
} from '@/lib/providers/types'

function composePiece({ input, template, brandBrain }: GenerationContext): GeneratedPiece {
  const promoChunk = input.promo ? ` · ${input.promo}` : ''
  const campaignChunk = input.campaign ? ` para ${input.campaign}` : ''
  const title = `${input.product}${promoChunk}${campaignChunk}`

  return {
    provider: process.env.LLM_PROVIDER ?? brandBrain.llm.provider,
    channel: input.channel,
    title,
    primaryCopy: `Locitos presenta ${input.product}${promoChunk}. Una pieza pensada para ${template.audienceFit} con tono ${input.tone}.`,
    secondaryCopy: `Objetivo: ${input.objective}. Mantener voz cálida, apetito visual y lectura rápida para ${template.name.toLowerCase()}.`,
    cta: template.cta,
    visualDirection: `${template.visualDirection} Usar activos base de Locitos, foco en contraste de producto, bloques cortos y cierre claro.`,
    exportNotes: `${template.dimensions}. Exportar respetando jerarquía visual, espacio para logo y lectura a distancia.`,
    variants: template.variants,
  }
}

const grokProvider: GenerationProvider = {
  name: 'grok',
  async generate(context) {
    return composePiece(context)
  },
}

const fallbackProvider: GenerationProvider = {
  name: 'mock',
  async generate(context) {
    return composePiece(context)
  },
}

function getProvider(): GenerationProvider {
  const provider = process.env.LLM_PROVIDER ?? 'grok'
  return provider === 'grok' ? grokProvider : fallbackProvider
}

export async function generateWithProvider(context: GenerationContext) {
  return getProvider().generate(context)
}
