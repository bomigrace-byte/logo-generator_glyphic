import { Studio } from './app/Studio'
import { ToastProvider } from './components/Toast'
import { matchRoute, usePath } from './lib/router'

export function App() {
  const route = matchRoute(usePath())
  return (
    <ToastProvider>
      {route.name === 'landing' ? (
        <Studio />
      ) : (
        <main className="grid min-h-dvh place-items-center px-6 text-center">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">404</p>
            <h1 className="mt-3 text-[24px] font-medium tracking-[-0.03em]">페이지를 찾을 수 없습니다</h1>
            <a
              href="/"
              className="mt-5 inline-flex h-10 items-center rounded-[var(--radius-control)] bg-ink px-4 text-[14px] font-medium text-white"
            >
              Glyphic으로 돌아가기
            </a>
          </div>
        </main>
      )}
    </ToastProvider>
  )
}
