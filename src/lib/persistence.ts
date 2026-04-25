/**
 * persistence.ts
 *
 * Camada de I/O para memória aprendida e campaign drafts.
 * Implementação atual: JSON files em /data/.
 *
 * Para migrar para DB/Supabase: substituir as funções read* e write*
 * abaixo. O resto do sistema (orchestrator, routes, components)
 * não precisa mudar.
 *
 * REGRA: fixedRules nunca passam por aqui — ficam em brand-memory.ts.
 */

import { promises as fs } from 'fs'
import path from 'path'
import type { BrandMemoryEntry, CampaignDraft, MemoryBucket } from '@/types'

// ─── Paths ────────────────────────────────────────────────────────────────────

const DATA_DIR = path.join(process.cwd(), 'data')
const MEMORY_FILE = path.join(DATA_DIR, 'brand-memory.json')
const DRAFTS_FILE = path.join(DATA_DIR, 'campaign-drafts.json')

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJson(filePath: string, data: unknown): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

// ─── Tipos de arquivo ─────────────────────────────────────────────────────────

type MemoryFile = {
  learnedPreferences: BrandMemoryEntry[]
  approvedReferences: BrandMemoryEntry[]
  rejectedReferences: BrandMemoryEntry[]
}

const EMPTY_MEMORY: MemoryFile = {
  learnedPreferences: [],
  approvedReferences: [],
  rejectedReferences: [],
}

// ─── Memória aprendida ────────────────────────────────────────────────────────

export async function readPersistedMemory(): Promise<BrandMemoryEntry[]> {
  const file = await readJson<MemoryFile>(MEMORY_FILE, EMPTY_MEMORY)
  return [
    ...file.learnedPreferences,
    ...file.approvedReferences,
    ...file.rejectedReferences,
  ]
}

export async function appendMemoryEntry(
  entry: BrandMemoryEntry
): Promise<void> {
  // Proteção: fixedRules nunca persistem aqui
  if (entry.bucket === 'fixedRules') return

  const file = await readJson<MemoryFile>(MEMORY_FILE, EMPTY_MEMORY)
  const bucket = entry.bucket as keyof MemoryFile
  file[bucket] = [...file[bucket], entry]
  await writeJson(MEMORY_FILE, file)
}

export async function readMemoryByBucket(
  bucket: Exclude<MemoryBucket, 'fixedRules'>
): Promise<BrandMemoryEntry[]> {
  const file = await readJson<MemoryFile>(MEMORY_FILE, EMPTY_MEMORY)
  return file[bucket]
}

// ─── Campaign drafts ──────────────────────────────────────────────────────────

export async function readDrafts(): Promise<CampaignDraft[]> {
  return readJson<CampaignDraft[]>(DRAFTS_FILE, [])
}

export async function saveDraft(draft: CampaignDraft): Promise<void> {
  const drafts = await readDrafts()
  const existing = drafts.findIndex((d) => d.id === draft.id)
  if (existing >= 0) {
    drafts[existing] = draft
  } else {
    drafts.unshift(draft) // novos drafts no início
  }
  // Mantém máximo de 50 drafts
  await writeJson(DRAFTS_FILE, drafts.slice(0, 50))
}

export async function getDraftById(id: string): Promise<CampaignDraft | null> {
  const drafts = await readDrafts()
  return drafts.find((d) => d.id === id) ?? null
}

export async function updateDraftStatus(
  id: string,
  status: CampaignDraft['status']
): Promise<void> {
  const drafts = await readDrafts()
  const idx = drafts.findIndex((d) => d.id === id)
  if (idx >= 0) {
    drafts[idx] = { ...drafts[idx], status, updatedAt: Date.now() }
    await writeJson(DRAFTS_FILE, drafts)
  }
}
