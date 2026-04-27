/**
 * persistence.ts
 *
 * API pública de persistência para memória aprendida e campaign drafts.
 * Delega para o repositório ativo (SQLite por padrão).
 *
 * Para trocar o backend: atualizar src/lib/repository/index.ts.
 * Routes, orchestrator e componentes não precisam mudar.
 *
 * REGRA: fixedRules nunca passam por aqui — ficam em brand-memory.ts.
 */

import {
  memoryRepository,
  draftRepository,
  temporaryCampaignRepository,
  pendingInferenceRepository,
} from '@/lib/repository'
import type {
  TemporaryCampaign,
  PendingInference,
} from '@/lib/repository'
import type { BrandMemoryEntry, CampaignDraft, MemoryBucket } from '@/types'

// ─── Memória aprendida ────────────────────────────────────────────────────────

export async function readPersistedMemory(): Promise<BrandMemoryEntry[]> {
  try {
    return memoryRepository.readAll()
  } catch (err) {
    console.error('[persistence] readPersistedMemory failed — returning empty:', err)
    return []
  }
}

export async function appendMemoryEntry(
  entry: BrandMemoryEntry
): Promise<void> {
  // Proteção crítica: fixedRules nunca persistem
  if (entry.bucket === 'fixedRules') return

  try {
    memoryRepository.append(entry)
  } catch (err) {
    console.error('[persistence] appendMemoryEntry failed:', err)
  }
}

export async function readMemoryByBucket(
  bucket: Exclude<MemoryBucket, 'fixedRules'>
): Promise<BrandMemoryEntry[]> {
  try {
    return memoryRepository.readByBucket(bucket)
  } catch (err) {
    console.error('[persistence] readMemoryByBucket failed — returning empty:', err)
    return []
  }
}

// ─── Campaign drafts ──────────────────────────────────────────────────────────

export async function readDrafts(): Promise<CampaignDraft[]> {
  try {
    return draftRepository.readAll()
  } catch (err) {
    console.error('[persistence] readDrafts failed — returning empty:', err)
    return []
  }
}

export async function saveDraft(draft: CampaignDraft): Promise<void> {
  try {
    draftRepository.save(draft)
  } catch (err) {
    console.error('[persistence] saveDraft failed:', err)
  }
}

export async function getDraftById(id: string): Promise<CampaignDraft | null> {
  try {
    return draftRepository.readById(id)
  } catch (err) {
    console.error('[persistence] getDraftById failed — returning null:', err)
    return null
  }
}

export async function updateDraftStatus(
  id: string,
  status: CampaignDraft['status']
): Promise<void> {
  try {
    draftRepository.updateStatus(id, status)
  } catch (err) {
    console.error('[persistence] updateDraftStatus failed:', err)
  }
}

// ─── Temporary Campaigns ──────────────────────────────────────────────────────

export async function readTemporaryCampaigns(): Promise<TemporaryCampaign[]> {
  try {
    return temporaryCampaignRepository.readAll()
  } catch (err) {
    console.error('[persistence] readTemporaryCampaigns failed:', err)
    return []
  }
}

export async function saveTemporaryCampaign(campaign: TemporaryCampaign): Promise<void> {
  try {
    temporaryCampaignRepository.save(campaign)
  } catch (err) {
    console.error('[persistence] saveTemporaryCampaign failed:', err)
  }
}

// ─── Pending Inferences ───────────────────────────────────────────────────────

export async function readPendingInferences(): Promise<PendingInference[]> {
  try {
    return pendingInferenceRepository.readAll()
  } catch (err) {
    console.error('[persistence] readPendingInferences failed:', err)
    return []
  }
}

export async function savePendingInference(inference: PendingInference): Promise<void> {
  try {
    pendingInferenceRepository.save(inference)
  } catch (err) {
    console.error('[persistence] savePendingInference failed:', err)
  }
}

export async function confirmPendingInference(id: string): Promise<BrandMemoryEntry | null> {
  try {
    return pendingInferenceRepository.confirm(id)
  } catch (err) {
    console.error('[persistence] confirmPendingInference failed:', err)
    return null
  }
}

export async function discardPendingInference(id: string): Promise<void> {
  try {
    pendingInferenceRepository.discard(id)
  } catch (err) {
    console.error('[persistence] discardPendingInference failed:', err)
  }
}
