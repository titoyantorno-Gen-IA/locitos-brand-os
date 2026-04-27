'use client'

import { useState, useEffect } from 'react'
import type { CampaignDraft } from '@/types'
import type { TemporaryCampaign } from '@/lib/repository'

type StatusFilter = 'all' | 'draft' | 'approved' | 'rejected'

async function fetchTempCampaigns(): Promise<TemporaryCampaign[]> {
  try {
    const res = await fetch('/api/temporary-campaigns')
    if (!res.ok) return []
    const data: unknown = await res.json()
    return Array.isArray(data) ? (data as TemporaryCampaign[]) : []
  } catch {
    return []
  }
}

async function fetchDrafts(): Promise<CampaignDraft[]> {
  try {
    const res = await fetch('/api/drafts?limit=50')
    if (!res.ok) return []
    const data: unknown = await res.json()
    return Array.isArray(data) ? (data as CampaignDraft[]) : []
  } catch {
    return []
  }
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Borrador',
  approved: 'Aprobada',
  rejected: 'Rechazada',
}

const STATUS_CLASS: Record<string, string> = {
  draft: 'campaign-status--draft',
  approved: 'campaign-status--approved',
  rejected: 'campaign-status--rejected',
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

type TempForm = { name: string; description: string; validUntil: string }
const EMPTY_FORM: TempForm = { name: '', description: '', validUntil: '' }

export function CampaignsScreen() {
  const [drafts, setDrafts] = useState<CampaignDraft[]>([])
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [selected, setSelected] = useState<CampaignDraft | null>(null)
  const [tempCampaigns, setTempCampaigns] = useState<TemporaryCampaign[]>([])
  const [showTempForm, setShowTempForm] = useState(false)
  const [tempForm, setTempForm] = useState<TempForm>(EMPTY_FORM)
  const [tempFormError, setTempFormError] = useState('')
  const [now] = useState(() => Date.now())

  useEffect(() => {
    fetchDrafts().then(setDrafts)
    fetchTempCampaigns().then(setTempCampaigns)
  }, [])

  async function handleCreateTemp(e: React.FormEvent) {
    e.preventDefault()
    setTempFormError('')
    const validUntilTs = new Date(tempForm.validUntil).getTime()
    if (!tempForm.name.trim()) { setTempFormError('El nombre es obligatorio'); return }
    if (isNaN(validUntilTs) || validUntilTs <= Date.now()) {
      setTempFormError('La fecha de vencimiento debe ser futura'); return
    }
    const res = await fetch('/api/temporary-campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: tempForm.name, description: tempForm.description, validUntil: validUntilTs }),
    })
    if (res.ok) {
      setTempCampaigns(await fetchTempCampaigns())
      setShowTempForm(false)
      setTempForm(EMPTY_FORM)
    } else {
      const err = (await res.json()) as { error?: string }
      setTempFormError(err.error ?? 'Error al crear campaña')
    }
  }

  const filtered = filter === 'all' ? drafts : drafts.filter((d) => d.status === filter)

  const counts = {
    all: drafts.length,
    draft: drafts.filter((d) => d.status === 'draft').length,
    approved: drafts.filter((d) => d.status === 'approved').length,
    rejected: drafts.filter((d) => d.status === 'rejected').length,
  }

  return (
    <div className="campaigns-shell">
      <div className="campaigns-header">
        <h1 className="campaigns-title">Campañas</h1>
        <p className="campaigns-subtitle">{drafts.length} campaña{drafts.length !== 1 ? 's' : ''} en total</p>
      </div>

      <div className="campaigns-filters">
        {(['all', 'draft', 'approved', 'rejected'] as StatusFilter[]).map((s) => (
          <button
            key={s}
            className={`campaigns-filter-btn ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'Todas' : STATUS_LABEL[s]}
            <span className="campaigns-filter-count">{counts[s]}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="campaigns-empty">
          <p>
            {drafts.length === 0
              ? 'Sin campañas todavía.'
              : `Sin campañas con estado "${filter === 'all' ? 'todos' : STATUS_LABEL[filter]}".`}
          </p>
          <a href="/chat" className="campaigns-empty-cta">✏️ Crear nueva campaña</a>
        </div>
      ) : (
        <div className="campaigns-grid">
          {filtered.map((draft) => (
            <button
              key={draft.id}
              className="campaign-card"
              onClick={() => setSelected(draft)}
            >
              <div className="campaign-card-top">
                <span className={`campaign-status ${STATUS_CLASS[draft.status] ?? ''}`}>
                  {STATUS_LABEL[draft.status] ?? draft.status}
                </span>
                <span className="campaign-date">{formatDate(draft.createdAt)}</span>
              </div>
              <p className="campaign-request">{draft.userMessage}</p>
              <div className="campaign-meta">
                <span className="campaign-pieces">{draft.outputs.length} pieza{draft.outputs.length !== 1 ? 's' : ''}</span>
                {draft.outputs[0]?.channel && (
                  <span className="campaign-channel">{draft.outputs[0].channel.replace('_', ' ')}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Campanhas Temporárias */}
      <div className="temp-campaigns-section">
        <div className="temp-campaigns-header">
          <h2 className="temp-campaigns-title">Campañas Temporales</h2>
          <button className="temp-campaigns-add-btn" onClick={() => setShowTempForm(true)}>
            + Nueva campaña temporal
          </button>
        </div>
        {tempCampaigns.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
            Sin campañas temporales. Creá una para activar contexto sazonal en el chat.
          </p>
        ) : (
          <div className="temp-campaigns-grid">
            {tempCampaigns.map((tc) => {
              const active = tc.validUntil > now
              return (
                <div key={tc.id} className={`temp-campaign-card ${!active ? 'temp-campaign-card--expired' : ''}`}>
                  <p className="temp-campaign-name">{tc.name}</p>
                  {tc.description && <p className="temp-campaign-desc">{tc.description}</p>}
                  <div className="temp-campaign-footer">
                    <span className={`temp-campaign-badge ${active ? 'temp-campaign-badge--active' : 'temp-campaign-badge--expired'}`}>
                      {active ? 'Activa' : 'Vencida'}
                    </span>
                    <span className="temp-campaign-until">
                      hasta {formatDate(tc.validUntil)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showTempForm && (
        <div className="temp-campaign-form-overlay" onClick={() => setShowTempForm(false)}>
          <form className="temp-campaign-form" onSubmit={(e) => void handleCreateTemp(e)} onClick={(e) => e.stopPropagation()}>
            <h3>Nueva campaña temporal</h3>
            {tempFormError && <p className="temp-campaign-form-error">{tempFormError}</p>}
            <label>Nombre *</label>
            <input
              type="text"
              value={tempForm.name}
              onChange={(e) => setTempForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="ej: Semana de Pascua"
              required
            />
            <label>Descripción</label>
            <textarea
              rows={2}
              value={tempForm.description}
              onChange={(e) => setTempForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="contexto que el chat usará mientras esté activa"
            />
            <label>Fecha de vencimiento *</label>
            <input
              type="date"
              value={tempForm.validUntil}
              onChange={(e) => setTempForm((f) => ({ ...f, validUntil: e.target.value }))}
              required
            />
            <div className="temp-campaign-form-actions">
              <button type="button" className="temp-campaign-form-cancel" onClick={() => setShowTempForm(false)}>Cancelar</button>
              <button type="submit" className="temp-campaign-form-submit">Crear</button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="campaign-modal-overlay" onClick={() => setSelected(null)}>
          <div className="campaign-modal" onClick={(e) => e.stopPropagation()}>
            <div className="campaign-modal-header">
              <span className={`campaign-status ${STATUS_CLASS[selected.status] ?? ''}`}>
                {STATUS_LABEL[selected.status] ?? selected.status}
              </span>
              <button className="campaign-modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            <p className="campaign-modal-request">{selected.userMessage}</p>
            <p className="campaign-modal-date">{formatDate(selected.createdAt)}</p>

            <div className="campaign-modal-outputs">
              {selected.outputs.map((out, i) => (
                <div key={i} className="campaign-output-item">
                  <div className="campaign-output-title">{out.title}</div>
                  <div className="campaign-output-channel">{out.channel?.replace('_', ' ')}</div>
                  <p className="campaign-output-copy">{out.primaryCopy}</p>
                  {out.cta && <p className="campaign-output-cta">CTA: {out.cta}</p>}
                </div>
              ))}
            </div>

            {selected.status === 'approved' && (
              <a
                href={`/chat?reutilizar=${encodeURIComponent(selected.userMessage)}`}
                className="campaign-reuse-btn"
              >
                ♻️ Reutilizar campaña
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
