import { brandBrain } from './brand-brain'
import { generateWithProvider } from './providers'
import { templatesByChannel } from './templates'
import { selectAgents } from './agents'
import { getFixedMemorySummary } from './brand-memory'
import { loadSquadContext } from './squad-loader'
import { readTemporaryCampaigns } from './persistence'
import type { BrandMemoryEntry, Channel, ChatResponse, GeneratePieceRequest } from '@/types'

const channelLabels: Record<Channel, string> = {
  instagram_post: 'Instagram Post',
  instagram_story: 'Instagram Story',
  tv_vertical: 'TV Vertical',
  print_a4: 'Impreso A4',
}

function parseChannels(message: string): Channel[] {
  const lower = message.toLowerCase()
  const channels: Channel[] = []

  if (lower.includes('tv vertical') || lower.includes('tv de') || lower.includes('pantalla')) {
    channels.push('tv_vertical')
  }
  if (
    lower.includes('instagram story') ||
    lower.includes('story') ||
    lower.includes('stories') ||
    lower.includes('storie')
  ) {
    channels.push('instagram_story')
  }
  if (
    lower.includes('instagram post') ||
    lower.includes('feed') ||
    (lower.includes('instagram') && !lower.includes('story'))
  ) {
    channels.push('instagram_post')
  }
  if (lower.includes('a4') || lower.includes('cartel') || lower.includes('impreso')) {
    channels.push('print_a4')
  }

  if (channels.length === 0) {
    channels.push('tv_vertical', 'instagram_story')
  }

  return [...new Set(channels)] as Channel[]
}

function parseProduct(message: string): string {
  const lower = message.toLowerCase()
  for (const product of brandBrain.products) {
    if (lower.includes(product.name.toLowerCase())) {
      return product.name
    }
  }
  return brandBrain.products[0].name
}

function parseCampaign(message: string): string {
  const lower = message.toLowerCase()
  for (const campaign of brandBrain.campaigns) {
    if (lower.includes(campaign.toLowerCase())) {
      return campaign
    }
  }
  const diaMatch = message.match(/[Dd]ía de (?:la |los |el |las )?(\w+)/i)
  if (diaMatch) return `Día de la ${diaMatch[1]}`
  return ''
}

function parsePromo(message: string): string {
  const match = message.match(
    /(?:combo|promo|regalo|oferta|con foco en|foco en)[:\s]+([^,\n.]+)/i
  )
  if (match) return match[1].trim()

  const comboMatch = message.match(/(\w+)\s*\+\s*(\w+)/i)
  if (comboMatch) return `${comboMatch[1]} + ${comboMatch[2]}`

  return ''
}

function parseTone(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('festiv') || lower.includes('celebr') || lower.includes('especial')) {
    return 'festivo'
  }
  if (lower.includes('urgent') || lower.includes('hoy') || lower.includes('solo hoy')) {
    return 'urgente'
  }
  if (
    lower.includes('promo') ||
    lower.includes('descuento') ||
    lower.includes('oferta') ||
    lower.includes('%')
  ) {
    return 'promocional'
  }
  return 'calido'
}

// Constrói o resumen de memória: fixedRules (server) + squad context + learnedMemory (client-owned).
// Regras fixas têm precedência — aparecem primeiro no contexto.
function buildMemorySummary(
  learnedMemory: BrandMemoryEntry[],
  squadCtx: ReturnType<typeof loadSquadContext>
): string[] {
  const fixed = getFixedMemorySummary()
  const squadNotes = [
    ...squadCtx.platformNotes.map((n) => `[squad:platform] ${n}`),
    ...squadCtx.designAntiPatterns.map((n) => `[squad:design] Evitar: ${n}`),
  ]
  const learned = learnedMemory
    .filter((e) => e.bucket !== 'fixedRules')
    .map((e) => `[${e.bucket}] ${e.category}: ${e.content}`)
  return [...fixed, ...squadNotes, ...learned]
}

export async function orchestrateChat(
  userMessage: string,
  learnedMemory: BrandMemoryEntry[] = []
): Promise<ChatResponse> {
  const channels = parseChannels(userMessage)
  const product = parseProduct(userMessage)
  const campaign = parseCampaign(userMessage)
  const promo = parsePromo(userMessage)
  const tone = parseTone(userMessage)
  const squadCtx = loadSquadContext()

  // Campanhas temporárias ativas enriquecem o contexto sazonal
  const now = Date.now()
  const allTempCampaigns = await readTemporaryCampaigns()
  const activeTempCampaigns = allTempCampaigns.filter((c) => c.validUntil > now)
  const tempCampaignNotes = activeTempCampaigns.map(
    (c) => `[campanha-temp] ${c.name}: ${c.description}`
  )

  const memoryUsed = [
    ...buildMemorySummary(learnedMemory, squadCtx),
    ...tempCampaignNotes,
  ]
  const agentChain = selectAgents(userMessage, channels)

  const objective = campaign
    ? `Campaña ${campaign}`
    : userMessage.slice(0, 80)

  const outputs = await Promise.all(
    channels.map((channel) => {
      const input: GeneratePieceRequest = {
        channel,
        objective,
        product,
        promo,
        campaign,
        tone,
      }
      const template = templatesByChannel[channel][0]
      return generateWithProvider({ input, template, brandBrain, memorySummary: memoryUsed })
    })
  )

  const channelNames = outputs.map((o) => channelLabels[o.channel]).join(' + ')
  const campaignChunk = campaign ? ` — campaña ${campaign}` : ''
  const promoChunk = promo ? ` · ${promo}` : ''

  const message =
    outputs.length === 1
      ? `Generé una pieza para ${channelLabels[outputs[0].channel]} con foco en ${product}${promoChunk}${campaignChunk}.`
      : `Generé ${outputs.length} piezas (${channelNames}) con foco en ${product}${promoChunk}${campaignChunk}.`

  return {
    message,
    agentChain,
    outputs,
    memoryUsed,
    squadSources: squadCtx.sources.length > 0 ? squadCtx.sources : undefined,
  }
}
