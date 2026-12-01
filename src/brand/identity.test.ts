import { describe, expect, it } from 'vitest'

import { generateIdentity } from './identity'
import { customPairing } from './type'

const draw = (over: Partial<Parameters<typeof generateIdentity>[0]> = {}) =>
  generateIdentity({ idea: '골목 빵집', brand: '아침', variant: 1, ...over })

describe('generateIdentity', () => {
  it('returns three complete directions from the same seed', () => {
    const identity = draw()
    expect(identity.directions).toHaveLength(3)
    for (const direction of identity.directions) {
      expect(direction.mark.inner.length).toBeGreaterThan(40)
      expect(direction.palette.paper).toMatch(/^#[0-9a-f]{6}$/)
      expect(direction.wordmark.text).toBe('아침')
    }
  })

  it('is deterministic for the same names and seed', () => {
    expect(JSON.stringify(draw())).toBe(JSON.stringify(draw()))
  })

  it('draws a different result for a new seed', () => {
    const first = draw({ variant: 1 })
    const second = draw({ variant: 2 })
    expect(second.directions.map((d) => d.id + d.title)).not.toEqual(first.directions.map((d) => d.id + d.title))
    expect(second.directions[0]!.palette.primary).not.toBe(first.directions[0]!.palette.primary)
  })

  it('reads the script of the brand name', () => {
    expect(draw().script).toBe('hangul')
    expect(generateIdentity({ idea: 'coffee', brand: 'Atelier', variant: 0 }).script).toBe('latin')
  })

  it('draws the chosen motif in every direction', () => {
    const identity = draw({ motif: 'bread' })
    expect(identity.concept?.glyph).toBe('bread')
    expect(identity.directions.map((d) => d.id.split('-')[0])).toEqual(['emblem', 'badge', 'figure'])
  })

  it('redraws only the direction that was asked for', () => {
    const original = draw()
    const redrawn = draw({ rerolls: [1, 0, 0] })
    expect(redrawn.directions[0]!.palette.primary).not.toBe(original.directions[0]!.palette.primary)
    expect(redrawn.directions[1]!.palette).toEqual(original.directions[1]!.palette)
    expect(redrawn.directions[2]!.mark.inner).toBe(original.directions[2]!.mark.inner)
  })

  it('applies a hand-picked pairing to all three directions', () => {
    const pairing = customPairing('Playfair Display', 'Inter')
    const identity = draw({ pairing })
    expect(identity.directions.map((d) => d.pairing.display)).toEqual([
      'Playfair Display',
      'Playfair Display',
      'Playfair Display',
    ])
    expect(identity.directions[0]!.wordmark.weight).toBe(pairing.displayWeight)
  })
})
