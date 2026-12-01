/*
  Remote font CSS never blocks the app. A plain <link rel="stylesheet"> holds up
  rendering (and any module script after it) until the CDN answers, which left the
  studio blank and unclickable when fonts.googleapis.com stalled. Loading through
  media="print" keeps it off the critical path; onload flips it to "all". A failed
  request just leaves the fallback stack in place.
*/

import { advanceOf, registerWidthFactor } from '../brand/system'

const loading = new Set<string>()

const SAMPLE = 'Hamburgefonstiv'

/**
  Fonts installed on the machine are not in the width table, so the estimate
  the marks and lockups are fitted with would be wrong for them. This measures
  the real ratio once per draw, before any SVG is exported.
*/
export function measureWidthFactor(family: string, weight = 400): void {
  if (typeof document === 'undefined' || !family) return
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return
  const size = 100
  context.font = `${weight} ${size}px "${family}", serif`
  const painted = context.measureText(SAMPLE).width
  const estimate = Array.from(SAMPLE).reduce((total, char) => total + advanceOf(char), 0) * size
  if (!Number.isFinite(painted) || painted <= 0 || estimate <= 0) return
  registerWidthFactor(family, painted / estimate)
}

/*
  The bundled font catalogue was read from a Windows machine's font folders, so
  on any other OS its names would resolve to a fallback and the picker would
  promise faces the browser cannot set. The list is therefore offered only where
  it was read; everywhere else the picker shows served web fonts alone.
*/
export function hasWindowsFonts(): boolean {
  return typeof navigator !== 'undefined' && /Windows/i.test(navigator.userAgent)
}

export function loadStylesheet(href: string): void {
  if (typeof document === 'undefined' || loading.has(href)) return
  loading.add(href)
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.media = 'print'
  link.onload = () => {
    link.media = 'all'
  }
  link.onerror = () => {
    loading.delete(href)
    link.remove()
  }
  document.head.appendChild(link)
}
