import { describe, expect, it } from 'vitest'

import { generateIdentity } from './identity'
import { iconSvg, paletteFor, recolor } from './exportSvg'
import { lockupSvg } from './marks'

const direction = generateIdentity({ idea: '골목 빵집', brand: '아침', variant: 1 }).directions[0]!
const mark = direction.mark
const palette = direction.palette
const PAINTS = /(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6})"/g

function paints(markup: string): string[] {
  return [...markup.matchAll(PAINTS)].map((match) => match[1]!.toLowerCase())
}

describe('recolor', () => {
  it('leaves the colour artwork alone', () => {
    expect(recolor(mark.inner, 'color')).toBe(mark.inner)
  })

  it('collapses mono to exactly two paints', () => {
    const inks = new Set(paints(recolor(mark.inner, 'mono')))
    expect([...inks].every((hex) => hex === '#141414' || hex === '#ffffff')).toBe(true)
    expect(inks.size).toBeGreaterThan(1)
  })

  it('complements every channel in invert', () => {
    const before = paints(mark.inner)
    const after = paints(recolor(mark.inner, 'invert'))
    expect(after).toHaveLength(before.length)
    after.forEach((hex, index) => {
      const source = before[index]!
      expect(hex).not.toBe(source)
      expect(hex).toMatch(/^#[0-9a-f]{6}$/)
    })
  })

  it('never touches an 8-digit hex it does not generate', () => {
    const markup = '<rect fill="#11223344" stroke="#abcdef" />'
    expect(recolor(markup, 'invert')).toBe('<rect fill="#11223344" stroke="#543210" />')
  })
})

describe('paletteFor', () => {
  it('keeps the palette as it is in colour', () => {
    expect(paletteFor(palette, 'color')).toBe(palette)
  })

  it('paints ink, accents and ground from one ink in mono', () => {
    const mono = paletteFor(palette, 'mono')
    expect(mono.paper).toBe('#ffffff')
    expect(mono.ink).toBe('#141414')
    expect(new Set([mono.primary, mono.accent, mono.accent2, mono.tint]).size).toBeLessThanOrEqual(2)
  })

  it('keeps the palette name so the card still labels itself', () => {
    expect(paletteFor(palette, 'invert').name).toBe(palette.name)
  })
})

describe('iconSvg', () => {
  it('is a standalone square with a ground and the mark', () => {
    const svg = iconSvg(mark, palette, 'color')
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toContain('viewBox="0 0 240 240"')
    expect(svg).toContain(`fill="${palette.paper}"`)
    expect(svg).toContain(mark.inner.slice(0, 40))
    expect(svg).not.toContain('http://www.w3.org/1999/xlink')
  })

  it('uses the export ground in mono and invert', () => {
    expect(iconSvg(mark, palette, 'mono')).toContain('fill="#ffffff"')
    expect(iconSvg(mark, palette, 'invert')).not.toContain(`fill="${palette.paper}"`)
  })
})

describe('lockupSvg', () => {
  const base = {
    mark,
    palette,
    wordmark: direction.wordmark,
    font: direction.pairing.display,
    bodyFont: direction.pairing.body,
    tagline: '골목 빵집',
  }

  it('sets the brand name in the two wordmark layouts', () => {
    for (const layout of ['horizontal', 'stacked'] as const) {
      const svg = lockupSvg({ ...base, layout })
      expect(svg.startsWith('<svg')).toBe(true)
      expect(svg).toContain('아침')
    }
  })

  it('leaves the symbol lockup without a wordmark', () => {
    expect(lockupSvg({ ...base, layout: 'icon' })).not.toContain('아침')
  })

  it('repaints the wordmark and rules with the mark in mono', () => {
    const svg = lockupSvg({ ...base, layout: 'horizontal', mode: 'mono' })
    const inks = new Set(paints(svg))
    expect([...inks].every((hex) => hex === '#141414' || hex === '#ffffff')).toBe(true)
  })

  it('keeps the colour palette when no mode is given', () => {
    expect(lockupSvg({ ...base, layout: 'horizontal' })).toContain(palette.primary)
  })
})
