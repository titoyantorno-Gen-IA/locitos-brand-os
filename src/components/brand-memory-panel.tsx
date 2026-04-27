'use client'

import { useState, useEffect } from 'react'
import { fixedRules, getMemoryByBucket } from '@/lib/brand-memory'
import type { MemoryBucket } from '@/types'
import type { PendingInference } from '@/lib/repository'

type Tab = MemoryBucket | 'pendingInferences'

const tabs: { id: Tab; label: string }[] = [
  { id: 'fixedRules', label: 'Reglas fijas' },
  { id: 'learnedPreferences', label: 'Preferencias' },
  { id: 'approvedReferences', label: 'Aprobadas' },
  { id: 'rejectedReferences', label: 'Rechazadas' },
  { id: 'pendingInferences', label: 'Sugerencias' },
]

async function fetchInferences(): Promise<PendingInference[]> {
  try {
    const res = await fetch('/api/inferences')
    if (!res.ok) return []
    const data: PendingInference[] = await res.json()
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function BrandMemoryPanel() {
  const [tab, setTab] = useState<Tab>('fixedRules')
  const [pendingInferences, setPendingInferences] = useState<PendingInference[]>([])
  const [inferenceKey, setInferenceKey] = useState(0)

  useEffect(() => {
    if (tab !== 'pendingInferences') return
    let cancelled = false
    fetchInferences().then(data => {
      if (!cancelled) setPendingInferences(data)
    })
    return () => { cancelled = true }
  }, [tab, inferenceKey])

  async function handleConfirm(id: string) {
    await fetch(`/api/inferences?action=confirm&id=${id}`, { method: 'PATCH' })
    setInferenceKey(k => k + 1)
  }

  async function handleDiscard(id: string) {
    await fetch(`/api/inferences?action=discard&id=${id}`, { method: 'PATCH' })
    setInferenceKey(k => k + 1)
  }

  const entries = tab === 'fixedRules'
    ? fixedRules
    : tab === 'pendingInferences'
    ? []
    : getMemoryByBucket(tab as Exclude<MemoryBucket, 'fixedRules' | 'temporaryCampaigns' | 'pendingInferences'>)

  function countLearned(id: Tab): number {
    if (id === 'fixedRules') return 0
    if (id === 'pendingInferences') return pendingInferences.length
    return getMemoryByBucket(id as Exclude<MemoryBucket, 'fixedRules' | 'temporaryCampaigns' | 'pendingInferences'>).length
  }

  return (
    <div className="memory-panel">
      <div className="panel-title">Memoria de Marca</div>

      <div className="memory-tabs">
        {tabs.map(({ id, label }) => {
          const count = countLearned(id)
          return (
            <button
              key={id}
              className={`memory-tab ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
              title={id === 'fixedRules' ? 'Reglas derivadas del Brand Brain — no modificables' : undefined}
            >
              {label}
              {count > 0 && <span className="memory-count">{count}</span>}
            </button>
          )
        })}
      </div>

      {tab === 'pendingInferences' ? (
        <div className="memory-list">
          {pendingInferences.length === 0 ? (
            <p className="panel-empty">Sin sugerencias pendientes. El sistema sugiere reglas cuando detecta patrones repetidos.</p>
          ) : (
            pendingInferences.map((inf) => (
              <div key={inf.id} className="memory-entry memory-inference">
                <span className="memory-category">Sugerencia de regla</span>
                <p>{inf.description}</p>
                {inf.sourceFeedback && (
                  <small style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>
                    Origen: {inf.sourceFeedback}
                  </small>
                )}
                <div className="inference-actions">
                  <button
                    className="inference-btn inference-btn--confirm"
                    onClick={() => handleConfirm(inf.id)}
                  >✓ Confirmar</button>
                  <button
                    className="inference-btn inference-btn--discard"
                    onClick={() => handleDiscard(inf.id)}
                  >✕ Descartar</button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="memory-list">
          {entries.length === 0 ? (
            <p className="panel-empty">
              {tab === 'fixedRules'
                ? 'Sin reglas fijas.'
                : tab === 'learnedPreferences'
                ? 'Sin preferencias aprendidas aún. Corregí una pieza para empezar.'
                : tab === 'approvedReferences'
                ? 'Sin referencias aprobadas aún. Aprobá una pieza para empezar.'
                : 'Sin referencias rechazadas.'}
            </p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className={`memory-entry memory-${entry.bucket}`}>
                <span className="memory-category">{entry.category}</span>
                <p>{entry.content}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'fixedRules' && (
        <p className="memory-notice">
          Estas reglas son inmutables. La memoria aprendida nunca puede sobrescribirlas.
        </p>
      )}
    </div>
  )
}
