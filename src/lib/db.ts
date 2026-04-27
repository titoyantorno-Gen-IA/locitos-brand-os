/**
 * db.ts
 *
 * Inicialização do banco SQLite (better-sqlite3).
 * Gerencia: abertura, criação de schema, migração de dados legados e singleton de conexão.
 *
 * Em testes, chamar `initDb(':memory:')` + `closeDb()` para isolamento completo.
 */

import Database from 'better-sqlite3'
import path from 'path'
import { existsSync, readFileSync, mkdirSync } from 'fs'
import type { BrandMemoryEntry, CampaignDraft } from '@/types'

// ─── Singleton ────────────────────────────────────────────────────────────────

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!_db) initDb()
  return _db!
}

export function initDb(dbPath?: string): Database.Database {
  const resolvedPath =
    dbPath ??
    process.env.DB_PATH ??
    path.join(process.cwd(), 'data', 'locitos-brand-os.db')

  // Garante que o diretório existe (exceto :memory:)
  if (resolvedPath !== ':memory:') {
    const dir = path.dirname(resolvedPath)
    mkdirSync(dir, { recursive: true })
  }

  const db = new Database(resolvedPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  runSchema(db)
  runMigrations(db, resolvedPath)

  _db = db
  return db
}

export function closeDb(): void {
  _db?.close()
  _db = null
}

// ─── Schema ───────────────────────────────────────────────────────────────────

function runSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      name     TEXT PRIMARY KEY,
      ran_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS brand_memory (
      id          TEXT    PRIMARY KEY,
      bucket      TEXT    NOT NULL,
      category    TEXT    NOT NULL DEFAULT '',
      content     TEXT    NOT NULL,
      source      TEXT    NOT NULL DEFAULT '',
      learned_at  INTEGER NOT NULL DEFAULT 0,
      user_id     TEXT    NOT NULL DEFAULT 'default'
    );

    CREATE INDEX IF NOT EXISTS idx_brand_memory_bucket
      ON brand_memory(bucket);

    CREATE TABLE IF NOT EXISTS campaign_drafts (
      id           TEXT    PRIMARY KEY,
      title        TEXT    NOT NULL,
      user_message TEXT    NOT NULL,
      outputs      TEXT    NOT NULL,
      agent_chain  TEXT    NOT NULL DEFAULT '[]',
      created_at   INTEGER NOT NULL,
      updated_at   INTEGER NOT NULL,
      status       TEXT    NOT NULL DEFAULT 'draft',
      user_id      TEXT    NOT NULL DEFAULT 'default'
    );

    CREATE INDEX IF NOT EXISTS idx_campaign_drafts_updated
      ON campaign_drafts(updated_at DESC);

    CREATE TABLE IF NOT EXISTS temporary_campaigns (
      id          TEXT    PRIMARY KEY,
      name        TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      valid_until INTEGER,
      created_at  INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pending_inferences (
      id               TEXT    PRIMARY KEY,
      description      TEXT    NOT NULL,
      source_feedback  TEXT    NOT NULL DEFAULT '',
      created_at       INTEGER NOT NULL DEFAULT 0
    );
  `)
}

// ─── Migração de dados legados (data/*.json → SQLite) ─────────────────────────

function runMigrations(db: Database.Database, dbPath: string): void {
  // Em modo :memory: ou testes, pula migração de arquivos
  if (dbPath === ':memory:') return

  const dataDir = path.join(process.cwd(), 'data')

  // Migração 1: brand-memory.json
  const memMigrationName = 'json_brand_memory_v1'
  const memAlreadyRan = db
    .prepare('SELECT 1 FROM migrations WHERE name = ?')
    .get(memMigrationName)

  if (!memAlreadyRan) {
    const memFile = path.join(dataDir, 'brand-memory.json')
    if (existsSync(memFile)) {
      try {
        type MemoryFile = {
          learnedPreferences?: BrandMemoryEntry[]
          approvedReferences?: BrandMemoryEntry[]
          rejectedReferences?: BrandMemoryEntry[]
        }
        const raw = JSON.parse(readFileSync(memFile, 'utf-8')) as MemoryFile
        const entries: BrandMemoryEntry[] = [
          ...(raw.learnedPreferences ?? []),
          ...(raw.approvedReferences ?? []),
          ...(raw.rejectedReferences ?? []),
        ]

        const insert = db.prepare(`
          INSERT OR IGNORE INTO brand_memory
            (id, bucket, category, content, source, learned_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `)
        const migrateBatch = db.transaction((rows: BrandMemoryEntry[]) => {
          for (const e of rows) {
            insert.run(
              e.id,
              e.bucket,
              e.category ?? '',
              e.content,
              e.source ?? '',
              e.learnedAt ?? Date.now()
            )
          }
        })
        migrateBatch(entries)
        console.info(`[db] migrated ${entries.length} memory entries from JSON`)
      } catch (err) {
        console.warn('[db] brand-memory.json migration failed — skipping:', err)
      }
    }
    db.prepare('INSERT INTO migrations (name, ran_at) VALUES (?, ?)').run(
      memMigrationName,
      Date.now()
    )
  }

  // Migração 2: campaign-drafts.json
  const draftsMigrationName = 'json_campaign_drafts_v1'
  const draftsAlreadyRan = db
    .prepare('SELECT 1 FROM migrations WHERE name = ?')
    .get(draftsMigrationName)

  if (!draftsAlreadyRan) {
    const draftsFile = path.join(dataDir, 'campaign-drafts.json')
    if (existsSync(draftsFile)) {
      try {
        const drafts = JSON.parse(
          readFileSync(draftsFile, 'utf-8')
        ) as CampaignDraft[]

        const insert = db.prepare(`
          INSERT OR IGNORE INTO campaign_drafts
            (id, title, user_message, outputs, agent_chain, created_at, updated_at, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)
        const migrateBatch = db.transaction((rows: CampaignDraft[]) => {
          for (const d of rows) {
            insert.run(
              d.id,
              d.title,
              d.userMessage,
              JSON.stringify(d.outputs),
              JSON.stringify(d.agentChain ?? []),
              d.createdAt,
              d.updatedAt,
              d.status
            )
          }
        })
        migrateBatch(drafts)
        console.info(`[db] migrated ${drafts.length} drafts from JSON`)
      } catch (err) {
        console.warn('[db] campaign-drafts.json migration failed — skipping:', err)
      }
    }
    db.prepare('INSERT INTO migrations (name, ran_at) VALUES (?, ?)').run(
      draftsMigrationName,
      Date.now()
    )
  }
}
