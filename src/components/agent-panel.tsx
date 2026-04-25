'use client'

import { marketingAgents } from '@/lib/agents'
import type { AgentRole } from '@/types'

type Props = {
  activeAgents: AgentRole[]
}

export function AgentPanel({ activeAgents }: Props) {
  const activeIds = new Set(activeAgents.map((a) => a.id))

  return (
    <div className="agent-panel">
      <div className="panel-title">Agentes</div>
      <div className="agent-list">
        {marketingAgents.map((agent) => {
          const isActive = activeIds.has(agent.id)
          return (
            <div
              key={agent.id}
              className={`agent-item ${isActive ? 'agent-active' : 'agent-idle'}`}
            >
              <span className="agent-icon">{agent.icon}</span>
              <div className="agent-info">
                <strong>{agent.name}</strong>
                <p>{agent.role}</p>
              </div>
              {isActive && <span className="agent-status-dot" />}
            </div>
          )
        })}
      </div>
      {activeAgents.length === 0 && (
        <p className="panel-empty">Escribí un pedido para ver qué agentes intervienen.</p>
      )}
    </div>
  )
}
