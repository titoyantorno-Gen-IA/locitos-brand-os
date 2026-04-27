import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { initDb, closeDb } from '@/lib/db'
import type { BrandMemoryEntry, CampaignDraft } from '@/types'

// Cada test recebe um banco in-memory limpo — sem mocks de fs.
beforeEach(() => {
  initDb(':memory:')
})
afterEach(() => {
  closeDb()
})

import {
  readPersistedMemory,
  appendMemoryEntry,
  readMemoryByBucket,
  readDrafts,
  saveDraft,
  getDraftById,
  updateDraftStatus,
} from '@/lib/persistence'

const mockEntry = (overrides: Partial<BrandMemoryEntry> = {}): BrandMemoryEntry => ({
  id: 'test-entry-1',
  bucket: 'learnedPreferences',
  category: 'Teste',
  content: 'Conteúdo de teste',
  source: 'Teste',
  learnedAt: Date.now(),
  ...overrides,
})

const mockDraft = (overrides: Partial<CampaignDraft> = {}): CampaignDraft => ({
  id: 'draft-test-1',
  title: 'Draft de teste',
  userMessage: 'Quero um brownie',
  outputs: [],
  agentChain: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
  status: 'draft',
  ...overrides,
})

// ─── Memória aprendida ────────────────────────────────────────────────────────

describe('persistence — memória', () => {
  it('readPersistedMemory retorna array vazio quando não há entradas', async () => {
    const result = await readPersistedMemory()
    expect(result).toEqual([])
  })

  it('appendMemoryEntry persiste entrada no bucket correto', async () => {
    const entry = mockEntry()
    await appendMemoryEntry(entry)
    const result = await readPersistedMemory()
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('test-entry-1')
    expect(result[0].bucket).toBe('learnedPreferences')
  })

  it('fixedRules nunca são persistidas (proteção crítica)', async () => {
    const fixedEntry = mockEntry({ bucket: 'fixedRules', id: 'hack-fixed' })
    await appendMemoryEntry(fixedEntry)
    const result = await readPersistedMemory()
    expect(result).toHaveLength(0)
  })

  it('appendMemoryEntry funciona com approvedReferences', async () => {
    const entry = mockEntry({ bucket: 'approvedReferences', id: 'approved-1' })
    await appendMemoryEntry(entry)
    const result = await readPersistedMemory()
    expect(result[0].id).toBe('approved-1')
    expect(result[0].bucket).toBe('approvedReferences')
  })

  it('appendMemoryEntry funciona com rejectedReferences', async () => {
    const entry = mockEntry({ bucket: 'rejectedReferences', id: 'rejected-1' })
    await appendMemoryEntry(entry)
    const result = await readPersistedMemory()
    expect(result[0].id).toBe('rejected-1')
  })

  it('readMemoryByBucket retorna só o bucket solicitado', async () => {
    await appendMemoryEntry(mockEntry({ id: 'pref-1', bucket: 'learnedPreferences' }))
    await appendMemoryEntry(mockEntry({ id: 'appr-1', bucket: 'approvedReferences' }))

    const prefs = await readMemoryByBucket('learnedPreferences')
    expect(prefs).toHaveLength(1)
    expect(prefs[0].id).toBe('pref-1')

    const approved = await readMemoryByBucket('approvedReferences')
    expect(approved).toHaveLength(1)
    expect(approved[0].id).toBe('appr-1')
  })

  it('readPersistedMemory retorna os 3 buckets combinados', async () => {
    await appendMemoryEntry(mockEntry({ id: 'e1', bucket: 'learnedPreferences' }))
    await appendMemoryEntry(mockEntry({ id: 'e2', bucket: 'approvedReferences' }))
    await appendMemoryEntry(mockEntry({ id: 'e3', bucket: 'rejectedReferences' }))
    const result = await readPersistedMemory()
    expect(result).toHaveLength(3)
  })
})

// ─── Campaign drafts ──────────────────────────────────────────────────────────

describe('persistence — drafts', () => {
  it('readDrafts retorna array vazio quando não há drafts', async () => {
    const result = await readDrafts()
    expect(result).toEqual([])
  })

  it('saveDraft insere novo draft', async () => {
    const draft = mockDraft()
    await saveDraft(draft)
    const result = await readDrafts()
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('draft-test-1')
  })

  it('saveDraft atualiza draft existente (upsert por id)', async () => {
    const original = mockDraft({ title: 'Original' })
    await saveDraft(original)
    const updated = mockDraft({ title: 'Atualizado' })
    await saveDraft(updated)
    const result = await readDrafts()
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('Atualizado')
  })

  it('getDraftById retorna null para id inexistente', async () => {
    const result = await getDraftById('nao-existe')
    expect(result).toBeNull()
  })

  it('getDraftById encontra draft por id', async () => {
    const draft = mockDraft()
    await saveDraft(draft)
    const result = await getDraftById('draft-test-1')
    expect(result?.id).toBe('draft-test-1')
  })

  it('updateDraftStatus atualiza status corretamente', async () => {
    await saveDraft(mockDraft({ status: 'draft' }))
    await updateDraftStatus('draft-test-1', 'approved')
    const result = await getDraftById('draft-test-1')
    expect(result?.status).toBe('approved')
  })

  it('readDrafts retorna ordenado por mais recente', async () => {
    const t = Date.now()
    await saveDraft(mockDraft({ id: 'old', title: 'Antigo', updatedAt: t - 1000 }))
    await saveDraft(mockDraft({ id: 'new', title: 'Recente', updatedAt: t }))
    const result = await readDrafts()
    expect(result[0].id).toBe('new')
    expect(result[1].id).toBe('old')
  })
})
