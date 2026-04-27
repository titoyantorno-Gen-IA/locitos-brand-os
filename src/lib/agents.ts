import type { AgentRole } from '@/types'

// Agentes v2 mapeados de squads/marketing-opes conforme PRD seção 14
// marketing-brand       → Brand Guardian
// marketing-cmo         → Campaign Strategist
// marketing-production  → Copy Agent
// marketing-designer    → Visual Direction Agent + Channel Adapter
// (Memory Curator é agente explícito de curación de aprendizaje)
export const marketingAgents: AgentRole[] = [
  {
    id: 'marketing-brand',
    name: 'Brand Guardian',
    role: 'Valida que toda pieza respete la identidad de Locitos',
    icon: '🍫',
    color: '#8d3b12',
  },
  {
    id: 'marketing-cmo',
    name: 'Campaign Strategist',
    role: 'Define concepto de campaña y posicionamiento estratégico',
    icon: '🎯',
    color: '#ef7d21',
  },
  {
    id: 'marketing-production',
    name: 'Copy Agent',
    role: 'Escribe copies, CTAs y textos bloqueados por voz de marca',
    icon: '✍️',
    color: '#6d8a1f',
  },
  {
    id: 'marketing-designer',
    name: 'Visual Direction Agent',
    role: 'Define composición, jerarquía y estilo visual por canal',
    icon: '🎨',
    color: '#5a4a3b',
  },
  {
    id: 'marketing-designer-adapter',
    name: 'Channel Adapter',
    role: 'Adapta specs técnicas y restricciones por canal',
    icon: '📐',
    color: '#5a4a3b',
  },
  {
    id: 'memory-curator',
    name: 'Memory Curator',
    role: 'Registra correcciones, aprobaciones y patrones aprendidos',
    icon: '🧠',
    color: '#4a3a6b',
  },
]

// Índices por id para fácil acceso
const agentById: Record<string, AgentRole> = Object.fromEntries(
  marketingAgents.map(a => [a.id, a])
)

// Selecciona qué agentes intervienen según el pedido
export function selectAgents(message: string, channels: string[]): AgentRole[] {
  const lower = message.toLowerCase()
  const chain: AgentRole[] = [agentById['marketing-brand']] // Brand Guardian: siempre activo

  if (
    lower.includes('campaña') ||
    lower.includes('idea') ||
    lower.includes('concepto') ||
    lower.includes('día de') ||
    lower.includes('fecha') ||
    lower.includes('promo')
  ) {
    chain.push(agentById['marketing-cmo']) // Campaign Strategist
  }

  chain.push(agentById['marketing-production']) // Copy Agent: siempre activo

  // Visual Direction Agent cuando hay pedido visual explícito o canales definidos
  if (
    channels.length > 0 ||
    lower.includes('visual') ||
    lower.includes('composi') ||
    lower.includes('diseño') ||
    lower.includes('estilo')
  ) {
    chain.push(agentById['marketing-designer']) // Visual Direction Agent
  }

  if (channels.length > 0) {
    chain.push(agentById['marketing-designer-adapter']) // Channel Adapter
  }

  return chain
}

// Retorna Memory Curator como agente explícito para feedback
export function getMemoryCuratorAgent(): AgentRole {
  return agentById['memory-curator']
}
