/*
  Print-ready variants of a mark. The colour version is what the stage shows;
  "mono" collapses every paint to one ink so the mark can be stamped, embroidered
  or faxed, and "invert" complements each channel so it can sit knocked out of a
  dark ground. Both are real recolourings of the same drawing — not CSS filters —
  so the tile on screen and the downloaded file are the same artwork.
*/

import type { Palette } from './colors'
import type { Mark } from './marks'

export type ExportMode = 'color' | 'mono' | 'invert'

// Only the 3- and 6-digit forms the generators emit; alpha is never used.
const PAINT = /(fill|stroke|stop-color)="(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))"/g

/** The one ink used by the mono variant. */
const MONO_INK = '#141414'
const MONO_PAPER = '#ffffff'

function channels(hex: string): [number, number, number] {
  const body = hex.slice(1)
  const full = body.length === 3 ? body.split('').map((c) => c + c).join('') : body
  const value = parseInt(full, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function toHex(rgb: [number, number, number]): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

/** sRGB relative luminance, for deciding what counts as "paper" in mono. */
function luminanceOf(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Colours at or above this read as ground and stay paper in mono. */
const PAPER_LUMINANCE = 0.62

function complement(hex: string): string {
  const [r, g, b] = channels(hex)
  return toHex([255 - r, 255 - g, 255 - b])
}

function mapColor(hex: string, mode: ExportMode): string {
  if (mode === 'invert') return complement(hex)
  return luminanceOf(hex) >= PAPER_LUMINANCE ? MONO_PAPER : MONO_INK
}

/** Rewrites every paint in the markup for the chosen variant. */
export function recolor(markup: string, mode: ExportMode): string {
  if (mode === 'color') return markup
  return markup.replace(PAINT, (_match, property: string, hex: string) => `${property}="${mapColor(hex, mode)}"`)
}

/** The surface the mark sits on in each variant. */
export function groundFor(palette: Palette, mode: ExportMode): string {
  if (mode === 'mono') return MONO_PAPER
  if (mode === 'invert') return complement(palette.paper)
  return palette.paper
}

export const EXPORT_LABEL: Record<ExportMode, string> = {
  color: '컬러',
  mono: '1색',
  invert: '반전',
}

/**
  The same palette painted for an export: one ink in mono, complements in
  invert. Text and rules in a lockup then follow the mark instead of staying
  in full colour beside a flat symbol.
*/
export function paletteFor(palette: Palette, mode: ExportMode): Palette {
  if (mode === 'color') return palette
  return {
    name: palette.name,
    paper: groundFor(palette, mode),
    ink: mapColor(palette.ink, mode),
    primary: mapColor(palette.primary, mode),
    accent: mapColor(palette.accent, mode),
    accent2: mapColor(palette.accent2, mode),
    tint: mapColor(palette.tint, mode),
  }
}

/** A standalone icon file: the mark on its ground, with no external references. */
export function iconSvg(mark: Mark, palette: Palette, mode: ExportMode): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><rect width="240" height="240" fill="${groundFor(palette, mode)}" /><g transform="translate(20 20) scale(2)">${recolor(mark.inner, mode)}</g></svg>`
}
