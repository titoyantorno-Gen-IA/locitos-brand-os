import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock do fs e js-yaml para testar o loader sem arquivos reais
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
}))
vi.mock('js-yaml', () => ({
  default: { load: vi.fn() },
}))

import { existsSync, readFileSync } from 'fs'
import yaml from 'js-yaml'
import { loadSquadContext, clearSquadCache } from '@/lib/squad-loader'

beforeEach(() => {
  vi.resetAllMocks()
  clearSquadCache()
})

describe('squad-loader — fallback seguro', () => {
  it('retorna contexto vazio quando os arquivos não existem', () => {
    vi.mocked(existsSync).mockReturnValue(false)
    const ctx = loadSquadContext()
    expect(ctx.sources).toHaveLength(0)
    expect(ctx.platformNotes).toHaveLength(0)
    expect(ctx.designAntiPatterns).toHaveLength(0)
  })

  it('não lança erro quando yaml.load falha', () => {
    vi.mocked(existsSync).mockReturnValue(true)
    vi.mocked(readFileSync).mockReturnValue('invalid yaml content' as unknown as Buffer)
    vi.mocked(yaml.load).mockImplementation(() => { throw new Error('parse error') })
    expect(() => loadSquadContext()).not.toThrow()
  })
})

describe('squad-loader — integração com platform-specs.yaml', () => {
  it('extrai constraints de Instagram quando arquivo existe', () => {
    vi.mocked(existsSync).mockReturnValue(true)
    vi.mocked(readFileSync).mockReturnValue('' as unknown as Buffer)
    vi.mocked(yaml.load)
      .mockReturnValueOnce({
        instagram: {
          max_chars: 2200,
          hashtags: { min: 10, max: 15 },
          visual: {
            post_portrait: '1080×1350px (4:5)',
            story: '1080×1920px (9:16)',
          },
          avoid: ['Posts genéricos'],
        },
      })
      .mockReturnValueOnce(null) // brand-guide.yaml retorna null

    const ctx = loadSquadContext()
    expect(ctx.sources).toContain('squads/marketing-opes/data/platform-specs.yaml')
    expect(ctx.platformNotes.some((n) => n.includes('2200'))).toBe(true)
    expect(ctx.platformNotes.some((n) => n.includes('10') && n.includes('15'))).toBe(true)
    expect(ctx.platformNotes.some((n) => n.includes('Posts genéricos'))).toBe(true)
  })

  it('extrai anti-patterns de design de brand-guide.yaml', () => {
    vi.mocked(existsSync).mockReturnValue(true)
    vi.mocked(readFileSync).mockReturnValue('' as unknown as Buffer)
    vi.mocked(yaml.load)
      .mockReturnValueOnce(null) // platform-specs
      .mockReturnValueOnce({
        never: {
          design: ['Gradientes rainbow'],
          text_in_images: ['Fontes menores que 24px'],
        },
      })

    const ctx = loadSquadContext()
    expect(ctx.sources).toContain('squads/marketing-opes/data/brand-guide.yaml')
    expect(ctx.designAntiPatterns).toContain('Gradientes rainbow')
    expect(ctx.designAntiPatterns).toContain('Fontes menores que 24px')
  })

  it('usa cache após primeira chamada', () => {
    vi.mocked(existsSync).mockReturnValue(false)
    loadSquadContext()
    loadSquadContext()
    // existsSync deve ter sido chamado apenas 2 vezes (um por arquivo na primeira chamada)
    expect(vi.mocked(existsSync).mock.calls.length).toBe(2)
  })
})
