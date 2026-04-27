/**
 * repository/sqlite.ts
 *
 * Implementação SQLite de MemoryRepository e DraftRepository.
 * Usa better-sqlite3 (síncrono) via getDb().
 */

import { getDb } from '@/lib/db'
import type { BrandMemoryEntry, CampaignDraft, MemoryBucket } from '@/types'
import type {
  MemoryRepository,
  DraftRepository,
  TemporaryCampaignRepository,
  PendingInferenceRepository,
  TemporaryCampaign,
  PendingInference,
} from './types'

// ─── Tipos das linhas do banco ────────────────────────────────────────────────

type MemoryRow = {
  id: string
  bucket: string
  category: string
  content: string
  source: string
  learned_at: number
}

type DraftRow = {
  id: string
  title: string
  user_message: string
  outputs: string
  agent_chain: string
  created_at: number
  updated_at: number
  status: string
}

function rowToEntry(row: MemoryRow): BrandMemoryEntry {
  return {
    id: row.id,
    bucket: row.bucket as BrandMemoryEntry['bucket'],
    category: row.category,
    content: row.content,
    source: row.source,
    learnedAt: row.learned_at,
  }
}

function rowToDraft(row: DraftRow): CampaignDraft {
  return {
    id: row.id,
    title: row.title,
    userMessage: row.user_message,
    outputs: JSON.parse(row.outputs) as CampaignDraft['outputs'],
    agentChain: JSON.parse(row.agent_chain) as CampaignDraft['agentChain'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status as CampaignDraft['status'],
  }
}

// ─── SqliteMemoryRepository ───────────────────────────────────────────────────

export const sqliteMemoryRepository: MemoryRepository = {
  readAll() {
    const rows = getDb()
      .prepare(
        `SELECT * FROM brand_memory
         WHERE bucket IN ('learnedPreferences','approvedReferences','rejectedReferences')
         ORDER BY learned_at ASC`
      )
      .all() as MemoryRow[]
    return rows.map(rowToEntry)
  },

  readByBucket(bucket: Exclude<MemoryBucket, 'fixedRules'>) {
    const rows = getDb()
      .prepare(
        `SELECT * FROM brand_memory WHERE bucket = ? ORDER BY learned_at ASC`
      )
      .all(bucket) as MemoryRow[]
    return rows.map(rowToEntry)
  },

  append(entry: BrandMemoryEntry) {
    getDb()
      .prepare(
        `INSERT OR REPLACE INTO brand_memory
           (id, bucket, category, content, source, learned_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        entry.id,
        entry.bucket,
        entry.category ?? '',
        entry.content,
        entry.source ?? '',
        entry.learnedAt ?? Date.now()
      )
  },
}

// ─── SqliteTemporaryCampaignRepository ───────────────────────────────────────

type TempCampaignRow = {
  id: string
  name: string
  description: string
  valid_until: number | null
  created_at: number
}

function rowToTempCampaign(row: TempCampaignRow): TemporaryCampaign {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    validUntil: row.valid_until ?? undefined,
    createdAt: row.created_at,
  }
}

export const sqliteTemporaryCampaignRepository: TemporaryCampaignRepository = {
  readAll() {
    const rows = getDb()
      .prepare(`SELECT * FROM temporary_campaigns ORDER BY created_at DESC`)
      .all() as TempCampaignRow[]
    return rows.map(rowToTempCampaign)
  },
  save(campaign: TemporaryCampaign) {
    getDb()
      .prepare(
        `INSERT OR REPLACE INTO temporary_campaigns
           (id, name, description, valid_until, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        campaign.id,
        campaign.name,
        campaign.description ?? '',
        campaign.validUntil ?? null,
        campaign.createdAt
      )
  },
  deleteById(id: string) {
    getDb().prepare(`DELETE FROM temporary_campaigns WHERE id = ?`).run(id)
  },
}

// ─── SqlitePendingInferenceRepository ────────────────────────────────────────

type PendingInferenceRow = {
  id: string
  description: string
  source_feedback: string
  created_at: number
}

function rowToPendingInference(row: PendingInferenceRow): PendingInference {
  return {
    id: row.id,
    description: row.description,
    sourceFeedback: row.source_feedback,
    createdAt: row.created_at,
  }
}

export const sqlitePendingInferenceRepository: PendingInferenceRepository = {
  readAll() {
    const rows = getDb()
      .prepare(`SELECT * FROM pending_inferences ORDER BY created_at DESC`)
      .all() as PendingInferenceRow[]
    return rows.map(rowToPendingInference)
  },
  save(inference: PendingInference) {
    getDb()
      .prepare(
        `INSERT OR REPLACE INTO pending_inferences
           (id, description, source_feedback, created_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(
        inference.id,
        inference.description,
        inference.sourceFeedback ?? '',
        inference.createdAt
      )
  },
  confirm(id: string): BrandMemoryEntry {
    const row = getDb()
      .prepare(`SELECT * FROM pending_inferences WHERE id = ?`)
      .get(id) as PendingInferenceRow | undefined
    if (!row) throw new Error(`Pending inference ${id} not found`)

    const entry: BrandMemoryEntry = {
      id: `learned-${id}`,
      bucket: 'learnedPreferences',
      category: 'Inferencia confirmada',
      content: row.description,
      source: row.source_feedback,
      learnedAt: Date.now(),
    }
    getDb()
      .prepare(
        `INSERT OR REPLACE INTO brand_memory
           (id, bucket, category, content, source, learned_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(entry.id, entry.bucket, entry.category, entry.content, entry.source, entry.learnedAt)

    this.discard(id)
    return entry
  },
  discard(id: string) {
    getDb().prepare(`DELETE FROM pending_inferences WHERE id = ?`).run(id)
  },
}

// ─── SqliteDraftRepository ────────────────────────────────────────────────────

export const sqliteDraftRepository: DraftRepository = {
  readAll() {
    const rows = getDb()
      .prepare(
        `SELECT * FROM campaign_drafts ORDER BY updated_at DESC LIMIT 50`
      )
      .all() as DraftRow[]
    return rows.map(rowToDraft)
  },

  readById(id: string) {
    const row = getDb()
      .prepare(`SELECT * FROM campaign_drafts WHERE id = ?`)
      .get(id) as DraftRow | undefined
    return row ? rowToDraft(row) : null
  },

  save(draft: CampaignDraft) {
    getDb()
      .prepare(
        `INSERT INTO campaign_drafts
           (id, title, user_message, outputs, agent_chain, created_at, updated_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title        = excluded.title,
           user_message = excluded.user_message,
           outputs      = excluded.outputs,
           agent_chain  = excluded.agent_chain,
           updated_at   = excluded.updated_at,
           status       = excluded.status`
      )
      .run(
        draft.id,
        draft.title,
        draft.userMessage,
        JSON.stringify(draft.outputs),
        JSON.stringify(draft.agentChain ?? []),
        draft.createdAt,
        draft.updatedAt,
        draft.status
      )
  },

  updateStatus(id: string, status: CampaignDraft['status']) {
    getDb()
      .prepare(
        `UPDATE campaign_drafts SET status = ?, updated_at = ? WHERE id = ?`
      )
      .run(status, Date.now(), id)
  },
}
