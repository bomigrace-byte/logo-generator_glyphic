/*
  Type pairings. Every pairing names a display face (for the wordmark) and a
  body face, plus the tracking and modular scale that make it read well. The
  Korean pairings use families that cover Hangul, so a Korean brand name never
  falls back to a system font inside the logo.
*/

import { LOCAL_FONTS, type LocalFont } from './localFonts'
import { registerWidthFactor } from './system'

export type Script = 'latin' | 'hangul'

export type Pairing = {
  name: string
  display: string
  body: string
  displayWeight: number
  bodyWeight: number
  tracking: number
  ratio: number
  caps: boolean
  scripts: Script[]
  note: string
  /** Installed on this computer: rendered locally, never fetched from a CDN. */
  local?: boolean
}

/** Only the weights Google Fonts actually serves for each family. */
const FAMILY_WEIGHTS: Record<string, number[]> = {
  'Playfair Display': [400, 500, 600, 700],
  Inter: [400, 500, 600],
  'Instrument Serif': [400],
  Karla: [400, 500, 600],
  'Space Grotesk': [400, 500, 600, 700],
  'Work Sans': [400, 500, 600],
  'Archivo Black': [400],
  'DM Sans': [400, 500, 600],
  'Bodoni Moda': [400, 500, 600],
  Syne: [400, 500, 600, 700],
  'Gowun Batang': [400, 700],
  'Gowun Dodum': [400],
  'Black Han Sans': [400],
  'IBM Plex Sans KR': [400, 500, 700],
  'Do Hyeon': [400],
  'Noto Sans KR': [400, 500, 700],
  'Song Myung': [400],
  'Nanum Gothic': [400, 700],
  Manrope: [400, 500, 600, 700],
  'Public Sans': [400, 500, 600],
  Fraunces: [400, 500, 600, 700],
  'Big Shoulders Display': [400, 500, 600, 700],
  'Space Mono': [400, 700],
  'DM Serif Display': [400],
  'Libre Baskerville': [400, 700],
  'Alfa Slab One': [400],
  Sora: [400, 500, 600],
  Oswald: [400, 500, 600],
  Italiana: [400],
  'Josefin Sans': [300, 400, 500],
  Anton: [400],
  Outfit: [400, 500, 600],
  'Plus Jakarta Sans': [400, 500, 600],
  'JetBrains Mono': [400, 500, 600],
  'Bricolage Grotesque': [400, 500, 600],
  'Instrument Sans': [400, 500, 600],
  Hahmlet: [400, 500, 600],
  'Noto Serif KR': [400, 500, 600, 700],
  'Gothic A1': [400, 500, 700, 800],
  Jua: [400],
  Gaegu: [300, 400, 700],
  Sunflower: [300, 500, 700],
  'Bagel Fat One': [400],
  'Nanum Myeongjo': [400, 700],
}

/**
  Only families Google Fonts serves are requested. Local families are left
  out: the browser resolves them from the system, so there is nothing to
  download. Returns '' when a pairing has nothing to fetch.
*/
export function fontHref(pairing: Pairing): string {
  const families = Array.from(new Set([pairing.display, pairing.body])).filter((family) => FAMILY_WEIGHTS[family])
  if (families.length === 0) return ''
  const parts = families.map((family) => {
    const weights = FAMILY_WEIGHTS[family] ?? [400]
    return `family=${family.replace(/ /g, '+')}:wght@${weights.join(';')}`
  })
  return `https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap`
}

const HANGUL = /[\u3130-\u318f\uac00-\ud7a3]/

export function scriptOf(text: string): Script | 'mixed' {
  const hangul = HANGUL.test(text)
  const latin = /[a-zA-Z]/.test(text)
  if (hangul && latin) return 'mixed'
  return hangul ? 'hangul' : 'latin'
}

/*
  Thirty-five pairings, grouped by voice rather than by alphabetical order:
  editorial serifs, grotesques, poster weights, monospaced and slab faces for
  latin names, then myeongjo and gothic families for Hangul. A draw picks three
  of them, so the pool has to be wide enough that two runs rarely repeat.
*/
const CURATED: Pairing[] = [
  /* ------------------------------------------------------------- latin -- */
  {
    name: '에디토리얼 세리프',
    display: 'Playfair Display',
    body: 'Inter',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.028,
    ratio: 1.333,
    caps: false,
    scripts: ['latin'],
    note: '잡지 같은 무게의 세리프와 조용한 산세리프. 출판·공간·패션 브랜드에 어울립니다.',
  },
  {
    name: '모던 세리프',
    display: 'Instrument Serif',
    body: 'Karla',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '얇은 세리프에 단단한 본문. 과장하지 않으면서 개성이 남는 조합입니다.',
  },
  {
    name: '테크 그로테스크',
    display: 'Space Grotesk',
    body: 'Work Sans',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.032,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '기하학적 산세리프. 프로덕트·테크 브랜드의 안전한 기본값입니다.',
  },
  {
    name: '포스터',
    display: 'Archivo Black',
    body: 'DM Sans',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.2,
    caps: true,
    scripts: ['latin'],
    note: '두껍고 당당한 워드마크. 이벤트·커머스·음악 브랜드에 힘을 실어줍니다.',
  },
  {
    name: '패션 보도니',
    display: 'Bodoni Moda',
    body: 'Work Sans',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.012,
    ratio: 1.333,
    caps: true,
    scripts: ['latin'],
    note: '높은 대비의 디도네. 뷰티·주얼리처럼 정교함이 중요한 브랜드에.',
  },
  {
    name: '아트 시네',
    display: 'Syne',
    body: 'Inter',
    displayWeight: 600,
    bodyWeight: 400,
    tracking: -0.018,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '살짝 비뚤어진 개성. 스튜디오·갤러리·문화 브랜드에 잘 맞습니다.',
  },
  {
    name: '조형 산세리프',
    display: 'DM Sans',
    body: 'Work Sans',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.035,
    ratio: 1.2,
    caps: false,
    scripts: ['latin'],
    note: '빽빽하게 조인 기하학 산세리프. 건축·가구·테크 스튜디오에.',
  },
  {
    name: '얇은 세리프 캡스',
    display: 'Bodoni Moda',
    body: 'DM Sans',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: 0.02,
    ratio: 1.333,
    caps: true,
    scripts: ['latin'],
    note: '넓게 벌린 대문자 세리프. 향수·호텔·갤러리처럼 여백이 곧 태도인 브랜드에.',
  },
  {
    name: '스위스 뉴트럴',
    display: 'Manrope',
    body: 'Public Sans',
    displayWeight: 700,
    bodyWeight: 400,
    tracking: -0.03,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '군더더기 없는 스위스 계열. 물류·핀테크·B2B처럼 신뢰가 먼저인 곳에.',
  },
  {
    name: '따뜻한 세리프',
    display: 'Fraunces',
    body: 'Karla',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.022,
    ratio: 1.333,
    caps: false,
    scripts: ['latin'],
    note: '살짝 부풀어 오른 세리프. 베이커리·커피·소규모 공방에 온기를 더합니다.',
  },
  {
    name: '와이드 콘덴스드',
    display: 'Big Shoulders Display',
    body: 'Manrope',
    displayWeight: 600,
    bodyWeight: 400,
    tracking: 0.012,
    ratio: 1.2,
    caps: true,
    scripts: ['latin'],
    note: '세로로 길게 뽑은 대문자. 스포츠·모터·이벤트 포스터에 제격입니다.',
  },
  {
    name: '모노 편집',
    display: 'Space Mono',
    body: 'Work Sans',
    displayWeight: 700,
    bodyWeight: 400,
    tracking: -0.008,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '타자기 모노에 차분한 본문. 개발 도구·매거진·아카이브 브랜드에.',
  },
  {
    name: '디스플레이 세리프',
    display: 'DM Serif Display',
    body: 'Public Sans',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.022,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '제목용으로 다듬어진 세리프. 한 단어 워드마크에서 가장 선명합니다.',
  },
  {
    name: '북 세리프',
    display: 'Libre Baskerville',
    body: 'Karla',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.012,
    ratio: 1.333,
    caps: false,
    scripts: ['latin'],
    note: '책 본문에서 온 세리프. 출판·교육·연구 기관에 차분한 권위를 줍니다.',
  },
  {
    name: '슬래브 헤비',
    display: 'Alfa Slab One',
    body: 'Sora',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.012,
    ratio: 1.2,
    caps: false,
    scripts: ['latin'],
    note: '두툼한 각주 세리프. 브루어리·바비큐·레트로 숍에 잘 어울립니다.',
  },
  {
    name: '뉴스 콘덴스드',
    display: 'Oswald',
    body: 'Public Sans',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: 0.008,
    ratio: 1.333,
    caps: true,
    scripts: ['latin'],
    note: '신문 머리글 같은 좁은 산세리프. 미디어·리서치·스포츠 브랜드에.',
  },
  {
    name: '갤러리 라이트',
    display: 'Italiana',
    body: 'Josefin Sans',
    displayWeight: 400,
    bodyWeight: 300,
    tracking: 0.045,
    ratio: 1.333,
    caps: true,
    scripts: ['latin'],
    note: '가느다란 대문자를 크게 벌린 구성. 뷰티·아뜰리에·전시 브랜드에.',
  },
  {
    name: '브루탈 포스터',
    display: 'Anton',
    body: 'Space Grotesk',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.012,
    ratio: 1.2,
    caps: true,
    scripts: ['latin'],
    note: '압축된 초굵은 대문자. 스트리트·음악·팝업 브랜드에 강한 인상을 남깁니다.',
  },
  {
    name: '소프트 지오메트릭',
    display: 'Outfit',
    body: 'Plus Jakarta Sans',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.03,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '둥근 기하학에 부드러운 본문. 앱·헬스·라이프스타일 브랜드에.',
  },
  {
    name: '테크니컬 모노',
    display: 'JetBrains Mono',
    body: 'Inter',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '코드용 모노를 워드마크로. 개발자 도구·보안·데이터 브랜드에.',
  },
  {
    name: '편집 그로테스크',
    display: 'Bricolage Grotesque',
    body: 'Instrument Sans',
    displayWeight: 600,
    bodyWeight: 400,
    tracking: -0.03,
    ratio: 1.25,
    caps: false,
    scripts: ['latin'],
    note: '획마다 미세하게 다른 그로테스크. 독립 매체·큐레이션 브랜드에 개성을 더합니다.',
  },

  /* ------------------------------------------------------------ hangul -- */
  {
    name: '차분한 명조',
    display: 'Gowun Batang',
    body: 'Gowun Dodum',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '부드러운 명조와 고운 돋움. 차·출판·공방 브랜드에 어울립니다.',
  },
  {
    name: '굵은 고딕',
    display: 'Black Han Sans',
    body: 'IBM Plex Sans KR',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.03,
    ratio: 1.2,
    caps: false,
    scripts: ['hangul'],
    note: '한글에서 가장 두꺼운 목소리. 팝업·스트리트·F&B에 잘 맞습니다.',
  },
  {
    name: '친근한 둥근',
    display: 'Do Hyeon',
    body: 'Noto Sans KR',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.01,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '둥글고 편안한 인상. 커뮤니티·키즈·생활 브랜드에.',
  },
  {
    name: '클래식 명조',
    display: 'Song Myung',
    body: 'Nanum Gothic',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.018,
    ratio: 1.333,
    caps: false,
    scripts: ['hangul'],
    note: '정제된 명조와 실용적인 고딕. 전통·교육·문화 브랜드에.',
  },
  {
    name: '단정한 고딕',
    display: 'IBM Plex Sans KR',
    body: 'Noto Sans KR',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.028,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '각이 살아 있는 한글 고딕. 금융·공공·B2B처럼 신뢰가 먼저인 곳에.',
  },
  {
    name: '묵직한 명조',
    display: 'Song Myung',
    body: 'Gowun Dodum',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.022,
    ratio: 1.333,
    caps: false,
    scripts: ['hangul'],
    note: '힘 있는 명조에 가벼운 본문. 공방·다도·지역 브랜드에.',
  },
  {
    name: '현대 명조',
    display: 'Noto Serif KR',
    body: 'Noto Sans KR',
    displayWeight: 600,
    bodyWeight: 400,
    tracking: -0.025,
    ratio: 1.333,
    caps: false,
    scripts: ['hangul'],
    note: '획이 또렷한 현대 명조. 출판·법률·프리미엄 식품 브랜드에.',
  },
  {
    name: '단아한 명조',
    display: 'Hahmlet',
    body: 'Gowun Dodum',
    displayWeight: 500,
    bodyWeight: 400,
    tracking: -0.022,
    ratio: 1.333,
    caps: false,
    scripts: ['hangul'],
    note: '현대적으로 다듬은 명조. 뷰티·웰니스·호텔 브랜드에 여백을 줍니다.',
  },
  {
    name: '산업 고딕',
    display: 'Gothic A1',
    body: 'IBM Plex Sans KR',
    displayWeight: 800,
    bodyWeight: 400,
    tracking: -0.035,
    ratio: 1.2,
    caps: false,
    scripts: ['hangul'],
    note: '꽉 찬 획의 한글 고딕. 제조·물류·건설 브랜드에 단단한 인상으로.',
  },
  {
    name: '동글동글',
    display: 'Jua',
    body: 'Gowun Dodum',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.008,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '손으로 동그랗게 쓴 듯한 고딕. 디저트·키즈·반려동물 브랜드에.',
  },
  {
    name: '손글씨',
    display: 'Gaegu',
    body: 'Gowun Dodum',
    displayWeight: 700,
    bodyWeight: 400,
    tracking: -0.005,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '연필로 쓴 듯한 손글씨. 편지·문구·소규모 스튜디오에 다정하게.',
  },
  {
    name: '꽃잎 고딕',
    display: 'Sunflower',
    body: 'Noto Sans KR',
    displayWeight: 700,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.25,
    caps: false,
    scripts: ['hangul'],
    note: '획 끝이 살짝 풀린 고딕. 플라워·뷰티·베이커리 브랜드에.',
  },
  {
    name: '묵직한 붓',
    display: 'Bagel Fat One',
    body: 'Nanum Gothic',
    displayWeight: 400,
    bodyWeight: 400,
    tracking: -0.015,
    ratio: 1.2,
    caps: false,
    scripts: ['hangul'],
    note: '붓으로 눌러 쓴 듯한 초굵은 한글. 먹거리·주류·축제 브랜드에.',
  },
  {
    name: '클래식 세리프 캡스',
    display: 'Nanum Myeongjo',
    body: 'Nanum Gothic',
    displayWeight: 700,
    bodyWeight: 400,
    tracking: -0.015,
    ratio: 1.333,
    caps: false,
    scripts: ['hangul'],
    note: '오래 읽어도 편한 명조. 출판·박물관·전통 공예 브랜드에.',
  },
]

/*
  Every family installed on this computer also becomes a pairing, so a draw
  can land on any typeface the machine has — the curated set above is no
  longer the ceiling. Typesetting stays under control: the body face is one of
  the loaded companions, tracking and the scale step come from the system, and
  only the display face is local.
*/
const BODY_FOR: Record<Script, string> = { latin: 'Manrope', hangul: 'Noto Sans KR' }

function fromLocal([family, coverage, weights]: LocalFont): Pairing {
  const scripts: Script[] = coverage === 1 ? ['latin', 'hangul'] : coverage === 2 ? ['hangul'] : ['latin']
  const available = weights.split(',').map(Number)
  const displayWeight = [700, 600, 500, 800, 400].find((weight) => available.includes(weight)) ?? 400

  return {
    name: family,
    display: family,
    body: BODY_FOR[scripts.includes('hangul') ? 'hangul' : 'latin'],
    displayWeight,
    bodyWeight: 400,
    tracking: -0.02,
    ratio: 1.25,
    caps: false,
    scripts,
    note: `이 컴퓨터에 설치된 ${family}. 본문은 ${BODY_FOR[scripts.includes('hangul') ? 'hangul' : 'latin']}로 짝지었습니다.`,
    local: true,
  }
}

// A local face is unmeasured, so mark fitting assumes it sets a little wider
// than average. The app measures the real ratio in the browser on every draw
// and the export uses that value.
for (const [family] of LOCAL_FONTS) registerWidthFactor(family, 1.2)

/** The random draw only ever uses the curated set above. */
export const PAIRINGS: Pairing[] = CURATED

/**
  Every face the curated set uses for a script. These come from Google Fonts,
  so they render anywhere: they are the options the picker can always offer.
*/
export function webFamilies(script: Script): string[] {
  const families = new Set<string>()
  for (const pairing of CURATED) {
    if (!pairing.scripts.includes(script)) continue
    families.add(pairing.display)
    families.add(pairing.body)
  }
  return [...families].sort((a, b) => a.localeCompare(b))
}

/**
  Installed families are a catalogue, not a dice roll: they are picked by hand
  in the typography panel and applied to the result. Drawing from all 1,188
  would put novelty faces into wordmarks at random, which is exactly what the
  curated set exists to prevent.
*/
export const LOCAL_PAIRINGS: Pairing[] = LOCAL_FONTS.map(fromLocal)

const WEIGHT_ORDER = [700, 600, 500, 800, 400]

/** A pairing built from two families chosen in the UI. */
export function customPairing(display: string, body: string): Pairing {
  const local = LOCAL_FONTS.find(([family]) => family === display)
  const name = `${display} + ${body}`

  if (!local) {
    return {
      name,
      display,
      body,
      displayWeight: 500,
      bodyWeight: 400,
      tracking: -0.02,
      ratio: 1.25,
      caps: false,
      scripts: ['latin', 'hangul'],
      note: `직접 고른 조합: ${display} + ${body}.`,
      // A web face still has to be fetched, so it is not measured as a local
      // one; a name that is neither local nor served is measured instead.
      local: FAMILY_WEIGHTS[display] === undefined,
    }
  }

  const [, , weights] = local
  const available = weights.split(',').map(Number)
  return {
    ...fromLocal(local),
    name,
    body,
    displayWeight: WEIGHT_ORDER.find((weight) => available.includes(weight)) ?? 400,
    note: `직접 고른 조합: ${display} + ${body}.`,
  }
}
