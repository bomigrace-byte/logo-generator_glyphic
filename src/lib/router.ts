import { useSyncExternalStore } from 'react'

/*
  A tiny history router: enough for the studio and a 404. Links call navigate();
  the back button fires popstate.
*/

const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

if (typeof window !== 'undefined') window.addEventListener('popstate', emit)

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (to === location.pathname + location.search) return
  if (opts.replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  emit()
}

export function usePath(): string {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => location.pathname,
    () => '/',
  )
}

export type Route = { name: 'landing' } | { name: 'about' } | { name: 'notfound' }

export function matchRoute(path: string): Route {
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/') return { name: 'landing' }
  if (p === '/about') return { name: 'about' }
  return { name: 'notfound' }
}
