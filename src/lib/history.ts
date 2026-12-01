/*
  The results a visitor has already made, kept on the device. A result is fully
  described by its share link, so the store holds those links: restoring one is
  the same operation as opening a shared result, and nothing is written that a
  URL could not already carry.

  Storage can be missing (private mode, disabled cookies) or hold something
  another version wrote, so every read is defensive: a bad entry is dropped
  rather than thrown.
*/

import { readShare, shareHref, type ShareState } from './share'

const KEY = 'glyphic.recent.v1'
const LIMIT = 5

export type RecentEntry = { href: string; at: number }

function usable(href: string): boolean {
  return readShare(new URL(href, 'https://glyphic.invalid').search).brand.trim().length > 0
}

/** Newest first, at most five, all of them openable. */
export function readHistory(): RecentEntry[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((entry): entry is RecentEntry => {
        if (!entry || typeof entry !== 'object') return false
        const { href, at } = entry as Partial<RecentEntry>
        return typeof href === 'string' && typeof at === 'number' && usable(href)
      })
      .slice(0, LIMIT)
  } catch {
    return []
  }
}

/**
  Records the result on screen. Repeating a result (same seed, same names, same
  faces) moves it back to the front instead of filling the list with itself.
*/
export function remember(state: ShareState, now = Date.now()): RecentEntry[] {
  const href = shareHref(state)
  if (!usable(href)) return readHistory()
  const rest = readHistory().filter((entry) => entry.href !== href)
  const next = [{ href, at: now }, ...rest].slice(0, LIMIT)
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* a full or blocked store must never break the studio */
    }
  }
  return next
}
