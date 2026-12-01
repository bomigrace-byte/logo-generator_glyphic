import { ArrowRight, ArrowUpRight, Download, ExternalLink, Layers, Link2, Palette, Type } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

import { GlyphicLogo } from '../components/GlyphicLogo'
import { buttonClasses } from '../components/Button'

/*
  The project page: the README, set as a portfolio piece. It stays inside the
  same paper-and-ink tokens as the studio so the two read as one product, and it
  is the place to show what Glyphic is for instead of just the tool itself.
*/

const GITHUB = 'https://github.com/bomigrace-byte/logo-generator_glyphic'
const LIVE = 'https://glyphic-logo.web.app'

const STATS = [
  { value: '18', label: '로고 마크' },
  { value: '54', label: '픽토그램' },
  { value: '100', label: '컬러 팔레트' },
  { value: '180', label: '일러스트 씬' },
]

const OUTPUTS = [
  {
    icon: Layers,
    title: '로고 마크 3방향',
    body: '같은 아이디어에서 서로 다른 소재로 세 번 뽑습니다. 모노그램·아치·일러스트처럼 조판 규칙이 다른 마크가 한 세트로 나오고, 가로·세로·심볼 락업까지 같은 규칙으로 정렬됩니다.',
  },
  {
    icon: Palette,
    title: '컬러 팔레트',
    body: '10계열 × 10톤, 100종 팔레트에서 잉크·프라이머리·강조 3색 예산을 지켜 고릅니다. 종이 대비가 모자란 톤은 밝기를 자동으로 밀어내 글자가 읽히게 만듭니다.',
  },
  {
    icon: Type,
    title: '타이포그래피',
    body: '라틴 21 · 한글 14 페어링과 타입 스케일을 제안하고, 이 컴퓨터에 실제로 설치된 서체까지 목록에 넣습니다. 워드마크 폭은 커닝을 포함해 측정한 뒤 캔버스에 맞춥니다.',
  },
]

const STEPS = [
  {
    title: '이름 두 개',
    body: '아이디어명은 무엇을 그릴지, 브랜드명은 무엇이라 부를지를 정합니다. 아이디어명이 비면 브랜드명에서 소재를 찾고, 그것도 없으면 브랜드 글자로 모노그램을 만듭니다.',
  },
  {
    title: '시드 하나',
    body: '두 이름을 FNV-1a 해시로 접어 시드를 만듭니다. 같은 이름과 같은 시드에서는 언제나 같은 결과가 나오므로, 결과는 저장하지 않아도 링크 하나로 되살아납니다.',
  },
  {
    title: '세 방향',
    body: '하나의 시드에서 마크·팔레트·폰트를 각각 파생시켜 A/B/C를 만듭니다. 방향별로 다시 뽑아도 다른 방향은 흔들리지 않도록 리롤 시드를 스트림으로 분리했습니다.',
  },
  {
    title: '내보내기',
    body: 'SVG 락업, 투명 PNG, 파비콘 세트, 그리고 보이는 화면 그대로를 재현하는 공유 링크까지. 파일은 서버를 거치지 않고 브라우저에서 직접 인코딩합니다.',
  },
]

const PRINCIPLES = [
  {
    title: '결정적 생성',
    body: '계정도 데이터베이스도 없습니다. 이름과 시드만 있으면 결과가 그대로 재현되고, 최근 결과도 링크 하나로만 남깁니다.',
  },
  {
    title: '브라우저에서 끝난다',
    body: '마크 조판, 색 변환, PNG·ICO 인코딩까지 클라이언트에서 계산합니다. 외부 API 키가 필요 없고, 생성이 네트워크에 막히지 않습니다.',
  },
  {
    title: '이름이 그림을 정한다',
    body: '업종 사전 69종과 한·영 키워드 1,000여 개가 아이디어명에서 소재를 읽습니다. 어떤 결과도 이름과 무관한 추상 도형으로 시작하지 않습니다.',
  },
  {
    title: '읽고 쓸 수 있게',
    body: '면을 먼저 채우는 조판, 3색 예산, 대비 검사, 그리고 키보드로 닿는 모든 조작과 건너뛰기 링크. 화면과 내려받는 파일이 같은 그림이 되도록 색을 실제로 치환합니다.',
  },
]

const EXPORTS = [
  { icon: Layers, label: 'SVG 락업', note: '컬러 · 1색 · 반전, 가로/세로/심볼' },
  { icon: Download, label: '투명 PNG', note: '512px, 종이색 카운터가 진짜 구멍' },
  { icon: Link2, label: '파비콘 세트', note: 'ICO 16·32·48 + apple-touch 180' },
  { icon: ArrowUpRight, label: '공유 링크', note: '세 방향과 리롤까지 그대로 재현' },
]

const STACK = [
  { term: 'Frontend', detail: 'React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4' },
  { term: 'Mark engine', detail: '순수 SVG 생성기 — 마크 18 · 픽토그램 54 · 씬 180 · 페어링 35' },
  { term: 'Edge', detail: 'Hono Worker가 정적 자산을 서빙하고 /api/health를 응답' },
  { term: 'Quality', detail: 'Vitest 테스트 · tsc --noEmit · 결정적 생성이라 스냅샷이 안정적' },
  { term: 'Delivery', detail: 'GitHub Actions → Firebase Hosting, main 푸시 시 자동 배포' },
]

function Section({
  index,
  title,
  lead,
  children,
}: {
  index: string
  title: string
  lead?: string
  children: ReactNode
}) {
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,264px)_minmax(0,1fr)] lg:gap-14">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">{index}</p>
          <h2 className="mt-3 font-display text-[clamp(24px,2.6vw,29px)] leading-[1.24] tracking-[-0.02em] text-pretty">
            {title}
          </h2>
        </div>
        <div>
          {lead ? <p className="max-w-[620px] text-[15px] leading-[1.7] text-pretty text-ink-2">{lead}</p> : null}
          {children}
        </div>
      </div>
    </section>
  )
}

export function About() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Glyphic — 이름으로 만드는 로고와 타이포'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="about-copy min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <GlyphicLogo />
          <nav className="flex items-center gap-1.5">
            <a href="/" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
              스튜디오
            </a>
            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            >
              <ExternalLink size={13} />
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <section className="pt-14 pb-14 sm:pt-24 sm:pb-20">
          <p className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
            <span className="h-px w-6 bg-line-strong" />
            Portfolio · Brand identity generator
          </p>

          <h1 className="mt-6 max-w-[820px] text-[clamp(34px,6.4vw,76px)] leading-[1.06] font-medium tracking-[-0.045em] text-pretty">
            이름 두 개로,
            <br />
            <span className="text-ink/40">브랜드 하나를.</span>
          </h1>

          <p className="mt-7 max-w-[560px] text-[15px] leading-[1.75] text-ink-2 sm:text-[16px]">
            Glyphic은 아이디어명과 브랜드명만 넣으면 로고 마크 세 방향, 컬러 팔레트, 폰트 조합,
            타입 스케일을 한 번에 만들어 주는 브랜드 아이덴티티 스튜디오입니다. 결과는 SVG, 투명 PNG,
            파비콘 세트로 바로 내려받습니다.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="/" className={buttonClasses({ size: 'lg' })}>
              스튜디오 열기
              <ArrowRight size={16} />
            </a>
            <a href={LIVE} target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
              배포된 사이트
              <ArrowUpRight size={15} />
            </a>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-[clamp(30px,4.4vw,44px)] leading-none tracking-[-0.03em]">
                  {stat.value}
                </dd>
                <dt className="mt-2 text-[12.5px] text-muted">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <Section
          index="01"
          title="무엇을 만드는가"
          lead="브랜드 하나를 시작할 때 필요한 세 가지를 한 화면에서 끝냅니다. 세 방향은 서로 다른 조판 규칙을 쓰기 때문에, 마음에 드는 쪽을 고르는 일부터가 결과물의 일부입니다."
        >
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {OUTPUTS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-[var(--radius-panel)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
                <Icon size={18} className="text-brand" />
                <h3 className="mt-4 text-[14.5px] font-medium tracking-[-0.01em]">{title}</h3>
                <p className="mt-2 text-[13px] leading-[1.7] text-pretty text-muted">{body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section index="02" title="어떻게 만들어지는가" lead="서버도 계정도 없이, 이름에서 결과까지 한 방향으로 흐릅니다.">
          <ol className="mt-8 divide-y divide-line border-y border-line">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid gap-3 py-5 sm:grid-cols-[56px_minmax(0,220px)_minmax(0,1fr)] sm:gap-6">
                <span className="font-display text-[15px] text-ink/35 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-[14.5px] font-medium tracking-[-0.01em]">{step.title}</h3>
                <p className="text-[13.5px] leading-[1.75] text-pretty text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section index="03" title="설계 원칙" lead="도구를 만들 때 지킨 네 가지입니다. 결과물의 성격도 여기서 나옵니다.">
          <div className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {PRINCIPLES.map((item, i) => (
              <div key={item.title} className="border-t border-line pt-4">
                <p className="text-[11px] tracking-[0.16em] text-muted uppercase tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 text-[14.5px] font-medium tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.75] text-pretty text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section index="04" title="내보내기" lead="화면에서 본 그대로를 파일로 가져갑니다. 색은 CSS 필터가 아니라 실제 값으로 치환되기 때문에, 내려받은 SVG와 화면 타일이 같은 그림입니다.">
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {EXPORTS.map(({ icon: Icon, label, note }) => (
              <div key={label} className="flex items-start gap-3 rounded-[var(--radius-card)] border border-line bg-surface-2/60 px-4 py-3.5">
                <Icon size={16} className="mt-0.5 shrink-0 text-ink-2" />
                <div>
                  <p className="text-[13.5px] font-medium">{label}</p>
                  <p className="mt-1 text-[12.5px] leading-[1.6] text-muted">{note}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section index="05" title="구성" lead="생성 엔진은 프레임워크와 분리된 순수 TypeScript 모듈입니다. 같은 입력이면 같은 SVG가 나오므로 테스트도 스냅샷 대신 값으로 검증합니다.">
          <dl className="mt-2 divide-y divide-line border-t border-line">
            {STACK.map((row) => (
              <div key={row.term} className="grid gap-1 py-3.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
                <dt className="text-[12px] font-medium tracking-[0.04em] text-muted uppercase">{row.term}</dt>
                <dd className="text-[13.5px] leading-[1.7] text-ink-2">{row.detail}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2.5">
            <GlyphicLogo />
            <span className="text-[12px] text-muted">· 브랜드 아이덴티티 생성기</span>
          </div>
          <div className="flex items-center gap-4 text-[12.5px] text-muted">
            <a href="/" className="hover:text-ink">
              스튜디오
            </a>
            <a href={GITHUB} target="_blank" rel="noreferrer" className="hover:text-ink">
              소스 보기
            </a>
            <span>2026</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
