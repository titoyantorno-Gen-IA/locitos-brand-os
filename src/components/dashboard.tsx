'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { CampaignDraft, BrandMemoryEntry } from '@/types'
import { marketingAgents } from '@/lib/agents'


function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
  })
}

function statusLabel(status: string): string {
  if (status === 'approved') return 'Aprobado'
  if (status === 'rejected') return 'Rechazado'
  return 'Borrador'
}

export function Dashboard() {
  const [drafts, setDrafts] = useState<CampaignDraft[]>([])
  const [memoryEntries, setMemoryEntries] = useState<BrandMemoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [draftsRes, memoryRes] = await Promise.all([
          fetch('/api/drafts?limit=5'),
          fetch('/api/memory'),
        ])
        if (draftsRes.ok) setDrafts(await draftsRes.json())
        if (memoryRes.ok) {
          const data: BrandMemoryEntry[] = await memoryRes.json()
          setMemoryEntries(Array.isArray(data) ? data : [])
        }
      } catch {
        // graceful degradation
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const learned = memoryEntries.filter(e => e.bucket === 'learnedPreferences').length
  const approved = memoryEntries.filter(e => e.bucket === 'approvedReferences').length
  const rejected = memoryEntries.filter(e => e.bucket === 'rejectedReferences').length

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-brand">
          <span className="chat-logo-dot" />
          <span className="chat-brand-name">Locitos Brand OS</span>
          <span className="chat-version-pill">v2.0</span>
        </div>
        <Link href="/chat" className="dashboard-cta-btn">
          + Nuevo Pedido
        </Link>
      </div>

      {/* Main grid */}
      <div className="dashboard-grid">
        {/* Campanhas recentes */}
        <section className="dash-section">
          <h2 className="dash-section-title">Campañas Recientes</h2>
          {loading ? (
            <p className="panel-empty">Cargando…</p>
          ) : drafts.length === 0 ? (
            <p className="panel-empty">Aún no hay campañas. <Link href="/chat" className="dash-link">¡Creá la primera!</Link></p>
          ) : (
            <ul className="dash-list">
              {drafts.map(d => (
                <li key={d.id} className="dash-draft-item">
                  <div className="dash-draft-top">
                    <span className="dash-draft-title">{d.title}</span>
                    <span className={`draft-badge ${d.status}`}>{statusLabel(d.status)}</span>
                  </div>
                  <div className="dash-draft-meta">
                    <span className="dash-draft-channels">
                      {d.outputs.map(o => o.channel).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}
                    </span>
                    <span className="draft-date">{formatDate(d.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Agentes */}
        <section className="dash-section">
          <h2 className="dash-section-title">Agentes Disponibles</h2>
          <ul className="dash-agents-list">
            {marketingAgents.map(agent => (
              <li key={agent.id} className="dash-agent-item">
                <span className="agent-icon">{agent.icon}</span>
                <div>
                  <strong>{agent.name}</strong>
                  <p>{agent.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Memoria activa */}
        <section className="dash-section">
          <h2 className="dash-section-title">Memoria Activa</h2>
          {loading ? (
            <p className="panel-empty">Cargando…</p>
          ) : (
            <ul className="dash-memory-stats">
              <li className="dash-memory-stat">
                <span className="dash-memory-count" style={{ background: 'var(--accent-deep)' }}>{learned}</span>
                <span>Preferencias aprendidas</span>
              </li>
              <li className="dash-memory-stat">
                <span className="dash-memory-count" style={{ background: 'var(--leaf)' }}>{approved}</span>
                <span>Referencias aprobadas</span>
              </li>
              <li className="dash-memory-stat">
                <span className="dash-memory-count" style={{ background: 'var(--danger)' }}>{rejected}</span>
                <span>Referencias rechazadas</span>
              </li>
            </ul>
          )}
          <Link href="/chat" className="dash-link" style={{ marginTop: 12, display: 'block' }}>
            Ver memoria completa →
          </Link>
        </section>
      </div>
    </div>
  )
}
