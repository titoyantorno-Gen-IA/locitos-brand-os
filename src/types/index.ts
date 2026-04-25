export type Channel =
  | 'instagram_post'
  | 'instagram_story'
  | 'tv_vertical'
  | 'print_a4'

export type ProductSeed = {
  name: string
  category: string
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
  voice: {
    summary: string
    doSay: string[]
    avoid: string[]
  }
  channels: Channel[]
  products: ProductSeed[]
  campaigns: string[]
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
  draftId?: string   // id do draft auto-salvo (se gerou outputs)
}

// --- Campaign Drafts ---

export type CampaignDraft = {
  id: string
  title: string           // extraído do primeiro output ou da mensagem do usuário
  userMessage: string     // pedido original em linguagem natural
  outputs: GeneratedPiece[]
  agentChain: AgentRole[]
  createdAt: number
  updatedAt: number
  status: 'draft' | 'approved'
}

// Quatro buckets de memória — nunca misturar fixed com learned
export type MemoryBucket =
  | 'fixedRules'
  | 'learnedPreferences'
  | 'approvedReferences'
  | 'rejectedReferences'

export type BrandMemoryEntry = {
  id: string
  bucket: MemoryBucket
  category: string
  content: string
  source: string
  learnedAt?: number
}
