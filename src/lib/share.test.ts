import { describe, expect, it } from 'vitest'

import { readShare, shareHref, type ShareState } from './share'

const FULL: ShareState = {
  idea: '골목 빵집',
  brand: '아침',
  variant: 7,
  motif: 'bread',
  display: 'Gowun Batang',
  body: 'Noto Sans KR',
  active: 2,
  rerolls: [2, 0, 7],
}

describe('shareHref', () => {
  it('encodes every field so the link reproduces the result', () => {
    const href = shareHref(FULL)
    expect(href.startsWith('/?')).toBe(true)
    expect(readShare(href.slice(href.indexOf('?')))).toEqual(FULL)
  })

  it('drops defaults instead of writing them', () => {
    const href = shareHref({ ...FULL, variant: 0, motif: null, display: null, body: null, active: 0, rerolls: [0, 0, 0] })
    expect(href).toBe('/?idea=%EA%B3%A8%EB%AA%A9+%EB%B9%B5%EC%A7%91&brand=%EC%95%84%EC%B9%A8')
  })

  it('has no result link without a brand name', () => {
    expect(shareHref({ ...FULL, brand: '   ' })).toBe('/')
  })
})

describe('readShare', () => {
  it('falls back to a first draw on an empty or unknown query', () => {
    const state = readShare('?brand=x&v=100000&dir=9&motif=nope')
    expect(state).toMatchObject({ brand: 'x', variant: 0, active: 0, motif: null })
  })

  it('ignores a redraw counter that is not a small number', () => {
    expect(readShare('?brand=x&r=1.9999.x').rerolls).toEqual([1, 0, 0])
    expect(readShare('?brand=x&r=3').rerolls).toEqual([3, 0, 0])
  })

  it('keeps a hand-picked motif that exists', () => {
    expect(readShare('?brand=x&motif=bread').motif).toBe('bread')
  })

  it('trims overlong names rather than trusting the link', () => {
    const state = readShare(`?brand=${'가'.repeat(400)}&idea=${'a'.repeat(400)}`)
    expect(state.brand).toHaveLength(120)
    expect(state.idea).toHaveLength(120)
  })
})
