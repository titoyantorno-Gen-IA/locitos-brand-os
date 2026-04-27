import type { BrandMemoryEntry, MemoryBucket } from '@/types'
import { brandBrain } from './brand-brain'

// ─── REGRAS FIXAS ───────────────────────────────────────────────────────────
// Derivadas do Brand Brain. Imutáveis — a memória aprendida nunca pode
// sobrescrever estes registros. São a fonte de verdade da identidade.

export const fixedRules: BrandMemoryEntry[] = [
  {
    id: 'fixed-positioning',
    bucket: 'fixedRules',
    category: 'Posicionamiento',
    content: brandBrain.positioning.tagline,
    source: 'Brand Brain',
  },
  {
    id: 'fixed-voice',
    bucket: 'fixedRules',
    category: 'Voz de marca',
    content: brandBrain.voice.summary,
    source: 'Brand Brain',
  },
  {
    id: 'fixed-do-say',
    bucket: 'fixedRules',
    category: 'Decir siempre',
    content: brandBrain.voice.doSay.join(' · '),
    source: 'Brand Brain',
  },
  {
    id: 'fixed-avoid',
    bucket: 'fixedRules',
    category: 'Evitar siempre',
    content: brandBrain.voice.avoid.join(' · '),
    source: 'Brand Brain',
  },
  {
    id: 'fixed-products',
    bucket: 'fixedRules',
    category: 'Productos base',
    content: brandBrain.products.map((p) => p.name).join(', '),
    source: 'Brand Brain',
  },
  {
    id: 'fixed-campaigns',
    bucket: 'fixedRules',
    category: 'Fechas / campañas',
    content: brandBrain.campaigns.join(' · '),
    source: 'Brand Brain',
  },
]

// IDs reservados — memória aprendida não pode sobrescrever
const FIXED_IDS = new Set(fixedRules.map((r) => r.id))

// ─── MEMÓRIA APRENDIDA (client-owned, localStorage) ─────────────────────────
// Separada em 3 buckets independentes. O servidor nunca lê localStorage.
// O cliente envia learnedMemory em cada request ao /api/chat.

const STORAGE_KEY = 'locitos_brand_memory_v1'

type StoredMemory = {
  learnedPreferences: BrandMemoryEntry[]
  approvedReferences: BrandMemoryEntry[]
  rejectedReferences: BrandMemoryEntry[]
}

function readStorage(): StoredMemory {
  if (typeof window === 'undefined') {
    return { learnedPreferences: [], approvedReferences: [], rejectedReferences: [] }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw
      ? (JSON.parse(raw) as StoredMemory)
      : { learnedPreferences: [], approvedReferences: [], rejectedReferences: [] }
  } catch {
    return { learnedPreferences: [], approvedReferences: [], rejectedReferences: [] }
  }
}

function writeStorage(data: StoredMemory): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage unavailable — silent fail
  }
}

export function getLearnedMemory(): BrandMemoryEntry[] {
  const stored = readStorage()
  return [
    ...stored.learnedPreferences,
    ...stored.approvedReferences,
    ...stored.rejectedReferences,
  ]
}

type LocalBucket = keyof StoredMemory // 'learnedPreferences' | 'approvedReferences' | 'rejectedReferences'

export function getMemoryByBucket(
  bucket: Exclude<MemoryBucket, 'fixedRules' | 'temporaryCampaigns' | 'pendingInferences'>
): BrandMemoryEntry[] {
  const stored = readStorage()
  return stored[bucket as LocalBucket] ?? []
}

// Salva entrada no bucket correto.
// Regra de proteção: não pode salvar em fixedRules nem sobrescrever um ID fixo.
export function saveLearnedEntry(
  bucket: LocalBucket,
  entry: Omit<BrandMemoryEntry, 'id' | 'bucket'>
): void {
  const stored = readStorage()
  const newEntry: BrandMemoryEntry = {
    ...entry,
    id: `${bucket}-${Date.now()}`,
    bucket,
    learnedAt: Date.now(),
  }

  // Proteção: se por algum motivo o id coincide com uma regra fixa, rejeitamos
  if (FIXED_IDS.has(newEntry.id)) return

  stored[bucket] = [...stored[bucket], newEntry]
  writeStorage(stored)
}

// Resumen de regras fixas para incluir no contexto de geração (server-safe)
export function getFixedMemorySummary(): string[] {
  return fixedRules.map((r) => `${r.category}: ${r.content}`)
}
