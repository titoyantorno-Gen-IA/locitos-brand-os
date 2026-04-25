'use client'

import { useState } from 'react'
import { brandBrain } from '@/lib/brand-brain'
import { templatesByChannel } from '@/lib/templates'
import type { Channel, GeneratedPiece } from '@/types'

const channels: Channel[] = ['instagram_post', 'instagram_story', 'tv_vertical', 'print_a4']

const channelLabels: Record<Channel, string> = {
  instagram_post: 'Instagram Post',
  instagram_story: 'Instagram Story',
  tv_vertical: 'TV Vertical',
  print_a4: 'Impreso A4',
}

const toneOptions = [
  { value: 'calido', label: 'Cálido' },
  { value: 'promocional', label: 'Promocional' },
  { value: 'urgente', label: 'Urgente' },
  { value: 'festivo', label: 'Festivo' },
]

export function BrandOsApp() {
  const [channel, setChannel] = useState<Channel>('tv_vertical')
  const [objective, setObjective] = useState('Campaña del Día de la Madre')
  const [product, setProduct] = useState(brandBrain.products[0]?.name ?? '')
  const [promo, setPromo] = useState('Caja regalo + café especial')
  const [campaign, setCampaign] = useState('Día de la Madre')
  const [tone, setTone] = useState('festivo')
  const [piece, setPiece] = useState<GeneratedPiece | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/generate-piece', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          objective,
          product,
          promo,
          campaign,
          tone,
        }),
      })

      if (!response.ok) {
        throw new Error('No se pudo generar la pieza.')
      }

      const data = (await response.json()) as GeneratedPiece
      setPiece(data)
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : 'Fallo inesperado al generar la pieza.'
      )
    } finally {
      setLoading(false)
    }
  }

  const templates = templatesByChannel[channel]

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="eyebrow">Locitos Brand OS · V1</div>
        <h1>Crea campañas del día a día sin romper la identidad de Locitos.</h1>
        <p className="lead">
          Brand Brain local, plantillas bloqueadas por canal y provider adapter listo para
          empezar con Grok y migrar después sin rehacer la app.
        </p>
      </section>

      <section className="dashboard-grid">
        <div className="column stack">
          <article className="panel stack">
            <div className="section-head">
              <h2>Crear pieza</h2>
              <span className="pill accent">Provider inicial: {brandBrain.llm.provider}</span>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Objetivo</span>
                <input value={objective} onChange={(event) => setObjective(event.target.value)} />
              </label>

              <label className="field">
                <span>Canal</span>
                <select
                  value={channel}
                  onChange={(event) => setChannel(event.target.value as Channel)}
                >
                  {channels.map((item) => (
                    <option key={item} value={item}>
                      {channelLabels[item]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Producto</span>
                <select value={product} onChange={(event) => setProduct(event.target.value)}>
                  {brandBrain.products.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Tono</span>
                <select value={tone} onChange={(event) => setTone(event.target.value)}>
                  {toneOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Promo</span>
                <input value={promo} onChange={(event) => setPromo(event.target.value)} />
              </label>

              <label className="field">
                <span>Campaña</span>
                <input value={campaign} onChange={(event) => setCampaign(event.target.value)} />
              </label>
            </div>

            <button className="primary-button" onClick={() => void handleGenerate()} disabled={loading}>
              {loading ? 'Generando...' : 'Generar pieza'}
            </button>

            {error ? <div className="alert danger">{error}</div> : null}
          </article>

          <article className="panel stack">
            <div className="section-head">
              <h2>Templates bloqueados</h2>
              <span className="pill">{channelLabels[channel]}</span>
            </div>
            <div className="template-list">
              {templates.map((template) => (
                <div className="template-card" key={template.id}>
                  <strong>{template.name}</strong>
                  <p>{template.description}</p>
                  <div className="meta-line">{template.dimensions}</div>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="column stack">
          <article className="panel stack">
            <div className="section-head">
              <h2>Brand Brain</h2>
              <span className="pill soft">{brandBrain.positioning.tagline}</span>
            </div>

            <div className="metric-grid">
              <div className="metric-card">
                <span>Productos base</span>
                <strong>{brandBrain.products.length}</strong>
              </div>
              <div className="metric-card">
                <span>Canales v1</span>
                <strong>{brandBrain.channels.length}</strong>
              </div>
              <div className="metric-card">
                <span>Assets detectados</span>
                <strong>{brandBrain.assets.length}</strong>
              </div>
            </div>

            <div className="stack compact">
              <div>
                <h3>Tono de voz</h3>
                <p>{brandBrain.voice.summary}</p>
              </div>
              <div>
                <h3>Activos base</h3>
                <ul className="inline-list">
                  {brandBrain.assets.map((asset) => (
                    <li key={asset.file}>{asset.label}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Fechas/campañas</h3>
                <ul className="inline-list">
                  {brandBrain.campaigns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          <article className="panel stack preview-panel">
            <div className="section-head">
              <h2>Salida estructurada</h2>
              <span className="pill">
                {piece?.provider ?? 'Esperando generación'}
              </span>
            </div>

            {piece ? (
              <>
                <div className="preview-card">
                  <div className="preview-channel">{channelLabels[piece.channel]}</div>
                  <h3>{piece.title}</h3>
                  <p className="copy-main">{piece.primaryCopy}</p>
                  <p className="copy-secondary">{piece.secondaryCopy}</p>
                  <div className="cta">{piece.cta}</div>
                </div>

                <div className="stack compact">
                  <div>
                    <h3>Dirección visual</h3>
                    <p>{piece.visualDirection}</p>
                  </div>
                  <div>
                    <h3>Notas de exportación</h3>
                    <p>{piece.exportNotes}</p>
                  </div>
                  <div>
                    <h3>Variantes sugeridas</h3>
                    <ul className="inline-list">
                      {piece.variants.map((variant) => (
                        <li key={variant}>{variant}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">
                Genera una pieza para ver título, copies, CTA y dirección visual listos para exportar.
              </div>
            )}
          </article>
        </div>
      </section>
    </main>
  )
}
