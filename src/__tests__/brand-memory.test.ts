import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

vi.stubGlobal('localStorage', localStorageMock)

// Define window para simular browser
vi.stubGlobal('window', { localStorage: localStorageMock })

import { getLearnedMemory, saveLearnedEntry, fixedRules, getFixedMemorySummary } from '@/lib/brand-memory'

describe('brand-memory — fixedRules', () => {
  it('fixedRules nunca estão vazias', () => {
    expect(fixedRules.length).toBeGreaterThan(0)
  })

  it('todas as fixedRules têm bucket = fixedRules', () => {
    const allFixed = fixedRules.every((r) => r.bucket === 'fixedRules')
    expect(allFixed).toBe(true)
  })

  it('fixedRules contêm posicionamento de Locitos', () => {
    const hasPositioning = fixedRules.some((r) => r.category === 'Posicionamiento')
    expect(hasPositioning).toBe(true)
  })

  it('getFixedMemorySummary retorna strings não vazias', () => {
    const summary = getFixedMemorySummary()
    expect(summary.length).toBeGreaterThan(0)
    summary.forEach((s) => expect(s.length).toBeGreaterThan(0))
  })
})

describe('brand-memory — saveLearnedEntry', () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  it('salva preferência aprendida corretamente', () => {
    saveLearnedEntry('learnedPreferences', {
      category: 'Correção de tom',
      content: 'Usar mais emoji',
      source: 'Feedback usuario',
      learnedAt: Date.now(),
    })
    const stored = getLearnedMemory()
    expect(stored.some((e) => e.bucket === 'learnedPreferences')).toBe(true)
  })

  it('salva referência aprovada corretamente', () => {
    saveLearnedEntry('approvedReferences', {
      category: 'Pieza aprobada',
      content: '"Brownie Día de la Madre" — tv_vertical',
      source: 'Feedback usuario',
      learnedAt: Date.now(),
    })
    const stored = getLearnedMemory()
    expect(stored.some((e) => e.bucket === 'approvedReferences')).toBe(true)
  })

  it('salva referência rejeitada corretamente', () => {
    saveLearnedEntry('rejectedReferences', {
      category: 'Rechazada',
      content: 'Peça muito fria de tom',
      source: 'Feedback usuario',
      learnedAt: Date.now(),
    })
    const stored = getLearnedMemory()
    expect(stored.some((e) => e.bucket === 'rejectedReferences')).toBe(true)
  })

  it('múltiplas entradas se acumulam', () => {
    saveLearnedEntry('learnedPreferences', {
      category: 'Pref 1', content: 'A', source: 'test', learnedAt: Date.now(),
    })
    saveLearnedEntry('learnedPreferences', {
      category: 'Pref 2', content: 'B', source: 'test', learnedAt: Date.now(),
    })
    const stored = getLearnedMemory()
    const prefs = stored.filter((e) => e.bucket === 'learnedPreferences')
    expect(prefs.length).toBe(2)
  })

  it('getLearnedMemory retorna array vazio quando localStorage está limpo', () => {
    const stored = getLearnedMemory()
    expect(stored).toEqual([])
  })
})
