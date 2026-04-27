'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { AgentPanel } from './agent-panel'
import { BrandMemoryPanel } from './brand-memory-panel'
import { DraftsPanel } from './drafts-panel'
import { OutputCard } from './output-card'
import { getLearnedMemory, saveLearnedEntry } from '@/lib/brand-memory'
import type {
  ChatMessage,
  ChatResponse,
  AgentRole,
  FeedbackType,
  BrandMemoryEntry,
  CampaignDraft,
} from '@/types'

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hola. Soy el Brand OS de Locitos. Contame qué necesitás — una campaña, una pieza específica, un combo de canales. Trabajamos juntos.',
  timestamp: Date.now(),
}

const EXAMPLES = [
  'Quiero una campaña para Día de la Madre con brownie + café, versión TV vertical e Instagram story',
  'Generá un post de Instagram con promo de Pascua para caja regalo',
  'Cartel A4 para el mostrador, promo del fin de semana, foco en cookies',
]

function splitMemoryUsed(memoryUsed: string[]) {
  const fixed = memoryUsed.filter((m) => !m.startsWith('['))
  const learned = memoryUsed.filter((m) => m.startsWith('['))
  return { fixed, learned }
}

// ─── ContextUsed ────────────────────────���─────────────────────────��──────────
function ContextUsed({
  memoryUsed,
  agentChain,
}: {
  memoryUsed: string[]
  agentChain: AgentRole[]
}) {
  const [open, setOpen] = useState(false)
  const { fixed, learned } = splitMemoryUsed(memoryUsed)

  return (
    <div className="context-used">
      <button className="context-toggle" onClick={() => setOpen((v) => !v)}>
        <span className="context-summary">
          <span className="ctx-pill ctx-fixed">{fixed.length} reglas fijas</span>
          {learned.length > 0 && (
            <span className="ctx-pill ctx-learned">{learned.length} preferencias</span>
          )}
          <span className="ctx-pill ctx-agents">{agentChain.length} agentes</span>
        </span>
        <span className="context-chevron">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="context-detail">
          {fixed.length > 0 && (
            <div className="ctx-section">
              <span className="ctx-section-label">Reglas fijas usadas</span>
              <ul>
                {fixed.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {learned.length > 0 && (
            <div className="ctx-section">
              <span className="ctx-section-label">Preferencias aprendidas</span>
              <ul>
                {learned.map((item) => (
                  <li key={item}>{item.replace(/^\[\w+\]\s*/, '')}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="ctx-section">
            <span className="ctx-section-label">Agentes activos</span>
            <ul>
              {agentChain.map((a) => (
                <li key={a.id}>
                  {a.icon} {a.name} — {a.role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── FeedbackRow ──────────────────────────────────────────────────────────────
function FeedbackRow({
  msgId,
  onFeedback,
}: {
  msgId: string
  outputs?: ChatMessage['outputs']
  onFeedback: (msgId: string, type: FeedbackType, note?: string) => void
}) {
  return (
    <div className="feedback-row">
      <button
        className="feedback-btn approve"
        onClick={() => onFeedback(msgId, 'approved')}
        title="Guardar como referencia aprobada"
      >
        ✓ Aprobar
      </button>
      <button
        className="feedback-btn correct"
        onClick={() => {
          const note = window.prompt('¿Qué mejorarías? (se guarda como preferencia)')
          if (note?.trim()) onFeedback(msgId, 'corrected', note.trim())
        }}
        title="Guardar corrección como preferencia aprendida"
      >
        ✎ Corregir
      </button>
      <button
        className="feedback-btn reject"
        onClick={() => {
          const note = window.prompt('¿Por qué rechazás? (opcional)')
          onFeedback(msgId, 'rejected', note?.trim() ?? '')
        }}
        title="Rechazar y guardar como referencia negativa"
      >
        ✗ Rechazar
      </button>
    </div>
  )
}

// ─── FeedbackDone ─────────────────────────────────────────────────────────────
function FeedbackDone({ type }: { type: FeedbackType }) {
  const config: Record<FeedbackType, { icon: string; text: string; cls: string }> = {
    approved: { icon: '✓', text: 'Aprobado · guardado en referencias', cls: 'approved' },
    corrected: { icon: '✎', text: 'Corrección guardada en preferencias', cls: 'corrected' },
    rejected: { icon: '✗', text: 'Rechazado · guardado para no repetir', cls: 'rejected' },
  }
  const { icon, text, cls } = config[type]
  return (
    <div className={`feedback-done ${cls}`}>
      {icon} {text}
    </div>
  )
}

// ─── ChatShell ────────────────────────────────────────────────────────────────
type SidePanel = 'agents' | 'memory' | 'drafts'

export function ChatShell() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeAgents, setActiveAgents] = useState<AgentRole[]>([])
  const [sidePanel, setSidePanel] = useState<SidePanel>('agents')
  // Memória persistida carregada do servidor ao iniciar
  const [serverMemory, setServerMemory] = useState<BrandMemoryEntry[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  // Ao montar: busca memória persistida do servidor e sincroniza com localStorage
  useEffect(() => {
    async function loadPersistedMemory() {
      try {
        const res = await fetch('/api/memory')
        if (!res.ok) return
        const persisted = (await res.json()) as BrandMemoryEntry[]
        setServerMemory(persisted)
        // Sincroniza: entradas do servidor que não estão no localStorage
        const local = getLearnedMemory()
        const localIds = new Set(local.map((e) => e.id))
        for (const entry of persisted) {
          const localBuckets = ['learnedPreferences', 'approvedReferences', 'rejectedReferences'] as const
          type LocalBucket = typeof localBuckets[number]
          if (!localIds.has(entry.id) && (localBuckets as readonly string[]).includes(entry.bucket)) {
            saveLearnedEntry(entry.bucket as LocalBucket, entry)
          }
        }
      } catch {
        // Servidor indisponível — funciona só com localStorage
      }
    }
    void loadPersistedMemory()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || loading) return

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      }

      setMessages((prev) => [...prev, userMsg])
      setInput('')
      setLoading(true)

      try {
        // Combina memória do servidor com localStorage
        // Servidor tem precedência (persiste entre sessões)
        const localMemory = getLearnedMemory()
        const localIds = new Set(localMemory.map((e) => e.id))
        const merged = [
          ...serverMemory,
          ...localMemory.filter((e) => !localIds.has(e.id)),
        ]

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, learnedMemory: merged }),
        })

        if (!res.ok) throw new Error('Error al generar la respuesta.')

        const data = (await res.json()) as ChatResponse
        setActiveAgents(data.agentChain)

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.message,
          timestamp: Date.now(),
          agentChain: data.agentChain,
          outputs: data.outputs,
          memoryUsed: data.memoryUsed,
          feedback: null,
          draftId: data.draftId,
          squadSources: data.squadSources,
        }

        setMessages((prev) => [...prev, assistantMsg])
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'assistant',
            content:
              err instanceof Error ? err.message : 'Algo falló. Intentá de nuevo.',
            timestamp: Date.now(),
          },
        ])
      } finally {
        setLoading(false)
      }
    },
    [loading, serverMemory]
  )

  // Reabrir draft: pré-preenche input com o pedido original e muda painel
  function handleReopenDraft(draft: CampaignDraft) {
    setInput(draft.userMessage)
    setSidePanel('agents')
    // Scroll para o input
    setTimeout(() => {
      document.querySelector<HTMLTextAreaElement>('.chat-input')?.focus()
    }, 100)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void sendMessage(input)
    }
  }

  // Feedback → bucket correto em localStorage + POST para persistência server-side
  // + PATCH no draft backend quando approved/rejected
  function handleFeedback(msgId: string, type: FeedbackType, note?: string) {
    const msg = messages.find((m) => m.id === msgId)
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, feedback: type } : m))
    )

    // Atualiza status do draft no backend
    if (msg?.draftId && (type === 'approved' || type === 'rejected')) {
      void updateDraftStatus(msg.draftId, type === 'approved' ? 'approved' : 'rejected')
    }

    let entry: Omit<BrandMemoryEntry, 'id' | 'bucket'> | null = null

    if (type === 'approved' && msg?.outputs?.[0]) {
      entry = {
        category: 'Pieza aprobada',
        content: `"${msg.outputs[0].title}" — ${msg.outputs.map((o) => o.channel).join(', ')}`,
        source: 'Feedback usuario',
        learnedAt: Date.now(),
      }
      saveLearnedEntry('approvedReferences', entry)
      void persistFeedback('approvedReferences', entry)
    } else if (type === 'corrected' && note) {
      entry = {
        category: 'Corrección',
        content: note,
        source: 'Feedback usuario',
        learnedAt: Date.now(),
      }
      saveLearnedEntry('learnedPreferences', entry)
      void persistFeedback('learnedPreferences', entry)
    } else if (type === 'rejected') {
      const label = msg?.outputs?.[0]
        ? `"${msg.outputs[0].title}" — ${msg.outputs.map((o) => o.channel).join(', ')}`
        : 'Respuesta rechazada'
      entry = {
        category: 'Rechazada',
        content: note ? `${label} · Motivo: ${note}` : label,
        source: 'Feedback usuario',
        learnedAt: Date.now(),
      }
      saveLearnedEntry('rejectedReferences', entry)
      void persistFeedback('rejectedReferences', entry)
    }
  }

  async function updateDraftStatus(draftId: string, status: 'approved' | 'rejected') {
    try {
      await fetch(`/api/drafts/${draftId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
    } catch {
      // Falha silenciosa — status visual já foi atualizado localmente
    }
  }

  async function persistFeedback(
    bucket: Exclude<BrandMemoryEntry['bucket'], 'fixedRules'>,
    entry: Omit<BrandMemoryEntry, 'id' | 'bucket'>
  ) {
    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, bucket }),
      })
      if (res.ok) {
        const saved = (await res.json()) as BrandMemoryEntry
        // Atualiza estado local com a entrada persistida (tem id canônico do servidor)
        setServerMemory((prev) => [...prev, saved])
      }
    } catch {
      // Falha silenciosa — localStorage tem o dado como fallback
    }
  }

  return (
    <div className="chat-shell">
      {/* Header */}
      <header className="chat-header">
        <div className="chat-header-brand">
          <span className="chat-logo-dot" />
          <span className="chat-brand-name">Locitos Brand OS</span>
          <span className="chat-version-pill">v2.0</span>
        </div>
        <div className="chat-header-actions">
          <button
            className={`panel-toggle ${sidePanel === 'agents' ? 'active' : ''}`}
            onClick={() => setSidePanel('agents')}
          >
            Agentes
          </button>
          <button
            className={`panel-toggle ${sidePanel === 'memory' ? 'active' : ''}`}
            onClick={() => setSidePanel('memory')}
          >
            Memoria
          </button>
          <button
            className={`panel-toggle ${sidePanel === 'drafts' ? 'active' : ''}`}
            onClick={() => setSidePanel('drafts')}
          >
            Drafts
          </button>
        </div>
      </header>

      <div className="chat-body">
        {/* Feed de mensajes */}
        <main className="chat-feed">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-bubble-wrap ${msg.role === 'user' ? 'user-side' : 'assistant-side'}`}
            >
              {msg.role === 'assistant' && <div className="chat-avatar">🍫</div>}

              <div className="chat-bubble-col">
                <div className={`chat-bubble ${msg.role}`}>{msg.content}</div>

                {/* Agent chain chips */}
                {msg.agentChain && msg.agentChain.length > 0 && (
                  <div className="agent-chain">
                    {msg.agentChain.map((agent) => (
                      <span key={agent.id} className="agent-chip">
                        {agent.icon} {agent.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Output cards */}
                {msg.outputs && msg.outputs.length > 0 && (
                  <div className="output-cards-grid">
                    {msg.outputs.map((piece) => (
                      <OutputCard
                        key={`${piece.channel}-${msg.id}`}
                        piece={piece}
                        draftStatus={
                          msg.feedback === 'approved'
                            ? 'approved'
                            : msg.feedback === 'rejected'
                              ? 'rejected'
                              : 'draft'
                        }
                        onApprove={
                          msg.feedback === null
                            ? () => handleFeedback(msg.id, 'approved')
                            : undefined
                        }
                        onReject={
                          msg.feedback === null
                            ? () => handleFeedback(msg.id, 'rejected')
                            : undefined
                        }
                      />
                    ))}
                  </div>
                )}

                {/* Contexto usado — visível, colapsable */}
                {msg.memoryUsed && msg.agentChain && msg.memoryUsed.length > 0 && (
                  <ContextUsed
                    memoryUsed={msg.memoryUsed}
                    agentChain={msg.agentChain}
                  />
                )}

                {/* Feedback 3 ações */}
                {msg.role === 'assistant' && msg.outputs && msg.feedback === null && (
                  <FeedbackRow
                    msgId={msg.id}
                    outputs={msg.outputs}
                    onFeedback={handleFeedback}
                  />
                )}

                {msg.feedback != null && <FeedbackDone type={msg.feedback} />}
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-bubble-wrap assistant-side">
              <div className="chat-avatar">🍫</div>
              <div className="chat-bubble assistant loading-bubble">
                <span className="loading-dots">
                  <span />
                  <span />
                  <span />
                </span>
                Agentes trabajando…
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </main>

        {/* Panel lateral */}
        <aside className="chat-sidebar">
          {sidePanel === 'agents' && <AgentPanel activeAgents={activeAgents} />}
          {sidePanel === 'memory' && <BrandMemoryPanel />}
          {sidePanel === 'drafts' && <DraftsPanel onReopen={handleReopenDraft} />}
        </aside>
      </div>

      {/* Input */}
      <footer className="chat-footer">
        {messages.length <= 1 && (
          <div className="example-prompts">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                className="example-chip"
                onClick={() => void sendMessage(ex)}
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        <div className="chat-input-row">
          <textarea
            className="chat-input"
            rows={2}
            placeholder="Contame qué necesitás… (Enter para enviar, Shift+Enter para nueva línea)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            className="send-button"
            onClick={() => void sendMessage(input)}
            disabled={loading || !input.trim()}
          >
            {loading ? '…' : '↑'}
          </button>
        </div>
      </footer>
    </div>
  )
}
