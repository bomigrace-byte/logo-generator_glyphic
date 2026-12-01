import { describe, expect, it } from 'vitest'

import { customPairing, fontHref, PAIRINGS, scriptOf, webFamilies } from './type'

describe('fontHref', () => {
  it('requests every served family in a pairing', () => {
    const pairing = customPairing('Playfair Display', 'Inter')
    const href = fontHref(pairing)
    expect(href).toContain('family=Playfair+Display:wght@400;500;600;700')
    expect(href).toContain('family=Inter:wght@400;500;600')
    expect(href).toContain('display=swap')
  })

  it('asks for nothing when both faces are local', () => {
    const pairing = customPairing('!Limberjack', '!Sketchy Times')
    expect(fontHref(pairing)).toBe('')
  })

  it('requests only the served half of a mixed pairing', () => {
    expect(fontHref(customPairing('Playfair Display', '!Limberjack'))).toContain('Playfair')
  })
})

describe('customPairing', () => {
  it('marks a served face as fetched, not installed', () => {
    expect(customPairing('Playfair Display', 'Inter').local).toBe(false)
  })

  it('marks an unknown face as local so its width is measured', () => {
    expect(customPairing('!Limberjack', 'Inter').local).toBe(true)
  })

  it('keeps the weight the installed family actually ships', () => {
    const pairing = customPairing('!Limberjack', 'Inter')
    expect(String(pairing.displayWeight)).toMatch(/^[0-9]{3}$/)
  })
})

describe('webFamilies', () => {
  it('offers only faces the curated set pairs for that script', () => {
    const latin = webFamilies('latin')
    const hangul = webFamilies('hangul')
    expect(latin).toContain('Playfair Display')
    expect(latin).not.toContain('Gowun Batang')
    expect(hangul).toContain('Gowun Batang')
    expect(hangul).not.toContain('Playfair Display')
  })

  it('is sorted and free of duplicates', () => {
    const families = webFamilies('latin')
    expect(families).toEqual([...new Set(families)])
    expect(families).toEqual([...families].sort((a, b) => a.localeCompare(b)))
  })
})

describe('scriptOf', () => {
  it('reads hangul, latin and mixed names', () => {
    expect(scriptOf('아침')).toBe('hangul')
    expect(scriptOf('Atelier')).toBe('latin')
    expect(scriptOf('아침 Atelier')).toBe('mixed')
  })
})

describe('PAIRINGS', () => {
  it('covers both scripts with served families only', () => {
    expect(PAIRINGS.length).toBeGreaterThanOrEqual(35)
    for (const pairing of PAIRINGS) {
      expect(fontHref(pairing)).not.toBe('')
      expect(pairing.displayWeight).toBeGreaterThanOrEqual(300)
    }
  })
})
