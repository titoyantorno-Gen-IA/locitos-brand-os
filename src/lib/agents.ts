import type { AgentRole } from '@/types'

// Agentes v1 mapeados de squads/marketing-opes conforme PRD
// marketing-brand → Brand Guardian
// marketing-cmo   → Campaign Strategist
// marketing-production → Copy Agent
// marketing-designer + marketing-distribution → Channel Adapter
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
    name: 'Channel Adapter',
    role: 'Adapta dirección visual y specs por canal',
    icon: '📐',
    color: '#5a4a3b',
  },
]

// Selecciona qué agentes intervienen según el pedido
export function selectAgents(message: string, channels: string[]): AgentRole[] {
  const lower = message.toLowerCase()
  const chain: AgentRole[] = [marketingAgents[0]] // Brand Guardian: siempre activo

  if (
    lower.includes('campaña') ||
    lower.includes('idea') ||
    lower.includes('concepto') ||
    lower.includes('día de') ||
    lower.includes('fecha') ||
    lower.includes('promo')
  ) {
    chain.push(marketingAgents[1]) // Campaign Strategist
  }

  chain.push(marketingAgents[2]) // Copy Agent: siempre activo

  if (channels.length > 0) {
    chain.push(marketingAgents[3]) // Channel Adapter cuando hay canales específicos
  }

  return chain
}
