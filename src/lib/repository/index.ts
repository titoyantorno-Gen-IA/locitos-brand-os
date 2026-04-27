/**
 * repository/index.ts
 *
 * Exporta o repositório ativo. Para trocar o backend de persistência,
 * basta mudar as implementações aqui — routes, orchestrator e UI não mudam.
 */

export { sqliteMemoryRepository as memoryRepository } from './sqlite'
export { sqliteDraftRepository as draftRepository } from './sqlite'
export { sqliteTemporaryCampaignRepository as temporaryCampaignRepository } from './sqlite'
export { sqlitePendingInferenceRepository as pendingInferenceRepository } from './sqlite'
export type {
  MemoryRepository,
  DraftRepository,
  TemporaryCampaignRepository,
  PendingInferenceRepository,
  TemporaryCampaign,
  PendingInference,
} from './types'
