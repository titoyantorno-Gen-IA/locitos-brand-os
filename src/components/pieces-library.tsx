'use client'

import { useEffect, useState, useCallback } from 'react'
import type { CampaignDraft, Channel, DraftStatus } from '@/types'
import { generateVisualBrief } from '@/lib/visual-brief'

const CHANNEL_LABELS: Record<Channel, string> = {
  instagram_post: 'Instagram Post',
  instagram_story: 'Instagram Story',
  tv_vertical: 'TV Vertical',
  print_a4: 'Impreso A4',
}

const STATUS_LABELS: Record<DraftStatus, string> = {
  draft: 'Borrador',
  approved: 'Aprobado',
  rejected: 'Rechazado',
}

type Filters = {
  channel: Channel | 'all'
  status: DraftStatus | 'all'
}

type SelectedPiece = {
  draft: CampaignDraft
  outputIndex: number
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export function PiecesLibrary() {
  const [drafts, setDrafts] = useState<CampaignDraft[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<Filters>({ channel: 'all', status: 'all' })
  const [selected, setSelected] = useState<SelectedPiece | null>(null)

  useEffect(() => {
    fetch('/api/drafts?limit=50')
      .then(r => r.ok ? r.json() : [])
      .then((data: CampaignDraft[]) => setDrafts(Array.isArray(data) ? data : []))
      .catch(() => setDrafts([]))
      .finally(() => setLoading(false))
  }, [])

  // Flatten drafts → pieces with their channel and parent draft
  const allPieces = drafts.flatMap(draft =>
    draft.outputs.map((output, idx) => ({ draft, output, idx }))
  )

  const filtered = allPieces.filter(({ draft, output }) => {
    if (filters.channel !== 'all' && output.channel !== filters.channel) return false
    if (filters.status !== 'all' && draft.status !== filters.status) return false
    return true
  })

  const handleDownload = useCallback((draft: CampaignDraft, outputIndex: number) => {
    const piece = draft.outputs[outputIndex]
    const html = generateVisualBrief(piece)
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `locitos-brief-${piece.channel}-${draft.id}.html`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  return (
    <div className="pieces-shell">
      <div className="pieces-header">
        <h1 className="bb-title">📚 Biblioteca de Piezas</h1>
        <p className="bb-subtitle">{allPieces.length} pieza{allPieces.length !== 1 ? 's' : ''} generada{allPieces.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div className="pieces-filters">
        <div className="pieces-filter-group">
          <label className="pieces-filter-label">Canal</label>
          <div className="pieces-filter-chips">
            <button
              className={`pieces-filter-chip${filters.channel === 'all' ? ' active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, channel: 'all' }))}
            >Todos</button>
            {(['instagram_post', 'instagram_story', 'tv_vertical', 'print_a4'] as Channel[]).map(ch => (
              <button
                key={ch}
                className={`pieces-filter-chip${filters.channel === ch ? ' active' : ''}`}
                onClick={() => setFilters(f => ({ ...f, channel: ch }))}
              >{CHANNEL_LABELS[ch]}</button>
            ))}
          </div>
        </div>
        <div className="pieces-filter-group">
          <label className="pieces-filter-label">Estado</label>
          <div className="pieces-filter-chips">
            <button
              className={`pieces-filter-chip${filters.status === 'all' ? ' active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, status: 'all' }))}
            >Todos</button>
            {(['draft', 'approved', 'rejected'] as DraftStatus[]).map(s => (
              <button
                key={s}
                className={`pieces-filter-chip${filters.status === s ? ' active' : ''}`}
                onClick={() => setFilters(f => ({ ...f, status: s }))}
              >{STATUS_LABELS[s]}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="panel-empty">Cargando piezas…</p>
      ) : filtered.length === 0 ? (
        <p className="panel-empty">No hay piezas con los filtros seleccionados.</p>
      ) : (
        <div className="pieces-grid">
          {filtered.map(({ draft, output, idx }) => (
            <div key={`${draft.id}-${idx}`} className={`piece-card piece-card--${draft.status}`}>
              <div className="piece-card-header">
                <span className="draft-channel-chip">{CHANNEL_LABELS[output.channel]}</span>
                <span className={`draft-badge ${draft.status}`}>{STATUS_LABELS[draft.status]}</span>
              </div>
              <h3 className="piece-card-title">{output.title}</h3>
              <p className="piece-card-copy">{output.primaryCopy}</p>
              <div className="piece-card-footer">
                <span className="draft-date">{formatDate(draft.createdAt)}</span>
                <div className="piece-card-actions">
                  <button
                    className="output-action-btn"
                    onClick={() => setSelected({ draft, outputIndex: idx })}
                  >Ver →</button>
                  {draft.status === 'approved' && (
                    <button
                      className="output-action-btn output-action-btn--download"
                      onClick={() => handleDownload(draft, idx)}
                    >Brief HTML</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="piece-modal-overlay" onClick={() => setSelected(null)}>
          <div className="piece-modal" onClick={e => e.stopPropagation()}>
            <button className="piece-modal-close" onClick={() => setSelected(null)}>✕</button>
            <div className="piece-modal-header">
              <span className="draft-channel-chip">{CHANNEL_LABELS[selected.draft.outputs[selected.outputIndex].channel]}</span>
              <span className={`draft-badge ${selected.draft.status}`}>{STATUS_LABELS[selected.draft.status]}</span>
            </div>
            <h2 className="piece-modal-title">{selected.draft.outputs[selected.outputIndex].title}</h2>
            <div className="piece-modal-body">
              <div className="piece-modal-field">
                <span className="output-label">Copy principal</span>
                <p>{selected.draft.outputs[selected.outputIndex].primaryCopy}</p>
              </div>
              {selected.draft.outputs[selected.outputIndex].secondaryCopy && (
                <div className="piece-modal-field">
                  <span className="output-label">Copy secundario</span>
                  <p>{selected.draft.outputs[selected.outputIndex].secondaryCopy}</p>
                </div>
              )}
              <div className="piece-modal-field">
                <span className="output-label">CTA</span>
                <p>{selected.draft.outputs[selected.outputIndex].cta}</p>
              </div>
              <div className="piece-modal-field">
                <span className="output-label">Dirección visual</span>
                <p>{selected.draft.outputs[selected.outputIndex].visualDirection}</p>
              </div>
              {selected.draft.outputs[selected.outputIndex].exportNotes && (
                <div className="piece-modal-field">
                  <span className="output-label">Notas de exportación</span>
                  <p>{selected.draft.outputs[selected.outputIndex].exportNotes}</p>
                </div>
              )}
            </div>
            {selected.draft.status === 'approved' && (
              <button
                className="output-action-btn output-action-btn--download"
                style={{ marginTop: 16 }}
                onClick={() => handleDownload(selected.draft, selected.outputIndex)}
              >Descargar Brief HTML</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
