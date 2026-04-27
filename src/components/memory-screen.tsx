'use client'

import { useState, useEffect } from 'react'
import type { BrandMemoryEntry } from '@/types'
import type { PendingInference } from '@/lib/repository'

type MemoryTab = 'learnedPreferences' | 'approvedReferences' | 'rejectedReferences' | 'pendingInferences'

const tabs: { id: MemoryTab; label: string }[] = [
  { id: 'learnedPreferences', label: 'Preferencias' },
  { id: 'approvedReferences', label: 'Aprobadas' },
  { id: 'rejectedReferences', label: 'Rechazadas' },
  { id: 'pendingInferences', label: 'Sugerencias' },
]

async function fetchMemory(): Promise<BrandMemoryEntry[]> {
  try {
    const res = await fetch('/api/memory')
    if (!res.ok) return []
    const data: unknown = await res.json()
    return Array.isArray(data) ? (data as BrandMemoryEntry[]) : []
  } catch {
    return []
  }
}

async function fetchInferences(): Promise<PendingInference[]> {
  try {
    const res = await fetch('/api/inferences')
    if (!res.ok) return []
    const data: unknown = await res.json()
    return Array.isArray(data) ? (data as PendingInference[]) : []
  } catch {
    return []
  }
}

function formatTs(ts?: number): string {
  if (!ts) return ''
  return new Date(ts).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function MemoryScreen() {
  const [tab, setTab] = useState<MemoryTab>('learnedPreferences')
  const [entries, setEntries] = useState<BrandMemoryEntry[]>([])
  const [inferences, setInferences] = useState<PendingInference[]>([])
  const [inferenceKey, setInferenceKey] = useState(0)

  useEffect(() => {
    fetchMemory().then(setEntries)
  }, [])

  useEffect(() => {
    if (tab !== 'pendingInferences') return
    let cancelled = false
    fetchInferences().then((data) => { if (!cancelled) setInferences(data) })
    return () => { cancelled = true }
  }, [tab, inferenceKey])

  async function handleConfirm(id: string) {
    await fetch(`/api/inferences?action=confirm&id=${id}`, { method: 'PATCH' })
    setInferenceKey((k) => k + 1)
  }

  async function handleDiscard(id: string) {
    await fetch(`/api/inferences?action=discard&id=${id}`, { method: 'PATCH' })
    setInferenceKey((k) => k + 1)
  }

  const tabEntries = tab === 'pendingInferences'
    ? []
    : entries.filter((e) => e.bucket === tab)

  const counts: Record<MemoryTab, number> = {
    learnedPreferences: entries.filter((e) => e.bucket === 'learnedPreferences').length,
    approvedReferences: entries.filter((e) => e.bucket === 'approvedReferences').length,
    rejectedReferences: entries.filter((e) => e.bucket === 'rejectedReferences').length,
    pendingInferences: inferences.length,
  }

  const totalLearned = entries.length

  const emptyMsg: Record<MemoryTab, string> = {
    learnedPreferences: 'Sin preferencias aprendidas. Corregí una pieza para empezar.',
    approvedReferences: 'Sin referencias aprobadas. Aprobá una pieza para empezar.',
    rejectedReferences: 'Sin referencias rechazadas.',
    pendingInferences: 'Sin sugerencias pendientes. El sistema sugiere reglas cuando detecta patrones repetidos.',
  }

  return (
    <div className="memory-screen">
      <div className="memory-screen-header">
        <h1 className="memory-screen-title">Memoria de Marca</h1>
        <p className="memory-screen-subtitle">{totalLearned} aprendizaje{totalLearned !== 1 ? 's' : ''} confirmados</p>
      </div>

      <div className="memory-screen-tabs">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            className={`memory-screen-tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
            {counts[id] > 0 && <span className="memory-screen-count">{counts[id]}</span>}
          </button>
        ))}
      </div>

      {tab === 'pendingInferences' ? (
        <div className="memory-screen-grid">
          {inferences.length === 0 ? (
            <p className="memory-screen-empty">{emptyMsg.pendingInferences}</p>
          ) : (
            inferences.map((inf) => (
              <div key={inf.id} className="memory-entry-card memory-entry-card--inference">
                <span className="memory-entry-category">Sugerencia de regla</span>
                <p className="memory-entry-content">{inf.description}</p>
                {inf.sourceFeedback && (
                  <p className="memory-entry-source">Origen: {inf.sourceFeedback}</p>
                )}
                <p className="memory-entry-date">{formatTs(inf.createdAt)}</p>
                <div className="memory-entry-actions">
                  <button className="memory-action-btn memory-action-btn--confirm" onClick={() => void handleConfirm(inf.id)}>
                    ✓ Confirmar
                  </button>
                  <button className="memory-action-btn memory-action-btn--discard" onClick={() => void handleDiscard(inf.id)}>
                    ✕ Descartar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="memory-screen-grid">
          {tabEntries.length === 0 ? (
            <p className="memory-screen-empty">{emptyMsg[tab]}</p>
          ) : (
            tabEntries.map((entry) => (
              <div key={entry.id} className={`memory-entry-card memory-entry-card--${entry.bucket}`}>
                <span className="memory-entry-category">{entry.category}</span>
                <p className="memory-entry-content">{entry.content}</p>
                {entry.learnedAt && (
                  <p className="memory-entry-date">{formatTs(entry.learnedAt)}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
