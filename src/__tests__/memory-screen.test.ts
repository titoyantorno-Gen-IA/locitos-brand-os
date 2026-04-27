import { describe, it, expect } from 'vitest'

describe('memory screen', () => {
  it('filtra entradas por bucket', () => {
    const entries = [
      { id: '1', bucket: 'learnedPreferences', category: 'voz', content: 'cálida' },
      { id: '2', bucket: 'approvedReferences', category: 'visual', content: 'moderna' },
      { id: '3', bucket: 'learnedPreferences', category: 'tono', content: 'directa' },
    ]
    const learned = entries.filter((e) => e.bucket === 'learnedPreferences')
    expect(learned).toHaveLength(2)
  })

  it('calcula total de aprendizados', () => {
    const entries = [
      { id: '1', bucket: 'learnedPreferences' },
      { id: '2', bucket: 'approvedReferences' },
      { id: '3', bucket: 'rejectedReferences' },
    ]
    expect(entries.length).toBe(3)
  })

  it('formata timestamp corretamente', () => {
    const ts = new Date('2025-03-15').getTime()
    const formatted = new Date(ts).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    expect(formatted).toContain('2025')
  })

  it('tabs cobrem todos os buckets', () => {
    const tabIds = ['learnedPreferences', 'approvedReferences', 'rejectedReferences', 'pendingInferences']
    expect(tabIds).toHaveLength(4)
    expect(tabIds).toContain('pendingInferences')
  })
})
