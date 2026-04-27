'use client'

import { useState, useEffect, useCallback } from 'react'
import type { CampaignDraft } from '@/types'

const channelLabels: Record<string, string> = {
  instagram_post: 'Post',
  instagram_story: 'Story',
  tv_vertical: 'TV',
  print_a4: 'A4',
}

type Props = {
  onReopen: (draft: CampaignDraft) => void
}

export function DraftsPanel({ onReopen }: Props) {
  const [drafts, setDrafts] = useState<CampaignDraft[]>([])
  const [loading, setLoading] = useState(true)

  const fetchDrafts = useCallback(async () => {
    try {
      const res = await fetch('/api/drafts?limit=10')
      if (res.ok) {
        const data = (await res.json()) as CampaignDraft[]
        setDrafts(data)
      }
    } catch {
      // falha silenciosa — drafts não são críticos para uso
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchDrafts()
  }, [fetchDrafts])

  if (loading) {
    return (
      <div className="drafts-panel">
        <div className="panel-title">Drafts recientes</div>
        <p className="panel-empty">Cargando…</p>
      </div>
    )
  }

  return (
    <div className="drafts-panel">
      <div className="panel-title">Drafts recientes</div>

      {drafts.length === 0 ? (
        <p className="panel-empty">
          Ningún draft guardado aún. Las campañas generadas se guardan automáticamente.
        </p>
      ) : (
        <div className="draft-list">
          {drafts.map((draft) => (
            <div key={draft.id} className={`draft-item draft-${draft.status}`}>
              <div className="draft-header">
                <span className="draft-title">{draft.title}</span>
                {draft.status === 'approved' && (
                  <span className="draft-badge approved">✓ Aprobado</span>
                )}
                {draft.status === 'rejected' && (
                  <span className="draft-badge rejected">✕ Rechazado</span>
                )}
              </div>

              <p className="draft-request">{draft.userMessage}</p>

              <div className="draft-channels">
                {draft.outputs.map((o) => (
                  <span key={o.channel} className="draft-channel-chip">
                    {channelLabels[o.channel] ?? o.channel}
                  </span>
                ))}
              </div>

              <div className="draft-footer">
                <span className="draft-date">
                  {new Date(draft.createdAt).toLocaleDateString('es-AR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <button
                  className="draft-reopen-btn"
                  onClick={() => onReopen(draft)}
                >
                  Reabrir →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
