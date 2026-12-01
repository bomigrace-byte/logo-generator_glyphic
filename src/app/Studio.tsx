import { AppWindow, ArrowRight, Check, Copy, Download, ImageDown, Link2, RefreshCw } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'

import { generateIdentity, type Direction, type Identity } from '../brand/identity'
import { matchConcept } from '../brand/concepts'
import { EXPORT_LABEL, groundFor, iconSvg, paletteFor, recolor, type ExportMode } from '../brand/exportSvg'
import { GLYPH_IDS, GLYPH_LABEL, type GlyphId } from '../brand/glyphs'
import { LOCAL_FONTS } from '../brand/localFonts'
import { lockupSvg, type Mark } from '../brand/marks'
import { faviconFiles, pngFile } from '../brand/raster'
import { customPairing, fontHref, scriptOf, webFamilies, type Script } from '../brand/type'
import { Button } from '../components/Button'
import { GlyphicLogo } from '../components/GlyphicLogo'
import { useToast } from '../components/Toast'
import { cx } from '../lib/cx'
import { hasWindowsFonts, loadStylesheet, measureWidthFactor } from '../lib/fonts'
import { readHistory, remember, type RecentEntry } from '../lib/history'
import { readShare, shareHref, type ShareState } from '../lib/share'

const SPECIMEN: Record<'latin' | 'hangul', string> = {
  latin: 'Aa Bb 0123',
  hangul: '가나다 Aa 0123',
}

const EXAMPLES = [
  { idea: '배드민턴 동아리', brand: '셔틀' },
  { idea: '동네 샌드위치 가게', brand: '한입' },
  { idea: '골목 빵집', brand: '아침' },
  { idea: '새벽 산책', brand: '모룸' },
  { idea: '작은 서점', brand: '페이지' },
]

/*
  A shared link carries everything a result needs — two names, the seed, the
  motif and any hand-picked faces — so opening it lands on the same three
  directions without a server or stored copy.
*/
function identityFromShare(shared: ShareState): Identity | null {
  if (!shared.brand.trim()) return null
  const base = generateIdentity({
    idea: shared.idea,
    brand: shared.brand,
    variant: shared.variant,
    motif: shared.motif ?? undefined,
    rerolls: shared.rerolls,
  })
  if (!shared.display && !shared.body) return base
  const fallback = base.directions[0]!.pairing
  return generateIdentity({
    idea: shared.idea,
    brand: shared.brand,
    variant: shared.variant,
    motif: shared.motif ?? undefined,
    pairing: customPairing(shared.display || fallback.display, shared.body || fallback.body),
    rerolls: shared.rerolls,
  })
}

export function Studio() {
  const [shared] = useState(readShare)
  const [idea, setIdea] = useState(shared.idea)
  const [brand, setBrand] = useState(shared.brand)
  const [variant, setVariant] = useState(shared.variant)
  const [identity, setIdentity] = useState<Identity | null>(() => identityFromShare(shared))
  const [active, setActive] = useState(shared.active)
  // Fonts chosen by hand from the installed set. Empty means "use the draw".
  const [pick, setPick] = useState<{ display?: string; body?: string }>({
    display: shared.display ?? undefined,
    body: shared.body ?? undefined,
  })
  // A motif chosen by hand. Null follows what the names suggest.
  const [motif, setMotif] = useState<GlyphId | null>(shared.motif)
  // One redraw counter per direction: only the direction you pick changes.
  const [rerolls, setRerolls] = useState<number[]>(shared.rerolls)
  // Results already made on this device, newest first.
  const [recent, setRecent] = useState<RecentEntry[]>(readHistory)
  // Which paint version the lockups preview and download in.
  const [lockupMode, setLockupMode] = useState<ExportMode>('color')
  // Raster exports run in the browser, so the buttons report progress.
  const [busy, setBusy] = useState<'png' | 'favicon' | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const toast = useToast()

  const direction = identity?.directions[active] ?? null

  async function savePng() {
    if (!direction || !identity || busy) return
    setBusy('png')
    try {
      saveBlob(`${slug(identity.brand)}-icon-512.png`, await pngFile(direction.mark, 512))
      toast('투명 PNG(512px)를 내려받았어요')
    } catch {
      toast('PNG를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.', { tone: 'error' })
    } finally {
      setBusy(null)
    }
  }

  async function saveFavicons() {
    if (!direction || !identity || busy) return
    setBusy('favicon')
    try {
      const files = await faviconFiles(direction.mark, direction.palette)
      const base = slug(identity.brand)
      for (const file of files) {
        saveBlob(`${base}-${file.name}`, file.blob)
        // Browsers drop files that arrive in one burst.
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
      toast('파비콘 세트 2개를 내려받았어요')
    } catch {
      toast('파비콘을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.', { tone: 'error' })
    } finally {
      setBusy(null)
    }
  }

  // What the typed idea reads as, shown before a result is even generated.
  const preview = useMemo(() => matchConcept(idea, brand), [idea, brand])

  const script: Script = (identity?.script ?? scriptOf(brand)) === 'latin' ? 'latin' : 'hangul'

  // Faces served from Google Fonts, so every script has a choice even on a
  // machine whose own fonts the app has never seen.
  const webChoices = useMemo(() => webFamilies(script), [script])

  /*
    The bundled catalogue is a snapshot of a Windows machine's font folders.
    Offering it on another OS would list faces that silently fall back, so it
    appears only where those names can actually resolve.
  */
  const localChoices = useMemo(() => {
    if (!hasWindowsFonts()) return []
    return LOCAL_FONTS.filter(([, coverage]) => (script === 'hangul' ? coverage !== 0 : coverage !== 2)).map(
      ([family]) => family,
    )
  }, [script])

  const installed = useMemo(() => {
    const families = [...webChoices, ...localChoices]
    // A shared link can name a face this machine does not have. Keep it in the
    // list so the select shows the face that is actually applied, not "자동".
    for (const family of [pick.display, pick.body]) {
      if (family && !families.includes(family)) families.push(family)
    }
    return families
  }, [webChoices, localChoices, pick.display, pick.body])

  function run(nextVariant: number) {
    const name = brand.trim()
    if (!name) return
    setVariant(nextVariant)
    setPick({})
    setMotif(null)
    setRerolls([0, 0, 0])
    setIdentity(generateIdentity({ idea, brand: name, variant: nextVariant, rerolls: [0, 0, 0] }))
    setActive(0)
  }

  /*
    Rebuilds the result from the controls on screen. The names and the seed
    stay fixed; whatever the caller changed is the only thing that moves.
  */
  function rebuild(next: { rerolls?: number[]; motif?: GlyphId | null; fonts?: { display?: string; body?: string } } = {}) {
    if (!identity) return
    const chosenMotif = next.motif === undefined ? motif : next.motif
    const chosenFonts = next.fonts ?? pick
    const seeds = next.rerolls ?? rerolls
    const base = identity.directions[active] ?? identity.directions[0]!
    const handmade = Boolean(chosenFonts.display || chosenFonts.body)
    setIdentity(
      generateIdentity({
        idea: identity.idea,
        brand: identity.brand,
        variant,
        motif: chosenMotif ?? undefined,
        pairing: handmade
          ? customPairing(chosenFonts.display || base.pairing.display, chosenFonts.body || base.pairing.body)
          : undefined,
        rerolls: seeds,
      }),
    )
  }

  /* Applies a stored or shared result to the studio without a page load. */
  function applyShared(state: ShareState) {
    setIdea(state.idea)
    setBrand(state.brand)
    setVariant(state.variant)
    setMotif(state.motif)
    setPick({ display: state.display ?? undefined, body: state.body ?? undefined })
    setRerolls(state.rerolls)
    setActive(state.active)
    setIdentity(identityFromShare(state))
  }

  /*
    Redraws the direction on screen. Its neighbours keep their own streams, so
    the palette and type you liked in B and C survive a change to A.
  */
  function redrawActive() {
    const seeds = rerolls.map((value, index) => (index === active ? (value + 1) % 1000 : value))
    setRerolls(seeds)
    rebuild({ rerolls: seeds })
  }

  /*
    Applies a hand-picked display or body face to the current result. The rest
    of the identity (marks, palette, motif) is kept as it is; clearing both back
    to "자동" regenerates the original pairing for this draw.
  */
  function applyFonts(next: { display?: string; body?: string }) {
    if (!identity) return
    const merged = { ...pick, ...next }
    setPick(merged)
    rebuild({ fonts: merged })
  }

  /*
    Swaps the subject the marks are built from. The names, palette and type
    stay put, so the only thing that changes is what the symbol depicts.
  */
  function applyMotif(value: string) {
    if (!identity) return
    const next = value ? (value as GlyphId) : null
    setMotif(next)
    rebuild({ motif: next })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!brand.trim()) return
    run(0)
  }

  /*
    Keeps the address bar on the result currently on screen, so copying it is
    always a working share link. Nothing is written until there is a result.
  */
  useEffect(() => {
    if (!identity) return
    const state: ShareState = {
      idea: identity.idea,
      brand: identity.brand,
      variant,
      motif,
      display: pick.display ?? null,
      body: pick.body ?? null,
      active,
      rerolls,
    }
    const href = shareHref(state)
    if (href !== location.pathname + location.search) history.replaceState(null, '', href)
    // A direction switch is a view, not a new result: store the result itself.
    setRecent(remember({ ...state, active: 0 }))
  }, [identity, variant, motif, pick, active, rerolls])

  async function copyLink() {
    const href = location.origin + location.pathname + location.search
    try {
      await navigator.clipboard.writeText(href)
      toast('결과 링크를 복사했습니다')
    } catch {
      // Clipboard can be blocked; the prompt still leaves the URL copyable.
      window.prompt('링크를 복사하세요', href)
    }
  }

  useEffect(() => {
    if (!identity) return
    for (const item of identity.directions) {
      const href = fontHref(item.pairing)
      if (href) loadStylesheet(href)
      // Installed families are already on the machine: no download, but their
      // real width has to be measured before a lockup is exported.
      if (item.pairing.local) measureWidthFactor(item.pairing.display, item.pairing.displayWeight)
    }
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [identity])

  return (
    <div className="min-h-dvh bg-canvas">
      <a
        href="#results"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-ink focus:px-3 focus:py-2 focus:text-[12.5px] focus:text-canvas"
      >
        결과로 건너뛰기
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <GlyphicLogo />
          <div className="flex items-center gap-4">
            <span className="hidden text-[12.5px] text-muted sm:block">로고를 만들어요</span>
            <a href="/about" className="text-[12.5px] text-muted transition-colors hover:text-ink">
              소개
            </a>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1120px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20">
        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,368px)] md:gap-12 lg:grid-cols-[minmax(0,1fr)_404px] lg:gap-16">
          <div>
            <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              <span className="h-px w-6 bg-line-strong" />
              Brand identity generator
            </p>
            <h1 className="mt-5 text-[clamp(34px,5.4vw,62px)] leading-[1.04] font-medium tracking-[-0.05em] text-balance">
              <span className="block text-ink">이름 두 개로,</span>
              <span className="block text-ink/45">브랜드 하나를.</span>
            </h1>

            <div className="mt-7 max-w-[392px] border-t border-line pt-4">
              <NameRole term="아이디어명" description="무엇을 그릴지 · 태그라인" />
              <NameRole term="브랜드명" description="무엇이라 부를지 · 워드마크" />
            </div>
          </div>

          <div className="w-full max-w-[468px] rounded-[var(--radius-panel)] border border-line bg-surface p-5 shadow-[var(--shadow-panel)] sm:p-6 md:max-w-none">
            <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3.5">
              <h2 className="text-[13px] font-medium tracking-[-0.01em] text-ink">두 개의 이름</h2>
              <span className="text-[11.5px] text-muted">브랜드명만으로도 생성됩니다</span>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <Field
                label="아이디어명"
                role="마크 소재"
                value={idea}
                onChange={setIdea}
                placeholder="예: 새벽 산책"
                hint={
                  idea.trim() ? (
                    <>
                      읽은 소재 ·{' '}
                      <span className="text-ink-2">
                        {preview ? `${preview.label} → ${GLYPH_LABEL[preview.glyph]}` : '없음 (결과에서 직접 고를 수 있습니다)'}
                      </span>
                    </>
                  ) : (
                    '무엇을 그릴지 정합니다. 비우면 브랜드명에서 찾습니다.'
                  )
                }
              />
              <Field
                label="브랜드명"
                role="로고 글자"
                value={brand}
                onChange={setBrand}
                placeholder="예: 모룸"
                hint="로고와 조합 이미지에 그대로 새겨집니다."
                required
              />
              <Button type="submit" size="lg" className="h-12 w-full" iconRight={<ArrowRight size={16} />} disabled={!brand.trim()}>
                브랜드 만들기
              </Button>
            </form>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[10.5px] font-medium tracking-[0.16em] text-muted uppercase">예시로 채우기</p>
              <div className="mt-1.5 flex flex-col">
                {EXAMPLES.map((example) => (
                  <button
                    key={example.brand}
                    type="button"
                    onClick={() => {
                      setIdea(example.idea)
                      setBrand(example.brand)
                    }}
                    className="group -mx-2 flex items-center justify-between gap-3 rounded-[7px] px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                  >
                    <span className="min-w-0 truncate text-[12.5px]">
                      <span className="text-muted">{example.idea}</span>
                      <span className="mx-1.5 text-faint">/</span>
                      <span className="font-medium text-ink">{example.brand}</span>
                    </span>
                    <ArrowRight size={13} className="shrink-0 text-faint transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                ))}
              </div>
            </div>

            {recent.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-[10.5px] font-medium tracking-[0.16em] text-muted uppercase">최근 만든 로고</p>
                <div className="mt-1.5 flex flex-col">
                  {recent.map((entry) => {
                    const saved = readShare(new URL(entry.href, location.origin).search)
                    return (
                      <button
                        key={entry.href}
                        type="button"
                        onClick={() => applyShared(saved)}
                        className="group -mx-2 flex items-center justify-between gap-3 rounded-[7px] px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                      >
                        <span className="min-w-0 truncate text-[12.5px]">
                          <span className="text-muted">{saved.idea || '아이디어 없음'}</span>
                          <span className="mx-1.5 text-faint">/</span>
                          <span className="font-medium text-ink">{saved.brand}</span>
                        </span>
                        <span className="shrink-0 text-[10.5px] text-faint">열기</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div id="results" ref={resultsRef} className="scroll-mt-16">
        {identity && direction && (
          <section className="mx-auto max-w-[1120px] px-5 pb-24 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">결과</p>
                <h2 className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[26px] leading-[1.15] font-medium tracking-[-0.03em] text-ink">{identity.brand}</span>
                  <span className="text-[11px] tracking-[0.16em] text-muted uppercase">브랜드명</span>
                </h2>
                {identity.idea && (
                  <p className="mt-2 flex items-baseline gap-2 text-[12px]">
                    <span className="tracking-[0.16em] text-muted uppercase">아이디어명</span>
                    <span className="text-[13px] text-ink-2">{identity.idea}</span>
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={copyLink} icon={<Link2 size={14} />}>
                  링크 복사
                </Button>
                <Button variant="secondary" size="sm" onClick={() => run(variant + 1)} icon={<RefreshCw size={14} />}>
                  다시 뽑기
                </Button>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {identity.directions.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                  className={cx(
                    'rounded-[var(--radius-card)] border p-4 text-left transition-all duration-150',
                    index === active
                      ? 'border-ink bg-surface shadow-[var(--shadow-card)]'
                      : 'border-line bg-surface/60 hover:bg-surface',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[8px]" style={{ background: item.palette.paper }}>
                      <Symbol mark={item.mark} size={30} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] text-muted">{String.fromCharCode(65 + index)} 방향</div>
                      <div className="truncate text-[13.5px] font-medium tracking-[-0.01em]">{item.title}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <p className="mt-4 text-[13px] text-muted">{direction.note}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[12px] text-muted">
              <label className="flex items-center gap-2">
                <span>모티프</span>
                <select
                  value={motif ?? ''}
                  onChange={(event) => applyMotif(event.target.value)}
                  className="h-8 rounded-[8px] bg-surface px-2 text-[12.5px] text-ink outline-none ring-1 ring-line-strong transition-shadow hover:ring-black/20 focus:ring-2 focus:ring-select"
                >
                  <option value="">
                    {identity.concept ? `자동 · ${identity.concept.label}` : '자동 · 이름에서 못 찾음'}
                  </option>
                  {GLYPH_IDS.map((id) => (
                    <option key={id} value={id}>
                      {GLYPH_LABEL[id]}
                    </option>
                  ))}
                </select>
              </label>
              <span>
                {identity.concept
                  ? `‘${identity.idea || identity.brand}’에서 ${identity.concept.label}을(를) 읽어 ${GLYPH_LABEL[identity.concept.glyph]}로 그렸습니다.`
                  : '이 이름에서는 그릴 소재를 못 찾아 브랜드 글자(모노그램)로 시작했습니다. 모티프를 직접 고르세요.'}
              </span>
              <button
                type="button"
                onClick={redrawActive}
                aria-label={`${String.fromCharCode(65 + active)} 방향만 다시 뽑기`}
                className="inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-[12px] text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <RefreshCw size={11} />이 방향만 다시
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-[var(--radius-panel)] border border-line">
              <div
                className="relative flex min-h-[304px] flex-wrap items-center justify-center gap-x-9 gap-y-8 px-6 py-16 sm:px-16"
                style={{ background: direction.palette.paper }}
              >
                <Symbol mark={direction.mark} size={112} />
                <div className="min-w-0">
                  <div style={{ ...displayStyle(direction, 'clamp(34px, 5vw, 60px)'), lineHeight: 1 }}>
                    {direction.wordmark.text}
                  </div>
                  {identity.idea && (
                    <div
                      className="mt-4 flex items-center gap-2.5 text-[10.5px] font-medium uppercase"
                      style={{
                        fontFamily: `'${direction.pairing.body}', sans-serif`,
                        letterSpacing: '0.22em',
                        color: direction.palette.ink,
                        opacity: 0.55,
                      }}
                    >
                      <span className="h-px w-6 shrink-0" style={{ background: direction.palette.ink, opacity: 0.4 }} />
                      {identity.idea}
                    </div>
                  )}
                </div>
                <span
                  className="absolute right-5 bottom-4 text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: direction.palette.ink, opacity: 0.32 }}
                >
                  {direction.mark.label} · {direction.palette.name}
                </span>
              </div>
            </div>

            <MarkTests direction={direction} brand={identity.brand} />

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">조합 내보내기</p>
              <div className="flex items-center gap-1 rounded-[9px] bg-surface-2 p-1">
                {(Object.keys(EXPORT_LABEL) as ExportMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={lockupMode === mode}
                    onClick={() => setLockupMode(mode)}
                    className={cx(
                      'h-7 rounded-[6px] px-2.5 text-[12px] transition-colors',
                      lockupMode === mode ? 'bg-surface text-ink shadow-[var(--shadow-card)]' : 'text-muted hover:text-ink',
                    )}
                  >
                    {EXPORT_LABEL[mode]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-4 md:grid-cols-3">
              <LockupCard direction={direction} identity={identity} layout="horizontal" mode={lockupMode} />
              <LockupCard direction={direction} identity={identity} layout="stacked" mode={lockupMode} />
              <LockupCard direction={direction} identity={identity} layout="icon" mode={lockupMode} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={savePng}
                loading={busy === 'png'}
                disabled={busy !== null}
                icon={<ImageDown size={14} />}
              >
                PNG (투명)
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={saveFavicons}
                loading={busy === 'favicon'}
                disabled={busy !== null}
                icon={<AppWindow size={14} />}
              >
                파비콘 세트
              </Button>
              <p className="text-[11.5px] leading-relaxed text-muted">
                PNG는 1색 잉크를 투명 배경 512px로, 파비콘은 favicon.ico(16·32·48)와 apple-touch-icon 180px를
                내려받아요.
              </p>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Panel title="컬러" meta={`${direction.palette.name} 팔레트`}>
                <div className="grid grid-cols-6 gap-2">
                  {[
                    ['Paper', direction.palette.paper],
                    ['Ink', direction.palette.ink],
                    ['Primary', direction.palette.primary],
                    ['Accent', direction.palette.accent],
                    ['Accent 2', direction.palette.accent2],
                    ['Tint', direction.palette.tint],
                  ].map(([label, value]) => (
                    <CopyHex key={label} label={label!} value={value!} />
                  ))}
                </div>
                <p className="mt-4 text-[12.5px] leading-[1.6] text-muted">
                  배경은 종이처럼, 글자는 잉크처럼. 강조색은 한 번에 하나만 쓰면 브랜드가 흐트러지지 않습니다.
                </p>
              </Panel>

              <Panel title="타이포그래피" meta={`${direction.pairing.display} + ${direction.pairing.body}`}>
                <div
                  className="text-[38px] leading-[1.05]"
                  style={{
                    fontFamily: `'${direction.pairing.display}', serif`,
                    fontWeight: direction.pairing.displayWeight,
                    letterSpacing: `${direction.pairing.tracking}em`,
                    textTransform: direction.pairing.caps ? 'uppercase' : 'none',
                    fontKerning: 'normal',
                    fontFeatureSettings: '"kern" 1, "liga" 1',
                  }}
                >
                  {direction.wordmark.text}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-b border-line pb-3 text-[10.5px] uppercase tracking-[0.16em] text-muted">
                  <span className="truncate">{direction.pairing.name}</span>
                  <span className="shrink-0 tabular-nums">{Math.round(direction.pairing.tracking * 1000)}/1000 em</span>
                </div>
                <p
                  className="mt-3 text-[13.5px] leading-[1.65] text-ink-2"
                  style={{ fontFamily: `'${direction.pairing.body}', sans-serif` }}
                >
                  {direction.pairing.note}
                </p>

                <div className="mt-4 space-y-2.5">
                  {direction.scale.map((step) => (
                    <div key={step.label} className="flex items-baseline justify-between gap-4">
                      <span
                        className="truncate"
                        style={{
                          fontFamily: `'${direction.pairing.display}', serif`,
                          fontWeight: direction.pairing.displayWeight,
                          fontSize: Math.min(step.size, 34),
                          lineHeight: 1.1,
                        }}
                      >
                        {SPECIMEN[identity.script]}
                      </span>
                      <span className="shrink-0 text-[11.5px] tabular-nums text-muted">
                        {step.label} · {step.size}px
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[direction.pairing.display, direction.pairing.body].map((family) => (
                    <span key={family} className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] text-ink-2">
                      {family}
                    </span>
                  ))}
                </div>

                <div className="mt-4 border-t border-line pt-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <FontSelect
                      label="표시 서체"
                      value={pick.display ?? ''}
                      options={installed}
                      onChange={(value) => applyFonts({ display: value })}
                    />
                    <FontSelect
                      label="본문 서체"
                      value={pick.body ?? ''}
                      options={installed}
                      onChange={(value) => applyFonts({ body: value })}
                    />
                  </div>
                  <p className="mt-2 text-[11.5px] leading-[1.6] text-muted">
                    {localChoices.length > 0
                      ? `웹폰트 ${webChoices.length}종과 이 컴퓨터에 설치된 서체 ${localChoices.length}종 중에서 직접 고를 수 있습니다.`
                      : `어디서나 불러오는 웹폰트 ${webChoices.length}종 중에서 직접 고를 수 있습니다.`}{' '}
                    뽑기는 검증된 35종만 씁니다.
                  </p>
                </div>
              </Panel>
            </div>

            <p className="mt-8 max-w-[720px] text-[12.5px] leading-[1.7] text-muted">
              같은 이름과 같은 시드에서는 항상 같은 결과가 나옵니다. 로고는 모두 벡터로 그려지며, 내려받은 SVG에는 폰트 파일 대신 폰트
              이름이 담깁니다.
            </p>
          </section>
        )}
      </div>
    </div>
  )
}

/*
  One of the two names. The role tag says what the app does with it and the
  hint swaps to live feedback as soon as there is something to read.
*/
function Field({
  label,
  role,
  value,
  onChange,
  placeholder,
  hint,
  required,
}: {
  label: string
  role: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  hint: ReactNode
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-select">*</span>}
        </span>
        <span className="rounded-full bg-surface-2 px-2 py-[3px] text-[10.5px] text-muted">{role}</span>
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-required={required || undefined}
        className="mt-1.5 h-12 w-full rounded-[var(--radius-control)] bg-surface px-3.5 text-[15px] text-ink outline-none ring-1 ring-line-strong ring-inset transition-shadow placeholder:text-faint hover:ring-black/20 focus:ring-2 focus:ring-select"
      />
      <span className="mt-1.5 block text-[11.5px] leading-[1.55] text-muted">{hint}</span>
    </label>
  )
}

/*
  One of the two names, set as a spec line: whatever follows the name is what
  the app does with it.
*/
function NameRole({ term, description }: { term: string; description: string }) {
  return (
    <p className="flex items-baseline gap-2.5 py-[3px]">
      <span className="w-[70px] shrink-0 text-[12.5px] font-medium whitespace-nowrap text-ink">{term}</span>
      <ArrowRight size={12} className="translate-y-[1px] shrink-0 text-faint" />
      <span className="text-[12.5px] leading-[1.6] text-muted">{description}</span>
    </p>
  )
}

/*
  A native select is the wrong control for a thousand faces: the arrow key stops
  being useful and nothing can be typed. A text field backed by a datalist
  filters as you type, keeps the suggestions screen readers expect, and applies
  only a name that actually resolves. Empty means "use the draw".
*/
function FontSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  const id = useId()
  const [draft, setDraft] = useState(value)

  // A restored link or a redraw can change the applied face behind the field.
  useEffect(() => setDraft(value), [value])

  function commit(text: string) {
    const match = options.find((family) => family.toLowerCase() === text.trim().toLowerCase())
    if (match) {
      if (match !== value) onChange(match)
      return
    }
    if (!text.trim()) {
      if (value) onChange('')
      return
    }
    // A half-typed name is not a choice: put the applied face back.
    setDraft(value)
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[11.5px] font-medium text-ink-2">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          list={`${id}-options`}
          value={draft}
          onChange={(event) => {
            const text = event.target.value
            setDraft(text)
            const match = options.find((family) => family.toLowerCase() === text.trim().toLowerCase())
            if (match) onChange(match)
          }}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit(draft)
            }
            if (event.key === 'Escape') {
              setDraft(value)
              event.currentTarget.blur()
            }
          }}
          placeholder="자동 · 뽑힌 조합 (이름으로 검색)"
          className="h-9 w-full min-w-0 rounded-[8px] bg-surface px-2 text-[12.5px] text-ink outline-none ring-1 ring-line-strong ring-inset transition-shadow placeholder:text-faint hover:ring-black/20 focus:ring-2 focus:ring-select"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setDraft('')
              onChange('')
            }}
            aria-label={`${label}를 자동 조합으로 되돌리기`}
            className="h-9 shrink-0 rounded-[8px] px-2 text-[11.5px] text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            자동
          </button>
        )}
      </div>
      <datalist id={`${id}-options`}>
        {options.map((family) => (
          <option key={family} value={family} />
        ))}
      </datalist>
    </div>
  )
}

function displayStyle(direction: Direction, fontSize: string): CSSProperties {
  return {
    fontFamily: `'${direction.pairing.display}', serif`,
    fontWeight: direction.pairing.displayWeight,
    letterSpacing: `${direction.pairing.tracking}em`,
    fontSize,
    lineHeight: 1.02,
    textTransform: direction.pairing.caps ? 'uppercase' : 'none',
    color: direction.palette.primary,
    fontKerning: 'normal',
    fontFeatureSettings: '"kern" 1, "liga" 1',
  }
}

function Symbol({ mark, size, mode = 'color', className }: { mark: Mark; size: number; mode?: ExportMode; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: recolor(mark.inner, mode) }}
    />
  )
}

function LockupCard({
  direction,
  identity,
  layout,
  mode,
}: {
  direction: Direction
  identity: Identity
  layout: 'horizontal' | 'stacked' | 'icon'
  mode: ExportMode
}) {
  const label = { horizontal: '가로 조합', stacked: '세로 조합', icon: '심볼' }[layout]
  // The card previews the variant it downloads, so the tile and the file agree.
  const shown: Direction = { ...direction, palette: paletteFor(direction.palette, mode) }
  const background =
    layout === 'icon' ? shown.palette.ink : layout === 'stacked' ? shown.palette.tint : shown.palette.paper

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <span className="text-[12px] font-medium text-ink-2">{label}</span>
        <button
          type="button"
          title={`${EXPORT_LABEL[mode]} SVG 다운로드`}
          aria-label={`${EXPORT_LABEL[mode]} ${label} SVG 다운로드`}
          onClick={() =>
            downloadSvg(
              `${slug(identity.brand)}-${layout}${mode === 'color' ? '' : `-${mode}`}.svg`,
              lockupSvg({
                layout,
                mark: direction.mark,
                palette: direction.palette,
                wordmark: direction.wordmark,
                font: direction.pairing.display,
                bodyFont: direction.pairing.body,
                tagline: identity.idea || undefined,
                mode,
              }),
            )
          }
          className="inline-flex items-center gap-1 rounded-[6px] px-1.5 py-1 text-[11.5px] text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <Download size={13} />
          SVG
        </button>
      </div>
      <div className="flex min-h-[168px] items-center justify-center px-6 py-8" style={{ background }}>
        {layout === 'horizontal' && (
          <div className="flex items-center gap-3">
            <Symbol mark={direction.mark} size={40} mode={mode} />
            <span style={displayStyle(shown, '26px')}>{direction.wordmark.text}</span>
          </div>
        )}
        {layout === 'stacked' && (
          <div className="flex flex-col items-center gap-2.5">
            <Symbol mark={direction.mark} size={40} mode={mode} />
            <span style={displayStyle(shown, '18px')}>{direction.wordmark.text}</span>
          </div>
        )}
        {layout === 'icon' && (
          <div className="grid size-20 place-items-center rounded-[18px]" style={{ background: shown.palette.paper }}>
            <Symbol mark={direction.mark} size={52} mode={mode} />
          </div>
        )}
      </div>
    </div>
  )
}

/*
  The five checks every mark has to survive before it is a logo: it must
  still read as a favicon, hold up in one colour, and work knocked out of a
  dark ground. The size tiles are legibility checks only — the colour icon
  file comes from the symbol lockup — while the 1색/반전 tiles download the
  exact artwork they show.
*/
function MarkTests({ direction, brand }: { direction: Direction; brand: string }) {
  const palette = direction.palette
  const tiles: Array<{ key: string; label: string; mode: ExportMode; size: number; file: string | null }> = [
    ...[16, 24, 48].map((size) => ({
      key: `size-${size}`,
      label: `${size}px 아이콘`,
      mode: 'color' as const,
      size,
      file: null,
    })),
    { key: 'mono', label: EXPORT_LABEL.mono, mode: 'mono', size: 40, file: 'mono' },
    { key: 'invert', label: EXPORT_LABEL.invert, mode: 'invert', size: 40, file: 'invert' },
  ]

  return (
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {tiles.map((tile) => (
        <div key={tile.key} className="rounded-[var(--radius-card)] border border-line bg-surface p-3">
          <div
            className="flex h-16 items-center justify-center rounded-[6px]"
            style={{ background: groundFor(palette, tile.mode) }}
          >
            <Symbol mark={direction.mark} size={tile.size} mode={tile.mode} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-1">
            <span className="text-[10.5px] tracking-[0.14em] text-muted uppercase">{tile.label}</span>
            {tile.file && (
              <button
                type="button"
                title={`${tile.label} SVG 다운로드`}
                aria-label={`${tile.label} SVG 다운로드`}
                onClick={() => downloadSvg(`${slug(brand)}-${tile.file}.svg`, iconSvg(direction.mark, palette, tile.mode))}
                className="-mr-1 inline-flex size-6 items-center justify-center rounded-[6px] text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <Download size={12} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function Panel({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
        {meta && <span className="truncate text-[11.5px] text-muted">{meta}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function CopyHex({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      /* clipboard can be blocked; the hex stays visible to copy by hand */
    }
  }

  return (
    <button type="button" onClick={copy} className="group block w-full text-left" title={`${value} 복사`}>
      <span className="block h-16 w-full rounded-[8px] ring-1 ring-black/10 ring-inset" style={{ background: value }} />
      <span className="mt-2 flex items-center justify-between text-[10.5px] tracking-[0.06em] text-muted uppercase">
        {label}
        {copied ? <Check size={11} className="text-success" /> : <Copy size={11} className="opacity-0 transition-opacity group-hover:opacity-60" />}
      </span>
      <span className="block text-[11.5px] tabular-nums text-ink-2">{value.toUpperCase()}</span>
    </button>
  )
}

function slug(text: string): string {
  return (
    text
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\uac00-\ud7a3-]/g, '') || 'brand'
  )
}

function downloadSvg(filename: string, svg: string) {
  saveBlob(filename, new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
}

function saveBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // Revoking straight away can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
