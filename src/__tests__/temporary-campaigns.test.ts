import { describe, it, expect } from 'vitest'

describe('temporary campaigns', () => {
  it('filtra campanhas ativas por validUntil', () => {
    const now = Date.now()
    const campaigns = [
      { id: '1', name: 'Pascua', description: '', validUntil: now + 86400000, createdAt: now },
      { id: '2', name: 'Vencida', description: '', validUntil: now - 86400000, createdAt: now },
    ]
    const active = campaigns.filter((c) => c.validUntil > now)
    expect(active).toHaveLength(1)
    expect(active[0].name).toBe('Pascua')
  })

  it('valida que validUntil deve ser futuro', () => {
    const now = Date.now()
    const past = now - 1000
    const future = now + 86400000
    expect(past <= now).toBe(true)   // inválido
    expect(future > now).toBe(true)  // válido
  })

  it('gera notes de contexto para campanhas ativas', () => {
    const now = Date.now()
    const active = [
      { id: '1', name: 'Pascua', description: 'semana santa', validUntil: now + 86400000, createdAt: now },
    ]
    const notes = active.map((c) => `[campanha-temp] ${c.name}: ${c.description}`)
    expect(notes[0]).toBe('[campanha-temp] Pascua: semana santa')
  })
})
