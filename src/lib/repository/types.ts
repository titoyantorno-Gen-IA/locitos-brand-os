/**
 * repository/types.ts
 *
 * Interfaces de repositório para memória aprendida e campaign drafts.
 * Desacopla a lógica de negócio do backend de persistência — qualquer
 * implementação (SQLite, Supabase, Redis...) só precisa satisfazer estas interfaces.
 *
 * REGRA: fixedRules nunca aparecem aqui — ficam em brand-memory.ts.
 */

import type { BrandMemoryEntry, CampaignDraft, MemoryBucket } from '@/types'

export type TemporaryCampaign = {
  id: string
  name: string
  description: string
  validUntil?: number
  createdAt: number
}

export type PendingInference = {
  id: string
  description: string
  sourceFeedback: string
  createdAt: number
}

export interface MemoryRepository {
  /** Retorna todas as entradas de memória aprendida (os 3 buckets mutáveis). */
  readAll(): BrandMemoryEntry[]

  /** Retorna entradas de um bucket específico. */
  readByBucket(bucket: Exclude<MemoryBucket, 'fixedRules'>): BrandMemoryEntry[]

  /** Persiste uma nova entrada. fixedRules devem ser bloqueadas antes de chegar aqui. */
  append(entry: BrandMemoryEntry): void
}

export interface TemporaryCampaignRepository {
  readAll(): TemporaryCampaign[]
  save(campaign: TemporaryCampaign): void
  deleteById(id: string): void
}

export interface PendingInferenceRepository {
  readAll(): PendingInference[]
  save(inference: PendingInference): void
  confirm(id: string): BrandMemoryEntry
  discard(id: string): void
}

export interface DraftRepository {
  /** Retorna todos os drafts ordenados pelo mais recente. */
  readAll(): CampaignDraft[]

  /** Retorna um draft pelo id, ou null se não existir. */
  readById(id: string): CampaignDraft | null

  /** Cria ou atualiza um draft (upsert por id). Mantém máximo de 50. */
  save(draft: CampaignDraft): void

  /** Atualiza só o status e updatedAt de um draft existente. */
  updateStatus(id: string, status: CampaignDraft['status']): void
}
