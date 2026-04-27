/**
 * squad-loader.ts
 *
 * Lê artefatos reais de squads/marketing-opes e extrai dados úteis para Locitos:
 * - Constraints de plataforma (limites de chars, dimensões) de platform-specs.yaml
 * - Anti-patterns de design e texto de brand-guide.yaml
 *
 * A identidade visual (cores, produtos, voz) de Locitos permanece no brand-brain.ts.
 * Este loader enriquece o contexto do provider com constraints técnicos da plataforma.
 *
 * Fallback seguro: se os arquivos não existem ou mudam de estrutura, retorna vazio.
 */

import { existsSync, readFileSync } from 'fs'
import path from 'path'
import yaml from 'js-yaml'

export type SquadContext = {
  sources: string[]           // arquivos carregados com sucesso
  platformNotes: string[]     // constraints técnicos de plataforma (para o LLM)
  designAntiPatterns: string[] // o que evitar visualmente
}

const SQUAD_DIR = path.join(process.cwd(), '..', 'squads', 'marketing-opes', 'data')

function safeLoad(file: string): unknown {
  const fullPath = path.join(SQUAD_DIR, file)
  try {
    if (!existsSync(fullPath)) return null
    return yaml.load(readFileSync(fullPath, 'utf-8'))
  } catch {
    return null
  }
}

let _cached: SquadContext | null = null

export function loadSquadContext(): SquadContext {
  if (_cached) return _cached

  const sources: string[] = []
  const platformNotes: string[] = []
  const designAntiPatterns: string[] = []

  // ─── platform-specs.yaml ──────────────────────────────────────────────────
  type PlatformSpecs = {
    instagram?: {
      max_chars?: number
      hashtags?: { min?: number; max?: number }
      visual?: {
        post_portrait?: string
        story?: string
      }
      avoid?: string[]
    }
  }

  const platformRaw = safeLoad('platform-specs.yaml') as PlatformSpecs | null
  if (platformRaw?.instagram) {
    sources.push('squads/marketing-opes/data/platform-specs.yaml')
    const ig = platformRaw.instagram

    if (ig.max_chars) {
      platformNotes.push(`Instagram: máximo ${ig.max_chars} caracteres en caption`)
    }
    if (ig.hashtags?.min && ig.hashtags?.max) {
      platformNotes.push(
        `Instagram: usar entre ${ig.hashtags.min} y ${ig.hashtags.max} hashtags`
      )
    }
    if (ig.visual?.post_portrait) {
      platformNotes.push(`Instagram Post: ${ig.visual.post_portrait}`)
    }
    if (ig.visual?.story) {
      platformNotes.push(`Instagram Story / TV Vertical: ${ig.visual.story}`)
    }
    if (ig.avoid?.length) {
      ig.avoid.forEach((a) => platformNotes.push(`Evitar en Instagram: ${a}`))
    }
  }

  // ─── brand-guide.yaml ─────────────────────────────────────────────────────
  type BrandGuide = {
    never?: {
      text_in_images?: string[]
      design?: string[]
    }
  }

  const brandRaw = safeLoad('brand-guide.yaml') as BrandGuide | null
  if (brandRaw?.never) {
    sources.push('squads/marketing-opes/data/brand-guide.yaml')
    const neverList = [
      ...(brandRaw.never.text_in_images ?? []),
      ...(brandRaw.never.design ?? []),
    ]
    neverList.forEach((n) => designAntiPatterns.push(n))
  }

  _cached = { sources, platformNotes, designAntiPatterns }
  return _cached
}

/** Limpa o cache (útil em testes ou ao reiniciar dev server). */
export function clearSquadCache(): void {
  _cached = null
}
