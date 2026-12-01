/*
  A result is fully described by two names plus the seed, the chosen motif and
  any hand-picked faces. Those few values ride in the query string, so a link
  reproduces the same three directions on any machine — the drawing is
  deterministic, so no server or storage is involved.
*/

import { GLYPH_IDS, type GlyphId } from '../brand/glyphs'

export type ShareState = {
  idea: string
  brand: string
  variant: number
  motif: GlyphId | null
  display: string | null
  body: string | null
  active: number
  /** Redraw counters, one per direction: 0 is the draw, n is the nth redraw. */
  rerolls: number[]
}

function text(params: URLSearchParams, key: string): string {
  return params.get(key)?.slice(0, 120) ?? ''
}

export function readShare(search?: string): ShareState {
  const source = search ?? (typeof location === 'undefined' ? '' : location.search)
  const params = new URLSearchParams(source)
  const variant = Number(params.get('v'))
  const active = Number(params.get('dir'))
  const motif = params.get('motif')
  const redraws = (params.get('r') ?? '')
    .split('.')
    .map((part) => Number(part))
    .map((value) => (Number.isInteger(value) && value >= 0 && value < 1000 ? value : 0))

  return {
    idea: text(params, 'idea'),
    brand: text(params, 'brand'),
    variant: Number.isInteger(variant) && variant >= 0 && variant < 100000 ? variant : 0,
    motif: motif && (GLYPH_IDS as readonly string[]).includes(motif) ? (motif as GlyphId) : null,
    display: params.get('fd')?.slice(0, 80) || null,
    body: params.get('fb')?.slice(0, 80) || null,
    active: Number.isInteger(active) && active >= 0 && active <= 2 ? active : 0,
    rerolls: [redraws[0] ?? 0, redraws[1] ?? 0, redraws[2] ?? 0],
  }
}

/** The address for a result, relative to the current path. */
export function shareHref({ idea, brand, variant, motif, display, body, active, rerolls }: ShareState): string {
  if (!brand.trim()) return '/'
  const params = new URLSearchParams()
  if (idea.trim()) params.set('idea', idea.trim())
  params.set('brand', brand.trim())
  if (variant) params.set('v', String(variant))
  if (motif) params.set('motif', motif)
  if (display) params.set('fd', display)
  if (body) params.set('fb', body)
  if (active) params.set('dir', String(active))
  if (rerolls?.some((value) => value)) params.set('r', rerolls.join('.'))
  return `/?${params.toString()}`
}
