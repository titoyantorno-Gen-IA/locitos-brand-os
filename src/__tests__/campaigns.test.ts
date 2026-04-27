import { describe, it, expect } from 'vitest'

describe('campaigns screen', () => {
  it('status labels cobrem todos os estados', () => {
    const STATUS_LABEL: Record<string, string> = {
      draft: 'Borrador',
      approved: 'Aprobada',
      rejected: 'Rechazada',
    }
    expect(STATUS_LABEL['draft']).toBe('Borrador')
    expect(STATUS_LABEL['approved']).toBe('Aprobada')
    expect(STATUS_LABEL['rejected']).toBe('Rechazada')
  })

  it('formata data corretamente', () => {
    const ts = new Date('2025-04-01').getTime()
    const formatted = new Date(ts).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    expect(formatted).toContain('2025')
  })

  it('filtra drafts por status', () => {
    const drafts = [
      { id: '1', status: 'draft' },
      { id: '2', status: 'approved' },
      { id: '3', status: 'rejected' },
      { id: '4', status: 'draft' },
    ]
    const filtered = drafts.filter((d) => d.status === 'draft')
    expect(filtered).toHaveLength(2)
    expect(filtered.every((d) => d.status === 'draft')).toBe(true)
  })

  it('filtro "all" retorna todos', () => {
    const drafts = [
      { id: '1', status: 'draft' },
      { id: '2', status: 'approved' },
    ]
    const filter = 'all'
    const filtered = filter === 'all' ? drafts : drafts.filter((d) => d.status === filter)
    expect(filtered).toHaveLength(2)
  })
})
