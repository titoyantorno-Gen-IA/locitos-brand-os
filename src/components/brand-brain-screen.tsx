'use client'

import { useEffect, useState } from 'react'
import type { BrandMemoryEntry } from '@/types'
import { brandBrain } from '@/lib/brand-brain'

type Tab = 'identity' | 'products' | 'learned' | 'approved' | 'rejected'

export function BrandBrainScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('identity')
  const [memoryEntries, setMemoryEntries] = useState<BrandMemoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/memory')
      .then(r => r.ok ? r.json() : [])
      .then((data: BrandMemoryEntry[]) => setMemoryEntries(Array.isArray(data) ? data : []))
      .catch(() => setMemoryEntries([]))
      .finally(() => setLoading(false))
  }, [])

  const learned = memoryEntries.filter(e => e.bucket === 'learnedPreferences')
  const approved = memoryEntries.filter(e => e.bucket === 'approvedReferences')
  const rejected = memoryEntries.filter(e => e.bucket === 'rejectedReferences')

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'identity', label: 'Identidad Fija' },
    { id: 'products', label: 'Productos' },
    { id: 'learned', label: 'Preferencias', count: learned.length },
    { id: 'approved', label: 'Aprobadas', count: approved.length },
    { id: 'rejected', label: 'Rechazadas', count: rejected.length },
  ]

  return (
    <div className="bb-shell">
      <div className="bb-header">
        <div>
          <h1 className="bb-title">🧠 Brand Brain</h1>
          <p className="bb-subtitle">{brandBrain.positioning.tagline}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bb-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`bb-tab${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="memory-count">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bb-content">
        {activeTab === 'identity' && (
          <div className="bb-section-grid">
            {/* Posicionamiento */}
            <div className="bb-card">
              <h3 className="bb-card-title">Posicionamiento</h3>
              <p className="bb-card-text">{brandBrain.positioning.summary}</p>
            </div>

            {/* Paleta */}
            <div className="bb-card">
              <h3 className="bb-card-title">Paleta de Colores</h3>
              <div className="bb-palette">
                {Object.entries(brandBrain.visualIdentity?.palette ?? {}).map(([name, hex]) => (
                  <div key={name} className="bb-color-swatch">
                    <div className="bb-color-dot" style={{ background: hex }} />
                    <span className="bb-color-name">{name}</span>
                    <span className="bb-color-hex">{hex}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Voz */}
            <div className="bb-card">
              <h3 className="bb-card-title">Voz de Marca</h3>
              <p className="bb-card-text">{brandBrain.voice.summary}</p>
              <div className="bb-tag-group">
                <span className="bb-tag-label">Decir:</span>
                {brandBrain.voice.doSay.map(s => (
                  <span key={s} className="bb-tag bb-tag--green">{s}</span>
                ))}
              </div>
              <div className="bb-tag-group" style={{ marginTop: 8 }}>
                <span className="bb-tag-label">Evitar:</span>
                {brandBrain.voice.avoid.map(s => (
                  <span key={s} className="bb-tag bb-tag--red">{s}</span>
                ))}
              </div>
            </div>

            {/* Nunca */}
            <div className="bb-card">
              <h3 className="bb-card-title">Reglas Visuales — NUNCA</h3>
              <ul className="bb-never-list">
                {brandBrain.visualIdentity?.never.map(r => (
                  <li key={r}>🚫 {r}</li>
                ))}
              </ul>
            </div>

            {/* Canales */}
            <div className="bb-card bb-card--full">
              <h3 className="bb-card-title">Canales y Specs</h3>
              <div className="bb-channels-grid">
                {brandBrain.channels.map(ch => {
                  const spec = brandBrain.channelSpecs?.[ch]
                  return (
                    <div key={ch} className="bb-channel-card">
                      <strong>{ch.replace('_', ' ')}</strong>
                      {spec && (
                        <>
                          <p>{spec.dimensions}</p>
                          <p className="bb-channel-copy">{spec.maxCopy}</p>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bb-section-grid">
            {brandBrain.products.map(p => (
              <div key={p.name} className="bb-card">
                <h3 className="bb-card-title">{p.name}</h3>
                <span className="bb-tag bb-tag--accent">{p.category}</span>
                {p.description && <p className="bb-card-text">{p.description}</p>}
              </div>
            ))}
            <div className="bb-card bb-card--full">
              <h3 className="bb-card-title">Campañas / Fechas</h3>
              <div className="bb-tag-group">
                {brandBrain.campaigns.map(c => (
                  <span key={c} className="bb-tag bb-tag--accent">{c}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'learned' && (
          <MemoryList entries={learned} loading={loading} emptyMsg="Aún no hay preferencias aprendidas. Aprobá y corregí piezas para que el sistema aprenda." />
        )}

        {activeTab === 'approved' && (
          <MemoryList entries={approved} loading={loading} emptyMsg="Aún no hay referencias aprobadas." />
        )}

        {activeTab === 'rejected' && (
          <MemoryList entries={rejected} loading={loading} emptyMsg="Aún no hay referencias rechazadas." />
        )}
      </div>
    </div>
  )
}

function MemoryList({ entries, loading, emptyMsg }: {
  entries: BrandMemoryEntry[]
  loading: boolean
  emptyMsg: string
}) {
  if (loading) return <p className="panel-empty">Cargando…</p>
  if (entries.length === 0) return <p className="panel-empty">{emptyMsg}</p>
  return (
    <div className="memory-list">
      {entries.map(e => (
        <div key={e.id} className={`memory-entry memory-${e.bucket}`}>
          <span className="memory-category">{e.category}</span>
          <p>{e.content}</p>
          {e.source && <small style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>{e.source}</small>}
        </div>
      ))}
    </div>
  )
}
