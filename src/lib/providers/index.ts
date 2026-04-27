import type {
  GeneratedPiece,
  GenerationContext,
  GenerationProvider,
} from '@/lib/providers/types'

// ─── Fallback determinístico ──────────────────────────────────────────────────
// Usado quando não há GROK_API_KEY ou quando a chamada real falha.
function composePiece({ input, template, brandBrain }: GenerationContext): GeneratedPiece {
  const promoChunk = input.promo ? ` · ${input.promo}` : ''
  const campaignChunk = input.campaign ? ` para ${input.campaign}` : ''
  const title = `${input.product}${promoChunk}${campaignChunk}`

  // Usa channelSpecs se disponíveis para CTAs mais reais
  const channelSpec = brandBrain.channelSpecs?.[input.channel]
  const cta = channelSpec?.ctaOptions?.[0] ?? template.cta

  return {
    provider: 'mock',
    channel: input.channel,
    title,
    primaryCopy: `Locitos presenta ${input.product}${promoChunk}. Una pieza pensada para ${template.audienceFit} con tono ${input.tone}.`,
    secondaryCopy: `Objetivo: ${input.objective}. Mantener voz cálida, apetito visual y lectura rápida para ${template.name.toLowerCase()}.`,
    cta,
    visualDirection: `${template.visualDirection} Usar activos base de Locitos, foco en contraste de producto, bloques cortos y cierre claro.`,
    exportNotes: `${template.dimensions}. Exportar respetando jerarquía visual, espacio para logo y lectura a distancia.`,
    variants: template.variants,
  }
}

// ─── Prompt builder ───────────────────────────────────────────────────────────
function buildSystemPrompt(context: GenerationContext): string {
  const { brandBrain, memorySummary } = context
  const bb = brandBrain

  const visualMood = bb.visualIdentity?.mood ?? 'cálido, artesanal, apetitoso'
  const palette = bb.visualIdentity?.palette
    ? Object.entries(bb.visualIdentity.palette)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ')
    : 'tonos cálidos chocolate/naranja'

  const memorySection =
    memorySummary && memorySummary.length > 0
      ? `\nCONTEXTO DE MEMORIA (aprendizajes previos de la dueña):\n${memorySummary.map((m) => `- ${m}`).join('\n')}`
      : ''

  return `Sos un generador de piezas de marketing para Locitos, una pastelería artesanal argentina.

BRAND BRAIN — LOCITOS:
Posicionamiento: ${bb.positioning.tagline}
Descripción: ${bb.positioning.summary}
Voz: ${bb.voice.summary}
Decir siempre: ${bb.voice.doSay.join(' · ')}
Evitar: ${bb.voice.avoid.join(' · ')}
Mood visual: ${visualMood}
Paleta: ${palette}
Productos: ${bb.products.map((p) => p.name).join(', ')}
Campañas habituales: ${bb.campaigns.join(', ')}
${memorySection}

REGLAS CRÍTICAS:
- Toda pieza debe sonar como Locitos: cercana, apetitosa, artesanal
- NUNCA usar lenguaje corporativo, tech o de infoproducto
- El tono ${context.input.tone} debe sentirse natural, no forzado
- Los copies deben ser cortos y directos — la pastelería habla simple

Respondé SOLO con JSON válido (sin markdown, sin bloques de código) con esta estructura exacta:
{
  "title": "Título corto (máx 8 palabras)",
  "primaryCopy": "Copy principal bloqueado por voz de marca (2-3 líneas)",
  "secondaryCopy": "Copy secundario o descripción (1-2 líneas)",
  "cta": "Call to action específico para el canal",
  "visualDirection": "Instrucciones visuales detalladas para el diseñador (colores Locitos, composición, jerarquía)",
  "exportNotes": "Notas técnicas de exportación y dimensiones",
  "variants": ["Variante tonal 1", "Variante tonal 2"]
}`
}

function buildUserPrompt(context: GenerationContext): string {
  const { input, template, brandBrain } = context
  const channelSpec = brandBrain.channelSpecs?.[input.channel]

  const specsSection = channelSpec
    ? `Specs del canal:
- Dimensiones: ${channelSpec.dimensions}
- Copy máx: ${channelSpec.maxCopy}
- Reglas: ${channelSpec.copyRules.join(' · ')}
- CTAs recomendados: ${channelSpec.ctaOptions.join(' / ')}`
    : `Template: ${template.name} — ${template.dimensions}`

  return `Generá una pieza para:
Canal: ${template.name}
${specsSection}
Producto protagonista: ${input.product}
${input.promo ? `Promo/combo: ${input.promo}` : ''}
${input.campaign ? `Campaña: ${input.campaign}` : ''}
Objetivo: ${input.objective}
Tono: ${input.tone}
Dirección visual base: ${template.visualDirection}`
}

// ─── Grok provider (xAI OpenAI-compatible API) ───────────────────────────────
const grokProvider: GenerationProvider = {
  name: 'grok',
  async generate(context) {
    const apiKey = process.env.GROK_API_KEY
    const model = process.env.GROK_MODEL ?? 'grok-2-latest'

    // Sin key → fallback inmediato (no error, no ruido)
    if (!apiKey) {
      return { ...composePiece(context), provider: 'mock-no-key' }
    }

    try {
      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: buildSystemPrompt(context) },
            { role: 'user', content: buildUserPrompt(context) },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.75,
          max_tokens: 600,
        }),
        signal: AbortSignal.timeout(25_000), // 25s timeout
      })

      if (!response.ok) {
        console.warn(`[grok] HTTP ${response.status} — fallback to mock`)
        return composePiece(context)
      }

      const data = (await response.json()) as {
        choices: Array<{ message: { content: string } }>
      }

      const raw = data.choices?.[0]?.message?.content ?? ''
      const parsed = JSON.parse(raw) as Partial<GeneratedPiece>

      return {
        provider: 'grok',
        channel: context.input.channel,
        title: parsed.title ?? `${context.input.product} — ${context.input.campaign || context.input.tone}`,
        primaryCopy: parsed.primaryCopy ?? '',
        secondaryCopy: parsed.secondaryCopy ?? '',
        cta: parsed.cta ?? context.template.cta,
        visualDirection: parsed.visualDirection ?? context.template.visualDirection,
        exportNotes: parsed.exportNotes ?? context.template.dimensions,
        variants: parsed.variants ?? context.template.variants,
      }
    } catch (err) {
      console.warn('[grok] call failed — fallback to mock:', err instanceof Error ? err.message : err)
      return composePiece(context)
    }
  },
}

// ─── Fallback provider ────────────────────────────────────────────────────────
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
