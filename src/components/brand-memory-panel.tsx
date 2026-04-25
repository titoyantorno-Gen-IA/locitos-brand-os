'use client'

import { useState } from 'react'
import { fixedRules, getMemoryByBucket } from '@/lib/brand-memory'
import type { MemoryBucket } from '@/types'

type Tab = MemoryBucket

const tabs: { id: Tab; label: string }[] = [
  { id: 'fixedRules', label: 'Reglas fijas' },
  { id: 'learnedPreferences', label: 'Preferencias' },
  { id: 'approvedReferences', label: 'Aprobadas' },
  { id: 'rejectedReferences', label: 'Rechazadas' },
]

export function BrandMemoryPanel() {
  const [tab, setTab] = useState<Tab>('fixedRules')

  const entries = tab === 'fixedRules' ? fixedRules : getMemoryByBucket(tab)

  function countLearned(bucket: Tab): number {
    if (bucket === 'fixedRules') return 0
    return getMemoryByBucket(bucket).length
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

      {tab === 'fixedRules' && (
        <p className="memory-notice">
          Estas reglas son inmutables. La memoria aprendida nunca puede sobrescribirlas.
        </p>
      )}
    </div>
  )
}
