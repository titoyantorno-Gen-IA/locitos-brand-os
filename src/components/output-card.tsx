'use client'

import { generateVisualBrief } from '@/lib/visual-brief'
import type { GeneratedPiece, DraftStatus } from '@/types'

const channelLabels: Record<GeneratedPiece['channel'], string> = {
  instagram_post: 'Instagram Post',
  instagram_story: 'Instagram Story',
  tv_vertical: 'TV Vertical',
  print_a4: 'Impreso A4',
}

const channelColors: Record<GeneratedPiece['channel'], string> = {
  instagram_post: 'pill accent',
  instagram_story: 'pill soft',
  tv_vertical: 'pill warm',
  print_a4: 'pill neutral',
}

type Props = {
  piece: GeneratedPiece
  draftStatus?: DraftStatus
  onApprove?: () => void
  onReject?: () => void
}

export function OutputCard({ piece, draftStatus, onApprove, onReject }: Props) {
  function downloadBrief() {
    const html = generateVisualBrief(piece)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `locitos-brief-${piece.channel}-${Date.now()}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isApproved = draftStatus === 'approved'
  const isRejected = draftStatus === 'rejected'

  return (
    <div className={`output-card${isApproved ? ' output-card--approved' : ''}${isRejected ? ' output-card--rejected' : ''}`}>
      <div className="output-card-header">
        <span className={channelColors[piece.channel]}>
          {channelLabels[piece.channel]}
        </span>
        <span className="output-provider">{piece.provider}</span>
        {isApproved && <span className="output-status-badge output-status-badge--approved">✓ Aprobado</span>}
        {isRejected && <span className="output-status-badge output-status-badge--rejected">✕ Rechazado</span>}
      </div>

      <h3 className="output-title">{piece.title}</h3>

      <p className="output-primary">{piece.primaryCopy}</p>
      <p className="output-secondary">{piece.secondaryCopy}</p>

      <div className="output-cta">{piece.cta}</div>

      <div className="output-section">
        <span className="output-label">Dirección visual</span>
        <p>{piece.visualDirection}</p>
      </div>

      <div className="output-section">
        <span className="output-label">Exportar</span>
        <p>{piece.exportNotes}</p>
      </div>

      <div className="output-variants">
        {piece.variants.map((v) => (
          <span key={v} className="variant-chip">{v}</span>
        ))}
      </div>

      {/* Acciones */}
      <div className="output-actions">
        <button
          className="output-action-btn output-action-btn--download"
          onClick={downloadBrief}
          title="Descargar brief de producción"
        >
          ↓ Brief HTML
        </button>
        {onApprove && !isApproved && (
          <button
            className="output-action-btn output-action-btn--approve"
            onClick={onApprove}
          >
            ✓ Aprobar
          </button>
        )}
        {onReject && !isRejected && (
          <button
            className="output-action-btn output-action-btn--reject"
            onClick={onReject}
          >
            ✕ Rechazar
          </button>
        )}
      </div>
    </div>
  )
}
