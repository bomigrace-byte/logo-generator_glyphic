import { beforeEach, describe, expect, it, vi } from 'vitest'

import { readHistory, remember } from './history'
import type { ShareState } from './share'

const RESULT: ShareState = {
  idea: '골목 빵집',
  brand: '아침',
  variant: 1,
  motif: null,
  display: null,
  body: null,
  active: 0,
  rerolls: [0, 0, 0],
}

class MemoryStorage {
  private data = new Map<string, string>()
  getItem(key: string) {
    return this.data.get(key) ?? null
  }
  setItem(key: string, value: string) {
    this.data.set(key, value)
  }
  removeItem(key: string) {
    this.data.delete(key)
  }
  clear() {
    this.data.clear()
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage())
})

describe('remember', () => {
  it('stores an openable result at the front', () => {
    const entries = remember(RESULT, 1000)
    expect(entries).toHaveLength(1)
    expect(entries[0]!.at).toBe(1000)
    expect(readHistory()).toEqual(entries)
  })

  it('moves a repeated result instead of duplicating it', () => {
    remember(RESULT, 1)
    remember({ ...RESULT, brand: '모룸' }, 2)
    const entries = remember(RESULT, 3)
    expect(entries).toHaveLength(2)
    expect(entries[0]!.at).toBe(3)
    expect(entries[1]!.href).toContain('%EB%AA%A8%EB%A3%B8')
  })

  it('keeps at most five', () => {
    for (let i = 0; i < 8; i++) remember({ ...RESULT, brand: `브랜드${i}` }, i)
    expect(readHistory()).toHaveLength(5)
  })

  it('ignores a result with no brand name', () => {
    expect(remember({ ...RESULT, brand: '  ' }, 1)).toHaveLength(0)
  })
})

describe('readHistory', () => {
  it('survives missing or broken storage', () => {
    localStorage.setItem('glyphic.recent.v1', '{not json')
    expect(readHistory()).toEqual([])
    localStorage.setItem('glyphic.recent.v1', '{"a":1}')
    expect(readHistory()).toEqual([])
  })

  it('drops entries a URL cannot open', () => {
    localStorage.setItem(
      'glyphic.recent.v1',
      JSON.stringify([{ href: '/?brand=%EC%95%84%EC%B9%A8', at: 2 }, { href: '/', at: 1 }, { href: 3 }]),
    )
    expect(readHistory()).toHaveLength(1)
  })
})
