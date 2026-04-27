export type Channel =
  | 'instagram_post'
  | 'instagram_story'
  | 'tv_vertical'
  | 'print_a4'

export type ProductSeed = {
  name: string
  category: string
  description?: string
}

export type ChannelSpec = {
  dimensions: string
  maxCopy: string
  visualPriority: string
  copyRules: string[]
  ctaOptions: string[]
}

export type BrandAsset = {
  label: string
  file: string
}

export type BrandBrain = {
  name: string
  positioning: {
    tagline: string
    summary: string
  }
  llm: {
    provider: string
    fallbackMode: string
  }
  visualIdentity?: {
    palette: Record<string, string>
    typography: Record<string, string>
    mood: string
    never: string[]
  }
  voice: {
    summary: string
    doSay: string[]
    avoid: string[]
  }
  channels: Channel[]
  channelSpecs?: Record<Channel, ChannelSpec>
  products: ProductSeed[]
  campaigns: string[]
  toneGuide?: Record<string, string>
  assets: BrandAsset[]
}

export type TemplateDefinition = {
  id: string
  name: string
  description: string
  dimensions: string
  audienceFit: string
  cta: string
  visualDirection: string
  variants: string[]
}

export type GeneratePieceRequest = {
  objective: string
  channel: Channel
  product: string
  promo: string
  campaign: string
  tone: string
}

export type GeneratedPiece = {
  provider: string
  channel: Channel
  title: string
  primaryCopy: string
  secondaryCopy: string
  cta: string
  visualDirection: string
  exportNotes: string
  variants: string[]
}

// --- Chat types ---

export type AgentRole = {
  id: string
  name: string
  role: string
  icon: string
  color: string
}

export type FeedbackType = 'approved' | 'corrected' | 'rejected'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  agentChain?: AgentRole[]
  outputs?: GeneratedPiece[]
  memoryUsed?: string[]        // contexto que foi enviado ao servidor nessa resposta
  feedback?: FeedbackType | null
  draftId?: string             // id do draft auto-salvo para atualizar status
  squadSources?: string[]      // fuentes de squad usadas nesta resposta
}

export type ChatRequest = {
  message: string
  // Memória client-owned: cliente lê localStorage e envia a cada request.
  // O servidor nunca acessa localStorage diretamente.
  learnedMemory?: BrandMemoryEntry[]
}

export type ChatResponse = {
  message: string
  agentChain: AgentRole[]
  outputs: GeneratedPiece[]
  memoryUsed: string[]
  draftId?: string         // id do draft auto-salvo (se gerou outputs)
  squadSources?: string[]  // arquivos de squad carregados para este pedido
}

// Status operativo de um draft: em construção, aprovado, ou rejeitado
// 'rejected' pode ser promovido de volta a 'draft' para retrabalho
export type DraftStatus = 'draft' | 'approved' | 'rejected'

// --- Campaign Drafts ---

export type CampaignDraft = {
  id: string
  title: string           // extraído do primeiro output ou da mensagem do usuário
  userMessage: string     // pedido original em linguagem natural
  outputs: GeneratedPiece[]
  agentChain: AgentRole[]
  createdAt: number
  updatedAt: number
  status: DraftStatus
}

// Buckets de memória — nunca misturar fixed com learned
// v2.0: adicionados temporaryCampaigns e pendingInferences (PRD seção 17)
export type MemoryBucket =
  | 'fixedRules'
  | 'learnedPreferences'
  | 'approvedReferences'
  | 'rejectedReferences'
  | 'temporaryCampaigns'
  | 'pendingInferences'

export type BrandMemoryEntry = {
  id: string
  bucket: MemoryBucket
  category: string
  content: string
  source: string
  learnedAt?: number
}
